"use client";

import { useState } from "react";
import { addPost } from "@/lib/posts";
import styles from "./PostForm.module.css";

// 글자 수 제한 (SPEC.md 2장)
const NAME_MAX = 20;
const MESSAGE_MAX = 200;

// 저장 → 입력칸 비우기 → 목록 다시 불러오기(onSaved)
// 빈 글 막기·실패 안내·두 번 눌림 막기는 묶음 3에서 붙인다.
export default function PostForm({ onSaved }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    await addPost({ name, message });
    setName("");
    setMessage("");
    await onSaved();
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.label} htmlFor="name">이름</label>
      <input
        id="name"
        className={styles.field}
        maxLength={NAME_MAX}
        placeholder="예) 민지"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      <label className={styles.label} htmlFor="message">한마디</label>
      <textarea
        id="message"
        className={styles.field}
        rows={3}
        maxLength={MESSAGE_MAX}
        placeholder="따뜻한 한마디를 적어 주세요"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
      />

      <div className={styles.row}>
        <span className={styles.count}>
          {message.length} / {MESSAGE_MAX}
        </span>
        <button type="submit" className={styles.button}>남기기</button>
      </div>
    </form>
  );
}
