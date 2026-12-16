// 1-안전점검: 열쇠가 새지 않는지, 시각 모양이 맞는지 (브라우저 없이)
import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { formatTime } from "../../lib/formatTime.js";

const git = (cmd) => execSync(`git ${cmd}`, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

// 열쇠처럼 생긴 글자 (값 자체는 어디에도 적지 않고 "모양"으로만 찾는다)
const KEY_LIKE = [
  /sb_(?:publishable|secret)_[A-Za-z0-9_-]{10,}/, // Supabase 새 열쇠
  /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/, // 옛 JWT 열쇠
  /[a-z0-9]{20}\.supabase\.co/, // 프로젝트 주소
];

test.describe("비밀 지키기", () => {
  test(".env.local 은 깃에 올라가 있지 않다", () => {
    expect(git("ls-files").split("\n")).not.toContain(".env.local");
  });

  test(".env.local 은 깃 제외 목록에 들어 있다", () => {
    expect(() => git("check-ignore -q .env.local")).not.toThrow();
  });

  test("깃에 올라간 파일 어디에도 열쇠 값이 없다", () => {
    const files = git("ls-files").split("\n").filter(Boolean);
    for (const f of files) {
      if (/\.(png|jpg|ico|woff2?)$/.test(f)) continue;
      const text = readFileSync(f, "utf8");
      for (const re of KEY_LIKE) expect(re.test(text), `${f} 에 열쇠 모양 글자`).toBe(false);
    }
  });

  test("지금까지의 저장 기록(커밋) 전체에도 열쇠 값이 없다", () => {
    const history = git("log --all -p");
    for (const re of KEY_LIKE) expect(re.test(history)).toBe(false);
  });

  test("열쇠 안내 파일(.env.example)은 이름만 있고 값은 비어 있다", () => {
    const lines = readFileSync(".env.example", "utf8").split(/\r?\n/).filter((l) => /^[A-Z_]+=/.test(l));
    expect(lines.map((l) => l.split("=")[0])).toEqual([
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    ]);
    for (const l of lines) expect(l.split("=")[1]).toBe("");
  });

  test("코드는 열쇠를 이름(process.env)으로만 읽고, 위험한 service_role 열쇠는 쓰지 않는다", () => {
    const src = readFileSync("lib/supabase.js", "utf8");
    expect(src).toContain("process.env.NEXT_PUBLIC_SUPABASE_URL");
    expect(src).toContain("process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    const code = git("ls-files app components lib").split("\n").filter(Boolean);
    for (const f of code) expect(readFileSync(f, "utf8")).not.toMatch(/service_role|SERVICE_ROLE/);
  });
});

test.describe("시각 모양 (한국 시간)", () => {
  test('"12월 15일 오후 3:20" 꼴로 보인다', () => {
    expect(formatTime("2026-12-15T06:20:00Z")).toBe("12월 15일 오후 3:20");
  });

  test("한국 시간 자정 넘어가면 날짜가 바뀐다", () => {
    expect(formatTime("2026-12-14T15:05:00Z")).toBe("12월 15일 오전 12:05");
  });

  test("분은 두 자리로 (3:05)", () => {
    expect(formatTime("2026-12-15T06:05:00Z")).toBe("12월 15일 오후 3:05");
  });
});
