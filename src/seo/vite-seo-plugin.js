import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import {
  SITE_URL,
  SITE_NAME,
  OG_IMAGE_URL,
  LOGO_URL,
  ogImageUrl,
  PHONE_E164,
  PHONE_DISPLAY,
  WHATSAPP_URL,
  SOCIAL_PROFILES,
  FOUNDER_NAME,
  PRIVACY_URL,
} from "./siteConfig.js";
import { SEO_LOCALES } from "./seoLocales.js";
import { LANGUAGES, LANG_CODES, langFromPath, pageFromPath, pagePath } from "../i18n/config.js";
import { ALL_PROJECTS } from "../data/allProjects.js";

/** While the archive still shows placeholder projects, keep it out of search results. */
export const PROJECTS_INDEXABLE = !ALL_PROJECTS.some((project) => project.placeholder);

const here = dirname(fileURLToPath(import.meta.url));
const ORIGIN = SITE_URL.replace(/\/$/, "");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadMessages(lang) {
  return JSON.parse(readFileSync(join(here, "..", "i18n", "locales", `${lang}.json`), "utf8"));
}

export function pageUrl(lang) {
  return `${ORIGIN}${LANGUAGES[lang].path}`;
}

function structuredData(lang) {
  const seo = SEO_LOCALES[lang];
  const messages = loadMessages(lang);
  const business = {
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}#business`,
    name: SITE_NAME,
    url: SITE_URL,
    image: OG_IMAGE_URL,
    logo: { "@type": "ImageObject", url: LOGO_URL, width: 512, height: 512 },
    description: seo.description,
    telephone: PHONE_E164,
    areaServed: { "@type": "Country", name: "Israel" },
    knowsLanguage: LANG_CODES.map((code) => LANGUAGES[code].htmlLang),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: PHONE_E164,
      url: WHATSAPP_URL,
      availableLanguage: ["Hebrew", "Arabic", "English", "Russian"],
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: seo.servicesHeading,
      itemListElement: Object.values(messages.services.cards).map((card) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: card.title, description: card.desc },
      })),
    },
  };
  if (SOCIAL_PROFILES.length) business.sameAs = SOCIAL_PROFILES;
  if (FOUNDER_NAME) business.founder = { "@type": "Person", name: FOUNDER_NAME };

  return {
    "@context": "https://schema.org",
    "@graph": [
      business,
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}#business` },
        inLanguage: LANG_CODES.map((code) => LANGUAGES[code].htmlLang),
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl(lang)}#webpage`,
        url: pageUrl(lang),
        name: seo.title,
        description: seo.description,
        inLanguage: LANGUAGES[lang].htmlLang,
        primaryImageOfPage: { "@type": "ImageObject", url: ogImageUrl(lang), width: 1200, height: 630 },
        isPartOf: { "@id": `${SITE_URL}#website` },
        about: { "@id": `${SITE_URL}#business` },
      },
    ],
  };
}

/** Everything in <head> that changes per language. */
export function renderHead(lang) {
  const seo = SEO_LOCALES[lang];
  const url = pageUrl(lang);
  const jsonLd = JSON.stringify(structuredData(lang), null, 2).replace(/</g, "\\u003c");
  const alternates = LANG_CODES.map(
    (code) => `<link rel="alternate" hreflang="${LANGUAGES[code].htmlLang}" href="${pageUrl(code)}" />`,
  );
  alternates.push(`<link rel="alternate" hreflang="x-default" href="${pageUrl("en")}" />`);
  const ogAlternates = LANG_CODES.filter((code) => code !== lang).map(
    (code) => `<meta property="og:locale:alternate" content="${LANGUAGES[code].ogLocale}" />`,
  );

  return [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    `<meta name="author" content="${escapeHtml(SITE_NAME)}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...alternates,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${ogImageUrl(lang)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapeHtml(seo.ogAlt)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${LANGUAGES[lang].ogLocale}" />`,
    ...ogAlternates,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${ogImageUrl(lang)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(seo.ogAlt)}" />`,
    `<script type="application/ld+json">\n${jsonLd}\n    </script>`,
  ].join("\n    ");
}

/**
 * Plain, crawlable copy of the page for crawlers that do not run JavaScript
 * (most AI assistants). It sits inside #root, hidden behind the intro cover, and
 * React replaces it with the animated site on load. Same content, no cloaking.
 */
