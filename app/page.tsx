"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LinkifiedText } from "@/app/components/linkified-text";
import { formatShortDateTimeInTokyo, formatSurveyScheduleInTokyo } from "@/lib/datetime";
import { useLiveSurveys } from "@/lib/use-live-surveys";

type LiffStatus = "idle" | "loading" | "ready" | "error" | "missing_config";

type LineProfile = {
  userId: string;
  displayName: string;
};

type MyApplication = {
  survey: {
    slug: string;
  };
};

type ErrorPayload = {
  message?: string;
};

export default function Home() {
  const router = useRouter();
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isLineAuthed, setIsLineAuthed] = useState(false);
  const [lineProfile, setLineProfile] = useState<LineProfile | null>(null);
  const [liffStatus, setLiffStatus] = useState<LiffStatus>("idle");
  const [liffError, setLiffError] = useState<string | null>(null);
  const { surveys, loading: surveysLoading, refreshing, error: surveysError, updatedAt, refresh } = useLiveSurveys();
  const [search, setSearch] = useState("");
  const [onlyRecruiting, setOnlyRecruiting] = useState(false);
  const [myApplicationSlugs, setMyApplicationSlugs] = useState<string[]>([]);
  const [pendingSurveySlug, setPendingSurveySlug] = useState<string | null>(null);
  const [cancellingSurveySlug, setCancellingSurveySlug] = useState<string | null>(null);
  const liffId = process.env.NEXT_PUBLIC_LIFF_ID;

  useEffect(() => {
    let mounted = true;

    async function initLiff() {
      if (!liffId) {
        if (!mounted) return;
        setLiffStatus("missing_config");
        return;
      }

      try {
        setLiffStatus("loading");
        const { default: liff } = await import("@line/liff");
        await liff.init({ liffId });

        if (!mounted) return;

        if (liff.isLoggedIn()) {
          const profile = await liff.getProfile();
          if (!mounted) return;

          setIsLineAuthed(true);
          setLineProfile({
            userId: profile.userId,
            displayName: profile.displayName
          });
        }

        setLiffStatus("ready");
        setLiffError(null);
      } catch (error) {
        if (!mounted) return;
        setLiffStatus("error");
        setLiffError(error instanceof Error ? error.message : "LIFF初期化に失敗しました。");
      }
    }

    void initLiff();

    return () => {
      mounted = false;
    };
  }, [liffId]);

  useEffect(() => {
    if (!lineProfile) {
      return;
    }

    const lineUserId = lineProfile.userId;
    let mounted = true;

    async function loadMyApplications() {
      try {
        const response = await fetch(`/api/me/applications?lineUserId=${encodeURIComponent(lineUserId)}`);
        const data = (await readJson(response)) as MyApplication[] | ErrorPayload;

        if (!response.ok) {
          throw new Error("message" in data ? data.message : "応募済み情報の取得に失敗しました。");
        }

        if (!mounted) return;
        setMyApplicationSlugs((data as MyApplication[]).map((item) => item.survey.slug));
      } catch (error) {
        if (!mounted) return;
        setLiffError(error instanceof Error ? error.message : "応募済み情報の取得に失敗しました。");
      }
    }

    void loadMyApplications();

    return () => {
      mounted = false;
    };
  }, [lineProfile]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storedSurveySlug = window.localStorage.getItem("pendingSurveySlug");
    if (!storedSurveySlug) {
      return;
    }

    setPendingSurveySlug(storedSurveySlug);
  }, []);

  useEffect(() => {
    if (!isLineAuthed || !pendingSurveySlug || !lineProfile) {
      return;
    }

    if (typeof window !== "undefined") {
      window.localStorage.removeItem("pendingSurveySlug");
    }
    router.push(`/surveys/${pendingSurveySlug}`);
  }, [isLineAuthed, lineProfile, pendingSurveySlug, router]);

  async function handleApply(surveySlug: string) {
    setPendingSurveySlug(surveySlug);

    if (typeof window !== "undefined") {
      window.localStorage.setItem("pendingSurveySlug", surveySlug);
    }

    if (!liffId) {
      setLiffStatus("missing_config");
      setLiffError("NEXT_PUBLIC_LIFF_ID を設定してください。");
      return;
    }

    try {
      const { default: liff } = await import("@line/liff");

      if (!liff.isLoggedIn()) {
        if (!liff.isInClient()) {
          liff.login({ redirectUri: window.location.href });
          return;
        }

        throw new Error("LINEアプリ内で未ログイン状態です。LIFF URL から開き直してください。");
      }

      const profile = await liff.getProfile();
      setIsLineAuthed(true);
      const nextProfile = {
        userId: profile.userId,
        displayName: profile.displayName
      };
      setLineProfile(nextProfile);
      setLiffError(null);
    } catch (error) {
      setLiffStatus("error");
      setLiffError(error instanceof Error ? error.message : "LINE認証に失敗しました。");
    }
  }

  async function handleCancelApplication(surveyId: string, surveySlug: string) {
    if (!lineProfile) {
      setLiffError("LINE認証後に取り消してください。");
      return;
    }

    const confirmed = window.confirm("この応募を取り消しますか？");
    if (!confirmed) {
      return;
    }

    try {
      setCancellingSurveySlug(surveySlug);
      setLiffError(null);

      const response = await fetch("/api/applications", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          surveyId,
          lineUserId: lineProfile.userId
        })
      });

      const data = (await readJson(response)) as ErrorPayload;
      if (!response.ok) {
        throw new Error(data.message);
      }

      setMyApplicationSlugs((current) => current.filter((slug) => slug !== surveySlug));
      refresh();
    } catch (error) {
      setLiffError(error instanceof Error ? error.message : "応募の取り消しに失敗しました。");
    } finally {
      setCancellingSurveySlug(null);
    }
  }
  const recruitingSurveys = surveys.filter((survey) => !survey.isClosed && survey.currentApplications < survey.capacity);
  const remainingPeople = recruitingSurveys.reduce((total, survey) => total + Math.max(0, survey.capacity - survey.currentApplications), 0);
  const normalizedSearch = search.trim().toLocaleLowerCase("ja-JP");
  const visibleSurveys = surveys.filter((survey) =>
    (!onlyRecruiting || (!survey.isClosed && survey.currentApplications < survey.capacity)) &&
    (!normalizedSearch || [survey.title, survey.committee, survey.description, survey.workDetails, ...(survey.selectionChoices ?? []).map((choice) => choice.label)]
      .join(" ").toLocaleLowerCase("ja-JP").includes(normalizedSearch))
  );

  return (
    <div className="landing-shell recruitment-board">
      <header className="landing-hero">
        <div className="hero-copy-wrap">
          <p className="board-school-name">池本PTA</p>
          <div className="title-with-logo">
            <Image alt="池本PTAロゴ" className="hero-title-logo" height={96} priority src="/pta-logo.png" width={96} />
            <h1>みんなの募集掲示板</h1>
          </div>
          <p className="board-intro">どの活動に、あと何人？ 今のお手伝い募集をいつでも確認できます。</p>
          <div className="hero-inline">
            <span className="status-pill">{isLineAuthed ? lineProfile?.displayName ?? "認証済み" : "閲覧はログイン不要"}</span>
            <Link className="text-link" href="/me/applications">
              自分の回答一覧
            </Link>
            <Link className="text-link" href="/closed">
              締切済み一覧
            </Link>
            <button className="ghost-button small" onClick={() => setIsGuideOpen(true)} type="button">
              使い方ガイド
            </button>
          </div>
        </div>
        <div className="summary-card">
          <span>いま、必要なお手伝い</span>
          <strong>{surveysLoading ? "…" : !updatedAt ? "確認できません" : <><span className="board-summary-number">{remainingPeople}</span> 人</>}</strong>
          <p>{surveysLoading ? "募集状況を確認しています。" : !updatedAt ? "通信状況を確認して再更新してください。" : `${recruitingSurveys.length}件の活動で募集中 ／ 公開中 ${surveys.length}件`}{updatedAt && surveysError ? "（最終更新時点）" : ""}</p>
        </div>
      </header>

      {liffError ? <div className="alert-box error-text">{liffError}</div> : null}
      <div className="alert-box">
        <strong>確定通知を受け取るには、PTA公式LINEの友だち登録が必要です。</strong>
        <p>
          応募後の確定通知は公式LINEに届きます。まだ登録していない場合は、
          {" "}
          <Link className="auto-link" href="https://lin.ee/pbMkq2f" rel="noreferrer" target="_blank">
            PTA公式LINEを友だち追加
          </Link>
          {" "}
          してください。
        </p>
      </div>

      <section aria-label="募集の検索と更新状況" className="board-toolbar">
        <div className="board-sync">
          <div role="status">
            <strong>{surveysError ? "更新を確認してください" : updatedAt ? "10秒ごとに自動更新" : "募集情報を取得中"}</strong>
            <span>{updatedAt ? `最終更新 ${updatedAt.toLocaleTimeString("ja-JP", { timeZone: "Asia/Tokyo", hour12: false })}（日本時間）` : "最新の応募人数を確認しています。"}</span>
          </div>
          <button className="ghost-button small" disabled={refreshing} onClick={refresh} type="button">
            {refreshing ? "更新中…" : "今すぐ更新"}
          </button>
        </div>
        {surveysError ? <p className="board-sync-error" role="alert">{surveysError}{updatedAt ? " 表示中の人数は最終更新時点の情報です。" : ""}</p> : null}
        <div className="board-filters">
          <label className="board-search">
            <span>募集を探す</span>
            <input onChange={(event) => setSearch(event.target.value)} placeholder="イベント名・募集内容・委員会" type="search" value={search} />
          </label>
          <label className="board-toggle">
            <input checked={onlyRecruiting} onChange={(event) => setOnlyRecruiting(event.target.checked)} type="checkbox" />
            人手が必要な募集だけ
          </label>
        </div>
      </section>

      <main aria-label="活動の募集一覧" className="survey-grid">
        <section className="survey-column">
          {surveysLoading ? <div className="detail-block board-empty" role="status">募集を読み込み中です。</div> : null}
          {!surveysLoading && !visibleSurveys.length ? (
            <div className="detail-block board-empty">
              <h2>{surveysError && !updatedAt ? "募集情報を取得できませんでした" : surveys.length ? "条件に合う募集はありません" : "現在、公開中の募集はありません"}</h2>
              <p>{surveysError && !updatedAt ? "通信状況を確認して「今すぐ更新」を押してください。" : surveys.length ? "検索する言葉や絞り込みを変えてみてください。" : "新しい募集が公開されると、ここに表示されます。"}</p>
              {surveys.length ? <button className="ghost-button" onClick={() => { setSearch(""); setOnlyRecruiting(false); }} type="button">条件をリセット</button> : null}
            </div>
          ) : null}
          {visibleSurveys.map((survey) => {
            const hasApplied = myApplicationSlugs.includes(survey.slug);
            const isFull = survey.currentApplications >= survey.capacity;
            const remaining = Math.max(0, survey.capacity - survey.currentApplications);
            const disableApply = survey.isClosed || (isFull && !hasApplied);
            return (
              <article className={`survey-card survey-open ${isFull ? "survey-card-full" : ""}`} key={survey.id}>
                <div className="survey-meta">
                  <span>{survey.committee}</span>
                  <span className={`tag ${survey.isClosed || isFull ? "closed" : "active"}`}>{survey.isClosed ? "締切" : isFull ? "満員" : "募集中"}</span>
                </div>
                <h2>{survey.title}</h2>
                <p className="board-schedule">開催：{formatSurveyScheduleInTokyo(survey)}</p>
                <p><LinkifiedText text={survey.description} /></p>
                {survey.workDetails ? <div className="board-work"><strong>お願いしたいこと</strong><p><LinkifiedText text={survey.workDetails} /></p></div> : null}
                <div className="board-capacity">
                  <div className="board-capacity-head">
                    <strong>{survey.isClosed ? "募集は締め切りました" : isFull ? "必要な人数が集まりました" : <>あと <span>{remaining}</span> 人のお手伝い</>}</strong>
                    <span>{survey.currentApplications} / {survey.capacity} 人</span>
                  </div>
                  <progress aria-label={`${survey.title}の応募人数`} max={Math.max(1, survey.capacity)} value={Math.min(survey.currentApplications, survey.capacity)} />
                </div>
                {survey.selectionChoices?.length ? (
                  <div className="board-choices">
                    <strong>{survey.selectionTitle || "募集の内訳"}</strong>
                    <ul>{survey.selectionChoices.map((choice) => (
                      <li key={choice.label}><span>{choice.label}</span><strong>{choice.capacity > 0 ? `あと${Math.max(0, choice.capacity - choice.currentCount)}人` : `${choice.currentCount}人応募（定員なし）`}</strong></li>
                    ))}</ul>
                    {isFull ? <p>全体の定員に達したため、現在は新規応募を受け付けていません。</p> : null}
                  </div>
                ) : null}
                <p className="board-deadline">応募締切：{formatShortDateTimeInTokyo(survey.closeAt)}（日本時間）</p>
                <button className={`primary-button wide ${disableApply ? "is-disabled" : ""}`} disabled={disableApply} onClick={() => handleApply(survey.slug)} type="button">
                  {survey.isClosed ? "締切済み" : isFull && !hasApplied ? "満員" : hasApplied ? "応募済み / 編集する" : "詳細を見て応募する"}
                </button>
                {hasApplied && !survey.isClosed ? (
                  <button className="danger-button wide secondary-action" disabled={cancellingSurveySlug === survey.slug} onClick={() => handleCancelApplication(survey.id, survey.slug)} type="button">
                    {cancellingSurveySlug === survey.slug ? "取り消し中..." : "応募を取り消す"}
                  </button>
                ) : null}
              </article>
            );
          })}
        </section>
      </main>

      {isGuideOpen ? (
        <div className="guide-modal-backdrop" onClick={() => setIsGuideOpen(false)} role="presentation">
          <div
            aria-label="活動募集一覧の使い方ガイド"
            className="guide-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="guide-panel-head">
              <div>
                <p className="top-label">Guide</p>
                <h3>使い方ガイド</h3>
              </div>
              <button className="ghost-button small" onClick={() => setIsGuideOpen(false)} type="button">
                閉じる
              </button>
            </div>
            <div className="guide-chip-grid">
              <article className="guide-chip">
                <span className="guide-step">1</span>
                <strong>募集を選ぶ</strong>
                <p>一覧から参加したい活動を確認します。</p>
              </article>
              <article className="guide-chip">
                <span className="guide-step">2</span>
                <strong>応募する</strong>
                <p>応募時にLINE認証を行い、必要事項を入力します。</p>
              </article>
              <article className="guide-chip">
                <span className="guide-step">3</span>
                <strong>内容を確認する</strong>
                <p>自分の回答一覧から応募内容の確認や編集ができます。</p>
              </article>
              <article className="guide-chip">
                <span className="guide-step">4</span>
                <strong>必要なら取り消す</strong>
                <p>締切前であれば応募済みの活動を取り消せます。</p>
              </article>
            </div>
            <div className="hero-inline">
              <Link className="text-link" href="/guide?mode=public#public">
                詳しいガイドページを見る
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

async function readJson(response: Response) {
  const text = await response.text();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return {
      message: response.ok ? "レスポンスの解析に失敗しました。" : text
    };
  }
}
