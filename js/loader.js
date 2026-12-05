/* HealthMate — sahifa yuklanish animatsiyasi (loading). Dark/light rejimga moslashadi. */
(function () {
  var root = document.documentElement;
  var dark = false;
  try { dark = localStorage.getItem("healthmate_theme") === "dark"; } catch (e) {}

  var css =
    "#hm-loader{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;" +
    "background:#f6f9fe;transition:opacity .45s ease,visibility .45s ease;font-family:Inter,Manrope,system-ui,-apple-system,Segoe UI,sans-serif}" +
    "#hm-loader.dark{background:#060b18}" +
    "#hm-loader::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,rgba(37,99,235,.20),rgba(37,99,235,.06) 32%,transparent 62%)}" +
    "#hm-loader.dark::before{background:radial-gradient(circle at 50% 46%,rgba(37,99,235,.38),rgba(14,60,160,.14) 34%,transparent 64%)}" +
    "#hm-loader.out{opacity:0;visibility:hidden}" +
    ".hml-box{position:relative;display:flex;flex-direction:column;align-items:center;gap:22px;animation:hml-in .5s ease both}" +
    ".hml-logo{position:relative;width:84px;height:84px;border-radius:26px;background:linear-gradient(135deg,#3b82f6,#1d5fe0);" +
    "display:grid;place-items:center;box-shadow:0 18px 50px rgba(37,99,235,.45),0 0 0 1px rgba(255,255,255,.18) inset;animation:hml-float 2.2s ease-in-out infinite}" +
    ".hml-logo::after{content:'';position:absolute;inset:-14px;border-radius:36px;border:2px solid rgba(37,99,235,.35);animation:hml-ring 1.8s ease-out infinite}" +
    "#hm-loader.dark .hml-logo{box-shadow:0 0 60px rgba(59,130,246,.65),0 0 0 1px rgba(255,255,255,.2) inset}" +
    ".hml-logo svg{width:42px;height:42px;animation:hml-beat 1.3s ease-in-out infinite}" +
    ".hml-name{font-size:30px;font-weight:800;letter-spacing:-.5px;color:#0f1b3d}" +
    ".hml-name b{color:#2563eb;font-weight:800}" +
    "#hm-loader.dark .hml-name{color:#fff}#hm-loader.dark .hml-name b{color:#60a5fa}" +
    ".hml-bar{width:140px;height:4px;border-radius:99px;background:rgba(37,99,235,.15);overflow:hidden}" +
    ".hml-bar i{display:block;height:100%;width:40%;border-radius:99px;background:linear-gradient(90deg,#3b82f6,#60a5fa);animation:hml-bar 1.2s ease-in-out infinite}" +
    "@keyframes hml-in{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}" +
    "@keyframes hml-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}" +
    "@keyframes hml-ring{0%{opacity:.9;transform:scale(.88)}100%{opacity:0;transform:scale(1.28)}}" +
    "@keyframes hml-beat{0%,100%{transform:scale(1)}45%{transform:scale(1.14)}}" +
    "@keyframes hml-bar{0%{transform:translateX(-110%)}100%{transform:translateX(360%)}}" +
    "html.hm-loading{overflow:hidden}" +
    "@media (prefers-reduced-motion:reduce){.hml-logo,.hml-logo::after,.hml-logo svg,.hml-bar i{animation:none}}";

  var st = document.createElement("style");
  st.id = "hm-loader-style";
  st.textContent = css;
  root.appendChild(st);

  var el = document.createElement("div");
  el.id = "hm-loader";
  if (dark) el.className = "dark";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML =
    '<div class="hml-box"><div class="hml-logo">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/></svg>' +
    '</div><div class="hml-name">Health<b>Mate</b></div><div class="hml-bar"><i></i></div></div>';
  root.appendChild(el);
  root.classList.add("hm-loading");

  var start = Date.now(), MIN = 2000, done = false;
  function hide() {
    if (done) return;
    done = true;
    el.classList.add("out");
    root.classList.remove("hm-loading");
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      if (st.parentNode) st.parentNode.removeChild(st);
    }, 600);
  }
  function ready() {
    var wait = Math.max(0, MIN - (Date.now() - start));
    setTimeout(hide, wait);
  }
  if (document.readyState === "complete") ready();
  else window.addEventListener("load", ready);
  setTimeout(hide, 5000); // xavfsizlik: hech qachon qotib qolmasin

  // Dark/light almashsa (loading ko'rinib turgan paytda ham)
  window.addEventListener("storage", function () {
    try { el.classList.toggle("dark", localStorage.getItem("healthmate_theme") === "dark"); } catch (e) {}
  });
})();