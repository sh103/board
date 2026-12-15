import Board from "@/components/Board";
import Doodles from "@/components/Doodles";
import styles from "./page.module.css";

// 머리(제목·숫자 원)는 글 목록을 알아야 해서 Board 안에서 그린다
export default function Home() {
  return (
    <>
      <Doodles />
      <div className={styles.wrap}>
        <Board />
      </div>
    </>
  );
}
