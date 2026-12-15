import PostForm from "@/components/PostForm";
import PostList from "@/components/PostList";
import { fakePosts } from "@/lib/fakePosts";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.wrap}>
      <header className={styles.header}>
        <h1 className={styles.title}>
          우리반 한마디 보드 <span className={styles.heart}>♥</span>
        </h1>
        <p className={styles.lead}>오늘 하고 싶은 말, 한마디 남겨 주세요</p>
      </header>

      <PostForm />
      <PostList posts={fakePosts} />
    </div>
  );
}
