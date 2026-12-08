export type ProgressActivity = { id: string; title: string; target: number; applied: number };

// All figures are fictional display data transcribed from the user's reference.
export const progressSamples: ProgressActivity[] = [
  { id: "sumo", title: "相撲", target: 12, applied: 3 },
  { id: "softball", title: "ソフト", target: 10, applied: 2 },
  { id: "music", title: "音楽のつどい", target: 20, applied: 5 },
  { id: "kanji", title: "漢字検定", target: 40, applied: 8 },
  { id: "english", title: "英語検定", target: 15, applied: 4 },
  { id: "morning-glory", title: "朝顔市", target: 8, applied: 2 },
  { id: "merchant-community", title: "商人まつり（地域）", target: 2, applied: 1 },
  { id: "merchant-pta", title: "商人まつり（PTA）", target: 30, applied: 6 },
  { id: "marathon", title: "マラソン大会", target: 20, applied: 3 },
  { id: "pta-festival", title: "PTA祭り", target: 30, applied: 7 },
  { id: "reading", title: "読み聞かせ", target: 30, applied: 5 },
  { id: "imoni", title: "芋煮会", target: 4, applied: 1 },
  { id: "loach", title: "どじょうすくい", target: 4, applied: 2 },
  { id: "games", title: "ゲーム大会", target: 4, applied: 2 }
];

export function progressTotals(activities: ProgressActivity[]) {
  return activities.reduce((total, activity) => ({
    target: total.target + activity.target,
    applied: total.applied + activity.applied,
    remaining: total.remaining + Math.max(0, activity.target - activity.applied)
  }), { target: 0, applied: 0, remaining: 0 });
}
