// Yodel Wallet (/products/wallet): one renderer per section of the content handoff
// (Yodel_Wallet_Website_Content_and_SEO.pdf, December 2026), loaded into
// src/content/content-v3.txt as page 07.
//
// The page's thread is the credential card: every pass is a card in a visitor's wallet, and each
// kind behaves differently (a dated ticket, a seasonal pass, a punch card of visits, a vehicle
// permit checked by plate). The brief is firm on three points the screens keep visible: payment
// methods are not wallet storage, vehicle permits are validated by plate and never by QR, and the
// moving QR is a sample that cannot be scanned. One sample visitor, Jordan Ellis, holds every pass,
// all issued by the fictitious Town of Harbor Point. Words come from the content document exactly
// as written; names, dates and numbers are fictitious, wrapped in <!--mock--> so
// tools/check-copy.py skips them, and hidden from screen readers. Behaviour lives in site.js
// (data-wl-*); every section reads completely without JavaScript.
import { browser, phone, handheld } from './mocks.mjs';
import { svg, I as CI } from './chatterpillar.mjs';

const I = {
  ...CI,
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/><circle cx="7.5" cy="16" r=".8"/><circle cx="16.5" cy="16" r=".8"/>',
  ticket: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
  wave: '<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M8 11V5a2 2 0 014 0M16 11V5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M3.5 13h17M12 9v11M12 9c-1.5-3-5-4-5-1.5S10 9 12 9zM12 9c1.5-3 5-4 5-1.5S14 9 12 9z"/>',
  family: '<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="7" r="2.5"/><circle cx="12" cy="14" r="2"/><path d="M3.5 20c0-3 2-5 4.5-5M20.5 20c0-3-2-5-4.5-5M8.5 21c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5"/>',
  send: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>',
  closed: '<circle cx="12" cy="12" r="9"/><path d="M5.7 5.7l12.6 12.6"/>',
  sign: '<path d="M12 3v18M5 6h12l2.5 2.5L17 11H5zM19 13H7l-2.5 2.5L7 18h12z"/>',
  scan: '<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16"/>',
  plate: '<rect x="2.5" y="7" width="19" height="10" rx="2"/><path d="M6 12h3M11 12h7"/>',
  cart: '<path d="M3 4h2.5l2.2 11h10.6l2-8H6.6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  msg: '<path d="M4 5h16v11H9l-5 4z"/>',
  museum: '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
  tent: '<path d="M3 20L12 4l9 16zM12 4v16M9 20l3-6 3 6"/>',
  tree: '<path d="M12 3l6 9h-3l4 6H5l4-6H6zM12 18v3"/>',
};

// The sample visitor and the passes they hold.
const V = { name: 'Jordan Ellis', ini: 'JE', org: 'Town of Harbor Point', mail: 'jordan@ellis.example', plate: 'HPT 4419', plate2: 'KMV 2051' };

// A QR-like grid: real finder corners, random data cells. Nonfunctional by construction (the data
// cells encode nothing) and labelled as a sample wherever it appears. site.js reshuffles the cells
// of a data-wl-qr grid to show the code moving.
function qrGrid(seed = 7, cls = '', live = false) {
  let x = seed * 9301 + 49297;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const N = 25, fin = (r, c) => (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
  let cells = '';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!fin(r, c) && rnd() > 0.52) cells += `<rect x="${c}" y="${r}" width="1" height="1"/>`;
  const f = (x0, y0) => `<path d="M${x0} ${y0}h7v7h-7z M${x0 + 1} ${y0 + 1}v5h5v-5z" fill-rule="evenodd"/><rect x="${x0 + 2}" y="${y0 + 2}" width="3" height="3"/>`;
  return `<svg class="wl-qr ${cls}" viewBox="-1 -1 ${N + 2} ${N + 2}"${live ? ' data-wl-qr' : ''}><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/><g fill="currentColor">${f(0, 0)}${f(N - 7, 0)}${f(0, N - 7)}<g class="wl-qr-d">${cells}</g></g></svg>`;
}

// Punch-card dots: `used` of `total` filled.
const dots = (used, total = 10, cls = '') => `<span class="wl-dots ${cls}">${Array.from({ length: total }, (_, i) => `<i${i < used ? ' class="u"' : ''}></i>`).join('')}</span>`;
const plateTag = (p, st = 'NEW YORK') => `<span class="wl-plate"><em>${st}</em><b>${p}</b></span>`;

