// Yodel Tix homepage (page 29, /ticketing), from Yodel_Ticketing_Homepage_Content_and_SEO.pdf.
//
// The event ticketing line. One idea runs through the page: a guest's ticket, from the page they
// buy it on to the gate where it is scanned. The hero puts a real purchase beside a concert crowd;
// the event page section rethemes one page for three kinds of event; the features run as a single
// journey from setup to scan; the extras section builds a cart whose items each get their own
// credential; the box office sits on an entrance photograph; the solutions are five photographs;
// the report shows sales and admissions as demo data; Belmont closes the page.
//
// Every word of copy comes from the content document (read from the raw section lines).
// Screens are drawn in HTML with sample data, wrapped in <!--mock--> and hidden from screen
// readers; fictional event names are marked as illustrative. Photographs are stand-ins
// (src/content/photo-credits.json).

const mock = (html) => `<!--mock-->${html}<!--/mock-->`;
const I = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  chat: '<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/><path d="M8.5 10.5h7M8.5 13.5h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h1.5m6 0h1.5"/>',
  wheel: '<circle cx="12" cy="10" r="6.5"/><path d="M12 3.5v13M5.5 10h13M7.4 5.4l9.2 9.2m0-9.2l-9.2 9.2M8 21l4-4.5 4 4.5"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
  wifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.7 15.8a5 5 0 016.6 0"/><circle cx="12" cy="19" r="1.2"/>',
  sliders: '<path d="M4 7h10m4 0h2M4 17h4m4 0h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.8-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4M14.5 13.5h3"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.4 5.2 3.4 8.5s-1 6.1-3.4 8.5c-2.4-2.4-3.4-5.2-3.4-8.5s1-6.1 3.4-8.5z"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  browser: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18M6 6.8h.01M8.5 6.8h.01"/>',
  wallet: '<path d="M4 7a2 2 0 012-2h11v4"/><path d="M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2z"/><circle cx="16" cy="14" r="1.2"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/>',
  box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  party: '<path d="M4 20l5-14 9 9z"/><path d="M14 4l1 2M19 6l-2 1M20 11h-2M13 9c1-2 3-3 5-3"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k]}</svg>`;

// A QR-like grid drawn from a seed; "moving" codes swap between two seeds.
function qr(seed, n = 11) {
  let x = seed, cells = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const finder = (r < 3 && c < 3) || (r < 3 && c >= n - 3) || (r >= n - 3 && c < 3);
    x = (x * 9301 + 49297) % 233280;
    if (finder || x / 233280 > 0.52) cells += `<i style="grid-area:${r + 1}/${c + 1}"${finder ? ' class="f"' : ''}></i>`;
  }
  return `<span class="tx-qr" style="--n:${n}">${cells}</span>`;
}

// Three kinds of event, one page: the theme switcher in "Make the first impression count."
// Names are fictional and marked as illustrative.
const THEMES = [
  { key: 'festival', label: 'music festival', name: 'Riverside Sound Festival', date: 'Aug 14–16', place: 'Riverside Park', tickets: [['General admission', '$89'], ['VIP weekend', '$219'], ['Parking', '$20']], glyph: 'RS' },
  { key: 'museum', label: 'museum exhibition', name: 'Light & Form', date: 'Opens Sep 6', place: 'City Art Museum', tickets: [['Timed entry, 10:00', '$24'], ['Timed entry, 11:30', '$24'], ['Members', 'Free']], glyph: 'LF' },
  { key: 'party', label: 'party', name: 'Summer Garden Party', date: 'Jul 27, 6 pm', place: 'The Old Orchard', tickets: [['Guest', '$35'], ['Guest + dinner', '$65'], ['Under 12', '$10']], glyph: 'SG' },
];

