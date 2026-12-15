import { createClient } from "@supabase/supabase-js";

// 열쇠는 .env.local 에서만 읽는다. 값은 코드에 적지 않는다.
// (NEXT_PUBLIC_ 이름은 Next.js 가 빌드 때 채우므로 이렇게 그대로 써야 한다)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error(
    ".env.local 에 NEXT_PUBLIC_SUPABASE_URL 과 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 넣어 주세요."
  );
}

export const supabase = createClient(url, key, {
  auth: { persistSession: false }, // 로그인 기능 없음
});
