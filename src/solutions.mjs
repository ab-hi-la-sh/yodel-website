// Solutions pages (/areas-we-serve/*): Parks, Beaches, Parking, Fairs and Festivals, Pools,
// Museums and Trails, from Yodel_Solutions_All_Pages.pdf (December 2026), loaded into
// src/content/content-v3.txt as pages 12 to 18.
//
// One set of layouts, configured per page below (PAGES). Every page follows the same order the
// brief gives (hero, operating context, programs, the product sections, evidence, implementation,
// FAQ, closing), but each section picks the layout that suits its subject: a flow of screens, two
// panels, a photograph with a screen over it, a calendar, a dashboard. Text-heavy sections are
// broken into a lead sentence, short points and, where the brief adds a caveat, a separate note;
// every sentence is the document's, word for word.
//
// Screens, passes, signs and reports are illustrations: their labels, names and numbers are
// fictitious, wrapped in <!--mock--> so tools/check-copy.py skips them. Decorative ones are hidden
// from screen readers; the three hands-on ones (calendar, cart, punch card) are real controls.
// Behaviour lives in site.js (data-so-*); every section reads completely without it.
import { qr } from './mocks.mjs';
import { svg, I as CI } from './chatterpillar.mjs';
import { dev } from './cashier.mjs';

const I = {
  ...CI,
  scan: '<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/>',
  card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h4"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.5c3 0 5.5 2 5.5 5.5"/>',
  wifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19" r="1"/>',
  nowifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19" r="1"/><path d="M4 4l16 16"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
  tree: '<path d="M12 3l6 8h-3l4 6H5l4-6H6z"/><path d="M12 17v4"/>',
  wave: '<path d="M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 00-5.4 5.1L4 16.7 7.3 20l5.1-5.1a4 4 0 005.1-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  gate: '<path d="M4 20V6M20 20V6M4 10h16M8 10v10M12 10v10M16 10v10"/>',
  camera: '<rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>',
  sign: '<rect x="4" y="3" width="16" height="11" rx="1.5"/><path d="M12 14v7M8 21h8"/>',
  ticket: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  leaf: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19l7-7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  graduate: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
  expand: '<path d="M4 12h16M14 6l6 6-6 6"/><circle cx="5" cy="12" r="1.5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  school: '<path d="M3 10l9-5 9 5-9 5z"/><path d="M7 12v5h10v-5"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
};

// ---------------------------------------------------------------- text
const sentences = (p) => p.match(/[^.!?]+[.!?]+(\s+|$)/g).map((x) => x.trim());
// Sentences that qualify a claim (the brief asks to keep these visible) become a separate note.
const CAVEAT = /not a substitute|not a live|do not measure|are different measures|remain responsible|may also depend|have different requirements|not a complete/i;
const note = (t) => `<p class="so-note"><span class="so-note-ic" aria-hidden="true">${svg(I.info)}</span><span>${t}</span></p>`;

