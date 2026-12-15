-- posts 표 글자 수 규칙 (SPEC.md 2장의 "DB 에도 같은 글자 수 제한" — 이중 안전장치)
-- 실행: Supabase 대시보드 > SQL Editor > New query > 붙여 넣기 > Run
-- 열쇠 값은 이 파일에 적지 않는다.
--
-- 이 파일은 글을 지우지 않는다. 규칙에 안 맞는 글이 남아 있으면 3)에서 오류가 나고
-- 아무것도 바뀌지 않는다(전체가 한 묶음). 그때는 1)의 결과를 보고 직접 정한다.
--
-- "앞뒤 빈칸 빼기"는 띄어쓰기뿐 아니라 엔터·탭·전각 빈칸(\u3000)·붙는 빈칸까지 뺀다
-- (화면의 trim() 과 맞춤). 글자 수는 화면과 똑같이 "글자 하나 = 1" 로 센다.

-- 1) 미리 보기: 규칙에 안 맞는 글 목록 (지우지 않음. 결과가 비어 있으면 그대로 3)까지 진행)
select id, name, message, created_at
from posts
where name is null
   or message is null
   or char_length(regexp_replace(name,    '^[\s\u00a0\u3000\ufeff]+|[\s\u00a0\u3000\ufeff]+$', '', 'g')) not between 1 and 20
   or char_length(regexp_replace(message, '^[\s\u00a0\u3000\ufeff]+|[\s\u00a0\u3000\ufeff]+$', '', 'g')) not between 1 and 200;

begin;

-- 2) 비어 있지 않게 (null 금지)
alter table posts
  alter column name set not null,
  alter column message set not null;

-- 3) 앞뒤 빈칸을 뺀 이름 1~20자, 한마디 1~200자
alter table posts drop constraint if exists name_len;
alter table posts drop constraint if exists message_len;
alter table posts
  add constraint name_len check (
    char_length(regexp_replace(name, '^[\s\u00a0\u3000\ufeff]+|[\s\u00a0\u3000\ufeff]+$', '', 'g')) between 1 and 20
  ),
  add constraint message_len check (
    char_length(regexp_replace(message, '^[\s\u00a0\u3000\ufeff]+|[\s\u00a0\u3000\ufeff]+$', '', 'g')) between 1 and 200
  );

commit;

-- (필요할 때만) 1)에 나온 글을 정말 지워도 될 때, 아래 두 줄의 맨 앞 "--" 를 지우고 따로 실행한다.
-- 한 번 지우면 되살릴 수 없다.
-- delete from posts where name is null or message is null
--   or char_length(regexp_replace(name, '^[\s\u00a0\u3000\ufeff]+|[\s\u00a0\u3000\ufeff]+$', '', 'g')) not between 1 and 20 or char_length(regexp_replace(message, '^[\s\u00a0\u3000\ufeff]+|[\s\u00a0\u3000\ufeff]+$', '', 'g')) not between 1 and 200;
