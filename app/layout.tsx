import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "みんなの募集掲示板 | 池本PTA",
  description: "PTAの活動内容と、あと何人のお手伝いが必要かをいつでも確認できる募集掲示板です。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
