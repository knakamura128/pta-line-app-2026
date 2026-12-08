"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { dateParts } from "../mock-data";
import { Icon } from "../mock-icons";
import { MockDetailDialog, MockNotice, useMockEvents } from "../mock-shared";
import styles from "./timetable-dashboard.module.css";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};
type Filter = "all" | "open" | "short";

export default function TimetableDashboard() {
  const mock = useMockEvents();
  const [filter, setFilter] = useState<Filter>("all");
  const [installOpen, setInstallOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [offline, setOffline] = useState(false);
  const [updatedAt, setUpdatedAt] = useState("");
  const installRef = useRef<HTMLDialogElement>(null);
  const [installError, setInstallError] = useState("");

  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const updateDisplay = () => setStandalone(display.matches || !!(navigator as Navigator & { standalone?: boolean }).standalone);
    function captureInstall(event: Event) { event.preventDefault(); setInstallPrompt(event as InstallPrompt); }
    function installed() { setStandalone(true); setInstallPrompt(null); setInstallOpen(false); }
    function updateConnection() { setOffline(!navigator.onLine); }
    updateDisplay(); updateConnection();
    display.addEventListener("change", updateDisplay);
    window.addEventListener("beforeinstallprompt", captureInstall);
    window.addEventListener("appinstalled", installed);
    window.addEventListener("offline", updateConnection);
    window.addEventListener("online", updateConnection);
    return () => {
      display.removeEventListener("change", updateDisplay);
      window.removeEventListener("beforeinstallprompt", captureInstall);
      window.removeEventListener("appinstalled", installed);
      window.removeEventListener("offline", updateConnection);
      window.removeEventListener("online", updateConnection);
    };
  }, []);

  useEffect(() => {
    if (installOpen && !installRef.current?.open) installRef.current?.showModal();
    if (!installOpen && installRef.current?.open) installRef.current?.close();
    if (!installOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [installOpen]);

  const visible = mock.events.filter((event) => filter === "all" || (filter === "open" ? event.count < event.capacity : event.duration <= 30));
  const openCount = mock.events.filter((event) => event.count < event.capacity).length;

  function simulate() {
    mock.simulate();
    setUpdatedAt(new Date().toLocaleTimeString("ja-JP", { timeZone: "Asia/Tokyo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }));
  }
  async function install() {
    if (!installPrompt) return;
    try {
      setInstallError("");
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      if (choice.outcome === "accepted") setInstallOpen(false);
    } catch {
      setInstallPrompt(null);
      setInstallError("追加画面を開けませんでした。下の手順でブラウザのメニューから追加してください。");
    }
  }

  return <div className={styles.app}>
    <div className={styles.screen}>
      <header className={styles.header}><div className={styles.identity}><span className={styles.boardIcon}><Icon name="board" size={23} /></span><div><span>池本PTA</span><h1>お手伝い募集案内</h1></div></div><span className={styles.demoBadge}>モック</span></header>
      <div className={styles.summary}><span>2026年12月</span><span>募集中 <strong>{openCount}</strong>件<i />あと <strong>{mock.remaining}</strong>人</span></div>
      <nav className={styles.filters} aria-label="募集の絞り込み">{([{ id: "all", label: "すべて", count: mock.events.length }, { id: "open", label: "募集中", count: openCount }, { id: "short", label: "30分以内", count: mock.events.filter((event) => event.duration <= 30).length }] as const).map((item) => <button key={item.id} onClick={() => setFilter(item.id)} aria-pressed={filter === item.id} className={filter === item.id ? styles.activeFilter : ""}>{item.label}<span>{item.count}</span></button>)}<span className={styles.tapHint}>行をタップで詳細</span></nav>

      <main className={styles.board} aria-label="PTA募集の時刻表">
        <div className={styles.columnHead} aria-hidden="true"><span>開催日時</span><span>活動・募集していること</span><span>あと何人</span></div>
        <div className={styles.rows}>
          {visible.map((event) => {
            const date = dateParts(event.date);
            const remaining = Math.max(0, event.capacity - event.count);
            const joined = mock.mine.includes(event.id);
            return <button key={event.id} className={`${styles.row} ${remaining === 0 ? styles.fullRow : ""}`} onClick={() => mock.setActiveId(event.id)} aria-label={`${event.event}の詳細を見る`}>
              <time className={styles.when} dateTime={`${event.date}T${event.start}:00+09:00`}><strong>{date.month}/{date.day}</strong><span>{date.weekday} {event.start}</span><span>–{event.end}</span></time>
              <div className={styles.what}><strong>{event.event}</strong><span className={styles.task}>{event.task}</span><span className={styles.place}>{event.location}{event.duration <= 30 ? <em>30分</em> : null}{joined ? <em className={styles.joined}>参加予定</em> : null}{event.id === "winter" && remaining > 0 ? <em className={styles.closing}>締切間近</em> : null}</span></div>
              <div className={styles.howMany}><strong>{remaining}<small>人</small></strong><span>{remaining === 0 ? "満員" : `${event.count} / ${event.capacity} 応募`}</span><progress aria-label={`${event.event}の応募人数`} max={event.capacity} value={event.count} /></div>
            </button>;
          })}
        </div>
        {!visible.length ? <div className={styles.empty}><p>この条件の募集はありません</p><button onClick={() => setFilter("all")}>すべての募集に戻す</button></div> : null}
      </main>

      <div className={styles.status} role="status"><span>{offline ? "通信なし・表示中のサンプルです" : updatedAt ? `体験で人数を更新 ${updatedAt}` : "サンプル6件・応募は送信されません"}</span><span>日本時間</span></div>
      <footer className={styles.toolbar}><button onClick={simulate}><Icon name="refresh" size={17} />人数更新を試す</button><button onClick={() => setInstallOpen(true)} className={styles.installAction}><Icon name={standalone ? "check" : "board"} size={17} />{standalone ? "ホームに追加済み" : "ホームに追加"}</button><Link href="/prototype"><Icon name="calendar" size={17} />他の案</Link></footer>
    </div>

    <MockDetailDialog event={mock.active} joined={!!mock.active && mock.mine.includes(mock.active.id)} onClose={() => mock.setActiveId(null)} onJoin={mock.toggleJoin} theme="blue" />
    <MockNotice message={mock.notice} />
    <dialog className={styles.installDialog} ref={installRef} aria-labelledby="install-title" onClose={() => setInstallOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setInstallOpen(false); }}><div className={styles.installContent}><button className={styles.closeInstall} aria-label="追加方法を閉じる" onClick={() => setInstallOpen(false)}><Icon name="close" /></button><span className={styles.installIcon}><Icon name="board" size={31} /></span><h2 id="install-title">次からは、ホーム画面から。</h2><p className={styles.installLead}>最初に追加すると、アイコンをタップするだけで募集案内を開けます。</p>{standalone ? <div className={styles.installed}><Icon name="check" size={19} />ホーム画面から起動できます。</div> : null}{installPrompt && !standalone ? <button className={styles.nativeInstall} onClick={() => { void install(); }}>ホーム画面に追加する</button> : null}{installError ? <p role="alert">{installError}</p> : null}<section className={styles.installSteps}><h3>iPhone / iPad</h3><ol><li>この画面をSafariで開く</li><li>共有メニューから「ホーム画面に追加」</li><li>表示される場合は「Webアプリとして開く」をオンにして追加</li></ol></section><section className={styles.installSteps}><h3>Android</h3><ol><li>この画面をChromeで開く</li><li>メニューから「アプリをインストール」または「ホーム画面に追加」</li></ol></section><p className={styles.installNote}>募集内容の確認には通信が必要です。これはアイコンから開く方法で、ホーム画面に人数を常時表示するウィジェットではありません。</p><button className={styles.reset} onClick={() => { mock.reset(); setFilter("all"); setUpdatedAt(""); setInstallOpen(false); }}>サンプルをリセットして閉じる</button></div></dialog>
  </div>;
}
