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
  Array.prototype.forEach.call(document.querySelectorAll('form[data-demo-form]'), function (form) {
    var ok = form.parentNode.querySelector('.form-status.ok');
    var err = form.parentNode.querySelector('.form-status.err');
    form.addEventListener('submit', function (e) {
      if (!form.checkValidity()) return; // let the browser show field messages
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      ok.hidden = true; err.hidden = true;
      var portal = form.getAttribute('data-hs-portal');
      var req;
      if (form.querySelector('[name="company_url"]').value) {
        req = Promise.resolve({ ok: true }); // spam trap filled: drop it quietly
      } else if (portal) {
        // HubSpot Forms API: each named field is a HubSpot contact property. The hubspotutk
        // cookie (set by the HubSpot tracking code) ties the submission to the visit.
        var fields = [];
        new FormData(form).forEach(function (v, k) {
          if (k === 'form-name' || k === 'company_url' || v === '' || (typeof File !== 'undefined' && v instanceof File)) return;
          if (k === 'purchase_date') v = String(Date.parse(v + 'T00:00:00Z'));
          fields.push({ objectTypeId: '0-1', name: k, value: String(v) });
        });
        var hutk = (document.cookie.match(/(?:^|; )hubspotutk=([^;]+)/) || [])[1];
        var ctx = { pageUri: location.href, pageName: document.title };
        if (hutk) ctx.hutk = hutk;
        req = fetch('https://api.hsforms.com/submissions/v3/integration/submit/' + portal + '/' + form.getAttribute('data-hs-form'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: fields, context: ctx })
        });
      } else {
        // A form with a file field posts multipart (Netlify Forms keeps the upload); others post urlencoded.
        req = form.enctype === 'multipart/form-data'
          ? fetch(form.getAttribute('action') || '/', { method: 'POST', body: new FormData(form) })
          : fetch(form.getAttribute('action') || '/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(new FormData(form)).toString()
          });
      }
      req.then(function (r) {
        if (!r.ok) throw new Error(String(r.status));
        form.reset(); form.hidden = true; ok.hidden = false; ok.focus();
      }).catch(function () {
        err.hidden = false; err.focus();
      }).then(function () { btn.disabled = false; });
    });
  });

  // Contact: one card, three routes (demo, general enquiry, support) as tabs.
  // A link to /contact#support or #general opens that route.
  var tabs = document.querySelectorAll('.ct-tab');
  if (tabs.length) {
    var show = function (tab, focus) {
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    Array.prototype.forEach.call(tabs, function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (e.key === 'Home') k = -i; if (e.key === 'End') k = tabs.length - 1 - i;
        if (!k) return;
        e.preventDefault();
        show(tabs[(i + k + tabs.length) % tabs.length], true);
      });
    });
    var pick = function () {
      var t = document.getElementById('tab-' + location.hash.slice(1));
      if (t && t.classList.contains('ct-tab')) show(t);
    };
    pick();
    window.addEventListener('hashchange', pick);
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

// Chatterpillar page (src/chatterpillar.mjs). Every part reads complete without this.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var seen = function (el, fn, opts) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, opts || { threshold: 0.25 }).observe(el);
  };

  // 01 Hero conversation: plays opening hours, then a reported issue, on a loop while in view.
  // A preset question plays that conversation and stops the loop.
  var demo = document.querySelector('[data-cpdemo]');
  if (demo) {
    var log = demo.querySelector('.cp-log'), chips = demo.querySelectorAll('[data-cp-play]');
    var timers = [], auto = true, visible = false, order = ['hours', 'issue'], k = 0, running = false;
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var play = function (name, done) {
      clear(); running = true;
      var tpl = demo.querySelector('[data-cp-script="' + name + '"]');
      var parts = Array.prototype.slice.call(tpl.content.children);
      each(chips, function (c) { c.classList.toggle('on', c.getAttribute('data-cp-play') === name); });
      var t = 300;
      parts.forEach(function (p) {
        var bot = p.classList.contains('cp-row');
        if (bot && !reduce) {
          timers.push(setTimeout(function () { var ty = document.createElement('div'); ty.className = 'cp-row cp-typing'; ty.innerHTML = p.querySelector('.cp-av').outerHTML + '<div class="cp-b cp-a"><i></i><i></i><i></i></div>'; log.appendChild(ty); }, t));
          t += 900;
        }
        timers.push(setTimeout(function () { var ty = log.querySelector('.cp-typing'); if (ty) ty.remove(); log.appendChild(p.cloneNode(true)); while (log.children.length > 7) log.removeChild(log.firstElementChild); }, t));
        t += bot ? 1500 : 900;
      });
      timers.push(setTimeout(function () { running = false; if (done) done(); }, t + 2200));
    };
    var loop = function () { if (!auto || !visible) return; play(order[k++ % order.length], loop); };
    each(chips, function (c) {
      c.tabIndex = 0;
      c.addEventListener('click', function () { auto = false; play(c.getAttribute('data-cp-play')); });
    });
    demo.removeAttribute('aria-hidden');
    demo.querySelector('.cp-chat').setAttribute('aria-hidden', 'true');
    demo.querySelector('.cp-chips').removeAttribute('aria-hidden');
    if (reduce) return;
    log.innerHTML = '';
    seen(demo, function (v) { visible = v; if (v && auto && !running) loop(); });
  }

  // 03 Outcomes replay on hover.
  each(document.querySelectorAll('[data-cpplay]'), function (el) {
    el.addEventListener('mouseenter', function () {
      if (reduce) return;
      el.classList.add('replay'); void el.offsetWidth; el.classList.remove('replay');
    });
  });

  // 04 Knowledge map: a source lights its lane and changes the answer; cycles until chosen.
  var arch = document.querySelector('[data-cparch]');
  if (arch) {
    var srcs = arch.querySelectorAll('.cp-srcbtn'), cur = 0, timer = null, chosen = false;
    var set = function (i) {
      cur = i; arch.setAttribute('data-on', i);
      each(srcs, function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-k') === i ? 'true' : 'false'); });
    };
    each(srcs, function (b) { b.addEventListener('click', function () { chosen = true; clearInterval(timer); set(+b.getAttribute('data-k')); }); });
    if (!reduce) seen(arch, function (v) {
      clearInterval(timer);
      if (v && !chosen) timer = setInterval(function () { set((cur + 1) % srcs.length); }, 3600);
    });
  }

  // 04 Retrieval lens: three visitor questions; each shows what keyword-only search finds
  // beside what keyword + semantic search finds. Cycles while in view until a tab is chosen.
  var lens = document.querySelector('[data-cplens]');
  if (lens) {
    var ltabs = lens.querySelectorAll('.cp-lens-tabs button'), lcur = 0, ltimer, lchosen = false;
    var lset = function (i) {
      lcur = i; lens.setAttribute('data-q', i);
      each(ltabs, function (t) { var on = +t.getAttribute('data-q') === i; t.classList.toggle('on', on); });
    };
    each(ltabs, function (t) { t.addEventListener('click', function () { lchosen = true; clearInterval(ltimer); lset(+t.getAttribute('data-q')); }); });
    if (!reduce) seen(lens, function (v) {
      clearInterval(ltimer);
      if (v && !lchosen) ltimer = setInterval(function () { lset((lcur + 1) % ltabs.length); }, 5200);
    });
  }

  // 07b Smaller requests, sorted: each new request drops in under the assistant, then
  // travels to its lane (311 and support, or the task backlog); the lane count ticks up.
  var sorter = document.querySelector('[data-cpsort]');
  if (sorter && !reduce) {
    var feed = [].map.call(sorter.querySelectorAll('[data-feed] span'), function (x) { return [x.getAttribute('data-l'), x.textContent]; });
    var drop = sorter.querySelector('[data-drop]'), si = 0, stimer, ids = { a: 483, b: 1049 };
    var lane = { a: sorter.querySelector('.cp-sl-a'), b: sorter.querySelector('.cp-sl-b') };
    var step = function () {
      var it = feed[si++ % feed.length], l = it[0];
      var fly = document.createElement('span');
      fly.className = 'cp-fly ' + l; fly.textContent = it[1]; drop.appendChild(fly);
      setTimeout(function () {
        var ul = lane[l].querySelector('ul'), r = ul.getBoundingClientRect(), f = fly.getBoundingClientRect();
        var dx = (r.left + r.width / 2) - (f.left + f.width / 2), dy = r.top + 22 - (f.top + f.height / 2);
        fly.style.animation = 'none'; void fly.offsetWidth;
        fly.style.transform = 'translate(calc(-50% + ' + dx + 'px),' + dy + 'px) scale(.8)'; fly.style.opacity = '0';
        setTimeout(function () {
          fly.remove();
          var li = document.createElement('li'); li.className = 'new';
          var id = l === 'a' ? 'Case 00' + (ids.a++) : '#' + (ids.b++);
          li.innerHTML = '<span></span><em></em>'; li.firstChild.textContent = it[1]; li.lastChild.textContent = id;
          ul.insertBefore(li, ul.firstChild);
          while (ul.children.length > 4) ul.removeChild(ul.lastChild);
          var n = lane[l].querySelector('[data-n]'); n.textContent = +n.textContent + 1;
        }, 650);
      }, 1100);
    };
    seen(sorter, function (v) { clearInterval(stimer); if (v) { step(); stimer = setInterval(step, 2400); } });
  }

  // 05 Settings console: the capability being read lights its block; the controls work.
  var cfg = document.querySelector('[data-cpcfg]');
  if (cfg) {
    var caps = cfg.querySelectorAll('.cp-cap'), blks = cfg.querySelectorAll('.cp-blk'), con = cfg.querySelector('.cp-con');
    var light = function (i) {
      con.classList.add('cp-cfg-live');
      each(caps, function (c) { c.classList.toggle('on', +c.getAttribute('data-i') === i); });
      each(blks, function (b) { b.classList.toggle('on', +b.getAttribute('data-b') === i); });
    };
    if ('IntersectionObserver' in window && window.innerWidth > 900) {
      var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) light(+e.target.getAttribute('data-i')); }); }, { rootMargin: '-45% 0px -45% 0px' });
      each(caps, function (c) { cio.observe(c); });
    }
    each(caps, function (c) { c.addEventListener('focus', function () { light(+c.getAttribute('data-i')); }); c.addEventListener('mouseenter', function () { light(+c.getAttribute('data-i')); }); });
    var sticky = cfg.querySelector('.cp-ctl-sticky');
    sticky.removeAttribute('aria-hidden');
    each(sticky.querySelectorAll('button, input'), function (el) { el.tabIndex = 0; });
    var ans = cfg.querySelector('[data-cp-ans]'), greet = cfg.querySelector('[data-cp-greet]'), pname = cfg.querySelector('[data-cp-pname]'), prev = cfg.querySelector('.cp-prev');
    var swap = function (el, text) { el.style.opacity = 0; setTimeout(function () { el.textContent = text; el.style.opacity = 1; }, 180); };
    var range = cfg.querySelector('[data-cp-prec]');
    range.setAttribute('aria-label', 'Response precision');
    var band = -1;
    range.addEventListener('input', function () {
      var v = +range.value, b = v >= 65 ? 2 : v >= 30 ? 1 : 0;
      if (b === band) return; band = b;
      swap(ans, [
        'The snack bar by Lot A is open 10 AM to 6 PM, and there are cafés along Main Street, a short walk away.',
        'I don’t have restaurant listings, but the snack bar by Lot A is open 10 AM to 6 PM.',
        'I can help with North Beach park information. For local dining, the town visitor center can help.'][b]);
    });
    var greets = ['Hi there! How can I help you today?', 'Good afternoon. How may I assist you?', 'How can I help?'];
    each(cfg.querySelectorAll('[data-cp-tone] button'), function (b) {
      b.addEventListener('click', function () {
        each(cfg.querySelectorAll('[data-cp-tone] button'), function (x) { x.classList.toggle('on', x === b); });
        swap(greet, greets[+b.getAttribute('data-t')]); light(1);
      });
    });
    var names = ['North Beach', 'State Parks', 'City Recreation'];
    each(cfg.querySelectorAll('[data-cp-asst] button'), function (b) {
      b.addEventListener('click', function () {
        each(cfg.querySelectorAll('[data-cp-asst] button'), function (x) { x.classList.toggle('on', x === b); });
        swap(pname, names[+b.getAttribute('data-a')]); light(2);
      });
    });
    each(cfg.querySelectorAll('[data-cp-sw] button'), function (b) {
      b.setAttribute('aria-label', 'Color ' + b.getAttribute('data-c'));
      b.addEventListener('click', function () {
        each(cfg.querySelectorAll('[data-cp-sw] button'), function (x) { x.classList.toggle('on', x === b); });
        prev.style.setProperty('--cp-c', b.getAttribute('data-c')); light(3);
      });
    });
  }

  // 06 and 02: numbers count up when they arrive.
  each(document.querySelectorAll('.cp-wal [data-count], .cp-qs [data-count]'), function (el) {
    var to = +el.getAttribute('data-count'), dec = +(el.getAttribute('data-dec') || 0);
    if (reduce) return;
    el.textContent = (0).toFixed(dec);
    seen(el, function (v) {
      if (!v || el._done) return; el._done = true;
      var t0 = null, delay = el.closest('.cp-wal') ? 2700 : 900;
      setTimeout(function () {
        var step = function (t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 1100); el.textContent = (to * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }, delay);
    });
  });

  // 07 Task story: the step being read sets the stage.
  var flow = document.querySelector('[data-cpflow]');
  if (flow && 'IntersectionObserver' in window) {
    var stage = flow.querySelector('.cp-flow-sticky'), sts = flow.querySelectorAll('.cp-st');
    var showS = function (i) { stage.setAttribute('data-s', i); each(sts, function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); }); };
    var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) showS(+e.target.getAttribute('data-i')); }); }, { rootMargin: '-45% 0px -45% 0px' });
    if (window.innerWidth <= 900) { stage.setAttribute('data-s', 3); each(sts, function (s) { s.classList.add('on'); }); }
    else { each(sts, function (s) { fio.observe(s); }); showS(0); }
  }

  // 08 CRM: a system's name shows its case; cycles until one is chosen.
  var crm = document.querySelector('[data-cpcrm]');
  if (crm) {
    var ns = crm.querySelectorAll('.cp-crm-n'), ci = 0, ct = null, cchosen = false;
    var cset = function (i) { ci = i; crm.setAttribute('data-on', i); each(ns, function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-k') === i ? 'true' : 'false'); }); };
    each(ns, function (b) { b.addEventListener('click', function () { cchosen = true; clearInterval(ct); cset(+b.getAttribute('data-k')); }); });
    if (!reduce) seen(crm, function (v) { clearInterval(ct); if (v && !cchosen) ct = setInterval(function () { cset((ci + 1) % ns.length); }, 3200); });
  }

  // 09 Reporting: a capability lights the part of the dashboard it describes.
  var rp = document.querySelector('[data-cprp]');
  if (rp) each(rp.querySelectorAll('.cp-rcaps li'), function (li) {
    var on = function () { rp.setAttribute('data-on', li.getAttribute('data-k')); };
    var off = function () { rp.removeAttribute('data-on'); };
    li.addEventListener('mouseenter', on); li.addEventListener('focus', on);
    li.addEventListener('mouseleave', off); li.addEventListener('blur', off);
  });
})();

