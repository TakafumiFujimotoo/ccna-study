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
     explain: "解説",
     why: ["選択肢1の解説", ...],  // （任意）選択肢ごとの「なぜ正しい／違うか」
     hint: "ヒント"            // （任意）迷ったときのヒント
   }
   ========================================================= */
(function () {
  "use strict";
  var ic = function (n) { return Zupen.icon(n); };
  var esc = function (s) { return window.App ? App.esc(s) : String(s); };

  function bank() { return window.QUIZ_BANK || []; }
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
        (q.ref && window.App ? '<div class="fb-ref"><a href="' + refLink(q.ref) + '">関連レッスン ' + esc(q.ref) + " を読み直す</a></div>" : "") + "</div>";

      if (window.App && App.autoLink) App.autoLink(fb);
      if (window.Store) Store.recordAnswer(q, correct);
      onAnswered(correct, q);
    });
    return card;
  }

  function refLink(lessonId) {
    var info = App.findLesson(lessonId);
    return info && info.l.file ? App.root + info.l.file : "#";
  }

  /* 問題リストを表示する（opts.title, opts.mode: "lesson" | "test" | "review"） */
  function mountList(container, list, opts) {
    opts = opts || {};
    container.innerHTML = "";
    if (!list.length) { container.innerHTML = '<p class="quiz-intro">問題がありません。</p>'; return; }
    if (opts.intro) container.appendChild(Object.assign(document.createElement("p"), { className: "quiz-intro", innerHTML: opts.intro }));
    var answered = 0, score = 0, results = [];
    var resultBox = document.createElement("div");
    list.forEach(function (q, i) {
      container.appendChild(renderQuestion(q, i + 1, opts, function (ok) {
        answered++; if (ok) score++;
        results.push({ q: q, ok: ok });
        if (answered === list.length) showResult();
      }));
    });
    container.appendChild(resultBox);

    function showResult() {
      var pct = Math.round(score * 100 / list.length);
      var h = '<div class="card quiz-result">' + Zupen.pen(pct >= 80 ? "happy" : "normal", 96) + '<div>結果</div><div class="big">' + score + " / " + list.length + "</div><div>正答率 " + pct + "%</div>";
      if (opts.mode === "test") {
        h += "<p>" + (pct >= 80 ? "合格ライン（80%）に届きました。次の章に進みましょう。" : "合格ラインは80%です。間違えた問題のレッスンを読み直してから、もう一度挑戦しましょう。") + "</p>";
        /* 分野別 */
        var byD = {};
        results.forEach(function (r) {
          var d = r.q.domain || "f";
          byD[d] = byD[d] || { a: 0, c: 0 }; byD[d].a++; if (r.ok) byD[d].c++;
        });
        h += '<div style="text-align:left;max-width:520px;margin:10px auto">';
        Object.keys(byD).forEach(function (d) {
          var p = Math.round(byD[d].c * 100 / byD[d].a);
          h += '<div class="stat-row"><div>' + esc(COURSE.domains[d] ? COURSE.domains[d].short : d) + '</div><div class="bar"><div class="' + (p < 70 ? "weak" : "") + '" style="width:' + p + '%"></div></div><div class="val">' + byD[d].c + "/" + byD[d].a + "</div></div>";
        });
        h += "</div>";
        if (opts.testId && pct >= 80 && window.Store) {
          Store.setComplete(opts.testId, true);
          if (App.cardHtml) h += '<div style="margin:10px 0">' + App.cardHtml(opts.testId.replace("ch0", "").replace("ch", "").replace("-test", "章"), "章末テスト合格", Date.now(), true) + "</div>";
        }
      } else if (opts.mode !== "review") {
        h += "<p>" + (score === list.length ? "全問正解です！" : "間違えた問題は「復習モード」でいつでも解き直せます。") + "</p>";
      }
      h += '<div class="btn-row" style="justify-content:center">' +
        '<button type="button" class="btn q-retry">もう一度解く</button>' +
        (score < list.length && opts.mode !== "review" ? '<a class="btn" href="' + App.root + 'review.html">復習モードへ</a>' : "") +
        "</div></div>";
      resultBox.innerHTML = h;
      resultBox.querySelector(".q-retry").addEventListener("click", function () {
        mountList(container, opts.reshuffle ? shuffle(list) : list, opts);
        container.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      if (opts.onDone) opts.onDone(score, list.length);
    }
  }

  function mountSet(container, setId) {
    var list = bank().filter(function (q) { return q.set === setId; });
    var isTest = /-test$/.test(setId);
    mountList(container, isTest ? shuffle(list) : list, {
      mode: isTest ? "test" : "lesson",
      testId: isTest ? setId : null,
      reshuffle: isTest,
      showSource: false,
      intro: isTest
        ? "全" + list.length + "問。本番を意識して、1問ずつ答え合わせしながら進めましょう。最後に分野別の結果が出ます。"
        : "全" + list.length + "問。選んで「答え合わせ」を押すと、解説が表示されます。"
    });
  }

  window.Quiz = { renderQuestion: renderQuestion, fmt: fmt, refLink: refLink, mountSet: mountSet, mountList: mountList, bank: bank, shuffle: shuffle };
})();
