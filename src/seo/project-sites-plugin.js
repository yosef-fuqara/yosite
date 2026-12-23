import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";

/**
 * The live concept sites live in public/projects/<slug>/index.html and are
 * served as plain static pages at /projects/<slug>/ (Vercel: see vercel.json).
 *
 * In `vite dev` and `vite preview` this serves them straight from disk, before
 * Vite's own handling: Vite keeps a list of public files from when the server
 * started, and a site added later would otherwise fall through to the React
 * app (the home page) instead of the project.
 */
// a site folder or a language folder inside it: /projects/<slug>/ and /projects/<slug>/<lang>/
const SITE_FOLDER = /^\/projects\/[a-z0-9-]+(\/[a-z]{2})?\/?$/;
const PREFIXES = ["/projects/", "/work/showcase/", "/brand/"];
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

function serveFrom(rootDir) {
  const root = normalize(rootDir);
  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    let path;
    try {
      path = decodeURIComponent((req.url || "").split(/[?#]/)[0]);
    } catch {
      return next();
    }
    if (!PREFIXES.some((prefix) => path.startsWith(prefix))) return next();
    if (SITE_FOLDER.test(path)) path = path.replace(/\/?$/, "/index.html");

    const file = normalize(join(root, path));
    if (!file.startsWith(root + sep)) return next();
    if (!existsSync(file) || !statSync(file).isFile()) return next();

    res.statusCode = 200;
    res.setHeader("Content-Type", TYPES[extname(file).toLowerCase()] || "application/octet-stream");
    res.setHeader("Cache-Control", "no-cache");
    if (req.method === "HEAD") {
      res.end();
      return undefined;
    }
    createReadStream(file).pipe(res);
    return undefined;
  };
}

export function projectSitesPlugin() {
  return {
    name: "yosite-project-sites",
    configureServer(server) {
      server.middlewares.use(serveFrom(server.config.publicDir));
    },
    configurePreviewServer(server) {
      server.middlewares.use(serveFrom(server.config.build.outDir));
    },
  };
}
