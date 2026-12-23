// Mobile Cashier (/products/mobile-cashier): one renderer per section of the content handoff
// (Yodel_Mobile_Cashier_Website_Content_and_SEO.pdf), loaded into src/content/content-v3.txt as
// page 09.
//
// The page's thread is the handheld and its receipt: one device sells, takes the card, prints and
// scans, so the same drawn handheld (a generic portable terminal, never a branded product
// render) carries each section, with a paper receipt feeding from its printer. The brief asks to
// confirm payment methods, so screens say "card" and never claim contactless or mobile wallets;
// sales and add-ons shown are only those the copy names (admission, parking, ride credits, visit
// packs). Words come from the content document exactly as written; prices, names and numbers are
// fictitious, wrapped in <!--mock--> so tools/check-copy.py skips them, and hidden from screen
// readers. Behaviour lives in site.js (data-mc-*); every section reads completely without it.
import { browser, phone, qr } from './mocks.mjs';
import { svg, I as CI } from './chatterpillar.mjs';
import { chalk } from './chalk.mjs';

const I = {
  ...CI,
  card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  receipt: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  scan: '<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/><circle cx="7.5" cy="16" r=".8"/><circle cx="16.5" cy="16" r=".8"/>',
  ticket: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
  terminal: '<rect x="6" y="3" width="12" height="18" rx="2"/><rect x="8.5" y="5.5" width="7" height="5" rx="1"/><path d="M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h.01M15 17h.01"/>',
  scanner: '<path d="M5 4h9l3 6-4 2-2-3H5z"/><path d="M11 12l-1 8h-3l1-8"/>',
  printer: '<path d="M7 9V3h10v6"/><rect x="3.5" y="9" width="17" height="8" rx="1.5"/><path d="M7 14h10v7H7z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
  gate: '<path d="M4 21V8l8-5 8 5v13M9 21v-7h6v7"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  tent: '<path d="M3 20L12 4l9 16zM12 4v16M9 20l3-6 3 6"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10v4M7 10v4M10.5 10v4"/>',
  wifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.7 16a5 5 0 016.6 0"/><circle cx="12" cy="19" r=".8"/>',
  touch: '<path d="M9 11V5.5a1.5 1.5 0 013 0V11M12 10.5V9a1.5 1.5 0 013 0v2M15 10.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-1a6 6 0 01-5.2-3L4 14.5a1.5 1.5 0 012.5-1.6L9 15"/>',
  cam: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 6 1.8 6 5.5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 00-5.2 5.2L4 17l3 3 5.3-5.3a4 4 0 005.2-5.2l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  graduate: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
};

// One sale, followed through the page: a family at the East gate of Harbor Point Park.
const SALE = [['Adult day admission', 2, 12], ['Child day admission', 1, 6], ['Vehicle parking', 1, 10]];
const money = (n) => '$' + n.toFixed(2);
const TOTAL = SALE.reduce((a, [, q, p]) => a + q * p, 0);

// The handheld: printer and camera at the top, touchscreen, chin with the card reader. A receipt
// feeds from the printer when the device has `paper`. Generic hardware, no maker's marks.
export const dev = (screen, cls = '', paper = '') => `<div class="mc-dev ${cls}">${paper ? `<div class="mc-paper">${paper}</div>` : ''}<span class="mc-dev-top"><i class="mc-dev-slot"></i><i class="mc-dev-cam"></i></span><div class="mc-dev-scr">${screen}</div><span class="mc-dev-chin"><i class="mc-dev-key"></i></span><span class="mc-dev-reader"></span></div>`;
const bar = (t, sub = 'East gate') => `<div class="mc-bar"><b>${t}</b><span>${svg(I.pin)}${sub}</span></div>`;
const receipt = () => `<b>HARBOR POINT PARK</b><span>East gate · Cashier M. Reyes</span><i></i>${SALE.map(([t, q, p]) => `<span class="mc-pl"><em>${q} × ${t}</em><em>${money(q * p)}</em></span>`).join('')}<i></i><span class="mc-pl mc-pl-t"><em>Total</em><em>${money(TOTAL)}</em></span><span>Card · Approved</span>`;

