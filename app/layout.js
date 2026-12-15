import "./globals.css";

export const metadata = {
  title: "우리반 한마디 보드",
  description: "우리 반이 한마디씩 남기는 보드",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
