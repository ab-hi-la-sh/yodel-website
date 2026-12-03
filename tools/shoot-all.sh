#!/bin/bash
# Full-page screenshots of every built page at one width (default 1440) into shots/<width>/.
W=${1:-1440}
cd "$(dirname "$0")/.."
mkdir -p "shots/$W"
for f in $(cd dist && find . -name '*.html' | sed 's|^\./||' | sort); do
  n=$(echo "$f" | sed 's|/|_|g; s|\.html$||')
  node ~/.claude/skills/design-taste-frontend/scripts/shoot.mjs --url "dist/$f" --root dist --w "$W" --out "shots/$W/$n.png" --profile .taste-skill/chrome-shoot --wait 700 --no-tiles >/dev/null 2>&1 || echo "failed $f"
done
ls "shots/$W" | wc -l
