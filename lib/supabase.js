import { createClient } from "@supabase/supabase-js";

// 열쇠는 .env.local 에서만 읽는다. 값은 코드에 적지 않는다.
// (NEXT_PUBLIC_ 이름은 Next.js 가 빌드 때 채우므로 이렇게 그대로 써야 한다)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client = null;

// 처음 쓸 때 만든다. 열쇠가 없으면 여기서 실패 → 화면은 "불러오지 못했어요"로 버틴다.
export function getSupabase() {
  if (!client) {
    if (!url || !key) {
      throw new Error(
        ".env.local 에 NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 넣어 주세요."
      );
    }
    client = createClient(url, key, {
      auth: { persistSession: false }, // 로그인 기능 없음
    });
  }
  return client;
}
