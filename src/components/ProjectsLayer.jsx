import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useLenis } from "lenis/react";
import { useI18n } from "../i18n/I18nContext";
import { pagePath } from "../i18n/config";
import ProjectsPage from "../pages/ProjectsPage";
import { contactScreenScrollY } from "../utils/pageGeometry";
import { prefersReducedMotion } from "../utils/pageTransition";
import {
  closeProjects,
  flushAfterClose,
  isProjectsOpen,
  jumpY,
  subscribeProjects,
  takeJump,
} from "../utils/projectsOverlay";

/**
 * The /projects archive as a layer over the home page (see utils/projectsOverlay).
 * It fades in over the page and fades out to reveal the page exactly where it was.
 */
export default function ProjectsLayer() {
  const lenis = useLenis();
  const { lang } = useI18n();
  const wrapRef = useRef(null);
  const [mounted, setMounted] = useState(isProjectsOpen);
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useEffect(() => {
    let exit = null;
    let savedY = 0;
    let targetY = 0;
    // Put the home page where it should be (where it was, or the link's
    // destination) while the layer still covers it, so nothing visibly moves.
    const restore = () => {
      const lenisNow = lenisRef.current;
      lenisNow?.start();
      if (Math.abs(window.scrollY - targetY) > 1) window.scrollTo(0, targetY);
      lenisNow?.scrollTo(targetY, { immediate: true, force: true });
    };
    return subscribeProjects(() => {
      if (isProjectsOpen()) {
        exit?.kill();
        exit = null;
        savedY = window.scrollY;
        lenisRef.current?.stop();
        setMounted(true);
        // The header may be tucked away after scrolling down; bring it back.
        window.dispatchEvent(new Event("yo:header-show"));
        return;
      }
      const wrap = wrapRef.current;
      document.documentElement.classList.remove("yo-projects-covered");
      const jump = takeJump();
      targetY = jump ? jumpY(jump, savedY) : savedY;
      restore();
      const done = () => {
        exit = null;
        setMounted(false);
        restore();
        // Lenis restarts a frame or two after the page scroll unlocks.
        let tries = 0;
        const whenRunning = () => {
          const lenisNow = lenisRef.current;
          if (lenisNow?.isStopped && tries < 90) {
            tries += 1;
            requestAnimationFrame(whenRunning);
            return;
          }
          flushAfterClose();
        };
        requestAnimationFrame(whenRunning);
      };
      if (!wrap || prefersReducedMotion()) {
        done();
        return;
      }
      exit = gsap.to(wrap, { autoAlpha: 0, duration: 0.5, ease: "power2.inOut", onComplete: done });
    });
  }, []);

  // Before paint, so the layer never flashes in at full strength.
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!mounted || !wrap) return undefined;
    if (prefersReducedMotion()) {
      gsap.set(wrap, { autoAlpha: 1 });
      return undefined;
    }
    const tween = gsap.fromTo(
      wrap,
      { autoAlpha: 0 },
      {
        autoAlpha: 1,
        duration: 0.55,
        ease: "power2.out",
        // Once fully covered, stop painting the home page underneath.
        onComplete: () => {
          // A single project over the home page leaves the page visible behind it.
          if (!wrap.querySelector(".pr--panel-only")) document.documentElement.classList.add("yo-projects-covered");
        },
      },
    );
    return () => tween.kill();
  }, [mounted]);

  if (!mounted) return null;

  const homePath = pagePath(lang);
  const onBack = () => closeProjects({ homePath });
  const onContact = () => closeProjects({ homePath, jumpTo: contactScreenScrollY });

  return (
    // data-lenis-prevent: the home page's Lenis is paused under the layer and
    // would otherwise cancel every wheel turn in here (panel text, live site).
    <div ref={wrapRef} className="pr-layer" data-lenis-prevent="">
      <ProjectsPage layer onBack={onBack} onContact={onContact} />
    </div>
  );
}
