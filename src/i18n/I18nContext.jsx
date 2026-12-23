import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import en from "./locales/en.json";
import he from "./locales/he.json";
import ar from "./locales/ar.json";
import ru from "./locales/ru.json";
import { DEFAULT_LANG, LANGUAGES, STORAGE_KEY, langFromPath, pagePath } from "./config";
import { SEO_LOCALES } from "../seo/seoLocales";
import { SITE_URL, ogImageUrl } from "../seo/siteConfig";
import { useProjectsOpen } from "../utils/projectsOverlay";

const messages = { en, he, ar, ru };

const I18nContext = createContext(null);

function getNested(obj, path) {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

function readStoredLang() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored && LANGUAGES[stored] ? stored : null;
  } catch {
    return null;
  }
}

/** The URL wins (/he/, /ar/, /ru/) so every language has its own indexable page. */
function detectInitialLang() {
  if (typeof window === "undefined") return DEFAULT_LANG;
  return langFromPath(window.location.pathname) ?? readStoredLang() ?? DEFAULT_LANG;
}

/** Keep the address bar on the chosen language's URL without reloading the page. */
function syncUrl(code, page) {
  const target = pagePath(code, page);
  if (window.location.pathname === target) return;
  window.history.replaceState(
    window.history.state,
    "",
    `${target}${window.location.search}${window.location.hash}`,
  );
}

function setMeta(selector, value) {
  const node = document.head.querySelector(selector);
  if (node && value) node.setAttribute("content", value);
}

function setLink(selector, value) {
  const node = document.head.querySelector(selector);
  if (node && value) node.setAttribute("href", value);
}

/** `page` names a sub-page ("projects") so URLs and the head follow that page. */
export function I18nProvider({ children, page = null }) {
  const [lang, setLangState] = useState(detectInitialLang);

  const setLang = useCallback((code) => {
    if (!LANGUAGES[code]) return;
    setLangState(code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* storage unavailable: the URL still carries the language */
    }
  }, []);

  const { dir, htmlLang } = LANGUAGES[lang];
  // The archive layer over the home page counts as the projects page for the URL and head.
  const projectsLayerOpen = useProjectsOpen();
  const urlPage = page ?? (projectsLayerOpen ? "projects" : null);

  useEffect(() => {
    document.documentElement.lang = htmlLang;
    document.documentElement.dir = dir;
  }, [htmlLang, dir]);

  useEffect(() => {
    syncUrl(lang, urlPage);
    const base = SEO_LOCALES[lang];
    if (!base) return;
    const pageSeo = urlPage === "projects" ? messages[lang].projectsPage : null;
    const seo = pageSeo
      ? { title: pageSeo.seoTitle, description: pageSeo.seoDescription }
      : base;
    document.title = seo.title;
    setMeta('meta[name="description"]', seo.description);
    setMeta('meta[property="og:title"]', seo.title);
    setMeta('meta[property="og:description"]', seo.description);
    setMeta('meta[name="twitter:title"]', seo.title);
    setMeta('meta[name="twitter:description"]', seo.description);
    /* Keep the head in step with the address bar after an in-page switch. */
    const url = `${SITE_URL.replace(/\/$/, "")}${pagePath(lang, urlPage)}`;
    setLink('link[rel="canonical"]', url);
    setMeta('meta[property="og:url"]', url);
    setMeta('meta[property="og:image"]', ogImageUrl(lang));
    setMeta('meta[name="twitter:image"]', ogImageUrl(lang));
    setMeta('meta[property="og:locale"]', LANGUAGES[lang].ogLocale);
  }, [lang, urlPage]);

  const tm = useCallback(
    (key) => {
      const value = getNested(messages[lang], key);
      if (value !== undefined && value !== null) return value;
      return getNested(messages.en, key);
    },
    [lang]
  );

  const t = useCallback(
    (key, vars) => {
      let value = tm(key);
      if (value == null) return key;
      if (typeof value !== "string") return value;
      if (vars) {
        Object.entries(vars).forEach(([k, v]) => {
          value = value.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
        });
      }
      return value;
    },
    [tm]
  );

  const value = useMemo(
    () => ({ lang, setLang, t, tm, dir, isRtl: dir === "rtl", page }),
    [lang, setLang, t, tm, dir, page]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
