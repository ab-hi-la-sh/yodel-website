// Ticketing (/products/ticketing): one renderer per section of the Ticketing content handoff
// (Yodel_Ticketing_Website_Content_and_SEO.pdf, December 2026), loaded into
// src/content/content-v3.txt as page 04.
//
// The page's thread is the ticket itself: a perforated stub with notches is the recurring shape,
// from the four ticket types to the closing band. Words come from the content document exactly
// as written; long paragraphs are set as their sentences, none changed. Checkouts, tickets,
// dashboards, names and sample values are illustrations, wrapped in <!--mock--> so
// tools/check-copy.py skips them, and hidden from screen readers. Behaviour lives in site.js
// (data-tk-*); every section reads completely without JavaScript.
import { browser, phone, handheld, qr } from './mocks.mjs';
import { chalk } from './chalk.mjs';
import { svg, I as CI, sentences } from './chatterpillar.mjs';

const I = {
  ...CI,
  ticket: '<path d="M3 7a2 2 0 012-2h14a2 2 0 012 2v2.5a2.5 2.5 0 000 5V17a2 2 0 01-2 2H5a2 2 0 01-2-2v-2.5a2.5 2.5 0 000-5z"/><path d="M14 5v14" stroke-dasharray="2 2"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/><circle cx="7.5" cy="16" r=".8"/><circle cx="16.5" cy="16" r=".8"/>',
  ride: '<circle cx="12" cy="11" r="7"/><path d="M12 4v14M5 11h14M7 6l10 10M17 6L7 16"/><path d="M8 21h8"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  sms: '<path d="M4 5h16v11H10l-4 3.5V16H4z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.3 10.8l7.4-3.6M8.3 13.2l7.4 3.6"/>',
  wifiOff: '<path d="M3 3l18 18M8.5 16.5a5 5 0 017 0M5 12.6a10 10 0 014.2-2.4M19 12.6a10 10 0 00-3-1.9M2 9a15 15 0 015-3M22 9a15 15 0 00-8.4-3.9"/><path d="M12 20h.01"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  card: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h4"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
};

// A ticket stub: perforation and two notches. Body on the left, stub on the right.
const stub = (body, side, cls = '') => `<div class="tk-stub ${cls}"><div class="tk-stub-b">${body}</div><div class="tk-stub-s">${side}</div></div>`;
const applePay = '<span class="tk-pay tk-pay-apple"><b></b>Pay</span>';
const googlePay = '<span class="tk-pay tk-pay-google"><b>G</b>Pay</span>';

