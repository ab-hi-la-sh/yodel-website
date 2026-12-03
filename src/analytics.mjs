// Analytics (/products/analytics): one renderer per section of the content handoff
// (Yodel_Analytics_Website_Content_and_SEO.pdf), loaded into src/content/content-v3.txt as page 08.
//
// The page's thread is one report that narrows: the same sample agency (Town of Harbor Point) is
// followed from its agency-wide revenue to a location, a pass type and a single transaction, then
// through validations, enforcement and sales channels. Every report is labelled sample data; no
// figure is a customer outcome. Following the brief: scans are never labelled attendance, plates and
// transaction identifiers are masked, there is no map or hotspot view, no forecast and no region
// level the copy does not configure. Words come from the content document exactly as written;
// report labels, names and numbers are fictitious, wrapped in <!--mock--> so tools/check-copy.py
// skips them, and hidden from screen readers. Behaviour lives in site.js (data-an-*); every
// section reads completely without it.
import { browser, phone } from './mocks.mjs';
import { svg, I as CI } from './chatterpillar.mjs';
import { dev } from './cashier.mjs';

const I = {
  ...CI,
  filter: '<path d="M4 5h16l-6 8v5l-4 2v-7z"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  scan: '<path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M4 12h16"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/>',
  card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  receipt: '<path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  graduate: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.5c3 0 5.5 2 5.5 5.5"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
};

// The sample agency, used in every report on the page.
const AG = 'Town of Harbor Point';
const LOC = [['Harbor Point Beach', 68420], ['Bayview Park', 47310], ['Aquatic Center', 39860], ['Marina Lot', 18240], ['Lighthouse Trailhead', 10790]];
const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
const usd2 = (n) => '$' + n.toFixed(2);
const sum = (a) => a.reduce((x, y) => x + y, 0);

