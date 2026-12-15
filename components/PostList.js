import { formatTime } from "@/lib/formatTime";
import styles from "./PostList.module.css";

// 3-5: 빈 줄이 2줄 이상(줄바꿈 3번 이상) 이어지면 빈 줄 하나만 남겨 보여 준다 (저장된 글은 그대로).
// 띄어쓰기·탭·전각 빈칸만 있는 줄도 빈 줄로 친다. 줄바꿈은 \n, \r\n, 옛 맥 방식 \r,
// 유니코드 줄·문단 나눔(\u2028, \u2029)을 모두 센다. 값이 없으면(null) 빈 글자로.
function tidy(text) {
  return (text ?? "").replace(/(?:[ \t\u00a0\u3000]*(?:\r\n|\r|\n|\u2028|\u2029)){3,}/g, "\n\n");
}

// 최신 글이 맨 위 (created_at 내림차순)
export default function PostList({ posts }) {
  // 3-2: 글이 하나도 없을 때
  if (posts.length === 0) {
    return <p className={styles.empty}>아직 한마디가 없어요. 첫 마디를 남겨 주세요!</p>;
  }

  const sorted = [...posts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <section className={styles.board}>
      {sorted.map((post) => (
        <article key={post.id} className={styles.note}>
          <p className={styles.message}>{tidy(post.message)}</p>
          <div className={styles.meta}>
            <span className={styles.name}>{post.name}</span>
            <time className={styles.time} dateTime={post.created_at}>
              {formatTime(post.created_at)}
            </time>
          </div>
        </article>
      ))}
    </section>
  );
}
