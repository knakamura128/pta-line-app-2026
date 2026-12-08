"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./recruitment-dashboard.module.css";

type IconName = "board" | "calendar" | "people" | "search" | "clock" | "pin" | "close" | "help" | "check" | "chevron" | "refresh" | "leaf";
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    board: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M8 4v16M12 9h5M12 14h5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M7 3v4M17 3v4M3 11h18M8 15h2M14 15h2" /></>,
    people: <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M21 21v-3a6 6 0 0 0-3-5" /></>,
    search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    pin: <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 4.1 1.9c-1.1.8-1.6 1-1.6 2.6M12 17h.01" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5M5.5 7A7.5 7.5 0 0 1 18 5l2 3M4 16l2 3a7.5 7.5 0 0 0 12.5-2" /></>,
    leaf: <><path d="M20 4C9 2 2 9 6 16s15 4 14-12Z" /><path d="M4 21 15 10" /></>
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

type Recruitment = {
  id: string; event: string; task: string; category: string; date: string; start: string; end: string;
  location: string; capacity: number; count: number; deadline: string; duration: number; description: string;
};

const samples: Recruitment[] = [
  { id: "winter", event: "冬まつり", task: "会場づくり・飾りつけ", category: "学校行事", date: "2026-12-12", start: "09:00", end: "11:00", location: "体育館", capacity: 8, count: 3, deadline: "2026-12-10", duration: 120, description: "子どもたちが楽しみにしている冬まつり。机を並べたり、会場に飾りをつけたりするお手伝いです。初めての方も、担当者がご案内します。" },
  { id: "safety", event: "朝の見守り", task: "校門前での登校見守り", category: "見守り", date: "2026-12-15", start: "07:45", end: "08:15", location: "正門前", capacity: 6, count: 4, deadline: "2026-12-13", duration: 30, description: "登校する子どもたちへの声かけと、校門前の安全確認をお願いします。腕章は当日お渡しします。いつもの朝に、30分だけお力を貸してください。" },
  { id: "library", event: "図書室のお手伝い", task: "本の整理・読み聞かせ", category: "学び・図書", date: "2026-12-16", start: "13:00", end: "14:00", location: "図書室", capacity: 4, count: 1, deadline: "2026-12-14", duration: 60, description: "返却された本の整理と、お昼の読み聞かせを行います。読み聞かせの経験がなくても大丈夫。本の整理だけの参加も歓迎します。" },
  { id: "lunch", event: "給食試食会", task: "受付・配膳サポート", category: "学校行事", date: "2026-12-18", start: "11:00", end: "13:00", location: "家庭科室", capacity: 8, count: 6, deadline: "2026-12-15", duration: 120, description: "保護者向け給食試食会の受付と配膳をお手伝いいただきます。会場準備から片づけまで、係のメンバーと一緒に進めます。" },
  { id: "garden", event: "学校の花壇づくり", task: "花植え・花壇のお手入れ", category: "環境づくり", date: "2026-12-22", start: "09:00", end: "09:30", location: "正門横の花壇", capacity: 6, count: 0, deadline: "2026-12-19", duration: 30, description: "春に向けて花の苗を植え、花壇を整えます。道具は学校で用意しています。汚れてもよい服装でお越しください。" },
  { id: "closing", event: "終業式の片づけ", task: "椅子の片づけ・会場清掃", category: "学校行事", date: "2026-12-24", start: "11:30", end: "12:00", location: "体育館", capacity: 5, count: 5, deadline: "2026-12-21", duration: 30, description: "終業式が終わったあとの椅子の片づけと、体育館の簡単な清掃を行います。" }
];

const weekdays = ["日", "月", "火", "水", "木", "金", "土"];
function dateParts(value: string) {
  const date = new Date(`${value}T00:00:00+09:00`);
  const weekday = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", weekday: "short" }).format(date);
  return { month: Number(value.slice(5, 7)), day: Number(value.slice(8)), weekday };
}
function fullDate(value: string) {
  const { month, day, weekday } = dateParts(value);
  return `${month}月${day}日（${weekday}）`;
}
type Filter = "all" | "open" | "short" | "mine";

