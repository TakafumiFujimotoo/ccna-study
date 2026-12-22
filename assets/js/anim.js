/* =========================================================
   anim.js  「再生」ボタンで一歩ずつ動く図解アニメーション
   ---------------------------------------------------------
   使い方（各レッスンのHTMLの下の方に書きます）：
     Anim.mount("anim-encap", {
       init:  { pkt: { x: 0, y: 0, show: false } },     // 最初の状態
       steps: [
         { cap: "説明文", set: { pkt: { show: true } } },  // 1歩目
         { cap: "説明文", set: { pkt: { x: 120 } } }       // 2歩目 …
       ]
     });
   - SVGの中で動かしたい部品は <g id="..." class="a-el"> にします。
   - x, y は「最初の位置からどれだけ動かすか」です。
   - show: false で隠す、hl: true で点滅、text: "…" で文字の差し替え。
   ========================================================= */
(function () {
  "use strict";
  var ic = function (n) { return Zupen.icon(n); };

  function mount(id, cfg) {
    var wrap = typeof id === "string" ? document.getElementById(id) : id;
    if (!wrap) return;
    var svg = wrap.querySelector("svg");
    var steps = cfg.steps || [];
    var cur = 0, timer = null;

    /* 操作部品を作る */
    var cap = document.createElement("div");
    cap.className = "anim-caption";
    cap.setAttribute("aria-live", "polite");
    var ctr = document.createElement("div");
    ctr.className = "anim-controls";
    ctr.innerHTML =
      '<button type="button" class="btn small" data-a="first" title="最初から">' + ic("first") + '最初</button>' +
      '<button type="button" class="btn small" data-a="prev" title="1歩戻る">' + ic("prev") + '戻る</button>' +
      '<button type="button" class="btn small primary" data-a="play">' + ic("play") + '再生</button>' +
      '<button type="button" class="btn small" data-a="next" title="1歩進む">進む' + ic("next") + '</button>' +
      '<span class="dots">' + steps.map(function () { return "<i></i>"; }).join("") + "</span>";
    wrap.appendChild(cap);
    wrap.appendChild(ctr);
    var playBtn = ctr.querySelector('[data-a="play"]');
    var dots = ctr.querySelectorAll(".dots i");

    /* i 歩目までの状態を計算して反映 */
    function stateAt(i) {
      var st = {};
      function merge(src) {
        if (!src) return;
        for (var k in src) if (src.hasOwnProperty(k)) {
          st[k] = st[k] || {};
          for (var p in src[k]) if (src[k].hasOwnProperty(p)) st[k][p] = src[k][p];
        }
      }
      merge(cfg.init);
      for (var s = 0; s <= i; s++) merge(steps[s] && steps[s].set);
      return st;
    }
    function apply(i, instant) {
      var st = stateAt(i);
      for (var k in st) if (st.hasOwnProperty(k)) {
        var e = svg.getElementById ? svg.getElementById(k) : document.getElementById(k);
        if (!e) { console.warn("アニメ部品が見つかりません:", k); continue; }
        var s = st[k];
        e.classList.add("a-el");
        if (instant) e.classList.add("a-fast");
        e.style.transform = "translate(" + (s.x || 0) + "px," + (s.y || 0) + "px)";
        e.classList.toggle("a-hide", s.show === false);
        e.classList.toggle("hl-blink", !!s.hl);
        if (s.text != null) {
          var t = e.tagName.toLowerCase() === "text" ? e : e.querySelector("text.a-text") || e.querySelector("text");
          if (t) t.textContent = s.text;
        }
        if (s.fill) {
          var r = e.querySelector(".a-fill") || e;
          r.setAttribute("fill", s.fill);
        }
        if (instant) (function (el) { setTimeout(function () { el.classList.remove("a-fast"); }, 50); })(e);
      }
      var c = steps[i] ? steps[i].cap : "";
      cap.innerHTML = '<span class="step-no">' + (i + 1) + " / " + steps.length + "</span>" + c;
      if (window.App && App.autoLink) App.autoLink(cap);
      dots.forEach(function (d, j) { d.classList.toggle("on", j <= i); });
      ctr.querySelector('[data-a="prev"]').disabled = i === 0;
      ctr.querySelector('[data-a="next"]').disabled = i >= steps.length - 1;
    }
    function stop() {
      if (timer) { clearTimeout(timer); timer = null; }
      playBtn.innerHTML = cur >= steps.length - 1 ? ic("first") + "もう一度" : ic("play") + "再生";
    }
    function go(i, instant) { cur = Math.max(0, Math.min(steps.length - 1, i)); apply(cur, instant); }
    function play() {
      if (cur >= steps.length - 1) { go(0, true); }
      playBtn.innerHTML = ic("pause") + "止める";
      var tick = function () {
        if (cur >= steps.length - 1) { stop(); return; }
        go(cur + 1);
        timer = setTimeout(tick, (steps[cur] && steps[cur].wait) || cfg.wait || 2800);
      };
      timer = setTimeout(tick, cur === 0 ? 900 : 300);
    }
    ctr.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "play") { if (timer) stop(); else play(); return; }
      stop();
      if (a === "first") go(0, true);
      if (a === "prev") go(cur - 1, true);
      if (a === "next") go(cur + 1);
      stop();
    });
    go(0, true);
    stop();
  }

  window.Anim = { mount: mount };
})();
