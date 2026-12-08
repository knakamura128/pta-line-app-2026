# PTA LINE App

PTA 活動募集を LINE ミニアプリから応募できる Next.js アプリです。  
LIFF 認証、募集管理、応募受付、管理者向け集計、LINE Messaging API による個別通知までを含みます。

## 主な機能

- 利用者向け
  - ログインせずに見られる募集掲示板
  - 活動別の不足人数・応募人数・作業内容・応募締切を表示
  - 選択項目ごとの定員と応募人数を表示
  - 10秒ごとの自動更新、画面復帰・通信復帰時の再取得、手動更新
  - 募集内容の検索と、人手が必要な募集の絞り込み
  - LIFF で起動
  - LINE ログイン後に募集へ応募
  - 応募済み内容の編集
  - 学年・組・姓の入力
  - 募集ごとの追加選択項目
    - ラジオボタン
    - チェックボックス
    - 選択肢ごとの上限人数
- 管理者向け
  - Basic 認証付き `/admin`
  - 募集一覧
  - 募集作成 / 編集
  - コピー新規
  - 回答一覧と集計
  - LINE 送信ログ確認
  - 確定通知の手動送信
- 通知
  - 応募時の受付通知を応募者本人へ送信
  - 確定通知本文を先着対象者へ送信

## 技術構成

- Next.js 15 / App Router
- React 19
- Prisma
- PostgreSQL
  - Neon / Vercel Postgres 互換
- LIFF SDK
- LINE Messaging API

## 必要な環境変数

`.env.local` を作成して設定します。

```env
NEXT_PUBLIC_LIFF_ID=your-liff-id
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DBNAME?schema=public"
ADMIN_BASIC_USER=admin
ADMIN_BASIC_PASS=change-me
LINE_CHANNEL_ACCESS_TOKEN=your-line-channel-access-token
```

補足:

- `NEXT_PUBLIC_LIFF_ID`
  - 利用中の環境に対応した LIFF ID
- `LINE_CHANNEL_ACCESS_TOKEN`
  - `Channel secret` ではなく Messaging API の `Channel access token`
- `ADMIN_BASIC_USER` / `ADMIN_BASIC_PASS`
  - `/admin` 用の Basic 認証

## ローカル起動

```bash
npm install
npm run prisma:push
npm run dev
```

ビルド確認:

```bash
npm run build
```

## 主要画面

- `/`
  - 利用者向け募集一覧
- `/surveys/[slug]`
  - 応募フォーム
- `/me/applications`
  - 自分の応募一覧
- `/admin`
  - 管理者ダッシュボード
- `/admin/surveys`
  - 募集一覧
- `/admin/surveys/new`
  - 募集作成
- `/admin/surveys/edit?id=...`
  - 募集編集
- `/admin/applications`
  - 回答一覧 / 送信ログ一覧
- `/prototype`
  - 3つのデザイン案の比較ページ
  - `/prototype/board`：一覧・検索を重視した募集ボード
  - `/prototype/calendar`：日付を選び、その日の募集を確認する月間カレンダー
  - `/prototype/poster`：残り人数を大きく見せる、カテゴリ別の募集ポスター
  - `/prototype/timetable`：スマホ1画面で6件を確認する、時刻表型の募集案内
    - 各行から募集の詳細・参加体験を開く
    - Web App Manifest、192/512pxアイコン、Apple touch iconを設定
    - ホーム画面への追加手順と、対応ブラウザのインストール操作を用意
    - アイコンから起動するWebアプリ。ネイティブウィジェット・プッシュ通知・オフライン起動は未実装
  - `/prototype/rich-menu`：既存6リンクを残したLINEリッチメニュー3案と半リアルタイム更新方式
    - A：募集速報2件＋6リンク、B：募集6件の時刻表＋6リンク、C：募集カードと6リンクのタブ切り替え
    - サンプル人数の変更・タップ体験・2500×1686pxのPNG/SVG保存に対応
    - `/rich-menu-designs/` にサンプル画像とZIPを用意。PNGはすべて1MB未満
    - 更新ワーカー・LINEへの新規メニュー作成・本番切り替えは未実装。プレビューからLINE APIは呼び出さない
  - `/prototype/rich-menu`：現行6リンクを残したLINEリッチメニュー3案と更新方式の説明
    - A：募集速報2件＋6リンク、B：募集6件の時刻表＋6リンク、C：募集カードと6リンクのタブ切り替え
    - サンプル人数の変更、タップ体験、2500×1686pxのPNG/SVG保存に対応
    - 公開画像は `/rich-menu-designs/`。PNGはLINEの1MB上限以内
    - 更新方式は設計説明のみ。実際のLINEへのAPI呼び出し・メニュー変更・自動更新ワーカーは未実装
  - 共通の架空募集6件を使用し、参加・取り消しと人数変化を体験可能
  - LINE認証・募集API・本番データベースへのアクセスなし。参加操作は画面内のみで、再読み込みでリセット

## データモデル概要

- `Survey`
  - 募集本体
  - 追加選択項目
  - 選択肢ごとの上限人数
  - 確定通知本文
- `Application`
  - 応募者情報
  - LINE userId
  - 姓
  - 学年 / 組
  - 選択回答
- `MessageDelivery`
  - 受付通知 / 確定通知の送信結果
  - 成功 / 失敗
  - 失敗理由

## LINE 通知について

このアプリは一斉配信を行いません。送信対象は次に限定しています。

- 受付通知
  - 応募した本人のみ
- 確定通知
  - その募集の先着対象者のみ

実装上も `broadcast` は使っておらず、個別 `push message` のみです。

## 募集掲示板の更新

トップページは、表示中に10秒間隔でデータベースの最新の募集・応募人数を取得します。
別の人の応募や取り消し、管理者による公開・締切変更も次回取得時に反映します。
画面が非表示の間は定期取得を止め、画面への復帰や通信復帰時に再取得します。
更新に失敗した場合は直前の情報と最終更新時刻を残し、警告と再更新ボタンを表示します。
日時は日本時間です。即時プッシュ配信ではなく、最大約10秒の更新間隔があります（通信時間を除く）。
公開APIには応募者名やLINEユーザーIDを含めません。

## 既知の前提

- LIFF と Messaging API は同じ LINE 公式アカウント運用を前提にしています
- 受付通知・確定通知の自動スケジューリングは未実装です
  - 現在は受付通知が自動
  - 確定通知は管理画面から送信
- メッセージ送信結果は管理画面の送信ログで確認できます

## 運用メモ

- 本番用 LIFF ID と開発用 LIFF ID は分けて管理すること
- Vercel の `Production` / `Preview` で環境変数を分けること
- Messaging API の送信に失敗した場合は `/admin/applications` の送信ログを確認すること
