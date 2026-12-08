import type { Metadata } from "next";
import RecruitmentDashboard from "../recruitment-dashboard";

export const metadata: Metadata = { title: "A案 お手伝い募集ボード | PTAモック", robots: { index: false, follow: false } };
export default function BoardPage() { return <RecruitmentDashboard />; }
