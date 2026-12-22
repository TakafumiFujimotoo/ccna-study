/* =========================================================
   cli.js  簡易CLIシミュレーター
   ---------------------------------------------------------
   本物の機器のように「正しいコマンドを入れると次に進む」練習装置です。
   使い方：
     CLI.mount("cli-basic", {
       prompt: "Router>",
       tasks: [
         { text: "やること", hint: "ヒント", cmd: "enable",
           alt: ["別の正解"], prompt: "Router#",   // 実行後のプロンプト
           output: "表示される結果",
           explain: [["enable", "特権EXECモードに入る"]] }  // 1行ずつの解説
       ]
     });
   - 省略形（sh ip int br など）も受け付けます。
   - 「?」でヒント、Tabキーで単語の補完、↑キーで前の入力を呼び出せます。
   ========================================================= */
(function () {
  "use strict";
  var ic = function (n) { return Zupen.icon(n); };
  var esc = function (s) { return window.App ? App.esc(s) : String(s); };

  /* "g 0/1" → "g0/1" のように、インターフェース名と番号の間の空白をつめる */
  function tokens(s) {
    var t = String(s).trim().split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < t.length; i++) {
      if (/^[a-z]+$/i.test(t[i]) && t[i + 1] && /^\d+(\/\d+)+$/.test(t[i + 1])) { out.push(t[i] + t[i + 1]); i++; }
      else out.push(t[i]);
    }
    return out;
  }
  /* 1つの単語が合っているか */
  function tokenOk(user, canon, first) {
    var u = user.toLowerCase(), c = canon.toLowerCase();
    var m = canon.match(/^([A-Za-z]+)(\d.*)$/);          // インターフェース名（GigabitEthernet0/1 など）
    if (m && /[A-Z]/.test(m[1][0])) {
      var um = user.match(/^([A-Za-z]+)(\d.*)$/);
      return !!um && m[1].toLowerCase().indexOf(um[1].toLowerCase()) === 0 && um[2] === m[2];
    }
    if (/^[a-z-]+$/.test(canon)) {                        // キーワードは省略OK
      var min = first ? 2 : 1;
      if (c.length <= min) return u === c;
      return u.length >= min && c.indexOf(u) === 0;
    }
    return u === c;                                        // 名前や数字は正確に
  }
  function matches(input, canon) {
    var a = tokens(input), b = tokens(canon);
    if (a.length !== b.length) return false;
    for (var i = 0; i < a.length; i++) if (!tokenOk(a[i], b[i], i === 0)) return false;
    return true;
  }

  function mount(id, cfg) {
    var wrap = document.getElementById(id);
    if (!wrap) return;
    var tasks = cfg.tasks || [];
    var idx = 0, prompt = cfg.prompt, history = [], hpos = 0, miss = 0;

    wrap.className = "cli";
    wrap.innerHTML =
      '<div class="cli-task"></div>' +
      '<div class="cli-term" role="log" aria-live="polite"></div>' +
      '<div class="cli-inputrow"><span class="cli-prompt"></span>' +
      '<input class="cli-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="コマンド入力"></div>' +
      '<div class="cli-keys"><button type="button" data-k="tab" title="入力途中の単語を補完">補完（Tab）</button>' +
      '<button type="button" data-k="help" title="ヒントを表示">？</button>' +
      '<button type="button" data-k="run" class="run" title="入力したコマンドを実行">実行</button></div>' +
      '<div class="cli-explain"><span class="note">コマンドを入力して Enter（スマホは「改行」「実行」）を押します。解説がここに出ます。</span></div>' +
      '<div class="cli-bar"><button type="button" class="btn" data-c="hint">' + ic("hint") + 'ヒント</button>' +
      '<button type="button" class="btn" data-c="answer">' + ic("eye") + '答えを見る</button>' +
      '<button type="button" class="btn" data-c="reset">' + ic("first") + '最初から</button><span class="prog"></span></div>';
    var taskBox = wrap.querySelector(".cli-task"), term = wrap.querySelector(".cli-term");
    var input = wrap.querySelector(".cli-input"), pr = wrap.querySelector(".cli-prompt");
    var exBox = wrap.querySelector(".cli-explain"), prog = wrap.querySelector(".prog");

    function print(text, cls) {
      var d = document.createElement("div");
      d.className = cls || "out";
      d.textContent = text;
      term.appendChild(d);
      term.scrollTop = term.scrollHeight;
    }
    function showTask() {
      pr.textContent = prompt;
      prog.textContent = "進み具合 " + Math.min(idx, tasks.length) + " / " + tasks.length;
      if (idx >= tasks.length) {
        taskBox.innerHTML = '<div class="t-step">完了</div><div class="t-text">ラボ完了！ すべてのコマンドを正しく入力できました。</div>' +
          '<div class="t-hint">「最初から」で何度でも練習できます。</div>';
        input.disabled = true;
        if (window.Store) { var d = Store.load(); d.labs = d.labs || {}; d.labs[id] = Date.now(); Store.save(); }
        return;
      }
      var t = tasks[idx];
      taskBox.innerHTML = '<div class="t-step">ステップ ' + (idx + 1) + " / " + tasks.length + "</div>" +
        '<div class="t-text">' + t.text + "</div>";
      miss = 0;
      input.disabled = false;
    }
    function explain(t) {
      var h = '<div class="ex-title">' + esc(t.cmd) + " ― 何をしたか</div>";
      if (t.explain && t.explain.length) {
        h += "<table>";
        t.explain.forEach(function (r) { h += "<tr><td>" + esc(r[0]) + "</td><td>" + r[1] + "</td></tr>"; });
        h += "</table>";
      }
      if (t.note) h += '<div style="margin-top:4px">' + t.note + "</div>";
      exBox.innerHTML = h;
      if (window.App && App.autoLink) App.autoLink(exBox);
    }
    function hint() {
      var t = tasks[idx]; if (!t) return;
      exBox.innerHTML = '<div class="ex-title">ヒント</div>' + (t.hint || "コマンドを思い出してみましょう。");
    }
    function run(raw) {
      var line = raw.trim();
      print(prompt + raw, "cmd");
      if (!line) return;
      history.push(raw); hpos = history.length;
      var t = tasks[idx];
      if (!t) return;
      if (line === "?" || /\s\?$/.test(line) || /\?$/.test(line)) {
        print("（このシミュレーターでは ? でヒントを表示します）", "sys");
        hint();
        return;
      }
      var cands = [t.cmd].concat(t.alt || []);
      var ok = cands.some(function (c) { return matches(line, c); });
      if (ok) {
        if (t.output) print(t.output, "out");
        if (t.prompt) prompt = t.prompt;
        explain(t);
        idx++;
        showTask();
      } else {
        miss++;
        print("% Invalid input detected（入力が正しくないようです）", "err");
        exBox.innerHTML = '<div class="ex-title" >もう一度</div>' +
          (miss >= 2 ? "ヒント：" + (t.hint || "") : "スペルや、単語の間の空白を確かめてみましょう。「ヒント」も使えます。");
      }
    }

    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); var v = input.value; input.value = ""; run(v); }
      else if (e.key === "ArrowUp") { if (hpos > 0) { hpos--; input.value = history[hpos]; } e.preventDefault(); }
      else if (e.key === "ArrowDown") { if (hpos < history.length - 1) { hpos++; input.value = history[hpos]; } else { hpos = history.length; input.value = ""; } e.preventDefault(); }
      else if (e.key === "Tab") {
        e.preventDefault();
        var t = tasks[idx]; if (!t) return;
        var u = tokens(input.value), c = tokens(t.cmd);
        if (!u.length || u.length > c.length) return;
        var last = u.length - 1;
        for (var i = 0; i < last; i++) if (!tokenOk(u[i], c[i], i === 0)) return;
        if (c[last].toLowerCase().indexOf(u[last].toLowerCase()) === 0) { u[last] = c[last]; input.value = u.join(" ") + " "; }
      }
    });
    wrap.querySelector(".cli-bar").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      var c = b.getAttribute("data-c");
      if (c === "hint") hint();
      if (c === "answer" && tasks[idx]) {
        input.value = tasks[idx].cmd;
        exBox.innerHTML = '<div class="ex-title">答え</div><code>' + esc(tasks[idx].cmd) + "</code> を入力欄に入れました。Enter で実行してみましょう。";
        input.focus();
      }
      if (c === "reset") start();
    });
    term.addEventListener("click", function () { if (!input.disabled) input.focus(); });
    /* スマホ用ボタン（Tabキーや?の代わり） */
    wrap.querySelector(".cli-keys").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b || input.disabled) return;
      var k = b.getAttribute("data-k");
      if (k === "run") { var v = input.value; input.value = ""; run(v); }
      if (k === "help") { input.value = (input.value.trim() ? input.value.trim() + " " : "") + "?"; var v2 = input.value; input.value = ""; run(v2); }
      if (k === "tab") input.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
      input.focus();
    });

    function start() {
      idx = 0; prompt = cfg.prompt; term.innerHTML = "";
      if (cfg.banner) print(cfg.banner, "sys");
      exBox.innerHTML = '<span class="note">コマンドを入力して Enter（スマホは「改行」「実行」）を押します。解説がここに出ます。</span>';
      showTask();
    }
    start();
  }

  window.CLI = { mount: mount, _matches: matches };
})();
