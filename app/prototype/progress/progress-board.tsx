"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon } from "../mock-icons";
import type { ProgressActivity } from "./progress-data";
import { useProgressSamples } from "./use-progress-samples";
import styles from "./progress-board.module.css";

export function ProgressActivityDialog({ activity, onClose, onChange }: { activity?: ProgressActivity; onClose: () => void; onChange: (id: string, delta: number) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (activity && !ref.current?.open) ref.current?.showModal();
    if (!activity && ref.current?.open) ref.current?.close();
  }, [activity]);
  useEffect(() => {
    if (!activity) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [activity?.id]);
  return <dialog className={styles.dialog} ref={ref} aria-labelledby="progress-detail-title" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>{activity ? <div><button className={styles.close} aria-label="進捗の詳細を閉じる" onClick={onClose}><Icon name="close" /></button><span className={styles.demoLabel}>サンプルの人数操作</span><h2 id="progress-detail-title">{activity.title}</h2><p className={styles.dialogRemaining}>あと <strong>{Math.max(0, activity.target - activity.applied)}</strong> 名</p><p className={styles.dialogCounts}>応募済み {activity.applied}名 ／ 募集目安 {activity.target}名</p><progress aria-label={`${activity.title}の応募状況`} max={activity.target} value={Math.min(activity.applied, activity.target)} /><p className={styles.dialogNote}>人数を変えると、全体の合計と進捗バーも変わります。実際の応募は送信されません。</p><div className={styles.dialogActions}><button disabled={activity.applied === 0} onClick={() => onChange(activity.id, -1)}>1名減らす（体験）</button><button onClick={() => onChange(activity.id, 1)}>1名増やす（体験）</button></div><button className={styles.backToBoard} onClick={onClose}>一覧に戻る</button></div> : null}</dialog>;
}

export default function ProgressBoard() {
  const mock = useProgressSamples();
  return <div className={styles.page}><div className={styles.board}>
    <nav className={styles.navigation}><Link href="/prototype/rich-menu#pattern-d">デザイン案に戻る</Link><span>参考イメージ・D案</span></nav>
    <header className={styles.heading}><span aria-hidden="true" className={styles.megaphone}>📣</span><h1>池本小PTA お手伝い募集</h1><span className={styles.accepting}>受付中</span></header>
    <section className={styles.summary} aria-label="全体の募集状況"><p>あと <strong>{mock.totals.remaining}</strong><span>名</span></p><div><span>応募済み <strong>{mock.totals.applied}</strong>名</span><i /><span>募集目安 <strong>{mock.totals.target}</strong>名</span></div></section>
    <main className={styles.activities} aria-label="活動ごとの募集状況">{mock.activities.map((activity) => {
      const remaining = Math.max(0, activity.target - activity.applied);
      return <button className={`${styles.row} ${remaining === 0 ? styles.fulfilled : ""}`} key={activity.id} onClick={() => mock.setActiveId(activity.id)} aria-label={`${activity.title}の人数を確認`}><strong className={styles.activityName}>{activity.title}</strong><progress aria-label={`${activity.title}の応募人数`} max={activity.target} value={Math.min(activity.applied, activity.target)} /><span className={styles.remaining}>{remaining === 0 ? "目安達成" : `あと${remaining}名`}</span><span className={styles.fraction}>{activity.applied}/{activity.target}名</span></button>;
    })}</main>
    <div className={styles.encouragement}>できることを・できる時に・できる範囲で！</div>
    <p className={styles.disclaimer}>数値は表示イメージ用の仮データです。実際の応募状況ではありません。</p>
    <footer className={styles.tools}><button onClick={mock.simulate}><Icon name="refresh" size={14} />人数の変化を試す</button><button onClick={mock.reset}>リセット</button><Link href="/prototype/rich-menu#pattern-d">LINE用を見る</Link></footer>
  </div><ProgressActivityDialog activity={mock.active} onClose={() => mock.setActiveId(null)} onChange={mock.change} /></div>;
}
