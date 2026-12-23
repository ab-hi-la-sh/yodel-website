// Parking Enforcement (/products/parking-enforcement): one renderer per section of the Parking
// Enforcement content handoff (Yodel_Parking_Enforcement_Website_Content_and_SEO.pdf, December
// 2026), loaded into src/content/content-v3.txt as page 06.
//
// The page's thread is the parking lot itself: painted stall lines and the license plate. Stalls
// carry the workflow, a patrol path crosses a lot, and the closing band is a plate. Words come
// from the content document exactly as written. Plates, names, numbers and screens are
// illustrations with fictitious data, wrapped in <!--mock--> so tools/check-copy.py skips them,
// and hidden from screen readers. Behaviour lives in site.js (data-pe-*); every section reads
// completely without JavaScript. No third-party camera or citation logos (the brief forbids them
// until compatibility is confirmed) and no gate control is shown.
import { browser, phone } from './mocks.mjs';
import { chalk } from './chalk.mjs';
import { svg, I as CI } from './chatterpillar.mjs';

const I = {
  ...CI,
  camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.5"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/><circle cx="7.5" cy="16" r=".8"/><circle cx="16.5" cy="16" r=".8"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>',
  slash: '<circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  cam: '<rect x="3" y="6" width="13" height="8" rx="2"/><path d="M16 9l5-2v6l-5-2"/><path d="M9 14v6M6 20h6"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 14l3 3 3-3M12 10v7"/>',
  building: '<path d="M4 21V9l8-5 8 5v12"/><path d="M9 21v-6h6v6M8 11h.01M12 11h.01M16 11h.01"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9.5 12.5l2 2 3.5-4"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
};

// A license plate: state band on top, characters, a small sticker. Fictitious numbers only.
const plate = (chars, cls = '', st = 'NEW YORK') => `<span class="pe-plate ${cls}"><em>${st}</em><b>${chars}</b></span>`;
const status = (kind, label) => `<span class="pe-st pe-st-${kind}">${svg(kind === 'ok' ? I.check : kind === 'no' ? I.x : kind === 'rec' ? I.flag : I.clock)}${label}</span>`;