// A section's paragraphs, lightened: the first sentence as a lead, the rest of the first
// paragraph as text, the second paragraph as short points; caveats as a note.
function prose(P, { lead = true, points = true } = {}) {
  const S = P.map(sentences);
  const notes = [];
  const keep = (list) => list.filter((x) => (CAVEAT.test(x) ? (notes.push(x), false) : true));
  const first = keep(S[0]);
  let out = '';
  if (lead && first.length) out += `<p class="so-lead">${first.shift()}</p>`;
  const rest = S.slice(1).map(keep).flat();
  if (points && !rest.length && first.length >= 2) {
    out += `<ul class="so-pts">${first.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  } else {
    if (first.length) out += `<p>${first.join(' ')}</p>`;
    if (rest.length) out += points && rest.length > 1 ? `<ul class="so-pts">${rest.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${rest.join(' ')}</p>`;
  }
  return out + notes.map(note).join('');
}

// ---------------------------------------------------------------- illustration parts
const M = (html, cls = '', extra = '') => `<!--mock--><div class="so-m ${cls}" aria-hidden="true"${extra}>${html}</div><!--/mock-->`;
const ph = (screen, cls = '') => `<div class="so-ph ${cls}"><span class="so-ph-n"></span><div class="so-ph-s">${screen}</div></div>`;
const br = (screen, url, cls = '') => `<div class="so-br ${cls}"><div class="so-br-b"><i></i><i></i><i></i><span>${url}</span></div><div class="so-br-s">${screen}</div></div>`;
const top = (t, ic = I.ticket, r = '') => `<div class="so-top"><span class="so-top-ic">${svg(ic)}</span><b>${t}</b>${r ? `<em>${r}</em>` : ''}</div>`;
const stat = (k, t) => `<span class="so-st so-st-${k}">${svg(k === 'ok' ? I.check : k === 'no' ? I.x : I.clock)}${t}</span>`;
const plate = (p = '8KJ •••', cls = '') => `<span class="so-plate ${cls}"><em>REGISTERED PLATE</em><b>${p}</b></span>`;
const rows = (list) => `<div class="so-rows">${list.map(([a, b]) => `<span><em>${a}</em><b>${b}</b></span>`).join('')}</div>`;
const btn = (t, k = '') => `<span class="so-btn ${k}">${t}</span>`;
const dots = (n, used) => `<span class="so-dots">${Array.from({ length: n }, (_, i) => `<i${i < used ? ' class="u"' : ''}></i>`).join('')}</span>`;

// A credential: eyebrow, title, detail, then a QR code, a plate or visit dots.
function pass({ e, t, m, tone = 'forest', code = 'qr', p, n = 10, used = 3 }) {
  const c = code === 'qr' ? `<span class="so-pass-q">${qr('so-pass-qr')}</span>` : code === 'plate' ? plate(p, 'so-plate-sm') : code === 'dots' ? dots(n, used) : '';
  return `<div class="so-pass so-t-${tone}"><span class="so-pass-e">${e}</span><b class="so-pass-t">${t}</b>${m ? `<span class="so-pass-m">${m}</span>` : ''}${c}</div>`;
}

// Screens.
const S = {
  plate: (ok = true, permit = 'Annual vehicle permit', where = 'North lot', p = '8KJ •••') => `${top('Plate check', I.scan, where)}<div class="so-scan">${plate(p)}<span class="so-scan-l"></span></div>${ok ? stat('ok', 'Valid permit') : stat('no', 'No matching permit')}${rows(ok ? [['Permit', permit], ['Valid until', 'Dec 31']] : [['Checked', '2:14 pm'], ['Next step', 'Review details']])}`,
  checkout: (title, items, total, { p, cta = 'Pay now', head = 'Checkout' } = {}) => `${top(head, I.card)}<div class="so-co"><b class="so-co-t">${title}</b>${items.map(([t, v]) => `<span class="so-co-r"><em>${t}</em><b>${v}</b></span>`).join('')}${p ? `<span class="so-co-p"><em>License plate</em>${plate(p, 'so-plate-sm')}</span>` : ''}<span class="so-co-r so-co-tot"><em>Total</em><b>${total}</b></span></div>${btn(cta, 'pri')}`,
  ticket: (e, t, when, live = true) => `${top('My tickets', I.ticket)}<div class="so-tk"><span class="so-pass-e">${e}</span><b>${t}</b><em>${when}</em><span class="so-tk-q${live ? ' live' : ''}">${qr('so-tk-qr')}<i></i></span><span class="so-tk-n">${live ? 'Code refreshes on screen' : 'Show at entry'}</span></div>`,
  confirm: (t, sub) => `${top('Order', I.check)}<div class="so-ok">${svg(I.check)}<b>${t}</b><em>${sub}</em></div>${btn('View pass')}`,
  validated: (where, t = 'Validated', sub = 'General admission') => `${top(where, I.scan)}<div class="so-ok so-ok-v">${svg(I.check)}<b>${t}</b><em>${sub}</em></div>${btn('Scan next')}`,
  apply: (passName = 'Resident pass') => `${top(passName, I.doc, 'Application')}<div class="so-ap"><span class="so-ap-f"><em>Proof of address</em><b>${svg(I.doc)}utility-bill.pdf</b></span><span class="so-ap-f"><em>Photo ID</em><b>${svg(I.doc)}license-front.jpg</b></span></div>${btn('Submit application', 'pri')}`,
  queue: (passName = 'Resident pass') => `<div class="so-q"><div class="so-q-h"><b>Applications</b><span class="so-chip">${passName}</span></div>${[['A. Rivera', 'ok', 'Approved'], ['J. Chen', 'wait', 'In review'], ['M. Brooks', 'no', 'More info requested'], ['S. Patel', 'wait', 'In review']].map(([n, k, t]) => `<span class="so-q-r"><em>${n}</em>${stat(k, t)}</span>`).join('')}</div>`,
  approved: (passName = 'Resident pass', price = '$40.00') => `${top('Notifications', I.check)}<div class="so-ok">${svg(I.check)}<b>Application approved</b><em>You can now buy the ${passName.toLowerCase()}</em></div>${rows([[passName, price]])}${btn('Buy pass', 'pri')}`,
  chat: (q, a, extra = '') => `${top('Visitor help', I.chat)}<div class="so-chat"><span class="so-chat-q">${q}</span><span class="so-chat-a">${a}</span>${extra}</div><div class="so-chat-in"><i></i>${svg(I.arrow)}</div>`,
  vehicles: () => `${top('My vehicles', I.car, 'Resident permit')}<div class="so-veh">${[['8KJ •••', 'Primary vehicle'], ['4RT •••', 'Second vehicle']].map(([p, t]) => `<span class="so-veh-r">${plate(p, 'so-plate-sm')}<em>${t}</em></span>`).join('')}<span class="so-veh-n">2 of 2 vehicles · 1 plate change left</span></div>${btn('Change a vehicle')}`,
  wallet: (n = 10, used = 3, t = 'Family 10-visit pack') => `${top('Wallet', I.card)}<div class="so-wal"><span class="so-pass-e">Visit pack</span><b>${t}</b><span class="so-wal-n"><b data-so-left>${n - used}</b> of ${n} visits left</span>${dots(n, used)}<span class="so-tk-q live">${qr('so-tk-qr')}<i></i></span></div>`,
};

// A QR sign on a post, as a visitor sees it at an entrance or trailhead.
const sign = (t, sub, cls = '') => `<div class="so-sign ${cls}"><div class="so-sign-b"><b>${t}</b><em>${sub}</em>${qr('so-sign-qr')}<span>Scan to pay</span></div><i class="so-sign-p"></i></div>`;

// A handheld (Mobile Cashier's device) with a simple screen.
const hh = (t, items, total, cls = '') => dev(`<div class="so-hh">${top(t, I.card)}${items.map(([a, b]) => `<span class="so-co-r"><em>${a}</em><b>${b}</b></span>`).join('')}<span class="so-co-r so-co-tot"><em>Total</em><b>${total}</b></span>${btn('Charge ' + total, 'pri')}</div>`, 'so-dev ' + cls);

// A report, in the Analytics page's style (an-* classes).
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
const chip = (t, ic = I.pin, on = false) => `<span class="an-chip${on ? ' on' : ''}">${svg(ic)}${t}</span>`;
function report({ title, org, chips = [], kp, sets, unit = '$', vb }) {
  // sets: [[label, [[row, value], ...]], ...]; the chips above the bars switch between them.
  const fmt = (v) => (unit === '$' ? usd(v) : v.toLocaleString('en-US'));
  const tabs = sets.length > 1 ? `<span class="so-dash-t" data-so-tabs>${sets.map(([l], i) => `<button type="button" tabindex="-1" class="an-chip${i ? '' : ' on'}" data-i="${i}">${l}</button>`).join('')}</span>` : '';
  const bars = sets.map(([, list], i) => { const max = Math.max(...list.map((r) => r[1])); return `<div class="an-hb so-hb${i ? '' : ' on'}" data-i="${i}">${list.map(([t, v], j) => `<span class="an-hb-r" data-i="${j}"><em>${t}</em><i style="--w:${(v / max * 100).toFixed(1)}"></i><b>${typeof v === 'number' && sets[i][2] ? sets[i][2](v) : fmt(v)}</b></span>`).join('')}</div>`; }).join('');
  const k = `<div class="an-kp">${kp.map(([t, v, d]) => `<span><em>${t}</em><b>${v}</b>${d ? `<i>${d}</i>` : ''}</span>`).join('')}</div>`;
  const v = vb ? `<div class="so-dash-c"><span class="so-k">${vb.label}</span><div class="an-vb">${vb.v.map((x, i) => `<i style="--v:${(x / Math.max(...vb.v) * 100).toFixed(1)}"${i === vb.hi ? ' class="hi"' : ''}><em>${vb.x[i]}</em></i>`).join('')}</div></div>` : '';
  return `<div class="an-rp so-rp" data-so-dash><div class="an-rp-h"><b>${title}</b><span class="an-rp-f">${chips.join('')}</span><span class="an-sample">Sample data</span></div><span class="so-org">${org}</span>${k}<div class="so-dash-g"><div class="so-dash-c">${tabs}${bars}</div>${v}</div></div>`;
}

// ---------------------------------------------------------------- per-page configuration
// hero: photograph and the screens floated over it. overview: how the operating context is
// told. Then, by section number, the layout and its illustration.
const PAGES = {
  Parks: {
    org: 'Pine County Parks',
    hero: { photo: 'lakeside-wide', mocks: () => [ph(S.checkout('Pine Lake State Park', [['Day-use vehicle pass', '$10.00'], ['Firewood bundle', '$8.00']], '$18.00', { p: '8KJ •••' }), 'so-hm-a'), `<div class="so-hm-card so-hm-b">${S.plate(true, 'Annual vehicle permit', 'Ranger check')}</div>`] },
    overview: { kind: 'trio', items: [['lakeside-trail', 'Swimming lake', I.wave], ['trailhead', 'Quiet trailhead', I.tree], ['entrance-station', 'Larger park', I.car]] },
    s: {
      '03': { kind: 'flow', steps: [[() => sign('Pine Lake State Park', 'Day-use and parking fees'), 'QR sign at the site'], [() => br(S.checkout('Day-use admission', [['Vehicle permit', '$10.00'], ['Firewood bundle', '$8.00']], '$18.00', { head: 'Pine County Parks' }), 'parks.yodelportal.com', 'so-br-sm'), 'Your branded portal'], [() => hh('East gate', [['Vehicle permit', '$10.00']], '$10.00', 'so-dev-sm'), 'Staffed booth']] },
      '04': { kind: 'split', vis: () => `<div class="so-v-plate">${ph(S.plate(true, 'Annual vehicle permit', 'Ranger check'), 'so-ph-lg')}<div class="so-v-stack">${pass({ e: 'Annual · 2027', t: 'Vehicle permit', m: 'All participating parks', code: 'plate', p: '8KJ •••' })}${pass({ e: 'Daily · Sat Jul 12', t: 'Day-use vehicle pass', m: 'Pine Lake State Park', code: 'plate', p: '4RT •••', tone: 'sun' })}</div></div>` },
      '05': { kind: 'cal', title: 'Pine Lake swim area', unit: 'reservations', days: [['Fri', 'Jul 11', 120, 34], ['Sat', 'Jul 12', 200, 188], ['Sun', 'Jul 13', 200, 151], ['Mon', 'Jul 14', 120, 22]], slots: ['8:00 am', '10:00 am', '12:00 pm', '2:00 pm'] },
      '06': { kind: 'flow', apply: 'Senior annual pass', steps: [[() => ph(S.apply('Senior annual pass')), 'Applicant submits documents'], [() => `<div class="so-card">${S.queue('Senior annual pass')}</div>`, 'Your team reviews'], [() => ph(S.approved('Senior annual pass', '$15.00')), 'Approved, ready to buy']] },
      '07': { kind: 'duo', panels: [[() => ph(S.validated('South entrance', 'Validated', 'Day-use admission')), 'QR ticket scan', I.ticket], [() => ph(S.plate(false, '', 'Lakeside lot')), 'Plate scan', I.car]], map: { lead: 0, panels: [[1], [2, 3]], after: [4, 5] } },
      '08': { kind: 'chat', board: ['Pine Lake State Park', 'Questions? Scan to ask'], q: 'Can I bring my dog to the beach?', a: 'Dogs are welcome on the trails on a leash. The swim beach is dog-free from May to September.', task: ['Restroom needs attention', 'Lakeside trailhead'] },
      '09': { kind: 'dash', report: { title: 'Revenue', org: 'Pine County Parks', chips: [chip('All parks', I.pin, true), chip('Jun 1 to Aug 31', I.cal)], kp: [['Revenue', '$212,480'], ['Transactions', '14,906'], ['Validations recorded', '23,114']], sets: [['Revenue by park', [['Pine Lake State Park', 84210], ['Cedar Ridge Park', 51620], ['Falls Overlook', 38440], ['Lakeside trailhead', 22870], ['North Woods', 15340]]], ['Validations by park', [['Pine Lake State Park', 9102], ['Cedar Ridge Park', 5480], ['Falls Overlook', 4120], ['Lakeside trailhead', 2890], ['North Woods', 1522]], (v) => v.toLocaleString('en-US')]], vb: { label: 'Annual permits sold, by month', v: [12, 18, 31, 44, 52, 40], x: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'], hi: 4 } } },
      '10': { kind: 'evidence', photo: 'park-parking', org: 'Minnesota DNR', year: 'Since 2023', tags: ['One-day vehicle permits', 'Firewood', 'State forest camping fees'] },
      '11': { kind: 'steps', steps: [['Review existing operations', I.flag], ['Configure and train', I.sliders], ['Extend to additional sites', I.expand]] },
    },
    closing: 'boardwalk',
  },
  Beaches: {
    org: 'Town of Harbor Point',
    hero: { photo: 'beach', mocks: () => [`<div class="so-hm-pass so-hm-a">${pass({ e: 'Seasonal beach pass · 2027', t: 'Resident badge', m: 'Harbor Point beaches', tone: 'sun' })}</div>`, `<div class="so-hm-pass so-hm-b">${pass({ e: 'Seasonal parking', t: 'Vehicle permit', m: 'Ocean Avenue lot', code: 'plate', p: '8KJ •••' })}</div>`] },
    overview: { kind: 'season', items: [['visitor-desk', 'Spring', 'Before the season', [0, 1]], ['boardwalk', 'Summer', 'During the season', [2]]] },
    s: {
      '03': { kind: 'rack', creds: [{ e: 'Daily admission', t: 'Walk-on ticket', m: 'Sat Jul 12', tone: 'sky' }, { e: 'Seasonal · 2027', t: 'Beach pass', m: 'Valid all season', tone: 'sun' }, { e: 'Multi-visit pack', t: '10 beach visits', code: 'dots', n: 10, used: 4, tone: 'mint' }, { e: 'Seasonal parking', t: 'Vehicle permit', code: 'plate', p: '8KJ •••', tone: 'forest' }, { e: 'Resident price', t: 'Resident badge', m: 'Verified resident', tone: 'paper' }] },
      '04': { kind: 'flow', steps: [[() => ph(S.apply('Resident beach pass')), 'Apply from a phone'], [() => `<div class="so-card">${S.queue('Resident beach pass')}</div>`, 'Staff review'], [() => ph(S.approved('Resident beach pass', '$45.00')), 'Approved, ready to buy']], status: ['Submitted', 'In review', 'More info requested', 'Approved'] },
      '05': { kind: 'photo', photo: 'pe-lot', vis: () => ph(S.plate(true, 'Seasonal parking permit', 'Ocean Avenue lot')) },
      '06': { kind: 'photo', photo: 'entrance-station', flip: true, vis: () => ph(S.checkout('Harbor Point beaches', [['Daily admission × 2', '$20.00'], ['Daily parking', '$15.00']], '$35.00', { head: 'Buy passes' })) },
      '07': { kind: 'duo', panels: [[() => ph(S.ticket('Daily admission', 'Harbor Point Beach', 'Sat Jul 12 · 2 guests')), 'Pedestrian access', I.users], [() => ph(S.plate(true, 'Seasonal parking permit', 'Ocean Avenue lot')), 'Parking validation', I.car]], map: { lead: 0, panels: [[1, 2, 3], [4]] } },
      '08': { kind: 'dash', report: { title: 'Beach season', org: 'Town of Harbor Point', chips: [chip('Pass type: All', I.ticket, true), chip('Access: All entrances', I.pin)], kp: [['Revenue', '$146,920'], ['Daily passes sold', '8,214'], ['Seasonal passes sold', '1,102']], sets: [['Validations by entrance', [['Ocean Avenue', 6120], ['Bay Street', 4380], ['Dune Walk', 2950], ['Marina access', 1890]], (v) => v.toLocaleString('en-US')], ['Revenue by pass type', [['Daily admission', 61480], ['Seasonal pass', 49590], ['Parking', 27380], ['10-visit pack', 8470]]]], vb: { label: 'Daily and seasonal sales, by week', v: [22, 31, 48, 66, 74, 70, 58, 41], x: ['Jun', '', 'Jul', '', '', 'Aug', '', ''], hi: 4 } } },
      '09': { kind: 'evidence2', items: [['dp-beach-chairs', 'Long Beach, NY', 'Digital beach passes · 2021', I.users], ['park-parking', 'Town of Babylon, NY', 'Plate-linked beach permits', I.car]] },
      '10': { kind: 'steps', steps: [['Set admission and pricing', I.sliders], ['Open resident applications', I.doc], ['Ready every entrance', I.scan]] },
    },
    closing: 'lakeside-wide',
  },
  Parking: {
    org: 'City of Westbrook',
    hero: { photo: 'pe-lot', mocks: () => [ph(S.plate(true, 'Daily parking', 'Lot B'), 'so-hm-a'), `<div class="so-hm-pass so-hm-b">${pass({ e: 'Annual permit · 2027', t: 'Resident parking', m: 'Lots A to D', code: 'plate', p: '4RT •••', tone: 'sun' })}</div>`] },
    overview: { kind: 'trio', items: [['beach', 'Seasonal', I.sun], ['park-parking', 'Open', I.sign], ['festival-people', 'Event', I.flag]] },
    s: {
      '03': { kind: 'rack', creds: [{ e: 'Daily parking', t: 'Vehicle pass', m: 'Lot B · Today', code: 'plate', p: '7MN •••', tone: 'sky' }, { e: 'Annual · 2027', t: 'Annual permit', m: 'Registered plate', code: 'plate', p: '8KJ •••', tone: 'forest' }, { e: 'Verified resident', t: 'Resident permit', m: 'Resident rate', code: 'plate', p: '4RT •••', tone: 'sun' }, { e: 'Event · Sat Aug 9', t: 'Event parking', m: 'Fairgrounds lot', tone: 'mint' }] },
      '04': { kind: 'flow', steps: [[() => sign('Lot B · Public parking', 'Pay for parking by plate'), 'Scan the sign'], [() => ph(`${top('Lot B', I.car)}<div class="so-pe"><em>Enter your license plate</em>${plate('8KJ •••')}<span class="so-pe-k">${'QWERTYUIOP'.split('').map((k) => `<i>${k}</i>`).join('')}</span></div>${btn('Continue', 'pri')}`), 'Enter the plate'], [() => ph(S.checkout('Lot B · Daily parking', [['All day', '$12.00']], '$12.00', { p: '8KJ •••' })), 'Pay in the browser'], [() => ph(S.confirm('Parking paid', 'Linked to 8KJ •••')), 'Paid, nothing to display']] },
      '05': { kind: 'setup', panels: [[I.sign, 'Open lots', 'QR signage and mobile validation'], [I.users, 'Attended locations', 'Staff-assisted sales'], [I.camera, 'Existing gates or cameras', 'Compatible infrastructure']] },
      '06': { kind: 'duo', panels: [[() => ph(S.plate(true, 'Daily parking', 'Lot B')), 'Matching valid pass', I.check], [() => `<div class="so-evr">${ph(S.plate(false, '', 'Lot B'))}<div class="so-card so-evr-c"><b>Violation record</b><span class="so-evr-ph"></span>${rows([['Plate', '7MN •••'], ['Scanned', 'Jul 12, 2:14 pm'], ['Location', 'Lot B, row 4'], ['Export', 'Citation workflow']])}</div></div>`, 'Missing match, with evidence', I.shield]], map: { lead: null, panels: [[0], [1, 2, 3]] } },
      '07': { kind: 'split', vis: () => `<div class="so-v-two">${ph(S.vehicles(), 'so-ph-lg')}${ph(S.apply('Resident permit'), 'so-ph-back')}</div>` },
      '08': { kind: 'dash', report: { title: 'Parking', org: 'City of Westbrook', chips: [chip('All lots', I.pin, true), chip('Jul 1 to Jul 31', I.cal)], kp: [['Revenue', '$58,340'], ['Plates checked', '11,206'], ['Violations recorded', '312']], sets: [['Revenue by lot', [['Lot A · Downtown', 21480], ['Lot B · Riverside', 16220], ['Beach lot', 12960], ['Lot D · Library', 7680]]], ['Violations by lot', [['Lot A · Downtown', 124], ['Lot B · Riverside', 88], ['Beach lot', 71], ['Lot D · Library', 29]], (v) => v.toLocaleString('en-US')]], vb: { label: 'Plate checks, by hour', v: [4, 9, 14, 18, 16, 12, 10, 6], x: ['8a', '10a', '12p', '2p', '4p', '6p', '8p', '10p'], hi: 3 } } },
      '09': { kind: 'evidence', photo: 'festival-evening', org: 'Belmont Stakes · Saratoga Race Course', year: '2024', big: ['20,000+', 'printed lanyards and hang tags replaced'], tags: ['Digital parking credentials', 'Staff badges'] },
      '10': { kind: 'steps', steps: [['Map locations and rules', I.pin], ['Configure purchase and validation', I.sliders], ['Start with a priority lot', I.flag]] },
    },
    closing: 'pbp-arrival',
  },
  Fairs: {
    org: 'Valley County Fair',
    hero: { photo: 'fair-night', mocks: () => [ph(S.ticket('Admission · Day pass', 'Valley County Fair', 'Sat Aug 9 · 2 adults'), 'so-hm-a'), `<div class="so-hm-card so-hm-b">${S.checkout('Your order', [['Adult admission × 2', '$24.00'], ['Parking', '$10.00'], ['Ride credits × 20', '$20.00']], '$54.00', { head: 'Valley County Fair', cta: 'Pay $54.00' })}</div>`] },
    overview: { kind: 'story', photo: 'festival-people', labels: [[I.cal, 'Months of planning'], [I.clock, 'Opening day'], [I.users, 'At the gates']] },
    s: {
      '03': { kind: 'split', vis: () => `<div class="so-v-dev">${br(`<div class="so-ev"><div class="so-ev-h"><b>Valley County Fair</b><em>Aug 7 to 10 · Fairgrounds</em></div><div class="so-ev-g">${['Thu 7', 'Fri 8', 'Sat 9', 'Sun 10'].map((d, i) => `<span${i === 2 ? ' class="on"' : ''}><b>${d}</b><em>${i === 2 ? 'Few left' : 'Available'}</em></span>`).join('')}</div>${[['Adult admission', '$12.00'], ['Child admission', '$6.00'], ['Parking', '$10.00']].map(([a, b]) => `<span class="so-co-r"><em>${a}</em><b>${b}</b></span>`).join('')}</div>`, 'fair.yodelportal.com', 'so-br-lg')}${ph(S.ticket('Admission · Day pass', 'Valley County Fair', 'Sat Aug 9 · 2 adults'), 'so-ph-over')}</div>` },
      '04': { kind: 'cart' },
      '05': { kind: 'duo', panels: [[() => ph(S.ticket('Admission · Day pass', 'Valley County Fair', 'Sat Aug 9 · 1 adult')), 'Active ticket', I.ticket], [() => dev(`<div class="so-hh">${S.validated('North gate', 'Validated', 'Admission · Day pass')}</div>`, 'so-dev so-dev-sm so-dev-scan'), 'Staff validation', I.scan]], map: { lead: 0, panels: [[2, 3], [1]] } },
      '06': { kind: 'photo', photo: 'entrance-station', vis: () => hh('Main gate', [['Adult admission × 2', '$24.00'], ['Ride credits × 10', '$10.00']], '$34.00', 'so-dev-photo') },
      '07': { kind: 'split', vis: () => `<div class="so-v-creds">${pass({ e: 'Parking · Sat Aug 9', t: 'Parking pass', m: 'Lot C · Gate 3', code: 'plate', p: '8KJ •••', tone: 'sky' })}${pass({ e: 'Staff credential', t: 'Gate team', m: 'All entrances · Aug 7 to 10', tone: 'forest' })}${pass({ e: 'Vendor credential', t: 'Vendor access', m: 'Service gate', tone: 'sun' })}</div>` },
      '08': { kind: 'dash', report: { title: 'Event activity', org: 'Valley County Fair', chips: [chip('All gates', I.pin, true), chip('Aug 7 to 10', I.cal)], kp: [['Tickets sold', '41,860'], ['Revenue', '$486,210'], ['Validations recorded', '38,940']], sets: [['Validations by gate', [['Main gate', 16420], ['North gate', 10880], ['Parking gate', 7310], ['Grandstand', 4330]], (v) => v.toLocaleString('en-US')], ['Sales by ticket type', [['Adult admission', 248400], ['Child admission', 74600], ['Ride credits', 102310], ['Parking', 60900]]]], vb: { label: 'Saturday scans, by hour', v: [6, 14, 22, 19, 15, 17, 24, 12], x: ['10a', '11a', '12p', '1p', '2p', '4p', '6p', '8p'], hi: 6 } } },
      '09': { kind: 'chat', board: ['Valley County Fair', 'Ask before you go'], q: 'Where should I park on Saturday?', a: 'Lot C opens at 9 am and is closest to the main gate. Parking passes are scanned at Gate 3.', task: ['Spill near the grandstand', 'Routed to grounds team'] },
      '10': { kind: 'evidence', photo: 'pbp-arrival', org: 'Belmont Stakes · Saratoga Race Course', year: '2024', big: ['20,000+', 'printed lanyards and hang tags'], tags: ['Parking credentials', 'Staff badges'] },
      '11': { kind: 'check', items: ['Ticket types and prices', 'Availability and add-ons', 'Branded purchase page', 'Entrances and parking checkpoints', 'Staff trained on sales and scanning', 'Network and exception procedures'] },
    },
    closing: 'festival-evening',
  },
  Pools: {
    org: 'Riverside Aquatic Center',
    hero: { photo: 'outdoor-pool', mocks: () => [ph(S.wallet(10, 3), 'so-hm-a'), `<div class="so-hm-pass so-hm-b">${pass({ e: 'Session · Sat 1:00 pm', t: 'Family swim', m: '2 adults, 2 children', tone: 'sky' })}</div>`] },
    overview: { kind: 'story', photo: 'visitor-desk', labels: [[I.sun, 'A summer afternoon'], [I.doc, 'Paper and separate records']] },
    s: {
      '03': { kind: 'rack', creds: [{ e: 'Daily admission', t: 'Single visit', m: 'Today', tone: 'sky' }, { e: 'Visit pack', t: '10 visits', code: 'dots', n: 10, used: 3, tone: 'mint' }, { e: 'Season · 2027', t: 'Seasonal pass', m: 'Jun 1 to Sep 1', tone: 'sun' }, { e: 'Session', t: 'Lap swim', m: 'Sat · 7:00 am', tone: 'forest' }, { e: 'Resident rate', t: 'Resident pass', m: 'Verified resident', tone: 'paper' }] },
      '04': { kind: 'punch' },
      '05': { kind: 'flow', steps: [[() => ph(S.apply('Resident pool rate')), 'Applicant submits documents'], [() => `<div class="so-card">${S.queue('Resident pool rate')}</div>`, 'Staff review centrally'], [() => ph(S.approved('Resident pool rate', '$3.00')), 'Rate unlocked']] },
      '06': { kind: 'cal', title: 'Riverside Aquatic Center', unit: 'swimmers', mode: 'session', days: [['Sat', 'Jul 12', 0, 0], ['Sun', 'Jul 13', 0, 0]], slots: [['Lap swim', '7:00 am', 40, 12], ['Family swim', '10:00 am', 120, 96], ['Open swim', '1:00 pm', 150, 141], ['Evening swim', '6:00 pm', 80, 35]] },
      '07': { kind: 'photo', photo: 'public-pool', vis: () => `<div class="so-v-desk">${ph(S.wallet(10, 4), 'so-ph-sm')}${hh('Reception', [['Single visit × 2', '$8.00']], '$8.00', 'so-dev-sm')}</div>` },
      '08': { kind: 'dash', report: { title: 'Admissions', org: 'Riverside Aquatic Center', chips: [chip('All programs', I.ticket, true), chip('Jun 1 to Aug 31', I.cal)], kp: [['Passes and tickets sold', '6,482'], ['Revenue', '$58,960'], ['Validations recorded', '17,305']], sets: [['Sales by program', [['Single visits', 22140], ['10-visit packs', 16800], ['Seasonal passes', 12600], ['Session tickets', 7420]]], ['Validations by program', [['Seasonal passes', 7210], ['10-visit packs', 4980], ['Single visits', 3610], ['Session tickets', 1505]], (v) => v.toLocaleString('en-US')]], vb: { label: 'Recorded validations, by hour', v: [5, 8, 14, 21, 24, 19, 11, 6], x: ['7a', '9a', '11a', '1p', '3p', '5p', '7p', '8p'], hi: 4 } } },
      '09': { kind: 'steps', steps: [['Bring your fee schedule', I.doc], ['Configure passes and visit packs', I.sliders], ['Train front-desk staff', I.graduate]] },
    },
    closing: 'public-lido',
  },
  Museums: {
    org: 'Harbor Museum of Art',
    hero: { photo: 'museum-gallery', mocks: () => [ph(S.ticket('Timed entry', 'Harbor Museum of Art', 'Sat Jul 12 · 11:30 am entry'), 'so-hm-a'), `<div class="so-hm-card so-hm-b so-hm-slots"><b>Choose an arrival time</b>${[['10:00', 'Few left'], ['11:30', 'Available'], ['1:00', 'Available']].map(([t, a], i) => `<span${i === 1 ? ' class="on"' : ''}><em>${t}</em>${a}</span>`).join('')}</div>`] },
    overview: { kind: 'story', photo: 'visitor-desk', labels: [[I.star, 'Why they come'], [I.cal, 'How they arrive'], [I.users, 'At the ticket desk']] },
    s: {
      '03': { kind: 'rack', creds: [{ e: 'General admission', t: 'Any time today', m: 'Sat Jul 12', tone: 'paper' }, { e: 'Timed entry', t: '11:30 am', m: 'Sat Jul 12', tone: 'sky' }, { e: 'Free reservation', t: 'Free first Sunday', m: '$0.00 · Sun Aug 3', tone: 'mint' }, { e: 'Special exhibition', t: 'Light and Water', m: 'Add to your visit', tone: 'sun' }] },
      '04': { kind: 'cal', title: 'Light and Water exhibition', unit: 'reservations', mode: 'timed', days: [['Fri', 'Jul 11', 0, 0], ['Sat', 'Jul 12', 0, 0], ['Sun', 'Jul 13', 0, 0]], slots: [['', '10:00 am', 60, 57], ['', '11:30 am', 60, 38], ['', '1:00 pm', 60, 44], ['', '2:30 pm', 60, 19], ['', '4:00 pm', 60, 8]] },
      '05': { kind: 'flow', steps: [[() => br(`<div class="so-ex"><span class="so-ex-i"></span><b>Light and Water</b><em>Special exhibition · Through Oct 5</em><i></i><i class="s"></i>${btn('Buy tickets', 'pri')}</div>`, 'harbormuseum.org/exhibitions', 'so-br-sm'), 'Your exhibition page'], [() => ph(S.checkout('Harbor Museum of Art', [['Adult · 11:30 am', '$18.00'], ['Light and Water', '$6.00'], ['Parking', '$8.00']], '$32.00', { head: 'Tickets' })), 'Branded checkout'], [() => ph(S.ticket('Timed entry', 'Harbor Museum of Art', 'Sat Jul 12 · 11:30 am')), 'Ticket on the phone']] },
      '06': { kind: 'duo', panels: [[() => ph(S.validated('Admissions desk', 'Validated', 'Timed entry · 11:30 am')), 'Scanning at the desk', I.scan], [() => hh('Admissions desk', [['Adult admission', '$18.00'], ['Child admission', '$0.00']], '$18.00', 'so-dev-sm'), 'Buying on arrival', I.card]], map: { lead: null, panels: [[0, 1], [2]], after: [3] } },
      '07': { kind: 'split', vis: () => `<div class="so-v-creds">${pass({ e: 'School trip · Tue Oct 14', t: 'Group admission', m: '28 students, 4 teachers', tone: 'sky', code: 'none' })}${pass({ e: 'Exhibition opening', t: 'Light and Water', m: 'Fri Jul 11 · 6:00 pm', tone: 'sun', code: 'none' })}${pass({ e: 'Museum parking', t: 'Vehicle pass', m: 'Visitor lot', code: 'plate', p: '8KJ •••', tone: 'forest' })}</div>` },
      '08': { kind: 'dash', report: { title: 'Admissions', org: 'Harbor Museum of Art', chips: [chip('All ticket types', I.ticket, true), chip('Jul 1 to Jul 31', I.cal)], kp: [['Tickets sold', '18,240'], ['Revenue', '$214,600'], ['Validations recorded', '16,980']], sets: [['Sales by ticket type', [['General admission', 112400], ['Timed entry', 68200], ['Special exhibition', 26800], ['Free reservations', 0]]], ['Validations by arrival window', [['10:00 to 11:30', 4210], ['11:30 to 1:00', 5130], ['1:00 to 2:30', 4480], ['2:30 to 4:00', 3160]], (v) => v.toLocaleString('en-US')]], vb: { label: 'Tickets presented, by hour', v: [9, 18, 21, 16, 14, 11, 7], x: ['10a', '11a', '12p', '1p', '2p', '3p', '4p'], hi: 2 } } },
      '09': { kind: 'chat', board: ['Harbor Museum of Art', 'Plan your visit'], q: 'Is the Light and Water exhibition open late on Fridays?', a: 'Yes. On Fridays the exhibition is open until 8 pm, with last entry at 7:30 pm.', task: ['Request for wheelchair at entrance', 'Routed to visitor services'] },
      '10': { kind: 'steps', steps: [['Choose the admission program', I.flag], ['Set up tickets and availability', I.sliders], ['Train staff to validate', I.scan]] },
    },
    closing: 'museum-hall',
  },
  Trails: {
    org: 'Ridgeline Trails',
    hero: { photo: 'trailhead', mocks: () => [`<div class="so-hm-sign so-hm-a">${sign('Cedar Ridge Trailhead', 'Day-use parking $5')}</div>`, ph(S.checkout('Cedar Ridge Trailhead', [['Day-use parking', '$5.00']], '$5.00', { p: '8KJ •••' }), 'so-hm-b')] },
    overview: { kind: 'story', photo: 'lakeside-trail', labels: [[I.users, 'Busy weekends'], [I.leaf, 'Quiet weekdays'], [I.wrench, 'Scattered equipment']] },
    s: {
      '03': { kind: 'flow', steps: [[() => sign('Cedar Ridge Trailhead', 'Day-use parking $5'), 'QR sign at the trailhead'], [() => ph(S.checkout('Cedar Ridge Trailhead', [['Day-use parking', '$5.00']], '$5.00', { p: '8KJ •••' })), 'Select the fee, add the plate'], [() => ph(S.confirm('Payment complete', 'Day-use parking · 8KJ •••')), 'Confirmation and a record']] },
      '04': { kind: 'split', vis: () => `<div class="so-v-creds">${pass({ e: 'Daily vehicle pass', t: 'Cedar Ridge', m: 'Sat Jul 12', code: 'plate', p: '7MN •••', tone: 'sky' })}${pass({ e: 'Annual permit · 2027', t: 'All trailheads', m: 'Eligible locations', code: 'plate', p: '8KJ •••', tone: 'forest' })}${pass({ e: 'Reservation', t: 'Falls Overlook', m: 'Sat Jul 12 · 8:00 am', tone: 'sun' })}</div>` },
      '05': { kind: 'journey', stops: [[I.home, 'At home', 'Buy the pass', I.wifi], [I.car, 'On the road', 'Pass linked to the plate', I.wifi], [I.tree, 'At the trailhead', 'Limited signal', I.nowifi], [I.scan, 'On patrol', 'Validate, sync later', I.nowifi]] },
      '06': { kind: 'photo', photo: 'pbp-arrival', vis: () => ph(S.plate(true, 'Daily vehicle pass', 'Cedar Ridge')) },
      '07': { kind: 'chat', board: ['Cedar Ridge Trailhead', 'Trail info and reports'], q: 'Is the Falls loop open this weekend?', a: 'The Falls loop is open. The upper bridge is closed for repairs, so use the river trail detour.', task: ['Damaged sign reported', 'Falls loop junction'] },
      '08': { kind: 'dash', report: { title: 'Fee collection', org: 'Ridgeline Trails', chips: [chip('All trailheads', I.pin, true), chip('May 1 to Sep 30', I.cal)], kp: [['Fees collected', '$64,315'], ['Passes sold', '11,840'], ['Vehicle validations', '7,932']], sets: [['Revenue by trailhead', [['Cedar Ridge', 22410], ['Falls Overlook', 17960], ['Pine Hollow', 12280], ['Mill Creek', 7740], ['Summit Road', 3925]]], ['Validations by trailhead', [['Cedar Ridge', 2860], ['Falls Overlook', 2210], ['Pine Hollow', 1390], ['Mill Creek', 980], ['Summit Road', 492]], (v) => v.toLocaleString('en-US')]], vb: { label: 'Fees collected, by month', v: [6, 11, 18, 21, 9], x: ['May', 'Jun', 'Jul', 'Aug', 'Sep'], hi: 3 } } },
      '09': { kind: 'steps', steps: [['Fees, coverage and connectivity', I.wifi], ['Signage and purchase link', I.sign], ['Train field staff, then extend', I.expand]] },
    },
    closing: 'lakeside-wide',
  },
};

// ---------------------------------------------------------------- layouts
export function makeSolution(file, h) {
  const cfg = PAGES[file];
  if (!cfg) return null;
  const { buttons, picture, faqSection } = h;
  const P = (s) => (s.paras.length ? s.paras : s.scenarios.map((x) => `${x.label} ${x.text}`));
  const links = (s) => buttons(s.btns.map((b) => ({ ...b, a: { ...b.a, variant: 'outline' } })), 'so-links');
  const pic = (n, sizes = '(max-width: 900px) 100vw, 50vw') => picture(n, { sizes });
  let g = 0;
  const G = ['g-white', 'g-paper'];
  const alt = () => G[g++ % 2];

  // 01 Hero: headline and actions above a wide photograph (the brief keeps them outside the
  // image); the page's screens float over the photograph's lower edge.
  function hero(s) {
    const [m0, m1] = cfg.hero.mocks();
    return `<section class="sec so-hero g-paper" data-enter><div class="in">
<div class="so-hero-t"><h1>${s.h1}</h1><div class="so-hero-c"><p class="so-hero-l">${P(s)[0]}</p>${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i ? 'outline' : 'primary' } })))}</div></div>
<div class="so-hero-v"><div class="so-hero-ph">${picture(cfg.hero.photo, { eager: true, sizes: '100vw' })}</div><!--mock--><div class="so-hero-m" aria-hidden="true">${m0}${m1}</div><!--/mock--></div>
</div></section>`;
  }

  // 02 Operating context (#solutions-overview), told one of three ways.
  function overview(s) {
    const [p0, p1] = P(s);
    const o = cfg.overview;
    const S0 = sentences(p0);
    const answer = (() => { const [a, ...b] = sentences(p1); return `<div class="so-ans"><span class="so-ans-m" aria-hidden="true"><img src="/assets/favicon.svg" alt="" width="28" height="28"></span><div><p class="so-ans-l">${a}</p>${b.length ? `<p>${b.join(' ')}</p>` : ''}</div></div>`; })();
    if (o.kind === 'trio') {
      // Three contrasting places, one sentence each; the challenge set large; the answer below.
      const cards = o.items.map(([photo, label, ic], i) => `<li class="so-trio-c"><div class="so-trio-ph">${pic(photo, '(max-width: 900px) 100vw, 33vw')}<!--mock--><span class="so-tag" aria-hidden="true">${svg(ic)}${label}</span><!--/mock--></div><p>${S0[i]}</p></li>`).join('');
      return `<section class="sec so-ov g-white" id="solutions-overview"><div class="in">
