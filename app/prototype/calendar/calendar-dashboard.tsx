"use client";

import { useState } from "react";
import Image from "next/image";
import { dateParts, fullDate, weekdays } from "../mock-data";
import { Icon } from "../mock-icons";
import { DemoTools, MockDetailDialog, MockNotice, useMockEvents, VariantNavigation } from "../mock-shared";
import styles from "./calendar-dashboard.module.css";

export default function CalendarDashboard() {
  const mock = useMockEvents();
  const [month, setMonth] = useState(11);
  const [selected, setSelected] = useState("2026-12-12");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyShort, setOnlyShort] = useState(false);
  const firstDay = new Date(Date.UTC(2026, month, 1));
  const year = firstDay.getUTCFullYear();
  const monthNumber = firstDay.getUTCMonth() + 1;
  const totalDays = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const leadingDays = firstDay.getUTCDay();
  const visibleEvents = mock.events.filter((event) => (!onlyOpen || event.count < event.capacity) && (!onlyShort || event.duration <= 30));
  const selectedEvents = visibleEvents.filter((event) => event.date === selected);
  const selectedParts = dateParts(selected);

  function changeMonth(offset: number) {
    const next = new Date(Date.UTC(2026, month + offset, 1));
    setMonth((current) => current + offset);
    setSelected(`${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}-01`);
  }
  function selectEventDate(date: string) {
    setMonth((Number(date.slice(0, 4)) - 2026) * 12 + Number(date.slice(5, 7)) - 1);
    setSelected(date);
  }

  return <div className={styles.app}>
    <VariantNavigation current="calendar" />
    <header className={styles.header}><div className={styles.headerInner}><a href="/prototype" className={styles.brand}><Image src="/pta-logo.png" width={34} height={34} alt="" /><span>池本PTA<strong>お手伝いカレンダー</strong></span></a><span className={styles.headerNote}>サンプルの募集を表示中</span></div></header>
    <main className={styles.main}>
      <div className={styles.heading}><div><span className={styles.headingLabel}>予定から、お手伝いを見つけよう。</span><h1>いつなら、参加できる？</h1><p>空いている日を選ぶと、その日のお手伝いが見つかります。</p></div><div className={styles.monthSummary}><Icon name="people" size={23} /><div><span>12月のお手伝い</span><strong>あと {mock.remaining}<small>人</small></strong></div></div></div>
      <div className={styles.planner}>
        <section className={styles.monthPanel} aria-label="お手伝いの月間カレンダー">
          <div className={styles.monthToolbar}><div><button onClick={() => changeMonth(-1)} aria-label="前の月"><span className={styles.previous}><Icon name="chevron" size={19} /></span></button><h2>{year}<small>年</small> {monthNumber}<small>月</small></h2><button onClick={() => changeMonth(1)} aria-label="次の月"><Icon name="chevron" size={19} /></button></div><button className={styles.backMonth} onClick={() => { setMonth(11); setSelected("2026-12-12"); }}>12月の募集に戻る</button></div>
          <div className={styles.filters}><label><input checked={onlyOpen} onChange={(event) => setOnlyOpen(event.target.checked)} type="checkbox" />募集中だけ</label><label><input checked={onlyShort} onChange={(event) => setOnlyShort(event.target.checked)} type="checkbox" />30分以内</label><span>日付をタップして詳細を確認</span></div>
          <div className={styles.calendarGrid}>
            {weekdays.map((day) => <span className={styles.weekday} key={day}>{day}</span>)}
            {Array.from({ length: leadingDays }, (_, index) => <div className={styles.blankDay} key={`blank-${index}`} />)}
            {Array.from({ length: totalDays }, (_, index) => {
              const day = index + 1;
              const date = `${year}-${String(monthNumber).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const events = visibleEvents.filter((event) => event.date === date);
              return <button key={date} onClick={() => setSelected(date)} className={`${styles.day} ${events.length ? styles.eventDay : ""} ${selected === date ? styles.selectedDay : ""}`} aria-pressed={selected === date} aria-current={date === "2026-12-08" ? "date" : undefined} aria-label={`${fullDate(date)}${events.length ? `、${events.map((event) => `${event.event}、あと${Math.max(0, event.capacity - event.count)}人`).join("、")}` : "、募集なし"}`}><span className={styles.dayNumber}>{day}</span>{events.map((event) => <span className={`${styles.dayEvent} ${event.count >= event.capacity ? styles.fullEvent : ""}`} key={event.id}><strong>{event.event}</strong><span>{event.count >= event.capacity ? "受付終了" : `あと${event.capacity - event.count}人`}</span></span>)}</button>;
            })}
          </div>
          <div className={styles.calendarFoot}><span><i />お手伝いのある日</span><span>すべて日本時間で表示しています</span></div>
        </section>

        <aside className={styles.dayPanel} aria-label="選んだ日の募集"><div className={styles.selectedDate}><span>{selectedParts.month}月</span><strong>{selectedParts.day}</strong><span>{selectedParts.weekday}曜日のお手伝い</span></div>{selectedEvents.length ? selectedEvents.map((event) => <section className={styles.selectedEvent} key={event.id}><span className={styles.category}>{event.category}{event.duration <= 30 ? " ／ 30分で参加" : ""}</span><h2>{event.event}</h2><p className={styles.task}>{event.task}</p><div className={styles.facts}><span><Icon name="clock" size={17} />{event.start}–{event.end}</span><span><Icon name="pin" size={17} />{event.location}</span></div><div className={styles.remaining}><span>{event.count >= event.capacity ? "必要な人数が集まりました" : "この日、あと"}</span><strong>{Math.max(0, event.capacity - event.count)}<small>人</small></strong><progress aria-label={`${event.event}の応募人数`} max={event.capacity} value={event.count} /><p>募集 {event.capacity}人 ／ 参加予定 {event.count}人</p></div><button className={styles.detailButton} aria-label={`${event.event}の詳細を見る`} onClick={() => mock.setActiveId(event.id)}>{mock.mine.includes(event.id) ? "参加内容を確認する" : "お手伝いの内容を見る"}</button><p className={styles.deadline}>締切 {fullDate(event.deadline)}</p></section>) : <div className={styles.emptyDay}><Icon name="calendar" size={34} /><h2>この日の募集はありません</h2><p>カレンダーの色がついた日から、お手伝いを探してみてください。</p><button onClick={() => { setOnlyOpen(false); setOnlyShort(false); selectEventDate("2026-12-12"); }}>募集のある日に移動</button></div>}</aside>
      </div>

      <section className={styles.agenda} aria-label="今月のお手伝い"><div className={styles.agendaHeading}><h2>12月のお手伝い</h2><span>気になる予定から選ぶ</span></div><div className={styles.agendaGrid}>{mock.events.map((event) => <button key={event.id} onClick={() => { selectEventDate(event.date); setOnlyOpen(false); setOnlyShort(false); }} aria-label={`${event.event}の日程を選ぶ`} className={event.date === selected ? styles.agendaSelected : ""}><span>{dateParts(event.date).month}/{dateParts(event.date).day}（{dateParts(event.date).weekday}）</span><strong>{event.event}</strong><span>{event.count >= event.capacity ? "受付終了" : `あと ${event.capacity - event.count} 人`}</span></button>)}</div></section>
      <DemoTools onSimulate={mock.simulate} onReset={mock.reset} />
    </main>
    <MockDetailDialog event={mock.active} joined={!!mock.active && mock.mine.includes(mock.active.id)} onClose={() => mock.setActiveId(null)} onJoin={mock.toggleJoin} theme="blue" />
    <MockNotice message={mock.notice} />
  </div>;
}
