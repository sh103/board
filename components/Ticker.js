import styles from "./Ticker.module.css";

// 최근 한마디가 옆으로 흘러가는 띠. 아래 목록과 같은 내용이라 화면 읽기에서는 숨긴다.
export default function Ticker({ posts }) {
  if (posts.length === 0) return null;

  const items = posts.slice(0, 12).map((p) => {
    const text = (p.message ?? "").replace(/\s+/g, " ").trim();
    return {
      id: p.id,
      text: text.length > 40 ? text.slice(0, 40) + "…" : text,
      name: p.name,
    };
  });
  // 끊김 없이 돌도록 같은 줄을 두 번 이어 붙인다
  const loop = [...items, ...items];

  return (
    <div className={styles.ticker} aria-hidden="true">
      <div className={styles.track} style={{ "--dur": `${Math.max(18, items.length * 5)}s` }}>
        {loop.map((it, i) => (
          <span key={`${it.id}-${i}`} className={styles.item}>
            <span className={styles.quote}>“{it.text}”</span>
            <span className={styles.who}>— {it.name}</span>
            <span className={styles.sep}>✿</span>
          </span>
        ))}
      </div>
    </div>
  );
}
