// Chooses a picture for a section from its art direction ("Direction:" line in the V3
// document) and the page it sits on. A section that asks for a photograph gets one of the
// page's photographs (never the same one twice on a page); a section that asks for product
// UI gets the closest product screen from src/mocks.mjs; a section that asks for both gets
// the photograph with the screen over one corner.
import { phone, browser, handheld, panel, screens as s, sourcesDiagram, metricsDiagram } from './mocks.mjs';

// Photographs that suit each page, best first.
const POOL = {
  Main: ['lakeside-trail', 'visitor-desk', 'lakeside-wide', 'entrance-station', 'park-parking', 'boardwalk'],
  Products: ['lakeside-wide', 'entrance-station', 'visitor-desk'],
  PayByPlate: ['entrance-station', 'park-parking', 'lakeside-trail'],
  Ticketing: ['lakeside-wide', 'fair-night', 'museum-gallery', 'festival-people'],
  DiscountPass: ['visitor-desk', 'beach', 'boardwalk'],
  Enforcement: ['park-parking', 'entrance-station', 'lakeside-wide'],
  Wallet: ['public-pool', 'museum-gallery', 'festival-people'],
  Analytics: ['lakeside-wide', 'visitor-desk'],
  MobileCashier: ['festival-evening', 'fair-night', 'outdoor-pool'],
  Chatterpillar: ['visitor-desk', 'trailhead', 'lakeside-trail'],
  Areas: ['lakeside-wide', 'beach', 'fair-night'],
  Parks: ['lakeside-wide', 'entrance-station', 'trailhead', 'visitor-desk', 'lakeside-trail'],
  Beaches: ['beach', 'boardwalk', 'entrance-station'],
  Parking: ['park-parking', 'entrance-station', 'festival-evening'],
  Fairs: ['fair-night', 'festival-evening', 'festival-people'],
  Pools: ['public-pool', 'outdoor-pool', 'visitor-desk'],
  Museums: ['museum-gallery', 'visitor-desk'],
  Trails: ['trailhead', 'lakeside-trail', 'lakeside-wide'],
  Resources: ['park-parking', 'lakeside-wide'],
  Blog: ['lakeside-wide'],
  CaseStudies: ['lakeside-wide', 'entrance-station'],
  Webinars: ['lakeside-trail', 'visitor-desk'],
  Support: [],
  About: ['boardwalk', 'lakeside-wide', 'visitor-desk'],
  Contact: [],
};

const BY_WORD = [
  [/staff|ranger|desk|visitor cent|office|team|human/i, ['visitor-desk']],
  [/entrance|booth|gate|arrival|toll|sign/i, ['entrance-station']],
  [/\blot\b|parking|vehicle|windshield/i, ['park-parking', 'entrance-station']],
  [/beach|boardwalk|coast/i, ['beach', 'boardwalk']],
  [/pool|swim/i, ['public-pool', 'outdoor-pool']],
  [/museum|gallery|exhibit/i, ['museum-gallery']],
  [/fair|festival|event|venue|midway/i, ['fair-night', 'festival-evening', 'festival-people']],
  [/trail|remote/i, ['trailhead']],
  [/park|landscape|destination|lake|recreation|outdoor|scenic|panoram/i, ['lakeside-wide', 'lakeside-trail']],
];

const WANTS_PHOTO = /photo|photograph|image|landscape|scene|setting|destination|panoram|wide view|wide image|large image/i;
const WANTS_UI = /screen|\bui\b|dashboard|checkout|report|queue|interface|settings|record|conversation|device|demonstration|screenshot|status|credential|diagram|application|admin/i;

