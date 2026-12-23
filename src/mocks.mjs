// Illustrative product screens drawn in HTML with the Yodel Design System.
//
// They stand in for the real screenshots the content document asks for (each asset slot's
// note is kept on the element). They show the flows the page copy describes, with neutral
// demonstration data: no prices, no metrics, no personal data (plates are masked). Every
// mock is decorative (aria-hidden) and is not page copy.

const qrCells = (() => {
  // Deterministic 21x21 pattern with the three finder squares.
  const n = 21, cells = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const finder = (x, y) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (finder(x, y)) continue;
    if (rnd() > 0.52) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
  }
  const sq = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return cells.join('') + sq(0, 0) + sq(14, 0) + sq(0, 14);
})();
export const qr = (cls = '') => `<svg class="mk-qr ${cls}" viewBox="-1 -1 23 23" aria-hidden="true"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="currentColor">${qrCells}</g></svg>`;

const status = (tone, label) => `<span class="yd-status yd-status-${tone}"><span class="yd-status-dot"></span>${label}</span>`;
const bar = (w, cls = '') => `<span class="mk-skel ${cls}" style="width:${w}%"></span>`;
const plate = (digits = '4821') => `<span class="mk-plate"><span class="mk-plate-mask">•••</span>${digits}</span>`;

const I = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2m14-2v2M7.5 13h1m7 0h1"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>',
  msg: '<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/>',
  inbox: '<path d="M4 13l2-7h12l2 7v5H4zM4 13h5l1 2h4l1-2h5"/>',
  alert: '<path d="M12 4l9 16H3zM12 10v4m0 3v.5"/>',
  doc: '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5m-5 4h5"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',
};
const ic = (name) => `<svg class="mk-ic" viewBox="0 0 24 24" aria-hidden="true">${I[name]}</svg>`;

// ---- frames ----
export const phone = (screen, cls = '') => `<div class="mk mk-phone ${cls}"><div class="mk-phone-screen">${screen}</div></div>`;
export const browser = (screen, cls = '') => `<div class="mk mk-browser ${cls}"><div class="mk-browser-bar"><i></i><i></i><i></i><span class="mk-browser-url"></span></div><div class="mk-browser-body">${screen}</div></div>`;
export const handheld = (screen, cls = '') => `<div class="mk mk-handheld ${cls}"><span class="mk-handheld-slot"></span><div class="mk-handheld-screen">${screen}</div><span class="mk-handheld-pad"></span></div>`;
export const panel = (screen, cls = '') => `<div class="mk mk-panel ${cls}">${screen}</div>`;

const appbar = (title, icon) => `<div class="mk-appbar">${icon ? ic(icon) : ''}<strong>${title}</strong></div>`;

