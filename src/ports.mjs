// Ports (/areas-we-serve/ports), built from Yodel_Ports_Website_Content_and_SEO.pdf (client,
// 2026-12-17). Copy comes from the content document (PAGE 42), in its line order.
//
// Eleven sections: aerial hero with a ramp-pass phone, the operating challenge (editorial split),
// six solution cards linking down the page, the permanent moorage waitlist as the flagship
// (applicant phone, staff dashboard, migration callout), transient moorage (evening photo, slip
// picker, three-step journey), ramp passes and parking (two photo panels), mobile enforcement,
// payments (a finance dashboard), existing systems (a side-by-side diagram, no integration
// arrows, and the document's table), FAQ, and a golden-hour close.
//
// Photographs are Wikimedia Commons stand-ins (src/content/photo-credits.json). Product screens
// are decorative illustrations (aria-hidden, between mock markers) with neutral demo data:
// no prices, no metrics, no personal data.
import { phone, browser, panel, handheld, screens, qr } from './mocks.mjs';

const mock = (h) => `<!--mock-->${h}<!--/mock-->`;
const ICONS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0014 0M8 11h8"/>',
  boat: '<path d="M3 16l2 4h14l2-4zM12 3v13M12 4l6 9h-6"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2m14-2v2M7.5 13h1m7 0h1"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  bank: '<path d="M3 10l9-5 9 5M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 019.5 5a7.5 7.5 0 109.5 9.5z"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  sign: '<path d="M6 3h12v10H6zM12 13v8M9 21h6"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
const st = (tone, label) => `<span class="yd-status yd-status-${tone}"><span class="yd-status-dot"></span>${label}</span>`;
const bar = (w, cls = '') => `<span class="mk-skel ${cls}" style="width:${w}%"></span>`;
const appbar = (title, k) => `<div class="mk-appbar">${k ? `<svg class="mk-ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>` : ''}<strong>${title}</strong></div>`;
const plate = (d) => `<span class="mk-plate"><span class="mk-plate-mask">•••</span>${d}</span>`;

