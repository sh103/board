"use client";

import { useState } from "react";
import { addPost } from "@/lib/posts";
import NoticeDialog from "./NoticeDialog";
import styles from "./PostForm.module.css";

// 글자 수 제한 (SPEC.md 2장)
const NAME_MAX = 20;
const MESSAGE_MAX = 200;

// 저장 → 입력칸 비우기 → 목록 다시 불러오기(onSaved)
export default function PostForm({ onSaved }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState(""); // 화면에 띄울 안내 문구
  const [saving, setSaving] = useState(false); // 저장 중이면 버튼 잠금
  const [emptyField, setEmptyField] = useState(null); // 빈 칸 알림 창: 닫힌 뒤 커서를 옮길 칸 id

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return; // 3-4: 두 번 눌림 막기

    // 3-1: 비었거나 공백뿐이면 보내지 않고, 알림 창을 띄운 뒤 빈 칸으로 커서를 옮긴다
    if (!name.trim() || !message.trim()) {
      setNotice("이름과 한마디를 모두 적어 주세요");
      setEmptyField(name.trim() ? "message" : "name");
      return;
    }

    // 3-5: 글자 수를 넘으면 보내지 않는다 (입력칸 제한을 우회한 경우까지 한 번 더)
    if (name.trim().length > NAME_MAX || message.trim().length > MESSAGE_MAX) {
      setNotice(`이름은 ${NAME_MAX}자, 한마디는 ${MESSAGE_MAX}자까지 쓸 수 있어요`);
      return;
    }

    setNotice("");
    setSaving(true);
    try {
      await addPost({ name, message });
    } catch (err) {
      // 3-4: 저장 실패 — 적어 둔 글은 지우지 않는다
      console.error("저장 실패:", err);
      setNotice("저장하지 못했어요. 다시 눌러 주세요");
      setSaving(false);
      return;
    }

    setName("");
    setMessage("");
    setSaving(false);
    await onSaved(); // 목록 다시 불러오기 (실패하면 목록 쪽에서 안내)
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

      {notice && (
        <p className={styles.notice} role="alert">
          {notice}
        </p>
      )}

      <div className={styles.row}>
        <span className={styles.count}>
          {message.length} / {MESSAGE_MAX}
        </span>
        <button type="submit" className={styles.button} disabled={saving}>
          {saving ? "남기는 중…" : "남기기"}
        </button>
      </div>

      <NoticeDialog
        open={emptyField !== null}
        title="잠깐만요!"
        onClose={() => {
          const id = emptyField;
          setEmptyField(null);
          document.getElementById(id)?.focus(); // 빈 칸으로 커서 이동
        }}
      >
        이름과 한마디를 모두 적어 주세요.
        <br />
        빈칸을 채워서 다시 입력해 주세요.
      </NoticeDialog>
    </form>
  );
}
