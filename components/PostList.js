import { formatTime } from "@/lib/formatTime";
import styles from "./PostList.module.css";

// 최신 글이 맨 위 (created_at 내림차순)
export default function PostList({ posts }) {
  const sorted = [...posts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <section className={styles.board}>
      {sorted.map((post) => (
        <article key={post.id} className={styles.note}>
          <p className={styles.message}>{post.message}</p>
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
