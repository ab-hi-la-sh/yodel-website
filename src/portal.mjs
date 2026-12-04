// Yodel Portal page (/yodel-portal), from Yodel_Portal_Complete_Website_Content_and_Instructions.pdf
// (page 26 in src/content/content-v3.txt). A visitor page first: open the Portal, see what it does,
// then nine numbered how-to workflows behind a jump-link index. The agency section is a separate
// dark band so the two journeys never mix.
//
// No screenshots were supplied, so every screen is an illustration of the Portal built in HTML
// (sample venue, names and numbers), wrapped in <!--mock--> and hidden from screen readers; the
// instructions themselves are all plain HTML. Each figure names the screenshot it stands in for
// (data-asset) so the real files can replace it.

const I = {
  wallet: '<path d="M4 7a2 2 0 012-2h11v4"/><path d="M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2z"/><circle cx="16" cy="14" r="1"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  car: '<path d="M5 16l1.5-5.5A2 2 0 018.4 9h7.2a2 2 0 011.9 1.5L19 16"/><rect x="3.5" y="16" width="17" height="3.5" rx="1.2"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 11v8h12v-8"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
  wifi: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19" r="1"/><path d="M4 4l16 16"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  print: '<path d="M7 9V4h10v5M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2"/><rect x="7" y="14" width="10" height="6"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  eye: '<path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0112 6c5 0 9 6 9 6a16 16 0 01-2.6 3.2M6.2 7.6C4 9.2 3 12 3 12s4 6 9 6a9 9 0 004.1-1"/>',
  dots: '<circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  msg: '<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
};
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[d] || d}</svg>`;
const bold = (t) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

// ------------------------------------------------------------------ illustrated Portal screens
const qrCells = (() => {
  let s = 7, out = '';
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) {
    const finder = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
    if (finder) {
      const fx = x > 13 ? x - 14 : x, fy = y > 13 ? y - 14 : y;
      if (fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx > 1 && fx < 5 && fy > 1 && fy < 5)) out += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    } else if (rnd() > 0.52) out += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return out;
})();
const qr = (cls = '') => `<svg class="yp-qr ${cls}" viewBox="-1 -1 23 23"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="currentColor">${qrCells}</g></svg>`;
const bar = (w) => `<i class="yp-bar" style="width:${w}%"></i>`;
const top = (opts = {}) => `<div class="yp-top"><span class="yp-logo"></span><span class="yp-venue">Pine Lake State Park</span><span class="yp-top-ic${opts.wallet ? ' hl' : ''}">${svg('wallet')}</span><span class="yp-top-ic${opts.profile ? ' hl' : ''}">${svg('user')}</span></div>`;
const btn = (t, cls = '') => `<span class="yp-btn ${cls}">${t}</span>`;
const field = (label, value = '', cls = '') => `<span class="yp-field ${cls}"><small>${label}</small><span>${value}</span></span>`;
const passRow = (ic, name, meta, right, cls = '') => `<span class="yp-row ${cls}"><span class="yp-row-ic">${svg(ic)}</span><span class="yp-row-t"><b>${name}</b><small>${meta}</small></span><span class="yp-row-r">${right}</span></span>`;

const SCREENS = {
  register: () => `${top({ profile: true })}<div class="yp-body"><b class="yp-h">Sign In / Register</b>${field('Mobile phone', '(555) 014-2290')}${field('Email', 'sam@example.com')}<span class="yp-pair">${field('First name', 'Sam')}${field('Last name', 'Rivera')}</span>${btn('Continue', 'pri')}</div>`,
  verify: () => `${top({ profile: true })}<div class="yp-body"><b class="yp-h">Enter your Yodel Code</b><small class="yp-sub">Sent by SMS and email</small><span class="yp-code"><i>4</i><i>8</i><i>2</i><i>7</i></span>${btn('Verify', 'pri')}<span class="yp-link">Resend it</span></div>`,
  signin: () => `${top({ wallet: true, profile: true })}<div class="yp-body"><b class="yp-h">Welcome back</b>${field('Mobile phone', '(555) 014-2290')}${btn('Send code', 'pri')}<span class="yp-tip">${svg('wallet')}Your Wallet is up here</span></div>`,
  select: () => `${top()}<div class="yp-body"><span class="yp-select">Pine Lake State Park<em>▾</em></span>${passRow('car', 'Day-use vehicle pass', 'Valid one day', '$10')}${passRow('star', 'Annual membership', 'Unlimited visits', '$75', 'on')}${passRow('ticket', 'Boat launch ticket', 'Single launch', '$8')}</div>`,
  info: () => `${top()}<div class="yp-body"><b class="yp-h">Annual membership</b>${field('License plate', '8KJ 4821', 'plate')}${field('Card number', '•••• •••• •••• 4242')}<span class="yp-pair">${field('Expiry', '08/28')}${field('CVC', '•••')}</span>${btn('Pay $75.00', 'pri')}</div>`,
  wallet: (sel = false) => `${top({ wallet: true })}<div class="yp-body"><b class="yp-h">Yodel Wallet</b>${passRow('star', 'Annual membership', 'Active · 8KJ 4821', svg('arrow'), sel ? 'on' : '')}${passRow('car', 'Day-use vehicle pass', 'Starts 07/02', svg('arrow'))}${passRow('ticket', 'Boat launch ticket', 'Starts 07/02', svg('arrow'))}</div>`,
  pass: () => `${top({ wallet: true })}<div class="yp-body"><span class="yp-pass"><small>Day-use vehicle pass</small><b>Pine Lake State Park</b><span class="yp-eff">Effective 07/02</span><span class="yp-plate">8KJ 4821</span></span>${btn('Check-In', 'pri')}${btn('Transfer')}</div>`,
  validate: () => `<div class="yp-val"><small>Pine Lake State Park</small><b>Day-use vehicle pass</b>${qr('yp-qr-live')}<span class="yp-val-ok">${svg('check')}Show this screen to staff</span><span class="yp-val-t">07/02 · 10:14:08</span></div>`,
  safari: () => `${top()}<div class="yp-body yp-dim">${bar(80)}${bar(60)}${bar(70)}</div><div class="yp-sheet"><span class="yp-sheet-h">yodelportal.com</span><span class="yp-sheet-row">Copy</span><span class="yp-sheet-row">Add to Favorites</span><span class="yp-sheet-row hl">${svg('plus')}Add to Home Screen</span></div><div class="yp-safari"><i></i><i></i><span>${svg('share')}</span><i></i><i></i></div>`,
  android: () => `<div class="yp-chrome"><span class="yp-url">yodelportal.com/…</span><span class="yp-dots">${svg('dots')}</span></div>${top()}<div class="yp-body yp-dim">${bar(80)}${bar(60)}</div><div class="yp-menu"><span>New tab</span><span>Bookmarks</span><span class="hl">${svg('download')}Install app</span></div><div class="yp-banner"><span class="yp-logo"></span><b>Add Yodel Portal to Home screen</b>${btn('Install', 'pri sm')}</div>`,
  offlinePrompt: () => `${top({ wallet: true })}<div class="yp-body yp-dim">${passRow('car', 'Day-use vehicle pass', 'Active', '')}</div><div class="yp-dialog"><span class="yp-dialog-ic">${svg('wifi')}</span><b>Enter offline mode?</b><small>Your prepared passes stay available.</small>${btn('OK', 'pri')}</div>`,
  offline: () => `<div class="yp-offbar">${svg('wifi')}Offline</div><div class="yp-body"><b class="yp-h">Prepared passes</b>${passRow('car', 'Day-use vehicle pass', 'Pine Lake State Park', btn('Check-In', 'pri sm'))}${passRow('ticket', 'Boat launch ticket', 'Pine Lake State Park', btn('Check-In', 'pri sm'))}</div>`,
  transfer: () => `${top({ wallet: true })}<div class="yp-body"><span class="yp-pass"><small>Annual membership</small><b>Pine Lake State Park</b><span class="yp-eff">Active</span></span>${btn('Check-In')}${btn('Transfer', 'pri')}</div><div class="yp-dialog low"><b>Transfer this pass?</b>${btn('Confirm', 'pri')}</div>`,
  shareSheet: () => `${top({ wallet: true })}<div class="yp-body yp-dim">${bar(70)}${bar(50)}</div><div class="yp-sheet"><span class="yp-sheet-h">Send transfer link</span><span class="yp-apps"><span>${svg('msg')}<small>Messages</small></span><span>${svg('mail')}<small>Mail</small></span><span>${svg('share')}<small>More</small></span></span></div>`,
  message: () => `<div class="yp-msgs"><small class="yp-msgs-h">Sam</small><span class="yp-bub">I sent you my Pine Lake pass</span><span class="yp-bub link">yodelportal.com/t/9F2K…</span></div>`,
  accept: () => `${top({ profile: true })}<div class="yp-body"><b class="yp-h">A pass was sent to you</b><span class="yp-pass"><small>Annual membership</small><b>Pine Lake State Park</b><span class="yp-eff">From Sam R.</span></span>${btn('Accept pass', 'pri')}</div>`,
};
const phone = (screen, cls = '') => `<div class="yp-ph ${cls}"><div class="yp-scr">${screen}</div></div>`;
const fig = (asset, screen, caption, cls = '') => `<figure class="yp-fig ${cls}" data-asset="${asset}"><!--mock--><div class="yp-fig-v" aria-hidden="true">${phone(SCREENS[screen]())}</div><!--/mock--><figcaption><span class="yp-fig-n"></span>${caption}</figcaption></figure>`;

// Each workflow: an id for the jump links and the screens that stand beside the steps.
const FLOWS = {
  '05': { id: 'register', figs: [['Register_FTU_mobile2_1', 'register', 'Registration form'], ['Register_FTU_mobile2_2', 'verify', 'Verification code']] },
  '06': { id: 'sign-in', figs: [['Register_RU_1', 'signin', 'Sign in with your mobile number; the Wallet is in the upper-right corner']] },
  '07': { id: 'purchase', figs: [['Select Place and Pass', 'select', 'Select place and pass'], ['Enter Required Info', 'info', 'Enter required information'], ['Passes in Yodel Wallet', 'wallet', 'Passes in Yodel Wallet']], wide: true },
  '08': { id: 'save-ios', figs: [['SaveonDesktop_Iphone', 'safari', 'Add to Home Screen in Safari’s Share menu']] },
  '09': { id: 'save-android', figs: [['SaveonDesktop_Android', 'android', 'Install prompt and browser menu']] },
  '10': { id: 'check-in', figs: [['Wallet', 'wallet', 'Wallet'], ['PassInfo_Page', 'pass', 'Pass information with its effective date'], ['ValidationScreen', 'validate', 'Validation screen with a moving QR code']], wide: true },
  '11': { id: 'offline', figs: [['OfflineMode_1-1', 'offlinePrompt', 'Offline mode prompt'], ['OfflineMode_2-1', 'offline', 'Prepared passes on the offline screen']] },
  '12': { id: 'transfer' },
  '13': { id: 'yodel-id' },
};

// Steps: "1. …" lines become a numbered list, "### …" starts a new group, browser lines
// ("Chrome: …") sit under the step before them, "Important:" becomes a notice and a
// question line ("When does Check-In appear? …") becomes a tip.
function body(s) {
  const out = [];
  let list = null;
  const close = () => { if (list) { out.push(`<ol class="yp-steps">${list.join('')}</ol>`); list = null; } };
  for (const p of s.paras) {
    const n = p.match(/^(\d+)\.\s+(.*)$/);
    if (n) { (list ||= []).push(`<li><span class="yp-n" aria-hidden="true">${n[1]}</span><p><span class="sr-only">${n[1]}. </span>${bold(n[2])}</p></li>`); continue; }
    const sub = p.match(/^(Chrome|Samsung Internet|Opera):\s*(.*)$/);
    if (sub && list) {
      const last = list.pop();
      const ul = last.includes('<ul class="yp-sub-l">') ? last : last.replace('</li>', '<ul class="yp-sub-l"></ul></li>');
      list.push(ul.replace('</ul></li>', `<li><b>${sub[1]}:</b> ${sub[2]}</li></ul></li>`));
      continue;
    }
    close();
    const h = p.match(/^###\s+(.*)$/);
    if (h) { out.push(`<h3 class="yp-group">${h[1]}</h3>`); continue; }
    const imp = p.match(/^Important:\s*(.*)$/);
    if (imp) {
      const [first, ...rest] = imp[1].split(/(?<=\.)\s+/);
      const strong = s.n === '11';
      out.push(`<div class="yp-notice${strong ? ' strong' : ''}" role="note"><span class="yp-notice-ic">${svg('alert')}</span><p><b>Important:</b> ${strong ? `<b>${first}</b> ${rest.join(' ')}` : imp[1]}</p></div>`);
      continue;
    }
    out.push(`<p class="yp-intro">${bold(p)}</p>`);
  }
  close();
  for (const f of s.faq || []) out.push(`<div class="yp-tip-box"><span class="yp-notice-ic">${svg('info')}</span><p><b>${f.title}</b> ${f.body}</p></div>`);
  return out.join('');
}

export function makePortal({ button }) {
  const btns = (list, variants) => `<div class="row">${list.map((b, i) => button({ variant: variants[i] || 'outline', size: 'lg', href: b.href }, b.text)).join('')}</div>`;

  return (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const hero = S['01'], feats = S['02'], agency = S['03'], how = S['04'], ready = S['14'];
    const out = [];

    // Hero: the visitor action first; the venue's portal on a laptop and a phone.
    out.push(`<section class="sec hero yp-hero" data-enter><div class="in yp-hero-grid">