// A smooth line and its area for a small trend chart, in a 0 0 W H box.
function line(v, W = 520, H = 150, pad = 8) {
  const max = Math.max(...v) * 1.12, step = (W - pad * 2) / (v.length - 1);
  const pts = v.map((y, i) => [pad + i * step, H - pad - (y / max) * (H - pad * 2)]);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2;
    d += ` C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return { d, area: `${d} L${pts.at(-1)[0].toFixed(1)} ${H} L${pts[0][0].toFixed(1)} ${H} Z`, last: pts.at(-1) };
}

// A report card: title row with filter chips and the sample-data mark, then its body.
const chip = (t, ic = I.filter, on = false) => `<span class="an-chip${on ? ' on' : ''}">${svg(ic)}${t}</span>`;
const sample = '<span class="an-sample">Sample data</span>';
const rp = (title, chips, body, cls = '') => `<div class="an-rp ${cls}"><div class="an-rp-h"><b>${title}</b><span class="an-rp-f">${chips}</span>${sample}</div>${body}</div>`;
const bars = (rows, max, cls = '') => `<div class="an-hb ${cls}">${rows.map(([t, v, lbl], i) => `<span class="an-hb-r" data-i="${i}"><em>${t}</em><i style="--w:${(v / max * 100).toFixed(1)}"></i><b>${lbl ?? usd(v)}</b></span>`).join('')}</div>`;
const vbars = (vals, labels, hi = -1, cls = '') => { const m = Math.max(...vals); return `<div class="an-vb ${cls}">${vals.map((v, i) => `<i style="--v:${(v / m * 100).toFixed(1)}"${i === hi ? ' class="hi"' : ''}><em>${labels[i]}</em></i>`).join('')}</div>`; };
const kpis = (list) => `<div class="an-kp">${list.map(([t, v, d]) => `<span><em>${t}</em><b>${v}</b>${d ? `<i>${d}</i>` : ''}</span>`).join('')}</div>`;

export function makeAnalytics(h) {
  const { buttons, picture, faqSection } = h;
  const outline = (list) => buttons(list.map((b) => ({ ...b, a: { ...b.a, variant: 'outline' } })));

  // 01 Hero: short copy left; on the right a wide revenue dashboard whose location filter steps
  // from all locations to one beach and one pool (site.js, data-an-hero).
  function hero(s) {
    const weeks = ['May 4', 'May 18', 'Jun 1', 'Jun 15', 'Jun 29', 'Jul 13', 'Jul 27', 'Aug 10'];
    const states = [
      ['All locations', [12.4, 14.1, 17.8, 22.6, 28.9, 31.2, 29.4, 26.8], '$184,660', '9,412', '12 weeks'],
      ['Harbor Point Beach', [3.1, 3.8, 5.6, 8.4, 11.9, 13.1, 12.2, 10.4], '$68,420', '4,108', '12 weeks'],
      ['Aquatic Center', [2.6, 2.9, 3.4, 4.6, 5.8, 6.1, 5.9, 5.2], '$39,860', '2,236', '12 weeks'],
    ];
    const st = states.map(([loc, v, rev, tx], i) => {
      const L = line(v);
      return `<div class="an-hs${i ? '' : ' on'}" data-i="${i}">${kpis([['Revenue', rev, '+18% on last season'], ['Transactions', tx]])}<div class="an-trend"><svg viewBox="0 0 520 150" preserveAspectRatio="none"><path class="a" d="${L.area}"/><path class="l" d="${L.d}"/></svg><span class="an-dot" style="left:${(L.last[0] / 5.2).toFixed(1)}%;top:${(L.last[1] / 1.5).toFixed(1)}%"></span></div><div class="an-ax">${weeks.map((w) => `<em>${w}</em>`).join('')}</div><span class="an-hs-loc">${loc}</span></div>`;
    }).join('');
    const body = `<div class="an-hero-f"><span class="an-sel" data-an-loc>${svg(I.pin)}<b>All locations</b>${svg(I.arrow, 'dn')}</span><span class="an-chip">${svg(I.cal)}May 4 to Aug 10</span>${sample}</div><div class="an-hstack">${st}</div>`;
    const dash = browser(`<div class="an-hero-d"><div class="an-hero-t"><b>Revenue</b><span>${AG}</span></div>${body}</div>`, 'an-hero-br');
    return `<section class="an-hero g-paper" data-enter><div class="in an-hero-grid">
<div class="an-hero-copy"><h1>${s.h1}</h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i ? 'outline' : 'primary' } })))}</div>
<!--mock--><div class="an-hero-v" aria-hidden="true" data-an-hero>${dash}</div><!--/mock-->
</div></section>`;
  }

  // 02 Problem: the three paragraphs beside a generous image area: the agency-wide view, with a
  // location's detail lifted out of it.
  function problem(s) {
    const [p0, p1, p2] = s.paras;
    const agency = rp(AG, chip('All locations', I.pin), `${kpis([['Revenue', '$184,660'], ['Validations recorded', '21,380']])}${bars(LOC.map(([t, v]) => [t, v]), LOC[0][1], 'an-hb-hi0')}`, 'an-pr-a');
    const local = rp('Harbor Point Beach', chip('Jul 11 to 12', I.cal), `<div class="an-pr-l">${[['Daily beach admission', 412, '$4,120'], ['Resident parking', 186, '$1,860'], ['Seasonal pass', 22, '$1,870']].map(([t, n, v]) => `<span><em>${t}</em><i>${n} sold</i><b>${v}</b></span>`).join('')}</div>`, 'an-pr-b');
    const sent = (p) => p.match(/[^.!?]+[.!?]+(\s+|$)/g).map((x) => x.trim());
    const [e1, e2, e3] = sent(p0), [q1, q2] = sent(p1), [r1, r2] = sent(p2);
    // Two example agencies, each with its programs drawn as tags; then the scattered systems.
    const ex = [[I.trend, 'Park system', ['Daily vehicle fees', 'Annual permits', 'Ticketed events'], e1], [I.home, 'Recreation department', ['Beach admissions', 'Parking permits', 'Pool passes'], e2]];
    const exs = ex.map(([ic, k, tags, t]) => `<li class="an-ex"><!--mock--><div class="an-ex-h" aria-hidden="true"><span class="an-ex-ic">${svg(ic)}</span><b>${k}</b></div><div class="an-ex-tags" aria-hidden="true">${tags.map((x) => `<span>${x}</span>`).join('')}</div><!--/mock--><p>${t}</p></li>`).join('');
    const scatter = `<div class="an-sc" aria-hidden="true">${[['Sales records', I.receipt], ['Payment information', I.card], ['Entry checks', I.scan]].map(([t, ic], i) => `<span class="an-sc-t an-sc-${i}">${svg(ic)}${t}</span>`).join('')}<span class="an-sc-q">Weekend revenue?</span><svg class="an-sc-ln" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 50 L20 22"/><path d="M50 50 L82 30"/><path d="M50 50 L40 84"/></svg></div>`;
    const pts = [[I.users, q1], [I.layers, q2]].map(([ic, t]) => `<li><span class="an-ic" aria-hidden="true">${svg(ic)}</span><p>${t}</p></li>`).join('');
    const bullets = ['Activity across locations', 'Transactions behind revenue totals', 'Recorded validations'];
    return `<section class="sec an-pr g-white"><div class="in">
<div class="an-head an-head-solo"><h2>${s.h2}</h2></div>
<ul class="an-exs">${exs}</ul>
<p class="an-strong an-pr-k">${e3}</p>
<div class="an-pr-row"><!--mock-->${scatter}<!--/mock--><ul class="an-pts">${pts}</ul></div>
</div></section>
<section class="sec an-sol g-paper"><div class="in an-sol-grid">
<div class="an-sol-t"><p class="an-sol-s">${r1}</p><p class="an-lead">${r2}</p><!--mock--><ul class="an-sol-b" aria-hidden="true">${bullets.map((x) => `<li>${svg(I.check)}${x}</li>`).join('')}</ul><!--/mock--></div>
<!--mock--><div class="an-pr-v" aria-hidden="true" data-moment>${agency}${local}<svg class="an-pr-ln" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M30 40 C 50 40, 50 72, 70 72"/></svg></div><!--/mock-->
</div></section>`;
  }

  // 03 Finance: a large revenue dashboard. Choosing a location narrows the transactions crop
  // beside it (site.js, data-an-fin). Four compact blocks below.
  function finance(s) {
    const tx = [
      ['10:42 am', 0, 'Seasonal pass', 'Online', 85], ['10:51 am', 0, 'Daily beach admission', 'Online', 10], ['11:05 am', 1, 'Annual vehicle permit', 'Online', 70],
      ['11:12 am', 2, '10-visit pool pack', 'On-site', 60], ['11:20 am', 0, 'Resident parking', 'Online', 10], ['11:34 am', 1, 'Day-use vehicle fee', 'Pay by Plate', 8],
      ['11:46 am', 3, 'Hourly parking', 'Pay by Plate', 6], ['11:58 am', 2, 'Daily swim admission', 'On-site', 7], ['12:03 pm', 4, 'Trailhead parking', 'Pay by Plate', 5],
      ['12:10 pm', 0, 'Daily beach admission', 'On-site', 10], ['12:17 pm', 1, 'Picnic shelter', 'Online', 45], ['12:31 pm', 3, 'Monthly parking permit', 'Online', 40],
    ];
    const types = [['Daily admission', 38, '#073D2B'], ['Annual permits', 24, '#2E7D5B'], ['Seasonal passes', 19, '#8CC5A6'], ['Parking', 13, '#FFD24D'], ['Other products', 6, '#C9D3C8']];
    const locs = `<div class="an-fl" data-an-fin>${LOC.map(([t, v], i) => `<button type="button" class="an-fl-r" data-i="${i}" tabindex="-1"><em>${t}</em><i style="--w:${(v / LOC[0][1] * 100).toFixed(1)}"></i><b>${usd(v)}</b></button>`).join('')}</div>`;
    const mix = `<div class="an-mix"><div class="an-mix-b">${types.map(([, p, c]) => `<i style="--p:${p};--c:${c}"></i>`).join('')}</div><div class="an-mix-l">${types.map(([t, p, c]) => `<span><i style="--c:${c}"></i>${t}<b>${p}%</b></span>`).join('')}</div></div>`;
    const table = `<div class="an-tx"><div class="an-tx-h"><span>Time</span><span>Product</span><span>Channel</span><span>Amount</span></div>${tx.map(([t, l, p, c, a]) => `<div class="an-tx-r" data-l="${l}"><span>${t}</span><span><b>${p}</b><em>${LOC[l][0]}</em></span><span>${c}</span><span>${usd2(a)}</span></div>`).join('')}</div>`;
    const dash = `<div class="an-fd">${kpis([['Gross revenue', '$184,660'], ['Transactions', '9,412'], ['Fees', '$5,540'], ['Refunds', '$1,236']])}<div class="an-fd-g"><div class="an-fd-c"><span class="an-k">Revenue by location</span>${locs}</div><div class="an-fd-c"><span class="an-k">Revenue by pass type</span>${mix}</div></div></div>`;
    const ic = [I.pin, I.layers, I.receipt, I.card];
    const cards = s.cards.map((c, i) => `<li class="an-fb"><span class="an-ic" aria-hidden="true">${svg(ic[i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec an-fin g-paper" id="reporting"><div class="in">
<div class="an-head"><h2>${s.h2}</h2><p class="an-lead">${s.paras[0]}</p></div>
<!--mock--><div class="an-fin-v" aria-hidden="true" data-moment>${browser(`<div class="an-fd-top"><b>Revenue</b><span>${AG}</span>${chip('May 4 to Aug 10', I.cal)}${sample}</div>${dash}`, 'an-fin-br')}<div class="an-fin-tx">${rp('Transactions', `<span class="an-chip on" data-an-finl>${svg(I.pin)}All locations</span>`, table, 'an-rp-tx')}</div></div><!--/mock-->
<ul class="an-fbs">${cards}</ul>
</div></section>`;
  }

  // 04 Hierarchy: three successive crops of the same report on forest: agency, location,
  // transaction, joined by lines that fill in turn (site.js, data-an-drill).
  function hierarchy(s) {
    const [p0, p1, p2] = s.paras;
    const c1 = rp(AG, chip('All locations', I.pin), `<div class="an-dl">${LOC.map(([t, v], i) => `<span${i === 0 ? ' class="hi"' : ''}><em>${t}</em><b>${usd(v)}</b></span>`).join('')}</div>`, 'an-dr-c');
    const c2 = rp('Harbor Point Beach', chip('Pass type', I.layers), `<div class="an-dl">${[['Daily beach admission', 31400], ['Seasonal pass', 17850], ['Resident parking', 12160], ['Non-resident parking', 7010]].map(([t, v], i) => `<span${i === 1 ? ' class="hi"' : ''}><em>${t}</em><b>${usd(v)}</b></span>`).join('')}</div>`, 'an-dr-c');
    const c3 = rp('Transaction', '', `<div class="an-dt"><span><em>Product</em><b>Seasonal pass</b></span><span><em>Location</em><b>Harbor Point Beach</b></span><span><em>Date</em><b>Jul 12, 10:42 am</b></span><span><em>Channel</em><b>Online</b></span><span><em>Amount</em><b>$85.00</b></span><span><em>Status</em><b class="ok">Completed</b></span></div>`, 'an-dr-c');
    const lvl = ['Agency', 'Location', 'Transaction'];
    const step = (c, i) => `<li class="an-dr" data-i="${i}"><span class="an-dr-k"><i>${i + 1}</i>${lvl[i]}</span>${c}</li>`;
    return `<section class="sec an-hier g-forest forest"><div class="in">
<div class="an-head"><h2>${s.h2}</h2><div><p class="an-lead">${p0}</p><p>${p1}</p></div></div>
<!--mock--><ol class="an-drs" aria-hidden="true" data-an-drill>${[c1, c2, c3].map(step).join('')}</ol><!--/mock-->
<p class="an-hier-foot">${p2}</p>
</div></section>`;
  }

  // 05 Visitation: a staffed entrance photograph with a scan activity report over it, three
  // labels that keep sales, validations and attendance apart, then three blocks and the note.
  function visitation(s) {
    const [p0, p1, note] = s.paras;
    const hrs = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
    const scans = [42, 118, 236, 302, 264, 218, 246, 198, 132, 64];
    const rep = rp('Recorded validations', chip('Bayview Park', I.pin) + chip('Sat, Jul 12', I.cal), `${kpis([['Ticket scans', '1,820'], ['Plate checks', '412']])}<span class="an-k">Scans by hour</span>${vbars(scans, hrs.map((x) => (x > 12 ? x - 12 : x)), 3, 'an-vb-scan')}<span class="an-k an-k-gap">By entrance</span>${bars([['North gate', 940, '940'], ['Lake road', 612, '612'], ['Boat launch', 268, '268']], 940, 'an-hb-s')}`, 'an-vi-rp');
    const keys = [['Sales', 'Recorded when a ticket or pass is bought', 'buy'], ['Validations', 'Recorded when a credential is checked', 'chk'], ['Physical attendance', 'Not counted by scans', 'att']];
    const ic = [I.scan, I.car, I.repeat];
    const cards = s.cards.map((c, i) => `<li class="an-vc"><span class="an-ic" aria-hidden="true">${svg(ic[i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec an-vis g-white"><div class="in">
<div class="an-head"><h2>${s.h2}</h2><div><p class="an-lead">${p0}</p><p>${p1}</p></div></div>
<div class="an-vi-stage"><div class="an-vi-ph">${picture('entrance-station', { sizes: '(max-width: 900px) 100vw, 60vw' })}</div>
<!--mock--><div class="an-vi-v" aria-hidden="true" data-moment>${rep}</div><!--/mock--></div>
<!--mock--><ul class="an-keys" aria-hidden="true">${keys.map(([t, d, k]) => `<li class="an-key an-key-${k}"><i></i><b>${t}</b><span>${d}</span></li>`).join('')}</ul><!--/mock-->
<ul class="an-vcs">${cards}</ul>
<p class="an-note an-vis-note">${note}</p>
</div></section>`;
  }

  // 06 Demand: a period comparison report over a seasonal boardwalk photograph. The period
  // buttons swap the comparison (site.js, data-an-per); advance purchases stay apart from entry checks.
  function demand(s) {
    const [p0, p1, p2] = s.paras;
    const days = ['Fri', 'Sat', 'Sun', 'Mon'];
    const per = [['Holiday weekend', [620, 1480, 1390, 980], [410, 1720, 1610, 1120]], ['Typical weekend', [240, 610, 560, 120], [210, 780, 690, 140]]];
    const max = 1720;
    const chart = per.map(([, a, b], j) => `<div class="an-cmp${j ? '' : ' on'}" data-j="${j}">${days.map((d, i) => `<span class="an-cmp-g"><i class="a" style="--v:${(a[i] / max * 100).toFixed(1)}"><b>${a[i].toLocaleString('en-US')}</b></i><i class="b" style="--v:${(b[i] / max * 100).toFixed(1)}"><b>${b[i].toLocaleString('en-US')}</b></i><em>${d}</em></span>`).join('')}</div>`).join('');
    const rep = rp('Period comparison', chip('Harbor Point Beach', I.pin), `<div class="an-per" data-an-per>${per.map(([t], j) => `<button type="button" class="an-per-b" aria-pressed="${j ? 'false' : 'true'}" tabindex="-1">${t}</button>`).join('')}</div><div class="an-cmp-st">${chart}</div><div class="an-lg"><span><i class="a"></i>Advance purchases</span><span><i class="b"></i>Recorded entry checks</span></div>`, 'an-de-rp');
    return `<section class="sec an-dem g-sky"><div class="in an-dem-grid">
<div class="an-dem-t"><h2>${s.h2}</h2><p class="an-lead">${p0}</p><p>${p1}</p><p class="an-note">${p2}</p></div>
<div class="an-dem-v"><div class="an-dem-ph">${picture('boardwalk', { sizes: '(max-width: 900px) 100vw, 45vw' })}</div><!--mock--><div class="an-dem-rp" aria-hidden="true">${rep}</div><!--/mock--></div>
</div></section>`;
  }

  // 07 Pass programs: a pass-type filter and the product mix by month; choosing a type isolates it
  // (site.js, data-an-mix). Report crops only; nothing about eligibility applications.
  function programs(s) {
    const [p0, p1, p2] = s.paras;
    const types = [['Daily vehicle permit', '#073D2B'], ['Annual vehicle permit', '#2E7D5B'], ['Seasonal admission', '#8CC5A6'], ['10-visit pass', '#FFD24D'], ['Resident discount pass', '#B9A6D8']];
    const months = [['May', [34, 22, 18, 16, 10]], ['Jun', [38, 17, 22, 14, 9]], ['Jul', [42, 12, 25, 13, 8]], ['Aug', [40, 11, 26, 14, 9]], ['Sep', [30, 20, 16, 22, 12]]];
    const chips = `<div class="an-pt" data-an-mix>${types.map(([t, c], i) => `<button type="button" class="an-pt-b" data-i="${i}" style="--c:${c}" aria-pressed="false" tabindex="-1"><i></i>${t}</button>`).join('')}</div>`;
    const rows = `<div class="an-pm">${months.map(([m, v]) => `<span class="an-pm-r"><em>${m}</em><span class="an-pm-b">${v.map((p, i) => `<i data-i="${i}" style="--p:${p};--c:${types[i][1]}"><b>${p}%</b></i>`).join('')}</span></span>`).join('')}</div>`;
    const top = kpis([['Permits and passes sold', '6,204'], ['Annual permits', '812'], ['10-visit passes', '1,036']]);
    return `<section class="sec an-prog g-white"><div class="in">
<div class="an-head"><h2>${s.h2}</h2><div><p class="an-lead">${p0}</p><p>${p1}</p></div></div>
<!--mock--><div class="an-prog-v" aria-hidden="true">${rp('Sales by pass type', chip('All locations', I.pin) + chip('May to Sep', I.cal), `${top}${chips}<span class="an-k an-k-gap">Share of passes sold, by month</span>${rows}`, 'an-prog-rp')}</div><!--/mock-->
<p class="an-prog-foot">${p2}</p>
</div></section>`;
  }

  // 08 Enforcement: recorded violations by location and repeat offenders, plates masked, beside a
  // phone validating a masked plate. No map.
  function enforcement(s) {
    const [p0, p1, p2] = s.paras;
    const rep = rp('Recorded violations', chip('All lots', I.pin) + chip('Last 30 days', I.cal), `${kpis([['Plate checks', '6,480'], ['Violations recorded', '214'], ['Repeat offenders', '9']])}<div class="an-en-g"><div><span class="an-k">By location</span>${bars([['Marina Lot', 92, '92'], ['Harbor Point Beach', 71, '71'], ['Bayview Park', 33, '33'], ['Lighthouse Trailhead', 18, '18']], 92, 'an-hb-en')}</div><div><span class="an-k">Repeat offenders</span><div class="an-ro">${[['•••• 419', 4, 'Marina Lot'], ['•••• 2K7', 3, 'Beach lot'], ['•••• 88C', 3, 'Marina Lot']].map(([p, n, l]) => `<span><b class="an-mp">${p}</b><em>${l}</em><i>${n} violations</i></span>`).join('')}</div></div></div>`, 'an-en-rp');
    const ph = phone(`<div class="an-pv"><div class="an-pv-h"><b>Plate check</b><span>Marina Lot</span></div><div class="an-pv-cam"><span class="an-pv-plate"><em>NEW YORK</em><b>••• ••19</b></span><i></i></div><div class="an-pv-r"><span class="x">!</span><span><b>No valid payment</b><em>Violation recorded</em></span></div><span class="an-pv-btn">Record violation</span></div>`, 'an-en-phone');
    return `<section class="sec an-enf g-paper"><div class="in">
<div class="an-head"><h2>${s.h2}</h2><div><p class="an-lead">${p0}</p><p>${p1}</p></div></div>
<!--mock--><div class="an-en-v" aria-hidden="true" data-moment>${rep}<div class="an-en-ph">${ph}</div></div><!--/mock-->
<div class="an-foot"><p class="an-note">${p2}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 09 Sales channels: online checkout and the handheld feeding one sales report, split by channel.
  function channels(s) {
    const [p0, p1, p2] = s.paras;
    const online = phone(`<div class="an-oc"><b>Harbor Point Beach</b><span><em>Daily beach admission</em><i>2 × $10.00</i></span><span><em>Resident parking</em><i>1 × $10.00</i></span><span class="an-oc-p">Pay $30.00</span></div>`, 'an-ch-phone');
    const hand = dev(`<div class="an-hh"><b>Sell tickets</b><span><em>Daily beach admission</em><i>$10.00</i></span><span><em>Non-resident parking</em><i>$20.00</i></span><span class="an-hh-p">Charge $30.00</span></div>`, 'an-ch-dev');
    const rep = rp('Sales by channel', chip('Harbor Point Beach', I.pin), `<div class="an-split"><i class="o" style="--p:64"></i><i class="s" style="--p:36"></i></div><div class="an-lg"><span><i class="o"></i>Online, before arrival<b>64%</b></span><span><i class="s"></i>On-site, Mobile Cashier<b>36%</b></span></div><span class="an-k an-k-gap">By product</span>${['Daily beach admission', 'Resident parking', 'Non-resident parking'].map((t, i) => { const o = [58, 72, 41][i]; return `<span class="an-sp"><em>${t}</em><span><i class="o" style="--p:${o}"></i><i class="s" style="--p:${100 - o}"></i></span></span>`; }).join('')}`, 'an-ch-rp');
    return `<section class="sec an-chn g-white"><div class="in an-chn-grid">
<div class="an-chn-t"><h2>${s.h2}</h2><p class="an-lead">${p0}</p><p>${p1}</p><p>${p2}</p>${outline(s.btns)}</div>
<!--mock--><div class="an-ch-v" aria-hidden="true" data-moment><div class="an-ch-src"><div class="an-ch-a">${online}<span class="an-ch-l">Online</span></div><div class="an-ch-b">${hand}<span class="an-ch-l">On-site</span></div></div><svg class="an-ch-ln" viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M50 0 C 50 34, 100 26, 100 60"/><path d="M150 0 C 150 34, 100 26, 100 60"/></svg>${rep}</div><!--/mock-->
</div></section>`;
  }

  // 10 Teams: four audiences on the left with their full text; choosing one swaps the dashboard
  // crop on the right (site.js, data-an-aud). Without script the first crop shows.
  function teams(s) {
    const crops = [
      rp('Transactions', chip('Bayview Park', I.pin), `<div class="an-tx an-tx-sm">${[['9:14 am', 'Annual vehicle permit', '$70.00'], ['9:31 am', 'Day-use vehicle fee', '$8.00'], ['9:40 am', 'Picnic shelter', '$45.00'], ['9:52 am', 'Refund · Picnic shelter', '−$45.00']].map(([t, p, a]) => `<div class="an-tx-r"><span>${t}</span><span><b>${p}</b></span><span>${a}</span></div>`).join('')}</div>`),
      rp('Recorded entry activity', chip('Sat, Jul 12', I.cal), `${vbars([40, 96, 180, 240, 210, 160, 120, 70], ['8', '9', '10', '11', '12', '1', '2', '3'], 3)}<div class="an-lg"><span><i class="b"></i>Ticket scans and plate checks</span></div>`),
      rp('Location comparison', chip('This season and last', I.cal), `${LOC.slice(0, 4).map(([t, v], i) => { const prev = [0.82, 0.95, 0.88, 1.06][i]; return `<span class="an-yy"><em>${t}</em><span><i class="p" style="--w:${(v * prev / LOC[0][1] * 100).toFixed(1)}"></i><i class="c" style="--w:${(v / LOC[0][1] * 100).toFixed(1)}"></i></span><b class="${prev > 1 ? 'dn' : 'up'}">${prev > 1 ? '−' : '+'}${Math.abs(Math.round((1 / prev - 1) * 100))}%</b></span>`; }).join('')}<div class="an-lg"><span><i class="p"></i>Last season</span><span><i class="c"></i>This season</span></div>`),
      rp('Aquatic Center', `<span class="an-chip an-chip-lock">${svg(I.shield)}Your locations: 1</span>`, `${kpis([['Revenue this week', '$4,380'], ['Visits recorded', '1,214']])}${bars([['Daily swim admission', 2240, '$2,240'], ['10-visit pool pack', 1380, '$1,380'], ['Swim lessons', 760, '$760']], 2240)}`),
    ];
    const ic = [I.receipt, I.scan, I.trend, I.home];
    const items = s.cards.map((c, i) => `<li class="an-au${i ? '' : ' on'}" data-i="${i}"><button type="button" class="an-au-b" aria-pressed="${i ? 'false' : 'true'}"><span class="an-au-ic" aria-hidden="true">${svg(ic[i])}</span><h3>${c.a.title}</h3></button><p>${c.body}</p></li>`).join('');
    return `<section class="sec an-team g-paper"><div class="in">
<div class="an-head an-head-solo"><h2>${s.h2}</h2></div>
<div class="an-team-grid" data-an-aud><ul class="an-aus">${items}</ul>
<!--mock--><div class="an-au-v" aria-hidden="true">${crops.map((c, i) => `<div class="an-au-c${i ? '' : ' on'}" data-i="${i}">${c}</div>`).join('')}</div><!--/mock--></div>
</div></section>`;
  }

  // 11 Platform: the Yodel admin with its reports open, and a small access hierarchy beside it.
  function platform(s) {
    const [p0, p1, p2] = s.paras;
    const nav = ['Dashboard', 'Ticketing', 'Passes', 'Reports', 'Users and roles'].map((t, i) => `<span${i === 3 ? ' class="on"' : ''}>${t}</span>`).join('');
    const admin = browser(`<div class="an-adm"><aside class="an-adm-n"><b>Yodel admin</b>${nav}</aside><div class="an-adm-m"><div class="an-adm-tabs"><span class="on">Revenue</span><span>Validations</span><span>Enforcement</span><span>Pass types</span></div>${kpis([['Revenue', '$184,660'], ['Transactions', '9,412'], ['Validations recorded', '21,380']])}<div class="an-adm-g"><div class="an-fd-c"><span class="an-k">Revenue by week</span><svg class="an-adm-l" viewBox="0 0 520 150" preserveAspectRatio="none"><path class="a" d="${line([12, 14, 18, 23, 29, 31, 29, 27]).area}"/><path class="l" d="${line([12, 14, 18, 23, 29, 31, 29, 27]).d}"/></svg></div><div class="an-fd-c"><span class="an-k">Revenue by location</span>${bars(LOC.slice(0, 4).map(([t, v]) => [t, v]), LOC[0][1])}</div></div></div></div>`, 'an-adm-br');
    const tree = `<div class="an-tree"><span class="an-tree-k">Reporting access</span><div class="an-tree-hq">${svg(I.users)}<b>Headquarters</b><em>All locations</em></div><div class="an-tree-row">${[['Facility manager', 'Aquatic Center'], ['Facility manager', 'Harbor Point Beach'], ['Facility manager', 'Bayview Park']].map(([r, l]) => `<div class="an-tree-l">${svg(I.home)}<b>${r}</b><em>${l}</em></div>`).join('')}</div></div>`;
    return `<section class="sec an-plat g-white"><div class="in">
<div class="an-head"><h2>${s.h2}</h2><div><p class="an-lead">${p0}</p><p>${p1}</p></div></div>
<!--mock--><div class="an-plat-v" aria-hidden="true">${admin}<div class="an-plat-tree">${tree}</div></div><!--/mock-->
<p class="an-plat-foot">${p2}</p>
</div></section>`;
  }

  // 12 Statewide: an anonymous use case (the named example waits for approval): a wide park
  // photograph with the paragraph and the case-study link on a panel.
  function statewide(s) {
    return `<section class="sec an-sw g-paper"><div class="in">
<div class="an-sw-v"><div class="an-sw-ph">${picture('lakeside-wide', { sizes: '100vw' })}</div>
<div class="an-sw-t"><h2>${s.h2}</h2><p>${s.paras[0]}</p>${buttons(s.btns.map((b) => ({ ...b, a: { ...b.a, variant: 'primary' } })))}</div></div>
</div></section>`;
  }

  // 13 Implementation: the two paragraphs beside a compact three-step sequence.
  function implementation(s) {
    const [p0, p1] = s.paras;
    const steps = [['Identify reporting needs', I.flag], ['Configure and review', I.sliders], ['Train the team', I.graduate]];
    return `<section class="sec an-imp g-sky"><div class="in an-imp-grid">
<div class="an-imp-t"><h2>${s.h2}</h2><p class="an-lead">${p0}</p><p>${p1}</p></div>
<!--mock--><ol class="an-ims" aria-hidden="true" data-moment>${steps.map(([t, ic], i) => `<li class="an-im" style="--i:${i}"><span class="an-im-ic">${svg(ic)}</span><span class="an-im-n">0${i + 1}</span><b>${t}</b></li>`).join('')}</ol><!--/mock-->
</div></section>`;
  }

  // 14 Places: seven destination photographs in a varied grid, each linking to its industry page.
  function places(s) {
    const ph = ['lakeside-trail', 'beach', 'park-parking', 'festival-people', 'outdoor-pool', 'museum-gallery', 'trailhead'];
    const cards = s.cards.map((c, i) => `<li class="an-pl an-pl-${i}"><a href="${c.a.href}" class="an-pl-a"><div class="an-pl-ph">${picture(ph[i], { sizes: i ? '(max-width: 600px) 100vw, 33vw' : '(max-width: 600px) 100vw, 50vw' })}</div><div class="an-pl-b"><h3>${c.a.title}<span aria-hidden="true">${svg(I.arrow)}</span></h3><p>${c.body}</p></div></a></li>`).join('');
    return `<section class="sec an-pls g-white"><div class="in">
<div class="an-head an-head-solo"><h2>${s.h2}</h2></div>
<ul class="an-plg">${cards}</ul>
</div></section>`;
  }

  // 16 Closing: Yodel green, one prominent primary action, a report preview on the right.
  function closing(s) {
    const [b0, b1] = s.btns;
    const prev = rp('Revenue', chip('All locations', I.pin), `${kpis([['Revenue', '$184,660'], ['Validations recorded', '21,380']])}${bars(LOC.slice(0, 4).map(([t, v]) => [t, v]), LOC[0][1])}`, 'an-end-rp');
    return `<section class="sec an-end g-forest forest"><div class="in an-end-grid">
<div class="an-end-t"><h2>${s.h2}</h2><p>${s.paras[0]}</p><div class="an-end-a">${buttons([{ ...b0, a: { ...b0.a, variant: 'primary' } }])}<a class="an-end-l" href="${b1.a.href}">${b1.text}</a></div></div>
<!--mock--><div class="an-end-v" aria-hidden="true">${prev}</div><!--/mock-->
</div></section>`;
  }

  const byN = { '01': hero, '02': problem, '03': finance, '04': hierarchy, '05': visitation, '06': demand, '07': programs, '08': enforcement, '09': channels, '10': teams, '11': platform, '12': statewide, '13': implementation, '14': places, '16': closing };
  return (s) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    return null;
  };
}
