export function GET() {
  return Response.json({
    id: "/prototype/timetable",
    name: "PTA募集案内（モック）",
    short_name: "PTA募集",
    description: "いつ・何を・あと何人をひと目で確認できる募集案内。サンプルデータを使ったモックです。",
    lang: "ja",
    start_url: "/prototype/timetable?source=home",
    scope: "/prototype/timetable",
    display: "standalone",
    background_color: "#122430",
    theme_color: "#122430",
    prefer_related_applications: false,
    icons: [
      { src: "/timetable-icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/timetable-icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/timetable-icons/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  }, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } });
}