<h2 class="so-h">${s.h2}</h2><ul class="so-trio">${cards}</ul>
<p class="so-big">${S0.slice(3).join(' ')}</p>${answer}
</div></section>`;
    }
    if (o.kind === 'season') {
      // Two seasons side by side: the spring desk work and the summer beach.
      const cols = o.items.map(([photo, k, sub, idx], i) => `<li class="so-sea-c so-sea-${i}"><div class="so-sea-ph">${pic(photo, '(max-width: 900px) 100vw, 50vw')}<!--mock--><span class="so-tag" aria-hidden="true">${svg(i ? I.sun : I.leaf)}${k}<em>${sub}</em></span><!--/mock--></div>${idx.map((j) => `<p>${S0[j]}</p>`).join('')}</li>`).join('');
      return `<section class="sec so-ov g-white" id="solutions-overview"><div class="in">
<h2 class="so-h">${s.h2}</h2><ul class="so-sea">${cols}</ul>${answer}
</div></section>`;
    }
    // Story: one large photograph and a single editorial column of short moments.
    const items = S0.map((t, i) => { const [ic, lbl] = o.labels[i] || o.labels.at(-1); return `<li><!--mock--><span class="so-mo-k" aria-hidden="true">${svg(ic)}${lbl}</span><!--/mock--><p>${t}</p></li>`; }).join('');
    return `<section class="sec so-ov so-story g-white" id="solutions-overview"><div class="in so-story-g">
