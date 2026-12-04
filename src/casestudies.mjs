// Case studies: the master page (/resources/case-studies, page 21) and the two customer stories
// (/resources/case-studies/belmont-stakes, page 27, and /resources/case-studies/alaska-dot, page 28),
// from Yodel_Belmont_Stakes_Case_Study.pdf and Yodel_Alaska_DOTPF_Case_Study.pdf.
//
// Every word of copy comes from the content document. The product screens, dashboards and
// credentials are illustrations built in HTML with sample data, wrapped in <!--mock--> and hidden
// from screen readers; each names the asset it stands in for (data-asset) so real screenshots can
// replace it. Photographs are stand-ins (src/content/photo-credits.json).

import { chalk } from './chalk.mjs';

const I = {
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  badge: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10" r="2.6"/><path d="M8.5 16.5c.8-1.6 2-2.4 3.5-2.4s2.7.8 3.5 2.4"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  msg: '<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/>',
  print: '<path d="M7 9V4h10v5M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2"/><rect x="7" y="14" width="10" height="6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  wifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19" r="1"/><path d="M4 4l16 16"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c.8-3.5 3-5 6-5s5.2 1.5 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.6.2 4.3 1.8 5 4.8"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0112 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  route: '<path d="M5 19c0-4 4-4 7-7s3-7 7-7"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="5" r="1.6"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  train: '<rect x="6" y="3" width="12" height="13" rx="3"/><path d="M6 11h12M9 19l-2 2M15 19l2 2"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5m-5 4h5"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k] || k}</svg>`;
const mock = (html) => `<!--mock-->${html}<!--/mock-->`;

// A section's paragraphs as written (a section the parser reads as labelled scenarios is joined back).
const paras = (s) => (s.paras.length ? s.paras : s.scenarios.map((x) => `${x.label} ${x.text}`));

// A QR code drawn from a fixed seed, so builds are stable.
const qr = (() => {
  let seed = 11, cells = '';
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    if (f) {
      const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y;
      if (fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5)) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    } else if (rnd() > 0.52) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg class="cs-qr" viewBox="-1 -1 23 23" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#073D2B">${cells}</g></svg>`;
})();
const barcode = `<span class="cs-barcode" aria-hidden="true">${[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3, 1, 2, 1, 3].map((w) => `<i style="--w:${w}"></i>`).join('')}</span>`;

// ------------------------------------------------------------------------------- device frames
const phone = (inner, cls = '') => `<div class="cs-ph ${cls}"><div class="cs-ph-scr">${inner}</div></div>`;
const handheld = (inner, cls = '') => `<div class="cs-hh ${cls}"><div class="cs-hh-scr">${inner}</div><span class="cs-hh-pad"></span></div>`;
const browser = (url, inner, cls = '') => `<div class="cs-br ${cls}"><div class="cs-br-bar"><i></i><i></i><i></i><span>${url}</span></div><div class="cs-br-body">${inner}</div></div>`;

