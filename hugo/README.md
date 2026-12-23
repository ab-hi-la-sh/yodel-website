# Yodel website, Hugo edition

The Yodel site as a Hugo project. It builds the same 53 pages, at the same addresses, as the
original build (`node build.mjs` in the folder above).

## Run it

```bash
hugo server
```

`hugo server` serves pages as `/about.html`; the site's own links use `/about`, which Netlify
serves from `about.html`. To click around with the site's own links, build and use the project's
preview server instead:

```bash
hugo && node ../serve.mjs 4322 hugo/public
```

Build for publishing with `hugo`; the site lands in `public/`.

## How it is put together

| Part | Where | Edit it as |
|---|---|---|
| Page head (title, description, share tags, structured data) | `layouts/partials/head.html`, `jsonld.html` | Template |
| Header and footer | `layouts/partials/nav.html`, `footer.html` | HTML |
| Designed pages (home, products, areas, ticketing, Chatterpillar, resources, company) | `content/_index.html`, `content/pages/**.html` | Front matter + finished HTML |
| Blog articles | `content/blog/*.md` | Markdown |
| Blog index wording (`/blog`, `/blog/page/2`) | `content/blog/_index.md` | Front matter |
| Authors, topic banners, labels | `data/blog.json` | JSON |
| Photographs (sizes, descriptions) | `data/photos.json`, `static/assets/img/` | JSON + files |
| Styles, scripts, images, video | `static/assets/` | Files |
| Site settings | `hugo.toml` | TOML |

### Designed pages

Each file holds the page's finished HTML under its front matter:

```yaml
title: "About Yodel | Digital Ticketing & Access Management"
description: "…"            # meta description
url: "/about.html"           # where it is published
path: "/about"               # its public address
canonical: "https://yodelpass.com/about"
navCurrent: ["/about"]       # header links marked as the current page
jsonld: "{…}"                # structured data
```

`navCurrent: ["/support@2"]` marks only the second header link to `/support`.

### Writing a blog article

Add `content/blog/<address>.md`:

```markdown
---
title: "How to plan a pass program"
description: "The sub headline, also used as the meta description and on the cards."
date: 2026-12-20
url: "/blog/how-to-plan-a-pass-program.html"
topic: "Ticketing and passes"   # one of the topics in content/blog/_index.md
author: tbd                     # a key in data/blog.json authors
photo: boardwalk                # a photograph in data/photos.json
banner: Pass                    # a key in data/blog.json banners
featured: true                  # optional: the featured article on /blog (one at a time)
---

## First section

A paragraph.

Named point
: Its explanation, shown as a highlighted point.

- A list item
- Another

## Second section
```

- Every `## ` heading goes in the contents list on the left.
- The topic banner appears in the middle of the article and under the contents list.
- The reading time is counted from the words; `readingTime: 5` sets it by hand.
- `/blog` and its numbered pages (6 articles a page, `blogPerPage` in `hugo.toml`) update
  themselves. Drafts (`draft: true`) and articles dated in the future are left out until their
  date, so rebuild on the day to publish one.
- A new photograph: put `name.webp` (and `name-800.webp`) in `static/assets/img/` and add its
  size and description to `data/photos.json`.

## Staging and production

`hugo.toml` has `production = false`: every page carries `noindex`, and `static/robots.txt`
disallows all. For the live site, set `production = true` and replace `static/robots.txt` with:

```
User-agent: *
Allow: /

Sitemap: https://yodelpass.com/sitemap.xml
```

## Refreshing from the original build

Until editing moves to Hugo for good, the original build stays the source.
`node build.mjs && node tools/export-hugo.mjs` in the folder above rewrites:

- `static/`
- the designed pages
- the blog articles
- `data/`
- the header and footer

Everything else here is left alone. Once editors write articles here, add `--keep-blog` so the
Markdown files are not replaced.
