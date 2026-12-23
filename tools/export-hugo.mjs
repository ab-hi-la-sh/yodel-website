// Export the Yodel site to the Hugo project in hugo/ (client, 2026-12-11).
//
//   node build.mjs && node tools/export-hugo.mjs
//
// What it writes (everything else in hugo/ is hand-made and left alone):
//   hugo/static/            the site's assets, favicon and robots.txt, copied from dist/
//   hugo/content/_index.html, hugo/content/pages/**.html
//                           every designed page: front matter (title, description, canonical,
//                           structured data, current nav links) plus the page's finished HTML
//   hugo/content/blog/*.md  the blog articles in Markdown, from the content document
//   hugo/content/blog/_index.md   the blog index wording
//   hugo/data/blog.json     authors, topic banners, interface labels
//   hugo/data/photos.json   photograph sizes and descriptions
//   hugo/layouts/partials/nav.html, footer.html   the shared header and footer
//
// Run with --keep-blog to leave hugo/content/blog/*.md alone once editors work in Hugo.
import fs from 'node:fs';
import path from 'node:path';
import { readV3 } from '../src/v3.mjs';
import { PHOTOS, ALT } from '../src/visuals.mjs';

import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const HUGO = path.join(ROOT, 'hugo');
const keepBlog = process.argv.includes('--keep-blog');
const BLOG = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/blog.json'), 'utf8'));
const docs = Object.fromEntries(readV3(path.join(ROOT, 'src/content/content-v3.txt')).map((p) => [p.num, p]));