// Ticketing page (src/ticketing.mjs). Every part reads complete without this.
(function () {
  if (!document.querySelector('.tk-hero')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var seen = function (el, fn) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  };
  // A loop that runs only while its element is on screen and stops for good once clicked.
  var loop = function (el, ms, fn) {
    var t, stopped = false;
    if (!reduce) seen(el, function (v) { clearInterval(t); if (v && !stopped) t = setInterval(fn, ms); });
    return function () { stopped = true; clearInterval(t); };
  };
  var tabs = function (root, sel, attrEl, key, ms) {
    var bs = root.querySelectorAll(sel), cur = 0;
    var set = function (i) { cur = i; each(bs, function (b, j) { b.classList.toggle('on', j === i); }); attrEl.setAttribute(key, bs[i].getAttribute(key) || i); return bs[i]; };
    var stop = loop(root, ms, function () { set((cur + 1) % bs.length); });
    each(bs, function (b, j) { b.addEventListener('click', function () { stop(); set(j); }); });
    return set;
  };

  // 01 Hero checkout: quantities step up, the total follows; then the order is paid and resets.
  var co = document.querySelector('[data-tk-co]');
  if (co) {
    var rows = co.querySelectorAll('.tk-co-row'), tot = co.querySelector('[data-tot]'), n = 0;
    var start = [2, 1, 1];
    var total = function () { var t = 0; each(rows, function (r) { t += +r.getAttribute('data-p') * +r.querySelector('[data-q]').textContent; }); tot.textContent = t; };
    loop(co, 1500, function () {
      n++;
      if (n % 5 === 4) { co.classList.add('paid'); return; }
      if (n % 5 === 0) { co.classList.remove('paid'); each(rows, function (r, i) { r.querySelector('[data-q]').textContent = start[i]; }); total(); return; }
      var r = rows[[0, 1, 0][n % 3]], q = r.querySelector('[data-q]');
      q.textContent = +q.textContent + 1; q.classList.remove('bump'); void q.offsetWidth; q.classList.add('bump'); total();
    });
  }

  // 03 Brand switch: the venue's logo, name and colour on both checkouts.
  var brand = document.querySelector('[data-tk-brand]');
  if (brand) {
    var stage = brand.querySelector('.tk-brand-stage'), sws = brand.querySelectorAll('.tk-swatch button'), bcur = 0;
    var bset = function (i) {
      bcur = i; var b = sws[i];
      each(sws, function (x) { x.classList.toggle('on', x === b); });
      stage.style.setProperty('--b', b.getAttribute('data-c'));
      each(stage.querySelectorAll('[data-tk-logo]'), function (x) { x.textContent = b.getAttribute('data-logo'); });
      each(stage.querySelectorAll('[data-tk-name]'), function (x) { x.textContent = b.getAttribute('data-name'); });
      each(stage.querySelectorAll('[data-tk-kind]'), function (x) { x.textContent = b.getAttribute('data-kind'); });
    };
    var bstop = loop(brand, 3400, function () { bset((bcur + 1) % sws.length); });
    each(sws, function (b, i) { b.addEventListener('click', function () { bstop(); bset(i); }); });
  }

  // 04 Punch card: pointing at the pool pass uses a visit.
  var punch = document.querySelector('.tk-t3');
  if (punch) {
    var card = punch.closest('.tk-type'), left = punch.querySelector('[data-tk-left]'), dots = punch.querySelectorAll('.tk-punch i');
    card.addEventListener('mouseenter', function () {
      var l = +left.textContent;
      if (l <= 1) { each(dots, function (d, i) { d.classList.toggle('used', i < 4); }); left.textContent = 6; return; }
      dots[10 - l].classList.add('used'); left.textContent = l - 1;
    });
  }

  // 05 Capacity: tickets sell into the slots; a full slot closes on the visitor's screen and the
  // choice moves to the next time with room.
  var cap = document.querySelector('[data-tk-cap]');
  if (cap) {
    var arows = cap.querySelectorAll('.tk-adm-row'), vrows = cap.querySelectorAll('.tk-av-row');
    var init = [].map.call(arows, function (r) { return +r.getAttribute('data-sold'); });
    var paint = function (i, sold) {
      var r = arows[i], lim = +r.getAttribute('data-lim'), full = sold >= lim;
      r.setAttribute('data-sold', sold); r.querySelector('[data-sold-n]').textContent = sold;
      r.querySelector('.tk-bar b').style.setProperty('--w', sold / lim); r.classList.toggle('full', full);
      var v = vrows[i]; v.classList.toggle('full', full); v.querySelector('em').textContent = full ? 'Full' : (lim - sold) + ' left';
      if (full && v.classList.contains('on')) { v.classList.remove('on'); for (var k = i + 1; k < vrows.length; k++) if (!vrows[k].classList.contains('full')) { vrows[k].classList.add('on'); break; } }
    };
    each(arows, function (r, i) { paint(i, init[i]); });
    loop(cap, 700, function () {
      var open = [].filter.call(arows, function (r) { return +r.getAttribute('data-sold') < +r.getAttribute('data-lim'); });
      if (open.length <= 2) { each(vrows, function (v, i) { v.classList.toggle('on', i === 1); }); each(arows, function (r, i) { paint(i, init[i]); }); return; }
      var r = open[0], i = [].indexOf.call(arows, r);
      paint(i, Math.min(+r.getAttribute('data-lim'), +r.getAttribute('data-sold') + 2 + Math.round(Math.random() * 2)));
    });
  }

  // 06 Cart: switching an add-on off removes it from the total and greys its credential.
  var cart = document.querySelector('[data-tk-cart]');
  if (cart) {
    var boxes = cart.querySelectorAll('input[type=checkbox]'), ttl = cart.querySelector('[data-tk-tot]');
    var price = { adm: 36, park: 10, ride: 30 };
    each(boxes, function (b) {
      b.addEventListener('change', function () {
        var off = [], t = price.adm;
        each(boxes, function (x) { var k = x.getAttribute('data-k'); x.closest('.tk-cart-row').classList.toggle('off', !x.checked); if (x.checked) t += price[k]; else off.push(k); });
        cart.setAttribute('data-off', off.join(' ')); ttl.textContent = t;
      });
    });
  }

  // 07 Delivery: email or text changes the notification on the phone.
  var sw = document.querySelector('[data-tk-sw]'), dart = document.querySelector('[data-tk-deliv]');
  if (sw && dart) {
    var dbs = sw.querySelectorAll('button'), dcur = 0;
    var dset = function (i) { dcur = i; each(dbs, function (b, j) { b.classList.toggle('on', j === i); }); dart.setAttribute('data-m', dbs[i].getAttribute('data-m')); };
    var dstop = loop(dart, 3200, function () { dset((dcur + 1) % dbs.length); });
    each(dbs, function (b, i) { b.addEventListener('click', function () { dstop(); dset(i); }); });
  }

  // 08 Live code: the active ticket's code redraws; both codes are scanned in turn.
  var live = document.querySelector('[data-tk-live]');
  if (live) {
    var cells = live.querySelectorAll('.tk-pr-live .tk-pr-qr g rect[width="1"]'), tick = 0;
    loop(live, 1000, function () {
      tick++;
      if (tick % 4 === 0) each(cells, function (c) { c.style.opacity = Math.random() < .45 ? 0 : 1; });
      if (tick % 6 === 2) { live.classList.remove('scanned'); live.classList.add('scan'); }
      if (tick % 6 === 3) { live.classList.remove('scan'); live.classList.add('scanned'); }
    });
  }

  // 09 Validation: scans cycle; offline, they queue; back online, they synchronize.
  var val = document.querySelector('[data-tk-val]');
  if (val) {
    var res = val.querySelectorAll('.tk-sc-r'), vi = 0, q = val.querySelector('[data-q]'), sync = val.querySelector('.tk-sc-sync'), btn = val.querySelector('.tk-net-btn');
    var show = function () { each(res, function (r, j) { r.classList.toggle('on', j === vi); }); };
    show();
    loop(val, 2200, function () { vi = (vi + 1) % res.length; show(); if (val.getAttribute('data-net') === 'off') q.textContent = +q.textContent + 1; });
    btn.addEventListener('click', function () {
      var off = val.getAttribute('data-net') === 'on';
      val.setAttribute('data-net', off ? 'off' : 'on');
      if (!off) { sync.querySelector('span').textContent = q.textContent + ' scans synchronized'; sync.classList.remove('go'); void sync.offsetWidth; sync.classList.add('go'); q.textContent = 0; }
    });
  }

  // 11 Eligibility: submitted, clearer copy requested, resubmitted, approved.
  var elig = document.querySelector('[data-tk-elig]');
  if (elig) { var es = 0; loop(elig, 2400, function () { es = (es + 1) % 4; elig.setAttribute('data-s', es); }); }

  // 12 Analytics: sales and validation views.
  var an = document.querySelector('[data-tk-an]');
  if (an) tabs(an, '.tk-an-tabs button', an, 'data-v', 5000);
})();

