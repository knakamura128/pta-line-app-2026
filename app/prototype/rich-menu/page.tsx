import type { Metadata } from "next";
import RichMenuGallery from "./rich-menu-gallery";

export const metadata: Metadata = { title: "LINEリッチメニュー4案と半リアルタイム更新 | PTAモック", description: "全体人数と進捗バー、募集速報、時刻表、人数カードを比較できるLINEリッチメニュー4案です。", robots: { index: false, follow: false } };
export default function RichMenuPage() { return <RichMenuGallery />; }
