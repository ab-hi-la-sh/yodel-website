// Yodel site behaviour: header menus, mobile navigation and the demo form.
(function () {
  var header = document.querySelector('.hd');
  if (header) {
    var items = Array.prototype.slice.call(header.querySelectorAll('.nav-item.has-menu'));
    var desktop = window.matchMedia('(min-width: 1101px)');

    function setOpen(item, open) {
      item.classList.toggle('open', open);
      var t = item.querySelector('.nav-toggle');
      if (t) t.setAttribute('aria-expanded', String(open));
    }
    function closeAll(except) {
      items.forEach(function (i) { if (i !== except) setOpen(i, false); });
    }

    items.forEach(function (item) {
      var toggle = item.querySelector('.nav-toggle');
      // Desktop: open on hover, close shortly after the pointer leaves. A click right after a
      // hover-open keeps the menu open instead of toggling it shut.
      var timer, hoverOpened = false;
      toggle.addEventListener('click', function () {
        var open = hoverOpened ? true : !item.classList.contains('open');
        hoverOpened = false;
        closeAll(item);
        setOpen(item, open);
      });
      item.addEventListener('mouseenter', function () {
        if (!desktop.matches) return;
        clearTimeout(timer);
        if (!item.classList.contains('open')) hoverOpened = true;
        closeAll(item); setOpen(item, true);
      });
      item.addEventListener('mouseleave', function () {
        if (!desktop.matches) return;
        timer = setTimeout(function () { hoverOpened = false; setOpen(item, false); }, 140);
      });
      item.addEventListener('focusout', function (e) {
        if (desktop.matches && !item.contains(e.relatedTarget)) setOpen(item, false);
      });
    });

    var menuBtn = header.querySelector('.menu-btn');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var open = !header.classList.contains('nav-open');
        header.classList.toggle('nav-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var openItem = items.filter(function (i) { return i.classList.contains('open'); })[0];
      if (openItem) { setOpen(openItem, false); openItem.querySelector('.nav-toggle').focus(); return; }
      if (header.classList.contains('nav-open')) {
        header.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) closeAll();
    });
    desktop.addEventListener('change', function () {
      closeAll();
      header.classList.remove('nav-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    });
  }

  // Demo form: Netlify Forms, sent in place so the confirmation shows on the page.
  var form = document.querySelector('form[data-demo-form]');
  if (form) {
    var ok = form.parentNode.querySelector('.form-status.ok');
    var err = form.parentNode.querySelector('.form-status.err');
    form.addEventListener('submit', function (e) {
      if (!form.checkValidity()) return; // let the browser show field messages
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      ok.hidden = true; err.hidden = true;
      fetch(form.getAttribute('action') || '/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        form.reset(); form.hidden = true; ok.hidden = false; ok.focus();
      }).catch(function () {
        err.hidden = false; err.focus();
      }).then(function () { btn.disabled = false; });
    });
  }
})();

// The steps route draws in once when its section comes into view (fully drawn without JS
// or with reduced motion: see site.css).
(function () {
  var moments = document.querySelectorAll('[data-moment]');
  if (!moments.length || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    });
  }, { threshold: 0.35 });
  moments.forEach(function (m) { io.observe(m); });
})();

// The floating header firms up its glass once the page scrolls.
(function () {
  var hd = document.querySelector('.hd');
  if (!hd) return;
  var on = false;
  function check() { var s = window.scrollY > 8; if (s !== on) { on = s; hd.classList.toggle('scrolled', s); } }
  window.addEventListener('scroll', check, { passive: true });
  check();
})();

