/* =========================================================
   mock.js  模擬試験
   ---------------------------------------------------------
   - CCNA v2.0 の配点（25・25・20・20・10）に合わせて、全章から出題する
   - 本番と同じく、前の問題には戻れない。解説は最後にまとめて出す
   - 途中で閉じても、この端末で続きから始められる
   ========================================================= */
(function () {
  "use strict";
  var WEIGHT = { d1: 25, d2: 25, d3: 20, d4: 20, d5: 10 }, PASS = 80;
  var SIZES = [
    { n: 20, min: 24, name: "ミニ", note: "すきま時間の腕だめし" },
    { n: 50, min: 60, name: "ハーフ", note: "計画の「模試1回」と数える" },
    { n: 100, min: 120, name: "フル", note: "本番と同じ120分" }
  ];
  var RUN = "ccna-mock-run", area, run = null, timer = null;
  var esc = function (s) { return App.esc(s); };
  function saveRun() { try { run ? localStorage.setItem(RUN, JSON.stringify(run)) : localStorage.removeItem(RUN); } catch (e) {} }
  function byId() { var m = {}; Quiz.bank().forEach(function (q) { m[q.id] = q; }); return m; }

  /* 分野ごとに、しばらく解いていない問題を優先して選ぶ */
  function pick(n) {
    var hist = Store.load().quiz, out = [];
    Object.keys(WEIGHT).forEach(function (d) {
      var list = Quiz.bank().filter(function (q) { return q.domain === d; }).map(function (q) {
        var h = hist[q.id], age = h ? Math.min(30, (Date.now() - h.t) / 86400000) : 20;
        return { q: q, w: age + Math.random() * 20 };
      }).sort(function (a, b) { return b.w - a.w; });
      out = out.concat(list.slice(0, Math.round(n * WEIGHT[d] / 100)).map(function (x) { return x.q.id; }));
    });
    return Quiz.shuffle(out);
  }

  function menu() {
    clearInterval(timer);
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(RUN)); } catch (e) {}
    var h = "<p>全章の問題から、CCNA v2.0の配点（1.0と2.0が25%、3.0と4.0が20%、5.0が10%）に合わせて出題します。</p>";
    if (saved && saved.end > Date.now() && saved.i < saved.ids.length) h += '<div class="card"><b>途中の模擬試験があります</b><p>' + saved.i + " / " + saved.ids.length + " 問まで進んでいます。時間は止まりません。</p><div class=\"btn-row\"><button type=\"button\" class=\"btn primary\" id=\"mk-resume\">続きから</button></div></div>";
    h += '<div class="mk-sizes">' + SIZES.map(function (s, i) {
      return '<button type="button" class="card" data-i="' + i + '"><b>' + s.name + "</b><span>" + s.n + "問・" + s.min + "分</span><small>" + s.note + "</small></button>";
    }).join("") + "</div>" +
      '<div class="box caution"><span class="box-label">始める前に</span><ul><li>一度答えた問題には戻れません（本番と同じです）。</li><li>ヒントと解説は、終わったあとにまとめて見られます。</li><li>本番の合格点と問題数は公開されていません。このサイトの合格ライン' + PASS + "%は、練習用の目安です。</li></ul></div>";
    area.innerHTML = h;
    area.querySelectorAll("[data-i]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = SIZES[+b.getAttribute("data-i")], now = Date.now();
        run = { ids: pick(s.n), i: 0, ans: [], start: now, end: now + s.min * 60000 };
        saveRun(); show();
      });
    });
    var r = document.getElementById("mk-resume");
    if (r) r.addEventListener("click", function () { run = saved; show(); });
  }

  function clock() {
    var s = Math.max(0, Math.round((run.end - Date.now()) / 1000)), el = document.getElementById("mk-time");
    if (el) { el.textContent = Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); el.className = s < 300 ? "low" : ""; }
    if (s <= 0) finish(true);
  }

  function show() {
    clearInterval(timer);
    if (run.i >= run.ids.length) return finish(false);
    var q = byId()[run.ids[run.i]];
    if (!q) { run.i++; return show(); }
    area.innerHTML = '<div class="mk-bar"><span>' + (run.i + 1) + " / " + run.ids.length + '</span><div class="progress thin"><div style="width:' + Math.round(run.i * 100 / run.ids.length) + '%"></div></div><span id="mk-time" aria-label="残り時間"></span></div>';
    area.appendChild(Quiz.renderQuestion(q, run.i + 1, { exam: true }, function (ok) {
      run.ans.push([q.id, ok ? 1 : 0]); run.i++; saveRun();
      show(); window.scrollTo(0, 0);
    }));
    var stop = document.createElement("p"), armed = false;
    stop.innerHTML = '<button type="button" class="btn small">ここで終える</button>';
    stop.firstChild.addEventListener("click", function () {
      if (!armed) { armed = true; this.textContent = "採点して終える（残りは不正解になります）"; return; }
      finish(false);
    });
    area.appendChild(stop);
    clock(); timer = setInterval(clock, 1000);
  }

  function finish(timeUp) {
    clearInterval(timer);
    var B = byId(), n = run.ids.length, c = 0, by = {}, wrong = [], res = {};
    run.ans.forEach(function (a) { res[a[0]] = a[1]; });
    run.ids.forEach(function (id) {
      var d = B[id] ? B[id].domain : "d1"; by[d] = by[d] || [0, 0]; by[d][1]++;
      if (res[id]) { c++; by[d][0]++; } else wrong.push(id);
    });
    var pct = Math.round(c * 100 / n), sec = Math.round((Math.min(Date.now(), run.end) - run.start) / 1000);
    if (run.ans.length) Store.addMock({ t: Date.now(), n: n, c: c, by: by, sec: sec });
    run = null; saveRun();
    var h = '<div class="card quiz-result">' + Zupen.pen(pct >= PASS ? "happy" : "normal", 104) + '<div>' + (timeUp ? "時間切れです。ここまでの結果" : "結果") + '</div><div class="big">' + pct + "%</div><div>" + c + " / " + n + " 問正解・" + Math.round(sec / 60) + "分</div>" +
      "<p>" + (pct >= PASS ? "合格ライン（" + PASS + "%）に届きました。まちがえた問題だけ見直しましょう。" : "合格ラインの" + PASS + "%まで、あと" + (PASS - pct) + "ポイントです。下の低い分野から見直しましょう。") + "</p>" +
      '<div style="text-align:left;max-width:520px;margin:10px auto">' + Object.keys(WEIGHT).filter(function (d) { return by[d]; }).map(function (d) {
        var p = Math.round(by[d][0] * 100 / by[d][1]);
        return '<div class="stat-row"><div>' + esc(COURSE.domains[d].short) + '</div><div class="bar"><div class="' + (p < 70 ? "weak" : "") + '" style="width:' + p + '%"></div></div><div class="val">' + by[d][0] + "/" + by[d][1] + "</div></div>";
      }).join("") + "</div>" +
      '<div class="btn-row" style="justify-content:center"><button type="button" class="btn" id="mk-again">もう一度受ける</button><a class="btn" href="progress.html">成績を見る</a></div></div>';
    if (wrong.length) h += "<h2>まちがえた問題（" + wrong.length + "問）</h2><p class=\"note\">明日の「今日の復習」にも出ます。</p>" + wrong.map(function (id) {
      var q = B[id]; if (!q) return "";
      var a = q.type === "single" ? q.choices[q.answer] : q.type === "multi" ? q.answer.map(function (i) { return q.choices[i]; }).join(" ／ ") : q.type === "order" ? q.choices.join(" → ") : q.answer[0];
      return '<div class="q-card"><div class="q-text">' + Quiz.fmt(q.q) + "</div>" + (q.pre ? '<pre class="q-pre">' + esc(q.pre) + "</pre>" : "") +
        '<div class="q-feedback show ok"><div>正解：<b>' + Quiz.fmt(a) + "</b></div><div>" + Quiz.fmt(q.explain || "") + "</div>" + (q.ref ? '<div class="fb-ref"><a href="' + Quiz.refLink(q.ref) + '">レッスン ' + esc(q.ref) + " を読み直す</a></div>" : "") + "</div></div>";
    }).join("");
    area.innerHTML = h; window.scrollTo(0, 0);
    document.getElementById("mk-again").addEventListener("click", menu);
    if (App.autoLink) area.querySelectorAll(".q-card").forEach(App.autoLink);
  }

  document.addEventListener("app:ready", function () {
    area = document.getElementById("mk-area");
    App.loadScripts(COURSE.chapters.filter(function (c) { return c.quizFile; }).map(function (c) { return c.quizFile; }), menu);
  });
})();
