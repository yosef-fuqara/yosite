/* Studio Okre — concept architecture portfolio by YoSite */
(function () {
  "use strict";
  var K = window.Kit;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = "/projects/studio-okre/img/";
  var src = function (id) { return IMG + id + ".webp"; };

  var P = [
    { id: "umbra", name: "Casa Umbra", loc: "Caesarea, IL", type: "Residential", year: 2024, status: "Built", area: "420 m²", imgs: ["hero", "12713155", "13041121"], thumb: "12713155",
      lead: "A house conceived as one block of shade, cut open only where the evening light is worth letting in.",
      text: ["The street front is almost blind: a single board-marked concrete volume, lit from below at night so it reads as a lantern rather than a wall.", "Behind it the plan opens to a timber-lined courtyard. Every room looks onto it, none onto the neighbours. In August the house stays six degrees cooler than the air outside — without a single air-conditioning unit."] },
    { id: "lightwell", name: "Light Well House", loc: "Jaffa, IL", type: "Residential", year: 2023, status: "Built", area: "310 m²", imgs: ["38344729", "18107994"], thumb: "38344729",
      lead: "A narrow townhouse organised around a single shaft of daylight that falls four storeys to the kitchen floor.",
      text: ["The site was nine metres wide and dark. We removed a third of the floor area to give the rest of it light — a trade the clients agreed to on the first visit.", "The well is lined in pale in-situ concrete so the light bounces down; at noon in June it reaches the lowest step for exactly eleven minutes."] },
    { id: "ochre", name: "Ochre Courtyard", loc: "Mitzpe Ramon, IL", type: "Cultural", year: 2025, status: "Built", area: "860 m²", imgs: ["40611433", "27866825"], thumb: "40611433",
      lead: "A small foundation for ceramics, built in pigmented render the colour of the clay it exhibits.",
      text: ["Three galleries are arranged around an open courtyard that works as the fourth room — shaded in the morning, a sundial by late afternoon.", "The ochre render was mixed on site from local earth over six trial walls. The one that faded best after a summer outdoors was the one we built."] },
    { id: "linea", name: "Linea Residence", loc: "Herzliya, IL", type: "Residential", year: 2022, status: "Built", area: "540 m²", imgs: ["13041124", "13041127", "11871257"], thumb: "13041124",
      lead: "Two stacked concrete bars that frame the garden, the pool and a long horizon line toward the sea.",
      text: ["The lower bar holds the living spaces and opens completely to the garden; the upper bar, rotated slightly, holds the bedrooms and the view.", "The pool is set flush with the terrace so that, from inside, water, stone and lawn read as one continuous floor."] },
    { id: "muro", name: "Muro Pavilion", loc: "Jerusalem, IL", type: "Cultural", year: 2021, status: "Built", area: "210 m²", imgs: ["28993989", "36506462"], thumb: "28993989",
      lead: "A roofless pavilion of tall concrete walls — a room for concerts, readings and silence.",
      text: ["Walls of different heights tune the acoustics and the shadows; the sky is the ceiling.", "Concrete blocks double as seats and as the only furniture."] },
    { id: "sierra", name: "Sierra Retreat", loc: "Upper Galilee, IL", type: "Hospitality", year: 2026, status: "On site", area: "1,200 m²", imgs: ["6342356"], thumb: "6342356",
      lead: "Eight guest houses stepped into a rocky hillside, each with its own terrace and no view of the others.",
      text: ["Built from the stone excavated on site, the houses sit low against the slope.", "Completion is planned for late 2026."] },
    { id: "blanc", name: "Atelier Blanc", loc: "Haifa, IL", type: "Cultural", year: 2020, status: "Built", area: "640 m²", imgs: ["10989941", "14390761", "35696867"], thumb: "10989941",
      lead: "Artists' studios in white lime render, folded to catch north light and to throw sharp shadows south.",
      text: ["Each studio has one roof light and one window — no more.", "The folded façade keeps the interiors evenly lit from morning to dusk."] },
    { id: "gable", name: "Gable House", loc: "Zichron Ya'akov, IL", type: "Residential", year: 2019, status: "Built", area: "260 m²", imgs: ["15743366"], thumb: "15743366",
      lead: "A simple pitched house with one oversized window framing a single old tree.",
      text: ["The window is set deep in the wall so that it reads as a picture frame from inside.", "A quiet family house, built in eleven months."] },
    { id: "palm", name: "Palm Court Villas", loc: "Ein Gedi, IL", type: "Hospitality", year: 2027, status: "In design", area: "2,400 m²", imgs: ["35361410"], thumb: "35361410",
      lead: "Timber-clad villas raised on stone bases among existing palms, designed to disappear into the garden.",
      text: ["Every tree on the site has been surveyed and kept.", "Construction starts in 2027."] },
  ];
  /* ---------- language: Hebrew is the main version, English lives at /en/ ---------- */
  var LANG = document.documentElement.lang || "en";
  var RTL = document.documentElement.dir === "rtl";
  var TX = {
    en: { type: {}, status: {}, loc: {}, location: "Location", year: "Year", typology: "Typology", area: "Area", statusL: "Status", open: "Open case study: ", cta: "View case study <i>→</i>",
      detail: " — detail", close: "Close", menu: "Menu", bad: "Please add your name and a valid email.",
      thanks: function (n) { return "Thank you, " + n + ". We reply to every enquiry within a week. (Concept demo — nothing was sent.)"; } },
    he: {
      type: { Residential: "מגורים", Cultural: "תרבות", Hospitality: "אירוח" },
      status: { Built: "נבנה", "On site": "בבנייה", "In design": "בתכנון" },
      location: "מיקום", year: "שנה", typology: "סוג", area: "שטח", statusL: "סטטוס", open: "לפרויקט: ", cta: "לסיפור המלא <i>←</i>",
      detail: " — פרט", close: "סגירה", menu: "תפריט", bad: "צריך שם ומייל תקין, ואז אפשר לשלוח.",
      thanks: function (n) { return "תודה, " + n + ". אנחנו עונים לכל פנייה תוך שבוע. (זו הדגמה — לא נשלח כלום.)"; },
      p: {
        umbra: ["קאזה אומברה", "קיסריה", "בית שתוכנן כגוש אחד של צל, ונפתח רק במקומות שבהם שווה להכניס את אור הערב.",
          ["החזית לרחוב כמעט אטומה: נפח אחד של בטון עם טביעת קרשים, מואר מלמטה בלילה כך שהוא נראה כמו פנס ולא כמו קיר.", "מאחוריו התוכנית נפתחת לחצר מחופה עץ. כל החדרים פונים אליה, אף אחד לא פונה לשכנים. באוגוסט הבית קריר בשש מעלות מהאוויר בחוץ — בלי מזגן אחד."]],
        lightwell: ["בית פיר האור", "יפו", "בית עירוני צר שבנוי סביב פיר אחד של אור יום, שיורד ארבע קומות עד רצפת המטבח.",
          ["המגרש היה ברוחב תשעה מטרים, וחשוך. ויתרנו על שליש משטח הרצפה כדי לתת לשאר אור — עסקה שהלקוחות הסכימו לה כבר בפגישה הראשונה.", "הפיר מצופה בטון בהיר יצוק באתר כדי שהאור יקפוץ למטה; בצהרי יוני הוא מגיע למדרגה התחתונה בדיוק לאחת־עשרה דקות."]],
        ochre: ["חצר האוקר", "מצפה רמון", "קרן קטנה לקרמיקה, בנויה בטיח צבוע בגוון של החימר שהיא מציגה.",
          ["שלוש גלריות מסודרות סביב חצר פתוחה שמתפקדת כחדר הרביעי — מוצלת בבוקר, ושעון שמש לקראת סוף היום.", "את טיח האוקר ערבבנו באתר מאדמה מקומית, על שישה קירות ניסיון. זה שדהה הכי יפה אחרי קיץ בחוץ — הוא זה שבנינו."]],
        linea: ["וילה לינאה", "הרצליה פיתוח", "שני גושי בטון אחד מעל השני, שממסגרים את הגינה, הבריכה וקו אופק ארוך לכיוון הים.",
          ["הגוש התחתון מכיל את חללי המגורים ונפתח לגמרי לגינה; העליון, מסובב קצת, מכיל את חדרי השינה ואת הנוף.", "הבריכה בגובה המרפסת, כך שמבפנים המים, האבן והדשא נראים כמו רצפה אחת רציפה."]],
        muro: ["ביתן מורו", "ירושלים", "ביתן בלי גג מקירות בטון גבוהים — חדר לקונצרטים, לקריאה ולשקט.",
          ["קירות בגבהים שונים מכוונים את האקוסטיקה ואת הצללים; השמיים הם התקרה.", "גושי בטון משמשים גם כמושבים, והם הריהוט היחיד."]],
        sierra: ["ריטריט סיירה", "הגליל העליון", "שמונה בתי אירוח מדורגים בתוך צלע הר סלעית, לכל אחד מרפסת משלו ואף אחד לא רואה את השני.",
          ["הבתים בנויים מהאבן שנחפרה באתר, ויושבים נמוך צמוד למדרון.", "הסיום מתוכנן לסוף 2026."]],
        blanc: ["אטלייה בלאן", "חיפה", "סטודיוז לאמנים בטיח סיד לבן, מקופלים כדי לתפוס אור צפוני ולהטיל צללים חדים לדרום.",
          ["לכל סטודיו יש חלון גג אחד וחלון אחד — לא יותר.", "החזית המקופלת שומרת על אור אחיד בפנים מהבוקר ועד הערב."]],
        gable: ["בית הגמלון", "זכרון יעקב", "בית פשוט עם גג משופע וחלון אחד ענק שממסגר עץ ותיק אחד.",
          ["החלון שקוע עמוק בקיר כך שמבפנים הוא נראה כמו מסגרת של תמונה.", "בית משפחה שקט, שנבנה באחד־עשר חודשים."]],
        palm: ["וילות חצר הדקלים", "עין גדי", "וילות מחופות עץ שמורמות על בסיסי אבן בין הדקלים הקיימים, ומתוכננות להיעלם בתוך הגינה.",
          ["כל עץ במגרש נמדד ונשמר.", "הבנייה מתחילה ב-2027."]],
      },
    },
  };
  var L = TX[LANG] || TX.en;
  var typeL = function (t) { return L.type[t] || t; }, statusL = function (t) { return L.status[t] || t; };
  if (L.p) P.forEach(function (p) { var x = L.p[p.id]; if (x) { p.name = x[0]; p.loc = x[1]; p.lead = x[2]; p.text = x[3]; p.area = p.area.replace(" m²", " מ״ר"); } });
  var BY = {}; P.forEach(function (p, i) { p.no = String(i + 1).padStart(2, "0"); BY[p.id] = p; });
  var FEATURED = [["umbra", "a"], ["lightwell", "b"], ["ochre", "c"], ["linea", "d"]];

  /* ---------- featured ---------- */
  var feats = $("[data-feats]");
  FEATURED.forEach(function (f) {
    var p = BY[f[0]];
    var el = document.createElement("article");
    el.className = "feat feat--" + f[1];
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", L.open + p.name);
    el.dataset.open = p.id;
    el.innerHTML =
      '<div class="feat__media" data-clip="' + (f[1] === "b" || f[1] === "d" ? "left" : "up") + '"><img src="' + src(p.imgs[0] === "hero" ? p.thumb : p.imgs[0]) + '" alt="' + p.name + '" loading="lazy" data-par></div>' +
      '<div class="feat__info"><span class="mono feat__no">P—' + p.no + '</span><h3 class="feat__name">' + p.name.replace(" ", "<br>") + "</h3>" +
      '<dl class="feat__facts mono"><dt>' + L.location + "</dt><dd>" + p.loc + "</dd><dt>" + L.year + "</dt><dd>" + p.year + "</dd><dt>" + L.typology + "</dt><dd>" + typeL(p.type) + "</dd><dt>" + L.area + "</dt><dd>" + p.area + "</dd></dl>" +
      '<span class="feat__cta mono">' + L.cta + "</span></div>";
    feats.appendChild(el);
  });

  /* ---------- index ---------- */
  var rows = $("[data-rows]");
  P.forEach(function (p) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "row prow";
    b.dataset.open = p.id;
    b.dataset.type = p.type;
    b.setAttribute("aria-label", p.name + ", " + p.loc + ", " + p.year);
    b.innerHTML = '<span class="mono">' + p.no + '</span><span class="prow__name">' + p.name + '</span><span class="mono">' + p.loc + '</span><span class="mono">' + typeL(p.type) + '</span><span class="mono">' + p.year + '</span><span class="mono prow__st' + (p.status === "Built" ? " is-built" : "") + '"><i></i>' + statusL(p.status) + "</span>";
    rows.appendChild(b);
  });
  ["all", "Residential", "Cultural", "Hospitality"].forEach(function (t) {
    $('[data-n="' + t + '"]').textContent = t === "all" ? P.length : P.filter(function (p) { return p.type === t; }).length;
  });
  $("[data-filters]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-f]");
    if (!b) return;
    var f = b.dataset.f;
    $$("[data-f]").forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    var list = $$(".prow");
    var showing = list.filter(function (r) { return f === "all" || r.dataset.type === f; });
    if (K.reduced) { list.forEach(function (r) { r.classList.toggle("is-hidden", showing.indexOf(r) < 0); }); ScrollTrigger.refresh(); return; }
    gsap.to(list, { autoAlpha: 0, y: 10, duration: 0.25, stagger: 0.015, onComplete: function () {
      list.forEach(function (r) { r.classList.toggle("is-hidden", showing.indexOf(r) < 0); });
      gsap.fromTo(showing, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: "power3.out" });
      ScrollTrigger.refresh();
    } });
  });

  /* peek image following the cursor over index rows */
  if (K.finePointer && !K.reduced) {
    var peek = $("[data-peek]"), peekIn = $(".peek__in", peek), cur = null;
    var px = gsap.quickTo(peek, "x", { duration: 0.6, ease: "power3" }), py = gsap.quickTo(peek, "y", { duration: 0.6, ease: "power3" });
    var lastX = 0;
    rows.addEventListener("pointermove", function (e) {
      px(e.clientX); py(e.clientY);
      gsap.to(peek, { rotate: gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.6), duration: 0.5, overwrite: "auto" });
      lastX = e.clientX;
    });
    rows.addEventListener("pointerover", function (e) {
      var r = e.target.closest(".prow");
      if (!r || r.dataset.open === cur) return;
      cur = r.dataset.open;
      var img = new Image();
      img.src = src(BY[cur].thumb);
      img.alt = "";
      peekIn.appendChild(img);
      gsap.fromTo(img, { clipPath: "inset(100% 0 0 0)", scale: 1.25 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 0.7, ease: "expo.out" });
      var olds = $$("img", peekIn); if (olds.length > 3) olds[0].remove();
      peek.classList.add("is-on");
      gsap.to(peek, { scale: 1, duration: 0.5, ease: "expo.out" });
    });
    rows.addEventListener("pointerleave", function () { peek.classList.remove("is-on"); gsap.to(peek, { scale: 0.85, duration: 0.4 }); cur = null; });
  }

  /* ---------- case study ---------- */
  var caseEl = $("[data-case]"), caseScroll = $("[data-case-scroll]"), current = null;
  function fill(p) {
    current = p;
    $("[data-case-no]").textContent = "P—" + p.no + " / " + String(P.length).padStart(2, "0") + " · " + typeL(p.type);
    var hero = $("[data-case-hero]");
    hero.src = src(p.imgs[0]);
    hero.alt = p.name;
    $("[data-case-title]").innerHTML = p.name.replace(" ", "<br>");
    $("[data-case-facts]").innerHTML = "<dt>" + L.location + "</dt><dd>" + p.loc + "</dd><dt>" + L.year + "</dt><dd>" + p.year + "</dd><dt>" + L.area + "</dt><dd>" + p.area + "</dd><dt>" + L.typology + "</dt><dd>" + typeL(p.type) + "</dd><dt>" + L.statusL + "</dt><dd>" + statusL(p.status) + "</dd>";
    $("[data-case-text]").innerHTML = "<p>" + p.lead + "</p>" + p.text.map(function (t) { return "<p>" + t + "</p>"; }).join("");
    var gal = p.imgs.slice(1);
    if (!gal.length) gal = [p.thumb];
    $("[data-case-gallery]").innerHTML = gal.map(function (g) { return '<figure><img src="' + src(g) + '" alt="' + p.name + L.detail + '" loading="lazy"></figure>'; }).join("");
    var next = P[(P.indexOf(p) + 1) % P.length];
    $("[data-case-next-name]").textContent = next.name;
    caseScroll.scrollTop = 0;
  }
  function openCase(id) {
    fill(BY[id]);
    caseEl.classList.add("is-open");
    caseEl.setAttribute("aria-hidden", "false");
    K.lock();
    if (!K.reduced) {
      gsap.fromTo("[data-case-hero]", { scale: 1.3 }, { scale: 1, duration: 1.8, ease: "expo.out", delay: 0.15 });
      gsap.fromTo(".case__title", { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: "expo.out", delay: 0.45 });
    }
    setTimeout(function () { $("[data-case-close]").focus({ preventScroll: true }); }, 100);
  }
  function closeCase() {
    caseEl.classList.remove("is-open");
    caseEl.setAttribute("aria-hidden", "true");
    K.unlock();
  }
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]");
    if (o) openCase(o.dataset.open);
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".feat")) { e.preventDefault(); openCase(e.target.dataset.open); }
    if (e.key === "Escape") { if (caseEl.classList.contains("is-open")) closeCase(); if (menuOpen) menu(false); }
  });
  $("[data-case-close]").addEventListener("click", closeCase);
  $("[data-case-next]").addEventListener("click", function () {
    var next = P[(P.indexOf(current) + 1) % P.length];
    if (K.reduced) return fill(next);
    gsap.to(caseScroll, { autoAlpha: 0, duration: 0.35, onComplete: function () {
      fill(next);
      gsap.to(caseScroll, { autoAlpha: 1, duration: 0.5 });
      gsap.fromTo("[data-case-hero]", { scale: 1.2 }, { scale: 1, duration: 1.6, ease: "expo.out" });
    } });
  });

  /* ---------- menu ---------- */
  var burger = $("[data-burger]"), mnav = $("[data-mnav]"), menuOpen = false;
  function menu(v) {
    menuOpen = v;
    mnav.classList.toggle("is-open", v);
    mnav.setAttribute("aria-hidden", v ? "false" : "true");
    burger.setAttribute("aria-expanded", v ? "true" : "false");
    burger.textContent = v ? L.close : L.menu;
    $("[data-hdr]").classList.toggle("is-dark", v || headerDark);
    if (v) K.lock(); else K.unlock();
  }
  burger.addEventListener("click", function () { menu(!menuOpen); });
  $$("a", mnav).forEach(function (a) { a.addEventListener("click", function () { menu(false); }); });

  /* ---------- clock ---------- */
  var clock = $("[data-clock]");
  function tickClock() {
    try { clock.textContent = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jerusalem" }).format(new Date()); } catch (e) {}
  }
  tickClock(); setInterval(tickClock, 15000);

  /* ---------- form ---------- */
  $("[data-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("#f-name"), m = $("#f-mail"), msg = $("[data-form-msg]");
    var okN = n.value.trim().length > 1, okM = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim());
    n.classList.toggle("is-bad", !okN); m.classList.toggle("is-bad", !okM);
    if (!okN || !okM) { msg.textContent = L.bad; return; }
    msg.textContent = L.thanks(n.value.trim().split(" ")[0]);
    e.target.reset();
  });

  /* ---------- crosshair cursor ---------- */
  if (K.finePointer && !K.reduced) {
    document.documentElement.classList.add("has-xhair");
    var xh = $(".xhair"), xy = $("[data-xy]");
    var xTo = gsap.quickTo(xh, "x", { duration: 0.18, ease: "power2" }), yTo = gsap.quickTo(xh, "y", { duration: 0.18, ease: "power2" });
    window.addEventListener("pointermove", function (e) {
      xTo(e.clientX); yTo(e.clientY); xh.style.opacity = 1;
      xy.textContent = "X " + String(Math.round(e.clientX)).padStart(4, "0") + " · Y " + String(Math.round(e.clientY + window.scrollY)).padStart(5, "0");
    }, { passive: true });
    document.addEventListener("pointerleave", function () { xh.style.opacity = 0; });
  }
  document.addEventListener("keydown", function (e) { if (e.key.toLowerCase() === "g" && !/input|textarea|select/i.test(e.target.tagName)) $(".cols").classList.toggle("is-off"); });

  /* ---------- scroll + motion ---------- */
  var hdr = $("[data-hdr]"), headerDark = false;
  var lenis = K.smooth({ lerp: 0.08 });
  K.anchors(0);
  function setHeader(dark) { headerDark = dark; hdr.classList.toggle("is-dark", dark || menuOpen); }

  var svg = $("[data-mask]"), text = $("[data-mask-text]"), rect = $("[data-mask-rect]");
  var origin = { x: 0, y: 0, s: 30 };
  function layoutMask() {
    var W = innerWidth, H = innerHeight;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    text.style.fontSize = "100px";
    var len = text.getComputedTextLength() || 300;
    var fs = Math.min((W * 0.94 * 100) / len, H * 0.62);
    text.style.fontSize = fs + "px";
    // find the thickest vertical stroke on the cap-height midline to zoom through
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.font = "800 " + fs + "px Archivo";
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = -0.05 * fs + "px";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#000";
    ctx.fillText("OKRE", W / 2, H / 2);
    var bestX = W / 2, bestW = 0, bestY = H / 2;
    [0.5, 0.42, 0.58].forEach(function (fy) {
      var y = Math.round(H * fy);
      var row = ctx.getImageData(0, y, W, 1).data, run = 0, startX = 0;
      for (var x = 0; x <= W; x++) {
        var on = x < W && row[x * 4 + 3] > 200;
        if (on) { if (!run) startX = x; run++; }
        else if (run) { if (run > bestW) { bestW = run; bestX = startX + run / 2; bestY = y; } run = 0; }
      }
    });
    origin.x = bestX; origin.y = bestY;
    origin.s = Math.max(24, (Math.max(W, H) * 2.4) / Math.max(bestW, 8));
  }

  function build() {
    layoutMask();
    var heroTl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: "[data-hero]", start: "top top", end: "+=170%", pin: true, scrub: 0.9, invalidateOnRefresh: true,
        onRefresh: layoutMask,
        onUpdate: function (s) { if (s.progress > 0.5 !== heroDark) { heroDark = s.progress > 0.5; setHeader(heroDark); } },
        onLeave: function () { setHeader(true); }, onEnterBack: function () { setHeader(heroDark); },
      },
    });
    var heroDark = false;
    if (K.reduced) {
      gsap.set(svg, { autoAlpha: 0 }); gsap.set("[data-hero-caption], [data-hero-shade]", { autoAlpha: 1 }); gsap.set(".hero__ui", { autoAlpha: 0 });
    } else {
      heroTl
        .to(".hero__ui", { autoAlpha: 0, duration: 0.12 }, 0)
        .fromTo(svg, { scale: 1 }, { scale: function () { return origin.s; }, transformOrigin: function () { return origin.x + "px " + origin.y + "px"; }, ease: "power3.in", duration: 0.7 }, 0)
        .to(rect, { opacity: 0, duration: 0.12 }, 0.6)
        .fromTo("[data-hero-img]", { scale: 1.15 }, { scale: 1, duration: 1, ease: "power2.out" }, 0)
        .to("[data-hero-shade]", { opacity: 1, duration: 0.3 }, 0.6)
        .fromTo("[data-hero-caption]", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.7);
    }


    // statement words
    var st = $("[data-words]");
    st.innerHTML = st.textContent.split(" ").map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
    if (!K.reduced) gsap.to($$(".w", st), { opacity: 1, stagger: 0.08, ease: "none", scrollTrigger: { trigger: st, start: "top 80%", end: "bottom 45%", scrub: true } });
    else $$(".w", st).forEach(function (w) { w.style.opacity = 1; });

    // featured parallax
    if (!K.reduced) $$("[data-par]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });

    var mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", function () {
      var sec = $("[data-studies]"), track = $("[data-studies-track]"), bar = $("[data-studies-bar]");
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
      var tw = gsap.to(track, { x: function () { return (RTL ? 1 : -1) * dist(); }, ease: "none", scrollTrigger: {
        trigger: sec, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: function (s) { bar.style.transform = "scaleX(" + s.progress + ")"; },
      } });
      if (!K.reduced) $$(".study__m img", track).forEach(function (img) {
        gsap.fromTo(img, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: { trigger: img.parentElement, containerAnimation: tw, start: RTL ? "right left" : "left right", end: RTL ? "left right" : "right left", scrub: true } });
      });
    });

    // counters
    $$("[data-to]").forEach(function (b) {
      var o = { v: 0 };
      ScrollTrigger.create({ trigger: b, start: "top 90%", once: true, onEnter: function () {
        gsap.to(o, { v: +b.dataset.to, duration: K.reduced ? 0 : 1.8, ease: "power3.out", onUpdate: function () { b.textContent = String(Math.round(o.v)).padStart(2, "0"); } });
      } });
    });

    // process line
    gsap.to("[data-line]", { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: ".phases", start: "top 85%", end: "bottom 60%", scrub: true } });
    if (!K.reduced) gsap.from(".phases li", { autoAlpha: 0, y: 40, stagger: 0.12, duration: 1, ease: "power3.out", scrollTrigger: { trigger: ".phases", start: "top 80%", once: true } });

    // footer wordmark
    if (!K.reduced) gsap.from(".ftr__big", { yPercent: 40, autoAlpha: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: ".ftr", start: "top 85%", once: true } });

    // header colour by section theme (created after the pins so positions include pin spacing)
    $$("[data-theme]").forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec, start: "top 40px", end: "bottom 40px",
        onToggle: function (s) { if (s.isActive) setHeader(sec.dataset.theme === "dark"); },
      });
    });

    K.reveals();
    ScrollTrigger.refresh();
  }

  /* ---------- entrance: no drawing, the word OKRE settles in ---------- */
  K.lock();
  Promise.all([K.loadImages([src("hero"), src("12713155"), src("38344729")]), K.fonts()]).then(function () {
    window.scrollTo(0, 0);
    build();
    var done = function () { $(".loader").remove(); K.unlock(); ScrollTrigger.refresh(); };
    if (K.reduced) return gsap.to(".loader", { autoAlpha: 0, duration: 0.3, onComplete: done });
    var tl = gsap.timeline({ onComplete: done });
    tl.set(text, { opacity: 0, y: 70, scale: 0.94, transformOrigin: "50% 50%" })
      .set(".hdr", { autoAlpha: 0 }).set(".hero__ui .mono", { autoAlpha: 0, y: 12 })
      .to(".loader", { autoAlpha: 0, duration: 0.4, ease: "none" })
      .to(text, { opacity: 1, duration: 1.4, ease: "power2.out" }, 0.15)
      .to(text, { y: 0, scale: 1, duration: 2, ease: "expo.out", clearProps: "transform" }, 0.15)
      .from(".hero__img", { scale: 1.25, duration: 2.4, ease: "expo.out" }, 0.15)
      .to(".hero__ui .mono", { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07, ease: "power3.out" }, 1)
      .to(".hdr", { autoAlpha: 1, duration: 1, ease: "power2.out" }, 1);
  });

  K.badge();
})();
