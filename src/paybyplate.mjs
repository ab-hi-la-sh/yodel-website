// Pay by Plate (/products/pay-by-plate): one renderer per V3 section.
//
// Words come from the V3 content document exactly as written. Where the client asked for
// lighter text (2026-12-03), a paragraph is set as its sentences, in order or regrouped, as
// a lead and points; no sentence is changed. Product screens, labels on illustrations and
// demo values are illustrations, wrapped in <!--mock--> so tools/check-copy.py skips them.
// Behaviour lives in site.js (hero scan, cost ring links, arrival story, the road, settings,
// report links); every section reads completely without JavaScript.
import { phone, browser, qr } from './mocks.mjs';
import { chalk } from './chalk.mjs';

const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const I = {
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h1.5m6 0h1.5"/>',
  cars: '<path d="M3 15v-4l1.6-4h7.8l1.6 4v4M3 15h10M5 12h1m4 0h1"/><path d="M11 19v-3.5l1.4-3.5h7.2l1.4 3.5V19M11 19h10M13.5 16.5h1m4 0h1"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l8-8M16 6l2 2M14 8l2 2"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17v.5"/>',
  camera: '<rect x="3" y="7" width="13" height="9" rx="2"/><path d="M16 10l5-2v8l-5-2M8 16v5"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
  booth: '<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6M4 9h16"/>',
  pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0112 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
  repeat: '<path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4m8-4v4"/>',
  season: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10l1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14m6-12v14"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5v9M9.5 10a2.5 2 0 015 0c0 2.5-5 1.5-5 4a2.5 2 0 005 0"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5a2 2 0 004 0"/>',
  archive: '<rect x="3" y="4" width="18" height="5" rx="1.5"/><path d="M5 9v10a1 1 0 001 1h12a1 1 0 001-1V9M10 13h4"/>',
  signal: '<path d="M5 19v-3M9.5 19v-6M14 19v-9M18.5 19V6"/>',
};
const status = (tone, label) => `<span class="yd-status yd-status-${tone}"><span class="yd-status-dot"></span>${label}</span>`;
const toggle = (on, label) => `<button type="button" class="pb-toggle" role="switch" aria-checked="${on}" aria-label="${label}"><span></span></button>`;
export const sentences = (p) => p.match(/[^.!?]+[.!?]+(\s+|$)/g).map((x) => x.trim());
const demo = { a: { variant: 'primary', href: '/contact' }, text: 'Book a demo' };