function eventPage(t) {
  const rows = t.tickets.map(([n, p], i) => `<li><span>${n}</span><b>${p}</b><span class="tx-step"><i>−</i><em>${i === 0 ? 2 : 0}</em><i>+</i></span></li>`).join('');
  return `<div class="tx-ep" data-theme="${t.key}">
<div class="tx-ep-bar"><i></i><i></i><i></i><span>tickets.example/${t.key}</span></div>
<div class="tx-ep-hero"><span class="tx-ep-logo">${t.glyph}</span><span class="tx-ep-art"></span><div><small>${t.date} · ${t.place}</small><strong>${t.name}</strong></div></div>
<div class="tx-ep-body"><ul class="tx-ep-list">${rows}</ul><span class="tx-ep-btn">Get tickets</span></div>
</div>`;
}
function eventPhone(t) {
  return `<div class="tx-ph" data-theme="${t.key}"><div class="tx-ph-in">
<div class="tx-ph-top"><span class="tx-ep-logo">${t.glyph}</span><b>${t.name}</b></div>
<div class="tx-ph-sum"><span>${t.tickets[0][0]} × 2</span><b>${t.tickets[0][1].replace(/\d+/, (d) => String(d * 2))}</b></div>
<span class="tx-pay tx-pay-apple">Apple Pay</span><span class="tx-pay tx-pay-g">Google Pay</span><span class="tx-pay tx-pay-card">Card</span>
</div></div>`;
}

