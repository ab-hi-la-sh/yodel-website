// Yodel Ticketing feature, event page and solution pages (pages 30–38), from the December 2026
// content documents (Yodel_Ticketing_*_Website_Content_and_SEO.pdf).
//
// Every page is built from the same small kit, arranged differently per page (PLAN, below):
//   hero     a photograph or a stage, with one product moment beside the headline
//   split    copy beside a visual (either side)
//   edit     an editorial photograph with the first paragraph set large
//   band     a full-bleed photograph with the copy on a card and a device on top
//   stack    heading and intro side by side, the visual full width beneath
//   faq      intro beside an accordion (questions are the document's own lines)
//   final    the closing call to action
//
// Visuals are drawn in HTML and CSS with sample data. They sit inside <!--mock--> and are hidden
// from screen readers; the only controls are real ones (theme swatches, cart extras, the paid or
// free switch, the credential groups, the connectivity switch, the accordion). Each page has one
// or two motion graphics that run as the section comes into view ([data-moment]) and stand still
// for reduced motion. Copy comes word for word from the content file; nothing is added.

import { svg, qr, THEMES, eventPage, eventPhone } from './tix.mjs';
import { chalk } from './chalk.mjs';

const mock = (html) => `<!--mock--><div class="tp-mock" aria-hidden="true">${html}</div><!--/mock-->`;
const QUESTION = /^(Can|Do|Does|Is|Are|What|How|Will|Should)\b[^?]*\?\s/;

// More kinds of event for the examples (fictional names, labelled as illustrative).
const T = Object.fromEntries(THEMES.map((t) => [t.key, t]));
Object.assign(T, {
  fair: { key: 'fair', label: 'fair', name: 'Harvest County Fair', date: 'Aug 8–11', place: 'County Fairgrounds', tickets: [['Adult admission', '$15'], ['Ride credits × 20', '$25'], ['Parking', '$10']], glyph: 'HC' },
  concert: { key: 'concert', label: 'concert', name: 'The Night Owls Live', date: 'Oct 18 · Doors 7 pm', place: 'Harbor Hall', tickets: [['General admission', '$42'], ['Premium', '$95'], ['Parking', '$15']], glyph: 'NO' },
  sport: { key: 'sport', label: 'sporting event', name: 'Riverside Cup Final', date: 'May 30 · 1 pm', place: 'Riverside Fields', tickets: [['Adult', '$18'], ['Youth', '$8'], ['Parking', '$10']], glyph: 'RC' },
  community: { key: 'community', label: 'community event', name: 'Maple Street Block Party', date: 'Jun 21 · Noon', place: 'Maple Street', tickets: [['Fundraiser admission', '$12'], ['Free reservation', '$0'], ['Under 12', '$0']], glyph: 'MS' },
});
const ILLUS = ''; // the "Illustrative example" label was removed at the client's request (2026-12-10)

