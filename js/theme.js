/* HealthMate — kunduzgi / tungi rejim (butun sayt uchun)
   <head> ichida ulanadi: sahifa ochilishidan oldin rejimni qo'yadi (miltillamaydi). */
(function () {
  "use strict";
  var KEY = "healthmate_theme";
  var root = document.documentElement;

  function saved() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === "dark" || v === "light") return v;
    } catch (e) {}
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function apply(t) {
    root.setAttribute("data-theme", t);
    // CSS yetib kelguncha ham fon qorong'i bo'lib tursin
    root.style.backgroundColor = t === "dark" ? "#0d1424" : "";
    root.style.colorScheme = t === "dark" ? "dark" : "";
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", t === "dark" ? "#0d1424" : "#ffffff");
  }
  apply(saved());

  // theme.css HTML ichida ulangan bo'lishi kerak; bo'lmasa shu yerda ulaymiz
  var me = document.currentScript;
  if (me && me.src && !document.querySelector('link[href*="theme.css"]')) {
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = me.src.replace(/js\/[^\/]*$/, "css/theme.css");
    document.head.appendChild(link);
  }

  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  var MOON = '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>';

  function icon(dark) {
    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (dark ? SUN : MOON) + "</svg>";
  }

  function refresh(btn) {
    var dark = root.getAttribute("data-theme") === "dark";
    btn.innerHTML = icon(dark);
    btn.setAttribute("aria-label", dark ? "Kunduzgi rejimga o‘tish" : "Tungi rejimga o‘tish");
    btn.title = dark ? "Kunduzgi rejim" : "Tungi rejim";
  }

  function make(cls) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = cls + " theme-toggle";
    b.setAttribute("data-theme-toggle", "");
    refresh(b);
    b.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
      Array.prototype.forEach.call(document.querySelectorAll("[data-theme-toggle]"), refresh);
    });
    return b;
  }

  function mount() {
    if (document.querySelector("[data-theme-toggle]")) return true;
    // ichki sahifalar: bildirishnoma tugmasi oldiga
    var bell = document.querySelector('.topbar .icon-btn, .topbar [aria-label="Bildirishnomalar"]');
    if (bell && bell.parentNode) {
      var anchor = bell;
      var bar = document.querySelector(".topbar");
      while (anchor.parentNode && anchor.parentNode !== bar) anchor = anchor.parentNode;
      anchor.parentNode.insertBefore(make("icon-btn"), anchor);
      return true;
    }
    // bosh sahifa va yordam markazi: yuqori o'ng tugmalar yoniga
    var act = document.querySelector(".header-actions");
    if (act) {
      act.insertBefore(make("icon-btn"), act.firstChild);
      return true;
    }
    return false;
  }

  function init() {
    if (mount()) return;
    var tries = 0;
    var t = setInterval(function () {
      if (mount() || ++tries > 20) clearInterval(t);
    }, 150);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  window.addEventListener("load", function () { mount(); });
})();