<div class="so-story-ph">${pic(o.photo, '(max-width: 900px) 100vw, 45vw')}</div>
<div class="so-story-t"><h2>${s.h2}</h2><ol class="so-mo">${items}</ol>${answer}</div>
</div></section>`;
  }

  // Programs: one card per pass type, each with the credential itself.
  function rack(s, c) {
    const n = s.cards.length;
    const cards = s.cards.map((x, i) => `<li class="so-rk-c" style="--i:${i}">${M(pass(c.creds[i]), 'so-rk-v')}<h3>${x.a.title}</h3><p>${x.body}</p></li>`).join('');
    return `<section class="sec so-rk ${alt()}"><div class="in">
<div class="so-head"><h2>${s.h2}</h2>${links(s)}</div>
<ul class="so-rk-g so-rk-${n}" data-moment>${cards}</ul>
</div></section>`;
  }

  // Split: text on one side (lead, text, points), the illustration on the other.
  let flip = false;
  function split(s, c) {
    flip = !flip;
    return `<section class="sec so-sp ${alt()}${flip ? '' : ' flip'}"><div class="in so-sp-g">
<div class="so-sp-t"><h2>${s.h2}</h2>${prose(P(s))}${links(s)}</div>
${M(c.vis(), 'so-sp-v', ' data-moment')}
</div></section>`;
  }

  // Flow: a row of screens joined by a line that a pulse travels along.
  function flow(s, c) {
    const steps = c.steps.map(([f, cap], i) => `<li class="so-fl-s" style="--i:${i}"><div class="so-fl-v">${f()}</div><span class="so-fl-k"><i>${i + 1}</i>${cap}</span></li>`).join('');
    const status = c.status ? `<span class="so-fl-st">${c.status.map((t, i) => `<i style="--i:${i}">${t}</i>`).join('')}</span>` : '';
    return `<section class="sec so-fl ${alt()}"><div class="in">
