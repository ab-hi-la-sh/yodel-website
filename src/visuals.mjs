// What each page shows in its picture slots. The content document's art direction for each
// section (src/content/content-rewrite.txt, "Direction:" lines) decides the pairing.
import { phone, browser, handheld, panel, screens as s, sourcesDiagram, metricsDiagram } from './mocks.mjs';

// Photographs on disk (assets/img/<name>.webp, plus <name>-800.webp where wide enough).
// Source: "design" = Yodel Design System concept images; "stand-in" = Wikimedia Commons,
// credited in the footer when the licence asks (src/content/photo-credits.json).
export const PHOTOS = {
  'lakeside-trail': { w: 1536, h: 511, small: true, src: 'design' },
  'lakeside-wide': { w: 1536, h: 521, small: true, src: 'design' },
  'park-parking': { w: 1536, h: 598, small: true, src: 'design' },
  'beach': { w: 758, h: 499, src: 'design' },
  'boardwalk': { w: 784, h: 487, src: 'design' },
  'drive-poster': { w: 1280, h: 720, src: 'film' },
  'pbp-arrival': { w: 1280, h: 720, small: true, src: 'film' }, // film still, car badge blurred // stills from the home film (client video)
  'festival-evening': { w: 765, h: 496, src: 'design' },
  'festival-people': { w: 747, h: 487, src: 'design' },
  'entrance-station': { w: 1920, h: 937, small: true, src: 'stand-in' },
  'fair-night': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'museum-gallery': { w: 1920, h: 1440, small: true, src: 'stand-in' },
  'outdoor-pool': { w: 1920, h: 1440, small: true, src: 'stand-in' },
  'public-pool': { w: 1920, h: 934, small: true, src: 'stand-in' },
  'trailhead': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'visitor-desk': { w: 1920, h: 1249, small: true, src: 'stand-in' },
  'pe-windshield': { w: 1632, h: 1224, small: true, src: 'stand-in' },
  'pe-lot': { w: 1920, h: 1080, small: true, src: 'stand-in' },
  'port-aerial': { w: 2400, h: 1350, small: true, src: 'stand-in' },
  'port-docks': { w: 2400, h: 1610, small: true, src: 'stand-in' },
  'port-evening': { w: 2400, h: 1608, small: true, src: 'stand-in' },
  'port-golden': { w: 2400, h: 1564, small: true, src: 'stand-in' },
  'port-ramp': { w: 2400, h: 1600, small: true, src: 'stand-in' },
  'port-trailers': { w: 2400, h: 1600, small: true, src: 'stand-in' },
  'dp-beach-chairs': { w: 1920, h: 960, small: true, src: 'stand-in' },
  'mc-fee-booth': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'mc-tunnel': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'museum-hall': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'public-lido': { w: 1600, h: 1200, small: true, src: 'stand-in' },
  'race-finish': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'race-paddock': { w: 1600, h: 1067, small: true, src: 'stand-in' },
  'whittier-sound': { w: 2400, h: 833, small: true, src: 'stand-in' },
  'tunnel-view': { w: 1920, h: 1253, small: true, src: 'stand-in' },
  'tix-concert': { w: 1920, h: 1282, small: true, src: 'stand-in' },
  'tix-arena': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'tix-youth-match': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'tix-garden-party': { w: 2400, h: 1600, small: true, src: 'stand-in' },
  'tix-night-bar': { w: 2400, h: 1597, small: true, src: 'stand-in' },
  'tix-block-party': { w: 2000, h: 1334, small: true, src: 'stand-in' },
  'tix-volunteers': { w: 2400, h: 1600, small: true, src: 'stand-in' },
  'tix-fair-aerial': { w: 1920, h: 1080, small: true, src: 'stand-in' },
  'tix-live-band': { w: 2400, h: 1597, small: true, src: 'stand-in' },
  'tix-entrance': { w: 1920, h: 1280, small: true, src: 'stand-in' },
  'tix-street-dance': { w: 1920, h: 1122, small: true, src: 'stand-in' },
};

