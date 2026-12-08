import type { Recruitment } from "../mock-data";
import { progressSamples, progressTotals, type ProgressActivity } from "../progress/progress-data";

export const MENU_WIDTH = 2500;
export const MENU_HEIGHT = 1686;
export type MenuDesign = "a" | "b" | "c" | "d";
export type MenuSection = "live" | "info";
export type TapArea = { key: string; label: string; x: number; y: number; width: number; height: number; kind: "recruitment" | "navigation" | "tab" | "progress" | "overview" };
export const existingLinks = [
  { key: "pta_web", label: "PTA公式WEB", lines: ["PTA公式", "WEB"], icon: "globe" },
  { key: "blog", label: "PTA活動ブログ", lines: ["PTA活動", "ブログ"], icon: "chat" },
  { key: "school", label: "学校公式WEB", lines: ["学校公式", "WEB"], icon: "school" },
  { key: "community", label: "町内会・イベント情報", lines: ["町内会・", "イベント情報"], icon: "home" },
  { key: "rules", label: "本年度・会費・ルールなど", lines: ["本年度・会費", "ルールなど"], icon: "book" },
  { key: "contact", label: "お問い合わせ", lines: ["お問い合わせ"], icon: "chat" }
] as const;

function esc(value: string | number) { return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" }[char]!)); }
function text(x: number, y: number, value: string | number, size: number, color: string, weight = 500, anchor = "start", mono = false) {
  return `<text x="${x}" y="${y}" dominant-baseline="middle" text-anchor="${anchor}" fill="${color}" font-size="${size}" font-weight="${weight}"${mono ? ' font-family="SFMono-Regular,Consolas,monospace"' : ""}>${esc(value)}</text>`;
}
function rect(x: number, y: number, width: number, height: number, fill: string, radius = 0, stroke?: string) { return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="3"` : ""}/>`; }
function line(x1: number, y1: number, x2: number, y2: number, color: string, width = 3) { return `<path d="M${x1} ${y1}H${x2}" transform="translate(0 ${y2 - y1})" fill="none" stroke="${color}" stroke-width="${width}"/>`; }
function icon(name: string, x: number, y: number, size: number, color: string) {
  const paths: Record<string, string> = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-6 5-6 13 0 18M12 3c6 5 6 13 0 18"/>',
    chat: '<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7l-6 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M8 10h8M8 14h5"/>',
    school: '<path d="M3 21V8l9-5 9 5v13M1 21h22M9 21v-7h6v7M7 9h1M16 9h1"/><circle cx="12" cy="8" r="1"/>',
    home: '<path d="m2 11 10-9 10 9M5 9v13h14V9M10 22v-8h5v8"/>',
    book: '<path d="M12 6C8 3 4 3 2 4v16c4-1 6-1 10 2 4-3 6-3 10-2V4c-3-1-6-1-10 2ZM12 6v16M5 8h3M16 8h3"/>',
    people: '<circle cx="9" cy="7" r="3"/><path d="M3 21v-4a6 6 0 0 1 12 0v4M16 4a3 3 0 0 1 0 6M21 21v-4a6 6 0 0 0-3-5"/>'
  };
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${paths[name] || paths.globe}</g>`;
}
function remaining(event: Recruitment) { return Math.max(0, event.capacity - event.count); }
function dateLabel(date: string) { return `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`; }

export function renderRichMenu(design: MenuDesign, events: Recruitment[], updatedLabel = "12/8 09:00", section: MenuSection = "live", activities: ProgressActivity[] = progressSamples) {
  const areas: TapArea[] = [];
  const open = events.filter((event) => remaining(event) > 0);
  const total = open.reduce((sum, event) => sum + remaining(event), 0);
  let body = "";
  const tap = (key: string, label: string, x: number, y: number, width: number, height: number, kind: TapArea["kind"]) => areas.push({ key, label, x, y, width, height, kind });

  function navigationGrid(top: number, height: number, background: string, ink: string, detailed = true) {
    const cellW = MENU_WIDTH / 3;
    const cellH = height / 2;
    existingLinks.forEach((link, index) => {
      const x = Math.round((index % 3) * cellW);
      const y = Math.round(top + Math.floor(index / 3) * cellH);
      const width = Math.round((index % 3 + 1) * cellW) - x;
      const rowHeight = Math.round(top + (Math.floor(index / 3) + 1) * cellH) - y;
      body += rect(x + 1, y + 1, width - 2, rowHeight - 2, background);
      if (detailed) {
        body += icon(link.icon, x + width / 2 - 71, y + 51, 142, ink);
        link.lines.forEach((label, row) => { body += text(x + width / 2, y + cellH - (link.lines.length - row - 1) * 72 - 61, label, 61, ink, 600, "middle"); });
      } else {
        body += text(x + width / 2, y + rowHeight / 2, link.label.replace("・イベント情報", "・行事").replace("・ルールなど", "・ルール"), 53, ink, 500, "middle");
      }
      body += line(x, y, x + width, y, background === "#ffffff" ? "#e2e9ed" : "#3e5360", 4);
      if (index % 3) body += `<path d="M${x} ${y}v${rowHeight}" stroke="${background === "#ffffff" ? "#e2e9ed" : "#3e5360"}" stroke-width="4"/>`;
      tap(link.key, link.label, x, y, width, rowHeight, "navigation");
    });
  }

  if (design === "a") {
    body += rect(0, 0, 2500, 1686, "#f0f5f6");
    body += rect(0, 0, 2500, 680, "#17574a");
    body += text(90, 105, "いまのお手伝い", 78, "#ffffff", 600);
    body += text(2410, 91, `${updatedLabel}時点 · 見本`, 48, "#c1dfd5", 400, "end");
    body += text(2410, 167, `募集中 ${open.length}件 ／ あと${total}人`, 58, "#e4f2c0", 500, "end");
    const featured = open.slice(0, 2);
    featured.forEach((event, index) => {
      const x = 70 + index * 1210;
      body += rect(x, 225, 1150, 335, "#ffffff", 23);
      body += text(x + 50, 283, `${dateLabel(event.date)}  ${event.start}–${event.end}`, 51, "#6f827d", 400);
      body += text(x + 50, 371, event.event, 73, "#234c43", 600);
      body += text(x + 50, 467, event.task, 47, "#70877e", 400);
      body += text(x + 1090, 416, remaining(event), 157, "#1f7154", 600, "end", true);
      body += text(x + 1094, 506, "人募集", 46, "#7b9288", 400, "end");
      tap(event.id, `${event.event}の募集を見る`, x, 225, 1150, 335, "recruitment");
    });
    if (!featured.length) body += text(1250, 395, "現在、募集中のお手伝いはありません", 70, "#e9f4ed", 500, "middle");
    body += text(1250, 616, "すべての募集・最新人数を見る", 57, "#deeee6", 400, "middle");
    tap("all", "すべての募集を見る", 0, 570, 2500, 110, "recruitment");
    navigationGrid(700, 986, "#ffffff", "#233b64");
  } else if (design === "b") {
    body += rect(0, 0, 2500, 1686, "#122430");
    body += text(85, 102, "お手伝い募集案内", 89, "#f3cb68", 600);
    body += text(2410, 77, `${updatedLabel}時点 · 見本`, 46, "#92a9b6", 400, "end");
    body += text(2410, 151, `募集中${open.length}件 ／ あと${total}人`, 56, "#dce6ed", 400, "end");
    body += rect(0, 205, 2500, 110, "#29414f");
    body += text(85, 260, "開催日時", 54, "#a5bdcb");
    body += text(540, 260, "活動・募集していること", 54, "#a5bdcb");
    body += text(2380, 260, "あと何人", 54, "#a5bdcb", 400, "end");
    events.slice(0, 6).forEach((event, index) => {
      const y = 315 + index * 158;
      const full = remaining(event) === 0;
      body += rect(0, y, 2500, 158, index % 2 ? "#1a303d" : "#152a36");
      body += text(85, y + 51, dateLabel(event.date), 77, "#dbe8ee", 500, "start", true);
      body += text(85, y + 117, `${event.start}–${event.end}`, 43, "#87a4b6", 400, "start", true);
      body += text(540, y + 48, event.event, 74, full ? "#839ca9" : "#edf3f7", 600);
      body += text(540, y + 115, event.task, 53, "#9db3c1", 400);
      body += text(2300, y + 77, remaining(event), 121, full ? "#738b98" : "#f3cb68", 500, "end", true);
      body += text(2380, y + 94, full ? "満員" : "人", 42, full ? "#738b98" : "#cfbc83", 400, "end");
      body += line(60, y + 158, 2440, y + 158, "#344c5a", 3);
      tap(event.id, `${event.event}の募集を見る`, 0, y, 2500, 158, "recruitment");
    });
    body += text(1250, 1309, "行をタップして、詳細・最新人数を確認", 43, "#7f9bab", 400, "middle");
    navigationGrid(1350, 336, "#223947", "#c1d1dc", false);
  } else if (design === "d") {
    const totals = progressTotals(activities);
    body += rect(0, 0, 2500, 1686, "#ffffff");
    body += text(85, 110, "池本小PTA お手伝い募集", 91, "#15251a", 700);
    body += rect(2120, 50, 300, 115, "#04c36a", 58);
    body += text(2270, 109, "受付中", 67, "#ffffff", 600, "middle");
    body += text(85, 274, `あと ${totals.remaining}名`, 156, "#075c27", 700);
    body += text(2410, 244, `応募済み ${totals.applied}名 ／ 募集目安 ${totals.target}名`, 62, "#46594b", 500, "end");
    body += text(2410, 328, `${updatedLabel}時点 · デザイン見本`, 43, "#91a095", 400, "end");
    body += line(70, 380, 2430, 380, "#e2e7e3", 4);
    activities.slice(0, 14).forEach((activity, index) => {
      const x = index < 7 ? 80 : 1300;
      const y = 397 + (index % 7) * 149;
      const left = Math.max(0, activity.target - activity.applied);
      body += text(x, y + 35, activity.title, 66, "#18291d", 650);
      body += text(x + 1090, y + 35, left === 0 ? "目安達成" : `あと${left}名`, 68, left === 0 ? "#84a18d" : "#17672e", 650, "end");
      body += rect(x, y + 88, 755, 25, "#e2e4e5", 13);
      body += rect(x, y + 88, 755 * Math.min(1, activity.applied / activity.target), 25, left === 0 ? "#53a378" : "#0879ff", 13);
      body += text(x + 1090, y + 104, `${activity.applied}/${activity.target}名`, 52, "#78897c", 400, "end");
      body += line(x, y + 144, x + 1110, y + 144, "#e6eae6", 3);
      tap(activity.id, `${activity.title}の人数を確認`, x - 10, y - 10, 1140, 149, "progress");
    });
    body += rect(70, 1480, 2360, 105, "#f0f8e8", 53);
    body += text(1250, 1533, "できることを・できる時に・できる範囲で！", 66, "#196332", 650, "middle");
    body += text(1250, 1640, "数値は表示イメージ用の仮データです。タップして全体の進捗を見る。", 40, "#99a39a", 400, "middle");
    tap("progress-board", "縦長の進捗一覧を見る", 0, 1460, 2500, 226, "overview");
  } else {
    body += rect(0, 0, 2500, 1686, "#f3f5ef");
    body += rect(0, 0, 1250, 173, section === "live" ? "#285d48" : "#ffffff");
    body += rect(1250, 0, 1250, 173, section === "info" ? "#285d48" : "#ffffff");
    body += text(625, 87, "募集中のお手伝い", 78, section === "live" ? "#ffffff" : "#6b7f72", 600, "middle");
    body += text(1875, 87, "いつものメニュー", 78, section === "info" ? "#ffffff" : "#6b7f72", 600, "middle");
    tap("live", "募集タブに切り替える", 0, 0, 1250, 173, "tab");
    tap("info", "いつものメニューに切り替える", 1250, 0, 1250, 173, "tab");
    if (section === "info") {
      body += text(1250, 285, "池本PTA · ご案内（デザイン見本）", 72, "#47705b", 500, "middle");
      navigationGrid(360, 1326, "#ffffff", "#233b64");
    } else {
      body += text(85, 247, `12月のお手伝い · ${open.length}件募集中`, 58, "#5b7763", 500);
      body += text(2410, 247, `${updatedLabel}時点 · 見本`, 43, "#8a9c8c", 400, "end");
      const colors = ["#fff0bd", "#e4eefb", "#f0e6f6", "#ffe6d4", "#e4efd4", "#e8eae3"];
      events.slice(0, 6).forEach((event, index) => {
        const x = 52 + (index % 3) * 827;
        const y = 310 + Math.floor(index / 3) * 667;
        const full = remaining(event) === 0;
        body += rect(x, y, 792, 630, colors[index], 20);
        body += text(x + 44, y + 64, `${dateLabel(event.date)}  ${event.start}`, 56, "#7e816d", 500);
        body += text(x + 44, y + 165, event.event, 65, "#384e3d", 600);
        body += text(x + 44, y + 243, event.task, 47, "#7e8875", 400);
        body += text(x + 215, y + 410, "あと", 49, "#7f886b", 500, "end");
        body += text(x + 470, y + 393, remaining(event), 208, full ? "#9da899" : "#345e42", 600, "end", true);
        body += text(x + 535, y + 425, "人", 54, "#7f886b", 500);
        body += text(x + 396, y + 527, full ? "必要な人数が集まりました" : `${event.capacity}人中 ${event.count}人が参加`, 48, "#89947e", 400, "middle");
        body += rect(x + 45, y + 582, 702, 6, "#ffffff");
        body += rect(x + 45, y + 582, 702 * Math.min(1, event.count / event.capacity), 6, "#7f9b79");
        tap(event.id, `${event.event}の募集を見る`, x, y, 792, 630, "recruitment");
      });
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${MENU_WIDTH}" height="${MENU_HEIGHT}" viewBox="0 0 ${MENU_WIDTH} ${MENU_HEIGHT}" role="img" aria-label="PTAリッチメニュー案${design.toUpperCase()}"><rect width="2500" height="1686" fill="#ffffff"/><g font-family="Hiragino Sans,Noto Sans JP,Yu Gothic,sans-serif">${body}</g></svg>`;
  return { svg, areas, width: MENU_WIDTH, height: MENU_HEIGHT };
}
