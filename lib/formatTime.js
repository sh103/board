// "12월 15일 오후 3:20" 모양으로 (한국 시간 기준)
const formatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatTime(iso) {
  return formatter.format(new Date(iso));
}
