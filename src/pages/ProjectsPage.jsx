import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { useI18n } from "../i18n/I18nContext";
import { pagePath } from "../i18n/config";
import { ALL_PROJECTS, ALL_PROJECT_COUNT, findProject } from "../data/allProjects";
import Navbar from "../components/Navbar";
import { isModifiedClick, leaveTo, prefersReducedMotion } from "../utils/pageTransition";
import "../styles/logo-mark.css";
import "../styles/projects-page.css";

/* ── Layout ──────────────────────────────────────────────────────────────
 * One loop of all projects, each in a column, spaced so that at most
 * MAX_VISIBLE cards are ever on screen together. The loop wraps, so it never ends.
 */

const MAX_VISIBLE = 5;

const SIZE_SHAPE = {
  big: { w: 1, ratio: 1 },
  wide: { w: 1, ratio: 10 / 16 },
  tall: { w: 0.82, ratio: 4 / 3 },
  small: { w: 0.74, ratio: 1 },
};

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

function shuffleInPlace(list, rand) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/**
 * Phones: a real rain. Two lanes (left / right) that alternate, cards of random
 * widths, each one running off its own edge of the screen (cropped), so two or
 * three projects share the screen at once. A card's inner edge never crosses
 * the middle, so neighbours in the two lanes never overlap.
 */
function buildPhoneField(vw, vh, rand) {
  const caption = 36;
  const middleGap = 10;
  // Every project twice, so the lanes alternate cleanly all the way round the loop.
  const order = [];
  for (let pass = 0; pass < 2; pass += 1) {
    const ids = shuffleInPlace(ALL_PROJECTS.map((_, i) => i), rand);
    if (order.length && order[order.length - 1] === ids[0]) ids.push(ids.shift());
    order.push(...ids);
  }
  const cards = order.map((index, i) => {
    const project = ALL_PROJECTS[index];
    const shape = SIZE_SHAPE[project.size] ?? SIZE_SHAPE.small;
    const w = vw * (0.46 + rand() * 0.22); // 46%–68% of the screen
    const imgH = w * shape.ratio;
    const lane = i % 2;
    const maxInner = vw / 2 - middleGap / 2;
    const bleed = Math.max(0, w - maxInner) + rand() * w * 0.14;
    const x = lane === 0 ? -bleed : vw - w + bleed;
    return { project, w, imgH, h: imgH + caption, x, col: lane, key: `${project.id}-${i}` };
  });
  const hMax = Math.max(...cards.map((card) => card.h));
  // ~3 cards per screen; cards of the same lane (two steps apart) never touch,
  // even with the small random offset below.
  const step = Math.max((vh + hMax) / 3.2, (hMax + 28) / 1.7);
  cards.forEach((card, i) => {
    card.p0 = i * step + (rand() - 0.5) * step * 0.25;
  });
  const loop = cards.length * step;
  const extra = loop - vh;
  markCrops(cards, vw);
  return { cards, loop, extra, vw, vh };
}

/** How much of each card runs off the left / right edge, so its caption and badge stay in view. */
function markCrops(cards, vw) {
  cards.forEach((card) => {
    card.clipL = Math.max(0, Math.round(-card.x));
    card.clipR = Math.max(0, Math.round(card.x + card.w - vw));
  });
}

