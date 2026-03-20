# 📚 Book Library App

A full-stack web application that allows users to manage books, upload book covers, and track borrowing history. Built with a modern backend using Supabase and deployed on Netlify.

---

## 🚀 Live Demo

👉 https://dadapeer-book-library.netlify.app

---

## ✨ Features

### 🔐 Authentication

* User Signup & Login
* Secure session handling using Supabase Auth
* User-specific data (each user sees only their books)

---

### 📖 Book Management

* Add new books with title, author, and category
* Edit existing book details
* Delete books with confirmation
* Search books by title

---

### 🖼️ Book Cover Upload

* Upload book cover images
* Images stored in Supabase Storage
* Real-time image preview in UI
* Full-screen modal view on click

---

### 🔄 Borrow & Return System

* Borrow books with one click
* Return books and update status
* Dynamic status badges (Available / Borrowed)

---

### 📊 Borrowing History

* Tracks:

  * Who borrowed the book
  * When it was borrowed
  * When it was returned
* Displays latest history in UI

---

### 🎨 UI/UX Features

* Glassmorphism design
* Animated gradient background
* Hover effects and transitions
* Image zoom + modal preview
* Responsive layout

---

## 🛠️ Tech Stack

### Frontend

* HTML
* CSS (Custom styling + animations)
* JavaScript (Vanilla JS)

### Backend (BaaS)

* Supabase

  * Database (PostgreSQL)
  * Authentication
  * Storage (for images)

### Deployment

* Netlify

---

## 🗂️ Project Structure

```
book-library-app/
│
├── index.html        # Main UI
├── style.css         # Styling & animations
├── app.js            # Core logic (CRUD, auth, history)
├── supabase.js       # Supabase configuration
└── README.md         # Project documentation
```

---

## ⚙️ Setup Instructions (Run Locally)

1. Clone the repository:

```
git clone https://github.com/YOUR_USERNAME/book-library-app.git
```

2. Open the project folder in VS Code

3. Configure Supabase:

* Create a Supabase project
* Add your project URL and API key in `supabase.js`

4. Run the project:

* Open `index.html` in browser

---

## 🔐 Environment Variables (Important)

Make sure you configure:

* Supabase URL
* Supabase Anon Key

Inside:

```
supabase.js
```

---

## 📌 Future Improvements

* Category-based filtering
* Admin dashboard
* Analytics (most borrowed books)
* Drag & drop image upload
* Dark/Light mode toggle

---

## 👨‍💻 Author

**Dadapeer**

---

## ⭐ Final Note

This project demonstrates full-stack development using modern tools like Supabase and Netlify. It covers real-world features such as authentication, cloud storage, and user-specific data handling.

If you found this useful, consider giving it a ⭐ on GitHub!