export function makePayByPlate(h) {
  const { paras, buttons, picture, faqSection, cta } = h;
  const demoBtn = (more = []) => buttons([demo, ...more]);

  // 01 Hero: full-bleed arrival. The film still fills the hero; the phone-camera scan finds
  // the plate, reads it and returns a valid pass, on a loop (site.js, data-pbscan). Plates
  // already checked stack up on the right as a live feed.
  function hero(s) {
    const [a, b] = s.h1.split(/:\s+/);
    const h1 = b ? `<span class="pb-h1-a">${a}:</span> <span class="pb-h1-b">${b}</span>` : s.h1;
    const chars = 'KPV-4827'.split('').map((c, i) => `<i style="--i:${i}">${c}</i>`).join('');
    const feed = [['HTR-1190', 'Annual'], ['MZD-3302', 'Day pass'], ['BKL-7715', 'Seasonal']].map(([p, t], i) => `<li style="--i:${i}"><b>${p}</b><span>${t}</span>${svg(I.check)}</li>`).join('');
    const scan = `<!--mock--><div class="pb-cam" aria-hidden="true">
<span class="pb-find"><b></b><b></b><b></b><b></b><span class="pb-line"></span></span>
<div class="pb-result">
<div class="pb-r-top"><span class="pb-r-k">${svg(I.scan)}Plate check · North lot</span><span class="pb-r-wait">${status('pending', 'Reading')}</span><span class="pb-r-ok">${status('success', 'Valid pass')}</span></div>
<div class="pb-r-plate"><span class="pb-r-st">NY</span><span class="pb-r-chars">${chars}</span></div>
<div class="pb-r-meta"><span>Annual vehicle permit</span><span>Expires Dec 31</span></div>
</div>
<ul class="pb-feed"><li class="pb-feed-k">Checked today</li>${feed}</ul>
</div><!--/mock-->`;
    return `<section class="pb-hero forest" data-enter data-pbscan>
<div class="pb-stage">${picture('pbp-arrival', { eager: true, sizes: '100vw', alt: 'A car arriving on a park road, its license plate in view' })}${scan}</div>
<div class="pb-hero-shade" aria-hidden="true"></div>
<div class="in pb-hero-copy"><h1>${h1}</h1><p class="lead">${s.paras[0]}</p>${paras(s.paras.slice(1))}${buttons(s.btns)}</div>
</section>`;
  }

  // 02 The cost of a permit: a short lead, then the season as three points (before, during,
  // renewal). Pointing at a point lights its chores on the ring. Then what replaces it: one
  // lead line and its points beside the vehicle record.
  function cost(s) {
    const a = sentences(s.paras[0]);
    const b = sentences(s.paras[1]);
    const chores = [['Order permits', 0], ['Process applications', 0], ['Prepare distribution', 0], ['Replacement requests', 1], ['Check the vehicle', 1], ['Renewal', 2]];
    const ring = `<!--mock--><div class="pb-ring" data-moment aria-hidden="true">
<svg class="pb-ring-svg" viewBox="0 0 400 400"><circle cx="200" cy="200" r="150"/></svg>
<span class="pb-ring-spin"><i></i></span>
<div class="pb-tag"><span class="pb-tag-hole"></span><span class="pb-tag-k">Season permit</span><strong>No. 004821</strong><span class="pb-tag-l"></span><span class="pb-tag-l s"></span></div>
${chores.map(([c, ph], i) => `<span class="pb-chore" data-ph="${ph}" style="--a:${i * 60 - 90}deg;--i:${i}">${i === 5 ? svg(I.repeat) : ''}${c}</span>`).join('')}
</div><!--/mock-->`;
    const phases = [I.cal, I.season, I.repeat];
    const pts = a.slice(1, 4).map((t, i) => `<li data-ph="${i}" tabindex="0"><span class="pb-pt-ic">${svg(phases[i])}</span><p>${t}</p></li>`).join('');
    const record = `<!--mock--><div class="pb-record" data-moment aria-hidden="true">
<span class="pb-old"><span class="pb-tag-hole"></span>Hang tag</span>
<div class="pb-rec-card"><div class="pb-rec-top"><span>${svg(I.car)}Vehicle record</span>${status('success', 'Valid')}</div>
<div class="pb-rec-plate"><span>NY</span><b>KPV-4827</b></div>
<dl><div><dt>Pass</dt><dd>Annual vehicle permit</dd></div><div><dt>Vehicles</dt><dd>2 of 2</dd></div><div><dt>Plate change</dt><dd>Allowed by agency rule</dd></div></dl></div>
</div><!--/mock-->`;
    const checks = b.slice(1).map((t) => `<li><span class="pb-ck">${svg(I.check)}</span><p>${t}</p></li>`).join('');
    return `<section class="sec pb-cost g-white" data-pbcost><div class="in">
<div class="pb-zig"><div class="pb-zig-t"><h2>${s.h2}</h2><p class="pb-lead">${a[0]}</p><ol class="pb-phases">${pts}</ol><p class="pb-pull">${a[4]}</p></div><div class="pb-zig-v">${ring}</div></div>
<div class="pb-zig pb-zig-r"><div class="pb-zig-v">${record}</div><div class="pb-zig-t"><p class="pb-lead pb-lead-xl">${b[0]}</p><ul class="pb-checks">${checks}</ul>${demoBtn()}</div></div>
</div></section>`;
  }

  // 03 From arrival to validation: a pinned story. The steps scroll on the left while one
  // phone stays on the right and changes screen for each (site.js, data-pbstory), with a
  // progress rail. On phones and without JavaScript each step shows its own screen.
  function journey(s) {
    const sign = `<div class="pb-scr pb-scr-sign"><div class="pb-sign"><span class="pb-sign-k">North lot</span><strong>Pay for parking</strong>${qr('pb-qr')}<span class="pb-sign-s">Scan with your phone camera</span></div></div>`;
    const reg = `<div class="pb-scr"><div class="mk-appbar">${svg(I.car, 'mk-ic')}<strong>Vehicle pass</strong></div>
<div class="pb-co"><span class="pb-co-l">Day-use parking · North lot</span><label class="pb-co-f"><span>License plate</span><b class="pb-type">KPV-4827</b></label><label class="pb-co-f"><span>State</span><b>New York</b></label>
<div class="pb-co-sum"><span>Total</span><b>$10.00</b></div><span class="pb-pay a">Apple Pay</span><span class="pb-pay g">Google Pay</span></div></div>`;
    const val = `<div class="pb-scr"><div class="mk-appbar">${svg(I.scan, 'mk-ic')}<strong>Plate check</strong></div>
<div class="pb-val"><div class="pb-val-cam"><span class="pb-val-plate">KPV-4827</span><b></b><b></b><b></b><b></b></div>
<div class="pb-val-res">${status('success', 'Valid pass')}<strong>Annual vehicle permit</strong><span>North lot · Today</span></div></div></div>`;
    const scr = [sign, reg, val];
    const steps = s.steps.map((st, i) => `<li class="pb-st${i === 0 ? ' on' : ''}" data-i="${i}"><span class="pb-st-n" aria-hidden="true">${st.num}</span><h3>${st.h}</h3><p>${st.p}</p><!--mock--><div class="pb-st-mob" aria-hidden="true">${phone(scr[i], 'pb-ph')}</div><!--/mock--></li>`).join('');
    const device = `<!--mock--><div class="pb-story-dev" aria-hidden="true"><div class="pb-rail">${s.steps.map((_, i) => `<i data-i="${i}"></i>`).join('')}</div>
<div class="mk mk-phone pb-big-ph"><div class="mk-phone-screen">${scr.map((x, i) => `<div class="pb-layer${i === 0 ? ' on' : ''}" data-i="${i}">${x}</div>`).join('')}</div></div>
<span class="pb-glow"></span></div><!--/mock-->`;
    return `<section class="sec pb-jr g-forest forest" data-pbstory><div class="in">
<div class="pb-jr-head"><h2>${s.h2}</h2></div>
<div class="pb-story"><ol class="pb-sts">${steps}</ol>${device}</div>
<div class="pb-jr-cta">${demoBtn()}</div>
</div></section>`;
  }

  // 04 A model for different locations: three open pictures (no card box) that move when
  // pointed at: a car parks, the season fills, the camera reads a plate.
  function models(s) {
    const bays = Array.from({ length: 6 }, (_, i) => `<span class="pb-bay${i === 3 ? ' in' : ''}${[0, 2, 5].includes(i) ? ' car' : ''}"></span>`).join('');
    const lot = `<div class="pbv pbv-lot"><div class="pb-bays">${bays}</div><span class="pb-lot-sign">${svg(I.qr)}</span><span class="pb-lot-car">${svg(I.car)}</span></div>`;
    const months = 'JFMAMJJASOND'.split('').map((m, i) => `<span style="--i:${i}"><i></i>${m}</span>`).join('');
    const season = `<div class="pbv pbv-season"><div class="pb-season-card"><span>Annual vehicle permit</span><b>KPV-4827</b></div><div class="pb-months">${months}</div></div>`;
    const cam = `<div class="pbv pbv-cam"><span class="pb-cam-pole">${svg(I.camera)}</span><span class="pb-beam"></span><span class="pb-cam-plate">KPV-4827</span><span class="pb-cam-read">${status('success', 'Plate read')}</span></div>`;
    const vis = [lot, season, cam];
    const cards = s.cards.map((c, i) => `<li class="pb-model pb-model-${i}"><!--mock--><div aria-hidden="true">${vis[i]}</div><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec pb-models g-paper"><div class="in">
<div class="pb-models-head"><h2>${s.h2}</h2>${demoBtn()}</div>
<ul class="pb-model-grid">${cards}</ul>
</div></section>`;
  }

  // 05 Match the validation method to the location: one road winds down the section through
  // three stops. A car drives it as the page scrolls (site.js, data-pbroad draws the road
  // through the stop pins); each stop wakes as the car reaches it.
  function methods(s) {
    const P = [
      ['trailhead', I.qr, `<span class="pb-chip">${svg(I.qr)}Scan to pay</span>`],
      ['entrance-station', I.booth, `<span class="pb-chip">${svg(I.check)}Valid annual pass<b>•••4827</b></span>`],
      ['drive-poster', I.camera, `<span class="pb-chip pb-chip-cam">${svg(I.camera)}Camera plate check<b>Match found</b></span>`],
    ];
    const stops = s.scenarios.map((sc, i) => `<article class="pb-stop pb-stop-${i % 2 ? 'r' : 'l'}" data-i="${i}">
<div class="pb-stop-ph">${picture(P[i][0], { sizes: '(max-width: 900px) 100vw, 40vw' })}<!--mock--><div aria-hidden="true">${P[i][2]}</div><!--/mock--></div>
<span class="pb-pin" aria-hidden="true">${svg(P[i][1])}</span>
<div class="pb-stop-t"><h3>${sc.label}</h3><p>${sc.text}</p></div></article>`).join('');
    return `<section class="sec pb-road-sec g-white" data-pbroad><div class="in">
<div class="pb-road-head"><h2>${s.h2}</h2>${chalk('Follow the car', 'd', 'chalk-road')}</div>
<div class="pb-trip"><svg class="pb-trip-svg" aria-hidden="true" focusable="false"><path class="pb-tr-base"/><path class="pb-tr-dash"/><path class="pb-tr-done"/></svg>
<span class="pb-trip-car" aria-hidden="true">${svg(I.car)}</span>
${stops}
<span class="pb-trip-end" aria-hidden="true">${svg(I.flag)}</span></div>
<div class="pb-road-cta">${demoBtn()}</div>
</div></section>`;
  }

  // 06 Your passes, your rules: the permit settings as a working panel (site.js, data-pbset).
  function rules(s) {
    const panel = `<!--mock--><div class="pb-set" data-pbset>
<div class="pb-set-top"><strong>Annual vehicle permit</strong><span class="mk-chip">Settings</span></div>
<div class="pb-set-row"><span>${svg(I.cars)}Vehicles per pass</span><span class="pb-step-ctl"><button type="button" data-d="-1" aria-label="Fewer vehicles">−</button><b data-v>2</b><button type="button" data-d="1" aria-label="More vehicles">+</button></span></div>
<div class="pb-set-row"><span>${svg(I.swap)}Visitors can update a plate</span>${toggle(true, 'Visitors can update a plate')}</div>
<div class="pb-set-row"><span>${svg(I.doc)}Resident eligibility review</span>${toggle(true, 'Resident eligibility review')}</div>
<div class="pb-set-prev" aria-live="polite"><span class="pb-prev-k">Pass preview</span><p class="pb-prev"><b data-p="v">Up to 2 vehicles</b><b data-p="c">Plate updates on</b><b data-p="e">Review before resident rate</b></p></div>
</div><!--/mock-->`;
    return `<section class="sec pb-rules g-paper"><div class="in pb-rules-grid">
<div class="pb-rules-t"><h2>${s.h2}</h2>${paras(s.paras)}${buttons(s.btns)}</div>
<div class="pb-rules-v">${chalk('Try the settings', 'dr', 'chalk-set', { aim: '.pb-toggle, button[data-d]' })}${panel}</div>
</div></section>`;
  }

  // 07 Identify unpaid vehicles: a lot seen from above. A ranger's scan moves car to car;
  // each paid car gets a green tick, one comes back with no pass and opens its violation
  // record beside the lot, waiting for a decision. The three things staff can do are points.
  function unpaid(s) {
    const cars = [[0, 'ok'], [1, ''], [2, 'ok'], [3, 'ok'], [4, 'miss'], [5, ''], [6, 'ok'], [7, 'ok']];
    const carSvg = '<svg viewBox="0 0 40 70"><rect x="4" y="4" width="32" height="62" rx="10"/><rect class="w" x="9" y="14" width="22" height="12" rx="3"/><rect class="w" x="9" y="46" width="22" height="9" rx="3"/></svg>';
    const lot = `<div class="pb-lot">${cars.map(([i, st]) => `<span class="pb-slot${st ? ' has ' + st : ''}" style="--i:${i}">${st ? `<span class="pb-car-top">${carSvg}</span><span class="pb-badge">${st === 'miss' ? '!' : svg(I.check)}</span>` : ''}</span>`).join('')}<span class="pb-ranger">${svg(I.scan)}</span></div>`;
    const rec = `<div class="pb-viol"><div class="pb-viol-top"><strong>Violation record</strong><span class="mk-chip">Draft</span></div>
<div class="pb-viol-plate">${status('pending', 'No pass found')}<b>•••0482</b></div>
<dl><div><dt>Location</dt><dd>North lot, row C</dd></div><div><dt>Checked</dt><dd>10:42 AM</dd></div></dl>
<div class="pb-ev"><span>${svg(I.photo)}</span><span>${svg(I.photo)}</span><span class="pb-ev-k">Evidence · 2 photos</span></div>
<div class="pb-viol-act"><span class="mk-btn primary">Record violation</span><span class="mk-btn">Follow policy</span></div></div>`;
    const ics = [I.camera, I.bell, I.archive];
    const pts = s.paras.slice(1).map((t, i) => `<li><span class="pb-ck pb-ck-l">${svg(ics[i] || I.check)}</span><p>${t}</p></li>`).join('');
    return `<section class="sec pb-unpaid g-forest forest" data-moment><div class="in pb-unpaid-grid">
<div class="pb-unpaid-t"><h2>${s.h2}</h2><p class="pb-lead">${s.paras[0]}</p><ul class="pb-checks">${pts}</ul>${buttons(s.btns)}</div>
<!--mock--><div class="pb-scene" aria-hidden="true">${lot}${rec}</div><!--/mock-->
</div></section>`;
  }

  // 08 Flexible permit rules: the two-line intro, then the four everyday situations, each
  // with a small live picture of the rule at work (vehicle slots filling, a plate swapped
  // for a rental, a document verified, an unmatched plate sent to review). Pictures move
  // once on entry and again on hover; no card boxes or shadows.
  function exceptions(s) {
    const plate = (t, cls = '') => `<span class="pb-pl ${cls}">${t}</span>`;
    const vis = [
      `<div class="pbx pbx-multi"><div class="pbx-row">${plate('KPV-4827')}<span class="pbx-k">Primary</span></div><div class="pbx-row">${plate('HTR-1190')}<span class="pbx-k">Second</span></div><div class="pbx-row pbx-add"><span class="pb-pl pb-pl-empty">+ Add</span><span class="pbx-k">1 of 3 left</span></div></div>`,
      `<div class="pbx pbx-swap"><span class="pbx-old">${plate('KPV-4827')}</span><span class="pbx-arr">${svg(I.swap)}</span><span class="pbx-new">${plate('RNT-2210')}<span class="pbx-tag">Rental · 7 days</span></span></div>`,
      `<div class="pbx pbx-doc"><span class="pbx-paper"><i></i><i></i><i></i><i class="s"></i></span><span class="pbx-stamp">${svg(I.check)}Verified</span><span class="pbx-kinds"><b>Resident</b><b>Senior</b><b>Veteran</b></span></div>`,
      `<div class="pbx pbx-rev"><span class="pbx-scan">${plate('BKL-77?5')}<i></i></span><span class="pbx-q">Review</span><span class="pbx-opts"><b>Confirm details</b><b>Follow policy</b></span></div>`,
    ];
    const tiles = s.cards.map((c, i) => `<li class="pb-rule"><!--mock--><div class="pb-rule-v" aria-hidden="true">${vis[i] || ''}</div><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec pb-exc g-white"><div class="in">
<div class="pb-exc-head"><h2>${s.h2}</h2><div><p class="pb-lead">${s.paras[0]}</p><p>${s.paras[1] || ''}</p></div></div>
<ul class="pb-rules4" data-moment>${tiles}</ul>
<div class="pb-exc-cta">${demoBtn()}</div>
</div></section>`;
  }

  // 09 From field checks to agency-wide reporting: a lead, then the three people as points;
  // pointing at one lights their part of the picture (data-pbrp). The second paragraph sits
  // lighter below.
  function reporting(s) {
    const a = sentences(s.paras[0]);
    const ph = phone(`<div class="mk-appbar">${svg(I.scan, 'mk-ic')}<strong>Plate check</strong></div>
<div class="pb-rp-res">${status('success', 'Valid pass')}<b>•••4827</b><span>Annual vehicle permit</span><span>North lot · 10:41</span></div>`, 'pb-rp-phone');
    const lots = [['North lot', 82, 3], ['Beach lot B', 64, 7], ['Trailhead', 38, 1], ['Visitor center', 51, 2]];
    const dash = browser(`<div class="pb-rp-dash"><div class="pb-rp-top"><strong>Checks and violations</strong><span class="mk-chip">All parks ▾</span></div>
<div class="pb-rp-rows">${lots.map(([n, w, v], i) => `<div class="pb-rp-row${i === 0 ? ' hit' : ''}"><span>${n}</span><span class="pb-rp-bar"><i style="--w:${w}%"></i></span><span class="pb-rp-v">${v}</span></div>`).join('')}</div>
<div class="pb-rp-fin"><div><span>Permit sales</span><b>$48,210</b></div><div><span>Day passes</span><b>$12,940</b></div><div><span>Transactions</span><b>3,382</b></div></div></div>`, 'pb-rp-browser');
    const dots = [0, 1, 2].map((i) => `<circle r="5"><animateMotion dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".45 0 .55 1"><mpath href="#pb-rp-path"/></animateMotion><animate attributeName="opacity" dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.1;.85;1"/></circle>`).join('');
    const art = `<!--mock--><div class="pb-rp-art" aria-hidden="true">${dash}${ph}
<svg class="pb-rp-svg smil" viewBox="0 0 600 420" preserveAspectRatio="none"><path id="pb-rp-path" d="M130 250 C 170 200, 190 140, 245 118"/>${dots}</svg></div><!--/mock-->`;
    const roles = [[I.user, 'Attendant'], [I.map, 'Supervisor'], [I.coin, 'Finance']];
    const pts = a.slice(1, 4).map((t, i) => `<li data-k="${i}" tabindex="0"><span class="pb-role"><span class="pb-sit-ic">${svg(roles[i][0])}</span><!--mock--><b aria-hidden="true">${roles[i][1]}</b><!--/mock--></span><p>${t}</p></li>`).join('');
    return `<section class="sec pb-rp g-paper" data-pbrp><div class="in">
<div class="pb-rp-grid"><div class="pb-rp-t"><h2>${s.h2}</h2><p class="pb-lead">${a[0]}</p><ul class="pb-roles">${pts}</ul><p class="pb-pull pb-pull-s">${svg(I.link)}${a[4]}</p></div>${art}</div>
<div class="pb-rp-more"><p>${s.paras[1]}</p>${demoBtn()}</div>
</div></section>`;
  }

  // 10 Introduce plate-based permits at your own pace: two ways to start, the agencies named in
  // the text, then implementation as a launch path. Each of the three sentences is a stop on a
  // line that draws in, and each stop shows its own work: the setup list ticks itself (the five
  // things sentence one names), the site review lights equipment, signal and staff, and the
  // map starts with one pin and spreads to the rest.
  function pace(s) {
    const a = sentences(s.paras[0]);
    const b = sentences(s.paras[1]);
    const months = Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
    const ways = [
      [`<div class="pb-way-v pb-way-season">${months}<span>Renewal</span></div>`, a[0]],
      [`<div class="pb-way-v pb-spread">${Array.from({ length: 9 }, (_, i) => `<span class="${[0, 4].includes(i) ? 'first' : ''}" style="--i:${i}"></span>`).join('')}</div>`, a[1]],
    ].map(([v, t]) => `<li class="pb-way"><!--mock--><div aria-hidden="true">${v}</div><!--/mock--><p>${t}</p></li>`).join('');
    const tags = [['ma-dcr', 'Massachusetts DCR', 169, 200], ['babylon', 'Town of Babylon, NY', 198, 200]].map(([f, n, w, h]) => `<li class="pb-ag"><span class="pb-ag-hole"></span><img src="/assets/logos/${f}.webp" width="${w}" height="${h}" alt="" loading="lazy" decoding="async"><span>${n}</span></li>`).join('');
    const items = ['Pass types', 'Eligible vehicles', 'Fee schedules', 'Visitor instructions', 'Validation process'];
    const v1 = `<div class="pbl pbl-setup"><div class="pbl-top"><strong>Program setup</strong><span class="pbl-pct"><i></i></span></div><ul>${items.map((t, i) => `<li style="--i:${i}"><span class="pb-box">${svg(I.check)}</span>${t}</li>`).join('')}</ul></div>`;
    const checks = [[I.camera, 'Equipment'], [I.signal, 'Connectivity'], [I.user, 'Staff roles']];
    const v2 = `<div class="pbl pbl-review">${checks.map(([ic, t], i) => `<div class="pbl-dial" style="--i:${i}"><span class="pbl-ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" pathLength="1"/></svg>${svg(ic)}</span><b>${t}</b><span class="pbl-ok">Reviewed</span></div>`).join('')}</div>`;
    const pins = [[22, 58, 0], [46, 30, 1], [70, 52, 2], [38, 78, 3], [80, 22, 4], [60, 82, 5]];
    const v3 = `<div class="pbl pbl-map"><svg class="pbl-roads" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 64 C 30 60, 50 40, 100 36"/><path d="M30 100 C 40 70, 60 60, 70 0"/></svg>${pins.map(([x, y, i]) => `<span class="pbl-pin${i === 0 ? ' first' : ''}" style="left:${x}%;top:${y}%;--i:${i}">${svg(I.pin)}</span>`).join('')}<span class="pbl-map-k"><b>1</b> location live</span><span class="pbl-map-k2"><b>6</b> locations live</span></div>`;
    const vis = [v1, v2, v3];
    const stops = b.map((t, i) => `<li class="pb-launch-st" style="--i:${i}"><span class="pb-launch-n" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" pathLength="1"/></svg><b>0${i + 1}</b></span><!--mock--><div class="pb-launch-v" aria-hidden="true">${vis[i] || ''}</div><!--/mock--><p>${t}</p></li>`).join('');
    return `<section class="sec pb-pace g-white"><div class="in">
<h2 class="pb-pace-h">${s.h2}</h2>
<ul class="pb-ways" data-moment>${ways}</ul>
<div class="pb-proof"><!--mock--><ul class="pb-ags" aria-hidden="true">${tags}</ul><!--/mock--><p>${a[2]}</p></div>
<ol class="pb-launch" data-moment><span class="pb-launch-line" aria-hidden="true"><i></i></span>${stops}</ol>
<div class="pb-pace-cta">${demoBtn()}</div>
</div></section>`;
  }

  const byN = { '01': hero, '02': cost, '03': journey, '04': models, '05': methods, '06': rules, '07': unpaid, '08': exceptions, '09': reporting, '10': pace };
  return (s, last) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    if (last) return cta(s);
    return null;
  };
}
