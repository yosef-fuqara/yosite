import { INTRO_HANDOFF_SIZE } from "./introModel";

/**
 * After the intro, the 3D logo is swapped for a still picture of itself that
 * lives inside the header. It then hides and shows with the header as one
 * piece and no WebGL keeps running. IntroModel publishes the picture, Navbar
 * shows it, and PageIntro unmounts the 3D canvas once it is on screen.
 */
let still = null;
const listeners = new Set();

export function getLogoStill() {
  return still;
}

export function setLogoStill(next) {
  if (still) return;
  still = next;
  listeners.forEach((listener) => listener());
}

export function subscribeLogoStill(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The picture is on screen: hide the parked 3D stage and let it unmount. */
export function markLogoStillShown() {
  requestAnimationFrame(() => {
    document.documentElement.classList.add("yo-logo-still");
    window.dispatchEvent(new Event("yo:logo-still"));
  });
}

/**
 * Where the parked stage sits relative to the header's logo slot, with the
 * same math PageIntro uses to park it (placeParkedStage / syncParkedStage).
 */
export function stillBox(data, targetW, targetH) {
  const scale = Math.min(Math.max((targetH / data.markH) * INTRO_HANDOFF_SIZE, 0.04), 1);
  const w = Math.max(1, Math.round(data.baseW * scale));
  const h = Math.max(1, Math.round(data.baseH * scale));
  const grow = data.parkScale ? scale / data.parkScale : 1;
  return {
    left: targetW / 2 - Math.round(w / 2 + data.shiftX * grow),
    top: targetH / 2 - Math.round(h / 2 + data.shiftY * grow),
    width: w,
    height: h,
  };
}
