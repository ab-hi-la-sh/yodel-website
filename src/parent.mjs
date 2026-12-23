// The parent homepage (page 00, /), from Yodel_Main_Homepage_Content_and_SEO.pdf, under the
// December 2026 repositioning brief: Yodel is the parent brand of Yodel Pass (access to places)
// and Yodel Ticketing (access to experiences). The page introduces both at equal weight and
// sends each visitor to their division; product detail lives on the division and product pages.
//
// The hero is a silent video loop behind the headline and both division buttons. The two
// divisions follow as one picture in two halves (a park entrance and a live concert); pointing at
// a half opens it a little wider, the shared platform as one
// run from purchase to report, and the operating models as three photographs that open as they
// are pointed at. Chatterpillar reuses the home assistant demo with its approved answers.
//
// Every word of copy comes from the content document (read from the raw section lines).
// Screens are drawn in HTML with sample data, wrapped in <!--mock--> and hidden from screen
// readers. Photographs are stand-ins (src/content/photo-credits.json).

const mock = (html) => `<!--mock-->${html}<!--/mock-->`;
const I = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h1.5m6 0h1.5"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2v2h-2zM18 14h2M14 18v2M18 18h2v2"/>',
  pass: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8"/>',
  gate: '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/>',
  wallet: '<path d="M4 7a2 2 0 012-2h11v4"/><path d="M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2z"/><circle cx="16" cy="14" r="1.2"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k]}</svg>`;

function qr(seed, n = 9) {
  let x = seed, cells = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const finder = (r < 3 && c < 3) || (r < 3 && c >= n - 3) || (r >= n - 3 && c < 3);
    x = (x * 9301 + 49297) % 233280;
    if (finder || x / 233280 > 0.52) cells += `<i style="grid-area:${r + 1}/${c + 1}"></i>`;
  }
  return `<span class="tx-qr" style="--n:${n}">${cells}</span>`;
}

// Sections arrive as raw lines; "### " lines open a part, everything else is a paragraph.
function parts(lines, esc) {
  const out = [{ h: null, ps: [] }];
  for (const l of lines) {
    if (l.startsWith('CTA:')) continue;
    if (l.startsWith('### ')) out.push({ h: esc(l.slice(4)), ps: [] });
    else out[out.length - 1].ps.push(esc(l));
  }
  return out;
}