export function makeTicketing(h) {
  const { buttons, picture, faqSection } = h;
  const demo = { a: { variant: 'primary', href: '/contact' }, text: 'Book a demo' };
  const outline = (list) => buttons(list.map((b) => ({ ...b, a: { ...b.a, variant: 'outline' } })));

  // The mobile checkout used in the hero: a branded venue, date, three ticket lines with
  // steppers, a running total and wallet payment. site.js steps quantities on a loop.
  const checkout = (cls = '') => `<div class="tk-co ${cls}" data-tk-co>
<div class="tk-co-top"><span class="tk-co-logo">LF</span><div><b>Lakeside Summer Fair</b><span>Sat, Aug 16 · Gates 10 AM</span></div></div>
<div class="tk-co-dates">${['Fri 15', 'Sat 16', 'Sun 17'].map((d, i) => `<span${i === 1 ? ' class="on"' : ''}>${d}</span>`).join('')}</div>
<div class="tk-co-list">${[['Adult admission', 12, 2], ['Child (3–12)', 6, 1], ['Parking · Lot A', 10, 1]].map(([n, p, q], i) => `<div class="tk-co-row" data-p="${p}" data-i="${i}"><div><b>${n}</b><span>$${p}.00</span></div><span class="tk-step"><i>−</i><em data-q>${q}</em><i>+</i></span></div>`).join('')}</div>
<div class="tk-co-tot"><span>Total</span><b>$<span data-tot>40</span>.00</b></div>
<div class="tk-co-pay">${applePay}<span class="tk-pay tk-pay-card">${svg(I.card)}Card</span></div>
<div class="tk-co-done">${svg(I.check)}<b>Tickets sent</b><span>4 tickets in your wallet</span></div></div>`;

  // 01 Hero: paper ground, the headline on its own with space around the two actions; on the
  // right a large fairground photograph with the mobile checkout standing on its edge.
  function hero(s) {
    return `<section class="tk-hero g-paper" data-enter><div class="in tk-hero-grid">
<div class="tk-hero-copy"><h1>${s.h1}</h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i ? 'outline' : 'primary' } })))}</div>
<div class="tk-hero-stage"><div class="tk-hero-ph">${picture('fair-night', { eager: true, sizes: '(max-width: 900px) 100vw, 55vw' })}</div>
<!--mock--><div class="tk-hero-ui" aria-hidden="true">${phone(checkout(), 'tk-hero-phone')}<span class="tk-hero-tag"><b>Yodel Portal</b>Branded checkout</span></div><!--/mock--></div>
</div></section>`;
  }

  // 02 Problem and solution: a candid photograph and an editorial column. The second paragraph's
  // four parts gather into one platform bar as the section comes into view.
  function problem(s) {
    const [p0, p1] = s.paras;
    const parts = [[I.globe, 'Online ticket sales'], [I.card, 'On-site purchases'], [I.mail, 'Digital delivery'], [I.qr, 'Entry validation']];
    return `<section class="sec tk-prob g-white"><div class="in tk-prob-grid">
<div class="tk-prob-ph">${picture('festival-people', { sizes: '(max-width: 900px) 100vw, 45vw' })}<!--mock--><span class="tk-prob-time" aria-hidden="true">${svg(I.clock)}Saturday · 10:42 AM</span><!--/mock--></div>
<div class="tk-prob-t"><h2>${s.h2}</h2><p class="tk-lead">${p0}</p>
<!--mock--><div class="tk-one" aria-hidden="true" data-moment><div class="tk-one-parts">${parts.map(([ic, t], i) => `<span style="--i:${i}">${svg(ic)}${t}</span>`).join('')}</div><div class="tk-one-bar"><b>Yodel</b><em>One platform</em></div></div><!--/mock-->
<p>${p1}</p></div>
</div></section>`;
  }

  // 03 Branded checkout: a desktop checkout and the same page on a phone. Three venues to switch
  // between recolour both screens with the venue's name, logo and colours (site.js, data-tk-brand).
  // Three ways in lead to the page: the venue's website, an event listing, a QR sign.
  function branded(s) {
    const [p0, p1] = s.paras;
    const brands = [['lakeside', 'LP', 'Lakeside Parks', 'Day-use pass', '#00764D'], ['harbor', 'HB', 'Harbor Beach', 'Beach admission', '#1F5FA8'], ['county', 'CF', 'County Fair', 'Fair admission', '#B4532A']];
    const desk = browser(`<div class="tk-dk"><div class="tk-dk-head"><span class="tk-logo" data-tk-logo>LP</span><b data-tk-name>Lakeside Parks</b><span class="tk-dk-steps"><i class="on">Tickets</i><i>Add-ons</i><i>Pay</i></span></div>
<div class="tk-dk-body"><div class="tk-dk-sel"><span class="tk-dk-k">Choose a date</span><div class="tk-cal">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d) => `<em>${d}</em>`).join('')}${Array.from({ length: 21 }, (_, i) => `<span class="${i === 12 ? 'on' : i < 3 ? 'off' : ''}">${i + 6}</span>`).join('')}</div>
<span class="tk-dk-k">Tickets</span>${[['Adult', '$12.00', 2], ['Child (3–12)', '$6.00', 1], ['Senior (65+)', '$8.00', 0]].map(([n, p, q]) => `<div class="tk-dk-row"><b>${n}</b><span>${p}</span><span class="tk-step"><i>−</i><em>${q}</em><i>+</i></span></div>`).join('')}</div>
<div class="tk-dk-sum"><span class="tk-dk-k">Order summary</span><div><span>2 × Adult</span><b>$24.00</b></div><div><span>1 × Child</span><b>$6.00</b></div><div class="tot"><span>Total</span><b>$30.00</b></div><div class="tk-dk-pay">${applePay}${googlePay}<span class="tk-pay tk-pay-card">${svg(I.card)}Pay by card</span></div></div></div></div>`, 'tk-dk-shot');
    const mob = phone(`<div class="tk-mb"><div class="tk-mb-head"><span class="tk-logo" data-tk-logo>LP</span><b data-tk-name>Lakeside Parks</b></div><div class="tk-mb-hero"><span data-tk-kind>Day-use pass</span><b>Sat, Jul 19</b></div><div class="tk-mb-tot"><span>3 tickets</span><b>$30.00</b></div>${applePay}${googlePay}<span class="tk-pay tk-pay-card">${svg(I.card)}Pay by card</span></div>`, 'tk-mb-phone');
    const ins = [[I.globe, 'Your website'], [I.cal, 'Event listing'], [I.qr, 'QR sign at the entrance']];
    return `<section class="sec tk-brand g-forest forest" id="ticketing-experience" data-tk-brand="0"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2><div><p class="tk-lead">${p0}</p></div></div>
<!--mock--><div class="tk-brand-ui" aria-hidden="true">
<div class="tk-ins">${ins.map(([ic, t], i) => `<span style="--i:${i}">${svg(ic)}${t}</span>`).join('')}<i class="tk-ins-line"></i></div>
<div class="tk-brand-stage" style="--b:${brands[0][4]}">${desk}${mob}</div>
<div class="tk-swatch">${brands.map(([k, l, n, kind, c], i) => `<button type="button" tabindex="-1" data-i="${i}" data-logo="${l}" data-name="${n}" data-kind="${kind}" data-c="${c}" style="--c:${c}"${i ? '' : ' class="on"'}><i></i>${n}</button>`).join('')}${chalk('Try another venue', 'l', 'chalk-tk-brand', { aim: '.tk-swatch button' })}</div>
</div><!--/mock-->
<div class="tk-brand-foot"><p>${p1}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 04 Ticket types: four tickets, each a different real example: an untimed fair admission,
  // a timed museum entry with its slot picker, a free day-use reservation, a pool punch card.
  function types(s) {
    const ex = [
      stub(`<span class="tk-k">General admission</span><b class="tk-t-name">County Fair</b><span class="tk-t-l">Adult · Any time, Aug 15–17</span>`, '<b>$12</b><span>ADMIT ONE</span>', 'tk-t0'),
      stub(`<span class="tk-k">Timed entry</span><b class="tk-t-name">City Museum</b><div class="tk-slots">${[['10:00', ''], ['10:30', 'full'], ['11:00', 'on'], ['11:30', '']].map(([t, c]) => `<span class="${c}">${t}</span>`).join('')}</div>`, '<b>11:00</b><span>ARRIVE BY</span>', 'tk-t1'),
      stub(`<span class="tk-k">Day-use reservation</span><b class="tk-t-name">Lakeside Park</b><span class="tk-t-l">${svg(I.car)}Vehicle entry · Sat, Jul 19</span>`, '<b>Free</b><span>RESERVED</span>', 'tk-t2'),
      stub(`<span class="tk-k">Multi-visit pass</span><b class="tk-t-name">Northside Pool</b><div class="tk-punch">${Array.from({ length: 10 }, (_, i) => `<i class="${i < 4 ? 'used' : ''}"></i>`).join('')}</div>`, '<b data-tk-left>6</b><span>VISITS LEFT</span>', 'tk-t3'),
    ];
    const items = s.cards.map((c, i) => {
      const m = c.body.match(/^(.*?)\s*(Explore .+)$/);
      const body = m ? m[1] : c.body;
      const link = m && c.a.href ? `<a class="tk-more" href="${c.a.href}">${m[2]}${svg(I.arrow)}</a>` : '';
      return `<li class="tk-type" style="--i:${i}"><div class="tk-type-c"><!--mock--><span class="tk-type-n" aria-hidden="true">0${i + 1}</span><!--/mock--><h3>${c.a.title}</h3><p>${body}</p>${link}</div><!--mock--><div class="tk-type-v" aria-hidden="true">${ex[i] || ''}</div><!--/mock--></li>`;
    }).join('');
    return `<section class="sec tk-types g-paper"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2></div>
<ul class="tk-type-list" data-moment>${items}</ul>
</div></section>`;
  }

  // 05 Capacity: the time-slot configuration (limit per slot, sold so far) beside the visitor's
  // availability screen. Sales tick up while in view; when a slot fills, the visitor's screen
  // marks it full and moves the choice to the next time (site.js, data-tk-cap). The caption keeps
  // the sales limit apart from arrivals.
  function capacity(s) {
    const [p0, p1, p2] = s.paras;
    const slots = [['9:00 AM', 120, 120], ['10:00 AM', 120, 112], ['11:00 AM', 120, 86], ['12:00 PM', 120, 41], ['1:00 PM', 120, 18]];
    const admin = browser(`<div class="tk-adm"><div class="tk-adm-top"><b>Time slots</b><span class="tk-sel">Lakeside Park · Sat, Jul 19 ▾</span><span class="tk-sel">Vehicle reservations</span></div>
<div class="tk-adm-h"><span>Arrival window</span><span>Sold</span><span>Limit</span></div>
${slots.map(([t, lim, sold], i) => `<div class="tk-adm-row" data-i="${i}" data-sold="${sold}" data-lim="${lim}"><span>${t}</span><span class="tk-bar"><b style="--w:${sold / lim}"></b></span><em data-sold-n>${sold}</em><span class="tk-lim">${lim}</span></div>`).join('')}
<div class="tk-adm-foot"><span>${svg(I.ticket)}Limit applies to tickets issued</span></div></div>`, 'tk-adm-shot');
    const vis = phone(`<div class="tk-av"><b>Choose an arrival time</b><span class="tk-av-d">Sat, Jul 19 · Lakeside Park</span>${slots.map(([t, lim, sold], i) => `<div class="tk-av-row${sold >= lim ? ' full' : ''}${i === 1 ? ' on' : ''}" data-i="${i}"><span>${t}</span><em>${sold >= lim ? 'Full' : `${lim - sold} left`}</em></div>`).join('')}</div>`, 'tk-av-phone');
    return `<section class="sec tk-cap g-white"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2><div><p class="tk-lead">${p0}</p></div></div>
<div class="tk-cap-grid"><!--mock--><div class="tk-cap-ui" aria-hidden="true" data-tk-cap>${admin}${vis}</div><!--/mock-->
<div class="tk-cap-t"><p>${p1}</p>
<div class="tk-vs"><!--mock--><div class="tk-vs-row" aria-hidden="true"><div><span>${svg(I.ticket)}Reservation limit</span><b>120</b><em>tickets issued</em></div><i>≠</i><div><span>${svg(I.qr)}Entry scans</span><b>97</b><em>arrivals scanned</em></div></div><!--/mock--><p>${p2}</p></div></div></div>
</div></section>`;
  }

  // 06 Add-ons: one realistic cart (admission, parking, ride credits) and, beside it, the
  // credentials it produces, each its own card checked by its own person. Removing an add-on
  // from the cart removes its credential (site.js, data-tk-cart).
  function addons(s) {
    const [p0, p1] = s.paras;
    const items = [['adm', I.ticket, 'Fair admission', '2 adults, 2 children', 36], ['park', I.car, 'Parking · Lot A', 'One vehicle', 10], ['ride', I.ride, 'Ride credits', '40 credits', 30]];
    const cart = `<div class="tk-cart"><div class="tk-cart-top"><b>Your order</b><span>Lakeside Summer Fair · Sat, Aug 16</span></div>
${items.map(([k, ic, n, d, p], i) => `<label class="tk-cart-row" data-k="${k}"><span class="tk-cart-ic">${svg(ic)}</span><span class="tk-cart-n"><b>${n}</b><em>${d}</em></span><b class="tk-cart-p">$${p}.00</b>${i ? `<input type="checkbox" checked tabindex="-1" data-k="${k}"><span class="tk-tog"></span>` : '<span class="tk-cart-req">Required</span>'}</label>`).join('')}
<div class="tk-cart-tot"><span>Total</span><b>$<span data-tk-tot>76</span>.00</b></div><span class="tk-cart-btn">Checkout</span></div>`;
    const creds = `<div class="tk-creds">
<div class="tk-cred tk-cred-adm" data-k="adm"><div class="tk-cred-top"><span>${svg(I.ticket)}Admission</span><em>4 tickets</em></div>${qr('tk-cred-qr')}<span class="tk-cred-by">${svg(I.user)}Checked by entrance staff</span></div>
<div class="tk-cred tk-cred-park" data-k="park"><div class="tk-cred-top"><span>${svg(I.car)}Parking</span><em>Lot A</em></div><span class="tk-plate"><small>CALIFORNIA</small>7KDL482</span><span class="tk-cred-by">${svg(I.user)}Checked by parking attendants</span></div>
<div class="tk-cred tk-cred-ride" data-k="ride"><div class="tk-cred-top"><span>${svg(I.ride)}Ride credits</span><em>Balance</em></div><b class="tk-cred-n">40<small>credits</small></b><span class="tk-cred-by">${svg(I.user)}Checked by ride operators</span></div></div>`;
    return `<section class="sec tk-add g-sky"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2><div><p class="tk-lead">${p0}</p></div></div>
<!--mock--><div class="tk-add-ui" aria-hidden="true" data-tk-cart>${cart}<svg class="tk-add-lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 50 C 40 50, 50 16, 100 16"/><path d="M0 50 H100"/><path d="M0 50 C 40 50, 50 84, 100 84"/></svg>${creds}${chalk('Remove an<br>add-on', 'dl', 'chalk-tk-add', { aim: '.tk-cart-row' })}</div><!--/mock-->
<div class="tk-add-foot"><p>${p1}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 07 Digital delivery: one large phone, the ticket at the front of the Yodel Wallet, with
  // Apple Wallet and Google Wallet buttons. The delivery switch (email or text) changes the
  // notification that arrives on the phone (site.js, data-tk-deliv).
  function delivery(s) {
    const [p0, p1] = s.paras;
    const screen = `<div class="tk-dl"><div class="tk-dl-note" data-m="mail">${svg(I.mail)}<span><b>Your tickets for Harbor Beach</b>Mail · now</span></div><div class="tk-dl-note" data-m="sms">${svg(I.sms)}<span><b>Harbor Beach: your tickets are ready</b>Messages · now</span></div>
<div class="tk-dl-w"><span class="tk-dl-k">Yodel Wallet</span>
<div class="tk-dl-card c3"><b>Lakeside Park</b><span>Annual vehicle pass</span></div><div class="tk-dl-card c2"><b>Northside Pool</b><span>6 visits left</span></div>
<div class="tk-dl-tk"><div class="tk-dl-tk-top"><b>Harbor Beach</b><span>Daily admission · Adult</span></div>${qr('tk-dl-qr')}<div class="tk-dl-tk-meta"><span>Sat, Jul 19</span><span>Ticket 1 of 2</span></div></div>
<div class="tk-dl-add"><span class="tk-wal tk-wal-a"><b></b>Add to Apple Wallet</span><span class="tk-wal tk-wal-g"><b>G</b>Add to Google Wallet</span></div></div></div>`;
    return `<section class="sec tk-dlv g-paper"><div class="in tk-dlv-grid">
<div class="tk-dlv-t"><h2>${s.h2}</h2><p class="tk-lead">${p0}</p>
<!--mock--><div class="tk-dlv-sw" aria-hidden="true" data-tk-sw><span>Delivered by</span><button type="button" tabindex="-1" data-m="mail" class="on">${svg(I.mail)}Email</button><button type="button" tabindex="-1" data-m="sms">${svg(I.sms)}Text</button></div><!--/mock-->
<p>${p1}</p>${outline(s.btns)}</div>
<!--mock--><div class="tk-dlv-art" aria-hidden="true" data-tk-deliv data-m="mail">${phone(screen, 'tk-dl-phone')}</div><!--/mock-->
</div></section>`;
  }

  // 08 Ticket protection: the live ticket's code redraws every few seconds while a captured
  // screenshot keeps the old one; a scan line passes both: valid, and code expired. Beside them,
  // the transfer screen. No promise of stopping all fraud.
  function protection(s) {
    const [p0, p1] = s.paras;
    const tkt = (cls, label) => phone(`<div class="tk-pr ${cls}"><div class="tk-pr-top"><b>Harbor Beach</b><span>Daily admission · Adult</span></div><div class="tk-pr-code">${qr('tk-pr-qr')}<span class="tk-pr-scan"></span></div><div class="tk-pr-live"><span class="tk-pr-ring"><svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/><circle class="v" cx="10" cy="10" r="8" pathLength="1"/></svg></span><span>${label}</span></div><div class="tk-pr-res"><b>${cls === 'live' ? svg(I.check) + 'Valid' : svg(I.x) + 'Code expired'}</b></div></div>`, `tk-pr-phone tk-pr-${cls}`);
    const transfer = phone(`<div class="tk-tr"><b>Transfer ticket</b><span class="tk-tr-tk">${svg(I.ticket)}Harbor Beach · Adult · Sat, Jul 19</span><span class="tk-tr-k">Send to</span><span class="tk-tr-in">sam@example.com</span><div class="tk-tr-rule">${svg(I.shield)}<span>Transfers allowed by Harbor Beach · once per ticket</span></div><span class="tk-tr-btn">${svg(I.share)}Share transfer link</span><span class="tk-tr-ok">${svg(I.check)}Sam received the ticket</span></div>`, 'tk-tr-phone');
    return `<section class="sec tk-prot g-forest forest"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2><div><p class="tk-lead">${sentences(p0).slice(0, 1).join(' ')}</p><p>${sentences(p0).slice(1).join(' ')}</p></div></div>
<!--mock--><div class="tk-prot-ui" aria-hidden="true" data-tk-live><div class="tk-prot-pair"><div class="tk-prot-col"><span class="tk-prot-k"><i class="on"></i>Active ticket</span>${tkt('live', 'Code refreshes')}</div><div class="tk-prot-col"><span class="tk-prot-k"><i></i>Screenshot</span>${tkt('shot', 'Captured 2 min ago')}</div></div>
<div class="tk-prot-tr"><span class="tk-prot-k"><i class="y"></i>Transfer</span>${transfer}</div></div><!--/mock-->
<p class="tk-prot-p1">${p1}</p>
</div></section>`;
  }

  // 09 Entry validation: a real entrance photograph with the validation result enlarged beside
  // it. Scans cycle through results; switching the scanner offline queues scans, and back online
  // they synchronize (site.js, data-tk-val).
  function validation(s) {
    const [p0, p1] = s.paras;
    const res = [['ok', 'Valid', 'Adult admission', 'Harbor Beach · Gate 2'], ['ok', 'Valid', 'Parking add-on', 'Lot A · 7KDL482'], ['warn', 'Already scanned', 'Child admission', 'Scanned at Gate 1 · 10:38 AM'], ['ok', 'Valid', 'Pool pass · 5 visits left', 'Northside Pool · Front desk']];
    const scan = phone(`<div class="tk-sc"><div class="tk-sc-top"><b>Gate 2 scanner</b><span class="tk-sc-net"><i></i><em class="on">Online</em><em class="off">Offline · <b data-q>0</b> queued</em></span></div>
<div class="tk-sc-res">${res.map(([c, t, k, w], i) => `<div class="tk-sc-r ${c}" data-i="${i}"><span class="tk-sc-ic">${svg(c === 'ok' ? I.check : I.clock)}</span><b>${t}</b><span>${k}</span><em>${w}</em></div>`).join('')}</div>
<div class="tk-sc-sync">${svg(I.repeat)}<span>Synchronized</span></div></div>`, 'tk-sc-phone');
    return `<section class="sec tk-val g-white"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2><div><p class="tk-lead">${p0}</p></div></div>
<div class="tk-val-grid"><div class="tk-val-ph">${picture('entrance-station', { sizes: '(max-width: 900px) 100vw, 60vw', alt: 'Staffed entrance station where tickets are validated' })}</div>
<!--mock--><div class="tk-val-ui" aria-hidden="true" data-tk-val data-net="on">${scan}<button type="button" tabindex="-1" class="tk-net-btn"><span class="tk-net-sw"><i></i></span><span class="on">Connection on</span><span class="off">Connection off</span></button></div><!--/mock--></div>
<div class="tk-val-foot"><p>${p1}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 10 On-site sales: the front desk photograph, a Clover Flex handheld in front of it running a
  // sale (items, total, tap to pay, a receipt printing), and the day's sales arriving from two
  // channels into one operation.
  function onsite(s) {
    const [p0, p1] = s.paras;
    const sale = handheld(`<div class="tk-pos"><div class="tk-pos-top"><b>Mobile Cashier</b><span>North Gate</span></div>${[['Adult admission', '2 × $12.00'], ['Child admission', '1 × $6.00'], ['Parking · Lot A', '1 × $10.00']].map(([n, p]) => `<div class="tk-pos-row"><span>${n}</span><em>${p}</em></div>`).join('')}<div class="tk-pos-tot"><span>Total</span><b>$40.00</b></div><span class="tk-pos-act"><span class="tk-pos-tap">${svg(I.card)}Tap, insert or swipe</span><span class="tk-pos-ok">${svg(I.check)}Approved</span></span></div>`, 'tk-pos-dev');
    return `<section class="sec tk-site g-paper"><div class="in tk-site-grid">
<div class="tk-site-t"><h2>${s.h2}</h2><p class="tk-lead">${p0}</p><p>${p1}</p>${outline(s.btns)}
<!--mock--><div class="tk-chan" aria-hidden="true" data-moment><div class="tk-chan-in"><span>${svg(I.globe)}Online<b>1,204</b></span><span>${svg(I.card)}At the gate<b>318</b></span></div><i class="tk-chan-j"></i><div class="tk-chan-out"><b>Saturday · one operation</b><span>1,522 tickets</span></div></div><!--/mock--></div>
<div class="tk-site-art"><div class="tk-site-ph">${picture('visitor-desk', { sizes: '(max-width: 900px) 100vw, 50vw', alt: 'Front desk at a visitor center where staff sell tickets' })}</div><!--mock--><div class="tk-site-dev" aria-hidden="true" data-moment>${sale}<div class="tk-rcpt"><b>Lakeside Parks</b><span>North Gate · Sat 10:42</span>${[['Adult × 2', '$24.00'], ['Child × 1', '$6.00'], ['Parking', '$10.00']].map(([n, v]) => `<span class="ln"><i>${n}</i><i>${v}</i></span>`).join('')}<span class="ln tot"><i>Total</i><i>$40.00</i></span></div></div><!--/mock--></div>
</div></section>`;
  }

  // 11 Eligibility: the applicant's upload on a phone, the staff review screen beside it. The
  // story plays: a blurry upload, a request for a clearer document, the new upload, approval,
  // and the discounted pass available to buy (site.js, data-tk-elig). Synthetic details.
  function eligibility(s) {
    const [p0, p1] = s.paras;
    const app = phone(`<div class="tk-ap"><b>Resident season pass</b><span class="tk-ap-k">Proof of residency</span><div class="tk-ap-doc"><span class="tk-ap-file">${svg(I.doc)}<em class="a">utility-bill.jpg</em><em class="b">utility-bill-2.jpg</em></span><span class="tk-ap-st"><em class="s1">Submitted</em><em class="s2">Clearer copy requested</em><em class="s3">Resubmitted</em><em class="s4">Approved</em></span></div><span class="tk-ap-btn">${svg(I.upload)}Upload document</span><span class="tk-ap-buy">${svg(I.ticket)}Buy resident pass · $45</span></div>`, 'tk-ap-phone');
    const rev = browser(`<div class="tk-rv"><div class="tk-rv-top"><b>Eligibility review</b><span class="tk-sel">Resident season pass ▾</span></div><div class="tk-rv-main"><div class="tk-rv-doc"><span class="tk-rv-img"><i></i><i></i><i></i><i></i></span><em>utility-bill.jpg</em></div>
<div class="tk-rv-info"><span>Applicant<b>Jordan Rivera</b></span><span>Address<b>Elm Street, Northside</b></span><span>Program<b>Resident pricing</b></span><div class="tk-rv-act"><span class="req">Request clearer document</span><span class="ok">Approve</span></div><span class="tk-rv-note">Approved by A. Chen · 2:14 PM</span></div></div></div>`, 'tk-rv-shot');
    return `<section class="sec tk-elig g-mint"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2><div><p class="tk-lead">${p0}</p></div></div>
<!--mock--><div class="tk-elig-ui" aria-hidden="true" data-tk-elig data-s="0">${app}<svg class="tk-elig-line" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 10 H100"/></svg>${rev}</div><!--/mock-->
<div class="tk-elig-foot"><p>${p1}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 12 Analytics: one large dashboard with two views a tab apart, sales and validation, so the
  // two are never mixed. Arrivals are scans by hour, never "people inside".
  function analytics(s) {
    const [p0, p1] = s.paras;
    const types = [['Adult admission', 18420, 1], ['Child admission', 6210, .34], ['Parking add-on', 9870, .54], ['Multi-visit packs', 4360, .24]];
    const sales = `<div class="tk-an-v" data-v="sales"><div class="tk-kpis">${[['Revenue', '$38,860'], ['Orders', '2,914'], ['Tickets sold', '6,402'], ['Refunds', '$312']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
<div class="tk-an-g"><div class="tk-an-p"><span class="tk-an-k">Revenue by ticket type</span>${types.map(([n, v, w], i) => `<div class="tk-hb"><span>${n}</span><span class="tk-hb-b"><b style="--w:${w};--i:${i}"></b></span><em>$${v.toLocaleString('en-US')}</em></div>`).join('')}</div>
<div class="tk-an-p"><span class="tk-an-k">Transactions</span>${[['#40218', 'Online · Apple Pay', '$40.00'], ['#40217', 'North Gate · Card', '$24.00'], ['#40216', 'Online · Card', '$76.00'], ['#40215', 'Online · Google Pay', '$12.00']].map(([n, c, v]) => `<div class="tk-tx"><b>${n}</b><span>${c}</span><em>${v}</em></div>`).join('')}</div></div></div>`;
    const hours = [12, 34, 58, 72, 64, 48, 40, 52, 30, 14];
    const val = `<div class="tk-an-v" data-v="val"><div class="tk-kpis">${[['Scans', '5,987'], ['Valid', '5,902'], ['Already scanned', '61'], ['Entrances', '3']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
<div class="tk-an-g"><div class="tk-an-p"><span class="tk-an-k">Scanned arrivals by hour</span><div class="tk-vb">${hours.map((v, i) => `<i style="--h:${v / 72};--i:${i}"><em>${8 + i}</em></i>`).join('')}</div></div>
<div class="tk-an-p"><span class="tk-an-k">Scans by entrance</span>${[['North Gate', 2841, 1], ['Beach Gate', 2106, .74], ['Lot A', 1040, .37]].map(([n, v, w], i) => `<div class="tk-hb"><span>${n}</span><span class="tk-hb-b"><b style="--w:${w};--i:${i}"></b></span><em>${v.toLocaleString('en-US')}</em></div>`).join('')}</div></div></div>`;
    const dash = browser(`<div class="tk-an"><div class="tk-an-top"><b>Reporting</b><span class="tk-an-tabs"><button type="button" tabindex="-1" data-v="sales" class="on">Sales</button><button type="button" tabindex="-1" data-v="val">Validation</button></span><span class="tk-sel">All locations ▾</span><span class="tk-sel">Jul 1 – Jul 31 ▾</span></div>${sales}${val}</div>`, 'tk-an-shot');
    return `<section class="sec tk-ana g-white"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2><div><p class="tk-lead">${p0}</p></div></div>
<!--mock--><div class="tk-an-wrap" aria-hidden="true" data-tk-an data-v="sales" data-moment>${dash}${chalk('Switch views', 'dl', 'chalk-tk-an', { aim: '.tk-an-tabs button' })}</div><!--/mock-->
<div class="tk-ana-foot"><p>${p1}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 13 Places: five destination photographs, parks larger, concise text beneath each, each
  // card linked to its own industry page.
  function places(s) {
    const photos = ['lakeside-trail', 'beach', 'festival-evening', 'outdoor-pool', 'museum-gallery'];
    const items = s.cards.map((c, i) => {
      const m = c.body.match(/^(.*?)\s*(Explore .+)$/);
      const body = m ? m[1] : c.body;
      const link = c.a.href ? `<a class="tk-more" href="${c.a.href}">${m ? m[2] : 'Explore'}${svg(I.arrow)}</a>` : '';
      return `<li class="tk-pl tk-pl-${i}" style="--i:${i}"><div class="tk-pl-ph">${picture(photos[i], { sizes: i ? '(max-width: 900px) 100vw, 25vw' : '(max-width: 900px) 100vw, 50vw', alt: '' })}</div><h3>${c.a.title}</h3><p>${body}</p>${link}</li>`;
    }).join('');
    return `<section class="sec tk-places g-paper"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2></div>
<ul class="tk-pl-grid" data-moment>${items}</ul>
</div></section>`;
  }

  // 14 Customer evidence: the City of Long Beach, set as a story beside a beach photograph and
  // the daily pass on a phone. No measured claims.
  function evidence(s) {
    const c = s.cards[0];
    const pass = phone(`<div class="tk-lb"><div class="tk-lb-top"><b>City of Long Beach</b><span>Daily beach pass</span></div>${qr('tk-lb-qr')}<div class="tk-lb-meta"><span>Adult · Non-resident</span><span>Valid today</span></div></div>`, 'tk-lb-phone');
    return `<section class="sec tk-ev g-forest forest"><div class="in tk-ev-grid">
<div class="tk-ev-art"><div class="tk-ev-ph">${picture('boardwalk', { sizes: '(max-width: 900px) 100vw, 50vw', alt: 'Boardwalk beside a public beach' })}</div><!--mock--><div aria-hidden="true">${pass}<span class="tk-ev-yr">2021</span></div><!--/mock--></div>
<div class="tk-ev-t"><h2>${s.h2}</h2><div class="tk-ev-org"><img src="/assets/logos/long-beach.webp" alt="" width="56" height="56" loading="lazy" decoding="async"><h3>${c.a.title}</h3></div>
${sentences(c.body).map((t, i) => `<p${i ? '' : ' class="tk-lead"'}>${t}</p>`).join('')}${outline(s.btns)}</div>
</div></section>`;
  }

  // 15 Implementation: four steps on one perforated line, generous and quiet; a ticket travels
  // the line as the section comes into view. No timeline promised.
  function implementation(s) {
    const steps = s.steps.map((st, i) => `<li class="tk-im" style="--i:${i}"><span class="tk-im-n">${st.num}</span><h3>${st.h}</h3><p>${st.p}</p></li>`).join('');
    return `<section class="sec tk-imp g-white"><div class="in">
<div class="tk-head"><h2>${s.h2}</h2></div>
<div class="tk-im-wrap" data-moment><span class="tk-im-line" aria-hidden="true"><!--mock--><i class="tk-im-tk">${svg(I.ticket)}</i><!--/mock--></span><ol class="tk-ims">${steps}</ol></div>
</div></section>`;
  }

  // 17 Closing: the whole band is a ticket: a perforation and two notches, the headline on the
  // body, a single primary action on the stub.
  function closing(s) {
    return `<section class="sec tk-end g-paper"><div class="in"><div class="tk-end-tk"><div class="tk-end-b"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div><div class="tk-end-s">${buttons(s.btns.map((b) => ({ ...b, a: { ...b.a, variant: 'primary' } })))}<!--mock--><span class="tk-end-admit" aria-hidden="true">ADMIT ONE · YOUR VENUE</span><!--/mock--></div></div></div></section>`;
  }

  const byN = { '01': hero, '02': problem, '03': branded, '04': types, '05': capacity, '06': addons, '07': delivery, '08': protection, '09': validation, '10': onsite, '11': eligibility, '12': analytics, '13': places, '14': evidence, '15': implementation, '17': closing };
  return (s) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    return null;
  };
}
