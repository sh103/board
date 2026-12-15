-- posts 표 글자 수 규칙 (SPEC.md 2장의 "DB 에도 같은 글자 수 제한" — 이중 안전장치)
-- 실행: Supabase 대시보드 > SQL Editor > New query > 붙여 넣기 > Run
-- 열쇠 값은 이 파일에 적지 않는다.

-- 1) 규칙에 안 맞는 글(비었거나 너무 긴 글)이 남아 있으면 규칙을 붙일 수 없으니 먼저 지운다
delete from posts
where coalesce(btrim(name), '') = ''
   or coalesce(btrim(message), '') = ''
   or char_length(btrim(name)) > 20
   or char_length(btrim(message)) > 200;

-- 2) 비어 있지 않게 (null 금지)
alter table posts
  alter column name set not null,
  alter column message set not null;

-- 3) 앞뒤 빈칸을 뺀 이름 1~20자, 한마디 1~200자
alter table posts drop constraint if exists name_len;
alter table posts drop constraint if exists message_len;
alter table posts
  add constraint name_len    check (char_length(btrim(name))    between 1 and 20),
  add constraint message_len check (char_length(btrim(message)) between 1 and 200);
