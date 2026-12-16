// 검수(테스트) 설정 — `npm test` 로 실행. 통과는 초록 ✓, 실패는 빨강 ✘.
// 진짜 DB 에는 글을 쓰지 않는다: 화면 검사는 가짜 응답으로, 실제 사이트 검사는 읽기만.
import { defineConfig } from "@playwright/test";

export default defineConfig({
  timeout: 30_000,
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    channel: "chrome", // 이 컴퓨터에 깔린 크롬을 그대로 쓴다
    headless: true,
  },
  projects: [
    { name: "1-안전점검", testDir: "tests/unit" },
    { name: "2-화면검사", testDir: "tests/e2e", use: { baseURL: "http://localhost:3000" } },
    {
      name: "3-실제사이트",
      testDir: "tests/live",
      use: { baseURL: process.env.LIVE_URL || "https://board-henna-eight.vercel.app" },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
