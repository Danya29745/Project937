/* Новогодняя тема «Братьев Панферовых»: гирлянда, снег, колпак, отсчёт, ёлка.
   Включается сама с 1 декабря по 14 января (по Москве). Посмотреть в любое время: ?ny=1 в адресе. Выключить: ?ny=0.
   Подключается до anim.js, чтобы поздравление получило такое же появление, как остальные блоки. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#C23B2E', '#E6B24A', '#D6E6EF', '#6FBF7E'];

  /* ---------- дата по Москве ---------- */
  function msk() {
    try {
      var o = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Moscow', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(new Date()).forEach(function (p) { o[p.type] = +p.value; });
      if (o.year && o.month && o.day) return { y: o.year, m: o.month, d: o.day };
    } catch (e) {}
    var n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
  }
  var t0 = msk();
  var season = t0.m === 12 || (t0.m === 1 && t0.d <= 14);
  var q = location.search;
  if (/[?&]ny=0\b/.test(q)) return;
  if (!season && !/[?&]ny=1\b/.test(q)) return;
  root.classList.add('ny');
  try {
    if (sessionStorage.getItem('ny-seen')) root.classList.add('ny-seen');
    sessionStorage.setItem('ny-seen', '1');
  } catch (e) {}

  function el(html, cls) {
    var s = d.createElement('div');
    s.innerHTML = html;
    return s.firstElementChild;
  }
  function qp(a, b, c, t) { var u = 1 - t; return u * u * a + 2 * u * t * b + t * t * c; }
  function bulb(x, y, color, delay, r, withCap) {
    var g = '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + (withCap ? ') scale(1.25)' : ')') + '" style="--c:' + color + ';--t:' + delay.toFixed(2) + 's">';
    g += '<circle class="halo" r="' + (r * 2.1).toFixed(1) + '"/>';
    if (withCap) {
      g += '<rect class="cap" x="-1.8" y="-1.2" width="3.6" height="4" rx="1"/>';
      g += '<path class="glass" d="M0 2.6c2.7 0 3.5 2.1 3.5 4.1 0 2.1-1.5 3.5-3.5 3.5s-3.5-1.4-3.5-3.5c0-2 .8-4.1 3.5-4.1Z"/>';
      g += '<circle class="gl" cx="-1.2" cy="5.4" r=".9"/>';
    } else {
      g += '<circle class="glass" r="' + r + '"/><circle class="gl" cx="' + (-r * .3).toFixed(1) + '" cy="' + (-r * .3).toFixed(1) + '" r="' + (r * .24).toFixed(1) + '"/>';
    }
    return g + '</g>';
  }

  function fir(x, b, h, cls) {
    var w = h * .62;
    var p = 'M' + x + ' ' + (b - h) + 'L' + (x + w * .28) + ' ' + (b - h * .62) + 'L' + (x + w * .16) + ' ' + (b - h * .62) +
      'L' + (x + w * .4) + ' ' + (b - h * .32) + 'L' + (x + w * .24) + ' ' + (b - h * .32) + 'L' + (x + w * .5) + ' ' + (b - 3) +
      'L' + (x - w * .5) + ' ' + (b - 3) + 'L' + (x - w * .24) + ' ' + (b - h * .32) + 'L' + (x - w * .4) + ' ' + (b - h * .32) +
      'L' + (x - w * .16) + ' ' + (b - h * .62) + 'L' + (x - w * .28) + ' ' + (b - h * .62) + 'Z';
    return '<rect class="trunk" x="' + (x - 1.1) + '" y="' + (b - 3.4) + '" width="2.2" height="3.6"/><path class="'+(cls||'fir')+'" d="' + p + '"/>';
  }
  
  /* ---------- гирлянда ---------- */
  var top = d.querySelector('.top');
  var gHost = null, gW = 0;
  function buildGarland() {
    if (!top) return;
    var W = Math.round(top.clientWidth || innerWidth);
    if (W === gW) return;
    gW = W;
    var span = W < 600 ? 112 : W < 1000 ? 150 : 190;
    var n = Math.max(2, Math.round(W / span));
    span = W / n;
    var sag = W < 600 ? 9 : 12, wire = 'M0 .5', bulbs = '', k = 0;
    for (var i = 0; i < n; i++) {
      var x0 = i * span, x1 = x0 + span, cx = (x0 + x1) / 2, cy = 2 * sag + .5;
      wire += ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + x1.toFixed(1) + ' .5';
      for (var j = 1; j <= 4; j++, k++) {
        var t = j / 5;
        bulbs += bulb(qp(x0, cx, x1, t), qp(.5, cy, .5, t), COLORS[k % 4], (k * 0.41) % 2.6, 3.4, true);
      }
    }
    gHost.innerHTML = '<svg width="' + W + '" height="' + (sag * 2 + 22) + '" viewBox="0 0 ' + W + ' ' + (sag * 2 + 22) + '" focusable="false"><path class="wire" d="' + wire + '"/>' + bulbs + '</svg>';
  }
  if (top) {
    gHost = d.createElement('div');
    gHost.className = 'ny-garland';
    gHost.setAttribute('aria-hidden', 'true');
    top.appendChild(gHost);
    buildGarland();
    var gHid = false;
    var gScroll = function () {
      var h = (window.pageYOffset || 0) > 40;
      if (h !== gHid) { gHid = h; root.classList.toggle('ny-scrolled', h); }
    };
    addEventListener('scroll', gScroll, { passive: true });
    gScroll();
    var gz = 0;
    addEventListener('resize', function () { clearTimeout(gz); gz = setTimeout(buildGarland, 120); }, { passive: true });
  }

  /* ---------- колпак на логотипе и в иконке вкладки ---------- */
  var HAT = '<path d="M3 14.2C3.6 7.6 8.6 3.4 14.6 3.8c2.9.2 5.2 1.6 6.3 3.8-2-.7-3.5.1-3.9 1.7-.3 1.4.4 2.9 1.9 4.9H3Z" fill="#C23B2E"/>' +
    '<rect x="1.6" y="12" width="19.6" height="4.4" rx="2.2" fill="#fff" stroke="rgba(29,31,28,.16)" stroke-width=".6"/>' +
    '<circle cx="21.2" cy="7.9" r="2.5" fill="#fff" stroke="rgba(29,31,28,.16)" stroke-width=".6"/>';
  var mark = d.querySelector('.brand .mark');
  if (mark && mark.parentNode) {
    var wrap = d.createElement('span');
    wrap.className = 'ny-mk';
    mark.parentNode.insertBefore(wrap, mark);
    wrap.appendChild(mark);
    wrap.insertAdjacentHTML('beforeend', '<svg class="ny-hat" viewBox="0 0 24 20" aria-hidden="true" focusable="false">' + HAT + '</svg>');
  }
  var fav = d.querySelector('link[rel="icon"]');
  if (fav) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="18" r="13" fill="#2D5A36"/>' +
      '<path d="M16 10.6c.7 3.8 5.6 5.6 5.6 10.6a5.6 5.6 0 0 1-11.2 0c0-2.2 1-3.8 2.3-5 .2 1.7 1 2.6 2.1 3-.5-3.2-.3-6.4 1.2-8.6Z" fill="#F4F3EF"/>' +
      '<g transform="translate(7.5 -1.5) scale(.9)">' + HAT + '</g></svg>';
    fav.setAttribute('href', 'data:image/svg+xml,' + encodeURIComponent(svg));
  }

  /* ---------- отсчёт до Нового года ---------- */
  var nowEl = d.getElementById('now');
  var cnt = null, cntText = null;
  function plural(n, a, b, c) {
    var m = n % 100, k = n % 10;
    return (m > 10 && m < 20) ? c : (k === 1 ? a : (k >= 2 && k <= 4 ? b : c));
  }
  function updateCount() {
    if (!cnt) return;
    var t = msk(), txt = '';
    if (t.m === 12) {
      var diff = Date.UTC(t.y + 1, 0, 1) - 3 * 36e5 - Date.now();
      if (diff < 0) diff = 0;
      var days = Math.floor(diff / 864e5), hrs = Math.floor(diff % 864e5 / 36e5), mins = Math.floor(diff % 36e5 / 6e4);
      txt = days >= 1 ? 'До Нового года ' + days + ' ' + plural(days, 'день', 'дня', 'дней')
                      : 'До Нового года ' + hrs + ' ч ' + mins + ' мин';
    } else if (t.m === 1 && t.d <= 14) {
      txt = 'С Новым годом!';
    }
    cnt.hidden = !txt;
    if (txt && cntText.textContent !== txt) cntText.textContent = txt;
  }
  if (nowEl && nowEl.parentNode) {
    var row = d.createElement('div');
    row.className = 'now-row';
    nowEl.parentNode.insertBefore(row, nowEl);
    row.appendChild(nowEl);
    cnt = el('<span class="ny-count" hidden><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="m9.6 5 2.4 2.2L14.4 5M9.6 19l2.4-2.2 2.4 2.2"/></svg><span class="ny-count-t">С наступающим Новым годом!</span></span>');
    cntText = cnt.querySelector('.ny-count-t');
    row.appendChild(cnt);
    updateCount();
    setInterval(updateCount, 30000);
  }

  /* ---------- ночная схема доставки: звёзды, луна, ёлки ---------- */
  var routeSvg = d.querySelector('.route-map svg');
  if (routeSvg) {
    var L = [[220, 44], [168, 44], [126, 92], [14, 92]];
    function cub(t) {
      var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
      return [a * L[0][0] + b * L[1][0] + c * L[2][0] + e * L[3][0], a * L[0][1] + b * L[1][1] + c * L[2][1] + e * L[3][1]];
    }
    var trees = [[.30, 24], [.50, 32], [.70, 26], [.86, 19]], g = '', i;
    trees.forEach(function (tr, n) {
      var p = cub(tr[0]), base = p[1] - 10.5;
      g += fir(p[0], base, tr[1]) + fir(440 - p[0], base, tr[1] - (n % 2 ? 1 : 3));
      g += bulb(p[0] + (n % 2 ? -2 : 2), base - tr[1] * .5, COLORS[n % 4], n * .55, 1.5, false).replace('class="halo"', 'class="halo" style="display:none"').replace('class="glass"', 'class="bulb"');
    });
    var stars = [[26, 12], [62, 26], [104, 9], [128, 30], [320, 28], [352, 10], [380, 36], [420, 54]];
    stars.forEach(function (s, n) {
      g += '<circle class="star" cx="' + s[0] + '" cy="' + s[1] + '" r="' + (n % 3 ? 1.3 : 1.9) + '" style="--t:' + (n * .45).toFixed(2) + 's"/>';
    });
    g += '<path class="moon" d="M402 6a8.5 8.5 0 1 0 8.4 11 6.8 6.8 0 0 1-8.4-11Z"/>';
    routeSvg.insertAdjacentHTML('afterbegin', '<g class="ny-deco" aria-hidden="true">' + g + '</g>');
  }

  /* ---------- поздравление перед подвалом ---------- */
  var main = d.querySelector('main');
  if (main) {
    var star = '', R = 13, r = 5.4;
    for (i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      star += (i ? 'L' : 'M') + (120 + Math.cos(ang) * rad).toFixed(1) + ' ' + (25 + Math.sin(ang) * rad).toFixed(1);
    }
    star += 'Z';
    var wires = [[[86, 93], [154, 93], 108], [[74, 149], [166, 149], 172], [[60, 209], [180, 209], 236]], tw = '', tb = '', kk = 0;
    wires.forEach(function (w) {
      var x0 = w[0][0], x1 = w[1][0], y0 = w[0][1], cy = w[2];
      tw += '<path class="wire" d="M' + x0 + ' ' + y0 + ' Q120 ' + cy + ' ' + x1 + ' ' + y0 + '"/>';
      [.14, .38, .62, .86].forEach(function (t) {
        tb += bulb(qp(x0, 120, x1, t), qp(y0, cy, y0, t), COLORS[kk % 4], (kk * .47) % 2.6, 4.3, false);
        kk++;
      });
    });
    var tree = '<svg class="ny-tree" viewBox="0 0 240 262" aria-hidden="true" focusable="false">' +
      '<rect x="110" y="220" width="20" height="26" rx="2" fill="#6B4A32"/>' +
      '<path class="tier" d="M120 112L196 226H44Z" fill="#2C7444" stroke="#2C7444"/>' +
      '<path class="tier" d="M120 70L180 164H60Z" fill="#348650" stroke="#348650"/>' +
      '<path class="tier" d="M120 30L166 108H74Z" fill="#3E9A5C" stroke="#3E9A5C"/>' +
      tw + tb +
      '<g class="star-g"><circle cx="120" cy="25" r="19" fill="#E6B24A" opacity=".22"/><path d="' + star + '" fill="#E6B24A" stroke="#E6B24A" stroke-width="2" stroke-linejoin="round"/></g>' +
      '<ellipse cx="120" cy="247" rx="104" ry="11" fill="#F4F3EF"/>' +
      '<g><rect x="48" y="226" width="32" height="24" rx="3" fill="#C23B2E"/><rect x="61" y="226" width="6" height="24" fill="#E6B24A"/><path d="M64 226c-8-9-14-3-9 0M64 226c8-9 14-3 9 0" fill="none" stroke="#E6B24A" stroke-width="2.2" stroke-linecap="round"/></g>' +
      '<g><rect x="164" y="231" width="28" height="19" rx="3" fill="#E6B24A"/><rect x="175" y="231" width="6" height="19" fill="#C23B2E"/><path d="M178 231c-7-8-12-3-8 0M178 231c7-8 12-3 8 0" fill="none" stroke="#C23B2E" stroke-width="2.2" stroke-linecap="round"/></g>' +
      '</svg>';
    var hill = '<svg class="ny-hill" viewBox="0 0 1000 50" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M0 50V30C110 10 230 8 350 22S600 30 760 20 930 8 1000 18V50Z"/></svg>';
    var sky = '', seed = 7, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (i = 0; i < 26; i++) {
      var sx = 6 + rnd() * 92, sy = 5 + rnd() * 62, ss = rnd() < .3 ? 3 : 2;
      sky += '<i style="left:' + sx.toFixed(1) + '%;top:' + sy.toFixed(1) + '%;width:' + ss + 'px;height:' + ss + 'px;--t:' + (rnd() * 3).toFixed(2) + 's"></i>';
    }
    var forest = '', fx = [[20, 52], [52, 70], [86, 46], [118, 78], [156, 58], [190, 84], [226, 56], [262, 72], [298, 48], [330, 64]];
    fx.forEach(function (f, n) { forest += fir(f[0], 90, f[1], n % 2 ? 'fir2' : 'fir3'); });
    forest = '<svg class="ny-forest" viewBox="0 0 350 92" aria-hidden="true" focusable="false">' + forest + '</svg>';
    var head = t0.m === 1 ? 'С Новым годом!' : 'С наступающим Новым годом!';
    var sec = d.createElement('section');
    sec.className = 'panel ny-greet';
    sec.setAttribute('aria-labelledby', 'ny-title');
    sec.innerHTML = '<div class="ny-greet-text"><h2 id="ny-title">' + head + '</h2>' +
      '<p class="ny-wish">Спасибо, что выбираете нас. Пусть в доме будет тепло, на мангале — жар, а за столом — самые близкие.</p>' +
      '<p class="ny-sign">Ваши Братья Панферовы</p></div><div class="ny-sky" aria-hidden="true">' + sky + '</div>' + forest + hill + tree;
    main.appendChild(sec);
  }

  /* ---------- снег ---------- */
  if (reduce) return;
  var cv = d.createElement('canvas');
  cv.className = 'ny-snow';
  cv.setAttribute('aria-hidden', 'true');
  d.body.appendChild(cv);
  var ctx = cv.getContext && cv.getContext('2d');
  if (!ctx) return;
  var W = 0, H = 0, flakes = [], last = 0, shift = 0, lastY = window.pageYOffset || 0;
  function make(anywhere) {
    var r = 1.5 + Math.random() * 2.4;
    return { x: Math.random() * W, y: anywhere ? Math.random() * H : -6 - Math.random() * 20, r: r,
      vy: 16 + r * 9 + Math.random() * 10, ph: Math.random() * 6.28, sw: .35 + Math.random() * .6, amp: 7 + Math.random() * 14 };
  }
  function size() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.max(24, Math.min(64, Math.round(W * H / 24000)));
    if ((navigator.hardwareConcurrency || 4) <= 2) n = Math.round(n * .6);
    while (flakes.length < n) flakes.push(make(true));
    flakes.length = n;
  }
  size();
  var sz = 0;
  addEventListener('resize', function () { clearTimeout(sz); sz = setTimeout(size, 150); }, { passive: true });
  addEventListener('scroll', function () {
    var y = window.pageYOffset || 0;
    shift += y - lastY; lastY = y;
  }, { passive: true });
  function frame(ts) {
    var dt = Math.min(.05, (ts - (last || ts)) / 1000);
    last = ts;
    var sh = Math.max(-120, Math.min(120, shift));
    shift = 0;
    ctx.clearRect(0, 0, W, H);
    ctx.beginPath();
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.vy * dt - sh * (.12 + f.r * .05);
      if (f.y > H + 8) { flakes[i] = f = make(false); }
      else if (f.y < -30) { f.y = H + 6; f.x = Math.random() * W; }
      var x = f.x + Math.sin(ts / 1000 * f.sw + f.ph) * f.amp;
      ctx.moveTo(x + f.r, f.y);
      ctx.arc(x, f.y, f.r, 0, 6.2832);
    }
    ctx.fillStyle = 'rgba(255,255,255,.94)';
    ctx.strokeStyle = 'rgba(96,130,158,.62)';
    ctx.lineWidth = .8;
    ctx.fill();
    ctx.stroke();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  d.addEventListener('visibilitychange', function () { last = 0; });
})();
