"use client";

import { useState } from "react";
import { addPost } from "@/lib/posts";
import NoticeDialog from "./NoticeDialog";
import styles from "./PostForm.module.css";

// 글자 수 제한 (SPEC.md 2장)
const NAME_MAX = 20;
const MESSAGE_MAX = 200;

// 글자 수는 DB(char_length)와 똑같이 센다: 이모지 같은 글자도 하나 = 1
const countChars = (text) => [...text].length;
const cutChars = (text, max) => (countChars(text) > max ? [...text].slice(0, max).join("") : text);

// 저장 → 입력칸 비우기 → 목록 다시 불러오기(onSaved)
export default function PostForm({ onSaved }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState(""); // 화면에 띄울 안내 문구
  const [saving, setSaving] = useState(false); // 저장 중이면 버튼 잠금
  // 알림 창: { field: 닫힌 뒤 커서를 옮길 칸 id, lines: 보여 줄 문장들 } 또는 null
  const [popup, setPopup] = useState(null);
  const [burst, setBurst] = useState(0); // 저장 성공 횟수 → 하트 터짐 다시 그리기

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return; // 3-4: 두 번 눌림 막기

    // 3-1: 비었거나 공백뿐이면 보내지 않고, 알림 창을 띄운 뒤 빈 칸으로 커서를 옮긴다
    if (!name.trim() || !message.trim()) {
      setNotice("이름과 한마디를 모두 적어 주세요");
      setPopup({
        field: name.trim() ? "message" : "name",
        lines: ["이름과 한마디를 모두 적어 주세요.", "빈칸을 채워서 다시 입력해 주세요."],
      });
      return;
    }

    // 3-5: 글자 수를 넘으면 보내지 않고, 넘친 칸을 알려 준다 (입력칸 제한을 우회한 경우까지 한 번 더)
    // 두 칸 다 넘치면 둘 다 알려 주고, 커서는 이름 칸으로.
    const nameTooLong = countChars(name.trim()) > NAME_MAX;
    const messageTooLong = countChars(message.trim()) > MESSAGE_MAX;
    if (nameTooLong || messageTooLong) {
      const what =
        nameTooLong && messageTooLong
          ? `이름은 ${NAME_MAX}자, 한마디는 ${MESSAGE_MAX}자`
          : nameTooLong
            ? `이름은 ${NAME_MAX}자`
            : `한마디는 ${MESSAGE_MAX}자`;
      setNotice(`${what}까지 쓸 수 있어요`);
      setPopup({
        field: nameTooLong ? "name" : "message",
        lines: [`${what}까지 쓸 수 있어요.`, "조금 줄여서 다시 입력해 주세요."],
      });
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
    setBurst((n) => n + 1); // 하트가 퐁 터짐
    await onSaved(); // 목록 다시 불러오기 (실패하면 목록 쪽에서 안내)
  }

  const used = countChars(message) / MESSAGE_MAX; // 글자 막대 (0~1)

  return (
    <section id="write" className={styles.wrapper}>
      {/* 카드 위에 붙은 이름표: 오른쪽 아래가 둥글게 파여 카드와 이어짐 */}
      <p className={styles.tab} aria-hidden="true"><span className={styles.pencil}>✎</span> 한마디 쓰기</p>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.label} htmlFor="name">이름</label>
        <input
          id="name"
          className={styles.field}
          placeholder="예) 민지"
          autoComplete="off"
          spellCheck={false}
          value={name}
          onChange={(e) => setName(cutChars(e.target.value, NAME_MAX))}
        />

        <label className={styles.label} htmlFor="message">한마디</label>
        <textarea
          id="message"
          className={styles.field}
          rows={3}
          placeholder="따뜻한 한마디를 적어 주세요…"
          autoComplete="off"
          value={message}
          onChange={(e) => setMessage(cutChars(e.target.value, MESSAGE_MAX))}
        />
        <div className={styles.meter} aria-hidden="true">
          <i
            style={{ width: `${used * 100}%` }}
            data-level={used >= 0.95 ? "full" : used >= 0.8 ? "near" : undefined}
          />
        </div>

        {notice && (
          <p className={styles.notice} role="alert">
            {notice}
          </p>
        )}

        <div className={styles.row}>
          <span className={styles.count}>
            {countChars(message)} / {MESSAGE_MAX}
          </span>
          <span className={styles.buttonWrap}>
            <button type="submit" className={styles.button} disabled={saving}>
              {saving ? "남기는 중…" : "남기기"}
            </button>
            {burst > 0 && (
              <span key={burst} className={styles.burst} aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <i key={i} style={{ "--a": `${i * 45}deg` }}>
                    ♥
                  </i>
                ))}
              </span>
            )}
          </span>
        </div>

        <NoticeDialog
          open={popup !== null}
          title="잠깐만요!"
          onClose={() => {
            const id = popup?.field;
            setPopup(null);
            if (id) document.getElementById(id)?.focus(); // 고칠 칸으로 커서 이동
          }}
        >
          {popup?.lines.map((line, i) => (
            <span key={i}>
              {i > 0 && <br />}
              {line}
            </span>
          ))}
        </NoticeDialog>
      </form>
    </section>
  );
}
