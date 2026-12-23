/*!
 * YoSite concept kit — shared motion helpers for the showcase sites.
 * Needs gsap + ScrollTrigger (+ SplitText, Lenis when available).
 */
(function () {
  "use strict";
  var doc = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var K = (window.Kit = { reduced: reduced, finePointer: finePointer, lenis: null });

  if (window.gsap) {
    var plugins = [window.ScrollTrigger, window.SplitText, window.CustomEase, window.Flip, window.Observer].filter(Boolean);
    gsap.registerPlugin.apply(gsap, plugins);
    gsap.config({ nullTargetWarn: false });
  }

  /* ---------- smooth scroll ---------- */
  K.smooth = function (opts) {
    if (reduced || !window.Lenis) return null;
    var lenis = new Lenis(Object.assign({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 1 }, opts || {}));
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    K.lenis = lenis;
    return lenis;
  };

  K.scrollTo = function (target, o) {
    o = o || {};
    var el = typeof target === "string" ? document.querySelector(target) : target;
    if (K.lenis) {
      K.lenis.scrollTo(el == null ? target : el, {
        offset: o.offset || 0,
        duration: o.duration || 1.5,
        immediate: !!o.immediate,
        easing: function (t) { return 1 - Math.pow(1 - t, 4); },
      });
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: reduced || o.immediate ? "auto" : "smooth" });
    } else if (el) {
      var y = el.getBoundingClientRect().top + window.scrollY + (o.offset || 0);
      window.scrollTo({ top: y, behavior: reduced || o.immediate ? "auto" : "smooth" });
    }
  };

  K.anchors = function (offset) {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var id = a.getAttribute("href");
      if (!id || id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      K.scrollTo(el, { offset: typeof offset === "function" ? offset() : offset || 0 });
    });
  };

  var locks = 0;
  K.lock = function () {
    locks++;
    if (K.lenis) K.lenis.stop();
    doc.classList.add("kit-locked");
  };
  K.unlock = function () {
    locks = Math.max(0, locks - 1);
    if (locks) return;
    if (K.lenis) K.lenis.start();
    doc.classList.remove("kit-locked");
  };

  /* ---------- assets ---------- */
  K.loadImages = function (srcs, onProgress) {
    var done = 0;
    return Promise.all(
      srcs.map(function (src) {
        return new Promise(function (res) {
          var img = new Image();
          img.decoding = "async";
          var finish = function () {
            done++;
            if (onProgress) onProgress(done / srcs.length);
            res();
          };
          img.onload = function () { (img.decode ? img.decode() : Promise.resolve()).then(finish, finish); };
          img.onerror = finish;
          img.src = src;
        });
      })
    );
  };

  K.fonts = function (timeout) {
    if (!document.fonts || !document.fonts.ready) return Promise.resolve();
    return Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, timeout || 2500); })]);
  };

  /* ---------- reveals ---------- */
  function show(el) { el.style.visibility = "visible"; }

  K.split = function (el, o) {
    o = o || {};
    if (!window.SplitText || reduced) { show(el); return null; }
    var type = o.type || el.getAttribute("data-split") || "lines";
    if (type === "" ) type = "lines";
    var by = type.indexOf("chars") > -1 ? "chars" : type.indexOf("words") > -1 ? "words" : "lines";
    var split = SplitText.create(el, {
      type: by === "lines" ? "lines" : "lines," + by,
      mask: "lines",
      linesClass: "kit-line",
      autoSplit: true,
      onSplit: function (self) {
        show(el);
        var targets = self[by];
        var anim = {
          yPercent: o.y == null ? 105 : o.y,
          rotate: o.rotate || 0,
          duration: o.duration || 1.15,
          ease: o.ease || "expo.out",
          stagger: o.stagger == null ? (by === "chars" ? 0.025 : by === "words" ? 0.05 : 0.09) : o.stagger,
          delay: o.delay || parseFloat(el.getAttribute("data-delay") || 0),
        };
        if (o.immediate || el.hasAttribute("data-now")) return gsap.from(targets, anim);
        anim.scrollTrigger = { trigger: el, start: o.start || "top 88%", once: true };
        return gsap.from(targets, anim);
      },
    });
    return split;
  };

  K.reveals = function (root) {
    root = root || document;
    root.querySelectorAll("[data-split]:not([data-manual])").forEach(function (el) { K.split(el); });

    root.querySelectorAll("[data-fade]").forEach(function (el) {
      if (reduced) return show(el);
      gsap.fromTo(el, { autoAlpha: 0, y: parseFloat(el.getAttribute("data-fade")) || 28 }, {
        autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out",
        delay: parseFloat(el.getAttribute("data-delay") || 0),
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });

    root.querySelectorAll("[data-clip]").forEach(function (el) {
      var dir = el.getAttribute("data-clip") || "up";
      var from = { up: "inset(100% 0% 0% 0%)", down: "inset(0% 0% 100% 0%)", left: "inset(0% 100% 0% 0%)", right: "inset(0% 0% 0% 100%)", center: "inset(50% 50% 50% 50%)" }[dir] || "inset(100% 0% 0% 0%)";
      var img = el.querySelector("img");
      if (reduced) { el.style.clipPath = "none"; return; }
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 85%", once: true }, delay: parseFloat(el.getAttribute("data-delay") || 0) });
      tl.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" });
      if (img) tl.fromTo(img, { scale: 1.35 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0.1);
    });

    if (!reduced) {
      root.querySelectorAll("[data-speed]").forEach(function (el) {
        var s = parseFloat(el.getAttribute("data-speed")) || 0.15;
        gsap.fromTo(el, { yPercent: -s * 100 }, {
          yPercent: s * 100, ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    }
  };

  /* ---------- micro interactions ---------- */
  K.magnetic = function (selector, strength) {
    if (!finePointer || reduced) return;
    document.querySelectorAll(selector).forEach(function (el) {
      var s = strength || 0.3;
      var xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3" });
      var yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" });
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * s);
        yTo((e.clientY - r.top - r.height / 2) * s);
      });
      el.addEventListener("pointerleave", function () { xTo(0); yTo(0); });
    });
  };

  K.marquee = function (el, speed) {
    var track = el.querySelector("[data-marquee-track]");
    if (!track) return;
    track.innerHTML += track.innerHTML;
    if (reduced) return;
    var tween = gsap.to(track, { xPercent: -50, ease: "none", duration: speed || 30, repeat: -1 });
    if (K.lenis) {
      K.lenis.on("scroll", function (l) {
        var v = Math.min(Math.abs(l.velocity) / 20, 3);
        gsap.to(tween, { timeScale: (l.direction < 0 ? -1 : 1) * (1 + v), duration: 0.4, overwrite: true });
      });
    }
    return tween;
  };

  K.toast = function (msg) {
    var t = document.querySelector(".kit-toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "kit-toast";
      t.setAttribute("role", "status");
      t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove("is-on"); }, 3600);
  };

  /* ---------- "concept by YoSite" badge ---------- */
  var BADGE = {
    en: ["Concept website designed by YoSite", "Concept by <b>YoSite</b>", "Language"],
    he: ["אתר קונספט שעוצב ב-YoSite", "קונספט של <b>YoSite</b>", "שפה"],
    ar: ["موقع تجريبي من تصميم YoSite", "فكرة وتصميم <b>YoSite</b>", "اللغة"],
  };
  var LANG_LABEL = { en: "EN", he: "עב", ar: "عر" };
  K.badge = function (o) {
    o = o || {};
    var lang = (document.documentElement.lang || "en").slice(0, 2);
    var tx = BADGE[lang] || BADGE.en;
    var dock = document.createElement("div");
    dock.className = "kit-dock";
    // language switch, built from the page's <link rel="alternate" hreflang> (skipped when the site has its own)
    var alts = Array.prototype.slice.call(document.querySelectorAll('link[rel="alternate"][hreflang]')).filter(function (l) { return LANG_LABEL[l.hreflang]; });
    if (alts.length > 1 && !document.querySelector(".langs")) {
      var nav = document.createElement("nav");
      nav.className = "kit-langs";
      nav.setAttribute("aria-label", tx[2]);
      alts.forEach(function (l) {
        var x = document.createElement("a");
        x.href = new URL(l.href).pathname;
        x.lang = l.hreflang; x.hreflang = l.hreflang;
        x.textContent = LANG_LABEL[l.hreflang];
        if (l.hreflang === lang) x.setAttribute("aria-current", "true");
        nav.appendChild(x);
      });
      dock.appendChild(nav);
    }
    var a = document.createElement("a");
    a.className = "kit-badge";
    a.href = "https://yositeweb.com/";
    a.target = "_top";
    a.rel = "noopener";
    a.setAttribute("aria-label", tx[0]);
    a.innerHTML = '<span class="kit-badge__dot"></span><span>' + tx[1] + '</span><span aria-hidden="true">↗</span>';
    dock.appendChild(a);
    document.body.appendChild(dock);
    var onS = function () { a.classList.toggle("is-on", window.scrollY > window.innerHeight * 0.55); };
    window.addEventListener("scroll", onS, { passive: true });
    onS();
    return a;
  };

  var css = document.createElement("style");
  css.textContent =
    "html.js [data-split]{visibility:hidden}" +
    "html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}.lenis.lenis-smooth [data-lenis-prevent]{overscroll-behavior:contain}.lenis.lenis-stopped{overflow:clip}" +
    "html.kit-locked{overflow:hidden}" +
    ".kit-line{padding-bottom:.06em;margin-bottom:-.06em}" +
    ".kit-dock{position:fixed;left:14px;bottom:14px;z-index:9990;display:flex;align-items:center;gap:8px;direction:ltr;pointer-events:none}.kit-dock>*{pointer-events:auto}" +
    ".kit-langs{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--kit-bg,rgba(255,255,255,.82));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 6px 24px rgba(0,0,0,.12)}" +
    ".kit-langs a{padding:.55em .8em;border-radius:999px;font:600 11px/1 system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:.04em;color:var(--kit-fg,#111);text-decoration:none;opacity:.6;transition:opacity .3s,background-color .3s}" +
    ".kit-langs a:hover{opacity:1}.kit-langs a[aria-current]{opacity:1;background:var(--kit-fg,#111);color:var(--kit-toast-bg,#fff)}" +
    ".kit-badge{position:relative;transform:translateY(160%);opacity:0;transition:transform .7s cubic-bezier(.2,.8,.2,1),opacity .5s;display:inline-flex;align-items:center;gap:.55em;padding:.62em .95em;border-radius:999px;font:500 11.5px/1 system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:.02em;color:var(--kit-fg,#111);background:var(--kit-bg,rgba(255,255,255,.82));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 6px 24px rgba(0,0,0,.12);text-decoration:none}" +
    ".kit-badge.is-on{transform:none;opacity:1}.kit-badge.is-on:hover{transform:translateY(-2px)}.kit-badge b{font-weight:700}.kit-badge__dot{width:7px;height:7px;border-radius:50%;background:var(--kit-accent,#ff5a1f)}" +
    ".kit-toast{position:fixed;left:50%;bottom:22px;z-index:9995;transform:translate(-50%,140%);max-width:min(92vw,460px);padding:14px 20px;border-radius:14px;font:500 13.5px/1.4 system-ui,-apple-system,'Segoe UI',sans-serif;color:var(--kit-toast-fg,#fff);background:var(--kit-toast-bg,#111);box-shadow:0 18px 50px rgba(0,0,0,.25);transition:transform .6s cubic-bezier(.2,.8,.2,1);text-align:center}" +
    ".kit-toast.is-on{transform:translate(-50%,0)}" +
    "@media (max-width:640px){.kit-dock{left:10px;bottom:10px;gap:6px}.kit-badge{font-size:10.5px}.kit-langs a{padding:.5em .7em}}";
  document.head.appendChild(css);
})();
