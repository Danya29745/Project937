/* Движение сайта «Братья Панферовы».
   Без библиотек. Если скрипт не загрузился, страница показывается полностью. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  root.classList.add('js');

  /* ---------- высота шапки для якорных ссылок ---------- */
  var top = d.querySelector('.top');
  function setHdr() { if (top) root.style.setProperty('--hdr', (top.offsetHeight + 12) + 'px'); }
  setHdr();

  /* ---------- шапка: тёмная «таблетка» едет к текущему разделу ---------- */
  var nav = d.querySelector('.nav');
  var setCur = function () {};
  var relayout = function () {};
  if (nav) {
    var links = [].slice.call(nav.querySelectorAll('a'));
    var pill = d.createElement('i');
    pill.className = 'nav-pill';
    pill.setAttribute('aria-hidden', 'true');
    nav.insertBefore(pill, nav.firstChild);
    var cur = null, locked = false, lockY = null, settle = 0;

    setCur = function (a, instant) {
      if (a === cur && !instant) return;
      links.forEach(function (l) { l.classList.toggle('is-cur', l === a); });
      cur = a;
      if (!a) { pill.classList.remove('on'); return; }
      var fresh = instant || !pill.classList.contains('on');
      if (fresh) pill.style.transition = 'none';
      pill.style.width = a.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
      if (fresh) { void pill.offsetWidth; pill.style.transition = ''; }
      pill.classList.add('on');
    };

    var pageLink = null;
    links.forEach(function (a) { if (a.getAttribute('aria-current') === 'page') pageLink = a; });
    var here = location.pathname.split('/').pop() || 'index.html';

    if (pageLink) {
      setCur(pageLink, true);
    } else {
      var spy = [];
      links.forEach(function (a) {
        var h = a.getAttribute('href') || '', i = h.indexOf('#');
        if (i < 0) return;
        var file = h.slice(0, i);
        if (file && file !== here) return;
        var el = d.getElementById(h.slice(i + 1));
        if (el) spy.push({ a: a, el: el });
      });
      var ticking = false;
      var onScroll = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          if (locked) return;
          var line = (top ? top.offsetHeight : 64) + 48, act = null;   // раздел считается текущим, когда его верх зашёл под шапку
          spy.forEach(function (s) {
            var r = s.el.getBoundingClientRect();
            if (r.top <= line && r.bottom > line) act = s.a;
          });
          if (innerHeight + scrollY >= d.documentElement.scrollHeight - 4 && spy.length) act = spy[spy.length - 1].a;
          setCur(act);
        });
      };
      addEventListener('scroll', function () {
        if (locked) {
          clearTimeout(settle);
          settle = setTimeout(function () { if (locked && lockY === null) lockY = scrollY; }, 160);   // плавная прокрутка к якорю закончилась
          if (lockY !== null && Math.abs(scrollY - lockY) > 24) { locked = false; lockY = null; }
        }
        onScroll();
      }, { passive: true });
      spy.forEach(function (s) {
        s.a.addEventListener('click', function () {
          locked = true;           // держим выбранный пункт, пока страница не уедет с места клика
          lockY = null;
          setCur(s.a);
          clearTimeout(settle);
          settle = setTimeout(function () { if (locked && lockY === null) lockY = scrollY; }, 1400);
        });
      });
      ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (ev) {
        addEventListener(ev, function (e) {
          if (ev === 'pointerdown' && e.target.closest && e.target.closest('.nav a')) return;
          if (locked) { locked = false; onScroll(); }
        }, { passive: true });
      });
      onScroll();
    }
    relayout = function () { setCur(cur, true); };
  }
  var rz = 0;
  addEventListener('resize', function () {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(function () { setHdr(); relayout(); });
  }, { passive: true });
  addEventListener('load', function () { setHdr(); relayout(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { setHdr(); relayout(); });

  /* ---------- «Сейчас работаем»: график 8:00–18:00 по Москве ---------- */
  var now = d.getElementById('now'), nowText = d.getElementById('now-text');
  function minutesMsk() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Moscow', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
      var h = 0, m = 0;
      parts.forEach(function (p) {
        if (p.type === 'hour') h = (+p.value) % 24;
        if (p.type === 'minute') m = +p.value;
      });
      return h * 60 + m;
    } catch (e) { return null; }
  }
  function updateNow() {
    if (!now || !nowText) return;
    var t = minutesMsk();
    if (t === null) return;
    if (t >= 480 && t < 1080) { nowText.textContent = 'Сейчас работаем до 18:00'; now.classList.remove('is-closed'); }
    else if (t < 480) { nowText.textContent = 'Откроемся сегодня в 8:00'; now.classList.add('is-closed'); }
    else { nowText.textContent = 'Откроемся завтра в 8:00'; now.classList.add('is-closed'); }
  }
  updateNow();
  setInterval(updateNow, 60000);

  /* ---------- схема доставки: без движения при reduced motion ---------- */
  var svg = d.querySelector('.route-map svg');
  if (reduce && svg && svg.pauseAnimations) svg.pauseAnimations();

  /* ---------- появление при прокрутке ---------- */
  if (reduce) return;
  var panels = [].slice.call(d.querySelectorAll('main > .panel'));
  function delay(el, ms) { el.style.setProperty('--d', ms + 'ms'); }
  panels.forEach(function (p) {
    p.classList.add('r-pre');
    [].forEach.call(p.querySelectorAll('h1, h2'), function (h) { h.classList.add('rw'); delay(h, 60); });
    var n = 0;
    [].forEach.call(p.querySelectorAll(':scope > p, :scope > .pills, :scope > .offer-head .pill, :scope > dl'), function (el) {
      el.classList.add('rc'); delay(el, 140 + (n++) * 70);
    });
    [].forEach.call(p.querySelectorAll('.strip > li'), function (el, i) { el.classList.add('rc'); delay(el, 120 + i * 75); });
    [].forEach.call(p.querySelectorAll('.grid tbody tr'), function (el, i) { el.classList.add('rc'); delay(el, 150 + Math.min(i, 7) * 55); });
    [].forEach.call(p.querySelectorAll('.faq > div'), function (el, i) { el.classList.add('rc'); delay(el, 130 + i * 70); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('r-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
    panels.forEach(function (p) { io.observe(p); });
    setTimeout(function () {
      panels.forEach(function (p) {
        if (!p.classList.contains('r-in') && p.getBoundingClientRect().top < innerHeight) p.classList.add('r-in');
      });
    }, 1500);
  } else {
    panels.forEach(function (p) { p.classList.add('r-in'); });
  }
})();