<div class="so-head so-head-2"><h2>${s.h2}</h2><div>${prose(P(s))}${links(s)}</div></div>
${M(`${status}<ol class="so-fl-r so-fl-${c.steps.length}">${steps}</ol>`, 'so-fl-m', ' data-moment')}
</div></section>`;
  }

  // Two (or three) panels, each with its screen and the sentences that belong to it.
  function duo(s, c) {
    const sents = P(s).flatMap(sentences);
    const m = c.map;
    const head = m.lead == null ? '' : `<p class="so-lead">${sents[m.lead]}</p>`;
    const panels = c.panels.map(([f, k, ic], i) => `<li class="so-duo-p"><!--mock--><div class="so-duo-v" aria-hidden="true">${f()}</div><span class="so-duo-k" aria-hidden="true">${svg(ic)}${k}</span><!--/mock-->${m.panels[i].map((j) => `<p>${sents[j]}</p>`).join('')}</li>`).join('');
    const after = m.after && m.after.length ? `<div class="so-duo-f">${m.after.map((j) => (CAVEAT.test(sents[j]) ? note(sents[j]) : `<p>${sents[j]}</p>`)).join('')}</div>` : '';
    return `<section class="sec so-duo ${alt()}"><div class="in">
<div class="so-head"><h2>${s.h2}</h2>${head}</div>
<ul class="so-duo-g" data-moment>${panels}</ul>${after}${links(s)}
</div></section>`;
  }

  // Setup: one card per kind of location, the first paragraph's sentences in turn; the second
  // paragraph beneath as the deciding factors.
  function setup(s, c) {
    const [p0, p1] = P(s);
    const a = sentences(p0), b = sentences(p1);
    const cards = c.panels.map(([ic, k, sub], i) => `<li class="so-set-c"><!--mock--><div class="so-set-v" aria-hidden="true"><span class="so-set-ic">${svg(ic)}</span><b>${k}</b><em>${sub}</em></div><!--/mock--><p>${a[i]}</p></li>`).join('');
    return `<section class="sec so-set ${alt()}"><div class="in">
