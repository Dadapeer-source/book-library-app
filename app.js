import { supabase } from "./supabase.js";

const bookList = document.getElementById("book-list");

let editMode = false;
let editId = null;
let currentUser = null;

/* ================= AUTH ================= */

// CHECK USER SESSION
async function checkUser() {
  const { data } = await supabase.auth.getUser();
  currentUser = data.user;

  if (currentUser) {
    loadBooks();
  } else {
    bookList.innerHTML = "<p style='text-align:center;'>Login to see your books</p>";
  }
}

// SIGNUP
window.signup = async function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { error } = await supabase.auth.signUp({ email, password });

  if (error) alert(error.message);
  else alert("Signup successful");
};

// LOGIN
window.login = async function () {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    alert(error.message);
  } else {
    currentUser = data.user;
    alert("Login successful");
    loadBooks();
  }
};

// LOGOUT
window.logout = async function () {
  await supabase.auth.signOut();
  currentUser = null;
  bookList.innerHTML = "";
};

/* ================= LOAD ================= */

async function loadBooks() {
  if (!currentUser) return;

  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("user_id", currentUser.id);

  if (error) {
    console.error(error);
    return;
  }

  displayBooks(data);
}

/* ================= DISPLAY ================= */

async function displayBooks(books) {
  bookList.innerHTML = "";

  async function getHistory(bookId) {
    const { data } = await supabase
      .from("borrow_history")
      .select("*")
      .eq("book_id", bookId)
      .order("borrowed_at", { ascending: false })
      .limit(1);

    return data && data.length > 0 ? data[0] : null;
  }

  for (const book of books) {
    const history = await getHistory(book.id);

    let historyText = "";

    if (history) {
      historyText = `
        <p class="history">
          Borrowed: ${new Date(history.borrowed_at).toLocaleString()}
          ${history.returned_at ? `<br>Returned: ${new Date(history.returned_at).toLocaleString()}` : ""}
        </p>
      `;
    }

    const div = document.createElement("div");
    div.className = "book";

    const statusClass =
      book.status === "available" ? "status-available" : "status-borrowed";

    const actionButton =
      book.status === "available"
        ? `<button class="borrow-btn" onclick="borrowBook('${book.id}')">Borrow</button>`
        : `<button class="return-btn" onclick="returnBook('${book.id}')">Return</button>`;

    div.innerHTML = `
      ${book.image_url ? `<img src="${book.image_url}" class="book-img" onclick="openImage('${book.image_url}')">` : ""}

      <h3>${book.title}</h3>
      <p>Author: ${book.author}</p>
      <p>Category: ${book.category}</p>

      ${historyText}

      <span class="status-badge ${statusClass}">
        ${book.status}
      </span>

      <div class="actions">
        ${actionButton}
        <button class="edit-btn" onclick="editBook('${book.id}', '${book.title}', '${book.author}', '${book.category}')">Edit</button>
        <button class="delete-btn" onclick="deleteBook('${book.id}')">Delete</button>
      </div>
    `;

    bookList.appendChild(div);
  }
}

/* ================= ADD + UPDATE ================= */

window.handleSubmit = async function () {
  if (!currentUser) {
    alert("Please login first");
    return;
  }

  const titleInput = document.getElementById("title");
  const authorInput = document.getElementById("author");
  const categoryInput = document.getElementById("category");
  const fileInput = document.getElementById("image"); // ✅ FIX
  const file = fileInput.files[0]; // ✅ FIX

  const title = titleInput.value;
  const author = authorInput.value;
  const category = categoryInput.value;

  if (!title || !author || !category) {
    alert("Fill all fields");
    return;
  }

  let imageUrl = null;

  // 🔹 UPLOAD IMAGE
  if (file) {
    const fileName = Date.now() + "-" + file.name;

    const { error: uploadError } = await supabase.storage
      .from("book-covers")
      .upload(fileName, file);

    if (uploadError) {
      console.error(uploadError);
      alert("Image upload failed");
      return;
    }

    const { data } = supabase.storage
      .from("book-covers")
      .getPublicUrl(fileName);

    imageUrl = data.publicUrl;
  }

  // 🔹 UPDATE OR INSERT
  if (editMode) {
    let updateData = { title, author, category };

    if (imageUrl) {
      updateData.image_url = imageUrl;
    }

    const { error } = await supabase
      .from("books")
      .update(updateData)
      .eq("id", editId);

    if (error) console.error(error);

    editMode = false;
    editId = null;
    document.getElementById("submitBtn").innerText = "Add Book";
  } else {
    const { error } = await supabase
      .from("books")
      .insert([
        {
          title,
          author,
          category,
          user_id: currentUser.id,
          image_url: imageUrl
        }
      ]);

    if (error) console.error(error);
  }

  // CLEAR INPUTS
  titleInput.value = "";
  authorInput.value = "";
  categoryInput.value = "";
  fileInput.value = "";

  loadBooks();
};

