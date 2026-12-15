"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./Hero.module.css";

const TITLE = "우리반 한마디 보드";

// 한국 시간 기준 날짜 열쇠 "2026-12-15" (시각이 이상하면 null)
const dayFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" });
function dayKey(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : dayFormat.format(d);
}

// 숫자가 0 에서 목표까지 올라가는 움직임
function useCountUp(target, ms = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(target);
      return;
    }
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - start) / ms);
      setValue(Math.round(target * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

// 머리: 큰 제목 카드 + 숫자 원(3초마다 바뀜) + 쓰러 가기 카드 (벤토 배치)
export default function Hero({ posts, ready }) {
  const stats = useMemo(() => {
    const today = dayKey(new Date());
    return [
      { n: posts.length, plus: posts.length >= 100, label: "마디가 모였어요" },
      { n: new Set(posts.map((p) => (p.name ?? "").trim())).size, label: "명이 남겼어요" },
      { n: posts.filter((p) => dayKey(p.created_at) === today).length, label: "마디, 오늘" },
    ];
  }, [posts]);

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % stats.length), 3000);
    return () => clearInterval(id);
  }, [paused, stats.length]);

  const stat = stats[index];
  const shown = useCountUp(ready ? stat.n : 0);

  return (
    <header className={styles.hero}>
      {/* 큰 제목 카드 */}
      <div className={styles.main}>
        <span className={styles.sticker} aria-hidden="true">✎</span>
        <h1 className={styles.title} aria-label={`${TITLE} ♥`}>
          {[...TITLE].map((ch, i) =>
            ch === " " ? (
              " "
            ) : (
              <span key={i} className={styles.letter} style={{ "--i": i }} aria-hidden="true">
                {ch}
              </span>
            )
          )}{" "}
          <span className={styles.heart} aria-hidden="true">♥</span>
        </h1>
        <p className={styles.lead}>오늘 하고 싶은 말, 한마디 남겨 주세요</p>
      </div>

      <div className={styles.side}>
        {/* 숫자 원: 마우스를 올리면 멈춤 */}
        <div
          className={styles.stat}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div key={index} className={styles.statInner}>
            <strong className={styles.statNum}>
              {ready ? shown : "…"}
              {stat.plus && "+"}
            </strong>
            <span className={styles.statLabel}>{stat.label}</span>
          </div>
          <div className={styles.dots}>
            {stats.map((s, i) => (
              <button
                key={i}
                type="button"
                className={i === index ? `${styles.dot} ${styles.dotOn}` : styles.dot}
                aria-label={`${s.label} 보기`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </div>

        {/* 쓰러 가기 카드: 오른쪽 아래가 파여 있고 거기에 화살표 동그라미 */}
        <a href="#write" className={styles.cta}>
          <span className={styles.ctaText}>
            한마디
            <br />
            남기러 가기
          </span>
          <span className={styles.arrow} aria-hidden="true">↓</span>
        </a>
      </div>
    </header>
  );
}
