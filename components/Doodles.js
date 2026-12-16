import styles from "./Doodles.module.css";

// 바탕에 천천히 떠다니는 낙서들 (꾸밈이라 화면 읽기에서는 숨김)
const DOODLES = [
  { ch: "♥", x: 6, y: 12, s: 26, d: 0 },
  { ch: "✿", x: 90, y: 8, s: 30, d: 1.2 },
  { ch: "★", x: 94, y: 46, s: 22, d: 2.4 },
  { ch: "✎", x: 3, y: 52, s: 28, d: 0.6 },
  { ch: "♪", x: 8, y: 84, s: 26, d: 1.8 },
  { ch: "☺", x: 91, y: 82, s: 28, d: 3 },
  { ch: "✦", x: 50, y: 95, s: 20, d: 2 },
];

export default function Doodles() {
  return (
    <div className={styles.layer} aria-hidden="true">
      {DOODLES.map((d, i) => (
        <span
          key={i}
          className={styles.doodle}
          data-kind={d.ch === "♥" ? "heart" : d.ch === "✎" ? "pencil" : undefined}
          style={{ left: `${d.x}%`, top: `${d.y}%`, fontSize: d.s, animationDelay: `${d.d}s` }}
        >
          {d.ch}
        </span>
      ))}
    </div>
  );
}