export function makeEnforcement(h) {
  const { buttons, picture, faqSection } = h;
  const outline = (list) => buttons(list.map((b) => ({ ...b, a: { ...b.a, variant: 'outline' } })));

  // The staff validation screen: a camera viewfinder over a plate, then the lookup, then the
  // result. site.js steps data-s 0 (reading) → 1 (checking) → 2 (valid) on a loop.
  const checkScreen = (cls = '') => `<div class="pe-chk ${cls}" data-pe-chk data-s="2">
<div class="pe-chk-top"><b>Plate check</b><span>${svg(I.pin)}North lot</span></div>
<div class="pe-vf"><span class="pe-vf-c"></span>${plate('HXR 2716', 'pe-vf-plate')}<span class="pe-vf-scan"></span></div>
<div class="pe-chk-read"><span>Plate read</span><b>HXR 2716</b></div>
<div class="pe-chk-res"><span class="pe-chk-wait"><i></i>Checking pass records</span><span class="pe-chk-ok">${svg(I.check)}<b>Valid pass</b><em>Annual vehicle pass</em><em>Expires Dec 31</em></span></div></div>`;

  // 01 Hero: paper ground, the headline on its own; on the right a parked-cars photograph framed
  // by painted stall lines, and the staff phone reading a plate with a valid result.
  function hero(s) {
    return `<section class="pe-hero g-paper" data-enter><div class="in pe-hero-grid">
<div class="pe-hero-copy"><h1>${s.h1}</h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i ? 'outline' : 'primary' } })))}</div>
<div class="pe-hero-stage"><div class="pe-hero-ph">${picture('park-parking', { eager: true, sizes: '(max-width: 900px) 100vw, 55vw', alt: 'Parked vehicles in a lot beside a lakeside park' })}</div>
<!--mock--><div class="pe-hero-ui" aria-hidden="true">${phone(checkScreen(), 'pe-hero-phone')}<span class="pe-hero-tag">${svg(I.camera)}<b>Mobile LPR</b></span></div><!--/mock--></div>
</div></section>`;
  }

  // 02 Problem and solution: the windshield (a paper slip under the wiper) with a drawn hang tag
  // to squint at, beside the same check as one plate read on a phone. No before-and-after claims.
  function problem(s) {
    const [p0, p1] = s.paras;
    const tag = `<div class="pe-tag"><span class="pe-tag-hole"></span><em>Vehicle permit</em><b>Lot B</b><span class="pe-tag-row"><i>Season</i><i>2026</i></span><span class="pe-tag-row"><i>Expires</i><i class="pe-tag-exp">09/30</i></span><span class="pe-tag-no">No. 004182</span></div>`;
    const mini = `<div class="pe-mini">${plate('KLT 5094', 'pe-plate-sm')}${status('ok', 'Seasonal permit · Lot B')}</div>`;
    return `<section class="sec pe-prob g-white"><div class="in pe-prob-grid">
<div class="pe-prob-art"><div class="pe-prob-ph">${picture('pe-windshield', { sizes: '(max-width: 900px) 100vw, 45vw' })}</div><!--mock--><div class="pe-prob-ui" aria-hidden="true" data-moment>${tag}${mini}</div><!--/mock--></div>
<div class="pe-prob-t"><h2>${s.h2}</h2><p class="pe-lead">${p0}</p><p>${p1}</p></div>
</div></section>`;
  }

  // 03 Validation workflow: three phones, plate capture → pass lookup → validation result, each
  // standing in a painted stall with its step beneath. A light runs through the stalls in turn
  // (site.js, data-pe-flow).
  function workflow(s) {
    const scr = [
      `<div class="pe-w pe-w-cap"><div class="pe-chk-top"><b>Plate check</b><span>${svg(I.pin)}North lot</span></div><div class="pe-vf">${'<span class="pe-vf-c"></span>'}${plate('BRN 3381', 'pe-vf-plate')}<span class="pe-vf-scan"></span></div><span class="pe-w-hint">${svg(I.camera)}Hold steady</span></div>`,
      `<div class="pe-w pe-w-look"><div class="pe-chk-top"><b>Plate check</b><span>${svg(I.pin)}North lot</span></div>${plate('BRN 3381', 'pe-plate-sm')}<span class="pe-w-k">Searching pass records</span>${['Daily parking', 'Annual vehicle pass', 'Resident permit'].map((t, i) => `<span class="pe-w-row" style="--i:${i}"><i></i>${t}</span>`).join('')}</div>`,
      `<div class="pe-w pe-w-res"><div class="pe-chk-top"><b>Plate check</b><span>${svg(I.pin)}North lot</span></div>${plate('BRN 3381', 'pe-plate-sm')}<div class="pe-w-ok">${svg(I.check)}<b>Valid pass</b></div><span class="pe-w-kv"><i>Pass type</i><b>Daily parking</b></span><span class="pe-w-kv"><i>Valid</i><b>Today · North lot</b></span></div>`,
    ];
    const steps = s.cards.map((c, i) => `<li class="pe-wf" style="--i:${i}"><!--mock--><div class="pe-wf-stall" aria-hidden="true"><span class="pe-wf-n">0${i + 1}</span>${phone(scr[i], 'pe-wf-phone')}</div><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec pe-flow g-forest forest"><div class="in">
<div class="pe-head"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<ol class="pe-wfs" data-pe-flow data-moment>${steps}</ol>
<div class="pe-flow-foot">${outline(s.btns)}</div>
</div></section>`;
  }

  // 04 Deployment options: two large panels. Mobile LPR: a drawn lot seen from above with a
  // patrol path walking the rows and the staff phone; fixed ALPR: an entrance photograph with a
  // camera reading box. No gate arm, no camera brand.
  function deployment(s) {
    const [m, f] = s.cards;
    const stalls = (n, taken) => Array.from({ length: n }, (_, i) => `<i class="${taken.includes(i) ? 'car' : ''}${i === taken[taken.length - 1] ? ' hit' : ''}"></i>`).join('');
    const lot = `<div class="pe-lot" data-pe-lot><div class="pe-lot-row">${stalls(9, [0, 1, 3, 4, 6, 7])}</div><div class="pe-lot-lane"><span class="pe-walker">${svg(I.user)}</span></div><div class="pe-lot-row pe-lot-row-b">${stalls(9, [1, 2, 3, 5, 8])}</div><span class="pe-lot-ping">${status('ok', 'Valid · KPV 4827')}</span></div>`;
    const fixed = `<div class="pe-fx-ph">${picture('entrance-station', { sizes: '(max-width: 900px) 100vw, 50vw', alt: 'Staffed entrance station at a recreation site' })}<!--mock--><div class="pe-fx-ui" aria-hidden="true"><span class="pe-fx-cam">${svg(I.cam)}</span><span class="pe-fx-box">${plate('JQD 8027', 'pe-plate-sm')}</span><span class="pe-fx-read">${status('ok', 'Pass found · Annual')}</span></div><!--/mock--></div>`;
    return `<section class="sec pe-dep g-paper"><div class="in">
<div class="pe-head"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<div class="pe-dep-grid">
<article class="pe-dp pe-dp-m"><!--mock--><div class="pe-dp-v" aria-hidden="true">${lot}${phone(checkScreen('pe-chk-sm'), 'pe-dp-phone')}</div><!--/mock--><span class="pe-dp-k">${svg(I.user)}</span><h3>${m.a.title}</h3><p>${m.body}</p></article>
<article class="pe-dp pe-dp-f"><div class="pe-dp-v">${fixed}</div><span class="pe-dp-k">${svg(I.cam)}</span><h3>${f.a.title}</h3><p>${f.body}</p></article>
</div></div></section>`;
  }

  // 05 Pass programs: four compact cards, each with its sample credential as the staff screen
  // shows it. The phone on the left shows whichever card is chosen (site.js, data-pe-prog).
  function programs(s) {
    const ex = [
      ['HXR 2716', 'Daily parking', 'Today · Beach lot A', 'sun'],
      ['KLT 5094', 'Seasonal permit', 'May 24 – Sep 7', 'cal'],
      ['MWE 4410', 'Resident pass', 'Residency verified', 'shield'],
      ['TZC 1958', 'Annual vehicle pass', 'Vehicle 2 of 2 · Plate updated', 'swap'],
    ];
    const screen = `<div class="pe-pg-scr"><div class="pe-chk-top"><b>Plate check</b><span>${svg(I.pin)}Beach lot A</span></div>${ex.map(([p, t, d], i) => `<div class="pe-pg-v${i ? '' : ' on'}" data-i="${i}">${plate(p, 'pe-plate-sm')}<div class="pe-w-ok">${svg(I.check)}<b>Valid pass</b></div><span class="pe-w-kv"><i>Pass type</i><b>${t}</b></span><span class="pe-w-kv"><i>Details</i><b>${d}</b></span></div>`).join('')}</div>`;
    const cards = s.cards.map((c, i) => `<li class="pe-pg${i ? '' : ' on'}" data-i="${i}" style="--i:${i}"><!--mock--><span class="pe-pg-cred" aria-hidden="true">${svg(I[ex[i][3]])}${ex[i][1]}</span><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec pe-prog g-white"><div class="in">
<div class="pe-head"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<div class="pe-prog-grid" data-pe-prog><!--mock--><div class="pe-prog-dev" aria-hidden="true">${phone(screen, 'pe-pg-phone')}</div><!--/mock--><ul class="pe-pgs">${cards}</ul></div>
<div class="pe-prog-foot">${outline(s.btns)}</div>
</div></section>`;
  }

  // 06 Enforcement decisions: three screens side by side for the three states the brief names
  // (valid pass, unmatched plate, recorded violation); under them the agency's three choices as
  // separate, equal options. Choosing one shows its outcome on the unmatched screen; nothing
  // escalates by itself (site.js, data-pe-dec).
  function decisions(s) {
    const top = (loc) => `<div class="pe-chk-top"><b>Plate check</b><span>${svg(I.pin)}${loc}</span></div>`;
    const valid = `<div class="pe-d">${top('Trailhead')}${plate('QPA 6203', 'pe-plate-sm')}<div class="pe-w-ok">${svg(I.check)}<b>Valid pass</b></div><span class="pe-w-kv"><i>Pass type</i><b>Daily parking</b></span></div>`;
    const acts = [[I.flag, 'Record a violation', 'rec'], [I.bell, 'Leave a reminder', 'rem'], [I.slash, 'Take no action', 'none']];
    const unmatched = `<div class="pe-d pe-d-un" data-a="">${top('Trailhead')}${plate('VNE 7731', 'pe-plate-sm')}<div class="pe-d-no">${svg(I.x)}<b>No valid pass found</b></div><span class="pe-d-hint">Check the plate entry, then choose a response</span>
<div class="pe-d-acts">${acts.map(([ic, t, k]) => `<span data-k="${k}">${svg(ic)}${t}</span>`).join('')}</div>
<div class="pe-d-out"><span data-k="rec">${svg(I.flag)}Violation recorded</span><span data-k="rem">${svg(I.bell)}Reminder left</span><span data-k="none">${svg(I.check)}Noted · no action</span></div></div>`;
    const rec = `<div class="pe-d">${top('Trailhead')}${plate('VNE 7731', 'pe-plate-sm')}<div class="pe-d-rec">${svg(I.flag)}<b>Violation recorded</b></div><span class="pe-w-kv"><i>Time</i><b>2:14 PM</b></span><span class="pe-w-kv"><i>Staff</i><b>ID ••41</b></span></div>`;
    const cards = s.cards.map((c, i) => `<li class="pe-dc" data-k="${acts[i][2]}" style="--i:${i}"><span class="pe-dc-ic" aria-hidden="true">${svg(acts[i][0])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec pe-dec g-sky"><div class="in">
<div class="pe-head"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<!--mock--><div class="pe-dec-ui" aria-hidden="true" data-pe-dec>
<div class="pe-dec-s"><span class="pe-dec-k">Valid pass</span>${phone(valid, 'pe-dec-phone')}</div>
<div class="pe-dec-s pe-dec-mid"><span class="pe-dec-k">Unmatched plate</span>${phone(unmatched, 'pe-dec-phone')}</div>
<div class="pe-dec-s"><span class="pe-dec-k">Recorded violation</span>${phone(rec, 'pe-dec-phone')}</div>
</div><!--/mock-->
<ul class="pe-dcs" data-pe-dec-cards>${cards}</ul>
</div></section>`;
  }

  // 07 Violation record: one large record with a fictitious plate and masked staff details; the
  // four fields the brief names carry numbered markers that match the list beside it.
  function record(s) {
    const [p0, p1] = s.paras;
    const rec = `<div class="pe-rec"><div class="pe-rec-top"><b>Violation record</b><span class="pe-st pe-st-rec">${svg(I.flag)}Recorded</span></div>
<div class="pe-rec-ph" data-f="0">${picture('pbp-arrival', { sizes: '(max-width: 900px) 90vw, 40vw', alt: 'Recorded parking violation with vehicle photo' })}<span class="pe-mk">1</span></div>
<div class="pe-rec-f"><span data-f="1"><i>License plate</i>${plate('VNE 7731', 'pe-plate-sm')}<span class="pe-mk">2</span></span>
<span data-f="2"><i>Time</i><b>Sat, Jul 19 · 2:14 PM</b><span class="pe-mk">3</span></span>
<span data-f="3"><i>Staff</i><b>ID ••41</b><span class="pe-mk">4</span></span>
<span><i>Location</i><b>Trailhead lot</b></span></div></div>`;
    const fields = s.cards.map((c, i) => `<li class="pe-rf" data-f="${i}" style="--i:${i}"><!--mock--><span class="pe-mk" aria-hidden="true">${i + 1}</span><!--/mock--><div><h3>${c.a.title}</h3><p>${c.body}</p></div></li>`).join('');
    return `<section class="sec pe-recs g-paper"><div class="in">
<div class="pe-head"><h2>${s.h2}</h2><p>${p0}</p></div>
<div class="pe-rec-grid" data-pe-rec><!--mock--><div class="pe-rec-v" aria-hidden="true">${browser(rec, 'pe-rec-br')}</div><!--/mock--><div><p class="pe-rec-p">${p1}</p><ol class="pe-rfs">${fields}</ol></div></div>
</div></section>`;
  }

  // 08 Integration: a plain horizontal workflow. Yodel plate check → violation record →
  // supported export → your existing citation system (no logo). A record travels the line.
  function integration(s) {
    const [p0, p1] = s.paras;
    const nodes = [[I.camera, 'Yodel plate check', 'VNE 7731 · No pass'], [I.flag, 'Violation record', 'Photo · plate · time · staff'], [I.file, 'Supported export', 'Format agreed at setup'], [I.building, 'Your citation system', 'Citations · appeals · fines']];
    return `<section class="sec pe-int g-forest forest"><div class="in">
<div class="pe-head"><h2>${s.h2}</h2><p>${p0}</p></div>
<!--mock--><div class="pe-int-flow" aria-hidden="true" data-moment>${nodes.map(([ic, t, d], i) => `<div class="pe-in${i === 3 ? ' pe-in-ext' : ''}" style="--i:${i}"><span class="pe-in-ic">${svg(ic)}</span><b>${t}</b><em>${d}</em></div>`).join('')}<span class="pe-int-rec">${svg(I.file)}</span></div><!--/mock-->
<p class="pe-int-p">${p1}</p>
</div></section>`;
  }

  // 09 Reporting: the dashboard leads, with location and date filters; the supporting text and
  // the four report areas sit beneath it. Choosing a location reshapes the figures (site.js,
  // data-pe-rep). Sample data; checks are labelled as recorded checks, never a census.
  function reporting(s) {
    const [p0, p1] = s.paras;
    const locs = [['All locations', [4812, 236, 141, 9]], ['North lot', [1904, 71, 44, 3]], ['Beach lot A', [2210, 128, 79, 5]], ['Trailhead', [698, 37, 18, 1]]];
    const bars = [['North lot', 71, 44], ['Beach lot A', 128, 79], ['Trailhead', 37, 18], ['Overflow', 22, 9]];
    const hours = [3, 6, 10, 14, 18, 16, 12, 9, 7, 5];
    const dash = `<div class="pe-rp" data-loc="0">
<div class="pe-rp-bar"><b>Enforcement activity</b><div class="pe-rp-f">${locs.map(([n], i) => `<span data-i="${i}"${i ? '' : ' class="on"'}>${n}</span>`).join('')}</div><span class="pe-rp-date">${svg(I.cal)}Jul 1 – Jul 31</span></div>
<div class="pe-rp-kpi">${['Recorded checks', 'Unpaid results', 'Violations recorded', 'Recurring plates'].map((k, i) => `<div><span>${k}</span><b data-k="${i}">${locs[0][1][i].toLocaleString('en-US')}</b></div>`).join('')}</div>
<div class="pe-rp-g"><div class="pe-rp-p"><span class="pe-rp-k">Activity by location</span>${bars.map(([n, u, v], i) => `<div class="pe-rp-row" data-l="${i + 1}"><span>${n}</span><span class="pe-rp-b"><b style="--w:${u / 128}"></b><b class="v" style="--w:${v / 128}"></b></span><em>${u}</em></div>`).join('')}<span class="pe-rp-leg"><i></i>Unpaid results<i class="v"></i>Violations</span></div>
<div class="pe-rp-p"><span class="pe-rp-k">Recurring plates</span>${[['•••• 7731', 4, 'Trailhead'], ['•••• 0482', 3, 'Beach lot A'], ['•••• 5519', 3, 'Beach lot A'], ['•••• 2206', 2, 'North lot']].map(([p, n, l]) => `<div class="pe-rp-tx"><b>${p}</b><span>${l}</span><em>${n} records</em></div>`).join('')}</div>
<div class="pe-rp-p pe-rp-wide"><span class="pe-rp-k">Checks by hour</span><div class="pe-rp-h">${hours.map((v, i) => `<i style="--h:${v / 18};--i:${i}"><em>${8 + i}</em></i>`).join('')}</div></div></div></div>`;
    const cards = s.cards.map((c, i) => `<li class="pe-ra" style="--i:${i}"><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec pe-rep g-white"><div class="in">
<div class="pe-head pe-head-solo"><h2>${s.h2}</h2></div>
<!--mock--><div class="pe-rep-v" aria-hidden="true" data-pe-rep data-moment>${browser(dash, 'pe-rep-br')}${chalk('Filter by location', 'dr', 'chalk-pe-rep', { aim: '.pe-rp-f span' })}</div><!--/mock-->
<div class="pe-rep-t"><p class="pe-lead">${p0}</p><p>${p1}</p></div>
<ul class="pe-ras">${cards}</ul>
<div class="pe-rep-foot">${outline(s.btns)}</div>
</div></section>`;
  }

  // 10 Places: four generous photographs, each a different operating context, each card linked
  // to its industry page.
  function places(s) {
    const photos = [['lakeside-wide', 'Wide view of a lakeside recreation area'], ['beach', 'Public beach on a clear day'], ['pe-lot', 'Aerial view of a public parking lot'], ['trailhead', 'Trail marker at a grassy trailhead']];
    const items = s.cards.map((c, i) => `<li class="pe-pl" style="--i:${i}"><a href="${c.a.href}"><div class="pe-pl-ph">${picture(photos[i][0], { sizes: '(max-width: 900px) 100vw, 50vw', alt: photos[i][1] })}</div><h3>${c.a.title}${svg(I.arrow)}</h3><p>${c.body}</p></a></li>`).join('');
    return `<section class="sec pe-places g-paper"><div class="in">
<div class="pe-head pe-head-solo"><h2>${s.h2}</h2></div>
<ul class="pe-pl-grid" data-moment>${items}</ul>
</div></section>`;
  }

  // 11 Implementation: four painted stalls in a row, one step in each, generous and quiet; a car
  // pulls into each stall in turn as the section comes into view. No timeline.
  function implementation(s) {
    const [p0, p1] = s.paras;
    const steps = s.cards.map((c, i) => `<li class="pe-im" style="--i:${i}"><!--mock--><span class="pe-im-n" aria-hidden="true">0${i + 1}</span><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec pe-imp g-white"><div class="in">
<div class="pe-head"><h2>${s.h2}</h2><div><p>${p0}</p><p>${p1}</p></div></div>
<div class="pe-im-wrap" data-moment><!--mock--><span class="pe-im-car" aria-hidden="true">${svg(I.car)}</span><!--/mock--><ol class="pe-ims">${steps}</ol></div>
</div></section>`;
  }

  // 12 Data handling: restrained text beside a quiet masked plate. No certifications, no
  // retention periods. (The privacy policy link goes here once it is approved.)
  function data(s) {
    const [p0, p1] = s.paras;
    return `<section class="sec pe-data g-paper"><div class="in pe-data-grid">
<!--mock--><div class="pe-data-v" aria-hidden="true">${plate('•••• ••', 'pe-plate-mask')}<span class="pe-data-ic">${svg(I.shield)}</span></div><!--/mock-->
<div><h2>${s.h2}</h2><p class="pe-lead">${p0}</p><p>${p1}</p></div>
</div></section>`;
  }

  // 14 Closing: the band is a license plate: an embossed border, two bolt holes, the headline as
  // the plate's characters, one primary action.
  function closing(s) {
    return `<section class="sec pe-end g-paper"><div class="in"><div class="pe-end-pl"><!--mock--><span class="pe-end-bolt" aria-hidden="true"></span><span class="pe-end-bolt r" aria-hidden="true"></span><span class="pe-end-st" aria-hidden="true">YODEL · PARKING</span><!--/mock-->
<h2>${s.h2}</h2><p>${s.paras[0]}</p>${buttons(s.btns.map((b) => ({ ...b, a: { ...b.a, variant: 'primary' } })))}</div></div></section>`;
  }

  const byN = { '01': hero, '02': problem, '03': workflow, '04': deployment, '05': programs, '06': decisions, '07': record, '08': integration, '09': reporting, '10': places, '11': implementation, '12': data, '14': closing };
  return (s) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    return null;
  };
}
