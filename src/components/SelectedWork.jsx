import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { useI18n } from "../i18n/I18nContext";
import { PROJECTS, PROJECT_COUNT } from "../data/projects";
import { pagePath } from "../i18n/config";
import { isModifiedClick } from "../utils/pageTransition";
import { openProjects } from "../utils/projectsOverlay";
import { TOUCH_LAYOUT_QUERY, isMobileViewport, snapTransformPx } from "../utils/mobileViewport";
import { pageTop } from "../utils/pageGeometry";
import { stableViewportHeight } from "../utils/stableViewport";
import "../styles/selected-work.css";

const TOTAL_PADDED = String(PROJECT_COUNT).padStart(2, "0");
const HEADING_STAGGER_SECONDS = 0.038;
const HEADING_SETTLE_BUFFER_MS = 160;
const START_HOLD = 0.04;
const END_HOLD = 0.05;
const RISE_DESKTOP = 0.32;
const PEEL_HOLD = 0.1;
/** Phone only: total scroll of the pinned part, in screens (mirrors --work-peel). */
const CURTAIN_PEEL = 4.33;
/** Phone only: how much of that lifts the sheet; the rest belongs to the projects. */
const CURTAIN_LIFT = 1.08;
/** Phone only: a short rest on the first and on the last card, in screens. */
const REEL_REST_START = 0.08;
const REEL_REST_END = 0.17;
/** Phone only: part of each step spent resting on a card, on each side of the move. */
const CARD_REST = 0.14;

/** Reel position (in cards) for a linear scroll position: moves, then settles on each card. */
function easeReel(linear) {
  const card = Math.floor(linear);
  const t = clamp01((linear - card - CARD_REST) / (1 - CARD_REST * 2));
  return card + t * t * (3 - 2 * t);
}

/** Inverse of easeReel, so a finger dragging sideways moves the cards 1:1. */
function unEaseReel(position) {
  const card = Math.floor(position);
  const goal = position - card;
  if (goal < 0.0005) return card;
  let lo = 0;
  let hi = 1;
  for (let k = 0; k < 24; k += 1) {
    const mid = (lo + hi) / 2;
    if (mid * mid * (3 - 2 * mid) < goal) lo = mid;
    else hi = mid;
  }
  return card + CARD_REST + lo * (1 - CARD_REST * 2);
}

function sheetHem(progress) {
  const hang = Math.sin(Math.min(progress, 1) * Math.PI) * 26;
  if (hang < 1.5) return "";
  const h = hang.toFixed(1);
  const a = (hang * 0.72).toFixed(1);
  const b = (hang * 0.28).toFixed(1);
  return `polygon(0 0, 100% 0, 100% calc(100% - ${h}px), 84% calc(100% - ${a}px), 68% calc(100% - ${b}px), 50% 100%, 32% calc(100% - ${b}px), 16% calc(100% - ${a}px), 0 calc(100% - ${h}px))`;
}

function incomingAmount(slot, visible) {
  const incoming = slot - (visible - 1);
  if (incoming <= 0) return 0;
  if (incoming >= 1) return 1;
  return incoming;
}