<div class="hero-copy"><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p>${btns(hero.btns, ['primary', 'outline'])}</div>
<!--mock--><div class="yp-hero-v" aria-hidden="true">
<div class="yp-lap"><div class="yp-lap-bar"><i></i><i></i><i></i><span>yodelportal.com/pinelake</span></div><div class="yp-lap-body">
<div class="yp-lap-banner"><span class="yp-logo lg"></span><span><b>Pine Lake State Park</b><small>Passes and permits</small></span><span class="yp-top-ic">${svg('wallet')}</span><span class="yp-top-ic">${svg('user')}</span></div>
<div class="yp-lap-grid">${[['car', 'Day-use vehicle pass', '$10'], ['star', 'Annual membership', '$75'], ['ticket', 'Boat launch ticket', '$8'], ['ticket', 'Guided hike, Sat 10:00', '$12'], ['car', 'Senior annual pass', 'Apply'], ['star', 'Campground day pass', '$15']].map(([ic, n, p]) => `<span class="yp-lap-card"><span class="yp-row-ic">${svg(ic)}</span><b>${n}</b><em>${p}</em></span>`).join('')}</div>
</div></div>
${phone(SCREENS.wallet(true), 'yp-hero-ph')}
<span class="sun sun-hero"></span>
</div><!--/mock-->
</div></section>`);

    // Five features, each with a different kind of pass or control.
    const crops = [
      `<span class="yp-chips"><span class="yp-chip">${svg('ticket')}Admission ticket</span><span class="yp-chip yc-dark">${svg('car')}Parking permit</span><span class="yp-chip yc-sky">${svg('star')}Membership</span><span class="yp-chip">${svg('ticket')}Guided hike</span></span>`,
      `<span class="yp-stack"><span class="yp-card c1"><small>Membership</small><b>Annual pass</b></span><span class="yp-card c2"><small>Parking permit</small><b>Season lot</b></span><span class="yp-card c3"><small>Day-use</small><b>Vehicle pass</b></span></span>`,
      `<span class="yp-use">${qr()}<span class="yp-or">or</span><span class="yp-plate big">8KJ 4821</span></span>`,
      `<span class="yp-mng"><span class="yp-btn pri">${svg('swap')}Transfer</span><span class="yp-btn">${svg('car')}Edit vehicle</span></span>`,
      `<span class="yp-prep"><span class="yp-app"><span class="yp-logo lg"></span><small>Portal</small></span><span class="yp-idcard"><small>Yodel ID</small><b>S. Rivera</b><i class="yp-barcode"></i></span></span>`,
    ];
    out.push(`<section class="sec g-paper yp-feats"><div class="in"><div class="sec-head"><h2>${feats.h2}</h2></div>