// Parking Enforcement page (src/enforcement.mjs). Every part reads complete without this.
(function () {
  if (!document.querySelector('.pe-hero')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var seen = function (el, fn) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  };
  // A loop that runs only while its element is on screen and stops for good once clicked.
  var loop = function (el, ms, fn) {
    var t, stopped = false;
    if (!reduce) seen(el, function (v) { clearInterval(t); if (v && !stopped) t = setInterval(fn, ms); });
    return function () { stopped = true; clearInterval(t); };
  };

  // Plate checks (hero, mobile panel): read the plate, check the records, show the valid pass.
  each(document.querySelectorAll('[data-pe-chk]'), function (c) {
    var s = 2;
    loop(c, 1400, function () { s = (s + 1) % 4; c.setAttribute('data-s', Math.min(s, 2)); });
  });

  // 03 Workflow: a light moves through the three stalls in turn.
  var flow = document.querySelector('[data-pe-flow]');
  if (flow) {
    var ws = flow.querySelectorAll('.pe-wf'), wi = -1;
    var wset = function (i) { wi = i; each(ws, function (w, j) { w.classList.toggle('on', j === i); }); };
    wset(0);
    loop(flow, 2200, function () { wset((wi + 1) % ws.length); });
  }

  // 05 Pass programs: the staff screen shows the chosen program's credential.
  var prog = document.querySelector('[data-pe-prog]');
  if (prog) {
    var pcs = prog.querySelectorAll('.pe-pg'), pvs = prog.querySelectorAll('.pe-pg-v'), pi = 0;
    var pset = function (i) { pi = i; each(pcs, function (x, j) { x.classList.toggle('on', j === i); }); each(pvs, function (x, j) { x.classList.toggle('on', j === i); }); };
    var pstop = loop(prog, 3200, function () { pset((pi + 1) % pcs.length); });
    each(pcs, function (x, j) {
      x.addEventListener('click', function () { pstop(); pset(j); });
      x.addEventListener('mouseenter', function () { pstop(); pset(j); });
    });
  }

  // 06 Decisions: the unmatched plate shows the outcome of whichever response is chosen. The
  // three are equal choices; the loop only demonstrates each in turn until a card is chosen.
  var dec = document.querySelector('[data-pe-dec]'), dcards = document.querySelector('[data-pe-dec-cards]');
  if (dec && dcards) {
    var un = dec.querySelector('.pe-d-un'), dcs = dcards.querySelectorAll('.pe-dc'), keys = ['', 'rec', '', 'rem', '', 'none'], di = 0;
    var dset = function (k) { un.setAttribute('data-a', k); each(dcs, function (x) { x.classList.toggle('on', x.getAttribute('data-k') === k); }); };
    var dstop = loop(dcards, 1700, function () { di = (di + 1) % keys.length; dset(keys[di]); });
    each(dcs, function (x) { x.addEventListener('click', function () { dstop(); dset(x.getAttribute('data-k')); }); });
  }

  // 07 Violation record: pointing at a field in the list marks it on the record.
  var rec = document.querySelector('[data-pe-rec]');
  if (rec) {
    var fs = rec.querySelectorAll('.pe-rf'), ri = 0;
    var rset = function (i) {
      each(fs, function (x, j) { x.classList.toggle('on', j === i); });
      each(rec.querySelectorAll('.pe-rec [data-f]'), function (x) { x.classList.toggle('on', +x.getAttribute('data-f') === i); });
    };
    var rstop = loop(rec, 2400, function () { ri = (ri + 1) % fs.length; rset(ri); });
    rset(0);
    each(fs, function (x, j) { x.addEventListener('mouseenter', function () { rstop(); rset(j); }); });
  }

  // 09 Reporting: choosing a location reshapes the figures (sample data).
  var rep = document.querySelector('[data-pe-rep]');
  if (rep) {
    var rp = rep.querySelector('.pe-rp'), chips = rep.querySelectorAll('.pe-rp-f span'), kb = rep.querySelectorAll('.pe-rp-kpi b');
    var data = [[4812, 236, 141, 9], [1904, 71, 44, 3], [2210, 128, 79, 5], [698, 37, 18, 1]], li = 0;
    var lset = function (i) {
      li = i; rp.setAttribute('data-loc', i);
      each(chips, function (c, j) { c.classList.toggle('on', j === i); });
      each(kb, function (b, j) { b.textContent = data[i][j].toLocaleString('en-US'); });
    };
    var lstop = loop(rep, 3000, function () { lset((li + 1) % chips.length); });
    each(chips, function (c, j) { c.addEventListener('click', function () { lstop(); lset(j); }); });
    // The dashboard is hidden from screen readers; its chips stay pointer-only.
  }
})();

