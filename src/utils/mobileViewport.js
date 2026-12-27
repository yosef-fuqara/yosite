export const MOBILE_MAX_WIDTH = 767;

/**
 * Phones and touch tablets (iPad) share the native-scroll layout of the
 * projects and services sections. Keep in step with the media queries in
 * selected-work.css, services.css, index.css and the script in index.html.
 */
export const TOUCH_LAYOUT_QUERY =
  "(max-width: 767px), (hover: none) and (pointer: coarse)";
/** Everything else: wide screens with a mouse or trackpad. */
export const DESKTOP_LAYOUT_QUERY =
  "(min-width: 768px) and (hover: hover), (min-width: 768px) and (pointer: fine), (min-width: 768px) and (pointer: none)";

export function isMobileViewport() {
  return typeof window !== "undefined" && window.matchMedia(TOUCH_LAYOUT_QUERY).matches;
}

/** Whole-pixel transforms reduce sticky + translate jitter on iOS. */
export function snapTransformPx(value) {
  return Math.round(value);
}