// The four credential cards, shared by the hero wallet, the card section and the closing band.
const CRED = {
  day: (cls = '') => `<div class="wl-cred wl-cred-day ${cls}"><div class="wl-cred-h">${svg(I.sun)}<span><b>Day ticket</b><em>Harbor Point Beach</em></span></div><div class="wl-cred-row"><span><em>Date</em><b>Sat, Jul 11</b></span><span><em>Entry</em><b>10:00 to 10:30 am</b></span></div><div class="wl-cred-f"><span><em>Admits</em><b>1 adult</b></span>${qrGrid(3, 'wl-qr-s')}</div></div>`,
  season: (cls = '') => `<div class="wl-cred wl-cred-season ${cls}"><div class="wl-cred-h">${svg(I.wave)}<span><b>Seasonal pool pass</b><em>Harbor Point Aquatic Center</em></span></div><div class="wl-cred-row"><span><em>Holder</em><b>${V.name}</b></span><span><em>Valid</em><b>May 23 to Sep 7</b></span></div><div class="wl-cred-f"><span><em>Status</em><b>Active</b></span>${qrGrid(11, 'wl-qr-s')}</div></div>`,
  pack: (cls = '', used = 3) => `<div class="wl-cred wl-cred-pack ${cls}"><div class="wl-cred-h">${svg(I.ticket)}<span><b>10-visit pool pack</b><em>Harbor Point Aquatic Center</em></span></div><div class="wl-cred-row"><span><em>Visits left</em><b class="wl-left">${10 - used} of 10</b></span></div><div class="wl-cred-f">${dots(used)}${qrGrid(19, 'wl-qr-s')}</div></div>`,
  vehicle: (cls = '') => `<div class="wl-cred wl-cred-veh ${cls}"><div class="wl-cred-h">${svg(I.car)}<span><b>Annual vehicle permit</b><em>Harbor Point parks</em></span></div><div class="wl-cred-row"><span><em>Valid</em><b>Jan 1 to Dec 31</b></span><span><em>Vehicles</em><b>2 of 2</b></span></div><div class="wl-cred-f">${plateTag(V.plate)}<span class="wl-byplate">${svg(I.plate)}Checked by plate<br>No code to show</span></div></div>`,
};

