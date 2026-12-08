"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../mock-icons";
import { MockDetailDialog, MockNotice, useMockEvents } from "../mock-shared";
import { MENU_HEIGHT, MENU_WIDTH, renderRichMenu, type MenuDesign, type MenuSection, type TapArea } from "./designs";
import styles from "./rich-menu-gallery.module.css";
import { useProgressSamples } from "../progress/use-progress-samples";
import { ProgressActivityDialog } from "../progress/progress-board";

const variants: { id: MenuDesign; title: string; description: string; badge: string }[] = [
  { id: "d", title: "全体人数 ＋ 進捗バー一覧", description: "参考画像の14活動を、募集状況の一覧として表示。6分割の案内ボタンは置かず、募集を全面に使います。", badge: "今回の参考イメージを追加" },
  { id: "a", title: "募集速報 ＋ いつものメニュー", description: "直近2件を大きく掲載。既存の6リンクを残し、今の使い方から自然に移行できます。", badge: "既存リンクを残す選択肢" },
  { id: "b", title: "時刻表で、6件を一覧", description: "日時・募集する作業・不足人数を整列。いま必要なお手伝いを、まとめて見渡せます。", badge: "一覧性を重視" },
  { id: "c", title: "あと何人？ が主役のカード", description: "募集は人数カードで表示。6つの既存リンクは「いつものメニュー」タブにまとめます。", badge: "大きな数字・タブ切り替え" }
];

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function saveMenu(svg: string, filename: string, format: "png" | "svg") {
  const source = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  if (format === "svg") { saveBlob(source, `${filename}.svg`); return; }
  const url = URL.createObjectURL(source);
  try {
    const image = new window.Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = MENU_WIDTH; canvas.height = MENU_HEIGHT;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("画像を作成できませんでした。");
    context.drawImage(image, 0, 0, MENU_WIDTH, MENU_HEIGHT);
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("画像の保存に失敗しました。")), "image/png"));
    if (blob.size > 1000000) throw new Error("LINEの画像容量の上限を超えています。SVGを保存して圧縮してください。");
    saveBlob(blob, `${filename}.png`);
  } finally { URL.revokeObjectURL(url); }
}

