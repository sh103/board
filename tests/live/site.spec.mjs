// 3-실제사이트: 배포된 진짜 사이트를 "읽기만" 해서 확인한다. 글은 쓰지 않는다.
import { test, expect } from "@playwright/test";

// 진짜 사이트를 열면서 DB 에서 온 목록 대답을 함께 받아 둔다
async function openLive(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const listResponse = page.waitForResponse(
    (r) => r.url().includes("/rest/v1/posts") && r.request().method() === "GET",
    { timeout: 20_000 }
  );
  const res = await page.goto("/");
  const api = await listResponse;
  return { res, api, rows: await api.json(), errors };
}

test.describe("배포된 사이트", () => {
  test("주소가 열리고(https) 제목이 보인다", async ({ page }) => {
    const { res } = await openLive(page);
    expect(res.status()).toBe(200);
    expect(page.url()).toMatch(/^https:\/\//);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("우리반 한마디 보드");
  });

  test("DB 연결 성공: 목록을 받아 오고 오류 안내가 없다", async ({ page }) => {
    const { api } = await openLive(page);
    expect(api.status()).toBe(200);
    await expect(page.getByText("목록을 불러오지 못했어요")).toHaveCount(0);
  });

  test("받은 글 수와 화면의 카드 수가 같다 (100개 이하)", async ({ page }) => {
    const { rows } = await openLive(page);
    expect(rows.length).toBeLessThanOrEqual(100);
    await expect(page.locator("article")).toHaveCount(rows.length);
  });

  test("DB 가 최신순으로 보내 준다", async ({ page }) => {
    const { rows } = await openLive(page);
    const times = rows.map((r) => Date.parse(r.created_at));
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  test("DB 의 모든 글이 규칙에 맞다 (4칸, 이름 1~20자, 한마디 1~200자, 빈 글 없음)", async ({ page }) => {
    const { rows } = await openLive(page);
    const len = (s) => [...s.replace(/^[\s 　﻿]+|[\s 　﻿]+$/g, "")].length;
    for (const r of rows) {
      expect(Object.keys(r).sort()).toEqual(["created_at", "id", "message", "name"]);
      expect(len(r.name ?? ""), `이름: ${r.id}`).toBeGreaterThanOrEqual(1);
      expect(len(r.name ?? ""), `이름: ${r.id}`).toBeLessThanOrEqual(20);
      expect(len(r.message ?? ""), `한마디: ${r.id}`).toBeGreaterThanOrEqual(1);
      expect(len(r.message ?? ""), `한마디: ${r.id}`).toBeLessThanOrEqual(200);
      expect(Number.isNaN(Date.parse(r.created_at))).toBe(false);
    }
  });

  test("사이트 코드 안에 비밀 열쇠(secret·service_role)가 없다", async ({ page, request }) => {
    await openLive(page);
    const srcs = await page.locator("script[src]").evaluateAll((els) => els.map((e) => e.src));
    expect(srcs.length).toBeGreaterThan(0);
    for (const src of srcs) {
      const body = await (await request.get(src)).text();
      expect(body, src).not.toMatch(/sb_secret_[A-Za-z0-9_-]{10,}|service_role/);
    }
  });

  test("화면 오류가 없다", async ({ page }) => {
    const { errors } = await openLive(page);
    await expect(page.locator("article").first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("휴대폰 화면에서도 옆으로 넘치지 않는다", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openLive(page);
    await expect(page.locator("article").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
});
