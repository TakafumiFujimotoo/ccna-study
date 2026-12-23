/* =========================================================
   quiz.js  クイズの表示・採点・記録
   ---------------------------------------------------------
   問題データは data/quiz/chXX.js に書きます。形式：
   {
     id: "1-1-q1",            // 問題ごとに重ならない名前
     set: "1-1",              // どこで出すか（レッスンID or "ch01-test"）
     chapter: "ch01",
     domain: "f",             // 分野（data/course.js の domains）
     type: "single",          // single=1つ選ぶ / multi=複数選ぶ / order=並べ替え / input=入力
     q: "問題文",
     pre: "（任意）コマンド出力などの表示",
     choices: ["選択肢", ...], // order のときは「正しい順番」で書く
     answer: 0,               // single: 番号 / multi: [番号,...] / input: ["正解の書き方", ...]
     ev: ["1-1", "本文の一文", "用語の名前（任意）"], // 答えの根拠になる文。tools/check-quiz.js が、本文にあるかを確かめる
     explain: "解説",
     why: ["選択肢1の解説", ...],  // （任意）選択肢ごとの「なぜ正しい／違うか」
     hint: "ヒント"            // （任意）迷ったときのヒント
   }
   復習・模試・章末テストは、読み終えたレッスンの問題だけを出す（learned）。
   どのレッスンが必要かは data/scope.js（自動で作る）に入っている。
   ========================================================= */
