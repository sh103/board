"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchPosts } from "@/lib/posts";
import PostForm from "./PostForm";
import PostList from "./PostList";

// 쓰기 칸 + 목록. 처음 열 때, 그리고 글을 남긴 뒤 목록을 다시 불러온다.
export default function Board() {
  const [posts, setPosts] = useState([]);

  const load = useCallback(async () => {
    setPosts(await fetchPosts());
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PostForm onSaved={load} />
      <PostList posts={posts} />
    </>
  );
}