export function makeWallet(h) {
  const { buttons, picture, faqSection } = h;
  const outline = (list) => buttons(list.map((b) => ({ ...b, a: { ...b.a, variant: 'outline' } })));
  // "Related links" / "Related link" / "Examples": a small label line from the document.
  const rel = (s) => s.paras.find((p) => /^(Related links?|Examples)$/.test(p));
  const body = (s) => s.paras.filter((p) => !/^(Related links?|Examples)$/.test(p));

  // The visitor's wallet on a phone: three passes stacked as cards, one open in front.
  const walletPhone = (cls = '') => phone(`<div class="wl-w" data-wl-stack><div class="wl-w-top"><span class="wl-av">${V.ini}</span><div><b>Your passes</b><span>${V.org}</span></div></div>
<div class="wl-w-cards">${CRED.day('wl-w-c')}${CRED.season('wl-w-c')}${CRED.pack('wl-w-c')}</div>
<span class="wl-w-add"><i>Add to Apple Wallet</i><i>Add to Google Wallet</i></span></div>`, `wl-w-phone ${cls}`);

  // 01 Hero: paper ground, headline alone on the left; on the right one oversized phone with a
  // day ticket, a seasonal pass and a multi-visit pack. No badges around it.
  function hero(s) {
    return `<section class="wl-hero g-paper" data-enter><div class="in wl-hero-grid">
<div class="wl-hero-copy"><h1>${s.h1}</h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i ? 'outline' : 'primary' } })))}</div>
<!--mock--><div class="wl-hero-stage" aria-hidden="true">${walletPhone('wl-hero-phone')}</div><!--/mock-->
</div></section>`;
  }

  // 02 The challenge: a visitor arriving along the beach boardwalk, with the same pass waiting in
  // the wallet; set against it, the search through an old inbox the brief wants to avoid.
  function challenge(s) {
    const [p0, p1, p2] = s.paras;
    return `<section class="sec wl-ch g-white"><div class="in wl-ch-grid">
<div class="wl-ch-art"><div class="wl-ch-ph">${picture('boardwalk', { sizes: '(max-width: 900px) 100vw, 50vw', alt: 'Boardwalk leading to a public beach' })}</div>
<!--mock--><div class="wl-ch-ov" aria-hidden="true" data-moment><div class="wl-inbox"><span class="wl-inbox-s">${svg(I.search)}beach pass</span><span class="wl-inbox-r"><b>Your order #48213</b><em>Jun 2</em></span><span class="wl-inbox-r"><b>Re: Fwd: tickets</b><em>May 28</em></span><span class="wl-inbox-r"><b>Receipt</b><em>May 27</em></span></div>${CRED.day('wl-ch-cred')}</div><!--/mock--></div>
<div class="wl-ch-t"><h2>${s.h2}</h2><p class="wl-lead">${p0}</p><p>${p1}</p><p class="wl-note">${p2}</p></div>
</div></section>`;
  }

  // 03 Digital delivery: three screens joined by one line: checkout (payment), the delivery
  // message and the wallet (storage). Payment and storage carry separate labels so the two are not
  // confused. A pass travels the line; the step under each screen lights in turn.
  function delivery(s) {
    const [p0, p1] = s.paras;
    const scr = [
      browser(`<div class="wl-co"><div class="wl-co-h"><span class="wl-org">HP</span><b>Harbor Point Passes</b></div><span class="wl-k">Checkout</span><div class="wl-co-l"><span>Seasonal pool pass</span><b>$85.00</b></div><div class="wl-co-l"><span>10-visit pool pack</span><b>$60.00</b></div><div class="wl-co-l wl-co-t"><span>Total</span><b>$145.00</b></div><span class="wl-k">Pay with</span><span class="wl-pay wl-pay-a">Apple Pay</span><span class="wl-pay wl-pay-g">Google Pay</span><span class="wl-pay wl-pay-c">Card</span></div>`, 'wl-d-br'),
      `<div class="wl-msg"><div class="wl-msg-h"><span class="wl-org">HP</span><div><b>${V.org}</b><span>to ${V.mail}</span></div><em>Sample</em></div><b class="wl-msg-s">Your passes are ready</b><p>Hi Jordan, thanks for your purchase. Open your passes any time in Yodel Portal.</p><span class="wl-msg-btn">View passes</span><span class="wl-msg-alt">Sent by email or text, as your agency sets it up</span></div>`,
      phone(`<div class="wl-w wl-w-sm"><div class="wl-w-top"><span class="wl-av">${V.ini}</span><div><b>Your passes</b><span>${V.org}</span></div></div>${CRED.pack('wl-w-c')}<span class="wl-w-add"><i>Add to Apple Wallet</i><i>Add to Google Wallet</i></span></div>`, 'wl-d-phone'),
    ];
    const tags = [['Payment', 'Apple Pay, Google Pay, card'], ['Delivery', 'Email or text'], ['Storage', 'Yodel Wallet, Apple Wallet, Google Wallet']];
    const steps = s.cards.map((c, i) => `<li class="wl-d" data-i="${i}"><!--mock--><div class="wl-d-scr" aria-hidden="true"><span class="wl-d-tag"><b>${tags[i][0]}</b>${tags[i][1]}</span>${scr[i]}</div><!--/mock--><span class="wl-d-row" aria-hidden="true"><span class="wl-d-n">${i + 1}</span>${i < s.cards.length - 1 ? '<i class="wl-d-ln"><b></b></i>' : ''}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec wl-del g-forest forest" id="how-it-works"><div class="in">
<div class="wl-head"><h2>${s.h2}</h2><div><p>${p0}</p><p>${p1}</p></div></div>
<ol class="wl-ds" data-wl-flow>${steps}</ol>
</div></section>`;
  }

  // 04 Credential types: four generous cards, one credential each. The vehicle pass shows a plate
  // and says it is checked by plate; it has no QR.
  function types(s) {
    const k = ['day', 'season', 'pack', 'vehicle'];
    const cards = s.cards.map((c, i) => `<li class="wl-ty wl-ty-${k[i]}" style="--i:${i}"><!--mock--><div class="wl-ty-v" aria-hidden="true">${CRED[k[i]]('wl-ty-cred')}</div><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec wl-types g-paper"><div class="in">
<div class="wl-head wl-head-solo"><h2>${s.h2}</h2></div>
<ul class="wl-tys" data-moment>${cards}</ul>
</div></section>`;
  }

  // 05 Transfer controls: three rules, each with its own state of the transfer screen. Choosing a
  // rule shows that pass type's screen (site.js, data-wl-tr); the three differ on purpose.
  function transfer(s) {
    const [p0, p1] = s.paras;
    const ic = [I.lock, I.gift, I.family];
    const short = ['No transfers', 'Send by link', 'Program limits'];
    const scr = [
      `<div class="wl-tr-s" data-i="0">${CRED.season('wl-tr-cred')}<div class="wl-tr-box wl-tr-off">${svg(I.lock)}<div><b>This pass stays with its holder</b><span>Transfers are turned off for this pass type.</span></div></div><span class="wl-tr-btn off">Transfer pass</span></div>`,
      `<div class="wl-tr-s" data-i="1"><div class="wl-tr-tix"><span class="wl-k">County fair · Aug 14</span>${[['Adult admission', 'You'], ['Adult admission', 'Sam R.'], ['Child admission', 'Not sent']].map(([t, w], j) => `<span class="wl-tr-t${j === 1 ? ' sent' : ''}"><b>${t}</b><em>${w}</em></span>`).join('')}</div><div class="wl-tr-link"><span class="wl-k">Transfer link</span><span class="wl-tr-url">harborpoint.yodel.example/t/8KQ2</span><span class="wl-tr-btn">${svg(I.copy)}Copy link</span></div></div>`,
      `<div class="wl-tr-s" data-i="2"><div class="wl-tr-fam"><span class="wl-k">Family pool pass · Sharing limits</span><div class="wl-tr-m"><span class="wl-av">JE</span><b>${V.name}</b><em>Holder</em></div><div class="wl-tr-m"><span class="wl-av">AE</span><b>Alex Ellis</b><em>Member</em></div><div class="wl-tr-m"><span class="wl-av">RE</span><b>Riley Ellis</b><em>Member</em></div><span class="wl-tr-lim"><b>Members</b>3 of 4</span><span class="wl-tr-lim"><b>Vehicles on parking permit</b>2 of 2</span></div></div>`,
    ];
    const rules = s.cards.map((c, i) => `<li class="wl-rule${i ? '' : ' on'}" data-i="${i}"><button type="button" class="wl-rule-b" aria-pressed="${i ? 'false' : 'true'}"><span class="wl-rule-ic" aria-hidden="true">${svg(ic[i])}</span><span class="wl-rule-t"><!--mock--><em aria-hidden="true">${short[i]}</em><!--/mock--><h3>${c.a.title}</h3></span></button><p>${c.body}</p></li>`).join('');
    return `<section class="sec wl-tr g-white"><div class="in">
<div class="wl-head"><h2>${s.h2}</h2><div><p>${p0}</p><p>${p1}</p></div></div>
<div class="wl-tr-grid" data-wl-tr><ul class="wl-rules">${rules}</ul>
<!--mock--><div class="wl-tr-v" aria-hidden="true">${phone(`<div class="wl-tr-scr"><div class="wl-w-top"><span class="wl-av">${V.ini}</span><div><b>Share or transfer</b><span>${V.org}</span></div></div><div class="wl-tr-stage">${scr.map((x, i) => x.replace('class="wl-tr-s"', `class="wl-tr-s${i ? '' : ' on'}"`)).join('')}</div></div>`, 'wl-tr-phone')}</div><!--/mock--></div>
</div></section>`;
  }

  // 06 Ticket security: a large moving QR (labelled as a nonfunctional sample) beside a screenshot
  // of an earlier code that no longer validates, the transfer route, and the plate check that
  // vehicle permits use instead. No promise of absolute prevention.
  function security(s) {
    const [p0, p1, p2] = body(s);
    const live = `<div class="wl-live"><div class="wl-live-h"><b>Adult admission</b><span>County fair · Aug 14</span></div><div class="wl-live-q">${qrGrid(5, 'wl-qr-l', true)}<svg class="wl-ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><circle class="wl-ring-p" cx="20" cy="20" r="18" pathLength="100"/></svg></div><span class="wl-live-k">${svg(I.repeat)}Code refreshes on screen</span><span class="wl-sample">Sample code · not scannable</span></div>`;
    const shot = `<div class="wl-shot"><span class="wl-shot-k">Screenshot taken earlier</span>${qrGrid(29, 'wl-qr-m')}<span class="wl-shot-x">Code no longer valid</span></div>`;
    return `<section class="sec wl-sec g-forest forest"><div class="in wl-sec-grid">
<div class="wl-sec-t"><h2>${s.h2}</h2><p class="wl-lead">${p0}</p><p>${p1}</p><p>${p2}</p>
<!--mock--><div class="wl-sec-plate" aria-hidden="true">${svg(I.car)}<span><b>Vehicle permits</b>Staff check the plate</span>${plateTag(V.plate)}</div><!--/mock-->
<div class="wl-rel"><p class="wl-rel-k">${rel(s)}</p>${outline(s.btns)}</div></div>
<!--mock--><div class="wl-sec-v" aria-hidden="true" data-wl-live>${phone(live, 'wl-live-phone')}${shot}${handheld(`<div class="wl-hh"><span class="wl-k">Clover Flex · Scan</span><span class="wl-hh-ok">${svg(I.check)}<b>Valid</b></span><span class="wl-hh-l">Adult admission · Aug 14</span></div>`, 'wl-sec-hh')}</div><!--/mock-->
</div></section>`;
  }

  // 07 Repeat visits: a large 10-visit pack at 7 left beside the staff validation screen. Each
  // validation punches one visit and the count in the wallet follows (site.js, data-wl-pack).
  function repeat(s) {
    const [p0, p1] = body(s);
    const cards = s.cards.map((c, i) => `<li class="wl-rp-c"><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    const pass = `<div class="wl-pk"><div class="wl-cred-h">${svg(I.ticket)}<span><b>10-visit pool pack</b><em>Harbor Point Aquatic Center · ${V.name}</em></span></div><div class="wl-pk-n"><b class="wl-left">7</b><span>of 10 visits left</span></div>${dots(3, 10, 'wl-dots-l')}<div class="wl-pk-f"><span><em>Purchased</em><b>Jun 1</b></span><span><em>Sharing</em><b>Up to 2 visits</b></span></div></div>`;
    const staff = handheld(`<div class="wl-hh"><span class="wl-k">Pool entrance · Scan</span><span class="wl-hh-ok">${svg(I.check)}<b>Visit recorded</b></span><span class="wl-hh-l">10-visit pool pack</span><span class="wl-hh-big"><b class="wl-left-after">6</b> visits left</span></div>`, 'wl-rp-hh');
    return `<section class="sec wl-rp g-sky"><div class="in">
<div class="wl-head"><h2>${s.h2}</h2><div><p>${p0}</p><p>${p1}</p></div></div>
<!--mock--><div class="wl-rp-v" aria-hidden="true" data-wl-pack data-used="3"><div class="wl-rp-half wl-rp-vis"><span class="wl-rp-k">In the visitor's wallet</span>${pass}</div><span class="wl-rp-arrow">${svg(I.arrow)}</span><div class="wl-rp-half wl-rp-staff"><span class="wl-rp-k">At the pool entrance</span>${staff}</div></div><!--/mock-->
<ul class="wl-rp-cs">${cards}</ul>
<div class="wl-rel wl-rel-end"><p class="wl-rel-k">${rel(s)}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 08 Vehicle credentials: the visitor's vehicle details screen and the staff plate check, with a
  // divider that says plainly there is no code: the plate is the credential.
  function vehicle(s) {
    const [p0, p1, p2] = body(s);
    const det = phone(`<div class="wl-vd"><div class="wl-w-top"><span class="wl-av">${V.ini}</span><div><b>Annual vehicle permit</b><span>${V.org}</span></div></div><span class="wl-k">Registered vehicles · 2 of 2</span>
<div class="wl-vd-car">${plateTag(V.plate)}<span><b>Subaru Outback</b><em>Gray</em></span></div><div class="wl-vd-car">${plateTag(V.plate2)}<span><b>Honda CR-V</b><em>Blue</em></span></div>
<span class="wl-vd-rule">${svg(I.repeat)}<span><b>Plate changes</b>Allowed by your agency · 1 left this year</span></span><span class="wl-vd-btn">Change a vehicle</span></div>`, 'wl-vd-phone');
    const chk = handheld(`<div class="wl-hh"><span class="wl-k">Plate check · North lot</span>${plateTag(V.plate2)}<span class="wl-hh-ok">${svg(I.check)}<b>Valid permit</b></span><span class="wl-hh-l">Annual vehicle permit · Dec 31</span></div>`, 'wl-vd-hh');
    return `<section class="sec wl-veh g-white"><div class="in wl-veh-grid">
<div class="wl-veh-t"><h2>${s.h2}</h2><p class="wl-lead">${p0}</p><p>${p1}</p><p>${p2}</p><div class="wl-rel"><p class="wl-rel-k">${rel(s)}</p>${outline(s.btns)}</div></div>
<!--mock--><div class="wl-veh-v" aria-hidden="true"><div class="wl-veh-half"><span class="wl-rp-k">Visitor manages vehicles</span>${det}</div><span class="wl-veh-mid"><i></i><b>${svg(I.plate)}The plate is the credential</b><em>No QR code to show</em><i></i></span><div class="wl-veh-half"><span class="wl-rp-k">Staff check the plate</span>${chk}</div></div><!--/mock-->
</div></section>`;
  }

  // 09 Passholder communication: three compact notifications, marked as samples and channel-neutral
  // (the brief asks for channels to be confirmed before publishing).
  function messages(s) {
    const [p0, p1] = body(s);
    const ex = s.paras[s.paras.length - 1];
    const n = [[I.repeat, 'Seasonal pool pass', 'Your pass ends Sep 7. Renew from your wallet to keep swimming next summer.', '9:02 am'], [I.closed, 'Harbor Point Beach', 'The beach is closed today, Jul 11, for a weather advisory.', '6:45 am'], [I.sign, 'Harbor Point parks', 'North lot entrance is closed this weekend. Please use the Shore Road gate.', 'Fri']];
    return `<section class="sec wl-msgs g-paper"><div class="in wl-msgs-grid">
<div class="wl-msgs-t"><h2>${s.h2}</h2><p class="wl-lead">${p0}</p><p>${p1}</p><div class="wl-ex"><p class="wl-rel-k">${rel(s)}</p><p>${ex}</p></div></div>
<!--mock--><div class="wl-ns" aria-hidden="true" data-moment>${n.map(([ic, t, b, tm], i) => `<div class="wl-n" style="--i:${i}"><span class="wl-n-ic">${svg(ic)}</span><div><span class="wl-n-h"><b>${t}</b><em>${tm}</em></span><p>${b}</p></div></div>`).join('')}<span class="wl-sample">Sample messages</span></div><!--/mock-->
</div></section>`;
  }

  // 10 Connected services: a Chatterpillar conversation that looks up a wallet balance, then hands
  // over to customer support. Nothing is bought, transferred or renewed in the chat.
  function connected(s) {
    const [p0, p1] = body(s);
    const chat = `<div class="wl-chat"><div class="wl-chat-h"><span class="wl-chat-ic">${svg(I.chat)}</span><div><b>Chatterpillar</b><span>Harbor Point visitor assistant</span></div></div>
<span class="wl-b wl-b-u">How many visits are left on my pool pack?</span>
<span class="wl-b wl-b-a">Your 10-visit pool pack has <b>7 visits left</b>.</span>
<span class="wl-chat-card">${svg(I.wallet)}<span><b>10-visit pool pack</b><em>Live wallet balance</em></span><b>7 of 10</b></span>
<span class="wl-b wl-b-u">Can someone help me with a refund?</span>
<span class="wl-b wl-b-a">I'll connect you with customer support.</span>
<span class="wl-chat-hand">${svg(I.headset)}Routed to customer support</span></div>`;
    return `<section class="sec wl-cx g-white"><div class="in wl-cx-grid">
<!--mock--><div class="wl-cx-v" aria-hidden="true" data-wl-chat>${phone(chat, 'wl-chat-phone')}</div><!--/mock-->
<div class="wl-cx-t"><h2>${s.h2}</h2><p class="wl-lead">${p0}</p><p>${p1}</p><div class="wl-rel"><p class="wl-rel-k">${rel(s)}</p>${outline(s.btns)}</div></div>
</div></section>`;
  }

  // 11 Operations: the entrance station photograph with the staff scan and a report that keeps
  // purchases and recorded validations apart (recorded use, not total attendance).
  function operations(s) {
    const [p0, p1] = body(s);
    const rep = browser(`<div class="wl-rep"><div class="wl-rep-h"><b>Pool passes · Season to date</b><span class="wl-k">Analytics</span></div>
<div class="wl-rep-k"><span><em>Packs sold</em><b>128</b></span><span><em>Visits recorded</em><b>742</b></span></div>
<div class="wl-rep-bars">${[[38, 64], [30, 92], [26, 118], [20, 140], [14, 176], [0, 152]].map(([a, b], i) => `<span style="--a:${a};--b:${b}"><i class="a"></i><i class="b"></i><em>${['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'][i]}</em></span>`).join('')}</div>
<span class="wl-rep-l"><i class="a"></i>Purchases<i class="b"></i>Recorded validations</span><span class="wl-rep-n">Recorded scans are not a count of total attendance.</span></div>`, 'wl-rep-br');
    return `<section class="sec wl-ops g-paper"><div class="in">
<div class="wl-head"><h2>${s.h2}</h2><div><p>${p0}</p><p>${p1}</p></div></div>
<div class="wl-ops-v"><div class="wl-ops-ph">${picture('entrance-station', { sizes: '(max-width: 900px) 100vw, 45vw', alt: 'Staffed entrance station at a park' })}<!--mock--><div aria-hidden="true">${handheld(`<div class="wl-hh"><span class="wl-k">Entrance · Scan</span><span class="wl-hh-ok">${svg(I.check)}<b>Valid</b></span><span class="wl-hh-l">Seasonal pool pass</span></div>`, 'wl-ops-hh')}</div><!--/mock--></div>
<!--mock--><div class="wl-ops-r" aria-hidden="true" data-moment>${rep}</div><!--/mock--></div>
<div class="wl-rel wl-rel-end"><p class="wl-rel-k">${rel(s)}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 12 Use cases: six photographic cards, each linking to its industry page.
  function places(s) {
    const ph = [['lakeside-wide', 'Lakeside park with walking paths'], ['beach', 'Public beach on a clear day'], ['public-pool', 'Swimmers in a public pool'], ['fair-night', 'County fair at night'], ['museum-gallery', 'Museum gallery with display cases'], ['park-parking', 'Aerial view of a public parking lot']];
    const cards = s.cards.map((c, i) => `<li class="wl-pl" style="--i:${i}"><a href="${c.a.href}" class="wl-pl-a"><div class="wl-pl-ph">${picture(ph[i][0], { sizes: '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw', alt: ph[i][1] })}</div><div class="wl-pl-b"><h3>${c.a.title}<span aria-hidden="true">${svg(I.arrow)}</span></h3><p>${c.body}</p></div></a></li>`).join('');
    return `<section class="sec wl-pls g-white"><div class="in">
<div class="wl-head wl-head-solo"><h2>${s.h2}</h2></div>
<ul class="wl-plg">${cards}</ul>
</div></section>`;
  }

  // 13 Implementation: three steps, spaced wide, on a single line that fills as it scrolls in.
  function implementation(s) {
    const [p0, p1] = s.paras;
    const steps = s.cards.map((c, i) => `<li class="wl-im" style="--i:${i}"><span class="wl-im-n" aria-hidden="true">0${i + 1}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec wl-imp g-paper"><div class="in">
<div class="wl-head"><h2>${s.h2}</h2><div><p>${p0}</p><p>${p1}</p></div></div>
<ol class="wl-ims" data-moment>${steps}</ol>
</div></section>`;
  }

  // 15 Closing: a full-width forest band, one large headline, the three passes fanned quietly on
  // the right; the secondary link stays understated.
  function closing(s) {
    const [b0, b1] = s.btns;
    return `<section class="sec wl-end g-forest forest"><div class="in wl-end-grid">
<div class="wl-end-t"><h2>${s.h2}</h2><p>${s.paras[0]}</p><div class="wl-end-a">${buttons([{ ...b0, a: { ...b0.a, variant: 'primary' } }])}<a class="wl-end-l" href="${b1.a.href}">${b1.text}</a></div></div>
<!--mock--><div class="wl-end-v" aria-hidden="true">${CRED.vehicle('wl-end-c')}${CRED.season('wl-end-c')}${CRED.pack('wl-end-c')}</div><!--/mock-->
</div></section>`;
  }

  const byN = { '01': hero, '02': challenge, '03': delivery, '04': types, '05': transfer, '06': security, '07': repeat, '08': vehicle, '09': messages, '10': connected, '11': operations, '12': places, '13': implementation, '15': closing };
  return (s) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    return null;
  };
}
