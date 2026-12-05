/* =====================================================
   HealthMate — ilova sahifalari skripti (vanilla JS)
   ===================================================== */
(function () {
  "use strict";

  var $ = function (s, r) {
    return (r || document).querySelector(s);
  };
  var $$ = function (s, r) {
    return Array.prototype.slice.call((r || document).querySelectorAll(s));
  };

  /* ---------- Mobil menyu ---------- */
  var app = $(".app");
  var menuBtn = $(".menu-btn");
  var overlay = $(".overlay");
  if (menuBtn && app) {
    menuBtn.addEventListener("click", function () {
      app.classList.toggle("nav-open");
    });
  }
  if (overlay && app) {
    overlay.addEventListener("click", function () {
      app.classList.remove("nav-open");
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && app) app.classList.remove("nav-open");
  });

  /* ---------- Bugungi sana (o'zbekcha) ---------- */
  var MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
  var DAYS = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];
  var today = new Date();
  $$("[data-today]").forEach(function (el) {
    el.textContent = today.getDate() + "-" + MONTHS[today.getMonth()] + ", " + DAYS[today.getDay()];
  });

  /* ---------- Aylana (ring) ---------- */
  function drawRing(el) {
    var pct = parseFloat(el.getAttribute("data-ring")) || 0;

    // SVG HTML ichida tayyor bo'lsa — shuni ishlatamiz (animatsiya uchun)
    var ready = el.querySelector("svg .bar");
    if (ready) {
      el._bar = ready;
      el._c = 2 * Math.PI * parseFloat(ready.getAttribute("r"));
      ready.setAttribute("stroke-dashoffset", el._c);
      setRing(el, pct);
      return;
    }
    var size = parseFloat(el.getAttribute("data-size")) || 80;
    var stroke = parseFloat(el.getAttribute("data-stroke")) || 8;
    var color = el.getAttribute("data-color");
    var r = (size - stroke) / 2;
    var c = 2 * Math.PI * r;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.setAttribute("aria-hidden", "true");

    var track = document.createElementNS(ns, "circle");
    track.setAttribute("class", "track");
    var bar = document.createElementNS(ns, "circle");
    bar.setAttribute("class", "bar");
    [track, bar].forEach(function (c2) {
      c2.setAttribute("cx", size / 2);
      c2.setAttribute("cy", size / 2);
      c2.setAttribute("r", r);
      c2.setAttribute("stroke-width", stroke);
    });
    bar.setAttribute("stroke-dasharray", c);
    bar.setAttribute("stroke-dashoffset", c);
    if (color) bar.style.stroke = color;
    svg.appendChild(track);
    svg.appendChild(bar);
    el.insertBefore(svg, el.firstChild);
    el._bar = bar;
    el._c = c;
    setRing(el, pct);
  }

  function setRing(el, pct) {
    pct = Math.max(0, Math.min(100, pct));
    el.setAttribute("data-ring", pct);
    // keyingi kadrda — animatsiya ishlashi uchun
    requestAnimationFrame(function () {
      el._bar.setAttribute("stroke-dashoffset", el._c * (1 - pct / 100));
    });
  }

  $$("[data-ring]").forEach(drawRing);

  /* ---------- Silliq chiziqli grafik ---------- */
  function smoothPath(pts) {
    var d = "M" + pts[0][0] + "," + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      var t = 0.18;
      var c1x = p1[0] + (p2[0] - p0[0]) * t;
      var c1y = p1[1] + (p2[1] - p0[1]) * t;
      var c2x = p2[0] - (p3[0] - p1[0]) * t;
      var c2y = p2[1] - (p3[1] - p1[1]) * t;
      d += " C" + c1x + "," + c1y + " " + c2x + "," + c2y + " " + p2[0] + "," + p2[1];
    }
    return d;
  }

  $$("[data-line]").forEach(function (box) {
    var vals = box.getAttribute("data-line").split(",").map(Number);
    var color = box.getAttribute("data-color") || "#2563eb";
    var W = 600;
    var H = parseFloat(box.getAttribute("data-h")) || 160;
    var pad = 12;
    var min = Math.min.apply(null, vals);
    var max = Math.max.apply(null, vals);
    var span = max - min || 1;
    var pts = vals.map(function (v, i) {
      return [
        (i / (vals.length - 1)) * W,
        pad + (1 - (v - min) / span) * (H - pad * 2),
      ];
    });
    var line = smoothPath(pts);
    var area = line + " L" + W + "," + H + " L0," + H + " Z";
    var id = "g" + Math.random().toString(36).slice(2, 8);
    box.innerHTML =
      '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Grafik">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/>' +
      "</linearGradient></defs>" +
      '<path d="' + area + '" fill="url(#' + id + ')"/>' +
      '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' +
      "</svg>";
  });

  /* ---------- Checklist ---------- */
  function updateChecks(list) {
    var items = $$(".check", list);
    var done = items.filter(function (i) {
      return i.classList.contains("done");
    }).length;
    var scope = list.closest(".card") || document;
    var counter = $("[data-check-count]", scope);
    if (counter) {
      counter.textContent = done + " / " + items.length + " bajarildi";
    }
    var pct = Math.round((done / items.length) * 100);
    var pctEl = $("[data-check-pct]", scope);
    if (pctEl) pctEl.textContent = pct + "%";
    var bar = $("[data-check-bar]", scope);
    if (bar) bar.style.setProperty("--p", pct + "%");
  }

  $$(".checks").forEach(function (list) {
    $$(".check", list).forEach(function (item) {
      item.setAttribute("role", "checkbox");
      item.setAttribute("tabindex", "0");
      item.setAttribute(
        "aria-checked",
        item.classList.contains("done") ? "true" : "false"
      );
      function toggle() {
        item.classList.toggle("done");
        var isDone = item.classList.contains("done");
        item.setAttribute("aria-checked", isDone ? "true" : "false");
        var note = $("small", item);
        if (note) note.textContent = isDone ? "Bajarildi" : "Kutilmoqda";
        updateChecks(list);
      }
      item.addEventListener("click", toggle);
      item.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          toggle();
        }
      });
    });
    updateChecks(list);
  });

  /* ---------- Suv nazorati ---------- */
  var water = $("[data-water]");
  if (water) {
    var total = parseInt(water.getAttribute("data-total"), 10) || 10;
    var cups = parseInt(water.getAttribute("data-cups"), 10) || 0;
    // bugungi saqlangan qiymat bo'lsa, shuni olamiz
    var WKEY = "healthmate_water";
    var todayKey = new Date().toDateString();
    try {
      var sv = JSON.parse(localStorage.getItem(WKEY));
      if (sv && sv.d === todayKey) cups = sv.cups;
    } catch (e) {}
    var goalL = parseFloat(water.getAttribute("data-goal")) || 2.5;
    var perCup = goalL / total;
    var glassWrap = $(".glasses", water);
    var ringEl = $("[data-water-ring]", water);
    var countEl = $("[data-water-count]", water);
    var hintEl = $("[data-water-hint]", water);
    var litersEl = $("[data-water-liters]", water);
    var dropSvg =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3s6 6.2 6 10.5a6 6 0 0 1-12 0C6 9.2 12 3 12 3z"/></svg>';

    var glasses = [];
    for (var i = 0; i < total; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "glass";
      b.setAttribute("aria-label", i + 1 + "-stakan");
      b.innerHTML = dropSvg;
      (function (idx) {
        b.addEventListener("click", function () {
          cups = cups === idx + 1 ? idx : idx + 1;
          renderWater();
        });
      })(i);
      glassWrap.appendChild(b);
      glasses.push(b);
    }

    function renderWater() {
      glasses.forEach(function (g, idx) {
        g.classList.toggle("full", idx < cups);
      });
      var liters = String(Number((cups * perCup).toFixed(2)));
      try {
        localStorage.setItem(WKEY, JSON.stringify({ d: todayKey, cups: cups }));
      } catch (e) {}
      countEl.textContent = cups + " / " + total + " stakan";
      litersEl.textContent = liters + " l";
      var left = total - cups;
      hintEl.textContent =
        left > 0
          ? "Ajoyib! Maqsadgacha yana " + left + " stakan qoldi."
          : "Tabriklaymiz! Bugungi suv maqsadi bajarildi.";
      setRing(ringEl, (cups / total) * 100);
    }

    var addBtn = $("[data-water-add]", water);
    if (addBtn) {
      addBtn.addEventListener("click", function () {
        if (cups < total) {
          cups++;
          renderWater();
        }
      });
    }
    renderWater();
  }

  /* ---------- Kabinet: suv kartochkasi tracker bilan bir xil ---------- */
  var wVal = $("[data-w-val]");
  if (wVal) {
    var wc = 3;
    try {
      var ws = JSON.parse(localStorage.getItem("healthmate_water"));
      if (ws && ws.d === new Date().toDateString()) wc = ws.cups;
    } catch (e) {}
    var wPct = Math.round((wc / 10) * 100);
    wVal.textContent = String(Number((wc * 0.25).toFixed(2)));
    $("[data-w-pct]").textContent = wPct + "%";
    $("[data-w-bar]").style.setProperty("--p", wPct + "%");
    $("[data-w-note]").textContent =
      wc < 10 ? "Yana " + (10 - wc) + " stakan iching" : "Bugungi maqsad bajarildi!";
  }

  /* ---------- Ovqat qo'shish tugmalari ---------- */
  var plusSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var okSvg =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  $$(".add-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = btn.classList.toggle("on");
      btn.innerHTML = on ? okSvg : plusSvg;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      // Tanlangan taomning kkal va oqsilini yuqoridagi jamiga qo'shish / ayirish
      var card = btn.closest(".meal");
      var meta = card && card.querySelector(".meal-meta");
      var m = meta && meta.textContent.match(/(\d+(?:[.,]\d+)?)\s*kkal[^\d]*(\d+(?:[.,]\d+)?)\s*g\s*oqsil/i);
      if (m && window.hmMealDelta) {
        var sign = on ? 1 : -1;
        window.hmMealDelta(sign * parseFloat(m[1].replace(",", ".")), sign * parseFloat(m[2].replace(",", ".")));
      }
    });
  });


  /* ---------- Taom qo'shish (Ovqatlanish sahifasi) ---------- */
  var addMealBtn = $("[data-add-meal]");
  var mealModal = $("#meal-modal");
  var askModal = $("#meal-ask");
  var detModal = $("#meal-detail");
  if (addMealBtn && mealModal && askModal && detModal) {
    var mealForm = $("form", mealModal);
    var mealError = $(".meal-error", mealModal);
    var detForm = $("form", detModal);
    var detError = $(".meal-error", detModal);
    var mealsBox = $(".meals");

    var KCAL_GOAL = 2200;
    var PROTEIN_GOAL = 120;
    var kcal = parseInt($("[data-kcal-num]").textContent, 10) || 0;
    var protein = parseInt($("[data-protein-sub]").textContent, 10) || 0;
    var added = 0;
    var GRADS = ["", "g2", "g3", "g4"];
    var pending = null; // {turi, nomi}

    var forkIcon =
      '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10"/><path d="M17 21V3c-2.5 1.5-4 4.5-4 8h4"/></svg>';

    // Rasmni AI orqali tahlil qiladi (server.js dagi /api/analyze)
    function analyzePhoto(photo, nomi) {
      return fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: photo, nomi: nomi })
      }).then(function (r) {
        return r.json().then(function (d) {
          if (!r.ok || !(d.kkal > 0)) throw new Error(d.error || "Tahlil amalga oshmadi");
          return d;
        });
      });
    }

    function updateTotals() {
      kcal = Math.round(kcal);
      protein = Number(protein.toFixed(1));
      var left = KCAL_GOAL - kcal;
      $("[data-kcal-num]").textContent = kcal;
      $("[data-kcal-label]").textContent = kcal;
      setRing($("[data-kcal-ring]"), (kcal / KCAL_GOAL) * 100);
      $("[data-kcal-left]").innerHTML =
        left >= 0
          ? "Kunlik maqsadgacha <b>" + left + " kkal</b> qoldi"
          : "Kunlik maqsaddan <b>" + -left + " kkal</b> oshdi";

      var pPct = Math.round((protein / PROTEIN_GOAL) * 100);
      $("[data-protein-sub]").textContent = protein + " / " + PROTEIN_GOAL + " g";
      $("[data-protein-pct]").textContent = pPct + "%";
      setRing($("[data-protein-ring]"), pPct);
    }

    updateTotals(); // boshlang'ich qiymatlar bo'yicha doira, foiz va "qoldi" yozuvlarini moslash
    window.hmMealDelta = function (dk, dp) {
      kcal += dk;
      protein += dp;
      updateTotals();
    };

    /* ---- Oynalarni boshqarish ---- */
    var all = [mealModal, askModal, detModal];
    function closeAll() {
      all.forEach(function (x) {
        x.hidden = true;
      });
    }
    all.forEach(function (x) {
      x.addEventListener("click", function (e) {
        if (e.target === x) closeAll();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAll();
    });

    function openMeal() {
      mealForm.reset();
      mealError.textContent = "";
      resetPhoto();
      pending = null;
      closeAll();
      mealModal.hidden = false;
      mealForm.elements.nomi.focus();
    }
    addMealBtn.addEventListener("click", openMeal);
    $("[data-meal-cancel]", mealModal).addEventListener("click", closeAll);
    $("[data-det-cancel]", detModal).addEventListener("click", closeAll);

    // 1-oyna: vaqt, nom, (rasm). Rasm bo'lsa — o'zi hisoblaydi, bo'lmasa so'raydi
    mealForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var nomi = mealForm.elements.nomi.value.trim();
      if (nomi.length < 2) {
        mealError.textContent = "Iltimos, taom nomini kiriting.";
        return;
      }
      pending = { turi: mealForm.elements.turi.value, nomi: nomi };
      if (mealPhoto) {
        var btn = $('button[type="submit"]', mealModal);
        btn.disabled = true;
        btn.textContent = "Rasm tahlil qilinmoqda…";
        mealError.textContent = "";
        analyzePhoto(mealPhoto, nomi)
          .then(function (d) {
            addCard(pending, Math.round(d.kkal), Math.round((Number(d.oqsil) || 0) * 10) / 10, mealPhoto, Number(d.gram) > 0 ? Math.round(d.gram) : null, false);
            closeAll();
          })
          .catch(function () {
            mealError.textContent =
              "Rasmni tahlil qilib bo‘lmadi (server ulanmagan). “Davom etish” ni bosib, qiymatlarni qo‘lda kiriting.";
            resetPhoto();
          })
          .then(function () {
            btn.disabled = false;
            btn.textContent = "Davom etish";
          });
        return;
      }
      mealModal.hidden = true;
      askModal.hidden = false;
    });

    // 2-oyna: "Yo'q" — gramm, oqsil, kkal so'raladi
    $("[data-ask-no]", askModal).addEventListener("click", function () {
      detForm.reset();
      detError.textContent = "";
      askModal.hidden = true;
      detModal.hidden = false;
    });

    // 2-oyna: "Ha" — 1-oynaga qaytadi, rasm qayta so'raladi
    $("[data-ask-yes]", askModal).addEventListener("click", function () {
      askModal.hidden = true;
      mealModal.hidden = false;
      mealError.textContent = "Iltimos, taom rasmini tanlang.";
    });

    /* ---- Rasm tanlash (3-oyna) ---- */
    var mealPhoto = null;
    var photoInput = $("#meal-photo", mealModal);
    var photoPrev = $(".photo-prev", mealModal);
    var photoLabel = $("[data-photo-label]", mealModal);
    $("[data-photo-pick]", mealModal).addEventListener("click", function () {
      photoInput.click();
    });

    // rasmni kichraytirish (xotirani tejash uchun)
    function shrink(file, cb) {
      var rd = new FileReader();
      rd.onload = function () {
        var img = new Image();
        img.onload = function () {
          var sc = Math.min(1, 480 / Math.max(img.width, img.height));
          var cv = document.createElement("canvas");
          cv.width = Math.round(img.width * sc);
          cv.height = Math.round(img.height * sc);
          cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
          cb(cv.toDataURL("image/jpeg", 0.8));
        };
        img.src = rd.result;
      };
      rd.readAsDataURL(file);
    }

    photoInput.addEventListener("change", function () {
      var file = photoInput.files && photoInput.files[0];
      if (!file) return;
      shrink(file, function (url) {
        mealPhoto = url;
        photoPrev.src = url;
        photoPrev.hidden = false;
        photoLabel.textContent = "Rasmni almashtirish";
        mealError.textContent = "";
      });
    });

    function resetPhoto() {
      mealPhoto = null;
      photoInput.value = "";
      photoPrev.hidden = true;
      photoPrev.removeAttribute("src");
      photoLabel.textContent = "Taom rasmini tanlash";
    }

    // 3-oyna: rasm + gramm + kkal + oqsil (hammasi shart)
    detForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var g = parseFloat(detForm.elements.gram.value);
      var k = parseInt(detForm.elements.kkal.value, 10);
      var o = parseFloat(detForm.elements.oqsil.value);
      if (!(g > 0) || !(k > 0) || !(o >= 0)) {
        detError.textContent = "Gramm, kaloriya va oqsilni to‘g‘ri kiriting.";
        return;
      }
      addCard(pending, k, o, null, g, false);
      closeAll();
    });

    /* ---- Yangi kartochka ---- */
    function putPhoto(card, src, alt) {
      var box = $(".meal-img", card);
      var im = document.createElement("img");
      im.alt = alt;
      im.loading = "lazy";
      im.onerror = function () {
        im.remove();
      };
      im.src = src;
      box.insertBefore(im, box.firstChild);
    }

    function addCard(info, k, o, photo, gram, approx) {
      var card = document.createElement("article");
      card.className = "meal is-new";
      card.innerHTML =
        '<div class="meal-img ' + GRADS[added % GRADS.length] + '"><span style="color:rgba(255,255,255,.95)">' + forkIcon + "</span></div>" +
        '<div class="meal-info"><div class="meal-type"></div><div class="meal-name"></div><div class="meal-meta"></div></div>' +
        '<button class="meal-remove" type="button" aria-label="O‘chirish">×</button>';
      $(".meal-type", card).textContent = info.turi;
      $(".meal-name", card).textContent = info.nomi;
      $(".meal-meta", card).textContent =
        (gram ? gram + " g · " : "") + k + " kkal · " + o + " g oqsil" + (approx ? " · taxminiy" : "");
      if (photo) putPhoto(card, photo, info.nomi);

      $(".meal-remove", card).addEventListener("click", function () {
        kcal -= k;
        protein -= o;
        card.remove();
        updateTotals();
      });

      mealsBox.appendChild(card);
      added++;
      kcal += k;
      protein += o;
      updateTotals();
    }
  }

  /* ---------- Statistika: raqamlar 0 dan tez o'sib boradi ---------- */
  (function () {
    var nums = $$("[data-count]");
    if (!nums.length) return;
    function fmt(v, dec) {
      var s = dec ? v.toFixed(dec) : String(Math.floor(v));
      var p = s.split(".");
      p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
      return p.join(".");
    }
    function run(el) {
      var target = parseFloat(el.getAttribute("data-count"));
      var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
      var suf = el.getAttribute("data-suffix") || "";
      var DUR = 4000, t0 = null;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / DUR);
        var e = 1 - Math.pow(1 - k, 3); // oxirida sekinlashadi
        el.textContent = fmt(target * e, dec) + suf;
        if (k < 1) requestAnimationFrame(step);
        else el.textContent = fmt(target, dec) + suf;
      }
      requestAnimationFrame(step);
    }
    nums.forEach(function (el) {
      el.textContent = fmt(0, parseInt(el.getAttribute("data-decimals") || "0", 10)) + (el.getAttribute("data-suffix") || "");
    });
    var started = false;
    function go() {
      if (started) return;
      started = true;
      nums.forEach(run);
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (en.some(function (x) { return x.isIntersecting; })) { io.disconnect(); setTimeout(go, 150); }
      }, { threshold: 0.35 });
      io.observe(nums[0].closest(".numbers") || nums[0]);
    } else go();
  })();

  /* ---------- Hisobotlar: tablar ---------- */
  var DATA = {
    week: {
      water: [38, 62, 46, 78, 56, 100, 70],
      steps: [40, 72, 52, 86, 64, 100, 78],
      labels: ["Du", "Se", "Cho", "Pa", "Ju", "Sha", "Ya"],
      range: "12–18 may, 2025",
      to: "haftaga", from: "haftadan", pill: "Kunlik", habits: "Haftalik bajarilish",
      score: "+6 ball", rwater: "+12%", rsleep: "+8%", rsteps: "+15%",
      avgWater: "O‘rtacha 2.1 litr", avgSleep: "O‘rtacha 7s 18d", avgSteps: "O‘rtacha 7 840", avgEnergy: "O‘rtacha 1 920 kkal",
      aiTitle: "AI haftalik xulosasi", aiRange: "12–18 may natijalari",
      aiText: "Bu hafta ajoyib natija ko‘rsatdingiz! Suv iste’moli va qadamlar soni sezilarli oshdi. Keyingi hafta uyqu vaqtini bir xil saqlashga e’tibor qarating.",
      sleep: "7,8,6.5,7.5,6,8.5,7.5",
      energy: "1500,1900,1700,2100,1800,2300,2000",
    },
    month: {
      water: [58, 66, 72, 80],
      steps: [60, 70, 66, 84],
      labels: ["1-hafta", "2-hafta", "3-hafta", "4-hafta"],
      range: "May, 2025",
      to: "oyga", from: "oydan", pill: "Haftalik", habits: "Oylik bajarilish",
      score: "+9 ball", rwater: "+10%", rsleep: "+5%", rsteps: "+9%",
      avgWater: "O‘rtacha 2.2 litr", avgSleep: "O‘rtacha 7s 24d", avgSteps: "O‘rtacha 8 120", avgEnergy: "O‘rtacha 1 880 kkal",
      aiTitle: "AI oylik xulosasi", aiRange: "May oyi natijalari",
      aiText: "Bu oy barqaror rivojlandingiz! Suv ichish va faollik haftama-hafta yaxshilandi. Keyingi oy kechki ovqat vaqtini muvozanatda saqlashga harakat qiling.",
      sleep: "7,7.2,7.4,7.8",
      energy: "1800,1850,1900,1950",
    },
    year: {
      water: [48, 54, 60, 66, 72, 78, 82, 80, 84, 88, 90, 94],
      steps: [44, 50, 58, 62, 70, 76, 80, 78, 82, 86, 90, 92],
      labels: ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"],
      range: "2025-yil",
      to: "yilga", from: "yildan", pill: "Oylik", habits: "Yillik bajarilish",
      score: "+14 ball", rwater: "+18%", rsleep: "+11%", rsteps: "+22%",
      avgWater: "O‘rtacha 2.3 litr", avgSleep: "O‘rtacha 7s 36d", avgSteps: "O‘rtacha 8 450", avgEnergy: "O‘rtacha 1 870 kkal",
      aiTitle: "AI yillik xulosasi", aiRange: "2025-yil natijalari",
      aiText: "Butun yil davomida ajoyib o‘sish ko‘rsatdingiz! Sog‘lom odatlaringiz mustahkamlandi. Kelgusi yilda uyqu tartibini yanada barqaror qilishni maqsad qiling.",
      sleep: "6.8,7,7.1,7.2,7.4,7.5,7.6,7.5,7.7,7.8,7.8,7.9",
      energy: "1700,1750,1800,1820,1850,1880,1900,1890,1920,1940,1960,1980",
    },
  };

  function renderBars(el, vals, labels) {
    var max = Math.max.apply(null, vals);
    var hiIdx = vals.indexOf(max);
    el.innerHTML = vals
      .map(function (v, i) {
        return (
          '<div class="bar-col" data-i="' + i + '" role="button" tabindex="0" title="' + labels[i] + ": " + v + '%">' +
          '<div class="b' + (i === hiIdx ? " hi" : "") + '" style="--h:' + v + '%"></div>' +
          "<span>" + labels[i] + "</span></div>"
        );
      })
      .join("");
  }

  var tabs = $$("[data-tab]");
  if (tabs.length) {
    function showTab(key) {
      var d = DATA[key];
      tabs.forEach(function (t) {
        var on = t.getAttribute("data-tab") === key;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      function setText(sel, txt) {
        $$(sel).forEach(function (n) { n.textContent = txt; });
      }
      setText("[data-per-to]", d.to);
      setText("[data-per-from]", d.from);
      var map = { pill: d.pill, habits: d.habits, score: d.score, water: d.rwater, sleep: d.rsleep, steps: d.rsteps,
        avgWater: d.avgWater, avgSleep: d.avgSleep, avgSteps: d.avgSteps, avgEnergy: d.avgEnergy,
        aiTitle: d.aiTitle, aiRange: d.aiRange, aiText: d.aiText };
      Object.keys(map).forEach(function (k) { setText('[data-r="' + k + '"]', map[k]); });
      var rg = $("[data-range]");
      if (rg) rg.textContent = d.range;
      var w = $("[data-bars='water']");
      var s = $("[data-bars='steps']");
      if (w) renderBars(w, d.water, d.labels);
      if (s) renderBars(s, d.steps, d.labels);
      var sl = $("[data-line-id='sleep']");
      var en = $("[data-line-id='energy']");
      if (sl) {
        sl.setAttribute("data-line", d.sleep);
        redrawLine(sl);
      }
      if (en) {
        en.setAttribute("data-line", d.energy);
        redrawLine(en);
      }
      curKey = key;
      selIdx = -1;
      applySel();
    }

    /* ---- Kun (ustun) tanlash: boshqa grafiklar ham shunga qarab o'zgaradi ---- */
    var curKey = "week";
    var selIdx = -1;

    function maxIdx(a) {
      return a.indexOf(Math.max.apply(null, a));
    }
    function fmtSleep(h) {
      var mins = Math.round(h * 60);
      return Math.floor(mins / 60) + "s " + (mins % 60) + "d";
    }
    function fmtNum(n) {
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    }

    function placeDot(box, vals, i) {
      var old = $(".line-dot", box);
      if (old) old.remove();
      if (!box || i < 0) return;
      var H = parseFloat(box.getAttribute("data-h")) || 160;
      var pad = 12;
      var min = Math.min.apply(null, vals);
      var max = Math.max.apply(null, vals);
      var span = max - min || 1;
      var y = pad + (1 - (vals[i] - min) / span) * (H - pad * 2);
      var dot = document.createElement("span");
      dot.className = "line-dot";
      dot.style.left = (i / (vals.length - 1)) * 100 + "%";
      dot.style.top = (y / H) * 100 + "%";
      dot.style.borderColor = box.getAttribute("data-color") || "#2563eb";
      box.appendChild(dot);
    }

    function applySel() {
      var d = DATA[curKey];
      var picked = selIdx >= 0;

      // ustunlarni belgilash (tanlanmagan bo'lsa — eng baland ustun)
      $$("[data-bars]").forEach(function (box) {
        var vals = box.getAttribute("data-bars") === "water" ? d.water : d.steps;
        var hi = picked ? selIdx : maxIdx(vals);
        $$(".bar-col", box).forEach(function (c, i) {
          $(".b", c).classList.toggle("hi", i === hi);
        });
      });

      // chiziqli grafiklarda nuqta
      var sl = $("[data-line-id='sleep']");
      var en = $("[data-line-id='energy']");
      var sv = d.sleep.split(",").map(Number);
      var ev = d.energy.split(",").map(Number);
      if (sl) { sl.style.position = "relative"; placeDot(sl, sv, picked ? selIdx : -1); }
      if (en) { en.style.position = "relative"; placeDot(en, ev, picked ? selIdx : -1); }

      // Sog'lom odatlar: tanlangan kun/oy yoki butun davr bo'yicha
      (function () {
        var sv2 = d.sleep.split(",").map(Number);
        var ev2 = d.energy.split(",").map(Number);
        function at(i) {
          var w = d.water[i], a = d.steps[i];
          var s = Math.min(100, Math.round((sv2[i] / 8) * 100));
          var f = Math.max(0, Math.min(100, Math.round(0.5 * w + 0.3 * a + 0.2 * s) - 6));
          return [w, a, s, f];
        }
        var vals;
        if (picked) vals = at(selIdx);
        else {
          var sum = [0, 0, 0, 0];
          d.water.forEach(function (_, i) { at(i).forEach(function (v, j) { sum[j] += v; }); });
          vals = sum.map(function (v) { return Math.round(v / d.water.length); });
        }
        var total = Math.round((vals[0] + vals[1] + vals[2] + vals[3]) / 4);
        var card = $('[data-r="habits"]');
        card = card && card.closest(".card");
        if (!card) return;
        var lines = $$(".habit-line b", card);
        vals.forEach(function (v, j) { if (lines[j]) lines[j].textContent = v + "%"; });
        var rw = $(".ring-wrap", card);
        var lbl = $(".ring-label b", card);
        if (lbl) lbl.textContent = total + "%";
        if (rw && rw._bar) setRing(rw, total);
        $$('[data-r="habits"]').forEach(function (n) {
          n.textContent = picked ? d.labels[selIdx] + " bo‘yicha bajarilish" : d.habits;
        });
      })();

      // Yuqoridagi kartalar: umumiy ko'rsatkich va Suv / Uyqu / Qadam o'zgarishi
      (function () {
        var ev3 = d.energy.split(",").map(Number);
        function hab(i) {
          var w = d.water[i], st = d.steps[i];
          var s = Math.min(100, Math.round((sv[i] / 8) * 100));
          var f = Math.max(0, Math.min(100, Math.round(0.5 * w + 0.3 * st + 0.2 * s) - 6));
          return Math.round((w + st + s + f) / 4);
        }
        function avg(arr) {
          return arr.reduce(function (x, y) { return x + y; }, 0) / arr.length;
        }
        function pctTxt(p) {
          return (p >= 0 ? "+" : "−") + Math.abs(p) + "%";
        }
        function put(sel, txt, up) {
          var v = $(sel);
          if (!v) return;
          v.textContent = txt;
          v.style.color = up ? "" : "#dc2626";
          var s = v.parentNode.querySelector(".s");
          if (!s) return;
          if (picked) {
            s.textContent = selIdx > 0 ? d.labels[selIdx - 1] + " ga nisbatan" : "Davr o‘rtachasiga nisbatan";
            if (!up) s.textContent += " (past)";
          } else {
            s.innerHTML = "O‘tgan <span data-per-from>" + d.from + "</span> yaxshi";
          }
        }
        var sc = $('[data-r="score"]');
        var scBox = sc && sc.parentNode;
        var title = scBox && scBox.parentNode.querySelector(".t");
        var ringEl = $(".rep-score .ring-wrap");
        var lbl = $(".rep-score .ring-label b");
        if (picked) {
          var i = selIdx;
          function diff(arr) {
            var ref = i > 0 ? arr[i - 1] : avg(arr);
            return Math.round((arr[i] / ref - 1) * 100);
          }
          var pw = diff(d.water), pst = diff(d.steps), pl = diff(sv);
          put('[data-r="water"]', pctTxt(pw), pw >= 0);
          put('[data-r="steps"]', pctTxt(pst), pst >= 0);
          put('[data-r="sleep"]', pctTxt(pl), pl >= 0);
          var cur = hab(i);
          var refT = i > 0 ? hab(i - 1) : Math.round(avg(d.water.map(function (_, k) { return hab(k); })));
          var db = cur - refT;
          if (lbl) lbl.textContent = cur;
          if (ringEl && ringEl._bar) setRing(ringEl, cur);
          if (title) title.textContent = cur >= 80 ? "Juda yaxshi natija!" : cur >= 60 ? "Yaxshi natija" : "Yaxshilash kerak";
          if (scBox) {
            scBox.innerHTML = (i > 0 ? d.labels[i - 1] + " ga" : "Davr o‘rtachasiga") + ' nisbatan <b data-r="score">' + (db >= 0 ? "+" : "−") + Math.abs(db) + " ball</b>";
          }
        } else {
          put('[data-r="water"]', d.rwater, true);
          put('[data-r="steps"]', d.rsteps, true);
          put('[data-r="sleep"]', d.rsleep, true);
          if (lbl) lbl.textContent = 86;
          if (ringEl && ringEl._bar) setRing(ringEl, 86);
          if (title) title.textContent = "Juda yaxshi natija!";
          if (scBox) scBox.innerHTML = 'O‘tgan <span data-per-to>' + d.to + '</span> nisbatan <b data-r="score">' + d.score + "</b>";
        }
      })();

      // sarlavha ostidagi yozuvlar
      function setSub(k, txt) {
        $$('[data-r="' + k + '"]').forEach(function (n) { n.textContent = txt; });
      }
      if (picked) {
        var lb = d.labels[selIdx] + ": ";
        setSub("avgWater", lb + (Math.round(d.water[selIdx] * 3) / 100).toFixed(1) + " litr");
        setSub("avgSteps", lb + fmtNum(Math.round(d.steps[selIdx] * 100)) + " qadam");
        setSub("avgSleep", lb + fmtSleep(sv[selIdx]));
        setSub("avgEnergy", lb + fmtNum(ev[selIdx]) + " kkal");
      } else {
        setSub("avgWater", d.avgWater);
        setSub("avgSteps", d.avgSteps);
        setSub("avgSleep", d.avgSleep);
        setSub("avgEnergy", d.avgEnergy);
      }
    }

    $$("[data-bars]").forEach(function (box) {
      function pick(e) {
        var col = e.target.closest ? e.target.closest(".bar-col") : null;
        if (!col) return;
        var i = parseInt(col.getAttribute("data-i"), 10);
        selIdx = selIdx === i ? -1 : i; // qayta bossa — bekor bo'ladi
        applySel();
      }
      box.addEventListener("click", pick);
      box.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick(e);
        }
      });
    });

    function redrawLine(box) {
      // data-line ni qayta o'qib chizish
      var clone = box.cloneNode(false);
      box.parentNode.replaceChild(clone, box);
      var vals = clone.getAttribute("data-line").split(",").map(Number);
      var color = clone.getAttribute("data-color") || "#2563eb";
      var W = 600,
        H = parseFloat(clone.getAttribute("data-h")) || 160,
        pad = 12;
      var min = Math.min.apply(null, vals),
        max = Math.max.apply(null, vals),
        span = max - min || 1;
      var pts = vals.map(function (v, i) {
        return [(i / (vals.length - 1)) * W, pad + (1 - (v - min) / span) * (H - pad * 2)];
      });
      var line = smoothPath(pts);
      var area = line + " L" + W + "," + H + " L0," + H + " Z";
      var id = "g" + Math.random().toString(36).slice(2, 8);
      clone.innerHTML =
        '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Grafik">' +
        '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="' + color + '" stop-opacity="0.22"/>' +
        '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
        '<path d="' + area + '" fill="url(#' + id + ')"/>' +
        '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
    }

    tabs.forEach(function (t) {
      t.addEventListener("click", function () {
        showTab(t.getAttribute("data-tab"));
      });
    });
    showTab("week");
  }

  /* ---------- AI chat ---------- */
  var chat = $("[data-chat]");
  if (chat) {
    var body = $(".chat-body", chat);
    var form = $(".chat-form", chat);
    var input = $("input", form);

    var botSvg =
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3v4M17 5h4"/></svg>';

    // Bilimlar bazasi: har bir savol mavzusi uchun alohida javob.
    // Eng uzun mos kelgan kalit so'z (ibora) g'olib bo'ladi.
    var ANSWERS = [
      // ---- UYQU ----
      { k: ["uyqu vaqt", "uyqu rejim", "sozlayman", "qachon yotay", "nechada yot"],
        a: "Uyqu vaqtini sozlash uchun 3–4 kun ichida har kuni 15 daqiqadan erta yoting: masalan, 00:00 dan 23:45 ga, keyin 23:30 ga. Dam olish kunlari ham uyg‘onish vaqtini 1 soatdan ko‘p o‘zgartirmang. Kattalar uchun maqbul uyqu 7–9 soat." },
      { k: ["kechqurun nima ich", "nima ichsam", "uyqu oldidan ich", "uxlashdan oldin ich"],
        a: "Kechqurun iliq sut, beboshgul (romashka) yoki yalpiz choyi qulay. Uxlashdan 6–8 soat oldin kofe, kuchli qora choy va energetik ichimliklardan, kechasi esa ko‘p suyuqlikdan saqlaning, aks holda tunda tez-tez uyg‘onasiz." },
      { k: ["uygonib", "uyg onib", "tunda uyg", "uyqum qoch", "uyqum buz"],
        a: "Tunda uyg‘onib ketishning keng tarqalgan sabablari: kechqurun kofein, og‘ir ovqat, xonaning issiqligi va yorug‘ligi, telefon, stress. Xonani salqin (18–20°C) va qorong‘i qiling, uxlashdan 1 soat oldin ekranlarni o‘chiring. Agar bu haftalab davom etsa yoki kunduzi juda charchasangiz, shifokorga murojaat qiling." },
      { k: ["nafas", "relaks", "tinchlan"],
        a: "4-7-8 mashqi: 4 soniya burundan nafas oling, 7 soniya ushlab turing, 8 soniya og‘izdan sekin chiqaring. Yotishdan oldin 4–5 marta takrorlang. Qorin bilan nafas olish ham yurak urishini sekinlashtirib, uyquga ketishni osonlashtiradi." },
      { k: ["uyqu", "uxla", "uxlay"],
        a: "Uyqu sifatini yaxshilash uchun har kuni bir vaqtda uxlashga yoting, uyqudan 1 soat oldin ekranlardan uzoqlashing, xonani salqin va qorong‘i tuting, tushdan keyin kofein ichmang." },

      // ---- OVQATLANISH ----
      { k: ["oqsil", "protein"],
        a: "Oqsilga boy taomlar: tovuq ko‘kragi (100 g da ~31 g oqsil), tuxum (bittasida ~6 g), baliq, tvorog/suzma, yunon yogurti, mosh va loviya, yasmiq, yong‘oq. Har ovqatda kaftingizdek porsiya oqsil qo‘shish yetarli." },
      { k: ["kechki ovqat", "kechqurun yey", "kechki taom"],
        a: "Kechki ovqatni uxlashdan 2–3 soat oldin yeng va yengil qiling: bug‘da pishgan baliq yoki tovuq, sabzavotli salat, grechka. Yog‘li, qovurilgan va juda shirin taomlardan saqlaning, ular uyquni buzishi mumkin." },
      { k: ["gazak", "tamaddi", "atirma", "yengil ovqat"],
        a: "Sog‘lom gazaklar: bir hovuch yong‘oq yoki bodom (~30 g), olma yoki banan, yogurt, bodring va sabzi tayoqchalari, qaynatilgan tuxum. Shirinliklar va chips o‘rniga shularni tanlang, bir martalik gazak taxminan 100–200 kkal bo‘lsin." },
      { k: ["kaloriyani", "kamaytir", "ozish", "ozdir", "ozay", "vazn tashla", "semiz"],
        a: "Kaloriyani kamaytirish uchun shirin ichimliklarni suvga almashtiring, porsiyani biroz kichraytiring, sabzavotni ko‘paytiring, qovurilgan o‘rniga qaynatilgan yoki pishirilgan taomni tanlang. Sog‘lom tezlik haftasiga 0,5 kg atrofida. Qattiq ochlik dietalari tavsiya etilmaydi." },
      { k: ["vazn ol", "semirmoq", "vazn ort", "yoginlash", "tola"],
        a: "Vazn olish uchun kunlik kaloriyani 300–500 kkal ko‘paytiring: yong‘oq, avokado, guruch, makaron, sut mahsulotlari qo‘shing va kuch mashqlari bilan birga olib boring, shunda vazn mushak hisobiga ortadi." },
      { k: ["nonushta", "ertalabki ovqat", "ertalab yey"],
        a: "Yaxshi nonushta oqsil va murakkab uglevodni birlashtiradi: tuxum va to‘liq donli non, suli bo‘tqasi yogurt bilan, tvorog va meva. Shakarli yormalar va pirojniylardan saqlaning, ular tezda ochiqtiradi." },
      { k: ["vitamin", "mineral", "dori"],
        a: "Ko‘pchilik vitamin va minerallarni xilma-xil ovqatdan oladi: sabzavot, meva, yong‘oq, baliq, sut mahsulotlari. Vitamin yoki qo‘shimchalarni qabul qilishdan oldin qon tahlili va shifokor maslahatiga tayaning, o‘zboshimchalik bilan ko‘p ichmang." },
      { k: ["shakar", "shirinlik", "shirin"],
        a: "Qo‘shilgan shakar kuniga taxminan 25–35 g (6–8 choy qoshiq) dan oshmasligi tavsiya etiladi. Gazlangan ichimliklar va sharbatlar o‘rniga suv, shakarsiz choy yoki mevani tanlang, shirinlikni asta kamaytirib boring." },
      { k: ["ovqatlan", "menyu", "nima yey", "qanday ovqat", "ovqat"],
        a: "Bugungi tabaq modeli: yarmi sabzavot va meva, choragi oqsil (tovuq, baliq, tuxum, dukkaklilar), choragi murakkab uglevod (grechka, guruch, to‘liq donli non). Nonushtada tuxum yoki suli, tushlikda oqsilli salat yoki sho‘rva, kechqurun yengil taom tanlang." },

      // ---- SUV ----
      { k: ["mashq paytida", "mashq vaqtida", "mashqda suv", "sport paytida", "mashq qilganda", "mashq paytida suv"],
        a: "Mashqdan 2 soat oldin 400–500 ml, mashq paytida har 15–20 daqiqada 150–250 ml, mashqdan keyin esa yo‘qotilgan terga qarab yana 500 ml atrofida suv iching. Uzoq (1 soatdan ortiq) va issiq paytdagi mashqda elektrolit qo‘shilgan ichimlik foydali bo‘lishi mumkin." },
      { k: ["choy va kofe", "kofe", "choy", "kofein"],
        a: "Choy va kofe ham suyuqlik beradi, lekin ular suvning to‘liq o‘rnini bosmaydi: kofein ozgina siydik haydovchi ta’sir qiladi. Kuniga 3–4 piyoladan ko‘p kofe ichmang va suv ichishni davom ettiring. Kechqurun kofeinsiz ichimlik tanlang." },
      { k: ["suv kam", "kam ichsam", "suv ichmasam", "suvsizlan", "tanqis"],
        a: "Suv yetishmasa charchoq, bosh og‘rig‘i, diqqat pasayishi, og‘iz qurishi, to‘q sariq siydik va qabziyat bo‘lishi mumkin. Kuchli holatda (bosh aylanishi, siydik deyarli chiqmasligi) shifokorga murojaat qiling. Kun davomida bir tekis ichish eng yaxshisi." },
      { k: ["eslab qol", "eslat", "unutmay", "odat qil"],
        a: "Suv ichishni eslab qolish uchun: har uyg‘onganda va har ovqatdan oldin bir stakan iching, stol ustida suv shishasini ko‘rinadigan joyga qo‘ying, telefonga har 2 soatga eslatma qo‘ying. HealthMate dagi suv hisoblagichida har bir stakanni belgilab boring." },
      { k: ["suv jadval", "suv tartib", "qancha suv", "necha stakan", "suv ich", "suv"],
        a: "Kattalar uchun kuniga taxminan 2–2,5 litr suyuqlik (8–10 stakan) tavsiya etiladi. Ertalab bir stakan bilan boshlang, keyin har 2 soatda bittadan iching. Issiq havo va mashq kunlarida ko‘proq kerak bo‘ladi." },

      // ---- MASHQ ----
      { k: ["qiyinlash", "murakkablash", "kuchaytir", "intensiv", "zerikdi"],
        a: "Mashqni qiyinlashtirish uchun bittasini tanlang: takrorlashni 2–3 ga ko‘paytiring, dam olish vaqtini 15–30 soniyaga qisqartiring, sekin bajaring (3 soniya tushish), bir oyoqli variantlarga o‘ting yoki yuk (rezina, gantel) qo‘shing. Har hafta faqat bitta o‘zgarish qiling." },
      { k: ["haftalik mashq", "mashq jadval", "hafta mashq", "mashq reja", "mashqlar reja", "dastur"],
        a: "Boshlovchilar uchun haftalik reja: Du — 30 daqiqa piyoda; Se — kuch mashqlari (o‘tirib-turish, shiftga turtish, plank); Ch — dam yoki yengil cho‘zilish; Pa — kuch mashqlari; Ju — 30 daqiqa tez yurish; Sh — yoqqan faollik (suzish, velosiped); Ya — dam. Har mashqdan oldin 5 daqiqa qizish." },
      { k: ["mashqdan keyin", "mashqdan song", "sportdan keyin"],
        a: "Mashqdan keyin 1–2 soat ichida oqsil va uglevodni birga oling: tovuq va guruch, tvorog va banan, yogurt va meva. Yetarli suv iching va 5–10 daqiqa cho‘zilish qiling, shunda mushaklar tezroq tiklanadi." },
      { k: ["qorin", "press", "bel", "yog yoq"],
        a: "Qorin mushaklari uchun: plank (3×30 soniya), velosiped mashqi (3×15), oyoq ko‘tarish (3×10), tog‘ chiqish (3×20 soniya). Biroq qorin yog‘ini faqat shu joyga mashq qilib yo‘qotib bo‘lmaydi: umumiy kardio, ovqatlanish va uyqu ham muhim." },
      { k: ["qadam", "yurish", "piyoda"],
        a: "Kuniga 7 000–10 000 qadam ko‘pchilik uchun yaxshi maqsad. Agar hozir kam yursangiz, har hafta 1 000 qadamdan qo‘shing: liftdan foydalanmang, telefonda gaplashganda yuring, ovqatdan keyin 10–15 daqiqa sayr qiling." },
      { k: ["uyda mashq", "uyda", "mashq", "sport", "faollik", "trenirovka"],
        a: "Uyda 20 daqiqalik mashq: 3 daqiqa qizish, so‘ng 3 aylana — o‘tirib-turish ×12, shiftga turtish ×10, plank 30 soniya, joyida yugurish 30 soniya; aylanalar orasida 30 soniya dam. Oxirida 3 daqiqa cho‘zilish. Qiynalsangiz takrorlashni kamaytiring." },

      // ---- BOSHQA ----
      { k: ["stress", "asab", "xavotir", "tashvish", "bezovta"],
        a: "Stressni kamaytirish uchun: kuniga 10–15 daqiqa sayr, sekin chuqur nafas olish mashqlari, uyquni yetarli qilish, kofeinni kamaytirish va yaqinlar bilan suhbat yordam beradi. Agar tashvish haftalab davom etib kundalik hayotga xalaqit bersa, mutaxassisga murojaat qiling." },
      { k: ["charchoq", "holsiz", "energiya", "darmon"],
        a: "Charchoqning sabablari ko‘p: uyqu yetishmasligi, suv kamligi, tartibsiz ovqat, kam harakat, stress. Avval uyqu va suv rejimini tekshiring, ovqatga oqsil va murakkab uglevod qo‘shing, kunduzi qisqa sayr qiling. Sababsiz uzoq davom etsa, qon tahlili uchun shifokorga boring." },
      { k: ["bosh ogri", "bosh aylan", "isitma", "ogriq", "kasal", "shifokor", "tashxis"],
        a: "Men shifokor emasman va kasallikni aniqlay olmayman. Umumiy maslahat: yetarli suv iching va dam oling, lekin og‘riq kuchli, odatdagidan boshqacha yoki uzoq davom etsa, shifokorga murojaat qiling. Ko‘krak og‘rig‘i, nafas qisishi yoki hushdan ketishda darhol tez yordam chaqiring." },
      { k: ["rahmat", "raxmat", "sag bo"],
        a: "Arzimaydi! Yana savolingiz bo‘lsa, bemalol yozing. Sog‘lom kun tilayman!" },
      { k: ["salom", "assalom", "hayrli"],
        a: "Salom! Men HealthMate yordamchisiman. Uyqu, ovqatlanish, suv, mashq va qadamlar bo‘yicha savollarga javob bera olaman. Nimadan boshlaymiz?" },
    ];
    var FALLBACK =
      "Bu savol bo‘yicha aniq ma’lumotim yo‘q. Men quyidagi mavzularda batafsil javob bera olaman: uyqu, ovqatlanish va oqsil, kaloriya, suv, mashqlar, qadamlar, stress va charchoq. Savolni shu mavzulardan biri bilan qayta yozib ko‘ring.";

    function now() {
      var d = new Date();
      return (
        String(d.getHours()).padStart(2, "0") +
        ":" +
        String(d.getMinutes()).padStart(2, "0")
      );
    }

    function esc(s) {
      return s.replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function addMsg(text, who) {
      var m = document.createElement("div");
      m.className = "msg " + who;
      m.innerHTML =
        (who === "bot" ? '<span class="ai-ic">' + botSvg + "</span>" : "") +
        '<div class="bubble">' + esc(text) + '<span class="time">' + now() + "</span></div>";
      body.appendChild(m);
      body.scrollTop = body.scrollHeight;
      return m;
    }

    function norm(s) {
      return s.toLowerCase().replace(/[‘’ʻʼ`´']/g, "").replace(/\s+/g, " ");
    }
    // rus va ingliz tilidagi so'zlarni o'zbekcha kalitga bog'laydi
    var ALIAS = [
      [/сон|спать|уснуть|бессонн|sleep|insomnia|bedtime/i, "uyqu"],
      [/вод[аыуе]|пить|пью|water|drink|hydrat/i, "suv"],
      [/бел[ок]|протеин|protein/i, "oqsil"],
      [/ужин|dinner|supper/i, "kechki ovqat"],
      [/завтрак|breakfast/i, "nonushta"],
      [/перекус|снэк|snack/i, "gazak"],
      [/калори|похуд|calor|lose weight|weight loss/i, "kaloriyani kamaytir"],
      [/набрать вес|gain weight/i, "vazn ol"],
      [/еда|питан|food|diet|meal|eat/i, "ovqatlan"],
      [/тренир|упражн|workout|exercise|training|gym/i, "mashq"],
      [/шаг|ходьб|steps|walking/i, "qadam"],
      [/пресс|живот|abs|belly/i, "qorin"],
      [/стресс|тревог|stress|anxiety/i, "stress"],
      [/устал|усталость|энерги|tired|fatigue|energy/i, "charchoq"],
      [/кофе|чай|coffee|tea/i, "kofe"],
      [/дыхан|breath/i, "nafas"],
      [/голов|болит|врач|doctor|headache|pain/i, "bosh ogri"],
      [/витамин|vitamin/i, "vitamin"],
      [/сахар|сладк|sugar|sweet/i, "shakar"],
      [/привет|здравств|hello|hi\b|hey/i, "salom"],
      [/спасибо|thank/i, "rahmat"]
    ];
    function expand(q) {
      if (/[a-z]/i.test(q) === false && !/[а-яё]/i.test(q)) return q;
      var extra = [];
      ALIAS.forEach(function (p) { if (p[0].test(q)) extra.push(p[1]); });
      return extra.length ? q + " " + extra.join(" ") : q;
    }
    function answer(q) {
      var low = norm(expand(q));
      var best = null;
      var bestScore = 0;
      ANSWERS.forEach(function (it) {
        var score = 0;
        var top = 0;
        it.k.forEach(function (kw) {
          var k2 = norm(kw);
          if (low.indexOf(k2) !== -1) {
            score += k2.length;
            if (k2.length > top) top = k2.length;
          }
        });
        score += top * 10; // eng uzun ibora ustun
        if (score > bestScore) {
          bestScore = score;
          best = it;
        }
      });
      return best ? best.a : FALLBACK;
    }

    function send(text) {
      text = text.trim();
      if (!text) return;
      addMsg(text, "me");
      var typing = document.createElement("div");
      typing.className = "msg bot";
      typing.innerHTML =
        '<span class="ai-ic">' + botSvg + '</span><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div>';
      body.appendChild(typing);
      body.scrollTop = body.scrollHeight;
      setTimeout(function () {
        typing.remove();
        addMsg(answer(text), "bot");
      }, 900);
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      send(input.value);
      input.value = "";
    });

    // tayyor savollar: har bir suhbat uchun o'ziniki
    var suggestBox = $(".suggest", chat);
    var SUGGEST = {
      sleep: ["Uyqu vaqtimni qanday sozlayman?", "Kechqurun nima ichsam yaxshi?", "Nega tez-tez uyg‘onib ketaman?", "Uyqu uchun nafas mashqlari bormi?"],
      food: ["Oqsilga boy taomlar ayting", "Kechki ovqatga nima yeyish kerak?", "Sog‘lom gazaklar tavsiya eting", "Kaloriyani qanday kamaytiraman?"],
      workout: ["Mashqni qanday qiyinlashtiraman?", "Haftalik mashq jadvalini tuzing", "Mashqdan keyin nima yeyish kerak?", "Qorin mushaklari uchun mashqlar"],
      water: ["Suv ichishni qanday eslab qolaman?", "Choy va kofe suv o‘rnini bosadimi?", "Mashq paytida qancha suv ichay?", "Suv kam ichsam nima bo‘ladi?"],
      "default": ["Bugun qanday ovqatlanishim kerak?", "Uyqu sifatini qanday yaxshilash mumkin?", "Kuniga qancha suv ichishim kerak?", "Menga mashqlar rejasini tuzib bering"]
    };
    function renderSuggest(key) {
      if (!suggestBox) return;
      var list = SUGGEST[key] || SUGGEST["default"];
      suggestBox.innerHTML = list
        .map(function (t) { return '<button type="button" data-q="' + esc(t) + '">' + esc(t) + "</button>"; })
        .join("");
    }
    if (suggestBox) {
      suggestBox.addEventListener("click", function (e) {
        var b = e.target.closest ? e.target.closest("button") : null;
        if (b) send(b.getAttribute("data-q") || b.textContent.trim());
      });
    }

    /* ---------- Suhbatlar tarixi: har biri o'z xabarlari bilan ochiladi ---------- */
    var histList = $$(".hist", chat);
    var convs = {}; // saqlangan suhbatlar (HTML)
    var keys = ["sleep", "food", "workout", "water"];
    var curConv = "sleep";
    var newCount = 0;

    function userName() {
      return window.HM_USER && window.HM_USER.ism ? window.HM_USER.ism : "Madina";
    }

    function botHtml(inner) {
      return '<div class="msg bot"><span class="ai-ic">' + botSvg + "</span>" + inner + "</div>";
    }
    function textMsg(who, text, time) {
      var b = '<div class="bubble">' + esc(text) + '<span class="time">' + time + "</span></div>";
      return who === "bot" ? botHtml(b) : '<div class="msg me">' + b + "</div>";
    }
    function tipMsg(title, items) {
      var h = '<div class="bubble tip-box"><h4>' + esc(title) + "</h4>";
      items.forEach(function (it, i) {
        h += '<div class="tip-item"><span class="n">' + (i + 1) + "</span><div><b>" + esc(it[0]) + "</b><span>" + esc(it[1]) + "</span></div></div>";
      });
      return botHtml(h + "</div>");
    }

    function buildConv(key) {
      var name = userName();
      var h = '<div class="chat-day">Bugun</div>';
      if (key === "food") {
        h += textMsg("me", "Bugun qanday ovqatlanishim kerak?", "10:05");
        h += textMsg("bot", name + ", bugungi maqsadingiz 2 200 kkal. Oqsil biroz kam, shuning uchun menyuni muvozanatli qilib tuzdim:", "10:05");
        h += tipMsg("Bugungi ovqatlanish rejasi", [
          ["Nonushta · 420 kkal", "Avokadoli tuxum va non"],
          ["Tushlik · 580 kkal", "Tovuqli sabzavot salati"],
          ["Kechki ovqat · 510 kkal", "Losos va bug‘da pishgan sabzavot"],
          ["Yengil tamaddi · 180 kkal", "Yunon yogurti va rezavorlar"]
        ]);
        h += textMsg("me", "Oqsilni qanday ko‘paytirsam bo‘ladi?", "10:07");
        h += textMsg("bot", "Kechki ovqatga 100 g tovuq go‘shti yoki dukkakli mahsulot qo‘shing — bu taxminan 25–30 g oqsil beradi. Yog‘li va shirin taomlarni esa kamaytiring.", "10:07");
      } else if (key === "workout") {
        h += textMsg("me", "Menga uyda mashqlar rejasini tuzib bering", "11:20");
        h += textMsg("bot", name + ", uyda bajarish mumkin bo‘lgan 20 daqiqalik yengil mashq rejasi:", "11:20");
        h += tipMsg("Uyda 20 daqiqalik mashq", [
          ["Qizish · 3 daqiqa", "Joyida yurish va qo‘llarni aylantirish"],
          ["O‘tirib-turish · 3 × 12", "Har to‘plam orasida 30 soniya dam oling"],
          ["Plank · 3 × 30 soniya", "Tizzalarni to‘g‘ri tutib, qorin mushaklarini tarang qiling"],
          ["Cho‘zilish · 5 daqiqa", "Oyoq, bel va yelkalarni sekin cho‘zing"]
        ]);
        h += textMsg("bot", "Haftasiga 3–4 marta takrorlang. Mashqdan oldin va keyin bir stakan suv ichishni unutmang.", "11:21");
      } else if (key === "water") {
        h += textMsg("me", "Kuniga qancha suv ichishim kerak?", "12:40");
        h += textMsg("bot", "Siz uchun taxminan 2.5 litr, ya’ni 10 stakan suv tavsiya etiladi. Uni kun davomida teng taqsimlang:", "12:40");
        h += tipMsg("Suv ichish jadvali", [
          ["08:00 · 1 stakan", "Uyg‘onishingiz bilan"],
          ["11:00 · 2 stakan", "Ish yoki o‘qish oralig‘ida"],
          ["14:00 · 3 stakan", "Tushlikdan oldin va keyin"],
          ["17:00 · 2 stakan", "Mashq yoki sayr vaqtida"],
          ["20:00 · 2 stakan", "Kechki ovqatdan keyin, oz-ozdan"]
        ]);
        h += textMsg("me", "Eslatma qo‘yib bera olasizmi?", "12:42");
        h += textMsg("bot", "Albatta! Yuqoridagi qo‘ng‘iroqcha orqali eslatmalar keladi. Ichgan stakanlaringizni “Kunlik odatlar” sahifasida belgilab boring.", "12:42");
      }
      return h;
    }

    // birinchi (uyqu) suhbat — sahifadagi tayyor xabarlar
    convs.sleep = body.innerHTML;
    renderSuggest("sleep");

    function openConv(key, btn) {
      convs[curConv] = body.innerHTML; // joriy suhbatni saqlab qo'yamiz
      curConv = key;
      if (convs[key] == null) convs[key] = buildConv(key);
      body.innerHTML = convs[key];
      body.scrollTop = 0;
      renderSuggest(key);
      $$(".hist", chat).forEach(function (x) {
        x.classList.remove("is-active");
      });
      btn.classList.add("is-active");
    }

    function bindHist(h, key) {
      h.addEventListener("click", function () {
        if (key !== curConv) openConv(key, h);
      });
    }

    histList.forEach(function (h, i) {
      bindHist(h, keys[i] || "extra" + i);
    });

    var newChat = $("[data-new-chat]", chat);
    if (newChat) {
      newChat.addEventListener("click", function () {
        newCount++;
        var key = "new" + newCount;
        var b = histList[0].cloneNode(true);
        b.classList.remove("is-active");
        b.lastChild.textContent = " Yangi suhbat " + newCount;
        histList[0].parentNode.insertBefore(b, histList[0]);
        bindHist(b, key);
        convs[key] =
          '<div class="chat-day">Bugun</div>' +
          textMsg("bot", "Salom, " + userName() + "! Men sizning aqlli sog‘liq yordamchingizman. Bugun sizga qanday yordam bera olaman?", now());
        openConv(key, b);
        input.focus();
      });
    }

    body.scrollTop = body.scrollHeight;
  }
})(); 