// Discount Pass Verification page (src/discountpass.mjs). Every part reads complete without this.
(function () {
  if (!document.querySelector('.dv-hero')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var seen = function (el, fn) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  };
  var loop = function (el, ms, fn) {
    var t, stopped = false;
    if (!reduce) seen(el, function (v) { clearInterval(t); if (v && !stopped) t = setInterval(fn, ms); });
    return function () { stopped = true; clearInterval(t); };
  };

  // Hero: the phone uploads the second document, submits, and the application lands in the queue.
  var hero = document.querySelector('[data-dv-hero]');
  if (hero) {
    var happ = hero.querySelector('[data-dv-up]'), hs = 5;
    var hset = function () { var s = Math.min(hs, 3); hero.setAttribute('data-s', s); if (happ) happ.setAttribute('data-s', s); };
    if (!reduce) { hset(); loop(hero, 1300, function () { hs = (hs + 1) % 6; hset(); }); }
  }
  // Other application phones: the upload runs on its own.
  each(document.querySelectorAll('[data-dv-up]'), function (a) {
    if (hero && hero.contains(a)) return;
    var s = 3;
    loop(a, 1300, function () { s = (s + 1) % 5; a.setAttribute('data-s', Math.min(s, 3)); });
  });

  // 03 Workflow: the stage shows the chosen step; it walks the steps until one is chosen.
  var flow = document.querySelector('[data-dv-flow]');
  if (flow) {
    var ws = flow.querySelectorAll('.dv-wf'), sts = flow.querySelectorAll('.dv-st'), fi = 0;
    var fset = function (i) {
      fi = i;
      each(ws, function (w, j) { w.classList.toggle('on', j === i); w.querySelector('.dv-wf-b').setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      each(sts, function (x, j) { x.classList.toggle('on', j === i); });
    };
    var fstop = loop(flow, 3600, function () { fset((fi + 1) % ws.length); });
    each(ws, function (w, j) { w.querySelector('.dv-wf-b').addEventListener('click', function () { fstop(); fset(j); }); });
  }

  // 05 Review: each action updates Dana's row in the queue and shows its outcome.
  var rev = document.querySelector('[data-dv-rev]');
  if (rev) {
    var pill = rev.querySelector('[data-dv-row] .dv-pill'), acts = ['ok', 'wait', 'no'], ai = 0;
    var labels = { ok: ['ok', 'Approved'], wait: ['wait', 'Waiting for applicant'], no: ['no', 'Rejected'] };
    var aset = function (k) {
      ai = acts.indexOf(k); rev.setAttribute('data-a', k);
      if (pill) { pill.className = 'dv-pill dv-pill-' + labels[k][0]; pill.textContent = labels[k][1]; }
    };
    aset('ok');
    var astop = loop(rev, 3400, function () { aset(acts[(ai + 1) % 3]); });
    each(rev.querySelectorAll('.dv-act[data-a], .dv-notes li[data-a]'), function (b) {
      b.style.cursor = 'pointer';
      b.addEventListener('click', function () { astop(); aset(b.getAttribute('data-a')); });
    });
  }

  // 06 Applicant: the front sample email changes in turn, or by the labels under the stack.
  var mail = document.querySelector('[data-dv-mail]');
  if (mail) {
    var ml = mail.querySelectorAll('.dv-ml'), dots = mail.querySelectorAll('.dv-ap-dots span'), mi = 2;
    var mset = function (i) {
      mi = i;
      each(ml, function (m, j) { m.classList.toggle('front', j === i); m.setAttribute('data-p', (j - i + 2 + ml.length * 2) % ml.length); });
      each(dots, function (d, j) { d.classList.toggle('on', j === i); });
    };
    var mstop = loop(mail, 3200, function () { mset((mi + 1) % ml.length); });
    each(dots, function (d, j) { d.addEventListener('click', function () { mstop(); mset(j); }); });
  }
})();

// Yodel Wallet page (src/wallet.mjs). Every part reads complete without this.
(function () {
  if (!document.querySelector('.wl-hero')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var seen = function (el, fn) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  };
  var loop = function (el, ms, fn) {
    var t, stopped = false;
    if (!reduce) seen(el, function (v) { clearInterval(t); if (v && !stopped) t = setInterval(fn, ms); });
    return function () { stopped = true; clearInterval(t); };
  };

  // Hero and delivery wallets: each card is lifted out of the stack in turn.
  each(document.querySelectorAll('[data-wl-stack] .wl-w-cards'), function (c) {
    var n = c.children.length, i = n - 1;
    c.setAttribute('data-open', i);
    loop(c, 2600, function () { i = (i + 1) % n; c.setAttribute('data-open', i); });
  });

  // 03 Delivery: the pass travels from checkout to the message to the wallet.
  var flow = document.querySelector('[data-wl-flow]');
  if (flow) {
    var ds = flow.querySelectorAll('.wl-d'), di = 0;
    var dset = function (i) { di = i; flow.setAttribute('data-s', i); each(ds, function (d, j) { d.classList.toggle('on', j === i); d.classList.toggle('done', j < i); }); };
    dset(0);
    loop(flow, 2400, function () { dset((di + 1) % ds.length); });
  }

  // 05 Transfer: each rule shows its own transfer screen; it walks the rules until one is chosen.
  var tr = document.querySelector('[data-wl-tr]');
  if (tr) {
    var rs = tr.querySelectorAll('.wl-rule'), ss = tr.querySelectorAll('.wl-tr-s'), ti = 0;
    var tset = function (i) {
      ti = i;
      each(rs, function (r, j) { r.classList.toggle('on', j === i); r.querySelector('.wl-rule-b').setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      each(ss, function (x, j) { x.classList.toggle('on', j === i); });
    };
    var tstop = loop(tr, 3800, function () { tset((ti + 1) % rs.length); });
    each(rs, function (r, j) { r.querySelector('.wl-rule-b').addEventListener('click', function () { tstop(); tset(j); }); });
  }

  // 06 Security: the sample code redraws every three seconds; the screenshot stays the old code.
  var live = document.querySelector('[data-wl-live] .wl-live');
  if (live && !reduce) {
    var g = live.querySelector('[data-wl-qr] .wl-qr-d'), N = 25;
    var fin = function (r, c) { return (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8); };
    var redraw = function () {
      var out = '';
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) if (!fin(r, c) && Math.random() > 0.52) out += '<rect x="' + c + '" y="' + r + '" width="1" height="1"/>';
      live.classList.add('swap');
      setTimeout(function () { g.innerHTML = out; live.classList.remove('swap'); }, 150);
    };
    seen(live, function (v) {
      clearInterval(live._t);
      if (v) { live.setAttribute('data-t', ''); live._t = setInterval(redraw, 3000); } else live.removeAttribute('data-t');
    });
  }

  // 07 Repeat visits: a validation punches the next visit and the count follows.
  var pack = document.querySelector('[data-wl-pack]');
  if (pack) {
    var pd = pack.querySelectorAll('.wl-pk .wl-dots i'), left = pack.querySelector('.wl-pk .wl-left'), used = 3;
    var pset = function (u) {
      used = u;
      each(pd, function (d, j) { d.classList.toggle('u', j < u); d.classList.toggle('pop', j === u - 1 && u === 4); });
      left.textContent = 10 - u;
    };
    loop(pack, 2200, function () { pset(used === 3 ? 4 : 3); });
  }

  // 10 Chatterpillar: the conversation plays in once, line by line, then holds.
  var chat = document.querySelector('[data-wl-chat] .wl-chat');
  if (chat && !reduce) {
    var n = 1, total = chat.children.length - 1;
    chat.setAttribute('data-n', n);
    var cstop = loop(chat, 1100, function () { n++; chat.setAttribute('data-n', n); if (n >= total) cstop(); });
  }
})();

// Mobile Cashier page (src/cashier.mjs). Every part reads complete without this.
(function () {
  if (!document.querySelector('.mc-hero')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var seen = function (el, fn) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  };
  var loop = function (el, ms, fn) {
    var t, stopped = false;
    if (!reduce) seen(el, function (v) { clearInterval(t); if (v && !stopped) t = setInterval(fn, ms); });
    return function () { stopped = true; clearInterval(t); };
  };

  // 01 Hero: the handheld sells, takes the card, completes the sale; the receipt prints.
  var hero = document.querySelector('[data-mc-hero]');
  if (hero) {
    var hs = hero.querySelectorAll('.mc-st'), hi = 0;
    var hset = function (i) { hi = i; hero.setAttribute('data-s', i); each(hs, function (x, j) { x.classList.toggle('on', j === i); }); };
    if (reduce) hset(2);
    loop(hero, 2800, function () { hset((hi + 1) % hs.length); });
  }

  // 04 Walkthrough: the light walks the five steps.
  var walk = document.querySelector('[data-mc-walk]');
  if (walk) {
    var ws = walk.querySelectorAll('.mc-w'), wi = 0;
    var wset = function (i) { wi = i; each(ws, function (w, j) { w.classList.toggle('on', j === i); w.classList.toggle('done', j < i); }); };
    wset(0);
    loop(walk, 2200, function () { wset((wi + 1) % ws.length); });
  }

  // 08 Add-ons: choosing a product adds or removes its line on the handheld.
  var cart = document.querySelector('[data-mc-cart]');
  if (cart) {
    var lines = document.querySelectorAll('.mc-add-v .mc-cl'), tot = document.querySelector('[data-mc-total]');
    var price = [24, 10, 20, 60];
    each(cart.querySelectorAll('.mc-ad'), function (ad, i) {
      ad.querySelector('.mc-ad-b').addEventListener('click', function () {
        var on = !ad.classList.contains('on');
        ad.classList.toggle('on', on);
        this.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (lines[i]) lines[i].classList.toggle('off', !on);
        var sum = 0;
        each(cart.querySelectorAll('.mc-ad'), function (a, j) { if (a.classList.contains('on')) sum += price[j]; });
        if (tot) tot.textContent = '$' + sum.toFixed(2);
      });
    });
  }
})();

// Analytics page (src/analytics.mjs). Every part reads complete without this.
(function () {
  if (!document.querySelector('.an-hero')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var seen = function (el, fn) {
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { es.forEach(function (e) { fn(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  };
  var loop = function (el, ms, fn) {
    var t, stopped = false;
    if (!reduce) seen(el, function (v) { clearInterval(t); if (v && !stopped) t = setInterval(fn, ms); });
    return function () { stopped = true; clearInterval(t); };
  };

  // 01 Hero: the location filter steps through all locations, one beach and one pool.
  var hero = document.querySelector('[data-an-hero]');
  if (hero) {
    var hs = hero.querySelectorAll('.an-hs'), lab = hero.querySelector('[data-an-loc] b'), hi = 0;
    loop(hero, 3600, function () {
      hi = (hi + 1) % hs.length;
      each(hs, function (x, j) { x.classList.toggle('on', j === hi); });
      if (lab) lab.textContent = hs[hi].querySelector('.an-hs-loc').textContent;
    });
  }

  // 03 Finance: choosing a location narrows the transactions beside it; choosing it again clears.
  var fin = document.querySelector('[data-an-fin]');
  if (fin) {
    var rows = document.querySelectorAll('.an-fin-tx .an-tx-r'), fl = document.querySelector('[data-an-finl]'), sel = -1;
    var flab = fl ? fl.lastChild : null;
    var fset = function (i) {
      sel = i;
      each(fin.querySelectorAll('.an-fl-r'), function (b, j) { b.classList.toggle('on', j === i); });
      var n = 0;
      each(rows, function (r) { var off = i >= 0 && r.getAttribute('data-l') !== String(i); r.classList.toggle('off', off); if (!off) n++; });
      if (flab) flab.textContent = i >= 0 ? fin.querySelectorAll('.an-fl-r em')[i].textContent : 'All locations';
    };
    each(fin.querySelectorAll('.an-fl-r'), function (b, j) {
      b.addEventListener('click', function () { fstop(); fset(sel === j ? -1 : j); });
    });
    var fi = -1;
    var fstop = loop(fin, 3200, function () { fi = fi >= 2 ? -1 : fi + 1; fset(fi); });
  }

  // 04 Hierarchy: the light walks agency, location, transaction.
  var drill = document.querySelector('[data-an-drill]');
  if (drill) {
    var ds = drill.querySelectorAll('.an-dr'), di = 0;
    var dset = function (i) { di = i; each(ds, function (d, j) { d.classList.toggle('on', j === i); d.classList.toggle('done', j < i); }); };
    dset(reduce ? 2 : 0);
    loop(drill, 2400, function () { dset((di + 1) % ds.length); });
  }

  // 06 Demand: the period buttons swap the comparison; it alternates until one is chosen.
  var per = document.querySelector('[data-an-per]');
  if (per) {
    var pb = per.querySelectorAll('.an-per-b'), pc = per.parentNode.querySelectorAll('.an-cmp'), pi = 0;
    var pset = function (i) { pi = i; each(pb, function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); }); each(pc, function (c, j) { c.classList.toggle('on', j === i); }); };
    var pstop = loop(per, 3400, function () { pset((pi + 1) % pb.length); });
    each(pb, function (b, j) { b.addEventListener('click', function () { pstop(); pset(j); }); });
  }

  // 07 Pass programs: choosing a pass type isolates it in the monthly mix.
  var mix = document.querySelector('[data-an-mix]');
  if (mix) {
    var pm = mix.parentNode.querySelector('.an-pm'), mb = mix.querySelectorAll('.an-pt-b'), ms = -1;
    var mset = function (i) {
      ms = i;
      each(mb, function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      if (i < 0) pm.removeAttribute('data-sel'); else pm.setAttribute('data-sel', i);
    };
    var mi = -1;
    var mstop = loop(mix, 2600, function () { mi = mi >= mb.length - 1 ? -1 : mi + 1; mset(mi); });
    each(mb, function (b, j) { b.addEventListener('click', function () { mstop(); mset(ms === j ? -1 : j); }); });
  }

  // 10 Teams: each audience shows its own dashboard crop; it walks them until one is chosen.
  var aud = document.querySelector('[data-an-aud]');
  if (aud) {
    var au = aud.querySelectorAll('.an-au'), ac = aud.querySelectorAll('.an-au-c'), ai = 0;
    var aset = function (i) {
      ai = i;
      each(au, function (a, j) { a.classList.toggle('on', j === i); a.querySelector('.an-au-b').setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      each(ac, function (c, j) { c.classList.toggle('on', j === i); });
    };
    // Advances every 5 seconds while in view, with a bar filling on the current audience; a click holds it.
    var at, held = false;
    var tick = function () { aud.classList.remove('run'); void aud.offsetWidth; aud.classList.add('run'); };
    if (!reduce) seen(aud, function (v) {
      clearInterval(at); aud.classList.remove('run');
      if (v && !held) { tick(); at = setInterval(function () { aset((ai + 1) % au.length); tick(); }, 5000); }
    });
    each(au, function (a, j) { a.querySelector('.an-au-b').addEventListener('click', function () { held = true; clearInterval(at); aud.classList.remove('run'); aud.classList.add('held'); aset(j); }); });
  }
})();

// Mobile Cashier 05: clicking the handheld takes a sample charge and prints the ticket.
(function () {
  var d = document.querySelector('[data-mc-charge]');
  if (!d) return;
  var st = d.querySelectorAll('.mc-st'), busy = false;
  var show = function (i) { Array.prototype.forEach.call(st, function (x, j) { x.classList.toggle('on', j === i); }); };
  var go = function () {
    if (busy) return;
    busy = true;
    var run = function () {
      d.setAttribute('data-s', '1'); show(1);
      setTimeout(function () { d.setAttribute('data-s', '2'); show(2); }, 1300);
      setTimeout(function () { d.setAttribute('data-s', '3'); }, 1600);
      setTimeout(function () { busy = false; }, 4200);
    };
    if (d.getAttribute('data-s') === '3') { d.setAttribute('data-s', '0'); show(0); setTimeout(run, 700); } else run();
  };
  d.addEventListener('click', go);
  d.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
})();

// Solutions pages (src/solutions.mjs): the availability calendar, the fair checkout, the pool
// punch card, the report tabs and the readiness checklist. Each section reads completely
// without this script.
(function () {
  // Calendar: choosing a day reshuffles the arrival windows; choosing a window shows what is left.
  document.querySelectorAll('[data-so-cal]').forEach(function (w) {
    var av = w.querySelector('[data-so-av]'), cap = w.querySelector('[data-so-cap]'), bar = w.querySelector('[data-so-bar]'), box = w.querySelector('.so-cal-av');
    var days = [].slice.call(w.querySelectorAll('.so-cal-d')), slots = [].slice.call(w.querySelectorAll('.so-cal-s'));
    slots.forEach(function (s) { s.setAttribute('data-base', s.getAttribute('data-sold')); });
    function show() {
      var el = w.querySelector('.so-cal-s.on');
      if (!el) return;
      var c = +el.getAttribute('data-cap'), s = +el.getAttribute('data-sold');
      av.textContent = c - s; cap.textContent = c; bar.style.width = (s / c * 100) + '%';
      box.classList.toggle('low', c - s <= c * 0.1);
    }
    days.forEach(function (d, i) {
      d.addEventListener('click', function () {
        days.forEach(function (x) { x.classList.toggle('on', x === d); });
        slots.forEach(function (s, j) {
          var c = +s.getAttribute('data-cap'), b = +s.getAttribute('data-base');
          var v = Math.max(0, Math.min(c, Math.round(b * (0.5 + ((i * 3 + j * 5) % 7) / 9))));
          s.setAttribute('data-sold', v);
          s.querySelector('span').textContent = (c - v) + ' left';
          s.classList.toggle('low', v >= c - 3);
        });
        show();
      });
    });
    slots.forEach(function (s) {
      s.addEventListener('click', function () { slots.forEach(function (x) { x.classList.toggle('on', x === s); }); show(); });
    });
    show();
  });

  // Fair checkout: add-ons change the total and the credentials delivered.
  document.querySelectorAll('[data-so-cart]').forEach(function (w) {
    var sec = w.closest('section'), tot = w.querySelector('[data-so-tot]');
    function run() {
      var sum = 0;
      w.querySelectorAll('input').forEach(function (i) {
        if (i.checked) sum += +i.getAttribute('data-v');
        var c = sec.querySelector('.so-ct-c[data-k="' + i.getAttribute('data-k') + '"]');
        if (c) c.classList.toggle('on', i.checked);
      });
      tot.textContent = '$' + sum.toFixed(2);
    }
    w.addEventListener('change', run);
    run();
  });

  // Punch card: each scan takes one visit from the pack; an empty pack starts again.
  document.querySelectorAll('[data-so-punch]').forEach(function (w) {
    var b = w.querySelector('.so-pu-b'), left = w.querySelector('[data-so-left]');
    var dots = [].slice.call(w.querySelectorAll('.so-dots i')), start = dots.filter(function (d) { return d.classList.contains('u'); }).length;
    b.addEventListener('click', function () {
      var next = dots.filter(function (d) { return !d.classList.contains('u'); })[0];
      w.classList.add('scan', 'bump');
      setTimeout(function () { w.classList.remove('scan', 'bump'); }, 450);
      if (next) next.classList.add('u');
      var n = dots.filter(function (d) { return !d.classList.contains('u'); }).length;
      left.textContent = n;
      if (!n) setTimeout(function () { dots.forEach(function (d, i) { d.classList.toggle('u', i < start); }); left.textContent = dots.length - start; }, 1400);
    });
  });

  // Reports: the chips above the bars switch between measures.
  document.querySelectorAll('[data-so-tabs]').forEach(function (t) {
    var rp = t.closest('[data-so-dash]');
    t.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      var i = btn.getAttribute('data-i');
      t.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === btn); });
      rp.querySelectorAll('.so-hb').forEach(function (h) { h.classList.toggle('on', h.getAttribute('data-i') === i); });
    });
  });

  // Readiness checklist: the count follows the ticks.
  document.querySelectorAll('[data-so-chkn]').forEach(function (n) {
    var m = n.closest('[data-moment]'), total = m.querySelectorAll('.so-chk li').length, k = 0;
    if (!('IntersectionObserver' in window)) { n.textContent = total + ' of ' + total; return; }
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      var t = setInterval(function () { k++; n.textContent = k + ' of ' + total; if (k >= total) clearInterval(t); }, 300);
    }, { threshold: 0.35 });
    io.observe(m);
  });
})();

// Index pages. Products: a list of tools beside a preview (tabs: click, arrow keys, hover on
// a mouse). Solutions: the destination list swaps the photograph as you point at or focus a row.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-ix-tabs]'), function (box) {
    var tabs = box.querySelectorAll('[role="tab"]');
    var show = function (tab, focus) {
      Array.prototype.forEach.call(tabs, function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    Array.prototype.forEach.call(tabs, function (t, i) {
      t.addEventListener('click', function () { show(t); });
      t.addEventListener('mouseenter', function () { if (fine.matches) show(t); });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key] || 0;
        if (e.key === 'Home') k = -i; if (e.key === 'End') k = tabs.length - 1 - i;
        if (!k) return;
        e.preventDefault();
        show(tabs[(i + k + tabs.length) % tabs.length], true);
      });
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-ix-dest]'), function (box) {
    var items = box.querySelectorAll('.ix-dest-item');
    var photos = box.querySelectorAll('.ix-dest-ph');
    var pick = function (i) {
      Array.prototype.forEach.call(items, function (a, j) { a.classList.toggle('on', j === i); });
      Array.prototype.forEach.call(photos, function (p, j) { p.classList.toggle('on', j === i); });
    };
    Array.prototype.forEach.call(items, function (a, i) {
      a.addEventListener('mouseenter', function () { pick(i); });
      a.addEventListener('focus', function () { pick(i); });
    });
  });
})();

