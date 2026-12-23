// The Yodel blog (client, 2026-12-11): an index with a featured article, topic filters and
// numbered pages, and an article template with a hero image, breadcrumb, sub headline, byline
// (author with a clickable bio, date, reading time), a contents list on the left, a Yodel banner
// matched to the article's topic, the author card and related articles.
//
// Article copy comes from the content document (PAGE 43-51). Settings, authors, banners and the
// interface labels come from src/content/blog.json.

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const fmtDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${MONTHS[m - 1]} ${d}, ${y}`; };
const slugOf = (t) => t.toLowerCase().replace(/&amp;|&/g, 'and').replace(/<[^>]+>/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const words = (s) => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

export function makeBlog({ picture, button, buttons, esc, blog }) {
  const U = blog.ui;
  const author = (id) => blog.authors[id];
  const initials = (name) => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const avatar = (a, cls = '') => `<span class="bl-av ${cls}" aria-hidden="true">${initials(a.name)}</span>`;
  const meta = (p) => `<span class="bl-meta"><time datetime="${p.date}">${fmtDate(p.date)}</time><span aria-hidden="true">·</span><span>${p.mins} ${U.minRead}</span></span>`;
  const topicTag = (t) => `<span class="bl-topic">${t}</span>`;

  // An article card (the grid, the related row). The title is the link; the whole card is its hit area.
  const card = (p, { page = 1, hidden = false, h = 'h3' } = {}) => `<li class="bl-card" data-topic="${slugOf(p.topic)}" data-page="${page}"${hidden ? ' hidden' : ''}>
<div class="bl-card-img">${picture(p.photo, { sizes: '(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 400px', alt: '' })}</div>
<div class="bl-card-txt">${topicTag(p.topic)}<${h}><a href="${p.url}">${p.title}</a></${h}><p>${p.deck}</p>${meta(p)}</div></li>`;

  // ------------------------------------------------------------------------------------- index
  // Page 1 holds every card (later pages' cards hidden), so a topic filter can show all matches;
  // /blog/page/N carries the same cards for visitors without JavaScript and for search engines.
  function index(pageNo, S, posts) {
    const featured = posts.find((p) => p.featured) || posts[0];
    const rest = posts.filter((p) => p !== featured);
    const per = blog.perPage;
    const pages = Math.max(1, Math.ceil(rest.length / per));
    const pageOf = (i) => Math.floor(i / per) + 1;
    const hero = S['01'];
    const topics = (S['02'] || {}).marks || [];
    const chips = `<ul class="bl-chips" role="list"><li><a class="bl-chip" href="/blog#articles" data-topic="" aria-pressed="true">${U.allTopics}</a></li>${topics.map((t) => `<li><a class="bl-chip" href="/blog?topic=${slugOf(t)}#articles" data-topic="${slugOf(t)}" aria-pressed="false">${t}</a></li>`).join('')}</ul>`;
    const a = author(featured.author);
    const feat = pageNo === 1 ? `<article class="bl-feat">
<a class="bl-feat-img" href="${featured.url}" tabindex="-1" aria-hidden="true">${picture(featured.photo, { eager: true, sizes: '(max-width: 900px) 100vw, 60vw', alt: '' })}</a>
<div class="bl-feat-txt"><span class="bl-feat-k">${U.featured}</span>${topicTag(featured.topic)}<h2><a href="${featured.url}">${featured.title}</a></h2><p>${featured.deck}</p>
<div class="bl-byline">${avatar(a)}<span class="bl-by-name">${a.name}</span>${meta(featured)}</div>
${button({ variant: 'primary', href: featured.url }, U.readArticle)}</div></article>` : '';
    const grid = pageNo === 1
      ? [featured, ...rest].map((p) => (p === featured ? card(p, { page: 0, hidden: true }) : card(p, { page: pageOf(rest.indexOf(p)), hidden: pageOf(rest.indexOf(p)) !== 1 }))).join('')
      : rest.filter((p, i) => pageOf(i) === pageNo).map((p) => card(p, { page: pageNo })).join('');
    const pageUrl = (n) => (n === 1 ? '/blog' : `/blog/page/${n}`);
    const pager = pages > 1 ? `<nav class="bl-pager" aria-label="${U.pagination}">
