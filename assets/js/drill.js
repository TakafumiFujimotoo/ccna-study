/* =========================================================
   drill.js  計算ドリル（毎回ちがう問題が自動で出る練習装置）
   ---------------------------------------------------------
   HTMLに <div class="drill" data-mode="subnet"></div> と書くと動きます。
   mode の種類：
     bits      … 8つのビットをON/OFFして10進数を体験（練習用のおもちゃ）
     bin2dec   … 2進数 → 10進数
     dec2bin   … 10進数 → 2進数
     mask      … プレフィックス長 ⇔ サブネットマスク
     subnet    … IPアドレス/プレフィックスから、ネットワーク・ブロードキャスト・範囲・台数を求める
     hosts     … 必要な台数から、最適なプレフィックス長を求める
     v6short   … IPv6アドレスを最も短く省略する
     eui64     … MACアドレスから修正EUI-64のインターフェースIDを作る
   ========================================================= */
(function () {
  "use strict";
  var esc = function (s) { return window.App ? App.esc(s) : String(s); };
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[rnd(0, arr.length - 1)]; }
  function bin8(n) { return ("00000000" + n.toString(2)).slice(-8); }
  function ipToInt(a) { return ((a[0] << 24) >>> 0) + (a[1] << 16) + (a[2] << 8) + a[3]; }
  function intToIp(n) { return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join("."); }
  function maskInt(p) { return p === 0 ? 0 : ((0xffffffff << (32 - p)) >>> 0); }
  function norm(s) { return String(s).trim().toLowerCase().replace(/\s+/g, "").replace(/[．。]/g, ".").replace(/[：]/g, ":").replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xfee0); }); }

  function record(mode, ok) {
    if (!window.Store) return;
    var d = Store.load();
    d.drill = d.drill || {};
    var r = d.drill[mode] || { a: 0, c: 0 };
    r.a++; if (ok) r.c++;
    d.drill[mode] = r;
    Store.bump({ dr: 1 });
    Store.save();
  }

  /* ---------- 問題の作り方（mode ごと） ---------- */
  var MAKERS = {
    bin2dec: function () {
      var n = rnd(1, 255);
      return { title: "2進数を10進数に直してください",
        show: '<span class="dr-big">' + bin8(n).replace(/(\d{4})(\d{4})/, "$1 $2") + "</span>",
        fields: [{ label: "10進数", ans: [String(n)] }],
        explain: "ビットが1の位置の重みを足します：" + bin8(n).split("").map(function (b, i) { return b === "1" ? (128 >> i) : null; }).filter(function (x) { return x !== null; }).join(" ＋ ") + " ＝ <b>" + n + "</b>" };
    },
    dec2bin: function () {
      var n = rnd(1, 255), steps = [], rest = n;
      [128, 64, 32, 16, 8, 4, 2, 1].forEach(function (w) { if (rest >= w) { steps.push(w + "（使う→1）"); rest -= w; } else steps.push(w + "（使わない→0）"); });
      return { title: "10進数を8ビットの2進数に直してください",
        show: '<span class="dr-big">' + n + "</span>",
        fields: [{ label: "2進数（8桁）", ans: [bin8(n)], ph: "例：01010101" }],
        explain: "大きい重みから順に「引けるなら1、引けないなら0」：" + steps.join("、") + " → <b>" + bin8(n) + "</b>" };
    },
    mask: function () {
      var p = rnd(8, 30), m = intToIp(maskInt(p));
      if (Math.random() < 0.5) {
        return { title: "プレフィックス長をサブネットマスク（10進数）に直してください",
          show: '<span class="dr-big">/' + p + "</span>",
          fields: [{ label: "サブネットマスク", ans: [m], ph: "例：255.255.255.0" }],
          explain: "左から" + p + "個の1を並べます：" + maskInt(p).toString(2).replace(/(\d{8})(?=\d)/g, "$1.") + " → <b>" + m + "</b>" };
      }
      return { title: "サブネットマスクをプレフィックス長に直してください",
        show: '<span class="dr-big">' + m + "</span>",
        fields: [{ label: "プレフィックス長", ans: ["/" + p, String(p)], ph: "例：/24" }],
        explain: "1の数を数えます（255＝8個、254＝7個、252＝6個、248＝5個、240＝4個、224＝3個、192＝2個、128＝1個）→ <b>/" + p + "</b>" };
    },
    subnet: function () {
      var p = pick([20, 21, 22, 23, 24, 25, 26, 26, 27, 27, 28, 28, 29, 30]);
      var first = pick([10, 172, 192]);
      var a = first === 10 ? [10, rnd(0, 255), rnd(0, 255), rnd(1, 254)] : first === 172 ? [172, rnd(16, 31), rnd(0, 255), rnd(1, 254)] : [192, 168, rnd(0, 255), rnd(1, 254)];
      var ip = ipToInt(a), mk = maskInt(p), net = (ip & mk) >>> 0, bc = (net | (~mk >>> 0)) >>> 0;
      if (ip === net || ip === bc) return MAKERS.subnet();
      var hosts = Math.pow(2, 32 - p) - 2;
      var oct = p <= 8 ? 0 : p <= 16 ? 1 : p <= 24 ? 2 : 3;
      var maskOct = (mk >>> (24 - oct * 8)) & 255, block = 256 - maskOct;
      return { title: "次のIPアドレスが属するサブネットについて答えてください",
        show: '<span class="dr-big">' + intToIp(ip) + "/" + p + "</span>",
        fields: [
          { label: "ネットワークアドレス", ans: [intToIp(net)] },
          { label: "ブロードキャストアドレス", ans: [intToIp(bc)] },
          { label: "最初のホスト", ans: [intToIp(net + 1)] },
          { label: "最後のホスト", ans: [intToIp(bc - 1)] },
          { label: "使えるホストの数", ans: [String(hosts)] }
        ],
        explain: "① /" + p + " のマスクは " + intToIp(mk) + "。区切りが入るのは第" + (oct + 1) + "オクテット。<br>" +
          "② <b>ブロックサイズ（魔法の数）</b>＝256−" + maskOct + "＝<b>" + block + "</b>。第" + (oct + 1) + "オクテットは 0, " + block + ", " + (block * 2) + "… と " + block + " ずつ区切られます。<br>" +
          "③ " + a[oct] + " を含む区切りは <b>" + ((net >>> (24 - oct * 8)) & 255) + "〜" + ((bc >>> (24 - oct * 8)) & 255) + "</b> → ネットワーク " + intToIp(net) + "、ブロードキャスト " + intToIp(bc) + "。<br>" +
          "④ ホストはその間：" + intToIp(net + 1) + " 〜 " + intToIp(bc - 1) + "。台数は 2<sup>" + (32 - p) + "</sup>−2＝<b>" + hosts + "</b>。" };
    },
    hosts: function () {
      var need = pick([5, 10, 14, 20, 25, 30, 45, 50, 60, 62, 70, 100, 120, 126, 200, 250, 300, 500, 1000]);
      var hb = 2; while (Math.pow(2, hb) - 2 < need) hb++;
      var p = 32 - hb;
      return { title: "1つのサブネットに、ホストが " + need + " 台必要です。むだが最も少ないプレフィックス長は？",
        show: '<span class="dr-big">' + need + " 台</span>",
        fields: [{ label: "プレフィックス長", ans: ["/" + p, String(p)], ph: "例：/26" }],
        explain: "ホスト部のビット数 h は「2<sup>h</sup>−2 ≧ " + need + "」となる最小の値。h＝" + (hb - 1) + " だと " + (Math.pow(2, hb - 1) - 2) + " 台で足りず、h＝" + hb + " なら " + (Math.pow(2, hb) - 2) + " 台。→ 32−" + hb + "＝<b>/" + p + "</b>" };
    },
    v6short: function () {
      var g = [];
      var pre = pick(["2001:0db8", "2001:0db8", "fd00:0012", "fe80:0000"]).split(":");
      g = pre.slice();
      for (var i = 2; i < 8; i++) g.push(Math.random() < 0.45 ? "0000" : ("000" + rnd(1, 0xfff).toString(16)).slice(-4));
      if (Math.random() < 0.5) { var s = rnd(2, 5); for (var j = s; j < s + rnd(2, 3) && j < 8; j++) g[j] = "0000"; }
      var full = g.join(":");
      var ans = shortV6(g);
      return { title: "次のIPv6アドレスを、ルールどおり最も短く省略してください",
        show: '<span class="dr-big dr-v6">' + full + "</span>",
        fields: [{ label: "省略形", ans: [ans], ph: "例：2001:db8::1" }],
        explain: "① 各グループの先頭の0を消す：" + g.map(function (x) { return x.replace(/^0+(?=.)/, ""); }).join(":") + "<br>② 0だけのグループが<b>2つ以上</b>続く一番長い部分を「::」にする（1か所だけ。同じ長さなら左側）→ <b>" + ans + "</b>" };
    },
    eui64: function () {
      var mac = [], i;
      for (i = 0; i < 6; i++) mac.push(rnd(0, 255));
      mac[0] = mac[0] & 0xfc; // ユニキャスト・グローバル
      var hx = mac.map(function (b) { return ("0" + b.toString(16)).slice(-2); });
      var flipped = ("0" + (mac[0] ^ 2).toString(16)).slice(-2);
      var id = [flipped + hx[1], hx[2] + "ff", "fe" + hx[3], hx[4] + hx[5]].map(function (x) { return x.replace(/^0+(?=.)/, ""); }).join(":");
      return { title: "MACアドレスから、修正EUI-64のインターフェースID（後ろ64ビット）を作ってください",
        show: '<span class="dr-big dr-v6">' + hx.join("") .replace(/(.{4})(?=.)/g, "$1.") + "</span>",
        fields: [{ label: "インターフェースID", ans: [id], ph: "例：21a:2bff:fe3c:4d5e" }],
        explain: "① 真ん中で分ける：" + hx.slice(0, 3).join("") + " | " + hx.slice(3).join("") + "<br>② 間に <b>FFFE</b> を入れる：" + hx.slice(0, 3).join("") + "fffe" + hx.slice(3).join("") +
          "<br>③ 先頭バイト " + hx[0] + " の<b>左から7ビット目を反転</b>（" + bin8(mac[0]) + " → " + bin8(mac[0] ^ 2) + "）＝ " + flipped +
          "<br>④ 4桁ずつ区切って先頭の0を省く → <b>" + id + "</b>" };
    }
  };
  function shortV6(g) {
    var h = g.map(function (x) { return x.replace(/^0+(?=.)/, ""); });
    var best = -1, bl = 0, i = 0;
    while (i < 8) {
      if (h[i] === "0") { var j = i; while (j < 8 && h[j] === "0") j++; if (j - i > bl) { best = i; bl = j - i; } i = j; } else i++;
    }
    if (bl < 2) return h.join(":");
    var left = h.slice(0, best).join(":"), right = h.slice(best + bl).join(":");
    return left + "::" + right;
  }
  window.Drill = { shortV6: shortV6 };

  /* ---------- ビットのおもちゃ ---------- */
  function mountBits(box) {
    var on = [0, 0, 0, 0, 0, 0, 0, 0];
    box.innerHTML = '<div class="dr-head">🔢 ビットをタップしてON/OFF</div><div class="bits"></div><div class="bits-sum"></div>' +
      '<div class="btn-row" style="justify-content:center"><button type="button" class="btn small" data-b="all">全部ON</button><button type="button" class="btn small" data-b="clear">全部OFF</button><button type="button" class="btn small" data-b="rand">お題を出す</button></div><div class="bits-goal"></div>';
    var wrap = box.querySelector(".bits"), sum = box.querySelector(".bits-sum"), goalBox = box.querySelector(".bits-goal"), goal = null;
    [128, 64, 32, 16, 8, 4, 2, 1].forEach(function (w, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "bit";
      b.innerHTML = '<span class="bit-v">0</span><span class="bit-w">' + w + "</span>";
      b.addEventListener("click", function () { on[i] = on[i] ? 0 : 1; draw(); });
      wrap.appendChild(b);
    });
    function draw() {
      var total = 0;
      wrap.querySelectorAll(".bit").forEach(function (b, i) {
        b.classList.toggle("on", !!on[i]); b.querySelector(".bit-v").textContent = on[i];
        if (on[i]) total += 128 >> i;
      });
      sum.innerHTML = "2進数 <b>" + on.join("") + "</b> ＝ 10進数 <b class=\"dr-big\">" + total + "</b>";
      if (goal !== null) goalBox.innerHTML = total === goal ? "🎉 正解！ " + goal + " ＝ " + bin8(goal) : "お題：<b>" + goal + "</b> になるようにビットをONにしてみよう";
    }
    box.querySelector(".btn-row").addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t) return;
      var k = t.getAttribute("data-b");
      if (k === "all") on = [1, 1, 1, 1, 1, 1, 1, 1];
      if (k === "clear") on = [0, 0, 0, 0, 0, 0, 0, 0];
      if (k === "rand") { goal = rnd(1, 255); on = [0, 0, 0, 0, 0, 0, 0, 0]; }
      draw();
    });
    draw();
  }

  /* ---------- 通常のドリル ---------- */
  function mount(box) {
    var mode = box.getAttribute("data-mode");
    if (mode === "bits") return mountBits(box);
    var maker = MAKERS[mode]; if (!maker) return;
    var label = box.getAttribute("data-title") || "計算ドリル";
    var stat = { a: 0, c: 0 };
    function next() {
      var pr = maker();
      var h = '<div class="dr-head">✏️ ' + esc(label) + '<span class="dr-stat"></span></div>' +
        '<div class="dr-q">' + pr.title + '</div><div class="dr-show">' + pr.show + "</div><div class=\"dr-fields\">";
      pr.fields.forEach(function (f, i) {
        h += '<label class="dr-field"><span>' + f.label + '</span><input type="text" inputmode="' + (mode === "v6short" || mode === "eui64" ? "text" : "decimal") +
          '" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(f.ph || "") + '" data-i="' + i + '"><em class="dr-mark"></em></label>';
      });
      h += '</div><div class="btn-row"><button type="button" class="btn primary dr-check">答え合わせ</button><button type="button" class="btn dr-next">次の問題 →</button><button type="button" class="btn small dr-show-ans">答えを見る</button></div><div class="dr-explain"></div>';
      box.innerHTML = h;
      var st = box.querySelector(".dr-stat");
      st.textContent = stat.a ? "　" + stat.c + " / " + stat.a + " 問正解" : "";
      var inputs = box.querySelectorAll("input");
      inputs.forEach(function (inp, i) {
        inp.addEventListener("keydown", function (e) {
          if (e.key === "Enter") { e.preventDefault(); if (inputs[i + 1]) inputs[i + 1].focus(); else box.querySelector(".dr-check").click(); }
        });
      });
      var checked = false;
      function check(reveal) {
        var all = true;
        pr.fields.forEach(function (f, i) {
          var v = norm(inputs[i].value), ok = f.ans.some(function (a) { return norm(a) === v; });
          if (reveal && !ok) inputs[i].value = f.ans[0];
          var mk = inputs[i].parentNode.querySelector(".dr-mark");
          mk.textContent = reveal && !ok ? "→ 答え" : ok ? "⭕" : "❌";
          mk.className = "dr-mark " + (ok ? "ok" : "ng");
          if (!ok) all = false;
        });
        var ex = box.querySelector(".dr-explain");
        ex.className = "dr-explain show " + (all ? "ok" : "ng");
        ex.innerHTML = "<b>" + (all ? "⭕ 正解！" : reveal ? "👀 答えと解き方" : "❌ おしい！ ×の欄を見直してみよう（解き方は下）") + "</b><div>" + pr.explain + "</div>";
        if (!checked) { checked = true; stat.a++; if (all && !reveal) stat.c++; record(mode, all && !reveal); st.textContent = "　" + stat.c + " / " + stat.a + " 問正解"; }
      }
      box.querySelector(".dr-check").addEventListener("click", function () { check(false); });
      box.querySelector(".dr-show-ans").addEventListener("click", function () { check(true); });
      box.querySelector(".dr-next").addEventListener("click", function () { next(); box.querySelector("input").focus({ preventScroll: true }); });
    }
    next();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".drill[data-mode]").forEach(mount);
  });
})();
