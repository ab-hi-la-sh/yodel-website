// Builds the Yodel Pass website into dist/.
//
// Sources (approved, not edited by this script):
//   src/pages/*.dc.html         page designs from the "Yodel Pass Website Design" canvas;
//                               their copy matches Yodel_Pass_Website_Content_Rewrite.docx
//   src/content/seo.json        URL, title tag, meta description and schema per page,
//                               extracted from the same document (extract-seo.py)
//   assets/css/tokens.css       Yodel Design System tokens
//   assets/css/yodel-components.css   Yodel Design System component styles
//   assets/css/site.css         page layout (from the design) plus site additions
//
// The design's React components (window.Yodel) are rendered here as plain HTML with the
// same class names, so the pages need no JavaScript framework.
//
// Usage: node build.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');
const ORIGIN = 'https://yodelpass.com';
// Staging stays out of search results until launch. Set SITE_ENV=production for the live build.
const PRODUCTION = process.env.SITE_ENV === 'production';

// Design file -> page number in the content document.
const FILES = {
  Main: '01', Products: '02', PayByPlate: '03', Ticketing: '04', DiscountPass: '05',
  Enforcement: '06', Wallet: '07', Analytics: '08', MobileCashier: '09', Chatterpillar: '10',
  Areas: '11', Parks: '12', Beaches: '13', Parking: '14', Fairs: '15', Pools: '16',
  Museums: '17', Trails: '18', Resources: '19', Blog: '20', CaseStudies: '21',
  Webinars: '22', Support: '23', About: '24', Contact: '25',
};

const seo = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/seo.json'), 'utf8'));
const byNum = Object.fromEntries(seo.map((p) => [p.num, p]));
const urlOf = (file) => byNum[FILES[file]].url;
const nameOf = (file) => byNum[FILES[file]].name;

// Image files in the design canvas -> local files.
const IMAGES = {
  '3dd3186f1546a1e57fc68a7c5443708d': { file: 'lakeside-trail', w: 1536, h: 511, small: true },
  '5523e12c7b5c0e5abe27f0c472e3d791': { file: 'lakeside-wide', w: 1536, h: 521, small: true },
  '562e2a386a2a17990c734d6b5f4d001d': { file: 'boardwalk', w: 784, h: 487 },
  '8e0bc3eb73f0d33fd4e4220b7a4a84a9': { file: 'festival-evening', w: 765, h: 496 },
  'cd8f455dc626834dcfb16fbe6db23671': { file: 'park-parking', w: 1536, h: 598, small: true },
  'ed128991f561552a22fccc500121e7ef': { file: 'beach', w: 758, h: 499 },
  'f0823db3f14ac3d3c8752193c29f21a8': { file: 'festival-people', w: 747, h: 487 },
};