${pageNo > 1 ? `<a class="bl-pg-step" href="${pageUrl(pageNo - 1)}#articles" rel="prev">${U.previous}</a>` : `<span class="bl-pg-step" aria-disabled="true">${U.previous}</span>`}
<ol>${Array.from({ length: pages }, (_, i) => i + 1).map((n) => `<li><a href="${pageUrl(n)}#articles"${n === pageNo ? ' aria-current="page"' : ''}>${n}</a></li>`).join('')}</ol>
${pageNo < pages ? `<a class="bl-pg-step" href="${pageUrl(pageNo + 1)}#articles" rel="next">${U.next}</a>` : `<span class="bl-pg-step" aria-disabled="true">${U.next}</span>`}</nav>` : '';
    const list = S['03'] || S['02'];
    const heroHtml = `<section class="bl-hero g-paper" data-enter><div class="in">
<div class="bl-hero-head"><h1>${hero.h1}</h1><p class="lead">${hero.paras[0]}</p></div>
${feat}</div></section>`;
    const listHtml = `<section class="sec g-white bl-list" id="articles" data-blog-list><div class="in">
<div class="bl-list-head"><h2>${list.h2}</h2>${S['02'] && S['02'].marks.length ? `<div class="bl-filter"><h2 class="bl-filter-h">${S['02'].h2}</h2>${chips}</div>` : ''}</div>
<ul class="bl-grid" role="list">${grid}</ul>
<p class="bl-empty" hidden data-blog-empty>${U.noResults}</p>
${pager}</div></section>`;
    const more = S['04'] ? `<section class="sec g-sun bl-more"><div class="in"><h2>${S['04'].h2}</h2><p>${S['04'].paras.join('</p><p>')}</p></div></section>` : '';
    const last = S[Object.keys(S).sort().pop()];
    const close = `<section class="sec g-forest forest bl-close"><div class="in"><h2>${last.h2}</h2>${last.paras.map((p) => `<p>${p}</p>`).join('')}${buttons(last.btns.map((b, i) => ({ a: { variant: i === 0 ? 'sun' : 'outline', size: 'lg', href: b.href }, text: b.text })))}</div></section>`;
    return heroHtml + '\n' + listHtml + '\n' + more + '\n' + close;
  }

  // ----------------------------------------------------------------------------------- article
  function article(p, sections, related) {
    const a = author(p.author);
    const B = blog.banners[p.banner];
    const body = sections.slice(1);
    const toc = body.map((s) => ({ id: slugOf(s.h2), h: s.h2 }));
    const at = Math.min(body.length - 1, Math.max(1, Math.floor(body.length / 2)));
    const banner = `<aside class="bl-ad" aria-label="${B.kicker}"><div class="bl-ad-img">${picture(B.photo, { sizes: '(max-width: 700px) 100vw, 280px', alt: '' })}</div>
<div class="bl-ad-txt"><span class="bl-ad-k"><span class="bl-ad-dot" aria-hidden="true"></span>${B.kicker}</span><p class="bl-ad-t">${B.title}</p><p>${B.text}</p>
<div class="row">${button({ variant: 'sun', href: '/contact' }, U.bookDemo)}${button({ variant: 'quiet', href: B.href }, B.link)}</div></div></aside>`;
    // A second, compact banner under the contents list (client, 2026-12-11): the same topic
    // banner as a card. Shown beside the article on wide screens only.
    const sideAd = `<aside class="bl-side-ad" aria-label="${B.kicker}"><a class="bl-side-ad-img" href="${B.href}" tabindex="-1" aria-hidden="true">${picture(B.photo, { sizes: '260px', alt: '' })}</a>
