"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { fetchPosts } from "@/lib/posts";
import Hero from "./Hero";
import Ticker from "./Ticker";
import PostForm from "./PostForm";
import PostList from "./PostList";
import styles from "./Board.module.css";

// 머리 + 흐르는 띠 + 쓰기 칸 + 목록. 처음 열 때, 그리고 글을 남긴 뒤 목록을 다시 불러온다.
export default function Board() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [fresh, setFresh] = useState(() => new Set()); // 방금 새로 나타난 글 id (톡 튀어나오게)
  const known = useRef(null); // 지난번에 본 글 id 들 (처음 불러올 때는 null)
  const [stale, setStale] = useState(false); // 다시 불러오기만 실패: 목록은 그대로 두고 작은 안내

  const load = useCallback(async () => {
    try {
      const data = await fetchPosts();
      const before = known.current;
      setFresh(before ? new Set(data.filter((p) => !before.has(p.id)).map((p) => p.id)) : new Set());
      known.current = new Set(data.map((p) => p.id));
      setPosts(data);
      setStatus("ready");
      setStale(false);
    } catch (err) {
      // 3-3: 불러오기 실패 — 화면은 깨지지 않고 안내만
      console.error("목록 불러오기 실패:", err);
      if (known.current) {
        // 이미 목록을 본 뒤(예: 글 저장 직후)라면 목록을 지우지 않는다.
        // 지우면 저장이 안 된 줄 알고 같은 글을 또 올리기 쉽다.
        setStale(true);
      } else {
        setStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Hero posts={posts} ready={status === "ready"} />
      <Ticker posts={posts} />

      <PostForm onSaved={load} />

      {status === "loading" && (
        <>
          <p className={styles.info}>한마디를 불러오는 중…</p>
          <div className={styles.skeleton} aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className={styles.ghost} style={{ "--i": i }} />
            ))}
          </div>
        </>
      )}
      {status === "error" && (
        <p className={styles.error} role="alert">
          목록을 불러오지 못했어요
        </p>
      )}
      {stale && (
        <p className={styles.stale} role="status">
          새 글을 불러오지 못했어요. 잠시 후 새로고침해 주세요.
        </p>
      )}
      {status === "ready" && <PostList posts={posts} fresh={fresh} />}
    </>
  );
}