const ICONS = {
  building: '<path d="M4 9v10h16V9M3 7l9-4 9 4v2H3V7Zm6 5v4m6-4v4"/>',
  pass: '<rect x="4" y="5" width="16" height="14" rx="3"/><path d="M4 10h16m-11 4h3"/>',
  chart: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M8 16v-4m4 4V9m4 7V7"/>',
};
const ARROWS = { out: '↗', right: '→', down: '↓' };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attrs = (s) => Object.fromEntries([...s.matchAll(/([a-z-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const slug = (s) => s.toLowerCase().replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function href(h) {
  if (!h) return h;
  const m = h.match(/^([A-Za-z]+)\.dc\.html$/);
  if (m) {
    if (!FILES[m[1]]) throw new Error('Unknown page link: ' + h);
    return urlOf(m[1]);
  }
  return h;
}

function button(a, text) {
  const variant = a.variant || 'primary';
  const arrow = a.arrow === undefined ? 'out' : a.arrow;
  const cls = ['yd-btn', 'yd-btn-' + variant, a.size === 'lg' && 'yd-btn-lg'].filter(Boolean).join(' ');
  const glyph = arrow ? ` <span class="yd-btn-arrow" aria-hidden="true">${ARROWS[arrow] || arrow}</span>` : '';
  if (a.href) return `<a class="${cls}" href="${esc(href(a.href))}">${text}${glyph}</a>`;
  // No destination in the design yet (a case study page or webinar link awaiting approval):
  // shown in the system's disabled state rather than as a button that does nothing.
  return `<button class="${cls}" type="button" disabled data-pending-link>${text}${glyph}</button>`;
}

function card(a, body) {
  const tone = a.tone || 'green';
  const icon = ICONS[a.icon]
    ? `<div class="yd-card-icon yd-card-icon-${tone}"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[a.icon]}</svg></div>`
    : '';
  const link = a['link-label']
    ? `<a href="${esc(href(a.href || '#'))}">${a['link-label']} <span aria-hidden="true">↗</span></a>`
    : '';
  return `<article class="yd-card${link ? ' is-linked' : ''}">${icon}<h3>${a.title}</h3>${body ? `<p>${body}</p>` : ''}${link}</article>`;
}

function accordion(items) {
  return `<div class="yd-accordion">${items
    .map((it) => `<details${it.open ? ' open' : ''}><summary>${esc(it.title)}<span class="yd-accordion-sign" aria-hidden="true">+</span></summary><div class="yd-accordion-body">${esc(it.body)}</div></details>`)
    .join('')}</div>`;
}

const FIELD_NAMES = {
  'Name': ['name', 'name'],
  'Work email': ['email', 'email'],
  'Agency or organization': ['organization', 'organization'],
  'Type of location (optional)': ['location_type', null],
  'What would you like to explore? (optional)': ['interest', null],
};

function field(a, vals) {
  const label = a.label;
  const [name, auto] = FIELD_NAMES[label] || [slug(label), null];
  const id = 'f-' + name;
  const optional = /\(optional\)$/.test(label);
  const labelHtml = optional ? label.replace(/\s*\(optional\)$/, ' <span class="opt">(optional)</span>') : label;
  const req = optional ? '' : ' required';
  let control;
  if (a.options) {
    const key = a.options.match(/\{\{\s*(\w+)\s*\}\}/)[1];
    const opts = vals[key];
    control = `<select id="${id}" name="${name}">${opts
      .map((o, i) => `<option value="${i === 0 && a.placeholder ? '' : esc(o)}">${esc(o)}</option>`)
      .join('')}</select>`;
  } else {
    const type = a.type || 'text';
    const ac = a['auto-complete'] || auto;
    control = `<input id="${id}" name="${name}" type="${type}"${ac ? ` autocomplete="${ac}"` : ''}${req}>`;
  }
  return `<div class="yd-field"><label for="${id}">${labelHtml}</label>${control}</div>`;
}

function picture(id, alt, eager) {
  const img = IMAGES[id];
  if (!img) throw new Error('Unknown image ' + id);
  const base = '/assets/img/' + img.file;
  const srcset = img.small ? ` srcset="${base}-800.webp 800w, ${base}.webp ${img.w}w" sizes="(max-width: 900px) 100vw, 640px"` : '';
  const load = eager ? ' fetchpriority="high"' : ' loading="lazy"';
  return `<img class="photo" src="${base}.webp"${srcset} width="${img.w}" height="${img.h}" alt="${alt}"${load} decoding="async">`;
}

function renderMain(src, file) {
  let html = src.match(/<main>([\s\S]*?)<\/main>/)[1];
  const valsMatch = src.match(/renderVals\(\) \{\s*return (\{[\s\S]*?\});\s*\}/);
  const vals = valsMatch ? JSON.parse(valsMatch[1]) : {};

  // Accordions (FAQ data lives in the component's renderVals).
  html = html.replace(/<x-import component-from-global-scope="Yodel\.Accordion" items="\{\{ (\w+) \}\}"><\/x-import>/g, (_, k) => {
    if (!vals[k]) throw new Error(`${file}: missing accordion data ${k}`);
    return accordion(vals[k]);
  });
  // Buttons and cards.
  html = html.replace(/<x-import component-from-global-scope="Yodel\.Button"([^>]*)>([\s\S]*?)<\/x-import>/g, (_, a, t) => button(attrs(a), t));
  html = html.replace(/<x-import component-from-global-scope="Yodel\.Card"([^>]*)>([\s\S]*?)<\/x-import>/g, (_, a, t) => card(attrs(a), t));
  html = html.replace(/<x-import component-from-global-scope="Yodel\.Field"([^>]*)><\/x-import>/g, (_, a) => field(attrs(a), vals));
  // Asset frames: the design's placeholder panel stays; the art-direction note becomes a
  // data attribute for whoever supplies the asset (it is not visitor copy).
  html = html.replace(/<div class="frame"><div class="screen"><\/div><p>Asset to supply\. ([^<]*)<\/p><\/div>/g,
    (_, note) => `<div class="frame" aria-hidden="true" data-asset="${note}"><div class="screen"></div></div>`);
  // Photos.
  let first = true;
  html = html.replace(/<img class="photo" src="\/_blob\/([0-9a-f]+)" alt="([^"]*)">/g, (_, id, alt) => {
    const out = picture(id, alt, first);
    first = false;
    return out;
  });
  // Contact form: Netlify Forms, labelled fields, status messages from the content document.
  if (file === 'Contact') {
    const status = [];
    html = html.replace(/<p class="note">Form confirmation: ([^<]*)<\/p>/, (_, t) => { status.push(`<p class="form-status ok" role="status" tabindex="-1" hidden>${t}</p>`); return ''; });
    html = html.replace(/<p class="note">Form error: ([^<]*)<\/p>/, (_, t) => { status.push(`<p class="form-status err" role="alert" tabindex="-1" hidden>${t}</p>`); return ''; });
    html = html.replace('<form class="form">',
      '<form class="form" name="demo" method="POST" action="/contact?sent=1" data-netlify="true" netlify-honeypot="company_url" data-demo-form>' +
      '<input type="hidden" name="form-name" value="demo"><p class="hp" aria-hidden="true"><label>Leave this empty <input name="company_url" tabindex="-1" autocomplete="off"></label></p>');
    const before = html;
    html = html.replace(/<button class="(yd-btn[^"]*)" type="button"[^>]*>(Request a demo[\s\S]*?)<\/button><\/form>/,
      `<button class="$1" type="submit">$2</button><p class="form-note">${SHARED.privacy}</p></form>${status.join('')}`);
    if (html === before || status.length !== 2) throw new Error('Contact: demo form wiring did not apply');
  }
  // Links between pages.
  html = html.replace(/href="([A-Za-z]+\.dc\.html)"/g, (_, h) => `href="${href(h)}"`);
  // Hero: enters once on load.
  html = html.replace('<section class="sec', '<section data-enter class="sec');
  // Leftovers would mean an unconverted component.
  if (/<x-import|\.dc\.html|\/_blob\/|Asset to supply/.test(html)) throw new Error(file + ': unconverted markup left');
  return html;
}

