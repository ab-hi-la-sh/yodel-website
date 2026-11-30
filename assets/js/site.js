// Yodel site behaviour: header menus, mobile navigation and the demo form.
(function () {
  var header = document.querySelector('.hd');
  if (header) {
    var items = Array.prototype.slice.call(header.querySelectorAll('.nav-item.has-menu'));
    var desktop = window.matchMedia('(min-width: 901px)');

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