export default function RichMenuGallery() {
  const mock = useMockEvents();
  const progress = useProgressSamples();
  const [updatedLabel, setUpdatedLabel] = useState("12/8 09:00");
  const [section, setSection] = useState<MenuSection>("live");
  const [showAreas, setShowAreas] = useState(false);
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState<string | null>(null);
  const infoRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (info && !infoRef.current?.open) infoRef.current?.showModal();
    if (!info && infoRef.current?.open) infoRef.current?.close();
  }, [info]);

  function stamp() {
    const date = new Date();
    const parts = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(date);
    const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
    setUpdatedLabel(`${read("month")}/${read("day")} ${read("hour")}:${read("minute")}`);
  }
  function handleTap(area: TapArea) {
    if (area.kind === "progress") { progress.setActiveId(area.key); return; }
    if (area.kind === "overview") { setInfo("全体の進捗一覧"); return; }
    if (area.kind === "tab") { setSection(area.key as MenuSection); return; }
    if (area.kind === "navigation") { setInfo(area.label); return; }
    if (area.key === "all") { setInfo("すべての募集・最新人数"); return; }
    mock.setActiveId(area.key);
  }
  async function exportMenu(design: MenuDesign, format: "png" | "svg") {
    const key = `${design}-${format}`;
    setExporting(key); setError("");
    try { await saveMenu(renderRichMenu(design, mock.events, updatedLabel, design === "c" ? section : "live", progress.activities).svg, `pta-rich-menu-${design}${design === "c" ? `-${section}` : ""}`, format); }
    catch (problem) { setError(problem instanceof Error ? problem.message : "保存できませんでした。"); }
    finally { setExporting(null); }
  }

  return <div className={styles.page}>
    <header className={styles.header}><Link href="/prototype">池本PTA<span>デザインの比較</span></Link><span>公式LINE向け・デザイン見本</span></header>
    <main className={styles.main}>
      <div className={styles.heading}><span>6分割に固定しない、4つの提案</span><h1>LINEを開いたら、いまの募集が見える。</h1><p>募集を全面に見せる案と、既存の案内リンクを残す案を比較できます。</p></div>
      <div className={styles.controls}><div><button onClick={() => { mock.simulate(); progress.simulate(); stamp(); }}><Icon name="refresh" size={17} />人数の変化を試す</button><button onClick={() => { mock.reset(); progress.reset(); setUpdatedLabel("12/8 09:00"); setSection("live"); }}>リセット</button></div><label><input checked={showAreas} onChange={(event) => setShowAreas(event.target.checked)} type="checkbox" />タップ範囲を表示</label></div>
      <p className={styles.demoNote}>架空の募集を使った見本です。下のメニューをタップすると、操作を体験できます。<a href="/rich-menu-designs/pta-rich-menu-designs.zip" download>4案の画像をまとめて保存</a></p>
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      <div className={styles.designGrid}>
        {variants.map((variant) => {
          const rendered = renderRichMenu(variant.id, mock.events, updatedLabel, variant.id === "c" ? section : "live", progress.activities);
          return <section id={`pattern-${variant.id}`} className={styles.design} key={variant.id} aria-label={`${variant.id.toUpperCase()}案 ${variant.title}`} data-design={variant.id}>
            <div className={styles.designHeading}><span>{variant.id.toUpperCase()}</span><div><p className={styles.badge}>{variant.badge}</p><h2>{variant.title}</h2></div></div>
            <div className={styles.phone}>
              <div className={styles.phoneStatus}><span>9:00</span><span>••• ▰</span></div>
              <div className={styles.chatHeader}><span className={styles.backIcon}>‹</span><strong>PTA公式LINE</strong><Icon name="search" size={18} /><span>☰</span></div>
              <div className={styles.conversation}><span className={styles.chatDay}>12月8日（火）</span><div className={styles.bubble}>お手伝い募集中です。<br />下のメニューから最新の状況を確認できます。</div><span className={styles.messageTime}>9:00</span><span className={styles.placement}>ここから下がリッチメニュー</span></div>
              <div className={`${styles.menuImage} ${showAreas ? styles.showAreas : ""}`} data-menu={variant.id}>
                <div className={styles.svgImage} dangerouslySetInnerHTML={{ __html: rendered.svg }} />
                {rendered.areas.map((area) => <button key={area.key} aria-label={`${variant.id.toUpperCase()}案：${area.label}`} onClick={() => handleTap(area)} style={{ left: `${area.x / MENU_WIDTH * 100}%`, top: `${area.y / MENU_HEIGHT * 100}%`, width: `${area.width / MENU_WIDTH * 100}%`, height: `${area.height / MENU_HEIGHT * 100}%` }}><span>{area.label}</span></button>)}
              </div>
              <div className={styles.chatBar}><Icon name="board" size={17} /><span>募集状況・メニュー⌄</span></div>
            </div>
            <p className={styles.designDescription}>{variant.description}</p>{variant.id === "d" ? <Link className={styles.portraitLink} href="/prototype/progress">参考画像に近い、縦長スマホ版を見る</Link> : null}
            <div className={styles.downloads}><button disabled={exporting !== null} onClick={() => { void exportMenu(variant.id, "png"); }}>{exporting === `${variant.id}-png` ? "保存中…" : "PNGを保存"}</button><button disabled={exporting !== null} onClick={() => { void exportMenu(variant.id, "svg"); }}>SVGを保存</button></div>
            <span className={styles.dimensions}>2500 × 1686 px{variant.id === "c" ? ` ／ ${section === "live" ? "募集タブ" : "ご案内タブ"}` : ""}</span>
          </section>;
        })}
      </div>

      <section className={styles.method} aria-labelledby="method-title"><div className={styles.methodHeading}><span>半リアルタイム更新のしくみ</span><h2 id="method-title">「人数が変わったら、新しい画像へ切り替える」</h2><p>導入時の提案です。今回のモックから、実際の公式LINEを更新することはありません。</p></div><ol className={styles.steps}><li><strong>人数の変更を記録</strong><p>応募・取り消し・募集公開・締切の変更を記録します。締切時刻の到来も確認します。</p></li><li><strong>2分単位にまとめる</strong><p>定期ワーカーが最新状態を集計。内容が変わった場合だけ画像を生成します。連続する応募はまとめます。</p></li><li><strong>新しいメニューを作る</strong><p>Messaging APIで新規作成し、画像をアップロード。2500 × 1686px、PNGまたはJPEG、1MB以内にします。</p></li><li><strong>表示先を切り替える</strong><p>新しいメニューをデフォルトに設定。成功後に公開履歴を保存し、不要な旧版を整理します。</p></li></ol><div className={styles.deliveryModes}><div><strong>まず導入しやすい：全員共通で切り替え</strong><p>デフォルトメニューを更新します。反映はトークへの再入室時で、約1分かかる場合があります。個別の利用者IDを指定せずに使えます。</p></div><div><strong>より早く反映：ユーザー単位で再リンク</strong><p>新しいメニューを作った後、把握済みの有効なLINEユーザーIDに再リンクします。公式仕様では即時反映。友だち状態と、利用者別のメニューを管理する仕組みが必要です。</p></div></div><div className={styles.caveats}><div><strong>画像は上書きできません</strong><p>更新のたびに新しいリッチメニューを作ります。作成APIは100リクエスト／時、保持は最大1000件です。2分ごとなら作成は最大30回／時に抑えられます。</p><a href="https://developers.line.biz/ja/reference/messaging-api/nojs/#upload-rich-menu-image" target="_blank" rel="noreferrer">画像とAPIの公式仕様</a></div><div><strong>開いたままの即時更新は保証されません</strong><p>デフォルトの変更はトークへの再入室時に反映され、約1分かかる場合があります。画像には「○時○分時点」を明記し、タップ先で最新の人数を確認します。</p><a href="https://developers.line.biz/ja/docs/messaging-api/rich-menus-overview/" target="_blank" rel="noreferrer">表示タイミングの公式仕様</a></div><div><strong>既存メニューの作成方法を確認します</strong><p>管理画面で作成したメニューであれば、APIからそのまま編集できないためAPI用に作り直します。採用する案で必要なリンク先を確認し、新しいタップ領域に設定します。</p><a href="https://developers.line.biz/ja/docs/messaging-api/rich-menus-overview/" target="_blank" rel="noreferrer">設定ツールの公式仕様</a></div><div><strong>C案はユーザー別の更新も必要です</strong><p>タブ切り替えではユーザー単位のメニューが優先されます。エイリアスの更新に加え、旧メニューに紐づいた利用者の差し替えも管理します。</p><a href="https://developers.line.biz/ja/docs/messaging-api/switch-rich-menus/" target="_blank" rel="noreferrer">タブ切り替えの公式仕様</a></div></div><p className={styles.failureNote}>運用では、同時実行を防ぐロック、同じ内容の再公開防止、失敗時の再試行、直前の正常版への切り戻しも設けます。LINEへの通知メッセージ送信を伴わない方式です。</p></section>
    </main>
    <MockDetailDialog event={mock.active} joined={!!mock.active && mock.mine.includes(mock.active.id)} onClose={() => mock.setActiveId(null)} onJoin={(event) => { mock.toggleJoin(event); stamp(); }} theme="blue" />
    <ProgressActivityDialog activity={progress.active} onClose={() => progress.setActiveId(null)} onChange={(id, delta) => { progress.change(id, delta); stamp(); }} />
    <MockNotice message={mock.notice} />
    <dialog className={styles.infoDialog} ref={infoRef} aria-labelledby="rich-menu-info-title" onClose={() => setInfo("")} onClick={(event) => { if (event.target === event.currentTarget) setInfo(""); }}><div><button className={styles.closeInfo} aria-label="案内を閉じる" onClick={() => setInfo("")}><Icon name="close" /></button><h2 id="rich-menu-info-title">{info}</h2>{info === "全体の進捗一覧" ? <><p>参考画像の白地・緑の集計・青い進捗バーを生かした、縦長のスマホ用画面です。</p><Link className={styles.openBoard} href="/prototype/progress">縦長の進捗一覧を開く</Link></> : info === "すべての募集・最新人数" ? <><p>このエリアから、すべての募集と最新人数を確認する画面へ進む想定です。</p><Link className={styles.openBoard} href="/prototype/timetable">時刻表モックを開く</Link></> : <p>現在の公式LINEにある、同じ項目のリンク先を設定する想定です。実際のリンク先は、まだ設定していません。</p>}<button className={styles.closeText} onClick={() => setInfo("")}>プレビューに戻る</button></div></dialog>
  </div>;
}