function buildField(vw, vh) {
  const rand = mulberry32(0x5eed);
  const phone = vw < 640;
  if (phone) return buildPhoneField(vw, vh, rand);
  const cols = phone ? 1 : vw < 1024 ? 2 : 3;
  const pad = phone ? 16 : Math.max(28, vw * 0.04);
  const gap = phone ? 0 : Math.max(24, vw * 0.035);
  const colW = phone ? vw - pad * 2 : (vw - pad * 2 - gap * (cols - 1)) / cols;
  const caption = phone ? 36 : 44;

  const order = ALL_PROJECTS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  const cards = order.map((index) => {
    const project = ALL_PROJECTS[index];
    const shape = SIZE_SHAPE[project.size] ?? SIZE_SHAPE.small;
    // Phones: one wide column of large cards.
    const w = phone ? colW * (0.66 + shape.w * 0.3) : colW * shape.w;
    const imgH = w * shape.ratio;
    return { project, w, imgH, h: imgH + caption };
  });

  const hMax = Math.max(...cards.map((card) => card.h));
  // Cards whose box crosses the screen ≤ (vh + hMax) / step ≤ MAX_VISIBLE.
  // Neighbours never share a column; on one column they never overlap.
  const step =
    cols === 1
      ? Math.max(hMax + 28, (vh + hMax) / MAX_VISIBLE)
      : Math.max((vh + hMax) / MAX_VISIBLE, (hMax + 32) / 2);

  let prev = -1;
  cards.forEach((card, i) => {
    let col = 0;
    if (cols > 1) {
      const first = cards[0].col;
      const choices = [];
      for (let c = 0; c < cols; c += 1) {
        if (c === prev) continue;
        if (i === cards.length - 1 && c === first) continue; // the loop seam
        choices.push(c);
      }
      col = choices[Math.floor(rand() * choices.length)] ?? 0;
    }
    prev = col;
    card.col = col;
    // Rain, not a grid: cards in the outer columns may hang off the left or
    // right edge (cropped), the inner column stays fully in view.
    const colX = pad + col * (colW + gap);
    const slack = (phone ? vw - pad * 2 : colW) - card.w;
    const atLeft = col === 0;
    const atRight = col === cols - 1;
    const bleed = card.w * 0.3; // how far a card may run off the edge
    if (!phone && cols > 1 && (atLeft || atRight) && rand() < 0.55) {
      const off = bleed * (0.45 + rand() * 0.55);
      card.x = atLeft ? -off : vw - card.w + off;
    } else {
      card.x = colX + slack * (phone ? rand() : 0.5 + (rand() - 0.5) * 0.6);
    }
    card.p0 = i * step;
    card.key = `${card.project.id}-${i}`;
  });

  const loop = cards.length * step;
  const extra = loop - vh;
  markCrops(cards, vw);
  return { cards, loop, extra, vw, vh };
}

function wrap(y, loop, extra) {
  return ((((y + extra) % loop) + loop) % loop) - extra;
}

/* ── Motion ──────────────────────────────────────────────────────────────
 * The archive drifts down by itself. Scrolling works like a page: scroll up to
 * see the cards still to come from above, scroll down to see the ones that
 * already fell. When input stops, the drift carries on.
 * On entry each card drops in from above: fast first, then easing into place.
 */
