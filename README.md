# rindo-career-lp — 林業の仕事 無料オンライン相談 LP

株式会社RINDO（林業専門求人サイト RINDO）が運営する、RINDO相談窓口の無料オンライン相談（Google Meet）の予約を目的としたランディングページ（LP）です。

## 目的

林業に興味がある未経験者・経験者が、転職を決めていない段階でも気軽に無料オンライン相談を予約できるようにすることを目的としています。
「応募・転職ありき」ではなく、情報収集の入り口として使ってもらうことを重視しています。

## 公開URL

- **本番：** https://career.rinroad.com/ （Cloudflare Workers）
- 旧Netlifyのサイトは2026-10-13の移行後、Freeプランのまま残しています（ドメインはもうCloudflareに向いています）。

## ファイル構成

```
rindo-career-lp/
├── wrangler.jsonc        # Cloudflare Workers の設定
├── src/
│   └── index.js          # /thanks/ と /line/ でMetaコンバージョン APIへ計測を送るWorker
├── public/               # 配信するファイル一式
│   ├── index.html        # LP本体（1ページ構成）
│   ├── style.css         # スタイルシート（index・thanks共通）
│   ├── _headers          # キャッシュ・文字コードの設定
│   ├── .assetsignore     # 配信しないファイル（.DS_Store等）
│   ├── thanks/index.html # 予約完了ページ
│   ├── line/index.html   # LINEへの中継ページ（計測用）
│   └── assets/           # 画像（ロゴ・ヒーロー・担当者写真・OGP・favicon）
├── README.md
├── CLAUDE.md             # Claude Code向け運用ルール
└── .gitignore
```

## 更新時の注意

- **予約ウィジェット（Spir）とLINE導線は絶対に削除・変更しないこと。**
  - `public/index.html` 内の `<div class="spir-widget" data-url="...">` と、外部スクリプト `https://app.spirinc.com/js/external/iframe.js` を壊さないでください。
  - LINEの行き先 `https://lin.ee/My8T9kC`（ページ内は `/line/` 経由）を壊さないでください。
- ページ内リンク `#reserve`（予約セクションへのジャンプ）を残してください。GTMの計測もこれを見ています。
- 画像・CSSのパスはすべて相対パスです。
- 色・フォントは rinroad.com のデザインシステムに揃えています（`style.css` の `:root`）。
- 表現のルール（「RINDO相談窓口」「相談」など）と詳しい編集ルールは [CLAUDE.md](./CLAUDE.md) を参照してください。

## ローカルでの表示確認方法

1. ターミナルでこのフォルダに移動する
2. 以下を実行する
   ```
   python3 -m http.server 8000 --directory public
   ```
3. ブラウザで `http://localhost:8000` を開く
4. 確認が終わったら `Control + C` でサーバーを停止

※ Workerの計測（`src/index.js`）まで含めて確かめたい場合は `npx wrangler dev` を使います。

## 本番への公開方法（Cloudflare Workers）

**GitHubにpushしても本番には反映されません。** 以下の手順で公開します。

1. 変更をコミットしてGitHubにpushする（記録として残すため）
2. リポジトリのルートで、ログイン中のアカウントを確認する
   ```
   npx wrangler whoami
   ```
   RINDOのアカウントであることを確認します。
3. 公開する
   ```
   npx wrangler deploy
   ```
   「No targets deployed」と表示されるのは正常です（カスタムドメインのみで配信し、検証用URLを出さない設定のため）。
4. https://career.rinroad.com/ を開いて反映を確認する

## 公開前チェックリスト

- [ ] PCブラウザで表示確認した
- [ ] スマホで表示確認した（横にはみ出していない）
- [ ] ヘッダーのロゴ・ヒーロー画像・担当者の写真が表示される
- [ ] 「相談を予約する（無料）」ボタンを押すと予約セクションまで移動する
- [ ] LINEのボタン（「まずはLINEで質問する」など）を押すとLINEが開く
- [ ] Spir予約ウィジェット（カレンダー）が表示され、日時選択などの操作が途中まで進められる
- [ ] スマホで下にスクロールすると固定ボタン（LINE／予約）が出て、予約カレンダーの位置では消える
- [ ] 予約完了ページ（/thanks/）が崩れていない
- [ ] フッターの電話番号（050-5530-0436）が正しい
- [ ] 「林業キャリアアドバイザー」「面談」「ご紹介」などの使わない表現が入っていない
