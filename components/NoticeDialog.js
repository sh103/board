"use client";

import { useEffect, useRef } from "react";
import styles from "./NoticeDialog.module.css";

// 보드와 어울리는 메모지 모양 알림 창.
// open 이 true 가 되면 뜨고, "다시 적을게요"·Esc·바깥 클릭으로 닫히면 onClose 를 부른다.
export default function NoticeDialog({ open, title, children, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()} // 바깥(배경) 클릭
      aria-labelledby="notice-title"
    >
      <div className={styles.note}>
        <p id="notice-title" className={styles.title}>{title}</p>
        <p className={styles.body}>{children}</p>
        <button type="button" className={styles.button} onClick={() => ref.current.close()} autoFocus>
          다시 적을게요
        </button>
      </div>
    </dialog>
  );
}
