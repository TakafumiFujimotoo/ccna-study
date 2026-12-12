# CCNA やさしい図解ラボ

IT未経験から **CCNA 200-301 v2.0**（2027年2月3日から実施）の合格を目指す、図解とアニメーション中心の学習サイトです。
文章・図・問題はすべてオリジナルです（Cisco社の公式教材ではありません）。

- サーバー不要の静的サイト（HTML / CSS / JavaScript のみ）
- PC・スマホ両対応。学習記録はブラウザの中（localStorage）に保存
- テーマは「ネットワーク路線図」：章＝路線、レッスン＝駅。完了すると駅スタンプがもらえる

## 開き方

| 環境 | 方法 |
|---|---|
| PC | フォルダの中の `index.html` をダブルクリック（Chrome / Edge / Safari 推奨） |
| スマホ | GitHub Pages で公開したURLを開く（公開後） |

## フォルダ構成とファイルの役割

```
ccna-study/
├── index.html              トップページ（路線図・進み具合・続きから）
├── glossary.html           用語集（検索・五十音順）
├── review.html             復習モード（間違えた問題だけ／ランダム10問）
├── progress.html           成績・苦手分野・駅スタンプ帳・記録のバックアップ
├── guide/
│   ├── how-to-use.html     このサイトの使い方
│   └── exam-v2.html        CCNA v2.0 の出題範囲と章の対応
├── chapters/
│   └── ch01/               第1章（lesson01〜08.html と 章末テスト test.html）
├── data/
│   ├── course.js           章・レッスンの一覧、分野、路線カラー（ここに書いたものが目次になる）
│   ├── glossary.js         用語集データ（読み方・言い換え・初登場レッスン）
│   └── quiz/ch01.js        第1章のクイズ・章末テストの問題
├── assets/
│   ├── css/style.css       見た目（色・レイアウト・部品のデザイン）
│   ├── js/app.js           共通処理（学習記録の保存、目次、用語の自動リンク、完了ボタン、文字サイズ）
│   ├── js/quiz.js          クイズの表示・採点・記録
│   ├── js/anim.js          「再生」ボタンで一歩ずつ動く図解アニメーション
│   ├── js/cli.js           簡易CLIシミュレーター（正しいコマンドで次に進む）
│   ├── js/icons.js         図で使う機器アイコン・案内役「パケ丸」・ロゴ（オリジナルのSVG）
│   └── fonts/noto-sans-jp/ 日本語フォント（どの端末でも日本の字形で表示するため同梱）
├── .nojekyll               GitHub Pages でそのまま公開するための空ファイル
└── README.md               このファイル
```

## 新しい章を追加するとき

1. `chapters/chXX/` にレッスンのHTMLを作る（第1章のファイルをひな形にする）
2. `data/course.js` の該当レッスンに `file:` を書き足す（書くと目次・路線図に「公開」として出る）
3. `data/quiz/chXX.js` に問題を書き、`course.js` の章に `quizFile` と `test` を書く
4. 新しい用語は `data/glossary.js` に追加し、`alias`（本文での言い方）も登録する

### 本文の書き方のルール

- 新しい用語は `<a class="term" data-t="用語ID">…</a>` と「ひとことで言うと」の囲み（`.hitokoto`）で説明する
- 用語集に `alias` を登録しておけば、本文の同じ言葉は自動でタップできるようになる
- たとえ話（`.analogy`）→ 正式な説明（`.formal`）の順で書く
- 図はSVGで、幅360を基準に、文字は14以上で描く（スマホで読める大きさ）

## 学習記録（localStorage）

キー `ccna-study-v1` に、完了したレッスン・クイズの結果（分野別）・CLIラボの完了を保存します。
PCとスマホでは別々です。成績ページの「記録のバックアップ」で移せます。

## ライセンス・注意

- 日本語フォント Noto Sans JP は SIL Open Font License 1.1（`assets/fonts/noto-sans-jp/LICENSE.txt`）
- Cisco、CCNA、Packet Tracer は Cisco Systems, Inc. の商標です。本サイトはCisco社とは関係のない個人学習用の教材です。