// ------------------------------------------------------------------------------- Belmont visuals
const B = {
  // 03: five audiences, five different credentials and processes.
  tangle: () => {
    const who = [
      ['users', 'General attendees', 'Pay on arrival', 'c1'],
      ['star', 'VIP guests', 'VIP hangtag', 'c2'],
      ['badge', 'Employees', 'ID badge + hangtag', 'c3'],
      ['ticket', 'Event personnel', 'Lanyard', 'c4'],
      ['route', 'Horsemen', 'Hangtag', 'c5'],
    ];
    return `<div class="cs-tangle" data-asset="Parking entrances and physical hangtags">
<ul class="cs-tg-who">${who.map(([ic, a], i) => `<li style="--i:${i}"><span class="cs-tg-ic">${svg(ic)}</span>${a}</li>`).join('')}</ul>
<svg class="cs-tg-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${[[10, 70], [30, 10], [50, 90], [70, 30], [90, 50]].map(([a, b], i) => `<path d="M0 ${a} C 45 ${a}, 55 ${b}, 100 ${b}" style="--i:${i}"/>`).join('')}</svg>
<ul class="cs-tg-cred">${[3, 0, 4, 1, 2].map((k, i) => `<li class="${who[k][3]}" style="--i:${i}"><span class="cs-tag-hole"></span>${who[k][2]}</li>`).join('')}<li class="tm" style="--i:5">Ticketmaster order</li></ul>
<div class="cs-tg-count"><b data-cs-count="20000" data-suffix="+">20,000+</b><span>physical parking credentials</span></div>
</div>`;
  },
  // 04 intro: the hangtags fold into one digital credential.
  merge: () => `<div class="cs-merge" data-asset="Digital badges">
<div class="cs-mg-tags">${['c1', 'c2', 'c3', 'c4', 'c5'].map((c, i) => `<span class="cs-mg-tag ${c}" style="--i:${i}"><span class="cs-tag-hole"></span><i></i><i></i></span>`).join('')}</div>
${phone(`<div class="cs-pass"><small>Belmont Stakes Racing Festival</small><b>Parking credential</b><span class="cs-pass-k">Lot B · Clubhouse</span>${qr}<span class="cs-ok">${svg('check')}Valid · 4 days</span><span class="cs-pass-who"><i>Staff</i><i>Horsemen</i><i>VIP</i><i>Spectator</i></span></div>`, 'cs-mg-ph')}
</div>`,
  // 04 story stages: badge, VIP by SMS, Ticketmaster.
  stages: () => [
    `<div class="cs-badge"><span class="cs-badge-clip"></span><small>NYRA · Staff</small><span class="cs-badge-photo">${svg('badge')}</span><b>J. Alvarez</b><span class="cs-badge-role">Operations</span>${barcode}<span class="cs-badge-park">${svg('car')}Parking · Staff lot</span></div>`,
    phone(`<div class="cs-sms"><small class="cs-sms-h">Belmont Stakes</small><span class="cs-bub">Your VIP parking pass for Belmont Stakes Day is ready.</span><span class="cs-bub link">yodelpass.com/p/7KQ2…</span><span class="cs-issued"><b data-cs-count="312">312</b> issued</span></div>`),
    handheld(`<div class="cs-hh-h">Advance purchase</div><div class="cs-tm"><small>Ticketmaster order</small><b>Parking · Lot A</b><span>Order 41-0937</span></div><span class="cs-ok big">${svg('check')}Valid for Lot A</span>`),
  ],
  // 05: one handheld, four kinds of transaction.
  modes: [
    { label: 'Validate an advance purchase', ic: 'ticket', scr: `<div class="cs-hh-h">Advance purchase</div><div class="cs-tm"><small>Ticketmaster order</small><b>Parking · Lot A</b><span>Order 41-0937</span></div><span class="cs-ok big">${svg('check')}Valid for Lot A</span>` },
    { label: 'Scan an employee badge', ic: 'badge', scr: `<div class="cs-hh-h">Badge scan</div><div class="cs-tm"><small>Staff credential</small><b>J. Alvarez · Operations</b><span>Staff lot</span></div><span class="cs-ok big">${svg('check')}Parking approved</span>` },
    { label: 'Process a VIP credential', ic: 'star', scr: `<div class="cs-hh-h">VIP credential</div><div class="cs-tm vip"><small>Issued by SMS</small><b>VIP lot</b><span>Belmont Stakes Day</span></div><span class="cs-ok big">${svg('check')}VIP lot · Proceed</span>` },
    { label: 'Complete a parking sale on arrival', ic: 'card', scr: `<div class="cs-hh-h">Sale on arrival</div><div class="cs-sale"><small>General parking · Lot C</small><b>$40.00</b><span class="cs-tap">${svg('card')}Tap, insert or swipe</span></div><span class="cs-ok big">${svg('check')}Paid · Lot C</span>` },
  ],
  // 06: the parking dashboard, replayed through the day.
  dash: () => {
    const lots = [['Lot A', 92], ['Lot B', 81], ['Lot C', 64], ['VIP lot', 88], ['Staff lot', 71]];
    const hours = [6, 14, 28, 46, 62, 74, 58, 40, 30, 22, 16, 9];
    return browser('reports.yodelpass.com/belmont', `<div class="cs-db" data-cs-day data-start="6" data-end="17">
<div class="cs-db-top"><b>Parking activity</b><span class="cs-db-clock">${svg('clock')}<span data-cs-clock>5:00 PM</span></span></div>
<div class="cs-db-grid">
<div class="cs-db-card"><small>Utilization by area</small>${lots.map(([n, v]) => `<span class="cs-lot"><span>${n}</span><span class="cs-lot-bar"><i data-v="${v}" style="--v:${v}"></i></span><em data-v="${v}">${v}%</em></span>`).join('')}</div>
<div class="cs-db-card"><small>Hourly arrivals</small><span class="cs-hours">${hours.map((h, i) => `<i data-h="${i}" style="--h:${h}"></i>`).join('')}</span><span class="cs-hours-x"><span>6 AM</span><span>Noon</span><span>5 PM</span></span></div>
<div class="cs-db-card cs-db-split"><small>Advance vs on-site</small><span class="cs-split"><i class="adv" style="--v:68"></i><i class="ons" style="--v:32"></i></span><span class="cs-key"><span><i class="adv"></i>Advance <b>68%</b></span><span><i class="ons"></i>On-site <b>32%</b></span></span></div>
</div></div>`, 'cs-db-br');
  },
};

