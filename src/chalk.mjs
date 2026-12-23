// Chalkboard notes: a short handwritten line with a hand-drawn arrow, used as a quiet accent
// that points at something to try ("Click a place to explore"). Added to the brand by the
// client (2026-12-03). They are guidance, not page copy: wrapped in <!--mock--> and hidden
// from screen readers (the controls they point at carry their own names). The arrow draws in
// once when the note comes into view (data-moment).
//
// dir: where the arrow points from the text: 'dr' down-right, 'dl' down-left, 'r' right,
// 'l' left, 'ur' up-right, 'ul' up-left, 'd' straight down.
const ARROWS = {
  dr: { box: '0 0 110 80', d: 'M8 10 C 46 2, 80 18, 94 62', head: 'M80 55 L 95 65 L 99 48' },
  dl: { box: '0 0 110 80', d: 'M102 10 C 64 2, 30 18, 16 62', head: 'M30 55 L 15 65 L 11 48' },
  r: { box: '0 0 120 60', d: 'M6 40 C 36 12, 76 12, 108 30', head: 'M95 19 L 110 31 L 94 38' },
  l: { box: '0 0 120 60', d: 'M114 40 C 84 12, 44 12, 12 30', head: 'M25 19 L 10 31 L 26 38' },
  ur: { box: '0 0 110 80', d: 'M8 70 C 30 70, 70 60, 94 18', head: 'M80 22 L 95 16 L 98 32' },
  ul: { box: '0 0 110 80', d: 'M102 70 C 80 70, 40 60, 16 18', head: 'M30 22 L 15 16 L 12 32' },
  d: { box: '0 0 60 90', d: 'M34 6 C 18 30, 44 52, 30 80', head: 'M20 70 L 30 82 L 40 70' },
};
// aim: a selector for the control the note points at, looked up in the note's section. site.js
// moves the note so the arrow tip lands just short of the nearest match, at every width.
export function chalk(text, dir = 'dr', cls = '', { bare = false, aim = '' } = {}) {
  const a = ARROWS[dir];
  const m = bare ? ['', ''] : ['<!--mock-->', '<!--/mock-->'];
  return `${m[0]}<span class="chalk chalk-${dir} ${cls}"${aim ? ` data-aim="${aim}"` : ''} data-moment aria-hidden="true"><span class="chalk-t">${text}</span>` +
    `<svg class="chalk-arrow" viewBox="${a.box}" focusable="false"><path d="${a.d}" pathLength="1"/><path class="chalk-head" d="${a.head}" pathLength="1"/></svg></span>${m[1]}`;
}