// Shared interface copy from the content document (Global website content).
const SHARED = {
  privacy: 'We use the information you provide to respond to your request. See our <a href="/contact">Privacy Policy</a>.',
};

const NAV = [
  { label: 'Products', file: 'Products', menu: ['PayByPlate', 'Ticketing', 'DiscountPass', 'Enforcement', 'Wallet', 'Analytics', 'MobileCashier', 'Chatterpillar'] },
  { label: 'Solutions', file: 'Areas', menu: ['Parks', 'Beaches', 'Parking', 'Fairs', 'Pools', 'Museums', 'Trails'] },
  { label: 'Resources', file: 'Resources', menu: ['Blog', 'CaseStudies', 'Webinars', 'Support'] },
  { label: 'About', file: 'About' },
  { label: 'Contact', file: 'Contact' },
];

const chevron = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function header(current) {
  const cur = (f) => (f === current ? ' aria-current="page"' : '');
  const items = NAV.map((n, i) => {
    if (!n.menu) return `<li class="nav-item"><a href="${urlOf(n.file)}"${cur(n.file)}>${n.label}</a></li>`;
    const id = 'menu-' + slug(n.label);
    const links = [n.file, ...n.menu].map((f) => `<li><a href="${urlOf(f)}"${cur(f)}>${nameOf(f)}</a></li>`).join('');
    return `<li class="nav-item has-menu"><a href="${urlOf(n.file)}"${cur(n.file)}>${n.label}</a>` +
      `<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="${id}"><span class="sr-only">${n.label} menu</span>${chevron}</button>` +
      `<ul class="menu" id="${id}">${links}</ul></li>`;
  }).join('');
  return `<header class="hd">
<div class="util"><a href="https://yodelportal.com">Find your pass</a><a href="${urlOf('Support')}">Get support</a></div>
<div class="bar"><a class="brand" href="/"><img src="/assets/img/yodel-logo.webp" width="112" height="29" alt="Yodel"></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Menu</button>
<nav class="nav" id="site-nav" aria-label="Main"><ul class="nav-list">${items}</ul><div class="nav-cta">${button({ variant: 'primary', href: 'Contact.dc.html' }, 'Book a demo')}</div></nav>
</div>
</header>`;
}