// Case studies (src/casestudies.mjs): reading progress, figures that count up, the build story's
// stage, the handheld's four transactions and the dashboards replayed through the day.
// Without JS or with reduced motion every figure and screen shows its finished state.
(function () {
  if (!document.querySelector('.cs-ch, .cs-stories')) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (l, f) { Array.prototype.forEach.call(l, f); };
  var seen = function (el, cb, opts) {
    if (!('IntersectionObserver' in window)) return cb();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); cb(); } }); }, opts || { threshold: 0.4 });
    io.observe(el);
  };
  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };

  // Reading progress along the top of the window.
  var bar = document.querySelector('.cs-progress i');
  if (bar) {
    var tick = false;
    var set = function () { tick = false; var h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h) : 0); };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(set); } }, { passive: true });
    set();
  }

  // Figures count up the first time they come into view.
  if (!reduce) each(document.querySelectorAll('[data-cs-count]'), function (el) {
    var to = +el.getAttribute('data-cs-count'), suf = el.getAttribute('data-suffix') || '';
    el.textContent = '0' + suf;
    seen(el, function () {
      var t0 = null, dur = to > 1000 ? 1600 : 1100;
      var step = function (t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / dur); el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
  });

  // The build story: the part being read sets the stage beside it.
  each(document.querySelectorAll('[data-cs-story]'), function (story) {
    var stage = story.querySelector('.cs-story-stage'), steps = story.querySelectorAll('.cs-st');
    var show = function (i) { stage.setAttribute('data-s', i); each(steps, function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); }); };
    show(0);
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) show(+e.target.getAttribute('data-i')); }); }, { rootMargin: '-45% 0px -45% 0px' });
    each(steps, function (s) { io.observe(s); });
  });

  // One handheld, four transactions: the pressed button chooses the screen.
  each(document.querySelectorAll('[data-cs-modes]'), function (group) {
    var dev = group.closest('.cs-field-grid').querySelectorAll('.cs-hh-v'), btns = group.querySelectorAll('.cs-mode');
    var pick = function (i) {
      each(btns, function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === i)); });
      each(dev, function (v) { v.classList.toggle('on', +v.getAttribute('data-i') === i); });
    };
    each(btns, function (b) { b.addEventListener('click', function () { pick(+b.getAttribute('data-i')); }); });
  });

  // Dashboards replay the day once in view, and again on hover once finished.
  each(document.querySelectorAll('[data-cs-day]'), function (db) {
    if (reduce) return;
    var a = +db.getAttribute('data-start') || 6, z = +db.getAttribute('data-end') || 17;
    var clock = db.querySelector('[data-cs-clock]'), lots = db.querySelectorAll('.cs-lot-bar i'), ems = db.querySelectorAll('.cs-lot em[data-v]');
    var hours = db.querySelectorAll('.cs-hours i');
    var running = false;
    var label = function (h) { var hh = Math.floor(h), mm = Math.floor((h - hh) * 60 / 15) * 15, ap = hh >= 12 ? 'PM' : 'AM', h12 = hh % 12 || 12; return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + ap; };
    var draw = function (p) {
      var e = 1 - Math.pow(1 - p, 2);
      clock.textContent = label(a + (z - a) * p);
      each(lots, function (i) { i.style.width = (+i.getAttribute('data-v') * e) + '%'; });
      each(ems, function (m) { m.textContent = Math.round(+m.getAttribute('data-v') * e) + '%'; });
      var k = Math.min(hours.length - 1, Math.floor(p * hours.length));
      each(hours, function (h, i) { h.style.visibility = i <= k || p >= 1 ? 'visible' : 'hidden'; h.classList.toggle('now', i === k && p < 1); h.classList.toggle('past', i < k || p >= 1); });
    };
    var play = function () {
      if (running) return; running = true;
      var t0 = null, dur = 4200;
      var step = function (t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / dur); draw(p); if (p < 1) requestAnimationFrame(step); else running = false; };
      requestAnimationFrame(step);
    };
    draw(0);
    seen(db, play, { threshold: 0.35 });
    db.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') play(); });
    db.closest('.cs-dash').addEventListener('click', play);
  });
})();

