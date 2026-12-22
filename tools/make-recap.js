/* =========================================================
   make-recap.js  各レッスンの「まとめ」を集めて data/recap.js を作る
   ---------------------------------------------------------
   使い方: node tools/make-recap.js
   「昨日のふりかえり」画面で、レッスンの要点として出す。
   本文の <div class="box summary"> の箇条書きを写すだけなので、
   レッスンのまとめを直したら、もう一度実行する（build-cloud.sh でも自動で実行）。
   ========================================================= */
var fs = require("fs"), path = require("path"), root = path.join(__dirname, "..");
global.window = global;
(0, eval)(fs.readFileSync(path.join(root, "data/course.js"), "utf8"));
var out = {}, miss = [];
COURSE.chapters.forEach(function (ch) {
  ch.lessons.forEach(function (l) {
    var html = fs.readFileSync(path.join(root, l.file), "utf8"), m = html.match(/<div class="box summary[^"]*"[^>]*>([\s\S]*?)<\/ul>/);
    var li = m ? (m[1].match(/<li>[\s\S]*?<\/li>/g) || []) : [];
    if (!li.length) { li = (html.match(/<div class="goals"[^>]*>([\s\S]*?)<\/ul>/) || ["", ""])[1].match(/<li>[\s\S]*?<\/li>/g) || []; }   // 演習だけの回は、ゴールを使う
    if (!li.length) { miss.push(l.id); return; }
    /* 太字とコード以外の飾りは外す */
    out[l.id] = li.map(function (x) { return x.replace(/<(?!\/?(b|code)\b)[^>]+>/g, "").replace(/\s+/g, " ").trim(); });
  });
});
var n = Object.keys(out).map(function (k) { return "  " + JSON.stringify(k) + ": " + JSON.stringify(out[k]); });
fs.writeFileSync(path.join(root, "data/recap.js"), "/* 自動で作ったファイル（node tools/make-recap.js）。手で直さない。レッスンの「まとめ」の写し */\nwindow.RECAP = {\n" + n.join(",\n") + "\n};\n");
console.log("data/recap.js：" + n.length + "レッスン" + (miss.length ? "（まとめがない：" + miss.join("、") + "）" : ""));