export function makeParent({ button, picture, esc, logos, chat }) {
  return (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const text = (s) => parts(s.lines, esc)[0].ps;
    const link = (b, cls = 'pt-link') => `<a class="${cls}" href="${b.href}">${b.text}${svg('arrow')}</a>`;

    // ---------------------------------------------------------------------------------- 01 hero
    const hero = S['01'];
    const [h1, lead, more] = text(hero);
    // The lead, set at the client's request (2026-12-11) as three offerings with icons, then the
    // rest of the sentence. The build stops if the lead changes, so the split never drifts.
    const LEAD_HEAD = 'Digital ticketing, passes and access management ';
    if (!lead.startsWith(LEAD_HEAD + 'for ')) throw new Error('Homepage hero lead changed: ' + lead);
    const leadRest = 'For ' + lead.slice(LEAD_HEAD.length + 4);
    const offers = [['ticket', 'Digital ticketing'], ['pass', 'Passes'], ['gate', 'Access management']]
      .map(([k, s]) => `<li><span class="pt-offer-ic" aria-hidden="true">${svg(k)}</span>${s}</li>`).join('');
    const [toPass, toTix] = hero.btns;
    // The client's hero film (Yodel_Hero_Web_Revised.mp4, 20 s, silent): a concert, a family
    // checked in on a park trail, a plate scanned in a lot, a museum, a fair, a festival ticket
    // validated. It loops; phones get a 960px encode. site.js adds the pause button, rests it
    // off screen and holds it on the poster under reduced motion.
    const heroHtml = `<section class="pt-hero" data-enter>
<div class="pt-vid" aria-hidden="true"><video class="pt-vid-v" autoplay muted loop playsinline preload="auto" poster="/assets/img/yodel-hero-poster.webp?v=2" data-pt-video><source src="/assets/video/yodel-hero-540.mp4?v=2" type="video/mp4" media="(max-width: 700px)"><source src="/assets/video/yodel-hero-720.mp4?v=2" type="video/mp4"></video><span class="pt-vid-shade"></span></div>
<div class="pt-hero-copy"><div class="in"><div class="pt-hero-text"><h1>${h1}</h1><div class="pt-hero-row"><div class="pt-hero-a"><ul class="pt-offers">${offers}</ul><p class="lead">${leadRest}</p></div><div class="pt-hero-b"><p class="pt-more">${more}</p>
<div class="pt-hero-act">${button({ variant: 'sun', size: 'lg', href: toPass.href }, toPass.text)}${button({ variant: 'sun', size: 'lg', href: toTix.href }, toTix.text)}</div></div></div></div></div></div>
<button class="pt-vid-tog" type="button" aria-label="Pause background video" data-pt-video-toggle hidden><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="pt-ic-pause" d="M9 6v12M15 6v12"/><path class="pt-ic-play" d="M8 5.5v13l10.5-6.5z"/></svg></button>
</section>`;

    // -------------------------------------------------------------------------- 02 customer trust
    const trust = S['02'];
    const strip = logos.map((l, i) => `<li style="--i:${i}"${l.file === 'merced' ? ' class="pt-logo-dark"' : ''}><img src="/assets/logos/${l.file}.webp" width="${l.w}" height="${l.h}" alt="${l.name}" loading="lazy" decoding="async"></li>`).join('');
    const trustHtml = `<section class="sec g-white pt-trust">
<div class="in"><h2 class="pt-trust-h">${trust.h2}</h2><ul class="pt-logos" aria-label="Customers">${strip}</ul></div>
</section>`;

    // ---------------------------------------------------------------------------- 03 two solutions
    const two = S['03'];
    const [, pPass, pTix] = parts(two.lines, esc);
    const passArt = `<div class="pt-art pt-art-pass" aria-hidden="true"><span class="pt-plate"><i>•••</i>4821</span><span class="pt-valid">${svg('check')}<b>Valid pass</b><small>Annual vehicle permit</small></span></div>`;
    const tixArt = `<div class="pt-art pt-art-tix" aria-hidden="true"><div class="tx-ep" data-theme="festival"><div class="tx-ep-hero"><span class="tx-ep-art"></span><div><small>Aug 14–16 · Riverside Park</small><strong>Riverside Sound Festival</strong></div></div><div class="tx-ep-body"><ul class="tx-ep-list"><li><span>General admission</span><b>$89</b></li><li><span>Parking</span><b>$20</b></li></ul></div></div></div>`;
    // The two divisions as one picture in two halves: pointing at a half opens it wider. The
    // whole half is the link (the button's stretched hit area), so the keyboard meets one link each.
    const half = (cls, photo, p, b, kind, art) => `<article class="pt-sp ${cls}">
<span class="pt-sp-ph">${picture(photo, { sizes: '(max-width: 900px) 100vw, 60vw', alt: '' })}</span><span class="pt-sp-shade"></span>${mock(art)}
<div class="pt-sp-t"><span class="pt-sp-ic" aria-hidden="true">${svg(kind)}</span><h3>${p.h}</h3><p>${p.ps[0]}</p>${button({ variant: 'sun', size: 'lg', href: b.href }, b.text)}</div>
</article>`;
    const twoHtml = `<section class="sec g-paper pt-two">
<div class="in"><div class="sec-head"><h2>${two.h2}</h2></div>
<div class="pt-split" data-pt-split>${half('pt-pass', 'drive-poster', pPass, two.btns[0], 'car', passArt)}${half('pt-tix', 'tix-concert', pTix, two.btns[1], 'ticket', tixArt)}</div></div>
</section>`;

    // ------------------------------------------------------------------------ 04 shared platform
    const plat = S['04'];
    const [intro, ...blocks] = text(plat);
    // Vehicle passes and tickets are validated as different credentials: never one plate for all.
    const screens = [
      `<div class="pt-scr"><span class="pt-scr-h">${svg('card')}Checkout</span><div class="pt-scr-two"><span class="pt-chan"><small>Online</small><b>2 × Day pass</b><em>$24.00</em></span><span class="pt-chan pt-chan-mc"><small>Mobile Cashier</small><b>Walk-up sale</b><em>$12.00</em></span></div><span class="pt-scr-ok">${svg('check')}Payment approved</span></div>`,
      `<div class="pt-scr"><span class="pt-scr-h">${svg('scan')}Validation</span><div class="pt-scr-two"><span class="pt-cred"><small>Ticket</small><span class="pt-cred-qr">${qr(13)}</span><em>${svg('check')}Valid</em></span><span class="pt-cred"><small>Vehicle pass</small><span class="pt-cred-plate"><i>•••</i>4821</span><em>${svg('check')}Valid</em></span></div><span class="pt-scr-cap">${svg('wallet')}Delivered in Yodel Wallet</span></div>`,
      `<div class="pt-scr"><span class="pt-scr-h">${svg('chart')}Reporting <span class="tx-demo">Demo data</span></span><div class="pt-mini">${[46, 62, 54, 80, 72, 94, 88].map((v, i) => `<i style="--v:${v / 100};--i:${i}"></i>`).join('')}</div><div class="pt-scr-kp"><span><small>Sales</small><b>1,284</b></span><span><small>Revenue</small><b>$31.9k</b></span><span><small>Validations</small><b>1,107</b></span></div></div>`,
    ];
    const steps = blocks.map((p, i) => {
      const m = p.match(/^(.*?\.)\s+(.*)$/);
      return `<li class="pt-step" style="--i:${i}">${mock(`<div aria-hidden="true">${screens[i]}</div>`)}<h3>${m[1]}</h3><p>${m[2]}</p></li>`;
    }).join('');
    const platHtml = `<section class="sec g-white pt-plat" data-moment>
<div class="in">
<div class="split-head pt-head"><h2>${plat.h2}</h2><p>${intro}</p></div>
<div class="pt-run"><span class="pt-track" aria-hidden="true"><i></i></span><ol class="pt-steps">${steps}</ol></div>
<div class="row">${button({ variant: 'outline', size: 'lg', href: plat.btns[0].href }, plat.btns[0].text)}</div>
</div>
</section>`;

    // ----------------------------------------------------------------------- 05 operating models
    const ops = S['05'];
    const [scen, adapt] = text(ops);
    const sc = scen.split(/(?<=\.)\s+(?=A )/);
    const OPS = [['trailhead', 'Yodel Pass'], ['beach', 'Yodel Pass'], ['fair-night', 'Yodel Ticketing']];
    const tiles = sc.map((t, i) => `<li class="pt-op${i === 0 ? ' on' : ''}">${picture(OPS[i][0], { sizes: '(max-width: 900px) 100vw, 50vw' })}<span class="pt-op-shade"></span><span class="pt-op-t"><span class="pt-op-k">${OPS[i][1]}</span><span class="pt-op-p">${t}</span></span></li>`).join('');
    const opsHtml = `<section class="sec g-paper pt-ops">
<div class="in">
<div class="split-head pt-head"><h2>${ops.h2}</h2><p>${adapt}</p></div>
<ul class="pt-opsl" data-pt-ops>${tiles}</ul>
<div class="row">${ops.btns.map((b) => button({ variant: 'outline', size: 'lg', href: b.href }, b.text)).join('')}</div>
</div>
</section>`;

    // ---------------------------------------------------------------------- 06 visitor assistance
    const ast = S['06'];
    const astHtml = chat({ h2: ast.h2, paras: text(ast), btns: [{ a: { href: ast.btns[0].href }, text: ast.btns[0].text }] }, 'g-white pt-chat');

    // ------------------------------------------------------------------------- 07 customer stories
    const st = S['07'];
    const [, alaska, nyra] = parts(st.lines, esc);
    const STORIES = [
      [alaska, '/resources/case-studies/alaska-dot', 'mc-tunnel', '25%', 'Tunnel tolls'],
      [nyra, '/resources/case-studies/belmont-stakes', 'race-paddock', '20,000+', 'Parking and credentials'],
    ];
    const cards = STORIES.map(([p, href, photo, metric, tag]) => {
      const [who, title] = p.h.split(' | ');
      return `<li class="pt-story"><a class="pt-story-a" href="${href}"><span class="pt-story-ph">${picture(photo, { sizes: '(max-width: 900px) 100vw, 50vw', alt: '' })}<span class="pt-story-shade"></span><span class="pt-story-m" aria-hidden="true">${metric}</span><span class="pt-story-tag">${tag}</span></span><span class="pt-story-t"><h3><span class="pt-story-who">${who} |</span> ${title}</h3><p>${p.ps[0]}</p></span></a></li>`;
    }).join('');
    const stHtml = `<section class="sec g-paper pt-stories">
<div class="in"><div class="sec-head pt-stories-h"><h2>${st.h2}</h2>${link(st.btns[0])}</div><ul class="pt-storyl">${cards}</ul></div>
</section>`;

    // ------------------------------------------------------------------------------- 08 final CTA
    const fin = S['08'];
    const [demo, ...rest] = fin.btns;
    const finHtml = `<section class="sec g-white pt-final">
<div class="in pt-final-in"><h2>${fin.h2}</h2><p>${text(fin)[0]}</p>
<div class="pt-final-act">${button({ variant: 'primary', size: 'lg', href: demo.href }, demo.text)}${rest.map((b) => link(b)).join('')}</div></div>
</section>`;

    return [heroHtml, trustHtml, twoHtml, platHtml, opsHtml, astHtml, stHtml, finHtml].join('\n');
  };
}