function footer() {
  const list = (files) => files.map((f) => `<li><a href="${urlOf(f)}">${nameOf(f)}</a></li>`).join('');
  return `<footer class="ft forest"><div class="in"><div class="cols">
<div><h2>Products</h2><ul>${list(NAV[0].menu)}</ul></div>
<div><h2>Solutions</h2><ul>${list(NAV[1].menu)}</ul></div>
<div><h2>Resources</h2><ul>${list(NAV[2].menu)}</ul></div>
<div><h2>Company</h2><ul><li><a href="${urlOf('About')}">About</a></li><li><a href="${urlOf('Contact')}">Contact</a></li><li><a href="${urlOf('Contact')}">Privacy Policy</a></li><li><a href="https://www.linkedin.com/company/yodelpass">LinkedIn</a></li></ul></div>
<div><h2>Visitor help</h2><ul><li><a href="https://yodelportal.com">Find your pass in the Yodel Portal</a></li><li><a href="mailto:support@yodelpass.com">support@yodelpass.com</a></li></ul></div>
</div><p class="line">Yodel Pass | Digital ticketing, passes and access management.</p></div></footer>`;
}

const PARENT = { '/products': 'Products', '/areas-we-serve': 'Areas', '/resources': 'Resources' };

function jsonLd(file) {
  const p = byNum[FILES[file]];
  const url = ORIGIN + (p.url === '/' ? '/' : p.url);
  const org = { '@type': 'Organization', '@id': ORIGIN + '/#organization', name: 'Yodel Pass', url: ORIGIN + '/', logo: ORIGIN + '/assets/img/yodel-logo.webp', sameAs: ['https://www.linkedin.com/company/yodelpass'] };
  const graph = [];
  for (const type of p.schema) {
    if (type === 'Organization') graph.push(org);
    else if (type === 'WebSite') graph.push({ '@type': 'WebSite', '@id': ORIGIN + '/#website', name: 'Yodel Pass', url: ORIGIN + '/', publisher: { '@id': org['@id'] } });
    else if (type === 'BreadcrumbList') {
      const crumbs = [{ name: 'Home', url: ORIGIN + '/' }];
      const parentPath = Object.keys(PARENT).find((k) => p.url.startsWith(k + '/'));
      if (parentPath) crumbs.push({ name: nameOf(PARENT[parentPath]), url: ORIGIN + parentPath });
      crumbs.push({ name: p.name, url });
      graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })) });
    } else graph.push({ '@type': type, '@id': url + '#page', url, name: p.title, description: p.description, isPartOf: { '@id': ORIGIN + '/#website' } });
  }
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}

function page(file, main) {
  const p = byNum[FILES[file]];
  const url = ORIGIN + p.url;
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">${PRODUCTION ? '' : '\n<meta name="robots" content="noindex, nofollow">'}
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#F8F7F2">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Yodel Pass">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/assets/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&amp;family=Outfit:wght@300;400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="/assets/css/yodel.css">
<script type="application/ld+json">${jsonLd(file)}</script>
<script src="/assets/js/site.js" defer></script>
</head>
<body>
<div class="y">
<a class="skip" href="#main">Skip to content</a>
${header(file)}
<main id="main">
${main.trim()}
</main>
${footer()}
</div>
</body>
</html>
`;
}

// ---- build ----
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });

// One stylesheet: tokens, then the system's components (font @import dropped; the page links
// the fonts with preconnect), then page layout.
const css = [
  fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8'),
  fs.readFileSync(path.join(ROOT, 'assets/css/yodel-components.css'), 'utf8').replace(/^@import[^\n]*\n/m, ''),
  fs.readFileSync(path.join(ROOT, 'assets/css/site.css'), 'utf8'),
].join('\n');
fs.writeFileSync(path.join(OUT, 'assets/css/yodel.css'), css);
fs.cpSync(path.join(ROOT, 'assets/js'), path.join(OUT, 'assets/js'), { recursive: true });
fs.cpSync(path.join(ROOT, 'assets/img'), path.join(OUT, 'assets/img'), { recursive: true });

const built = [];
for (const file of Object.keys(FILES)) {
  const src = fs.readFileSync(path.join(ROOT, 'src/pages', file + '.dc.html'), 'utf8');
  const html = page(file, renderMain(src, file));
  const url = urlOf(file);
  const out = url === '/' ? 'index.html' : url.slice(1) + '.html';
  fs.mkdirSync(path.dirname(path.join(OUT, out)), { recursive: true });
  fs.writeFileSync(path.join(OUT, out), html);
  built.push({ url, out });
}

fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${built.map((b) => `  <url><loc>${ORIGIN}${b.url}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), PRODUCTION
  ? `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`
  : 'User-agent: *\nDisallow: /\n');

console.log(`Built ${built.length} pages into dist/ (${PRODUCTION ? 'production' : 'staging: noindex'})`);