// ------------------------------------------------------------------------------------- visuals
const V = {
  // One event page with its phone checkout.
  page: (k) => `<div class="tp-pagepair">${eventPage(T[k])}${eventPhone(T[k])}${ILLUS}</div>`,

  // A digital ticket in Yodel Wallet; the code moves (two codes crossfade) to show it is live.
  wallet: (k, type, cls = '') => {
    const t = T[k];
    return `<div class="tp-wal ${cls}" data-theme="${k}"><div class="tp-wal-in">
<span class="tp-wal-top"><span class="tx-ep-logo">${t.glyph}</span>Yodel Wallet</span>
<span class="tp-wal-art"><small>${t.date}</small><strong>${t.name}</strong></span>
<span class="tp-wal-type">${type || t.tickets[0][0]}<em>Active</em></span>
<span class="tp-wal-qr">${qr(17, 11)}${qr(61, 11)}</span>
<span class="tp-wal-foot"><span>${svg('ticket')}1 of 2</span><span>Transfer</span></span>
</div></div>`;
  },

  // Staff phone validating tickets: a beam sweeps, the result lands.
  scanner: (type = 'General admission', cls = '') => `<div class="tx-vph tp-scanner ${cls}"><div class="tx-vph-in"><span class="tx-vph-h">${svg('scan')}Scan tickets</span><span class="tp-sc-qr">${qr(29, 9)}<span class="tx-beam"></span></span><span class="tx-vph-res">${svg('check')}<b>Valid</b><small>${type}</small></span></div></div>`,

  // Clover Flex at an attended sales point; the receipt prints as the section comes in.
  flex: (where = 'Main entrance', line = 'General admission × 2', amt = '$90.00') => `<div class="tx-flex tp-flex"><div class="tx-flex-scr"><span class="tx-flex-h">Box office · ${where}</span><span class="tx-flex-amt">${amt}</span><span class="tx-flex-li">${line}</span><span class="tx-flex-tap">${svg('card')}Tap, insert or swipe</span><span class="tx-flex-ok">${svg('check')}Approved</span></div><span class="tx-flex-pad"></span><span class="tp-receipt"><i></i><i></i><i></i></span></div>`,

  // Sales against recorded scans (demo data), bars rising on view.
  report: (title, rows, kpis) => {
    const max = Math.max(...rows.map((r) => r[1]));
    const bars = rows.map(([d, a, b], i) => `<li style="--i:${i}"><span class="tx-b tx-b-s" style="--h:${a / max}"></span><span class="tx-b tx-b-v" style="--h:${b / max}"></span><small>${d}</small></li>`).join('');
    return `<div class="tp-rep"><span class="tp-rep-h">${svg('chart')}${title}<span class="tx-demo">Demo data</span></span>
<div class="tp-rep-k">${kpis.map(([k, v]) => `<span><small>${k}</small><b>${v}</b></span>`).join('')}</div>
<ol class="tx-bars tp-bars">${bars}</ol><span class="tp-rep-l"><i class="s"></i>Tickets sold<i class="v"></i>Tickets scanned</span></div>`;
  },

  // Chatterpillar answering a visitor question (it types, then answers).
  chat: (q, a) => `<div class="tp-chat"><span class="tp-chat-h"><i></i>Visitor help</span><span class="tp-chat-q">${q}</span><span class="tp-chat-dots"><i></i><i></i><i></i></span><span class="tp-chat-a">${a}</span></div>`,

  // Eligibility review (synthetic): a document, a decision.
  review: () => `<div class="tp-rev"><span class="tp-rev-h">${svg('id')}Eligibility review</span><span class="tp-rev-doc"><i></i><i></i><i></i><i></i></span><span class="tp-rev-row"><b>Resident admission</b><small>Proof of address · uploaded</small></span><span class="tp-rev-ok">${svg('check')}Approved by staff</span></div>`,

  // A transfer: the ticket leaves one Wallet and arrives in another.
  transfer: () => `<div class="tp-xfer">
<div class="tp-xf-ph tp-xf-a"><span class="tp-xf-h">Your tickets</span><span class="tp-xf-t" data-theme="festival"><b>General admission</b><small>Riverside Sound Festival</small></span><span class="tp-xf-t tp-xf-go" data-theme="festival"><b>General admission</b><small>Riverside Sound Festival</small></span><span class="tp-xf-btn">Transfer link sent</span></div>
<span class="tp-xf-path"><i></i><i></i><i></i></span>
<div class="tp-xf-ph tp-xf-b"><span class="tp-xf-h">Yodel Wallet</span><span class="tp-xf-t tp-xf-in" data-theme="festival"><b>General admission</b><small>Riverside Sound Festival</small></span><span class="tp-xf-ok">${svg('check')}Ticket accepted</span></div>
</div>`,

  // Timed entry: a time is picked, a full slot points to another.
  slots: (k = 'museum') => {
    const S = [['10:00', 0.62], ['10:30', 1], ['11:00', 0.4], ['11:30', 0.85], ['12:00', 0.3], ['12:30', 0.15]];
    return `<div class="tp-slots" data-theme="${k}"><span class="tp-slots-h"><span class="tx-ep-logo">${T[k].glyph}</span><span><b>${T[k].name}</b><small>Sat, Sep 6 · Choose a time</small></span></span>
<ul>${S.map(([t, v], i) => `<li class="${v >= 1 ? 'full' : ''}${i === 2 ? ' pick' : ''}" style="--v:${v};--i:${i}"><b>${t}</b><small>${v >= 1 ? 'Full' : `${Math.round((1 - v) * 40)} left`}</small><em></em></li>`).join('')}</ul>
<span class="tp-slots-f"><span>Timed entry, 11:00 × 2</span><b>$48.00</b></span></div>`;
  },

  // Many channels, one purchase link: dots run from each source into the link.
  channels: (k = 'festival') => `<div class="tp-ch" data-theme="${k}">
<ul class="tp-ch-src">${[['globe', 'Your website'], ['share', 'Social post'], ['mail', 'Email'], ['qr', 'QR sign']].map(([ic, n], i) => `<li style="--i:${i}">${svg(ic)}<span>${n}</span></li>`).join('')}</ul>
<svg class="tp-ch-lines" viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true">${[30, 90, 150, 210].map((y, i) => `<path id="tp-ch-${k}-${i}" d="M0 ${y} C 90 ${y}, 110 120, 200 120"/><circle r="3.5"><animateMotion dur="2.6s" begin="${i * 0.45}s" repeatCount="indefinite"><mpath href="#tp-ch-${k}-${i}"/></animateMotion></circle>`).join('')}</svg>
<div class="tp-ch-dest"><span class="tp-ch-url">${svg('link')}tickets.example/${k}</span>${eventPage(T[k])}</div></div>`,

  // The organizer journey, one pulse running through it.
  journey: (labels) => `<ol class="tp-jr">${labels.map(([ic, n], i) => `<li style="--i:${i}"><span>${svg(ic)}</span><b>${n}</b></li>`).join('')}<span class="tp-jr-line"><i></i></span></ol>`,

  // Fair gates: three entrances counting scans, each pulsing as a guest is admitted.
  gates: () => `<div class="tp-gates">${[['Main gate', 2140], ['North gate', 980], ['Parking B', 612]].map(([g, n], i) => `<div class="tp-gate" style="--i:${i}"><span class="tp-gate-ring"></span><b>${g}</b><span class="tp-gate-n"><em>${n.toLocaleString('en-US')}</em> scans</span><span class="tp-gate-ok">${svg('check')}Valid</span></div>`).join('')}<span class="tx-demo">Demo data</span></div>`,

  // A small ticket stub (credential) of a given kind.
  stub: (kind, title, sub, k = 'museum', extra = '') => `<div class="tp-stub" data-theme="${k}"><span class="tp-stub-k">${kind}</span><b>${title}</b><small>${sub}</small>${extra || `<span class="tp-stub-qr">${qr(title.length * 7, 9)}</span>`}</div>`,

  // An announcement on the organizer's own site, its button sending the visitor to the purchase page.
  announce: (k) => {
    const t = T[k];
    return `<div class="tp-ann"><div class="tp-ann-site"><span class="tx-ep-bar"><i></i><i></i><i></i><span>${k}-events.example</span></span><span class="tp-ann-art" data-theme="${k}"></span><span class="tp-ann-t"><small>${t.date}</small><b>${t.name}</b><i></i><i></i><i class="s"></i></span><span class="tp-ann-btn">Get tickets<span class="tp-cursor"></span></span></div>
<div class="tp-ann-page">${eventPage(t)}</div>${ILLUS}</div>`;
  },

  // A printed poster or invitation next to the purchase page (illustrative).
  poster: (k, cls) => {
    const t = T[k];
    return `<div class="tp-poster ${cls}" data-theme="${k}"><span class="tp-poster-art"></span><small>${t.date}</small><b>${t.name}</b><span>${t.place}</span><span class="tp-poster-qr">${qr(41, 9)}</span></div>`;
  },

  // Checkout in four steps on one phone, advancing on its own.
  checkout: () => {
    const t = T.concert;
    return `<div class="tp-co"><div class="tp-co-ph"><div class="tp-co-in" data-theme="concert">
<div class="tp-co-s s1"><span class="tp-co-h">${t.name}</span><span class="tp-co-li"><span>General admission</span><b>$42</b><em>2</em></span><span class="tp-co-li"><span>Premium</span><b>$95</b><em>0</em></span><span class="tp-co-cta">Continue</span></div>
<div class="tp-co-s s2"><span class="tp-co-h">Verify your number</span><span class="tp-co-code"><i>4</i><i>8</i><i>1</i><i>9</i></span><span class="tp-co-cta">Verify</span></div>
<div class="tp-co-s s3"><span class="tp-co-h">Pay $84.00</span><span class="tx-pay tx-pay-apple">Apple Pay</span><span class="tx-pay tx-pay-g">Google Pay</span><span class="tx-pay tx-pay-card">Card</span></div>
<div class="tp-co-s s4"><span class="tp-co-h">${svg('check')}In your Yodel Wallet</span><span class="tp-co-tk">${qr(7, 9)}<b>General admission × 2</b></span></div>
</div></div><ol class="tp-co-dots"><li></li><li></li><li></li><li></li></ol></div>`;
  },

  // An annotated purchase page: numbered pins on the parts each point describes.
  annotated: () => `<div class="tp-anno">${eventPage(T.festival)}<span class="tp-pin p1">1</span><span class="tp-pin p2">2</span><span class="tp-pin p3">3</span>${ILLUS}</div>`,

  // Three event pages fanned out, the front one changing on hover.
  fan: (keys) => `<div class="tp-fan">${keys.map((k, i) => `<div class="tp-fan-c" style="--i:${i}">${eventPage(T[k])}</div>`).join('')}${ILLUS}</div>`,

  // A mini cart for the hero.
  minicart: () => `<div class="tx-cart tp-minicart"><span class="tx-cart-h">Your order <small>Sample prices</small></span><ul>${[['ticket', 'Adult admission × 2', '$30.00'], ['wheel', 'Ride credits × 20', '$25.00'], ['car', 'Parking · Lot B', '$10.00']].map(([ic, n, p], i) => `<li class="on" style="--i:${i}"><span class="tx-li-ic">${svg(ic)}</span><span>${n}</span><b>${p}</b></li>`).join('')}</ul><div class="tx-cart-t"><span>Total</span><b>$65.00</b></div><span class="tx-ep-btn">Pay now</span></div>`,

  // A QR sign on site, linking to the purchase page.
  sign: (k) => `<div class="tp-sign" data-theme="${k}"><span class="tp-sign-h">${T[k].name}</span><span class="tp-sign-qr">${qr(53, 11)}</span><span class="tp-sign-f">${svg('wifi')}Scan to buy</span></div>`,

  plate: (p = '7KDR 214') => `<span class="tp-plate"><i>•••</i>${p}</span>`,
};

