// Support (page 23), from Yodel_Support_Page_Content.pdf (client, 2026-12-05).
//
// Four sections, a help center rather than a marketing page (no logos, testimonials or demo asks):
//   1. How can we help you?  search across the page's help topics and answers, and the two routes
//   2. Visitors (#visitors)  ten Yodel Portal topics, each a link to its instructions, then the FAQ
//   3. Organizations (#organizations)  four help areas for existing customers
//   4. Still need a hand? (#contact-support)  the support form, the email address and the note
//      about destination policies
// Every word comes from the content document (read line by line from the section, so the form's
// labels and category lists stay in the document's order).

const I = {
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.9-3.8 3.6-6 7-6s6.1 2.2 7 6"/>',
  cart: '<path d="M3 4h2.5l2.2 10.5h10L20 7H6.6"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
  wallet: '<path d="M4 7a2 2 0 012-2h11v4"/><path d="M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2z"/><circle cx="16" cy="14" r="1.2"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  car: '<path d="M5 16v-5l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h1.5m6 0h1.5"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  offline: '<path d="M2.5 9a14 14 0 0119 0M5.5 12.5a9.5 9.5 0 0113 0M8.5 16a5 5 0 017 0"/><circle cx="12" cy="19" r="1"/><path d="M4 4l16 16"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.6 1.7-2.4 3.2-2.4s2.6.8 3.2 2.4M14.5 10h4m-4 3h3"/>',
  home: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M10.5 18h3"/><path d="M10 9l2-2 2 2M12 7v6"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/><path d="M10 14l1.8 1.8L15 12.5"/>',
  visitor: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  org: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-5h6v5M9 11h.01M15 11h.01"/>',
  admin: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6l2.1 2.1m0-12.8l-2.1 2.1m-8.6 8.6l-2.1 2.1"/>',
  tech: '<path d="M14.7 6.3a4 4 0 00-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 005.4-5.4l-2.5 2.5-2.5-.6-.6-2.5z"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/>',
  train: '<path d="M4 6l8-3 8 3-8 3z"/><path d="M8 7.5V12c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5V7.5M20 6v5"/><path d="M6 20c.8-2.4 3.2-3.5 6-3.5s5.2 1.1 6 3.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0112 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  clip: '<path d="M20 11.5l-7.8 7.8a5 5 0 01-7.1-7.1l8.5-8.5a3.3 3.3 0 014.7 4.7L9.8 16.9a1.7 1.7 0 01-2.4-2.4l7.4-7.4"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k]}</svg>`;
const TOPIC_ICONS = ['user', 'cart', 'wallet', 'scan', 'car', 'share', 'offline', 'id', 'home', 'doc'];
const ORG_ICONS = ['admin', 'tech', 'chart', 'train'];

// "Where can I find my purchased pass? Sign in to ..." -> question and answer, split at the
// first question mark followed by a capital (questions may contain full stops).
const qa = (line) => { const m = line.match(/^(.*?\?)\s+([A-Z].*)$/); return m && { q: m[1], a: m[2] }; };
const card = (line) => { const m = line.match(/^(.+?)\s{2,}(.+?)(?:\s*→\s*(\S+))?$/); return m && { t: m[1], b: m[2], href: m[3] || null }; };
const cta = (line) => line.replace(/^CTA:\s*/, '').split(/;\s*/).map((p) => { const [t, h] = p.split(/\s*→\s*/); return { t: t.trim(), href: (h || '').trim() }; });
const amp = (s) => s.replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;');

export function makeSupport({ button, esc, accordion, hubspot = {} }) {
  return (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const lines = (n) => S[n].lines.map(amp);

    // ------------------------------------------------------------------------------ 1. hero
    const [h1, lead, searchHint, ...heroRest] = lines('01');
    const routes = heroRest.filter((l) => !l.startsWith('CTA:')).map(card);
    const routeCta = cta(heroRest.find((l) => l.startsWith('CTA:')));
    const routeCards = routes.map((r, i) => `<li><a class="sp-route sp-route-${i ? 'org' : 'vis'}" href="${r.href}">
