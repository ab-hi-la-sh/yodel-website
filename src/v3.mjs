// Reads the V3 content document (src/content/content-v3.txt, the text of
// Yodel_Pass_Website_Content_V3.docx) into pages and sections the build can render.
//
// Each section becomes the same shape the renderers use:
//   { n, h1 | h2, dir, cls, paras, leads, cards, steps, faq, marks, btns, scenarios, fields, formNotes }
// Words are taken exactly as written. "Direction:" lines are internal art direction: they choose
// layouts and visuals and are never published.
import fs from 'node:fs';

const enc = (s) => s.replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;');

function parseCta(line) {
  // "CTA: Book a demo → /contact; Explore the platform → /products"
  return line.replace(/^CTA:\s*/, '').split(/;\s*(?=[^;]*→)/).map((part) => {
    const [label, target] = part.split(/\s*→\s*/);
    const t = (target || '').trim();
    const href = /^(\/|https?:|mailto:)/.test(t) ? t : null; // "form submission" etc. have no address
    return { text: enc(label.trim()), href, form: /form submission/i.test(t) };
  });
}

export function readV3(file) {
  const L = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  const pages = [];
  let page = null, sec = null;
  for (const raw of L) {
    const line = raw.trim();
    const pm = line.match(/^PAGE (\d\d)\s+\/\s+CONTENT SPECIFICATION/);
    if (pm) { page = { num: pm[1], sections: [], seoDone: false }; pages.push(page); sec = null; continue; }
    if (/^Pre-publication approval register/.test(line)) { page = null; continue; }
    if (!page || !line) continue;
    const hm = line.match(/^(\d\d)\s+(.*?)\s+\[H([12])\]$/);
    if (hm) { sec = { n: hm[1], title: hm[2], level: +hm[3], dir: '', lines: [] }; page.sections.push(sec); continue; }
    if (!sec) continue; // page name and SEO fields (read from seo.json)
    if (line.startsWith('Direction:')) { sec.dir = line.slice(10).trim(); continue; }
    sec.lines.push(line);
  }
  return pages.map((p) => ({ num: p.num, sections: p.sections.map(toModel) }));
}

const ORG_NAMES = /^(Massachusetts DCR|Minnesota DNR|City of Long Beach, NY|Town of Babylon, NY|Merced Irrigation District|Sutter County, CA|Alaska DOT&PF)$/;

function toModel(sec) {
  const s = { n: sec.n, dir: sec.dir, cls: [], paras: [], leads: [], cards: [], steps: [], marks: [], btns: [], scenarios: [] };
  s.lines = sec.lines;
  if (sec.level === 1) s.h1 = enc(sec.title); else s.h2 = enc(sec.title);
  const plain = [];
  for (const line of sec.lines) {
    if (line.startsWith('CTA:')) { s.btns.push(...parseCta(line)); continue; }
    const fn = line.match(/^Form (confirmation|error):\s*(.*)$/);
    if (fn) { (s.formNotes ||= {})[fn[1]] = enc(fn[2]); continue; }
    if (line.includes(' • ')) {
      const items = line.split(' • ').map((x) => x.trim());
      if (/Name/.test(items[0]) && items.some((x) => /email/i.test(x))) { s.fields = items; continue; }
      if (items.every((x) => ORG_NAMES.test(x))) { s.marks = items.map(enc); continue; }
      if (items.every((x) => x.split(' ').length <= 5) && sec.dir && /step|workflow|sequence/i.test(sec.dir + ' ' + sec.title)) {
        s.steps = items.map((h, i) => ({ num: String(i + 1).padStart(2, '0'), h: enc(h) })); continue;
      }
      if (items.every((x) => x.split(' ').length <= 5) && /\bthree steps|workflow\b/i.test(sec.dir)) {
        s.steps = items.map((h, i) => ({ num: String(i + 1).padStart(2, '0'), h: enc(h) })); continue;
      }
      s.marks = items.map(enc); continue;
    }
    const step = line.match(/^(\d\d)\s+(\S.*?)\s{2,}(.*)$/);
    if (step) { s.steps.push({ num: step[1], h: enc(step[2]), p: enc(step[3]) }); continue; }
    const card = line.match(/^(.+?)\s{2,}(.+?)(?:\s*→\s*(\S+))?$/);
    if (card) { s.cards.push({ a: { title: enc(card[1].trim()), href: card[3] || null }, body: enc(card[2].trim()) }); continue; }
    const q = line.match(/^(.{6,200}?\?)\s+(\S.*)$/);
    if (q && !/^[A-Z][^?]{0,40}\.\s/.test(line)) { (s.faq ||= []).push({ title: q[1], body: q[2] }); continue; }
    plain.push(line);
  }
  // The hero section is labelled "Hero" in the document; its headline is the first line under
  // the direction ("use the headline below the direction, not the word Hero").
  if (sec.level === 1 && /^hero$/i.test(sec.title) && plain.length) {
    s.h1 = enc(plain.shift());
    s.paras = plain.map(enc);
    return s;
  }
  // Scenario paragraphs: every paragraph opens with a short label ending in a full stop
  // ("Staffed entrances. A vehicle that ..."). Shown as labelled panels.
  const scen = plain.map((p) => p.match(/^([A-Z][^.!?]{2,48})\.\s+(\S.*)$/));
  if (plain.length >= 2 && scen.every((m) => m && m[1].split(' ').length <= 6)) {
    s.scenarios = scen.map((m) => ({ label: enc(m[1] + "."), text: enc(m[2]) }));
  } else {
    s.paras = plain.map(enc);
  }
  return s;
}