<div class="bl-side-ad-txt"><span class="bl-ad-k"><span class="bl-ad-dot" aria-hidden="true"></span>${B.kicker}</span><p class="bl-side-ad-t">${B.title}</p>${button({ variant: 'sun', href: '/contact' }, U.bookDemo)}<a class="bl-side-ad-more" href="${B.href}">${B.link}</a></div></aside>`;
    // A section is rendered line by line in the document's order: paragraphs, named points
    // ("Point  Explanation") and bullet lists ("a • b • c") as written.
    const enc = (t) => t.replace(/&(?!amp;|lt;|gt;|quot;|#)/g, '&amp;');
    const block = (s) => {
      let h = `<h2 id="${slugOf(s.h2)}">${s.h2}</h2>`;
      let points = [];
      const flush = () => { if (points.length) h += `<dl class="bl-points">${points.join('')}</dl>`; points = []; };
      for (const raw of s.lines) {
        const pt = raw.match(/^(.+?)\s{2,}(.+)$/);
        if (pt) { points.push(`<div><dt>${enc(pt[1].trim())}</dt><dd>${enc(pt[2].trim())}</dd></div>`); continue; }
        flush();
        if (raw.includes(' • ')) h += `<ul class="bl-list-ul">${raw.split(' • ').map((m) => `<li>${enc(m.trim())}</li>`).join('')}</ul>`;
        else h += `<p>${enc(raw)}</p>`;
      }
      flush();
      return h;
    };
    const prose = body.map((s, i) => block(s) + (i === at - 1 ? banner : '')).join('\n');
    const bylineBio = `<div class="bl-pop" id="author-pop" role="dialog" aria-label="${U.aboutAuthor}" hidden>${avatar(a, 'lg')}<div><p class="bl-pop-n">${a.name}</p><p class="bl-pop-r">${a.role}</p><p>${a.bio}</p><a href="#author" data-author-more>${U.moreFromAuthor}</a></div></div>`;
    return `<div class="bl-progress" aria-hidden="true"><span data-read-progress></span></div>
<section class="bl-head g-paper" data-enter><div class="in">
<nav class="bl-crumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/blog">Blog</a></li><li><span aria-current="page">${p.title}</span></li></ol></nav>
${topicTag(p.topic)}<h1>${p.title}</h1><p class="bl-sub">${p.deck}</p>
<div class="bl-byline bl-byline-lg">${avatar(a)}<span class="bl-by-who">${U.by} <button class="bl-by-btn" type="button" aria-expanded="false" aria-controls="author-pop" data-author-btn>${a.name}</button>${bylineBio}</span>${meta(p)}</div>
<figure class="bl-hero-img">${picture(p.photo, { eager: true, sizes: '(max-width: 1240px) 100vw, 1240px' })}</figure>
</div></section>
<section class="sec g-white bl-body"><div class="in bl-cols">
<aside class="bl-side"><a class="bl-side-back" href="/blog">${U.backToBlog}</a><nav class="bl-toc" aria-label="${U.contents}"><p class="bl-toc-h">${U.contents}</p><ol>${toc.map((t) => `<li><a href="#${t.id}">${t.h}</a></li>`).join('')}</ol></nav>
${sideAd}</aside>
<article class="bl-prose" data-prose>${prose}
<section class="bl-author" id="author" aria-label="${U.aboutAuthor}">${avatar(a, 'lg')}<div><p class="bl-author-k">${U.aboutAuthor}</p><p class="bl-author-n">${a.name}</p><p class="bl-author-r">${a.role}</p><p>${a.bio}</p></div></section>
</article></div></section>
<section class="sec g-paper bl-related"><div class="in"><h2>${U.keepReading}</h2><ul class="bl-grid" role="list">${related.map((r) => card(r)).join('')}</ul></div></section>`;
  }

  return { index, article, words, slugOf };
}