<span class="sp-route-i">${svg(i ? 'org' : 'visitor')}</span>
<span class="sp-route-copy"><h2>${r.t}</h2><p>${r.b}</p><span class="sp-route-go">${routeCta[i].t}${svg('arrow')}</span></span></a></li>`).join('');
    const hero = `<section class="sec sp-hero" data-enter><div class="in">
<div class="sp-hero-copy"><h1>${h1}</h1><p class="lead">${lead}</p>
<div class="sp-search" role="search" data-sp-search>
<label class="sr-only" for="sp-q">${searchHint}</label>
<span class="sp-search-i">${svg('search')}</span>
<input id="sp-q" type="search" placeholder="${searchHint}" autocomplete="off" aria-controls="sp-results" aria-describedby="sp-count">
<ul class="sp-results" id="sp-results" hidden></ul><p class="sr-only" id="sp-count" aria-live="polite"></p>
</div></div>
<ul class="sp-routes">${routeCards}</ul>
</div></section>`;

    // -------------------------------------------------------------------------- 2. visitors
    const L2 = lines('02');
    const topics = L2.filter((l) => /\s{2,}/.test(l) && !l.startsWith('CTA:')).map(card);
    const guide = cta(L2.find((l) => l.startsWith('CTA:')))[0];
    const faqHead = L2.find((l) => l.startsWith('### ')).slice(4);
    const faqs = L2.filter((l) => !l.startsWith('CTA:') && !l.startsWith('### ') && !/\s{2,}/.test(l)).map(qa).filter(Boolean);
    const intro2 = L2[0];
    const topicCards = topics.map((t, i) => `<li><a class="sp-topic" href="${t.href}" data-sp-item><span class="sp-topic-i">${svg(TOPIC_ICONS[i])}</span><span class="sp-topic-t">${t.t}</span><span class="sp-topic-b">${t.b}</span></a></li>`).join('');
    const faqHtml = accordion(faqs.map((f, i) => ({ title: f.q, body: f.a, id: `faq-${i + 1}` })));
    const visitors = `<section class="sec sp-vis" id="visitors"><div class="in">
<div class="sp-head"><div><h2>${S['02'].h2}</h2><p>${intro2}</p></div>${button({ variant: 'outline', size: 'lg', href: guide.href }, guide.t)}</div>
<ul class="sp-topics">${topicCards}</ul>
<div class="sp-faq" id="faq"><h3>${faqHead}</h3>${faqHtml}</div>
</div></section>`;

    // --------------------------------------------------------------------- 3. organizations
    const L3 = lines('03');
    const areas = L3.filter((l) => /\s{2,}/.test(l) && !l.startsWith('CTA:')).map(card);
    const orgCta = cta(L3.find((l) => l.startsWith('CTA:')))[0];
    const orgs = `<section class="sec g-forest forest sp-org" id="organizations"><div class="in sp-org-grid">
<div class="sp-org-copy"><h2>${S['03'].h2}</h2><p>${L3[0]}</p>${button({ variant: 'sun', size: 'lg', href: orgCta.href }, orgCta.t)}</div>
<ul class="sp-areas">${areas.map((a, i) => `<li class="sp-area" data-sp-item><span class="sp-area-i">${svg(ORG_ICONS[i])}</span><h3>${a.t}</h3><p>${a.b}</p></li>`).join('')}</ul>
</div></section>`;

    // --------------------------------------------------------------------------- 4. contact
    const L4 = lines('04');
    let k = 0;
    const next = () => L4[k++];
    const intro4 = next(), asLabel = next();
    const audiences = next().split(' • ');
    const labels = next().split(' • ');
    const mobileHint = next(), catPrompt = next();
    const visCats = next().split(' • '), orgCats = next().split(' • ');
    const never = next();
    const submit = cta(next())[0];
    const ok = next().replace(/^Form confirmation:\s*/, ''), err = next().replace(/^Form error:\s*/, '');
    const emailAsk = next(), email = next();
    const destHead = next().slice(4), dest1 = next(), dest2 = next();
    const [lName, lEmail, lMobile, lVenue, lOrg, lCat, lRef, lIssue, lShot] = labels;
    const opt = (t) => t.replace(/\s*\(optional\)$/, ' <span class="opt">(optional)</span>');
    const field = (id, label, control, extra = '') => `<div class="yd-field${extra}"><label for="${id}">${label}</label>${control}</div>`;
    const select = (id, name, list, aud) => `<select id="${id}" name="${name}" data-aud="${aud}"><option value="">${catPrompt}</option>${list.map((c) => `<option>${c}</option>`).join('')}</select>`;
    const formName = 'support-request';
    const guid = hubspot.portalId && hubspot.forms?.[formName];
    const target = guid
      ? `data-hs-portal="${esc(hubspot.portalId)}" data-hs-form="${esc(guid)}" data-hs-name="${formName}"`
      : 'action="/support?sent=1" data-netlify="true" netlify-honeypot="company_url" enctype="multipart/form-data"';
    const form = `<form class="form sp-form" name="${formName}" method="POST" ${target} data-demo-form data-sp-form>
