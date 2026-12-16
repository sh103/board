// 2-화면검사: SPEC.md 를 한 줄씩 화면에서 확인한다 (가짜 Supabase 사용, 진짜 DB 는 건드리지 않음)
import { test, expect } from "@playwright/test";
import { mockSupabase, makePosts } from "./mock.mjs";

const cards = (page) => page.locator("article");
const cardMessage = (page, i) => cards(page).nth(i).locator("[class*=message]");

async function open(page, opts) {
  const state = await mockSupabase(page, opts);
  await page.goto("/");
  return state;
}

async function write(page, name, message) {
  await page.locator("#name").fill(name);
  await page.locator("#message").fill(message);
  await page.getByRole("button", { name: "남기기" }).click();
}

// ───────────────────────── 1. 화면 모양 ─────────────────────────
test.describe("화면 모양 (SPEC 1장)", () => {
  test("제목과 안내 문구가 보인다", async ({ page }) => {
    await open(page, { list: makePosts(2) });
    await expect(page.getByRole("heading", { level: 1 })).toContainText("우리반 한마디 보드");
    await expect(page.getByText("오늘 하고 싶은 말, 한마디 남겨 주세요")).toBeVisible();
  });

  test("이름 칸(한 줄), 한마디 칸(여러 줄), 남기기 버튼이 있다", async ({ page }) => {
    await open(page);
    await expect(page.locator("input#name")).toBeVisible();
    await expect(page.locator("textarea#message")).toBeVisible();
    await expect(page.getByRole("button", { name: "남기기" })).toBeEnabled();
  });

  test('"한마디 남기러 가기"를 누르면 쓰기 칸으로 간다', async ({ page }) => {
    await open(page, { list: makePosts(8) });
    await page.getByRole("link", { name: /남기러 가기/ }).click();
    await expect(page).toHaveURL(/#write$/);
    await expect(page.locator("#write")).toBeInViewport();
  });

  test("숫자 원: 모인 마디 수 / 남긴 사람 수가 맞다", async ({ page }) => {
    const list = makePosts(3);
    list[2].name = list[0].name; // 같은 사람이 두 번 → 사람은 2명
    await open(page, { list });
    await expect(cards(page)).toHaveCount(3);
    await page.getByRole("button", { name: "마디가 모였어요 보기" }).click();
    await expect(page.locator("[class*=statNum]")).toHaveText("3");
    await page.getByRole("button", { name: "명이 남겼어요 보기" }).click();
    await expect(page.locator("[class*=statNum]")).toHaveText("2");
  });

  test("만들지 않기로 한 기능(로그인·댓글·좋아요·고치기·지우기)이 화면에 없다", async ({ page }) => {
    await open(page, { list: makePosts(3) });
    await expect(cards(page)).toHaveCount(3);
    for (const word of ["로그인", "회원가입", "댓글", "좋아요", "수정", "삭제", "지우기", "관리자"]) {
      await expect(page.getByRole("button", { name: word })).toHaveCount(0);
      await expect(page.getByRole("link", { name: word })).toHaveCount(0);
    }
  });

  test("휴대폰 화면(390px)에서도 옆으로 넘치지 않는다", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page, { list: makePosts(5) });
    await expect(cards(page)).toHaveCount(5);
    const over = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(over).toBe(false);
  });
});

