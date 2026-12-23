/* Ondine — concept store by YoSite */
(function () {
  "use strict";
  var K = window.Kit;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var IMG = "/projects/ondine/img/";
  var FREE_SHIP = 3000;

  var PRODUCTS = [
    { id: "lune", name: "Lune Signet", cat: "rings", price: 4900, img: "17368730", desc: "A softly domed 18k signet set with a cabochon garnet — the colour of a late-summer tide.", details: "18k recycled gold · cabochon garnet 8 × 6 mm · band 2.4 mm · made to order in 3 weeks." },
    { id: "halo", name: "Halo Pavé Hoops", cat: "earrings", price: 6300, img: "12145096", desc: "Sculpted U-hoops, pavé-set with lab-grown diamonds that catch every turn of the head.", details: "18k recycled gold · 64 lab-grown diamonds, 0.48 ct total · 22 mm drop · hinged closure." },
    { id: "tidal", name: "Tidal Chain", cat: "bracelets", price: 3400, img: "12124638", desc: "A flat curb chain interrupted by polished bars, closed with a hidden toggle.", details: "18k recycled gold · 17.5 cm with 1.5 cm extender · 4.2 mm links." },
    { id: "sable", name: "Sable Band", cat: "rings", price: 2850, img: "13292953", desc: "A wide dome engraved by hand with a lattice that holds the light like wet sand.", details: "18k recycled gold · 7 mm wide · hand-engraved pattern, each one slightly different." },
    { id: "verdant", name: "Verdant Climbers", cat: "earrings", price: 7500, img: "32797480", desc: "Three slender bars of diamonds that rise along the lobe — quiet from the front, striking in profile.", details: "18k recycled gold · lab-grown diamonds, 0.36 ct total · 19 mm length · butterfly backs." },
    { id: "nacre", name: "Nacre Solitaire", cat: "rings", price: 9200, img: "12081609", desc: "A faceted band with the calm geometry of a pebble. Made to stack, or to stand alone.", details: "18k recycled white gold · faceted 3 mm band · hand-polished mirror finish." },
    { id: "pearl", name: "Pearl Drift", cat: "necklaces", price: 4300, img: "33222147", desc: "Freshwater pearls spaced along a fine chain, finished with a sculpted gold clasp.", details: "18k recycled gold · 5–6 mm freshwater pearls · 42 cm with 3 cm extender." },
    { id: "aurore", name: "Aurore Set", cat: "rings", price: 8300, img: "15467658", desc: "Three bands — plain, pavé and solitaire — designed to be worn as one.", details: "18k recycled gold · lab-grown diamond solitaire 0.3 ct · sold as a set of three." },
    { id: "rivage", name: "Rivage Charm Set", cat: "bracelets", price: 3800, img: "12753202", desc: "Small hoops and a charm bracelet strung with tiny keepsakes from the shore.", details: "18k recycled gold vermeil hoops 14 mm · charm bracelet 17 cm · four charms." },
    { id: "filament", name: "Filament Pendant", cat: "necklaces", price: 2650, img: "15611693", desc: "A single line of gold that rests on the collarbone like a thread of light.", details: "18k recycled gold · 0.8 mm chain · 45 cm · adjustable at 40 cm." },
  ];
  /* ---------------- language: Hebrew is the main version, English lives at /en/ ---------------- */
  var LANG = document.documentElement.lang || "en";
  var RTL = document.documentElement.dir === "rtl";
  var TX = {
    en: {
      cat: { rings: "Ring", earrings: "Earrings", necklaces: "Necklace", bracelets: "Bracelet" },
      metals: {}, free: 3000, money: function (n) { return "₪" + n.toLocaleString("en-US"); },
      chooseSize: "Choose size", add: "Add to bag", quick: "Quick view: ", alt: function (p, c) { return p.name + " — " + c.toLowerCase() + " in 18k gold"; },
      count: function (n) { return n + (n === 1 ? " piece" : " pieces"); }, size: "Size", dec: "Decrease quantity", inc: "Increase quantity", remove: "Remove",
      away: function (m) { return "You are <b>" + m + "</b> away from complimentary express shipping."; }, shipsFree: "Your order ships <b>free</b>, insured and signed for.",
      checkout: "Ondine is a concept store — checkout is switched off in this demo.", tide: "The Tide", needSize: "Please choose a ring size first.",
      thanks: "Thank you — the first letter is on its way. (Concept demo: nothing was sent.)", badMail: "Please enter a valid email address.",
    },
    he: {
      cat: { rings: "טבעת", earrings: "עגילים", necklaces: "שרשרת", bracelets: "צמיד" },
      metals: { "18k Yellow gold": "זהב צהוב 18K", "18k White gold": "זהב לבן 18K", "18k Rose gold": "זהב אדום 18K" },
      free: 3000, money: function (n) { return n.toLocaleString("en-US") + "\u00a0₪"; },
      chooseSize: "לבחור מידה", add: "להוסיף לסל", quick: "תצוגה מהירה: ", alt: function (p, c) { return p.name + " — " + c + " מזהב 18 קראט"; },
      count: function (n) { return n === 1 ? "תכשיט אחד" : n + " תכשיטים"; }, size: "מידה", dec: "להוריד אחד", inc: "להוסיף אחד", remove: "הסרה",
      away: function (m) { return "עוד <b>" + m + "</b> ויש לך משלוח אקספרס חינם."; }, shipsFree: "ההזמנה שלך יוצאת <b>במשלוח חינם</b>, מבוטח ועד הבית.",
      checkout: "Ondine היא חנות קונספט — התשלום כבוי בהדגמה הזאת.", tide: "הגאות", needSize: "רגע, קודם צריך לבחור מידה.",
      thanks: "תודה! המכתב הראשון כבר בדרך. (זו הדגמה — לא נשלח כלום.)", badMail: "נראה שהמייל לא תקין, אפשר לבדוק?",
      products: {
        lune: ["טבעת חותם לון", 4900, "טבעת חותם מעוגלת מזהב 18K עם אבן גרנט מלוטשת — בצבע של גאות בסוף הקיץ.", "זהב 18K ממוחזר · גרנט קבושון 8 × 6 מ״מ · רוחב 2.4 מ״מ · מיוצרת בהזמנה תוך 3 שבועות."],
        halo: ["חישוקי היילו", 6300, "עגילי חישוק מפוסלים, משובצים ביהלומי מעבדה שתופסים את האור בכל תנועת ראש.", "זהב 18K ממוחזר · 64 יהלומי מעבדה, 0.48 קראט בסך הכול · אורך 22 מ״מ · סגירת ציר."],
        tidal: ["צמיד טיידל", 3400, "שרשרת שטוחה שנקטעת במוטות מלוטשים, עם סגר נסתר.", "זהב 18K ממוחזר · 17.5 ס״מ ועוד 1.5 ס״מ הארכה · חוליות 4.2 מ״מ."],
        sable: ["טבעת סייבל", 2850, "טבעת רחבה ומעוגלת עם חריטת ידנית בדוגמת רשת, שתופסת את האור כמו חול רטוב.", "זהב 18K ממוחזר · רוחב 7 מ״מ · חריטה ידנית, כל טבעת קצת שונה."],
        verdant: ["עגילי ורדנט", 7500, "שלושה פסים דקים של יהלומים שמטפסים לאורך האוזן — עדינים מלפנים, מרשימים מהצד.", "זהב 18K ממוחזר · יהלומי מעבדה, 0.36 קראט בסך הכול · אורך 19 מ״מ · סגירת פרפר."],
        nacre: ["סוליטר נאקר", 9200, "טבעת מלוטשת בפאות, עם הגאומטריה השקטה של אבן מהים. אפשר לענוד לבד או בשכבות.", "זהב לבן 18K ממוחזר · טבעת בפאות 3 מ״מ · ליטוש ידני כמו מראה."],
        pearl: ["שרשרת פרל", 4300, "פנינים של מים מתוקים לאורך שרשרת עדינה, עם סגר זהב מפוסל.", "זהב 18K ממוחזר · פנינים 5–6 מ״מ · 42 ס״מ ועוד 3 ס״מ הארכה."],
        aurore: ["סט אורור", 8300, "שלוש טבעות — חלקה, משובצת וסוליטר — שנועדו להיענד יחד.", "זהב 18K ממוחזר · סוליטר יהלום מעבדה 0.3 קראט · נמכר כסט של שלוש."],
        rivage: ["סט ריבאז׳", 3800, "עגילי חישוק קטנים וצמיד עם תליונים קטנטנים, כמו מזכרות מהחוף.", "חישוקים 14 מ״מ בציפוי זהב 18K ממוחזר · צמיד תליונים 17 ס״מ · ארבעה תליונים."],
        filament: ["תליון פילמנט", 2650, "קו אחד של זהב שנח על עצם הבריח כמו חוט של אור.", "זהב 18K ממוחזר · שרשרת 0.8 מ״מ · 45 ס״מ · אפשר לקצר ל-40 ס״מ."],
      },
    },
  };
  var L = TX[LANG] || TX.en;
  if (L.products) PRODUCTS.forEach(function (p) { var x = L.products[p.id]; if (x) { p.name = x[0]; p.price = x[1]; p.desc = x[2]; p.details = x[3]; } });
  FREE_SHIP = L.free;
  var metalLabel = function (m) { return L.metals[m] || m; };
  var BY_ID = {};
  PRODUCTS.forEach(function (p, i) { p.order = i; BY_ID[p.id] = p; });
  var COLLECTION = ["lune", "halo", "tidal", "sable", "verdant", "nacre", "pearl", "aurore"];
  var CAT_LABEL = L.cat;
  var SIZES = [48, 50, 52, 54, 56, 58];
  var euro = L.money;

  /* ---------------- render cards ---------------- */
  function card(p, n, parallax) {
    var el = document.createElement("article");
    el.className = "pcard";
    el.dataset.id = p.id;
    el.dataset.cat = p.cat;
    el.innerHTML =
      '<div class="pcard__media" data-cursor>' +
      (parallax ? '<div class="pcard__inner">' : "") +
      '<img src="' + IMG + p.img + '.webp" alt="' + L.alt(p, CAT_LABEL[p.cat]) + '" loading="lazy">' +
      (parallax ? "</div>" : "") +
      (n ? '<span class="pcard__n">N° ' + String(n).padStart(2, "0") + "</span>" : "") +
      '<button type="button" class="pcard__add" data-add="' + p.id + '">' + (p.cat === "rings" ? L.chooseSize : L.add) + "</button>" +
      "</div>" +
      '<div class="pcard__meta"><div><h3 class="pcard__name">' + p.name + '</h3><span class="pcard__cat">' + CAT_LABEL[p.cat] + "</span></div>" +
      '<span class="pcard__price">' + euro(p.price) + "</span></div>" +
      '<button type="button" class="pcard__open" data-open="' + p.id + '" aria-label="' + L.quick + p.name + '"></button>';
    return el;
  }
  var collCards = $("[data-coll-cards]");
  COLLECTION.forEach(function (id, i) { collCards.appendChild(card(BY_ID[id], i + 1, true)); });
  var grid = $("[data-grid]");
  PRODUCTS.forEach(function (p) { grid.appendChild(card(p, 0, false)); });

  var style = document.createElement("style");
  style.textContent = ".pcard__inner{position:absolute;inset:0 -9%;}.pcard__inner img{width:100%;height:100%;object-fit:cover}.grid .pcard.is-wide{grid-column:span 2}.grid .pcard.is-wide .pcard__media{aspect-ratio:3/2}@media (max-width:1100px){.grid .pcard.is-wide{grid-column:span 1}.grid .pcard.is-wide .pcard__media{aspect-ratio:3/4}}";
  document.head.appendChild(style);

  /* ---------------- grid filter + sort ---------------- */
  var filter = "all", sort = "featured";
  var countEl = $("[data-count]");
  function layoutGrid(animate) {
    var cards = $$(".pcard", grid);
    var state = animate && window.Flip && !K.reduced ? Flip.getState(cards) : null;
    var list = cards.slice().sort(function (a, b) {
      var pa = BY_ID[a.dataset.id], pb = BY_ID[b.dataset.id];
      if (sort === "asc") return pa.price - pb.price;
      if (sort === "desc") return pb.price - pa.price;
      return pa.order - pb.order;
    });
    var shown = 0;
    list.forEach(function (c) {
      grid.appendChild(c);
      var on = filter === "all" || c.dataset.cat === filter;
      c.style.display = on ? "" : "none";
      c.classList.remove("is-wide");
      if (on) { if (shown % 5 === 0 && filter === "all") c.classList.add("is-wide"); shown++; }
    });
    countEl.textContent = L.count(shown);
    if (state) {
      Flip.from(state, {
        duration: 0.9, ease: "expo.inOut", absolute: true, scale: false, nested: true,
        onEnter: function (els) { return gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, delay: 0.25, ease: "power3.out" }); },
        onLeave: function (els) { return gsap.to(els, { autoAlpha: 0, duration: 0.35 }); },
        onComplete: function () { ScrollTrigger.refresh(); },
      });
    }
  }
  function setFilter(f, animate) {
    filter = f;
    $$("[data-filter]").forEach(function (b) {
      var on = b.dataset.filter === f;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    layoutGrid(animate);
  }
  $("[data-chips]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-filter]");
    if (b && b.dataset.filter !== filter) setFilter(b.dataset.filter, true);
  });
  $("[data-sort]").addEventListener("change", function (e) { sort = e.target.value; layoutGrid(true); });
  document.addEventListener("click", function (e) {
    var j = e.target.closest("[data-filter-jump]");
    if (j) setFilter(j.dataset.filterJump, false);
  });
  layoutGrid(false);

  /* ---------------- bag ---------------- */
  var KEY = "ondine-bag-v1";
  var bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY) || "[]").filter(function (i) { return BY_ID[i.id]; }); } catch (e) { bag = []; }
  var bagEl = $("[data-bag]");
  function saveBag() { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} }
  function renderBag() {
    var n = 0, sub = 0;
    var ul = $("[data-bag-items]");
    ul.innerHTML = "";
    bag.forEach(function (it, idx) {
      var p = BY_ID[it.id];
      n += it.qty; sub += it.qty * p.price;
      var li = document.createElement("li");
      li.className = "bag__item";
      li.innerHTML =
        '<img src="' + IMG + p.img + '.webp" alt="">' +
        "<div><h4>" + p.name + "</h4><p>" + metalLabel(it.metal) + (it.size ? " · " + L.size + " " + it.size : "") + "</p>" +
        '<div class="bag__qty"><button type="button" aria-label="' + L.dec + '" data-q="-1" data-i="' + idx + '">−</button><span>' + it.qty + '</span><button type="button" aria-label="' + L.inc + '" data-q="1" data-i="' + idx + '">+</button></div></div>' +
        '<div class="bag__right"><b>' + euro(p.price * it.qty) + '</b><button type="button" class="bag__rm" data-rm="' + idx + '">' + L.remove + '</button></div>';
      ul.appendChild(li);
    });
    $$("[data-bag-count]").forEach(function (c) { c.textContent = n; });
    $("[data-bag-n]").textContent = "(" + n + ")";
    $("[data-bag-sub]").textContent = euro(sub);
    bagEl.classList.toggle("is-empty", n === 0);
    var left = FREE_SHIP - sub;
    $("[data-ship-text]").innerHTML = left > 0 ? L.away(euro(left)) : L.shipsFree;
    $("[data-ship-bar]").style.transform = "scaleX(" + Math.min(1, sub / FREE_SHIP) + ")";
  }
  function addToBag(id, metal, size) {
    var found = bag.find(function (i) { return i.id === id && i.metal === metal && i.size === size; });
    if (found) found.qty++; else bag.push({ id: id, metal: metal, size: size || null, qty: 1 });
    saveBag(); renderBag();
    var c = $(".hdr__count");
    c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump");
  }
  bagEl.addEventListener("click", function (e) {
    var q = e.target.closest("[data-q]"), rm = e.target.closest("[data-rm]");
    if (q) {
      var it = bag[+q.dataset.i];
      it.qty += +q.dataset.q;
      if (it.qty < 1) bag.splice(+q.dataset.i, 1);
      saveBag(); renderBag();
    } else if (rm) {
      bag.splice(+rm.dataset.rm, 1); saveBag(); renderBag();
    }
  });
  var openLayer = null;
  function open(layer) {
    if (openLayer === layer) return;
    if (openLayer) close(openLayer, true);
    openLayer = layer;
    layer.classList.add("is-open");
    layer.setAttribute("aria-hidden", "false");
    K.lock();
    setTimeout(function () { var f = layer.querySelector("button"); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function close(layer, swap) {
    if (!layer) return;
    layer.classList.remove("is-open");
    layer.setAttribute("aria-hidden", "true");
    if (openLayer === layer) openLayer = null;
    K.unlock();
  }
  $$("[data-bag-open]").forEach(function (b) { b.addEventListener("click", function () { open(bagEl); }); });
  $$("[data-bag-close]").forEach(function (b) { b.addEventListener("click", function () { close(bagEl); }); });
  $("[data-checkout]").addEventListener("click", function () { K.toast(L.checkout); });
  renderBag();

  /* ---------------- quick view ---------------- */
  var qv = $("[data-qv]"), cur = null, metal = "18k Yellow gold", size = null;
  var sizesEl = $("[data-qv-sizes]");
  SIZES.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "size"; b.textContent = s; b.dataset.size = s;
    sizesEl.appendChild(b);
  });
  function openQV(id, needSize) {
    var p = BY_ID[id];
    cur = p; size = null; metal = "18k Yellow gold";
    var img = $("[data-qv-img]");
    img.src = IMG + p.img + ".webp";
    img.alt = p.name;
    $("[data-qv-cat]").textContent = CAT_LABEL[p.cat] + " · " + L.tide;
    $("[data-qv-title]").textContent = p.name;
    $("[data-qv-price]").textContent = euro(p.price);
    $("[data-qv-desc]").textContent = p.desc;
    $("[data-qv-details]").textContent = p.details;
    $("[data-qv-metal-label]").textContent = metalLabel(metal);
    $$(".sw", qv).forEach(function (s, i) { s.classList.toggle("is-on", i === 0); });
    $$(".size", qv).forEach(function (s) { s.classList.remove("is-on"); });
    $("[data-qv-sizes-wrap]").hidden = p.cat !== "rings";
    $("[data-guide-box]").hidden = true;
    $(".qv__info").scrollTop = 0;
    open(qv);
    if (!K.reduced) gsap.fromTo(img, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: "expo.out" });
    if (needSize) setTimeout(function () { pulseSizes(); }, 500);
  }
  function pulseSizes() {
    $$(".size", qv).forEach(function (s) { s.classList.remove("is-need"); void s.offsetWidth; s.classList.add("is-need"); });
  }
  qv.addEventListener("click", function (e) {
    if (e.target.closest("[data-qv-close]")) return close(qv);
    var sw = e.target.closest(".sw");
    if (sw) {
      metal = sw.dataset.metal;
      $$(".sw", qv).forEach(function (s) { s.classList.toggle("is-on", s === sw); });
      $("[data-qv-metal-label]").textContent = metalLabel(metal);
    }
    var sz = e.target.closest(".size");
    if (sz) {
      size = +sz.dataset.size;
      $$(".size", qv).forEach(function (s) { s.classList.toggle("is-on", s === sz); });
    }
    if (e.target.closest("[data-guide]")) { var g = $("[data-guide-box]"); g.hidden = !g.hidden; }
    if (e.target.closest("[data-qv-add]")) {
      if (cur.cat === "rings" && !size) { pulseSizes(); K.toast(L.needSize); return; }
      addToBag(cur.id, metal, size);
      close(qv);
      setTimeout(function () { open(bagEl); }, 260);
    }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-add]");
    if (a) {
      e.stopPropagation();
      var p = BY_ID[a.dataset.add];
      if (p.cat === "rings") openQV(p.id, true);
      else { addToBag(p.id, "18k Yellow gold", null); open(bagEl); }
      return;
    }
    var o = e.target.closest("[data-open]");
    if (o) openQV(o.dataset.open);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (openLayer) close(openLayer); if (menuOpen) toggleMenu(false); }
  });

  /* ---------------- mobile menu ---------------- */
  var menuBtn = $("[data-menu-btn]"), mnav = $("[data-mnav]"), menuOpen = false;
  function toggleMenu(v) {
    menuOpen = v;
    mnav.classList.toggle("is-open", v);
    mnav.setAttribute("aria-hidden", v ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", v ? "true" : "false");
    if (v) K.lock(); else K.unlock();
  }
  menuBtn.addEventListener("click", function () { toggleMenu(!menuOpen); });
  $$("a", mnav).forEach(function (a) { a.addEventListener("click", function () { toggleMenu(false); }); });

  /* ---------------- newsletter ---------------- */
  $("[data-letter]").addEventListener("submit", function (e) {
    e.preventDefault();
    var inp = $("#email"), msg = $("[data-letter-msg]");
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
    inp.classList.toggle("is-bad", !ok);
    msg.textContent = ok ? L.thanks : L.badMail;
    if (ok) inp.value = "";
  });

  /* ---------------- cursor ---------------- */
  if (K.finePointer && !K.reduced) {
    var cur$ = $(".cursor");
    var xTo = gsap.quickTo(cur$, "x", { duration: 0.45, ease: "power3" }), yTo = gsap.quickTo(cur$, "y", { duration: 0.45, ease: "power3" });
    window.addEventListener("pointermove", function (e) { xTo(e.clientX); yTo(e.clientY); cur$.style.opacity = 1; }, { passive: true });
    document.addEventListener("pointerover", function (e) { cur$.classList.toggle("is-view", !!(e.target.closest && e.target.closest("[data-cursor], .pcard__open"))); });
    document.addEventListener("pointerleave", function () { cur$.style.opacity = 0; });
  }

  /* ---------------- motion ---------------- */
  var hdr = $("[data-hdr]");
  var lenis = K.smooth({ lerp: 0.085 });
  K.anchors(function () { return -(64 + 10); });

  var hero = $("[data-hero]"), media = $("[data-hero-media]"), heroImg = $("img", media);
  function archClip() {
    var w = innerWidth, h = innerHeight, mob = w <= 900;
    var aw = mob ? w * 0.6 : Math.max(260, w * 0.23);
    var side = (w - aw) / 2, top = h * (mob ? 0.24 : 0.17), bot = h * (mob ? 0.14 : 0.09);
    return "inset(" + top + "px " + side + "px " + bot + "px " + side + "px round " + aw / 2 + "px " + aw / 2 + "px 0px 0px)";
  }
  var FULL = "inset(0px 0px 0px 0px round 0px 0px 0px 0px)";
  media.style.clipPath = archClip();
  var shade = document.createElement("div");
  shade.style.cssText = "position:absolute;inset:0;background:linear-gradient(180deg,rgba(16,14,12,.15),rgba(16,14,12,.65));opacity:0;pointer-events:none";
  media.appendChild(shade);

  var heroEnd = 0;
  function onScroll(y, dir) {
    hdr.style.top = Math.max(0, 34 - y) + "px";
    var past = y > heroEnd - 10;
    hdr.classList.toggle("is-solid", past);
    hdr.classList.toggle("is-hidden", past && dir > 0 && y > heroEnd + 200 && !openLayer);
  }
  var lastY = 0;
  function scrollTick() {
    var y = window.scrollY;
    onScroll(y, y > lastY ? 1 : y < lastY ? -1 : 0);
    lastY = y;
  }
  if (lenis) lenis.on("scroll", scrollTick); else window.addEventListener("scroll", scrollTick, { passive: true });

  function buildScroll() {
    if (!K.reduced) {
      var tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: hero, start: "top top", end: "+=150%", pin: true, scrub: 0.8, invalidateOnRefresh: true,
          onRefresh: function (s) { heroEnd = s.end; },
          onUpdate: function (s) { hdr.classList.toggle("on-dark", s.progress > 0.45 && s.progress < 1); },
        },
      });
      tl.fromTo(media, { clipPath: archClip }, { clipPath: FULL, ease: "power2.inOut", duration: 1 }, 0)
        .fromTo(heroImg, { scale: 1.25 }, { scale: 1, ease: "power1.out", duration: 1 }, 0)
        .to("[data-hero-a]", { xPercent: RTL ? 70 : -70, autoAlpha: 0, duration: 0.6 }, 0)
        .to("[data-hero-b]", { xPercent: RTL ? -70 : 70, autoAlpha: 0, duration: 0.6 }, 0)
        .to(".hero__meta, [data-hero-cue]", { autoAlpha: 0, duration: 0.25 }, 0)
        .to(shade, { opacity: 1, duration: 0.5 }, 0.5)
        .fromTo("[data-hero-caption]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, 0.72);
    } else {
      media.style.clipPath = FULL; shade.style.opacity = 1;
      gsap.set("[data-hero-caption]", { autoAlpha: 1 });
      gsap.set("[data-hero-a],[data-hero-b],.hero__meta,[data-hero-cue]", { autoAlpha: 0 });
      heroEnd = innerHeight;
    }

    var mm = gsap.matchMedia();
    mm.add("(min-width: 901px)", function () {
      var coll = $("[data-coll]"), track = $("[data-coll-track]"), bar = $("[data-coll-bar]");
      var dist = function () { return Math.max(0, track.scrollWidth - innerWidth); };
      var tween = gsap.to(track, {
        x: function () { return (RTL ? 1 : -1) * dist(); }, ease: "none",
        scrollTrigger: {
          trigger: coll, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { bar.style.transform = "scaleX(" + s.progress + ")"; },
        },
      });
      if (!K.reduced) {
        $$(".pcard__inner", track).forEach(function (inner) {
          gsap.fromTo(inner, { xPercent: -7 }, { xPercent: 7, ease: "none", scrollTrigger: { trigger: inner.closest(".pcard"), containerAnimation: tween, start: RTL ? "right left" : "left right", end: RTL ? "left right" : "right left", scrub: true } });
        });
      }
    });

    // atelier steps
    var frames = $$("[data-ate-frame] img"), idx = $("[data-ate-idx]"), active = 0;
    $$(".step").forEach(function (step, i) {
      ScrollTrigger.create({
        trigger: step, start: "top 55%", end: "bottom 55%",
        onToggle: function (s) {
          if (!s.isActive) return;
          step.classList.add("is-on");
          $$(".step").forEach(function (o) { if (o !== step) o.classList.remove("is-on"); });
          if (i === active) return;
          frames.forEach(function (f, k) { f.classList.toggle("was-on", k === active); f.classList.toggle("is-on", k === i); });
          active = i;
          idx.textContent = String(i + 1).padStart(2, "0");
        },
      });
    });
    $$(".step")[0].classList.add("is-on");

    // counters
    $$("[data-count-to]").forEach(function (b) {
      var to = +b.dataset.countTo, o = { v: 0 };
      ScrollTrigger.create({ trigger: b, start: "top 90%", once: true, onEnter: function () {
        gsap.to(o, { v: to, duration: K.reduced ? 0 : 2, ease: "power2.out", onUpdate: function () { b.textContent = Math.round(o.v); } });
      } });
    });

    // footer word
    if (!K.reduced) {
      gsap.from("[data-word] span", { yPercent: 100, duration: 1.4, ease: "expo.out", stagger: 0.06, scrollTrigger: { trigger: "[data-word]", start: "top 95%", once: true } });
    }

    K.reveals();
    K.marquee($("[data-marquee]"), 38);
    fitWord();
    ScrollTrigger.refresh();
  }

  function fitWord() {
    var w = $("[data-word]");
    w.style.fontSize = "100px";
    var natural = w.scrollWidth, avail = w.clientWidth;
    var inner = 0; $$("span", w).forEach(function (s) { inner += s.getBoundingClientRect().width; });
    w.style.fontSize = Math.min(440, (100 * avail) / Math.max(1, inner) * 0.985) + "px";
  }
  window.addEventListener("resize", function () { clearTimeout(fitWord._t); fitWord._t = setTimeout(fitWord, 150); });

  /* ---------------- loader / intro ---------------- */
  var loader = $(".loader"), countSpan = $(".loader__count span"), bar = $(".loader__bar i");
  var shown = { v: 0 };
  K.lock();
  if (!K.reduced) gsap.to(".loader__mark span", { yPercent: -110, duration: 1.1, ease: "expo.out", stagger: 0.06, delay: 0.1 });
  var start = performance.now();
  var assets = [IMG + "8467177.webp"].concat(COLLECTION.slice(0, 4).map(function (id) { return IMG + BY_ID[id].img + ".webp"; }));
  var progress = 0;
  var load = Promise.all([K.loadImages(assets, function (p) { progress = p; }), K.fonts()]);
  var tick = gsap.ticker.add(function () {
    shown.v += (progress * 100 - shown.v) * 0.12;
    countSpan.textContent = Math.round(shown.v);
    bar.style.transform = "scaleX(" + shown.v / 100 + ")";
  });
  load.then(function () {
    var wait = Math.max(0, (K.reduced ? 0 : 1300) - (performance.now() - start));
    setTimeout(function () {
      progress = 1;
      gsap.ticker.remove(tick);
      countSpan.textContent = 100; bar.style.transform = "scaleX(1)";
      window.scrollTo(0, 0);
      buildScroll();
      var tl = gsap.timeline({ onComplete: function () { loader.remove(); K.unlock(); ScrollTrigger.refresh(); } });
      if (K.reduced) { tl.to(loader, { autoAlpha: 0, duration: 0.3 }); return; }
      tl.to(".loader__mark span", { yPercent: -220, duration: 0.8, ease: "expo.in", stagger: 0.035 })
        .to(".loader__bar, .loader__count", { autoAlpha: 0, duration: 0.3 }, "<")
        .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, "-=0.25")
        .from("[data-hero-zoom]", { scale: 1.35, duration: 2.2, ease: "expo.out" }, "-=0.75")
        .from("[data-hero-a]", { yPercent: 60, autoAlpha: 0, duration: 1.4, ease: "expo.out" }, "-=1.8")
        .from("[data-hero-b]", { yPercent: 60, autoAlpha: 0, duration: 1.4, ease: "expo.out" }, "-=1.25")
        .from(".hero__meta, [data-hero-cue], .hdr, .announce", { autoAlpha: 0, y: -10, duration: 1, stagger: 0.08, ease: "power3.out" }, "-=1.2");
    }, wait);
  });

  K.badge();
})();
