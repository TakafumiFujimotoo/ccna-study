/* =========================================================
   icons.js  図で使う機器アイコン（オリジナルの簡単な絵）
   ---------------------------------------------------------
   図の中で <use href="#ic-router" x="10" y="10" width="48" height="48"/>
   のように書くと、アイコンを何度でも使えます。
   ========================================================= */
(function () {
  var W = "#ffffff";
  var arrows4 = '<path d="M24 9 l5 6 h-3.5 v5 h-3 v-5 H19 Z M24 39 l-5 -6 h3.5 v-5 h3 v5 H29 Z M9 24 l6 -5 v3.5 h5 v3 h-5 V29 Z M39 24 l-6 5 v-3.5 h-5 v-3 h5 V19 Z" fill="' + W + '"/>';
  var sprite =
    '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>' +
    /* ルーター：青い丸＋4方向の矢印 */
    '<symbol id="ic-router" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill="#2563eb"/><circle cx="24" cy="24" r="21" fill="none" stroke="#1e40af" stroke-width="2"/>' + arrows4 + "</symbol>" +
    /* スイッチ：水色の箱＋左右の矢印 */
    '<symbol id="ic-switch" viewBox="0 0 48 48"><rect x="2" y="11" width="44" height="26" rx="5" fill="#0891b2" stroke="#155e75" stroke-width="2"/>' +
    '<path d="M10 19 h22 v-4 l7 6 l-7 6 v-4 H10 Z" fill="' + W + '" transform="translate(0,-2) scale(1,.8) translate(0,3)"/><path d="M38 31 H16 v4 l-7 -6 l7 -6 v4 h22 Z" fill="' + W + '" transform="translate(0,2) scale(1,.8) translate(0,3)"/></symbol>' +
    /* L3スイッチ：紫の箱＋L3 */
    '<symbol id="ic-l3switch" viewBox="0 0 48 48"><rect x="2" y="11" width="44" height="26" rx="5" fill="#7c3aed" stroke="#5b21b6" stroke-width="2"/>' +
    '<text x="24" y="29" text-anchor="middle" font-size="13" font-weight="700" fill="#fff" font-family="sans-serif">L3 SW</text></symbol>' +
    /* パソコン */
    '<symbol id="ic-pc" viewBox="0 0 48 48"><rect x="5" y="6" width="38" height="27" rx="3" fill="#475569"/><rect x="9" y="10" width="30" height="19" rx="1" fill="#dbeafe"/>' +
    '<rect x="20" y="33" width="8" height="6" fill="#64748b"/><rect x="13" y="39" width="22" height="4" rx="2" fill="#475569"/></symbol>' +
    /* ノートPC */
    '<symbol id="ic-laptop" viewBox="0 0 48 48"><rect x="9" y="10" width="30" height="21" rx="2" fill="#475569"/><rect x="12" y="13" width="24" height="15" fill="#dbeafe"/><path d="M4 33 h40 l-3 5 H7 Z" fill="#64748b"/></symbol>' +
    /* スマホ */
    '<symbol id="ic-phone" viewBox="0 0 48 48"><rect x="14" y="4" width="20" height="40" rx="4" fill="#334155"/><rect x="16.5" y="9" width="15" height="28" fill="#dbeafe"/><circle cx="24" cy="40.5" r="1.8" fill="#94a3b8"/></symbol>' +
    /* サーバー */
    '<symbol id="ic-server" viewBox="0 0 48 48"><rect x="11" y="3" width="26" height="42" rx="3" fill="#334155"/>' +
    '<rect x="15" y="9" width="18" height="5" rx="1" fill="#64748b"/><rect x="15" y="17" width="18" height="5" rx="1" fill="#64748b"/><rect x="15" y="25" width="18" height="5" rx="1" fill="#64748b"/>' +
    '<circle cx="30" cy="38" r="2" fill="#4ade80"/></symbol>' +
    /* ファイアウォール：レンガの壁 */
    '<symbol id="ic-firewall" viewBox="0 0 48 48"><rect x="3" y="8" width="42" height="32" rx="3" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>' +
    '<path d="M3 18.5 h42 M3 29.5 h42 M17 8 v10.5 M31 8 v10.5 M10 18.5 v11 M24 18.5 v11 M38 18.5 v11 M17 29.5 v10.5 M31 29.5 v10.5" stroke="#fecaca" stroke-width="2"/></symbol>' +
    /* アクセスポイント */
    '<symbol id="ic-ap" viewBox="0 0 48 48"><path d="M12 20 a14 14 0 0 1 24 0 M16 23 a9 9 0 0 1 16 0" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="8" y="27" width="32" height="13" rx="6" fill="#16a34a" stroke="#166534" stroke-width="2"/><circle cx="24" cy="33.5" r="2.5" fill="#fff"/></symbol>' +
    /* 無線LANコントローラー */
    '<symbol id="ic-wlc" viewBox="0 0 48 48"><rect x="2" y="12" width="44" height="24" rx="4" fill="#15803d" stroke="#14532d" stroke-width="2"/>' +
    '<text x="24" y="29" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="sans-serif">WLC</text></symbol>' +
    /* クラウド（インターネット） */
    '<symbol id="ic-cloud" viewBox="0 0 64 44"><path d="M16 40 a12 12 0 0 1 -1 -24 a16 16 0 0 1 30 -4 a11 11 0 0 1 4 22 a9 9 0 0 1 -4 6 Z" fill="#eef2ff" stroke="#6366f1" stroke-width="2.5"/></symbol>' +
    /* ハブ */
    '<symbol id="ic-hub" viewBox="0 0 48 48"><rect x="2" y="14" width="44" height="20" rx="4" fill="#94a3b8" stroke="#475569" stroke-width="2"/>' +
    '<text x="24" y="28.5" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="sans-serif">HUB</text></symbol>' +
    /* IP電話 */
    '<symbol id="ic-ipphone" viewBox="0 0 48 48"><rect x="8" y="16" width="32" height="24" rx="4" fill="#475569"/><rect x="20" y="20" width="16" height="8" fill="#dbeafe"/>' +
    '<path d="M6 12 q0 -6 8 -6 h4 q4 0 4 4 v2 q0 4 -4 4 h-2 q-2 0 -2 2 v16 q0 2 -3 2 h-1 q-4 0 -4 -6 Z" fill="#1e293b"/></symbol>' +
    /* カメラ（IoT） */
    '<symbol id="ic-camera" viewBox="0 0 48 48"><rect x="6" y="14" width="28" height="16" rx="4" fill="#475569"/><path d="M34 18 l9 -4 v16 l-9 -4 Z" fill="#475569"/><circle cx="16" cy="22" r="4" fill="#dbeafe"/><rect x="18" y="30" width="4" height="10" fill="#64748b"/></symbol>' +
    /* 案内役「パケ丸」：封筒のからだに、宛先ラベル（青）を付けたオリジナルキャラクター */
    '<symbol id="ic-mascot" viewBox="0 0 64 64">' +
      '<ellipse cx="32" cy="58" rx="20" ry="3.5" fill="rgba(0,0,0,.10)"/>' +
      '<rect x="6" y="14" width="52" height="38" rx="9" fill="#fff6dc" stroke="#1f3a6e" stroke-width="3"/>' +
      '<path d="M8 18 L32 36 L56 18" fill="none" stroke="#1f3a6e" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="10" y="40" width="18" height="8" rx="2" fill="#1e88c8"/>' +
      '<circle cx="23" cy="29" r="3.2" fill="#1f3a6e"/><circle cx="41" cy="29" r="3.2" fill="#1f3a6e"/>' +
      '<circle cx="24" cy="28" r="1" fill="#fff"/><circle cx="42" cy="28" r="1" fill="#fff"/>' +
      '<path d="M28 39 q4 4 8 0" fill="none" stroke="#1f3a6e" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="16" cy="35" r="3" fill="#f6a89a" opacity=".8"/><circle cx="48" cy="35" r="3" fill="#f6a89a" opacity=".8"/>' +
      '<path d="M50 10 l4 -6 M56 14 l6 -3" stroke="#f0a500" stroke-width="3" stroke-linecap="round"/>' +
    "</symbol>" +
    /* サイトのロゴ：3つのノードを線でつないだ形 */
    '<symbol id="ic-logo" viewBox="0 0 40 40">' +
      '<path d="M10 28 L20 10 L31 27 Z" fill="none" stroke="#f0a500" stroke-width="3" stroke-linejoin="round"/>' +
      '<circle cx="20" cy="10" r="6" fill="#e0533d" stroke="#fff" stroke-width="2"/>' +
      '<circle cx="10" cy="28" r="6" fill="#fff" stroke="#f0a500" stroke-width="3"/>' +
      '<circle cx="31" cy="27" r="6" fill="#fff" stroke="#f0a500" stroke-width="3"/>' +
    "</symbol>" +
    "</defs></svg>";
  var holder = document.createElement("div");
  holder.innerHTML = sprite;
  document.body.insertBefore(holder.firstChild, document.body.firstChild);
})();