/* ================= EDIT ================= */

window.editBook = function (id, title, author, category) {
  const titleInput = document.getElementById("title");
  const authorInput = document.getElementById("author");
  const categoryInput = document.getElementById("category");

  titleInput.value = title;
  authorInput.value = author;
  categoryInput.value = category;

  // FORCE BLINK RESET
  titleInput.classList.remove("editing");
  authorInput.classList.remove("editing");
  categoryInput.classList.remove("editing");

  setTimeout(() => {
    titleInput.classList.add("editing");
    authorInput.classList.add("editing");
    categoryInput.classList.add("editing");
  }, 50);

  editMode = true;
  editId = id;

  document.getElementById("submitBtn").innerText = "Update Book";
};

/* ================= DELETE ================= */

window.deleteBook = async function (id) {
  const { error } = await supabase
    .from("books")
    .delete()
    .eq("id", id);

  if (error) console.error(error);

  loadBooks();
};

/* ================= BORROW / RETURN ================= */

window.borrowBook = async function (id) {
  if (!currentUser) {
    alert("Login first");
    return;
  }

  // 1️⃣ Update book status
  const { error } = await supabase
    .from("books")
    .update({ status: "borrowed" })
    .eq("id", id);

  if (error) {
    console.error(error);
    return;
  }

  // 2️⃣ Insert into history
  const { error: historyError } = await supabase
    .from("borrow_history")
    .insert([
      {
        book_id: id,
        user_id: currentUser.id
      }
    ]);

  if (historyError) {
    console.error(historyError);
  }

  loadBooks();
};

window.returnBook = async function (id) {
  if (!currentUser) {
    alert("Login first");
    return;
  }

  // 1️⃣ Update book status
  const { error } = await supabase
    .from("books")
    .update({ status: "available" })
    .eq("id", id);

  if (error) {
    console.error(error);
    return;
  }

  // 2️⃣ Find latest borrow record (not returned yet)
  const { data, error: fetchError } = await supabase
    .from("borrow_history")
    .select("*")
    .eq("book_id", id)
    .eq("user_id", currentUser.id)
    .is("returned_at", null)
    .order("borrowed_at", { ascending: false })
    .limit(1);

  if (fetchError) {
    console.error(fetchError);
    return;
  }

  if (data.length > 0) {
    const recordId = data[0].id;

    // 3️⃣ Update returned_at
    const { error: updateError } = await supabase
      .from("borrow_history")
      .update({ returned_at: new Date().toISOString() })
      .eq("id", recordId);

    if (updateError) console.error(updateError);
  }

  loadBooks();
};

/* ================= SEARCH ================= */

window.searchBooks = async function () {
  if (!currentUser) return;

  const query = document.getElementById("search").value;

  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("user_id", currentUser.id)
    .ilike("title", `%${query}%`);

  if (error) {
    console.error(error);
    return;
  }

  displayBooks(data);
};

/* ================= INIT ================= */

checkUser();

window.openImage = function (src) {
  document.getElementById("imageModal").style.display = "block";
  document.getElementById("modalImg").src = src;
};

window.closeImage = function () {
  document.getElementById("imageModal").style.display = "none";
};