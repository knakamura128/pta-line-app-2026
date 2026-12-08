import type { Metadata } from "next";
import ProgressBoard from "./progress-board";

export const metadata: Metadata = { title: "D案 全体人数と進捗バー | PTAモック", description: "参考画像に合わせた、14活動の進捗バーと全体の不足人数を一覧できる募集ダッシュボードです。", robots: { index: false, follow: false } };
export default function ProgressPage() { return <ProgressBoard />; }