// ---- screens ----
export const screens = {
  plateValid: (digits = '4821') => `${appbar('Plate check', 'scan')}
    <div class="mk-plate-wrap">${plate(digits)}</div>
    <div class="mk-result ok">${status('success', 'Valid pass')}<div class="mk-rows"><span>Annual vehicle permit</span><span>North lot</span></div></div>
    <div class="mk-btn">Check another plate</div>`,
  plateUnpaid: () => `${appbar('Plate check', 'scan')}
    <div class="mk-plate-wrap">${plate('7730')}</div>
    <div class="mk-result err">${status('error', 'No valid pass')}<div class="mk-rows"><span>Beach lot B</span></div></div>
    <div class="mk-btn">Record violation</div>`,
  ticket: (title = 'General admission', when = 'Sat 14 Jun · 10:00', eyebrow = 'Day-use admission') => `${appbar('My tickets', 'card')}
    <div class="mk-ticket yd-ticket yd-ticket-green"><span class="yd-ticket-eyebrow">${eyebrow}</span><strong class="mk-ticket-title">${title}</strong><span class="mk-ticket-when">${when}</span>${qr('mk-ticket-qr')}</div>
    <div class="mk-note">Show this code at the entrance</div>`,
  checkout: () => `<div class="mk-co"><div class="mk-co-head"><strong>Choose a date</strong>${bar(30)}</div>
    <div class="mk-dates"><span>Fri<b>13</b></span><span class="on">Sat<b>14</b></span><span>Sun<b>15</b></span><span>Mon<b>16</b></span><span>Tue<b>17</b></span></div>
    <div class="mk-slots"><span>9:00</span><span class="on">10:00</span><span>11:00</span><span class="full">12:00</span></div>
    <div class="mk-lines"><div><span>Adult</span><span class="mk-qty"><i>−</i>2<i>+</i></span></div><div><span>Child</span><span class="mk-qty"><i>−</i>1<i>+</i></span></div><div class="extra"><span>Parking add-on</span><span class="mk-qty"><i>−</i>1<i>+</i></span></div></div>
    <div class="mk-btn primary">Continue</div></div>`,
  // Digital Passes & Permits: choosing a day-use or annual pass for a vehicle.
  passes: () => `<div class="mk-co"><div class="mk-co-head"><strong>Choose a pass</strong>${bar(30)}</div>
    <div class="mk-lines"><div class="on"><span>Day-use vehicle pass</span><span class="mk-qty"><i>−</i>1<i>+</i></span></div><div><span>Annual vehicle permit</span><span class="mk-qty"><i>−</i>0<i>+</i></span></div><div><span>Seasonal beach pass</span><span class="mk-qty"><i>−</i>0<i>+</i></span></div></div>
    <div class="mk-lines"><div class="extra"><span>License plate</span>${plate('4827')}</div><div class="extra"><span>Valid</span><span>Today, all day</span></div></div>
    <div class="mk-btn primary">Continue</div></div>`,
  summary: () => `<div class="mk-co"><div class="mk-co-head"><strong>Order summary</strong></div>
    <div class="mk-lines sum"><div><span>Adult · Sat 14 Jun, 10:00</span><span>× 2</span></div><div><span>Child · Sat 14 Jun, 10:00</span><span>× 1</span></div><div class="extra"><span>Parking add-on</span><span>× 1</span></div><div class="extra"><span>Guided walk add-on</span><span>× 2</span></div></div>
    <div class="mk-pay"><span class="mk-paybtn">Apple Pay</span><span class="mk-paybtn">Google Pay</span><span class="mk-paybtn card">Card</span></div></div>`,
  dashboard: (opts = {}) => `<div class="mk-dash"><aside>${'<i></i>'.repeat(5)}</aside><div class="mk-dash-main">
    <div class="mk-dash-top"><strong>${opts.title || 'Sales and validations'}</strong><span class="mk-chip">${opts.filter || 'All locations'} ▾</span><span class="mk-chip">This season ▾</span></div>
    <div class="mk-kpis"><div><span>Ticket sales</span>${bar(60, 'big')}</div><div><span>Validations</span>${bar(48, 'big')}</div><div><span>Revenue</span>${bar(70, 'big')}</div></div>
    <div class="mk-chart">${[38, 52, 46, 70, 64, 88, 76, 58, 66, 92, 80, 60].map((h, i) => `<i style="height:${h}%" class="${i === 9 ? 'hi' : ''}"></i>`).join('')}</div>
    <div class="mk-table">${(opts.rows || ['North beach', 'Lake park', 'Main lot', 'Visitor center']).map((r) => `<div><span>${r}</span>${bar(30 + (r.length * 7) % 40)}</div>`).join('')}</div>
  </div></div>`,
  slots: () => `<div class="mk-dash solo"><div class="mk-dash-main">
    <div class="mk-dash-top"><strong>Capacity by time slot</strong><span class="mk-chip">Sat 14 Jun ▾</span></div>
    <div class="mk-cap">${['9:00', '10:00', '11:00', '12:00', '13:00', '14:00'].map((t, i) => `<div><span>${t}</span><span class="mk-cap-bar"><i style="width:${[64, 100, 82, 100, 46, 28][i]}%" class="${[1, 3].includes(i) ? 'full' : ''}"></i></span>${[1, 3].includes(i) ? status('pending', 'Full') : '<span class="mk-cap-open">Open</span>'}</div>`).join('')}</div>
  </div></div>`,
  queue: () => `<div class="mk-queue"><div class="mk-dash-top"><strong>Applications</strong><span class="mk-chip">Senior pass ▾</span></div>
    ${[['Applicant 1042', 'Proof of age', 'pending', 'Pending review'], ['Applicant 1041', 'Residency', 'success', 'Approved'], ['Applicant 1039', 'Veteran ID', 'error', 'Resubmit'], ['Applicant 1036', 'Residency', 'success', 'Approved']]
      .map(([a, d, t, s]) => `<div class="mk-qrow">${ic('user')}<span><strong>${a}</strong><em>${d}</em></span>${status(t, s)}</div>`).join('')}</div>`,
  application: () => `${appbar('Senior pass', 'doc')}
    <div class="mk-steps"><span class="done">1</span><span class="on">2</span><span>3</span></div>
    <div class="mk-field"><em>Upload proof of age</em><div class="mk-upload">${ic('doc')}<span>document.pdf</span>${ic('check')}</div></div>
    <div class="mk-field"><em>Residency</em>${bar(70)}</div>
    <div class="mk-btn primary">Submit application</div>`,
  notices: () => `<div class="mk-notices">
    <div>${ic('inbox')}<span><strong>Application received</strong>${bar(80)}</span></div>
    <div class="warn">${ic('alert')}<span><strong>Please resubmit a document</strong>${bar(64)}</span></div>
    <div class="ok">${ic('check')}<span><strong>Application approved</strong>${bar(72)}</span></div></div>`,
  chat: (routed = false) => `${appbar('Visitor help', 'msg')}<div class="mk-chat">
    <p class="me">Can I buy a parking pass when I arrive?</p>
    <p class="bot">Yes. Scan the QR sign at the entrance to buy a pass on your phone.</p>
    ${routed ? '<p class="me">I was charged twice for my pass.</p><p class="bot routed">I have passed this to the park team. They will reply by email.</p>' : '<p class="me">Do I need to print it?</p><p class="bot">No. Your pass is linked to your license plate.</p>'}
  </div><div class="mk-input">${bar(50)}</div>`,
  enquiries: () => `<div class="mk-notices">
    <div>${ic('msg')}<span><strong>What time does the gate open?</strong></span></div>
    <div>${ic('msg')}<span><strong>Can I change my plate?</strong></span></div>
    <div>${ic('msg')}<span><strong>Where do I park for the beach?</strong></span></div></div>`,
  handheld: () => `<div class="mk-hh"><strong>Main gate</strong><div class="mk-hh-btns"><span>${ic('scan')}Scan pass</span><span>${ic('card')}Take payment</span></div>${status('success', 'Validated')}</div>`,
  settings: () => `<div class="mk-settings"><div class="mk-dash-top"><strong>Annual vehicle permit</strong><span class="mk-chip">Settings</span></div>
    <div class="mk-set"><span>Vehicles per pass</span><span class="mk-qty"><i>−</i>2<i>+</i></span></div>
    <div class="mk-set"><span>Passholders can update a plate</span><span class="mk-toggle on"></span></div>
    <div class="mk-set"><span>Resident eligibility review</span><span class="mk-toggle on"></span></div>
    <div class="mk-set"><span>Valid at</span><span class="mk-chip">All lots ▾</span></div></div>`,
  states: () => `<div class="mk-states">
    <div>${plate('4821')}${status('success', 'Paid')}</div>
    <div>${plate('7730')}${status('error', 'Not paid')}</div>
    <div>${plate('7730')}${status('pending', 'Violation recorded')}<span class="mk-evidence"></span></div></div>`,
  wallet: () => `${appbar('Wallet', 'card')}<div class="mk-wallet">
    <div class="yd-ticket yd-ticket-green"><span class="yd-ticket-eyebrow">Vehicle</span><strong class="mk-ticket-title">Annual vehicle permit</strong><span class="mk-ticket-when">${plate('4821')}</span></div>
    <div class="yd-ticket yd-ticket-sun"><span class="yd-ticket-eyebrow">Multi-visit pack · demo</span><strong class="mk-ticket-title">Pool pass</strong><span class="mk-punch">${'<i class="used"></i>'.repeat(3)}${'<i></i>'.repeat(7)}</span></div>
    <div class="mk-wallet-forest"><span class="yd-ticket-eyebrow">Timed entry</span><strong class="mk-ticket-title">Museum admission</strong>${qr('mk-wallet-qr')}</div></div>`,
  punch: () => `${appbar('Pool pass', 'card')}<div class="mk-wallet"><div class="yd-ticket yd-ticket-sun"><span class="yd-ticket-eyebrow">Multi-visit pack · demo</span><strong class="mk-ticket-title">10-visit pass</strong><span class="mk-punch">${'<i class="used"></i>'.repeat(3)}${'<i></i>'.repeat(7)}</span></div></div>${qr('mk-solo-qr')}`,
  confirm: () => `${appbar('Order', 'check')}<div class="mk-confirm">${ic('check')}<strong>Order confirmed</strong>${bar(70)}${bar(46)}</div><div class="mk-btn primary">View tickets</div>`,
  validated: () => `${appbar('Main gate', 'scan')}<div class="mk-confirm ok">${ic('check')}<strong>Validated</strong>${bar(60)}</div><div class="mk-btn">Scan next</div>`,
};

