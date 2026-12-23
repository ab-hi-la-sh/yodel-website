// Webinars (/resources/webinars), rebuilt at the client's request (2026-12-11).
// Hero with a webinar player picture, the featured session as an event card (no date or
// registration link is confirmed, so it invites visitors to register interest), the three topics
// as cards linked to the related blog articles, who the sessions are for, and a closing band.
// The past-sessions section is left out until recordings exist (content document, PAGE 22).
import { iconKey } from './icons.mjs';

export function makeWebinars({ picture, button }) {
  const mock = (h) => `<!--mock-->${h}<!--/mock-->`;
  return (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const hero = S['01'], feat = S['02'], topics = S['03'], who = S['05'], close = S['06'];
    const [title, about, status] = feat.paras;
    const tileIc = ['car', 'badge', 'umbrella'];

    const player = mock(`<div class="wb-player" aria-hidden="true">
<div class="wb-screen">${picture('visitor-desk', { eager: true, sizes: '(max-width: 900px) 100vw, 46vw', alt: '' })}<span class="wb-shade"></span>
<span class="wb-live"><i></i>Webinar</span><span class="wb-play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>
<span class="wb-cap">Visitor questions, answered from your own information</span></div>
<div class="wb-bar"><span class="wb-prog"><i></i></span><span class="wb-tiles"><b>Q&amp;A</b><b>Slides</b><b>Chat</b></span></div>
<div class="wb-q"><span class="wb-q-av">${iconKey('chat')}</span><span>How do we route facility issues to the right team?</span></div></div>`);

    return `<section class="wb-hero g-paper" data-enter><div class="in wb-hero-grid">
<div class="wb-hero-copy"><span class="wb-k">Yodel webinars</span><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p></div>
<div class="wb-hero-art">${player}</div></div></section>
<section class="sec g-white wb-feat-sec" id="featured-session"><div class="in">
<article class="wb-feat"><div class="wb-feat-txt"><h2 class="wb-feat-k">${feat.h2}</h2><h3>${title}</h3><p>${about}</p>
<p class="wb-status"><span class="wb-status-ic">${iconKey('calendar')}</span>${status}</p>
${button({ variant: 'sun', size: 'lg', href: feat.btns[0].href }, feat.btns[0].text)}</div>
<div class="wb-feat-img">${picture('trailhead', { sizes: '(max-width: 900px) 100vw, 44vw', alt: '' })}<span class="wb-feat-tag">${iconKey('chat')}</span></div></article>
</div></section>
<section class="sec g-paper wb-topics"><div class="in"><h2>${topics.h2}</h2>
<ul class="wb-topic-grid" role="list">${topics.cards.map((c, i) => `<li class="wb-topic"><span class="wb-topic-n" aria-hidden="true">0${i + 1}</span><span class="wb-topic-ic">${iconKey(tileIc[i])}</span>
<h3><a href="${c.a.href}">${c.a.title}</a></h3><p>${c.body}</p><span class="wb-topic-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></li>`).join('')}</ul></div></section>
<section class="sec g-white wb-who"><div class="in wb-who-grid"><div class="wb-who-txt"><h2>${who.h2}</h2>${who.paras.map((p) => `<p>${p}</p>`).join('')}</div>
<div class="wb-who-img">${picture('tix-volunteers', { sizes: '(max-width: 900px) 100vw, 44vw' })}</div></div></section>
<section class="sec g-forest forest wb-close"><div class="in"><h2>${close.h2}</h2>${[...close.paras, ...(close.faq || []).map((f) => `${f.title} ${f.body}`)].map((p) => `<p>${p}</p>`).join('')}
<div class="row">${button({ variant: 'sun', size: 'lg', href: close.btns[0].href }, close.btns[0].text)}</div></div></section>`;
  };
}
