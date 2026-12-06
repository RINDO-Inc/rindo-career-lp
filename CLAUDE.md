# CLAUDE.md — rindo-career-lp

このリポジトリは、株式会社RINDO（林業専門求人サイト RINDO）の**無料オンライン相談の予約LP**（https://career.rinroad.com/ ）です。
**Cloudflare Workers** 上で静的サイトとして公開しています（WordPressではありません）。2026-10-13にNetlifyから移行しました。

## このLPの目的

RINDO相談窓口の無料オンライン相談（Google Meet）の**予約数を増やすこと**が唯一の目的です。
転職を決めていない段階の未経験者・経験者にも、気軽に予約・質問してもらえることを重視しています。

編集・改善の提案をするときは、常に「これは予約数を増やす方向か？」を判断基準にしてください。

## 必ず守ること

1. **スマホ表示を最優先すること。** 訪問者の大半はスマホからのアクセスです。PC表示だけを見て「良さそう」と判断しないでください。
2. **rinroad.com のデザインシステムに揃えること。** `public/style.css` の `:root` にあるトークン（`--green` #47a251・`--green-light` #7ab14b・`--orange` #e36900・`--ink` #151515・`--paper` #f5f5ec・`--line` #ccd1cd・`--tint` #f0f0df、LINE公式色 `--line-green` #06c755）と、フォント Zen Kaku Gothic New／Montserrat を使ってください。これ以外の色を勝手に足さないでください。
   - デザインの元データは作業場の `開発関係/rinroad-design-kit/`（`src/pages/career-lp.html`）にあります。
3. **予約導線を壊さないこと。** 以下は絶対に削除・変更しないでください。
   - `public/index.html` 内の Spir予約ウィジェット（`<div class="spir-widget" data-url="...">`。高さは `style.css` の `.spir-widget { height: 650px }` が必要）
   - Spirの外部スクリプト（`<script src="https://app.spirinc.com/js/external/iframe.js" async>`）
   - LINEへの導線（ページ内のリンクは `/line/` 経由、最終的な行き先は `https://lin.ee/My8T9kC`）
   - ページ内リンク `#reserve`（予約セクションへのアンカー）
   - GTM（GTM-KDM4RJ4P）の計測が見ている目印：`#reserve` へのリンク、`a[data-nav]`（ロゴ）、`/thanks/`（予約完了）
4. **表現のルール（労働局の指導を受けた方針）を守ること。**
   - 呼称は「RINDO相談窓口」。担当者は「RINDO相談窓口 担当 辻 貴文」。「林業キャリアアドバイザー」は使わない。
   - 「面談」ではなく「相談」。「ご紹介」「サポート」「ご提案」「ヒアリング」「一緒に方向性を考える」は使わない。
   - 窓口で扱うのは「林業で働くことや転職活動に関する全般的な情報」と「RINDOでの求人の探し方」だけ。特定の求人の説明や、書類作成の手伝いと読める表現は書かない。
   - 実在しない「利用者の声」は載せない。
5. **APIキーやパスワードなどの機密情報をHTML/CSS/JSに直接書かないこと。** Metaコンバージョン API のトークンは Cloudflare のシークレット `META_CAPI_TOKEN` で管理しています（ローカル検証用の `.dev.vars` はコミットしない）。
6. **不要なライブラリ・フレームワークを追加しないこと。** 素のHTML/CSSのみの静的サイトです。React・Vue・jQuery・ビルドツールを導入しないでください。
7. **WordPress前提のコードに変換しないこと。**
8. **画像・CSSのパスは相対パスのまま維持すること。** `assets/...`、`style.css`、`../assets/...` のように書いてください。

## 変更後に必ず提示すること

- 何を、なぜ変更したか
- 予約ウィジェット・LINE導線・`#reserve`リンク・GTMの目印に影響がないことの確認
- スマホ表示で崩れないかの確認ポイント
- 公開前にブラウザで確認すべきポイント（README.mdの「公開前チェックリスト」参照）

## 技術構成・公開方法

- 素のHTML + CSS（ビルド不要）。配信するファイルはすべて `public/` 配下。
- **Cloudflare Workers**（Worker名 `rindo-career-lp`、設定は `wrangler.jsonc`）。`src/index.js` は `/thanks/` と `/line/` の表示時にMetaコンバージョン API へ計測を送るだけで、それ以外は静的ファイルをそのまま返します。
- **GitHubにpushしても本番には反映されません。** 公開はリポジトリのルートで `npx wrangler deploy` を実行します（事前に `npx wrangler whoami` でRINDOのアカウントか確認）。
- 予約：Spir（外部ウィジェット埋め込み）
- 相談導線：LINE公式アカウント（`https://lin.ee/My8T9kC`）

詳しい手順は [README.md](./README.md) を参照してください。
