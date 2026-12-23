import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "../utils/pageTransition";

/**
 * The YoSite mark for the header of a standalone sub-page (a direct visit to
 * /projects). There is no 3D intro there to park the logo, so the mark rises
 * from below into its slot, the way the intro logo lands on the home page.
 */
export default function SubPageLogo() {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return undefined;
    const tween = gsap.fromTo(
      el,
      { y: "160%", autoAlpha: 0, scale: 1.6 },
      { y: 0, autoAlpha: 1, scale: 1, duration: 1.2, delay: 0.15, ease: "expo.out" },
    );
    return () => tween.kill();
  }, []);

  return (
    <img
      ref={ref}
      className="yo-subpage-logo"
      src="/brand/yosite-mark.webp"
      width="198"
      height="192"
      alt=""
      draggable="false"
    />
  );
}
