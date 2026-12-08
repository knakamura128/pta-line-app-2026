import type { Metadata } from "next";
import Link from "next/link";
import styles from "./variant-comparison.module.css";

export const metadata: Metadata = {
  title: "3つのデザイン案を比較 | 池本PTA",
  description: "一覧、カレンダー、ポスターの3つのPTA募集ダッシュボードを比較できます。",
  robots: { index: false, follow: false }
};

export default function PrototypePage() {
  const variants = [
    { id: "board", letter: "A", title: "募集ボード", axis: "一覧で、比べる。", description: "開催日・内容・人数を縦にそろえ、複数の募集をすばやく比較。", feature: "一覧と検索を重視", image: "/prototype-previews/board.jpg" },
    { id: "calendar", letter: "B", title: "カレンダー", axis: "予定から、探す。", description: "月間の予定を大きく表示。空いている日を選ぶと、その日のお手伝いが分かります。", feature: "日程と予定を重視", image: "/prototype-previews/calendar.jpg" },
    { id: "poster", letter: "C", title: "募集ポスター", axis: "あと何人、で選ぶ。", description: "学校の掲示物のように募集を並べ、残り人数を大きく。気になる活動から参加へ。", feature: "人数と親しみやすさを重視", image: "/prototype-previews/poster.jpg" }
  ];
  return <div className={styles.page}><header className={styles.header}><Link href="/prototype">池本PTA<span>デザインの比較</span></Link><span>サンプルデータを使ったモック</span></header><main className={styles.main}><div className={styles.heading}><span className={styles.label}>お手伝い募集ダッシュボード</span><h1>3つのデザインを比べる</h1><p>同じ6件の募集を、3つの見え方で。気になる案を開いて、操作も試せます。</p></div><Link className={styles.newDirection} href="/prototype/rich-menu"><span>LINE向け</span><strong>リッチメニュー3案と更新方法</strong><span>いまの6リンクを残し、募集の不足人数を掲載</span><b>3案を比較</b></Link><Link className={styles.newDirection} href="/prototype/rich-menu"><span>LINE向け</span><strong>リッチメニュー3案と更新方法</strong><span>いまの6リンクを残し、募集の不足人数を掲載</span><b>3案を比較</b></Link><Link className={styles.newDirection} href="/prototype/timetable"><span>新しい案</span><strong>スマホ1画面の「時刻表型」</strong><span>開催日時・作業内容・不足人数を、一度に確認</span><b>モックを開く</b></Link><div className={styles.grid}>{variants.map((variant) => <Link className={styles.variant} href={`/prototype/${variant.id}`} key={variant.id} data-variant={variant.id}><div className={styles.cardHeading}><span className={styles.letter}>{variant.letter}</span><div><h2>{variant.title}</h2><p>{variant.axis}</p></div></div><div className={styles.preview}><img src={variant.image} alt={`${variant.title}の画面プレビュー`} width={1440} height={1040} /></div><div className={styles.cardBody}><span className={styles.feature}>{variant.feature}</span><p>{variant.description}</p><span className={styles.open}>{variant.letter}案を開く</span></div></Link>)}</div><div className={styles.note}><span>すべてログイン不要</span><span>架空の募集6件</span><span>参加・人数の変化も体験可能</span></div><p className={styles.footnote}>モックでの操作は実際の応募にはなりません。掲載日時は日本時間です。</p></main></div>;
}
