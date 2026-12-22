/* =========================================================
   check-quiz.js  「まだ教わっていない言葉」が問題に出ていないかを調べる
   ---------------------------------------------------------
   使い方: node tools/check-quiz.js          … 問題文・選択肢・ヒントを調べる
           node tools/check-quiz.js --all    … 解説（why / explain）も調べる
           node tools/check-quiz.js --write  … 調べたうえで data/scope.js を作り直す
   調べ方:
     問題に出てくる英字の言葉・カタカナの言葉・用語集の言葉が、
     その問題のレッスンまで（章末テストはその章の最後まで）の本文に
     一度でも出ているかを見る。出ていなければ一覧に出す。
     目次の順番と、学習プラン（data/plan.js）の順番の両方で調べる。
     コマンド出力（pre）は「読み取る題材」なので調べない。
     さらに、問題ごとに書いた「根拠の文」（ev）が、本当に本文にあるか、
     その問題より前に学ぶレッスンかどうかも調べる。
   data/scope.js とは:
     その問題を解くのに、どのレッスンを読み終えている必要があるかの一覧。
     復習・模試・章末テストは、これを見て「読み終えた範囲」だけから出題する。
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

/* 根拠の文（ev）：[レッスンID, 本文の一部, その言葉の名前（用語の説明のとき）]。
   記号と空白は無視して比べる。2^h のような累乗は、画面では小さい字になる */
function flat(t) { return t.toLowerCase().replace(/[\s（）()「」『』、。・：:→＝=\/／|｜`*―…“”"'，,^]/g, ""); }
var flatText = {}, evBad = 0;
Object.keys(text).forEach(function (id) { flatText[id] = flat(text[id]); });
QUIZ_BANK.forEach(function (q) {
  var e = q.ev, why = "";
  if (!e) why = "根拠（ev）が書かれていない";
  else if (!flatText[e[0]] || flatText[e[0]].indexOf(flat(e[1])) < 0) why = "根拠の文が " + e[0] + " の本文にない：" + e[1];
  else if (e[2] && flatText[e[0]].indexOf(flat(e[2])) < 0) why = "言葉「" + e[2] + "」が " + e[0] + " の本文にない";
  else [chOrder, planOrder].forEach(function (o) { if (o.indexOf(e[0]) > o.indexOf(q.set)) why = "根拠のレッスン " + e[0] + " は、この問題より後に学ぶ"; });
  if (why) { evBad++; console.log(q.id + "\t" + why); process.exitCode = 1; }
});
/* 出題の条件（data/scope.js）：[[どれか1つ読んでいればよい], …] を全部満たしたら出してよい */
var scope = {};
QUIZ_BANK.forEach(function (q) {
  var pos = chOrder.indexOf(q.set), groups = [], ids = Object.keys(text).filter(function (id) { return chOrder.indexOf(id) <= pos; }), home = /-test$/.test(q.set) ? null : q.set;
  function add(g) { if (g.length && (!home || g.indexOf(home) < 0) && g.length < ids.length) groups.push(g); }
  function where(w) { return ids.filter(function (id) { return has(text[id], w); }); }
  add([q.ref || (q.ev && q.ev[0])]); if (q.ev) add([q.ev[0]]);
  var t = [q.q, (q.choices || q.items || []).join(" "), q.hint || ""].join(" "), ws = words(t);
  gl.forEach(function (g) { if (!OK[g] && has(t, g) && ws.indexOf(g) < 0) ws.push(g); });
  ws.forEach(function (w) {
    var a = where(w);
    if (a.length) return add(a);
    for (var i = 2; i <= w.length - 2; i++) { var x = where(w.slice(0, i)), y = where(w.slice(i)); if (x.length && y.length) { add(x); add(y); return; } }
  });
  /* ほかの条件を満たせば必ず満たされるものは省く */
  groups = groups.filter(function (g, i) { return !groups.some(function (h, j) { return i !== j && h.every(function (x) { return g.indexOf(x) >= 0; }) && (h.length < g.length || j < i); }); });
  if (groups.length) scope[q.id] = groups;
});
var scopeJs = "/* 自動で作ったファイル（node tools/check-quiz.js --write）。手で直さない。\n   問題ごとに、読み終えている必要があるレッスン。内側の [ ] は、どれか1つでよい。 */\nwindow.QUIZ_SCOPE = " + JSON.stringify(scope).replace(/,"(?=\d+-[^"]*":)/g, ',\n"') + ";\n";
var scopeFile = path.join(root, "data/scope.js");
if (process.argv.indexOf("--write") > 0) { fs.writeFileSync(scopeFile, scopeJs); console.log("data/scope.js を作りました"); }
else if (!fs.existsSync(scopeFile) || fs.readFileSync(scopeFile, "utf8") !== scopeJs) { console.log("data/scope.js が古くなっています。--write を付けて作り直してください"); evBad++; }

console.log("根拠を確かめられない問題：" + evBad + "問");

console.log("\n" + QUIZ_BANK.length + "問中 " + bad + "問に、まだ教わっていない言葉があります。");
process.exitCode = bad || evBad ? 1 : 0;
