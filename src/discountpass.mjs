// Discount Pass Verification (/products/discount-pass-verification): one renderer per section of
// the content handoff (Yodel_Discount_Pass_Verification_Website_Content_and_SEO.pdf, December
// 2026), loaded into src/content/content-v3.txt as page 05.
//
// The page's thread is the application file and the reviewer's stamp: documents arrive as tabbed
// files, a person reviews them, and approval is a stamp a named reviewer applies. The brief is
// firm that eligibility is decided by agency staff, so no screen shows automatic identity or
// document authentication; rule checks (ZIP code, plate state) only assist. One sample applicant,
// Dana Whitfield, runs through every screen. Words come from the content document exactly as
// written; names, addresses and numbers are fictitious, wrapped in <!--mock--> so
// tools/check-copy.py skips them, and hidden from screen readers. Behaviour lives in site.js
// (data-dv-*); every section reads completely without JavaScript.
import { browser, phone, qr } from './mocks.mjs';
import { svg, I as CI } from './chatterpillar.mjs';

const I = {
  ...CI,
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/>',
  envelope: '<path d="M3 7l9 6 9-6"/><rect x="3" y="5" width="18" height="14" rx="1.5"/>',
  desk: '<path d="M3 10h18M5 10v9M19 10v9M8 6h8l1 4H7z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  redo: '<path d="M4 12a8 8 0 0113.7-5.7L20 8.5"/><path d="M20 3.5v5h-5"/><path d="M20 12a8 8 0 01-13.7 5.7"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/><circle cx="7.5" cy="16" r=".8"/><circle cx="16.5" cy="16" r=".8"/>',
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2-6-2-3 1-4 3 2 3 1M12 15l3 6M10 9l-3 3"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
  cake: '<path d="M4 20h16v-7H4z"/><path d="M4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 4 0M12 13V9M12 6.5v.01"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/>',
};

// The sample applicant used on every screen.
const A = { name: 'Dana Whitfield', ini: 'DW', addr: 'Bayview Ave, Harbor Point', zip: '11702', plate: 'NY · HPT 4419', prog: 'Resident beach permit', ref: 'APP-20418' };
const pill = (kind, t) => `<span class="dv-pill dv-pill-${kind}">${t}</span>`;
const docChip = (t, kind = 'ok') => `<span class="dv-doc dv-doc-${kind}">${svg(I.doc)}<b>${t}</b>${kind === 'ok' ? svg(I.check) : kind === 'redo' ? svg(I.redo) : ''}</span>`;
const stamp = (t = 'Approved', cls = '') => `<span class="dv-stamp ${cls}"><b>${t}</b><em>Reviewed · A. Ortiz</em></span>`;

