import type { Metadata, Viewport } from "next";
import TimetableDashboard from "./timetable-dashboard";

export const metadata: Metadata = {
  title: "PTA募集案内 | スマホ時刻表モック",
  description: "開催日時・募集する作業・不足人数をスマホの1画面で見渡せるPTA募集案内のモックです。",
  manifest: "/prototype/timetable/manifest.webmanifest",
  appleWebApp: { capable: true, title: "PTA募集案内", statusBarStyle: "black-translucent" },
  icons: { icon: "/timetable-icons/icon-192.png", apple: "/timetable-icons/apple-touch-icon.png" },
  robots: { index: false, follow: false }
};

export const viewport: Viewport = { themeColor: "#122430", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function TimetablePage() { return <TimetableDashboard />; }