// Product screens, first match wins. Each entry: [test, key, make].
const MOCKS = [
  [/diagram.*source|source.*assistant/i, 'sources', () => ({ mock: panel(sourcesDiagram(), 'mk-plain'), ground: 'paper' })],
  [/diagram|three metrics/i, 'metrics', () => ({ mock: panel(metricsDiagram(), 'mk-plain'), ground: 'paper' })],
  [/connected screens|confirmation, digital pass/i, 'trio', () => ({ trio: [phone(s.confirm()), phone(s.ticket()), phone(s.validated())], ground: 'mint', phones: true })],
  [/capacity|slot/i, 'slots', () => ({ mock: browser(s.slots()), ground: 'sunwash' })],
  [/order.summary|extras/i, 'summary', () => ({ mock: browser(s.summary()), ground: 'sky' })],
  [/queue|review screen|applicant|application/i, 'queue', () => ({ pair: [phone(s.application()), browser(s.queue())], ground: 'sky' })],
  [/notification|closure|expiry|received|resubmission/i, 'notices', () => ({ mock: panel(s.notices(), 'mk-float'), ground: 'sunwash' })],
  [/conversation|assistant|enquir|chat/i, 'chat', () => ({ mock: phone(s.chat(true)), ground: 'mint', inset: phone(s.chat(false)) })],
  [/unpaid|violation|paid\/|three ui states/i, 'states', () => ({ mock: panel(s.states(), 'mk-float'), ground: 'sunwash', inset: phone(s.plateUnpaid()) })],
  [/plate/i, 'plate', () => ({ mock: phone(s.plateValid()), ground: 'mint', inset: phone(s.plateValid()) })],
  [/settings|rules|configur|admin/i, 'settings', () => ({ mock: panel(s.settings(), 'mk-float'), ground: 'sky', inset: panel(s.settings(), 'mk-float') })],
  [/punch|multi-visit/i, 'punch', () => ({ mock: phone(s.punch()), ground: 'sunwash', inset: phone(s.punch()) })],
  [/wallet|credential|phone ui|digital pass/i, 'wallet', () => ({ mock: phone(s.wallet(), 'mk-phone-lg'), ground: 'sunwash', inset: phone(s.ticket()) })],
  [/device|handheld|clover|point of sale|front.desk|on-site sale/i, 'handheld', () => ({ mock: handheld(s.handheld()), ground: 'mint', inset: handheld(s.handheld()) })],
  [/dashboard|report|analytic|drill|revenue|location/i, 'dashboard', () => ({ mock: browser(s.dashboard()), ground: 'sky', inset: browser(s.dashboard()) })],
  [/checkout|purchase|ticket type|dates|buying|sale/i, 'checkout', () => ({ mock: browser(s.checkout()), ground: 'mint', inset: browser(s.checkout()) })],
  [/ticket|scan|validat/i, 'ticket', () => ({ mock: phone(s.ticket()), ground: 'mint', inset: phone(s.ticket()) })],
];

export function makePicker(page) {
  const usedPhotos = new Set();
  const usedMocks = new Set();
  const pool = POOL[page] || [];
  function photo(text) {
    for (const [re, list] of BY_WORD) {
      if (!re.test(text)) continue;
      const hit = list.find((p) => !usedPhotos.has(p));
      if (hit) { usedPhotos.add(hit); return hit; }
    }
    const left = pool.find((p) => !usedPhotos.has(p));
    if (left) { usedPhotos.add(left); return left; }
    return null;
  }
  function mock(text) {
    for (const [re, key, make] of MOCKS) {
      if (re.test(text) && !usedMocks.has(key)) { usedMocks.add(key); return make(); }
    }
    return null;
  }
  // dir: the section's art direction. relief: a text-only section that follows another one asks
  // for a photograph from the page's pool, so long pages alternate text and pictures.
  return function pick(dir, { hero = false, relief = false } = {}) {
    if (relief) { const ph = photo(dir || ''); return ph ? { photo: ph } : null; }
    // A composite of several interfaces (the Products hero): checkout, plate check and dashboard together.
    if (/composite/i.test(dir || '') && !usedMocks.has('composite')) { usedMocks.add('composite'); return { trio: [browser(s.checkout()), phone(s.plateValid()), browser(s.dashboard())], ground: 'mint' }; }
    if (!dir || /no large lifestyle image|no visual|text-led|quiet text|conversion band|compact cta|short cta|simple cta|accordion/i.test(dir)) return null;
    const wantsPhoto = WANTS_PHOTO.test(dir) || hero;
    const wantsUi = WANTS_UI.test(dir);
    if (!wantsPhoto && !wantsUi) return null;
    const m = wantsUi ? mock(dir) : null;
    const p = wantsPhoto ? photo(dir) : null;
    if (p && m) return m.inset ? { photo: p, inset: m.inset } : m;
    if (p) return { photo: p };
    if (m) return m;
    return null;
  };
}