// Cart with extras: each chip adds its own line and its own credential (shared script).
function cart(extras, label) {
  const chips = extras.filter((x) => !x.fixed).map((x) => `<button type="button" class="tx-chip" data-k="${x.k}" aria-pressed="${!!x.on}">${svg('plus')}${x.name}</button>`).join('');
  const isOn = (x) => x.fixed || x.on;
  const lines = extras.map((x) => `<li data-k="${x.k}"${isOn(x) ? ' class="on"' : ''} data-p="${x.price}"><span class="tx-li-ic">${svg(x.ic)}</span><span>${x.name}</span><b>$${x.price}.00</b></li>`).join('');
  const creds = extras.map((x, i) => `<div class="tx-cr tx-cr-${x.k}${isOn(x) ? ' on' : ''}" data-k="${x.k}" style="--i:${i}">${x.cred}</div>`).join('');
  const total = extras.filter(isOn).reduce((a, x) => a + x.price, 0);
  return {
    chips: `${chalk('Add or remove an extra', 'dr', 'chalk-tp chalk-tp-chips', { aim: '.tx-chip' })}<div class="tx-chips" role="group" aria-label="${label}">${chips}</div>`,
    vis: mock(`<div class="tx-rv-stage"><div class="tx-cart"><span class="tx-cart-h">Your order <small>Sample prices</small></span><ul>${lines}</ul><div class="tx-cart-t"><span>Total</span><b data-total>$${total}.00</b></div><span class="tx-ep-btn">Pay now</span></div><div class="tx-creds">${creds}</div></div>`),
  };
}
const cred = {
  ticket: (k, b) => `<span class="tx-cr-k">${k}</span><b>${b}</b>${qr(k.length * 5 + b.length, 9)}`,
  plate: (k, b, p) => `<span class="tx-cr-k">${k}</span><b>${b}</b><span class="tx-cr-plate">${p}</span>`,
  bal: (k, b, n, u) => `<span class="tx-cr-k">${k}</span><b>${b}</b><span class="tx-cr-bal"><em>${n}</em> ${u}</span>`,
};

// ------------------------------------------------------------------------------------ the plan
// Per page, per section: the layout, the ground and the visual. Anything not listed renders as a
// plain split. Photographs are stand-ins (src/content/photo-credits.json).
const DEMO = (title) => V.report(title, [['Mon', 420, 0], ['Thu', 980, 0], ['Fri', 1840, 1610], ['Sat', 2620, 2390], ['Sun', 2110, 1930]], [['Tickets sold', '7,970'], ['Revenue', '$188.4k'], ['Scans', '5,930']]);

