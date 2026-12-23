// Home page sections after the product deck, each with its own interaction.
//
// Words come from the V3 content document exactly as written (a paragraph may be set as
// separate sentences, in order). Product screens and demo conversations are illustrations,
// wrapped in <!--mock--> so tools/check-copy.py skips them. Behaviour lives in site.js; every
// section reads completely without it.
import { phone, browser, panel, qr, screens } from './mocks.mjs';
import { chalk } from './chalk.mjs';

const sentences = (p) => p.match(/[^.!?]+[.!?]+(\s+|$)/g).map((x) => x.trim());
const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const G = {
  lake: '<path d="M3 15c2 0 2-1.5 4.5-1.5S10 15 12 15s2.5-1.5 4.5-1.5S19 15 21 15M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2.5-1.5 4.5-1.5S19 19 21 19M8 10l3-5 3 5"/>',
  beach: '<path d="M4 20h16M12 20V8M5 9a7 7 0 0114 0z"/>',
  trail: '<path d="M7 21V4M7 5h10l-2 3 2 3H7"/><path d="M14 21l2-5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5v9M9.5 10a2.5 2 0 015 0c0 2.5-5 1.5-5 4a2.5 2 0 005 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6l2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6l2.1-2.1"/>',
  server: '<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M8 7.5h.01M8 16.5h.01"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  gate: '<path d="M4 20V8l8-4 8 4v12M9 20v-6h6v6"/>',
  tent: '<path d="M3 20L12 5l9 15zM12 5v15M9 20l3-5 3 5"/><path d="M12 5V2l3 1.5-3 1.5"/>',
  park: '<path d="M12 21v-5M12 3l6 8h-3l4 5H5l4-5H6z"/>',
};
const status = (tone, label) => `<span class="yd-status yd-status-${tone}"><span class="yd-status-dot"></span>${label}</span>`;
const toggle = (on) => `<span class="mk-toggle${on ? ' on' : ''}"></span>`;
const plate = (d) => `<span class="mk-plate"><span class="mk-plate-mask">•••</span>${d}</span>`;
const skel = (w) => `<span class="mk-skel" style="width:${w}%"></span>`;