// ------------------------------------------------------------------------------- Alaska visuals
const A = {
  // 02: one passage, trains and vehicles taking turns.
  tunnel: () => `<div class="cs-tunnel" data-asset="Tunnel schedule">
<div class="cs-tn-head"><span>${svg('pin')}Whittier</span><span class="cs-tn-len">2.5 mi</span><span>${svg('pin')}Bear Valley</span></div>
<div class="cs-tn-bore"><span class="cs-tn-portal l"></span><span class="cs-tn-portal r"></span><span class="cs-tn-train">${svg('train')}</span><span class="cs-tn-cars"><i></i><i></i><i></i><i></i></span></div>
<ol class="cs-tn-sched">
<li class="t">${svg('train')}<span>Rail</span><b>:00</b></li>
<li class="v">${svg('car')}<span>Vehicles to Whittier</span><b>:30</b></li>
<li class="t">${svg('train')}<span>Rail</span><b>:45</b></li>
<li class="v">${svg('car')}<span>Vehicles to Bear Valley</span><b>:00</b></li>
</ol></div>`,
  // 03: a paper ticket against the account it should have been.
  ledger: () => `<div class="cs-ledger" data-asset="Tollbooth and physical ticket imagery">
<div class="cs-paper"><span class="cs-paper-stub"></span><small>Anton Anderson Memorial Tunnel</small><b>1 trip · Class 1</b><span class="cs-paper-no">No. 004812</span><span class="cs-punch"></span></div>
<span class="cs-ld-arrow">${svg('arrow')}</span>
<div class="cs-acct"><small>Commercial account · Harbor Charters</small>
<span class="cs-acct-r" style="--i:0">${svg('users')}<span>Purchased by</span><b>Harbor Charters</b></span>
<span class="cs-acct-r" style="--i:1">${svg('ticket')}<span>Purchased</span><b>40 trips · Class 1</b></span>
<span class="cs-acct-r" style="--i:2">${svg('chart')}<span>Used</span><b>28</b></span>
<span class="cs-acct-r" style="--i:3">${svg('layers')}<span>Remaining</span><b>12</b></span>
</div></div>`,
  stages: () => [
    phone(`<div class="cs-pt"><div class="cs-pt-top"><span class="cs-pt-logo"></span>Whittier Tunnel</div><b class="cs-pt-h">Buy tunnel trips</b><span class="cs-pt-sel">Class 1 · Passenger vehicle</span><span class="cs-pt-row on"><span>10-trip pack</span><em>Commercial</em></span><span class="cs-pt-row"><span>Single trip</span><em>One way</em></span><span class="cs-pt-btn">Continue</span></div>`),
    phone(`<div class="cs-wl"><div class="cs-pt-top"><span class="cs-pt-logo"></span>Yodel Wallet<span class="cs-offline">${svg('wifi')}Offline ready</span></div><div class="cs-wl-card"><small>Tunnel trips · Class 1</small><b><span data-cs-count="12">12</span> trips remaining</b>${qr}<span class="cs-wl-id">Yodel ID · HC-2291</span></div></div>`),
    handheld(`<div class="cs-hh-h">Toll lane</div><div class="cs-tm"><small>Yodel ID scanned</small><b>Harbor Charters · Class 1</b><span>Prepaid trip applied</span></div><span class="cs-ok big">${svg('check')}11 trips remaining</span>`),
  ],
  // 05: trip balances, transactions and the two sides of a prepaid sale.
  dash: () => {
    const accts = [['Harbor Charters', 12, 40], ['Sound Freight Co.', 31, 60], ['Glacier Day Tours', 6, 25], ['Prince William Outfitters', 18, 20]];
    return browser('reports.yodelpass.com/whittier', `<div class="cs-db" data-cs-day data-start="5.5" data-end="23" data-asset="Trip balances and transaction dashboards">
<div class="cs-db-top"><b>Tunnel operations</b><span class="cs-db-clock">${svg('clock')}<span data-cs-clock>11:00 PM</span></span></div>
<div class="cs-db-grid two">
<div class="cs-db-card"><small>Unused trip balances</small>${accts.map(([n, r, t]) => `<span class="cs-lot"><span>${n}</span><span class="cs-lot-bar"><i data-v="${Math.round((r / t) * 100)}" style="--v:${Math.round((r / t) * 100)}"></i></span><em>${r}/${t}</em></span>`).join('')}</div>
<div class="cs-db-card"><small>Prepaid trips</small><span class="cs-two"><span class="cs-two-a"><b>$18.4k</b><small>Revenue received</small></span><span class="cs-two-b"><b>67</b><small>Journeys yet to make</small></span></span><span class="cs-split"><i class="adv" style="--v:62"></i><i class="ons" style="--v:38"></i></span></div>
<div class="cs-db-card wide"><small>Entrance records</small><span class="cs-hours">${[8, 22, 35, 30, 41, 52, 44, 38, 26, 20, 14, 6].map((h, i) => `<i data-h="${i}" style="--h:${h}"></i>`).join('')}</span><span class="cs-hours-x"><span>5:30 AM</span><span>Noon</span><span>11 PM</span></span></div>
</div></div>`, 'cs-db-br');
  },
};