const PLAN = {
  TixFeatures: {
    '01': { hero: 'photo', photo: 'festival-people', vis: () => `${V.wallet('festival', 'General admission', 'tp-h-wal')}<div class="tx-scr tx-scr-setup tp-h-cfg"><span class="tx-scr-h">${svg('sliders')}Ticket categories</span><ul><li><b>General admission</b><span>$45</span><i class="on"></i></li><li><b>Timed entry</b><span>$30</span><i class="on"></i></li><li><b>Premium</b><span>$120</span><i></i></li></ul><span class="tx-scr-cap"><em style="--v:.72"></em>Availability 720 / 1,000</span></div>` },
    '02': { layout: 'stack', ground: 'g-white', items: [1, 2, 3], itemVis: [
      () => `<ul class="tp-mini-list"><li><b>General admission</b><span>$45</span></li><li><b>Premium</b><span>$120</span></li><li><b>Youth</b><span>$20</span></li></ul>`,
      () => `<ul class="tp-mini-slots"><li>10:00</li><li class="pick">11:30</li><li>13:00</li><li class="free">$0 · Reservation</li></ul>`,
      () => `<span class="tp-mini-cap"><span class="tp-mini-cap-h"><b>Sat 11:30</b><small>Full</small></span><span class="tp-mini-bar"><em></em></span><span class="tp-mini-cap-h"><b>Sat 13:00</b><small>14 left</small></span><span class="tp-mini-bar"><em style="--v:.65"></em></span></span>`,
    ], moment: true },
    '03': { layout: 'split', ground: 'g-paper', studio: ['concert', 'fair', 'community'] },
    '04': { cart: [
      { k: 'admission', name: 'Admission', price: 18, fixed: true, ic: 'ticket', cred: cred.ticket('Admission', 'Harvest County Fair · Sat') },
      { k: 'parking', name: 'Parking', price: 10, on: true, ic: 'car', cred: cred.plate('Parking', 'Vehicle pass · Lot B', '7KDR 214') },
      { k: 'rides', name: 'Ride credits', price: 25, on: true, ic: 'wheel', cred: cred.bal('Ride credits', 'Balance', 20, 'credits') },
    ], label: 'Add-ons' },
    '05': { layout: 'split-r', ground: 'g-white', vis: () => V.transfer(), moment: true },
    '06': { layout: 'split', ground: 'g-forest forest', vis: () => `<div class="tp-protect">${V.wallet('festival', 'General admission')}${V.scanner('General admission')}</div>`, moment: true },
    '07': { layout: 'split-r', ground: 'g-paper', offline: true },
    '08': { layout: 'band', photo: 'fair-night', vis: () => V.flex('Gate 3', 'General admission × 2', '$90.00'), moment: true },
    '09': { layout: 'duo', ground: 'g-white', moment: true, duo: [['Discount Pass Verification', 'id', 'tp-duo-rev', () => V.review()], ['Chatterpillar', 'chat', 'tp-duo-chat', () => V.chat('Where do we park for the fair?', 'Visitor parking is in Lots A and B off Fair Road. Vehicle passes bought online are checked at the lot entrance.')]] },
    '10': { layout: 'insight', ground: 'g-paper', vis: () => DEMO('Sales and scans · Harvest County Fair'), moment: true },
    '11': { layout: 'faq', ground: 'g-white', steps: true },
    '12': { final: 'type' },
  },
  TixEventPages: {
    '01': { hero: 'stage', vis: () => V.fan(['festival', 'museum', 'concert']) },
    '02': { layout: 'split-r', ground: 'g-white', vis: () => V.announce('festival'), moment: true },
    '03': { layout: 'split', ground: 'g-paper', items: [1, 2, 3], numbered: true, vis: () => V.annotated() },
    '04': { cart: [
      { k: 'ga', name: 'Standard admission', price: 42, fixed: true, ic: 'ticket', cred: cred.ticket('Standard admission', 'The Night Owls Live') },
      { k: 'premium', name: 'Premium experience', price: 53, ic: 'star', cred: cred.ticket('Premium experience', 'Early entry · Lounge') },
      { k: 'parking', name: 'Parking pass', price: 15, on: true, ic: 'car', cred: cred.plate('Parking pass', 'Harbor Hall garage', '4MNP 882') },
    ], label: 'Ticket options' },
    '05': { layout: 'split-r', ground: 'g-white', vis: () => V.checkout(), moment: true },
    '06': { layout: 'stack', ground: 'g-forest forest', vis: () => V.channels('festival'), moment: true },
    '07': { layout: 'faq', ground: 'g-white', journey: [['browser', 'Event page'], ['card', 'Checkout'], ['wallet', 'Wallet'], ['scan', 'Validation'], ['chart', 'Reporting']] },
    '08': { final: 'split', vis: () => V.page('party') },
  },
  TixSolutions: {
    '01': { hero: 'mosaic', photos: ['tix-fair-aerial', 'museum-hall', 'tix-concert', 'tix-night-bar', 'tix-youth-match', 'tix-volunteers'], to: ['fairs', 'museums', 'concerts', 'parties', 'sporting', 'community'] },
    '02': { layout: 'row', id: 'fairs', photo: 'fair-night', vis: () => V.minicart() },
    '03': { layout: 'row-r', id: 'museums', photo: 'museum-gallery', vis: () => V.wallet('museum', 'Timed entry, 11:00') },
    '04': { layout: 'row', id: 'concerts', photo: 'tix-live-band', vis: () => V.scanner('General admission') },
    '05': { layout: 'row-r', id: 'parties', photo: 'tix-garden-party', vis: () => `<span class="tp-link-chip">${svg('link')}tickets.example/party</span>${eventPhone(T.party)}` },
    '06': { layout: 'row', id: 'sporting', photo: 'race-paddock', vis: () => `<div class="tp-cr-stack">${V.stub('Parking', 'Lot C · Race day', 'Vehicle pass', 'sport', V.plate('6TRK 550'))}${V.stub('Staff', 'Operations', 'All areas', 'sport')}</div>` },
    '07': { layout: 'row-r', id: 'community', photo: 'tix-block-party', vis: () => V.sign('community') },
    '08': { final: 'journey', journey: [['sliders', 'Admission model'], ['browser', 'Branded page'], ['wallet', 'Digital tickets'], ['card', 'On-site payments'], ['chart', 'Reporting']] },
  },
  TixFairs: {
    '01': { hero: 'photo', photo: 'tix-fair-aerial', vis: () => V.minicart() },
    '02': { layout: 'edit', photo: 'tix-entrance' },
    '03': { layout: 'split', ground: 'g-paper', vis: () => V.page('fair') },
    '04': { cart: [
      { k: 'admission', name: 'Admission', price: 15, fixed: true, ic: 'ticket', cred: cred.ticket('Admission', 'Harvest County Fair · Sat') },
      { k: 'parking', name: 'Parking', price: 10, on: true, ic: 'car', cred: cred.plate('Vehicle pass', 'Lot B · 1 vehicle', '7KDR 214') },
      { k: 'rides', name: 'Ride credits', price: 25, on: true, ic: 'wheel', cred: cred.bal('Ride credits', 'Balance', 20, 'credits') },
      { k: 'cooler', name: 'Cooler pass', price: 5, ic: 'box', cred: cred.ticket('Cooler pass', 'One cooler · Sat') },
    ], label: 'Add-ons' },
    '05': { layout: 'split-r', ground: 'g-forest forest', vis: () => `<div class="tp-gday">${V.gates()}${V.flex('North gate', 'Adult admission × 3', '$45.00')}</div>`, moment: true },
    '06': { layout: 'split', ground: 'g-white', vis: () => `${V.report('Parking, admission and rides', [['Thu', 3100, 2700], ['Fri', 4900, 4400], ['Sat', 7200, 6650], ['Sun', 5600, 5100]], [['Admission', '20,800'], ['Parking', '4,120'], ['Ride credits', '9,340']])}`, moment: true },
    '07': { layout: 'faq', ground: 'g-paper' },
    '08': { final: 'photo', photo: 'fair-night' },
  },
  TixMuseums: {
    '01': { hero: 'photo', photo: 'museum-hall', vis: () => V.wallet('museum', 'Timed entry, 11:00') },
    '02': { layout: 'edit', photo: 'visitor-desk' },
    '03': { layout: 'split-r', ground: 'g-paper', vis: () => V.announce('museum'), moment: true },
    '04': { layout: 'split', ground: 'g-white', vis: () => V.slots('museum'), moment: true },
    '05': { layout: 'stack', ground: 'g-paper', vis: () => `<div class="tp-stubs">${V.stub('Admission', 'Permanent collection', 'Sat, Sep 6 · Untimed')}${V.stub('Special exhibition', 'Light &amp; Form', 'Sat, Sep 6 · 11:00')}${V.stub('Parking', 'Museum garage', 'Vehicle pass', 'museum', V.plate('3BLQ 907'))}</div>` },
    '06': { layout: 'stack', ground: 'g-white', vis: () => `<div class="tp-trio">${V.flex('Front desk', 'Adult admission × 2', '$48.00')}${V.chat('Is the museum stroller friendly?', 'Yes. Strollers are welcome in all galleries, and the elevator is next to the coat check.')}${V.report('Arrivals by hour', [['10', 120, 104], ['11', 210, 188], ['12', 260, 231], ['13', 190, 170], ['14', 150, 121]], [['Sold', '930'], ['Scanned', '814']])}</div>`, moment: true },
    '07': { layout: 'faq', ground: 'g-paper' },
    '08': { final: 'photo', photo: 'museum-gallery' },
  },
  TixConcerts: {
    '01': { hero: 'photo', photo: 'tix-live-band', vis: () => V.wallet('concert', 'General admission') },
    '02': { layout: 'edit', photo: 'tix-arena' },
    '03': { layout: 'split', ground: 'g-paper', vis: () => `<div class="tp-gig">${V.poster('concert', 'tp-gig-poster')}<div class="tp-gig-page">${eventPage(T.concert)}</div>${ILLUS}</div>` },
    '04': { cart: [
      { k: 'ga', name: 'General admission', price: 42, fixed: true, ic: 'ticket', cred: cred.ticket('General admission', 'The Night Owls Live') },
      { k: 'premium', name: 'Premium', price: 53, ic: 'star', cred: cred.ticket('Premium', 'Early entry · Balcony bar') },
      { k: 'parking', name: 'Parking', price: 15, on: true, ic: 'car', cred: cred.plate('Parking', 'Harbor Hall garage', '4MNP 882') },
    ], label: 'Ticket options' },
    '05': { layout: 'split-r', ground: 'g-forest forest', vis: () => `<div class="tp-protect">${V.wallet('concert', 'General admission')}${V.scanner('General admission')}</div>`, moment: true },
    '06': { layout: 'stack', ground: 'g-white', vis: () => `<div class="tp-duo tp-duo-w">${V.flex('Door', 'General admission × 1', '$42.00')}${V.report('Advance and walk-up sales', [['Wk 1', 210, 0], ['Wk 2', 340, 0], ['Wk 3', 520, 0], ['Show', 690, 640]], [['Advance', '1,020'], ['Walk-up', '74'], ['Scanned', '1,038']])}</div>`, moment: true },
    '07': { layout: 'faq', ground: 'g-paper' },
    '08': { final: 'photo', photo: 'tix-concert' },
  },
  TixParties: {
    '01': { hero: 'photo', photo: 'tix-garden-party', vis: () => eventPhone(T.party) },
    '02': { layout: 'edit', photo: 'tix-night-bar' },
    '03': { layout: 'split-r', ground: 'g-paper', vis: () => `<div class="tp-gig">${V.poster('party', 'tp-invite')}<div class="tp-gig-page">${eventPage(T.party)}</div>${ILLUS}</div>` },
    '04': { cart: [
      { k: 'adm', name: 'Admission', price: 35, fixed: true, ic: 'ticket', cred: cred.ticket('Admission', 'Summer Garden Party') },
      { k: 'premium', name: 'Premium admission', price: 30, ic: 'star', cred: cred.ticket('Premium admission', 'Terrace · Welcome drink') },
      { k: 'extra', name: 'Additional experience', price: 20, on: true, ic: 'party', cred: cred.ticket('Additional experience', 'Garden tasting · 8 pm') },
    ], label: 'Ticket options' },
    '05': { layout: 'split', ground: 'g-white', vis: () => `<div class="tp-door">${V.scanner('Admission')}${V.flex('Door', 'Admission × 1', '$35.00')}</div>`, moment: true },
    '06': { layout: 'split-r', ground: 'g-paper', vis: () => V.report('Summer Garden Party', [['Wk 1', 40, 0], ['Wk 2', 85, 0], ['Wk 3', 120, 0], ['Night', 160, 151]], [['Admission', '142'], ['Premium', '18'], ['Revenue', '$6,010']]), moment: true },
    '07': { layout: 'faq', ground: 'g-white' },
    '08': { final: 'photo', photo: 'tix-street-dance' },
  },
  TixSporting: {
    '01': { hero: 'photo', photo: 'tix-youth-match', vis: () => V.scanner('Adult admission', 'tp-h-scan') },
    '02': { layout: 'edit', photo: 'pbp-arrival' },
    '03': { layout: 'split', ground: 'g-paper', vis: () => V.page('sport') },
    '04': { layout: 'split-r', ground: 'g-white', creds: true },
    '05': { layout: 'split', ground: 'g-paper', vis: () => `<div class="tp-door">${V.scanner('Adult admission')}${V.flex('Gate 2', 'Adult × 2 · Youth × 1', '$44.00')}</div>`, moment: true },
    '06': { layout: 'story', photo: 'race-finish' },
    '07': { layout: 'faq', ground: 'g-white' },
    '08': { final: 'photo', photo: 'race-paddock' },
  },
  TixCommunity: {
    '01': { hero: 'photo', photo: 'tix-block-party', vis: () => V.wallet('community', 'Free reservation') },
    '02': { layout: 'edit', photo: 'tix-volunteers' },
    '03': { layout: 'split', ground: 'g-paper', vis: () => `<div class="tp-flyer">${V.poster('community', 'tp-flyer-p')}${V.sign('community')}${eventPhone(T.community)}${ILLUS}</div>` },
    '04': { layout: 'split-r', ground: 'g-white', price: true },
    '05': { layout: 'split', ground: 'g-paper', vis: () => `<div class="tp-door">${V.scanner('Free reservation')}${V.flex('Welcome table', 'Fundraiser admission × 2', '$24.00')}</div>`, moment: true },
    '06': { layout: 'stack', ground: 'g-white', vis: () => `<div class="tp-duo">${V.chat('Is there parking near Maple Street?', 'Free parking is available at the library lot on 3rd Avenue, a two-minute walk from the stage.')}${V.report('Maple Street Block Party', [['Wk 1', 80, 0], ['Wk 2', 140, 0], ['Wk 3', 210, 0], ['Day', 260, 238]], [['Reservations', '412'], ['Paid', '278'], ['Scanned', '590']])}</div>`, moment: true },
    '07': { layout: 'faq', ground: 'g-paper' },
    '08': { final: 'photo', photo: 'festival-people' },
  },
};

