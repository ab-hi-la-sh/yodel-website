// About page (page 24), from the client's new About copy (2026-12-04).
//
// One idea runs through it: "The world is waiting outside. We're building a better way in."
// The hero opens like a tunnel mouth onto the valley; the origin story untangles a busy entrance
// into one connected platform as it is read; two small demonstrations turn a license plate into
// a pass and a ticket booth into a handheld; the customer sentence filters the logo wall; and the
// closing line opens a second doorway as it scrolls into view.
//
// Every word of copy comes from the content document. Illustrations are drawn in SVG and HTML
// with sample data, wrapped in <!--mock--> and hidden from screen readers. Photographs are
// stand-ins (src/content/photo-credits.json).

const I = {
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h1.5m6 0h1.5"/>',
  badge: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  shield: '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 10h8M8 14h5"/>',
  hand: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 7h6v5H9zM10 16h4"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/>',
  chat: '<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/><path d="M8.5 9.5h7m-7 3.5h4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k]}</svg>`;
const mock = (html) => `<!--mock-->${html}<!--/mock-->`;
const paras = (s) => (s.paras.length ? s.paras : s.scenarios.map((x) => `${x.label} ${x.text}`));

// The sentence "Today, Yodel brings together ..." names seven things; each is a product page.
const PRODUCTS = [
  ['digital ticketing', 'Ticketing', '/products/ticketing', 'ticket'],
  ['vehicle passes', 'Pay by Plate', '/products/pay-by-plate', 'car'],
  ['eligibility verification', 'Discount Pass Verification', '/products/discount-pass-verification', 'badge'],
  ['parking enforcement', 'Parking Enforcement', '/products/parking-enforcement', 'shield'],
  ['mobile payments', 'Mobile Cashier', '/products/mobile-cashier', 'hand'],
  ['analytics', 'Analytics', '/products/analytics', 'chart'],
  ['AI-powered visitor assistance.', 'Chatterpillar', '/products/chatterpillar', 'chat'],
];

// The customer sentence names four kinds of organization; each lights up its marks.
// Which customer belongs to which kind needs the client's confirmation.
const KINDS = [
  ['statewide park systems', 'parks', ['Massachusetts DCR', 'Minnesota DNR']],
  ['municipal beaches', 'beaches', ['City of Long Beach, NY', 'Town of Babylon, NY', 'City of Myrtle Beach, SC', 'City of Evanston, IL']],
  ['major sporting events', 'events', ['Belmont Stakes', 'Saratoga Race Course']],
  ['transportation infrastructure', 'transport', ['Alaska DOT&amp;PF']],
];

// ------------------------------------------------------------------------- the origin stage
// Four frames, one per paragraph: a congested entrance with a copied ticket; three systems that
// do not talk to each other; the moment of an idea; one connected platform.
const stage = () => `<svg class="ab-svg" viewBox="0 0 520 520" aria-hidden="true">
<g class="ab-f ab-f0">
  <text class="ab-lbl" x="120" y="96">Ticket fraud</text>
  <g class="ab-tix" transform="translate(30 6) scale(1.4)">
    <g class="ab-tk ab-tk-a" transform="translate(70 92)"><rect width="150" height="78" rx="10"/><path d="M104 0v78" stroke-dasharray="4 5"/><rect x="16" y="18" width="64" height="9" rx="4.5" class="ab-fillg"/><rect x="16" y="36" width="44" height="7" rx="3.5" class="ab-fillm"/><rect x="16" y="52" width="54" height="7" rx="3.5" class="ab-fillm"/></g>
    <g class="ab-tk ab-tk-b" transform="translate(96 110)"><rect width="150" height="78" rx="10"/><path d="M104 0v78" stroke-dasharray="4 5"/><rect x="16" y="18" width="64" height="9" rx="4.5" class="ab-fillr"/><rect x="16" y="36" width="44" height="7" rx="3.5" class="ab-fillm"/><rect x="16" y="52" width="54" height="7" rx="3.5" class="ab-fillm"/><g transform="translate(112 22)"><circle r="15" cx="13" cy="15" class="ab-warn"/><path d="M13 8v9m0 4v.5" class="ab-warn-i"/></g></g>
  </g>
  <text class="ab-lbl" x="40" y="352">Congestion</text>
  <path class="ab-road" d="M20 392H500"/>
  <path class="ab-road-mid" d="M20 392H500"/>
  <g class="ab-booth" transform="translate(392 300)"><rect x="0" y="18" width="70" height="74" rx="6"/><path d="M-6 18h82l-8-18H2z" class="ab-fills"/><rect x="12" y="34" width="46" height="26" rx="4" class="ab-fillsky"/></g>
  <path class="ab-arm" d="M392 372H300" />
  <g class="ab-queue">${[0, 1, 2, 3, 4, 5].map((i) => `<g class="ab-car" style="--i:${i}" transform="translate(${248 - i * 44} 376)"><rect width="36" height="22" rx="7"/><circle cx="9" cy="23" r="4"/><circle cx="27" cy="23" r="4"/></g>`).join('')}</g>
</g>
<g class="ab-f ab-f1">
  <path class="ab-broken" d="M160 176L250 260M360 176L270 260M260 290V350"/>
  <g class="ab-x" transform="translate(222 232)"><path d="M-8-8l16 16M8-8l-16 16"/></g>
  <g class="ab-x" transform="translate(298 232)"><path d="M-8-8l16 16M8-8l-16 16"/></g>
  <g class="ab-x" transform="translate(260 322)"><path d="M-8-8l16 16M8-8l-16 16"/></g>
  <g class="ab-sys ab-sys-a" transform="translate(66 64)"><rect width="128" height="104" rx="16"/><g transform="translate(40 18)"><rect width="48" height="62" rx="6" class="ab-fills"/><circle cx="24" cy="12" r="6" class="ab-fillw"/><rect x="10" y="30" width="28" height="6" rx="3" class="ab-fillw"/><rect x="10" y="42" width="20" height="6" rx="3" class="ab-fillw"/></g></g>
  <text class="ab-lbl" x="66" y="196">Physical permits</text>
  <g class="ab-sys ab-sys-b" transform="translate(326 64)"><rect width="128" height="104" rx="16"/><g transform="translate(34 16)"><rect width="60" height="70" rx="8" class="ab-fillg"/><rect x="10" y="10" width="40" height="20" rx="3" class="ab-fillw"/><circle cx="18" cy="44" r="4" class="ab-fillw"/><circle cx="30" cy="44" r="4" class="ab-fillw"/><circle cx="42" cy="44" r="4" class="ab-fillw"/><circle cx="18" cy="57" r="4" class="ab-fillw"/><circle cx="30" cy="57" r="4" class="ab-fillw"/><circle cx="42" cy="57" r="4" class="ab-fillw"/></g></g>
  <text class="ab-lbl" x="326" y="196">Outdated payments</text>
  <g class="ab-sys ab-sys-c" transform="translate(196 356)"><rect width="128" height="104" rx="16"/><g transform="translate(24 20)"><rect width="80" height="52" rx="6" class="ab-fillsky"/><path d="M12 38l14-14 12 10 16-18 14 10" class="ab-line-g"/><rect x="30" y="56" width="20" height="8" class="ab-fillm"/></g></g>
  <text class="ab-lbl" x="196" y="488">Disconnected systems</text>
</g>
<g class="ab-f ab-f2">
  <g class="ab-sun"><g class="ab-rays">${Array.from({ length: 12 }, (_, i) => `<path d="M260 150v-26" transform="rotate(${i * 30} 260 260)"/>`).join('')}</g><circle cx="260" cy="260" r="78"/></g>
</g>
<g class="ab-f ab-f3">
  <path class="ab-wire" d="M260 260L110 110"/><path class="ab-wire" d="M260 260L410 110"/><path class="ab-wire" d="M260 260V420"/>
  <path class="ab-flow" d="M260 260L110 110"/><path class="ab-flow" d="M260 260L410 110"/><path class="ab-flow" d="M260 260V420"/>
  <g class="ab-node" transform="translate(110 110)"><circle r="42"/><g transform="translate(-14 -14) scale(1.17)"><path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/></g></g>
  <text class="ab-lbl ab-c" x="110" y="178">Visitor access</text>
  <g class="ab-node" transform="translate(410 110)"><circle r="42"/><g transform="translate(-14 -14) scale(1.17)"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/></g></g>
  <text class="ab-lbl ab-c" x="410" y="178">Revenue</text>
  <g class="ab-node" transform="translate(260 420)"><circle r="42"/><g transform="translate(-14 -14) scale(1.17)"><path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/></g></g>
  <text class="ab-lbl ab-c" x="260" y="490">Operations</text>
  <g class="ab-hub"><rect x="196" y="196" width="128" height="128" rx="32"/><path d="M236 262l16 16 32-34" class="ab-hub-ck"/></g>
</g>
</svg>`;

// ------------------------------------------------------------------- before-and-after demos
const plateDemo = () => `<div class="ab-demo ab-demo-plate" aria-hidden="true">
  <div class="ab-phone"><div class="ab-phone-scr"><span class="ab-ph-top">Parking pass</span><span class="ab-ph-slot"></span><span class="ab-ph-ok">${svg('check')}Valid today</span><span class="ab-ph-row"><i></i><i></i></span></div></div>
  <div class="ab-plate"><span class="ab-plate-st">Lakeshore</span><span class="ab-plate-no">YDL 2019</span><span class="ab-plate-ft">Park pass state</span></div>
  <span class="ab-demo-tag"><b>Before</b><b>After</b></span>
</div>`;
const boothDemo = () => `<div class="ab-demo ab-demo-booth" aria-hidden="true">
  <div class="ab-booth-b"><span class="ab-bb-roof"></span><span class="ab-bb-sign">Tickets</span><span class="ab-bb-win"><i></i></span><span class="ab-bb-base"></span></div>
  <div class="ab-hh"><div class="ab-hh-scr"><span class="ab-hh-top">New sale</span><span class="ab-hh-line"><b>2 × Day pass</b><b>$24.00</b></span><span class="ab-hh-line"><b>Parking</b><b>$10.00</b></span><span class="ab-hh-pay">${svg('check')}Paid</span></div><span class="ab-hh-pad"></span></div>
  <span class="ab-demo-tag"><b>Before</b><b>After</b></span>
</div>`;

export function makeAbout({ button, picture, logos }) {
  return (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const hero = S['01'], origin = S['02'], beyond = S['03'], trust = S['04'], purpose = S['05'];

    // -------------------------------------------------------------------------------- hero
    const [way, intro] = hero.paras;
    const heroHtml = `<section class="ab-hero" data-enter>
<div class="ab-door"><div class="ab-door-ph">${picture('tunnel-view', { eager: true, sizes: '100vw' })}</div><span class="ab-door-shade"></span></div>
<span class="ab-tunnel" aria-hidden="true"></span>
<div class="in ab-hero-in">
<h1>${hero.h1}</h1>
<p class="ab-way">${way}</p>
<p class="lead">${intro}</p>
</div>
</section>`;

    // ------------------------------------------------------------------------------ origin
    const oh = origin.h2.replace(/^(.*?\.)\s+(.*)$/, '$1 <span class="ab-q">$2</span>');
    const steps = paras(origin).map((p, i) => `<div class="ab-st${i === 2 ? ' ab-st-turn' : ''}" data-i="${i}"><p>${p}</p></div>`).join('');
    const originHtml = `<section class="sec g-paper ab-origin">
<div class="in">
<h2 class="ab-oh">${oh}</h2>
<div class="ab-story" data-ab-story>
<div class="ab-steps">${steps}</div>
<div class="ab-stage">${mock(`<div class="ab-stage-in" data-s="0">${stage()}<span class="ab-dots">${[0, 1, 2, 3].map((i) => `<i data-i="${i}"></i>`).join('')}</span></div>`)}</div>
</div>
</div>
</section>`;

    // ------------------------------------------------------------------------------ beyond
    const [belief, fromTo, today, statement] = paras(beyond);
    let todayHtml = today;
    PRODUCTS.forEach(([phrase], i) => { todayHtml = todayHtml.replace(phrase, `<span class="ab-k" data-k="${i}">${phrase}</span>`); });
    const prods = PRODUCTS.map(([, name, href, ic], i) =>
      `<li><a class="ab-prod" href="${href}" data-k="${i}"><span class="ab-pi">${svg(ic)}</span><span class="ab-pn">${name}</span><span class="ab-pa">${svg('arrow')}</span></a></li>`).join('');
    const beyondHtml = `<section class="sec ab-beyond">
<div class="in">
<div class="ab-bh"><h2>${beyond.h2}</h2><p class="ab-belief">${belief}</p></div>
<div class="ab-demos">
<p class="ab-fromto">${fromTo}</p>
${mock(plateDemo())}
${mock(boothDemo())}
</div>
<div class="ab-plat" data-ab-plat>
<p class="ab-today">${todayHtml}</p>
<ul class="ab-prods">${prods}</ul>
</div>
<div class="ab-state"><p class="ab-statement">${statement}</p>${button({ variant: 'primary', size: 'lg', href: beyond.btns[0].href }, beyond.btns[0].text)}</div>
</div>
</section>`;

    // ------------------------------------------------------------------------------- trust
    const [served, proud] = paras(trust);
    let servedHtml = served;
    KINDS.forEach(([phrase, key]) => {
      servedHtml = servedHtml.replace(phrase, `<button type="button" class="ab-kind" data-f="${key}" aria-pressed="false" aria-controls="ab-logos">${phrase}</button>`);
    });
    const kindOf = (name) => (KINDS.find(([, , list]) => list.includes(name)) || [])[1] || '';
    const wall = logos.map((l, i) => `<li class="ab-logo${l.file === 'merced' ? ' ab-logo-dark' : ''}" data-c="${kindOf(l.name)}" style="--i:${i}"><span class="ab-logo-i"><img src="/assets/logos/${l.file}.webp" width="${l.w}" height="${l.h}" alt="" loading="lazy" decoding="async"></span><span class="ab-logo-n">${l.name}</span></li>`).join('');
    const trustHtml = `<section class="sec g-paper ab-trust" data-ab-filter data-moment>
<div class="in">
<div class="ab-th"><h2>${trust.h2}</h2><div class="ab-tp"><p class="ab-served">${servedHtml}</p><p>${proud}</p></div></div>
<ul class="ab-logos" id="ab-logos" aria-label="Customers">${wall}</ul>
<div class="row ab-trust-cta">${button({ variant: 'outline', size: 'lg', href: trust.btns[0].href }, trust.btns[0].text)}</div>
</div>
</section>`;

    // ----------------------------------------------------------------------------- purpose
    const [team, mission, out, getIn] = paras(purpose);
    const words = (t) => t.split(' ').map((w, i) => `<span class="ab-w" style="--w:${i}">${w}</span>`).join(' ');
    const purposeHtml = `<section class="sec g-forest forest ab-purpose">
<div class="in">
<div class="ab-ph"><h2>${purpose.h2}</h2><div class="ab-pp"><p class="ab-team">${team}</p><p>${mission}</p></div></div>
<div class="ab-close" data-ab-open data-moment>
<div class="ab-window">${picture('whittier-sound', { sizes: '(max-width: 900px) 100vw, 1320px' })}<span class="ab-window-shade"></span></div>
<div class="ab-close-copy"><p class="ab-out">${words(out)}</p><p class="ab-in">${words(getIn)}</p>${button({ variant: 'sun', size: 'lg', href: purpose.btns[0].href }, purpose.btns[0].text)}</div>
</div>
</div>
</section>`;

    return [heroHtml, originHtml, beyondHtml, trustHtml, purposeHtml].join('\n');
  };
}