<input type="hidden" name="form-name" value="${formName}"><p class="hp" aria-hidden="true"><label>Leave this empty <input name="company_url" tabindex="-1" autocomplete="off"></label></p>
<fieldset class="sp-aud"><legend>${asLabel}</legend><div class="sp-aud-opts">${audiences.map((a, i) => `<label class="sp-aud-opt"><input type="radio" name="audience" value="${i ? 'customer' : 'visitor'}"${i ? '' : ' checked'}><span>${svg(i ? 'org' : 'visitor')}${a}</span></label>`).join('')}</div></fieldset>
<div class="ct-row">${field('sp-name', lName, '<input id="sp-name" name="full_name" type="text" autocomplete="name" required>')}${field('sp-email', lEmail, '<input id="sp-email" name="email" type="email" autocomplete="email" required>')}</div>
<div class="ct-row">${field('sp-mobile', lMobile, `<input id="sp-mobile" name="mobilephone" type="tel" autocomplete="tel" aria-describedby="sp-mobile-hint"><span class="yd-hint" id="sp-mobile-hint">${mobileHint}</span>`)}
${field('sp-venue', lVenue, '<input id="sp-venue" name="venue_name" type="text" data-aud="visitor">', ' sp-for-visitor')}${field('sp-org', lOrg, '<input id="sp-org" name="company" type="text" autocomplete="organization" data-aud="customer">', ' sp-for-customer')}</div>
<div class="ct-row">${field('sp-cat-v', lCat, select('sp-cat-v', 'support_category', visCats, 'visitor'), ' sp-for-visitor')}${field('sp-cat-c', lCat, select('sp-cat-c', 'support_category', orgCats, 'customer'), ' sp-for-customer')}${field('sp-ref', opt(lRef), '<input id="sp-ref" name="order_reference" type="text">')}</div>
${field('sp-issue', lIssue, '<textarea id="sp-issue" name="message" rows="4" required></textarea>')}
${field('sp-shot', opt(lShot), `<span class="sp-file">${svg('clip')}<input id="sp-shot" name="screenshot" type="file" accept="image/*"></span>`)}
<p class="sp-never">${svg('lock')}<span>${never}</span></p>
<div class="ct-submit">${button({ variant: 'primary', size: 'lg' }, submit.t).replace('type="button" disabled data-pending-link', 'type="submit"')}</div>
</form><p class="form-status ok" role="status" tabindex="-1" hidden>${ok}</p><p class="form-status err" role="alert" tabindex="-1" hidden>${err}</p>`;
    const contact = `<section class="sec g-paper sp-contact" id="contact-support"><div class="in sp-contact-grid">
<div class="sp-contact-side"><h2>${S['04'].h2}</h2><p class="lead">${intro4}</p>
<a class="sp-mail" href="mailto:${email}"><span class="sp-mail-i">${svg('mail')}</span><span><span class="sp-mail-k">${emailAsk}</span><b>${email}</b></span></a>
<div class="sp-dest"><span class="sp-dest-i">${svg('pin')}</span><h3>${destHead}</h3><p>${dest1}</p><p>${dest2}</p></div>
</div>
<div class="sp-form-card form-card">${form}</div>
</div></section>`;

    return [hero, visitors, orgs, contact].join('\n');
  };
}