function useRain(rootRef, fieldRef, field, controlRef, skipIntro = false) {
  // The drop-in plays each time the archive opens; a resize rebuilds quietly.
  const introPlayedRef = useRef(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const fieldEl = fieldRef.current;
    if (!root || !fieldEl || !field) return undefined;

    const reduced = prefersReducedMotion();
    // Opened straight onto a project: the cards are already in place under the panel.
    const playIntro = !reduced && !introPlayedRef.current && !skipIntro;
    // Marked a moment later so React Strict Mode's double run still plays it.
    const introTimer = window.setTimeout(() => {
      introPlayedRef.current = true;
    }, 120);
    const phone = field.vw < 640;
    const BASE = reduced ? 0 : phone ? 30 : 38;

    const nodes = new Map();
    fieldEl.querySelectorAll("[data-card]").forEach((el) => nodes.set(el.dataset.card, el));

    const state = { pos: 0, target: 0, fling: 0, hover: 1 };
    const cards = [];
    field.cards.forEach((card) => {
      const el = nodes.get(card.key);
      if (!el) return;
      const start = wrap(card.p0, field.loop, field.extra);
      const visible = start > -card.h && start < field.vh;
      const intro = {
        // Only cards that start on screen drop in; the rest arrive with the flow.
        off: playIntro && visible ? -(start + card.h + 40 + Math.random() * field.vh * 0.45) : 0,
      };
      cards.push({ el, card, intro, visible });
    });

    const ctx = gsap.context(() => {
      if (!playIntro) return;
      cards
        .filter((c) => c.visible)
        .forEach(({ intro }) => {
          gsap.to(intro, {
            off: 0,
            duration: 1.1 + Math.random() * 0.6,
            delay: 0.5 + Math.random() * 0.9,
            ease: "expo.out",
          });
        });
    }, root);

    const render = () => {
      for (let i = 0; i < cards.length; i += 1) {
        const { el, card, intro } = cards[i];
        const y = wrap(card.p0 + state.pos, field.loop, field.extra) + intro.off;
        el.style.transform = `translate3d(${card.x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      }
    };

    const tick = (_time, deltaMs) => {
      const dt = Math.min(deltaMs / 1000, 0.05);
      // The rain holds still while a project panel is open.
      const drift = controlRef.current.paused ? 0 : BASE * state.hover;
      state.target += (drift + state.fling) * dt;
      state.fling *= Math.exp(-dt * 3.2);
      if (Math.abs(state.fling) < 1) state.fling = 0;
      const before = state.pos;
      state.pos += (state.target - state.pos) * (1 - Math.exp(-dt * 7));
      // Hold still (no repaints) while a project panel is open and the rain has settled.
      if (controlRef.current.paused && Math.abs(state.pos - before) < 0.01) return;
      render();
    };
    render();
    gsap.ticker.add(tick);

    // Like a page: wheel down shows what already fell (cards move up).
    // Outside an open project's card, nothing behind it may scroll.
    const outsideCard = (event) => !event.target.closest?.(".pp-panel__card");
    const onWheel = (event) => {
      if (event.ctrlKey) return; // pinch-zoom
      if (controlRef.current.paused) {
        if (outsideCard(event)) event.preventDefault();
        return; // inside the card, its own text scrolls
      }
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? field.vh : 1;
      state.target -= event.deltaY * unit;
    };

    let lastY = 0;
    let lastT = 0;
    let velocity = 0;
    const onTouchStart = (event) => {
      controlRef.current.dragged = 0;
      if (controlRef.current.paused) return;
      lastY = event.touches[0].clientY;
      lastT = performance.now();
      velocity = 0;
      state.fling = 0;
    };
    const onTouchMove = (event) => {
      if (controlRef.current.paused) {
        if (outsideCard(event)) event.preventDefault();
        return;
      }
      if (event.touches.length !== 1) return;
      event.preventDefault();
      const y = event.touches[0].clientY;
      const now = performance.now();
      const dy = y - lastY;
      controlRef.current.dragged += Math.abs(dy); // a drag is not a tap on a card
      state.target += dy; // the cards follow the finger
      velocity = velocity * 0.4 + (dy / (Math.max(8, now - lastT) / 1000)) * 0.6;
      lastY = y;
      lastT = now;
    };
    const onTouchEnd = () => {
      if (controlRef.current.paused) return;
      state.fling = gsap.utils.clamp(-3500, 3500, velocity);
    };

    const onKey = (event) => {
      if (controlRef.current.paused) return;
      if (event.target.closest?.("input, textarea, select, [role='listbox'], [role='dialog'], [data-card]")) return;
      const big = field.vh * 0.6;
      const map = { ArrowDown: -140, ArrowUp: 140, PageDown: -big, PageUp: big, " ": -big };
      if (map[event.key] == null) return;
      event.preventDefault();
      state.target += map[event.key];
    };

    // Slow the drift under the pointer so a card can be read.
    const onOver = (event) => {
      if (!event.target.closest?.("[data-card]")) return;
      gsap.to(state, { hover: 0.15, duration: 0.6, ease: "power2.out", overwrite: true });
    };
    const onOut = (event) => {
      if (!event.target.closest?.("[data-card]")) return;
      if (event.relatedTarget?.closest?.("[data-card]")) return;
      gsap.to(state, { hover: 1, duration: 0.9, ease: "power2.inOut", overwrite: true });
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    root.addEventListener("touchstart", onTouchStart, { passive: true });
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    root.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    fieldEl.addEventListener("pointerover", onOver);
    fieldEl.addEventListener("pointerout", onOut);

    return () => {
      window.clearTimeout(introTimer);
      gsap.ticker.remove(tick);
      ctx.revert();
      gsap.killTweensOf(state);
      window.removeEventListener("wheel", onWheel);
      root.removeEventListener("touchstart", onTouchStart);
      root.removeEventListener("touchmove", onTouchMove);
      root.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      fieldEl.removeEventListener("pointerover", onOver);
      fieldEl.removeEventListener("pointerout", onOut);
    };
  }, [rootRef, fieldRef, field, controlRef, skipIntro]);
}

/** Header, title and lines glide in once, softly. */
function useEntrance(rootRef, skip = false) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    // Opened straight onto a project: the archive is already settled behind the panel.
    if (!root || skip || prefersReducedMotion()) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out", clearProps: "transform,filter,opacity,visibility" },
      });
      tl.from(".pr-back", { x: -16, autoAlpha: 0, duration: 0.8 }, 0.3)
        .from(
          ".pr-word",
          { yPercent: 70, autoAlpha: 0, filter: "blur(12px)", duration: 1.15, stagger: 0.09 },
          0.15,
        )
        .from(".pr-title-dot", { scale: 0, autoAlpha: 0, duration: 0.6, ease: "back.out(2.4)" }, 0.75)
        // Animate the blended spans themselves: a faded or moved parent would
        // isolate them and break the difference blend.
        .from(
          ".pr-line > .pr-blend",
          { y: 18, autoAlpha: 0, filter: "blur(8px)", duration: 1, stagger: 0.12 },
          0.45,
        )
        .from(".pr-cta", { y: 16, autoAlpha: 0, duration: 0.9 }, 1.1);
    }, root);

    return () => ctx.revert();
  }, [rootRef, skip]);
}

function useViewport() {
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    let id = 0;
    let lastW = window.innerWidth;
    const onResize = () => {
      window.clearTimeout(id);
      id = window.setTimeout(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Phone toolbars change the height while touching; only width rebuilds there.
        if (w < 640 && w === lastW) return;
        lastW = w;
        setSize({ w, h });
      }, 180);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(id);
    };
  }, []);
  return size;
}

/** Title of any project, from the locale files or the data. */
function titleOf(project, t) {
  if (project.workKey) return t(`work.projects.${project.workKey}.title`);
  return project.title ?? t(`projectsPage.items.${project.id}.title`);
}

function RainCard({ card, t, onOpen }) {
  const { project } = card;
  const title = titleOf(project, t);
  const open = () => onOpen(project);
  return (
    <li
      className="pr-card"
      data-card={card.key}
      role="button"
      tabIndex={0}
      aria-label={`${title}. ${t("projectsPage.detail.open")}`}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      }}
      style={{
        width: `${card.w}px`,
        transform: `translate3d(${card.x}px, -200vh, 0)`,
        "--clip-l": `${card.clipL || 0}px`,
        "--clip-r": `${card.clipR || 0}px`,
      }}
    >
      <figure className="pr-card__inner">
        <div className="pr-card__frame" style={{ height: `${card.imgH}px` }}>
          <img
            className="pr-card__img"
            src={project.image}
            alt=""
            decoding="async"
            draggable="false"
          />
          <span className="pr-card__open" aria-hidden="true">
            {t("projectsPage.detail.open")}
          </span>
          {project.href ? <span className="pr-card__live" aria-hidden="true">Live</span> : null}
        </div>
        <figcaption className="pr-card__meta">
          <span className="pr-card__title">{title}</span>
          <span className="pr-card__tags">
            {project.style ? `${t(`projectsPage.styles.${project.style}`)} · ` : ""}
            {t(`projectsPage.cat.${project.category}`)} · <span dir="ltr">{project.year}</span>
          </span>
        </figcaption>
      </figure>
    </li>
  );
}

const PREVIEW_DESKTOP_WIDTH = 1280;

/**
 * The project's real site, live and scrollable inside the panel. On wide
 * screens it renders at desktop width and is scaled down to fit; on phones it
 * renders at the phone's own width.
 */
function LivePreview({ project, title }) {
  const { t } = useI18n();
  const boxRef = useRef(null);
  const frameRef = useRef(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // If the server answered with this site's own app instead of the project
  // (e.g. a dev server started before the project was added), never show
  // YoSite inside the frame: keep the project's picture instead.
  const onLoad = () => {
    let doc;
    try {
      doc = frameRef.current?.contentDocument ?? null;
    } catch {
      doc = null;
    }
    if (doc && (doc.getElementById("root") || !doc.body?.childElementCount)) {
      setFailed(true);
      if (import.meta.env.DEV) {
        console.warn(`[projects] ${project.href} did not load. Restart "npm run dev" so the project sites are served.`);
      }
      return;
    }
    setLoaded(true);
  };

  useLayoutEffect(() => {
    const box = boxRef.current;
    const frame = frameRef.current;
    if (!box || !frame) return undefined;
    const fit = () => {
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (w < 560) {
        frame.style.width = "100%";
        frame.style.height = "100%";
        frame.style.transform = "none";
        return;
      }
      const scale = Math.min(1, w / PREVIEW_DESKTOP_WIDTH);
      frame.style.width = `${w / scale}px`; // wider than the desktop width: fill it
      frame.style.height = `${h / scale}px`;
      frame.style.transform = `scale(${scale})`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="pp-live" dir="ltr">
      <div className="pp-live__bar" aria-hidden="true">
        <span className="pp-live__dots"><i /><i /><i /></span>
        <span className="pp-live__url">yositeweb.com{project.href}</span>
      </div>
      <div ref={boxRef} className={`pp-live__screen${loaded ? " is-loaded" : ""}`}>
        <img className="pp-live__poster" src={project.preview || project.image} alt="" />
        {failed ? (
          <a className="pp-live__fallback" href={project.href}>
            {t("projectsPage.detail.visit")}
          </a>
        ) : (
          <iframe
            ref={frameRef}
            className="pp-live__frame"
            src={project.href}
            title={title}
            onLoad={onLoad}
          />
        )}
      </div>
    </div>
  );
}

/**
 * A real client site on its own domain. Its security headers forbid framing, so
 * the panel shows a picture of it and the whole frame opens the live site.
 */
function ExternalPreview({ project, title }) {
  const { t } = useI18n();
  const host = new URL(project.href).host;
  return (
    <div className="pp-live pp-live--external" dir="ltr">
      <div className="pp-live__bar" aria-hidden="true">
        <span className="pp-live__dots"><i /><i /><i /></span>
        <span className="pp-live__url">{host}</span>
      </div>
      <a className="pp-live__screen pp-live__screen--link" href={project.href} target="_blank" rel="noopener" aria-label={`${title} — ${t("projectsPage.detail.visitSite")}`}>
        <img className="pp-live__poster" src={project.preview || project.image} alt="" />
        <span className="pp-live__go">
          {t("projectsPage.detail.visitSite")}
          <span aria-hidden="true"> ↗</span>
        </span>
      </a>
    </div>
  );
}

/** Details of one project; live projects open their real site right inside. */
function ProjectPanel({ project, onClose }) {
  const { t, tm, dir } = useI18n();
  const ref = useRef(null);
  const closeRef = useRef(null);
  const closingRef = useRef(false);
  // "Open full screen" grows the live preview to fill the panel in place, so the
  // visitor never leaves the page (and comes back to the exact same spot).
  const [full, setFull] = useState(false);
  const item = tm(`projectsPage.items.${project.id}`) || {};
  const title = titleOf(project, t);
  const live = Boolean(project.href);
  const external = Boolean(project.external);
  const description =
    item.description ?? (project.workKey ? t(`work.projects.${project.workKey}.description`) : null);
  const highlights = Array.isArray(item.highlights) ? item.highlights : [];

  const close = () => {
    const el = ref.current;
    if (closingRef.current) return;
    closingRef.current = true;
    if (!el || prefersReducedMotion()) {
      onClose();
      return;
    }
    // Freeze the live preview first (its poster shows instead), so the card fades
    // out as one still picture rather than a page re-laying itself out.
    el.querySelectorAll(".pp-live__frame").forEach((frame) => {
      frame.style.visibility = "hidden";
    });
    gsap.to(el.querySelector(".pp-panel__card"), { y: 30, autoAlpha: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(el.querySelector(".pp-panel__backdrop"), { autoAlpha: 0, duration: 0.35, onComplete: onClose });
  };

  // Open just below the site header, whatever its height on this screen.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const place = () => {
      const chrome = document.querySelector(".yo-sticky-chrome");
      const header = chrome?.querySelector(".yo-nav") ?? chrome;
      const rect = header?.getBoundingClientRect();
      let bottom = rect ? rect.bottom : 0;
      // Measure where the header rests, not where it is mid-slide, so the card
      // (and its close button) can never end up underneath it.
      try {
        const transform = chrome ? getComputedStyle(chrome).transform : "none";
        if (transform && transform !== "none") bottom -= new DOMMatrixReadOnly(transform).m42;
      } catch {
        /* keep the measured value */
      }
      if (!(bottom > 0 && bottom < window.innerHeight / 3)) bottom = 64;
      el.style.setProperty("--pp-top", `${Math.round(bottom + (window.innerWidth < 761 ? 6 : 14))}px`);
    };
    place();
    // The header can still be settling while the panel opens: follow it briefly.
    let frames = 0;
    let raf = 0;
    const follow = () => {
      place();
      frames += 1;
      if (frames < 45) raf = requestAnimationFrame(follow);
    };
    raf = requestAnimationFrame(follow);
    window.addEventListener("resize", place);
    window.addEventListener("yo:header-show", place);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", place);
      window.removeEventListener("yo:header-show", place);
    };
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    closeRef.current?.focus({ preventScroll: true });
    if (!el || prefersReducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      gsap.from(".pp-panel__backdrop", { autoAlpha: 0, duration: 0.4 });
      gsap.from(".pp-panel__card", { y: 50, scale: 0.97, autoAlpha: 0, duration: 0.7, ease: "expo.out" });
      gsap.from(".pp-panel__body > *", { y: 18, autoAlpha: 0, duration: 0.6, ease: "power3.out", stagger: 0.05, delay: 0.12 });
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (full) setFull(false);
      else close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      ref={ref}
      className={`pp-panel${live ? " pp-panel--live" : ""}${full ? " is-full" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pp-panel-title"
      dir={dir}
    >
      <button type="button" className="pp-panel__backdrop" aria-label={t("projectsPage.detail.close")} onClick={close} />
      <article className="pp-panel__card">
        {full ? (
          <button type="button" className="pp-panel__unfull" onClick={() => setFull(false)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
              <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t("projectsPage.detail.exitFull")}
          </button>
        ) : null}
        <button ref={closeRef} type="button" className="pp-panel__close" aria-label={t("projectsPage.detail.close")} onClick={close}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        {/* Phone: this box scrolls, the preview stays put and the details sheet
            slides up over it. Desktop: display: contents, the card's grid is unchanged. */}
        <div className="pp-panel__scroller">
          {live && external ? (
            <ExternalPreview project={project} title={title} />
          ) : live ? (
            <LivePreview project={project} title={title} />
          ) : (
            <div className="pp-panel__media">
              <img src={project.image} alt={title} />
            </div>
          )}
          <div className="pp-panel__body">
            <p className="pp-panel__eyebrow">
              {project.style ? <span>{t(`projectsPage.styles.${project.style}`)}</span> : null}
              <span>{t(`projectsPage.cat.${project.category}`)}</span>
              <span dir="ltr">{project.year}</span>
            </p>
            <h2 id="pp-panel-title" className="pp-panel__title">{title}</h2>
            {item.tagline ? <p className="pp-panel__tagline">{item.tagline}</p> : null}
            {live ? <p className="pp-panel__hint">{t(external ? "projectsPage.detail.externalHint" : "projectsPage.detail.scrollHint")}</p> : null}
            {description ? <p className="pp-panel__desc">{description}</p> : null}
            {highlights.length ? (
              <div className="pp-panel__built">
                <h3>{t("projectsPage.detail.built")}</h3>
                <ul>
                  {highlights.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {live && external ? (
              <div className="pp-panel__actions">
                <a className="pp-panel__visit" href={project.href} target="_blank" rel="noopener">
                  {t("projectsPage.detail.visitSite")}
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="M7 17L17 7M17 7H8.5M17 7V15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
            ) : live ? (
              <div className="pp-panel__actions">
                <a
                  className="pp-panel__visit"
                  href={project.href}
                  onClick={(event) => {
                    if (isModifiedClick(event)) return;
                    event.preventDefault();
                    setFull(true);
                  }}
                >
                  {t("projectsPage.detail.visit")}
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <a
                  className="pp-panel__newtab"
                  href={project.href}
                  target="_blank"
                  rel="noopener"
                  aria-label={t("projectsPage.detail.newTab")}
                  title={t("projectsPage.detail.newTab")}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="M7 17L17 7M17 7H8.5M17 7V15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
            ) : (
              <p className="pp-panel__soon">{t("projectsPage.detail.soon")}</p>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}

/**
 * @param {{ layer?: boolean, onBack?: () => void, onContact?: () => void }} props
 * `layer`: opened over the home page (ProjectsLayer). The home page's own header
 * stays on top, and back / contact close the layer instead of loading a page.
 */
export default function ProjectsPage({ layer = false, onBack: onLayerBack, onContact: onLayerContact }) {
  const { t, lang, dir } = useI18n();
  const rootRef = useRef(null);
  const fieldRef = useRef(null);
  const viewport = useViewport();
  // A link to one project (?project=<id>, e.g. from Selected Work) opens its panel
  // together with the archive, in the same fade, instead of a beat later.
  const [active, setActiveState] = useState(() => {
    const id = new URLSearchParams(window.location.search).get("project");
    return id ? findProject(id) : null;
  });
  const [openedOnProject] = useState(() => Boolean(active));
  // Opened from a Selected Work card: show just that project's panel over the
  // home page, and closing it goes straight back to the card.
  const panelOnly = layer && openedOnProject;
  const controlRef = useRef({ paused: Boolean(active), dragged: 0 });
  useEffect(() => {
    controlRef.current.paused = Boolean(active);
  }, [active]);
  // The open project lives in the address bar (?project=<id>), so a link can
  // open the archive with one project's live preview already showing.
  const setActive = (project) => {
    setActiveState(project);
    const url = `${window.location.pathname}${project ? `?project=${project.id}` : ""}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", url);
  };
  const openProject = (project) => {
    if (controlRef.current.dragged > 10) return; // that was a drag, not a tap
    setActive(project);
  };
  const field = useMemo(() => buildField(viewport.w, viewport.h), [viewport.w, viewport.h]);
  const back = `${pagePath(lang)}#selected-work`;
  const contact = `${pagePath(lang)}#contact-screen`;
  const words = String(t("projectsPage.title")).split(/\s+/).filter(Boolean);

  // The rain replaces page scrolling: the document itself stays still.
  // (As a layer, ProjectsLayer pauses the home page's scroll instead, so the
  // home page keeps its exact position underneath.)
  useLayoutEffect(() => {
    if (layer) return undefined;
    const html = document.documentElement;
    html.classList.add("pr-lock");
    return () => html.classList.remove("pr-lock");
  }, [layer]);

  useEntrance(rootRef, openedOnProject);
  useRain(rootRef, fieldRef, field, controlRef, openedOnProject);

  const home = pagePath(lang);
  const onBack = (event) => {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    if (layer) onLayerBack?.();
    else leaveTo(`${home}#selected-work`);
  };
  const onContact = (event) => {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    if (layer) onLayerContact?.();
    else leaveTo(`${home}#contact-screen`);
  };

  return (
    <div
      ref={rootRef}
      className={`pr${layer ? " pr--layer" : ""}${panelOnly ? " pr--panel-only" : ""}${active ? " has-panel" : ""}`}
      dir={dir}
    >
      <ul
        ref={fieldRef}
        className="pr-field"
        aria-label={t("projectsPage.count", { count: ALL_PROJECT_COUNT })}
      >
        {field.cards.map((card) => (
          <RainCard key={card.key} card={card} t={t} onOpen={openProject} />
        ))}
      </ul>

      <div className="pr-center">
        <p className="pr-eyebrow pr-line">
          <span className="pr-blend">
            {t("projectsPage.eyebrow")} <span dir="ltr">({String(ALL_PROJECT_COUNT).padStart(2, "0")})</span>
          </span>
        </p>
        <h1 className="pr-title">
          <span className="pr-blend pr-title-text">
            {words.map((word, i) => (
              <span key={`${word}-${i}`} className="pr-word">
                {word}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </span>
          <span className="pr-title-dot" aria-hidden="true" />
        </h1>
        <p className="pr-intro pr-line">
          <span className="pr-blend">{t("projectsPage.intro")}</span>
        </p>
        <p className="pr-hint pr-line" aria-hidden="true">
          <span className="pr-blend">
            <span className="pr-hint__arrows">↕</span> {t("projectsPage.hint")}
          </span>
        </p>
      </div>

      {layer ? null : <Navbar />}

      <a className="pr-back" href={back} onClick={onBack}>
        <span className="pr-back__circle" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
            <path
              d="M15 5L8 12L15 19"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="pr-back__label">{t("projectsPage.backShort")}</span>
      </a>

      {active ? (
        <ProjectPanel project={active} onClose={panelOnly ? () => onLayerBack?.() : () => setActive(null)} />
      ) : null}

      <a className="pr-cta" href={contact} onClick={onContact}>
        <span className="pr-cta__q">{t("projectsPage.footer")}</span>
        <span className="pr-cta__go">
          {t("projectsPage.footerCta")}
          <span aria-hidden="true">{dir === "rtl" ? "←" : "→"}</span>
        </span>
      </a>
    </div>
  );
}