<div class="yp-bento">${feats.cards.map((c, i) => `<article class="yp-feat yp-feat-${i + 1}" id="${['buy', 'wallet', 'use', 'manage', 'prepare'][i]}"><!--mock--><div class="yp-crop" aria-hidden="true">${crops[i]}</div><!--/mock--><h3>${c.a.title}</h3><p>${c.body}</p></article>`).join('')}</div></div></section>`);

    // Agencies: a separate dark band with two differently branded portals.
    const products = [['Ticketing', '/products/ticketing'], ['Pay by Plate', '/products/pay-by-plate'], ['Discount Pass Verification', '/products/discount-pass-verification'], ['Wallet', '/products/wallet'], ['Analytics', '/products/analytics']];
    const brand = (cls, name, rows) => `<span class="yp-brand ${cls}"><span class="yp-brand-top"><span class="yp-logo"></span><b>${name}</b></span>${rows.map(([n, p]) => `<span class="yp-brand-row"><b>${n}</b><em>${p}</em></span>`).join('')}</span>`;
    out.push(`<section class="sec g-forest forest yp-agency"><div class="in yp-agency-grid">
<div><h2>${agency.h2}</h2><p>${agency.paras[0]}</p>${btns(agency.btns, ['sun'])}
<ul class="yp-prod">${products.map(([n, h]) => `<li><a href="${h}">Explore ${n}</a></li>`).join('')}</ul></div>
<!--mock--><div class="yp-brands" aria-hidden="true">${brand('b1', 'Harbor Beach', [['Resident beach badge', '$25'], ['Seasonal parking permit', '$120'], ['Daily beach pass', '$8']])}${brand('b2', 'Cedar County Parks', [['Annual vehicle permit', '$40'], ['Day-use pass', '$6'], ['Senior pass', 'Apply']])}</div><!--/mock-->
</div></section>`);

    // How to use: jump-link index, then the nine workflows.
    const flows = ['05', '06', '07', '08', '09', '10', '11', '12', '13'].map((n) => S[n]); // string keys like '10' would sort first
    const index = flows.map((s, i) => `<li><a href="#${FLOWS[s.n].id}"><span class="yp-ix-n">0${i + 1}</span><span>${s.h2}</span></a></li>`).join('');
    const articles = flows.map((s, i) => {
      const F = FLOWS[s.n];
      const num = `<span class="yp-num">0${i + 1}</span>`;
      if (s.n === '12') {
        // Transfer: the sender and the recipient as two separate sequences.
        const groups = s.paras.join('\n').split(/\n(?=### )/);
        const intro = groups.shift();
        const side = (g, figs) => `<div class="yp-tr-col">${body({ n: s.n, paras: g.split('\n') })}<div class="yp-figs two">${figs.map((f) => fig(...f)).join('')}</div></div>`;
        return `<article class="yp-flow" id="${F.id}"><div class="yp-flow-head">${num}<h2>${s.h2}</h2></div>${body({ n: s.n, paras: [intro] })}
