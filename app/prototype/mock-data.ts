export type Recruitment = {
  id: string; event: string; task: string; category: string; date: string; start: string; end: string;
  location: string; capacity: number; count: number; deadline: string; duration: number; description: string;
};

export const samples: Recruitment[] = [
  { id: "winter", event: "冬まつり", task: "会場づくり・飾りつけ", category: "学校行事", date: "2026-12-12", start: "09:00", end: "11:00", location: "体育館", capacity: 8, count: 3, deadline: "2026-12-10", duration: 120, description: "子どもたちが楽しみにしている冬まつり。机を並べたり、会場に飾りをつけたりするお手伝いです。初めての方も、担当者がご案内します。" },
  { id: "safety", event: "朝の見守り", task: "校門前での登校見守り", category: "見守り", date: "2026-12-15", start: "07:45", end: "08:15", location: "正門前", capacity: 6, count: 4, deadline: "2026-12-13", duration: 30, description: "登校する子どもたちへの声かけと、校門前の安全確認をお願いします。腕章は当日お渡しします。いつもの朝に、30分だけお力を貸してください。" },
  { id: "library", event: "図書室のお手伝い", task: "本の整理・読み聞かせ", category: "学び・図書", date: "2026-12-16", start: "13:00", end: "14:00", location: "図書室", capacity: 4, count: 1, deadline: "2026-12-14", duration: 60, description: "返却された本の整理と、お昼の読み聞かせを行います。読み聞かせの経験がなくても大丈夫。本の整理だけの参加も歓迎します。" },
  { id: "lunch", event: "給食試食会", task: "受付・配膳サポート", category: "学校行事", date: "2026-12-18", start: "11:00", end: "13:00", location: "家庭科室", capacity: 8, count: 6, deadline: "2026-12-15", duration: 120, description: "保護者向け給食試食会の受付と配膳をお手伝いいただきます。会場準備から片づけまで、係のメンバーと一緒に進めます。" },
  { id: "garden", event: "学校の花壇づくり", task: "花植え・花壇のお手入れ", category: "環境づくり", date: "2026-12-22", start: "09:00", end: "09:30", location: "正門横の花壇", capacity: 6, count: 0, deadline: "2026-12-19", duration: 30, description: "春に向けて花の苗を植え、花壇を整えます。道具は学校で用意しています。汚れてもよい服装でお越しください。" },
  { id: "closing", event: "終業式の片づけ", task: "椅子の片づけ・会場清掃", category: "学校行事", date: "2026-12-24", start: "11:30", end: "12:00", location: "体育館", capacity: 5, count: 5, deadline: "2026-12-21", duration: 30, description: "終業式が終わったあとの椅子の片づけと、体育館の簡単な清掃を行います。" }
];

export const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
export function dateParts(value: string) {
  const date = new Date(`${value}T00:00:00+09:00`);
  const weekday = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", weekday: "short" }).format(date);
  return { month: Number(value.slice(5, 7)), day: Number(value.slice(8)), weekday };
}
export function fullDate(value: string) {
  const { month, day, weekday } = dateParts(value);
  return `${month}月${day}日（${weekday}）`;
}
