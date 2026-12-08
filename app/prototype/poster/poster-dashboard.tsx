"use client";

import { useState } from "react";
import Image from "next/image";
import { dateParts } from "../mock-data";
import { Icon } from "../mock-icons";
import { DemoTools, MockDetailDialog, MockNotice, useMockEvents, VariantNavigation } from "../mock-shared";
import styles from "./poster-dashboard.module.css";

const categories = ["すべて", "学校行事", "見守り", "学び・図書", "環境づくり", "参加予定"];

export default function PosterDashboard() {
  const mock = useMockEvents();
  const [category, setCategory] = useState("すべて");
  const [sort, setSort] = useState("date");
  const visible = mock.events.filter((event) => category === "すべて" || (category === "参加予定" ? mock.mine.includes(event.id) : event.category === category)).sort((a, b) => sort === "remaining" ? (b.capacity - b.count) - (a.capacity - a.count) : a.date.localeCompare(b.date));

  return <div className={styles.app}>
    <VariantNavigation current="poster" />
    <div className={styles.paper}>
      <header className={styles.header}><a href="/prototype" className={styles.brand}><Image src="/pta-logo.png" width={40} height={40} alt="" /><span>池本PTA<br /><strong>みんなのお手伝い掲示板</strong></span></a><span className={styles.issue}>2026年 12月の募集<span>サンプルの募集を掲載しています</span></span></header>
      <main>
        <div className={styles.heading}><div><span className={styles.intro}>あなたの「できる」が、学校の力に。</span><h1>お手伝い、募集中。</h1></div><div className={styles.total}><span>今月、あと</span><strong>{mock.remaining}</strong><span>人の力を<br />待っています</span></div></div>
        <div className={styles.tools}><div className={styles.categories} aria-label="活動の種類で絞り込む">{categories.map((item) => <button key={item} className={category === item ? styles.activeCategory : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}{item === "参加予定" && mock.mine.length > 0 ? ` ${mock.mine.length}` : ""}</button>)}</div><label className={styles.sort}><span>並び順</span><select aria-label="募集の並び順" value={sort} onChange={(event) => setSort(event.target.value)}><option value="date">開催日が近い順</option><option value="remaining">不足人数が多い順</option></select></label></div>
        <div className={styles.posterGrid} aria-label="お手伝いの募集ポスター">
          {visible.map((event) => {
            const date = dateParts(event.date);
            const full = event.count >= event.capacity;
            const joined = mock.mine.includes(event.id);
            return <article className={`${styles.poster} ${full ? styles.closedPoster : ""}`} data-category={event.category} key={event.id}>
              <div className={styles.posterTop}><span>{event.category}</span><span>{joined ? "参加予定" : event.duration <= 30 ? "30分だけでも" : "はじめて歓迎"}</span></div>
              <time className={styles.date} dateTime={`${event.date}T${event.start}:00+09:00`}><strong>{date.month}<span>/</span>{date.day}</strong><span className={styles.weekday}>{date.weekday}</span><span className={styles.time}>{event.start}–{event.end}</span></time>
              <h2>{event.event}</h2><p className={styles.task}>{event.task}</p>
              <div className={styles.bigCount}>{full ? <div className={styles.complete}><Icon name="check" size={31} /><strong>集まりました！</strong></div> : <><span>あと</span><strong>{event.capacity - event.count}</strong><span>人</span></>}</div>
              <div className={styles.people} aria-hidden="true">{Array.from({ length: event.capacity }, (_, index) => <span className={index < event.count ? styles.filledPerson : ""} key={index}><Icon name="people" size={18} /></span>)}</div>
              <progress className={styles.srOnly} aria-label={`${event.event}の応募人数`} max={event.capacity} value={event.count} />
              <div className={styles.capacityCaption}><span>募集 {event.capacity}人</span><span>いま {event.count}人が参加</span></div>
              <div className={styles.location}><Icon name="pin" size={16} />{event.location}</div>
              <button className={styles.posterButton} aria-label={`${event.event}の詳細を見る`} onClick={() => mock.setActiveId(event.id)}>{joined ? "参加内容を確認する" : full ? "募集内容を見る" : "このお手伝い、気になる"}<Icon name={joined ? "check" : "people"} size={17} /></button>
              <p className={styles.deadline}>応募は {dateParts(event.deadline).month}/{dateParts(event.deadline).day} 17:00まで</p>
            </article>;
          })}
        </div>
        {!visible.length ? <div className={styles.empty}><Icon name="people" size={35} /><h2>参加予定はまだありません</h2><p>気になる募集から、参加を体験してみてください。</p><button onClick={() => setCategory("すべて")}>すべての募集を見る</button></div> : null}
        <div className={styles.note}><Icon name="leaf" size={22} /><p>ひとりの「少しだけ」が集まると、<br className={styles.mobileBreak} />学校の毎日が、ちょっと豊かに。</p></div>
        <DemoTools onSimulate={mock.simulate} onReset={() => { mock.reset(); setCategory("すべて"); }} />
      </main>
      <footer className={styles.footer}><strong>池本PTA</strong><span>日時は日本時間です。サンプルのため、実際の応募は送信されません。</span></footer>
    </div>
    <MockDetailDialog event={mock.active} joined={!!mock.active && mock.mine.includes(mock.active.id)} onClose={() => mock.setActiveId(null)} onJoin={mock.toggleJoin} theme="paper" />
    <MockNotice message={mock.notice} />
  </div>;
}
