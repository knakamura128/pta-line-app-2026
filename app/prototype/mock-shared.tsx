"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./mock-icons";
import { fullDate, samples, type Recruitment } from "./mock-data";
import styles from "./mock-shared.module.css";

export type Variant = "board" | "calendar" | "poster";
export function VariantNavigation({ current }: { current: Variant }) {
  return <nav className={styles.variants} aria-label="デザイン案の切り替え"><Link className={styles.back} href="/prototype">3案を比較</Link><div>{([{ id: "board", name: "A 募集ボード" }, { id: "calendar", name: "B カレンダー" }, { id: "poster", name: "C 募集ポスター" }] as const).map((variant) => <Link key={variant.id} href={`/prototype/${variant.id}`} aria-current={current === variant.id ? "page" : undefined}>{variant.name}</Link>)}</div><span>サンプルデータ・日本時間</span></nav>;
}

export function useMockEvents() {
  const [events, setEvents] = useState(samples);
  const [mine, setMine] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const active = events.find((event) => event.id === activeId);
  const remaining = events.reduce((sum, event) => sum + Math.max(0, event.capacity - event.count), 0);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function toggleJoin(event: Recruitment) {
    const joined = mine.includes(event.id);
    if (!joined && event.count >= event.capacity) return;
    setEvents((current) => current.map((item) => item.id === event.id ? { ...item, count: item.count + (joined ? -1 : 1) } : item));
    setMine((current) => joined ? current.filter((id) => id !== event.id) : [...current, event.id]);
    setNotice(joined ? "サンプルの参加を取り消しました。" : "サンプルの参加を受け付け、残り人数を更新しました。");
  }
  function simulate() {
    const target = events.find((event) => event.count < event.capacity);
    if (!target) { setNotice("すべての募集で人数が集まりました。"); return; }
    setEvents((current) => current.map((event) => event.id === target.id ? { ...event, count: event.count + 1 } : event));
    setNotice(`「${target.event}」に1人参加。あと${target.capacity - target.count - 1}人になりました。`);
  }
  function reset() { setEvents(samples); setMine([]); setNotice("サンプルを初期状態に戻しました。"); }
  return { events, mine, active, setActiveId, remaining, notice, toggleJoin, simulate, reset };
}

export function MockDetailDialog({ event, joined, onClose, onJoin, theme }: { event?: Recruitment; joined: boolean; onClose: () => void; onJoin: (event: Recruitment) => void; theme: "blue" | "paper" }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (event && !ref.current?.open) ref.current?.showModal();
    if (!event && ref.current?.open) ref.current?.close();
  }, [event]);
  useEffect(() => {
    if (!event) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [event?.id]);
  return <dialog ref={ref} data-theme={theme} className={styles.dialog} aria-labelledby="mock-detail-title" onClose={onClose} onClick={(click) => { if (click.target === click.currentTarget) onClose(); }}>{event ? <div className={styles.dialogContent}><button className={styles.close} aria-label="詳細を閉じる" onClick={onClose}><Icon name="close" /></button><span className={styles.category}>{event.category}</span><h2 id="mock-detail-title">{event.event}</h2><p className={styles.task}>{event.task}</p><dl><div><dt>いつ</dt><dd>{fullDate(event.date)}<br />{event.start}–{event.end}</dd></div><div><dt>どこで</dt><dd>{event.location}</dd></div><div><dt>あと何人</dt><dd><strong>{Math.max(0, event.capacity - event.count)}人</strong><span>{event.capacity}人中 {event.count}人が参加</span></dd></div></dl><h3>お願いしたいこと</h3><p className={styles.description}>{event.description}</p><p className={styles.deadline}>応募締切：{fullDate(event.deadline)} 17:00（日本時間）</p><p className={styles.sampleNotice}>モックの体験です。実際の応募は送信されません。</p><button className={styles.join} disabled={!joined && event.count >= event.capacity} onClick={() => onJoin(event)}>{joined ? "サンプルの参加を取り消す" : event.count >= event.capacity ? "必要な人数が集まりました" : "参加してみる（体験）"}</button></div> : null}</dialog>;
}

export function DemoTools({ onSimulate, onReset }: { onSimulate: () => void; onReset: () => void }) {
  return <div className={styles.demoTools}><span>モック体験：実際の応募は送信されません</span><div><button onClick={onSimulate}><Icon name="refresh" size={16} />ほかの人が1人参加</button><button onClick={onReset}>リセット</button></div></div>;
}

export function MockNotice({ message }: { message: string }) {
  return <div className={`${styles.notice} ${message ? styles.noticeVisible : ""}`} role="status" aria-live="polite">{message ? <><Icon name="check" size={18} />{message}</> : null}</div>;
}