export default function RecruitmentDashboard() {
  const [events, setEvents] = useState(samples);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [month, setMonth] = useState(11);
  const [mine, setMine] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const helpRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (activeId && !dialogRef.current?.open) dialogRef.current?.showModal();
    if (!activeId && dialogRef.current?.open) dialogRef.current.close();
  }, [activeId]);
  useEffect(() => {
    if (helpOpen && !helpRef.current?.open) helpRef.current?.showModal();
    if (!helpOpen && helpRef.current?.open) helpRef.current.close();
  }, [helpOpen]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 4500);
    return () => window.clearTimeout(timeout);
  }, [toast]);
  useEffect(() => {
    if (!activeId && !helpOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [activeId, helpOpen]);

  const openEvents = events.filter((event) => event.count < event.capacity);
  const remaining = openEvents.reduce((sum, event) => sum + event.capacity - event.count, 0);
  const term = search.trim().toLocaleLowerCase("ja-JP");
  const visible = events.filter((event) =>
    (filter !== "open" || event.count < event.capacity) &&
    (filter !== "short" || event.duration <= 30) &&
    (filter !== "mine" || mine.includes(event.id)) &&
    (!selectedDate || event.date === selectedDate) &&
    (!term || [event.event, event.task, event.category, event.location].join(" ").toLocaleLowerCase("ja-JP").includes(term))
  );
  const active = events.find((event) => event.id === activeId);
  const calendarMonth = new Date(Date.UTC(2026, month, 1));
  const calendarYear = calendarMonth.getUTCFullYear();
  const calendarMonthNumber = calendarMonth.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(calendarYear, calendarMonthNumber + 1, 0)).getUTCDate();
  const leadingDays = calendarMonth.getUTCDay();
  const urgency = openEvents.find((event) => event.deadline <= "2026-12-10");

  function changeFilter(next: Filter) { setFilter(next); setSelectedDate(null); }
  function resetFilters() { setFilter("all"); setSearch(""); setSelectedDate(null); }
  function toggleParticipation(event: Recruitment) {
    const joined = mine.includes(event.id);
    if (!joined && event.count >= event.capacity) return;
    setEvents((current) => current.map((item) => item.id === event.id ? { ...item, count: item.count + (joined ? -1 : 1) } : item));
    setMine((current) => joined ? current.filter((id) => id !== event.id) : [...current, event.id]);
    setToast(joined ? "サンプルの参加を取り消しました。人数に反映しました。" : "サンプルの参加を受け付けました。人数に反映しました。");
  }
  function simulateParticipation() {
    const target = events.find((event) => event.count < event.capacity);
    if (!target) { setToast("すべての募集の人数が集まっています。"); return; }
    setEvents((current) => current.map((event) => event.id === target.id ? { ...event, count: event.count + 1 } : event));
    setToast(`「${target.event}」にほかの人が1人参加。残りの人数を更新しました。`);
  }

  return (
    <div className={styles.dashboard}>
      <div className={styles.demoBanner}><span>モック</span>サンプルの募集です。実際の応募は送信されません。</div>
      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <a className={styles.brand} href="/prototype" aria-label="池本PTA お手伝いボードのトップ"><Image src="/pta-logo.png" width={42} height={42} alt="" priority /><span>池本PTA<strong>お手伝いボード</strong></span></a>
          <nav aria-label="メインメニュー" className={styles.navigation}>
            <button aria-current={filter !== "mine" ? "page" : undefined} className={filter !== "mine" ? styles.navActive : ""} onClick={resetFilters}><Icon name="board" />募集を探す</button>
            <button aria-current={filter === "mine" ? "page" : undefined} className={filter === "mine" ? styles.navActive : ""} onClick={() => changeFilter("mine")}><Icon name="people" />参加予定<span className={styles.navCount}>{mine.length}</span></button>
            <button onClick={() => setHelpOpen(true)}><Icon name="help" />使い方</button>
          </nav>
          <div className={styles.sidebarNote}><Icon name="leaf" size={28} /><strong>できるときに、<br />できることを。</strong><p>小さなお手伝いが、<br />子どもの毎日を支えます。</p></div>
          <div className={styles.sidebarFooter}>池本PTA 活動掲示板<span>掲載日時はすべて日本時間です</span></div>
        </aside>

        <div className={styles.content}>
          <header className={styles.topbar}><span>池本PTAのお手伝い募集</span><div><span className={styles.today}>2026年12月8日（火）</span><button onClick={() => setHelpOpen(true)} aria-label="使い方を開く"><Icon name="help" /></button></div></header>
          <div className={styles.workspace}>
            <main className={styles.main}>
              <div className={styles.pageHeading}><div><h1>お手伝い募集</h1><p>日程・内容・残り人数を、ひと目で。</p></div><span className={styles.monthBadge}><Icon name="calendar" size={17} />12月の活動</span></div>
              <div className={styles.overview} aria-label="募集状況の概要">
                <div><span>募集中</span><strong>{openEvents.length}<small>件</small></strong></div>
                <div><span>必要なお手伝い</span><strong>{remaining}<small>人</small></strong></div>
                <div><span>集まった人数</span><strong>{events.reduce((sum, event) => sum + event.count, 0)}<small>人</small></strong></div>
                <span className={styles.overviewNote}>短い時間の参加も歓迎です</span>
              </div>
              {urgency ? <button className={styles.urgency} onClick={() => setActiveId(urgency.id)}><span className={styles.urgencyLabel}><Icon name="clock" size={16} />まもなく締切</span><span>{fullDate(urgency.deadline)}まで<strong>{urgency.event}のお手伝い</strong></span><span className={styles.urgencyCount}>あと {urgency.capacity - urgency.count} 人<Icon name="chevron" size={16} /></span></button> : null}

              <section className={styles.listSection} aria-labelledby="recruitment-heading">
                <div className={styles.listHeading}><h2 id="recruitment-heading">募集一覧<span>{visible.length}件</span></h2><a className={styles.sortLabel} href="#mock-calendar"><Icon name="calendar" size={15} />日程から探す</a></div>
                <div className={styles.listControls}>
                  <div className={styles.tabs} aria-label="募集の絞り込み">{([{ id: "all", label: "すべて" }, { id: "open", label: "募集中" }, { id: "short", label: "30分以内" }, { id: "mine", label: "参加予定" }] as const).map((tab) => <button key={tab.id} aria-pressed={filter === tab.id} className={filter === tab.id ? styles.tabActive : ""} onClick={() => changeFilter(tab.id)}>{tab.label}{tab.id === "mine" && mine.length ? <span>{mine.length}</span> : null}</button>)}</div>
                  <label className={styles.search}><Icon name="search" size={18} /><input aria-label="募集を検索" type="search" placeholder="活動名・お手伝い内容で検索" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
                </div>
                {selectedDate ? <div className={styles.dateFilter}>{fullDate(selectedDate)}の募集<button aria-label="日付の絞り込みを解除" onClick={() => setSelectedDate(null)}><Icon name="close" size={15} /></button></div> : null}
                <div className={styles.columnLabels} aria-hidden="true"><span>いつ</span><span>何のお手伝い？</span><span>あと何人？</span><span /></div>
                <div className={styles.eventList}>
                  {visible.map((event) => {
                    const date = dateParts(event.date);
                    const full = event.count >= event.capacity;
                    const joined = mine.includes(event.id);
                    return <article key={event.id} className={`${styles.eventRow} ${full ? styles.fullRow : ""}`}>
                      <time className={styles.eventDate} dateTime={`${event.date}T${event.start}:00+09:00`}><span>{date.month}月</span><strong>{date.day}</strong><span className={date.weekday === "土" ? styles.saturday : ""}>{date.weekday}曜日</span></time>
                      <div className={styles.eventInfo}><div className={styles.eventTags}><span className={styles.category} data-category={event.category}>{event.category}</span>{event.duration <= 30 ? <span className={styles.shortTag}><Icon name="clock" size={12} />30分</span> : null}{joined ? <span className={styles.joinedTag}><Icon name="check" size={12} />参加予定</span> : null}</div><h3>{event.event}</h3><p>{event.task}</p><div className={styles.eventMeta}><span><Icon name="clock" size={14} />{event.start}–{event.end}</span><span><Icon name="pin" size={14} />{event.location}</span></div></div>
                      <div className={styles.capacity}>{full ? <strong className={styles.fulfilled}><Icon name="check" size={16} />集まりました</strong> : <strong>あと<span>{event.capacity - event.count}</span>人</strong>}<progress aria-label={`${event.event}の応募人数`} max={event.capacity} value={event.count} /><span>{event.capacity}人中 {event.count}人が参加</span></div>
                      <button className={`${styles.detailButton} ${full ? styles.fullButton : ""}`} onClick={() => setActiveId(event.id)} aria-label={`${event.event}の詳細を見る`}>{joined ? "参加内容" : full ? "詳細" : "詳細・参加"}</button>
                    </article>;
                  })}
                  {!visible.length ? <div className={styles.empty}><Icon name={filter === "mine" ? "people" : "search"} size={32} /><h3>{filter === "mine" ? "参加予定はまだありません" : "条件に合う募集はありません"}</h3><p>{filter === "mine" ? "気になるお手伝いの詳細から、サンプルの参加を試せます。" : "ほかの日程や検索ワードで探してみてください。"}</p><button onClick={resetFilters}>すべての募集を見る</button></div> : null}
                </div>
                <p className={styles.listFootnote}>サンプルの参加や「人数の変化を試す」で、残り人数の変化を体験できます。</p>
              </section>
            </main>

            <aside className={styles.rightRail} aria-label="日程と募集の案内">
              <section id="mock-calendar" className={styles.calendarPanel}><div className={styles.calendarHeading}><h2>日程から探す</h2><Icon name="calendar" size={18} /></div><div className={styles.monthNavigation}><button aria-label="前の月" onClick={() => setMonth((current) => current - 1)}><span className={styles.previous}><Icon name="chevron" size={14} /></span></button><strong>{calendarYear}年{calendarMonthNumber + 1}月</strong><button aria-label="次の月" onClick={() => setMonth((current) => current + 1)}><Icon name="chevron" size={14} /></button></div><div className={styles.calendarGrid}>{weekdays.map((day) => <span key={day} className={styles.weekday}>{day}</span>)}{Array.from({ length: leadingDays }, (_, index) => <span key={`empty-${index}`} />)}{Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const date = `${calendarYear}-${String(calendarMonthNumber + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const hasEvent = events.some((event) => event.date === date);
                return <button key={date} aria-label={`${fullDate(date)}${hasEvent ? "、募集あり" : "、募集なし"}`} aria-pressed={selectedDate === date} aria-current={date === "2026-12-08" ? "date" : undefined} className={`${hasEvent ? styles.hasEvent : ""} ${selectedDate === date ? styles.selectedDay : ""} ${date === "2026-12-08" ? styles.currentDay : ""}`} onClick={() => setSelectedDate((current) => current === date ? null : date)}>{day}{hasEvent ? <span /> : null}</button>;
              })}</div><div className={styles.calendarLegend}><span />お手伝いのある日</div><button className={styles.clearDate} onClick={() => { setSelectedDate(null); setMonth(11); }}>すべての日程を表示</button></section>
              <section className={styles.shortPanel}><span className={styles.shortIcon}><Icon name="clock" size={23} /></span><h2>30分だけでも、<br />助かります。</h2><p>登校の見守りや花壇のお手入れ。<br />すきま時間にできることも。</p><button onClick={() => changeFilter("short")}>短い時間のお手伝いを見る</button></section>
              <section className={styles.demoPanel}><div><Icon name="refresh" size={17} /><h2>人数の変化を試す</h2></div><p>ほかの人が参加すると、募集の残り人数がどう変わるか試せます。</p><button className={styles.simulateButton} onClick={simulateParticipation}>ほかの人が1人参加</button><button className={styles.resetDemo} onClick={() => { setEvents(samples); setMine([]); resetFilters(); setToast("サンプルを初期状態に戻しました。"); }}>サンプルをリセット</button></section>
            </aside>
          </div>
          <footer className={styles.footer}><span>池本PTA お手伝いボード</span><span>小さなお手伝いで、子どもたちに大きな笑顔を。</span></footer>
        </div>
      </div>

      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby="event-dialog-title" onClose={() => setActiveId(null)} onClick={(event) => { if (event.target === event.currentTarget) setActiveId(null); }}>
        {active ? <div className={styles.dialogContent}><button className={styles.closeDialog} aria-label="詳細を閉じる" onClick={() => setActiveId(null)}><Icon name="close" /></button><span className={styles.category} data-category={active.category}>{active.category}</span><h2 id="event-dialog-title">{active.event}</h2><p className={styles.dialogTask}>{active.task}</p><dl className={styles.detailFacts}><div><dt><Icon name="calendar" size={17} />開催日</dt><dd>{fullDate(active.date)}</dd></div><div><dt><Icon name="clock" size={17} />時間</dt><dd>{active.start}–{active.end}{active.duration === 30 ? "（30分）" : ""}</dd></div><div><dt><Icon name="pin" size={17} />集合場所</dt><dd>{active.location}</dd></div><div><dt><Icon name="people" size={17} />募集人数</dt><dd>{active.capacity}人中 {active.count}人が参加<strong>{active.count < active.capacity ? `あと${active.capacity - active.count}人` : "必要な人数が集まりました"}</strong></dd></div></dl><h3>お願いしたいこと</h3><p className={styles.dialogDescription}>{active.description}</p><p className={styles.dialogDeadline}>応募締切：{fullDate(active.deadline)} 17:00（日本時間）</p><div className={styles.demoNotice}>サンプルの参加操作です。実際の応募は送信されません。</div><button className={styles.participateButton} disabled={!mine.includes(active.id) && active.count >= active.capacity} onClick={() => toggleParticipation(active)}>{mine.includes(active.id) ? "サンプルの参加を取り消す" : active.count >= active.capacity ? "必要な人数が集まりました" : "このお手伝いに参加する（体験）"}</button></div> : null}
      </dialog>
      <dialog ref={helpRef} className={styles.dialog} aria-labelledby="help-dialog-title" onClose={() => setHelpOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) setHelpOpen(false); }}><div className={styles.dialogContent}><button className={styles.closeDialog} aria-label="使い方を閉じる" onClick={() => setHelpOpen(false)}><Icon name="close" /></button><h2 id="help-dialog-title">お手伝いボードの使い方</h2><div className={styles.helpSteps}><div><Icon name="calendar" /><strong>都合のよい日を探す</strong><p>開催日が近い順に掲載しています。カレンダーから日を選んでも探せます。</p></div><div><Icon name="board" /><strong>内容と人数を確認する</strong><p>「あと何人」とお手伝いの内容を見て、気になる募集の詳細を開きます。</p></div><div><Icon name="people" /><strong>参加を体験する</strong><p>モックではログインなしで参加を試せます。参加予定と残り人数が画面内で変わります。</p></div></div><button className={styles.participateButton} onClick={() => setHelpOpen(false)}>募集を見てみる</button></div></dialog>
      <div className={`${styles.toast} ${toast ? styles.toastVisible : ""}`} role="status" aria-live="polite">{toast ? <><Icon name="check" size={19} /><span>{toast}</span></> : null}</div>
    </div>
  );
}
