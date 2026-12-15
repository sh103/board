import { getSupabase } from "./supabase.js";

// 계약표 (SPEC.md 3장)

// GET: 최신순 100개
export async function fetchPosts() {
  const { data, error } = await getSupabase()
    .from("posts")
    .select("id, name, message, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data;
}

// POST: 이름과 한마디 남기기 (앞뒤 공백 제거)
export async function addPost({ name, message }) {
  const { error } = await getSupabase()
    .from("posts")
    .insert({ name: name.trim(), message: message.trim() });
  if (error) throw error;
}