// ───────────────────────── 2. 목록 읽기 ─────────────────────────
test.describe("목록 읽기 (계약표 GET)", () => {
  test("약속대로 요청한다: 4칸만, 최신순, 100개까지", async ({ page }) => {
    const state = await open(page, { list: makePosts(1) });
    await expect(cards(page)).toHaveCount(1);
    const url = state.gets[0];
    expect(url.searchParams.get("select")).toBe("id,name,message,created_at");
    expect(url.searchParams.get("order")).toBe("created_at.desc");
    expect(url.searchParams.get("limit")).toBe("100");
  });

  test("최신 글이 맨 위에 온다 (순서가 섞여 와도)", async ({ page }) => {
    const [a, b, c] = makePosts(3); // a 가 가장 최신
    await open(page, { list: [c, a, b] });
    await expect(cardMessage(page, 0)).toHaveText(a.message);
    await expect(cardMessage(page, 1)).toHaveText(b.message);
    await expect(cardMessage(page, 2)).toHaveText(c.message);
  });

  test('카드마다 이름 · 한마디 · 시각("12월 15일 오후 3:20")이 있다', async ({ page }) => {
    await open(page, {
      list: [{ id: "x", name: "민지", message: "안녕 친구들", created_at: "2026-12-15T06:20:00Z" }],
    });
    const card = cards(page).first();
    await expect(card.locator("[class*=name]")).toHaveText("민지");
    await expect(card.locator("[class*=message]")).toHaveText("안녕 친구들");
    await expect(card.locator("time")).toHaveText("12월 15일 오후 3:20");
  });

  test("글이 없으면 빈 상태 안내가 뜬다", async ({ page }) => {
    await open(page, { list: [] });
    await expect(page.getByText("아직 한마디가 없어요. 첫 마디를 남겨 주세요!")).toBeVisible();
  });

  test('불러오기에 실패하면 "목록을 불러오지 못했어요"가 뜨고 화면은 그대로 쓸 수 있다', async ({ page }) => {
    await open(page, { failGet: true });
    await expect(page.getByText("목록을 불러오지 못했어요")).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("#name")).toBeEditable();
  });
});

// ───────────────────────── 3. 한마디 남기기 ─────────────────────────
test.describe("한마디 남기기 (계약표 POST)", () => {
  test("남기면 저장 → 입력칸이 비고 → 새 글이 맨 위에 보인다", async ({ page }) => {
    const state = await open(page, { list: makePosts(2) });
    await expect(cards(page)).toHaveCount(2);
    await write(page, "하늘", "오늘도 화이팅");
    await expect(cards(page)).toHaveCount(3);
    await expect(cardMessage(page, 0)).toHaveText("오늘도 화이팅");
    await expect(page.locator("#name")).toHaveValue("");
    await expect(page.locator("#message")).toHaveValue("");
    expect(state.posts).toHaveLength(1);
  });

  test("보내는 것은 이름과 한마디 두 칸뿐이고, 앞뒤 빈칸은 빼고 보낸다", async ({ page }) => {
    const state = await open(page);
    await write(page, "  하늘  ", "\n  반가워요  \n");
    await expect.poll(() => state.posts.length).toBe(1);
    expect(state.posts[0]).toEqual({ name: "하늘", message: "반가워요" });
  });

  test("저장 중에는 버튼이 잠겨서 두 번 눌러도 한 번만 저장된다", async ({ page }) => {
    const state = await open(page, { postDelay: 1500 });
    await page.locator("#name").fill("하늘");
    await page.locator("#message").fill("한 번만");
    const button = page.locator("button[type=submit]");
    await button.click();
    await expect(button).toBeDisabled();
    await expect(button).toHaveText("남기는 중…");
    await page.locator("#name").press("Enter"); // 잠긴 동안 한 번 더 보내기 시도
    await expect(button).toBeEnabled({ timeout: 5000 });
    expect(state.posts).toHaveLength(1);
  });

  test('저장에 실패하면 "저장하지 못했어요. 다시 눌러 주세요"가 뜨고 적은 글은 남아 있다', async ({ page }) => {
    await open(page, { failPost: true });
    await write(page, "하늘", "지워지면 안 돼요");
    await expect(page.getByText("저장하지 못했어요. 다시 눌러 주세요")).toBeVisible();
    await expect(page.locator("#name")).toHaveValue("하늘");
    await expect(page.locator("#message")).toHaveValue("지워지면 안 돼요");
  });

  test("저장 뒤 다시 불러오기만 실패하면 목록은 그대로 두고 작은 안내를 띄운다", async ({ page }) => {
    const state = await open(page, { list: makePosts(2) });
    await expect(cards(page)).toHaveCount(2);
    state.failGet = true;
    await write(page, "하늘", "저장은 됐어요");
    await expect(page.getByText("새 글을 불러오지 못했어요. 잠시 후 새로고침해 주세요.")).toBeVisible({ timeout: 20_000 });
    await expect(cards(page)).toHaveCount(2);
    await expect(page.getByText("목록을 불러오지 못했어요", { exact: true })).toHaveCount(0);
  });
});

