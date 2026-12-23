/* Tnua — concept dance-company site by YoSite */
(function () {
  "use strict";
  var K = window.Kit, html = document.documentElement;
  var LANG = html.lang, RTL = html.dir === "rtl", R = K.reduced;
  var TX = {
    en: { tickets: "This is a concept site — ticketing isn't live.", soon: "Concept site — this page isn't built yet." },
    he: { tickets: "זה אתר קונספט — מכירת הכרטיסים לא פעילה.", soon: "אתר קונספט — הדף הזה עוד לא קיים." },
  };
  var L = TX[LANG] || TX.en;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mobile = window.matchMedia("(max-width:820px)").matches;

  K.smooth({ lerp: 0.085 });
  K.badge();

  /* ---------- loader → intro video → glitch → hero ---------- */
  var ld = $("[data-ld]"), video = $("[data-ld-video]");
  var started = false;
  var heroTl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  if (!R) {
    heroTl.from("[data-hero-fig]", { yPercent: 14, opacity: 0, duration: 1.6 }, 0)
      .from("[data-hero-pat] span", { opacity: 0, x: function (i) { return (i ? -1 : 1) * 80; }, duration: 1.8, stagger: 0.08 }, 0)
      .from("[data-hdr]", { y: -30, opacity: 0, duration: 1 }, 0.3)
      .from("[data-hero-in]", { y: 30, opacity: 0, duration: 1.1, stagger: 0.12 }, 0.45);
  }
  function heroIn() {
    if (started) return; started = true;
    html.classList.add("is-in");
    heroTl.play();
    K.unlock();
  }
  function drawSig(p, tl, at) {
    if (!p || R) return;
    var len = p.getTotalLength();
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    var tw = { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" };
    if (tl) tl.to(p, tw, at); else return tw;
  }
  drawSig($("[data-sig]"), heroTl, 0.8);
  function finish() {
    if (!ld || ld._done) return; ld._done = true;
    gsap.killTweensOf(ld);
    ld.classList.add("is-glitch");
    heroIn();
    setTimeout(function () {
      gsap.to(ld, { opacity: 0, duration: 0.25, onComplete: function () { ld.remove(); if (video) video.pause(); } });
    }, R ? 0 : 520);
  }
  if (!ld || R) {
    if (ld) ld.remove();
    heroIn();
  } else {
    K.lock();
    window.scrollTo(0, 0);
    var pct = $("[data-ld-pct]"), fill = $("[data-ld-fill]"), vid = $("[data-ld-vid]");
    var shown = { v: 0 }, real = 0;
    var meter = gsap.to(shown, { v: 100, duration: 1.8, ease: "power2.inOut", paused: true });
    var draw = function () { var v = Math.min(shown.v, real); pct.textContent = Math.round(v); fill.style.clipPath = "inset(" + (100 - v) + "% 0 0 0)"; };
    gsap.ticker.add(draw);
    meter.play();
    var srcs = ["/projects/tnua/img/hero.webp", "/projects/tnua/img/card1.webp", "/projects/tnua/img/card2.webp", "/projects/tnua/img/card3.webp"];
    var waitVideo = new Promise(function (res) {
      if (video.readyState >= 3) return res();
      video.addEventListener("canplaythrough", res, { once: true });
      video.addEventListener("error", res, { once: true });
      setTimeout(res, 4000);
    });
    var n = 0, total = srcs.length + 1;
    waitVideo.then(function () { n++; real = (n / total) * 100; });
    Promise.all([K.loadImages(srcs, function (k) { real = ((k + n) / total) * 100; }), waitVideo, K.fonts(2000)]).then(function () {
      real = 100;
      var go = function () {
        if (shown.v < 100) return gsap.delayedCall(0.1, go);
        gsap.ticker.remove(draw);
        draw();
        ld.classList.add("is-video");
        var p = video.play(); if (p && p.catch) p.catch(function () {});
        var w = { x: -30 };
        var clip = function () { var x = w.x; vid.style.clipPath = "polygon(" + (RTL ? (100 - x) + "% 0,130% 0,130% 100%," + (130 - x) + "% 100%" : "-30% 0," + x + "% 0," + (x - 30) + "% 100%,-30% 100%") + ")"; };
        var tl = gsap.timeline();
        tl.to(w, { x: 130, duration: 1.05, ease: "power3.inOut", onUpdate: clip })
          .fromTo("[data-ld-big]", { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.6, ease: "expo.out" }, 0.45)
          .from(".ld__tag", { opacity: 0, y: 14, duration: 0.8 }, 0.9)
          .add(finish, 3.1);
        ld._tl = tl;
      };
      gsap.delayedCall(0.25, go);
    });
    $("[data-ld-skip]").addEventListener("click", function () { if (ld._tl) ld._tl.kill(); finish(); });
  }

  /* ---------- header colour over dark sections (created after the pins so positions include them) ---------- */
  var hdr = $("[data-hdr]"), darkOn = new Set();
  function hdrToggles() {
    $$(".dark").forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec, start: "top 36px", end: "bottom 36px",
        onToggle: function (s) { s.isActive ? darkOn.add(sec) : darkOn.delete(sec); hdr.classList.toggle("is-dark", darkOn.size > 0); },
      });
    });
  }

  /* ---------- menu ---------- */
  var menu = $("[data-menu]"), menuBtn = $("[data-menu-open]");
  function setMenu(on) {
    menu.classList.toggle("is-open", on);
    menu.setAttribute("aria-hidden", on ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) { K.lenis && K.lenis.stop(); gsap.fromTo(".menu__nav a", { x: RTL ? 40 : -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, stagger: 0.05, delay: 0.15, ease: "expo.out" }); $(".menu__x").focus(); }
    else { K.lenis && K.lenis.start(); menuBtn.focus(); }
  }
  menuBtn.addEventListener("click", function () { setMenu(true); });
  $$("[data-menu-close]").forEach(function (b) { b.addEventListener("click", function () { setMenu(false); }); });
  $$(".menu__nav a, .menu__logo").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  $$("[data-tickets]").forEach(function (b) { b.addEventListener("click", function () { K.toast(L.tickets); }); });
  $$("[data-soon]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); K.toast(L.soon); }); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href") === "#") return;
    var t = $(a.getAttribute("href")); if (!t) return;
    e.preventDefault();
    if (K.lenis) K.lenis.scrollTo(t, { duration: 1.6 }); else t.scrollIntoView({ behavior: R ? "auto" : "smooth" });
  });

  /* ---------- modal (clips + photos) ---------- */
  var modal = $("[data-modal]"), media = $("[data-modal-media]"), mt = $("[data-modal-t]"), lastFocus = null;
  function openModal(node, title) {
    lastFocus = document.activeElement;
    media.innerHTML = ""; media.appendChild(node); mt.textContent = title || "";
    modal.classList.add("is-open"); modal.setAttribute("aria-hidden", "false");
    K.lenis && K.lenis.stop();
    $(".modal__x").focus();
  }
  function closeModal() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", "true");
    var v = $("video", media); if (v) v.pause();
    K.lenis && K.lenis.start();
    if (lastFocus) lastFocus.focus();
  }
  $$("[data-modal-close]").forEach(function (b) { b.addEventListener("click", closeModal); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); if (menu.classList.contains("is-open")) setMenu(false); } });
  $$("[data-play]").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = +b.getAttribute("data-play") || 7;
      var v = document.createElement("video");
      v.src = "/projects/tnua/vid/m" + n + ".mp4"; v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.controls = true;
      v.setAttribute("poster", "/projects/tnua/img/card" + n + ".webp");
      openModal(v, b.getAttribute("data-title") || "");
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
  });
  $$("[data-zoom]").forEach(function (b) {
    b.addEventListener("click", function () {
      var im = new Image(); im.src = b.getAttribute("data-zoom"); im.alt = b.getAttribute("data-title") || "";
      openModal(im, b.getAttribute("data-title"));
    });
  });

  K.reveals();
  if (R) { hdrToggles(); return; }

  /* ---------- hero: scroll + pointer parallax ---------- */
  gsap.to("[data-hero-figw]", { yPercent: 10, scale: 0.94, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } });
  gsap.to("[data-hero-pat]", { yPercent: 18, ease: "none", scrollTrigger: { trigger: "[data-hero]", start: "top top", end: "bottom top", scrub: true } });
  if (K.finePointer) {
    var px = gsap.quickTo("[data-hero-pat]", "x", { duration: 1.2, ease: "power3" });
    var fx = gsap.quickTo("[data-hero-fig]", "x", { duration: 1.4, ease: "power3" });
    $("[data-hero]").addEventListener("pointermove", function (e) {
      var k = e.clientX / innerWidth - 0.5; px(k * -50); fx(k * 16);
    });
  }

  /* ---------- works: diagonal rise + pinned horizontal reel ---------- */
  var works = $("[data-works]"), track = $("[data-track]"), ruler = $("[data-ruler]");
  gsap.fromTo(works, { "--cut": mobile ? "14vh" : "26vh" }, { "--cut": "0vh", ease: "none", scrollTrigger: { trigger: works, start: "top bottom", end: "top top", scrub: true } });
  var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
  var reel = gsap.timeline({ scrollTrigger: { trigger: works, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
  reel.to(track, { x: function () { return (RTL ? 1 : -1) * dist(); }, ease: "none" }, 0)
      .to(ruler, { x: function () { return (RTL ? 1 : -1) * dist() * 0.7; }, ease: "none" }, 0)
      .fromTo(".works__t span", { xPercent: 0 }, { xPercent: RTL ? 12 : -12, ease: "none" }, 0);
  $$(".wk").forEach(function (li, i) {
    gsap.from(li.querySelector(".wk__card"), { rotate: (i % 2 ? 1 : -1) * 8, y: 60, ease: "none",
      scrollTrigger: { trigger: li, containerAnimation: reel, start: RTL ? "right left" : "left right", end: RTL ? "center center" : "center center", scrub: true } });
  });

  /* ---------- dot-matrix word ---------- */
  (function () {
    var sec = $("[data-dots]"), cv = $("[data-dots-cv]"), ctx = cv.getContext("2d");
    var word = $("[data-dots-word]").textContent, P = [], W, H, dpr, prog = 0, step;
    function build() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      step = Math.max(4, Math.round(W / 180));
      var off = document.createElement("canvas"); off.width = W; off.height = H;
      var o = off.getContext("2d"), fam = getComputedStyle(html).getPropertyValue("--disp");
      var size = Math.min(H * 0.5, W * (LANG === "he" ? 0.6 : 0.3));
      o.font = (LANG === "he" ? "700 " : "400 ") + size + "px " + fam;
      o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#fff";
      if (RTL) o.direction = "rtl";
      var fit = Math.min(1, (W * 0.9) / o.measureText(word).width);
      o.font = (LANG === "he" ? "700 " : "400 ") + size * fit + "px " + fam;
      o.fillText(word, W / 2, H * 0.47);
      var d = o.getImageData(0, 0, W, H).data; P = [];
      for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) {
        if (d[(y * W + x) * 4 + 3] > 128) {
          var a = Math.random() * Math.PI * 2, r = (0.5 + Math.random()) * Math.max(W, H) * 0.6;
          P.push({ tx: x, ty: y, sx: W / 2 + Math.cos(a) * r, sy: H / 2 + Math.sin(a) * r, dx: (Math.random() - 0.5) * W * 0.5, dy: -H * (0.4 + Math.random() * 0.8), k: Math.random() });
        }
      }
      render();
    }
    function ease(t) { return 1 - Math.pow(1 - t, 3); }
    function render() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var s = Math.max(2, step * 0.62);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        var a = Math.min(1, Math.max(0, (prog - p.k * 0.18) / 0.36)), e = ease(a);
        var dz = Math.min(1, Math.max(0, (prog - 0.64 - p.k * 0.12) / 0.26)), ez = dz * dz;
        var x = p.sx + (p.tx - p.sx) * e + p.dx * ez, y = p.sy + (p.ty - p.sy) * e + p.dy * ez;
        var al = (0.18 + 0.82 * e) * (1 - dz);
        if (al <= 0.01) continue;
        ctx.fillStyle = e > 0.96 && dz === 0 ? "rgba(220,174,90," + al + ")" : "rgba(220,200,190," + al * 0.7 + ")";
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    var ready = document.fonts && document.fonts.load ? document.fonts.load((LANG === "he" ? "700 80px Karantina" : "80px Anton"), word) : Promise.resolve();
    ready.then(build, build);
    ScrollTrigger.create({ trigger: sec, start: "top 60%", end: "bottom bottom", onUpdate: function (st) { prog = st.progress; render(); } });
    ScrollTrigger.addEventListener("refreshInit", function () { if (cv.clientWidth !== W || cv.clientHeight !== H) build(); });
    gsap.from(".dots__c", { opacity: 0, y: 20, duration: 1, scrollTrigger: { trigger: sec, start: "top 20%" } });
  })();

  /* ---------- quote: polaroids fly in, stack, leave ---------- */
  (function () {
    var ps = $$("[data-qp]");
    var from = [[-80, -70, -38], [85, -40, 30], [-75, 60, 24], [80, 70, -28], [0, 110, 12]];
    var rest = [[-3, -2, -7], [4, 1, 6], [-2, 3, -3], [3, -2, 4], [0, 0, -1]];
    var tl = gsap.timeline({ scrollTrigger: { trigger: "[data-quote]", start: "top top", end: "bottom bottom", scrub: 0.8 } });
    tl.from(".quote__t", { opacity: 0, y: 60, duration: 0.12 }, 0)
      .from(".quote footer", { opacity: 0, y: 30, duration: 0.1 }, 0.06);
    ps.forEach(function (p, i) {
      gsap.set(p, { xPercent: -50, yPercent: -50, x: from[i][0] + "vw", y: from[i][1] + "vh", rotate: from[i][2] });
      tl.to(p, { x: rest[i][0] + "vw", y: rest[i][1] + "vh", rotate: rest[i][2], duration: 0.18, ease: "power3.out" }, 0.18 + i * 0.09);
    });
    tl.to(".quote blockquote", { opacity: 0.25, duration: 0.2 }, 0.3)
      .to(ps, { y: "-=120vh", rotate: "+=12", duration: 0.22, stagger: 0.03, ease: "power2.in" }, 0.78)
      .to(".quote blockquote", { opacity: 1, duration: 0.12 }, 0.84);
  })();

  /* ---------- collaborations: scroll-stepped slider ---------- */
  (function () {
    var figs = $$("[data-cl-fig]"), items = $$("[data-cl-item]"), dots = $$(".cl__dots i"), num = $("[data-cl-n]"), cur = -1;
    function set(i) {
      if (i === cur) return;
      var dir = i > cur ? 1 : -1, prev = figs[cur];
      if (prev) gsap.to(prev, { opacity: 0, y: -40 * dir, scale: 0.96, duration: 0.5, ease: "power2.in", overwrite: true });
      gsap.fromTo(figs[i], { opacity: 0, y: 70 * dir, scale: 1.04 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "expo.out", delay: prev ? 0.15 : 0, overwrite: true });
      items.forEach(function (it, k) { it.classList.toggle("is-on", k === i); });
      dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
      num.textContent = (i < 9 ? "0" : "") + (i + 1);
      cur = i;
    }
    set(0);
    ScrollTrigger.create({ trigger: "[data-collab]", start: "top top", end: "bottom bottom", onUpdate: function (st) { set(Math.min(figs.length - 1, Math.floor(st.progress * figs.length * 0.999))); } });
    gsap.from(".collab__t span", { yPercent: 40, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: "[data-collab]", start: "top 60%" } });
    var row = $("[data-marq]");
    var mq = gsap.to(row, { xPercent: -50, ease: "none", duration: 34, repeat: -1 });
    if (K.lenis) K.lenis.on("scroll", function (l) { gsap.to(mq, { timeScale: 1 + Math.min(Math.abs(l.velocity) / 12, 4), duration: 0.4, overwrite: true }); });
  })();

  /* ---------- school: photo strip slides as you pass ---------- */
  (function () {
    var row = $("[data-row]");
    var span = function () { return Math.max(0, row.scrollWidth - innerWidth); };
    gsap.fromTo(row, { x: function () { return (RTL ? -1 : 1) * innerWidth * 0.04; } }, {
      x: function () { return (RTL ? 1 : -1) * span(); }, ease: "none",
      scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 0.5, invalidateOnRefresh: true },
    });
    gsap.from(".tile", { clipPath: "inset(100% 0 0 0)", duration: 1.3, stagger: 0.06, ease: "expo.inOut", scrollTrigger: { trigger: row, start: "top 85%" } });
  })();

  /* ---------- backstage: polaroids drift up at their own speeds ---------- */
  $$("[data-wp]").forEach(function (el, i) {
    var sp = [1.1, 0.7, 1.4, 0.9, 1.25, 0.6, 1.0, 1.35, 0.8, 1.15][i] || 1;
    gsap.fromTo(el, { y: sp * 40 + "vh" }, { y: -sp * 60 + "vh", ease: "none", scrollTrigger: { trigger: "[data-back]", start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ---------- footer ---------- */
  var sig2 = $("[data-sig2]");
  if (sig2) { var tw = drawSig(sig2); tw.scrollTrigger = { trigger: "[data-ftr]", start: "top 40%" }; gsap.to(sig2, tw); }
  gsap.from(".ftr__fig", { yPercent: 12, opacity: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: "[data-ftr]", start: "top 50%" } });

  hdrToggles();
  addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
