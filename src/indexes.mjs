// The three index pages: Products (/products), Solutions (/areas-we-serve) and Resources
// (/resources). Each is a hub, so each leads with a way to browse rather than a wall of cards:
// Products picks tools from a list beside a live preview, Solutions is a destination index whose
// photograph changes as you move down it, Resources is a magazine front page.
// Every sentence is the content document's, word for word; long paragraphs are split into a lead
// sentence and short parts. Screens are illustrations wrapped in <!--mock--> (tools/check-copy.py
// skips them). Behaviour: data-ix-tabs and data-ix-dest in site.js; every section reads without it.
import { phone, browser, handheld, screens } from './mocks.mjs';
import { iconFor } from './icons.mjs';

const sentences = (p) => p.match(/[^.!?]+[.!?]+(\s+|$)/g).map((x) => x.trim());
const I = {
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  season: '<path d="M4 18c3-6 6-9 16-12-2 9-6 13-12 13"/><path d="M4 18l8-7"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  out: '<path d="M8 16L17 7M9 7h8v8"/>',
};
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
const go = (text) => `<span class="ix-go" aria-hidden="true">${text}${svg(I.arrow)}</span>`;
const mock = (html, cls = '') => `<!--mock--><div class="ix-mock ${cls}" aria-hidden="true">${html}</div><!--/mock-->`;