<div class="yp-tr">${side(groups[0], [['TrasferFlow_Sender1', 'transfer', 'Select Transfer and confirm'], ['TrasferFlow_Sender2-1', 'shareSheet', 'Send the link']])}${side(groups[1], [['TrasferFlow_Receiver1-1', 'message', 'Open the message'], ['TrasferFlow_Receiver2', 'accept', 'Accept the pass']])}</div></article>`;
      }
      if (s.n === '13') {
        const idCard = `<figure class="yp-fig yp-idfig" data-asset="Yodel ID"><!--mock--><div class="yp-id-v" aria-hidden="true"><span class="yp-id-ctrls"><span class="yp-btn pri">${svg('print')}Print Yodel ID</span><span class="yp-btn">${svg('download')}Download Yodel ID as PDF</span><span class="yp-btn ghost">${svg('eye')}Hide Yodel ID</span></span><span class="yp-idprint"><span class="yp-idprint-top"><span class="yp-logo"></span><b>Yodel ID</b><small>Sample</small></span><span class="yp-idprint-body"><span><small>Name</small><b>Sam Rivera</b><small>Venue</small><b>Pine Lake State Park</b><small>Pass</small><b>Annual membership</b></span>${qr()}</span><span class="yp-idprint-foot">ID 4827-1190</span></span></div><!--/mock--><figcaption><span class="yp-fig-n"></span>The three Yodel ID controls and a sample printed ID</figcaption></figure>`;
        return `<article class="yp-flow" id="${F.id}"><div class="yp-flow-head">${num}<h2>${s.h2}</h2></div><div class="yp-flow-grid"><div class="yp-flow-copy">${body(s)}</div>${idCard}</div></article>`;
      }
      const figs = `<div class="yp-figs${F.figs.length > 1 ? (F.figs.length === 3 ? ' three' : ' two') : ''}">${F.figs.map((f) => fig(...f)).join('')}</div>`;
      return `<article class="yp-flow${F.wide ? ' wide' : ''}" id="${F.id}"><div class="yp-flow-head">${num}<h2>${s.h2}</h2></div><div class="yp-flow-grid"><div class="yp-flow-copy">${body(s)}</div>${figs}</div></article>`;
    }).join('');
    out.push(`<section class="sec yp-how" id="instructions"><div class="in">
<div class="sec-head"><h2>${how.h2}</h2></div>
<nav class="yp-index" aria-label="${how.h2}"><ol>${index}</ol></nav>
<div class="yp-flows">${articles}</div>
</div></section>`);

    // Closing: the visitor journey, with the agency action kept apart.
    const [open, support, demo] = ready.btns;
    out.push(`<section class="sec yp-ready"><div class="in"><div class="yp-ready-grid">
<div class="yp-ready-main forest"><h2>${ready.h2}</h2><p>${ready.paras[0]}</p>${btns([open, support], ['sun', 'outline'])}<!--mock--><span class="yp-ready-qr" aria-hidden="true">${qr()}</span><!--/mock--></div>
<div class="yp-ready-agency"><p>${agency.h2}</p>${button({ variant: 'outline', href: demo.href }, demo.text)}</div>
</div></div></section>`);
    return out.join('\n');
  };
}
