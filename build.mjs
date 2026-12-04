// Builds the Yodel Pass website into dist/.
//
// Sources (approved, not edited by this script):
//   src/pages/*.dc.html         page designs from the "Yodel Pass Website Design" canvas;
//                               their copy matches Yodel_Pass_Website_Content_Rewrite.docx
//   src/content/seo.json        URL, title tag, meta description and schema per page
//   src/visuals.mjs             what each picture slot shows, chosen from the document's
//                               art direction; src/mocks.mjs draws the product screens
//   assets/css/tokens.css, yodel-components.css   Yodel Design System
//   assets/css/site.css         page layouts
//
// Each design section is read into its parts (heading, paragraphs, cards, steps, FAQ,
// buttons, picture) and rendered with a layout chosen by what it holds. Words are never
// rewritten: tools/check-copy.py compares every page with the document.
//
// Usage: node build.mjs        (SITE_ENV=production for the live build)

import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
// Version stamp for the stylesheet and script links. Netlify caches /assets/* for a week,
// so each change to the CSS or JS gets a new ?v= and browsers fetch the fresh copy.
const VER = (() => { const h = crypto.createHash('sha1'); for (const f of ['assets/css/tokens.css', 'assets/css/yodel-components.css', 'assets/css/site.css', 'assets/js/site.js']) h.update(fs.readFileSync(new URL(f, import.meta.url))); return h.digest('hex').slice(0, 10); })();
import { PHOTOS, ALT, FRAMES, HERO, AREA_PHOTO, SECTION_PHOTO } from './src/visuals.mjs';
import { panel, phone, browser, handheld, screens } from './src/mocks.mjs';
import { iconFor } from './src/icons.mjs';
import { readV3 } from './src/v3.mjs';
import { makePicker } from './src/pick.mjs';
import { makeHome } from './src/home.mjs';
import { makePayByPlate } from './src/paybyplate.mjs';
import { makeChatterpillar } from './src/chatterpillar.mjs';
import { makeTicketing } from './src/ticketing.mjs';
import { makeEnforcement } from './src/enforcement.mjs';
import { makeDiscountPass } from './src/discountpass.mjs';
import { makeWallet } from './src/wallet.mjs';
import { makeCashier } from './src/cashier.mjs';
import { makeSolution } from './src/solutions.mjs';
import { makeAnalytics } from './src/analytics.mjs';
import { makeContact } from './src/contact.mjs';
import { makeIndex } from './src/indexes.mjs';
import { makeCases } from './src/casestudies.mjs';
import { makeAbout } from './src/about.mjs';
import { makeSupport } from './src/support.mjs';
import { makePortal } from './src/portal.mjs';
import { chalk } from './src/chalk.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');
const ORIGIN = 'https://yodelpass.com';
const PRODUCTION = process.env.SITE_ENV === 'production';

const FILES = {
  Main: '01', Products: '02', PayByPlate: '03', Ticketing: '04', DiscountPass: '05',
  Enforcement: '06', Wallet: '07', Analytics: '08', MobileCashier: '09', Chatterpillar: '10',
  Areas: '11', Parks: '12', Beaches: '13', Parking: '14', Fairs: '15', Pools: '16',
  Museums: '17', Trails: '18', Resources: '19', Blog: '20', CaseStudies: '21',
  Webinars: '22', Support: '23', About: '24', Contact: '25', Portal: '26', BelmontStory: '27', AlaskaStory: '28',
};
const seo = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/seo.json'), 'utf8'));
const byNum = Object.fromEntries(seo.map((p) => [p.num, p]));
const urlOf = (file) => byNum[FILES[file]].url;
const nameOf = (file) => byNum[FILES[file]].name;
const hubspot = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/hubspot.json'), 'utf8'));
const credits = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/photo-credits.json'), 'utf8'));

