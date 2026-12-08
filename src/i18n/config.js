export const LANGUAGES = {
  en: { label: "EN", name: "English", dir: "ltr", htmlLang: "en", ogLocale: "en_US", path: "/" },
  he: { label: "HE", name: "עברית", dir: "rtl", htmlLang: "he", ogLocale: "he_IL", path: "/he/" },
  ar: { label: "AR", name: "العربية", dir: "rtl", htmlLang: "ar", ogLocale: "ar_AR", path: "/ar/" },
  ru: { label: "RU", name: "Русский", dir: "ltr", htmlLang: "ru", ogLocale: "ru_RU", path: "/ru/" },
};

export const LANG_CODES = Object.keys(LANGUAGES);
export const DEFAULT_LANG = "en";
export const STORAGE_KEY = "yosite-lang";

export function isRtl(lang) {
  return LANGUAGES[lang]?.dir === "rtl";
}

/** Language encoded in a URL path ("/he/", "/ar", ...), or null for the English root. */
export function langFromPath(pathname = "/") {
  const first = pathname.split("/").filter(Boolean)[0];
  return first && first !== DEFAULT_LANG && LANGUAGES[first] ? first : null;
}
