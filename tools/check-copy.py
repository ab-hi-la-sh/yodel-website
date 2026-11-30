"""Check the built pages against the approved content document.

Forward: every publishable line of each page spec appears on the built page.
Reverse: every text block inside <main> on the built page appears in the document.
Usage: python3 tools/check-copy.py
"""
import html, json, re, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
doc = (ROOT / "src/content/content-rewrite.txt").read_text(encoding="utf-8").splitlines()
seo = json.loads((ROOT / "src/content/seo.json").read_text(encoding="utf-8"))

def norm(s):
    s = html.unescape(s)
    for a, b in (("’", "'"), ("‘", "'"), ("“", '"'), ("”", '"'), ("–", "-"), ("—", "-")):
        s = s.replace(a, b)
    return re.sub(r"\s+", " ", re.sub(r"[^\w&'%$./-]+", " ", s.lower())).strip()

secs, cur = {}, None
for line in doc:
    m = re.match(r"PAGE (\d\d)\s+/\s+CONTENT SPECIFICATION", line)
    if m: cur = m.group(1); secs[cur] = []; continue
    if line.startswith("Pre-publication approval register"): cur = None
    if cur and line.strip(): secs[cur].append(line.strip())
docnorm = norm(" ".join(doc))
skip = re.compile(r"^(URL|Title tag|Meta description|Primary search theme|Supporting terms|Page intent|Schema|Direction:|CTA:|PAGE \d\d)")
fails = 0
for p in seo:
    f = ROOT / "dist" / ("index.html" if p["url"] == "/" else p["url"][1:] + ".html")
    page = f.read_text(encoding="utf-8")
    main = re.search(r"<main[^>]*>([\s\S]*)</main>", page).group(1)
    text = norm(re.sub(r"<[^>]+>", " ", main) + " " + " ".join(re.findall(r'alt="([^"]*)"', main)))
    units = []
    for l in secs[p["num"]][1:]:
        hm = re.match(r"^\d\d\s+(.*?)\s+\[H[12]\]$", l)
        if hm:
            if hm.group(1) != "Hero": units.append(hm.group(1))
            continue
        if skip.match(l): continue
        l = re.sub(r"^Form (confirmation|error): ", "", l)
        for part in re.split(r"\s{2,}|\s•\s|\? ", l):
            part = re.sub(r"→\s*\S+", "", part).strip()
            if len(part) > 3: units.append(part)
    missing = [u for u in units if norm(u) not in text]
    # The location list is rendered as select options, not one sentence.
    missing = [u for u in missing if not (u.startswith("Type of location (optional:") and all(norm(o) in text for o in u.split(":", 1)[1].strip(" )").split(", ")))]
    # Reverse: block-level text inside main that the document does not contain.
    blocks = re.findall(r"<(?:h1|h2|h3|p|summary|div class=\"yd-accordion-body\"|span class=\"mark\"|a|button|label|option)[^>]*>([\s\S]*?)</(?:h1|h2|h3|p|summary|div|span|a|button|label|option)>", main)
    extra = []
    for b in blocks:
        t = norm(re.sub(r"<[^>]+>", " ", b)).replace("optional", "").strip(" ()")
        # Allowed by the document's shared interface copy: "Explore [product / solution]"
        # card links; the form's select prompt and the hidden spam-trap label.
        if t.startswith("explore ") or t in ("select one", "leave this empty"): continue
        if len(t) > 3 and t not in docnorm: extra.append(t)
    status = "OK " if not missing and not extra else "FIX"
    fails += bool(missing or extra)
    print(f"{status} {p['num']} {p['url']}: {len(units) - len(missing)}/{len(units)} doc lines found, {len(extra)} extra")
    for u in missing: print("     missing:", u[:140])
    for u in extra: print("     extra:  ", u[:140])
sys.exit(1 if fails else 0)
