/**
 * Soft page change: fade the screen to the page background, then load the next
 * page, which fades its own content in. Both ends share #f7f7f7, so the swap
 * reads as one continuous move instead of a hard reload.
 *
 * From the home page the archive opens as a layer instead (projectsOverlay.js).
 */
const COVER_MS = 420;

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** True when the click should be left to the browser (new tab, download, ...). */
export function isModifiedClick(event) {
  return Boolean(
    event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey,
  );
}

/** Fade out, then load `href` (used from the standalone /projects page). */
export function leaveTo(href) {
  if (prefersReducedMotion()) {
    window.location.assign(href);
    return;
  }

  const cover = document.createElement("div");
  cover.setAttribute("aria-hidden", "true");
  cover.style.cssText = `position:fixed;inset:0;z-index:2147483600;background:#f7f7f7;opacity:0;pointer-events:all;transition:opacity ${COVER_MS}ms cubic-bezier(0.65,0,0.35,1)`;
  document.body.appendChild(cover);

  // Coming back through the browser cache must not show a blank screen.
  window.addEventListener(
    "pageshow",
    (event) => {
      if (event.persisted) cover.remove();
    },
    { once: true },
  );

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      cover.style.opacity = "1";
    });
  });
  window.setTimeout(() => window.location.assign(href), COVER_MS + 30);
}