// Design canvas image ids -> local photographs.
const BLOB = {
  '3dd3186f1546a1e57fc68a7c5443708d': 'lakeside-trail', '5523e12c7b5c0e5abe27f0c472e3d791': 'lakeside-wide',
  '562e2a386a2a17990c734d6b5f4d001d': 'boardwalk', '8e0bc3eb73f0d33fd4e4220b7a4a84a9': 'festival-evening',
  'cd8f455dc626834dcfb16fbe6db23671': 'park-parking', 'ed128991f561552a22fccc500121e7ef': 'beach',
  'f0823db3f14ac3d3c8752193c29f21a8': 'festival-people',
};
const ARROWS = { out: '↗', right: '→', down: '↓' };
const ORGS = /^(Massachusetts DCR|Minnesota DNR|City of Long Beach, NY|Town of Babylon, NY|Merced Irrigation District|Sutter County|Alaska DOT&amp;PF|New York Racing Association)/;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attrs = (s) => Object.fromEntries([...s.matchAll(/([a-z-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const slug = (s) => s.toLowerCase().replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function href(h) {
  if (!h) return h;
  const m = h.match(/^([A-Za-z]+)\.dc\.html$/);
  if (!m) return h;
  if (!FILES[m[1]]) throw new Error('Unknown page link: ' + h);
  return urlOf(m[1]);
}

// ---------------------------------------------------------------- components
function button(a, text) {
  const variant = a.variant || 'primary';
  const cls = ['yd-btn', 'yd-btn-' + variant, a.size === 'lg' && 'yd-btn-lg'].filter(Boolean).join(' ');
  const glyph = ''; // calls to action carry no arrow glyph (client request, 2026-12-03)
  if (a.href) return `<a class="${cls}" href="${esc(href(a.href))}">${text}${glyph}</a>`;
  // No destination yet (a case study or webinar awaiting approval): the system's disabled state.
  return `<button class="${cls}" type="button" disabled data-pending-link>${text}${glyph}</button>`;
}
const buttons = (list, cls = '') => (list.length ? `<div class="row ${cls}">${list.map((b) => button(b.a, b.text)).join('')}</div>` : '');

function picture(name, { eager = false, sizes = '(max-width: 900px) 100vw, 50vw', alt } = {}) {
  const p = PHOTOS[name];
  if (!p) throw new Error('Unknown photo ' + name);
  const base = '/assets/img/' + name;
  const srcset = p.small ? ` srcset="${base}-800.webp 800w, ${base}.webp ${p.w}w" sizes="${sizes}"` : '';
  const load = eager ? ' fetchpriority="high"' : ' loading="lazy"';
  return `<img src="${base}.webp"${srcset} width="${p.w}" height="${p.h}" alt="${esc(alt ?? ALT[name])}"${load} decoding="async">`;
}

const accordion = (items) => `<div class="yd-accordion">${items.map((it) =>
  `<details${it.id ? ` id="${it.id}"` : ''}${it.open ? ' open' : ''}><summary>${esc(it.title)}<span class="yd-accordion-sign" aria-hidden="true">+</span></summary><div class="yd-accordion-body">${esc(it.body)}</div></details>`).join('')}</div>`;

const FIELD_NAMES = {
  'Name': ['name', 'name'], 'Work email': ['email', 'email'], 'Agency or organization': ['organization', 'organization'],
  'Type of location (optional)': ['location_type', null], 'What would you like to explore? (optional)': ['interest', null],
};
function field(a, vals) {
  const label = a.label;
  const [name, auto] = FIELD_NAMES[label] || [slug(label), null];
  const id = 'f-' + name;
  const optional = /\(optional\)$/.test(label);
  const labelHtml = optional ? label.replace(/\s*\(optional\)$/, ' <span class="opt">(optional)</span>') : label;
  let control;
  if (a.options) {
    const opts = vals[a.options.match(/\{\{\s*(\w+)\s*\}\}/)[1]];
    control = `<select id="${id}" name="${name}">${opts.map((o, i) => `<option value="${i === 0 && a.placeholder ? '' : esc(o)}">${esc(o)}</option>`).join('')}</select>`;
  } else {
    const ac = a['auto-complete'] || auto;
    control = `<input id="${id}" name="${name}" type="${a.type || 'text'}"${ac ? ` autocomplete="${ac}"` : ''}${optional ? '' : ' required'}>`;
  }
  return `<div class="yd-field"><label for="${id}">${labelHtml}</label>${control}</div>`;
}

// ---------------------------------------------------------------- visuals
const sun = (cls = '') => `<span class="sun ${cls}" aria-hidden="true"></span>`;
function visual(v, note, { eager = false } = {}) {
  const data = note ? ` data-asset="${esc(note)}"` : '';
  // Product screens are illustrations, not copy: <!--mock--> marks them for tools/check-copy.py.
  if (v.photo && v.inset) return `<div class="vis vis-stage"${data}><div class="vis-photo">${picture(v.photo, { eager })}</div><!--mock--><div class="vis-inset" aria-hidden="true">${v.inset}</div><!--/mock--></div>`;
  if (v.photo) return `<div class="vis vis-photo-only"${data}><div class="vis-photo">${picture(v.photo, { eager })}</div></div>`;
  const inner = v.mock || (v.pair && v.pair.join('')) || (v.trio && v.trio.join(''));
  const kind = v.mock ? 'vis-solo' : v.pair ? 'vis-pair' : 'vis-trio' + (v.phones ? ' phones' : '');
  return `<!--mock--><div class="vis vis-ground ground-${v.ground || 'mint'} ${kind}"${data} aria-hidden="true">${inner}</div><!--/mock-->`;
}

// ---------------------------------------------------------------- parse
function parseSection(cls, body, vals, file) {
  const s = { cls: cls.trim().split(/\s+/).filter(Boolean), paras: [], leads: [], cards: [], steps: [], marks: [], btns: [] };
  let b = body;
  const take = (re, fn) => { b = b.replace(re, (...m) => { fn(...m); return ''; }); };
  take(/<x-import component-from-global-scope="Yodel\.Accordion" items="\{\{ (\w+) \}\}"><\/x-import>/g, (_, k) => { s.faq = vals[k]; if (!s.faq) throw new Error(`${file}: FAQ ${k}`); });
  take(/<div class="step"><div class="num">([^<]*)<\/div><h3>([\s\S]*?)<\/h3>(?:<p>([\s\S]*?)<\/p>)?<\/div>/g, (_, num, h, p) => s.steps.push({ num, h, p }));
  take(/<x-import component-from-global-scope="Yodel\.Card"([^>]*)>([\s\S]*?)<\/x-import>/g, (_, a, t) => s.cards.push({ a: attrs(a), body: t }));
  take(/<form class="form">([\s\S]*?)<\/form>/, (_, f) => { s.form = f; });
  take(/<p class="note">Form (confirmation|error): ([^<]*)<\/p>/g, (_, k, t) => { (s.formNotes ||= {})[k] = t; });
  take(/<div class="frame"><div class="screen"><\/div><p>Asset to supply\. ([^<]*)<\/p><\/div>/g, (_, n) => { s.frame = n; });
  take(/<img class="photo" src="\/_blob\/([0-9a-f]+)" alt="([^"]*)">/g, (_, id, alt) => { s.photo = { name: BLOB[id], alt }; });
  take(/<span class="mark">([\s\S]*?)<\/span>/g, (_, t) => s.marks.push(t));
  take(/<x-import component-from-global-scope="Yodel\.Button"([^>]*)>([\s\S]*?)<\/x-import>/g, (_, a, t) => s.btns.push({ a: attrs(a), text: t }));
  take(/<h1>([\s\S]*?)<\/h1>/, (_, t) => { s.h1 = t; });
  take(/<h2>([\s\S]*?)<\/h2>/, (_, t) => { s.h2 = t; });
  take(/<p class="lead">([\s\S]*?)<\/p>/g, (_, t) => s.leads.push(t));
  take(/<p>([\s\S]*?)<\/p>/g, (_, t) => s.paras.push(t));
  const grid = body.match(/class="cards (c\d)"/);
  s.cols = grid ? +grid[1][1] : 0;
  s.journey = /class="journey"/.test(body);
  const rest = b.replace(/<[^>]+>/g, '').trim();
  if (rest) throw new Error(`${file}: unparsed text in section: ${rest.slice(0, 80)}`);
  return s;
}

// ---------------------------------------------------------------- section layouts
const ground = (s) => (s.cls.includes('forest') ? 'g-forest forest' : s.cls.includes('soft') ? 'g-mint' : s.cls.includes('raised') ? 'g-white' : 'g-paper');
const paras = (list) => list.map((p) => `<p>${p}</p>`).join('');

// Home: a pinned, scroll-scrubbed film. The car drives toward the screen over about three
// screens of scrolling until its plate fills the frame and a plate check appears; the page
// then continues into the Pay by Plate section. Frames: assets/drive/{d,m}/fNNN.webp, made
// from the supplied video (park sign and car badge softened). Without JavaScript, with
// reduced motion or with data saver on, it is a still hero (see site.css and site.js).
const DRIVE_FRAMES = 90;
function driveHero(s) {
  // The lead's second sentence is set as three points (approved by the client, 2026-12-03).
  const [lead1, lead2] = s.leads[0].split(/(?<=\.)\s+(?=Visitors can purchase)/);
  const PTS = [
    ['No app to download', '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'],
    ['Validate tickets and plates on a phone', '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>'],
    ['Run it all from one platform', '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 16v-3m5 3V9m5 7v-5"/>'],
  ];
  if (!lead2 || !/one connected platform\.$/.test(lead2)) throw new Error('Hero lead changed: review the three points');
  const points = `<ul class="drive-points">${PTS.map(([t, d]) => `<li><span class="dp-ic"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg></span><span>${t}</span></li>`).join('')}</ul>`;
  const copy = `<div class="drive-copy forest"><div class="in"><h1 class="xl">${s.h1}</h1><p class="lead">${lead1}</p>${points}${paras(s.paras)}${buttons(s.btns)}</div></div>`;
  return `<section class="drive" data-drive data-frames="${DRIVE_FRAMES}" data-d="/assets/drive/d/" data-m="/assets/drive/m/">
<div class="drive-stage">
<img class="drive-poster" src="/assets/img/drive-poster.webp" srcset="/assets/drive/m/f000.webp 720w, /assets/img/drive-poster.webp 1280w" sizes="100vw" width="1280" height="720" alt="A car on a forest road passing the Silverpine National Park entrance sign" fetchpriority="high">
<canvas class="drive-canvas" aria-hidden="true"></canvas>
<div class="drive-scrim" aria-hidden="true"></div>
${copy}
<div class="drive-end" aria-hidden="true"><div class="in"><p class="drive-title">The license plate is the pass.<span>Introducing Pay by Plate</span></p></div></div>
<!--mock--><div class="drive-plate" aria-hidden="true">${panel(screens.plateValid('4827'), 'mk-float')}</div><!--/mock-->
<span class="drive-cue" aria-hidden="true"><i></i></span>
</div>
</section>`;
}

function hero(s, page) {
  if (page === 'Main') return driveHero(s);
  const h = HERO[page];
  let vis = '';
  if (h) vis = visual({ photo: h.photo, inset: h.inset }, null, { eager: true }).replace(/alt="[^"]*"/, `alt="${esc(s.photo ? s.photo.alt : ALT[h.photo])}"`);
  else if (s.frame) vis = visual(FRAMES[page].shift(), s.frame, { eager: true });
  else if (s.photo) vis = visual({ photo: s.photo.name }, null, { eager: true });
  const xl = page === 'Main' ? ' class="xl"' : '';
  const copy = `<div class="hero-copy"><h1${xl}>${s.h1}</h1>${s.leads.map((l) => `<p class="lead">${l}</p>`).join('')}${paras(s.paras)}${buttons(s.btns)}</div>`;
  if (!vis) {
    return `<section class="sec hero hero-plain" data-enter><div class="in hero-grid">${copy}<div class="hero-art" aria-hidden="true">${sun('sun-xl')}<svg class="route" viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M10 260 C 120 260, 120 120, 220 140 S 330 40, 390 30"/></svg></div></div></section>`;
  }
  return `<section class="sec hero" data-enter><div class="in hero-grid">${copy}<div class="hero-visual">${sun('sun-hero')}${vis}</div></div></section>`;
}

function statement(s) {
  const [first, ...rest] = s.paras;
  return `<section class="sec statement ${ground(s)}"><div class="in st-grid"><h2>${s.h2}</h2><div class="st-body">${first ? `<p class="st-lead">${first}</p>` : ''}${paras(rest)}${buttons(s.btns)}</div></div></section>`;
}

let flip = false;
function split(s, page) {
  const override = SECTION_PHOTO[page]?.[s.h2];
  const v = override || (s.frame ? FRAMES[page].shift() : s.photo ? { photo: s.photo.name } : null);
  flip = !flip;
  return `<section class="sec split-sec ${ground(s)}${flip ? ' flip' : ''}"><div class="in sp-grid"><div class="sp-copy"><h2>${s.h2}</h2>${paras(s.paras)}${buttons(s.btns)}</div><div class="sp-visual">${visual(v, s.frame)}</div></div></section>`;
}

function cardsKind(s, page) {
  const linked = s.cards.filter((c) => c.a['link-label']);
  if (linked.length && linked.every((c) => AREA_PHOTO[href(c.a.href)])) return 'areas';
  if (page === 'Blog') return 'articles';
  if (s.cards.every((c) => ORGS.test(c.a.title))) return s.cards.length <= 2 ? 'stories' : 'snapshots';
  if (linked.length) return 'links';
  return 'features';
}

function card(c, kind, i, total) {
  const { a, body } = c;
  const link = a['link-label'] ? `<a class="card-link" href="${esc(href(a.href))}">${a['link-label']}</a>` : '';
  const p = body ? `<p>${body}</p>` : '';
  if (kind === 'areas') {
    const ph = AREA_PHOTO[href(a.href)];
    return `<article class="tile tile-photo${i === 0 && total === 7 ? ' tile-lead' : ''}"><div class="tile-img">${picture(ph, { sizes: (i === 0 && total === 7) || (total === 7 && i >= 5) ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 900px) 100vw, 33vw', alt: '' })}</div><div class="tile-body"><h3>${a.title}</h3>${p}${link}</div></article>`;
  }
  if (kind === 'stories') {
    const tone = i % 2 ? 'sun' : 'green';
    return `<article class="story story-${tone}"><span class="story-notch" aria-hidden="true"></span><h3>${a.title}</h3>${p}${link}</article>`;
  }
  if (kind === 'snapshots') return `<article class="snap"><h3>${a.title}</h3>${p}${link}</article>`;
  if (kind === 'articles') {
    const tone = ['green', 'sun', 'sky'][i % 3];
    const band = i === 0
      ? `<div class="article-band article-photo">${picture('park-parking', { sizes: '(max-width: 900px) 100vw, 66vw', alt: '' })}</div>`
      : `<div class="article-band band-${tone}" aria-hidden="true">${iconFor(a.title)}</div>`;
    return `<article class="article${i === 0 ? ' article-lead' : ''}">${band}<div class="article-body"><h3>${a.title}</h3>${p}${link}</div></article>`;
  }
  const tone = ['green', 'sun', 'sky'][i % 3];
  const icon = `<div class="yd-card-icon yd-card-icon-${tone}">${iconFor(a.title, href(a.href))}</div>`;
  return `<article class="yd-card${link ? ' is-linked' : ''}${total === 2 ? ' yd-card-lg' : ''}">${icon}<h3>${a.title}</h3>${p}${link}</article>`;
}

function cardsSection(s, page) {
  const kind = cardsKind(s, page);
  const n = s.cards.length;
  const head = s.paras.length
    ? `<div class="sec-head split-head"><h2>${s.h2}</h2><div>${paras(s.paras)}</div></div>`
    : `<div class="sec-head"><h2>${s.h2}</h2></div>`;
  const cols = kind === 'areas' ? 'grid-areas' : kind === 'articles' ? 'grid-articles' : `grid-${n === 2 || n === 4 ? 2 : n % 4 === 0 ? 4 : 3}`;
  return `<section class="sec cards-sec ${ground(s)}"><div class="in">${head}<div class="grid ${cols} grid-${kind}">${s.cards.map((c, i) => card(c, kind, i, n)).join('')}</div>${buttons(s.btns, 'row-after')}</div></section>`;
}

function stepsSection(s) {
  const n = s.steps.length;
  const head = s.paras.length
    ? `<div class="sec-head split-head"><h2>${s.h2}</h2><div>${paras(s.paras)}</div></div>`
    : `<div class="sec-head"><h2>${s.h2}</h2></div>`;
  const line = `<svg class="steps-line" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><defs><mask id="draw-${n}"><path class="draw" d="M0 30 C 160 -6, 340 66, 500 30 S 840 -6, 1000 30" pathLength="1"/></mask></defs><path class="dots" mask="url(#draw-${n})" d="M0 30 C 160 -6, 340 66, 500 30 S 840 -6, 1000 30"/></svg>`;
  return `<section class="sec steps-sec ${ground(s)}" data-moment><div class="in">${head}<div class="steps steps-${n}">${line}${s.steps.map((st) => {
    // A label that already starts with its number ("01 Purchase") gives that number to the
    // large numeral, so it is not shown twice; the words are unchanged.
    const m = st.h.match(/^(\d{2})\s+(.*)$/);
    const [num, h] = m && m[1] === st.num ? [m[1], m[2]] : [st.num, st.h];
    return `<div class="step"><div class="num">${num}</div><h3>${h}</h3>${st.p ? `<p>${st.p}</p>` : ''}</div>`;
  }).join('')}</div>${buttons(s.btns, 'row-after')}</div></section>`;
}

// Home: "The license plate is the pass." follows the film on the same Forest ground. The
// problem and the answer open the section in large type; below, the license plate sits at the
// centre of the three steps, joined to each by a dotted line. The steps light in turn when the
// section arrives and the plate shows each step's state; pointing at a step (or focusing,
// tapping it) shows that step again.
function plateSection(s) {
  const ss = s.paras[0].match(/[^.!?;]+(?:;[^.!?]+)?[.!?]+(\s+|$)/g).map((x) => x.trim());
  const [problem, answer, buy, staff] = ss;
  if (ss.length !== 4) throw new Error('Pay by Plate paragraph changed: review the layout');
  const ic = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
  const plate = '<span class="pui-plate"><i>•••</i>X6E</span>';
  const ui = [
    `<div class="pui">${ic('<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>')}<span class="pui-text">Vehicle pass<em>Today</em></span><span class="pui-buy">Pay</span></div>`,
    `<div class="pui">${ic('<path d="M5 16v-5l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h1.5m6 0h1.5"/>')}<span class="pui-text">License plate<em>${plate}</em></span><span class="pui-check">${ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>')}</span></div>`,
    `<div class="pui">${ic('<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>')}<span class="pui-text">${plate}</span><span class="yd-status yd-status-success"><span class="yd-status-dot"></span>Valid pass</span></div>`,
  ];
  const text = [buy, '', staff];
  const steps = s.steps.map((st, i) => `<li class="pp-step pp-${'abc'[i]}${i === 2 ? ' on' : ''}" data-k="${i}"><span class="pp-wire" aria-hidden="true"></span>` +
    `<span class="pp-num" aria-hidden="true">${st.num}</span><h3><button class="pp-btn" type="button" aria-pressed="${i === 2}">${st.h}</button></h3>${text[i] ? `<p>${text[i]}</p>` : ''}` +
    `<!--mock--><div class="pp-ui" aria-hidden="true">${ui[i]}</div><!--/mock--></li>`).join('');
  const states = [['pending', 'Pass bought'], ['pending', 'Plate linked'], ['success', 'Valid pass']]
    .map(([t, l], i) => `<span class="pp-st${i === 2 ? ' on' : ''}" data-k="${i}"><span class="yd-status yd-status-${t}"><span class="yd-status-dot"></span>${l}</span></span>`).join('');
  const bigPlate = `<!--mock--><div class="pp-plate-wrap" aria-hidden="true"><div class="pp-plate"><span class="pp-plate-top">Vehicle pass</span><span class="pp-plate-no"><i>•••</i>X6E</span><span class="pp-plate-bolt l"></span><span class="pp-plate-bolt r"></span></div><div class="pp-states">${states}</div></div><!--/mock-->`;
  return `<section class="sec plate-sec pp-sec g-forest forest" data-moment data-pp aria-labelledby="pay-by-plate"><div class="in">
<div class="pp-head"><h2 class="plate-title" id="pay-by-plate">${s.h2} <span>Introducing Pay by Plate</span></h2><div class="pp-say"><p class="pp-problem">${problem}</p><p class="pp-answer">${answer}</p>${buttons(s.btns)}</div></div>
${chalk('No sticker. No hang tag.', 'd', 'chalk-pp')}<div class="pp-stage">${bigPlate}<ol class="pp-steps">${steps}</ol></div>
</div></section>`;
}

// Home: "Everything you need to manage access" as a deck of ticket cards. One card is open
// (wide: its product screen, description and link); the rest fold to slim strips showing
// number, icon and a vertical name. Pointing at a strip, clicking or tapping it, or pressing
// Enter on its button opens it (site.js). Each card's content is laid out at the open width
// once, so only the card's frame changes size as it opens. Phones stack the cards.
const DECK = {
  '/products/ticketing': [() => browser(screens.checkout()), 'green'],
  '/products/discount-pass-verification': [() => browser(screens.queue()), 'mint'],
  '/products/parking-enforcement': [() => phone(screens.plateUnpaid()), 'forest'],
  '/products/wallet': [() => phone(screens.wallet()), 'sun'],
  '/products/analytics': [() => browser(screens.dashboard()), 'sky'],
  '/products/mobile-cashier': [() => handheld(screens.handheld()), 'evergreen'],
};
function productDeck(s) {
  const cards = s.cards.map((c, i) => {
    const h = href(c.a.href);
    const [mk, tone] = DECK[h] || [() => '', 'mint'];
    const num = String(i + 1).padStart(2, '0');
    const open = i === 0;
    return `<li class="deck-card tone-${tone}${open ? ' is-open' : ''}" data-i="${i}">` +
      `<div class="deck-strip" aria-hidden="true"><span class="deck-num">${num}</span><span class="deck-ic">${iconFor(c.a.title, h)}</span><span class="deck-vname">${c.a.title}</span></div>` +
      `<h3 class="deck-h"><button class="deck-toggle" type="button" aria-expanded="${open}" aria-controls="deck-p-${i}"><span class="deck-hnum" aria-hidden="true">${num}</span><span class="deck-title">${c.a.title}</span></button></h3>` +
      `<div class="deck-panel" id="deck-p-${i}"><div class="deck-copy">${c.body ? `<p>${c.body}</p>` : ''}<a class="deck-link" href="${esc(h)}">${c.a['link-label']}</a></div>` +
      `<!--mock--><div class="deck-shot" aria-hidden="true">${mk()}</div><!--/mock--></div>` +
      `<span class="deck-notch" aria-hidden="true"></span></li>`;
  }).join('');
  return `<section class="sec deck-sec ${ground(s)}" data-deck><div class="in">
<div class="deck-head"><h2>${s.h2}</h2>${paras(s.paras)}</div>
${chalk('Hover or tap a card to open it', 'dl', 'chalk-deck')}<ul class="deck">${cards}</ul>${buttons(s.btns, 'row-after')}</div></section>`;
}

// Home: "Trusted by public agencies" as windshield hang-tag permits on a dotted rail: the
// physical permits Pay by Plate replaces, each carrying a customer's real mark
// (assets/logos; sources and licences in src/content/logo-credits.json). Pointing at a tag
// sets it swinging from its hook. Each mark needs the agency's approval before launch.
const LOGOS = {
  'Massachusetts DCR': ['ma-dcr', 169, 200, 'green', 40],
  'Minnesota DNR': ['mn-dnr', 343, 140, 'sky', 88],
  'City of Long Beach, NY': ['long-beach', 217, 200, 'sun', 24],
  'Town of Babylon, NY': ['babylon', 198, 200, 'mint', 72],
  'Merced Irrigation District': ['merced', 172, 40, 'forest', 32],
  'Sutter County, CA': ['sutter', 200, 200, 'sun', 96],
  'Alaska DOT&amp;PF': ['alaska-dotpf', 199, 200, 'sky', 52],
  // Added by the client (2026-12-03) from the current site's logo bar; not in the V3 list.
  'Veterans of Foreign Wars': ['vfw', 117, 116, 'sun', 64],
  'City of Myrtle Beach, SC': ['myrtle-beach', 120, 120, 'sky', 30],
  'City of Evanston, IL': ['evanston', 124, 123, 'green', 84],
  'Belmont Stakes': ['belmont-stakes', 120, 118, 'forest', 44],
  'Saratoga Race Course': ['saratoga', 106, 41, 'mint', 70],
};
// The order of the bar: the document's seven customers with the client's additions.
const LOGO_ORDER = ['Massachusetts DCR', 'Minnesota DNR', 'Veterans of Foreign Wars', 'City of Myrtle Beach, SC', 'City of Long Beach, NY', 'Merced Irrigation District',
  'Town of Babylon, NY', 'City of Evanston, IL', 'Belmont Stakes', 'Alaska DOT&amp;PF', 'Sutter County, CA', 'Saratoga Race Course'];
function logoSection(s) {
  if (s.marks.some((m) => !LOGO_ORDER.includes(m))) throw new Error('New customer in the document: add it to LOGO_ORDER');
  const tags = LOGO_ORDER.map((m, i) => {
    const L = LOGOS[m];
    if (!L) throw new Error('No logo for ' + m);
    const [file, w, h, band, drop] = L;
    return `<li class="tag tag-${band}${file === 'merced' ? ' tag-dark' : ''}" style="--drop:${drop}px;--i:${i}">` +
      `<span class="tag-string" aria-hidden="true"></span><div class="tag-body"><span class="tag-hole" aria-hidden="true"></span>` +
      `<div class="tag-logo"><img src="/assets/logos/${file}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"></div>` +
      `<span class="tag-name">${m}</span><span class="tag-band" aria-hidden="true"><i></i><i></i><i></i></span></div></li>`;
  }).join('');
  return `<section class="sec tags-sec ${ground(s)}"><div class="in">
<div class="marks-head"><h2>${s.h2}</h2>${paras(s.paras)}</div>
<div class="tag-rail"><ul class="tags">${tags}</ul></div>
</div></section>`;
}


function faqSection(s) {
  return `<section class="sec faq-sec ${ground(s)}"><div class="in faq-grid"><div class="faq-head"><h2>${s.h2}</h2>${paras(s.paras)}${buttons(s.btns)}</div>${accordion(s.faq)}</div></section>`;
}

function marksSection(s) {
  return `<section class="sec marks-sec ${ground(s)}"><div class="in"><div class="marks-head"><h2>${s.h2}</h2>${paras(s.paras)}</div><ul class="marks">${s.marks.map((m) => `<li>${m}</li>`).join('')}</ul></div></section>`;
}

// Closing band: a visit drawn as a dotted route in Yodel's sunshine motif. Yellow dots travel
// from the entrance through three stations (pass, plate, validation) to the sun, which
// pulses as each one arrives. A field of faint dots sits behind. Still with reduced motion.
function ctaArt() {
  const route = 'M24 330 C 90 330, 96 250, 160 246 S 240 270, 262 206 S 250 120, 318 116 S 380 120, 404 92';
  const st = [[160, 246, '<path d="M-8 -5h16v3a2 2 0 000 4v3h-16v-3a2 2 0 000-4z"/>'], [262, 206, '<path d="M-7 4v-4l2-5h10l2 5v4M-7 4h14"/>'], [318, 116, '<path d="M-6 0.5l4 4 8-9"/>']];
  const dots = [0, 1, 2, 3].map((i) => `<circle class="cta-dot" r="6"><animateMotion dur="8s" begin="${i * 2}s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"><mpath href="#cta-route"/></animateMotion><animate attributeName="opacity" dur="8s" begin="${i * 2}s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.06;.9;1"/></circle>`).join('');
  const field = [];
  for (let y = 20; y < 360; y += 24) for (let x = 12; x < 480; x += 24) field.push(`<circle cx="${x}" cy="${y}" r="1.4"/>`);
  return `<svg class="cta-svg smil" viewBox="0 0 480 360" aria-hidden="true" focusable="false">
<defs><radialGradient id="cta-fade" cx="70%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="cta-mask"><rect width="480" height="360" fill="url(#cta-fade)"/></mask></defs>
<g class="cta-field" mask="url(#cta-mask)">${field.join('')}</g>
<g class="cta-sun"><circle class="cta-ring r2" cx="404" cy="92" r="84"/><circle class="cta-ring r1" cx="404" cy="92" r="66"/><circle class="cta-core" cx="404" cy="92" r="48"/></g>
<path id="cta-route" class="cta-route" d="${route}"/>
<circle class="cta-start" cx="24" cy="330" r="7"/>
${st.map(([x, y, d], i) => `<g class="cta-st" style="--i:${i}" transform="translate(${x} ${y})"><circle r="21"/><g class="cta-ic">${d}</g></g>`).join('')}
${dots}
</svg>`;
}
function cta(s) {
  return `<section class="sec cta g-forest forest"><div class="in cta-in"><div class="cta-copy"><h2>${s.h2}</h2>${paras(s.paras)}${buttons(s.btns)}</div><div class="cta-art" aria-hidden="true">${ctaArt()}</div></div></section>`;
}

const SHARED = { privacy: 'We use the information you provide to respond to your request. See our <a href="/contact">Privacy Policy</a>.' };
function formSection(s, vals) {
  let submit;
  let f = s.form.replace(/<x-import component-from-global-scope="Yodel\.Field"([^>]*)><\/x-import>/g, (_, a) => field(attrs(a), vals))
    .replace(/<x-import component-from-global-scope="Yodel\.Button"([^>]*)>([\s\S]*?)<\/x-import>/, (_, a, t) => { submit = { a: attrs(a), text: t }; return ''; });
  if (!submit || !s.formNotes?.confirmation || !s.formNotes?.error) throw new Error('Contact: demo form parts missing');
  const sub = button(submit.a, submit.text).replace('type="button" disabled data-pending-link', 'type="submit"');
  return `<section class="sec form-sec ${ground(s)}"><div class="in form-grid"><div class="form-head"><h2>${s.h2}</h2></div><div class="form-card">` +
    `<form class="form" name="demo" method="POST" action="/contact?sent=1" data-netlify="true" netlify-honeypot="company_url" data-demo-form>` +
    `<input type="hidden" name="form-name" value="demo"><p class="hp" aria-hidden="true"><label>Leave this empty <input name="company_url" tabindex="-1" autocomplete="off"></label></p>` +
    `${f}${sub}<p class="form-note">${SHARED.privacy}</p></form>` +
    `<p class="form-status ok" role="status" tabindex="-1" hidden>${s.formNotes.confirmation}</p><p class="form-status err" role="alert" tabindex="-1" hidden>${s.formNotes.error}</p></div></div></section>`;
}

// ---------------------------------------------------------------- V3 layouts
// Buttons from the content document: the hero and the closing band lead with a solid button,
// sections use the outline style. A call to action with no address yet is shown disabled.
function v3Buttons(btns, where) {
  return btns.filter((b) => !b.form).map((b, i) => {
    const lead = (where === 'hero' || where === 'cta') && i === 0;
    return { a: { variant: lead ? 'primary' : 'outline', size: where === 'hero' || where === 'cta' ? 'lg' : undefined, href: b.href || undefined }, text: b.text };
  });
}

// Editorial: several paragraphs. With a picture, the first paragraph sits beside it and the rest
// follow below in two columns (the V3 content principle); without one, the heading sits beside
// the opening paragraph.
function editorialSection(s, v) {
  const [first, ...rest] = s.paras;
  const more = rest.length ? `<div class="ed-more${rest.length > 1 ? ' ed-cols' : ''}">${paras(rest)}</div>` : '';
  if (!v) {
    return `<section class="sec statement ${ground(s)}"><div class="in"><div class="st-grid"><h2>${s.h2}</h2><div class="st-body">${first ? `<p class="st-lead">${first}</p>` : ''}${buttons(s.btns)}</div></div>${rest.length ? `<div class="st-more">${more}</div>` : ''}</div></section>`;
  }
  flip = !flip;
  return `<section class="sec split-sec ed-sec ${ground(s)}${flip ? ' flip' : ''}"><div class="in"><div class="sp-grid"><div class="sp-copy"><h2>${s.h2}</h2>${first ? `<p class="ed-lead">${first}</p>` : ''}${buttons(s.btns)}</div><div class="sp-visual">${visual(v, null)}</div></div>${more}</div></section>`;
}

// Scenarios: paragraphs that open with a short label become labelled panels.
function scenarioSection(s) {
  const n = s.scenarios.length;
  const panels = s.scenarios.map((sc, i) => {
    const tone = ['green', 'sun', 'sky', 'green'][i % 4];
    return `<article class="scene"><div class="yd-card-icon yd-card-icon-${tone}">${iconFor(sc.label)}</div><h3>${sc.label}</h3><p>${sc.text}</p></article>`;
  }).join('');
  return `<section class="sec scenes-sec ${ground(s)}"><div class="in"><div class="sec-head"><h2>${s.h2}</h2></div><div class="scenes scenes-${n}">${panels}</div>${buttons(s.btns, 'row-after')}</div></section>`;
}

// Steps on any page: the ticket-stub route from the home page in its light form. The route
// draws in once when the section arrives; it is the page's moment.
function routeSection(s) {
  const d = 'M0 60 C 80 60, 120 60, 200 60 S 400 104, 600 60 S 800 16, 1000 60 S 1120 60, 1200 60';
  const id = 'route-' + s.n;
  const steps = s.steps.map((st, i) => `<li class="pstep" style="--i:${i}"><span class="pstep-dot" aria-hidden="true"></span><article class="pticket${i === s.steps.length - 1 ? ' pticket-sun' : ''}"><div class="pticket-top"><span class="pnum">${st.num}</span><h3>${st.h}</h3>${st.p ? `<p>${st.p}</p>` : ''}</div></article></li>`).join('');
  return `<section class="sec plate-sec route-light g-mint" data-moment><div class="in">
<div class="sec-head${s.paras.length ? ' split-head' : ''}"><h2>${s.h2}</h2>${s.paras.length ? `<div>${paras(s.paras)}</div>` : ''}</div>
<div class="plate-route steps-n${s.steps.length}"><svg class="plate-line" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="120"><path class="draw" d="${d}" pathLength="1"/></mask></defs><path class="dots" mask="url(#${id})" d="${d}"/></svg>
<ol class="plate-steps">${steps}</ol></div>${buttons(s.btns, 'row-after')}
</div></section>`;
}

// Contact form from the content document's field list.
function v3Form(s) {
  const fields = s.fields.map((label) => {
    const opt = label.match(/^(.*?)\s*\(optional:\s*(.*)\)$/);
    if (opt) return field({ label: `${opt[1]} (optional)`, options: '{{ opts }}', placeholder: 'Select one' }, { opts: ['Select one', ...opt[2].split(/,\s*/)] });
    return field({ label: label.replace('?', '?'), type: /email/i.test(label) ? 'email' : undefined }, {});
  }).join('');
  const submit = s.rawBtns.find((b) => b.form) || s.rawBtns[0];
  const sub = button({ variant: 'primary', size: 'lg', arrow: 'right' }, submit.text).replace('type="button" disabled data-pending-link', 'type="submit"');
  if (!s.formNotes?.confirmation || !s.formNotes?.error) throw new Error('Contact: form notes missing');
  return `<section class="sec form-sec ${ground(s)}"><div class="in form-grid"><div class="form-head"><h2>${s.h2}</h2>${paras(s.paras)}</div><div class="form-card">` +
    `<form class="form" name="demo" method="POST" action="/contact?sent=1" data-netlify="true" netlify-honeypot="company_url" data-demo-form>` +
    `<input type="hidden" name="form-name" value="demo"><p class="hp" aria-hidden="true"><label>Leave this empty <input name="company_url" tabindex="-1" autocomplete="off"></label></p>` +
    `${fields}${sub}<p class="form-note">${SHARED.privacy}</p></form>` +
    `<p class="form-status ok" role="status" tabindex="-1" hidden>${s.formNotes.confirmation}</p><p class="form-status err" role="alert" tabindex="-1" hidden>${s.formNotes.error}</p></div></div></section>`;
}

// Grounds alternate white and paper so neighbouring sections never share one; steps and
// scenarios sit on Mint; the last section is the Forest closing band.
function assignGrounds(list) {
  let alt = false;
  list.forEach((s, i) => {
    if (i === 0) { s.cls = []; return; }
    if (i === list.length - 1 && !s.faq && !s.fields) { s.cls = ['forest']; return; }
    if (s.steps.length || s.scenarios.length) { s.cls = ['soft']; alt = false; return; }
    alt = !alt;
    s.cls = alt ? ['raised'] : [];
  });
}

// Home sections after the deck have their own layouts (src/home.mjs) and set grounds so
// neighbours never share one: paper, white, paper, mint, white, paper, Forest, white.
const HOME_GROUND = { '03': 'g-white', '06': 'g-paper', '07': 'g-white', '08': 'g-mint', '09': 'g-paper', '10': 'g-white', '11': 'g-forest forest', '12': 'g-paper' };
const HOME_CLS = { '02': ['raised'], '13': ['raised'] }; // the customer tags and the FAQ on white
const HOME_ORDER = ['01', '04', '02', '05']; // film, Pay by Plate, logos, product deck; then the rest in V3 order

function renderV3(model, file) {
  const pick = makePicker(file);
  if (file === 'Contact') return makeContact({ button, esc, hubspot })(model.sections);
  if (file === 'Portal') return makePortal({ button })(model.sections);
  if (file === 'Support') return makeSupport({ button, esc, accordion, hubspot })(model.sections);
  if (file === 'About') {
    const logos = LOGO_ORDER.map((m) => ({ name: m, file: LOGOS[m][0], w: LOGOS[m][1], h: LOGOS[m][2] }));
    return makeAbout({ button, picture, logos })(model.sections);
  }
  if (file === 'CaseStudies' || file === 'BelmontStory' || file === 'AlaskaStory') {
    const logos = LOGO_ORDER.map((m) => ({ name: m, file: LOGOS[m][0], w: LOGOS[m][1], h: LOGOS[m][2] }));
    return makeCases(file, { button, picture, esc, logos })(model.sections);
  }
  if (['Products', 'Areas', 'Resources'].includes(file)) {
    const logos = LOGO_ORDER.map((m) => ({ name: m, file: LOGOS[m][0], w: LOGOS[m][1], h: LOGOS[m][2] }));
    return makeIndex(file, { button, picture, faqSection, cta, v3Buttons, logos })(model.sections);
  }
  flip = false;
  let list = model.sections.map((s) => ({ ...s }));
  if (file === 'Main') {
    const first = HOME_ORDER.map((n) => list.find((s) => s.n === n)).filter(Boolean);
    list = [...first, ...list.filter((s) => !HOME_ORDER.includes(s.n))];
  }
  assignGrounds(list);
  const sol = makeSolution(file, { paras, buttons, picture, faqSection });
  let lastText = false;
  const out = list.map((s, i) => {
    const wasText = lastText;
    lastText = false;
    const last = i === list.length - 1;
    s.rawBtns = s.btns;
    s.btns = v3Buttons(s.btns, i === 0 ? 'hero' : last && !s.faq ? 'cta' : 'section');
    // Linked cards carry the document's shared secondary action, "Explore [product / solution]".
    s.cards.forEach((c) => { if (c.a.href) c.a['link-label'] = `Explore ${c.a.title}`; });
    if (sol) { const r = sol(s, last); if (r) return r; }
    if (file === 'PayByPlate') { const r = makePayByPlate({ paras, buttons, picture, faqSection, cta })(s, last); if (r) return r; }
    if (file === 'DiscountPass') { const r = makeDiscountPass({ paras, buttons, picture, faqSection })(s); if (r) return r; }
    if (file === 'Wallet') { const r = makeWallet({ paras, buttons, picture, faqSection })(s); if (r) return r; }
    if (file === 'Analytics') { const r = makeAnalytics({ paras, buttons, picture, faqSection })(s); if (r) return r; }
    if (file === 'MobileCashier') { const r = makeCashier({ paras, buttons, picture, faqSection })(s); if (r) return r; }
    if (file === 'Enforcement') { const r = makeEnforcement({ paras, buttons, picture, faqSection })(s); if (r) return r; }
    if (file === 'Ticketing') { const r = makeTicketing({ paras, buttons, picture, faqSection })(s); if (r) return r; }
    if (file === 'Chatterpillar') { const r = makeChatterpillar({ paras, buttons, picture, faqSection })(s); if (r) return r; }
    if (i === 0) {
      if (file === 'Main') { s.leads = s.paras.slice(0, 1); s.paras = s.paras.slice(1); return driveHero(s); }
      const v = HERO[file] ? null : pick(s.dir, { hero: !/no large lifestyle image|utility-first|split contact form/i.test(s.dir) });
      return heroV3(s, file, v);
    }
    if (s.fields) return v3Form(s);
    if (last && !s.faq) return cta(s);
    if (s.faq) return faqSection(s);
    if (file === 'Main' && s.n === '02') return logoSection(s);
    if (file === 'Main' && s.n === '04') return plateSection(s);
    if (file === 'Main' && HOME_CLS[s.n]) s.cls = HOME_CLS[s.n];
    if (file === 'Main' && HOME_GROUND[s.n]) { const r = makeHome({ paras, buttons, picture, esc })[s.n]; if (r) return r(s, HOME_GROUND[s.n]); }
    if (s.marks.length) return marksSection(s);
    if (s.steps.length) return routeSection(s);
    if (s.scenarios.length) return scenarioSection(s);
    if (s.cards.length) {
      const linked = s.cards.filter((c) => c.a.href);
      if (linked.length >= 4 && linked.every((c) => DECK[c.a.href])) return productDeck(s);
      return cardsSection(s, file);
    }
    let v = pick(s.dir);
    // Two text-only sections in a row: the second takes a photograph from the page's set.
    if (!v && wasText && s.paras.length >= 2) v = pick(s.dir + ' ' + s.h2, { relief: true });
    lastText = !v;
    return editorialSection(s, v);
  }).join('\n');
  if (/<x-import|\.dc\.html|\/_blob\//.test(out)) throw new Error(file + ': unconverted markup left');
  return out;
}

function heroV3(s, page, v) {
  const h = HERO[page];
  let vis = '';
  if (h) vis = visual({ photo: h.photo, inset: h.inset }, null, { eager: true });
  else if (v) vis = visual(v, null, { eager: true });
  const copy = `<div class="hero-copy"><h1>${s.h1}</h1>${s.paras.length ? `<p class="lead">${s.paras[0]}</p>${paras(s.paras.slice(1))}` : ''}${buttons(s.btns)}</div>`;
  if (!vis) {
    return `<section class="sec hero hero-plain" data-enter><div class="in hero-grid">${copy}<div class="hero-art" aria-hidden="true">${sun('sun-xl')}<svg class="route" viewBox="0 0 400 300" preserveAspectRatio="none"><path d="M10 260 C 120 260, 120 120, 220 140 S 330 40, 390 30"/></svg></div></div></section>`;
  }
  return `<section class="sec hero" data-enter><div class="in hero-grid">${copy}<div class="hero-visual">${sun('sun-hero')}${vis}</div></div></section>`;
}

function renderMain(src, file) {
  const main = src.match(/<main>([\s\S]*?)<\/main>/)[1];
  const valsMatch = src.match(/renderVals\(\) \{\s*return (\{[\s\S]*?\});\s*\}/);
  const vals = valsMatch ? JSON.parse(valsMatch[1]) : {};
  FRAMES[file] = [...(FRAMES[file] || [])];
  flip = false;
  const sections = [...main.matchAll(/<section class="sec([^"]*)">([\s\S]*?)<\/section>/g)].map((m) => parseSection(m[1], m[2], vals, file));
  // Home: Pay by Plate follows the driving hero directly, where the film hands over to it.
  if (file === 'Main') {
    const k = sections.findIndex((s) => s.h2 === 'The license plate is the pass.');
    if (k > 1) sections.splice(1, 0, ...sections.splice(k, 1));
    // The product index sits one place higher, ahead of "One platform for every visit".
    const a = sections.findIndex((s) => s.h2 === 'Everything you need to manage access');
    const before = sections.findIndex((s) => s.h2 === 'One platform for every visit');
    if (a > before && before > 0) sections.splice(before, 0, ...sections.splice(a, 1));
  }
  const out = sections.map((s, i) => {
    if (i === 0) return hero(s, file);
    if (s.form) return formSection(s, vals);
    if (s.cls.includes('forest')) return cta(s);
    if (s.faq) return faqSection(s);
    if (file === 'Main' && s.marks.length && s.h2 === 'Trusted by public agencies') return logoSection(s);
    if (s.marks.length) return marksSection(s);
    if (file === 'Main' && s.h2 === 'The license plate is the pass.') return plateSection(s);
    if (file === 'Main' && s.h2 === 'Everything you need to manage access') return productDeck(s);
    if (s.steps.length) return stepsSection(s);
    if (s.cards.length) return cardsSection(s, file);
    if (s.frame || s.photo || SECTION_PHOTO[file]?.[s.h2]) return split(s, file);
    return statement(s);
  }).join('\n');
  if (FRAMES[file].length) throw new Error(`${file}: ${FRAMES[file].length} visual(s) not placed`);
  if (/<x-import|\.dc\.html|\/_blob\//.test(out)) throw new Error(file + ': unconverted markup left');
  return out;
}

// ---------------------------------------------------------------- page shell
const NAV = [
  { label: 'Products', file: 'Products', menu: ['PayByPlate', 'Ticketing', 'DiscountPass', 'Enforcement', 'Wallet', 'Analytics', 'MobileCashier', 'Chatterpillar'] },
  { label: 'Solutions', file: 'Areas', menu: ['Parks', 'Beaches', 'Parking', 'Fairs', 'Pools', 'Museums', 'Trails'] },
  { label: 'Resources', file: 'Resources', menu: ['Portal', 'Blog', 'CaseStudies', 'Webinars', 'Support'] },
  { label: 'About', file: 'About' },
  { label: 'Contact', file: 'Contact' },
];
const chevron = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';

// Menu tiles: a line icon, the page name and one short
// line on what it is. Products lead with Pay by Plate as a feature tile.
const NAV_DESC = {
  PayByPlate: 'The license plate is the pass',
  Ticketing: 'Online admission, timed entry and add-ons',
  DiscountPass: 'Eligibility review for qualifying groups',
  Enforcement: 'Plate checks and violation records',
  Wallet: 'Tickets, passes and packs in one place',
  Analytics: 'Revenue, sales and visitor reporting',
  MobileCashier: 'On-site payments in one handheld',
  Chatterpillar: 'AI assistant for visitor questions',
  Parks: 'Day-use fees, vehicle permits, timed entry',
  Beaches: 'Daily and seasonal beach passes',
  Parking: 'Daily parking and annual permits',
  Fairs: 'Tickets, parking and ride credits',
  Pools: 'Daily entry and digital punch cards',
  Museums: 'General admission and timed entry',
  Trails: 'Fees at unstaffed trailheads',
  Blog: 'Articles and guides for agencies',
  CaseStudies: 'How agencies use Yodel',
  Webinars: 'Sessions with the Yodel team',
  Support: 'Help for agencies and visitors',
  Portal: 'Buy, find and use your tickets and passes',
};
const NAV_FOOT = { Products: 'Explore all products', Areas: 'Explore all solutions', Resources: 'Explore all resources' };
function navTile(f, cur) {
  const url = urlOf(f);
  const lead = `<span class="mega-ic">${iconFor(nameOf(f), url)}</span>`;
  return `<li><a class="mega-tile" href="${url}"${cur(f)}>${lead}<span class="mega-txt"><span class="mega-name">${nameOf(f)}</span><span class="mega-desc">${NAV_DESC[f] || ''}</span></span></a></li>`;
}
function header(current) {
  const cur = (f) => (f === current ? ' aria-current="page"' : '');
  const items = NAV.map((n) => {
    if (!n.menu) return `<li class="nav-item"><a href="${urlOf(n.file)}"${cur(n.file)}>${n.label}</a></li>`;
    const id = 'menu-' + slug(n.label);
    const feat = { Products: 'PayByPlate', Resources: 'Portal' }[n.file] || null;
    const tiles = n.menu.map((f) => f === 'Chatterpillar' ? navTile(f, cur).replace('<li>', '<li class="mega-wide">').replace('</span></span></a>', '</span></span><span class="mega-chat" aria-hidden="true"><span class="mc-q">Is the lot open today?</span><span class="mc-a"><b></b><b></b><b></b></span></span></a>') : f === feat ? navTile(f, cur).replace('<li>', '<li class="mega-sm">') : navTile(f, cur)).join('');
    // The featured card in a menu: a whole card that reads as a link, with its own action pill.
    const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const featArt = {
      PayByPlate: '<span class="mega-feature-plate" aria-hidden="true"><i>•••</i>X6E<span class="mega-scan"></span></span>',
      Portal: '<span class="mega-portal" aria-hidden="true"><span class="mp-ph"><span class="mp-top"><b></b><i></i></span><span class="mp-pass"><small>Day-use pass</small><span class="mp-qr"></span></span><span class="mp-btn">Check-In</span></span></span>',
    };
    const featTag = { PayByPlate: 'Flagship', Portal: 'For visitors' };
    const featCta = { PayByPlate: 'Explore Pay by Plate', Portal: 'See how it works' };
    const feature = feat ? `<a class="mega-feature mega-feature-${slug(nameOf(feat))}" href="${urlOf(feat)}"${cur(feat)}><span class="mega-tag">${featTag[feat]}</span>${featArt[feat]}<span class="mega-name">${nameOf(feat)}</span><span class="mega-desc">${NAV_DESC[feat]}</span><span class="mega-feature-cta">${featCta[feat]}${arrow}</span></a>` : '';
    return `<li class="nav-item has-menu"><a href="${urlOf(n.file)}"${cur(n.file)}>${n.label}</a>` +
      `<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="${id}"><span class="sr-only">${n.label} menu</span>${chevron}</button>` +
      `<div class="menu mega mega-${slug(n.label)}" id="${id}"><div class="mega-body">${feature}<ul class="mega-tiles">${tiles}</ul></div>` +
      `<a class="mega-foot" href="${urlOf(n.file)}"${cur(n.file)}>${NAV_FOOT[n.file]}</a></div></li>`;
  }).join('');
  // A floating glass pill. Visitor help (Find your pass, Get support) sits in its own group,
  // apart from the sales navigation, as the content document asks.
  return `<header class="hd">
<div class="pill"><a class="brand" href="/"><img src="/assets/img/yodel-logo.webp" width="112" height="29" alt="Yodel"></a>
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Menu</button>
<nav class="nav" id="site-nav" aria-label="Main"><ul class="nav-list">${items}</ul>
<div class="nav-util"><a href="https://yodelportal.com">Find your pass</a><a href="${urlOf('Support')}">Get support</a></div>
<div class="nav-cta">${button({ variant: 'primary', href: 'Contact.dc.html' }, 'Book a demo')}</div></nav>
</div>
</header>`;
}

function creditLine() {
  const logos = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/logo-credits.json'), 'utf8'))).filter((c) => c.attribution);
  const parts = [];
  // Photograph credits were removed from the footer at the client's request (2026-12-03).
  if (logos.length) parts.push(logos.map((c) => `${esc(c.name)} logo: <a href="${esc(c.attribution.page)}">${esc(c.attribution.by)}</a> (<a href="${esc(c.attribution.licenceUrl)}">${esc(c.licence)}</a>)`).join(', '));
  return parts.length ? `<p class="credits">${parts.join('; ')}, via Wikimedia Commons.</p>` : '';
}

function footer() {
  const list = (files) => files.map((f) => `<li><a href="${urlOf(f)}">${nameOf(f)}</a></li>`).join('');
  return `<footer class="ft g-forest forest"><div class="in"><div class="cols">
<div><h2>Products</h2><ul>${list(NAV[0].menu)}</ul></div>
<div><h2>Solutions</h2><ul>${list(NAV[1].menu)}</ul></div>
<div><h2>Resources</h2><ul>${list(NAV[2].menu)}</ul></div>
<div><h2>Company</h2><ul><li><a href="${urlOf('About')}">About</a></li><li><a href="${urlOf('Contact')}">Contact</a></li><li><a href="${urlOf('Contact')}">Privacy Policy</a></li><li><a href="https://www.linkedin.com/company/yodelpass">LinkedIn</a></li></ul></div>
<div><h2>Visitor help</h2><ul><li><a href="https://yodelportal.com">Find your pass in the Yodel Portal</a></li><li><a href="mailto:support@yodelpass.com">support@yodelpass.com</a></li></ul></div>
</div><div class="ft-base"><p class="line">Yodel Pass | Digital ticketing, passes and access management.</p>${creditLine()}</div></div></footer>`;
}

const PARENT = { '/products': 'Products', '/areas-we-serve': 'Areas', '/resources': 'Resources', '/resources/case-studies': 'CaseStudies' };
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
      for (const k of Object.keys(PARENT).filter((k) => p.url.startsWith(k + '/'))) crumbs.push({ name: nameOf(PARENT[k]), url: ORIGIN + k });
      crumbs.push({ name: p.name, url });
      graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })) });
    } else if (type === 'SoftwareApplication') {
      graph.push({ '@type': 'SoftwareApplication', '@id': url + '#software', name: p.name, url, description: p.description, applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', publisher: { '@id': org['@id'] } });
    } else if (type === 'Article') {
      graph.push({ '@type': 'Article', '@id': url + '#article', headline: p.title.replace(/ \| Yodel$/, ''), description: p.description, url, inLanguage: 'en-US', author: { '@id': org['@id'] }, publisher: { '@id': org['@id'] }, isPartOf: { '@id': ORIGIN + '/#website' } });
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
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&amp;family=DM+Sans:wght@400;500;600;700&amp;family=Outfit:wght@300;400;500;600;700&amp;display=swap">
<link rel="stylesheet" href="/assets/css/yodel.css?v=${VER}">
<script type="application/ld+json">${jsonLd(file)}</script>
<script src="/assets/js/site.js?v=${VER}" defer></script>
${hubspot.portalId && hubspot.loadTrackingCode ? `<script id="hs-script-loader" src="https://js.hs-scripts.com/${hubspot.portalId}.js" async defer></script>\n` : ''}</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><filter id="chalk-rough" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="1" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.3" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".8 .4" numOctaves="2" seed="11" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.4 0 0 0 -.25" result="grain"/><feComposite in="d" in2="grain" operator="in" result="chalk"/><feGaussianBlur in="chalk" stdDeviation=".7" result="dust"/><feComponentTransfer in="dust" result="dust2"><feFuncA type="linear" slope=".22"/></feComponentTransfer><feMerge><feMergeNode in="dust2"/><feMergeNode in="chalk"/></feMerge></filter></svg>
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

// ---------------------------------------------------------------- build
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
const css = [
  fs.readFileSync(path.join(ROOT, 'assets/css/tokens.css'), 'utf8'),
  fs.readFileSync(path.join(ROOT, 'assets/css/yodel-components.css'), 'utf8').replace(/^@import[^\n]*\n/m, ''),
  fs.readFileSync(path.join(ROOT, 'assets/css/site.css'), 'utf8'),
].join('\n');
fs.writeFileSync(path.join(OUT, 'assets/css/yodel.css'), css);
fs.cpSync(path.join(ROOT, 'assets/js'), path.join(OUT, 'assets/js'), { recursive: true });
fs.cpSync(path.join(ROOT, 'assets/img'), path.join(OUT, 'assets/img'), { recursive: true });
fs.cpSync(path.join(ROOT, 'assets/drive'), path.join(OUT, 'assets/drive'), { recursive: true });
fs.cpSync(path.join(ROOT, 'assets/logos'), path.join(OUT, 'assets/logos'), { recursive: true });
// Favicon: the Yodel "Y" mark (SVG, ICO for older browsers, PNGs for home screens).
for (const f of ['favicon.svg', 'apple-touch-icon.png', 'icon-512.png']) fs.copyFileSync(path.join(ROOT, 'assets', f), path.join(OUT, 'assets', f));
fs.copyFileSync(path.join(ROOT, 'favicon.ico'), path.join(OUT, 'favicon.ico'));

const built = [];
// Pages come from the V3 content document; page numbers match seo.json.
const v3 = Object.fromEntries(readV3(path.join(ROOT, 'src/content/content-v3.txt')).map((p) => [p.num, p]));
for (const file of Object.keys(FILES)) {
  const model = v3[FILES[file]];
  if (!model) throw new Error('No V3 content for ' + file);
  const html = page(file, renderV3(model, file));
  const url = urlOf(file);
  const out = url === '/' ? 'index.html' : url.slice(1) + '.html';
  fs.mkdirSync(path.dirname(path.join(OUT, out)), { recursive: true });
  fs.writeFileSync(path.join(OUT, out), html);
  built.push({ url, out });
}
fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${built.map((b) => `  <url><loc>${ORIGIN}${b.url}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), PRODUCTION ? `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
console.log(`Built ${built.length} pages into dist/ (${PRODUCTION ? 'production' : 'staging: noindex'})`);