export const ALT = {
  'lakeside-trail': 'Families walking a lakeside trail in a park',
  'lakeside-wide': 'Wide view of a lakeside recreation area',
  'park-parking': 'Vehicles parked at a park entrance',
  'beach': 'Public beach on a clear day',
  'boardwalk': 'Boardwalk at a public waterfront',
  'pbp-arrival': 'A car arriving on a park road, its license plate in view',
  'drive-poster': 'A car on a forest road passing the Silverpine National Park entrance sign',
  'festival-evening': 'Festival grounds in the evening',
  'festival-people': 'Visitors at an outdoor event',
  'entrance-station': 'Staffed entrance station at a recreation site',
  'fair-night': 'Fairground with rides and stalls lit up at night',
  'museum-gallery': 'Museum gallery with exhibits in glass cases',
  'museum-hall': 'Bright museum hall with natural history displays',
  'public-lido': 'Busy outdoor public pool on a summer day',
  'race-finish': 'A thoroughbred and jockey at full gallop past the finish line at Saratoga Race Course',
  'race-paddock': 'A racehorse led through the tree-lined paddock at Saratoga Race Course',
  'tunnel-view': 'Yosemite Valley seen from Tunnel View, with El Capitan, Half Dome and Bridalveil Fall',
  'tix-concert': 'Crowd at a night concert under purple and yellow stage lights',
  'tix-arena': 'Packed arena concert with a lit stage and large screens',
  'tix-youth-match': 'Youth football match on a floodlit pitch with spectators in the stand at sunset',
  'tix-garden-party': 'A garden path lit by strings of lights on a warm evening',
  'tix-night-bar': 'A lit mobile bar under string lights at an open-air evening gathering',
  'tix-block-party': 'A crowd at a neighborhood block party in front of an outdoor stage',
  'tix-volunteers': 'Volunteers serving food to neighbors at a community block party',
  'tix-fair-aerial': 'A busy county fair midway seen from above, with striped tents, rides and crowds',
  'tix-live-band': 'A rock band playing on an outdoor stage under blue lights to a crowd of fans',
  'tix-entrance': 'Visitors walking through the entrance of an outdoor festival with white tents',
  'tix-street-dance': 'A couple dancing in the street beside a brass band',
  'whittier-sound': 'Snow-capped mountains above Prince William Sound near Whittier, Alaska',
  'outdoor-pool': 'Outdoor public swimming pool on a summer day',
  'public-pool': 'Swimmers in a public pool with water slides',
  'trailhead': 'Trail marker at a grassy trailhead',
  'pe-windshield': 'Paper slip tucked under a parked car’s windshield wiper',
  'pe-lot': 'Aerial view of a public parking lot',
  'port-aerial': 'Aerial view of a harbor marina with docks, moored boats and the waterfront town behind it',
  'port-docks': 'Sailboats and catamarans moored along the docks of a public marina',
  'port-evening': 'Sailboats moored in a marina under an evening sky',
  'port-golden': 'Masts of moored boats silhouetted against a golden sunset over a marina',
  'port-ramp': 'A pickup truck backing a boat trailer down a launch ramp beside a marina',
  'port-trailers': 'Empty boat trailers and trucks parked in a lot near a boat launch',
  'dp-beach-chairs': 'Empty lifeguard chairs on a quiet beach at dawn',
  'mc-fee-booth': 'Entrance fee booth under a canopy at a park entrance',
  'mc-tunnel': 'Toll gate at the entrance to a single-lane mountain tunnel',
  'visitor-desk': 'Information desk in a park visitor center',
};

// A slot: { photo, inset } photo with a product screen over one corner;
//         { mock, ground } a product screen on a tinted ground;
//         { photo } a photograph alone; { pair: [a, b], ground } two screens.
const stage = (photo, inset) => ({ photo, inset });
const solo = (mock, ground = 'mint') => ({ mock, ground });
const pair = (a, b, ground = 'sky') => ({ pair: [a, b], ground });

const plateV = () => phone(s.plateValid());
const plateU = () => phone(s.plateUnpaid());
const tix = (...a) => phone(s.ticket(...a));
const chat = (r) => phone(s.chat(r));

