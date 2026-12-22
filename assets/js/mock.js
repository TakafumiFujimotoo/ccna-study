/* =========================================================
   mock.js  模擬試験
   ---------------------------------------------------------
   - ふだんは「学んだ範囲」（読み終えたレッスン）だけから出題する
   - 「全範囲」は本番と同じ配点（25・25・20・20・10）で、全章から出題する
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
  var RUN = "ccna-mock-run", area, run = null, timer = null, scope = null;
  var esc = function (s) { return App.esc(s); };
  function saveRun() { try { run ? localStorage.setItem(RUN, JSON.stringify(run)) : localStorage.removeItem(RUN); } catch (e) {} }
  function byId() { var m = {}; Quiz.bank().forEach(function (q) { m[q.id] = q; }); return m; }

  function learnedBank() { return Quiz.bank().filter(Quiz.learned); }

  /* 分野ごとに、しばらく解いていない問題を優先して選ぶ。
     学んだ範囲で受けるときは、まだ問題のない分野の分を、ほかの分野で補う */
  function pick(n, all) {
    var hist = Store.load().quiz, out = [], rest = [];
    var list = (all ? Quiz.bank() : learnedBank()).map(function (q) {
      var h = hist[q.id], age = h ? Math.min(30, (Date.now() - h.t) / 86400000) : 20;
      return { q: q, w: age + Math.random() * 20 };
    }).sort(function (a, b) { return b.w - a.w; });
    var room = {};
    Object.keys(WEIGHT).forEach(function (d) { room[d] = Math.round(n * WEIGHT[d] / 100); });
    list.forEach(function (x) { if (room[x.q.domain] > 0) { room[x.q.domain]--; out.push(x.q.id); } else rest.push(x.q.id); });
    return Quiz.shuffle(out.concat(rest.slice(0, Math.max(0, n - out.length))));
  }

  function menu() {
    clearInterval(timer);
    var saved = null, p = App.overallProgress(), can = learnedBank().length;
    try { saved = JSON.parse(localStorage.getItem(RUN)); } catch (e) {}
    if (scope === null) scope = p.done === p.total ? "all" : "learned";
    var all = scope === "all", h = "";
    if (saved && saved.end > Date.now() && saved.i < saved.ids.length) h += '<div class="card"><b>途中の模擬試験があります</b><p>' + saved.i + " / " + saved.ids.length + " 問まで進んでいます。時間は止まりません。</p><div class=\"btn-row\"><button type=\"button\" class=\"btn primary\" id=\"mk-resume\">続きから</button></div></div>";
    h += '<div class="seg" role="group" aria-label="出題する範囲"><button type="button" data-s="learned" aria-pressed="' + !all + '">学んだ範囲</button><button type="button" data-s="all" aria-pressed="' + all + '">全範囲</button></div>' +
      '<p class="lead">' + (all ? "全11章から、本番と同じ配点で出します。" + (p.done < p.total ? "まだ習っていない内容も出ます。" : "") : "読み終えた" + p.done + "レッスンの、" + can + "問の中から出します。") + "</p>" +
      '<ul class="group mk-sizes">' + SIZES.map(function (s, i) {
        var no = !all && can < s.n;
        return '<li><button type="button" data-i="' + i + '"' + (no ? " disabled" : "") + "><span><b>" + s.name + "</b><small>" + (no ? "学んだ範囲の問題が" + s.n + "問をこえると選べます" : s.note) + "</small></span><em>" + s.n + "問・" + s.min + "分</em></button></li>";
      }).join("") + "</ul>" +
      '<h2 class="gh">始める前に</h2><ul class="notes"><li>一度答えた問題には戻れません。本番と同じです。</li><li>ヒントと解説は、終わったあとにまとめて見られます。</li><li>本番の合格点と問題数は公開されていません。合格ライン' + PASS + "%は、練習用の目安です。</li></ul>";
    area.innerHTML = h;
    area.querySelectorAll("[data-s]").forEach(function (b) { b.addEventListener("click", function () { scope = b.getAttribute("data-s"); menu(); area.querySelector('[data-s="' + scope + '"]').focus(); }); });
    area.querySelectorAll("[data-i]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = SIZES[+b.getAttribute("data-i")], now = Date.now();
        run = { ids: pick(s.n, all), i: 0, ans: [], start: now, end: now + s.min * 60000, all: all ? 1 : 0 };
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
    var partial = !run.all && App.overallProgress().done < App.overallProgress().total;
    var pct = Math.round(c * 100 / n), sec = Math.round((Math.min(Date.now(), run.end) - run.start) / 1000);
    if (run.ans.length) Store.addMock({ t: Date.now(), n: n, c: c, by: by, sec: sec, part: partial ? 1 : 0 });
    run = null; saveRun();
    var h = '<div class="quiz-result">' + Zupen.pen(pct >= PASS ? "happy" : "normal", 104) + '<div>' + (timeUp ? "時間切れです。ここまでの結果" : "結果") + '</div><div class="big">' + pct + "%</div><div>" + c + " / " + n + " 問正解・" + Math.round(sec / 60) + "分</div>" +
      "<p>" + (pct >= PASS ? "合格ライン（" + PASS + "%）に届きました。まちがえた問題だけ見直しましょう。" : "合格ラインの" + PASS + "%まで、あと" + (PASS - pct) + "ポイントです。下の低い分野から見直しましょう。") + "</p>" +
      '<div class="stat-list">' + ["f"].concat(Object.keys(WEIGHT)).filter(function (d) { return by[d]; }).map(function (d) {
        var p = Math.round(by[d][0] * 100 / by[d][1]);
        return '<div class="stat-row"><div>' + esc(COURSE.domains[d].short) + '</div><div class="bar"><div class="' + (p < 70 ? "weak" : "") + '" style="width:' + p + '%"></div></div><div class="val">' + by[d][0] + "/" + by[d][1] + "</div></div>";
      }).join("") + "</div>" +
      '<div class="btn-row center"><button type="button" class="btn" id="mk-again">もう一度受ける</button><a class="btn" href="progress.html">成績を見る</a></div></div>';
    if (wrong.length) h += "<h2>まちがえた問題（" + wrong.length + "問）</h2><p class=\"note\">習った範囲の問題は、明日の復習にも出ます。</p>" + wrong.map(function (id) {
      var q = B[id]; if (!q) return "";
      var a = q.type === "single" ? q.choices[q.answer] : q.type === "multi" ? q.answer.map(function (i) { return q.choices[i]; }).join(" ／ ") : q.type === "order" ? q.choices.join(" → ") : q.answer[0];
      return '<div class="q-card">' + (Quiz.learned(q) ? "" : '<div class="q-head"><span class="badge late">まだ習っていない内容</span></div>') + '<div class="q-text">' + Quiz.fmt(q.q) + "</div>" + (q.pre ? '<pre class="q-pre">' + esc(q.pre) + "</pre>" : "") +
        '<div class="q-feedback show ok"><div>正解：<b>' + Quiz.fmt(a) + "</b></div><div>" + Quiz.fmt(q.explain || "") + "</div>" + Quiz.evidence(q) + "</div></div>";
    }).join("");
    area.innerHTML = h; window.scrollTo(0, 0);
    document.getElementById("mk-again").addEventListener("click", menu);
    if (App.autoLink) area.querySelectorAll(".q-card").forEach(App.autoLink);
  }

  document.addEventListener("app:ready", function () {
    area = document.getElementById("mk-area");
    App.loadScripts(["data/scope.js"].concat(COURSE.chapters.filter(function (c) { return c.quizFile; }).map(function (c) { return c.quizFile; })), menu);
    document.addEventListener("store:remote", function () { if (!run && !area.querySelector(".quiz-result")) menu(); });
  });
})();
