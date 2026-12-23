/* Open Lanes — concept scrollytelling impact report by YoSite */
(function () {
  "use strict";
  var K = window.Kit;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = "/projects/open-lanes/img/";
  var src = function (id) { return IMG + id + ".webp"; };
  var html = document.documentElement;
  var mobile = function () { return innerWidth <= 760; };
  var RTL = html.dir === "rtl";
  /* interface strings: English, Hebrew and Arabic (spoken) */
  var STR = {
    en: { ch: "Chapter", copied: "Link copied — share the report.", pdf: "The PDF is not part of this concept — the story above is the report.", give: function (n) { return "Give ₪" + n.toLocaleString("en-US"); }, thanks: "Thank you! (Concept site — no payment was taken.)" },
    he: { ch: "פרק", copied: "הקישור הועתק — עכשיו רק לשתף.", pdf: "אין PDF בקונספט הזה — הסיפור שגללתם הוא הדוח.", give: function (n) { return "לתרום " + n.toLocaleString("en-US") + "\u00a0₪"; }, thanks: "תודה רבה! (זה אתר קונספט — לא נגבה שום תשלום.)" },
    ar: { ch: "الفصل", copied: "نسخنا الرابط — يلّا شاركه.", pdf: "ما في PDF بهالفكرة — القصة اللي مرقت عليها هي التقرير.", give: function (n) { return "تبرّع بـ " + n.toLocaleString("en-US") + "\u00a0₪"; }, thanks: "شكراً كتير! (هاد موقع تجريبي — ما في أي دفع حقيقي.)" },
  };
  var S = STR[html.lang] || STR.en;

  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6d2b79f5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var TILE_COLORS = ["coral", "pool", "sea", "sun", "lilac", "pale"];

  /* ---------------- hero collage ---------------- */
  // [image, centre x %, centre y %, width vw (desktop), depth, in front of the title]
  var HERO = [
    ["8688610", 65, 47, 12, 1.0, true, "4/3"],
    ["12615996", 33, 61, 11, 0.8, true, "3/2"],
    ["13874761", 71, 60, 6.5, 0.6, false, "3/4"],
    ["4710785", 27, 29, 8.5, 0.5, false, "4/3"],
    ["9044049", 48, 80, 8, 0.9, true, "4/3"],
    ["8028414", 70, 15, 4.2, 0.4, false, "3/4"],
    ["346780", 59, 11, 6.5, 0.5, false, "3/2"],
    ["11120195", 17, 73, 4.5, 0.3, false, "3/4"],
    ["3773651", 83, 76, 5, 0.35, false, "3/4"],
  ];
  var HERO_TILES = [[38, 16, 18, "coral"], [44, 22, 10, "pool"], [62, 74, 22, "sea"], [27, 46, 14, "sun"], [72, 36, 12, "lilac"], [56, 86, 16, "pool"], [19, 60, 10, "coral"], [81, 46, 18, "pale"]];
  // phones: keep the photos above and below the headline
  var HERO_RTL = { 0: [76, 46], 1: [22, 60], 2: [74, 65], 4: [30, 87] };
  var HERO_M = [[70, 24, 30], [27, 76, 30], [82, 73, 17], [22, 22, 22], [55, 86, 22], [88, 10, 12], [44, 11, 17]];
  var collage = $("[data-collage]"), heroItems = [];
  HERO.forEach(function (h, i) {
    if (mobile() && i > 6) return;
    if (mobile()) h = [h[0], HERO_M[i][0], HERO_M[i][1], HERO_M[i][2] / 2.3, h[4], h[5], h[6]];
    // Hebrew / Arabic headlines are shaped differently: keep the photos at their edges
    else if (RTL && HERO_RTL[i]) h = [h[0], HERO_RTL[i][0], HERO_RTL[i][1], h[3], h[4], h[5], h[6]];
    var el = document.createElement("div");
    el.className = "hc " + (h[5] ? "hc--front" : "hc--back");
    var w = mobile() ? h[3] * 2.3 : h[3];
    el.style.width = w + "vw";
    el.style.left = h[1] + "%";
    el.style.top = h[2] + "%";
    el.innerHTML = '<div class="hc__in" style="aspect-ratio:' + h[6] + '"><img src="' + src(h[0]) + '" alt="" ' + (i > 2 ? 'loading="lazy"' : "") + "></div>";
    el._d = h[4]; el._cx = h[1]; el._cy = h[2];
    collage.appendChild(el);
    heroItems.push(el);
  });
  HERO_TILES.forEach(function (t) {
    var el = document.createElement("div");
    el.className = "hc hc--back";
    el.style.left = t[0] + "%"; el.style.top = t[1] + "%";
    el.innerHTML = '<div class="hc__in hc__in--tile"><span class="tile tile--' + t[3] + '" style="position:static;width:' + t[2] + "px;height:" + t[2] + 'px"></span></div>';
    el._d = 0.3 + (t[2] / 40); el._cx = t[0]; el._cy = t[1];
    collage.appendChild(el);
    heroItems.push(el);
  });

  gsap.set(heroItems, { xPercent: -50, yPercent: -50 });

  /* ---------------- drift field ---------------- */
  var DRIFT_IMGS = ["8688140", "18122076", "870170", "19023581", "8977598", "1415810", "39816875", "20250247", "15186463"];
  (function () {
    var field = $("[data-drift-field]"), r = rng(7), placed = 0, tries = 0;
    var items = DRIFT_IMGS.map(function (id) { return { id: id }; });
    for (var t = 0; t < 16; t++) items.push({ tile: TILE_COLORS[t % TILE_COLORS.length] });
    items.forEach(function (it) {
      var x, y;
      do { x = 4 + r() * 88; y = 4 + r() * 90; tries++; } while ((it.id ? (x + 16 > 30 && x < 70 && y + 10 > 36 && y < 62) : (Math.abs(x - 50) < 18 && Math.abs(y - 50) < 8)) && tries < 600);
      var el = document.createElement("div");
      el.className = "dp";
      el.style.left = x + "%"; el.style.top = y + "%";
      if (it.id) {
        var w = (mobile() ? 18 : 6) + r() * (mobile() ? 16 : 9);
        el.style.width = w + "vw"; el.style.aspectRatio = r() > 0.5 ? "4/3" : "3/4";
        el.innerHTML = '<img src="' + src(it.id) + '" alt="" loading="lazy">';
      } else {
        var s = 8 + r() * 22;
        el.style.width = el.style.height = s + "px";
        el.style.background = "var(--" + (it.tile === "pale" ? "faint" : it.tile) + ")";
        el.style.boxShadow = "none";
      }
      el.dataset.sp = ((r() - 0.5) * 1.4).toFixed(2);
      field.appendChild(el);
      placed++;
    });
  })();

  /* ---------------- orbit ---------------- */
  var ORBIT_IMGS = ["10360300", "8688545", "20202286", "9197537", "35259240", "18122076", "9044071", "19023581", "4321565", "8688140"];
  var ring = $("[data-ring]"), orbitItems = [];
  (function () {
    var r = rng(21), list = [];
    ORBIT_IMGS.forEach(function (id) { list.push({ id: id }); });
    for (var t = 0; t < 8; t++) list.push({ tile: TILE_COLORS[(t + 2) % TILE_COLORS.length] });
    // interleave images and tiles
    list.sort(function () { return r() - 0.5; });
    list.forEach(function (it, i) {
      var el = document.createElement("div");
      el.className = "oi";
      if (it.id) {
        el.style.width = (mobile() ? 64 + r() * 40 : 70 + r() * 70) + "px";
        el.innerHTML = '<img src="' + src(it.id) + '" alt="" loading="lazy">';
      } else {
        var s = 10 + r() * 16;
        el.innerHTML = '<span class="tile tile--' + it.tile + '" style="position:static;width:' + s + "px;height:" + s + 'px"></span>';
      }
      el._a = (i / list.length) * Math.PI * 2;
      el._rf = 0.82 + r() * 0.36;
      el._yo = (r() - 0.5) * 0.25;
      ring.appendChild(el);
      orbitItems.push(el);
    });
  })();
  var orbitRot = 0, orbitOn = false, orbitP = 0;
  function layoutOrbit(time) {
    var W = innerWidth, H = innerHeight;
    var rx = Math.min(W * (mobile() ? 0.42 : 0.34), 560), ry = Math.min(H * 0.32, 300);
    var rot = orbitP * Math.PI * 1.3 + (K.reduced ? 0 : time * 0.06);
    orbitItems.forEach(function (el) {
      var a = el._a + rot;
      var depth = (Math.sin(a) + 1) / 2;
      var x = W / 2 + Math.cos(a) * rx * el._rf;
      var y = H / 2 + Math.sin(a) * ry * el._rf + el._yo * ry;
      var s = 0.7 + depth * 0.5;
      el.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) translate(-50%,-50%) scale(" + s.toFixed(3) + ")";
      el.style.zIndex = depth > 0.62 ? 6 : 2;
      el.style.opacity = (0.45 + depth * 0.55).toFixed(2);
    });
  }

  /* ---------------- next-summer tiles ---------------- */
  (function () {
    var box = $("[data-next-tiles]"), r = rng(99);
    for (var i = 0; i < 22; i++) {
      var t = document.createElement("span");
      var c = TILE_COLORS[i % TILE_COLORS.length], s = 8 + r() * 26;
      var x = r() * 100, y = r() * 100;
      if (Math.abs(x - 50) < 30 && Math.abs(y - 50) < 26) x = x < 50 ? x - 30 : x + 30;
      t.className = "tile tile--" + c;
      t.style.cssText = "left:" + Math.max(2, Math.min(96, x)) + "%;top:" + y + "%;width:" + s + "px;height:" + s + "px";
      t.dataset.sp = ((r() - 0.5) * 2).toFixed(2);
      box.appendChild(t);
    }
  })();

  /* ---------------- chapters: rail, pill, menu ---------------- */
  var chapters = [];
  $$("[data-title]").forEach(function (s) { chapters[+s.dataset.chapter - 1] = { el: s, title: s.dataset.title }; });
  var dots = $("[data-rail-dots]"), list = $("[data-menu-list]"), current = 1;
  chapters.forEach(function (c, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", S.ch + " " + (i + 1) + ": " + c.title);
    b.addEventListener("click", function () { K.scrollTo(c.el, { offset: i === 0 ? 0 : 0 }); });
    dots.appendChild(b);
    var li = document.createElement("li");
    li.innerHTML = '<a href="#"><span>[0' + (i + 1) + "]</span>" + c.title + "</a>";
    li.firstChild.addEventListener("click", function (e) { e.preventDefault(); closeMenu(); setTimeout(function () { K.scrollTo(c.el); }, 350); });
    list.appendChild(li);
  });
  function setChapter(n) {
    if (n === current) return;
    current = n;
    $$("button", dots).forEach(function (b, i) { b.classList.toggle("is-on", i === n - 1); b.classList.toggle("is-past", i < n - 1); });
    $$("a", list).forEach(function (a, i) { a.classList.toggle("is-on", i === n - 1); });
    $("[data-pill-n]").textContent = "0" + n;
  }
  current = 0; setChapter(1);

  var menu = $("[data-menu]"), menuOpen = false;
  function openMenu() { menuOpen = true; menu.classList.add("is-open"); menu.setAttribute("aria-hidden", "false"); $$("[data-menu-open]").forEach(function (b) { b.setAttribute("aria-expanded", "true"); }); K.lock(); setTimeout(function () { $("[data-menu-close]").focus({ preventScroll: true }); }, 80); }
  function closeMenu() { if (!menuOpen) return; menuOpen = false; menu.classList.remove("is-open"); menu.setAttribute("aria-hidden", "true"); $$("[data-menu-open]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); }); K.unlock(); }
  $$("[data-menu-open]").forEach(function (b) { b.addEventListener("click", openMenu); });
  $("[data-menu-close]").addEventListener("click", closeMenu);

  /* ---------------- small interactions ---------------- */
  var chip = $("[data-chip]"), pop = $("[data-chip-pop]");
  chip.addEventListener("click", function () {
    var open = pop.hidden;
    pop.hidden = !open;
    chip.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && !K.reduced) gsap.fromTo(pop, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" });
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-share]")) {
      var url = location.href.split("#")[0];
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { K.toast(S.copied); }, function () { K.toast(url); });
    }
    if (e.target.closest("[data-report]")) K.toast(S.pdf);
  });
  var give = $("[data-give]"), amt = 450;
  function giveOpen(v) { give.classList.toggle("is-open", v); give.setAttribute("aria-hidden", v ? "false" : "true"); if (v) K.lock(); else K.unlock(); }
  $("[data-give-open]").addEventListener("click", function () { giveOpen(true); });
  $$("[data-give-close]").forEach(function (b) { b.addEventListener("click", function () { giveOpen(false); }); });
  $("[data-amounts]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-amt]"); if (!b) return;
    amt = +b.dataset.amt;
    $$("[data-amt]").forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-checked", on ? "true" : "false"); });
    $("[data-give-go]").textContent = S.give(amt);
  });
  $("[data-give-go]").addEventListener("click", function () { giveOpen(false); K.toast(S.thanks); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeMenu(); if (give.classList.contains("is-open")) giveOpen(false); } });

  /* ---------------- motion ---------------- */
  var lenis = K.smooth({ lerp: 0.075 });
  K.anchors(0);
  var pillEl = $("[data-pill]"), railEl = $("[data-rail]");
  function chrome() { var on = scrollY > innerHeight * 0.6; pillEl.classList.toggle("is-on", on); railEl.classList.toggle("is-on", on); }
  if (lenis) lenis.on("scroll", chrome); else addEventListener("scroll", chrome, { passive: true });

  function scrubWords(el, from) {
    // split into words and fill them from pale to ink as the paragraph scrolls by
    if (!window.SplitText) return;
    var s = SplitText.create(el, { type: "words", wordsClass: "w" });
    if (K.reduced) { s.words.forEach(function (w) { w.style.color = "inherit"; }); return; }
    gsap.to(s.words, { color: from || "var(--ink)", stagger: 0.1, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 52%", scrub: true } });
  }

  function build() {
    /* hero: the collage scatters as you scroll */
    if (!K.reduced) {
      var heroTl = gsap.timeline({ scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "+=110%", pin: true, scrub: 0.8, invalidateOnRefresh: true } });
      heroItems.forEach(function (el) {
        var dx = (el._cx - 50) / 50, dy = (el._cy - 50) / 50;
        heroTl.to(el, {
          x: function () { return dx * innerWidth * (0.35 + el._d * 0.4); },
          y: function () { return dy * innerHeight * (0.45 + el._d * 0.5) - innerHeight * 0.25 * el._d; },
          scale: 1 + el._d * 0.5, autoAlpha: 0, ease: "power1.in", duration: 1,
        }, 0);
      });
      heroTl.to("[data-hero-title]", { scale: 0.9, yPercent: -6, ease: "none", duration: 1 }, 0)
        .to("[data-wave]", { strokeDashoffset: 0, ease: "none", duration: 0.6 }, 0.4)
        .to("[data-wave-dot]", { opacity: 1, duration: 0.1 }, 0.95);
      // gentle mouse depth
      if (K.finePointer) {
        var movers = heroItems.map(function (el) { var inner = el.firstChild; return { d: el._d, x: gsap.quickTo(inner, "x", { duration: 1, ease: "power3" }), y: gsap.quickTo(inner, "y", { duration: 1, ease: "power3" }) }; });
        addEventListener("pointermove", function (e) {
          var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
          movers.forEach(function (m) { m.x(-nx * 40 * m.d); m.y(-ny * 30 * m.d); });
        }, { passive: true });
      }
    } else {
      gsap.set("[data-wave]", { strokeDashoffset: 0 }); gsap.set("[data-wave-dot]", { opacity: 1 });
    }

    /* words fill in */
    $$("[data-scrub]").forEach(function (p) { scrubWords(p, p.closest(".lagoon") ? "var(--ink)" : null); });

    /* drift field */
    if (!K.reduced) {
      $$("[data-drift-field] .dp").forEach(function (el) {
        var sp = +el.dataset.sp;
        gsap.fromTo(el, { y: sp * innerHeight * 0.6 }, { y: -sp * innerHeight * 0.6, ease: "none", scrollTrigger: { trigger: "[data-drift]", start: "top bottom", end: "bottom top", scrub: true } });
      });
      gsap.fromTo("[data-drift-text]", { autoAlpha: 0 }, { autoAlpha: 1, ease: "none", scrollTrigger: { trigger: "[data-drift]", start: "top 30%", end: "center center", scrub: true } });
      $$("[data-next-tiles] .tile").forEach(function (t) {
        var sp = +t.dataset.sp;
        gsap.fromTo(t, { y: sp * 160 }, { y: -sp * 160, ease: "none", scrollTrigger: { trigger: ".next", start: "top bottom", end: "bottom top", scrub: true } });
      });
    } else gsap.set("[data-drift-text]", { autoAlpha: 1 });

    /* orbit */
    var orbitST = ScrollTrigger.create({
      trigger: "[data-orbit]", start: "top top", end: K.reduced ? "+=1" : "+=160%", pin: !K.reduced,
      onUpdate: function (s) { orbitP = s.progress; },
    });
    ScrollTrigger.create({ trigger: "[data-orbit]", start: "top bottom", end: function () { return orbitST.end + innerHeight; }, onToggle: function (s) { orbitOn = s.isActive; } });
    var t0 = performance.now();
    gsap.ticker.add(function () { if (orbitOn) layoutOrbit((performance.now() - t0) / 1000); });
    layoutOrbit(0);
    if (!K.reduced) gsap.from(".orbit__q > *", { autoAlpha: 0, y: 30, duration: 1.2, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-orbit]", start: "top 60%", once: true } });

    /* plunge: full-bleed numbers, then the image folds into a card */
    var arc = $("[data-arc-a]"), arcEnd = $("[data-arc-a-end]"), ringA = $("[data-ring-a]"), pillA = $("[data-ring-a-pill]");
    var arcState = { p: 0 };
    function drawArc() {
      var p = arcState.p * 0.78;
      arc.style.strokeDashoffset = 100 - p * 100;
      var ang = -Math.PI / 2 + p * Math.PI * 2;
      arcEnd.setAttribute("cx", 110 + 96 * Math.cos(ang));
      arcEnd.setAttribute("cy", 110 + 96 * Math.sin(ang));
      var r = ringA.getBoundingClientRect(), stage = $("[data-plunge-stage]").getBoundingClientRect();
      var rad = (r.width * 96) / 220;
      pillA.style.left = (r.left - stage.left + r.width / 2 + Math.cos(ang) * rad) + "px";
      pillA.style.top = (r.top - stage.top + r.height / 2 + Math.sin(ang) * rad) + "px";
    }
    var counters = $$("[data-count]");
    function count(el) {
      if (el._done) return; el._done = true;
      var o = { v: 0 }, to = +el.dataset.count;
      gsap.to(o, { v: to, duration: K.reduced ? 0 : 2, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString("en-US"); } });
    }
    var plTl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: {
      trigger: "[data-plunge]", start: "top top", end: K.reduced ? "+=1" : "+=340%", pin: !K.reduced, scrub: 0.7,
      onEnter: function () { counters.filter(function (c) { return c.closest("[data-plunge]"); }).forEach(count); },
      onUpdate: function (s) { html.classList.toggle("on-img", s.isActive && s.progress < 0.8); },
      onLeave: function () { html.classList.remove("on-img"); }, onLeaveBack: function () { html.classList.remove("on-img"); },
    } });
    plTl.fromTo(".plunge__img--a img", { scale: 1.15 }, { scale: 1, duration: 0.5 }, 0)
      .fromTo("[data-stat-a]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08, ease: "power2.out" }, 0.02)
      .fromTo([ringA, pillA], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.04)
      .to(arcState, { p: 1, duration: 0.26, onUpdate: drawArc }, 0.06)
      .to(["[data-stat-a]", ringA, pillA], { autoAlpha: 0, y: -30, duration: 0.07 }, 0.38)
      .to("[data-plunge-b]", { opacity: 1, duration: 0.1 }, 0.4)
      .fromTo("[data-plunge-b] img", { scale: 1.12 }, { scale: 1, duration: 0.4 }, 0.4)
      .fromTo("[data-stat-b]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: "power2.out" }, 0.47)
      .fromTo("[data-diagram]", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.5)
      .from(".dbox", { autoAlpha: 0, x: -20, stagger: 0.02, duration: 0.05 }, 0.5)
      .to(["[data-stat-b]", "[data-diagram]"], { autoAlpha: 0, duration: 0.05 }, 0.7)
      .fromTo("[data-plunge-stage]", { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: function () { return mobile() ? "inset(22% 8% 22% 8% round 22px)" : "inset(18% 24% 18% 24% round 26px)"; }, duration: 0.14, ease: "power2.inOut" }, 0.72)
      .fromTo("[data-plunge-card]", { autoAlpha: 0, clipPath: "inset(50% 50% 50% 50% round 20px)" }, { autoAlpha: 1, clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.12, ease: "power2.inOut" }, 0.86);
    if (K.reduced) { arcState.p = 1; drawArc(); gsap.set(["[data-stat-a]", ringA, pillA], { autoAlpha: 1 }); }
    addEventListener("resize", drawArc);

    /* card rings + counters */
    $$("[data-card-arc]").forEach(function (c) {
      gsap.fromTo(c, { strokeDashoffset: 100 }, { strokeDashoffset: 100 - +c.dataset.cardArc, duration: K.reduced ? 0 : 1.8, ease: "power3.out", scrollTrigger: { trigger: c.closest("figure"), start: "top 75%", once: true } });
    });
    counters.filter(function (c) { return !c.closest("[data-plunge]"); }).forEach(function (c) {
      ScrollTrigger.create({ trigger: c, start: "top bottom", once: true, onEnter: function () { count(c); } });
    });
    if (!K.reduced) {
      $$("[data-card]").forEach(function (c) {
        gsap.fromTo(c, { clipPath: "inset(12% 12% 12% 12%)", scale: 0.94 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 82%", once: true } });
      });
      gsap.from(".scard", { autoAlpha: 0, y: 80, duration: 1.2, stagger: 0.15, ease: "power3.out", scrollTrigger: { trigger: ".cascade", start: "top 80%", once: true } });

      /* lagoon grows from a card, then shrinks back */
      var bg = $("[data-lagoon-bg]");
      var CARD = function () { return mobile() ? "inset(0% 0% 0% 0% round 0px)" : "inset(14% 10% 14% 10% round 28px)"; };
      gsap.fromTo(bg, { clipPath: CARD }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", immediateRender: false, scrollTrigger: { trigger: "[data-lagoon]", start: "top 85%", end: "top 15%", scrub: true, invalidateOnRefresh: true } });
      gsap.fromTo(bg, { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: CARD, ease: "none", immediateRender: false, scrollTrigger: { trigger: "[data-lagoon]", start: "bottom 85%", end: "bottom 15%", scrub: true, invalidateOnRefresh: true } });
      gsap.from(".ftr__word", { yPercent: 60, autoAlpha: 0, duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: ".ftr", start: "top 92%", once: true } });
    }

    /* chapters (created last so pin spacing is known) */
    $$("[data-chapter]").forEach(function (s) {
      var t = s.parentElement && s.parentElement.classList.contains("pin-spacer") ? s.parentElement : s;
      ScrollTrigger.create({ trigger: t, start: "top 55%", end: "bottom 55%", onToggle: function (st) { if (st.isActive) setChapter(+s.dataset.chapter); } });
    });
    ScrollTrigger.create({ trigger: ".ftr", start: "top 92%", onToggle: function (st) { pillEl.classList.toggle("is-end", st.isActive); } });
    // a few tiles drifting between the sea cards
    var cas = $(".cascade"), rr = rng(5);
    for (var i = 0; i < 7; i++) {
      var tl2 = document.createElement("span"), sz = 10 + rr() * 22;
      tl2.className = "tile tile--" + TILE_COLORS[i % TILE_COLORS.length];
      tl2.style.cssText = "left:" + (rr() * 96) + "%;top:" + (rr() * 96) + "%;width:" + sz + "px;height:" + sz + "px";
      cas.appendChild(tl2);
      if (!K.reduced) gsap.fromTo(tl2, { y: (rr() - 0.5) * 300 }, { y: (rr() - 0.5) * -300, ease: "none", scrollTrigger: { trigger: cas, start: "top bottom", end: "bottom top", scrub: true } });
    }

    K.reveals();
    ScrollTrigger.refresh();
  }

  /* ---------------- loader + intro ---------------- */
  K.lock();
  var t1 = performance.now();
  Promise.all([K.loadImages(HERO.slice(0, 5).map(function (h) { return src(h[0]); })), K.fonts()]).then(function () {
    setTimeout(function () {
      scrollTo(0, 0);
      build();
      var tl = gsap.timeline({ onComplete: function () { $(".loader").remove(); K.unlock(); ScrollTrigger.refresh(); } });
      if (K.reduced) return tl.to(".loader", { autoAlpha: 0, duration: 0.3 });
      tl.to(".loader", { autoAlpha: 0, duration: 0.7, ease: "power2.inOut" })
        .from(".hero__title .ln > span", { yPercent: 110, duration: 1.4, ease: "expo.out", stagger: 0.09 }, "-=0.35")
        .from(heroItems.map(function (el) { return el.firstChild; }), { scale: 0, rotation: function () { return gsap.utils.random(-8, 8); }, duration: 1.2, ease: "back.out(1.6)", stagger: { each: 0.05, from: "center" } }, "-=1.3")
        .fromTo(".brand, .menu-btn", { autoAlpha: 0, y: -10 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" }, "-=1");
    }, Math.max(0, (K.reduced ? 0 : 1200) - (performance.now() - t1)));
  });

  K.badge();
})();