<h2 class="so-h">${s.h2}</h2><ul class="so-set-g" data-moment>${cards}</ul>
<div class="so-set-f"><p class="so-big">${b[0]}</p><p>${b.slice(1).join(' ')}</p></div>
</div></section>`;
  }

  // Photograph: a wide photograph with the product screen over it and the text on a panel.
  function photo(s, c) {
    return `<section class="sec so-pho ${alt()}${c.flip ? ' flip' : ''}"><div class="in"><div class="so-pho-w">
<div class="so-pho-ph">${pic(c.photo, '(max-width: 900px) 100vw, 70vw')}${M(c.vis(), 'so-pho-v', ' data-moment')}</div>
<div class="so-pho-t"><h2>${s.h2}</h2>${prose(P(s))}${links(s)}</div>
</div></div></section>`;
  }

  // Calendar: pick a day (and an arrival window); the availability bar follows (site.js).
  function cal(s, c) {
    const session = c.mode === 'session', timed = c.mode === 'timed';
    const days = c.days.map(([d, dt, cap, sold], i) => `<button type="button" class="so-cal-d${i === (session || timed ? 1 : 1) ? ' on' : ''}" data-cap="${cap}" data-sold="${sold}"><em>${d}</em><b>${dt}</b>${cap ? `<i style="--f:${(sold / cap * 100).toFixed(0)}"></i>` : ''}</button>`).join('');
    const slots = (session || timed ? c.slots : c.slots.map((t, i) => ['', t, 50, [18, 47, 39, 12][i]])).map(([k, t, cap, sold], i) => `<button type="button" class="so-cal-s${i === 1 ? ' on' : ''}${sold >= cap - 3 ? ' low' : ''}" data-cap="${cap}" data-sold="${sold}">${k ? `<b>${k}</b>` : ''}<em>${t}</em><span>${cap - sold} left</span></button>`).join('');
    const w = `<!--mock--><div class="so-cal" data-so-cal role="group" aria-label="Sample availability"><div class="so-cal-h"><b>${c.title}</b><span class="an-sample">Sample data</span></div><div class="so-cal-ds">${days}</div><div class="so-cal-ss">${slots}</div><div class="so-cal-av"><span><b data-so-av></b> of <b data-so-cap></b> ${c.unit} left</span><i><i data-so-bar></i></i></div>${btn('Reserve', 'pri')}</div><!--/mock-->`;
    return `<section class="sec so-calx g-mint"><div class="in so-sp-g">
