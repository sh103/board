// 가짜 Supabase: 진짜 DB 대신 대답해 주는 흉내 서버.
// 화면이 보내는 요청을 가로채 기록하고, 정해 둔 대로 대답한다. 진짜 DB 에는 아무것도 가지 않는다.

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
};

// n 개의 글 (최신이 맨 앞), 1분 간격
export function makePosts(n, from = Date.parse("2026-12-15T06:20:00Z")) {
  return Array.from({ length: n }, (_, i) => ({
    id: `p${i}`,
    name: `친구${i}`,
    message: `한마디 ${i}`,
    created_at: new Date(from - i * 60_000).toISOString(),
  }));
}

/**
 * opts.list      처음 목록
 * opts.failGet   true 면 목록 불러오기 실패
 * opts.failPost  true 면 저장 실패
 * opts.postDelay 저장 대답을 늦추는 시간(ms)
 * 돌려주는 state 로 중간에 바꿀 수 있고, state.gets / state.posts 에 요청이 기록된다.
 */
export async function mockSupabase(page, opts = {}) {
  const state = { list: opts.list ?? [], failGet: false, failPost: false, postDelay: 0, gets: [], posts: [], ...opts };
  await page.route("**/rest/v1/posts**", async (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS });
    if (req.method() === "GET") {
      state.gets.push(new URL(req.url()));
      if (state.failGet) return route.abort("connectionfailed");
      return route.fulfill({ status: 200, headers: CORS, contentType: "application/json", body: JSON.stringify(state.list) });
    }
    if (req.method() === "POST") {
      const body = req.postDataJSON();
      state.posts.push(body);
      if (state.postDelay) await new Promise((r) => setTimeout(r, state.postDelay));
      if (state.failPost) {
        return route.fulfill({ status: 500, headers: CORS, contentType: "application/json", body: '{"message":"fail"}' });
      }
      state.list = [{ id: `new${state.posts.length}`, ...body, created_at: new Date().toISOString() }, ...state.list];
      return route.fulfill({ status: 201, headers: CORS, body: "" });
    }
    return route.fulfill({ status: 405, headers: CORS });
  });
  return state;
}