// ------------------------------------------------------------------------------------ renderer
export function makeTixPage(file, { button, picture, esc, accordion }) {
  const plan = PLAN[file];
  if (!plan) throw new Error('No plan for ' + file);
  const B = (b, variant = 'outline', size = 'lg') => button({ variant, size, href: b.href }, b.text);

  return (sections) => sections.map((s) => {
    const o = plan[s.n] || { layout: 'split', ground: 'g-white' };
    const raw = s.lines.filter((l) => !/^(CTA:|Form )/.test(l));
    const qs = raw.filter((l) => QUESTION.test(l));
    const ps = raw.filter((l) => !QUESTION.test(l)).map(esc);
    const dark = /forest/.test(o.ground || '');
    const btns = (variant = 'outline') => (s.btns.length ? `<div class="row tp-btns">${s.btns.map((b, i) => B(b, dark ? (i === 0 ? 'sun' : 'quiet') : (i === 0 ? variant : 'outline'))).join('')}</div>` : '');
    const moment = o.moment ? ' data-moment' : '';
    const idAttr = o.id ? ` id="${o.id}"` : '';

    // Paragraphs, with some set as items ("Lead. Body.") where the plan says so.
    const itemRe = /^(.*?\.)\s+(.*)$/;
    const itemSet = new Set(o.items || []);
    const itemsHtml = o.items ? `<ul class="tp-items${o.numbered ? ' tp-items-n' : ''}">${o.items.map((i, j) => {
      const m = ps[i].match(itemRe);
      const vis = o.itemVis ? mock(o.itemVis[j]()) : '';
      return `<li style="--i:${j}">${o.numbered ? `<span class="tp-n" aria-hidden="true">${j + 1}</span>` : ''}${vis}<h3>${m[1]}</h3><p>${m[2]}</p></li>`;
    }).join('')}</ul>` : '';
    const first = o.items ? Math.min(...o.items) : Infinity;
    const prose = (big = true, part = 'all') => ps.map((p, i) => {
      if (itemSet.has(i)) return '';
      if (part === 'before' && i > first) return '';
      if (part === 'after' && i < first) return '';
      return `<p${big && i === 0 ? ' class="tp-big"' : ''}>${p}</p>`;
    }).join('');

    // ----------------------------------------------------------------------------- hero
    if (s.n === '01') {
      const [h1, ...lead] = ps;
      const acts = `<div class="row tp-btns">${s.btns.map((b, i) => B(b, i === 0 ? 'sun' : 'quiet')).join('')}</div>`;
      if (o.hero === 'photo') return `<section class="tp-hero tp-hero-photo" data-enter>
<div class="tp-hero-ph">${picture(o.photo, { eager: true, sizes: '100vw' })}<span class="tp-hero-shade"></span></div>
<div class="in tp-hero-in"><div class="tp-hero-copy"><h1>${h1}</h1>${lead.map((p) => `<p class="lead">${p}</p>`).join('')}${acts}</div>
<div class="tp-hero-vis">${mock(o.vis())}</div></div>
</section>`;
      if (o.hero === 'stage') return `<section class="tp-hero tp-hero-stage g-paper" data-enter>
<div class="in tp-hero-in"><div class="tp-hero-copy"><h1>${h1}</h1>${lead.map((p) => `<p class="lead">${p}</p>`).join('')}<div class="row tp-btns">${s.btns.map((b, i) => B(b, i === 0 ? 'primary' : 'outline')).join('')}</div></div>
<div class="tp-hero-vis">${mock(o.vis())}</div></div>
</section>`;
      // mosaic: six photographs, each a way into its section below
      const names = sections.slice(1, 7).map((x) => x.btns[0].text.replace(/^Explore /, ''));
      const tiles = o.photos.map((ph, i) => `<a class="tp-mo-t" href="#${o.to[i]}" style="--i:${i}" aria-label="${names[i]}">${picture(ph, { eager: i < 3, sizes: '(max-width: 900px) 50vw, 22vw', alt: '' })}<span class="tp-mo-n" aria-hidden="true">${names[i]}</span></a>`).join('');
      return `<section class="tp-hero tp-hero-mosaic g-forest forest" data-enter>
<div class="in tp-mo-in"><div class="tp-hero-copy"><h1>${h1}</h1>${lead.map((p) => `<p class="lead">${p}</p>`).join('')}${acts}</div>
${chalk('Pick your kind of event', 'dr', 'chalk-tp chalk-tp-mo', { aim: '.tp-mo a' })}<nav class="tp-mo" aria-label="Solutions">${tiles}</nav></div>
</section>`;
    }

    // ---------------------------------------------------------------------------- closing
    if (o.final) {
      const [p0, ...pr] = ps;
      const act = `<div class="row tp-btns">${s.btns.map((b, i) => B(b, i === 0 ? (o.final === 'photo' ? 'sun' : 'primary') : (o.final === 'photo' ? 'quiet' : 'outline'))).join('')}</div>`;
      if (o.final === 'photo') return `<section class="tp-final tp-final-photo">
<div class="tp-final-ph">${picture(o.photo, { sizes: '100vw' })}<span class="tp-final-shade"></span></div>
<div class="in tp-final-in"><h2>${s.h2}</h2><p>${p0}</p>${pr.map((p) => `<p>${p}</p>`).join('')}${act}</div>
</section>`;
      if (o.final === 'split') return `<section class="sec g-sun tp-final tp-final-split">
<div class="in tp-split"><div class="tp-copy"><h2 class="tp-final-h">${s.h2}</h2><p class="tp-big">${p0}</p>${act}</div><div class="tp-vis">${mock(o.vis())}</div></div>
</section>`;
      if (o.final === 'journey') return `<section class="sec g-white tp-final tp-final-jr" data-moment>
<div class="in"><div class="split-head"><h2>${s.h2}</h2><p>${p0}</p></div>${mock(V.journey(o.journey))}
<div class="tp-final-cta"><p class="tp-big">${pr[0] || ''}</p>${act}</div></div>
</section>`;
      return `<section class="sec g-forest forest tp-final tp-final-type">
<div class="in"><h2 class="tp-final-h">${s.h2}</h2><p class="tp-big">${p0}</p>${act}</div>
</section>`;
    }

    // -------------------------------------------------------------------------------- faq
    if (o.layout === 'faq') {
      const items = qs.map((l) => { const k = l.indexOf('? '); return { title: l.slice(0, k + 1), body: l.slice(k + 2) }; });
      const intro = ps.length ? (o.steps
        ? `<ol class="tp-steps">${ps[0].split(/(?<=\.)\s+(?=[A-Z])/).map((t, i) => `<li style="--i:${i}"><span class="tp-n" aria-hidden="true">${i + 1}</span><p>${t}</p></li>`).join('')}</ol>`
        : `<p class="tp-big">${ps[0]}</p>${ps.slice(1).map((p) => `<p>${p}</p>`).join('')}`) : '';
      const jr = o.journey ? mock(V.journey(o.journey)) : '';
      return `<section class="sec ${o.ground} tp-faq"${o.steps || o.journey ? ' data-moment' : ''}>
<div class="in">${o.steps || o.journey ? `<div class="tp-faq-top"><h2>${s.h2}</h2>${intro}${jr}</div>` : ''}
<div class="tp-faq-grid">${o.steps || o.journey ? '' : `<div class="tp-faq-head"><h2>${s.h2}</h2>${intro}</div>`}${accordion(items)}</div>${btns()}</div>
</section>`;
    }

    // ------------------------------------------------------------------------- cart (shared)
    if (o.cart) {
      const c = cart(o.cart, o.label);
      return `<section class="sec g-mint tx-rv tp-cart" data-tx-cart>
<div class="in tx-rv-grid"><div class="tx-rv-copy"><h2>${s.h2}</h2>${prose()}${c.chips}${btns()}</div><div class="tx-rv-vis">${c.vis}</div></div>
</section>`;
    }

    // -------------------------------------------------------------------- editorial photo
    if (o.layout === 'edit') return `<section class="sec g-white tp-edit">
<div class="in tp-edit-in"><div class="tp-edit-ph">${picture(o.photo, { sizes: '(max-width: 900px) 100vw, 55vw' })}</div>
<div class="tp-copy"><h2>${s.h2}</h2>${prose()}${btns()}</div></div>
</section>`;

    // -------------------------------------------------------------------- photo band + device
    if (o.layout === 'band') return `<section class="tp-band"${moment}>
<div class="tp-band-ph">${picture(o.photo, { sizes: '100vw' })}<span class="tp-band-shade"></span></div>
<div class="in tp-band-in"><div class="tp-band-card"><h2>${s.h2}</h2>${prose()}${btns('primary')}</div><div class="tp-band-dev">${mock(o.vis())}</div></div>
</section>`;

    // ------------------------------------------------------------------ customer story band
    if (o.layout === 'story') return `<section class="tp-story g-forest forest" data-moment>
<div class="tp-story-ph">${picture(o.photo, { sizes: '(max-width: 900px) 100vw, 50vw' })}${mock('<span class="tp-story-m"><span class="tx-num" data-to="20000">20,000+</span><small>physical parking credentials replaced</small></span>')}</div>
<div class="tp-story-t"><h2>${s.h2}</h2>${prose()}${btns('sun')}</div>
</section>`;

    // ------------------------------------------------------------------- solution rows (overview)
    if (o.layout === 'row' || o.layout === 'row-r') return `<section class="sec ${o.layout === 'row' ? 'g-white' : 'g-paper'} tp-row${o.layout === 'row-r' ? ' tp-r' : ''}" data-moment${idAttr}>
<div class="in tp-row-in"><div class="tp-row-ph">${picture(o.photo, { sizes: '(max-width: 900px) 100vw, 55vw' })}<div class="tp-row-vis">${mock(o.vis())}</div></div>
<div class="tp-copy"><h2>${s.h2}</h2>${prose()}${btns()}</div></div>
</section>`;

    // ---------------------------------------------------------------- the interactive visuals
    let vis = o.vis ? mock(o.vis()) : '';
    if (o.studio) {
      const ks = o.studio;
      const slots = ks.map((k, i) => `<div class="tx-studio-slot${i === 0 ? ' on' : ''}" data-k="${k}">${eventPage(T[k])}${eventPhone(T[k])}</div>`).join('');
      const sws = ks.map((k, i) => `<button type="button" class="tx-sw tx-sw-${k}" data-k="${k}" aria-pressed="${i === 0}" aria-label="Show the ${T[k].label} example"><span></span></button>`).join('');
      vis = `<div class="tx-studio" data-tx-studio><div class="tx-studio-stage">${mock(`${slots}`)}</div><div class="tp-sw-row"><div class="tx-sws" role="group" aria-label="Event page examples">${sws}</div>${chalk('Pick a look', 'l', 'chalk-tp chalk-tp-side', { aim: '.tx-sw' })}</div></div>`;
    }
    if (o.offline) {
      vis = `<div class="tp-off" data-tp-off>${mock(`<div class="tp-off-ph"><span class="tp-off-bar"><span class="tp-off-st">${svg('wifi')}<b class="on">Online</b><b class="off">Offline</b></span></span><span class="tp-off-res">${svg('check')}<b>Valid</b><small>General admission</small></span><span class="tp-off-q"><b data-tp-q>0</b> scans waiting to sync</span><span class="tp-off-ok">${svg('check')}Synchronized</span></div>`)}
<div class="tp-ctl-row"><button type="button" class="tp-switch" aria-pressed="false" data-tp-off-btn><span class="tp-switch-k"></span>Offline</button>${chalk('Take it offline', 'l', 'chalk-tp chalk-tp-side', { aim: '.tp-switch' })}</div></div>`;
    }
    if (o.price) {
      const t = T.community;
      vis = `<div class="tp-price" data-tp-price>
<div class="tp-ctl-row"><div class="tp-seg" role="group" aria-label="Admission"><button type="button" aria-pressed="true" data-v="paid">Paid</button><button type="button" aria-pressed="false" data-v="free">Free</button></div>${chalk('Flip it', 'l', 'chalk-tp chalk-tp-side', { aim: '.tp-seg' })}</div>
${mock(`<div class="tp-price-stage" data-theme="community"><div class="tp-pr paid">${V.stub('Fundraiser admission', t.name, 'Jun 21 · Noon', 'community', '<span class="tp-pr-p">$12.00</span>')}</div><div class="tp-pr free">${V.stub('Free reservation', t.name, 'Jun 21 · Arrive 12–2 pm', 'community', '<span class="tp-pr-p">$0.00</span>')}</div><span class="tp-pr-cap"><em></em>Reservations 180 / 250</span></div>`)}</div>`;
    }
    if (o.creds) {
      const G = [['spec', 'Spectators', 'ticket', 'Adult admission', 'Moving QR · Main gate', 'Main gate'], ['vip', 'VIP guests', 'star', 'Hospitality', 'Moving QR · Pavilion', 'Pavilion'], ['staff', 'Staff', 'id', 'Operations', 'Staff credential · All areas', 'Service gate'], ['park', 'Parking customers', 'car', 'Vehicle pass', 'License plate · Lot C', 'Lot C']];
      vis = `<div class="tp-crs" data-tp-pick>${chalk('Pick who is arriving', 'dr', 'chalk-tp chalk-tp-chips', { aim: '.tp-crs-btns button' })}
<div class="tp-crs-btns" role="group" aria-label="Access groups">${G.map(([k, n], i) => `<button type="button" aria-pressed="${i === 0}" data-k="${k}">${n}</button>`).join('')}</div>
${mock(`<div class="tp-crs-stage">${G.map(([k, , ic, b, s2], i) => `<div class="tp-crs-c${i === 0 ? ' on' : ''}" data-k="${k}" data-theme="sport"><span class="tp-crs-ic">${svg(ic)}</span><b>${b}</b><small>${s2}</small>${k === 'park' ? V.plate('6TRK 550') : `<span class="tp-stub-qr">${qr(i * 13 + 5, 9)}</span>`}</div>`).join('')}
<div class="tp-map"><span class="tp-map-field"></span>${G.map(([k, , , , , g], i) => `<span class="tp-map-pt pt${i}" data-k="${k}"><i></i>${g}</span>`).join('')}</div></div>`)}</div>`;
    }
    // Two optional capabilities side by side: each card pairs its own demonstration, its
    // paragraph and its button, so the copy sits with the screen it describes.
    if (o.layout === 'duo') {
      const cards = o.duo.map(([name, ic, cls, v], i) => `<article class="tp-duo-card" style="--i:${i}"><div class="tp-duo-stage ${cls}">${mock(v())}</div>
<div class="tp-duo-copy"><span class="tp-duo-k"><span class="tp-duo-ic" aria-hidden="true">${svg(ic)}</span>${name}</span><p>${ps[i]}</p>${s.btns[i] ? `<div class="row">${B(s.btns[i], 'outline', '')}</div>` : ''}</div></article>`).join('');
      return `<section class="sec ${o.ground} tp-duo-sec"${moment}${idAttr}><div class="in"><h2 class="tp-duo-h">${s.h2}</h2><div class="tp-duo-grid">${cards}</div></div></section>`;
    }
    // Sales and scans: the question and the first paragraph, the wide dashboard, then the
    // second paragraph as three short takeaways under it (the last one a caution).
    if (o.layout === 'insight') {
      const ss = ps[1].match(/[^.!?]+[.!?]+(\s+|$)/g).map((x) => x.trim());
      const ics = ['chart', 'ticket', 'scan'];
      const pts = ss.map((x, i) => `<li class="tp-in-pt${i === ss.length - 1 ? ' tp-in-note' : ''}" style="--i:${i}"><span class="tp-in-ic" aria-hidden="true">${svg(ics[i] || 'chart')}</span><p>${x}</p></li>`).join('');
      return `<section class="sec ${o.ground} tp-in-sec"${moment}${idAttr}><div class="in">
<div class="tp-in-head"><h2>${s.h2}</h2><div><p class="tp-big">${ps[0]}</p>${btns()}</div></div>
<div class="tp-in-dash">${mock(o.vis())}</div>
<ul class="tp-in-pts">${pts}</ul>
</div></section>`;
    }
    if (o.layout === 'stack') return `<section class="sec ${o.ground} tp-stack"${moment}${idAttr}>
<div class="in"><div class="split-head tp-head"><h2>${s.h2}</h2><div>${prose(false)}${btns()}</div></div>${itemsHtml}${vis ? `<div class="tp-wide">${vis}</div>` : ''}</div>
</section>`;
    return `<section class="sec ${o.ground || 'g-white'} tp-sec${o.layout === 'split-r' ? ' tp-r' : ''}"${moment}${idAttr}>
<div class="in tp-split"><div class="tp-copy"><h2>${s.h2}</h2>${prose(true, 'before')}${itemsHtml}${o.items ? prose(false, 'after') : ''}${btns()}</div><div class="tp-vis">${vis}</div></div>
</section>`;
  }).join('\n');
}