export function makeTix({ button, picture, esc }) {
  return (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const text = (s) => s.lines.filter((l) => !/^(CTA:|Form )/.test(l)).map(esc);
    const btn = (s, i, variant, extra = {}) => button({ variant, size: 'lg', href: s.btns[i].href, ...extra }, s.btns[i].text);

    // ------------------------------------------------------------------------------- 01 hero
    const hero = S['01'];
    const [h1, heroLead] = text(hero);
    const t0 = THEMES[0];
    const heroHtml = `<section class="tx-hero" data-enter>
<div class="tx-hero-ph">${picture('tix-concert', { eager: true, sizes: '100vw' })}<span class="tx-hero-shade"></span></div>
<div class="in tx-hero-in">
<div class="tx-hero-copy"><h1>${h1}</h1><p class="lead">${heroLead}</p><div class="row">${btn(hero, 0, 'sun')}${btn(hero, 1, 'outline')}</div></div>
<div class="tx-hero-vis">${mock(`<div class="tx-hero-stack" aria-hidden="true">
<div class="tx-phone"><div class="tx-phone-in">
<div class="tx-phone-art"><span class="tx-ep-logo">${t0.glyph}</span><small>${t0.date}</small><strong>${t0.name}</strong></div>
<ul class="tx-phone-list"><li><span>General admission</span><b>$89</b><em>2</em></li><li><span>Parking</span><b>$20</b><em>1</em></li></ul>
<div class="tx-phone-total"><span>Total</span><b>$198.00</b></div>
<span class="tx-pay tx-pay-apple">Apple Pay</span>
</div></div>
<div class="tx-ticket"><span class="tx-ticket-top"><small>Yodel Wallet</small><b>General admission</b><span>${t0.name} · Aug 14</span></span><span class="tx-ticket-qr">${qr(7)}${qr(31)}</span><span class="tx-ticket-foot">Valid for 1 · Gate A</span></div>

</div>`)}</div>
</div>
</section>`;

    // ---------------------------------------------------------------- 02 custom event pages
    const ev = S['02'];
    const [evA, evB] = text(ev);
    const pages = THEMES.map((t, i) => `<div class="tx-studio-slot${i === 0 ? ' on' : ''}" data-k="${t.key}">${eventPage(t)}${eventPhone(t)}</div>`).join('');
    const swatches = THEMES.map((t, i) => `<button type="button" class="tx-sw tx-sw-${t.key}" data-k="${t.key}" aria-pressed="${i === 0}" aria-label="Show the ${t.label} example"><span></span></button>`).join('');
    const evHtml = `<section class="sec g-paper tx-ev" id="event-pages">
<div class="in tx-ev-grid">
<div class="tx-ev-copy"><h2>${ev.h2}</h2><p class="tx-big">${evA}</p><p>${evB}</p><div class="row">${btn(ev, 0, 'outline')}</div></div>
<div class="tx-studio" data-tx-studio>
<div class="tx-studio-stage">${mock(`<div aria-hidden="true">${pages}</div>`)}</div>
<div class="tx-sws" role="group" aria-label="Event page examples">${swatches}</div>
</div>
</div>
</section>`;

    // ------------------------------------------------------------------------- 03 features
    const ft = S['03'];
    const [ftIntro, ...ftSteps] = text(ft);
    const screens = [
      `<div class="tx-scr tx-scr-setup"><span class="tx-scr-h">${svg('sliders')}Ticket categories</span><ul><li><b>General admission</b><span>$45</span><i class="on"></i></li><li><b>Timed entry</b><span>$30</span><i class="on"></i></li><li><b>Premium</b><span>$120</span><i></i></li></ul><span class="tx-scr-cap"><em style="--v:.72"></em>Availability 720 / 1,000</span></div>`,
      `<div class="tx-scr tx-scr-pay"><span class="tx-scr-h">${svg('card')}Checkout</span><span class="tx-pay tx-pay-apple">Apple Pay</span><span class="tx-pay tx-pay-g">Google Pay</span><span class="tx-pay tx-pay-card">Card</span><span class="tx-scr-ok">${svg('check')}Added to Yodel Wallet</span></div>`,
      `<div class="tx-scr tx-scr-scan"><span class="tx-scr-h">${svg('scan')}Validate</span><span class="tx-scan-qr">${qr(19, 9)}${qr(43, 9)}<span class="tx-beam"></span></span><span class="tx-scr-ok">${svg('check')}Valid · General admission</span></div>`,
    ];
    const steps = ftSteps.map((p, i) => {
      const m = p.match(/^(.*?\.)\s+(.*)$/);
      return `<li class="tx-f" style="--i:${i}"><span class="tx-f-n">0${i + 1}</span><h3>${m[1]}</h3><p>${m[2]}</p>${mock(`<div aria-hidden="true">${screens[i]}</div>`)}</li>`;
    }).join('');
    const ftHtml = `<section class="sec g-white tx-ft" id="features" data-moment>
<div class="in">
<div class="split-head tx-head"><h2>${ft.h2}</h2><p>${ftIntro}</p></div>
<div class="tx-journey"><span class="tx-line" aria-hidden="true"><i></i></span><ol class="tx-fs">${steps}</ol></div>
<div class="row">${btn(ft, 0, 'primary')}</div>
</div>
</section>`;

    // ------------------------------------------------------------------- 04 additional revenue
    const rv = S['04'];
    const [rvA, rvB] = text(rv);
    // Each extra is its own line item with its own credential: never one code for everything.
    const EXTRAS = [
      { k: 'admission', name: 'Admission', price: 18, fixed: true, ic: 'ticket', cred: `<span class="tx-cr-k">Admission</span><b>County Fair · Sat</b>${qr(5, 9)}` },
      { k: 'parking', name: 'Parking', price: 12, ic: 'car', cred: '<span class="tx-cr-k">Parking</span><b>Lot B · 1 vehicle</b><span class="tx-cr-plate">7KDR 214</span>' },
      { k: 'rides', name: 'Ride credits', price: 25, ic: 'wheel', cred: '<span class="tx-cr-k">Ride credits</span><b>Balance</b><span class="tx-cr-bal"><em>20</em> credits</span>' },
      { k: 'premium', name: 'Premium admission', price: 30, ic: 'star', cred: `<span class="tx-cr-k">Premium admission</span><b>Grandstand seating area</b>${qr(23, 9)}` },
    ];
    const chips = EXTRAS.filter((x) => !x.fixed).map((x) => `<button type="button" class="tx-chip" data-k="${x.k}" aria-pressed="${x.k !== 'premium'}">${svg('plus')}${x.name}</button>`).join('');
    const lines = EXTRAS.map((x) => `<li data-k="${x.k}"${x.fixed || x.k !== 'premium' ? ' class="on"' : ''} data-p="${x.price}"><span class="tx-li-ic">${svg(x.ic)}</span><span>${x.name}</span><b>$${x.price}.00</b></li>`).join('');
    const creds = EXTRAS.map((x, i) => `<div class="tx-cr tx-cr-${x.k}${x.fixed || x.k !== 'premium' ? ' on' : ''}" data-k="${x.k}" style="--i:${i}">${x.cred}</div>`).join('');
    const rvHtml = `<section class="sec g-mint tx-rv" data-tx-cart>
<div class="in tx-rv-grid">
<div class="tx-rv-copy"><h2>${rv.h2}</h2><p class="tx-big">${rvA}</p><p>${rvB}</p>
<div class="tx-chips" role="group" aria-label="Extras">${chips}</div>
<div class="row">${btn(rv, 0, 'outline')}</div></div>
<div class="tx-rv-vis">${mock(`<div class="tx-rv-stage" aria-hidden="true">
<div class="tx-cart"><span class="tx-cart-h">Your order <small>Sample prices</small></span><ul>${lines}</ul><div class="tx-cart-t"><span>Total</span><b data-total>$55.00</b></div><span class="tx-ep-btn">Pay now</span></div>
<div class="tx-creds">${creds}</div>
</div>`)}</div>
</div>
</section>`;

    // --------------------------------------------------------------------- 05 on-site operations
    const op = S['05'];
    const [opA, opB] = text(op);
    const opHtml = `<section class="tx-op" data-moment>
<div class="tx-op-ph">${picture('tix-entrance', { sizes: '100vw' })}<span class="tx-op-shade"></span></div>
<div class="in tx-op-in">
<div class="tx-op-card"><h2>${op.h2}</h2><p class="tx-big">${opA}</p><p>${opB}</p><div class="row">${btn(op, 0, 'primary')}</div></div>
<div class="tx-op-dev">${mock(`<div class="tx-devs" aria-hidden="true">
<div class="tx-flex"><div class="tx-flex-scr"><span class="tx-flex-h">Box office · Main entrance</span><span class="tx-flex-amt">$90.00</span><span class="tx-flex-li">General admission × 2</span><span class="tx-flex-tap">${svg('card')}Tap, insert or swipe</span><span class="tx-flex-ok">${svg('check')}Approved</span></div><span class="tx-flex-pad"></span></div>
<div class="tx-vph"><div class="tx-vph-in"><span class="tx-vph-h">${svg('scan')}Scan tickets</span><span class="tx-vph-res">${svg('check')}<b>Valid</b><small>General admission</small></span><span class="tx-vph-off">${svg('wifi')}Offline · will sync</span></div></div>
</div>`)}</div>
</div>
</section>`;

    // ---------------------------------------------------------------------------- 06 solutions
    const so = S['06'];
    // Card anchors, opened from the Yodel Ticketing menu's Solutions group.
    const SC_ID = ['fairs', 'museums', 'concerts', 'parties', 'sporting'];
    const PH = ['fair-night', 'museum-gallery', 'tix-arena', 'tix-street-dance', 'tix-youth-match'];
    const cards = so.cards.map((c, i) => {
      const inner = `<span class="tx-sc-ph">${picture(PH[i], { sizes: i < 2 ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 900px) 100vw, 33vw' })}</span><span class="tx-sc-t"><h3>${c.a.title}</h3><p>${c.body}</p>${c.a.href ? `<span class="tx-sc-go">Explore ${c.a.title.replace(/\.$/, '').toLowerCase()}${svg('arrow')}</span>` : ''}</span>`;
      return `<li class="tx-sc${i < 2 ? ' tx-sc-lg' : ''}" id="${SC_ID[i]}">${c.a.href ? `<a class="tx-sc-a" href="${c.a.href}">${inner}</a>` : `<div class="tx-sc-a">${inner}</div>`}</li>`;
    }).join('');
    const soHtml = `<section class="sec g-paper tx-so" id="solutions">
<div class="in">
<div class="sec-head"><h2>${so.h2}</h2></div>
<ul class="tx-scs">${cards}</ul>
<div class="row">${btn(so, 0, 'outline')}</div>
</div>
</section>`;

    // ---------------------------------------------------------------------------- 07 analytics
    const an = S['07'];
    const [anA, anB] = text(an);
    // Demo data. Tickets sold before each day and admissions validated on the day; the scan
    // count is admissions recorded, not people on site.
    const DAYS = [['Thu', 4200, 3600], ['Fri', 6900, 6100], ['Sat', 9800, 8700], ['Sun', 8100, 7000]];
    const max = 10000;
    const bars = DAYS.map(([d, sold, scanned], i) => `<li style="--i:${i}"><span class="tx-b tx-b-s" style="--h:${sold / max}"><em>${sold.toLocaleString('en-US')}</em></span><span class="tx-b tx-b-v" style="--h:${scanned / max}"><em>${scanned.toLocaleString('en-US')}</em></span><small>${d}</small></li>`).join('');
    const gates = [['Main gate', 62], ['North gate', 24], ['Parking A', 14]];
    const anHtml = `<section class="sec g-white tx-an" data-moment>
<div class="in tx-an-grid">
<div class="tx-an-copy"><h2>${an.h2}</h2><p class="tx-big">${anA}</p><p>${anB}</p><div class="row">${btn(an, 0, 'primary')}</div></div>
<div class="tx-an-vis">${mock(`<div class="tx-rep" aria-hidden="true">
<div class="tx-rep-h"><b>Event overview</b><span class="tx-demo">Demo data</span></div>
<div class="tx-kpis"><span><small>Tickets sold</small><b>29,000</b></span><span><small>Revenue</small><b>$1.42M</b></span><span><small>Admissions validated</small><b>25,400</b></span></div>
<div class="tx-chart"><ul>${bars}</ul><span class="tx-key"><i class="s"></i>Tickets sold <i class="v"></i>Admissions validated</span></div>
<div class="tx-gates"><small>Validations by entrance, Sat</small>${gates.map(([g, v], i) => `<span style="--v:${v / 100};--i:${i}"><b>${g}</b><em></em><i>${v}%</i></span>`).join('')}</div>
</div>`)}</div>
</div>
</section>`;

    // ------------------------------------------------------------------- 08 proof and closing
    const pr = S['08'];
    const lines8 = pr.lines.filter((l) => !l.startsWith('CTA:'));
    const story = esc(lines8[0]);
    const metrics = lines8[1].split(' • ').map((m) => { const [, n, rest] = m.match(/^([\d,]+\+)\s+(.*)$/); return [n, esc(rest)]; });
    const closeH = esc(lines8.find((l) => l.startsWith('### ')).slice(4));
    const closeP = esc(lines8[lines8.length - 1]);
    const caseBtn = pr.btns.find((b) => /case study/i.test(b.text));
    const demoBtn = pr.btns.find((b) => /demo/i.test(b.text));
    const count = (n) => { const v = +n.replace(/\D/g, ''); return `<span class="tx-num" data-to="${v}">${n}</span>`; };
    const prHtml = `<section class="sec g-forest forest tx-pr" data-moment>
<div class="in">
<div class="tx-pr-ph">${picture('race-finish', { sizes: '(max-width: 900px) 100vw, 1320px' })}<span class="tx-pr-shade"></span><span class="tx-pr-tag">${svg('car')}2024 Belmont Stakes Racing Festival</span></div>
<div class="tx-pr-body">
<div class="tx-pr-story"><h2>${pr.h2}</h2><p>${story}</p>${button({ variant: 'sun', size: 'lg', href: caseBtn.href }, caseBtn.text)}</div>
<ul class="tx-ms">${metrics.map(([n, l], i) => `<li style="--i:${i}">${count(n)}<span class="tx-ml">${l}</span></li>`).join('')}</ul>
</div>
<div class="tx-strip"><div><h3>${closeH}</h3><p>${closeP}</p></div>${button({ variant: 'sun', size: 'lg', href: demoBtn.href }, demoBtn.text)}</div>
</div>
</section>`;

    return [heroHtml, evHtml, ftHtml, rvHtml, opHtml, soHtml, anHtml, prHtml].join('\n');
  };
}

// Shared with the Yodel Ticketing feature, event page and solution pages (src/tixpages.mjs).
export { I, svg, qr, THEMES, eventPage, eventPhone };
