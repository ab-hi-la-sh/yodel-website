"""Check the built site against the SEO and linking guidance in the content document.

Per page (src/content/seo.json + the page's spec in content-v3.txt):
  - title, meta description, canonical and og:url match the brief's title, description and URL
  - exactly one H1; headings do not skip a level
  - JSON-LD carries the brief's schema types (BreadcrumbList on internal pages; Organization
    and WebSite on the home page; Article on published case studies)
  - every image has alt text and width/height; the first image on the page is not lazy-loaded
  - every CTA destination in the brief appears as a link on the page
  - links have descriptive text (no empty links, no "click here" / "read more" alone)
Site-wide:
  - every internal link (header, footer and body) resolves to a built page, asset or #anchor
  - sitemap.xml lists every page; robots and noindex state is reported
Usage: python3 tools/check-seo.py
"""
import html, json, re, pathlib, sys
# Older pages kept live but pointing their canonical at the page that replaced them (build.mjs).
SUPERSEDED = {"/areas-we-serve/fairs-and-festivals": "/ticketing/solutions/fairs-and-festivals", "/areas-we-serve/museums": "/ticketing/solutions/museums-and-attractions"}
ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
seo = json.loads((ROOT / "src/content/seo.json").read_text(encoding="utf-8"))
doc = (ROOT / "src/content/content-v3.txt").read_text(encoding="utf-8").splitlines()

specs, cur = {}, None
for line in doc:
    m = re.match(r"PAGE (\d\d)\s+/\s+CONTENT SPECIFICATION", line)
    if m: cur = m.group(1); specs[cur] = []; continue
    if line.startswith("Pre-publication approval register"): cur = None
    if cur and line.strip(): specs[cur].append(line.strip())

def file_for(url):
    url = url.split("#")[0].split("?")[0]
    if url in ("", "/"): return DIST / "index.html"
    p = DIST / url.lstrip("/")
    if p.suffix and p.exists(): return p
    if (DIST / (url.strip("/") + ".html")).exists(): return DIST / (url.strip("/") + ".html")
    if (p / "index.html").exists(): return p / "index.html"
    return None

def text(s): return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()

problems, notes = [], []
pages = {}
for p in seo:
    f = file_for(p["url"])
    if not f: problems.append(f"{p['num']} {p['url']}: page not built"); continue
    pages[p["url"]] = (p, f.read_text(encoding="utf-8"))

