/* =========================================================
   core.js  学習記録の計算（保存・画面表示はしない）
   ---------------------------------------------------------
   - merge   … PCとスマホの記録を1つにまとめる
   - dueIds  … 間隔をあけた復習で、今日解く問題を選ぶ
   - today   … 学習プランから「今日やること」を作る
   - recap   … 前に学習した日にやったこと（ふりかえり用）
   - summary … Claudeが読む、進行度のまとめを作る
   日付は、どの端末でも「日本時間の朝6時」に切り替わる（深夜の学習は前の日の分）。
   サイト本体（app.js）と、クラウド版の入り口（cloud/index.html）の両方が使う。
   ========================================================= */
(function (root) {
  "use strict";
  var DAY = 86400000;
  var STEPS = [1, 3, 7, 14, 30];      // 続けて正解した回数ごとの、次に復習するまでの日数

  var DAY_START = 6, SHIFT = (9 - DAY_START) * 3600000;   // 日本時間（UTC+9）の朝6時を、1日の始まりにする

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  /* 時刻 → 学習日。端末の時計がどの国の設定でも、同じ日付になる */
  function ymd(t) { var d = new Date((t ? +new Date(t) : Date.now()) + SHIFT); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  /* 次に日付が切り替わるまでの時間（ミリ秒） */
  function untilNextDay(now) { return DAY - ((now || Date.now()) + SHIFT) % DAY; }
  /* ここから下の2つは、日付の文字列どうしの計算（時刻は関係しない） */
  function toDate(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = toDate(s); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function daysBetween(a, b) { return Math.round((toDate(b) - toDate(a)) / DAY); }
  function obj(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; }
  function keys(a, b) { var o = {}, k; for (k in a) o[k] = 1; for (k in b) o[k] = 1; return Object.keys(o); }

  function norm(d) {
    d = obj(d);
    ["completed", "undone", "quiz", "drill", "labs", "days", "tests"].forEach(function (k) { d[k] = obj(d[k]); });
    d.mocks = Array.isArray(d.mocks) ? d.mocks : [];
    d.last = d.last || null;
    d.resetAt = d.resetAt || 0;
    d.recap = typeof d.recap === "string" ? d.recap : "";      // 「ふりかえり」を最後に終えた学習日
    return d;
  }

  /* 2つの記録をまとめる。どちらを先に渡しても、何度まとめても、結果は同じになる */
  function merge(a, b) {
    a = norm(a); b = norm(b);
    var R = Math.max(a.resetAt, b.resetAt), out = norm({});
    out.resetAt = R;
    function ts(o, id) { return o[id] > R ? o[id] : 0; }
    keys(a.completed, b.completed).concat(keys(a.undone, b.undone)).forEach(function (id) {
      var c = Math.max(ts(a.completed, id), ts(b.completed, id)), u = Math.max(ts(a.undone, id), ts(b.undone, id));
      if (c && c >= u) out.completed[id] = c; else if (u) out.undone[id] = u;
    });
    keys(a.quiz, b.quiz).forEach(function (id) {
      var x = a.quiz[id], y = b.quiz[id];
      if (x && !(x.t > R)) x = null;
      if (y && !(y.t > R)) y = null;
      if (!x && !y) return;
      var n = !y || (x && x.t >= y.t) ? x : y, o = n === x ? y : x, r = {};
      for (var k in n) r[k] = n[k];
      if (o) { r.a = Math.max(n.a, o.a); r.c = Math.min(r.a, Math.max(n.c, o.c)); }
      out.quiz[id] = r;
    });
    keys(a.labs, b.labs).forEach(function (id) { var t = Math.max(ts(a.labs, id), ts(b.labs, id)); if (t) out.labs[id] = t; });
    /* 計算ドリル：いちばん最近のリセットより古い記録は引き継がない */
    [a, b].forEach(function (s) {
      if (s.resetAt < R) return;
      for (var m in s.drill) if (!out.drill[m] || s.drill[m].a > out.drill[m].a) out.drill[m] = { a: s.drill[m].a, c: s.drill[m].c };
    });
    /* 日ごとの記録：端末ごとに分けて数えるので、足し間違いが起きない */
    var rd = R ? ymd(R) : "";
    [a, b].forEach(function (s) {
      for (var d in s.days) {
        if (rd && (d < rd || (d === rd && s.resetAt < R))) continue;
        var od = out.days[d] = out.days[d] || {};
        for (var dev in s.days[d]) {
          var src = s.days[d][dev], dst = od[dev] = od[dev] || {};
          for (var f in src) dst[f] = Math.max(dst[f] || 0, src[f] || 0);
        }
      }
    });
    var seen = {};
    a.mocks.concat(b.mocks).forEach(function (m) { if (m && m.t > R && !seen[m.t]) { seen[m.t] = 1; out.mocks.push(m); } });
    out.mocks.sort(function (x, y) { return x.t - y.t; });
    out.mocks = out.mocks.slice(-40);
    /* 章末テスト：いちばん新しい結果を残す { c: 正解数, n: 問題数, t: 時刻 } */
    keys(a.tests, b.tests).forEach(function (id) {
      var x = a.tests[id], y = b.tests[id];
      if (x && !(x.t > R)) x = null;
      if (y && !(y.t > R)) y = null;
      var r = x && y ? (x.t >= y.t ? x : y) : x || y;
      if (r) out.tests[id] = { c: r.c, n: r.n, t: r.t };
    });
    [a, b].forEach(function (s) { if (s.resetAt >= R && s.recap > out.recap) out.recap = s.recap; });
    var la = a.lastT || 0, lb = b.lastT || 0;
    out.last = (la >= lb ? a.last : b.last) || a.last || b.last || null;
    out.lastT = Math.max(la, lb);
    return out;
  }

  /* 並び順に左右されない文字列（同じ記録かどうかを比べるため） */
  function stable(x) {
    if (Array.isArray(x)) return "[" + x.map(stable).join(",") + "]";
    if (x && typeof x === "object") return "{" + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ":" + stable(x[k]); }).join(",") + "}";
    return JSON.stringify(x === undefined ? null : x);
  }

  /* その日の合計（全端末） s=学習した秒数 q=解答数 c=正解数 l=完了レッスン dr=計算ドリル */
  function day(d, date) {
    var o = { s: 0, q: 0, c: 0, l: 0, dr: 0 }, x = obj(norm(d).days[date]);
    for (var dev in x) for (var f in o) o[f] += x[dev][f] || 0;
    o.min = Math.round(o.s / 60);
    return o;
  }
  function wrongIds(d) { var q = norm(d).quiz; return Object.keys(q).filter(function (k) { return q[k].last === false; }); }

  /* 今日復習する問題：まちがえたのは翌日から、正解したのは1→3→7→14→30日後 */
  function dueIds(d, now) {
    var q = norm(d).quiz, t = ymd(now), out = [];
    for (var k in q) {
      var r = q[k], s = r.last === false ? 0 : Math.max(1, r.s || 1);
      var wait = s === 0 ? 1 : STEPS[Math.min(s, STEPS.length) - 1];
      if (addDays(ymd(r.t), wait) <= t) out.push({ id: k, w: r.last === false ? 0 : 1, t: r.t });
    }
    out.sort(function (a, b) { return a.w - b.w || a.t - b.t; });
    return out.map(function (x) { return x.id; });
  }

  /* ふりかえり：今日より前で、いちばん最近学習した日にやったこと。
     open … まだふりかえっていない（アプリを開いたら、ここから始める） */
  function recap(d, now) {
    d = norm(d);
    var t = ymd(now), from = "", c = d.completed, q = d.quiz, lessons = [], quiz = [], started = false, k, x;
    for (k in d.days) if (k < t && k > from) { x = day(d, k); if (x.q + x.l > 0) from = k; }
    for (k in c) { x = ymd(c[k]); if (x < t && x > from) from = x; if (x === t) started = true; }
    for (k in q) { x = ymd(q[k].t); if (x < t && x > from) from = x; }
    if (from) {
      for (k in c) if (ymd(c[k]) === from) lessons.push(k);
      for (k in q) if (ymd(q[k].t) === from) quiz.push(k);
      lessons.sort(function (a, b) { return c[a] - c[b]; });
      quiz.sort(function (a, b) { return (q[a].last === false ? 0 : 1) - (q[b].last === false ? 0 : 1) || q[a].t - q[b].t; });
    }
    var done = !!d.recap && d.recap >= t;
    return { today: t, date: from, yesterday: from === addDays(t, -1), lessons: lessons, quiz: quiz, done: done, open: !!from && !done && !started && lessons.length + quiz.length > 0 };
  }

  function lessonMap(C) {
    var m = {};
    C.chapters.forEach(function (ch) {
      ch.lessons.forEach(function (l) { m[l.id] = { id: l.id, title: l.title, file: l.file, min: l.min || 20 }; });
      if (ch.test) m[ch.id + "-test"] = { id: ch.id + "-test", title: "第" + ch.no + "章 章末テスト", file: ch.test, min: 25 };
    });
    return m;
  }
  function isHoliday(P, date) { var w = toDate(date).getDay(); return w === 0 || w === 6 || P.holidays.indexOf(date) >= 0; }
  function weekOf(P, date) {
    for (var i = 0; i < P.weeks.length; i++) if (date <= P.weeks[i].to) return i;
    return P.weeks.length - 1;
  }
  function mocksIn(d, w) { return norm(d).mocks.filter(function (m) { var x = ymd(m.t); return x >= w.from && x <= w.to && m.n >= 50; }).length; }

  function today(d, C, P, now) {
    d = norm(d);
    var date = ymd(now), wi = weekOf(P, date), w = P.weeks[wi], L = lessonMap(C), hol = isHoliday(P, date);
    var behind = [], left = [], doneToday = [];
    P.weeks.forEach(function (x, i) {
      x.items.forEach(function (id) {
        if (d.completed[id]) { if (ymd(d.completed[id]) === date) doneToday.push(L[id]); return; }
        if (!L[id]) return;
        if (i < wi) behind.push(L[id]); else if (i === wi) left.push(L[id]);
      });
    });
    var goal = hol ? P.goalMin.holiday : P.goalMin.weekday, budget = goal * (hol ? 0.5 : 0.55), next = [], used = 0;
    doneToday.forEach(function (l) { used += l.min * 1.5; });
    behind.concat(left).some(function (l) {        // 時間に収まる分だけ選ぶ（読む＋解くで1.5倍とみる）
      if (next.length && used + l.min * 1.5 > budget) return true;
      if (!next.length && doneToday.length && used + l.min * 1.5 > budget) return true;
      next.push(l); used += l.min * 1.5; return false;
    });
    var t = day(d, date);
    return {
      date: date, holiday: hol, goal: goal, min: t.min, day: t, weekNo: wi + 1, weeks: P.weeks.length, week: w,
      behind: behind, left: left, next: next, doneToday: doneToday, due: dueIds(d, now).length, recap: recap(d, now),
      mocksLeft: Math.max(0, (w.mocks || 0) - mocksIn(d, w)), daysToExam: daysBetween(date, P.exam), exam: P.exam
    };
  }

  function streak(d, now) {
    var n = 0, date = ymd(now);
    function on(x) { var r = day(d, x); return r.q + r.l + r.dr > 0 || r.min >= 5; }
    if (!on(date)) date = addDays(date, -1);
    while (on(date)) { n++; date = addDays(date, -1); }
    return n;
  }
  function domains(d, C) {
    var by = {}, q = norm(d).quiz;
    Object.keys(q).forEach(function (k) { var r = q[k], b = by[r.d] = by[r.d] || { a: 0, c: 0, n: 0, last: 0 }; b.a += r.a; b.c += r.c; b.n++; if (r.last !== false) b.last++; });
    return Object.keys(C.domains).map(function (k) {
      var b = by[k] || { a: 0, c: 0, n: 0, last: 0 };
      return { key: k, name: C.domains[k].name, short: C.domains[k].short, tried: b.n, answers: b.a, pct: b.a ? Math.round(b.c * 100 / b.a) : null, nowPct: b.n ? Math.round(b.last * 100 / b.n) : null };
    });
  }

  /* Claudeが毎日読むまとめ（JSON） */
  function summary(d, C, P, now) {
    d = norm(d);
    var L = lessonMap(C), date = ymd(now), all = 0, done = 0, t = today(d, C, P, now), days = [];
    C.chapters.forEach(function (ch) { ch.lessons.forEach(function (l) { all++; if (d.completed[l.id]) done++; }); });
    for (var i = 13; i >= 0; i--) {
      var x = addDays(date, -i), r = day(d, x);
      days.push({ date: x, holiday: isHoliday(P, x), goalMin: isHoliday(P, x) ? P.goalMin.holiday : P.goalMin.weekday, min: r.min, answers: r.q, correct: r.c, lessons: r.l, drills: r.dr });
    }
    return {
      savedAt: new Date(now || Date.now()).toISOString(), date: date, dayStartsAt: "日本時間の午前" + DAY_START + "時", exam: P.exam, daysToExam: t.daysToExam,
      lessons: { done: done, total: all, pct: Math.round(done * 100 / all) },
      week: { no: t.weekNo, theme: t.week.theme }, streakDays: streak(d, now), days: days,
      weeks: P.weeks.map(function (w, i) {
        var left = w.items.filter(function (id) { return L[id] && !d.completed[id]; });
        return { no: i + 1, from: w.from, to: w.to, theme: w.theme, total: w.items.length, done: w.items.length - left.length,
          left: left.map(function (id) { return id + " " + L[id].title; }), mocksGoal: w.mocks || 0, mocksDone: mocksIn(d, w) };
      }),
      domains: domains(d, C).map(function (x) { return { name: x.name, tried: x.tried, answers: x.answers, pct: x.pct }; }),
      wrongNow: wrongIds(d).length, dueToday: t.due, recap: { from: t.recap.date, done: t.recap.done },
      mocks: d.mocks.slice(-5).map(function (m) { return { date: ymd(m.t), questions: m.n, correct: m.c, pct: Math.round(m.c * 100 / m.n), byDomain: m.by }; }),
      recentDone: Object.keys(d.completed).sort(function (a, b) { return d.completed[b] - d.completed[a]; }).slice(0, 8).map(function (id) { return { date: ymd(d.completed[id]), id: id, title: L[id] ? L[id].title : id }; })
    };
  }

  root.Core = { ymd: ymd, untilNextDay: untilNextDay, recap: recap, addDays: addDays, toDate: toDate, daysBetween: daysBetween, norm: norm, merge: merge, stable: stable, day: day, wrongIds: wrongIds, dueIds: dueIds,
    today: today, summary: summary, streak: streak, domains: domains, lessonMap: lessonMap, isHoliday: isHoliday, weekOf: weekOf, STEPS: STEPS };
})(typeof window !== "undefined" ? window : globalThis);