// Asset slots in the order they appear on each design page.
export const FRAMES = {
  About: [{ photo: 'lakeside-wide' }],
  Analytics: [solo(browser(s.dashboard({ rows: ['Region north', 'Lake park', 'North beach', 'Main lot'] })), 'sky'), solo(panel(metricsDiagram(), 'mk-plain'), 'paper')],
  Areas: [solo(browser(s.dashboard({ title: 'Location report', rows: ['Lake park', 'North beach', 'Trailhead lot', 'Fairgrounds'] })), 'sky')],
  Beaches: [pair(phone(s.application()), browser(s.queue())), stage('entrance-station', tix('Seasonal beach pass', 'Valid all season', 'Resident')), { photo: 'boardwalk' }],
  Blog: [{ photo: 'lakeside-wide' }],
  Chatterpillar: [stage('lakeside-trail', chat(false)), stage('visitor-desk', panel(s.enquiries(), 'mk-float')), solo(panel(sourcesDiagram(), 'mk-plain'), 'paper'), stage('trailhead', chat(true))],
  DiscountPass: [pair(phone(s.application()), browser(s.queue())), stage('visitor-desk', panel(s.notices(), 'mk-float')), { photo: 'beach' }],
  Enforcement: [stage('park-parking', plateV()), stage('entrance-station', plateU()), solo(panel(s.states(), 'mk-float'), 'sunwash'), solo(browser(s.dashboard({ title: 'Repeat plates', filter: 'Beach lot B', rows: ['••• 7730', '••• 2915', '••• 0482', '••• 6611'] })), 'sky')],
  Fairs: [stage('festival-evening', tix('Fair admission', 'Sat 14 Jun', 'Admission')), { photo: 'festival-people' }],
  Main: [stage('visitor-desk', chat(true))],
  MobileCashier: [stage('festival-evening', handheld(s.handheld())), pair(browser(s.checkout()), handheld(s.handheld()), 'mint')],
  Museums: [stage('museum-gallery', tix('Timed entry', 'Sat 14 Jun · 11:00', 'Museum admission')), pair(tix('Timed entry', 'Sat 14 Jun · 11:00', 'Museum admission'), handheld(s.handheld()), 'sunwash')],
  Parking: [solo(panel(s.settings(), 'mk-float'), 'sky'), stage('entrance-station', plateV()), { photo: 'festival-evening' }],
  Parks: [{ photo: 'visitor-desk' }, stage('entrance-station', tix('Day-use vehicle pass', 'Today', 'Vehicle')), { photo: 'trailhead' }],
  PayByPlate: [solo(panel(s.settings(), 'mk-float'), 'sky'), solo(panel(s.states(), 'mk-float'), 'sunwash')],
  Pools: [stage('public-pool', phone(s.punch())), stage('outdoor-pool', handheld(s.handheld()))],
  Products: [{ trio: [browser(s.checkout()), plateV(), browser(s.dashboard())], ground: 'mint' }],
  Resources: [{ photo: 'park-parking' }],
  Ticketing: [stage('lakeside-wide', browser(s.checkout())), pair(browser(s.checkout()), tix(), 'mint'), solo(browser(s.summary()), 'sky'), stage('fair-night', tix()), solo(browser(s.slots()), 'sunwash')],
  Trails: [stage('entrance-station', tix('Trailhead day pass', 'Today', 'Day-use fee')), stage('lakeside-wide', browser(s.dashboard({ title: 'Sites', rows: ['North trailhead', 'Lake loop', 'Ridge lot', 'Falls trail'] })))],
  Wallet: [solo(phone(s.wallet(), 'mk-phone-lg'), 'sunwash'), { trio: [phone(s.confirm()), tix(), phone(s.validated())], ground: 'mint', phones: true }],
  Webinars: [{ photo: 'lakeside-trail' }],
};

// Heroes that already carry a photograph in the design: the photograph to use (a sharper or
// closer subject where one exists) and the small product detail the direction asks for.
export const HERO = {
  About: { photo: 'boardwalk' },
  Areas: { photo: 'lakeside-wide' },
  Beaches: { photo: 'beach', inset: tix('Seasonal beach pass', 'Valid all season', 'Resident') },
  CaseStudies: { photo: 'lakeside-wide' },
  Fairs: { photo: 'fair-night', inset: tix('Fair admission', 'Sat 14 Jun', 'Admission') },
  Parking: { photo: 'park-parking', inset: plateV() },
  Parks: { photo: 'lakeside-wide', inset: tix('Day-use vehicle pass', 'Today', 'Vehicle') },
  PayByPlate: { photo: 'lakeside-trail', inset: plateV() },
  Trails: { photo: 'trailhead', inset: tix('Trailhead day pass', 'Today', 'Day-use fee') },
};

// Linked destination cards become photograph tiles.
export const AREA_PHOTO = {
  '/areas-we-serve/parks': 'lakeside-wide',
  '/areas-we-serve/beaches': 'beach',
  '/areas-we-serve/parking': 'park-parking',
  '/areas-we-serve/fairs-and-festivals': 'fair-night',
  '/areas-we-serve/pools': 'public-pool',
  '/areas-we-serve/museums': 'museum-gallery',
  '/areas-we-serve/trails': 'trailhead',
};

// Home: the Pay by Plate section gets the wide operational photograph the direction names.
export const SECTION_PHOTO = {
};