// Home: the driving hero. Scroll position (0..1 through the tall section) picks the frame
// drawn on the canvas and sets --p for the copy and plate-check timing in site.css.
(function () {
  var sec = document.querySelector('[data-drive]');
  if (!sec) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save = navigator.connection && navigator.connection.saveData;
  if (reduce || save || !window.requestAnimationFrame) return;
  var canvas = sec.querySelector('canvas');
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  sec.classList.add('is-live');
  // The film shows the Pay by Plate title, so the next section drops its visible copy of it.
  document.documentElement.classList.add('drive-live');
  var N = +sec.getAttribute('data-frames');
  var base = window.matchMedia('(max-width: 900px)').matches ? sec.getAttribute('data-m') : sec.getAttribute('data-d');
  var imgs = new Array(N), cur = -1, END = 0.8;
  function src(i) { return base + 'f' + ('00' + i).slice(-3) + '.webp'; }
  function ok(im) { return im && im.complete && im.naturalWidth; }
  function draw(i) {
    var j = i;
    while (j > 0 && !ok(imgs[j])) j--;
    var im = imgs[j];
    if (!ok(im)) return;
    var cw = canvas.width, ch = canvas.height;
    var cover = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    // On tall screens cover-fit would crop the plate in the last frames, so the fit eases
    // from full-bleed to full-width over the closing part of the film.
    var fitW = cw / im.naturalWidth;
    var k = Math.min(1, Math.max(0, (j / (N - 1) - 0.62) / 0.22));
    var s = cover + (fitW - cover) * k;
    ctx.fillStyle = '#073D2B';
    ctx.fillRect(0, 0, cw, ch);
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function progress() {
    var total = sec.offsetHeight - window.innerHeight;
    return total > 0 ? Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / total)) : 0;
  }
  function render(force) {
    var p = progress();
    sec.style.setProperty('--p', p.toFixed(4));
    sec.classList.toggle('copy-out', p > 0.27);
    var f = Math.round(Math.min(1, p / END) * (N - 1));
    if (force || f !== cur) { cur = f; draw(f); }
  }
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    render(true);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; render(false); });
  }, { passive: true });
  window.addEventListener('resize', size);
  function load(i, done) {
    var im = new Image();
    im.decoding = 'async';
    im.onload = function () { if (done) done(); else if (Math.abs(i - cur) < 2) render(true); };
    im.src = src(i);
    imgs[i] = im;
  }
  // The first frame shows at once; the rest wait until the page has loaded and the visitor
  // scrolls (or after a short idle pause), so they never compete with the first view.
  var started = false;
  function loadRest() {
    if (started) return;
    started = true;
    var k = 1;
    (function next() {
      for (var b = 0; b < 6 && k < N; b++) load(k++);
      if (k < N) setTimeout(next, 40);
    })();
  }
  load(0, function () { sec.classList.add('ready'); size(); });
  function arm() {
    window.addEventListener('scroll', loadRest, { once: true, passive: true });
    setTimeout(loadRest, 2500);
  }
  if (document.readyState === 'complete') arm(); else window.addEventListener('load', arm);
  render(false);
})();

// Home product deck: one ticket card open at a time. Pointing at a folded card (after a short
// pause, so passing over does not flicker), clicking or tapping it, or pressing Enter on its
// button opens it. Pointer and click open with motion; the keyboard opens instantly.
(function () {
  var sec = document.querySelector('[data-deck]');
  if (!sec) return;
  var deck = sec.querySelector('.deck');
  var cards = Array.prototype.slice.call(deck.querySelectorAll('.deck-card'));
  var stacked = window.matchMedia('(max-width: 900px)');
  var cur = 0, timer;
  function measure() {
    var cs = getComputedStyle(deck);
    var strip = parseFloat(cs.getPropertyValue('--strip')) || 92, gap = parseFloat(cs.getPropertyValue('--gap')) || 12;
    deck.style.setProperty('--open-w', Math.max(320, deck.clientWidth - (cards.length - 1) * (strip + gap)) + 'px');
    deck.style.setProperty('--deck-h', deck.clientHeight + 'px');
  }
  function open(i, instant) {
    if (i === cur) return;
    deck.classList.toggle('kbd', !!instant);
    var a = cards[cur], b = cards[i];
    a.classList.remove('is-open'); a.querySelector('.deck-toggle').setAttribute('aria-expanded', 'false');
    b.classList.add('is-open'); b.querySelector('.deck-toggle').setAttribute('aria-expanded', 'true');
    cur = i;
  }
  cards.forEach(function (card, i) {
    var btn = card.querySelector('.deck-toggle');
    card.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse' || stacked.matches) return;
      clearTimeout(timer);
      timer = setTimeout(function () { open(i, false); }, 110);
    });
    card.addEventListener('pointerleave', function () { clearTimeout(timer); });
    card.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      open(i, e.detail === 0);
    });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') deck.classList.add('kbd'); });
  });
  measure();
  window.addEventListener('resize', measure);
})();

