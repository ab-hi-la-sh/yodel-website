// Stroke icons drawn to the Yodel Design System icon rules: 24px grid, 1.75px round strokes,
// in Yodel Green on a 56px tile. Chosen by what a card is about.
const P = {
  car: '<path d="M5 16v-5l2-5h10l2 5v5M5 16h14M5 16v2.5M19 16v2.5M7.5 13h1.5m6 0h1.5"/>',
  ticket: '<path d="M4 7h16v3a2 2 0 000 4v3H4v-3a2 2 0 000-4z"/><path d="M14 7v10" stroke-dasharray="2 2"/>',
  badge: '<path d="M12 3l2.4 1.8 3 .2.9 2.9 2.2 2.1-1 2.9.4 3-2.6 1.6-1.5 2.6-3-.4L12 21l-1.8-2.3-3 .4-1.5-2.6L3 14.9l.4-3-1-2.9 2.2-2.1.9-2.9 3-.2z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M12 8v4m0 3v.5"/>',
  wallet: '<path d="M4 7a2 2 0 012-2h11v4"/><path d="M4 7v10a2 2 0 002 2h14V9H6a2 2 0 01-2-2z"/><circle cx="16" cy="14" r="1.2"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4m4 4V8m4 8v-6"/>',
  handheld: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 7h6v5H9zM10 16h4"/>',
  chat: '<path d="M5 18l-1 3 4-2h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v9"/><path d="M8.5 9.5h7m-7 3.5h4"/>',
  camera: '<rect x="3" y="7" width="18" height="12" rx="2.5"/><path d="M8.5 7l1.5-3h4l1.5 3"/><circle cx="12" cy="13" r="3.2"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M7 12h10"/>',
  card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
  printer: '<path d="M7 9V4h10v5M7 17H5a2 2 0 01-2-2v-4a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2h-2"/><path d="M7 14h10v6H7z"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.8-3.6 3.2-5.5 6-5.5s5.2 1.9 6 5.5"/><path d="M16 5a3 3 0 010 6m2 3.5c1.6.7 2.6 2.3 3 5.5"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8 3v4m8-4v4M8 14h2m4 0h2"/>',
  sliders: '<path d="M4 7h10m4 0h2M4 17h4m4 0h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  coins: '<ellipse cx="9" cy="7" rx="5" ry="2.5"/><path d="M4 7v4c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V7"/><path d="M10 15.5c.7 1.2 2.7 2 5 2 2.8 0 5-1.1 5-2.5v-4c0-1.4-2.2-2.5-5-2.5"/>',
  plug: '<path d="M9 3v5m6-5v5M7 8h10v3a5 5 0 01-10 0zM12 16v5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-1.5-4-6-4-5-1.5S12 9 12 9zm0 0c1.5-4 6-4 5-1.5S12 9 12 9z"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 018 0v3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10l1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"/>',
  waves: '<path d="M3 9c2 0 2-2 4.5-2S10 9 12 9s2-2 4.5-2S19 9 21 9M3 15c2 0 2-2 4.5-2S10 15 12 15s2-2 4.5-2S19 15 21 15"/>',
  tree: '<path d="M12 21v-5M12 3l6 8h-3l4 5H5l4-5H6z"/>',
  landmark: '<path d="M3 21h18M5 18h14M6 10v8m4-8v8m4-8v8m4-8v8M3 10h18L12 4z"/>',
  tent: '<path d="M3 20L12 4l9 16zM12 4v16M9 20l3-6 3 6"/>',
  anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8"/><path d="M4 14a8 8 0 0016 0"/><path d="M4 14l-1.5 1.5M4 14l1.5 1.5M20 14l-1.5 1.5M20 14l1.5 1.5"/>',
  mountain: '<path d="M3 19l6-10 4 6 2-3 6 7z"/><path d="M8 11l1.5 1.5L11 11"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>',
  book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16M8 7h7"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
  pin: '<path d="M12 21s-6-6.2-6-11a6 6 0 0112 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.2-1.5 2.5M12 17v.5"/>',
  parking: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M10 17V8h3.2a2.6 2.6 0 010 5.2H10"/>',
  pool: '<path d="M8 3.5V15M15 3.5V15M8 7h7M8 11h7"/><path d="M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2-1.5 4.5-1.5S19 19 21 19"/>',
  umbrella: '<path d="M4 12a8 8 0 0116 0z"/><path d="M12 12l3 8M3 20.5h18"/>',
  wheel: '<circle cx="12" cy="10" r="6.5"/><path d="M12 3.5v13M5.5 10h13M7.4 5.4l9.2 9.2m0-9.2l-9.2 9.2M8 21l4-4.5 4 4.5"/>',
  browser: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18M6 6.3h.01M8.5 6.3h.01M7 12h6M7 15.5h10"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  party: '<path d="M4 20l5-14 9 9z"/><path d="M14 4l1 2M19 6l-2 1M20 11h-2M13 9c1-2 3-3 5-3"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  building: '<path d="M4 9v10h16V9M3 7l9-4 9 4v2H3V7Zm6 5v4m6-4v4"/>',
};

