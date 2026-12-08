import type { Metadata } from "next";
import RichMenuGallery from "./rich-menu-gallery";

export const metadata: Metadata = { title: "LINEリッチメニュー3案と半リアルタイム更新 | PTAモック", description: "既存の6リンクを残した、募集速報・時刻表・人数カードの3つのLINEリッチメニューデザイン案です。", robots: { index: false, follow: false } };
export default function RichMenuPage() { return <RichMenuGallery />; }