// Home sections after the deck (src/home.mjs). Each one reads completely without this script.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var all = function (root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
  function choose(list, i, cls, attr) {
    list.forEach(function (el, j) {
      if (cls) el.classList.toggle(cls, j === i);
      if (attr) el.setAttribute(attr, String(j === i));
    });
  }

  // 03 One platform: a pass travels the route once (purchase, validation, administration);
  // afterwards pointing at a point lights its screen.
  all(document, '[data-pf]').forEach(function (sec) {
    var cols = all(sec, '.pf-col');
    var token = sec.querySelector('.pf-token');
    var route = sec.querySelector('.pf-route');
    var running = false;
    function light(i) {
      sec.classList.add('pf-live');
      choose(cols, i, 'on');
      var dev = cols[i].querySelector('.pf-dev');
      if (token && dev) token.style.setProperty('--tx', (cols[i].offsetLeft + dev.offsetWidth / 2 - 22) + 'px');
    }
    function rest() { sec.classList.remove('pf-live'); cols.forEach(function (c) { c.classList.remove('on'); }); }
    cols.forEach(function (c, i) {
      c.addEventListener('mouseenter', function () { if (!running) light(i); });
      c.addEventListener('mouseleave', function () { if (!running) rest(); });
    });
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      running = true;
      light(0);
      requestAnimationFrame(function () { sec.classList.add('pf-go'); });
      setTimeout(function () { light(1); }, 1300);
      setTimeout(function () { light(2); }, 2600);
      setTimeout(function () { sec.classList.add('pf-done'); running = false; rest(); }, 4000);
    }, { threshold: 0.45 });
    io.observe(route || sec);
  });

  // 07 Operating model: each place shows its photograph and the rules it would be set up with.
  all(document, '[data-om]').forEach(function (sec) {
    var btns = all(sec, '.om-place'), pics = all(sec, '.om-pic'), cards = all(sec, '.om-card');
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { choose(btns, i, null, 'aria-pressed'); choose(pics, i, 'on'); choose(cards, i, 'on'); });
    });
  });

  // 08 Chatterpillar: an example question gets its answer, or is routed to the park team.
  all(document, '[data-chat]').forEach(function (sec) {
    var log = sec.querySelector('.ch-log'), asks = all(sec, '.ch-ask'), timer;
    function p(cls, text) { var el = document.createElement('p'); el.className = cls; el.textContent = text; return el; }
    asks.forEach(function (b, i) {
      b.addEventListener('click', function () {
        clearTimeout(timer);
        choose(asks, i, null, 'aria-pressed');
        log.textContent = '';
        log.appendChild(p('me', b.textContent));
        var answer = function () {
          var t = log.querySelector('.typing'); if (t) t.remove();
          log.appendChild(p('bot' + (b.hasAttribute('data-routed') ? ' routed' : ''), b.getAttribute('data-a')));
          if (b.hasAttribute('data-routed')) {
            var s = document.createElement('span');
            s.className = 'yd-status yd-status-pending ch-route';
            s.innerHTML = '<span class="yd-status-dot"></span>Sent to park team';
            log.appendChild(s);
          }
        };
        if (reduce) return answer();
        var typing = document.createElement('p'); typing.className = 'bot typing'; typing.setAttribute('aria-hidden', 'true');
        typing.innerHTML = '<i></i><i></i><i></i>';
        log.appendChild(typing);
        timer = setTimeout(answer, 700);
      });
    });
  });

  // 09 Less work: the switch turns the task list from a physical permit to a digital pass.
  all(document, '[data-lw]').forEach(function (sec) {
    sec.classList.add('lw-live');
    var btns = all(sec, '.lw-switch button');
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { choose(btns, i, null, 'aria-pressed'); sec.setAttribute('data-mode', b.getAttribute('data-mode')); });
    });
    // Pointing at a column (desktop) shows that column's state too.
    var fine = window.matchMedia('(hover: hover) and (min-width: 901px)');
    all(sec, '.lw-col').forEach(function (col, i) {
      col.addEventListener('mouseenter', function () { if (fine.matches && btns[i]) btns[i].click(); });
    });
  });

  // 06 Places map: a pin opens its place's card beside it; the card's close button, Escape
  // or a click elsewhere on the map closes it.
  all(document, '[data-places]').forEach(function (sec) {
    var pins = all(sec, '.pm-pin');
    function close(pin, refocus) {
      pin.classList.remove('open');
      var b = pin.querySelector('.pm-btn'); b.setAttribute('aria-expanded', 'false');
      if (refocus) b.focus();
    }
    function open(pin) {
      pins.forEach(function (p) { if (p !== pin) close(p); });
      pin.classList.add('open');
      pin.querySelector('.pm-btn').setAttribute('aria-expanded', 'true');
    }
    pins.forEach(function (pin) {
      pin.querySelector('.pm-btn').addEventListener('click', function () { pin.classList.contains('open') ? close(pin) : open(pin); });
      pin.querySelector('.pm-x').addEventListener('click', function () { close(pin, true); });
      pin.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pin.classList.contains('open')) { e.stopPropagation(); close(pin, true); } });
    });
    sec.querySelector('.pm-map').addEventListener('click', function (e) {
      if (!e.target.closest('.pm-pin')) pins.forEach(function (p) { close(p); });
    });
    // On phones the map scrolls sideways: start it on the middle of the scene.
    var sc = sec.querySelector('.pm-scroll');
    if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) * 0.3;
  });

  // Pay by Plate: the steps light in turn when the section arrives and the plate shows each
  // step's state; pointing at, focusing or tapping a step shows it again.
  all(document, '[data-pp]').forEach(function (sec) {
    var steps = all(sec, '.pp-step'), sts = all(sec, '.pp-st'), btns = all(sec, '.pp-btn');
    var auto = true;
    function show(k) {
      sec.setAttribute('data-k', String(k));
      choose(steps, k, 'on'); choose(sts, k, 'on'); choose(btns, k, null, 'aria-pressed');
    }
    sec.classList.add('pp-live');
    sec.setAttribute('data-k', '2');
    steps.forEach(function (st, i) {
      var pick = function () { auto = false; show(i); };
      st.addEventListener('mouseenter', pick);
      st.querySelector('.pp-btn').addEventListener('click', pick);
      st.querySelector('.pp-btn').addEventListener('focus', pick);
    });
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      show(0);
      setTimeout(function () { if (auto) show(1); }, 1100);
      setTimeout(function () { if (auto) show(2); }, 2200);
    }, { threshold: 0.4 });
    io.observe(sec.querySelector('.pp-stage') || sec);
  });

  // Finance, operations and IT: yellow dots flow from each team's card into the
  // implementation line. Drawn to the real layout and redrawn on resize.
  all(document, '.cg-sec').forEach(function (sec) {
    var merge = sec.querySelector('.cg-merge'), pill = sec.querySelector('.cg-join');
    var old = merge && merge.querySelector('.cg-lines');
    if (!merge || !pill) return;
    var NS = 'http://www.w3.org/2000/svg', svgEl;
    function draw() {
      if (svgEl) svgEl.remove();
      var teams = all(sec, '.cg-team');
      var box = merge.getBoundingClientRect();
      if (!box.width || window.matchMedia('(max-width: 900px)').matches) return;
      var H = 72, W = box.width, px = pill.getBoundingClientRect();
      var cx = px.left + px.width / 2 - box.left;
      svgEl = document.createElementNS(NS, 'svg');
      svgEl.setAttribute('class', 'cg-flow');
      svgEl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      svgEl.setAttribute('aria-hidden', 'true');
      var html = '';
      teams.forEach(function (t, i) {
        var r = t.getBoundingClientRect(), x = r.left + r.width / 2 - box.left;
        var end = cx + (i - 1) * Math.min(120, px.width / 4);
        var d = 'M' + x + ' 0 C ' + x + ' ' + H * 0.6 + ', ' + end + ' ' + H * 0.4 + ', ' + end + ' ' + H;
        html += '<path id="cg-p' + i + '" d="' + d + '"/>';
        if (!reduce) for (var k = 0; k < 3; k++) {
          html += '<circle r="4"><animateMotion dur="2.4s" begin="' + (k * 0.8 + i * 0.27).toFixed(2) + 's" repeatCount="indefinite"><mpath href="#cg-p' + i + '"/></animateMotion>' +
            '<animate attributeName="opacity" dur="2.4s" begin="' + (k * 0.8 + i * 0.27).toFixed(2) + 's" repeatCount="indefinite" values="0;1;1;0" keyTimes="0;.15;.8;1"/></circle>';
        }
      });
      svgEl.innerHTML = html;
      if (old) old.style.display = 'none';
      merge.insertBefore(svgEl, pill);
    }
    draw();
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 150); });
  });

  // SVG animations (the closing band's dots) stay still with reduced motion.
  if (reduce) all(document, 'svg.smil').forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });

  // 11 Teams: choosing a team (or pointing at it) shows the part of the admin screen it uses.
  all(document, '[data-roles]').forEach(function (sec) {
    sec.classList.add('rl-live');
    var roles = all(sec, '.rl-role'), btns = all(sec, '.rl-btn'), shots = all(sec, '.rl-shot');
    var desktop = window.matchMedia('(hover: hover) and (min-width: 901px)');
    function pick(i) { choose(roles, i, 'on'); choose(btns, i, null, 'aria-pressed'); choose(shots, i, 'on'); }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
    roles.forEach(function (r, i) { r.addEventListener('mouseenter', function () { if (desktop.matches) pick(i); }); });
  });
})();