export function makeHome(h) {
  const { paras, buttons, picture, esc } = h;

  // 03 One platform for every visit: the visit as one route across three screens. Each
  // supporting point sits under its screen; a pass travels the route once when the section
  // arrives (purchase, validation, administration) and pointing at a point lights its screen.
  function platform(s, g) {
    const buy = `<div class="mk-appbar">${svg(G.ticket, 'mk-ic')}<strong>Buy a pass</strong></div>
      <div class="pf-opts"><span class="on">Day-use vehicle pass<i></i></span><span>Annual vehicle permit<i></i></span><span>Parking add-on<i></i></span></div>
      <div class="mk-btn primary pf-pay">Pay</div>`;
    const devs = [phone(buy, 'pf-phone'), phone(screens.plateValid('X6E'), 'pf-phone'), browser(screens.dashboard({ title: 'Sales and validations' }), 'pf-browser')];
    const cols = s.cards.map((c, i) => `<li class="pf-col" data-k="${i}"><!--mock--><div class="pf-dev pf-dev-${i}" aria-hidden="true">${devs[i]}</div><!--/mock-->` +
      `<div class="pf-pt"><span class="pf-num" aria-hidden="true">0${i + 1}</span><h3>${c.a.title}</h3><p>${c.body}</p></div></li>`).join('');
    return `<section class="sec pf-sec ${g}" data-pf><div class="in">
<div class="pf-head"><div class="pf-titles"><h2>${s.h2.replace('every visit', '<em>every visit</em>')}</h2><!--mock--><p class="pf-flow" aria-hidden="true"><span>Purchase</span><i></i><span>Credential</span><i></i><span>Validation</span><i></i><span>Administration</span></p><!--/mock--></div><div class="pf-intro">${paras(s.paras)}${buttons(s.btns)}</div></div>
<div class="pf-route"><span class="pf-line" aria-hidden="true"></span><span class="pf-token" aria-hidden="true">${svg(G.ticket)}</span><ol class="pf-cols">${cols}</ol></div>
</div></section>`;
  }

  // 06 Built for the places people go: one illustrated destination with a pin on each kind
  // of place. Choosing a pin shows that place's card and link; every card and link is in the
  // HTML. Parks is shown first.
  const PINS = {
    '/areas-we-serve/trails': [22.5, 21.5],
    '/areas-we-serve/parks': [25.5, 42],
    '/areas-we-serve/beaches': [11.5, 58],
    '/areas-we-serve/parking': [52, 46],
    '/areas-we-serve/museums': [59, 11],
    '/areas-we-serve/fairs-and-festivals': [80.5, 15],
    '/areas-we-serve/pools': [82.5, 71],
  };
  function places(s, g) {
    const x = svg('<path d="M6 6l12 12M18 6L6 18"/>');
    const pins = s.cards.map((c, i) => {
      const [px, py] = PINS[c.a.href] || [50, 50];
      const side = px > 55 ? 'l' : 'r', v = py > 52 ? 'up' : 'down';
      return `<li class="pm-pin pm-${side} pm-${v}" style="--x:${px}%;--y:${py}%"><button class="pm-btn" type="button" aria-expanded="false" aria-controls="pm-card-${i}"><span class="pm-dot" aria-hidden="true"></span><span class="pm-name">${c.a.title}</span></button>` +
        `<div class="pm-card" id="pm-card-${i}"><button class="pm-x" type="button" aria-label="Close ${c.a.title}">${x}</button><h3>${c.a.title}</h3><p>${c.body}</p><a class="pm-link" href="${esc(c.a.href)}">${c.a['link-label']}</a></div></li>`;
    }).join('');
    return `<section class="sec pm-sec ${g}" id="solutions" data-places><div class="in">
<div class="pm-head"><h2>${s.h2}</h2>${paras(s.paras)}${buttons(s.btns)}</div>
${chalk('Click a place to explore', 'dl', 'chalk-map')}
<div class="pm-frame"><div class="pm-scroll"><div class="pm-map">
<img src="/assets/img/places-map.webp" srcset="/assets/img/places-map-900.webp 900w, /assets/img/places-map.webp 1672w" sizes="(max-width: 700px) 900px, 100vw" width="1672" height="941" alt="Illustrated map of a recreation area with a trail, lake park, beach, parking lot and public pool" loading="lazy" decoding="async">
<ul class="pm-pins">${pins}</ul></div></div></div>
</div></section>`;
  }

  // 07 Every location has its own operating model: the three places in the first paragraph
  // are switches. Choosing one shows that place and the rules it would be set up with. The
  // second paragraph closes the section in three parts: what agencies configure, the two
  // credentials side by side, and entrances going digital one at a time.
  function operating(s, g) {
    const [p1, p2] = s.paras;
    const ss = sentences(p1);
    const places = ss.slice(0, 3);
    const rest = ss.slice(3).join(' ');
    const icons = [G.park, G.tent, G.beach];
    const photos = ['drive-poster', 'fair-night', 'boardwalk'];
    const rules = [
      ['State park', 'Vehicle entry fee', `<div class="om-row"><span>Unstaffed entrances</span><span class="mk-chip">4 of 5</span></div><div class="om-row"><span>Pay by QR sign</span>${toggle(true)}</div><div class="om-row"><span>Credential</span>${plate('4821')}</div>`],
      ['County fair', 'Admission and parking', `<div class="om-row"><span>Admissions today</span><span class="om-cap"><i style="width:74%"></i></span></div><div class="om-row"><span>Gates open</span><span class="mk-chip">6 of 6</span></div><div class="om-row"><span>On-site sales</span>${toggle(true)}</div><div class="om-row"><span>Credential</span>${qr('om-qr')}</div>`],
      ['Municipal beach', 'Seasonal pass', `<div class="om-row"><span>Residency review</span>${toggle(true)}</div><div class="om-row"><span>Resident rate</span><span class="mk-chip">$40</span></div><div class="om-row"><span>Visitor rate</span><span class="mk-chip">$75</span></div><div class="om-row"><span>Credential</span>${plate('X6E')}</div>`],
    ];
    const btns = places.map((t, i) => `<li><button class="om-place" type="button" aria-pressed="${i === 0}" data-i="${i}"><span class="om-ic">${svg(icons[i])}</span><span class="om-t">${t}</span></button></li>`).join('');
    const pics = photos.map((p, i) => `<div class="om-pic${i === 0 ? ' on' : ''}" data-i="${i}">${picture(p, { sizes: '(max-width: 900px) 100vw, 55vw' })}</div>`).join('');
    const cards = rules.map(([where, kind, rows], i) => `<div class="om-card${i === 0 ? ' on' : ''}" data-i="${i}"><div class="om-card-top"><strong>${where}</strong><span class="mk-chip">${kind}</span></div>${rows}</div>`).join('');
    const [c1, c2, c3, c4] = sentences(p2);
    const creds = `<div class="om-creds" aria-hidden="true"><div class="om-cred"><span class="om-cred-k">Vehicle</span>${plate('4821')}</div><span class="om-hub"><i></i></span><div class="om-cred"><span class="om-cred-k">Pedestrian</span>${qr('om-cred-qr')}</div></div>`;
    const gates = `<div class="om-gates" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => `<span style="--i:${i}"${i < 2 ? ' class="go"' : ''}>${svg(G.gate)}</span>`).join('')}</div>`;
    return `<section class="sec om-sec ${g}" data-om><div class="in">
<h2 class="om-h">${s.h2}</h2>
<div class="om-grid"><div class="om-copy"><ul class="om-places">${btns}</ul><p class="om-lead">${rest}</p></div>
<div class="om-stage">${pics}<!--mock--><div class="om-rules mk" aria-hidden="true">${cards}</div><!--/mock--></div></div>
<div class="om-platform" data-moment>
<p class="om-p1">${c1}</p>
<div class="om-p2"><!--mock-->${creds}<!--/mock--><p>${c2} ${c3}</p></div>
<div class="om-p3"><!--mock-->${gates}<!--/mock--><p>${c4}</p></div>
</div>
</div></section>`;
  }

  // 08 Make more time for visitor service: a staff photograph with a working Chatterpillar
  // example after hours. The section opens on the product's name in large type. Visitors'
  // questions are buttons; one is answered, one is routed to the park team.
  function chatter(s, g) {
    const QA = [
      ['Can I buy a parking pass when I arrive?', 'Yes. Scan the QR sign at the entrance to buy a pass on your phone.', ''],
      ['Do I need to print my pass?', 'No. Your pass is linked to your license plate.', ''],
      ['I was charged twice for my pass.', 'I have passed this to the park team. They will reply by email.', 'routed'],
    ];
    const q = (t) => t.replace(/"/g, '&quot;');
    const asks = QA.map(([qq, a, r], i) => `<button class="ch-ask" type="button" aria-pressed="${i === 0}" data-a="${q(a)}"${r ? ' data-routed' : ''}>${qq}</button>`).join('');
    const demo = `<div class="mk mk-phone ch-phone"><div class="mk-phone-screen"><div class="mk-appbar">${svg('<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/>', 'mk-ic')}<strong>Visitor help</strong><span class="ch-time">9:40 pm</span></div>
<div class="mk-chat ch-log" aria-live="polite"><p class="me">${QA[0][0]}</p><p class="bot">${QA[0][1]}</p></div>
<div class="ch-asks" role="group" aria-label="Example visitor questions">${asks}</div></div></div>`;
    const cta = s.btns[0];
    // The words crawl on hover: each letter rises in turn, like a caterpillar. The letters are
    // drawn for sighted visitors; screen readers read the whole phrase once.
    const crawl = (t) => [...t].map((c, i) => (c === ' ' ? ' ' : `<span style="--l:${i}">${c}</span>`)).join('');
    const meet = cta ? `<a class="ch-intro" href="${esc(cta.a.href)}"><span class="sr-only">${cta.text}</span><span class="ch-intro-t" aria-hidden="true">${crawl(cta.text)}</span><span class="ch-bubble" aria-hidden="true"><i></i><i></i><i></i></span></a>` : '';
    return `<section class="sec ch-sec ${g}" data-chat><div class="in">
${meet}
<div class="ch-grid"><div class="ch-copy"><h2>${s.h2}</h2>${paras(s.paras)}</div>
<div class="ch-stage"><div class="ch-photo">${picture('visitor-desk', { sizes: '(max-width: 900px) 100vw, 50vw' })}<span class="ch-closed" aria-hidden="true">${status('pending', 'Office closed')}</span></div><!--mock-->${demo}<!--/mock-->${chalk('Try a question', 'r', 'chalk-ch', { aim: '.ch-ask' })}</div></div>
</div></section>`;
  }

  // 09 Less work behind every transaction: the two paragraphs become two columns, the
  // physical permit and the digital pass, each opened by its first sentence in large type.
  // The switch (or pointing at a column) shows the change: physical chores are crossed off
  // and the digital steps light up.
  function lessWork(s, g) {
    const [p1, p2] = s.paras.map(sentences);
    const chores = ['Order permit stock', 'Distribute permits', 'Replace lost passes', 'Paper applications', 'Check passes at the gate', 'Separate payment records'];
    const steps = ['Online eligibility review', 'Mobile validation', 'One record per sale'];
    const chips = (list, cls) => `<ul class="lw-chips ${cls}" aria-hidden="true">${list.map((t, i) => `<li style="--i:${i}">${cls === 'lw-new' ? svg(G.check) : ''}<span>${t}</span></li>`).join('')}</ul>`;
    const sw = `<div class="lw-switch" role="group" aria-label="Show the work for"><button type="button" aria-pressed="true" data-mode="paper">Physical permit</button><button type="button" aria-pressed="false" data-mode="digital">Digital pass</button><span class="lw-knob" aria-hidden="true"></span></div>`;
    const permit = `<div class="lw-art lw-permit" aria-hidden="true"><span class="lw-hole"></span><span class="yd-ticket-eyebrow">Season permit</span><strong>No. 004821</strong><i></i><i></i></div>`;
    const pass = `<div class="lw-art lw-pass" aria-hidden="true">${phone(screens.ticket('Day-use vehicle pass', 'Linked to plate ••• 4821', 'Digital pass'))}</div>`;
    const col = (cls, art, ss, chipList) => `<article class="lw-col ${cls}"><!--mock-->${art}<!--/mock--><p class="lw-lead">${ss[0]}</p><p class="lw-body">${ss.slice(1).join(' ')}</p><!--mock-->${chipList}<!--/mock--></article>`;
    return `<section class="sec lw-sec ${g}" data-lw data-mode="paper"><div class="in">
<div class="lw-top"><h2>${s.h2}</h2><div class="lw-ctl">${chalk('Flip it', 'r', 'chalk-lw', { aim: '.lw-switch' })}<!--mock-->${sw}<!--/mock--></div></div>
<div class="lw-cols">${col('lw-col-paper', permit, p1, chips(chores, 'lw-old'))}${col('lw-col-digital', pass, p2, chips(steps, 'lw-new'))}</div>
</div></section>`;
  }

  // 10 Proven in public spaces: two customer stories, each a ticket with its own photograph
  // and the agency's mark. No metric callouts until the figures are verified.
  function stories(s, g) {
    const S = { 'Minnesota DNR': ['park-parking', 'mn-dnr', 343, 140], 'Alaska DOT&amp;PF': ['entrance-station', 'alaska-dotpf', 199, 200] };
    const cards = s.cards.map((c, i) => {
      const [photo, logo, w, hh] = S[c.a.title] || ['lakeside-wide', '', 0, 0];
      return `<article class="ps-story ps-${i}"><div class="ps-photo">${picture(photo, { sizes: '(max-width: 900px) 100vw, 50vw' })}</div><span class="ps-perf" aria-hidden="true"></span>` +
        `<div class="ps-body">${logo ? `<span class="ps-logo"><img src="/assets/logos/${logo}.webp" width="${w}" height="${hh}" alt="" loading="lazy" decoding="async"></span>` : ''}<h3>${c.a.title}</h3><p>${c.body}</p></div></article>`;
    }).join('');
    return `<section class="sec ps-sec ${g}"><div class="in">
<div class="ps-head"><h2>${s.h2}</h2>${buttons(s.btns)}</div>
<div class="ps-grid">${cards}</div>
</div></section>`;
  }

  // 11 Built to work with your organization: one admin screen, three teams. Choosing a team
  // shows the part of the screen it works in; every team's text stays visible.
  function roles(s, g) {
    const setup = `<div class="mk-settings"><div class="mk-dash-top"><strong>Implementation</strong><span class="mk-chip">Hosted</span></div>
      <div class="mk-set"><span>${svg(G.check, 'mk-ic')} Hosted platform</span>${status('success', 'Live')}</div>
      <div class="mk-set"><span>${svg(G.check, 'mk-ic')} Guided setup</span><span class="rl-steps"><i class="d"></i><i class="d"></i><i class="d"></i><i></i></span></div>
      <div class="mk-set"><span>Camping reservations</span><span class="mk-chip">Existing system</span></div>
      <div class="mk-set"><span>Day-use passes</span><span class="mk-chip">Yodel</span></div></div>`;
    // All three screens share one app frame (the dashboard's sidebar and main area), so they sit
    // at the same size and edges; the sidebar marks which part of the app each team works in.
    const app = (x, k) => `<div class="mk-dash rl-app" data-nav="${k}"><aside>${'<i></i>'.repeat(5)}</aside><div class="mk-dash-main">${x}</div></div>`;
    const shots = [app(screens.settings(), 1), screens.dashboard({ title: 'Revenue by location', filter: 'All pass types', rows: ['North lake', 'Main beach', 'Trailhead lot', 'Visitor center'] }), app(setup, 4)];
    const icons = [G.gear, G.coin, G.server];
    const list = s.cards.map((c, i) => `<li class="rl-role${i === 0 ? ' on' : ''}" data-i="${i}"><span class="rl-ic">${svg(icons[i])}</span><div><h3><button class="rl-btn" type="button" aria-pressed="${i === 0}" data-i="${i}">${c.a.title}</button></h3><p>${c.body}</p></div></li>`).join('');
    const [intro, close] = s.paras;
    const scr = shots.map((x, i) => `<div class="rl-shot${i === 0 ? ' on' : ''}" data-i="${i}">${x}</div>`).join('');
    return `<section class="sec rl-sec ${g}" data-roles><div class="in">
<div class="rl-head"><div><h2>${s.h2}</h2>${intro ? `<p class="rl-intro">${intro}</p>` : ''}</div>${buttons(s.btns)}</div>
<div class="rl-grid"><div class="rl-side"><ul class="rl-list">${list}</ul>${close ? `<p class="rl-close">${close}</p>` : ''}</div><!--mock--><div class="rl-screen mk mk-browser" aria-hidden="true"><div class="mk-browser-bar"><i></i><i></i><i></i><span class="mk-browser-url"></span></div><div class="mk-browser-body rl-body">${scr}</div></div><!--/mock--></div>
</div></section>`;
  }

  // 12 What changes for finance, operations and IT: three teams, three questions, each with
  // a small picture of what it needs (a total traced to its transactions; entrances and
  // capacity; the hosted service beside existing systems). Lines from the three meet in the
  // implementation sentence. The second paragraph sits beside the systems an agency keeps.
  function changes(s, g) {
    const [p1, p2] = s.paras;
    const ss = sentences(p1);
    const fin = `<div class="cgv cgv-fin"><div class="cgv-total"><span>North lake · Day-use</span><b>Total</b></div><div class="cgv-tx">${[0, 1, 2].map((i) => `<span style="--i:${i}">${svg(G.ticket)}${skel(58 - i * 12)}</span>`).join('')}</div></div>`;
    const ops = `<div class="cgv cgv-ops">${[['North gate', 58, ''], ['Beach lot', 94, 'tight'], ['Trailhead', 36, '']].map(([n, w, t], i) => `<div style="--i:${i}"><span>${n}</span><span class="cgv-bar"><i class="${t}" style="--w:${w}%"></i></span></div>`).join('')}<div class="cgv-val">${status('success', 'Validations on track')}</div></div>`;
    const it = `<div class="cgv cgv-it"><span class="cgv-node main">Yodel · hosted</span><span class="cgv-wire"></span><span class="cgv-node">Your network</span><span class="cgv-wire"></span><span class="cgv-node">Data collected</span></div>`;
    const teams = [['Finance', G.coin, fin], ['Operations', G.gear, ops], ['IT', G.server, it]];
    const cards = ss.slice(0, 3).map((t, i) => `<li class="cg-team" style="--i:${i}"><!--mock--><div aria-hidden="true"><div class="cg-team-top"><span class="cg-ic">${svg(teams[i][1])}</span><span class="cg-k">${teams[i][0]}</span></div>${teams[i][2]}</div><!--/mock--><p>${t}</p></li>`).join('');
    const keep = `<ul class="cg-sys" aria-hidden="true"><li><span>Camping reservations</span><span class="mk-chip">Stays as it is</span></li><li><span>Payment equipment</span><span class="mk-chip">Stays as it is</span></li><li class="new"><span>Day-use passes</span><span class="mk-chip">Online with Yodel</span></li></ul>`;
    return `<section class="sec cg-sec ${g}" data-moment><div class="in">
<h2 class="cg-h">${s.h2}</h2>
<ol class="cg-teams">${cards}</ol>
<div class="cg-merge"><svg class="cg-lines" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M200 0 C 200 50, 600 30, 600 80"/><path pathLength="1" d="M600 0 L 600 80"/><path pathLength="1" d="M1000 0 C 1000 50, 600 30, 600 80"/></svg><p class="cg-join">${ss.slice(3).join(' ')}</p></div>
<div class="cg-keep"><p>${p2}</p><!--mock-->${keep}<!--/mock--></div>
</div></section>`;
  }

  return { platform, places, operating, chatter, lessWork, stories, roles, changes };
}