const write = (rel, text) => { const f = path.join(HUGO, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const yamlStr = (s) => JSON.stringify(String(s)); // JSON strings are valid YAML
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const between = (s, a, b, from = 0) => { const i = s.indexOf(a, from); if (i < 0) return null; const j = s.indexOf(b, i + a.length); return j < 0 ? null : s.slice(i + a.length, j); };

// --------------------------------------------------------------------------- static files
fs.rmSync(path.join(HUGO, 'static'), { recursive: true, force: true });
fs.cpSync(path.join(DIST, 'assets'), path.join(HUGO, 'static/assets'), { recursive: true });
for (const f of ['favicon.ico', 'robots.txt']) if (fs.existsSync(path.join(DIST, f))) fs.copyFileSync(path.join(DIST, f), path.join(HUGO, 'static', f));

// ------------------------------------------------------------------ header, footer, pages
const pages = walk(DIST).filter((f) => f.endsWith('.html'));
const isPost = (rel) => /^blog\//.test(rel);           // blog articles and /blog/page/N
const headerOf = (s) => { const a = s.indexOf('<header class="hd">'); return s.slice(a, s.indexOf('</header>', a) + 9); };
const footerOf = (s) => { const a = s.indexOf('<footer class="ft'); return s.slice(a, s.indexOf('</footer>', a) + 9); };

// The plain header: one with no link marked as the current page (a blog article's).
const plain = fs.readFileSync(pages.find((f) => /dist\/blog\/[^/]+\.html$/.test(f)), 'utf8');
const NAV = headerOf(plain);
const FOOT = footerOf(plain);
if (NAV.includes('aria-current')) throw new Error('The reference header marks a current page');
write('layouts/partials/nav.html', `{{/* The site header, exported from the original build. Edit links here. */}}\n${NAV}\n`);
write('layouts/partials/footer.html', `{{/* The site footer, exported from the original build. */}}\n${FOOT}\n`);

fs.rmSync(path.join(HUGO, 'content/pages'), { recursive: true, force: true });
const problems = [];
let designed = 0;
for (const file of pages) {
  const rel = path.relative(DIST, file);
  if (isPost(rel) || rel === 'blog.html') continue;
  const s = fs.readFileSync(file, 'utf8');
  const urlPath = rel === 'index.html' ? '/' : '/' + rel.replace(/\.html$/, '');
  const head = s.slice(0, s.indexOf('</head>'));
  const title = unesc(between(head, '<title>', '</title>'));
  const description = unesc(between(head, '<meta name="description" content="', '">'));
  const canonical = between(head, '<link rel="canonical" href="', '">');
  const jsonld = between(head, '<script type="application/ld+json">', '</script>');
  const hd = headerOf(s);
  // Links marked as the current page. When the header links to an address more than once and
  // only some of those links are marked, it is written "href@n,m" (the nth and mth are marked).
  const plainHd = hd.replace(/ aria-current="page"/g, '');
  const marks = {};
  for (const m of hd.matchAll(/href="([^"]+)"( aria-current="page")?>/g)) {
    const h = m[1]; marks[h] = marks[h] || { n: 0, on: [] }; marks[h].n++;
    if (m[2]) marks[h].on.push(marks[h].n);
  }
  const current = Object.entries(marks).filter(([, v]) => v.on.length).map(([h, v]) => (v.on.length === v.n ? h : `${h}@${v.on.join(',')}`));
  let rebuilt = NAV;
  for (const c of current) {
    const [h, list] = c.split('@');
    const on = list ? list.split(',').map(Number) : null;
    const parts = rebuilt.split(`href="${h}">`);
    rebuilt = parts[0] + parts.slice(1).map((p, i) => (!on || on.includes(i + 1) ? `href="${h}" aria-current="page">` : `href="${h}">`) + p).join('');
  }
  void plainHd;
  if (rebuilt !== hd) problems.push(`${urlPath}: header differs after marking ${current.join(', ')}`);
  if (footerOf(s) !== FOOT) problems.push(`${urlPath}: footer differs`);
  const main = between(s, '<main id="main">\n', '\n</main>') ?? between(s, '<main id="main">', '</main>');
  const fm = ['---', `title: ${yamlStr(title)}`, `seoTitle: ${yamlStr(title)}`, `description: ${yamlStr(description)}`,
    `url: ${yamlStr(urlPath === '/' ? '/' : urlPath + '.html')}`, `path: ${yamlStr(urlPath)}`, `canonical: ${yamlStr(canonical)}`];
  if (current.length) fm.push(`navCurrent: ${JSON.stringify(current)}`);
  if (jsonld) fm.push(`jsonld: ${yamlStr(jsonld)}`);
  fm.push('---');
  write(urlPath === '/' ? 'content/_index.html' : `content/pages${urlPath}.html`, fm.join('\n') + '\n' + main + '\n');
  designed++;
}
write('content/pages/_index.md', '---\n# Holds the designed pages; the folder itself is not a page.\nbuild:\n  render: never\n  list: never\n---\n');

// --------------------------------------------------------------------------- blog
const slugOf = (t) => t.toLowerCase().replace(/&amp;|&/g, 'and').replace(/<[^>]+>/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const words = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
const md = (t) => unesc(t).replace(/^(\d+)\. /, '$1\\. ').replace(/([*_`[\]<>])/g, '\\$1');

if (!keepBlog) {
  for (const f of fs.existsSync(path.join(HUGO, 'content/blog')) ? fs.readdirSync(path.join(HUGO, 'content/blog')) : []) if (f.endsWith('.md') && !f.startsWith('_')) fs.rmSync(path.join(HUGO, 'content/blog', f));
  for (const bp of BLOG.posts) {
    const secs = docs[bp.num].sections;
    const text = secs.flatMap((x) => [x.h1 || x.h2, ...x.paras, ...x.cards.map((c) => c.a.title + ' ' + c.body), ...x.marks]).join(' ');
    const out = [];
    for (const sec of secs.slice(1)) {
      out.push(`## ${md(sec.h2)}`, '');
      let inPoints = false;
      for (const raw of sec.lines) {
        const pt = raw.match(/^(.+?)\s{2,}(.+)$/);
        if (pt) { out.push(md(pt[1].trim()), `: ${md(pt[2].trim())}`, ''); inPoints = true; continue; }
        if (inPoints) { out.push(''); inPoints = false; }
        if (raw.includes(' • ')) out.push(...raw.split(' • ').map((m) => `- ${md(m.trim())}`), '');
        else out.push(md(raw), '');
      }
      if (inPoints) out.push('');
    }
    const fm = ['---', `title: ${yamlStr(unesc(secs[0].h1))}`, `description: ${yamlStr(unesc(secs[0].paras[0]))}`, `date: ${bp.date}`,
      `url: ${yamlStr(`/blog/${bp.slug}.html`)}`, `path: ${yamlStr(`/blog/${bp.slug}`)}`, `topic: ${yamlStr(bp.topic)}`, `author: ${bp.author}`,
      `photo: ${bp.photo}`, `banner: ${bp.banner}`, `readingTime: ${Math.max(1, Math.round(words(text) / 230))}`];
    if (bp.featured) fm.push('featured: true');
    fm.push('---');
    write(`content/blog/${bp.slug}.md`, fm.join('\n') + '\n\n' + out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n');
  }
}
const idx = (num) => Object.fromEntries(docs[num].sections.map((x) => [x.n, x]));
const S1 = idx('20'), S2 = idx('52');
const last = (S) => S[Object.keys(S).sort().pop()];
const close = (c) => ({ title: unesc(c.h2), text: c.paras.map(unesc), links: c.btns.map((b) => ({ text: unesc(b.text), href: b.href })) });
const blogIndex = {
  title: 'Blog', layout: 'blogindex', url: '/blog.html', path: '/blog', navCurrent: ['/blog'],
  hero: { h1: unesc(S1['01'].h1), lead: unesc(S1['01'].paras[0]) },
  listTitle: unesc((S1['03'] || S1['02']).h2), filterTitle: unesc(S1['02'].h2), topics: S1['02'].marks.map(unesc),
  more: S1['04'] ? { title: unesc(S1['04'].h2), text: S1['04'].paras.map(unesc).join(' ') } : null,
  close: close(last(S1)),
  page2: { hero: { h1: unesc(S2['01'].h1), lead: unesc(S2['01'].paras[0]) }, listTitle: unesc((S2['03'] || S2['02']).h2), close: close(last(S2)) },
};
const seo = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/content/seo.json'), 'utf8'));
const seoOf = (num) => (Array.isArray(seo) ? seo.find((x) => x.num === num) : seo[num]) || {};
const s20 = seoOf('20'), s52 = seoOf('52');
const blogHtml = fs.readFileSync(path.join(DIST, 'blog.html'), 'utf8');
const p2Html = fs.existsSync(path.join(DIST, 'blog/page/2.html')) ? fs.readFileSync(path.join(DIST, 'blog/page/2.html'), 'utf8') : '';
blogIndex.seoTitle = unesc(between(blogHtml, '<title>', '</title>'));
blogIndex.description = unesc(between(blogHtml, '<meta name="description" content="', '">'));
blogIndex.jsonld = between(blogHtml, '<script type="application/ld+json">', '</script>');
if (p2Html) {
  blogIndex.page2.description = unesc(between(p2Html, '<meta name="description" content="', '">'));
  blogIndex.page2.jsonld = between(p2Html, '<script type="application/ld+json">', '</script>');
}
void s20; void s52;
write('content/blog/_index.md', '---\n' + Object.entries(blogIndex).filter(([, v]) => v != null).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n') + '\n---\n');

// --------------------------------------------------------------------------- data
const { posts, ...blogData } = BLOG;
void posts;
write('data/blog.json', JSON.stringify(blogData, null, 2) + '\n');
write('data/photos.json', JSON.stringify({ photos: PHOTOS, alt: ALT }, null, 2) + '\n');

// Cache busting: carry the main build's asset version (a hash of the CSS and JS) into
// hugo.toml, so a deploy after a stylesheet change is never served a stale cached copy.
{
  const v = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').match(/yodel\.css\?v=([\w-]+)/)?.[1];
  const toml = path.join(HUGO, 'hugo.toml');
  if (v) fs.writeFileSync(toml, fs.readFileSync(toml, 'utf8').replace(/assetVersion = "[^"]*"/, `assetVersion = "${v}"`));
}
console.log(`Exported ${designed} designed pages and ${BLOG.posts.length} blog articles to hugo/.`);
if (problems.length) { console.log('Check:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
