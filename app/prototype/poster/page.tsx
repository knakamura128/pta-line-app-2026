import type { Metadata } from "next";
import PosterDashboard from "./poster-dashboard";

export const metadata: Metadata = { title: "C案 みんなの募集ポスター | PTAモック", robots: { index: false, follow: false } };
export default function PosterPage() { return <PosterDashboard />; }