<div class="so-sp-t"><h2>${s.h2}</h2>${prose(P(s))}${links(s)}</div>
<div class="so-sp-v" data-moment>${w}</div>
</div></section>`;
  }

  // Cart: admission, parking and ride credits as separate configured items; toggling an add-on
  // updates the total and the credentials delivered (site.js).
  function cart(s) {
    const [p0, p1] = P(s);
    const a = sentences(p0), b = sentences(p1);
    const items = [['adm', 'Adult admission × 2', 24, true, true, 'Admission', 'Main gates'], ['park', 'Parking', 10, true, false, 'Parking pass', 'Lot C · plate'], ['ride', 'Ride credits × 20', 20, true, false, 'Ride credits', 'Ride booths'], ['cool', 'Cooler pass', 5, false, false, 'Cooler pass', 'Main gates']];
    const rowsH = items.map(([k, t, v, on, fixed]) => `<label class="so-ct-r${fixed ? ' fixed' : ''}"><input type="checkbox" data-k="${k}" data-v="${v}"${on ? ' checked' : ''}${fixed ? ' disabled' : ''}><span class="so-ct-b"></span><em>${t}</em><b>$${v.toFixed(2)}</b></label>`).join('');
    const creds = items.map(([k, , , on, , t, w]) => `<span class="so-ct-c${on ? ' on' : ''}" data-k="${k}"><b>${t}</b><em>${w}</em>${qr('so-ct-q')}</span>`).join('');
    return `<section class="sec so-ct ${alt()}"><div class="in">
<div class="so-head so-head-2"><h2>${s.h2}</h2><div><p class="so-lead">${a[0]}</p><p>${a.slice(1).join(' ')}</p></div></div>
<div class="so-ct-g">
<!--mock--><div class="so-ct-w" data-so-cart role="group" aria-label="Sample checkout" data-moment><div class="so-ct-h"><b>Valley County Fair</b><em>Sat Aug 9</em></div>${rowsH}<div class="so-ct-tot"><em>Total</em><b data-so-tot>$54.00</b></div>${btn('Pay', 'pri')}</div><!--/mock-->
<div class="so-ct-out"><!--mock--><div class="so-ct-cs" aria-hidden="true"><span class="so-k">Delivered as</span>${creds}</div><!--/mock--><ul class="so-pts">${b.map((t) => `<li>${t}</li>`).join('')}</ul></div>
</div>
</div></section>`;
  }

  // Punch card: scanning a visit takes one from the pack (site.js).
  function punch(s) {
    const [p0, p1] = P(s);
    const a = sentences(p0);
    return `<section class="sec so-pu ${alt()}"><div class="in so-sp-g">
