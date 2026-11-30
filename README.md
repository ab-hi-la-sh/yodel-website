# Yodel Pass website

Static site for yodelpass.com: 25 pages, plain HTML and CSS, deployed on Netlify.

## Sources of truth

| What | Where | Notes |
| --- | --- | --- |
| Page copy | `src/content/content-rewrite.txt` | Text of *Yodel_Pass_Website_Content_Rewrite.docx* (Nov 2026). Approved copy; do not edit in the build. |
| Page design | `src/pages/*.dc.html` | Exported from the *Yodel Pass Website Design* canvas on claude.ai. Its copy matches the rewrite document. |
| Design system | `assets/css/tokens.css`, `assets/css/yodel-components.css`, `src/content/yodel-tokens.json` | From the *Yodel* design system on claude.ai. Every colour, font, radius and spacing value comes from here. |
| SEO per page | `src/content/seo.json` | URL, title tag, meta description and schema types, extracted from the rewrite document (`npm run seo`). |

## Commands

```bash
npm run build   # writes dist/
npm run serve   # preview at http://localhost:4321 with Netlify-style clean URLs
python3 tools/check-copy.py   # every approved line is on its page, and nothing extra
```

## What the build does

`build.mjs` turns each design page into a finished page: the design system's components become plain HTML with the same classes, links get the URLs from the rewrite document, and each page gets its title, description, canonical URL, share tags and JSON-LD. It also writes `sitemap.xml` and `robots.txt`.

## Before launch

- **Turn off staging noindex.** Builds mark every page `noindex` and block crawlers in `robots.txt` unless `SITE_ENV=production`. Set `SITE_ENV=production` in Netlify's production environment at launch.

- **Asset slots.** Sections that need a real product screenshot or approved photo show the design's mint placeholder panel. Each carries its art-direction note in a `data-asset` attribute (`grep -o 'data-asset="[^"]*"' dist -r`).
- **Photos.** The seven photographs are AI concept images from the design system; replace them with approved photography.
- **Logo.** Only a 112 x 29 raster logo exists; swap in the vector master when it arrives.
- **Pending links.** "Read the … case study" (Case Studies) and "Register for the session / Watch the recording" (Webinars) have no destination yet and are shown disabled.
- **Privacy Policy.** No privacy page exists; the footer link and form notice point to /contact, as in the design.
- **Demo form.** Uses Netlify Forms (form name `demo`); set up notifications in Netlify.
- **Approval register.** Items in the rewrite document's pre-publication register still apply.