// Screens, each a real step of an on-site sale.
const S = {
  sell: () => `${bar('Sell tickets')}<div class="mc-items">${SALE.map(([t, q, p], i) => `<div class="mc-it${i === 2 ? ' mc-it-add' : ''}"><span><b>${t}</b><em>${money(p)}</em></span><span class="mc-qty"><i>−</i><b>${q}</b><i>+</i></span></div>`).join('')}</div><div class="mc-tot"><span>Total</span><b>${money(TOTAL)}</b></div><span class="mc-go">Charge ${money(TOTAL)}</span>`,
  pay: () => `${bar('Payment')}<div class="mc-pay"><span class="mc-pay-amt">${money(TOTAL)}</span><span class="mc-pay-ic">${svg(I.card)}</span><b>Present card to pay</b><em>Card reader below the screen</em></div>`,
  done: () => `${bar('Sale complete')}<div class="mc-done"><span class="mc-ok">${svg(I.check)}</span><b>Paid ${money(TOTAL)}</b><em>3 tickets issued · Receipt printing</em></div><div class="mc-issued"><span>${svg(I.ticket)}2 × Adult day admission</span><span>${svg(I.ticket)}1 × Child day admission</span><span>${svg(I.car)}Parking · HPT 4419</span></div>`,
  scan: () => `${bar('Validate')}<div class="mc-vf"><span class="mc-vf-q">${qr('mc-q')}</span><i class="mc-vf-l"></i></div><div class="mc-res"><span class="mc-ok">${svg(I.check)}</span><span><b>Valid</b><em>Adult day admission · bought online</em></span></div>`,
  plate: () => `${bar('Plate check', 'Beach lot')}<div class="mc-plate-v"><span class="mc-plate"><em>NEW YORK</em><b>HPT 4419</b></span></div><div class="mc-res"><span class="mc-ok">${svg(I.check)}</span><span><b>Valid vehicle pass</b><em>Day parking · until 8:00 pm</em></span></div>`,
  report: () => `${bar('Today')}<div class="mc-rep"><span><em>Sold on site</em><b>214</b></span><span><em>Scans</em><b>388</b></span></div><div class="mc-spark">${[30, 42, 55, 80, 96, 70, 64, 50].map((h) => `<i style="--h:${h}"></i>`).join('')}</div><em class="mc-rep-n">Sales and validations, by hour</em>`,
};