external = set()
for url, (p, src) in pages.items():
    tag = f"{p['num']} {url}"
    def bad(msg): problems.append(f"{tag}: {msg}")
    head = src.split("</head>")[0]
    t = re.search(r"<title>(.*?)</title>", head)
    if not t or html.unescape(t.group(1)) != p["title"]: bad(f"title is {t and t.group(1)!r}, brief says {p['title']!r}")
    d = re.search(r'<meta name="description" content="([^"]*)"', head)
    if not d or html.unescape(d.group(1)) != p["description"]: bad("meta description differs from the brief")
    c = re.search(r'<link rel="canonical" href="([^"]*)"', head)
    want = SUPERSEDED.get(p["url"], p["url"])
    if not c or not c.group(1).endswith(want if want != "/" else "/"): bad(f"canonical {c and c.group(1)}")
    og = re.search(r'<meta property="og:url" content="([^"]*)"', head)
    if c and og and og.group(1) != c.group(1): bad("og:url differs from canonical")
    # Schema
    ld = " ".join(re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', src))
    types = set(re.findall(r'"@type":"([A-Za-z]+)"', ld))
    for s in p.get("schema", []):
        if s not in types: bad(f"schema {s} missing (has {sorted(types)})")
    if url == "/" and not {"Organization", "WebSite"} <= types: bad("home needs Organization and WebSite")
    if url != "/" and "BreadcrumbList" not in types: bad("no BreadcrumbList")
    # Headings
    main = re.search(r"<main[^>]*>([\s\S]*)</main>", src)
    body = main.group(1) if main else src
    vis = re.sub(r"<!--mock-->[\s\S]*?<!--/mock-->", "", body)
    h1 = re.findall(r"<h1[\s>]", src)
    if len(h1) != 1: bad(f"{len(h1)} H1 elements")
    last = 1
    for lv in [int(x) for x in re.findall(r"<h([1-6])[\s>]", vis)]:
        if lv > last + 1: bad(f"heading jumps from h{last} to h{lv}"); break
        last = lv
    # Images
    imgs = re.findall(r"<img\b[^>]*>", body)
    for im in imgs:
        if "alt=" not in im: bad(f"image without alt: {im[:90]}")
        if "width=" not in im or "height=" not in im: bad(f"image without dimensions: {im[:90]}")
    hero = re.search(r"<section[^>]*data-enter[\s\S]*?</section>", body)
    if hero and any('loading="lazy"' in im for im in re.findall(r"<img\b[^>]*>", hero.group(0))[:1]):
        bad("hero image is lazy-loaded")
    # CTA destinations from the brief
    hrefs = re.findall(r'<a\b[^>]*href="([^"]*)"', src)
    hrefset = {h.rstrip("/") or "/" for h in hrefs} | {h.split("#")[0].rstrip("/") or "/" for h in hrefs if "#" not in h}
    for line in specs.get(p["num"], []):
        for dest in re.findall(r"→\s*(\S+)", line):
            dest = dest.rstrip(".;,")
            if not re.match(r"^(/|https?:|mailto:)", dest): continue
            if dest.rstrip("/") not in hrefset and dest not in hrefset: bad(f"brief links to {dest}, page does not")
    # Pending (disabled) destinations
    pend = re.findall(r"<button[^>]*data-pending-link[^>]*>([\s\S]*?)</button>", src)
    for x in pend: notes.append(f"{tag}: '{text(x)}' has no published destination yet (shown disabled)")
    # Link text
    for m in re.finditer(r"<a\b([^>]*)>([\s\S]*?)</a>", src):
        attrs, inner = m.group(1), m.group(2)
        label = text(inner) or (re.search(r'aria-label="([^"]*)"', attrs) or re.search(r'alt="([^"]*)"', inner) or [None, ""])[1]
        if not label and 'aria-hidden="true"' not in attrs: bad(f"link with no text: <a{attrs[:80]}>")
        elif label.lower() in ("click here", "here", "read more", "learn more", "more"): bad(f"vague link text {label!r}")
    # Every link on the page
    for h in hrefs:
        h = html.unescape(h)
        if h.startswith(("http://", "https://")):
            if "yodelpass.com" in h and "yodelportal" not in h: bad(f"absolute link to own site {h}")
            external.add(h); continue
        if h.startswith(("mailto:", "tel:")): continue
        if h.startswith("#"):
            if h != "#" and not re.search(rf'id="{re.escape(h[1:])}"', src): bad(f"anchor {h} has no target")
            continue
        target = file_for(h)
        if not target: bad(f"broken link {h}")
        elif "#" in h:
            frag = h.split("#", 1)[1]
            if frag and not re.search(rf'id="{re.escape(frag)}"', target.read_text(encoding="utf-8")): bad(f"link {h}: no #{frag} on that page")
    # Asset references
    for a in re.findall(r'(?:src|href)="(/assets/[^"?]*)', src) + [x.split()[0] for s in re.findall(r'srcset="([^"]*)"', src) for x in s.split(",")]:
        if not (DIST / a.strip().lstrip("/")).exists(): bad(f"missing asset {a.strip()}")
    # Indexing state
    if 'content="noindex' in head: pass

# Site-wide
sm = (DIST / "sitemap.xml").read_text(encoding="utf-8") if (DIST / "sitemap.xml").exists() else ""
locs = {re.sub(r"^https?://[^/]+", "", x) or "/" for x in re.findall(r"<loc>([^<]*)</loc>", sm)}
for p in seo:
    if p["url"] not in locs and p["url"] not in SUPERSEDED: problems.append(f"sitemap.xml is missing {p['url']}")
for l in locs - {p["url"] for p in seo}: problems.append(f"sitemap.xml lists {l}, which is not a page")
robots = (DIST / "robots.txt").read_text(encoding="utf-8") if (DIST / "robots.txt").exists() else ""
noindex = sum('content="noindex' in s for _, s in pages.values())
notes.append(f"staging: {noindex}/{len(pages)} pages carry noindex; robots.txt: {robots.strip().splitlines()[:2]}")
titles = {}
for _, (p, _) in pages.items():
    if p["url"] not in SUPERSEDED: titles.setdefault(p["title"], []).append(p["url"])
for t_, us in titles.items():
    if len(us) > 1: problems.append(f"duplicate title {t_!r} on {us}")

print(f"{len(pages)} pages checked; external links to test by hand:")
for e in sorted(external): print("     ", e)
for x in problems: print("FIX ", x)
for x in notes: print("NOTE", x)
sys.exit(1 if problems else 0)
