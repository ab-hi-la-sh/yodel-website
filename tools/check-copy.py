"""Check the built pages against the approved content document.

Forward: every publishable line of each page spec appears on the built page.
Reverse: every text block inside <main> on the built page appears in the document.
Usage: python3 tools/check-copy.py
"""
import html, json, re, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
doc = (ROOT / "src/content/content-v3.txt").read_text(encoding="utf-8").splitlines()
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
skip = re.compile(r"^(URL|Title tag|Meta description|Primary search theme|Supporting terms|Page intent|Local navigation|Schema|Related subject matter|Direction:|CTA:|PAGE \d\d)")
fails = 0
# Blog interface, placeholder author and topic banners (src/content/blog.json, client 2026-12-11).
_blog = json.loads((ROOT / "src/content/blog.json").read_text(encoding="utf-8"))
def _strings(o):
    if isinstance(o, str): yield o
    elif isinstance(o, dict):
        for k, v in o.items():
            if k not in ("href", "photo", "_note"): yield from _strings(v)
BLOG_UI = {norm(x) for part in ("authors", "banners", "ui") for x in _strings(_blog[part])}
CONTACT_UI = {"general enquiry", "customer support", "send message", "message", "email", "organization",
    "first name", "last name", "email used for the purchase", "phone", "venue name", "purchase date", "how can we help", "send to support",
    "please do not include full payment card numbers or identity documents.",
    "we couldn't submit your request. please try again or email info yodelpass.com.",
    "we couldn't submit your request. please try again or email support yodelpass.com."}
# Sentences the client approved setting as separate, shorter points (2026-12-03).
SPLITS = {
    "Visitors can purchase without downloading an app, while your teams validate tickets or vehicle passes and manage the activity in one connected platform.":
        ["No app to download", "Validate tickets and plates on a phone", "Run it all from one platform"],
    # /pass hero, set as three pointers at the client's request (2026-12-10).
    "Collect fees online, manage eligibility and give your staff an easier way to validate access across your locations.":
        ["Collect fees online", "Manage eligibility", "Give your staff an easier way to validate access across your locations"],
    # Homepage hero lead, set as three offerings with icons and the rest of the sentence at the client's request (2026-12-11).
    "Digital ticketing, passes and access management for the places people love and the experiences that bring them together.":
        ["Digital ticketing", "Passes", "Access management", "For the places people love and the experiences that bring them together."],
}
for p in seo:
    f = ROOT / "dist" / ("index.html" if p["url"] == "/" else p["url"][1:] + ".html")
    page = f.read_text(encoding="utf-8")
    main = re.search(r"<main[^>]*>([\s\S]*)</main>", page).group(1)
    # Product-screen illustrations (decorative, aria-hidden) are not copy.
    main = re.sub(r"<!--mock-->[\s\S]*?<!--/mock-->", "", main)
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
    # A paragraph may be set as separate sentences (with headings or illustrations between):
    # each sentence must still appear word for word.
    def found(u):
        if norm(u) in text: return True
        if u in SPLITS: return all(norm(x) in text for x in SPLITS[u])
        sents = re.split(r"(?<=[.!?])\s+(?=[A-Z])", u)
        return len(sents) > 1 and all(found(x) for x in sents)
    missing = [u for u in units if not found(u)]
    # The location list is rendered as select options, not one sentence.
    missing = [u for u in missing if not (u.startswith("Type of location (optional:") and all(norm(o) in text for o in u.split(":", 1)[1].strip(" )").split(", ")))]
    # Reverse: block-level text inside main that the document does not contain.
    blocks = re.findall(r"<(?:h1|h2|h3|p|summary|div class=\"yd-accordion-body\"|span class=\"mark\"|a|button|label|option)[^>]*>([\s\S]*?)</(?:h1|h2|h3|p|summary|div|span|a|button|label|option)>", main)
    extra = []
    for b in blocks:
        raw = norm(re.sub(r"<[^>]+>", " ", b))
        t = raw.replace("optional", "").strip(" ()")
        if raw in docnorm: continue
        if raw in BLOG_UI: continue
        # Allowed by the document's shared interface copy: "Explore [product / solution]"
        # card links; the form's select prompt and the hidden spam-trap label.
        if t.startswith("explore ") or t in ("select one", "leave this empty"): continue
        # Home film closing line, approved by the client in chat (2026-11-30).
        if t == "the license plate is the pass. introducing pay by plate": continue
        # Contact page general-enquiry and support routes, asked for by the client in chat (2026-12-04).
        if p["num"] == "25" and t in CONTACT_UI: continue
        if len(t) > 3 and t not in docnorm: extra.append(t)
    status = "OK " if not missing and not extra else "FIX"
    fails += bool(missing or extra)
    print(f"{status} {p['num']} {p['url']}: {len(units) - len(missing)}/{len(units)} doc lines found, {len(extra)} extra")
    for u in missing: print("     missing:", u[:140])
    for u in extra: print("     extra:  ", u[:140])
sys.exit(1 if fails else 0)