export function makeIndex(file, h) {
  const { button, picture, faqSection, cta, v3Buttons, logos } = h;
  const btns = (list, where = 'section', cls = '') => {
    const b = v3Buttons(list, where);
    return b.length ? `<div class="row ${cls}">${b.map((x) => button(x.a, x.text)).join('')}</div>` : '';
  };
  // A card whose heading link covers the whole card (one link per card, a readable name).
  const cardLink = (c, tag = 'h3') => `<${tag}><a class="ix-cover" href="${c.a.href}">${c.a.title}</a></${tag}>`;

  // ------------------------------------------------------------------ Products
  if (file === 'Products') {
    return (S) => {
      const [hero, two, tools, desk, flow, life, choose, faq] = S;
      const out = [];

      out.push(`<section class="sec hero ix-hero" data-enter><div class="in ix-hero-grid">
<div class="hero-copy"><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p>${btns(hero.btns, 'hero')}</div>
${mock(`<div class="ix-st ix-st-b">${browser(screens.dashboard())}</div><div class="ix-st ix-st-p1">${phone(screens.plateValid())}</div><div class="ix-st ix-st-h">${handheld(screens.handheld())}</div>`, 'ix-stack')}
</div></section>`);

      const big = [
        { cls: 'ix-big-plate forest', screen: phone(screens.plateValid('7316')) },
        { cls: 'ix-big-ticket', screen: phone(screens.ticket()) },
      ];
      out.push(`<section class="sec ix-two"><div class="in"><div class="sec-head"><h2>${two.h2}</h2></div><div class="ix-duo">${two.cards.map((c, i) =>
        `<article class="ix-big ${big[i].cls}"><div class="ix-big-copy"><span class="ix-ic">${iconFor(c.a.title, c.a.href)}</span>${cardLink(c)}<p>${c.body}</p>${go('Explore ' + c.a.title)}</div>${mock(big[i].screen, 'ix-big-vis')}</article>`).join('')}</div></div></section>`);

      const toolScreens = [browser(screens.queue()), phone(screens.plateUnpaid()), phone(screens.wallet()), browser(screens.dashboard())];
      const tabs = tools.cards.map((c, i) => `<button class="ix-tab" type="button" role="tab" id="ixt-${i}" aria-controls="ixp-${i}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><span class="ix-ic">${iconFor(c.a.title, c.a.href)}</span><span class="ix-tab-t">${c.a.title}</span></button>`).join('');
      const panels = tools.cards.map((c, i) => `<div class="ix-panel" role="tabpanel" id="ixp-${i}" aria-labelledby="ixt-${i}"${i ? ' hidden' : ''}>${mock(toolScreens[i], 'ix-panel-vis' + (i === 1 || i === 2 ? ' is-phone' : ''))}<div class="ix-panel-copy"><h3>${c.a.title}</h3><p>${c.body}</p>${button({ variant: 'outline', href: c.a.href }, 'Explore ' + c.a.title)}</div></div>`).join('');
      out.push(`<section class="sec g-paper ix-tools"><div class="in"><div class="sec-head"><h2>${tools.h2}</h2></div>
<div class="ix-tool-grid" data-ix-tabs><div class="ix-tablist" role="tablist" aria-label="${tools.h2}">${tabs}</div><div class="ix-panels">${panels}</div></div></div></section>`);

      const deskVis = [handheld(screens.handheld()), phone(screens.chat(true))];
      out.push(`<section class="sec ix-desk"><div class="in"><div class="sec-head"><h2>${desk.h2}</h2></div><div class="ix-duo">${desk.cards.map((c, i) =>
        `<article class="ix-dk ${i ? 'ix-dk-chat' : 'ix-dk-pos'}"><div class="ix-dk-copy"><span class="ix-ic">${iconFor(c.a.title, c.a.href)}</span>${cardLink(c)}<p>${c.body}</p>${go('Explore ' + c.a.title)}</div>${mock(deskVis[i], 'ix-dk-vis')}</article>`).join('')}</div></div></section>`);

      const flowIc = [I.sliders, I.cart, I.scan, I.chart];
      out.push(`<section class="sec g-mint ix-flow" data-moment><div class="in"><div class="sec-head"><h2>${flow.h2}</h2></div>
<ol class="ix-steps">${flow.cards.map((c, i) => `<li style="--i:${i}"><span class="ix-step-dot">${svg(flowIc[i])}</span><span class="ix-step-n">0${i + 1}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('')}</ol></div></section>`);

      // Lifecycle: the first paragraph's four sentences are the stages of one credential.
      const st = sentences(life.paras[0]);
      const [l2a, ...l2b] = sentences(life.paras[1]);
      const lifeIc = [I.sliders, I.ticket, I.swap, I.chart];
      out.push(`<section class="sec ix-life"><div class="in"><div class="sec-head"><h2>${life.h2}</h2></div>
<div class="ix-life-grid">${mock(`<div class="yd-ticket ix-cred"><span class="yd-ticket-eyebrow">Season permit</span><strong class="mk-ticket-title">Lakeside parking</strong><span class="ix-cred-plate">8KJ •••</span><span class="ix-cred-ok">Valid</span></div>`, 'ix-life-vis')}
<ol class="ix-stages">${st.map((t, i) => `<li><span class="ix-stage-ic">${svg(lifeIc[i] || I.ticket)}</span><p>${t}</p></li>`).join('')}</ol></div>
<div class="ix-life-more"><p class="ix-lead">${l2a}</p><p>${l2b.join(' ')}</p></div></div></section>`);

      // Three sites, one sentence each; the summary sentence closes the set.
      const [p7a, p7b] = choose.paras;
      const s7 = sentences(p7a);
      const sites = [
        { photo: 'trailhead', href: '/areas-we-serve/trails', label: 'Explore Trails' },
        { photo: 'beach', href: '/areas-we-serve/beaches', label: 'Explore Beaches' },
        { photo: 'festival-evening', href: '/areas-we-serve/fairs-and-festivals', label: 'Explore Fairs and Festivals' },
      ];
      const extra = sentences(p7b);
      out.push(`<section class="sec g-paper ix-sites"><div class="in"><div class="sec-head"><h2>${choose.h2}</h2></div>
<div class="ix-site-row">${sites.map((x, i) => `<article class="ix-site"><div class="ix-site-ph">${picture(x.photo, { sizes: '(max-width: 900px) 100vw, 33vw' })}</div><p>${s7[i]}</p><a class="ix-txt" href="${x.href}">${x.label}${svg(I.arrow)}</a></article>`).join('')}</div>
<p class="ix-statement">${s7.slice(3).join(' ')}</p>
<ul class="ix-notes">${extra.map((t, i) => `<li><span class="ix-ic sm">${iconFor(['Chatterpillar', 'Mobile Cashier', 'Ticketing'][i], ['/products/chatterpillar', '/products/mobile-cashier', '/products/ticketing'][i])}</span><p>${t}</p></li>`).join('')}</ul>
</div></section>`);

      out.push(faqSection({ ...faq, btns: v3Buttons(faq.btns, 'section'), cls: ['raised'] }));
      return out.join('\n');
    };
  }

  // ------------------------------------------------------------------ Solutions
  if (file === 'Areas') {
    const PH = ['lakeside-trail', 'beach', 'pe-lot', 'fair-night', 'outdoor-pool', 'museum-gallery', 'trailhead'];
    return (S) => {
      const [hero, dest, same, agencies, close] = S;
      const out = [];
      out.push(`<section class="sec ix-dhero" data-enter><div class="ix-dhero-ph">${picture('lakeside-wide', { eager: true, sizes: '100vw' })}</div>
<div class="in"><div class="ix-dhero-card"><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p>${btns(hero.btns, 'hero')}</div></div></section>`);

      const items = dest.cards.map((c, i) => `<li><a class="ix-dest-item${i ? '' : ' on'}" href="${c.a.href}" data-i="${i}"><span class="ix-dest-th">${picture(PH[i], { sizes: '120px', alt: '' })}</span><span class="ix-dest-n">0${i + 1}</span><span class="ix-dest-name">${c.a.title}</span><span class="ix-dest-body">${c.body}</span><span class="ix-dest-go">${svg(I.arrow)}</span></a></li>`).join('');
      const media = PH.map((p, i) => `<div class="ix-dest-ph${i ? '' : ' on'}" data-i="${i}">${picture(p, { sizes: '(max-width: 900px) 0px, 45vw', alt: '' })}</div>`).join('');
      out.push(`<section class="sec ix-dest"><div class="in"><div class="sec-head"><h2>${dest.h2}</h2></div>
<div class="ix-dest-grid" data-ix-dest><ol class="ix-dest-list">${items}</ol><div class="ix-dest-media" aria-hidden="true">${media}<span class="ix-dest-sun"></span></div></div></div></section>`);

      const [lead, ...ex] = sentences(same.paras[0]);
      const [b1, ...b2] = sentences(same.paras[1]);
      const exPh = ['park-parking', 'dp-beach-chairs', 'museum-hall'];
      out.push(`<section class="sec g-paper ix-same"><div class="in">
<div class="ix-same-head"><h2>${same.h2}</h2><p class="ix-lead">${lead}</p></div>
<div class="ix-ex-row">${ex.map((t, i) => `<article class="ix-ex"><div class="ix-ex-ph">${picture(exPh[i], { sizes: '(max-width: 900px) 100vw, 33vw' })}</div><p>${t}</p></article>`).join('')}</div>
<div class="ix-same-more"><p class="ix-lead sm">${b1}</p><div><p>${b2.join(' ')}</p>${btns(same.btns)}</div></div>
</div></section>`);

      out.push(`<section class="sec ix-agencies"><div class="in"><div class="ix-ag-head"><h2>${agencies.h2}</h2><p>${agencies.paras[0]}</p>${btns(agencies.btns)}</div>
<ul class="ix-logos">${logos.map((l) => `<li${l.file === 'merced' ? ' class="dark"' : ''}><img src="/assets/logos/${l.file}.webp" width="${l.w}" height="${l.h}" alt="${l.name}" loading="lazy" decoding="async"></li>`).join('')}</ul></div></section>`);

      out.push(cta({ ...close, btns: v3Buttons(close.btns, 'cta') }));
      return out.join('\n');
    };
  }

  // ------------------------------------------------------------------ Resources
  if (file === 'Resources') {
    return (S) => {
      const [hero, learn, feat, stage, help] = S;
      const out = [];
      out.push(`<section class="sec hero ix-rhero" data-enter><div class="in ix-rhero-grid">
<div class="hero-copy"><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p>${btns(hero.btns, 'hero')}</div>
<div class="ix-rhero-ph"><span class="sun sun-hero" aria-hidden="true"></span>${picture('visitor-desk', { eager: true })}</div>
</div></section>`);

      const tone = ['mint', 'sun', 'sky'];
      const art = [
        `<span class="ix-art-doc"><i></i><i></i><i></i><i></i></span>`,
        `<span class="ix-art-quote">“</span>`,
        `<span class="ix-art-play"><svg viewBox="0 0 24 24"><path d="M9 7l8 5-8 5z"/></svg></span>`,
      ];
      out.push(`<section class="sec ix-learn"><div class="in"><div class="sec-head"><h2>${learn.h2}</h2></div>
<div class="ix-tiles">${learn.cards.map((c, i) => `<article class="ix-tile ix-tile-${tone[i]}"><div class="ix-tile-art" aria-hidden="true">${art[i]}</div><div class="ix-tile-copy">${cardLink(c)}<p>${c.body}</p>${go('Explore ' + c.a.title.toLowerCase())}</div></article>`).join('')}</div></div></section>`);

      const [f1, f2, f3] = feat.cards;
      out.push(`<section class="sec g-paper ix-feat"><div class="in"><div class="sec-head"><h2>${feat.h2}</h2></div>
<div class="ix-mag">
<article class="ix-mag-main${f2.a.href ? ' is-linked' : ''}"><div class="ix-mag-ph">${picture('mc-tunnel', { sizes: '(max-width: 900px) 100vw, 60vw' })}</div><div class="ix-mag-copy"><h3>${f2.a.href ? `<a class="ix-mag-link" href="${f2.a.href}">${f2.a.title}</a>` : f2.a.title}</h3><p>${f2.body}</p></div></article>
<article class="ix-mag-side"><div class="ix-mag-ph sm">${picture('pe-lot', { sizes: '(max-width: 900px) 100vw, 30vw' })}</div><div class="ix-mag-copy"><h3>${f1.a.title}</h3><p>${f1.body}</p></div></article>
<article class="ix-mag-side ix-mag-ai">${mock(`<div class="ix-bubbles"><span class="q">When does the beach lot open?</span><span class="a">The lot opens at 7:00 am. Season permits are valid all day.</span></div>`, 'ix-mag-chat')}<div class="ix-mag-copy"><h3>${f3.a.title}</h3><p>${f3.body}</p></div></article>
</div></div></section>`);

      const st = sentences(stage.paras[0]);
      const links = [learn.cards[0], learn.cards[1], learn.cards[2]];
      const stIc = [I.search, I.gear, I.season];
      out.push(`<section class="sec g-mint ix-stage" data-moment><div class="in"><div class="sec-head"><h2>${stage.h2}</h2></div>
<ol class="ix-stage-row">${st.slice(0, 3).map((t, i) => `<li style="--i:${i}"><span class="ix-stage-dot">${svg(stIc[i])}</span><p>${t}</p><a class="ix-txt" href="${links[i].a.href}">Explore ${links[i].a.title.toLowerCase()}${svg(I.arrow)}</a></li>`).join('')}</ol>
<p class="ix-statement">${st.slice(3).join(' ')}</p></div></section>`);

      out.push(`<section class="sec ix-help"><div class="in"><div class="ix-help-panel"><div><h2>${help.h2}</h2><p>${help.faq[0].title} ${help.faq[0].body}</p></div>${btns(help.btns)}</div></div></section>`);
      return out.join('\n');
    };
  }
  return null;
}