// ───────────────────────── 4. 빈칸 · 글자 수 ─────────────────────────
test.describe("입력 검사", () => {
  for (const [title, name, message, empty] of [
    ["이름이 비었을 때", "", "한마디만", "name"],
    ["한마디가 비었을 때", "하늘", "", "message"],
    ["둘 다 띄어쓰기·엔터뿐일 때", "   ", " \n\t ", "name"],
  ]) {
    test(`${title}: 보내지 않고 알림 창 → 닫으면 빈 칸으로 커서`, async ({ page }) => {
      const state = await open(page);
      await write(page, name, message);
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainText("이름과 한마디를 모두 적어 주세요.");
      await expect(dialog).toContainText("빈칸을 채워서 다시 입력해 주세요.");
      await dialog.getByRole("button", { name: "다시 적을게요" }).click();
      await expect(dialog).toBeHidden();
      await expect(page.locator(`#${empty}`)).toBeFocused();
      expect(state.posts).toHaveLength(0);
    });
  }

  test("알림 창은 Esc 키로도 닫힌다", async ({ page }) => {
    await open(page);
    await write(page, "", "");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("이름은 20자, 한마디는 200자까지만 들어간다 (붙여 넣어도)", async ({ page }) => {
    await open(page);
    await page.locator("#name").fill("가".repeat(25));
    await page.locator("#message").fill("나".repeat(250));
    await expect(page.locator("#name")).toHaveValue("가".repeat(20));
    await expect(page.locator("#message")).toHaveValue("나".repeat(200));
    await expect(page.getByText("200 / 200")).toBeVisible();
  });

  test("이모지도 하나 = 1 글자로 센다", async ({ page }) => {
    await open(page);
    await page.locator("#name").fill("😀".repeat(25));
    await page.locator("#message").fill("🎉".repeat(3));
    const nameLen = await page.locator("#name").evaluate((el) => [...el.value].length);
    expect(nameLen).toBe(20);
    await expect(page.getByText("3 / 200")).toBeVisible();
  });

  test("딱 20자 · 200자는 저장된다 (경계값)", async ({ page }) => {
    const state = await open(page);
    await write(page, "가".repeat(20), "나".repeat(200));
    await expect.poll(() => state.posts.length).toBe(1);
    expect([...state.posts[0].name]).toHaveLength(20);
    expect([...state.posts[0].message]).toHaveLength(200);
  });
});

// ───────────────────────── 5. 보여 주기 ─────────────────────────
test.describe("카드에 보여 주기", () => {
  const one = (message, name = "하늘") => ({ list: [{ id: "x", name, message, created_at: "2026-12-15T06:20:00Z" }] });

  for (const [title, raw] of [
    ["엔터(\\n)", "첫 줄\n\n\n\n둘째 줄"],
    ["윈도우 줄바꿈(\\r\\n)", "첫 줄\r\n\r\n\r\n둘째 줄"],
    ["띄어쓰기만 있는 줄", "첫 줄\n   \n \t \n둘째 줄"],
  ]) {
    test(`빈 줄이 2줄 이상이면 빈 줄 하나로 줄여 보여 준다: ${title}`, async ({ page }) => {
      await open(page, one(raw));
      await expect(cardMessage(page, 0)).toHaveText("첫 줄\n\n둘째 줄", { useInnerText: false });
    });
  }

  test("빈 줄 하나는 그대로 둔다", async ({ page }) => {
    await open(page, one("첫 줄\n\n둘째 줄"));
    await expect(cardMessage(page, 0)).toHaveText("첫 줄\n\n둘째 줄", { useInnerText: false });
  });

  test("띄어쓰기 없는 긴 이름·긴 글도 카드 밖으로 넘치지 않는다", async ({ page }) => {
    await open(page, one("가".repeat(200), "나".repeat(20)));
    const card = cards(page).first();
    await expect(card).toBeVisible();
    const overflow = await card.evaluate((el) =>
      [el, ...el.querySelectorAll("*")].some((n) => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflow !== "hidden")
    );
    expect(overflow).toBe(false);
  });

  test("글 속의 코드(<img>, <script>)는 실행되지 않고 글자로만 보인다", async ({ page }) => {
    const evil = '<img src=x onerror="window.__hacked=1"><script>window.__hacked=1</script>';
    await open(page, one(evil, "<b>굵게</b>"));
    await expect(cardMessage(page, 0)).toHaveText(evil);
    await expect(cards(page).first().locator("img, script, b")).toHaveCount(0);
    expect(await page.evaluate(() => window.__hacked)).toBeUndefined();
  });
});