export function renderStaticContent(lang) {
  const seo = SEO_LOCALES[lang];
  const m = loadMessages(lang);
  const e = escapeHtml;
  const cards = Object.values(m.services.cards)
    .map((card) => `<li><h3>${e(card.title)}</h3><p>${e(card.desc)}</p></li>`)
    .join("");
  const projects = Object.values(m.work.projects)
    .map((p) => `<li><h3>${e(p.title)}</h3><p>${e(p.description)}</p></li>`)
    .join("");
  const languages = LANG_CODES.map(
    (code) =>
      `<li><a href="${LANGUAGES[code].path}" hreflang="${LANGUAGES[code].htmlLang}" lang="${LANGUAGES[code].htmlLang}">${e(LANGUAGES[code].name)}</a></li>`,
  ).join("");

  return `<div class="yo-static-seo" lang="${LANGUAGES[lang].htmlLang}" dir="${LANGUAGES[lang].dir}">
      <header><p><a href="${LANGUAGES[lang].path}">${e(SITE_NAME)}</a> — ${e(m.footer.studio)}</p></header>
      <main>
        <h1>${e(seo.h1)}</h1>
        <p>${e(seo.description)}</p>
        <section><h2>${e(seo.aboutHeading)}</h2><p>${e(m.about.body)}</p></section>
        <section><h2>${e(seo.servicesHeading)}</h2><ul>${cards}</ul><p>${e(m.services.tickerItems.join(" · "))}</p></section>
        <section><h2>${e(m.work.headingLine1)} ${e(m.work.headingLine2)}</h2><ul>${projects}</ul><p><a href="${pagePath(lang, "projects")}">${e(m.work.viewAll)}</a></p></section>
        <section><h2>${e(seo.contactHeading)}</h2><p>${e(seo.contactText)} <a href="${WHATSAPP_URL}">WhatsApp ${e(PHONE_DISPLAY)}</a></p></section>
        <nav aria-label="${e(seo.languagesHeading)}"><h2>${e(seo.languagesHeading)}</h2><ul>${languages}</ul></nav>
      </main>
      <footer><a href="/privacy-policy">${e(m.footer.privacy)}</a></footer>
    </div>`;
}

export function projectsUrl(lang) {
  return `${ORIGIN}${pagePath(lang, "projects")}`;
}

function projectTitle(project, messages) {
  if (project.workKey) return messages.work.projects[project.workKey].title;
  return project.title ?? messages.projectsPage.items?.[project.id]?.title ?? project.id;
}