(function () {
  "use strict";
  var ic = function (n) { return Zupen.icon(n); };
  var esc = function (s) { return window.App ? App.esc(s) : String(s); };

  function bank() { return window.QUIZ_BANK || []; }
  /* その問題に必要なレッスンを、もう読み終えているか */
  function learned(q) {
    if (!window.Store) return true;
    if (!/-test$/.test(q.set)) { if (!Store.isComplete(q.set)) return false; }
    else if (!window.QUIZ_SCOPE) return !!q.ref && Store.isComplete(q.ref);
    return missing(q).length === 0;
  }
  function missing(q) {
    return ((window.QUIZ_SCOPE || {})[q.id] || []).filter(function (g) { return !g.some(function (id) { return Store.isComplete(id); }); }).map(function (g) { return g[0]; });
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function norm(s) { return String(s).replace(/[０-９Ａ-Ｚａ-ｚ．：／]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); }).trim().toLowerCase().replace(/[　\s]+/g, " "); }
  /* 問題文の中の `コード` を <code> に、**太字** を <b> に */
  function fmt(s) {
    return esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  }

  function renderQuestion(q, num, opts, onAnswered) {
    var card = document.createElement("div");
    card.className = "q-card";
    var dom = (window.COURSE && COURSE.domains[q.domain]) ? COURSE.domains[q.domain].short : "";
    var typeLabel = { single: "1つ選択", multi: "複数選択", order: "並べ替え", input: "入力" }[q.type] || "";
    if (opts.exam) dom = "";          // 模擬試験では、分野・ヒント・解説を見せない
    var h = '<div class="q-head"><span class="q-num">Q' + num + "</span>" +
      '<span class="badge">' + typeLabel + "</span>" + (dom ? '<span class="badge blue">' + esc(dom) + "</span>" : "") +
      (opts.showSource && q.set ? '<span class="badge">出題：' + esc(q.set) + "</span>" : "") + "</div>";
    var qtext = q.q;
    if (q.type === "multi") qtext += "（" + q.answer.length + "つ選んでください）";
    h += '<div class="q-text">' + fmt(qtext) + "</div>";
    if (q.pre) h += '<pre class="q-pre">' + esc(q.pre) + "</pre>";

    var name = "q_" + q.id.replace(/[^a-z0-9]/gi, "_") + "_" + Math.random().toString(36).slice(2, 7);
    var order = null;

    if (q.type === "single" || q.type === "multi") {
      order = q.noShuffle ? q.choices.map(function (_, i) { return i; }) : shuffle(q.choices.map(function (_, i) { return i; }));
      h += '<ul class="q-choices">';
      order.forEach(function (ci) {
        h += '<li><label data-ci="' + ci + '"><input type="' + (q.type === "single" ? "radio" : "checkbox") + '" name="' + name + '" value="' + ci + '"><span>' + fmt(q.choices[ci]) + "</span></label></li>";
      });
      h += "</ul>";
    } else if (q.type === "order") {
      h += '<div class="q-order-ans"></div><div class="q-order-pool"></div>';
    } else if (q.type === "input") {
      h += '<input class="q-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(q.placeholder || "ここに入力") + '">';
    }
    h += '<div class="q-actions"><button type="button" class="btn primary q-check">' + (opts.exam ? "回答して次へ" : "答え合わせ") + "</button>" +
      (q.hint && !opts.exam ? '<button type="button" class="btn small q-hintbtn">' + ic("hint") + 'ヒント</button>' : "") +
      (q.type === "order" ? '<button type="button" class="btn small q-reset">やり直す</button>' : "") + "</div>";
    if (q.hint && !opts.exam) h += '<div class="q-hint">' + fmt(q.hint) + "</div>";
    h += '<div class="q-feedback"></div>';
    card.innerHTML = h;

    /* 選択時の見た目 */
    card.querySelectorAll(".q-choices input").forEach(function (inp) {
      inp.addEventListener("change", function () {
        card.querySelectorAll(".q-choices label").forEach(function (lb) {
          lb.classList.toggle("sel", lb.querySelector("input").checked);
        });
      });
    });

    /* 並べ替え */
    if (q.type === "order") {
      var pool = card.querySelector(".q-order-pool"), ans = card.querySelector(".q-order-ans");
      var resetOrder = function () {
        pool.innerHTML = ""; ans.innerHTML = "";
        shuffle(q.choices.map(function (_, i) { return i; })).forEach(function (ci) {
          var b = document.createElement("button");
          b.type = "button"; b.className = "q-chip"; b.setAttribute("data-ci", ci); b.textContent = q.choices[ci];
          b.addEventListener("click", function () {
            if (card.classList.contains("answered")) return;
            (b.parentNode === pool ? ans : pool).appendChild(b);
          });
          pool.appendChild(b);
        });
      };
      resetOrder();
      card.querySelector(".q-reset").addEventListener("click", function () { if (!card.classList.contains("answered")) resetOrder(); });
    }

    var hb = card.querySelector(".q-hintbtn");
    if (hb) hb.addEventListener("click", function () { card.querySelector(".q-hint").classList.toggle("show"); });
    if (window.App && App.autoLink && !opts.exam) App.autoLink(card.querySelector(".q-text"));

    var inputEl = card.querySelector(".q-input");
    if (inputEl) inputEl.addEventListener("keydown", function (e) { if (e.key === "Enter") card.querySelector(".q-check").click(); });

    card.querySelector(".q-check").addEventListener("click", function () {
      if (card.classList.contains("answered")) return;
      var correct = false, empty = false, correctText = "";
      if (q.type === "single") {
        var sel = card.querySelector(".q-choices input:checked");
        if (!sel) empty = true; else correct = Number(sel.value) === q.answer;
        correctText = q.choices[q.answer];
      } else if (q.type === "multi") {
        var vals = Array.prototype.map.call(card.querySelectorAll(".q-choices input:checked"), function (x) { return Number(x.value); }).sort();
        if (!vals.length) empty = true;
        var ansSorted = q.answer.slice().sort();
        correct = vals.length === ansSorted.length && vals.every(function (v, i) { return v === ansSorted[i]; });
        correctText = q.answer.map(function (i) { return q.choices[i]; }).join(" ／ ");
      } else if (q.type === "order") {
        var got = Array.prototype.map.call(card.querySelectorAll(".q-order-ans .q-chip"), function (x) { return Number(x.getAttribute("data-ci")); });
        if (got.length < q.choices.length) empty = true;
        correct = got.length === q.choices.length && got.every(function (v, i) { return v === i; });
        correctText = q.choices.join(" → ");
      } else if (q.type === "input") {
        var v = norm(inputEl.value);
        if (!v) empty = true;
        correct = q.answer.some(function (a) { return norm(a) === v; });
        correctText = q.answer[0];
      }
      if (empty) {
        var fb0 = card.querySelector(".q-feedback");
        fb0.className = "q-feedback show ng";
        fb0.innerHTML = q.type === "order" ? "すべての項目を並べてから押してください。" : "答えを選ぶ（入力する）と" + (opts.exam ? "次に進めます。" : "答え合わせができます。");
        return;
      }
      if (opts.exam) {
        card.classList.add("answered");
        if (window.Store) Store.recordAnswer(q, correct);
        onAnswered(correct, q, correctText);
        return;
      }
      card.classList.add("answered");
      card.querySelectorAll("input").forEach(function (x) { x.disabled = true; });
      card.querySelector(".q-check").disabled = true;
      var rb = card.querySelector(".q-reset"); if (rb) rb.disabled = true;

      /* 正解・不正解の色付け */
      if (q.type === "single" || q.type === "multi") {
        var right = q.type === "single" ? [q.answer] : q.answer;
        card.querySelectorAll(".q-choices label").forEach(function (lb) {
          var ci = Number(lb.getAttribute("data-ci"));
          var checked = lb.querySelector("input").checked;
          if (right.indexOf(ci) >= 0) lb.classList.add("correct");
          else if (checked) lb.classList.add("wrong");
          if (q.why && q.why[ci]) {
            var w = document.createElement("span");
            w.className = "why";
            w.innerHTML = fmt(q.why[ci]);
            lb.querySelector("span").appendChild(w);
          }
        });
      }
      var fb = card.querySelector(".q-feedback");
      fb.className = "q-feedback face show " + (correct ? "ok" : "ng");
      fb.innerHTML = Zupen.pen(correct ? "happy" : "oops", 78) + '<div><div class="fb-title">' + (correct ? "せいかい！" : "おしい！") + "</div>" +
        (correct ? "" : "<div>正解：<b>" + fmt(correctText) + "</b></div>") +
        "<div>" + fmt(q.explain || "") + "</div>" +
        evidence(q) + "</div>";

      if (window.App && App.autoLink) App.autoLink(fb);
      if (window.Store) Store.recordAnswer(q, correct);
      onAnswered(correct, q);
    });
    return card;
  }

  /* 答えの根拠：本文の一文と、その場所を開くリンク */
  function evidence(q) {
    if (!window.App) return "";
    if (!q.ev) return q.ref ? '<div class="fb-ref"><a href="' + refLink(q.ref) + '">レッスン ' + esc(q.ref) + " を読み直す</a></div>" : "";
    return '<div class="fb-ev"><small>レッスン ' + esc(q.ev[0]) + " の本文</small><p>" + (q.ev[2] ? "<b>" + esc(q.ev[2]) + "</b>　" : "") + esc(q.ev[1]).replace(/\^(\w)/g, "<sup>$1</sup>") + '</p><a class="ev-link" data-lesson-id="' + esc(q.ev[0]) + '" data-find="' + esc(q.ev[1]) + '" href="' + refLink(q.ev[0]) + '">本文で確認する</a></div>';
  }
  function refLink(lessonId) {
    var info = App.findLesson(lessonId);
    return info && info.l.file ? App.root + info.l.file : "#";
  }

  /* 問題を1問ずつ表示する
     opts.mode … "lesson" | "test" | "review"
     opts.next … 結果の下に出す、次の行き先 [{ label, href または fn }]（先頭が主役のボタン）
     opts.onDone(正解数, 問題数) … 全問に答えたときに1回だけ呼ぶ */
  function mountList(container, list, opts) {
    opts = opts || {};
    container.innerHTML = "";
    if (!list.length) { container.innerHTML = '<p class="quiz-intro">問題がありません。</p>'; return; }
    if (opts.intro) container.appendChild(Object.assign(document.createElement("p"), { className: "quiz-intro", innerHTML: opts.intro }));
    var n = list.length, state = [], cur = 0, score = 0, answered = 0, results = [], finished = false;
    var top = document.createElement("div"), stage = document.createElement("div"), nav = document.createElement("div");
    top.className = "qz-top"; stage.className = "qz-stage"; nav.className = "qz-nav";
    top.innerHTML = '<div class="qz-dots">' + list.map(function (_, i) { return '<button type="button"><i></i></button>'; }).join("") + '</div><span class="qz-count"></span>';
    var dots = top.querySelectorAll("button"), count = top.querySelector(".qz-count");
    var cards = list.map(function (q, i) {
      var c = renderQuestion(q, i + 1, opts, function (ok) {
        state[i] = ok; answered++; if (ok) score++;
        results.push({ q: q, ok: ok });
        if (answered === n) finish();
        paint();
        var f = c.querySelector(".q-feedback");
        if (f) setTimeout(function () { reveal(f); }, 30);
      });
      c.hidden = true; c.tabIndex = -1;
      stage.appendChild(c);
      return c;
    });
    var resultBox = document.createElement("div");
    resultBox.hidden = true; stage.appendChild(resultBox);
    container.appendChild(top); container.appendChild(stage); container.appendChild(nav);
    dots.forEach(function (b, i) { b.addEventListener("click", function () { go(i, true); }); });

    /* cur が n のときは結果の画面 */
    function go(i, move) {
      cur = i;
      cards.forEach(function (c, k) { c.hidden = k !== i; });
      resultBox.hidden = i !== n;
      paint();
      if (!move) return;
      var y = container.getBoundingClientRect().top + window.scrollY - headH() - 14;
      if (window.scrollY > y || top.getBoundingClientRect().top > window.innerHeight * .5) window.scrollTo(0, y);
      (i === n ? resultBox : cards[i]).focus && (i === n ? resultBox : cards[i]).focus({ preventScroll: true });
    }
    function paint() {
      dots.forEach(function (b, i) {
        b.className = (state[i] === true ? "ok" : state[i] === false ? "ng" : "") + (i === cur ? " now" : "");
        b.setAttribute("aria-label", (i + 1) + "問目" + (state[i] === true ? "（正解）" : state[i] === false ? "（おしい）" : ""));
      });
      count.textContent = cur === n ? "結果" : (cur + 1) + " / " + n;
      nav.innerHTML = "";
      if (cur === n || state[cur] === undefined) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "btn primary qz-next";
      var left = -1;
      for (var k = 1; k <= n && left < 0; k++) if (state[(cur + k) % n] === undefined) left = (cur + k) % n;
      b.textContent = left < 0 ? "結果を見る" : "次の問題へ";
      b.addEventListener("click", function () { go(left < 0 ? n : left, true); });
      nav.appendChild(b);
    }
    function headH() { var h = document.querySelector(".site-header"); return h ? h.offsetHeight : 0; }
    /* 解説が画面の外にあるときだけ、見えるところまで動かす */
    function reveal(f) {
      var r = f.getBoundingClientRect(), room = window.innerHeight - 96;
      if (r.top > room - 120) window.scrollBy({ top: Math.min(r.top - headH() - 90, r.bottom - room), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    go(0);

    function finish() {
      if (finished) return;
      finished = true;
      var g = grade(score, n), h = '<div class="quiz-result">' + Zupen.pen(g.ok ? "happy" : "normal", 112);
      if (opts.mode === "test") {
        /* 章末テスト：正答率を大きく出し、合格ラインとの差を棒で見せる */
        h += '<div class="verdict' + (g.ok || opts.partial ? "" : " yet") + '">' + (opts.partial ? "ここまでの結果" : g.ok ? "合格" : "不合格") + '</div><div class="big">' + g.pct + "<small>%</small></div><div>" + n + "問中" + score + "問正解</div>" +
          '<div class="pass-bar' + (g.ok ? "" : " yet") + '" role="img" aria-label="正答率' + g.pct + "%、合格ライン" + PASS + '%"><div><i style="width:' + g.pct + '%"></i></div><span style="left:' + PASS + '%">合格ライン ' + PASS + "%</span></div><p>" +
          (opts.partial ? "合格かどうかは、全問で受けたときに決まります。残りのレッスンを読み終えたら、挑戦しましょう。"
            : g.ok ? "合格ラインに届きました。次の章に進みましょう。"
            : "合格まで、あと" + g.left + "問です。まちがえた問題のレッスンを読み直してから、もう一度挑戦しましょう。") + "</p>";
        if (opts.testId && !opts.partial && window.Store) Store.addTest(opts.testId, score, n);
      } else h += '<div class="big">' + score + "<small> / " + n + "</small></div><p>" + (score === n ? "全問正解です。" : "まちがえた問題は、明日の復習にもう一度出ます。") + "</p>";
      if (opts.mode === "test") {
        var byD = {};
        results.forEach(function (r) {
          var d = r.q.domain || "f";
          byD[d] = byD[d] || { a: 0, c: 0 }; byD[d].a++; if (r.ok) byD[d].c++;
        });
        h += '<div class="stat-list">' + Object.keys(byD).map(function (d) {
          var p = Math.round(byD[d].c * 100 / byD[d].a);
          return '<div class="stat-row"><div>' + esc(COURSE.domains[d] ? COURSE.domains[d].short : d) + '</div><div class="bar"><div class="' + (p < 70 ? "weak" : "") + '" style="width:' + p + '%"></div></div><div class="val">' + byD[d].c + "/" + byD[d].a + "</div></div>";
        }).join("") + "</div>";
        if (opts.testId && !opts.partial && g.ok && window.Store) {
          Store.setComplete(opts.testId, true);
          if (App.cardHtml) h += '<div style="margin:10px 0 24px">' + App.cardHtml(opts.testId.replace("ch0", "").replace("ch", "").replace("-test", "章"), "章末テスト合格", Date.now(), true) + "</div>";
        }
      }
      resultBox.innerHTML = h + '<div class="btn-row center"></div></div>';
      resultBox.tabIndex = -1;
      var row = resultBox.querySelector(".btn-row");
      (opts.next || []).forEach(function (x, i) {
        var a = document.createElement(x.href ? "a" : "button");
        a.className = "btn" + (i ? "" : " primary"); a.textContent = x.label;
        if (x.href) a.href = x.href; else a.type = "button";
        if (x.fn) a.addEventListener("click", x.fn);
        row.appendChild(a);
      });
      var again = document.createElement("button"); again.type = "button"; again.className = "btn q-retry"; again.textContent = "もう一度解く";
      again.addEventListener("click", function () { if (opts.again) opts.again(); else mountList(container, list, opts); container.scrollIntoView({ block: "start" }); });
      row.appendChild(again);
      if (opts.onDone) opts.onDone(score, n);
    }
  }

  /* 章末テストの合格ライン。正答率は四捨五入するが、届いていないのに「80%」とは出さない */
  var PASS = 80;
  function grade(c, n) {
    var need = Math.ceil(n * PASS / 100), ok = c >= need, pct = Math.round(c * 100 / n);
    return { ok: ok, need: need, left: Math.max(0, need - c), pct: ok ? pct : Math.min(pct, PASS - 1) };
  }

  function mountSet(container, setId, all) {
    var list = bank().filter(function (q) { return q.set === setId; }), full = list.length;
    var isTest = /-test$/.test(setId), partial = false, host = container;
    if (isTest && !all) {
      /* 章末テスト：まだ読んでいないレッスンの問題は外す */
      var ok = list.filter(learned), need = {};
      list.forEach(function (q) { missing(q).forEach(function (id) { need[id] = 1; }); });
      partial = ok.length < full; list = ok;
      if (partial) {
        var ids = Object.keys(need).sort(function (a, b) { return App.findLesson(a).idx - App.findLesson(b).idx; });
        var note = document.createElement("div"), box = document.createElement("div");
        note.className = "card scope-note";
        note.innerHTML = "<b>読み終えた範囲の" + list.length + "問を出します</b><p>まだ読んでいないレッスンの" + (full - list.length) + "問は外しました。先に読むと、全" + full + '問で合格をめざせます。</p><ul class="link-list">' + ids.slice(0, 4).map(function (id) {
          var l = App.findLesson(id).l;
          return '<li><a href="' + App.root + l.file + '"><span>' + esc(id) + "　" + esc(App.shortTitle(l.title)) + "</span></a></li>";
        }).join("") + "</ul>" + (ids.length > 4 ? "<p>ほか" + (ids.length - 4) + "レッスン</p>" : "") + '<button type="button" class="btn small">全' + full + "問を出す（習っていない内容も出ます）</button>";
        note.querySelector("button").addEventListener("click", function () { mountSet(container, setId, true); });
        container.innerHTML = ""; container.appendChild(note);
        if (!list.length) { note.querySelector("b").textContent = "先に、この章のレッスンを読みましょう"; note.querySelector("p").textContent = "読み終えたレッスンの問題から順に、ここに出ます。"; return; }
        container.appendChild(box); container = box;
      }
    }
    var last = isTest && !partial && window.Store ? Store.load().tests[setId] : null, lg = last && grade(last.c, last.n);
    mountList(container, isTest ? shuffle(list) : list, {
      mode: isTest ? "test" : "lesson",
      testId: isTest ? setId : null,
      partial: partial,
      again: isTest ? function () { mountSet(host, setId, all); } : null,      // 前回の結果を出し直すため、最初から作る
      showSource: false,
      intro: isTest && !partial ? "全" + full + "問のうち、" + grade(0, full).need + "問以上の正解（" + PASS + "%以上）で合格です。" + (lg ? '<span class="last-score">前回の結果　<b>' + lg.pct + "%</b>　" + last.n + "問中" + last.c + "問正解・" + (lg.ok ? "合格" : "不合格") + "</span>" : "") : ""
    });
  }

  window.Quiz = { learned: learned, renderQuestion: renderQuestion, fmt: fmt, refLink: refLink, evidence: evidence, mountSet: mountSet, mountList: mountList, bank: bank, shuffle: shuffle };
})();