// About (src/about.mjs): the origin story, the platform sentence, the customer filter and the
// closing doorway.
(function () {
  var each = function (l, f) { Array.prototype.forEach.call(l, f); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // The paragraph being read sets the stage beside it.
  each(document.querySelectorAll('[data-ab-story]'), function (story) {
    var stage = story.querySelector('.ab-stage-in'), steps = story.querySelectorAll('.ab-st');
    var show = function (i) { if (stage) stage.setAttribute('data-s', i); each(steps, function (s) { s.classList.toggle('on', +s.getAttribute('data-i') === i); }); };
    show(0);
    if (!('IntersectionObserver' in window)) { each(steps, function (s) { s.classList.add('on'); }); if (stage) stage.setAttribute('data-s', 3); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) show(+e.target.getAttribute('data-i')); }); }, { rootMargin: matchMedia('(max-width: 900px)').matches ? '-72% 0px -26% 0px' : '-48% 0px -48% 0px' });
    each(steps, function (s) { io.observe(s); });
  });

  // Each product in the sentence lights its link, and each link its words.
  each(document.querySelectorAll('[data-ab-plat]'), function (box) {
    var set = function (k, on) { each(box.querySelectorAll('[data-k="' + k + '"]'), function (el) { el.classList.toggle('hl', on); }); };
    each(box.querySelectorAll('[data-k]'), function (el) {
      var k = el.getAttribute('data-k');
      ['mouseenter', 'focus'].forEach(function (ev) { el.addEventListener(ev, function () { set(k, true); }); });
      ['mouseleave', 'blur'].forEach(function (ev) { el.addEventListener(ev, function () { set(k, false); }); });
    });
  });

  // The kinds of organization in the sentence filter the customer wall.
  each(document.querySelectorAll('[data-ab-filter]'), function (sec) {
    var wall = sec.querySelector('.ab-logos'), btns = sec.querySelectorAll('.ab-kind');
    each(btns, function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true';
        each(btns, function (x) { x.setAttribute('aria-pressed', 'false'); });
        wall.setAttribute('data-touched', '');
        if (on) { b.setAttribute('aria-pressed', 'true'); wall.setAttribute('data-on', b.getAttribute('data-f')); }
        else wall.removeAttribute('data-on');
      });
    });
  });

  // The closing doorway opens as it rises into view.
  var close = document.querySelector('[data-ab-open]');
  if (close && !reduce) {
    var tick = false;
    var set = function () {
      tick = false;
      var r = close.getBoundingClientRect(), vh = innerHeight;
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.95)));
      close.style.setProperty('--o', (1 - Math.pow(1 - p, 2)).toFixed(3));
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(set); } }, { passive: true });
    addEventListener('resize', set);
    set();
  }
})();