// ------------------------------------------------------------------------------- story config
// The sections each story gives a visual to, by their place in the document.
const STORY = {
  BelmontStory: {
    photo: 'race-finish', logo: ['belmont-stakes', 120, 118], other: 'AlaskaStory', quotePhoto: 'race-paddock', cite: 'New York Racing Association (NYRA)',
    hero: { n: 20000, suffix: '+', label: 'physical parking credentials' },
    intro: { stats: [[120000, '+', 'fans attended across four days'], [50000, '', 'on Belmont Stakes Day itself']], photo: 'race-paddock', pull: 'In June 2024, the event entered a new chapter.' },
    problem: { vis: B.tangle, pull: 'The underlying problem was fragmentation.' },
    build: { intro: B.merge, stages: B.stages, assets: ['Digital badges', 'VIP pass by SMS', 'Ticketmaster validation'] },
    field: B.modes,
    report: B.dash,
    result: { n: 20000, suffix: '', label: 'physical parking credentials', prefix: 'approximately' },
  },
  AlaskaStory: {
    photo: 'whittier-sound', logo: ['alaska-dotpf', 199, 200], other: 'BelmontStory', quotePhoto: 'mc-tunnel',
    hero: { n: 25, suffix: '%', label: 'of tunnel sales were completed online' },
    intro: { vis: A.tunnel, photo: 'mc-tunnel', pull: 'Yet for years, the ticketing operation depended heavily on paper.' },
    problem: { vis: A.ledger, photo: 'mc-fee-booth', pull: 'The physical ticket was effectively carrying information that would have been far more useful in a digital account: who had purchased access, what had been purchased, how much had been used and what remained available.' },
    build: { stages: A.stages, assets: ['Yodel Portal', 'Yodel Wallet', 'Clover Flex'] },
    report: A.dash,
    result: { n: 25, suffix: '%', ring: true, label: 'of tunnel sales were completed online' },
  },
};