export function makeCashier(h) {
  const { buttons, picture, faqSection } = h;
  const outline = (list) => buttons(list.map((b) => ({ ...b, a: { ...b.a, variant: 'outline' } })));

  // 01 Hero: headline alone on the left; on the right the handheld in front of a park entrance
  // photograph. It sells, takes the card and prints, on a slow loop (site.js, data-mc-hero).
  function hero(s) {
    const scr = `<div class="mc-stack">${['sell', 'pay', 'done'].map((k, i) => `<div class="mc-st${i ? '' : ' on'}" data-i="${i}">${S[k]()}</div>`).join('')}</div>`;
    return `<section class="mc-hero g-paper" data-enter><div class="in mc-hero-grid">
<div class="mc-hero-copy"><h1>${s.h1}</h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i ? 'outline' : 'primary' } })))}</div>
<div class="mc-hero-art"><div class="mc-hero-ph">${picture('mc-fee-booth', { eager: true, sizes: '(max-width: 900px) 100vw, 50vw', alt: 'Entrance fee booth under a canopy at a park entrance' })}</div>
<!--mock--><div class="mc-hero-dev" aria-hidden="true" data-mc-hero data-s="0">${dev(scr, 'mc-dev-hero', receipt())}</div><!--/mock--></div>
</div></section>`;
  }

  // 02 The challenge: a large photograph of a staffed entrance station and a generous text column.
  function challenge(s) {
    const [p0, p1, p2, p3] = s.paras;
    return `<section class="sec mc-ch g-white"><div class="in mc-ch-grid">
<div class="mc-ch-ph">${picture('entrance-station', { sizes: '(max-width: 900px) 100vw, 55vw', alt: 'Staffed entrance station at a park' })}</div>
<div class="mc-ch-t"><h2>${s.h2}</h2><p class="mc-lead">${p0}</p><p>${p1}</p><p class="mc-strong">${p2}</p><p>${p3}</p></div>
</div></section>`;
  }

  // 03 Features: six spacious blocks, each with a close-up of the screen that does the job.
  function features(s) {
    const close = [
      `<div class="mc-cu mc-cu-list">${SALE.slice(0, 2).map(([t, , p]) => `<span><b>${t}</b><em>${money(p)}</em></span>`).join('')}<span><b>Annual pass</b><em>$60.00</em></span></div>`,
      `<div class="mc-cu mc-cu-pay"><b>${money(TOTAL)}</b><span>${svg(I.card)}Present card to pay</span></div>`,
      `<div class="mc-cu mc-cu-scan">${qr('mc-q-s')}<span class="mc-res-s">${svg(I.check)}Valid</span></div>`,
      `<div class="mc-cu mc-cu-plate"><span class="mc-plate"><em>NEW YORK</em><b>HPT 4419</b></span><span class="mc-res-s">${svg(I.check)}Valid vehicle pass</span></div>`,
      `<div class="mc-cu mc-cu-rc"><div class="mc-rc-paper"><b>HARBOR POINT PARK</b><i></i><i></i><i class="s"></i><span>Total ${money(TOTAL)}</span></div></div>`,
      `<div class="mc-cu mc-cu-map">${[['East gate', 18, 30], ['Beach lot', 62, 22], ['Pool desk', 40, 66]].map(([t, x, y]) => `<span style="left:${x}%;top:${y}%">${svg(I.pin)}${t}</span>`).join('')}</div>`,
    ];
    const ic = [I.ticket, I.card, I.scan, I.car, I.receipt, I.pin];
    const cards = s.cards.map((c, i) => `<li class="mc-ft" style="--i:${i}"><!--mock--><div class="mc-ft-v" aria-hidden="true">${close[i]}</div><!--/mock--><div class="mc-ft-b"><span class="mc-ft-ic" aria-hidden="true">${svg(ic[i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></div></li>`).join('');
    return `<section class="sec mc-fts g-paper"><div class="in">
<div class="mc-head mc-head-solo"><h2>${s.h2}</h2></div>
<ul class="mc-ftg" data-moment>${cards}</ul>
</div></section>`;
  }

  // 04 Walkthrough: five handhelds in a row, one per step. Payment and validation are drawn
  // larger and ringed; the light walks the steps (site.js, data-mc-walk). Stacks on phones.
  function walkthrough(s) {
    const k = ['sell', 'pay', 'done', 'scan', 'report'];
    const steps = s.cards.map((c, i) => `<li class="mc-w${i === 1 || i === 3 ? ' mc-w-key' : ''}" data-i="${i}"><span class="mc-w-n" aria-hidden="true">0${i + 1}</span><!--mock--><div class="mc-w-v" aria-hidden="true">${dev(S[k[i]](), 'mc-dev-sm')}</div><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec mc-walk g-forest forest" id="how-it-works"><div class="in">
<div class="mc-head"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<ol class="mc-ws" data-mc-walk>${steps}</ol>
</div></section>`;
  }

  // 05 Hardware: the handheld drawn large in the middle of a clean ground, its six components
  // called out around it with leader lines (the callout words are the document's list).
  function hardware(s) {
    const [p0, p1, p2] = s.paras;
    const ic = [I.card, I.touch, I.cam, I.printer, I.battery, I.wifi];
    const side = [1, 0, 0, 0, 1, 1]; // 0 left, 1 right
    const pos = ['mc-co-pay', 'mc-co-touch', 'mc-co-cam', 'mc-co-print', 'mc-co-bat', 'mc-co-net'];
    const call = (i) => `<li class="mc-co ${pos[i]}" style="--i:${i}"><span class="mc-co-ic" aria-hidden="true">${svg(ic[i])}</span><span class="mc-co-t">${s.marks[i]}</span><i class="mc-co-ln" aria-hidden="true"></i></li>`;
    const order = [3, 2, 1, 5, 4, 0];
    // The device takes a sample charge when clicked (site.js, data-mc-charge): the screen moves to
    // payment, then to the completed sale, and the admission ticket prints out of the top.
    const scr = `<div class="mc-stack">${['sell', 'pay', 'done'].map((k, i) => `<div class="mc-st${i ? '' : ' on'}" data-i="${i}">${S[k]()}</div>`).join('')}</div>`;
    const ticket = `<b>HARBOR POINT PARK</b><span>Admission ticket · East gate</span><i></i>${SALE.slice(0, 2).map(([t, q]) => `<span class="mc-pl"><em>${q} × ${t}</em></span>`).join('')}<span class="mc-tk-q">${qr('mc-tk-qr')}</span><span class="mc-tk-v">Valid today · Scan at entry</span><i></i><span class="mc-pl mc-pl-t"><em>Paid by card</em><em>${money(TOTAL)}</em></span>`;
    return `<section class="sec mc-hw g-white"><div class="in">
<div class="mc-head"><h2>${s.h2}</h2><div><p class="mc-lead">${p0}</p><p>${p1}</p></div></div>
<div class="mc-hw-stage" data-moment><ul class="mc-cos mc-cos-l">${order.filter((i) => !side[i]).map(call).join('')}</ul>
<div class="mc-hw-dev" role="button" tabindex="0" aria-label="Make a sample charge on the handheld" data-mc-charge data-s="0"><!--mock--><div aria-hidden="true">${dev(scr, 'mc-dev-xl', ticket)}</div><!--/mock-->${chalk('Click to make your first charge', 'ur', 'chalk-hw', { aim: '.mc-pay' })}</div>
<ul class="mc-cos mc-cos-r">${order.filter((i) => side[i]).map(call).join('')}</ul></div>
<p class="mc-hw-foot">${p2}</p>
</div></section>`;
  }

  // 06 Connected: online checkout on one side, the handheld on the other, both feeding one Yodel
  // platform in the middle (its four parts are the document's own list).
  function connected(s) {
    const [p0, p1, p2] = s.paras;
    const [on, off, plat] = s.cards;
    const parts = plat.body.split(' | ');
    const online = phone(`<div class="mc-oc">${bar('Harbor Point Park', 'Online')}<span class="mc-oc-it"><b>Adult day admission</b><em>2 × $12.00</em></span><span class="mc-oc-it"><b>Vehicle parking</b><em>1 × $10.00</em></span><span class="mc-go">Pay $34.00</span></div>`, 'mc-cx-phone');
    return `<section class="sec mc-cx g-sky"><div class="in">
<div class="mc-head"><h2>${s.h2}</h2><div><p class="mc-lead">${p0}</p><p>${p1}</p></div></div>
<div class="mc-cx-map" data-moment>
<div class="mc-cx-side"><!--mock--><div class="mc-cx-v" aria-hidden="true">${online}</div><!--/mock--><h3>${on.a.title}</h3><p>${on.body}</p></div>
<div class="mc-cx-hub"><!--mock--><svg class="mc-cx-lines" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 H400"/><circle class="p1" r="5" cy="60"/><circle class="p2" r="5" cy="60"/></svg><!--/mock--><div class="mc-cx-core"><span class="mc-cx-logo" aria-hidden="true">${svg(I.bolt)}</span><h3>${plat.a.title}</h3><ul>${parts.map((p) => `<li>${p}</li>`).join('')}</ul></div></div>
<div class="mc-cx-side"><!--mock--><div class="mc-cx-v" aria-hidden="true">${dev(S.done(), 'mc-dev-md')}</div><!--/mock--><h3>${off.a.title}</h3><p>${off.body}</p></div>
</div>
<div class="mc-cx-foot"><p>${p2}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 07 Busy days: a wide fair photograph with the extra gates pinned on it, then four use cases.
  function busy(s) {
    const [p0, p1, p2] = s.paras;
    const ic = [I.sun, I.gate, I.people, I.tent];
    const pins = [['Main gate', 'Permanent booth', 22, 58], ['North gate', 'Handheld · weekends', 58, 40], ['Parking field', 'Handheld · peak days', 80, 70]];
    const cards = s.cards.map((c, i) => `<li class="mc-bz" style="--i:${i}"><span class="mc-bz-ic" aria-hidden="true">${svg(ic[i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec mc-busy g-white"><div class="in">
<div class="mc-head"><h2>${s.h2}</h2><div><p class="mc-lead">${p0}</p><p>${p1}</p></div></div>
<div class="mc-bz-ph">${picture('fair-night', { sizes: '100vw', alt: 'Fairground with rides and stalls lit up at night' })}<!--mock--><div class="mc-bz-pins" aria-hidden="true" data-moment>${pins.map(([t, d, x, y], i) => `<span class="mc-pin" style="left:${x}%;top:${y}%;--i:${i}"><i></i><b>${t}</b><em>${d}</em></span>`).join('')}</div><!--/mock--></div>
<div class="mc-bz-row"><p class="mc-strong">${p2}</p><ul class="mc-bzs">${cards}</ul></div>
</div></section>`;
  }

  // 08 Buy more: one large sale on the handheld: admission with parking and ride credits added.
  // Choosing a product card adds its line (site.js, data-mc-cart); only products the copy names.
  function addons(s) {
    const [p0, p1, p2] = s.paras;
    const lines = [['Adult day admission', '2 × $12.00', 24], ['Vehicle parking', 'Plate HPT 4419', 10], ['Ride credits', '20 credits', 20], ['10-visit pool pack', '$60.00', 60]];
    const scr = `${bar('Sell tickets', 'Fair main gate')}<div class="mc-cart">${lines.map(([t, d, p], i) => `<div class="mc-cl${i === 3 ? ' off' : ''}" data-i="${i}"><span><b>${t}</b><em>${d}</em></span><b>${money(p)}</b></div>`).join('')}</div><div class="mc-tot"><span>Total</span><b data-mc-total>${money(54)}</b></div><span class="mc-go">Charge</span>`;
    const ic = [I.ticket, I.car, I.star, I.repeat];
    const cards = s.cards.map((c, i) => `<li class="mc-ad${i < 3 ? ' on' : ''}" data-i="${i}"><button type="button" class="mc-ad-b" aria-pressed="${i < 3 ? 'true' : 'false'}"><span class="mc-ad-ic" aria-hidden="true">${svg(ic[i])}</span><h3>${c.a.title}</h3></button><p>${c.body}</p></li>`).join('');
    return `<section class="sec mc-add g-paper"><div class="in mc-add-grid">
<div class="mc-add-t"><h2>${s.h2}</h2><p class="mc-lead">${p0}</p><p>${p1}</p><p>${p2}</p><ul class="mc-ads" data-mc-cart>${cards}</ul></div>
<!--mock--><div class="mc-add-v" aria-hidden="true">${dev(scr, 'mc-dev-lg')}</div><!--/mock-->
</div></section>`;
  }

  // 09 Equipment: before and after, drawn. Four separate pieces joined by cables on the left; one
  // handheld on the right. The illustration carries the point; the note says it is illustrative.
  function equipment(s) {
    const [p0, p1, note, p3] = s.paras;
    const [conv, yc] = s.cards;
    const kit = conv.body.split(' | ');
    const kic = [I.monitor, I.terminal, I.scanner, I.printer];
    return `<section class="sec mc-eq g-white"><div class="in">
<div class="mc-head"><h2>${s.h2}</h2><div><p>${p0}</p><p class="mc-strong">${p1}</p></div></div>
<div class="mc-eq-cmp" data-moment>
<div class="mc-eq-a"><h3>${conv.a.title}</h3><div class="mc-eq-kit"><!--mock--><svg class="mc-eq-cables" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><path d="M50 50 C 100 90, 100 110, 150 150"/><path d="M150 50 C 100 90, 100 110, 50 150"/><path d="M50 50 H150"/><path d="M50 150 H150"/></svg><!--/mock-->${kit.map((k, i) => `<span class="mc-eq-it"><span aria-hidden="true">${svg(kic[i])}</span>${k}</span>`).join('')}</div></div>
<span class="mc-eq-arrow" aria-hidden="true">${svg(I.arrow)}</span>
<div class="mc-eq-b"><h3>${yc.a.title}</h3><!--mock--><div class="mc-eq-dev" aria-hidden="true">${dev(S.sell(), 'mc-dev-md')}</div><!--/mock--><p>${yc.body}</p></div>
</div>
<div class="mc-eq-foot"><p class="mc-note">${note}</p><p>${p3}</p></div>
</div></section>`;
  }

  // 10 Reporting: a full-width dashboard of on-site sales by location and validations by hour,
  // labelled as a sample, then the four capabilities.
  function reporting(s) {
    const [p0, p1, p2] = s.paras;
    const loc = [['East gate', 82, '$4,920'], ['Beach lot', 64, '$3,840'], ['Pool desk', 41, '$2,460'], ['Fair main gate', 28, '$1,680']];
    const hrs = [12, 28, 46, 62, 74, 70, 58, 44, 30, 18];
    const dash = browser(`<div class="mc-db"><div class="mc-db-h"><b>On-site sales</b><span class="mc-db-f">${svg(I.cal || I.clock)}Last 7 days</span><span class="mc-db-f">All locations</span><span class="mc-db-s">Sample data</span></div>
<div class="mc-db-k"><span><em>On-site sales</em><b>$12,900</b></span><span><em>Tickets sold</em><b>1,075</b></span><span><em>Validations recorded</em><b>3,412</b></span><span><em>Online share of sales</em><b>58%</b></span></div>
<div class="mc-db-g"><div class="mc-db-c"><span class="mc-k">Sales by location</span>${loc.map(([t, w, v]) => `<span class="mc-db-r"><em>${t}</em><i style="--w:${w}"></i><b>${v}</b></span>`).join('')}</div>
<div class="mc-db-c"><span class="mc-k">Validations by hour</span><div class="mc-db-bars">${hrs.map((v, i) => `<i style="--v:${v}"><em>${i + 8}</em></i>`).join('')}</div></div></div></div>`, 'mc-db-br');
    const cards = s.cards.map((c) => `<li class="mc-rp"><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec mc-rep-sec g-paper"><div class="in">
<div class="mc-head"><h2>${s.h2}</h2><div><p class="mc-lead">${p0}</p><p>${p1}</p></div></div>
<!--mock--><div class="mc-db-v" aria-hidden="true" data-moment>${dash}</div><!--/mock-->
<ul class="mc-rps">${cards}</ul>
<div class="mc-rep-foot"><p>${p2}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 11 Places: six destination photographs, each linking to its industry page.
  function places(s) {
    const ph = [['lakeside-wide', 'Lakeside park with walking paths'], ['beach', 'Public beach on a clear day'], ['festival-people', 'Visitors at an outdoor event'], ['outdoor-pool', 'Outdoor public swimming pool'], ['museum-gallery', 'Museum gallery with display cases'], ['park-parking', 'Aerial view of a public parking lot']];
    const cards = s.cards.map((c, i) => `<li class="mc-plc"><a href="${c.a.href}" class="mc-pl-a"><div class="mc-pl-ph">${picture(ph[i][0], { sizes: '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw', alt: ph[i][1] })}</div><div class="mc-pl-b"><h3>${c.a.title}<span aria-hidden="true">${svg(I.arrow)}</span></h3><p>${c.body}</p></div></a></li>`).join('');
    return `<section class="sec mc-pls g-white"><div class="in">
<div class="mc-head mc-head-solo"><h2>${s.h2}</h2></div>
<ul class="mc-plg">${cards}</ul>
</div></section>`;
  }

  // 12 Evidence: the tunnel toll gate photograph with the 25% figure set large on it.
  function evidence(s) {
    const [org, p0, p1, p2, big, cap, src] = s.paras;
    return `<section class="sec mc-ev g-paper"><div class="in">
<div class="mc-head mc-head-solo"><h2>${s.h2}</h2></div>
<div class="mc-ev-grid"><div class="mc-ev-ph">${picture('mc-tunnel', { sizes: '(max-width: 900px) 100vw, 55vw', alt: 'Toll gate at the entrance to a single-lane mountain tunnel' })}<div class="mc-ev-stat"><b>${big}</b><span>${cap}</span></div></div>
<div class="mc-ev-t"><p class="mc-ev-org">${org}</p><p>${p0}</p><p>${p1}</p><p>${p2}</p><p class="mc-note">${src}</p>${buttons(s.btns.map((b) => ({ ...b, a: { ...b.a, variant: 'primary' } })))}</div></div>
</div></section>`;
  }

  // 13 Implementation: four steps on a line, each with a simple drawn mark.
  function implementation(s) {
    const [p0, p1, p2] = s.paras;
    const ic = [I.flag, I.ticket, I.wrench, I.graduate];
    const steps = s.cards.map((c, i) => `<li class="mc-im" style="--i:${i}"><span class="mc-im-ic" aria-hidden="true">${svg(ic[i])}<i>0${i + 1}</i></span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec mc-imp g-white"><div class="in">
<div class="mc-head"><h2>${s.h2}</h2><div><p class="mc-lead">${p0}</p><p>${p1}</p></div></div>
<ol class="mc-ims" data-moment>${steps}</ol>
<p class="mc-imp-foot">${p2}</p>
</div></section>`;
  }

  // 14 Outcomes: four large editorial blocks on forest, the counter between visitors and staff.
  function outcomes(s) {
    const cards = s.cards.map((c, i) => `<li class="mc-o" style="--i:${i}"><span class="mc-o-k" aria-hidden="true">0${i + 1}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec mc-out g-forest forest"><div class="in">
<div class="mc-head mc-head-solo"><h2>${s.h2}</h2></div>
<ul class="mc-os" data-moment>${cards}</ul>
</div></section>`;
  }

  // 16 Closing: Yodel green, large type, yellow primary action, the handheld large on the right.
  function closing(s) {
    const [b0, b1] = s.btns;
    return `<section class="sec mc-end g-forest forest"><div class="in mc-end-grid">
<div class="mc-end-t"><h2>${s.h2}</h2><p>${s.paras[0]}</p><div class="mc-end-a">${buttons([{ ...b0, a: { ...b0.a, variant: 'primary' } }])}<a class="mc-end-l" href="${b1.a.href}">${b1.text}</a></div></div>
<!--mock--><div class="mc-end-v" aria-hidden="true">${dev(S.done(), 'mc-dev-end', receipt())}</div><!--/mock-->
</div></section>`;
  }

  const byN = { '01': hero, '02': challenge, '03': features, '04': walkthrough, '05': hardware, '06': connected, '07': busy, '08': addons, '09': equipment, '10': reporting, '11': places, '12': evidence, '13': implementation, '14': outcomes, '16': closing };
  return (s) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    return null;
  };
}
