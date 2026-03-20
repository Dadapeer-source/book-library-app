import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://aivoarhhkluwvyhazayh.supabase.co";
const SUPABASE_KEY = "sb_publishable_KbXMU7HfKRb_8ejEBUwOnA_G9FAtiEh";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);