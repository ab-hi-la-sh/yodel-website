# Yodel Pass website

Static site for yodelpass.com: 25 pages, plain HTML and CSS, deployed on Netlify.

## Sources of truth

| What | Where | Notes |
| --- | --- | --- |
| Page copy | `src/content/content-v3.txt` | Text of *Yodel_Pass_Website_Content_V3.docx* (Dec 2026, also in `src/content/`). The build reads every page from it (`src/v3.mjs`); "Direction:" lines choose layouts and pictures (`src/pick.mjs`) and are never published. |
| Earlier design | `src/pages/*.dc.html` | The original design canvas export (previous copy). No longer read by the build; kept for reference. |
| Design system | `assets/css/tokens.css`, `assets/css/yodel-components.css`, `src/content/yodel-tokens.json` | From the *Yodel* design system on claude.ai. Every colour, font, radius and spacing value comes from here. |
| SEO per page | `src/content/seo.json` | URL, title tag, meta description and schema types, extracted from the rewrite document (`npm run seo`). |

## Commands

```bash
npm run build   # writes dist/
npm run serve   # preview at http://localhost:4321 with Netlify-style clean URLs
python3 tools/check-copy.py   # every approved line is on its page, and nothing extra
```

## What the build does

Home keeps its opening from the earlier build (the driving film, Pay by Plate, the customer hang tags, the product deck) with V3's words; the rest of every page follows V3's section order.

Layouts follow the art direction in the rewrite document ("Direction:" lines). `src/visuals.mjs` says what each picture slot shows: a photograph, a product-screen illustration (`src/mocks.mjs`, drawn in HTML with the design system, decorative and marked `<!--mock-->`), or both. `src/icons.mjs` holds the card icons.


`build.mjs` turns each design page into a finished page: the design system's components become plain HTML with the same classes, links get the URLs from the rewrite document, and each page gets its title, description, canonical URL, share tags and JSON-LD. It also writes `sitemap.xml` and `robots.txt`.

## Before launch

- **Turn off staging noindex.** Builds mark every page `noindex` and block crawlers in `robots.txt` unless `SITE_ENV=production`. Set `SITE_ENV=production` in Netlify's production environment at launch.

- **Asset slots.** Sections that need a real product screenshot or approved photo show the design's mint placeholder panel. Each carries its art-direction note in a `data-asset` attribute (`grep -o 'data-asset="[^"]*"' dist -r`).
- **Photos.** Seven photographs are AI concept images from the design system and seven are openly licensed stand-ins from Wikimedia Commons (pool, museum, fair, entrance station, visitor desk, trailhead; credits in `src/content/photo-credits.json` and the footer). Replace all of them with approved Yodel photography; remove the footer credit line once no CC BY photo remains.
- **Home film.** The driving hero uses 90 frames (`assets/drive/d` 1280px, `assets/drive/m` 720px) taken from the client's `Silverpine_NY_Final.mp4` (8 s, fictional Silverpine National Park, New York plate KPV-4827). The car's maker badge is visible in the middle frames. Frames load after the first view; about 5 MB on desktop once scrolled. To replace, keep the same frame count and names, or update `DRIVE_FRAMES` in build.mjs.
- **Customer logos.** The home page shows real marks for all seven customers (`assets/logos`; sources and licences in `src/content/logo-credits.json`). Five come from Wikimedia Commons (public domain or CC BY-SA, credited in the footer where required); Long Beach and Merced come from the agencies' own websites. Logos, seals and official insignia are the agencies' marks: get each agency's written approval to show it before launch (the rewrite document's approval register already lists this), and replace the small Merced and Long Beach files with vector originals.
- **Product screens.** The illustrations stand in for the real screenshots the document asks for. They use neutral demo data (no prices, metrics or personal data); swap in real screenshots when available.
- **Logo.** Only a 112 x 29 raster logo exists; swap in the vector master when it arrives.
- **Pending links.** "Read the … case study" (Case Studies) and "Register for the session / Watch the recording" (Webinars) have no destination yet and are shown disabled.
- **Privacy Policy.** No privacy page exists; the footer link and form notice point to /contact, as in the design.
- **Demo form.** Uses Netlify Forms (form name `demo`); set up notifications in Netlify.
- **Approval register.** Items in the rewrite document's pre-publication register still apply.