function renderProjectsHead(lang) {
  const m = loadMessages(lang).projectsPage;
  const url = projectsUrl(lang);
  const alternates = LANG_CODES.map(
    (code) => `<link rel="alternate" hreflang="${LANGUAGES[code].htmlLang}" href="${projectsUrl(code)}" />`,
  );
  alternates.push(`<link rel="alternate" hreflang="x-default" href="${projectsUrl("en")}" />`);
  const jsonLd = JSON.stringify(
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${url}#webpage`,
          url,
          name: m.seoTitle,
          description: m.seoDescription,
          inLanguage: LANGUAGES[lang].htmlLang,
          isPartOf: { "@id": `${SITE_URL}#website` },
          about: { "@id": `${SITE_URL}#business` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE_NAME, item: pageUrl(lang) },
            { "@type": "ListItem", position: 2, name: m.title, item: url },
          ],
        },
      ],
    },
    null,
    2,
  ).replace(/</g, "\\u003c");

  return [
    `<title>${escapeHtml(m.seoTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(m.seoDescription)}" />`,
    `<meta name="robots" content="${PROJECTS_INDEXABLE ? "index, follow, max-image-preview:large" : "noindex, follow"}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...alternates,
    `<meta property="og:title" content="${escapeHtml(m.seoTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(m.seoDescription)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${ogImageUrl(lang)}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${LANGUAGES[lang].ogLocale}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(m.seoTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(m.seoDescription)}" />`,
    `<meta name="twitter:image" content="${ogImageUrl(lang)}" />`,
    `<script type="application/ld+json">\n${jsonLd}\n    </script>`,
  ].join("\n    ");
}

function renderProjectsStatic(lang) {
  const messages = loadMessages(lang);
  const m = messages.projectsPage;
  const e = escapeHtml;
  const items = ALL_PROJECTS.map(
    (project) =>
      `<li><h2>${project.href ? `<a href="${project.href}">${e(projectTitle(project, messages))}</a>` : e(projectTitle(project, messages))}</h2><p>${e(m.items?.[project.id]?.tagline ?? m.cat[project.category])} · ${project.year}</p></li>`,
  ).join("");

  return `<div class="yo-static-seo" lang="${LANGUAGES[lang].htmlLang}" dir="${LANGUAGES[lang].dir}">
      <header><p><a href="${pagePath(lang)}">${e(SITE_NAME)}</a> — <a href="${pagePath(lang)}">${e(m.back)}</a></p></header>
      <main>
        <h1>${e(m.title)}</h1>
        <p>${e(m.intro)}</p>
        <ul>${items}</ul>
        <p>${e(m.footer)} <a href="${WHATSAPP_URL}">WhatsApp ${e(PHONE_DISPLAY)}</a></p>
      </main>
    </div>`;
}

/** The intro's 3D model is only needed on the home page. */
function dropIntroPreload(html) {
  return html.replace(/\s*<link rel="preload" href="\/models\/yosite-intro\.glb"[^>]*>/, "");
}

function renderPrivacyHead() {
  return [
    `<title>Privacy Policy | ${escapeHtml(SITE_NAME)}</title>`,
    `<meta name="description" content="How ${escapeHtml(SITE_NAME)} handles the details you share through the WhatsApp contact form, local storage and third-party services." />`,
    `<meta name="robots" content="index, follow" />`,
    `<link rel="canonical" href="${PRIVACY_URL}" />`,
    `<meta property="og:title" content="Privacy Policy | ${escapeHtml(SITE_NAME)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${PRIVACY_URL}" />`,
    `<meta property="og:image" content="${OG_IMAGE_URL}" />`,
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
}

function renderPage(html, lang, page = null) {
  if (page === "projects") {
    return dropIntroPreload(html)
      .replaceAll("%HTML_LANG%", LANGUAGES[lang].htmlLang)
      .replaceAll("%HTML_DIR%", LANGUAGES[lang].dir)
      .replace("%SEO_HEAD%", renderProjectsHead(lang))
      .replace("%SEO_STATIC%", renderProjectsStatic(lang));
  }
  if (lang === "privacy") {
    return dropIntroPreload(html)
      .replaceAll("%HTML_LANG%", "en")
      .replaceAll("%HTML_DIR%", "ltr")
      .replace("%SEO_HEAD%", renderPrivacyHead())
      .replace("%SEO_STATIC%", "");
  }
  return html
    .replaceAll("%HTML_LANG%", LANGUAGES[lang].htmlLang)
    .replaceAll("%HTML_DIR%", LANGUAGES[lang].dir)
    .replace("%SEO_HEAD%", renderHead(lang))
    .replace("%SEO_STATIC%", renderStaticContent(lang));
}

function pageForUrl(url = "/") {
  const path = url.split(/[?#]/)[0];
  if ((path.replace(/\/+$/, "") || "/") === "/privacy-policy") return { lang: "privacy", page: null };
  return { lang: langFromPath(path) ?? "en", page: pageFromPath(path) };
}

/**
 * Dev: renders the head for the requested URL (/he/, /ar/, ...).
 * Build: dist/index.html is English; one more HTML file is written per language
 * (dist/he/index.html, ...) plus dist/privacy-policy/index.html.
 */
export function yoSiteSeoPlugin() {
  let template = null;
  let outDir = "dist";
  let root = process.cwd();
  let isBuild = false;

  return {
    name: "yosite-seo",
    configResolved(config) {
      root = config.root;
      outDir = resolve(config.root, config.build.outDir);
      isBuild = config.command === "build";
    },
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (isBuild) {
          template = html;
          return renderPage(html, "en");
        }
        const { lang, page } = pageForUrl(ctx.originalUrl || ctx.path);
        return renderPage(html, lang, page);
      },
    },
    closeBundle() {
      if (!isBuild || !template) return;
      const pages = [...LANG_CODES.filter((code) => code !== "en"), "privacy"];
      for (const page of pages) {
        const folder = page === "privacy" ? "privacy-policy" : page;
        const dir = join(outDir, folder);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, "index.html"), renderPage(template, page), "utf8");
      }
      for (const code of LANG_CODES) {
        const folder = code === "en" ? "projects" : join(code, "projects");
        const dir = join(outDir, folder);
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, "index.html"), renderPage(template, code, "projects"), "utf8");
      }
      console.log(`[yosite-seo] wrote ${pages.length + LANG_CODES.length} localized pages in ${outDir.replace(root, ".")}`);
    },
  };
}
