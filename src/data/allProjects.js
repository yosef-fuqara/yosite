/**
 * Every project shown on the /projects page.
 *
 * A real client site first, then four live concept sites, each for a different kind of business and each in a
 * different style. They live on this domain under public/projects/<slug>/ and
 * open (live, scrollable) from the project panel on /projects.
 *
 * `size` sets the card's shape in the rain: "big" (square), "wide", "tall"
 * or "small". `href` is the live site. Texts: projectsPage.items.<id> in the
 * locale files.
 */
export const ALL_PROJECTS = [
  // A real client site (not hosted here): its own security headers forbid framing, so the panel
  // shows a picture of it and opens the live site in a new tab.
  { id: "architecture-lines", image: "/work/showcase/architecture-lines.webp", preview: "/work/showcase/architecture-lines-site.webp", size: "wide", category: "website", style: "client", year: 2026, href: "https://architecturelines.com/", external: true },
  { id: "ondine", image: "/work/showcase/ondine.webp", preview: "/work/showcase/ondine-wide.webp", size: "big", category: "ecommerce", style: "luxury", year: 2026, href: "/projects/ondine/" },
  { id: "studio-okre", image: "/work/showcase/studio-okre.webp", size: "wide", category: "portfolio", style: "editorial", year: 2026, href: "/projects/studio-okre/" },
  { id: "tnua", image: "/work/showcase/tnua.webp", preview: "/work/showcase/tnua-wide.webp", size: "big", category: "arts", style: "video", year: 2026, href: "/projects/tnua/" },
  { id: "open-lanes", image: "/work/showcase/open-lanes.webp", size: "wide", category: "report", style: "scrollytelling", year: 2026, href: "/projects/open-lanes/" },
];

export const ALL_PROJECT_COUNT = ALL_PROJECTS.length;

export const findProject = (id) => ALL_PROJECTS.find((project) => project.id === id) ?? null;