// Pay by Plate: the hero's plate scan (find, read, valid) repeats while the hero is on
// screen; the settings panel updates its pass preview. Reduced motion shows the result.
(function () {
  var hero = document.querySelector('[data-pbscan]');
  if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    var states = [['st-scan', 1800], ['st-read', 1400], ['st-ok', 2600]], k = 0, t = null, on = false;
    var step = function () {
      hero.classList.remove('st-scan', 'st-read', 'st-ok');
      hero.classList.add(states[k][0]);
      t = setTimeout(function () { k = (k + 1) % states.length; if (on) step(); }, states[k][1]);
    };
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting;
      if (on && !t) { k = 0; step(); }
      if (!on) { clearTimeout(t); t = null; }
    }, { threshold: 0.2 }).observe(hero);
  }
  var set = document.querySelector('[data-pbset]');
  if (!set) return;
  var v = 2, val = set.querySelector('[data-v]');
  var prev = function (key, text) { var b = set.querySelector('[data-p="' + key + '"]'); b.textContent = text; b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); };
  var btns = set.querySelectorAll('[data-d]');
  var sync = function () { btns[0].disabled = v <= 1; btns[1].disabled = v >= 4; };
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener('click', function () {
      v = Math.min(4, Math.max(1, v + +b.getAttribute('data-d')));
      val.textContent = v; sync();
      prev('v', v === 1 ? 'One vehicle' : 'Up to ' + v + ' vehicles');
    });
  });
  sync();
  var tg = set.querySelectorAll('.pb-toggle');
  Array.prototype.forEach.call(tg, function (b, i) {
    b.addEventListener('click', function () {
      var now = b.getAttribute('aria-checked') !== 'true';
      b.setAttribute('aria-checked', now);
      if (i === 0) prev('c', now ? 'Plate updates on' : 'Plate locked for the season');
      else prev('e', now ? 'Review before resident rate' : 'No eligibility review');
    });
  });
})();

