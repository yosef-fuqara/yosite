import { useEffect, useRef, useState } from "react";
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
import FullscreenMenu from "./nav/FullscreenMenu";
import HeaderContactCTA from "./nav/HeaderContactCTA";
import LanguageSwitcher from "./LanguageSwitcher";
import "../styles/logo-mark.css";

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
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    // The top bar and the parked logo stay pinned at the top of every page.
    // (They used to hide on scroll-down, but the bar and the separately
    // animated logo could fall out of step and the logo would flash or sit
    // alone, so the header now never leaves and the shift is always zero.)
    const show = () => {
      document.documentElement.style.setProperty("--yo-header-shift", "0px");
      setHidden(false);
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (y - lastY > 0) window.dispatchEvent(new Event("yo:header-scroll-down"));
      lastY = y;
    };
    show();
    window.addEventListener("yo:header-show", show);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("yo:header-show", show);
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
                className="yo-nav__logo-inner font-heading"
                data-intro-logo-target=""
              >
                <LogoMark active={showFinal && !reducedMotion} />
              </span>
            )}
          </a>
        </nav>
      </motion.div>
    </header>
  );
}