// Support (src/support.mjs): search across the page's help, the audience switch on the form,
// and FAQ links that open their answer.
(function () {
  var each = function (l, f) { Array.prototype.forEach.call(l, f); };

  // Open an FAQ answer when it is linked to (from the search or a shared #faq-n link).
  var openHash = function () {
    var d = location.hash && document.getElementById(location.hash.slice(1));
    if (d && d.tagName === 'DETAILS') { d.open = true; d.querySelector('summary').focus({ preventScroll: true }); }
  };
  addEventListener('hashchange', openHash); openHash();

  each(document.querySelectorAll('[data-sp-search]'), function (box) {
    var input = box.querySelector('input'), list = box.querySelector('.sp-results'), count = box.querySelector('#sp-count');
    var items = [];
    each(document.querySelectorAll('.sp-topic'), function (a) {
      items.push({ t: a.querySelector('.sp-topic-t').textContent, b: a.querySelector('.sp-topic-b').textContent, href: a.getAttribute('href'), k: 'topic' });
    });
    each(document.querySelectorAll('.sp-vis details'), function (d) {
      items.push({ t: d.querySelector('summary').textContent.replace(/\+$/, '').trim(), b: d.querySelector('.yd-accordion-body').textContent, href: '#' + d.id, k: 'faq' });
    });
    each(document.querySelectorAll('.sp-area'), function (li) {
      items.push({ t: li.querySelector('h3').textContent, b: li.querySelector('p').textContent, href: '#organizations', k: 'org' });
    });
    var fallback = document.querySelector('.sp-org .yd-btn');
    var esc = function (s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var render = function () {
      var q = input.value.trim().toLowerCase();
      if (q.length < 2) { list.hidden = true; list.innerHTML = ''; count.textContent = ''; return; }
      var words = q.split(/\s+/);
      var hits = items.map(function (it) {
        var hay = (it.t + ' ' + it.b).toLowerCase(), title = it.t.toLowerCase(), score = 0;
        for (var i = 0; i < words.length; i++) { if (hay.indexOf(words[i]) < 0) return null; score += title.indexOf(words[i]) >= 0 ? 2 : 1; }
        return { it: it, s: score };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 6);
      var html = hits.map(function (h) {
        return '<li><a href="' + h.it.href + '"><span class="sp-r-t">' + esc(h.it.t) + '</span><span class="sp-r-b">' + esc(h.it.b) + '</span></a></li>';
      }).join('');
      if (!hits.length && fallback) html = '<li><a href="' + fallback.getAttribute('href') + '"><span class="sp-r-t">' + esc(fallback.textContent) + '</span></a></li>';
      list.innerHTML = html; list.hidden = false;
      count.textContent = hits.length ? hits.length + ' results' : '0 results';
    };
    input.addEventListener('input', render);
    input.addEventListener('keydown', function (e) {
      var links = list.querySelectorAll('a');
      if (e.key === 'ArrowDown' && links.length) { e.preventDefault(); links[0].focus(); }
      if (e.key === 'Escape') { input.value = ''; render(); }
    });
    list.addEventListener('keydown', function (e) {
      var links = Array.prototype.slice.call(list.querySelectorAll('a')), i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' && i < links.length - 1) { e.preventDefault(); links[i + 1].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
      if (e.key === 'Escape') { input.focus(); list.hidden = true; }
    });
    list.addEventListener('click', function () { list.hidden = true; });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) list.hidden = true; });
    input.addEventListener('focus', function () { if (list.innerHTML) list.hidden = false; });
  });

  // The audience chooses which fields and categories the form asks for.
  each(document.querySelectorAll('[data-sp-form]'), function (form) {
    var set = function () {
      var aud = (form.querySelector('input[name="audience"]:checked') || {}).value || 'visitor';
      form.setAttribute('data-aud', aud);
      each(form.querySelectorAll('[data-aud]'), function (el) {
        if (el === form) return;
        var on = el.getAttribute('data-aud') === aud;
        el.disabled = !on;
        el.required = on;
        el.closest('.yd-field').hidden = !on;
      });
    };
    each(form.querySelectorAll('input[name="audience"]'), function (r) { r.addEventListener('change', set); });
    form.addEventListener('reset', function () { setTimeout(set, 0); });
    set();
  });
})();

// Yodel Tix (/ticketing): the event page examples, the extras cart and the Belmont figures.
(function () {
  var each = function (l, f) { Array.prototype.forEach.call(l, f); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One page, three kinds of event: the swatches retheme the example (and it cycles on its own
  // until a visitor picks one, pausing while hovered or focused).
  each(document.querySelectorAll('[data-tx-studio]'), function (box) {
    var sws = box.querySelectorAll('.tx-sw'), slots = box.querySelectorAll('.tx-studio-slot'), k = 0, timer = null, held = false;
    var show = function (i) {
      k = i;
      each(sws, function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
      each(slots, function (s, j) { s.classList.toggle('on', j === i); });
    };
    each(sws, function (b, i) { b.addEventListener('click', function () { clearInterval(timer); timer = null; show(i); }); });
    if (reduce || !('IntersectionObserver' in window)) return;
    var start = function () { if (!timer) timer = setInterval(function () { if (!held) show((k + 1) % sws.length); }, 3600); };
    box.addEventListener('mouseenter', function () { held = true; });
    box.addEventListener('mouseleave', function () { held = false; });
    box.addEventListener('focusin', function () { held = true; });
    box.addEventListener('focusout', function () { held = false; });
    new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { start(); io.disconnect(); } }, { threshold: 0.4 }).observe(box);
  });

  // Extras: each chip adds its own line to the cart and its own credential beside it.
  each(document.querySelectorAll('[data-tx-cart]'), function (sec) {
    var total = sec.querySelector('[data-total]');
    var sum = function () {
      var t = 0;
      each(sec.querySelectorAll('.tx-cart li.on'), function (li) { t += +li.getAttribute('data-p'); });
      if (total) total.textContent = '$' + t.toFixed(2);
    };
    each(sec.querySelectorAll('.tx-chip'), function (b) {
      b.addEventListener('click', function () {
        var on = b.getAttribute('aria-pressed') !== 'true', k = b.getAttribute('data-k');
        b.setAttribute('aria-pressed', String(on));
        each(sec.querySelectorAll('[data-k="' + k + '"]:not(.tx-chip)'), function (el) { el.classList.toggle('on', on); });
        sum();
      });
    });
    sum();
  });

  // The two Belmont figures count up once, as the section comes into view.
  var nums = document.querySelectorAll('.tx-num[data-to]');
  if (!nums.length || reduce || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, to = +el.getAttribute('data-to'), t0 = null;
      var step = function (t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
        el.textContent = v.toLocaleString('en-US') + '+';
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  each(nums, function (n) { io.observe(n); });
})();

/* Parent homepage hero video (src/parent.mjs): a pause control (WCAG 2.2.2), reduced motion
   stops it on its poster, and it rests while scrolled out of view. */
(function () {
  var v = document.querySelector('[data-pt-video]');
  var b = document.querySelector('[data-pt-video-toggle]');
  if (!v || !b) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var userPaused = reduce;
  function show() {
    var p = v.paused;
    b.classList.toggle('is-paused', p);
    b.setAttribute('aria-label', p ? 'Play background video' : 'Pause background video');
  }
  if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
  b.hidden = false;
  b.addEventListener('click', function () {
    if (v.paused) { userPaused = false; var r = v.play(); if (r && r.catch) r.catch(function () {}); }
    else { userPaused = true; v.pause(); }
  });
  v.addEventListener('play', show); v.addEventListener('pause', show);
  v.loop = true;
  v.addEventListener('ended', function () { // safety net if a browser stops at the end despite loop
    if (userPaused) return;
    v.currentTime = 0; var r = v.play(); if (r && r.catch) r.catch(function () {});
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) v.pause();
        else if (!userPaused) { var r = v.play(); if (r && r.catch) r.catch(function () {}); }
      });
    }).observe(v);
  }
  show();
})();

/* Yodel Ticketing pages (src/tixpages.mjs): the connectivity switch, the paid or free switch and
   the access-group picker. Each control changes only the illustration beside it. */