// ---------------------------------------------------------------------------- product screens
const S = {
  rampPass: () => `${appbar('Boat ramp', 'boat')}
    <div class="yd-ticket yd-ticket-green prt-pass"><span class="yd-ticket-eyebrow">Boat launch</span><strong class="mk-ticket-title">Annual launch pass</strong><span class="mk-ticket-when">${plate('4821')}</span></div>
    ${qr('prt-qr')}<div class="mk-btn primary">Show at the ramp</div>`,
  applicant: () => `${appbar('Moorage waitlist', 'list')}
    <div class="prt-pos"><span class="prt-pos-k">Waitlist position</span><strong class="prt-pos-n" data-prt-count>14</strong><span class="prt-pos-s">30 ft slips</span></div>
    <div class="prt-rows"><div><span>Application</span>${st('success', 'Approved')}</div><div><span>Boat length and beam</span>${bar(36)}</div><div><span>Annual renewal</span>${st('pending', 'Due soon')}</div><div><span>Automatic renewal</span><span class="mk-toggle on"></span></div></div>
    <div class="mk-btn primary">Pay renewal fee</div>`,
  adminList: () => `<div class="prt-admin"><div class="mk-dash-top"><strong>Permanent moorage waitlist</strong><span class="mk-chip">30 ft slips ▾</span><span class="mk-chip">Active ▾</span><span class="prt-pub">${svg('check')}Published</span></div>
    <div class="prt-admin-h"><span>#</span><span>Applicant</span><span>Applied</span><span>Status</span></div>
    ${[['1', 'Applicant 2208', 'success', 'Slip offered'], ['2', 'Applicant 2215', 'success', 'Renewed'], ['3', 'Applicant 2231', 'pending', 'Renewal due'], ['4', 'Applicant 2240', 'success', 'Renewed'], ['5', 'Applicant 2262', 'error', 'Not renewed']]
      .map(([n, a, t, s], i) => `<div class="prt-admin-r" style="--i:${i}"><span class="prt-admin-n">${n}</span><span><strong>${a}</strong>${bar(40 + (i * 13) % 35)}</span><span class="prt-date">${bar(70)}</span>${st(t, s)}</div>`).join('')}
    <div class="prt-admin-f"><span>${svg('list')}Internal notes</span><span>${svg('bank')}Application and renewal fees</span></div></div>`,
  imported: () => `<div class="prt-import"><div class="prt-import-h"><span class="prt-import-file">${svg('list')}waitlist.csv</span><span class="prt-import-arr">${svg('arrow')}</span><span class="prt-import-to">Yodel</span></div>
    ${[1, 2, 3, 4].map((n, i) => `<div class="prt-import-r" style="--i:${i}"><span class="prt-admin-n">${n}</span>${bar(52 - i * 6)}<span class="prt-kept">${svg('check')}</span></div>`).join('')}</div>`,
  slipPicker: () => `${appbar('Overnight moorage', 'anchor')}
    <div class="prt-vessel"><span>Vessel size</span><span class="mk-chip">Up to 35 ft ▾</span></div>
    <div class="prt-dock" aria-hidden="true"><span class="prt-dock-k">Dock C</span>${['t', 'a', 'a', 't', 's', 't', 'a', 't', 'a', 't'].map((c) => `<i class="${c}"></i>`).join('')}</div>
    <div class="prt-legend"><span><i class="a"></i>Available</span><span><i class="s"></i>Selected</span></div>
    <div class="mk-btn primary">Pay and check in</div>`,
  parkPermit: () => `${appbar('Waterfront parking', 'car')}
    <div class="mk-plate-wrap">${plate('4821')}</div>
    <div class="mk-result ok">${st('success', 'Valid permit')}<div class="mk-rows"><span>Annual parking permit</span><span>Harbor lot</span></div></div>
    <div class="mk-btn">Check another plate</div>`,
  finance: () => `<div class="prt-fin">
    <div class="prt-fin-top"><strong>Financial overview</strong><span class="mk-chip">All programs ▾</span><span class="mk-chip">This month ▾</span></div>
    <div class="prt-fin-grid">
      <div class="prt-fin-card prt-settle"><span class="prt-fin-k">Nightly settlement</span><div class="prt-settle-to">${svg('bank')}<span><strong>Port operating account</strong>${bar(60)}</span></div>${st('success', 'Settled')}
        <div class="prt-fin-rows"><div><span>Gross sales</span>${bar(70)}</div><div><span>Processing fees</span>${bar(22)}</div><div><span>Refunds</span>${bar(14)}</div><div class="net"><span>Net deposit</span>${bar(62)}</div></div></div>
      <div class="prt-fin-card prt-tx"><span class="prt-fin-k">Transactions</span>
        ${[['Annual launch pass', 'success', 'Settled'], ['Transient moorage', 'success', 'Settled'], ['Waitlist renewal', 'success', 'Settled'], ['Harbor lot parking', 'pending', 'Pending'], ['Daily launch pass', 'error', 'Refunded']].map(([t, tone, s], i) => `<div class="prt-tx-r" style="--i:${i}"><span>${t}</span>${bar(30 + (i * 17) % 30)}${st(tone, s)}</div>`).join('')}</div>
      <div class="prt-fin-card prt-prog"><span class="prt-fin-k">Revenue by program</span>
        ${[['Boat ramp passes', 82], ['Moorage', 64], ['Waitlist fees', 38], ['Parking', 71]].map(([t, w], i) => `<div class="prt-prog-r"><span>${t}</span><span class="prt-prog-bar"><i style="--w:${w}%;--i:${i}"></i></span></div>`).join('')}</div>
    </div></div>`,
  systems: () => `<div class="prt-sys" aria-hidden="true">
    <div class="prt-sys-col"><span class="prt-sys-h">Your existing systems</span><div class="prt-sys-tile">${svg('anchor')}<span>Marina management system</span></div><div class="prt-sys-tile">${svg('moon')}<span>Campground reservations</span></div></div>
    <div class="prt-sys-mid"><span>Alongside</span></div>
    <div class="prt-sys-col yodel"><span class="prt-sys-h">Yodel</span><div class="prt-sys-tile">${svg('list')}<span>Moorage waitlist</span></div><div class="prt-sys-tile">${svg('boat')}<span>Transient moorage</span></div><div class="prt-sys-tile">${svg('car')}<span>Ramp passes and parking</span></div><div class="prt-sys-tile">${svg('bank')}<span>Financial reporting</span></div></div>
  </div>`,
};

