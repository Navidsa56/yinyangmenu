/* تم کریسمس مینیمال: برف ریز + چراغ‌های آویز + یه تبریک کوچیک.
   با فیلد "xmas": true توی menu.json روشن می‌شه (از پنل ادمین کنترل می‌شه).
   پیش‌نمایش بدون ثبت: آدرس سایت + ‎?xmas=1‎   |   خاموش اجباری: ‎?xmas=0‎ */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, raf = 0, nodes = [];

  /* ---------- چراغ‌ها: سیم + دو گروه لامپ که به‌نوبت چشمک می‌زنن ---------- */
  var BULBS = [[15, 8.75, '#e5484d'], [30, 11, '#f5c451'], [45, 8.75, '#3fb67b'],
               [75, 8.75, '#e5484d'], [90, 11, '#f5c451'], [105, 8.75, '#3fb67b']];
  var WIRE = '<path d="M0 2C20 14 40 14 60 2C80 14 100 14 120 2" fill="none" stroke="#8a8a82" stroke-opacity=".6"/>';
  function bulbs(idx) {
    return idx.map(function (i) {
      var b = BULBS[i];
      return '<line x1="' + b[0] + '" y1="' + b[1] + '" x2="' + b[0] + '" y2="' + (b[1] + 2.5) + '" stroke="#777"/>' +
             '<circle cx="' + b[0] + '" cy="' + (b[1] + 6) + '" r="6.5" fill="' + b[2] + '" opacity=".2"/>' +
             '<ellipse cx="' + b[0] + '" cy="' + (b[1] + 6) + '" rx="2.6" ry="3.4" fill="' + b[2] + '"/>';
    }).join('');
  }
  function uri(inner) {
    return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="24" viewBox="0 0 120 24">' + inner + '</svg>') + '")';
  }
  function css() {
    return '.xm-lights{position:fixed;top:env(safe-area-inset-top,0px);left:0;right:0;height:24px;pointer-events:none;z-index:25;background:' + uri(WIRE) + ' repeat-x 0 0/120px 24px}' +
      '.xm-lights:before,.xm-lights:after{content:"";position:absolute;inset:0;background-repeat:repeat-x;background-size:120px 24px}' +
      '.xm-lights:before{background-image:' + uri(bulbs([0, 2, 4])) + ';animation:xmA 3s ease-in-out infinite}' +
      '.xm-lights:after{background-image:' + uri(bulbs([1, 3, 5])) + ';animation:xmB 3s ease-in-out infinite}' +
      '@keyframes xmA{0%,100%{opacity:1}50%{opacity:.25}}@keyframes xmB{0%,100%{opacity:.25}50%{opacity:1}}' +
      '.xm-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:18}' +
      '.xm-hi{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 90px);z-index:26;transform:translate(-50%,-10px);opacity:0;pointer-events:none;white-space:nowrap;' +
      'padding:6px 18px;border-radius:999px;font-size:13px;font-weight:600;letter-spacing:.2px;font-family:inherit;' +
      'color:var(--fg,#f5f4f0);background:color-mix(in srgb,var(--bg,#090909) 82%,transparent);border:1px solid var(--line,rgba(255,255,255,.18));' +
      'backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);transition:opacity .6s ease,transform .6s cubic-bezier(.22,.9,.3,1)}' +
      '.xm-hi.on{opacity:1;transform:translate(-50%,0)}' +
      '@media(prefers-reduced-motion:reduce){.xm-lights:before,.xm-lights:after{animation:none}}';
  }

  /* ---------- برف ---------- */
  function isDark() {
    var m = (getComputedStyle(document.body).backgroundColor || '').match(/[\d.]+/g);
    if (!m || (m.length > 3 && +m[3] === 0)) m = (getComputedStyle(document.documentElement).backgroundColor || '').match(/[\d.]+/g);
    return !m || (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 128;
  }
  function snow(cv) {
    var x = cv.getContext('2d'), W = 0, H = 0, fl = [], last = 0, n = 0, dark = isDark();
    function size() { var d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
    function mk(top) { return { x: Math.random() * W, y: top ? -8 : Math.random() * H, r: .8 + Math.random() * 1.8, v: .3 + Math.random() * .6, s: Math.random() * 6.3, a: .35 + Math.random() * .5 }; }
    size();
    for (var i = 0, N = Math.round(Math.max(18, Math.min(46, W / 24))); i < N; i++) fl.push(mk(false));
    addEventListener('resize', size);
    function tick(t) {
      var k = Math.min(2.5, (t - last) / 16.7 || 1); last = t;
      if (!(n++ % 90)) dark = isDark();
      x.clearRect(0, 0, W, H);
      var rgb = dark ? '255,255,255' : '96,124,160';
      for (var j = 0; j < fl.length; j++) {
        var f = fl[j];
        f.s += .012 * k; f.y += f.v * k; f.x += Math.sin(f.s) * .35 * k;
        if (f.y > H + 8) fl[j] = f = mk(true);
        if (f.x < -10) f.x = W + 10; else if (f.x > W + 10) f.x = -10;
        x.fillStyle = 'rgba(' + rgb + ',' + f.a + ')';
        x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.2832); x.fill();
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  /* ---------- تبریک کوچیک (هر نشست فقط یک‌بار) ---------- */
  function greet(force) {
    try { if (!force && sessionStorage.getItem('xm-hi')) return; sessionStorage.setItem('xm-hi', '1'); } catch (e) {}
    var g = document.createElement('div');
    g.className = 'xm-hi'; g.setAttribute('role', 'status'); g.textContent = '❄ کریسمس مبارک';
    document.body.appendChild(g); nodes.push(g);
    requestAnimationFrame(function () { requestAnimationFrame(function () { g.classList.add('on'); }); });
    setTimeout(function () { g.classList.remove('on'); setTimeout(function () { g.remove(); }, 800); }, 5200);
  }

  function on(force) {
    if (document.getElementById('xm-css')) return;
    var s = document.createElement('style'); s.id = 'xm-css'; s.textContent = css(); document.head.appendChild(s); nodes.push(s);
    document.documentElement.classList.add('xmas');
    var l = document.createElement('div'); l.className = 'xm-lights'; l.setAttribute('aria-hidden', 'true'); document.body.appendChild(l); nodes.push(l);
    if (!reduce) { var c = document.createElement('canvas'); c.className = 'xm-snow'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); nodes.push(c); snow(c); }
    greet(force);
  }
  function off() {
    cancelAnimationFrame(raf);
    nodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); }); nodes = [];
    document.documentElement.classList.remove('xmas');
  }
  window.YYXmas = { on: on, off: off };

  var q = new URLSearchParams(location.search).get('xmas');
  if (q === '1') return on(true);
  if (q === '0') return;
  fetch('menu.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.xmas) on(); })
    .catch(function () {});
})();