// ---- compositions used by the page visuals ----
export const sourcesDiagram = () => `<svg class="mk-diagram" viewBox="0 0 560 300" aria-hidden="true">
  <g class="mk-dg-lines">${[60, 150, 240].map((y) => `<path d="M170 ${y} C 230 ${y}, 230 150, 290 150"/>`).join('')}<path d="M370 150 C 420 150, 420 80, 470 80"/><path d="M370 150 C 420 150, 420 220, 470 220"/></g>
  ${[['Agency website', 60], ['Park rules', 150], ['FAQ documents', 240]].map(([t, y]) => `<g class="mk-dg-chip"><rect x="10" y="${y - 22}" width="160" height="44" rx="22"/><text x="90" y="${y + 5}">${t}</text></g>`).join('')}
  <g class="mk-dg-hub"><circle cx="330" cy="150" r="46"/><text x="330" y="146">Visitor</text><text x="330" y="164">assistant</text></g>
  <g class="mk-dg-out"><rect x="470" y="58" width="84" height="44" rx="22"/><text x="512" y="85">Answer</text><rect x="470" y="198" width="84" height="44" rx="22" class="alt"/><text x="512" y="225">Route</text></g>
</svg>`;
export const metricsDiagram = () => `<svg class="mk-diagram" viewBox="0 0 560 300" aria-hidden="true">
  <g class="mk-dg-venn"><circle cx="200" cy="130" r="92" class="a"/><circle cx="360" cy="130" r="92" class="b"/></g>
  <text x="168" y="134" class="mk-dg-label">Ticket sales</text><text x="392" y="134" class="mk-dg-label">Validations</text>
  <text x="280" y="262" class="mk-dg-label small">Revenue</text><circle cx="280" cy="236" r="6" class="mk-dg-dot"/>
</svg>`;
