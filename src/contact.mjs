// Contact page (page 25): two screens. Screen one is the introduction, the direct email
// addresses and one form card with three routes (demo, general enquiry, customer support).
// Screen two is what a demo covers, then the Yodel Portal panel for visitors.
// Interface copy for the general and support routes was asked for by the client in chat
// (2026-12-04); tools/check-copy.py lists it.

const I = {
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4m6-4v4"/>',
  chat: '<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/><path d="M8.5 9.5h7m-7 3.5h4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17v.5"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0112 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  route: '<path d="M5 19c0-4 4-4 7-7s3-7 7-7"/><circle cx="5" cy="19" r="1.6"/><circle cx="19" cy="5" r="1.6"/>',
  doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5m-5 4h5"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[k]}</svg>`;

export function makeContact({ button, esc, hubspot = {} }) {
  // Field names are HubSpot contact property names, so the same markup can post to the
  // HubSpot Forms API (see src/content/hubspot.json) or, until it is set up, to Netlify Forms.
  const input = (form, name, label, { type = 'text', ac, optional, textarea, options, rows = 3 } = {}) => {
    const id = `${form}-${name}`;
    const lab = optional ? `${label} <span class="opt">(optional)</span>` : label;
    const req = optional ? '' : ' required';
    let c;
    if (options) c = `<select id="${id}" name="${name}"><option value="">Select one</option>${options.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`;
    else if (textarea) c = `<textarea id="${id}" name="${name}" rows="${rows}"${req}></textarea>`;
    else c = `<input id="${id}" name="${name}" type="${type}"${ac ? ` autocomplete="${ac}"` : ''}${req}>`;
    return `<div class="yd-field"><label for="${id}">${lab}</label>${c}</div>`;
  };
  const names = (form) => `<div class="ct-row">${input(form, 'firstname', 'First name', { ac: 'given-name' })}${input(form, 'lastname', 'Last name', { ac: 'family-name' })}</div>`;
  const submit = (text) => button({ variant: 'primary', size: 'lg' }, text).replace('type="button" disabled data-pending-link', 'type="submit"');
  const form = (name, body, text, ok, err, note) => {
    const guid = hubspot.portalId && hubspot.forms?.[name];
    const target = guid
      ? `data-hs-portal="${esc(hubspot.portalId)}" data-hs-form="${esc(guid)}" data-hs-name="${esc(name)}"`
      : 'action="/contact?sent=1" data-netlify="true" netlify-honeypot="company_url"';
    return `<form class="form ct-form" name="${name}" method="POST" ${target} data-demo-form>` +
      `<input type="hidden" name="form-name" value="${name}"><p class="hp" aria-hidden="true"><label>Leave this empty <input name="company_url" tabindex="-1" autocomplete="off"></label></p>` +
      `${body}<div class="ct-submit">${submit(text)}<p class="form-note">${note}</p></div></form>` +
      `<p class="form-status ok" role="status" tabindex="-1" hidden>${ok}</p><p class="form-status err" role="alert" tabindex="-1" hidden>${err}</p>`;
  };

  return (sections) => {
    const S = Object.fromEntries(sections.map((s) => [s.n, s]));
    const hero = S['01'], demo = S['02'], expect = S['03'], first = S['04'], direct = S['05'], help = S['06'];
    const privacy = 'We use the information you provide to respond to your request. See our <a href="/contact">Privacy Policy</a>.';
    const ok = demo.formNotes.confirmation;
    const locOpts = demo.fields[3].match(/\(optional:\s*(.*)\)$/)[1].split(/,\s*/);
    const explore = demo.fields[4].replace(/\s*\(optional\)$/, '');

    const tabs = [
      { id: 'demo', label: demo.h2, icon: 'calendar' },
      { id: 'general', label: 'General enquiry', icon: 'chat' },
      { id: 'support', label: 'Customer support', icon: 'help' },
    ];
    const tablist = `<div class="ct-tabs" role="tablist" aria-label="Choose a reason for contacting Yodel">${tabs.map((t, i) =>
      `<button class="ct-tab" type="button" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}><span class="ct-tab-i">${icon(t.icon)}</span><span>${t.label}</span></button>`).join('')}</div>`;

    const panels = [
      { id: 'demo', h: demo.h2, body: form('demo',
        names('demo') +
        `<div class="ct-row">${input('demo', 'email', demo.fields[1], { type: 'email', ac: 'email' })}${input('demo', 'company', demo.fields[2], { ac: 'organization' })}</div>` +
        input('demo', 'location_type', 'Type of location', { optional: true, options: locOpts }) +
        input('demo', 'message', explore, { optional: true, textarea: true, rows: 2 }),
        demo.btns[0].text, ok, demo.formNotes.error, privacy) },
      { id: 'general', h: 'General enquiry', body: form('general',
        names('general') +
        `<div class="ct-row">${input('general', 'email', 'Email', { type: 'email', ac: 'email' })}${input('general', 'company', 'Organization', { optional: true, ac: 'organization' })}</div>` +
        input('general', 'message', 'Message', { textarea: true, rows: 3 }),
        'Send message', ok, "We couldn't submit your request. Please try again or email info@yodelpass.com.", privacy) },
      { id: 'support', h: 'Customer support', body:
        `<a class="ct-portal-tip" href="https://yodelportal.com"><span class="ct-tip-i">${icon('ticket')}</span><span><b>I bought a ticket or pass</b><span>Find my pass</span></span><span class="ct-tip-go" aria-hidden="true">↗</span></a>` +
        form('support',
          names('support') +
          `<div class="ct-row">${input('support', 'email', 'Email used for the purchase', { type: 'email', ac: 'email' })}${input('support', 'phone', 'Phone', { type: 'tel', ac: 'tel', optional: true })}</div>` +
          `<div class="ct-row">${input('support', 'venue_name', 'Venue name')}${input('support', 'purchase_date', 'Purchase date', { type: 'date', optional: true })}</div>` +
          input('support', 'message', 'How can we help?', { textarea: true, rows: 2 }),
          'Send to support', ok, "We couldn't submit your request. Please try again or email support@yodelpass.com.",
          'Please do not include full payment card numbers or identity documents.') },
    ].map((p, i) => `<div class="ct-panel" role="tabpanel" id="panel-${p.id}" aria-labelledby="tab-${p.id}"${i ? ' hidden' : ''}><h2 class="sr-only">${p.h}</h2>${p.body}</div>`).join('');

    const mails = direct.paras.map((p) => {
      const [label, mail] = p.split(/:\s*/);
      return `<li><a class="ct-mail" href="mailto:${mail}"><span class="ct-mail-i">${icon('mail')}</span><span class="ct-mail-t"><span>${label}:</span> <b>${mail}</b></span></a></li>`;
    }).join('');

    const screen1 = `<section class="sec hero ct-hero" data-enter><div class="in ct-grid">
<div class="ct-copy"><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p></div>
<div class="ct-direct"><h2>${direct.h2}</h2><ul class="ct-mails">${mails}</ul></div>
<div class="ct-card form-card">${tablist}${panels}<noscript><style>.ct-panel[hidden]{display:block}.ct-tabs{display:none}</style></noscript></div>
</div></section>`;

    // "A useful first conversation": the opening sentence leads; the other three become prompts.
    const [lead, ...rest] = first.paras[0].split(/(?<=\.)\s+(?=[A-Z])/);
    const prompts = rest.map((t, i) => `<li><span class="ct-pr-i">${icon(['pin', 'route', 'doc'][i])}</span><p>${t}</p></li>`).join('');
    const points = expect.paras.map((t, i) => `<li><span class="ct-n">0${i + 1}</span><p>${t}</p></li>`).join('');

    const screen2 = `<section class="sec g-paper ct-more"><div class="in">
<div class="ct-two">
<div class="ct-expect"><h2>${expect.h2}</h2><ol class="ct-points">${points}</ol></div>
<div class="ct-first"><h2>${first.h2}</h2><p class="ct-first-lead">${lead}</p><ul class="ct-prompts">${prompts}</ul></div>
</div>
<div class="ct-help forest">
<div class="ct-help-copy"><h2>${help.h2}</h2><p>${help.paras[0]}</p><div class="row">${button({ variant: 'sun', size: 'lg', href: help.btns[1].href }, help.btns[1].text)}${button({ variant: 'outline', size: 'lg', href: help.btns[0].href }, help.btns[0].text)}</div></div>
<!--mock--><div class="ct-pass" aria-hidden="true"><div class="ct-pass-top"><span class="ct-pass-logo"></span>Yodel Portal</div><div class="ct-pass-card"><span class="ct-pass-k">Annual vehicle permit</span><span class="ct-pass-plate">8KJ •••</span><span class="ct-pass-ok">${icon('check')}Valid pass</span></div><div class="ct-pass-rows"><i></i><i></i></div></div><!--/mock-->
</div>
</div></section>`;
    return screen1 + '\n' + screen2;
  };
}