export function makeDiscountPass(h) {
  const { buttons, picture, faqSection } = h;
  const outline = (list) => buttons(list.map((b) => ({ ...b, a: { ...b.a, variant: 'outline' } })));

  // The visitor's application on a phone: two documents, the second uploading on a loop.
  const appPhone = (cls = '') => phone(`<div class="dv-app" data-dv-up>
<div class="dv-app-top"><span class="dv-org">HP</span><div><b>${A.prog}</b><span>Town of Harbor Point · 2027 season</span></div></div>
<span class="dv-k">Your details</span>
<span class="dv-f"><i>Name</i><b>${A.name}</b></span><span class="dv-f"><i>Address</i><b>${A.addr}</b></span>
<span class="dv-k">Documents</span>${docChip('Proof of address.pdf')}
<span class="dv-doc dv-doc-up">${svg(I.doc)}<b>Vehicle registration.jpg</b><span class="dv-bar"><i></i></span>${svg(I.check)}</span>
<span class="dv-app-go">Submit application</span></div>`, `dv-app-phone ${cls}`);

  // The agency's review queue: Dana's application arrives at the top.
  const queueRows = [[A.name, 'Resident beach permit', 'new', 'New'], ['R. Okafor', 'Senior park pass', 'wait', 'Waiting for applicant'], ['L. Brandt', 'Veteran annual pass', 'rev', 'In review'], ['S. Moreno', 'Resident beach permit', 'ok', 'Approved'], ['T. Haskell', 'Resident beach permit', 'ok', 'Approved']];
  const queue = (cls = '') => browser(`<div class="dv-q ${cls}"><div class="dv-q-bar"><b>Eligibility review</b><span class="dv-q-s">${svg(I.search)}Search applications</span></div>
<div class="dv-q-tabs"><span class="on">Awaiting review <i>14</i></span><span>Waiting for applicant <i>6</i></span><span>Processed <i>212</i></span></div>
${queueRows.map(([n, p, k, t], i) => `<div class="dv-q-row${i ? '' : ' dv-q-new'}"><span class="dv-av">${n.split(/[ .]+/).filter(Boolean).map((x) => x[0]).join('').slice(0, 2)}</span><b>${n}</b><span>${p}</span>${pill(k, t)}</div>`).join('')}</div>`, 'dv-q-br');

  // 01 Hero: paper ground, the headline alone; on the right the desktop review queue with the
  // visitor's phone application in front of it. A submitted application lands in the queue.
  function hero(s) {
    return `<section class="dv-hero g-paper" data-enter><div class="in dv-hero-grid">
<div class="dv-hero-copy"><h1>${s.h1}</h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i ? 'outline' : 'primary' } })))}</div>
<!--mock--><div class="dv-hero-stage" aria-hidden="true" data-dv-hero>${queue('dv-q-hero')}${appPhone('dv-hero-phone')}</div><!--/mock-->
</div></section>`;
  }

  // 02 The challenge: the permit office photograph with the three channels applications arrive
  // through (mail, email, in person); beside the copy, the same application as one digital file.
  function challenge(s) {
    const [p0, p1, p2] = s.paras;
    const chans = [[I.envelope, 'By mail', '2 envelopes'], [I.mail, 'By email', '5 attachments'], [I.desk, 'In person', 'Photocopy at desk']];
    const file = `<div class="dv-file"><span class="dv-file-tab">${A.ref}</span><div class="dv-file-b"><b>${A.prog}</b><span>${A.name}</span><div class="dv-file-docs">${docChip('Proof of address')}${docChip('Vehicle registration')}</div>${pill('rev', 'Ready for review')}</div></div>`;
    return `<section class="sec dv-ch g-white"><div class="in dv-ch-grid">
<div class="dv-ch-art"><div class="dv-ch-ph">${picture('visitor-desk', { sizes: '(max-width: 900px) 100vw, 45vw', alt: 'Front desk at a public permit office' })}</div><!--mock--><div class="dv-chans" aria-hidden="true" data-moment>${chans.map(([ic, t, d], i) => `<span class="dv-chan" style="--i:${i}">${svg(ic)}<b>${t}</b><em>${d}</em></span>`).join('')}</div><!--/mock--></div>
<div class="dv-ch-t"><h2>${s.h2}</h2><p class="dv-lead">${p0}</p><p>${p1}</p><!--mock--><div aria-hidden="true">${file}</div><!--/mock--><p>${p2}</p></div>
</div></section>`;
  }

  // 03 Workflow: the four steps as a list beside one stage; the stage shows the screen for the
  // chosen step, all for Dana Whitfield (site.js, data-dv-flow cycles until a step is chosen).
  function workflow(s) {
    const scr = [
      appPhone('dv-st-phone'),
      browser(`<div class="dv-rv"><div class="dv-rv-h"><span class="dv-av">${A.ini}</span><div><b>${A.name}</b><span>${A.prog} · ${A.ref}</span></div>${pill('rev', 'In review')}</div>
<div class="dv-rv-docs"><div class="dv-rv-doc"><span class="dv-rv-paper"><i></i><i></i><i></i><i class="s"></i></span><b>Proof of address</b><em>${A.addr}</em></div><div class="dv-rv-doc"><span class="dv-rv-paper"><i></i><i class="s"></i><i></i></span><b>Vehicle registration</b><em>${A.plate}</em></div></div>
<div class="dv-acts"><span class="dv-act dv-act-ok">${svg(I.check)}Approve</span><span class="dv-act">${svg(I.redo)}Request document</span><span class="dv-act">${svg(I.x)}Reject with reason</span></div></div>`, 'dv-st-br'),
      `<div class="dv-mail dv-mail-big"><div class="dv-mail-h"><span class="dv-org">HP</span><div><b>Town of Harbor Point</b><span>to ${A.name}</span></div><em>Sample email</em></div><b class="dv-mail-s">Your application has been approved</b><p>Hi Dana, your ${A.prog.toLowerCase()} application (${A.ref}) has been approved. You can now buy your permit.</p><span class="dv-mail-btn">Buy your permit</span></div>`,
      phone(`<div class="dv-buy"><div class="dv-app-top"><span class="dv-org">HP</span><div><b>${A.prog}</b><span>Approved · ${A.name}</span></div></div>${pill('ok', 'Eligibility approved')}<span class="dv-k">Choose your pass</span><span class="dv-opt on"><b>Resident season permit</b><em>$45.00</em></span><span class="dv-opt off"><b>Non-resident season permit</b><em>$120.00</em></span><span class="dv-f"><i>Vehicle</i><b>${A.plate}</b></span><span class="dv-app-go">Pay $45.00</span></div>`, 'dv-st-phone'),
    ];
    const steps = s.cards.map((c, i) => `<li class="dv-wf${i ? '' : ' on'}" data-i="${i}"><button type="button" class="dv-wf-b" aria-pressed="${i ? 'false' : 'true'}"><span class="dv-wf-n" aria-hidden="true">${i + 1}</span><h3>${c.a.title}</h3></button><p>${c.body}</p></li>`).join('');
    return `<section class="sec dv-flow g-forest forest" id="how-it-works"><div class="in">
<div class="dv-head"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<div class="dv-flow-grid" data-dv-flow><ol class="dv-wfs">${steps}</ol>
<!--mock--><div class="dv-stage" aria-hidden="true">${scr.map((x, i) => `<div class="dv-st${i ? '' : ' on'}" data-i="${i}">${x}</div>`).join('')}</div><!--/mock--></div>
</div></section>`;
  }

  // 04 Program configuration: four spacious cards, each a file folder with its own required
  // documents, so no two programs look alike.
  function programs(s) {
    const ex = [
      [I.home, ['Proof of address', 'Vehicle registration'], 'Resident $45 · Non-resident $120'],
      [I.cake, ['Proof of age'], 'Age 62 and over'],
      [I.star, ['Service documentation'], 'Annual or long-term pass'],
      [I.key, ['Set by your program'], 'Restricted access permit'],
    ];
    const cards = s.cards.map((c, i) => `<li class="dv-pg dv-pg-${i}" style="--i:${i}"><span class="dv-pg-tab" aria-hidden="true"></span><div class="dv-pg-b"><span class="dv-pg-ic" aria-hidden="true">${svg(ex[i][0])}</span><h3>${c.a.title}</h3><p>${c.body}</p><!--mock--><div class="dv-pg-req" aria-hidden="true"><span class="dv-k">Requested</span>${ex[i][1].map((d) => docChip(d, 'plain')).join('')}<span class="dv-pg-note">${ex[i][2]}</span></div><!--/mock--></div></li>`).join('');
    return `<section class="sec dv-prog g-paper"><div class="in">
<div class="dv-head"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<ul class="dv-pgs" data-moment>${cards}</ul>
</div></section>`;
  }

  // 05 Review operations: a large queue with one application expanded; three numbered notes
  // explain the three review actions. Choosing an action updates the row (site.js, data-dv-rev).
  function review(s) {
    const [p0, p1] = s.paras;
    const rows = [['R. Okafor', 'Senior park pass', 'rev', 'In review'], [A.name, A.prog, 'rev', 'In review'], ['L. Brandt', 'Veteran annual pass', 'wait', 'Waiting for applicant'], ['S. Moreno', 'Resident beach permit', 'ok', 'Approved']];
    const scr = `<div class="dv-rq"><div class="dv-rq-side"><div class="dv-q-bar"><b>Eligibility review</b></div><span class="dv-q-s">${svg(I.search)}Search applications</span>
${rows.map(([n, p, k, t], i) => `<div class="dv-rq-row${i === 1 ? ' on' : ''}"${i === 1 ? ' data-dv-row' : ''}><span class="dv-av">${n.split(/[ .]+/).filter(Boolean).map((x) => x[0]).join('').slice(0, 2)}</span><div><b>${n}</b><span>${p}</span></div><span class="dv-rq-st" data-st="${k}">${pill(k, t)}</span></div>`).join('')}</div>
<div class="dv-rq-main"><div class="dv-rv-h"><span class="dv-av">${A.ini}</span><div><b>${A.name}</b><span>${A.prog} · ${A.ref} · Submitted Mar 3</span></div></div>
<div class="dv-rq-req"><span class="dv-k">Program requirements</span><span>${svg(I.check)}Current address in Harbor Point</span><span>${svg(I.check)}New York vehicle registration</span></div>
<div class="dv-rv-docs"><div class="dv-rv-doc"><span class="dv-rv-paper"><i></i><i></i><i></i><i class="s"></i></span><b>Proof of address</b><em>Utility bill · PDF</em></div><div class="dv-rv-doc dv-rv-blur"><span class="dv-rv-paper"><i></i><i class="s"></i><i></i></span><b>Vehicle registration</b><em>Photo · hard to read</em></div></div>
<div class="dv-acts"><span class="dv-act dv-act-ok" data-a="ok">${svg(I.check)}Approve<i class="dv-n">1</i></span><span class="dv-act" data-a="wait">${svg(I.redo)}Request document<i class="dv-n">2</i></span><span class="dv-act" data-a="no">${svg(I.x)}Reject with reason<i class="dv-n">3</i></span></div>
<div class="dv-rq-out"><span data-a="ok">${stamp()}</span><span data-a="wait"><b>Message to applicant</b>Please upload a clearer photo of your vehicle registration.</span><span data-a="no"><b>Reason</b>Address is outside the program area.</span></div></div></div>`;
    const notes = [['Approve', 'The applicant can buy the resident pass.'], ['Request document', 'The applicant is told exactly what to send.'], ['Reject with reason', 'The reason goes to the applicant.']];
    const cards = s.cards.map((c, i) => `<li class="dv-rc" style="--i:${i}"><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec dv-rev g-white"><div class="in">
<div class="dv-head"><h2>${s.h2}</h2><p>${p0}</p></div>
<div class="dv-rev-v" data-dv-rev data-a="ok"><!--mock--><div aria-hidden="true">${browser(scr, 'dv-rq-br')}<ol class="dv-notes">${notes.map(([t, d], i) => `<li data-a="${['ok', 'wait', 'no'][i]}"><i class="dv-n">${i + 1}</i><b>${t}</b><span>${d}</span></li>`).join('')}</ol></div><!--/mock--></div>
<div class="dv-rev-t"><p class="dv-lead">${p1}</p><ul class="dv-rcs">${cards}</ul></div>
</div></section>`;
  }

  // 06 Applicant experience: three large sample emails (received, resubmission requested,
  // approved) fanned like a stack of letters; the front one changes on a loop or on click.
  function applicant(s) {
    const [p0, p1, p2] = s.paras;
    const mails = [
      ['rev', 'Application received', `We have received your ${A.prog.toLowerCase()} application (${A.ref}). We will email you when it has been reviewed.`, 'Check your status'],
      ['wait', 'Please upload a clearer document', 'Our reviewer could not read your vehicle registration. Upload a clearer photo and your application will go back into review.', 'Upload document'],
      ['ok', 'Your application has been approved', `Your ${A.prog.toLowerCase()} application has been approved. You can now buy your permit online.`, 'Buy your permit'],
    ];
    const stack = mails.map(([k, t, b, cta], i) => `<div class="dv-mail dv-ml dv-ml-${k}${i === 2 ? ' front' : ''}" data-i="${i}" data-p="${i}"><div class="dv-mail-h"><span class="dv-org">HP</span><div><b>Town of Harbor Point</b><span>to ${A.name}</span></div><em>Sample email</em></div>${pill(k, ['Received', 'Resubmission requested', 'Approved'][i])}<b class="dv-mail-s">${t}</b><p>${b}</p><span class="dv-mail-btn">${cta}</span></div>`).join('');
    return `<section class="sec dv-app-sec g-sky"><div class="in dv-ap-grid">
<div class="dv-ap-t"><h2>${s.h2}</h2><p class="dv-lead">${p0}</p><p>${p1}</p><p>${p2}</p></div>
<!--mock--><div class="dv-ap-v" aria-hidden="true" data-dv-mail><div class="dv-stack">${stack}</div><div class="dv-ap-dots">${mails.map((m, i) => `<span data-i="${i}"${i === 2 ? ' class="on"' : ''}>${['Received', 'Resubmit', 'Approved'][i]}</span>`).join('')}</div></div><!--/mock-->
</div></section>`;
  }

  // 07 Policy and review: a sample residency requirement paired with the application fields it
  // corresponds to. Rule checks are marked as assists; the decision panel names the reviewer.
  function policy(s) {
    const [p0, p1, p2] = s.paras;
    const req = [['Current address in Harbor Point', 'Address', A.addr, 'Reviewer checks document'], ['ZIP code in program area', 'ZIP code', A.zip, 'Rule check · match'], ['Vehicle registered in New York', 'Plate state', 'NY', 'Rule check · match'], ['Registration matches address', 'Vehicle registration', 'Photo uploaded', 'Reviewer checks document']];
    const ui = `<div class="dv-pol" data-moment>
<div class="dv-pol-c dv-pol-req"><span class="dv-k">Sample requirement · ${A.prog}</span>${req.map(([r], i) => `<span class="dv-pol-r" style="--i:${i}"><i>${i + 1}</i>${r}</span>`).join('')}</div>
<div class="dv-pol-c dv-pol-app"><span class="dv-k">${A.name} · application</span>${req.map(([, f, v, c], i) => `<span class="dv-pol-f" style="--i:${i}"><i>${i + 1}</i><span><em>${f}</em><b>${v}</b></span><span class="dv-pol-chk ${/Rule/.test(c) ? 'rule' : 'human'}">${c}</span></span>`).join('')}</div>
<div class="dv-pol-dec"><span class="dv-av">AO</span><div><b>Decision by A. Ortiz</b><span>Eligibility reviewer · Parks office</span></div>${stamp('Approved', 'dv-stamp-sm')}</div></div>`;
    return `<section class="sec dv-pol-sec g-paper"><div class="in">
<div class="dv-head"><h2>${s.h2}</h2><p>${p0}</p></div>
<div class="dv-pol-grid"><!--mock--><div aria-hidden="true">${ui}</div><!--/mock--><div class="dv-pol-t"><p class="dv-lead">${p1}</p><p>${p2}</p></div></div>
</div></section>`;
  }

  // 08 Connected passes: one workflow from approved application to purchase, splitting into a
  // vehicle credential (plate) and a pedestrian credential (QR), each with its field check.
  function connected(s) {
    const [p0, p1] = s.paras;
    const flow = `<div class="dv-cx" data-moment>
<div class="dv-cx-n dv-cx-a">${stamp('Approved', 'dv-stamp-sm')}<b>Approved application</b><em>${A.name}</em></div>
<span class="dv-cx-l"></span>
<div class="dv-cx-n"><span class="dv-cx-ic">${svg(I.pass)}</span><b>Pass purchase</b><em>Resident rate unlocked</em></div>
<div class="dv-cx-split"><span class="dv-cx-br"></span>
<div class="dv-cx-lane"><div class="dv-cx-cred dv-cx-car"><span class="dv-cx-ic">${svg(I.car)}</span><div><b>Vehicle permit</b><span class="dv-plate">HPT 4419</span></div></div><span class="dv-cx-chk">${svg(I.check)}Plate check · valid</span></div>
<div class="dv-cx-lane"><div class="dv-cx-cred"><span class="dv-cx-ic">${svg(I.walk)}</span><div><b>Season admission</b>${qr('dv-cx-qr')}</div></div><span class="dv-cx-chk">${svg(I.check)}QR scan · valid</span></div></div></div>`;
    const cards = s.cards.map((c, i) => `<li class="dv-cc" style="--i:${i}"><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec dv-con g-forest forest"><div class="in">
<div class="dv-head"><h2>${s.h2}</h2><p>${p0}</p></div>
<!--mock--><div aria-hidden="true">${flow}</div><!--/mock-->
<ul class="dv-ccs">${cards}</ul>
<div class="dv-con-foot"><p class="dv-con-k">${p1}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 09 Seasonal operations: a wide empty beach before the season, with a plain timeline over it
  // (applications, review, pass sales, opening day). No dates or processing times.
  function seasonal(s) {
    const [p0, p1, p2] = s.paras;
    const tl = [[I.doc, 'Applications'], [I.search, 'Review'], [I.pass, 'Pass sales'], [I.sun, 'Opening day']];
    return `<section class="sec dv-sea g-paper"><div class="in">
<div class="dv-sea-ph">${picture('dp-beach-chairs', { sizes: '100vw', alt: 'Empty lifeguard chairs on a quiet beach before the season' })}<!--mock--><ol class="dv-tl" aria-hidden="true" data-moment>${tl.map(([ic, t], i) => `<li style="--i:${i}"><span>${svg(ic)}</span><b>${t}</b></li>`).join('')}</ol><!--/mock--></div>
<div class="dv-sea-t"><h2>${s.h2}</h2><div class="dv-sea-cols"><p class="dv-lead">${p0}</p><div><p>${p1}</p><p>${p2}</p></div></div></div>
</div></section>`;
  }

  // 10 Customer evidence: two panels, each with the agency's mark and a stand-in photograph of
  // its setting (approved photography to follow). No measured claims.
  function evidence(s) {
    const meta = [['babylon', 'beach', 'Public beach on a clear day'], ['ma-dcr', 'lakeside-trail', 'Families walking a lakeside trail in a park']];
    const panels = s.cards.map((c, i) => `<article class="dv-ev"><div class="dv-ev-ph">${picture(meta[i][1], { sizes: '(max-width: 900px) 100vw, 50vw', alt: meta[i][2] })}</div><div class="dv-ev-b"><div class="dv-ev-org"><img src="/assets/logos/${meta[i][0]}.webp" alt="" width="56" height="56" loading="lazy" decoding="async"><h3>${c.a.title}</h3></div><p>${c.body}</p></div></article>`).join('');
    return `<section class="sec dv-evs g-white"><div class="in">
<div class="dv-head dv-head-solo"><h2>${s.h2}</h2></div>
<div class="dv-ev-grid">${panels}</div>
<div class="dv-ev-foot"><p class="dv-lead">${s.paras[0]}</p>${outline(s.btns)}</div>
</div></section>`;
  }

  // 11 Document handling: quiet, a single column for procurement readers. No badges, no
  // retention promises. (The privacy link goes here once approved.)
  function handling(s) {
    return `<section class="sec dv-hd g-paper"><div class="in dv-hd-in"><!--mock--><span class="dv-hd-ic" aria-hidden="true">${svg(I.shield)}</span><!--/mock--><div><h2>${s.h2}</h2><p class="dv-lead">${s.paras[0]}</p></div></div></section>`;
  }

  // 12 Implementation: the intro holds still on the left while the four steps run down a
  // checklist on the right, each box ticking as it comes into view. No timeline.
  function implementation(s) {
    const steps = s.cards.map((c, i) => `<li class="dv-im" style="--i:${i}"><span class="dv-im-box" aria-hidden="true">${svg(I.check)}</span><div><h3>${c.a.title}</h3><p>${c.body}</p></div></li>`).join('');
    return `<section class="sec dv-imp g-white"><div class="in dv-imp-grid">
<div class="dv-imp-h"><h2>${s.h2}</h2><p>${s.paras[0]}</p></div>
<ol class="dv-ims" data-moment>${steps}</ol>
</div></section>`;
  }

  // 13 Outcomes: four compact statements on a contrasting ground, one per audience.
  function outcomes(s) {
    const ic = [I.user, I.search, I.pass, I.shield];
    const cards = s.cards.map((c, i) => `<li class="dv-oc" style="--i:${i}"><span class="dv-oc-ic" aria-hidden="true">${svg(ic[i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec dv-out g-forest forest"><div class="in">
<div class="dv-head dv-head-solo"><h2>${s.h2}</h2></div>
<ul class="dv-ocs" data-moment>${cards}</ul>
</div></section>`;
  }

  // 16 Closing: an application card with its approval stamp, the headline on it, one action.
  function closing(s) {
    return `<section class="sec dv-end g-paper"><div class="in"><div class="dv-end-c"><!--mock--><span class="dv-end-tab" aria-hidden="true">Your next season</span>${stamp('Approved', 'dv-end-stamp')}<!--/mock--><h2>${s.h2}</h2><p>${s.paras[0]}</p>${buttons(s.btns.map((b) => ({ ...b, a: { ...b.a, variant: 'primary' } })))}</div></div></section>`;
  }

  const byN = { '01': hero, '02': challenge, '03': workflow, '04': programs, '05': review, '06': applicant, '07': policy, '08': connected, '09': seasonal, '10': evidence, '11': handling, '12': implementation, '13': outcomes, '16': closing };
  return (s) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    return null;
  };
}