// ---------------------------------------------------------------------------------- renderer
export function makePorts({ picture, button, accordion }) {
  const btn = (b, variant, size = 'lg') => button({ variant, size, href: b.href }, b.text);
  const ps = (list) => list.map((p) => `<p>${p}</p>`).join('');

  return (sections) => {
    const X = Object.fromEntries(sections.map((s) => [s.n, s]));
    const s1 = X['01'], s2 = X['02'], s3 = X['03'], s4 = X['04'], s5 = X['05'], s6 = X['06'], s7 = X['07'], s8 = X['08'], s9 = X['09'], s10 = X['10'], s11 = X['11'];

    // 01 Hero. "Explore solutions" goes to the solutions cards on this page.
    const heroBtns = s1.btns.map((b, i) => button({ variant: i === 0 ? 'primary' : 'outline', size: 'lg', href: b.href || '#solutions' }, b.text)).join('');
    const hero = `<section class="prt-hero g-paper" data-enter><div class="in prt-hero-grid">
<div class="prt-hero-copy"><h1>${s1.h1}</h1><p class="lead">${s1.paras[0]}</p><div class="row">${heroBtns}</div></div>
<div class="prt-hero-art"><div class="prt-hero-photo">${picture('port-aerial', { eager: true, sizes: '(max-width: 900px) 100vw, 58vw' })}</div>
${mock(`<div class="prt-hero-phone" aria-hidden="true">${phone(S.rampPass())}</div><span class="prt-hero-chip" aria-hidden="true">${svg('check')}Slip reserved</span>`)}<span class="prt-sun" aria-hidden="true"></span></div>
</div></section>`;

    // 02 The operating challenge: editorial split.
    const challenge = `<section class="sec g-white prt-split"><div class="in prt-split-grid">
<div class="prt-split-img">${picture('port-docks', { sizes: '(max-width: 900px) 100vw, 46vw' })}</div>
<div class="prt-split-txt"><h2>${s2.h2}</h2><p class="lead">${s2.paras[0]}</p>${ps(s2.paras.slice(1))}</div></div></section>`;

    // 03 Six solution cards, each with a photograph or a product screen, linking down the page.
    // Every card is an illustration with one quiet loop (client, 2026-12-17): the queue moves up,
    // a boat glides into its slip, a pass is scanned, a boat trailer parks, a plate is checked, payments
    // flow to the bank. All loops stop under reduced motion.
    const ill = (tone, body) => mock(`<div class="prt-ill prt-ill-${tone}" aria-hidden="true"><div class="prt-ill-stage">${body}</div></div>`);
    const cardArt = [
      ill('sun', `<div class="prt-il-card prt-il-queue"><strong>Waitlist · 30 ft slips</strong><div class="prt-il-rows">
        ${[1, 2, 3, 4].map((n, i) => `<div class="prt-il-row"><span class="prt-admin-n">${n}</span>${bar(68 - i * 10)}</div>`).join('')}
        <div class="prt-il-you"><span class="prt-il-you-n">${svg('boat')}</span><span>Your place</span></div></div></div>`),
      ill('sky', `<div class="prt-il-dock"><div class="prt-il-slips">${['b', 'b', '', 'b', ''].map((c, i) => `<span class="prt-il-slip ${c}${i === 2 ? ' target' : ''}">${c ? '<i></i>' : ''}</span>`).join('')}</div>
        <div class="prt-il-pier"></div><span class="prt-il-boat"><i></i></span><span class="prt-il-tag prt-il-pop">${svg('check')}Checked in</span></div>`),
      ill('mint', `<div class="prt-il-pass"><div class="prt-il-ticket"><span>Boat launch</span><strong>Annual launch pass</strong></div>
        <div class="prt-il-qrbox">${qr('prt-il-qr')}<i class="prt-il-beam"></i></div><span class="prt-il-tag prt-il-pop">${svg('check')}Valid pass</span></div>`),
      ill('sun', `<div class="prt-il-lot"><span class="prt-il-water"><i class="prt-il-float"></i></span><div class="prt-il-stalls"><span class="prt-il-stall"><span class="prt-il-rig"><i class="truck"></i><i class="hitch"></i><i class="hull"></i></span></span><span class="prt-il-stall"></span><span class="prt-il-stall"><span class="prt-il-rig alt"><i class="truck"></i><i class="hitch"></i><i class="hull"></i></span></span></div><span class="prt-il-rig prt-il-arrive"><i class="truck"></i><i class="hitch"></i><i class="hull"></i></span><span class="prt-il-tag prt-il-pop">${svg('check')}Valid permit</span></div>`),
      ill('sky', `<div class="prt-il-check"><div class="prt-il-view"><span class="prt-il-corner tl"></span><span class="prt-il-corner tr"></span><span class="prt-il-corner bl"></span><span class="prt-il-corner br"></span>
        ${plate('7730')}<i class="prt-il-sweep"></i></div>
        <div class="prt-il-state"><span class="prt-il-s1">${st('pending', 'Checking plate')}</span><span class="prt-il-s2">${st('error', 'No valid pass')}</span></div></div>`),
      ill('mint', `<div class="prt-il-flow"><div class="prt-il-srcs">${['boat', 'anchor', 'car'].map((k) => `<span class="prt-il-src">${svg(k)}</span>`).join('')}</div>
        <div class="prt-il-lines">${[0, 1, 2].map((i) => `<span class="prt-il-line l${i}"><i style="--d:${i * 0.7}s"></i></span>`).join('')}</div>
        <div class="prt-il-bank"><span class="prt-il-bank-ic">${svg('bank')}</span>${st('success', 'Settled')}</div></div>`),
    ];
    const cards = `<section class="sec g-paper prt-sol" id="solutions"><div class="in"><h2>${s3.h2}</h2>
<ul class="prt-cards" role="list">${s3.cards.map((c, i) => `<li class="prt-card"><div class="prt-card-art">${cardArt[i]}</div><div class="prt-card-txt"><h3><a href="${c.a.href}">${c.a.title}</a></h3><p>${c.body}</p><span class="prt-card-go" aria-hidden="true">${svg('arrow')}</span></div></li>`).join('')}</ul></div></section>`;

    // 04 Permanent moorage waitlist (flagship). The document's lines, in order: four intro
    // paragraphs, "For boaters" + list, "For port administrators" + list, the migration
    // heading + two paragraphs, CTA.
    const L4 = s4.lines.filter((l) => !l.startsWith('CTA:'));
    const iB = L4.indexOf('For boaters'), iA = L4.indexOf('For port administrators');
    const intro = L4.slice(0, iB);
    const listOf = (line) => `<ul class="prt-ticks" role="list">${line.split(' • ').map((x) => `<li>${svg('check')}<span>${x.trim()}</span></li>`).join('')}</ul>`;
    const migH = L4[iA + 2], mig = L4.slice(iA + 3);
    const enc = (t) => t.replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;');
    const waitlist = `<section class="sec g-white prt-wait" id="waitlist" data-moment><div class="in">
<div class="prt-wait-head"><h2>${s4.h2}</h2><div class="prt-wait-intro"><p class="lead">${enc(intro[0])}</p>${ps(intro.slice(1).map(enc))}</div></div>
<div class="prt-wait-pair">
<article class="prt-wait-card prt-wait-boater"><div class="prt-wait-vis">${mock(`<div aria-hidden="true">${phone(S.applicant(), 'mk-phone-lg')}</div>`)}</div><div class="prt-wait-txt"><h3>${enc(L4[iB])}</h3>${listOf(enc(L4[iB + 1]))}</div></article>
<article class="prt-wait-card prt-wait-admin"><div class="prt-wait-vis">${mock(`<div aria-hidden="true">${browser(S.adminList())}</div>`)}</div><div class="prt-wait-txt"><h3>${enc(L4[iA])}</h3>${listOf(enc(L4[iA + 1]))}</div></article>
</div>
<aside class="prt-mig"><div class="prt-mig-txt"><h3>${enc(migH)}</h3>${ps(mig.map(enc))}${btn(s4.btns[0], 'sun')}</div><div class="prt-mig-vis">${mock(S.imported())}</div></aside>
</div></section>`;

    // 05 Transient moorage: evening photo with the slip picker, then the three-step journey.
    const transient = `<section class="sec g-paper prt-trans" id="transient"><div class="in">
<div class="prt-trans-grid"><div class="prt-trans-art"><div class="prt-trans-photo">${picture('port-evening', { sizes: '(max-width: 900px) 100vw, 54vw' })}</div>${mock(`<div class="prt-trans-phone" aria-hidden="true">${phone(S.slipPicker())}</div>`)}</div>
<div class="prt-trans-txt"><h2>${s5.h2}</h2><p class="lead">${s5.paras[0]}</p>${ps(s5.paras.slice(1, 3))}</div></div>
<ol class="prt-steps" role="list">${s5.cards.map((c, i) => `<li style="--i:${i}"><span class="prt-step-n" aria-hidden="true">0${i + 1}</span><span class="prt-step-ic" aria-hidden="true">${svg(['anchor', 'check', 'moon'][i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('')}</ol>
<p class="prt-note">${s5.paras[3]}</p>
</div></section>`;

    // 06 Boat ramp passes and waterfront parking: two photo panels with screens in them.
    const panels = [['port-ramp', S.rampPass()], ['port-trailers', S.parkPermit()]];
    const ramp = `<section class="sec g-white prt-ramp" id="ramp-parking"><div class="in">
<div class="prt-head"><h2>${s6.h2}</h2><div><p class="lead">${s6.paras[0]}</p>${ps(s6.paras.slice(1, 3))}</div></div>
<div class="prt-panels">${s6.cards.map((c, i) => `<article class="prt-panel"><div class="prt-panel-art">${picture(panels[i][0], { sizes: '(max-width: 900px) 100vw, 46vw', alt: '' })}${mock(`<div class="prt-panel-phone" aria-hidden="true">${phone(panels[i][1])}</div>`)}</div><div class="prt-panel-txt"><h3>${c.a.title}</h3><p>${c.body}</p></div></article>`).join('')}</div>
<div class="prt-sign"><span class="prt-sign-vis" aria-hidden="true">${mock(`<span class="prt-sign-board">${svg('sign')}${qr('prt-sign-qr')}</span>`)}</span><p>${s6.paras[3]}</p>${btn(s6.btns[0], 'primary', 'md')}</div>
</div></section>`;

    // 07 Mobile enforcement: reuses the Parking Enforcement screens.
    const enforce = `<section class="sec g-paper prt-enf" id="enforcement"><div class="in prt-enf-grid">
<div class="prt-enf-art"><div class="prt-enf-photo">${picture('pe-lot', { sizes: '(max-width: 900px) 100vw, 50vw', alt: '' })}</div>${mock(`<div class="prt-enf-hh" aria-hidden="true">${handheld(screens.plateUnpaid())}</div><div class="prt-enf-states" aria-hidden="true">${panel(screens.states())}</div>`)}</div>
<div class="prt-enf-txt"><h2>${s7.h2}</h2><p class="lead">${s7.paras[0]}</p><p>${s7.paras[1]}</p>
<dl class="prt-points">${s7.cards.map((c) => `<div><dt>${c.a.title}</dt><dd>${c.body}</dd></div>`).join('')}</dl>${btn(s7.btns[0], 'primary', 'md')}</div>
</div></section>`;

    // 08 Payments and financial visibility: a finance dashboard, then the four points.
    const pay = `<section class="sec g-forest forest prt-pay" id="payments"><div class="in">
<div class="prt-head"><h2>${s8.h2}</h2><div><p class="lead">${s8.paras[0]}</p>${ps(s8.paras.slice(1))}</div></div>
${mock(`<div class="prt-pay-dash" aria-hidden="true">${browser(S.finance())}</div>`)}
<ul class="prt-pay-pts" role="list">${s8.cards.map((c, i) => `<li><span class="prt-pay-ic" aria-hidden="true">${svg(['bank', 'list', 'check', 'anchor'][i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('')}</ul>
<div class="row">${btn(s8.btns[0], 'sun', 'md')}</div>
</div></section>`;

    // 09 Working with existing systems: diagram (side by side, no arrows) and the table.
    const [thead, ...rows] = s9.cards;
    const systems = `<section class="sec g-white prt-sys-sec" id="systems"><div class="in">
<div class="prt-sys-grid"><div class="prt-sys-txt"><h2>${s9.h2}</h2><p class="lead">${s9.paras[0]}</p><p>${s9.paras[1]}</p></div>${mock(S.systems())}</div>
<div class="prt-table-wrap"><table class="prt-table"><thead><tr><th scope="col">${thead.a.title}</th><th scope="col">${thead.body}</th></tr></thead>
<tbody>${rows.map((r, i) => `<tr class="${[0, 4].includes(i) ? 'ext' : 'yod'}"><th scope="row">${r.a.title}</th><td>${r.body}</td></tr>`).join('')}</tbody></table></div>
<p class="prt-note">${s9.paras[2]}</p>
</div></section>`;

    // 10 FAQ: every answer is in the page HTML.
    const faq = `<section class="sec faq-sec g-paper" id="faq"><div class="in faq-grid"><div class="faq-head"><h2>${s10.h2}</h2></div>${accordion(s10.faq)}</div></section>`;

    // 11 Close: full-width golden-hour marina.
    const close = `<section class="prt-close forest"><div class="prt-close-img">${picture('port-golden', { sizes: '100vw', alt: '' })}</div>
<div class="in prt-close-in"><h2>${s11.h2}</h2><p>${s11.paras[0]}</p><div class="row">${btn(s11.btns[0], 'sun')}</div></div></section>`;

    return [hero, challenge, cards, waitlist, transient, ramp, enforce, pay, systems, faq, close].join('\n');
  };
}
