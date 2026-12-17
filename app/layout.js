import { Gaegu, Gowun_Dodum } from "next/font/google";
import "./globals.css";

// 손글씨 글꼴 → --font-hand, 작은 글씨 글꼴 → --font-body (DESIGN.md 2장)
const hand = Gaegu({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-hand",
  display: "swap",
});

const body = Gowun_Dodum({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata = {
  title: "우리반 한마디 보드",
  description: "우리 반이 한마디씩 남기는 보드",
};

export const viewport = {
  themeColor: "#fbf6ec", // 휴대폰 주소창 색 = 바탕 종이색
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko" className={`${hand.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
