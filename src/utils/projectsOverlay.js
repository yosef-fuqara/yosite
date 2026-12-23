/**
 * The /projects archive opened from the home page is a layer over the home
 * page, not a new page load. The home page never unloads, so the header and
 * logo stay exactly as they are, and closing the layer leaves you on the very
 * spot you opened it from. The address bar still says /projects (and the
 * browser Back button closes the layer).
 *
 * A direct visit to /projects still loads the standalone page (main.jsx).
 */
import { useSyncExternalStore } from "react";
import { pageFromPath } from "../i18n/config";

let open = false;
const listeners = new Set();
let afterClose = [];
let jumpTarget = null;

function emit() {
  listeners.forEach((fn) => fn());
}

function set(next) {
  if (open === next) return;
  open = next;
  document.documentElement.classList.toggle("yo-projects-open", open);
  emit();
}

export function isProjectsOpen() {
  return open;
}

export function subscribeProjects(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useProjectsOpen() {
  return useSyncExternalStore(subscribeProjects, isProjectsOpen, () => false);
}

/** Open the archive layer and put /projects in the address bar. */
export function openProjects(href) {
  if (open) return;
  window.history.pushState({ yoProjects: true }, "", href);
  set(true);
}

/**
 * Close the layer. `jumpTo` (a function returning a scroll Y or an element)
 * moves the home page straight to that spot while the layer still covers it,
 * so the layer fades out onto the destination with no visible scroll.
 * `then` runs once the layer has gone and the home page scrolls again.
 */
export function closeProjects({ homePath = "/", then, jumpTo } = {}) {
  if (then) afterClose.push(then);
  if (jumpTo) jumpTarget = jumpTo;
  if (!open) {
    const jump = takeJump();
    if (jump) {
      const y = jumpY(jump, window.scrollY);
      window.scrollTo(0, y);
    }
    flushAfterClose();
    return;
  }
  if (window.history.state?.yoProjects) {
    window.history.back(); // popstate below closes the layer
  } else {
    window.history.replaceState(null, "", homePath);
    set(false);
  }
}

/** Turn a jump target (function → number or element) into a scroll Y. */
export function jumpY(jump, fallback = 0) {
  const v = typeof jump === "function" ? jump() : jump;
  if (typeof v === "number" && Number.isFinite(v)) return Math.max(0, v);
  if (v && typeof v.getBoundingClientRect === "function") return Math.max(0, v.getBoundingClientRect().top + window.scrollY);
  return fallback;
}

/** The pending jump destination (read once by the layer as it closes). */
export function takeJump() {
  const jump = jumpTarget;
  jumpTarget = null;
  return jump;
}

/** Called by the layer once its exit animation is done. */
export function flushAfterClose() {
  const queue = afterClose;
  afterClose = [];
  queue.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    const onProjects = pageFromPath(window.location.pathname) === "projects";
    if (onProjects !== open) set(onProjects);
  });
}
