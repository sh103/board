"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchPosts } from "@/lib/posts";
import PostForm from "./PostForm";
import PostList from "./PostList";
import styles from "./Board.module.css";

// 쓰기 칸 + 목록. 처음 열 때, 그리고 글을 남긴 뒤 목록을 다시 불러온다.
export default function Board() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error

  const load = useCallback(async () => {
    try {
      setPosts(await fetchPosts());
      setStatus("ready");
    } catch (err) {
      // 3-3: 불러오기 실패 — 화면은 깨지지 않고 안내만
      console.error("목록 불러오기 실패:", err);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <PostForm onSaved={load} />

      {status === "loading" && <p className={styles.info}>한마디를 불러오는 중…</p>}
      {status === "error" && (
        <p className={styles.error} role="alert">
          목록을 불러오지 못했어요
        </p>
      )}
      {status === "ready" && <PostList posts={posts} />}
    </>
  );
}
