/**
 * YoSite SEO — single source of truth for URLs and business facts.
 * Per-language titles/descriptions live in ./seoLocales.js.
 *
 * After changing anything here, run `npm run build` (or `npm run seo:sync`) so
 * sitemap.xml, robots.txt and llms.txt stay in sync. Every page head is generated
 * at build/dev time by vite-seo-plugin.js.
 */
export const SITE_HOST = "www.yositeweb.com";

/** Canonical site URL — derived from SITE_HOST; do not edit manually. */
export const SITE_URL = `https://${SITE_HOST}/`;

export const SITE_NAME = "YoSite";

/** Public business phone (also the WhatsApp contact number). */
export const PHONE_E164 = "+972505114896";
export const PHONE_DISPLAY = "+972 50-511-4896";
export const WHATSAPP_URL = "https://wa.me/972505114896";

/**
 * TODO(owner): add your public profile URLs (Instagram, Facebook, Google Business
 * Profile, LinkedIn...). Search engines and AI assistants use these `sameAs` links
 * to confirm that the profiles and this website are the same business.
 */
export const SOCIAL_PROFILES = ["https://www.instagram.com/yosite.web/"];

/**
 * TODO(owner): your name as you want people to find you (e.g. "First Last").
 * Leave empty to keep the founder out of the structured data.
 */
export const FOUNDER_NAME = "Yosef Fuqara";

const ORIGIN = SITE_URL.replace(/\/$/, "");

/** Open Graph / Twitter share image (1200×630, served from /public). English = default. */
export const OG_IMAGE_PATH = "/og-image.png";

export const OG_IMAGE_URL = `${ORIGIN}${OG_IMAGE_PATH}`;

/** Per-language share image: /og-image.png (en), /og-image-he.png, /og-image-ar.png, /og-image-ru.png. */
export const ogImageUrl = (lang) =>
  lang && lang !== "en" ? `${ORIGIN}/og-image-${lang}.png` : OG_IMAGE_URL;

/** Square brand logo for search results and structured data (512×512 PNG in /public). */
export const LOGO_URL = `${ORIGIN}/logo.png`;

export const PRIVACY_URL = `${SITE_URL}privacy-policy`;
