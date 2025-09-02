import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HOYA 個人化鏡片參數選擇",
  description: "僅依檔案規則提供下拉式選單與代碼計算。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body>{children}</body>
    </html>
  );
}
