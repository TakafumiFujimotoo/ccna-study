/* =========================================================
   icons.js  図で使う機器アイコン（オリジナルの絵）
   ---------------------------------------------------------
   図の中で <use href="#ic-router" x="10" y="10" width="48" height="48"/>
   のように書くと、アイコンを何度でも使えます。
   色は brand/series.css の変数を使っています。
   ========================================================= */
(function () {
  var sprite =
    '<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true"><defs>' +
    /* ルーター：丸＋左右の矢印 */
    '<symbol id="ic-router" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" style="fill:var(--body)"/><path d="M14 18.5H33M28.5 13.5L33.5 18.5L28.5 23.5M34 29.5H15M19.5 24.5L14.5 29.5L19.5 34.5" fill="none" style="stroke:#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    /* スイッチ：横長の箱＋差し込み口 */
    '<symbol id="ic-switch" viewBox="0 0 48 48"><rect x="2" y="12" width="44" height="24" rx="7" style="fill:var(--main-deep)"/><rect x="7" y="20" width="4.6" height="8" rx="1.2" style="fill:#fff"/><rect x="14" y="20" width="4.6" height="8" rx="1.2" style="fill:#fff"/><rect x="21" y="20" width="4.6" height="8" rx="1.2" style="fill:#fff"/><rect x="28" y="20" width="4.6" height="8" rx="1.2" style="fill:#fff"/><rect x="35" y="20" width="4.6" height="8" rx="1.2" style="fill:var(--sun)"/></symbol>' +
    /* L3スイッチ */
    '<symbol id="ic-l3switch" viewBox="0 0 48 48"><rect x="2" y="10" width="44" height="28" rx="7" style="fill:var(--body)"/><text x="24" y="28.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" font-family="sans-serif">L3 SW</text></symbol>' +
    /* パソコン */
    '<symbol id="ic-pc" viewBox="0 0 48 48"><rect x="20" y="33" width="8" height="7" rx="0" style="fill:var(--ink)"/><rect x="13" y="39" width="22" height="4" rx="2" style="fill:var(--ink)"/><rect x="4" y="6" width="40" height="28" rx="4.5" style="fill:var(--ink)"/><rect x="8" y="10" width="32" height="20" rx="2" style="fill:#e9e1fb"/></symbol>' +
    /* ノートPC */
    '<symbol id="ic-laptop" viewBox="0 0 48 48"><rect x="8" y="9" width="32" height="23" rx="3.5" style="fill:var(--ink)"/><rect x="11.5" y="12.5" width="25" height="16" rx="1.5" style="fill:#e9e1fb"/><path d="M3 34H45L42.5 38.5Q42 39.5 40.5 39.5H7.5Q6 39.5 5.5 38.5Z" style="fill:var(--ink)"/></symbol>' +
    /* スマホ */
    '<symbol id="ic-phone" viewBox="0 0 48 48"><rect x="13.5" y="3" width="21" height="42" rx="5" style="fill:var(--ink)"/><rect x="16.5" y="8" width="15" height="29" rx="1.5" style="fill:#e9e1fb"/><circle cx="24" cy="41" r="1.6" fill="#fff"/></symbol>' +
    /* サーバー */
    '<symbol id="ic-server" viewBox="0 0 48 48"><rect x="9" y="4" width="30" height="12" rx="3.5" style="fill:var(--ink)"/><circle cx="16" cy="10" r="2" style="fill:var(--sun)"/><path d="M23 10H33" fill="none" style="stroke:#a79fb8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="9" y="18" width="30" height="12" rx="3.5" style="fill:var(--ink)"/><circle cx="16" cy="24" r="2" style="fill:var(--body)"/><path d="M23 24H33" fill="none" style="stroke:#a79fb8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="9" y="32" width="30" height="12" rx="3.5" style="fill:var(--ink)"/><circle cx="16" cy="38" r="2" style="fill:var(--body)"/><path d="M23 38H33" fill="none" style="stroke:#a79fb8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>' +
    /* ファイアウォール：レンガの壁 */
    '<symbol id="ic-firewall" viewBox="0 0 48 48"><rect x="3" y="8" width="42" height="32" rx="4" style="fill:#d9694a"/><path d="M3 18.7H45M3 29.3H45M17 8V18.7M31 8V18.7M10 18.7V29.3M24 18.7V29.3M38 18.7V29.3M17 29.3V40M31 29.3V40" stroke="#fff" stroke-width="2.2"/></symbol>' +
    /* アクセスポイント */
    '<symbol id="ic-ap" viewBox="0 0 48 48"><path d="M11 20A15.5 15.5 0 0 1 37 20M16 24.5A9 9 0 0 1 32 24.5" fill="none" style="stroke:var(--body)" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><rect x="7" y="29" width="34" height="12" rx="6" style="fill:var(--main-deep)"/><circle cx="24" cy="35" r="2.6" style="fill:var(--sun)"/></symbol>' +
    /* 無線LANコントローラー */
    '<symbol id="ic-wlc" viewBox="0 0 48 48"><rect x="2" y="12" width="44" height="24" rx="7" style="fill:#1b7a5c"/><text x="24" y="28.5" text-anchor="middle" font-size="12.5" font-weight="700" fill="#fff" font-family="sans-serif">WLC</text></symbol>' +
    /* ハブ */
    '<symbol id="ic-hub" viewBox="0 0 48 48"><rect x="2" y="14" width="44" height="20" rx="6" style="fill:#a79fb8"/><text x="24" y="28" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff" font-family="sans-serif">HUB</text></symbol>' +
    /* IP電話 */
    '<symbol id="ic-ipphone" viewBox="0 0 48 48"><rect x="9" y="15" width="32" height="27" rx="5" style="fill:var(--ink)"/><rect x="21" y="20" width="15" height="8" rx="1.5" style="fill:#e9e1fb"/><path d="M5 12Q5 5 12 5H16Q20 5 20 9V11Q20 15 16 15H14.5Q13 15 13 17V31Q13 33 14.5 33H16Q20 33 20 36.5V39Q20 43 16 43H12Q5 43 5 36Z" style="fill:var(--main-deep)"/><circle cx="26" cy="35" r="1.5" fill="#fff"/><circle cx="31" cy="35" r="1.5" fill="#fff"/><circle cx="36" cy="35" r="1.5" fill="#fff"/></symbol>' +
    /* カメラ（IoT） */
    '<symbol id="ic-camera" viewBox="0 0 48 48"><rect x="18" y="28" width="5" height="12" rx="0" style="fill:#a79fb8"/><rect x="11" y="38" width="19" height="4" rx="2" style="fill:#a79fb8"/><rect x="4" y="12" width="30" height="18" rx="6" style="fill:var(--ink)"/><path d="M33 18L43 13V29L33 24Z" style="fill:var(--ink)"/><circle cx="16" cy="21" r="5" style="fill:var(--body)"/></symbol>' +
    /* クラウド（インターネット） */
    '<symbol id="ic-cloud" viewBox="0 0 64 44"><path d="M16 40a12 12 0 0 1 -1 -24a16 16 0 0 1 30 -4a11 11 0 0 1 4 22a9 9 0 0 1 -4 6Z" fill="#efe9fc" style="stroke:var(--tint-2)" stroke-width="2.5"/></symbol>' +
    /* AIエージェント */
    '<symbol id="ic-bot" viewBox="0 0 48 48"><path d="M24 13V7" fill="none" style="stroke:var(--ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="6" r="3.4" style="fill:var(--sun)"/><rect x="6" y="12" width="36" height="29" rx="10" style="fill:var(--body)"/><rect x="11" y="19" width="26" height="14" rx="7" style="fill:#fff"/><circle cx="18.5" cy="26" r="2.6" style="fill:var(--ink)"/><circle cx="29.500" cy="26" r="2.600" style="fill:var(--ink)"/></symbol>' +
    "</defs></svg>";
  var holder = document.createElement("div");
  holder.innerHTML = sprite;
  document.body.insertBefore(holder.firstChild, document.body.firstChild);
})();
