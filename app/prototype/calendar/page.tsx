import type { Metadata } from "next";
import CalendarDashboard from "./calendar-dashboard";

export const metadata: Metadata = { title: "B案 お手伝いカレンダー | PTAモック", robots: { index: false, follow: false } };
export default function CalendarPage() { return <CalendarDashboard />; }
