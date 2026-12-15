"use client";

import { useState } from "react";
import styles from "./PostForm.module.css";

// 글자 수 제한 (SPEC.md 2장)
const NAME_MAX = 20;
const MESSAGE_MAX = 200;

// 지금은 모양만. 저장은 묶음 2에서 붙인다.
export default function PostForm() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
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
