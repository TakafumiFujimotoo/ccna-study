/* =========================================================
   app.js  サイト全体の共通処理
   ---------------------------------------------------------
   1. Store   … 学習記録をブラウザ（localStorage）に保存・読み出し（計算は core.js）
   1b. Cloud  … クラウド版で開いたとき、記録を外側のページと受け渡し
   2. 画面の枠（ヘッダー・目次メニュー）を自動で作る
   3. 用語リンク（ポップアップと用語集へのリンク）
   4. レッスン完了ボタンと前後ページへのリンク
   5. タブ切り替えなどの小さな部品
   ========================================================= */
(function () {
  "use strict";

  var ROOT = document.body.getAttribute("data-root") || "";
  var KEY = "ccna-study-v1";

  /* ---------- 1. Store（学習記録） ---------- */
  var DEV = (function () {            // 端末の目印（日ごとの記録を端末別に数えるため。個人情報ではない）
    var v = null;
    try { v = localStorage.getItem("ccna-dev"); } catch (e) {}
    if (!v) { v = "d" + Math.random().toString(36).slice(2, 8); try { localStorage.setItem("ccna-dev", v); } catch (e) {} }
    return v;
  })();
  var Store = {
    data: null,
    load: function () {
      if (this.data) return this.data;
      var d = null;
      try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
      this.data = Core.norm(d);
      return this.data;
    },
    /* quiet：学習時間だけの更新（クラウドへはまとめて送る） */
    save: function (quiet) {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); }
      catch (e) { console.warn("保存できませんでした", e); }
      Cloud.send(quiet);
    },
    /* 今日の記録に足す：s=秒 q=解答 c=正解 l=完了レッスン dr=計算ドリル */
    bump: function (o) {
      var d = this.load(), t = Core.ymd(), x = d.days[t] = d.days[t] || {}, r = x[DEV] = x[DEV] || {};
      for (var k in o) r[k] = (r[k] || 0) + o[k];
    },
    isComplete: function (id) { return !!this.load().completed[id]; },
    setComplete: function (id, on) {
      var d = this.load(), was = !!d.completed[id];
      if (on) { d.completed[id] = Date.now(); delete d.undone[id]; if (!was) this.bump({ l: 1 }); }
      else { d.undone[id] = Date.now(); delete d.completed[id]; }
      this.save();
    },
    setLast: function (id) { var d = this.load(); d.last = id; d.lastT = Date.now(); this.save(true); },
    /* クイズの回答を記録する（s は続けて正解した回数。復習の間隔を決めるのに使う） */
    recordAnswer: function (q, correct) {
      var d = this.load();
      var r = d.quiz[q.id] || { a: 0, c: 0 };
      var prev = r.last === true ? (r.s || 1) : 0;
      /* 同じ日に何度も解いても、間隔は1段しか伸ばさない */
      var sameDay = r.t && Core.ymd(r.t) === Core.ymd();
      r.s = correct ? (sameDay && prev ? prev : prev + 1) : 0;
      r.a += 1;
      if (correct) r.c += 1;
      r.last = !!correct;
      r.t = Date.now();
      r.d = q.domain || "f";
      r.ch = q.chapter || "";
      d.quiz[q.id] = r;
      this.bump({ q: 1, c: correct ? 1 : 0 });
      this.save();
    },
    addMock: function (m) { this.load().mocks.push(m); this.save(); },
    /* 最後に間違えた問題のID一覧（復習モード用） */
    wrongIds: function () { return Core.wrongIds(this.load()); },
    dueIds: function () { return Core.dueIds(this.load()); },
    reset: function () { this.data = Core.norm({ resetAt: Date.now() }); this.save(); },
    exportText: function () { return JSON.stringify(this.load()); },
    /* 読み込んだ記録は、いまの記録とまとめる（上書きしない） */
    importText: function (txt) {
      var d = JSON.parse(txt);
      if (!d || typeof d !== "object" || !d.completed || !d.quiz) throw new Error("形式が違います");
      this.data = Core.merge(this.load(), d); this.save();
    }
  };
  window.Store = Store;

  /* ---------- 1b. クラウド保存 ----------
     クラウド版（cloud/index.html）の中で開かれたときだけ働く。
     保存そのものは外側のページが行い、ここは記録の受け渡しだけをする。
     ふつうに開いたとき（GitHub Pages・ファイル）は、何も送らない。 */
  var Cloud = {
    on: false, status: "local", coach: null,
    target: location.origin && location.origin !== "null" ? location.origin : "*",
    post: function (m) { try { window.parent.postMessage(m, this.target); } catch (e) {} },
    send: function (quiet) { if (this.on) this.post({ type: "ccna:save", state: Store.data, quiet: !!quiet }); },
    start: function () {
      if (window.parent === window) return;
      var me = this;
      window.addEventListener("message", function (ev) {
        if (ev.source !== window.parent || !ev.data || typeof ev.data.type !== "string") return;
        var m = ev.data;
        if (m.type === "ccna:state") {
          var first = !me.on, before = Core.stable(Store.load());
          me.on = true;
          var merged = Core.merge(Store.load(), m.state), after = Core.stable(merged);
          if (after !== before) {
            Store.data = merged;
            try { localStorage.setItem(KEY, JSON.stringify(merged)); } catch (e) {}
          }
          if (first && after !== Core.stable(Core.norm(m.state))) me.send();
          if (m.coach !== undefined) me.coach = m.coach;
          if (m.status) me.status = m.status;
          showCloud();
          if (after !== before || m.coach !== undefined) document.dispatchEvent(new Event("store:remote"));
        } else if (m.type === "ccna:status") { me.status = m.status; showCloud(); }
      });
      this.post({ type: "ccna:hello", page: location.pathname });
    }
  };
  window.Cloud = Cloud;
  var CLOUD_LABEL = { local: "この端末に保存", connecting: "接続中", saving: "保存中", saved: "保存済み", offline: "未接続" };
  function showCloud() {
    var b = document.querySelector(".cloud-badge");
    if (!b) return;
    b.hidden = !Cloud.on;
    b.innerHTML = '☁<span> ' + (CLOUD_LABEL[Cloud.status] || "") + "</span>";
    b.className = "cloud-badge " + Cloud.status;
    b.title = Cloud.status === "offline" ? "この端末には保存しています。つながったら自動で送ります。" : "学習記録はクラウドに保存され、PCとスマホで共有されます。";
  }

  /* 学習時間：画面を開いていて、3分以内に操作があったときだけ数える */
  function trackTime() {
    var last = Date.now(), STEP = 20;
    ["pointerdown", "keydown", "scroll", "touchstart"].forEach(function (e) { window.addEventListener(e, function () { last = Date.now(); }, { passive: true }); });
    setInterval(function () {
      if (document.hidden || Date.now() - last > 180000) return;
      Store.bump({ s: STEP }); Store.save(true);
    }, STEP * 1000);
  }

  /* ---------- 便利関数 ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function allLessons() {
    var list = [];
    (window.COURSE ? COURSE.chapters : []).forEach(function (ch) {
      ch.lessons.forEach(function (l) { list.push({ ch: ch, l: l }); });
    });
    return list;
  }
  function findLesson(id) {
    var all = allLessons();
    for (var i = 0; i < all.length; i++) if (all[i].l.id === id) return { idx: i, ch: all[i].ch, l: all[i].l, all: all };
    return null;
  }
  function chapterById(id) {
    var chs = window.COURSE ? COURSE.chapters : [];
    for (var i = 0; i < chs.length; i++) if (chs[i].id === id) return chs[i];
    return null;
  }
  /* 全体の進み具合（公開済み・予定のレッスン全部が分母） */
  function overallProgress() {
    var all = allLessons(), done = 0;
    all.forEach(function (x) { if (Store.isComplete(x.l.id)) done++; });
    return { done: done, total: all.length, pct: all.length ? Math.round(done * 100 / all.length) : 0 };
  }
  /* スクリプトを後から読み込む（file:// でも動く方法） */
  function loadScript(src, cb) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = function () { cb && cb(); };
    s.onerror = function () { console.warn("読み込み失敗:", src); cb && cb(); };
    document.body.appendChild(s);
  }
  function loadScripts(list, cb) {
    var i = 0;
    (function next() { if (i >= list.length) { cb && cb(); return; } loadScript(list[i++], next); })();
  }

  window.App = {
    root: ROOT, esc: esc, el: el, findLesson: findLesson, chapterById: chapterById,
    allLessons: allLessons, overallProgress: overallProgress, loadScripts: loadScripts
  };

  /* ---------- 2. 画面の枠を作る ---------- */
  function buildFrame() {
    var page = document.body.getAttribute("data-page") || "";
    var main = document.querySelector("main.content");
    if (!main) return;

    var header = el("header", { "class": "site-header" });
    header.innerHTML =
      '<button class="menu-btn" aria-label="メニューを開く" aria-expanded="false">≡</button>' +
      '<a class="logo" href="' + ROOT + 'index.html"><span class="logo-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><use href="#ic-logo"/></svg></span>' +
      '<span class="logo-text">CCNA やさしい図解ラボ<small>ネットワーク路線図で学ぶ</small></span></a>' +
      '<nav class="top-links">' +
        topLink("index.html", "ホーム", page === "home") +
        topLink("plan.html", "計画", page === "plan") +
        topLink("review.html", "復習", page === "review") +
        topLink("mock.html", "模試", page === "mock") +
        topLink("progress.html", "成績", page === "progress") +
        topLink("glossary.html", "用語集", page === "glossary") +
      "</nav>" +
      '<span class="cloud-badge" hidden></span>' +
      '<button type="button" class="fs-btn">あA</button>';

    var layout = el("div", { "class": "layout" });
    var side = el("aside", { "class": "sidebar", "aria-label": "目次" });
    side.innerHTML = sidebarHtml();
    var overlay = el("div", { "class": "overlay" });

    document.body.insertBefore(header, main);
    document.body.insertBefore(layout, main);
    layout.appendChild(side);
    layout.appendChild(main);
    document.body.appendChild(overlay);

    var footer = el("footer", { "class": "site-footer" },
      "個人学習用のオリジナル教材です。Cisco Systems, Inc. の公式教材ではありません。<br>Cisco、CCNA、Packet Tracer は Cisco Systems, Inc. の商標です。");
    main.appendChild(footer);

    var btn = header.querySelector(".menu-btn");
    function setNav(open) {
      document.body.classList.toggle("nav-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function () { setNav(!document.body.classList.contains("nav-open")); });
    overlay.addEventListener("click", function () { setNav(false); });

    var cur = side.querySelector("a.current");
    if (cur) setTimeout(function () { cur.scrollIntoView({ block: "center" }); side.scrollTop = Math.max(0, side.scrollTop); window.scrollTo(0, 0); }, 0);
  }
  function topLink(href, label, active) {
    return '<a href="' + ROOT + href + '"' + (active ? ' class="active"' : "") + ">" + label + "</a>";
  }
  function sidebarHtml() {
    var cur = document.body.getAttribute("data-lesson");
    var curCh = document.body.getAttribute("data-chapter");
    var p = overallProgress();
    var h = '<div class="side-links mobile-only">' +
      '<a href="' + ROOT + 'index.html">🏠 ホーム</a>' +
      '<a href="' + ROOT + 'plan.html">🗓️ 学習プラン</a>' +
      '<a href="' + ROOT + 'review.html">🔁 復習モード</a>' +
      '<a href="' + ROOT + 'mock.html">🎓 模擬試験</a>' +
      '<a href="' + ROOT + 'progress.html">📊 成績・苦手分野</a>' +
      '<a href="' + ROOT + 'glossary.html">📖 用語集</a></div>';
    h += '<div class="side-title">全体の進み具合 ' + p.done + " / " + p.total + "（" + p.pct + "%）</div>" +
      '<div class="progress thin" style="margin:0 8px 10px"><div style="width:' + p.pct + '%"></div></div>';
    h += '<div class="side-title">目次</div>';
    COURSE.chapters.forEach(function (ch) {
      var open = false;
      ch.lessons.forEach(function (l) { if (l.id === cur) open = true; });
      if (curCh === ch.id) open = true;
      h += "<details" + (open ? " open" : "") + ' style="--lc:' + (ch.color || "#999") + '"><summary><span class="line-badge">' + ch.no + "</span>" + esc(ch.title) + "</summary><ul class=\"side-lessons\">";
      ch.lessons.forEach(function (l) {
        var st = '<span class="station' + (Store.isComplete(l.id) ? " done" : "") + (l.file ? "" : " off") + '"></span>';
        if (l.file) {
          h += '<li><a href="' + ROOT + l.file + '"' + (l.id === cur ? ' class="current"' : "") + ">" + st + "<span>" + l.id + " " + esc(l.title) + "</span></a></li>";
        } else {
          h += '<li><span class="st">' + st + "<span>" + l.id + " " + esc(l.title) + "（準備中）</span></span></li>";
        }
      });
      if (ch.test) {
        var tst = '<span class="station' + (Store.isComplete(ch.id + "-test") ? " done" : "") + '"></span>';
        h += '<li><a href="' + ROOT + ch.test + '"' + (curCh === ch.id && document.body.getAttribute("data-page") === "test" ? ' class="current"' : "") +
          ">" + tst + "<span>📝 第" + ch.no + "章 章末テスト（終着駅）</span></a></li>";
      }
      h += "</ul></details>";
    });
    h += '<div class="side-title">ガイド</div><div class="side-links">' +
      '<a href="' + ROOT + 'guide/how-to-use.html">🔰 このサイトの使い方</a>' +
      '<a href="' + ROOT + 'guide/exam-v2.html">📋 CCNA v2.0の出題範囲</a>' +
      '<a href="' + ROOT + 'guide/packet-tracer.html">🧪 Packet Tracerの準備</a></div>';
    return h;
  }

  /* ---------- 3. 用語リンク ---------- */
  /* 本文の専門用語を自動でタップできるようにし、タップすると意味を表示します。
     スマホでは画面の下から説明が出てきます（ボトムシート）。 */
  var pop = null, backdrop = null;
  function closePop() {
    if (pop) { pop.remove(); pop = null; }
    if (backdrop) { backdrop.remove(); backdrop = null; }
  }
  function openTerm(id, anchor) {
    var G = window.GLOSSARY || {};
    var g = G[id];
    if (!g) return false;
    closePop();
    var mobile = window.matchMedia("(max-width: 700px)").matches;
    pop = el("div", { "class": "term-pop" + (mobile ? " sheet" : ""), role: "dialog", "aria-label": g.term + " の説明" });
    var refInfo = g.ref ? findLesson(g.ref) : null;
    pop.innerHTML =
      '<div class="tp-head"><span class="tp-title">' + esc(g.term) + "</span>" +
      (g.yomi ? '<span class="tp-yomi">読み：' + esc(g.yomi) + "</span>" : "") +
      (g.en ? '<span class="tp-en">' + esc(g.en) + "</span>" : "") + "</div>" +
      '<div class="tp-short"><span>ひとことで言うと</span>' + esc(g.short) + "</div>" +
      (g.desc ? '<div class="tp-desc">' + esc(g.desc) + "</div>" : "") +
      '<div class="tp-actions"><a class="btn small" href="' + ROOT + "glossary.html#t-" + id + '">📖 用語集で見る</a>' +
      (refInfo && refInfo.l.file && refInfo.l.id !== document.body.getAttribute("data-lesson")
        ? '<a class="btn small" href="' + ROOT + refInfo.l.file + '">初登場：' + esc(refInfo.l.id) + "</a>" : "") +
      '<button type="button" class="btn small primary tp-close">閉じる</button></div>';
    if (mobile) {
      backdrop = el("div", { "class": "term-backdrop" });
      backdrop.addEventListener("click", closePop);
      document.body.appendChild(backdrop);
    }
    document.body.appendChild(pop);
    if (!mobile && anchor) {
      var r = anchor.getBoundingClientRect();
      var left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 12);
      pop.style.left = Math.max(12, left) + "px";
      pop.style.top = (window.scrollY + r.bottom + 6) + "px";
    }
    pop.querySelector(".tp-close").addEventListener("click", closePop);
    pop.querySelector(".tp-close").focus({ preventScroll: true });
    return true;
  }
  function setupTerms() {
    var G = window.GLOSSARY || {};
    document.querySelectorAll("a.term").forEach(function (a) {
      var id = a.getAttribute("data-t");
      a.setAttribute("href", ROOT + "glossary.html#t-" + id);
      if (!G[id]) console.warn("用語集に未登録:", id);
    });
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest ? ev.target.closest("a.term") : null;
      if (a) {
        if (openTerm(a.getAttribute("data-t"), a)) { ev.preventDefault(); ev.stopPropagation(); }
        return;
      }
      if (pop && !pop.contains(ev.target)) closePop();
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closePop(); });
  }

  /* 自動リンク：本文にある用語（用語集の alias）を探して、タップできるようにする */
  var aliasList = null;
  var SKIP = "a, code, pre, script, style, svg, button, input, textarea, label, h1, .cli-term, .cli-task, .term-pop, .lesson-meta, .st-sign, .tabs, .vocab, .toc, .hitokoto dt, .no-auto, .q-pre, .stamp, .talk-name, .anim-head, .q-head, .pager, .site-footer, .box-label, .site-header, .sidebar, .gl-item, .tip-card, .q-choices";
  var BLOCK = "p, li, td, th, dd, figcaption, .anim-caption, .q-text, .q-feedback > div, .cli-explain, .t-hint, .why";
  function buildAliases() {
    var G = window.GLOSSARY || {}, list = [];
    for (var id in G) if (G.hasOwnProperty(id) && !G[id].noauto) {
      (G[id].alias || []).forEach(function (w) { if (w && w.length >= 2) list.push({ w: w, id: id }); });
    }
    list.sort(function (a, b) { return b.w.length - a.w.length; });
    return list;
  }
  function isAsciiWord(c) { return !!c && /[A-Za-z0-9]/.test(c); }
  function autoLink(root) {
    if (!window.GLOSSARY || !root) return;
    if (!aliasList) aliasList = buildAliases();
    if (!aliasList.length) return;
    var pattern = new RegExp(aliasList.map(function (x) { return x.w.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"); }).join("|"), "g");
    var byWord = {};
    aliasList.forEach(function (x) { if (!byWord[x.w]) byWord[x.w] = x.id; });
    var curLesson = document.body.getAttribute("data-lesson");
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim()) continue;
      var p = n.parentElement;
      if (!p || p.closest(SKIP)) continue;
      nodes.push(n);
    }
    nodes.forEach(function (node) {
      var block = node.parentElement.closest(BLOCK) || node.parentElement;
      if (!block._linked) {
        block._linked = {};
        block.querySelectorAll("a.term").forEach(function (a) { block._linked[a.getAttribute("data-t")] = 1; });
      }
      var text = node.nodeValue, last = 0, frag = null, m;
      pattern.lastIndex = 0;
      while ((m = pattern.exec(text))) {
        var w = m[0], id = byWord[w];
        var before = text.charAt(m.index - 1), after = text.charAt(m.index + w.length);
        if (/^[A-Za-z0-9]/.test(w) && (isAsciiWord(before) || isAsciiWord(after) || after === "-")) continue;
        var inBold = /^(B|STRONG)$/.test(node.parentElement.tagName);
        if (block._linked[id] && !inBold) continue;   // 太字の言葉は何度でもリンクする
        block._linked[id] = 1;
        frag = frag || document.createDocumentFragment();
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var a = document.createElement("a");
        a.className = "term auto";
        a.setAttribute("data-t", id);
        a.setAttribute("href", ROOT + "glossary.html#t-" + id);
        a.textContent = w;
        frag.appendChild(a);
        last = m.index + w.length;
      }
      if (frag) {
        frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      }
    });
  }
  App.autoLink = autoLink;
  App.openTerm = openTerm;

  /* ---------- 初心者向けの補助：言葉の予習・ページの流れ・読み進みバー・使い方のコツ ---------- */
  function setupLessonHelpers() {
    var lid = document.body.getAttribute("data-lesson");
    var main = document.querySelector("main .content-inner");
    if (!lid || !main) return;
    var G = window.GLOSSARY || {};
    var anchor = main.querySelector(".talk") || main.querySelector(".goals");

    /* このページの流れ（目次） */
    var hs = Array.prototype.filter.call(main.querySelectorAll("h2"), function (h) {
      return !h.closest(".goals") && !h.closest(".card");
    });
    if (hs.length && anchor) {
      var toc = el("details", { "class": "toc" });
      var h = "<summary>🗺️ このページの流れ（全" + hs.length + "項目）</summary><ol>";
      hs.forEach(function (x, i) {
        if (!x.id) x.id = "sec-" + (i + 1);
        h += '<li><a href="#' + x.id + '">' + esc(x.textContent) + "</a></li>";
      });
      toc.innerHTML = h + "</ol>";
      anchor.parentNode.insertBefore(toc, anchor.nextSibling);
    }

    /* このレッスンで出てくる新しい言葉 */
    var ids = [];
    for (var id in G) if (G.hasOwnProperty(id) && G[id].ref === lid) ids.push(id);
    if (ids.length && anchor) {
      var v = el("details", { "class": "vocab", open: "" });
      v.innerHTML = "<summary>🔤 このレッスンで出てくる新しい言葉（" + ids.length + "語）</summary>" +
        '<p class="vocab-note">タップすると意味が出ます。先にざっと眺めておくと、本文がぐっと読みやすくなります。</p><div class="vocab-chips">' +
        ids.map(function (i) { return '<a class="term chip" data-t="' + i + '" href="' + ROOT + "glossary.html#t-" + i + '">' + esc(G[i].term) + "</a>"; }).join("") +
        "</div>";
      anchor.parentNode.insertBefore(v, anchor.nextSibling);
    }

    /* 使い方のコツ（はじめの数回だけ表示） */
    var seen = 0;
    try { seen = Number(localStorage.getItem("ccna-tip-seen") || 0); } catch (e) {}
    if (seen < 1) {
      var tip = el("div", { "class": "tip-card" });
      tip.innerHTML = "<b>📌 このサイトの使い方のコツ</b><ul>" +
        '<li><span class="demo-term">点線の下線</span>がある言葉は、<b>タップすると意味</b>が出ます。わからない言葉は気軽にタップしましょう。</li>' +
        "<li>🎬 の図は「▶ 再生」で動きます。「進む ▶」で1歩ずつ、自分のペースで見られます。</li>" +
        "<li>右上の「<b>あA</b>」で文字の大きさを変えられます。</li></ul>" +
        '<button type="button" class="btn small">わかった（次から表示しない）</button>';
      tip.querySelector("button").addEventListener("click", function () {
        try { localStorage.setItem("ccna-tip-seen", "1"); } catch (e) {}
        tip.remove();
      });
      var goals = main.querySelector(".goals");
      if (goals) goals.parentNode.insertBefore(tip, goals);
    }

    /* 読み進みバー */
    var bar = el("div", { "class": "read-bar", "aria-hidden": "true" }, "<div></div>");
    document.body.appendChild(bar);
    var inner = bar.firstChild;
    var update = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      inner.style.width = (max > 0 ? Math.min(100, Math.round(window.scrollY * 100 / max)) : 0) + "%";
    };
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* ---------- 文字サイズ（小・中・大） ---------- */
  var FS = ["s", "m", "l"], FS_LABEL = { s: "小", m: "中", l: "大" };
  function getFs() { try { return localStorage.getItem("ccna-fs") || "m"; } catch (e) { return "m"; } }
  function applyFs(v) {
    document.documentElement.classList.remove("fs-s", "fs-m", "fs-l");
    document.documentElement.classList.add("fs-" + v);
  }
  applyFs(getFs());
  function setupFontButton() {
    var btn = document.querySelector(".fs-btn");
    if (!btn) return;
    var show = function () { btn.innerHTML = 'あA<small>' + FS_LABEL[getFs()] + "</small>"; btn.setAttribute("aria-label", "文字の大きさ：" + FS_LABEL[getFs()] + "（押すと切り替え）"); };
    show();
    btn.addEventListener("click", function () {
      var v = FS[(FS.indexOf(getFs()) + 1) % FS.length];
      try { localStorage.setItem("ccna-fs", v); } catch (e) {}
      applyFs(v); show();
    });
  }

  /* ---------- 4. レッスン完了・前後リンク ---------- */
  function setupLessonEnd() {
    var id = document.body.getAttribute("data-lesson");
    if (!id) return;
    Store.setLast(id);
    var info = findLesson(id);

    var box = document.getElementById("lesson-complete");
    if (box) {
      box.className = "card complete-box";
      var justDone = false;
      var render = function () {
        var done = Store.isComplete(id);
        box.innerHTML = done
          ? stampHtml(id, info ? info.l.title : "", Store.load().completed[id], justDone) +
            '<p class="done-msg">' + (justDone ? "到着！ 駅スタンプを押しました。" : "このレッスンは完了しています") + '</p><button class="btn small" type="button">未完了に戻す</button>'
          : "<p>読み終えて、クイズも解いたら押しましょう。<br>完了すると<b>駅スタンプ</b>がもらえます。</p><button class=\"btn primary\" type=\"button\">✓ このレッスンを完了にする</button>";
        box.querySelector("button").addEventListener("click", function () {
          Store.setComplete(id, !done);
          justDone = !done;
          render();
          var side = document.querySelector(".sidebar");
          if (side) side.innerHTML = sidebarHtml();
        });
      };
      render();
      document.addEventListener("store:remote", render);
    }

    var pager = document.getElementById("pager");
    if (pager && info) {
      var prev = info.all[info.idx - 1], next = info.all[info.idx + 1];
      var h = "";
      if (prev && prev.l.file) h += '<a class="prev" href="' + ROOT + prev.l.file + '"><small>← 前のレッスン</small>' + prev.l.id + " " + esc(prev.l.title) + "</a>";
      else h += "<span></span>";
      if (next && next.ch === info.ch && next.l.file) {
        h += '<a class="next" href="' + ROOT + next.l.file + '"><small>次のレッスン →</small>' + next.l.id + " " + esc(next.l.title) + "</a>";
      } else if (info.ch.test) {
        h += '<a class="next" href="' + ROOT + info.ch.test + '"><small>次へ →</small>📝 第' + info.ch.no + "章 章末テスト</a>";
      } else {
        h += '<a class="next" href="' + ROOT + 'mock.html"><small>次へ →</small>🎓 模擬試験で総仕上げ</a>';
      }
      pager.className = "pager";
      pager.innerHTML = h;
    }
  }

  /* 駅スタンプのHTML */
  function stampHtml(id, title, time, pop) {
    var d = time ? new Date(time) : new Date();
    var date = d.getFullYear() + "." + (d.getMonth() + 1) + "." + d.getDate();
    return '<div class="stamp' + (pop ? " pop" : "") + '"><div><div class="s-top">CCNA 駅</div><div class="s-no">' + esc(id) +
      '</div><div class="s-title">' + esc(title) + '</div><div class="s-date">' + date + "</div></div></div>";
  }
  App.stampHtml = stampHtml;

  /* 路線カラー・駅ナンバリング看板・パケ丸の吹き出し */
  function decorate() {
    var lid = document.body.getAttribute("data-lesson");
    var chId = document.body.getAttribute("data-chapter");
    var info = lid ? findLesson(lid) : null;
    var ch = info ? info.ch : chapterById(chId);
    if (ch && ch.color) document.body.style.setProperty("--line-color", ch.color);
    if (info) {
      var h1 = document.querySelector("main h1");
      if (h1 && !h1.parentNode.classList.contains("lesson-hero")) {
        var parts = lid.split("-");
        var hero = el("div", { "class": "lesson-hero" });
        hero.innerHTML = '<div class="st-sign" aria-hidden="true"><div><b>' + ch.no + "章</b><span>" + ("0" + parts[1]).slice(-2) + "</span></div></div>";
        h1.parentNode.insertBefore(hero, h1);
        hero.appendChild(h1);
      }
    }
    document.querySelectorAll(".talk").forEach(function (t) {
      if (t.querySelector(".talk-body")) return;
      var body = el("div", { "class": "talk-body" });
      body.innerHTML = '<div class="talk-name">パケ丸</div>';
      while (t.firstChild) body.appendChild(t.firstChild);
      t.appendChild(el("div", { "class": "talk-icon", "aria-hidden": "true" }, '<svg viewBox="0 0 64 64"><use href="#ic-mascot"/></svg>'));
      t.appendChild(body);
    });
  }

  /* ---------- 5. 小さな部品 ---------- */
  function setupTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (wrap) {
      var btns = wrap.querySelectorAll(".tabs button");
      var panels = wrap.querySelectorAll(".tab-panel");
      btns.forEach(function (b, i) {
        b.addEventListener("click", function () {
          btns.forEach(function (x) { x.classList.remove("on"); });
          panels.forEach(function (x) { x.classList.remove("on"); });
          b.classList.add("on");
          if (panels[i]) panels[i].classList.add("on");
        });
      });
    });
  }

  /* クイズデータを読み込んでから描画する */
  function setupQuizzes() {
    var boxes = document.querySelectorAll(".quiz[data-set]");
    if (!boxes.length) return;
    var chId = document.body.getAttribute("data-chapter");
    if (!chId) {
      var info = findLesson(document.body.getAttribute("data-lesson"));
      if (info) chId = info.ch.id;
    }
    var ch = chapterById(chId);
    if (!ch || !ch.quizFile) return;
    loadScripts([ROOT + ch.quizFile], function () {
      boxes.forEach(function (b) { if (window.Quiz) Quiz.mountSet(b, b.getAttribute("data-set")); });
    });
  }


  /* ---------- Packet Tracer 演習：コピーボタンと確認チェック ---------- */
  function setupPT() {
    document.querySelectorAll(".pt-code").forEach(function (box) {
      var head = box.querySelector(".pt-dev");
      if (!head || head.querySelector("button")) return;
      var btn = document.createElement("button");
      btn.type = "button"; btn.textContent = "📋 コピー";
      btn.setAttribute("aria-label", "コマンドをまとめてコピー");
      btn.addEventListener("click", function () {
        var lines = [];
        box.querySelectorAll(".pt-line > code").forEach(function (c) {
          var t = c.cloneNode(true);
          t.querySelectorAll(".pr").forEach(function (x) { x.remove(); });
          lines.push(t.textContent.trim());
        });
        var text = lines.join("\n") + "\n";
        var done = function () { btn.textContent = "✓ コピーしました"; setTimeout(function () { btn.textContent = "📋 コピー"; }, 1800); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
        function fallback() {
          var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select();
          try { document.execCommand("copy"); done(); } catch (e) { btn.textContent = "コピーできませんでした"; }
          ta.remove();
        }
      });
      head.appendChild(btn);
    });
    var lessonId = document.body.getAttribute("data-lesson") || location.pathname.split("/").slice(-2).join("/");
    var key = "ccna-study-ptcheck-" + lessonId;
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) { saved = {}; }
    document.querySelectorAll(".pt-check").forEach(function (ul, gi) {
      ul.querySelectorAll("li").forEach(function (li, i) {
        var id = gi + "-" + i;
        var cb = document.createElement("input"); cb.type = "checkbox";
        cb.setAttribute("aria-label", "確認できたらチェック");
        cb.checked = !!saved[id]; li.classList.toggle("done", cb.checked);
        cb.addEventListener("change", function () {
          saved[id] = cb.checked; li.classList.toggle("done", cb.checked);
          try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {}
        });
        li.insertBefore(cb, li.firstChild);
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var help = document.getElementById("open-help");
    if (help) help.remove();   // 正しく読み込めたので「開き方の案内」を消す
    Store.load();
    decorate();
    buildFrame();
    setupFontButton();
    setupTerms();
    setupLessonHelpers();
    autoLink(document.querySelector("main"));
    setupLessonEnd();
    setupTabs();
    setupPT();
    setupQuizzes();
    showCloud();
    document.addEventListener("store:remote", function () {
      var side = document.querySelector(".sidebar");
      if (side && !document.body.classList.contains("nav-open")) { var y = side.scrollTop; side.innerHTML = sidebarHtml(); side.scrollTop = y; }
    });
    document.dispatchEvent(new Event("app:ready"));
    Cloud.start();
    trackTime();
  });
})();
