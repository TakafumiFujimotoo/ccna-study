/* =========================================================
   check-quiz.js  「まだ教わっていない言葉」が問題に出ていないかを調べる
   ---------------------------------------------------------
   使い方: node tools/check-quiz.js          … 問題文・選択肢・ヒントを調べる
           node tools/check-quiz.js --all    … 解説（why / explain）も調べる
   調べ方:
     問題に出てくる英字の言葉・カタカナの言葉・用語集の言葉が、
     その問題のレッスンまで（章末テストはその章の最後まで）の本文に
     一度でも出ているかを見る。出ていなければ一覧に出す。
     目次の順番と、学習プラン（data/plan.js）の順番の両方で調べる。
     コマンド出力（pre）は「読み取る題材」なので調べない。
   ========================================================= */
var fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
global.window = global;
var load = function (f) { (0, eval)(fs.readFileSync(path.join(root, f), "utf8")); };
load("data/course.js"); load("data/plan.js"); load("data/glossary.js");
fs.readdirSync(path.join(root, "data/quiz")).sort().forEach(function (f) { load("data/quiz/" + f); });

/* ふつうの言葉として使っているので、調べなくてよいもの */
var OK = ("スマホ ページ ニュース サイト データ ケーブル メール フロア メートル パソコン ノートパソコン プリンター ビル コンピューター インターネット カメラ コンセント グループ パターン メッセージ タイプ サイズ メモ リスト コピー チェック テスト ドア キー ボタン クリック ソフト ゲーム レベル ルール ミス エラー トラブル スペル オフィス カフェ ホテル マンション センター サービス バランス スピード タイミング ポイント ケース シンプル スムーズ コスト セット ファイル フォルダー プログラム アプリ パスワード ユーザー カード スタッフ チーム マニュアル メンバー イメージ リスク スケジュール テーブル タイム " +
  "ニュースサイト is shwo Gig SW-48X CORE1 CORE2 mail-a mail-b ops ss99 ADMIN-IN delete out portal " +
  "PC Web Wi Fi OK NG A B C D E F X Y Z a b c d e f x y z com example www").split(" ").reduce(function (m, w) { m[w] = 1; return m; }, {});

function plain(html) {
  var m = html.match(/<main[\s\S]*?<\/main>/), lab = (html.match(/<script>[\s\S]*?<\/script>/g) || []).join(" "); html = (m ? m[0] : html) + lab; /* CLI演習の中身も「本文」に数える */
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/g, function (s) { return s.replace(/<[^>]+>/g, " "); }).replace(/<\/?(p|li|ul|ol|tr|t[dh]|table|h\d|div|dt|dd|dl|summary|details|figcaption|figure|text|tspan|br|button|pre|svg|g)\b[^>]*>/g, " ").replace(/<[^>]+>/g, "").replace(/\u3000/g, " ")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");
}
/* 目次の順番・計画の順番それぞれで、そこまでの本文をためていく */
var text = {}, chOrder = [], chOf = {};
COURSE.chapters.forEach(function (ch) {
  ch.lessons.forEach(function (l) { text[l.id] = plain(fs.readFileSync(path.join(root, l.file), "utf8")); chOrder.push(l.id); });
  if (fs.existsSync(path.join(root, "chapters", ch.id, "test.html"))) chOrder.push(ch.id + "-test");
});
var planOrder = [];
PLAN.weeks.forEach(function (w) { planOrder = planOrder.concat(w.items); });
chOrder.forEach(function (id) { if (planOrder.indexOf(id) < 0) { console.log("?? 計画に入っていない: " + id); process.exitCode = 1; } });
function build(order) { var acc = "", o = {}; order.forEach(function (id) { if (text[id]) acc += "\n" + text[id]; o[id] = acc; }); return o; }
var byToc = build(chOrder), byPlan = build(planOrder);
var acc = chOrder.map(function (id) { return text[id] || ""; }).join("\n");
var whole = acc, low = {};
function has(text, w) {
  if (/^[\x20-\x7e]+$/.test(w)) return new RegExp("(^|[^A-Za-z])" + w.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&") + "(?![A-Za-z0-9])", "i").test(text);
  return text.indexOf(w) >= 0;
}
/* 「リーフスイッチ」＝「リーフ」＋「スイッチ」のような合わせ言葉は、両方を習っていればよい */
function known(text, w) {
  if (has(text, w)) return true;
  for (var i = 2; i <= w.length - 2; i++) if (/[ァ-ヶー]/.test(w) && has(text, w.slice(0, i)) && has(text, w.slice(i))) return true;
  return false;
}
function words(t) {
  var out = {};
  t = t.replace(/\b[\w.-]+\.(com|net|org|ini|yml|cfg|bin|local)\b/g, " ").replace(/\b[0-9a-f]{0,4}(:{1,2}[0-9a-f]{0,4}){2,}\b/gi, " ").replace(/\b[0-9a-f]{4}\.[0-9a-f]{4}\.[0-9a-f]{4}\b/gi, " ").replace(/\bSW-[A-Z]\b/g, " ");
  (t.match(/[A-Za-z][A-Za-z0-9+]*(?:[-\/][A-Za-z0-9+]+)*/g) || []).forEach(function (w) { if (w.length > 1 && !/^(Gi|GigabitEthernet|Fa|Te|Se|Eth|SW|DSW|R|PC|Vlan|VLAN|G|AP|WLAN)?\d+([-\/]\d+)*$/i.test(w)) out[w] = 1; });
  (t.match(/[ァ-ヶー]{3,}/g) || []).forEach(function (w) { out[w] = 1; });
  return Object.keys(out).filter(function (w) { return !OK[w]; });
}
var gl = [];
(window.GLOSSARY ? Object.keys(GLOSSARY) : []).forEach(function (k) { var g = GLOSSARY[k], n = (g.term || g.name || k); String(n).split(/[（(／\/)）]/).forEach(function (x) { x = x.trim(); if (x.length > 1) gl.push(x); }); });

var all = process.argv.indexOf("--all") > 0, bad = 0;
QUIZ_BANK.forEach(function (q) {
  var base = byToc[q.set], base2 = byPlan[q.set];
  if (!base) { console.log("?? 対応するレッスンがない: " + q.id); return; }
  var parts = { "問題": q.q, "選択肢": (q.choices || q.items || []).join(" "), "ヒント": q.hint || "" };
  if (all) { parts["理由"] = (q.why || []).join(" "); parts["解説"] = q.explain || ""; }
  var hit = [];
  Object.keys(parts).forEach(function (k) {
    var ws = words(parts[k]);
    gl.forEach(function (g) { if (!OK[g] && has(parts[k], g) && ws.indexOf(g) < 0) ws.push(g); });
    ws.forEach(function (w) { if (!known(base, w)) hit.push(k + "「" + w + "」" + (known(whole, w) ? "" : "※どのレッスンにもない")); else if (!known(base2 || "", w)) hit.push(k + "「" + w + "」※計画の順番だと習う前"); });
  });
  if (hit.length) { bad++; console.log(q.id + "\t" + hit.join("  ")); }
});
console.log("\n" + QUIZ_BANK.length + "問中 " + bad + "問に、まだ教わっていない言葉があります。");
process.exitCode = bad ? 1 : 0;
