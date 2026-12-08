import type { Metadata } from "next";
import RecruitmentDashboard from "./recruitment-dashboard";

export const metadata: Metadata = {
  title: "お手伝い募集ダッシュボード（モック）| 池本PTA",
  description: "開催日、募集内容、あと何人が必要かをひと目で確認できるPTA募集ダッシュボードのモックです。",
  robots: { index: false, follow: false }
};

export default function PrototypePage() {
  return <RecruitmentDashboard />;
}
