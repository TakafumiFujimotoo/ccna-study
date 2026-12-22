# CCNA やさしい図解ラボ

IT未経験から **CCNA 200-301 v2.0**（2027年2月3日から実施）の合格を目指す、図解とアニメーション中心の学習サイトです。
文章・図・問題はすべてオリジナルです（Cisco社の公式教材ではありません）。

- サーバー不要の静的サイト（HTML / CSS / JavaScript のみ）
- PC・スマホ両対応。学習記録はブラウザの中（localStorage）に保存。クラウド版ではPCとスマホで共有
- 案内役はペンギンの「ずぺん」。レッスンを終えるたびに図カードが1枚もらえる。デザインの決まりは [brand/README.md](brand/README.md)

## 開き方

| 環境 | 方法 |
|---|---|
| PC | フォルダの中の `index.html` をダブルクリック（Chrome / Edge / Safari 推奨） |
| スマホ | https://takafumifujimotoo.github.io/ccna-study/ を開く（GitHub Pagesで公開中） |

## フォルダ構成とファイルの役割

```
ccna-study/
├── index.html              トップページ（次のレッスン・今日やること・図カード）
├── glossary.html           用語集（検索・五十音順）
├── recap.html              ふりかえり（前に学習した日の要点と問題。新しい日は、この画面から始まる）
├── review.html             復習（今日の分／まちがえた問題／ランダム10問）
├── progress.html           成績・学習時間・模試の記録・集めた図カード・記録のバックアップ
├── plan.html               学習プラン（受験日までの週ごとの計画）
├── mock.html               模擬試験（学んだ範囲／全範囲をv2.0の配点で）
├── guide/
│   ├── how-to-use.html     このサイトの使い方
│   ├── exam-v2.html        CCNA v2.0 の出題範囲と章の対応
│   └── packet-tracer.html  Packet Tracer の入手・インストール・最初の練習（第6章以降の演習の準備）
├── chapters/
│   ├── ch01/ 〜 ch11/      各章のレッスン（lessonNN.html）と章末テスト（test.html）
│   │                       第1〜5章：ページ内のCLIシミュレーターで練習
│   │                       第6〜9章・第11章：最後のレッスンが Packet Tracer 演習手順書
├── data/
│   ├── course.js           章・レッスンの一覧、分野、図カードの絵（ここに書いたものが目次になる）
│   ├── plan.js             学習プラン（週ごとのレッスン、受験日、1日の目標時間）
│   ├── glossary.js         用語集データ（読み方・言い換え・初登場レッスン）
│   ├── quiz/ch01〜ch11.js  各章のクイズ・章末テストの問題（ev＝答えの根拠になる本文の一文）
│   ├── scope.js            問題ごとに、先に読んでおくレッスン（自動で作る）
│   └── recap.js            各レッスンの「まとめ」の写し（自動で作る）
├── brand/                  シリーズ共通のデザイン（名前・色・ずぺん・図カードの絵・見出しの書体）
├── assets/
│   ├── css/style.css       見た目（色・レイアウト・部品のデザイン）
│   ├── js/core.js          学習記録の計算（端末間のまとめ、復習の間隔、今日やること、進行度のまとめ）
│   ├── js/app.js           共通処理（学習記録の保存、目次、用語の自動リンク、完了ボタン、文字サイズ）
│   ├── js/quiz.js          クイズの表示・採点・記録
│   ├── js/mock.js          模擬試験の出題・時間・採点
│   ├── js/anim.js          「再生」ボタンで一歩ずつ動く図解アニメーション
│   ├── js/cli.js           簡易CLIシミュレーター（正しいコマンドで次に進む）
│   ├── js/drill.js         計算ドリル（2進数・サブネット・IPv6省略など、毎回ちがう問題が出る）
│   ├── js/icons.js         図で使う機器アイコン（オリジナルのSVG）
│   └── fonts/noto-sans-jp/ 日本語フォント（どの端末でも日本の字形で表示するため同梱）
├── cloud/index.html        クラウド版の入り口（学習記録の保存を担当）
├── tools/build-cloud.sh    クラウド版のファイルを dist/ に作る
├── .nojekyll               GitHub Pages でそのまま公開するための空ファイル
├── tools/check-quiz.js     習う前の言葉が問題に出ていないか、根拠の文が本文にあるかを調べ、data/scope.js を作る
├── tools/make-recap.js     data/recap.js を作る
├── tools/make-heading-font.py  見出しの書体を作り直す
└── README.md               このファイル
```

## 出題と日付の決まり

