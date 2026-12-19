# Share images (Open Graph)

Social previews (WhatsApp, Facebook, LinkedIn, X) use one image per language:

| Page  | File                  |
|-------|-----------------------|
| `/`   | `og-image.png`        |
| `/he/`| `og-image-he.png`     |
| `/ar/`| `og-image-ar.png`     |
| `/ru/`| `og-image-ru.png`     |

All are 1200×630 PNG. To replace one, keep the same file name and size.
URLs come from `ogImageUrl()` in `src/seo/siteConfig.js`.

`logo.png` (512×512) is the brand logo used in structured data (Google), and
`apple-touch-icon.png` (180×180) is the home-screen icon on phones.