(function () {
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  each(document.querySelectorAll('[data-tp-off]'), function (box) {
    var b = box.querySelector('[data-tp-off-btn]'), q = box.querySelector('[data-tp-q]'), t = null, n = 0;
    if (!b) return;
    b.addEventListener('click', function () {
      var off = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(off));
      box.classList.toggle('is-off', off);
      clearInterval(t); n = 0; if (q) q.textContent = '0';
      if (off) t = setInterval(function () { n += 1; if (q) q.textContent = String(n); if (n >= 24) clearInterval(t); }, 260);
    });
  });
  each(document.querySelectorAll('[data-tp-price]'), function (box) {
    var bs = box.querySelectorAll('.tp-seg button');
    each(bs, function (b) {
      b.addEventListener('click', function () {
        each(bs, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        box.classList.toggle('is-free', b.getAttribute('data-v') === 'free');
      });
    });
  });
  each(document.querySelectorAll('[data-tp-pick]'), function (box) {
    var bs = box.querySelectorAll('.tp-crs-btns button');
    function set(k) {
      each(bs, function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-k') === k)); });
      each(box.querySelectorAll('.tp-crs-c,.tp-map-pt'), function (el) { el.classList.toggle('on', el.getAttribute('data-k') === k); });
    }
    each(bs, function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-k')); }); });
    set('spec');
  });
})();

// Chalk notes aim at their control (src/chalk.mjs, data-aim). Each note is moved with the CSS
// translate property so its arrow tip stops just short of the nearest matching control in its
// section, at every width and after layout changes (a deck card opening, a resize). Without
// JavaScript the notes keep their drawn position.
(function () {
  var notes = [].slice.call(document.querySelectorAll('.chalk'));
  if (!notes.length) return;
  var GAP = 6, MAX = 420, BACK = 160;
  var TRAVEL = { dr: [1, 1], dl: [-1, 1], d: [0, 1], r: [1, 0], l: [-1, 0], ur: [1, -1], ul: [-1, -1] };
  // Points along the drawn arrow (the second half of the line and the head), on screen.
  function arrowPts(c) {
    var svg = c.querySelector('.chalk-arrow'), r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    var k = r.width / vb.width, ps = svg.querySelectorAll('path'), out = [];
    [[ps[0], 0.45, 14], [ps[1], 0, 8]].forEach(function (s) {
      var L = s[0].getTotalLength();
      for (var i = 0; i <= s[2]; i++) { var q = s[0].getPointAtLength(L * (s[1] + (1 - s[1]) * i / s[2])); out.push([r.left + q.x * k, r.top + q.y * k]); }
    });
    var hv = ps[1].getAttribute('d').match(/-?[\d.]+/g).map(Number);
    return { pts: out, tip: [r.left + hv[2] * k, r.top + hv[3] * k], tail: ps[0].getPointAtLength(0), k: k, r: r };
  }
  // Boxes an arrow must not enter: anything drawn as a surface (a fill, a border, a shadow, a
  // picture) in the note's section, apart from the note's own ancestors and any surface the
  // note's text already sits on.
  function boxesFor(c, scope, tailX, tailY) {
    var out = [];
    [].forEach.call(scope.querySelectorAll('*'), function (e) {
      if (e.contains(c) || c.contains(e) || e.closest('.chalk')) return;
      var r = e.getBoundingClientRect();
      if (r.width < 8 || r.height < 8) return;
      if (tailX > r.left && tailX < r.right && tailY > r.top && tailY < r.bottom) return;
      var tag = e.tagName, s;
      if (!/^(IMG|VIDEO|CANVAS|PICTURE|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(tag)) {
        s = getComputedStyle(e);
        var bg = s.backgroundColor, a = bg.match(/rgba?\(([^)]+)\)/), alpha = a ? (a[1].split(',')[3] === undefined ? 1 : parseFloat(a[1].split(',')[3])) : 0;
        var bordered = parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== 'none' || parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== 'none';
        if (!(alpha > 0.05 || bordered || s.boxShadow !== 'none' || s.backgroundImage !== 'none')) return;
        if (s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return;
      }
      out.push(r);
    });
    return out;
  }
  function hits(pts, boxes, dx, dy) {
    for (var i = 0; i < pts.length; i++) {
      var x = pts[i][0] + dx, y = pts[i][1] + dy;
      for (var j = 0; j < boxes.length; j++) { var b = boxes[j]; if (x > b.left && x < b.right && y > b.top && y < b.bottom) return true; }
    }
    return false;
  }
  function tipOf(c) {
    var s = c.querySelector('.chalk-arrow').getBoundingClientRect();
    var dir = (c.className.match(/\bchalk-(dr|dl|ur|ul|r|l|d)\b/) || [])[1];
    var x = { dr: s.right, ur: s.right, r: s.right, dl: s.left, ul: s.left, l: s.left, d: s.left + s.width / 2 }[dir];
    var y = { dr: s.bottom, dl: s.bottom, d: s.bottom, ur: s.top, ul: s.top, r: s.top + s.height / 2, l: s.top + s.height / 2 }[dir];
    return { x: x, y: y, dir: dir };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function aimPoint(t, r) {
    var vert = /^(d|dr|dl|ur|ul)$/.test(t.dir);
    var ix = Math.min(r.width * 0.3, 28), iy = Math.min(r.height * 0.3, 14);
    // The edge facing the tip: above or below for arrows that travel down or up, beside for
    // arrows that travel sideways; a diagonal tip level with the control takes its side.
    var beside = !vert || ((t.x < r.left || t.x > r.right) && t.y > r.top + iy && t.y < r.bottom - iy);
    if (beside) {
      var x = t.x < r.left + r.width / 2 ? r.left - GAP : r.right + GAP;
      return { x: x, y: clamp(t.y, r.top + iy, r.bottom - iy) };
    }
    var y = t.y < r.top + r.height / 2 ? r.top - GAP : r.bottom + GAP;
    return { x: clamp(t.x, r.left + ix, r.right - ix), y: y };
  }
  function run() {
    notes.forEach(function (c) { c.style.translate = ''; });
    var moves = notes.map(function (c) {
      if (!c.getClientRects().length || getComputedStyle(c).display === 'none') return null;
      var scope = c.closest('section') || document;
      var t = tipOf(c), box = c.getBoundingClientRect(), W = document.documentElement.clientWidth;
      var A = arrowPts(c), tv = TRAVEL[t.dir] || [0, 1], tl = Math.hypot(tv[0], tv[1]);
      // the tip plus a point GAP beyond it, so the arrow stops short of an edge
      var pts = A.pts.concat([[A.tip[0] + tv[0] / tl * GAP, A.tip[1] + tv[1] / tl * GAP]]);
      var tx = A.r.left + A.tail.x * A.k, ty = A.r.top + A.tail.y * A.k;
      var boxes = boxesFor(c, scope, tx, ty);
      function clear(dx, dy) {
        for (var s = 0; s <= BACK; s += 3) {
          // back off along one axis only, so the tip stays lined up with its control
          var ex = tv[1] ? dx : dx - tv[0] * s, ey = tv[1] ? dy - tv[1] * s : dy;
          if (box.left + ex < 4 || box.right + ex > W - 4) break;
          if (!hits(pts, boxes, ex, ey)) return [c, ex, ey];
        }
        return [c, dx, dy];
      }
      if (!c.hasAttribute('data-aim')) return clear(0, 0);
      // Nearest control first; a move that would push the note off the screen is skipped.
      var cands = [].map.call(scope.querySelectorAll(c.getAttribute('data-aim')), function (e) {
        var r = e.getBoundingClientRect();
        if (!r.width || !r.height) return null;
        return { d: Math.hypot(Math.max(r.left - t.x, 0, t.x - r.right), Math.max(r.top - t.y, 0, t.y - r.bottom)), r: r };
      }).filter(Boolean).sort(function (a, b) { return a.d - b.d; });
      for (var i = 0; i < cands.length; i++) {
        var p = aimPoint(t, cands[i].r), dx = p.x - t.x, dy = p.y - t.y;
        if (Math.hypot(dx, dy) > MAX) continue;
        if (box.left + dx < 4 || box.right + dx > W - 4) continue;
        return clear(dx, dy);
      }
      return clear(0, 0);
    });
    moves.forEach(function (m) { if (m && (Math.round(m[1]) || Math.round(m[2]))) m[0].style.translate = Math.round(m[1]) + 'px ' + Math.round(m[2]) + 'px'; });
  }
  var queued = false;
  function soon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; run(); }); }
  run();
  window.addEventListener('load', soon);
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  document.addEventListener('transitionend', function (e) { if (!e.target.closest || !e.target.closest('.chalk')) soon(); });
  document.addEventListener('click', function () { setTimeout(soon, 50); setTimeout(soon, 500); });
})();



/* Blog index (src/blog.mjs): topic filters. Page 1 carries every card; with a topic chosen it
   shows every matching article (all pages, the featured one too) and hides the page numbers.
   The chips are links to /blog?topic=…, so they work from page 2 and without JavaScript. */
(function () {
  var list = document.querySelector('[data-blog-list]');
  if (!list) return;
  var chips = list.querySelectorAll('.bl-chip');
  var cards = list.querySelectorAll('.bl-card');
  var empty = list.querySelector('[data-blog-empty]');
  var onFirst = location.pathname.replace(/\/$/, '') === '/blog';
  function apply(topic, push) {
    var shown = 0;
    Array.prototype.forEach.call(chips, function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-topic') === topic)); });
    Array.prototype.forEach.call(cards, function (card) {
      var page = card.getAttribute('data-page');
      var show = topic ? card.getAttribute('data-topic') === topic : page === '1';
      card.hidden = !show;
      if (show) shown++;
    });
    list.classList.toggle('is-filtering', !!topic);
    if (empty) empty.hidden = shown > 0;
    if (push && history.replaceState) history.replaceState(null, '', topic ? '/blog?topic=' + topic + '#articles' : '/blog#articles');
  }
  if (!onFirst) return; // later pages: the chips are plain links back to page 1
  Array.prototype.forEach.call(chips, function (c) {
    c.addEventListener('click', function (e) { e.preventDefault(); apply(c.getAttribute('data-topic'), true); });
  });
  var q = new URLSearchParams(location.search).get('topic');
  if (q && list.querySelector('.bl-chip[data-topic="' + q + '"]')) apply(q, false);
})();

/* Blog article (src/blog.mjs): reading progress, the contents list following the reader, and
   the author's bio opening from the byline. */
(function () {
  var prose = document.querySelector('[data-prose]');
  if (!prose) return;
  var bar = document.querySelector('[data-read-progress]');
  var links = document.querySelectorAll('.bl-toc a');
  var heads = Array.prototype.map.call(links, function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var ticking = false;
  function update() {
    ticking = false;
    var r = prose.getBoundingClientRect();
    var total = r.height - innerHeight * 0.6;
    var p = Math.min(1, Math.max(0, -r.top / (total > 0 ? total : 1)));
    if (bar) bar.style.setProperty('--p', p.toFixed(4));
    var cur = -1;
    heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top < 140) cur = i; });
    Array.prototype.forEach.call(links, function (a, i) { if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  // The sidebar (contents and banner) sticks at the top; when it is taller than the window it
  // sticks lower instead, so its foot (the banner) is never cut off.
  var side = document.querySelector('.bl-side');
  function fitSide() {
    if (!side) return;
    // Never higher than 96px (the floating header); if it still does not fit, it scrolls itself.
    side.classList.remove('is-tall'); side.style.maxHeight = '';
    var room = innerHeight - 116;
    if (side.offsetHeight > room) { side.classList.add('is-tall'); side.style.maxHeight = room + 'px'; }
    side.style.top = Math.max(96, Math.min(110, innerHeight - side.offsetHeight - 20)) + 'px';
  }
  addEventListener('resize', fitSide);
  addEventListener('load', fitSide);
  fitSide();

  var btn = document.querySelector('[data-author-btn]');
  var pop = document.getElementById('author-pop');
  if (!btn || !pop) return;
  function set(open) { pop.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); set(pop.hidden); });
  document.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { set(false); btn.focus(); } });
  var more = pop.querySelector('[data-author-more]');
  if (more) more.addEventListener('click', function () { set(false); });
})();
