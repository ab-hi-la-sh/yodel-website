// Chatterpillar (/products/chatterpillar and its three detail pages): one renderer per section
// of the Chatterpillar content handoff (Chatterpillar_Website_Content_and_SEO.pdf, December 2026), loaded into
// src/content/content-v3.txt as page 10.
//
// Words come from the content document exactly as written; where a paragraph is long it is set
// as its sentences (lead and points), no sentence changed. Conversations, product screens,
// labels and sample values are illustrations, wrapped in <!--mock--> so tools/check-copy.py
// skips them, and hidden from screen readers. Behaviour lives in site.js (the hero
// conversation, the knowledge map, retrieval toggle, settings console, task story, CRM
// switch, report links); every section reads completely without JavaScript.
import { browser, phone, qr } from './mocks.mjs';
import { chalk } from './chalk.mjs';

export const svg = (d, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`;
export const I = {
  book: '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5zM4 20.5A2.5 2.5 0 016.5 23H20"/><path d="M8 7h8"/>',
  pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
  sheet: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6"/>',
  task: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>',
  headset: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  bench: '<path d="M3 10h18M4 14h16M6 14v5M18 14v5M5 10V6h14v4"/>',
  wc: '<circle cx="8" cy="5" r="1.8"/><circle cx="16" cy="5" r="1.8"/><path d="M8 8v12M6 9h4l-.5 6M16 8l-2.5 7h5zM16 15v5"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 14.5h2"/>',
  link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
  pass: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M8 6v12" stroke-dasharray="2 2"/><path d="M12 10h5M12 14h3"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  history: '<path d="M4 12a8 8 0 103-6.2L4 8M4 4v4h4M12 8v4l3 2"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
  people: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 19c.7-3.4 3-5 6-5s5.3 1.6 6 5M15 14.2c2.6-.3 4.6 1.2 5.3 4.3"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14m6-12v14"/>',
  phoneOff: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>',
  repeat: '<path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  bolt: '<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/>',
};
export const sentences = (p) => p.match(/[^.!?]+[.!?]+(\s+|$)/g).map((x) => x.trim());
const demo = { a: { variant: 'primary', href: '/contact' }, text: 'Book a demo' };

// The Chatterpillar mark: a little caterpillar of Yodel green segments with a yellow head.
export const cpMark = (cls = '') => `<svg class="cp-mark ${cls}" viewBox="0 0 40 24" aria-hidden="true" focusable="false"><circle class="s1" cx="7" cy="15" r="5"/><circle class="s2" cx="15" cy="13" r="5.5"/><circle class="s3" cx="23.5" cy="14" r="5.5"/><circle class="hd" cx="32" cy="11" r="6.5"/><circle class="ey" cx="34" cy="10" r="1.3"/><path class="an" d="M30 5l-1.5-3M34 4.6l1-3"/></svg>`;
const av = `<span class="cp-av">${cpMark()}</span>`;
// Conversation parts. v: visitor, a: assistant.
const V = (t, cls = '') => `<div class="cp-b cp-v ${cls}">${t}</div>`;
const A = (t, cls = '') => `<div class="cp-row ${cls}">${av}<div class="cp-b cp-a">${t}</div></div>`;
const src = (t, ic = I.book) => `<span class="cp-src">${svg(ic)}${t}</span>`;
const typing = '<div class="cp-row cp-typing">' + av + '<div class="cp-b cp-a"><i></i><i></i><i></i></div></div>';
const widget = (title, log, { chips = '', cls = '', sub = 'Online' } = {}) => `<div class="cp-chat ${cls}"><div class="cp-chat-top">${av}<div><strong>${title}</strong><span><i></i>${sub}</span></div></div><div class="cp-log">${log}</div>${chips}<div class="cp-input"><span>Ask a question…</span><b>${svg(I.arrow)}</b></div></div>`;
const taskChip = (n, t, where, to) => `<div class="cp-task"><span class="cp-task-ic">${svg(I.task)}</span><div><b>Task created · #${n}</b><span>${t}</span><em>${where} · ${to}</em></div></div>`;

// The four Chatterpillar pages are separate pages (client, 2026-12-11: no tab bar). The three
// detail pages carry a breadcrumb back to the overview; the closing calls to action chain them.
const crumb = (file) => (file === 'Chatterpillar' ? '' : `<nav class="cp-crumb" aria-label="Breadcrumb"><a href="/products/chatterpillar">Chatterpillar</a><span aria-hidden="true">/</span><span aria-current="page">${{ CpKnowledge: 'AI &amp; Knowledge', CpOps: 'Operations &amp; Integrations', CpDeploy: 'Deployment &amp; Use Cases' }[file]}</span></nav>`);
const slugId = (t) => t.toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function makeChatterpillar(h) {
  const { paras, buttons, picture, faqSection, file = 'Chatterpillar' } = h;
  const demoBtn = (more = []) => buttons([demo, ...more]);

  // 01 Hero: Forest split. The headline's two sentences set on two lines, the second in yellow.
  // On the right a working assistant over a park photograph plays the brief's conversation:
  // opening hours, then a facility issue reported and turned into a task. Visitors can tap a
  // preset question to play another (site.js, data-cpdemo).
  function hero(s) {
    const [h1a, ...h1b] = sentences(s.h1);
    const scripts = {
      hours: [V('What time does the park close today?'), A(`North Beach Park is open until 8 PM today. Summer hours run through Labor Day.${src('Visitor guide · Summer hours')}`)],
      issue: [V('Report a facility issue', 'cp-pick'), A('Sorry about that. What’s the problem, and where is it?'), V('The trash can by picnic area B is overflowing.'), A(`Thanks for letting us know. I’ve sent this to the parks team.${taskChip(1042, 'Overflowing trash can', 'Picnic area B', 'Parks maintenance')}`)],
      dogs: [V('Can I bring my dog?'), A(`Yes, on a leash up to 6 ft. Dogs aren’t allowed on the swimming beach from May to September.${src('Park rules · Section 4')}`)],
    };
    const tpl = Object.entries(scripts).map(([k, list]) => `<template data-cp-script="${k}">${list.join('')}</template>`).join('');
    const chips = `<div class="cp-chips">${[['hours', 'Opening hours'], ['issue', 'Report a facility issue'], ['dogs', 'Can I bring my dog?']].map(([k, t]) => `<button type="button" class="cp-chip" data-cp-play="${k}" tabindex="-1">${t}</button>`).join('')}</div>`;
    const chat = widget('North Beach Assistant', scripts.hours.join('') + scripts.issue.join(''), { chips, cls: 'cp-hero-chat' });
    return `<section class="cp-hero g-forest forest" data-enter><div class="in cp-hero-grid">
<div class="cp-hero-copy"><h1><span class="cp-h1-a">${h1a}</span> <span class="cp-h1-b">${h1b.join(' ')}</span></h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns)}</div>
<div class="cp-hero-stage"><div class="cp-hero-ph">${picture('lakeside-trail', { eager: true, sizes: '(max-width: 900px) 100vw, 50vw' })}</div>
<!--mock--><div class="cp-hero-demo" aria-hidden="true" data-cpdemo>${chat}${tpl}${chalk('Tap a question', 'ul', 'chalk-cp', { aim: '.cp-chip' })}</div><!--/mock--></div>
</div></section>`;
  }

  // 01 on the three detail pages: the same split hero, compact, with an illustration taken from
  // the page's own sections (the briefs: no new cinematic animation).
  function subHero(s) {
    const [h1a, ...h1b] = sentences(s.h1);
    let art = '';
    if (file === 'CpKnowledge') {
      const chips = [['Visitor handbook', I.book], ['Permit policy.pdf', I.pdf], ['Visitor FAQs', I.sheet], ['parks.example.gov', I.globe]];
      art = `<div class="cp-sh-srcs">${chips.map(([t, ic], i) => `<span style="--i:${i}">${svg(ic)}${t}</span>`).join('')}</div>${widget('Visitor assistant', `${V('Can I bring my labrador to the beach?')}${A(`Leashed pets are welcome on the north shore, but not on the swimming beach.${src('Visitor FAQs · Pinned answer', I.sheet)}`)}`, { cls: 'cp-sh-chat' })}`;
    } else if (file === 'CpOps') {
      art = `${widget('Lakeside Park', `${V('Report a facility issue', 'cp-pick')}${V('The bench near the playground is broken.')}${A(`Thanks! I’ve logged this for the parks team.${taskChip(1048, 'Broken bench', 'Playground', 'Facilities')}`)}`, { cls: 'cp-sh-chat' })}<div class="cp-sh-flow">${[['New', 'n'], ['Assigned · Maria L.', 'p'], ['Resolved', 'r']].map(([t, c], i) => `<span class="cp-st-pill ${c}" style="--i:${i}">${t}</span>`).join('')}</div>`;
    } else {
      art = `<div class="cp-sh-qr"><div class="cp-sign"><span>Questions about this park?</span>${qr('cp-qr')}<b>Scan to ask</b></div>${phone(`<div class="cp-ph-top">${av}<strong>Park entrance</strong></div><div class="cp-ph-log">${V('Where can I buy a day-use pass?')}${A('You can buy one online now, or at the kiosk past the gate.')}</div>`, 'cp-sh-phone')}</div>`;
    }
    const photo = { CpKnowledge: 'visitor-desk', CpOps: 'lakeside-wide', CpDeploy: 'entrance-station' }[file];
    const ground = file === 'CpDeploy' ? 'g-forest forest' : 'cp-hero-light g-paper';
    return `<section class="cp-hero cp-hero-sub ${ground}" data-enter><div class="in cp-hero-grid">
<div class="cp-hero-copy">${crumb(file)}<h1><span class="cp-h1-a">${h1a}</span>${h1b.length ? ` <span class="cp-h1-b">${h1b.join(' ')}</span>` : ''}</h1><p class="lead">${s.paras[0]}</p>${buttons(s.btns)}</div>
<div class="cp-hero-stage"><div class="cp-hero-ph">${picture(photo, { eager: true, sizes: '(max-width: 900px) 100vw, 50vw', alt: '' })}</div>
<!--mock--><div class="cp-hero-demo cp-sh-art" aria-hidden="true">${art}</div><!--/mock--></div>
</div></section>`;
  }

  // 02 The same question twice: a big editorial headline, then the two everyday loads side by
  // side. The visitor questions arrive as messages that keep coming back (counts tick up);
  // the small facility issues drop onto a park map as pins. The closing sentence answers both.
  function problem(s) {
    const qs = s.faq ? [s.faq[0].title, ...s.faq[0].body.split(/(?<=\?)\s+/)] : sentences(s.paras[0]);
    const body = s.faq ? s.paras : s.paras.slice(1);
    const counts = [38, 26, 19, 14];
    const bubbles = qs.map((q, i) => `<li style="--i:${i}"><p class="cp-qb">${q}</p><!--mock--><span class="cp-count" aria-hidden="true">×<b data-count="${counts[i] || 9}">${counts[i] || 9}</b></span><!--/mock--></li>`).join('');
    const pins = [[I.trash, 'Overflowing', 24, 30], [I.bench, 'Damaged', 62, 22], [I.wc, 'Needs attention', 44, 64]];
    const map = `<div class="cp-map"><svg class="cp-map-paths" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M-5 70 C 25 62, 40 40, 70 44 S 100 30, 105 24"/><path d="M30 105 C 34 80, 52 70, 60 50 S 70 10, 74 -5"/></svg><span class="cp-pond"></span>${pins.map(([ic, t, x, y], i) => `<span class="cp-pin" style="left:${x}%;top:${y}%;--i:${i}"><span class="cp-pin-ic">${svg(ic)}</span><em>${t}</em></span>`).join('')}</div>`;
    return `<section class="sec cp-prob g-paper"><div class="in">
<h2 class="cp-prob-h">${s.h2}</h2>
<div class="cp-prob-grid">
<div class="cp-pan cp-pan-q"><!--mock--><div class="cp-pan-top" aria-hidden="true">${svg(I.chat)}<span>Visitor enquiries · this week</span></div><!--/mock--><ul class="cp-qs" data-moment>${bubbles}</ul><p>${body[0]}</p></div>
<div class="cp-pan cp-pan-m"><!--mock--><div class="cp-pan-top" aria-hidden="true">${svg(I.map)}<span>Reported around the park</span></div><div aria-hidden="true" data-moment class="cp-map-wrap">${map}</div><!--/mock--><p>${body[1]}</p></div>
</div>
<!--mock--><svg class="cp-join" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M25 0 C 25 26, 50 14, 50 40" pathLength="1"/><path d="M75 0 C 75 26, 50 14, 50 40" pathLength="1"/></svg><!--/mock-->
<div class="cp-both" data-moment><span class="cp-both-m" aria-hidden="true">${cpMark('cp-pull-mark')}</span><p>${body[2]}</p><!--mock--><div class="cp-both-k" aria-hidden="true"><span>${svg(I.chat)}Questions answered</span><span>${svg(I.task)}Issues tracked</span></div><!--/mock--></div>
</div></section>`;
  }

  // 03 More than answers: three outcomes, each a short conversation that plays through to its
  // result (answered, routed to support, task created). Hover replays it. No card boxes.
  function overview(s) {
    const demos = [
      [V('Is the boat launch open?'), A(`Yes, daily from 6 AM to 9 PM. Trailers park in lot C.${src('FAQ · Boat launch', I.sheet)}`), '<span class="cp-out cp-out-ok">' + svg(I.check) + 'Answered</span>'],
      [V('I was charged twice for my season pass.'), A('That needs our support team. I’ve opened a case for you.'), '<span class="cp-out cp-out-rt">' + svg(I.headset) + 'Case 00482 · Customer support</span>'],
      [V('A picnic table at Area C is broken.'), A(taskChip(1043, 'Damaged picnic table', 'Area C', 'Facilities')), '<span class="cp-out cp-out-tk">' + svg(I.task) + 'Assigned to Facilities</span>'],
    ];
    // Each card opens the detail page that covers it (Overview brief, 2026-12-11).
    const dest = (href) => (/ai-knowledge/.test(href) ? 'AI &amp; Knowledge' : 'Operations &amp; Integrations');
    const items = s.cards.map((c, i) => `<li class="cp-ov${c.a.href ? ' cp-ov-link' : ''}" data-cpplay style="--i:${i}"><!--mock--><div class="cp-ov-v" aria-hidden="true"><div class="cp-ov-log">${(demos[i] || []).join('')}</div></div><!--/mock--><h3>${c.a.href ? `<a href="${c.a.href}">${c.a.title}</a>` : c.a.title}</h3><p>${c.body}</p>${c.a.href ? `<span class="cp-ov-go" aria-hidden="true">Explore ${dest(c.a.href)}${svg(I.arrow)}</span>` : ''}</li>`).join('');
    return `<section class="sec cp-ovs g-white" id="how-it-works"><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${s.paras[0]}</p>${s.btns.length ? '' : demoBtn()}</div></div>
<ul class="cp-ov-list" data-moment>${items}</ul>
${s.btns.length ? `<div class="cp-after">${buttons(s.btns.map((b, i) => ({ ...b, a: { ...b.a, variant: i === 0 ? 'primary' : 'outline' } })))}</div>` : ''}
</div></section>`;
  }

  // 04 Knowledge: the brief's sequence as one map. The four kinds of source (the copy's four
  // items, each a button) feed the organization's knowledge, keyword and semantic retrieval,
  // then Chatterpillar, then a visitor's answer that cites the source it came from. Choosing a
  // source lights its lane and changes the answer (site.js, data-cparch). Below: the
  // retrieval idea as a toggle (keyword only finds nothing; keyword + semantic finds the pet
  // rule), beside the knowledge base screen.
  function knowledge(s) {
    const [p0, p1, sub, p2, p3] = s.paras;
    const ics = [I.book, I.pdf, I.sheet, I.globe];
    const answers = [
      ['Can I collect firewood in the park?', 'Firewood collection isn’t permitted. Bundles are sold at the camp store.', 'Visitor handbook · p. 12', I.book],
      ['What do I need for a resident permit?', 'Proof of address dated within 90 days and your vehicle registration.', 'Resident permit policy.pdf', I.pdf],
      ['Is the boat launch open?', 'The boat launch is open daily from 6 AM to 9 PM.', 'FAQ sheet · Pinned answer', I.sheet],
      ['When does the pool open for summer?', 'Lakeside Pool opens Saturday, June 13.', 'parks.example.gov/pools', I.globe],
    ];
    const tiles = s.cards.map((c, i) => `<li><button type="button" class="cp-srcbtn" data-k="${i}" aria-pressed="${i === 0}"><span class="cp-src-ic">${svg(ics[i])}</span><span class="cp-src-t"><h3>${c.a.title}</h3><p>${c.body}</p></span></button></li>`).join('');
    const ys = [12.5, 37.5, 62.5, 87.5];
    const lanes = ys.map((y, i) => `<path class="cp-lane l${i}" id="cp-lane-${i}" d="M0 ${y} C 30 ${y}, 30 50, 56 50"/>`).join('');
    const pulses = ys.map((_, i) => `<circle class="cp-pulse p${i}" r="1.2"><animateMotion dur="2.4s" begin="${i * 0.3}s" repeatCount="indefinite"><mpath href="#cp-lane-${i}"/></animateMotion></circle>`).join('');
    const out = `<path class="cp-lane-out" id="cp-lane-out" d="M56 50 L 100 50"/><circle class="cp-pulse po" r="1.2"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#cp-lane-out"/></animateMotion></circle>`;
    const ansTpl = answers.map(([q, a, c, ic], i) => `<div class="cp-ans" data-k="${i}">${V(q)}${A(a + src(c, ic))}</div>`).join('');
    const arch = `<div class="cp-arch" data-cparch data-on="0">
<ul class="cp-srcs">${tiles}</ul>
<!--mock--><div class="cp-flow-v" aria-hidden="true"><svg class="cp-lanes smil" viewBox="0 0 100 100" preserveAspectRatio="none">${lanes}${out}${pulses}</svg>
<div class="cp-hub"><span class="cp-hub-k">Your organization’s knowledge</span><span class="cp-hub-m"><b>Keyword</b><i>+</i><b>Semantic</b></span></div>
<div class="cp-bot"><span class="cp-bot-ring"></span>${cpMark()}</div></div>
<div class="cp-arch-out" aria-hidden="true">${widget('Visitor assistant', ansTpl, { cls: 'cp-arch-chat' })}</div><!--/mock-->
${chalk('Pick a source', 'd', 'chalk-arch', { aim: '.cp-srcbtn' })}
</div>`;
    const kb = [['Visitor handbook 2026.pdf', 'Handbook', '214 passages', 'Indexed', I.book], ['Resident permit policy.pdf', 'Document', '38 passages', 'Indexed', I.pdf], ['Visitor FAQs.xlsx', 'Q&amp;A pairs', '126 pairs', 'Prioritized', I.sheet], ['parks.example.gov', 'Website', '412 pages', 'Synced today', I.globe]];
    const kbScreen = browser(`<div class="cp-kb"><div class="cp-kb-top"><strong>Knowledge base</strong><span class="cp-kb-sel">North Beach ▾</span><span class="cp-kb-add">+ Add source</span></div>
<div class="cp-kb-rows">${kb.map(([n, t, c, st, ic], i) => `<div class="cp-kb-row" style="--i:${i}"><span class="cp-kb-ic">${svg(ic)}</span><span class="cp-kb-n">${n}</span><span class="cp-kb-t">${t}</span><span class="cp-kb-c">${c}</span><span class="cp-kb-st${st === 'Prioritized' ? ' pri' : ''}">${st === 'Prioritized' ? svg(I.star) : ''}${st}</span></div>`).join('')}</div></div>`, 'cp-kb-shot');
    // The retrieval lens: one visitor question forks into two searches. Keyword only finds
    // the literal words (or nothing); keyword + semantic finds the answer and shows the
    // concepts it matched. Three questions to switch between (site.js, data-cplens).
    const Q = [
      { tab: 'Labrador at the beach', q: 'Can I bring my <mark>labrador</mark> to the <mark class="k">beach</mark>?', kw: ['<mark class="k">Beach</mark> hours and lifeguards', '<mark class="k">Beach</mark> parking permits', '<mark class="k">Beach</mark> volleyball courts'], note: 'Matched “beach”. Nothing about dogs.', hit: 'Leashed pets are welcome on the north shore, but not on the swimming beach.', from: 'Visitor FAQs · Pinned answer', ic: I.sheet, pin: true, why: [['labrador', 'pets'], ['beach', 'north shore']] },
      { tab: 'Launching a kayak', q: 'Where can I launch my <mark>kayak</mark>?', kw: [], note: 'No passage contains “kayak”.', hit: 'Hand-carry boats launch from the north shore ramp, 6 AM to 9 PM.', from: 'Visitor handbook · p. 18', ic: I.book, why: [['kayak', 'hand-carry boat'], ['launch', 'boat ramp']] },
      { tab: 'A drone over the lake', q: 'Can I fly a <mark>drone</mark> over the <mark class="k">lake</mark>?', kw: ['<mark class="k">Lake</mark> swimming hours', 'Fishing on the <mark class="k">lake</mark>'], note: 'Matched “lake”. Nothing about drones.', hit: 'Flying unmanned aircraft in the park needs a permit from the park office.', from: 'Park rules · Section 9', ic: I.pdf, why: [['drone', 'unmanned aircraft']] },
    ];
    const lens = `<div class="cp-lens" data-cplens data-q="0" aria-hidden="true">
<div class="cp-lens-tabs">${Q.map((x, i) => `<button type="button" tabindex="-1" data-q="${i}"${i ? '' : ' class="on"'}>${x.tab}</button>`).join('')}</div>
<div class="cp-lens-qs">${Q.map((x, i) => `<p class="cp-lens-q" data-q="${i}"><span class="cp-lens-who">${svg(I.search)}</span><span>${x.q}</span></p>`).join('')}</div>
<svg class="cp-lens-fork" viewBox="0 0 100 40" preserveAspectRatio="none"><path class="f-kw" d="M50 0 C 50 24, 25 16, 25 40"/><path class="f-sem" d="M50 0 C 50 24, 75 16, 75 40"/></svg>
<div class="cp-lens-cols">
<div class="cp-lens-c cp-lens-kw"><div class="cp-lens-k"><b>Keyword only</b><span>Looks for the same words</span></div>${Q.map((x, i) => `<div class="cp-lens-r" data-q="${i}">${x.kw.length ? `<ul class="cp-lr">${x.kw.map((t, j) => `<li style="--j:${j}">${svg(I.book)}<span>${t}</span></li>`).join('')}</ul>` : '<div class="cp-lr-zero"><b>0</b><span>results</span></div>'}<p class="cp-lens-note">${x.note}</p></div>`).join('')}</div>
<div class="cp-lens-c cp-lens-sem"><div class="cp-lens-k"><b>Keyword + semantic</b><span>Understands what was meant</span></div>${Q.map((x, i) => `<div class="cp-lens-r" data-q="${i}"><div class="cp-lens-hit"><em${x.pin ? ' class="pin"' : ''}>${svg(x.pin ? I.star : I.check)}${x.pin ? 'Pinned FAQ · ranked first' : 'Best match'}</em><p>${x.hit}</p>${src(x.from, x.ic)}</div><div class="cp-lens-why">${x.why.map(([a, b], j) => `<span style="--j:${j}"><mark>${a}</mark><i>≈</i><mark class="k">${b}</mark></span>`).join('')}</div></div>`).join('')}</div>
</div></div>`;
    return `<section class="sec cp-know g-forest forest" id="knowledge"><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${p0}</p><p>${p1}</p></div></div>
${arch}
</div></section>
<section class="sec cp-ret-sec g-white" id="retrieval"><div class="in">
<div class="cp-ret2"><div class="cp-ret-head"><h3 class="cp-h3">${sub}</h3><p>${p2}</p></div>
<!--mock-->${lens}<!--/mock-->
<div class="cp-pri-row"><!--mock--><div aria-hidden="true" class="cp-kb-wrap">${kbScreen}</div><!--/mock--><p class="cp-pri"><span class="cp-pri-ic">${svg(I.star)}</span><span>${p3}</span></p></div></div>
</div></section>`;
  }

  // 05 Control: the five capabilities as a list beside a live settings console. Reading a
  // capability lights its part of the console; every control works: the precision slider
  // changes the sample answer, tone changes the greeting, the assistant switcher swaps
  // knowledge, swatches recolor the preview, preset actions appear as its buttons.
  function control(s) {
    const caps = s.cards.map((c, i) => `<li class="cp-cap" data-i="${i}" tabindex="0"><span class="cp-cap-n" aria-hidden="true">0${i + 1}</span><div><h3>${c.a.title}</h3><p>${c.body}</p></div></li>`).join('');
    const sw = ['#00764D', '#1F5FA8', '#B4532A', '#3E3A8C'];
    const console = `<div class="cp-con">
<div class="cp-con-top"><strong>Assistant settings</strong><span class="cp-con-name">North Beach Visitor Assistant</span></div>
<div class="cp-blk" data-b="0"><div class="cp-blk-k">Response precision</div><div class="cp-range"><span>Broader</span><input type="range" min="0" max="100" value="80" tabindex="-1" data-cp-prec><span>Stricter</span></div></div>
<div class="cp-blk" data-b="1"><div class="cp-blk-k">Tone</div><div class="cp-seg" data-cp-tone><button type="button" tabindex="-1" class="on" data-t="0">Friendly</button><button type="button" tabindex="-1" data-t="1">Formal</button><button type="button" tabindex="-1" data-t="2">Concise</button></div><div class="cp-fb"><span>If unsure</span><b>Offer to contact staff</b></div></div>
<div class="cp-blk" data-b="2"><div class="cp-blk-k">Assistants</div><div class="cp-asst" data-cp-asst>${[['North Beach', 'Beach guide · Parking rules'], ['State Parks', 'Statewide handbook · Camping'], ['City Recreation', 'Program catalog · Facilities']].map(([n, k], i) => `<button type="button" tabindex="-1" data-a="${i}"${i === 0 ? ' class="on"' : ''}><b>${n}</b><span>${k}</span></button>`).join('')}</div></div>
<div class="cp-blk" data-b="3"><div class="cp-blk-k">Appearance</div><div class="cp-sw" data-cp-sw>${sw.map((c, i) => `<button type="button" tabindex="-1" style="--c:${c}"${i === 0 ? ' class="on"' : ''} data-c="${c}"></button>`).join('')}<span class="cp-sw-k">Launcher · bottom right</span></div></div>
<div class="cp-blk" data-b="4"><div class="cp-blk-k">Preset actions</div><div class="cp-pre">${['Report a facility issue', 'Opening hours', 'Check wallet balance'].map((t) => `<span><i></i>${t}</span>`).join('')}<span class="add">+ Add action</span></div></div>
</div>`;
    const preview = `<div class="cp-prev"><div class="cp-prev-top">${av}<strong data-cp-pname>North Beach</strong></div><div class="cp-prev-log">
<div class="cp-row">${av}<div class="cp-b cp-a" data-cp-greet>Hi there! How can I help you today?</div></div>
${V('Any good places to eat near the beach?')}
<div class="cp-row">${av}<div class="cp-b cp-a" data-cp-ans>I can help with North Beach park information. For local dining, the town visitor center can help.</div></div></div>
<div class="cp-prev-chips"><span>Report a facility issue</span><span>Opening hours</span><span>Check wallet balance</span></div></div>`;
    return `<section class="sec cp-ctl g-sky" id="controls"><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${s.paras[0]}</p><p>${s.paras[1]}</p></div></div>
<div class="cp-ctl-grid" data-cpcfg><ol class="cp-caps">${caps}</ol>
<div class="cp-ctl-stage"><!--mock--><div class="cp-ctl-sticky" aria-hidden="true">${console}${preview}${chalk('Try the controls', 'l', 'chalk-ctl', { aim: '.cp-range' })}</div><!--/mock--></div></div>
<div class="cp-after">${demoBtn()}</div>
</div></section>`;
  }

  // 06 Wallet: the account lookup is the focal point. The brief's sample conversation plays;
  // when the balance is asked, a line runs from the conversation to the Yodel Wallet screen
  // and the balance counts up. No purchasing is shown.
  function wallet(s) {
    const [p0, ...rest] = s.paras;
    const ics = [I.wallet, I.pass, I.headset];
    const pts = rest.map((t, i) => `<li><span class="cp-pt-ic">${svg(ics[i] || I.check)}</span><p>${t}</p></li>`).join('');
    const chat = widget('Visitor assistant', `${A('Hi! How can I help you today?')}${V('Can you tell me my Yodel Wallet balance?')}${A(`Here’s your current wallet balance.<span class="cp-bal"><span>Yodel Wallet</span><b>$25.00</b><em>available balance</em></span>`, 'cp-bal-row')}`, { cls: 'cp-w-chat' });
    const card = `<div class="cp-wal"><div class="cp-wal-top"><strong>Yodel Wallet</strong><span class="cp-wal-lock">${svg(I.check)}Verified visitor</span></div><div class="cp-wal-bal"><span>Available balance</span><b>$<span data-count="25" data-dec="2">25.00</span></b></div><div class="cp-wal-list"><div><span>${svg(I.pass)}Annual parking pass</span><em>Active</em></div><div><span>${svg(I.pass)}Pool punch card · 6 left</span><em>Active</em></div></div><div class="cp-wal-foot">Account •••• 2207</div></div>`;
    return `<section class="sec cp-wal-sec g-mint" id="wallet"><div class="in cp-wal-grid">
<div class="cp-wal-t"><h2>${s.h2}</h2><p class="cp-lead">${p0}</p><ul class="cp-pts">${pts}</ul>${buttons([...s.btns, demo].map((b, i) => ({ ...b, a: { ...b.a, variant: i === 0 ? 'outline' : 'primary' } })).reverse())}</div>
<!--mock--><div class="cp-wal-art" aria-hidden="true" data-moment>${chat}<svg class="cp-wal-line" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 30 C 40 30, 50 8, 100 8" pathLength="1"/></svg><span class="cp-wal-k">${svg(I.link)}Account lookup</span>${card}</div><!--/mock-->
</div></section>`;
  }

  // 07 Not every issue needs a 311 ticket: the page's largest section. The three everyday
  // issues as photo-labelled notes; then the four steps scroll beside one stage, where a
  // visitor's report on the phone becomes a task in the backlog, gains an assignee and
  // comments, and is resolved (site.js, data-cpflow). It closes on the two lanes: formal
  // requests to 311 and support, everyday issues to the task backlog, in a section of its own.
  function tasks(s) {
    const [p0, p1, p2, p3, sub1, sub2, p4] = s.paras;
    const trio = sentences(p0).map((t, i) => `<li style="--i:${i}"><span class="cp-iss-ic">${svg([I.bench, I.wc, I.trash][i])}</span><p>${t}</p></li>`).join('');
    const steps = s.steps.map((st, i) => `<li class="cp-st" data-i="${i}"><span class="cp-st-n">${st.num}</span><h4>${st.h}</h4><p>${st.p}</p></li>`).join('');
    const ph = phone(`<div class="cp-ph-top">${av}<strong>Lakeside Park</strong></div><div class="cp-ph-log">
<div class="cp-ph-chips"><span class="on">Report a facility issue</span><span>Opening hours</span></div>
${V('The bench near the playground is broken. A slat is missing.')}<div class="cp-b cp-v cp-photo"><span></span>photo.jpg</div>
${A('Thanks! I’ve logged this for the parks team.')}</div>`, 'cp-flow-phone');
    const rows = [['1048', 'Broken bench', 'Playground', 'New', 'n'], ['1047', 'Restroom needs cleaning', 'Lot B', 'In progress', 'p'], ['1045', 'Overflowing trash can', 'Picnic area B', 'Resolved', 'r']];
    const app = browser(`<div class="cp-tm"><aside><strong>Tasks</strong><span class="on">Backlog <b>3</b></span><span>Assigned to me</span><span>Resolved</span></aside>
<div class="cp-tm-main"><div class="cp-tm-list">${rows.map(([n, t, w, st, c], i) => `<div class="cp-tm-row${i === 0 ? ' new' : ''}"><span class="cp-tm-id">#${n}</span><span class="cp-tm-t">${t}</span><span class="cp-tm-w">${w}</span><span class="cp-st-pill ${c}">${st}</span></div>`).join('')}</div>
<div class="cp-tm-det"><div class="cp-tm-h"><b>#1048 Broken bench</b><span class="cp-st-pill n s0">New</span><span class="cp-st-pill p s1">In progress</span><span class="cp-st-pill r s2">Resolved</span></div>
<p class="cp-tm-desc">The bench near the playground is broken. A slat is missing. <em>Reported via Chatterpillar · 1 photo</em></p>
<div class="cp-tm-meta"><span>Location<b>Playground, Lakeside Park</b></span><span class="cp-tm-as">Assignee<b><i>ML</i>Maria L. · Facilities</b></span></div>
<div class="cp-tm-com"><div class="c1"><i>ML</i><span><b>Maria L.</b>Replacement slat ordered. Bench taped off.</span></div><div class="c2"><i>ML</i><span><b>Maria L.</b>Slat replaced and bench reopened.</span></div></div>
<div class="cp-tm-tl"><span class="t0">Reported · Mon 9:12</span><span class="t1">Assigned · Mon 9:40</span><span class="t2">Resolved · Tue 14:05</span></div></div></div></div>`, 'cp-tm-shot');
    // Smaller requests, sorted: requests arrive from the assistant in the middle and travel to
    // one of two lanes, formal requests to 311 and support, everyday issues to the task
    // backlog (site.js, data-cpsort). The lanes start filled so the picture reads still.
    const feed = [['b', 'Graffiti on picnic shelter'], ['a', 'Disputed permit refund'], ['b', 'Light out in Lot C'], ['b', 'Restroom needs cleaning'], ['a', 'Accessibility complaint'], ['b', 'Fallen branch on trail'], ['a', 'Billing question on season pass'], ['b', 'Overflowing trash can']];
    const laneItem = (t, id) => `<li><span>${t}</span><em>${id}</em></li>`;
    const sorterArt = `<div class="cp-sorter" data-cpsort>
<div class="cp-sl cp-sl-a"><div class="cp-sl-top"><span class="cp-sl-ic">${svg(I.headset)}</span><div><b>311 · Customer support</b><span>Formal requests</span></div><strong data-n>14</strong></div><ul>${laneItem('Noise complaint, Pavilion 2', 'Case 00481')}${laneItem('Permit appeal', 'Case 00479')}</ul></div>
<div class="cp-sm"><span class="cp-sm-bot">${cpMark()}</span><span class="cp-sm-k">New requests</span><span class="cp-sm-track"></span><span class="cp-sm-drop" data-drop></span></div>
<div class="cp-sl cp-sl-b"><div class="cp-sl-top"><span class="cp-sl-ic">${svg(I.task)}</span><div><b>Task backlog</b><span>Everyday issues</span></div><strong data-n>37</strong></div><ul>${laneItem('Broken bench', '#1048')}${laneItem('Restroom needs cleaning', '#1047')}</ul></div>
<div hidden data-feed>${feed.map(([l, t]) => `<span data-l="${l}">${t}</span>`).join('')}</div>
</div>`;
    return `<section class="sec cp-tasks g-forest forest" id="tasks"><div class="in">
<div class="cp-tasks-head"><h2>${s.h2}</h2><ul class="cp-iss" data-moment>${trio}</ul></div>
<div class="cp-tasks-cols"><p class="cp-lead">${p1}</p><div><p>${p2}</p><p>${p3}</p></div></div>
<div class="cp-flow" data-cpflow><div class="cp-flow-t"><h3 class="cp-h3">${sub1}</h3><ol class="cp-sts">${steps}</ol></div>
<!--mock--><div class="cp-flow-stage" aria-hidden="true"><div class="cp-flow-sticky" data-s="0"><div class="cp-flow-ph">${picture('lakeside-wide', { sizes: '(max-width: 900px) 100vw, 60vw', alt: '' })}</div>${ph}${app}</div></div><!--/mock--></div>
</div></section>
<section class="sec cp-small g-paper"><div class="in">
<div class="cp-small-head"><h3 class="cp-small-h">${sub2}</h3><div><p class="cp-lead">${p4}</p>${demoBtn()}</div></div>
<!--mock--><div aria-hidden="true" class="cp-sorter-wrap">${sorterArt}</div><!--/mock-->
</div></section>`;
  }

  // 08 CRM: the three systems as a spacious row of names; choosing one (or waiting) sends the
  // escalated conversation along the line into a case in that system (site.js, data-cpcrm).
  function crm(s) {
    const [p0, p1, p2, p3] = s.paras;
    // Official marks (assets/logos, from Wikimedia Commons). Each button keeps the name as text.
    const logo = { HubSpot: ['hubspot', 106, 31], Salesforce: ['salesforce', 273, 191], ServiceNow: ['servicenow', 130, 19] };
    const img = (m, cls = '') => { const [f, w, hh] = logo[m] || []; return f ? `<img class="${cls}" src="/assets/logos/${f}.svg" width="${w}" height="${hh}" alt="" loading="lazy" decoding="async">` : ''; };
    const names = s.marks.map((m, i) => `<li><button type="button" class="cp-crm-n cp-crm-${(logo[m] || [m])[0]}" data-k="${i}" aria-pressed="${i === 0}">${img(m)}<span class="sr-only">${m}</span></button></li>`).join('');
    const sys = ['HubSpot', 'Salesforce', 'ServiceNow'];
    const ids = ['Ticket 48213', 'Case 00482', 'INC0019274'];
    const flow = `<div class="cp-esc"><div class="cp-esc-chat">${V('I need a refund for a duplicate permit charge.')}${A('That needs a member of our team. I’ve passed your request on with this conversation.')}</div>
<svg class="cp-esc-line" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 10 H100"/></svg><span class="cp-esc-pk">${svg(I.chat)}</span>
<div class="cp-esc-tk">${sys.map((n, i) => `<div class="cp-tk" data-k="${i}"><div class="cp-tk-top"><b>${img(n, 'cp-tk-logo')}${n}</b><span>${ids[i]}</span></div><dl><div><dt>Status</dt><dd><span class="cp-st-pill n">New</span></dd></div><div><dt>Channel</dt><dd>Chatterpillar</dd></div><div><dt>Subject</dt><dd>Duplicate permit charge</dd></div><div><dt>Attached</dt><dd>Conversation transcript</dd></div></dl></div>`).join('')}</div></div>`;
    return `<section class="sec cp-crm g-white" id="crm" data-cpcrm data-on="0"><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${p0}</p></div></div>
<ul class="cp-crm-row">${names}</ul>
<div class="cp-crm-grid"><ul class="cp-pts">${[p1, p2].map((t, i) => `<li><span class="cp-pt-ic">${svg([I.headset, I.link][i])}</span><p>${t}</p></li>`).join('')}</ul><!--mock--><div aria-hidden="true">${flow}</div><!--/mock--></div>
<div class="cp-mcp" data-moment><!--mock--><div class="cp-mcp-art" aria-hidden="true"><svg class="cp-mcp-lines smil" viewBox="0 0 100 100" preserveAspectRatio="none"><path id="cp-m0" d="M14 50 H33"/>${[12, 37, 63, 88].map((y, i) => `<path id="cp-m${i + 1}" d="M49 50 C 56 50, 54 ${y}, 61 ${y}"/>`).join('')}${[0, 1, 2, 3, 4].map((i) => `<circle r="1.1"><animateMotion dur="${i ? 1.8 : 1.2}s" begin="${i ? 0.9 + i * 0.25 : 0}s" repeatCount="indefinite"><mpath href="#cp-m${i}"/></animateMotion></circle>`).join('')}</svg>
<span class="cp-mcp-bot">${cpMark()}</span><span class="cp-mcp-core"><b>MCP</b><em>Model Context Protocol</em></span>
<ul class="cp-mcp-sys">${sys.map((n) => `<li>${img(n)}</li>`).join('')}<li class="more">+ Your systems</li></ul></div><!--/mock-->
<p>${p3}</p></div>
</div></section>`;
  }

  // 09 Reporting: one large dashboard leads, the four capabilities sit underneath; pointing at
  // one lights the part of the dashboard it describes (site.js, data-cprp).
  function reporting(s) {
    const [p0, p1, p2] = s.paras;
    const weeks = [12, 18, 15, 24, 21, 28, 19, 26];
    const vol = `<div class="cp-d cp-d-vol" data-p="2"><div class="cp-d-k">Tasks created · last 8 weeks</div><div class="cp-bars">${weeks.map((v, i) => `<i style="--h:${v / 28};--i:${i}"></i>`).join('')}</div></div>`;
    const res = `<div class="cp-d cp-d-res" data-p="2"><div class="cp-d-k">Resolution</div><div class="cp-donut"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="16" pathLength="100"/><circle class="v" cx="21" cy="21" r="16" pathLength="100"/></svg><b>81<small>of 96</small></b></div><span class="cp-d-s">Resolved this month</span></div>`;
    const people = [['ML', 'Maria L.', 32], ['DR', 'Devon R.', 27], ['PS', 'Priya S.', 22], ['JT', 'Jamal T.', 15]];
    const asg = `<div class="cp-d cp-d-asg" data-p="3"><div class="cp-d-k">By assignee</div>${people.map(([i, n, v]) => `<div class="cp-asg"><i>${i}</i><span>${n}</span><span class="cp-asg-bar"><b style="--w:${v / 32}"></b></span><em>${v}</em></div>`).join('')}</div>`;
    const tl = `<div class="cp-d cp-d-tl" data-p="3"><div class="cp-d-k">Activity</div>${[['14:05', 'Maria L. resolved #1048'], ['11:32', 'Devon R. commented on #1046'], ['09:40', '#1048 assigned to Maria L.'], ['09:12', 'New task #1048 from Chatterpillar']].map(([t, e]) => `<div class="cp-tl"><em>${t}</em><span>${e}</span></div>`).join('')}</div>`;
    const conv = `<div class="cp-d cp-d-conv" data-p="0"><div class="cp-d-k">Conversations <span class="cp-csv" data-p="1">${svg(I.download)}Export CSV</span></div>${[['When does the pool open?', 'Answered'], ['Can I park overnight at Lot A?', 'Answered'], ['Refund for duplicate charge', 'Routed'], ['Broken bench at playground', 'Task #1048']].map(([q, o]) => `<div class="cp-cv"><span>${q}</span><em>${o}</em></div>`).join('')}</div>`;
    const kpis = `<div class="cp-kpis">${[['Conversations', '1,284'], ['Tasks created', '96'], ['Resolved', '81'], ['Open', '15']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
    const dash = browser(`<div class="cp-dash"><div class="cp-dash-top"><strong>Reporting</strong><span class="cp-kb-sel">Lakeside Parks Assistant ▾</span><span class="cp-kb-sel">Last 30 days ▾</span></div>${kpis}<div class="cp-dash-grid">${vol}${res}${asg}${conv}${tl}</div></div>`, 'cp-dash-shot');
    const ics = [I.history, I.download, I.chart, I.people];
    const caps = s.cards.map((c, i) => `<li data-k="${i}" tabindex="0"><span class="cp-pt-ic">${svg(ics[i])}</span><h3>${c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec cp-rep g-sky" id="reporting" data-cprp><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${p0}</p><p>${p1}</p></div></div>
<!--mock--><div class="cp-dash-wrap" aria-hidden="true" data-moment>${dash}</div><!--/mock-->
<ul class="cp-rcaps">${caps}</ul>
<div class="cp-rep-foot"><p>${p2}</p>${demoBtn()}</div>
</div></section>`;
  }

  // 10 Deployment: three photographic panels with the product in them. The QR panel leads,
  // larger: a trailhead sign with a code and the standalone assistant on a phone.
  function deploy(s) {
    const [p0, p1, p2] = s.paras;
    const [web, site, dept] = s.cards;
    const qrPanel = `<article class="cp-dp cp-dp-qr"><div class="cp-dp-ph">${picture('trailhead', { sizes: '(max-width: 900px) 100vw, 58vw', alt: '' })}<!--mock--><div class="cp-dp-ui" aria-hidden="true"><div class="cp-sign"><span>Questions about this trail?</span>${qr('cp-qr')}<b>Scan to ask</b></div>${phone(`<div class="cp-ph-top">${av}<strong>Ridge Trail</strong></div><div class="cp-ph-log">${V('Is there a fee at this trailhead?')}${A('Day use is $5 per vehicle. You can pay at the kiosk or online.')}</div>`, 'cp-dp-phone')}</div><!--/mock--></div><div class="cp-dp-t"><span class="cp-dp-ic">${svg(I.qr)}</span><h3>${site.a.title}</h3><p>${site.body}</p></div></article>`;
    const webPanel = `<article class="cp-dp cp-dp-web"><div class="cp-dp-ph">${picture('lakeside-wide', { sizes: '(max-width: 900px) 100vw, 40vw', alt: '' })}<!--mock--><div class="cp-dp-ui" aria-hidden="true">${browser(`<div class="cp-site"><span class="cp-site-h"></span><span class="cp-site-l"></span><span class="cp-site-l s"></span><span class="cp-site-img"></span></div><div class="cp-launch">${A('Planning a visit? Ask me anything.')}<span class="cp-launch-b">${cpMark()}</span></div>`, 'cp-dp-br')}</div><!--/mock--></div><div class="cp-dp-t"><span class="cp-dp-ic">${svg(I.code)}</span><h3>${web.a.title}</h3><p>${web.body}</p></div></article>`;
    const deptPanel = `<article class="cp-dp cp-dp-dept"><div class="cp-dp-ph">${picture('visitor-desk', { sizes: '(max-width: 900px) 100vw, 40vw', alt: '' })}<!--mock--><div class="cp-dp-ui" aria-hidden="true"><div class="cp-depts">${['Beaches', 'State parks', 'Recreation centers'].map((t, i) => `<span style="--i:${i}">${cpMark()}${t}</span>`).join('')}</div></div><!--/mock--></div><div class="cp-dp-t"><span class="cp-dp-ic">${svg(I.map)}</span><h3>${dept.a.title}</h3><p>${dept.body}</p></div></article>`;
    return `<section class="sec cp-dep g-white" id="deployment"><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${p0}</p><p>${p1}</p></div></div>
<div class="cp-dp-grid">${qrPanel}<div class="cp-dp-side">${webPanel}${deptPanel}</div></div>
<p class="cp-noapp">${svg(I.phoneOff)}<span>${p2}</span></p>
</div></section>`;
  }

  // 11 Keep it current: the seasons' changes as a short list, the copy, and on the right the
  // loop the brief asks for: a website page is edited, the (optional) crawler syncs it, and
  // the knowledge base entry updates.
  function upkeep(s) {
    const [p0, p1, p2, p3, p4] = s.paras;
    const ch = sentences(p0).map((t, i) => `<li><span class="cp-pt-ic">${svg([I.clock, I.pass, I.repeat][i])}</span><p>${t}</p></li>`).join('');
    const art = `<div class="cp-up"><div class="cp-up-web">${browser(`<div class="cp-up-page"><span class="cp-up-crumb">parks.example.gov/hours</span><b>Lakeside Park hours</b><div class="cp-up-line">Summer: 6 AM – <span class="sw"><span class="old">9 PM</span><span class="new">8 PM</span></span><i class="cur"></i></div><div class="cp-up-line s">Winter: 7 AM – 5 PM</div></div>`, 'cp-up-br')}</div>
<span class="cp-up-sync"><i></i>${svg(I.repeat)}Web crawler · optional add-on<i></i></span>
<div class="cp-up-kb"><div class="cp-up-kb-top">${svg(I.globe)}<b>parks.example.gov/hours</b><span class="cp-up-st"><em class="a">Synced Jun 2</em><em class="b">Updated just now</em></span></div><div class="cp-up-diff"><span class="del">Summer: 6 AM – 9 PM</span><span class="add">Summer: 6 AM – 8 PM</span></div></div></div>`;
    return `<section class="sec cp-upk g-mint" id="upkeep"><div class="in cp-upk-grid">
<div class="cp-upk-t"><h2>${s.h2}</h2><ul class="cp-pts cp-pts-s">${ch}</ul><p class="cp-lead">${p1}</p><p>${p2}</p><p>${p3}</p><p>${p4}</p></div>
<!--mock--><div aria-hidden="true">${art}</div><!--/mock-->
</div></section>`;
  }

  // 12 Use cases: six large photographs, each with the question a visitor there would ask.
  function cases(s) {
    const photos = ['lakeside-trail', 'beach', 'visitor-desk', 'festival-people', 'public-pool', 'trailhead'];
    const qs = ['Are dogs allowed on the lake trail?', 'Do I need a resident pass to park?', 'How do I reserve the community hall?', 'Where do I park for the fair?', 'When is lap swim on Saturday?', 'Is there a fee at this trailhead?'];
    const items = s.cards.map((c, i) => `<li class="cp-case" id="${slugId(c.a.title)}" style="--i:${i}"><div class="cp-case-ph">${picture(photos[i], { sizes: '(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw', alt: '' })}<!--mock--><span class="cp-case-q" aria-hidden="true">${qs[i]}</span><!--/mock--></div><h3>${c.a.href ? `<a href="${c.a.href}">${c.a.title}</a>` : c.a.title}</h3><p>${c.body}</p></li>`).join('');
    return `<section class="sec cp-cases g-mint" id="use-cases"><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${s.paras[0]}</p></div></div>
<ul class="cp-case-grid" data-moment>${items}</ul>
<div class="cp-after">${demoBtn()}</div>
</div></section>`;
  }

  // 13 Implementation: four steps on one line, generous and quiet. A bracket over the first
  // three reads "With Yodel"; the fourth reads "Your team": the handover the copy promises.
  function implementation(s) {
    const steps = s.steps.map((st, i) => `<li class="cp-im" style="--i:${i}"><span class="cp-im-dot" aria-hidden="true"></span><span class="cp-im-n">${st.num}</span><h3>${st.h}</h3><p>${st.p}</p></li>`).join('');
    return `<section class="sec cp-imp g-sky" id="implementation"><div class="in">
<div class="cp-head"><h2>${s.h2}</h2><div><p class="cp-lead">${s.paras[0]}</p><p>${s.paras[1]}</p></div></div>
<div class="cp-im-wrap" data-moment><!--mock--><div class="cp-im-band" aria-hidden="true"><span class="y">With Yodel</span><span class="t">Your team</span></div><!--/mock--><span class="cp-im-line" aria-hidden="true"><i></i></span><ol class="cp-ims">${steps}</ol></div>
</div></section>`;
  }

  // 14 Outcomes: contrasting Sunwash ground, large type, four statements as rows. No numbers.
  function outcomes(s) {
    const rows = s.cards.map((c, i) => `<li style="--i:${i}"><h3>${c.a.title}</h3><p>${c.body}</p><span class="cp-oc-ar" aria-hidden="true">${svg(I.arrow)}</span></li>`).join('');
    return `<section class="sec cp-oc g-sun"><div class="in">
<div class="cp-oc-head"><h2>${s.h2}</h2><p class="cp-lead">${s.paras[0]}</p></div>
<ul class="cp-ocs" data-moment>${rows}</ul>
</div></section>`;
  }

  // 16 Closing band: deep green, large white type, a yellow primary button, and a quiet
  // conversation drifting on the right.
  function closing(s) {
    const art = `<div class="cp-end-art"><div class="cp-end-b b1">${V('Is the boat launch open?')}</div><div class="cp-end-b b2">${A('Yes, from 6 AM to 9 PM.')}</div><div class="cp-end-b b3">${V('Thanks!')}</div><div class="cp-end-b b4">${typing}</div></div>`;
    return `<section class="sec cp-end g-forest forest"><div class="in cp-end-grid"><div class="cp-end-t"><h2>${s.h2}</h2><p class="cp-lead">${s.paras[0]}</p>${paras(s.paras.slice(1))}${buttons(s.btns)}</div><!--mock--><div aria-hidden="true">${art}</div><!--/mock--></div></section>`;
  }

  // Which renderer draws each section of each of the four pages (section numbers from the briefs).
  const MAPS = {
    Chatterpillar: { '01': hero, '02': problem, '03': overview, '04': outcomes, '06': closing },
    CpKnowledge: { '01': subHero, '02': knowledge, '03': control, '04': upkeep, '06': closing },
    CpOps: { '01': subHero, '02': tasks, '03': crm, '04': wallet, '05': reporting, '07': closing },
    CpDeploy: { '01': subHero, '02': deploy, '03': cases, '04': implementation, '06': closing },
  };
  const byN = MAPS[file];
  return (s) => {
    if (byN[s.n]) return byN[s.n](s);
    if (s.faq) return faqSection(s);
    return null;
  };
}