// First match wins: product pages by link, then subject words in the card title.
const BY_HREF = {
  '/products/pay-by-plate': 'car', '/products/ticketing': 'ticket', '/products/discount-pass-verification': 'badge',
  '/products/parking-enforcement': 'shield', '/products/wallet': 'wallet', '/products/analytics': 'chart',
  '/products/mobile-cashier': 'handheld', '/products/chatterpillar': 'chat', '/products': 'sliders',
  '/products/chatterpillar/ai-knowledge': 'book', '/products/chatterpillar/operations': 'list', '/products/chatterpillar/deployment': 'pin',
  '/areas-we-serve/parks': 'tree', '/areas-we-serve/beaches': 'umbrella', '/areas-we-serve/parking': 'parking',
  '/areas-we-serve/fairs-and-festivals': 'wheel', '/areas-we-serve/pools': 'pool', '/areas-we-serve/museums': 'landmark', '/areas-we-serve/trails': 'mountain', '/areas-we-serve/ports': 'anchor',
  '/blog': 'book', '/resources/case-studies': 'pin', '/resources/webinars': 'video', '/support': 'help', '/contact': 'chat',
};
const BY_WORD = [
  [/camera|alpr/i, 'camera'], [/\blpr\b|plate|vehicle|parking|lots?\b|permit/i, 'car'],
  [/scan|validat/i, 'scan'], [/print/i, 'printer'], [/sell|walk-up|walk-on|payment|sales/i, 'card'],
  [/senior|veteran|resident|family|eligib|leadership|agency/i, 'users'], [/ticket|admission|bought/i, 'ticket'],
  [/timed|reservation|capacity|demand|season|daily|day-use/i, 'calendar'], [/finance|fees|rates/i, 'coins'],
  [/operation|manage/i, 'sliders'], [/\bit\b|implementation/i, 'plug'], [/donation/i, 'heart'],
  [/gift|transfer/i, 'gift'], [/non-transferable/i, 'lock'], [/beach|badge/i, 'sun'], [/pool|swim/i, 'waves'],
  [/trail|honor box/i, 'mountain'], [/park/i, 'tree'], [/museum|exhibition/i, 'landmark'],
  [/fair|festival|event|extras|activities/i, 'tent'], [/\bai\b|assistant/i, 'chat'], [/checklist|procurement/i, 'list'],
  [/single visits|packs|punch/i, 'wallet'], [/entrance|gated|staffed/i, 'building'],
];

export const iconKey = (key) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[key]}</svg>`;
export function iconFor(title, href) {
  const key = (href && BY_HREF[href.split('#')[0]]) || (BY_WORD.find(([re]) => re.test(title.replace(/&amp;/g, '&'))) || [])[1] || 'ticket';
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[key]}</svg>`;
}