- 復習・模試（学んだ範囲）・章末テストは、**読み終えたレッスンの問題だけ**を出す。判定は `Quiz.learned()` と `data/scope.js`
- どの問題にも、答えの根拠になる本文の一文（`ev`）がある。問題や本文を直したら `node tools/check-quiz.js --write` と `node tools/make-recap.js` を実行する
- 1日の区切りは、端末の設定に関係なく**日本時間の朝6時**（`Core.ymd()`）。新しい日に初めて開いたときは `recap.html` から始まる

## 章の一覧

| 章 | タイトル | 主な分野 | 練習 |
|---|---|---|---|
| 1 | ネットワークのはじまり | 1.0 | CLI |
| 2 | IPアドレスとサブネット | 1.0 | 計算ドリル・CLI |
| 3 | スイッチ・無線・仮想化の基礎 | 1.0・2.0 | CLI |
| 4 | スイッチをつなぐ | 2.0 | CLI |
| 5 | STPとトラブル調査 | 2.0・5.0 | CLI |
| 6 | ルーティングの基本 | 3.0 | CLI・Packet Tracer |
| 7 | OSPFと冗長化 | 3.0 | CLI・Packet Tracer |
| 8 | ネットワークサービス | 1.0・4.0・5.0 | CLI・Packet Tracer |
| 9 | セキュリティ | 4.0 | CLI・Packet Tracer |
| 10 | 運用管理とAI | 5.0 | ターミナル・プロンプト組み立て |
| 11 | 障害対応と総仕上げ | 1.0〜4.0 | 出力の読み取り・Packet Tracer |

正確な章名・レッスン名は `data/course.js` を見てください（目次はここから自動で作られます）。

## Packet Tracer 演習ページのしくみ

- コマンド欄（`.pt-code` の中の `.pt-dev`）には自動で「📋 コピー」ボタンが付き、プロンプト部分を除いたコマンドだけをまとめてコピーできる
- 確認チェックリスト（`ul.pt-check`）には自動でチェックボックスが付き、チェックはキー `ccna-study-ptcheck-レッスン番号` に保存される
- どちらも `assets/js/app.js` の `setupPT()` が担当

## 新しい章を追加するとき

1. `chapters/chXX/` にレッスンのHTMLを作る（第1章のファイルをひな形にする）
2. `data/course.js` の該当レッスンに `file:` を書き足す（書くと目次・ホームに「公開」として出る）
3. `data/quiz/chXX.js` に問題を書き、`course.js` の章に `quizFile` と `test` を書く
4. 新しい用語は `data/glossary.js` に追加し、`alias`（本文での言い方）も登録する

### 本文の書き方のルール

- 新しい用語は `<a class="term" data-t="用語ID">…</a>` と「ひとことで言うと」の囲み（`.hitokoto`）で説明する
- 用語集に `alias` を登録しておけば、本文の同じ言葉は自動でタップできるようになる
- たとえ話（`.analogy`）→ 正式な説明（`.formal`）の順で書く
- 図はSVGで、幅360を基準に、文字は12〜14以上で描く（スマホで読める大きさ）

## 学習記録

キー `ccna-study-v1` に、完了したレッスン、クイズの結果、日ごとの学習時間と解答数、模擬試験の結果を保存します。
計算（まとめ・復習の間隔・進行度）は `assets/js/core.js` にまとめてあり、`app.js` の `Store` が読み書きします。

### クラウド版のしくみ

```
cloud/index.html（claude.ai のページ）
 ├─ 中に site/index.html（このサイト）を表示
 ├─ 記録を受け取り、本人だけが読める場所に保存・同期
 │    data/users/<ID>/progress … 学習記録の全体
 │    data/users/<ID>/summary  … 進行度のまとめ（Claudeが読む）
 │    data/users/<ID>/coach    … Claudeからの確認（ホームに表示）
 └─ サイトとは postMessage でやり取り
```

- PCとスマホの記録は `Core.merge` で1つにまとめる。どちらを先に開いても結果は同じになる
- GitHub Pages やファイルで開いたときは、これまでどおりブラウザの中だけに保存し、外には送らない
- 問題や本文を直したら `node tools/check-quiz.js` を実行し、「0問」になることを確かめる
- クラウド版を作り直すときは `bash tools/build-cloud.sh` を実行し、`dist/` の中身を公開する

## ライセンス・注意

- 日本語フォント Noto Sans JP は SIL Open Font License 1.1（`assets/fonts/noto-sans-jp/LICENSE.txt`）
- Cisco、CCNA、Packet Tracer は Cisco Systems, Inc. の商標です。本サイトはCisco社とは関係のない個人学習用の教材です。