function clamp01(value) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function padIndex(index) {
  return String(index + 1).padStart(2, "0");
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildHeadingPlan(lines, wholeWords = false) {
  const rand = mulberry32(0xb7e20c19);
  const letters = lines.map((text, lineIndex) =>
    /* Arabic letters must stay joined, so Arabic animates whole words. */
    (wholeWords ? text.split(/(\s+)/).filter(Boolean) : Array.from(text)).map((ch, charIndex) => ({
      ch,
      charIndex,
      lineIndex,
      isSpace: ch.trim() === "",
    })),
  );
  const order = letters.flat().filter((letter) => !letter.isSpace);

  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const rankByLetter = new Map();
  order.forEach((letter, rank) => {
    rankByLetter.set(`${letter.lineIndex}-${letter.charIndex}`, rank);
  });

  let latestEnd = 0;
  const plan = letters.map((line) =>
    line.map((letter) => {
      const rank = rankByLetter.get(`${letter.lineIndex}-${letter.charIndex}`) ?? 0;
      const delay = letter.isSpace ? 0 : rank * HEADING_STAGGER_SECONDS;
      const duration = letter.isSpace ? 0 : 0.5 + rand() * 0.16;
      const direction = rand() > 0.5 ? 1 : -1;
      const distance = 0.1 + rand() * 0.045;
      latestEnd = Math.max(latestEnd, delay + duration);

      return {
        ...letter,
        delay,
        duration,
        offset: `${(direction * distance).toFixed(3)}em`,
      };
    }),
  );

  return {
    lines: plan,
    settleMs: Math.ceil(latestEnd * 1000) + HEADING_SETTLE_BUFFER_MS,
  };
}

function FocusLine({ plan, lineIndex, active, reduced }) {
  if (reduced) {
    return (
      <span className="selected-work__heading-line">
        {plan.map((letter, index) =>
          letter.ch === "&" ? (
            <span key={`${lineIndex}-${index}-&`} className="selected-work__glyph--accent">
              &
            </span>
          ) : (
            letter.ch
          ),
        )}
      </span>
    );
  }

  return (
    <span className="selected-work__heading-line">
      {plan.map((letter, index) => (
        <span
          key={`${lineIndex}-${index}-${letter.ch}`}
          className={`selected-work__char${letter.isSpace ? " is-space" : ""}${
            active ? " is-in" : ""
          }`}
          style={{
            "--delay": `${letter.delay}s`,
            "--dur": `${letter.duration}s`,
            "--enter-x": letter.offset,
          }}
        >
          <span className="selected-work__char-motion">
            <span
            className={`selected-work__glyph${
              letter.ch === "&" ? " selected-work__glyph--accent" : ""
            }`}
          >
            {letter.ch}
          </span>
          </span>
        </span>
      ))}
    </span>
  );
}

/** One project of the reel; opens the archive with this project's live preview. */
function ProjectPanel({ project, title, description, index, dir, href }) {
  const hasImage = Boolean(project.image);

  return (
    <a
      className="selected-work__panel selected-work__panel--project selected-work__panel--link"
      href={href}
      aria-label={title}
      data-project-index={index}
      dir={dir}
      onClick={(event) => {
        if (isModifiedClick(event)) return;
        event.preventDefault();
        openProjects(href);
      }}
    >
      <div className="selected-work__frame">
        {hasImage ? (
          <img
            src={project.image}
            alt={title}
            className="selected-work__img"
            sizes="(max-width: 767px) 100vw, 50vw"
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            draggable="false"
          />
        ) : null}
      </div>

      <div className="selected-work__meta">
        <span className="selected-work__index" aria-hidden="true">
          {/* Inner LTR run keeps "02 / 03" in order; the line still aligns with the page. */}
          <span dir="ltr">
            {padIndex(index)}
            <span className="selected-work__index-total"> / {TOTAL_PADDED}</span>
          </span>
        </span>
        <h3 className="selected-work__title">{title}</h3>
        <p className="selected-work__desc">{description}</p>
      </div>
    </a>
  );
}

/** Last stop of the reel: a quiet white card that opens the /projects archive. */
function ViewAllPanel({ href, label, dir }) {
  return (
    <a
      className="selected-work__panel selected-work__panel--project selected-work__panel--all"
      href={href}
      dir={dir}
      onClick={(event) => {
        if (isModifiedClick(event)) return;
        event.preventDefault();
        openProjects(href);
      }}
    >
      <div className="selected-work__frame selected-work__frame--all">
        <span className="selected-work__all-label">{label}</span>
      </div>
      <div className="selected-work__meta" aria-hidden="true" />
    </a>
  );
}

export default function SelectedWork() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const blanketRef = useRef(null);
  const trackRef = useRef(null);
  const headingRef = useRef(null);
  const liveRef = useRef(null);
  const pinnedRef = useRef(true);
  const rtlRef = useRef(false);
  const activeRef = useRef(0);
  const scrollRafRef = useRef(0);
  const rowRef = useRef(null);
  const metricsRef = useRef({
    top: 0,
    height: 0,
    width: 0,
    vh: 0,
    panelW: 0,
    stageW: 0,
    isMobile: false,
    peelDistance: 1.44,
    scrollY: 0,
  });
  const pageWidthRef = useRef(typeof window === "undefined" ? 0 : window.innerWidth);
  const reducedMotion = useReducedMotion();
  const { t, dir, lang } = useI18n();
  const [headingSettled, setHeadingSettled] = useState(false);
  const [mobileLayout, setMobileLayout] = useState(() =>
    typeof window !== "undefined" ? isMobileViewport() : false,
  );

  /** Desktop: pinned horizontal reel. Phone: the same idea with one card at a time, then the sheet rises. */
  const pinned = !reducedMotion && !mobileLayout;
  const curtain = mobileLayout && !reducedMotion;

  useLayoutEffect(() => {
    const mq = window.matchMedia(TOUCH_LAYOUT_QUERY);
    const sync = () => setMobileLayout(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const headingInView = useInView(headingRef, { amount: 0.4, once: true });
  const headingActive = Boolean(headingInView && !reducedMotion);

  const applyTrack = () => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const blanket = blanketRef.current;
    const track = trackRef.current;
    if (!section || !stage || !blanket || !track) return;

    const panels = track.children;

    if (!pinnedRef.current) {
      if (track.style.transform) track.style.transform = "translate3d(0, 0, 0)";
      if (blanket.style.transform) blanket.style.transform = "translate3d(0, 0, 0)";
      blanket.classList.remove("is-off");
      stage.classList.remove("is-peeling");
      for (let i = 0; i < panels.length; i += 1) {
        const el = panels[i];
        if (el.style.transform) el.style.transform = "translate3d(0, 0, 0)";
      }
      return;
    }

    const { top, height, vh, panelW, stageW, isMobile, peelDistance, scrollY } =
      metricsRef.current;
    // RTL mirrors the reel: heading on the right, projects arrive from the left,
    // and the sheet peels away to the right.
    const sign = rtlRef.current ? 1 : -1;
    const range = height - vh;
    const raw = range <= 1 ? 0 : clamp01((scrollY - top) / range);
    const progress = clamp01((raw - START_HOLD) / (1 - START_HOLD - END_HOLD));
    const visible = isMobile ? 1 : 2;
    const steps = Math.max(1, panels.length - visible);
    const travelled = progress * (steps + peelDistance);
    const camera = Math.min(travelled, steps);
    const peelRaw = travelled <= steps ? 0 : clamp01((travelled - steps) / peelDistance);
    const peel =
      peelRaw <= PEEL_HOLD ? 0 : clamp01((peelRaw - PEEL_HOLD) / (1 - PEEL_HOLD));

    blanket.classList.toggle("is-off", peel >= 0.995);
    stage.classList.toggle("is-peeling", peel > 0.002 && peel < 0.995);
    syncActiveIndex(steps <= 0 ? 1 : camera / steps);

    const x = isMobile ? sign * snapTransformPx(camera * panelW) : sign * camera * panelW;
    const next = isMobile
      ? `translate3d(${x}px, 0, 0)`
      : `translate3d(${x.toFixed(2)}px, 0, 0)`;

    if (track.style.transform !== next) {
      track.style.transform = next;
    }

    const peelX = isMobile
      ? sign * snapTransformPx(peel * (stageW + 160))
      : sign * peel * (stageW + 160);
    const blanketNext =
      Math.abs(peelX) < 0.5
        ? "translate3d(0, 0, 0)"
        : isMobile
          ? `translate3d(${peelX}px, 0, 0)`
          : `translate3d(${peelX.toFixed(2)}px, 0, 0)`;
    if (blanket.style.transform !== blanketNext) {
      blanket.style.transform = blanketNext;
    }

    const rise = isMobile ? 0 : RISE_DESKTOP * vh;
    for (let i = 0; i < panels.length; i += 1) {
      const el = panels[i];
      const y = incomingAmount(i - camera, visible) * rise;
      const yPx = isMobile ? snapTransformPx(y) : y;
      const panelNext =
        yPx < 1
          ? "translate3d(0, 0, 0)"
          : isMobile
            ? `translate3d(0, ${yPx}px, 0)`
            : `translate3d(0, ${y.toFixed(2)}px, 0)`;
      if (el.style.transform !== panelNext) {
        el.style.transform = panelNext;
      }
    }
  };

  const syncActiveIndex = (workProgress) => {
    const nextIndex = Math.round(workProgress * (PROJECT_COUNT - 1));
    if (activeRef.current !== nextIndex) {
      activeRef.current = nextIndex;
      if (liveRef.current) {
        liveRef.current.textContent = `${padIndex(nextIndex)} / ${TOTAL_PADDED}`;
      }
    }
  };

  // Layout reads stay out of the scroll path so each scroll frame only reads scrollY.
  const measureSection = () => {
    const section = sectionRef.current;
    if (!section) return;
    const metrics = metricsRef.current;
    const isMobile = isMobileViewport();
    const peelUnits = Number.parseFloat(
      getComputedStyle(section).getPropertyValue("--work-peel"),
    );
    metrics.top = pageTop(section);
    metrics.height = section.offsetHeight;
    metrics.width = section.offsetWidth;
    metrics.isMobile = isMobile;
    metrics.vh = isMobile ? stableViewportHeight() : window.innerHeight;
    metrics.panelW = trackRef.current?.children[0]?.offsetWidth || 0;
    metrics.stageW = stageRef.current?.offsetWidth || 0;
    metrics.peelDistance = Number.isFinite(peelUnits) && peelUnits > 0 ? peelUnits : 1.44;
    metrics.scrollY = window.scrollY;
  };

  useLayoutEffect(() => {
    pinnedRef.current = pinned;
    rtlRef.current = dir === "rtl";
    measureSection();
    applyTrack();
  }, [pinned, dir]);

  useEffect(() => {
    if (!pinned) return undefined;

    const stage = stageRef.current;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!stage || !section || !track) return undefined;

    const scheduleTrack = () => {
      if (scrollRafRef.current) return;
      scrollRafRef.current = window.requestAnimationFrame(() => {
        scrollRafRef.current = 0;
        metricsRef.current.scrollY = window.scrollY;
        applyTrack();
      });
    };
    const onResize = () => {
      const width = window.innerWidth;
      if (isMobileViewport() && Math.abs(width - pageWidthRef.current) <= 1) return;
      pageWidthRef.current = width;
      measureSection();
      applyTrack();
    };
    window.addEventListener("scroll", scheduleTrack, { passive: true });
    window.addEventListener("resize", onResize);

    const io = new IntersectionObserver(
      ([entry]) => {
        stage.classList.toggle("is-near", entry.isIntersecting);
        if (entry.isIntersecting) {
          measureSection();
          applyTrack();
        }
      },
      { rootMargin: "30% 0px" },
    );
    io.observe(stage);

    // Sizes are frozen px on phones, so re-measuring here never follows the toolbar.
    // The body is observed because content above can move the section's top.
    const ro = new ResizeObserver(() => {
      if (isMobileViewport() && Math.abs(section.offsetWidth - metricsRef.current.width) <= 1) {
        return;
      }
      measureSection();
      applyTrack();
    });
    ro.observe(section);
    if (!isMobileViewport()) {
      ro.observe(stage);
      ro.observe(track);
      if (blanketRef.current) ro.observe(blanketRef.current);
    }

    measureSection();
    applyTrack();

    return () => {
      window.removeEventListener("scroll", scheduleTrack);
      window.removeEventListener("resize", onResize);
      if (scrollRafRef.current) window.cancelAnimationFrame(scrollRafRef.current);
      io.disconnect();
      ro.disconnect();
      stage.classList.remove("is-near");
    };
  }, [pinned]);

  // Phone: the screen is CSS-sticky while the projects pass sideways, one card at
  // a time. Scrolling down or swiping sideways both move them (the page scroll is
  // the single source of truth), so the sheet only lifts off after the last card.
  useEffect(() => {
    if (!curtain) return undefined;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const blanket = blanketRef.current;
    const row = rowRef.current;
    if (!section || !stage || !blanket || !row) return undefined;

    const rtl = dir === "rtl";
    const steps = Math.max(1, row.children.length - 1);
    const metrics = { top: 0, vh: 1, startPx: 0, stepPx: 1, endPx: 1, liftPx: 1, pitch: 1, maxX: 0 };
    let raf = 0;
    let glide = 0;
    let drag = null;
    let touching = false;
    let settleTimer = 0;
    let restCard = 0;

    const measure = () => {
      const vh = stableViewportHeight();
      const units = Number.parseFloat(getComputedStyle(section).getPropertyValue("--work-peel"));
      const total = (Number.isFinite(units) && units > CURTAIN_LIFT ? units : CURTAIN_PEEL) * vh;
      metrics.vh = vh;
      metrics.top = pageTop(section);
      metrics.liftPx = CURTAIN_LIFT * vh;
      metrics.startPx = REEL_REST_START * vh;
      metrics.endPx = total - metrics.liftPx;
      metrics.stepPx = (metrics.endPx - metrics.startPx - REEL_REST_END * vh) / steps;
      metrics.pitch = Math.abs(row.children[1].offsetLeft - row.children[0].offsetLeft) || 1;
      metrics.maxX = Math.max(0, row.scrollWidth - row.clientWidth);
    };

    const linearAt = (scrollY) => {
      const value = (scrollY - metrics.top - metrics.startPx) / metrics.stepPx;
      return Math.min(steps, Math.max(0, value));
    };
    const scrollFor = (linear) =>
      Math.round(metrics.top + metrics.startPx + linear * metrics.stepPx);

    const apply = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const linear = linearAt(scrollY);
      if (linear <= 0 || linear >= steps) restCard = Math.round(linear);
      const reel = easeReel(linear);
      const x = Math.min(metrics.maxX, reel * metrics.pitch);
      row.style.transform = `translate3d(${((rtl ? 1 : -1) * x).toFixed(1)}px, 0, 0)`;
      syncActiveIndex(Math.min(1, reel / Math.max(1, PROJECT_COUNT - 1)));

      const p = clamp01((scrollY - metrics.top - metrics.endPx) / metrics.liftPx);
      // The sentence behind the sheet is only painted when the sheet is about to lift.
      section.parentElement?.classList.toggle(
        "is-work-covered",
        scrollY < metrics.top + metrics.endPx - metrics.vh * 0.1,
      );
      stage.classList.toggle("is-off", p >= 0.995);
      stage.classList.toggle("is-peeling", p > 0 && p < 0.995);
      blanket.style.transform =
        p > 0 ? `translate3d(0, ${-snapTransformPx(p * (metrics.vh + 28))}px, 0)` : "";
      blanket.style.clipPath = p > 0 && p < 0.995 ? sheetHem(p) : "";
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        apply();
      });
    };

    const stopGlide = () => {
      if (glide) window.cancelAnimationFrame(glide);
      glide = 0;
    };
    const glideTo = (card) => {
      stopGlide();
      const from = window.scrollY;
      restCard = Math.min(steps, Math.max(0, card));
      const to = scrollFor(restCard);
      const started = performance.now();
      const tick = (now) => {
        const t = clamp01((now - started) / 420);
        window.scrollTo(0, from + (to - from) * (1 - (1 - t) ** 3));
        glide = t < 1 ? window.requestAnimationFrame(tick) : 0;
      };
      glide = window.requestAnimationFrame(tick);
    };

    // Scrolling stopped between two cards: finish the move, in its direction.
    const settle = () => {
      if (touching || glide) return;
      const linear = linearAt(window.scrollY);
      if (linear <= 0 || linear >= steps) return;
      const diff = linear - restCard;
      const target =
        Math.abs(diff) < 0.18 ? restCard : restCard + Math.sign(diff) * Math.ceil(Math.abs(diff) - 0.18);
      if (Math.abs(target - linear) > 0.01) glideTo(target);
    };
    const onScroll = () => {
      schedule();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 160);
    };
    const onTouch = (event) => {
      touching = event.touches.length > 0;
      if (touching) stopGlide();
      else onScroll();
    };

    const onStart = (event) => {
      stopGlide();
      drag = null;
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      drag = { x: touch.clientX, y: touch.clientY, dx: 0, at: event.timeStamp, axis: "", from: 0 };
    };
    const onMove = (event) => {
      if (!drag || drag.axis === "y") return;
      const touch = event.touches[0];
      const dx = touch.clientX - drag.x;
      const dy = touch.clientY - drag.y;
      if (!drag.axis) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        drag.from = easeReel(linearAt(window.scrollY));
        if (drag.axis === "y") return;
      }
      if (event.cancelable) event.preventDefault();
      drag.dx = rtl ? dx : -dx;
      // Only while the screen is held: elsewhere the release brings it into place.
      const past = window.scrollY - metrics.top;
      if (past < 0 || past > metrics.endPx) return;
      const position = Math.min(steps, Math.max(0, drag.from + drag.dx / metrics.pitch));
      window.scrollTo(0, scrollFor(unEaseReel(position)));
    };
    const onEnd = (event) => {
      const done = drag;
      drag = null;
      if (!done || done.axis !== "x") return;
      const quick = event.timeStamp - done.at < 300 && Math.abs(done.dx) > 24;
      const far = Math.abs(done.dx) > metrics.pitch * 0.22;
      const base = Math.round(done.from);
      const moved = Math.max(1, Math.round(Math.abs(done.dx) / metrics.pitch));
      glideTo(quick || far ? base + Math.sign(done.dx) * moved : base);
    };
    // Keyboard: bring the focused card into view.
    const onFocus = (event) => {
      const card = event.target.closest?.(".selected-work__panel");
      if (!card || !card.matches(":focus-visible")) return;
      glideTo([...row.children].indexOf(card));
    };

    const refresh = () => {
      measure();
      apply();
    };

    refresh();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchend", onTouch, { passive: true });
    window.addEventListener("touchcancel", onTouch, { passive: true });
    window.addEventListener("resize", refresh);
    blanket.addEventListener("touchstart", onStart, { passive: true });
    blanket.addEventListener("touchmove", onMove, { passive: false });
    blanket.addEventListener("touchend", onEnd);
    blanket.addEventListener("touchcancel", onEnd);
    row.addEventListener("focusin", onFocus);
    // The body too: content above can move the section's top.
    const ro = new ResizeObserver(refresh);
    ro.observe(row);
    ro.observe(document.body);

    return () => {
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchend", onTouch);
      window.removeEventListener("touchcancel", onTouch);
      window.removeEventListener("resize", refresh);
      blanket.removeEventListener("touchstart", onStart);
      blanket.removeEventListener("touchmove", onMove);
      blanket.removeEventListener("touchend", onEnd);
      blanket.removeEventListener("touchcancel", onEnd);
      row.removeEventListener("focusin", onFocus);
      ro.disconnect();
      stopGlide();
      if (raf) window.cancelAnimationFrame(raf);
      stage.classList.remove("is-off", "is-peeling");
      section.parentElement?.classList.remove("is-work-covered");
      row.style.transform = "";
      blanket.style.transform = "";
      blanket.style.clipPath = "";
    };
  }, [curtain, dir]);

  const heading = `${t("work.headingLine1")} ${t("work.headingLine2")}`;
  const line1 = t("work.headingLine1");
  const line2 = t("work.headingLine2");
  const headingPlan = useMemo(
    () => buildHeadingPlan([line1, line2], lang === "ar"),
    [line1, line2, lang],
  );

  useEffect(() => {
    if (!headingInView || reducedMotion) return undefined;

    const id = window.setTimeout(
      () => setHeadingSettled(true),
      headingPlan.settleMs,
    );
    return () => window.clearTimeout(id);
  }, [headingInView, headingPlan.settleMs, reducedMotion]);

  const headingIsSettled = headingSettled || reducedMotion;

  const cards = (
    <>
      {PROJECTS.map((project, index) => (
        <ProjectPanel
          key={project.id}
          project={project}
          title={t(`work.projects.${project.id}.title`)}
          description={t(`work.projects.${project.id}.description`)}
          index={index}
          dir={dir}
          href={`${pagePath(lang, "projects")}?project=${project.project}`}
        />
      ))}
      <ViewAllPanel
        href={pagePath(lang, "projects")}
        label={t("work.viewAll")}
        dir={dir}
      />
    </>
  );

  return (
    <section
      ref={sectionRef}
      id="selected-work"
      className={`selected-work${pinned ? "" : " is-stacked"}${
        curtain ? " is-curtain" : ""
      }${headingIsSettled ? " is-settled" : ""}${dir === "rtl" ? " is-rtl" : ""}`}
      aria-labelledby="selected-work-heading"
    >
      <div ref={stageRef} className="selected-work__stage">
        <div className="selected-work__underlayer" aria-hidden="true" />

        <div ref={blanketRef} className="selected-work__blanket">
          <div ref={trackRef} className="selected-work__track" dir="ltr">
            <header className="selected-work__panel selected-work__panel--intro" dir={dir}>
              <div className="selected-work__intro-body">
                <h2
                  id="selected-work-heading"
                  ref={headingRef}
                  className="selected-work__heading"
                >
                  <span className="selected-work__sr-only">{heading}</span>
                  <span className="selected-work__heading-visual" aria-hidden="true">
                    <FocusLine
                      plan={headingPlan.lines[0]}
                      lineIndex={0}
                      active={headingActive || headingIsSettled}
                      reduced={reducedMotion}
                    />
                    <FocusLine
                      plan={headingPlan.lines[1]}
                      lineIndex={1}
                      active={headingActive || headingIsSettled}
                      reduced={reducedMotion}
                    />
                  </span>
                </h2>
              </div>
              <div className="selected-work__intro-foot" aria-hidden="true" />
            </header>

            {/* Phone: the cards sit in their own row, swiped sideways from the reading side. */}
            {mobileLayout ? (
              <div ref={rowRef} className="selected-work__row" dir={dir}>
                {cards}
              </div>
            ) : (
              cards
            )}
          </div>
        </div>
      </div>

      <div className="selected-work__lift" aria-hidden="true" />

      <span ref={liveRef} className="selected-work__sr-only" aria-live="polite">
        {padIndex(0)} / {TOTAL_PADDED}
      </span>
    </section>
  );
}