<div class="so-sp-t"><h2>${s.h2}</h2><p class="so-lead">${a[0]}</p><ul class="so-pts">${a.slice(1).map((t) => `<li>${t}</li>`).join('')}</ul><p>${p1}</p>${links(s)}</div>
<!--mock--><div class="so-sp-v so-pu-v" data-so-punch data-moment>${ph(S.wallet(10, 3), 'so-ph-lg')}<button type="button" class="so-pu-b">${svg(I.scan)}<span>Scan a visit at the desk</span></button></div><!--/mock-->
</div></section>`;
  }

  // Reporting: the copy above a wide report whose tabs switch measures (site.js).
  function dash(s, c) {
    const [p0, p1] = P(s);
    const a = sentences(p0);
    const b = p1 ? sentences(p1) : [];
    const plain = b.filter((x) => !CAVEAT.test(x)), cav = b.filter((x) => CAVEAT.test(x));
    const aside = a.length > 2 && !b.length ? a.slice(2) : [];
    const body = a.slice(1, aside.length ? 2 : undefined);
    return `<section class="sec so-da g-forest forest"><div class="in">
<div class="so-head so-head-2"><h2>${s.h2}</h2><div><p class="so-lead">${a[0]}</p><p>${body.join(' ')}</p></div></div>
${M(report(c.report), 'so-da-v', ' data-moment')}
<div class="so-da-f"><div>${plain.length ? `<p>${plain.join(' ')}</p>` : ''}${aside.filter((x) => !CAVEAT.test(x)).map((x) => `<p>${x}</p>`).join('')}</div><div class="so-da-r">${[...cav, ...aside.filter((x) => CAVEAT.test(x))].map(note).join('')}${links(s)}</div></div>
</div></section>`;
  }

  // Visitor help: a sign at the site, the assistant's answer and a routed report.
  function chat(s, c) {
    const [q, a] = [c.q, c.a];
    const vis = `<div class="so-ch-v">${`<div class="so-ch-b"><span class="so-ch-bi">${svg(I.chat)}</span><b>${c.board[0]}</b><em>${c.board[1]}</em>${qr('so-ch-q')}</div>`}${ph(S.chat(q, a), 'so-ph-ch')}<div class="so-card so-ch-t">${svg(I.wrench)}<span><b>${c.task[0]}</b><em>${c.task[1]}</em></span>${stat('wait', 'Assigned')}</div></div>`;
    return `<section class="sec so-ch ${alt()}"><div class="in so-sp-g flip">
<div class="so-sp-t"><h2>${s.h2}</h2>${prose(P(s))}${links(s)}</div>
${M(vis, 'so-sp-v', ' data-moment')}
</div></section>`;
  }

  // Customer evidence.
  function evidence(s, c) {
    const t = sentences(P(s)[0]);
    const big = c.big ? `<div class="so-evi-big"><b>${c.big[0]}</b><em>${c.big[1]}</em></div>` : '';
    return `<section class="sec so-evi g-sky"><div class="in so-evi-g">
<div class="so-evi-ph">${pic(c.photo, '(max-width: 900px) 100vw, 45vw')}</div>
<div class="so-evi-t">${M(`<span class="so-evi-o">${c.org}</span><span class="so-evi-y">${c.year}</span>`, 'so-evi-tag')}<h2>${s.h2}</h2>${M(`${big}<div class="so-evi-tags">${c.tags.map((x) => `<span>${svg(I.check)}${x}</span>`).join('')}</div>`, 'so-evi-m')}<p class="so-lead">${t[0]}</p><p>${t.slice(1).join(' ')}</p>${links(s)}</div>
</div></section>`;
  }
  function evidence2(s, c) {
    const t = sentences(P(s)[0]);
    const cards = c.items.map(([photo, org, k, ic], i) => `<li class="so-ev2-c"><div class="so-ev2-ph">${pic(photo, '(max-width: 900px) 100vw, 40vw')}</div>${M(`<span class="so-ev2-ic">${svg(ic)}</span><b>${org}</b><em>${k}</em>`, 'so-ev2-k')}<p>${t[i]}</p></li>`).join('');
    return `<section class="sec so-ev2 g-sky"><div class="in">
<h2 class="so-h">${s.h2}</h2><ul class="so-ev2-g">${cards}</ul><p class="so-big">${t.slice(2).join(' ')}</p>
</div></section>`;
  }

  // Implementation: the paragraph beside three steps (labels from the brief's direction).
  function steps(s, c) {
    return `<section class="sec so-st3 ${alt()}"><div class="in so-sp-g">
<div class="so-sp-t"><h2>${s.h2}</h2>${prose(P(s))}</div>
${M(`<ol class="so-st3-l">${c.steps.map(([t, ic], i) => `<li style="--i:${i}"><span class="so-st3-ic">${svg(ic)}</span><span class="so-st3-n">0${i + 1}</span><b>${t}</b></li>`).join('')}</ol>`, 'so-sp-v', ' data-moment')}
</div></section>`;
  }
  // Event readiness: a checklist that ticks itself off.
  function check(s, c) {
    return `<section class="sec so-st3 ${alt()}"><div class="in so-sp-g">
<div class="so-sp-t"><h2>${s.h2}</h2>${prose(P(s))}</div>
${M(`<div class="so-chk"><div class="so-chk-h"><b>Opening day readiness</b><span data-so-chkn>0 of ${c.items.length}</span></div><ul>${c.items.map((t, i) => `<li style="--i:${i}"><span class="so-chk-b">${svg(I.check)}</span>${t}</li>`).join('')}</ul><div class="so-chk-v">${ph(S.validated('Main gate'), 'so-ph-xs')}${ph(S.checkout('Your order', [['Adult × 2', '$24.00']], '$24.00', { head: 'Valley County Fair' }), 'so-ph-xs')}</div></div>`, 'so-sp-v', ' data-moment')}
</div></section>`;
  }

  // Trails: a map-like journey, purchase at home, arrive, validate; signal shown at each stop.
  function journey(s, c) {
    const [p0, p1] = P(s);
    const a = sentences(p0), b = sentences(p1);
    const stops = c.stops.map(([ic, k, sub, sig], i) => `<li style="--i:${i}"><span class="so-jr-ic">${svg(ic)}</span><b>${k}</b><em>${sub}</em><span class="so-jr-sig${sig === I.nowifi ? ' off' : ''}">${svg(sig)}</span></li>`).join('');
    return `<section class="sec so-jr g-forest forest"><div class="in">
<div class="so-head so-head-2"><h2>${s.h2}</h2><div><p class="so-lead">${a[0]}</p><p>${a.slice(1).join(' ')}</p></div></div>
${M(`<svg class="so-jr-path" viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M40 80 C 200 10, 300 110, 480 60 S 760 10, 960 70"/><path class="dash" d="M40 80 C 200 10, 300 110, 480 60 S 760 10, 960 70"/></svg><ol class="so-jr-l">${stops}</ol>`, 'so-jr-m', ' data-moment')}
<div class="so-jr-f"><p class="so-big">${b[0]}</p><p>${b.slice(1).join(' ')}</p></div>
</div></section>`;
  }

  // Closing: a full-width destination photograph under Forest, one yellow action.
  function closing(s) {
    return `<section class="sec so-end forest"><div class="so-end-ph">${picture(cfg.closing, { sizes: '100vw', alt: '' })}</div><div class="in so-end-in">
<h2>${s.h2}</h2><p>${P(s)[0]}</p><div class="so-end-a">${buttons(s.btns.map((b) => ({ ...b, a: { ...b.a, variant: 'primary', size: 'lg' } })))}</div>
</div></section>`;
  }

  const KIND = { rack, split, flow, duo, setup, photo, cal, cart, punch, dash, chat, evidence, evidence2, steps, check, journey };
  return (s, last) => {
    if (s.n === '01') return hero(s);
    if (s.n === '02') return overview(s);
    if (s.faq) { s.cls = ['raised']; return faqSection(s); }
    if (last) return closing(s);
    const c = cfg.s[s.n];
    if (c && KIND[c.kind]) return KIND[c.kind](s, c);
    return null;
  };
}
