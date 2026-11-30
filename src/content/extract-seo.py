"""Pull per-page SEO fields from the approved content rewrite (content-rewrite.txt) into seo.json."""
import json, re, pathlib
here = pathlib.Path(__file__).parent
lines = (here / "content-rewrite.txt").read_text(encoding="utf-8").splitlines()
pages, cur = [], None
for i, l in enumerate(lines):
    m = re.match(r"PAGE (\d\d)\s+/\s+CONTENT SPECIFICATION", l)
    if m:
        cur = {"num": m.group(1), "name": lines[i + 1].strip()}
        pages.append(cur)
        continue
    if not cur:
        continue
    for key, label in [("url", "URL"), ("title", "Title tag"), ("description", "Meta description"), ("schema", "Schema")]:
        if l.startswith(label + "  ") and key not in cur:
            v = l[len(label):].strip()
            v = re.sub(r"\s+\(\d+ characters\)$", "", v)
            cur[key] = [s.strip() for s in v.split(",")] if key == "schema" else v
(here / "seo.json").write_text(json.dumps(pages, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
print(len(pages), "pages")
for p in pages: print(p["num"], p["url"], "|", p["title"], "|", p["schema"])