export function makeCases(file, { button, picture, esc, logos = [] }) {
  const urlCS = '/resources/case-studies';
  const pic = (name, o = {}) => picture(name, { sizes: '(max-width: 900px) 100vw, 50vw', ...o });
  const count = (n, suffix = '') => `<b class="cs-num" data-cs-count="${n}" data-suffix="${suffix}">${n.toLocaleString('en-US')}${suffix}</b>`;

  // Text blocks: "### " lines become sub-headings; the named pull line is set large.
  const prose = (list, pull) => list.map((p) => {
    if (p.startsWith('### ')) return `<h3>${p.slice(4)}</h3>`;
    if (pull && p === pull) return `<p class="cs-pull">${p}</p>`;
    if (/^“/.test(p)) return '';
    return `<p>${p}</p>`;
  }).join('');
  const head = (n, h2, lead) => `<div class="cs-head"><span class="cs-chap" aria-hidden="true">${n}</span><h2>${h2}</h2>${lead ? `<p class="cs-lead">${lead}</p>` : ''}</div>`;

  // ------------------------------------------------------------------ one customer story
  const story = (sections) => {
    const cfg = STORY[file];
    const S = sections;
    const hero = S[0];
    const [dek, ...meta] = hero.paras;
    const metaHtml = meta.map((m) => { const [k, ...v] = m.split(': '); return `<div><dt>${k}</dt><dd>${v.join(': ')}</dd></div>`; }).join('');
    const out = [];

    out.push(`<div class="cs-progress" aria-hidden="true"><i></i></div>
<section class="cs-hero forest" data-enter><div class="cs-hero-ph">${pic(cfg.photo, { eager: true, sizes: '100vw' })}</div><div class="cs-hero-shade"></div>
<div class="in cs-hero-in"><div class="cs-hero-copy"><a class="cs-crumb" href="${urlCS}">Case Studies</a>${chalk('All our stories', 'ul', 'chalk-cs-crumb')}<h1>${hero.h1}</h1><p class="lead">${dek}</p></div>
${mock(`<div class="cs-hero-stat" aria-hidden="true"><span class="cs-hero-logo"><img src="/assets/logos/${cfg.logo[0]}.webp" width="${cfg.logo[1]}" height="${cfg.logo[2]}" alt=""></span>${count(cfg.hero.n, cfg.hero.suffix)}<span>${cfg.hero.label}</span></div>`)}</div></section>
<section class="cs-meta"><div class="in"><dl class="cs-meta-dl">${metaHtml}</dl></div></section>`);

    // The chapters between the hero and the results: introduction, problem, build, then the
    // field and reporting chapters each story has.
    const body = S.slice(1);
    const resultsIdx = body.findIndex((s) => /^The results/.test(s.h2));
    const chapters = body.slice(0, resultsIdx);
    const results = body[resultsIdx];
    const closing = body[resultsIdx + 1];
    let chap = 0;
    const num = () => String(++chap).padStart(2, '0');

    chapters.forEach((s, i) => {
      const ps = paras(s);
      const n = num();
      if (i === 0) {
        // Introduction: the setting, with figures and a photograph.
        const it = cfg.intro;
        const vis = it.vis ? it.vis() : `<div class="cs-stats">${it.stats.map(([v, suf, l]) => `<div class="cs-stat"><span>${count(v, suf)}</span><span class="cs-stat-l">${l}</span></div>`).join('')}</div>`;
        out.push(`<section class="sec cs-ch cs-intro g-paper" data-moment><div class="in">${head(n, s.h2, ps[0])}
<div class="cs-cols"><div class="cs-text">${prose(ps.slice(1), it.pull)}</div>
<div class="cs-side"><div class="cs-sticky">${mock(`<div class="cs-vis" aria-hidden="true">${vis}</div>`)}<figure class="cs-photo">${pic(it.photo)}</figure></div></div></div></div></section>`);
      } else if (i === 1) {
        // The problem: the old process drawn out beside the text.
        const pr = cfg.problem;
        out.push(`<section class="sec cs-ch cs-problem g-white" data-moment><div class="in">${head(n, s.h2, ps[0])}
<div class="cs-cols rev"><div class="cs-side"><div class="cs-sticky">${mock(`<div class="cs-vis" aria-hidden="true">${pr.vis()}</div>`)}${pr.photo ? `<figure class="cs-photo">${pic(pr.photo)}</figure>` : ''}</div></div>
<div class="cs-text">${prose(ps.slice(1), pr.pull)}</div></div></div></section>`);
      } else if (i === 2) {
        // The build: an introduction, then three parts read beside a stage that changes with them.
        const bd = cfg.build;
        const firstSub = ps.findIndex((p) => p.startsWith('### '));
        const intro = ps.slice(1, firstSub);
        const parts = [];
        ps.slice(firstSub).forEach((p) => { if (p.startsWith('### ')) parts.push({ h: p.slice(4), ps: [] }); else parts[parts.length - 1].ps.push(p); });
        const stages = bd.stages();
        out.push(`<section class="sec cs-ch cs-build g-paper" data-moment><div class="in">${head(n, s.h2, ps[0])}
<div class="cs-build-intro${bd.intro ? '' : ' solo'}"><div class="cs-text">${prose(intro)}</div>${bd.intro ? mock(`<div class="cs-vis cs-vis-merge" aria-hidden="true">${bd.intro()}</div>`) : ''}</div>
<div class="cs-story" data-cs-story><div class="cs-story-steps">${parts.map((pt, k) => `<article class="cs-st" data-i="${k}"><span class="cs-st-n" aria-hidden="true">${k + 1}</span><h3>${pt.h}</h3>${pt.ps.map((p) => `<p>${p}</p>`).join('')}${mock(`<div class="cs-st-vis" aria-hidden="true">${stages[k]}</div>`)}</article>`).join('')}</div>
<div class="cs-story-stage" data-s="0">${mock(`<div class="cs-stage-in" aria-hidden="true">${stages.map((st, k) => `<div class="cs-stage-f" data-i="${k}" data-asset="${bd.assets[k]}">${st}</div>`).join('')}<span class="cs-stage-dots">${stages.map((_, k) => `<i data-i="${k}"></i>`).join('')}</span></div>`)}</div></div>
</div></section>`);
      } else if (cfg.field && /attendants/.test(s.h2)) {
        // One device, four transactions: choose one to see it on the handheld.
        out.push(`<section class="sec cs-ch cs-field g-white"><div class="in">${head(n, s.h2, ps[0])}
<div class="cs-field-grid"><div class="cs-text">${prose(ps.slice(1, 3))}
${chalk('Try each one', 'd', 'chalk-cs-modes')}<div class="cs-modes" data-cs-modes>${cfg.field.map((m, k) => `<button type="button" class="cs-mode" data-i="${k}" aria-pressed="${k === 0}"><span class="cs-mode-ic">${svg(m.ic)}</span>${m.label}</button>`).join('')}</div>
${prose(ps.slice(3))}</div>
<div class="cs-field-dev">${mock(`<div class="cs-hh-stack" aria-hidden="true">${handheld(cfg.field.map((m, k) => `<div class="cs-hh-v${k ? '' : ' on'}" data-i="${k}">${m.scr}</div>`).join(''), 'cs-hh-big')}</div>`)}</div></div>
</div></section>`);
      } else {
        // Reporting: the dashboard, replayed through the day when it arrives.
        out.push(`<section class="sec cs-ch cs-report g-forest forest" data-moment><div class="in">${head(n, s.h2, ps[0])}
${mock(`<div class="cs-vis cs-dash" aria-hidden="true">${chalk('Click to replay the day', 'dl', 'chalk-at chalk-cs-dash', { bare: true })}${cfg.report()}</div>`)}
<div class="cs-report-text">${ps.slice(1).map((p, k) => `<p${k === 0 ? ' class="cs-report-lead"' : ''}>${p}</p>`).join('')}</div></div></section>`);
      }
    });

    // Results: the figure, the outcomes as a set of findings, then the quotation.
    {
      const s = results;
      const ps = paras(s);
      const quoteAt = ps.findIndex((p) => /^“/.test(p));
      const quote = ps[quoteAt];
      const cite = ps[quoteAt + 1] && !/^“/.test(ps[quoteAt + 1]) && quoteAt + 1 === ps.length - 1 ? ps[quoteAt + 1] : null;
      const findings = ps.filter((_, k) => k !== quoteAt && !(cite && k === quoteAt + 1));
      const [first, ...rest] = findings;
      const r = cfg.result;
      const fig = r.ring
        ? `<div class="cs-ring" style="--v:${r.n}"><svg viewBox="0 0 120 120"><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" pathLength="100"/></svg><span>${count(r.n, r.suffix)}</span></div>`
        : `<div class="cs-bigfig">${count(r.n, r.suffix)}<span class="cs-tags-burn">${Array.from({ length: 14 }, (_, k) => `<i style="--i:${k}"></i>`).join('')}</span></div>`;
      const icons = ['print', 'clock', 'badge', 'shield', 'chart', 'users'];
      out.push(`<section class="sec cs-ch cs-results g-paper" data-moment><div class="in">${head(num(), s.h2)}
<div class="cs-res-top">${mock(`<div class="cs-res-fig" aria-hidden="true">${fig}<span class="cs-res-l">${r.label}</span></div>`)}<p class="cs-res-lead">${first}</p></div>
<ul class="cs-finds">${rest.map((p, k) => `<li style="--i:${k}"><span class="cs-find-ic">${svg(icons[k % icons.length])}</span><p>${p}</p></li>`).join('')}</ul></div></section>
<section class="cs-quote forest" data-moment><div class="cs-quote-ph">${pic(cfg.quotePhoto, { sizes: '100vw' })}</div><div class="cs-quote-shade"></div><div class="in"><blockquote><span class="cs-qmark" aria-hidden="true">“</span><p>${quote.replace(/^“|”$/g, '')}</p>${cite ? `<footer><p class="cs-cite">${cite}</p></footer>` : (cfg.cite ? `<footer><span class="cs-cite">${cfg.cite}</span></footer>` : '')}</blockquote></div></section>`);
    }

    // Closing: the lesson, the next step and the other story.
    {
      const s = closing;
      const ps = paras(s);
      const o = STORY[cfg.other];
      const oBtn = s.btns[1];
      out.push(`<section class="sec cs-close g-white"><div class="in"><div class="cs-close-grid">
<div class="cs-close-h">${head(num(), s.h2)}<div class="row">${button({ variant: 'primary', size: 'lg', href: s.btns[0].href }, s.btns[0].text)}${button({ variant: 'outline', size: 'lg', href: urlCS }, 'Case Studies')}</div></div>
<div class="cs-text cs-close-t">${ps.map((p, k) => `<p${k === ps.length - 1 ? ' class="cs-pull"' : ''}>${p}</p>`).join('')}</div></div>
${chalk('Up next', 'dr', 'chalk-cs-next')}<a class="cs-next" href="${oBtn.href}"><span class="cs-next-ph">${pic(o.photo, { sizes: '(max-width: 900px) 100vw, 40vw' })}</span><span class="cs-next-t"><span class="cs-next-k">${oBtn.text}</span><span class="cs-next-go" aria-hidden="true">${svg('arrow')}</span></span></a>
</div></section>`);
    }
    return out.join('\n');
  };

  // ------------------------------------------------------------------ master page
  const master = (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const hero = S['01'], stories = S['02'], snaps = S['03'], look = S['04'], talk = S['05'];
    const keyed = [
      { file: 'AlaskaStory', fig: [25, '%', 'of tunnel sales were made online'], tone: 'sky' },
      { file: 'BelmontStory', fig: [20000, '+', 'parking credentials and staff badges'], tone: 'sun' },
    ];
    const cards = stories.cards.map((c, k) => {
      const cfg = STORY[keyed[k].file];
      const b = stories.btns[k];
      const [v, suf, l] = keyed[k].fig;
      return `<article class="cs-card cs-card-${keyed[k].tone}" style="--i:${k}"><a class="cs-card-ph" href="${b.href}" tabindex="-1" aria-hidden="true">${pic(cfg.photo, { sizes: '(max-width: 900px) 100vw, 50vw', alt: '' })}</a>
${mock(`<div class="cs-card-fig" aria-hidden="true">${count(v, suf)}<span>${l}</span></div>`)}
<div class="cs-card-t"><span class="cs-card-org"><img src="/assets/logos/${cfg.logo[0]}.webp" width="${cfg.logo[1]}" height="${cfg.logo[2]}" alt="" loading="lazy">${c.a.title}</span><h3>${c.body}</h3><p>${(stories.paras[k] || '')}</p>
<a class="cs-card-cta" href="${b.href}">${b.text}<span aria-hidden="true">${svg('arrow')}</span></a></div></article>`;
    }).join('');

    // Snapshot customers with their logos where the site holds one.
    const logoFor = (name) => logos.find((l) => l.name === name || l.name.startsWith(name + ','));
    const icons = ['pin', 'car', 'route', 'ticket', 'star', 'layers'];
    const snapsHtml = snaps.cards.map((c, k) => {
      const lg = logoFor(c.a.title);
      return `<li class="cs-snap" style="--i:${k}"><span class="cs-snap-logo${lg && lg.file === 'merced' ? ' dark' : ''}">${lg ? `<img src="/assets/logos/${lg.file}.webp" width="${lg.w}" height="${lg.h}" alt="" loading="lazy" decoding="async">` : svg(icons[k])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`;
    }).join('');

    // "What to look for": the four things a useful story explains, picked out of the paragraph.
    const lookText = look.paras[0];
    const sents = lookText.split(/(?<=\.)\s+(?=[A-Z])/);
    const marks = [['the previous process', 'doc'], ['the locations involved', 'pin'], ['the capabilities introduced', 'layers'], ['the operational change', 'chart']];
    let second = sents[1];
    marks.forEach(([m], k) => { second = second.replace(m, `<mark class="cs-mk" data-k="${k}">${m}</mark>`); });

    return `<section class="cs-mhero g-paper" data-enter><div class="in cs-mhero-grid">
<div class="cs-mhero-copy"><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p><div class="row">${button({ variant: 'primary', size: 'lg', href: hero.btns[0].href }, hero.btns[0].text)}</div></div>
<div class="cs-covers">${keyed.map((k, i) => { const cfg = STORY[k.file]; const b = stories.btns[i]; return `<a class="cs-cover cs-cover-${i}" href="${b.href}" tabindex="-1" aria-hidden="true">${pic(cfg.photo, { eager: i === 0, sizes: '(max-width: 900px) 80vw, 30vw', alt: '' })}${mock(`<span class="cs-cover-fig">${count(k.fig[0], k.fig[1])}</span>`)}</a>`; }).join('')}<span class="cs-cover-sun" aria-hidden="true"></span>${chalk('Start with a story', 'ur', 'chalk-at chalk-cs-covers')}</div>
</div></section>
<section class="sec cs-stories g-white" data-moment><div class="in"><div class="cs-sh cs-sh-ch"><h2>${stories.h2}</h2>${chalk('Read a story', 'dr', 'chalk-cs-cards')}</div><div class="cs-cards">${cards}</div></div></section>
<section class="sec cs-snaps g-paper" data-moment><div class="in"><div class="cs-sh"><h2>${snaps.h2}</h2></div><ul class="cs-snap-grid">${snapsHtml}</ul></div></section>
<section class="sec cs-look g-white" data-moment><div class="in cs-look-grid"><div class="cs-look-t"><h2>${look.h2}</h2><p class="cs-look-lead">${sents[0]} ${second}</p><p>${sents.slice(2).join(' ')}</p></div>
${mock(`<div class="cs-anat" aria-hidden="true"><span class="cs-anat-h">${svg('doc')}Case study</span>${marks.map(([m, ic], k) => `<span class="cs-anat-r" data-k="${k}" style="--i:${k}"><span class="cs-anat-ic">${svg(ic)}</span><span class="cs-anat-l">${m.replace(/^the /, '')}</span><i></i></span>`).join('')}</div>`)}</div></section>
<section class="sec cs-talk g-forest forest"><div class="in cs-talk-grid"><div><h2>${talk.h2}</h2><p>${talk.paras[0]}</p></div><div class="row">${button({ variant: 'sun', size: 'lg', href: talk.btns[0].href }, talk.btns[0].text)}</div></div></section>`;
  };

  return (sections) => (file === 'CaseStudies' ? master(sections) : story(sections));
}
