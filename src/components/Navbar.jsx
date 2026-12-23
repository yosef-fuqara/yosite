import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { useI18n } from "../i18n/I18nContext";
import { pagePath } from "../i18n/config";
import { isModifiedClick, leaveTo } from "../utils/pageTransition";
import { closeProjects, isProjectsOpen } from "../utils/projectsOverlay";
import SubPageLogo from "./SubPageLogo";
import { isHeroMarksReady, onHeroMarksReady } from "../utils/pageIntroGate";
import { INERTIAL_SCROLL_TO } from "../utils/inertialScroll";
import { contactScreenScrollY } from "../utils/pageGeometry";
import PageIntro from "./PageIntro";
import LogoMark from "./LogoMark";
import { getLogoStill, markLogoStillShown, stillBox, subscribeLogoStill } from "../utils/logoStill";
import FullscreenMenu from "./nav/FullscreenMenu";
import HeaderContactCTA from "./nav/HeaderContactCTA";
import LanguageSwitcher from "./LanguageSwitcher";
import "../styles/logo-mark.css";

/**
 * The intro logo, as a still picture inside the header once the intro is over
 * (see utils/logoStill.js). Sits exactly where the parked 3D mark was.
 */
function LogoStill({ targetRef }) {
  const still = useSyncExternalStore(subscribeLogoStill, getLogoStill, getLogoStill);
  const imgRef = useRef(null);

  useLayoutEffect(() => {
    const img = imgRef.current;
    const target = targetRef.current;
    if (!still || !img || !target) return undefined;
    const fit = () => {
      const rect = target.getBoundingClientRect();
      if (rect.height < 1) return;
      const box = stillBox(still, rect.width, rect.height);
      img.style.left = `${box.left}px`;
      img.style.top = `${box.top}px`;
      img.style.width = `${box.width}px`;
      img.style.height = `${box.height}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(target);
    return () => observer.disconnect();
  }, [still, targetRef]);

  if (!still) return null;
  return (
    <img
      ref={imgRef}
      className="yo-nav__logo-still"
      src={still.url}
      alt=""
      draggable="false"
      onLoad={markLogoStillShown}
    />
  );
}

/** Prevent duplicate entrance playback (React Strict Mode). */
let navEntrancePlayed = false;

export default function Navbar() {
  const { t, page, lang } = useI18n();
  /** Standalone sub-page (a direct visit to /projects): header links load the home page. */
  const home = page ? pagePath(lang) : null;
  const lenis = useLenis();
  const reducedMotion = useReducedMotion();
  const [entered, setEntered] = useState(
    () => navEntrancePlayed || isHeroMarksReady(),
  );
  const playedRef = useRef(navEntrancePlayed);
  const barRef = useRef(null);
  const logoTargetRef = useRef(null);
  const [hidden, setHidden] = useState(false);

  // Hides while scrolling down past the hero and comes back on any scroll up.
  // The logo is a picture inside this bar (LogoStill), so it moves with it.
  useEffect(() => {
    const bar = barRef.current;
    const hero = document.getElementById("hero");
    let lastY = window.scrollY;
    let travel = 0;
    let direction = 0;
    let heroEnd = 0;
    const measure = () => {
      heroEnd = hero ? hero.getBoundingClientRect().bottom + window.scrollY : window.innerHeight;
    };
    const applyShift = (isHidden) => {
      const height = bar?.offsetHeight || 0;
      document.documentElement.style.setProperty(
        "--yo-header-shift",
        isHidden ? `${-height}px` : "0px",
      );
    };
    const onScroll = () => {
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      const delta = y - lastY;
      lastY = y;
      if (delta > 0) {
        window.dispatchEvent(new Event("yo:header-scroll-down"));
      }
      const focused = bar?.querySelector(":focus-visible");
      if (y < heroEnd || focused) {
        travel = 0;
        direction = 0;
        applyShift(false);
        setHidden(false);
        return;
      }
      if (!delta) return;
      const nextDirection = Math.sign(delta);
      if (nextDirection !== direction) travel = 0;
      direction = nextDirection;
      travel += Math.abs(delta);
      if (travel >= 12) {
        const nextHidden = direction > 0;
        applyShift(nextHidden);
        setHidden(nextHidden);
        travel = 0;
      }
    };
    // The archive layer opens over the page: show the header again.
    const onShow = () => {
      travel = 0;
      direction = 0;
      applyShift(false);
      setHidden(false);
    };
    window.addEventListener("yo:header-show", onShow);
    measure();
    const observer = new ResizeObserver(measure);
    if (hero) observer.observe(hero);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      window.removeEventListener("yo:header-show", onShow);
    };
  }, []);

  useEffect(() => {
    if (playedRef.current || navEntrancePlayed) {
      setEntered(true);
      return undefined;
    }

    if (reducedMotion || isHeroMarksReady()) {
      navEntrancePlayed = true;
      playedRef.current = true;
      setEntered(true);
      return undefined;
    }

    return onHeroMarksReady(() => {
      if (playedRef.current || navEntrancePlayed) return;
      navEntrancePlayed = true;
      playedRef.current = true;
      setEntered(true);
    });
  }, [reducedMotion]);

  const showFinal = entered || reducedMotion || navEntrancePlayed;
  const glideToContact = () => {
    const top = contactScreenScrollY();
    if (lenis) lenis.scrollTo(top, INERTIAL_SCROLL_TO);
    else window.scrollTo({ top, behavior: "smooth" });
  };
  const scrollToContact = () => {
    if (home) {
      leaveTo(`${home}#contact-screen`);
      return;
    }
    if (isProjectsOpen()) {
      closeProjects({ homePath: pagePath(lang), jumpTo: contactScreenScrollY });
      return;
    }
    glideToContact();
  };

  return (
    <header>
      <motion.div
        ref={barRef}
        className="yo-sticky-chrome fixed inset-x-0 top-0 z-[9999] overflow-visible"
        data-hidden={hidden}
        onFocusCapture={() => {
          document.documentElement.style.setProperty("--yo-header-shift", "0px");
          setHidden(false);
        }}
        initial={false}
        animate={{ y: hidden ? "-100%" : "0%" }}
        style={{
          pointerEvents: showFinal ? "auto" : "none",
          transformOrigin: "50% 0%",
        }}
        transition={{ duration: reducedMotion ? 0 : 0.52, ease: [0.22, 1, 0.36, 1] }}
      >
        <PageIntro skip={Boolean(page)} />
        <nav
          className="yo-nav mx-auto grid h-[4.25rem] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:px-10"
          aria-label="Primary"
          dir="ltr"
        >
          <div className="yo-nav__start flex items-center gap-5 justify-self-start">
            <FullscreenMenu />
            {/* Phones: beside the menu icon, so it never meets the centred logo. */}
            <LanguageSwitcher variant="nav" className="sm:hidden" />
          </div>

          <span className="yo-nav__logo-slot" aria-hidden="true" />

          <div className="yo-nav__end flex items-center gap-4 justify-self-end sm:gap-6">
            <LanguageSwitcher variant="nav" className="hidden sm:block" />
            <HeaderContactCTA onClick={scrollToContact} />
          </div>

          <a
            href={home ?? "#"}
            className="yo-nav__logo"
            aria-label={t("nav.logoAria")}
            onClick={
              home
                ? (event) => {
                    if (isModifiedClick(event)) return;
                    event.preventDefault();
                    leaveTo(home);
                  }
                : undefined
            }
          >
            {home ? (
              // No intro on a standalone sub-page: the real mark rises into place.
              <span className="yo-nav__logo-inner font-heading">
                <SubPageLogo />
              </span>
            ) : (
              <span
                ref={logoTargetRef}
                className="yo-nav__logo-inner font-heading"
                data-intro-logo-target=""
              >
                <LogoMark active={showFinal && !reducedMotion} />
                <LogoStill targetRef={logoTargetRef} />
              </span>
            )}
          </a>
        </nav>
      </motion.div>
    </header>
  );
}