// Pay by Plate: cost points light their chores on the ring; the arrival story swaps the
// pinned phone's screen as each step reaches the middle of the screen; the road is drawn
// through the stop pins and a car drives it with the scroll; report roles light their part.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cost = document.querySelector('[data-pbcost]');
  if (cost) {
    var pts = cost.querySelectorAll('.pb-phases li'), chores = cost.querySelectorAll('.pb-chore');
    var lightPh = function (ph) {
      Array.prototype.forEach.call(pts, function (p) { p.classList.toggle('on', p.getAttribute('data-ph') === ph); });
      Array.prototype.forEach.call(chores, function (c) { c.classList.toggle('lit', c.getAttribute('data-ph') === ph); });
    };
    Array.prototype.forEach.call(pts, function (p) {
      var ph = p.getAttribute('data-ph');
      p.addEventListener('mouseenter', function () { lightPh(ph); });
      p.addEventListener('focus', function () { lightPh(ph); });
      p.addEventListener('mouseleave', function () { lightPh(null); });
      p.addEventListener('blur', function () { lightPh(null); });
    });
  }

  var story = document.querySelector('[data-pbstory]');
  if (story && 'IntersectionObserver' in window) {
    var sts = story.querySelectorAll('.pb-st'), layers = story.querySelectorAll('.pb-layer'), rail = story.querySelectorAll('.pb-rail i');
    var show = function (i) {
      [sts, layers].forEach(function (list) { Array.prototype.forEach.call(list, function (el) { el.classList.toggle('on', +el.getAttribute('data-i') === i); }); });
      Array.prototype.forEach.call(rail, function (el) { el.classList.toggle('on', +el.getAttribute('data-i') <= i); });
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) show(+e.target.getAttribute('data-i')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Array.prototype.forEach.call(sts, function (s) { io.observe(s); });
    show(0);
  }

  var road = document.querySelector('[data-pbroad]');
  if (road) {
    var trip = road.querySelector('.pb-trip'), sv = trip.querySelector('svg'), car = trip.querySelector('.pb-trip-car');
    var paths = sv.querySelectorAll('path'), done = sv.querySelector('.pb-tr-done'), stops = trip.querySelectorAll('.pb-stop');
    var total = 0, marks = [], ready = false;
    var draw = function () {
      if (window.innerWidth <= 900) { ready = false; return; }
      var box = trip.getBoundingClientRect();
      var pts = [{ x: box.width * 0.08, y: 0 }];
      Array.prototype.forEach.call(stops, function (s) {
        var r = s.querySelector('.pb-pin').getBoundingClientRect();
        pts.push({ x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 });
      });
      var end = trip.querySelector('.pb-trip-end').getBoundingClientRect();
      pts.push({ x: end.left - box.left + end.width / 2, y: end.top - box.top + end.height / 2 });
      var d = 'M' + pts[0].x + ' ' + pts[0].y;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], swing = (i % 2 ? 1 : -1) * box.width * 0.22, my = (b.y - a.y) / 2;
        d += ' C ' + (a.x + swing) + ' ' + (a.y + my) + ', ' + (b.x - swing) + ' ' + (b.y - my) + ', ' + b.x + ' ' + b.y;
      }
      sv.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      Array.prototype.forEach.call(paths, function (p) { p.setAttribute('d', d); });
      total = done.getTotalLength();
      done.style.strokeDasharray = total;
      // where on the road each stop sits
      marks = [];
      var step = total / 400, k = 1;
      for (var L = 0; L <= total && k < pts.length - 1; L += step) {
        var q = done.getPointAtLength(L);
        if (Math.abs(q.y - pts[k].y) < 6 && Math.abs(q.x - pts[k].x) < 12) { marks.push(L); k++; }
      }
      while (marks.length < stops.length) marks.push(total * (marks.length + 1) / (stops.length + 1));
      ready = true;
      trip.classList.add('live');
      move();
    };
    var move = function () {
      if (!ready) return;
      var r = trip.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.55 - r.top) / r.height));
      var L = reduce ? total : p * total;
      var pt = done.getPointAtLength(L), ahead = done.getPointAtLength(Math.min(total, L + 1));
      var ang = Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180 / Math.PI;
      car.style.transform = 'translate(' + pt.x + 'px,' + pt.y + 'px)';
      car.firstElementChild.style.transform = 'rotate(' + (Math.abs(ang) > 90 ? 180 : 0) + 'deg) scaleY(' + (Math.abs(ang) > 90 ? -1 : 1) + ')';
      done.style.strokeDashoffset = total - L;
      Array.prototype.forEach.call(stops, function (s, i) { s.classList.toggle('lit', L >= marks[i] - 4); });
    };
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 150); });
    window.addEventListener('scroll', function () { window.requestAnimationFrame(move); }, { passive: true });
    if (document.readyState === 'complete') draw(); else window.addEventListener('load', draw);
    setTimeout(draw, 600);
  }

  var rp = document.querySelector('[data-pbrp]');
  if (rp) {
    Array.prototype.forEach.call(rp.querySelectorAll('.pb-roles li'), function (li) {
      var k = li.getAttribute('data-k');
      var on = function () { rp.setAttribute('data-on', k); Array.prototype.forEach.call(rp.querySelectorAll('.pb-roles li'), function (x) { x.classList.toggle('on', x === li); }); };
      var off = function () { rp.removeAttribute('data-on'); li.classList.remove('on'); };
      li.addEventListener('mouseenter', on); li.addEventListener('focus', on);
      li.addEventListener('mouseleave', off); li.addEventListener('blur', off);
    });
  }
})();
