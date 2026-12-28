/* Arth & Vidya — the living home page (v44, round 3). Home page only. No tracking, no network except the
   same YouTube list the members' pages already use (through pillars.js).
   1. river -> path, cut into the ground, + gold coin trail that draws itself as you scroll
   2. coin game: 24 coins (the same 24 on every screen size); a tapped coin flies to the coin counter beside the sticker book
   3. sticker book: four stickers to earn; small toast, never a blocking popup; all kept on this device only
   4. sounds: made in the browser (no audio files), OFF until the child or parent switches them on
   5. living mascots: run cycle, wing cycle, blink, page-turn, wave; a Hindi speech bubble on tap
   6. the TV: a swipeable row of real episodes, with drawn placeholder cards if pictures cannot load
   Everything here is optional: if this file fails, the page, the links and the join / login flow still work. */
(function () {
  var home = document.getElementById('v-home'), svg = document.getElementById('w-journey'), layer = document.getElementById('w-coins');
  if (!home || !svg || !layer) return;
  var NS = 'http://www.w3.org/2000/svg', KEY = 'av-home-coins', SKEY = 'av-home-stickers', SNDKEY = 'av-home-sound', TRAIL_N = 22, RIVER = '#58C1E8';
  var TUFT = ['#3FA35A', '#3FA35A', '#2F9450', '#C8962E', '#C8774A', '#2E7D6B', '#2E6F7D', '#D29A5E'];
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var DOCKKEEP = [], S = null, lastW = 0, lastH = 0, shown = -1, COINS = [], gidN = 0;
  function $(i) { return document.getElementById(i); }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function f(v) { return Math.round(v * 10) / 10; }
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function blob(P) {
    var n = P.length, d = 'M' + f(P[0][0]) + ' ' + f(P[0][1]);
    for (var i = 0; i < n; i++) { var p0 = P[(i + n - 1) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]); }
    return d + 'z';
  }
  function ring(cx, cy, rx, ry, n, R, amp, rot) {
    var P = [], a0 = R() * 6.28, c = Math.cos(rot), s = Math.sin(rot);
    for (var i = 0; i < n; i++) { var a = a0 + (i + (R() - .5) * .5) * 6.2832 / n, k = 1 + (R() - .5) * 2 * amp, x = rx * k * Math.cos(a), y = ry * k * Math.sin(a); P.push([cx + x * c - y * s, cy + x * s + y * c]); }
    return P;
  }
  function stroke(P, w) {
    var n = P.length, L = [], Rr = [];
    for (var i = 0; i < n; i++) { var a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1, t = Math.sin(Math.PI * i / (n - 1)) * w / 2;
      L.push([P[i][0] - dy / l * t, P[i][1] + dx / l * t]); if (i > 0 && i < n - 1) Rr.unshift([P[i][0] + dy / l * t, P[i][1] - dx / l * t]); }
    return blob(L.concat(Rr));
  }
  /* every coin is drawn fresh (so no two are the same) and shaded to look round and shiny */
  function coinSVG(r, R) {
    var s = el('svg', { viewBox: '-24 -24 48 48', 'aria-hidden': 'true' }), id = 'wc' + (gidN++), rot = (R() - .5) * 1.2, sq = .78 + R() * .22, k = r / 26;
    var d = el('defs', {}), g = el('radialGradient', { id: id, cx: .36, cy: .3, r: .8 });
    [['0', '#FFEE9A'], ['.6', '#F6B420'], ['1', '#C98300']].forEach(function (q) { g.appendChild(el('stop', { offset: q[0], 'stop-color': q[1] })); }); d.appendChild(g); s.appendChild(d);
    s.appendChild(el('path', { d: blob(ring(r * .06, r * .16, r * 1.03, r * sq * 1.03, 9, R, .03, rot)), fill: '#A86800' }));
    s.appendChild(el('path', { d: blob(ring(0, 0, r, r * sq, 9, R, .035, rot)), fill: 'url(#' + id + ')' }));
    s.appendChild(el('path', { d: blob(ring(-r * .03, -r * .04, r * .73, r * .73 * sq, 8, R, .04, rot)), fill: '#FFE38A', opacity: .55 }));
    function T(pts) { return pts.map(function (p) { return [(p[0] + (R() - .5) * .8) * k, (p[1] + (R() - .5) * .8) * k * (sq * .5 + .5)]; }); }
    s.appendChild(el('path', { d: stroke(T([[-8, -12], [0, -12.6], [9, -12]]), 3.6 * k) + stroke(T([[-8, -5.5], [1, -5], [9, -5.6]]), 3.2 * k) + stroke(T([[-3, -12], [4, -9.5], [2, -3.5], [-8, -1.5]]), 3.8 * k) + stroke(T([[-8, -1.5], [-1, 6], [6, 14]]), 4 * k), fill: '#9A5C00' }));
    s.appendChild(el('path', { d: stroke([[-r * .62, -r * .3 * sq], [-r * .4, -r * .62 * sq], [-r * .05, -r * .76 * sq]], r * .16), fill: '#fff', opacity: .8 }));
    return s;
  }

  /* ================= sounds: synthesised here, off by default ================= */
  var sndOn = false, AC = null, sndBtn = $('w-snd');
  try { sndOn = localStorage.getItem(SNDKEY) === '1'; } catch (e) {}
  function ac() { if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); } if (AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f0, f1, t0, dur, type, vol) { var a = ac(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol || .18, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .03); }
  var SFX = {
    clink: function () { tone(2093, 0, 0, .12, 'triangle', .15); tone(3136, 0, .05, .22, 'sine', .13); tone(4186, 0, .09, .26, 'sine', .05); },
    chirp: function () { tone(1800, 2900, 0, .09, 'sine', .13); tone(2300, 3400, .13, .1, 'sine', .12); tone(2000, 2600, .27, .08, 'sine', .09); },
    pop: function () { tone(420, 160, 0, .09, 'sine', .18); },
    sticker: function () { tone(784, 0, 0, .14, 'triangle', .15); tone(1175, 0, .12, .28, 'triangle', .15); },
    jingle: function () { [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0, i * .11, .26, 'triangle', .14); }); }
  };
  function sfx(n) { if (sndOn && SFX[n]) { try { SFX[n](); } catch (e) {} } }
  function sndShow() { if (!sndBtn) return; sndBtn.setAttribute('aria-pressed', sndOn ? 'true' : 'false'); sndBtn.setAttribute('aria-label', sndOn ? 'Sound is on. Tap to turn sound off.' : 'Sound is off. Tap to turn sound on.'); }
  if (sndBtn) sndBtn.addEventListener('click', function () { sndOn = !sndOn; try { localStorage.setItem(SNDKEY, sndOn ? '1' : '0'); } catch (e) {} sndShow(); sfx('pop'); });
  sndShow();
  document.addEventListener('pointerdown', function (e) { if (sndOn && e.target.closest && e.target.closest('.w-btn,.w-tap,.w-play,.w-knob,.nav-cta,.w-wa,#w-book-btn')) sfx('pop'); }, { passive: true });

  /* ================= coin game + sticker book (this device only) ================= */
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && v.got ? v.got.filter(function (x) { return typeof x === 'string'; }) : []; } catch (e) { return []; } }
  function save(g) { try { localStorage.setItem(KEY, JSON.stringify({ got: g })); } catch (e) {} }
  function loadS() { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) { return {}; } }
  var got = load(), stk = loadS(), countEl = $('w-count'), ctBox = countEl ? countEl.parentNode : null, logo = ctBox, hint = null;
  var dock = $('w-dock'), book = $('w-book'), bookBtn = $('w-book-btn'), dot = $('w-dot'), toastEl = $('w-toast'), toastT = 0, toastQ = [], lastFocus = null;
  var NAMES = { coin10: 'Coin Finder', allcoins: 'Gullak Champion', mitthu: "Mitthu's Friend", riddle: 'Riddle Master' };
  function idOf(c) { return c.getAttribute('data-id'); }
  function count() { var k = 0; COINS.forEach(function (c) { if (got.indexOf(idOf(c)) !== -1) k++; }); return k; }
  function refresh() {
    setTimeout(dockCheck, 0);
    var n = COINS.length, k = 0; COINS.forEach(function (c) { var g = got.indexOf(idOf(c)) !== -1; c.classList.toggle('got', g); c.tabIndex = -1; if (g) k++; });
    if (countEl) { ctBox.hidden = !k; countEl.textContent = k; ctBox.setAttribute('aria-label', k + ' of ' + n + ' coins collected'); }
    if (hint) hint.hidden = k > 0;
    var s = 0; for (var q in NAMES) if (stk[q]) s++;
    if (dot) { dot.hidden = !s; dot.textContent = s; }
    if (book) { [].forEach.call(book.querySelectorAll('[data-stk]'), function (li) { li.classList.toggle('locked', !stk[li.getAttribute('data-stk')]); }); var p = $('w-book-p'); if (p) p.textContent = s + ' of 4 stickers · ' + k + ' of ' + n + ' coins'; }
    return k;
  }
  function toast(html) {
    if (!toastEl) return; if (!toastEl.hidden) { toastQ.push(html); return; }
    toastEl.innerHTML = '<div>' + html + '</div>'; toastEl.hidden = false; clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.hidden = true; if (toastQ.length) toast(toastQ.shift()); }, 4700);
  }
  if (toastEl) toastEl.addEventListener('click', function () { clearTimeout(toastT); toastEl.hidden = true; if (toastQ.length) toast(toastQ.shift()); });
  function award(key) {
    if (stk[key] || !NAMES[key]) return; stk[key] = 1; try { localStorage.setItem(SKEY, JSON.stringify(stk)); } catch (e) {}
    var li = book && book.querySelector('[data-stk="' + key + '"]'), art = li ? li.querySelector('svg').outerHTML : ''; if (li) li.classList.add('new');
    toast(art + '<p>' + (key === 'allcoins' ? '<span lang="hi">शाबाश!</span> ' : '') + 'New sticker<span>' + NAMES[key] + '</span></p>'); sfx(key === 'allcoins' ? 'jingle' : 'sticker'); refresh();
  }
  function collect(c) {
    var id = idOf(c); if (!id || got.indexOf(id) !== -1) return; got.push(id); save(got); sfx('clink');
    var r = c.getBoundingClientRect(), gul = window.__avGullak && window.__avGullak(), to = (gul || (ctBox && !ctBox.hidden ? ctBox : $('w-book-btn')) || document.body).getBoundingClientRect();
    function land() { if (gul) { gul.classList.remove('hop'); void gul.offsetWidth; gul.classList.add('hop'); var pl = document.createElement('span'); pl.className = 'w-plus'; pl.textContent = '+₹1'; pl.style.left = '38%'; pl.style.top = '70%'; gul.parentNode.appendChild(pl); if (pl.animate) pl.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-60px)', opacity: 0 }], { duration: 900 }).onfinish = function () { pl.remove(); }; else setTimeout(function () { pl.remove(); }, 900); } if (logo) { logo.classList.remove('bump'); void logo.offsetWidth; logo.classList.add('bump'); } var k = refresh(); if (k >= 10) award('coin10'); if (k >= COINS.length && COINS.length) award('allcoins'); }
    if (!reduce && c.animate && (logo || gul)) {
      var fly = document.createElement('div'); fly.className = 'w-fly'; fly.style.left = r.left + 'px'; fly.style.top = r.top + 'px'; fly.style.width = r.width + 'px'; fly.style.height = r.height + 'px';
      fly.appendChild(c.firstChild.cloneNode(true)); document.body.appendChild(fly);
      var dx = to.left + to.width / 2 - r.left - r.width / 2, dy = to.top + to.height / 2 - r.top - r.height / 2;
      fly.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(' + dx * .4 + 'px,' + (dy * .4 - 50) + 'px) scale(1.15)', offset: .35 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.35)' }], { duration: 650, easing: 'cubic-bezier(.5,0,.6,1)' }).onfinish = function () { fly.remove(); land(); };
      c.classList.add('got');
    } else land();
  }
  function openBook() { if (!book) return; lastFocus = document.activeElement; refresh(); book.hidden = false; var x = $('w-book-x'); if (x) x.focus({ preventScroll: true }); }
  function closeBook() { if (!book || book.hidden) return; book.hidden = true; [].forEach.call(book.querySelectorAll('.new'), function (li) { li.classList.remove('new'); }); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }
  if (bookBtn) bookBtn.addEventListener('click', openBook);
  ['w-book-x', 'w-book-close'].forEach(function (i) { if ($(i)) $(i).addEventListener('click', closeBook); });
  if (book) book.addEventListener('click', function (e) { if (e.target === book) closeBook(); });
  if ($('w-replay')) $('w-replay').addEventListener('click', function () { got = []; save(got); refresh(); closeBook(); toast('<p>The coins are back<span>Find all ' + COINS.length + ' again!</span></p>'); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') closeBook(); });
  home.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.w-coin'); if (c) { e.preventDefault(); collect(c); } });
  var rb = $('rd-b'); if (rb) rb.addEventListener('click', function () { setTimeout(function () { var a = $('rd-a'); if (a && !a.hidden) award('riddle'); }, 30); });
  if (dock) dock.hidden = false;
  /* "Join free / Log in": one button that opens a small chooser. Signed-in families never see it (nav.js turns it into "My account"). */
  var choose = $('w-choose'), chFocus = null, signed = false; try { signed = !!localStorage.getItem('sb-cdcudodgaprfrrpigavp-auth-token'); } catch (e) {}
  function closeChoose(back) { if (!choose || choose.hidden) return; choose.hidden = true; if (back && chFocus && chFocus.focus) chFocus.focus({ preventScroll: true }); }
  if (signed) { [].forEach.call(document.querySelectorAll('[data-corner]'), function (a) { a.setAttribute('href', '/' + a.getAttribute('data-corner')); a.removeAttribute('aria-label'); var l = a.querySelector('.w-lock'); if (l) l.style.display = 'none'; }); }
  else if (choose) {
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-chooser]'); if (!t) return; e.preventDefault(); sfx('pop'); chFocus = t.offsetWidth ? t : $('mm-open'); choose.hidden = false; var f = choose.querySelector('.w-pick'); if (f) f.focus({ preventScroll: true }); });
    choose.addEventListener('click', function (e) { if (e.target === choose || (e.target.closest && e.target.closest('#w-choose-x'))) closeChoose(true); else if (e.target.closest && e.target.closest('[data-go]')) closeChoose(false); });
    choose.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); closeChoose(true); return; }
      if (e.key !== 'Tab') return; var fs = choose.querySelectorAll('button'), first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } });
  }

  /* ================= 1. river / path ribbon + trail ================= */
  function rectOf(e, hb, px, py) { var r = e.getBoundingClientRect(); return [r.left - hb.left - px, r.top - hb.top - py, r.right - hb.left + px, r.bottom - hb.top + py]; }
  function build() {
    if (home.hidden || !home.offsetWidth) return;
    var hb = home.getBoundingClientRect(), W = hb.width, H = home.offsetHeight;
    if (Math.abs(W - lastW) < 1 && Math.abs(H - lastH) < 1 && S) return;
    lastW = W; lastH = H; shown = -1;
    var big = W >= 760, sc = big ? Math.min(1.7, W / 640) : Math.min(1, W / 390), R = rng(44);
    var wps = [].map.call(home.querySelectorAll('.wp'), function (e) { var r = e.getBoundingClientRect(); return [r.left - hb.left, r.top - hb.top, (+e.getAttribute('data-w') || 30) * sc]; });
    if (wps.length < 3) return;
    var X = [], Y = [], Wd = [], Ln = [0], n = wps.length, i, j;
    for (i = 0; i < n - 1; i++) {
      var p0 = wps[Math.max(0, i - 1)], p1 = wps[i], p2 = wps[i + 1], p3 = wps[Math.min(n - 1, i + 2)];
      var dist = Math.sqrt((p2[0] - p1[0]) * (p2[0] - p1[0]) + (p2[1] - p1[1]) * (p2[1] - p1[1])), m = Math.max(4, Math.ceil(dist / 7));
      for (j = (i ? 1 : 0); j <= m; j++) { var t = j / m, t2 = t * t, t3 = t2 * t;
        X.push(.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3));
        Y.push(.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3));
        var e = t * t * (3 - 2 * t); Wd.push(p1[2] + (p2[2] - p1[2]) * e); }
    }
    var N = X.length, NX = [], NY = [];
    for (i = 1; i < N; i++) Ln[i] = Ln[i - 1] + Math.sqrt((X[i] - X[i - 1]) * (X[i] - X[i - 1]) + (Y[i] - Y[i - 1]) * (Y[i] - Y[i - 1]));
    for (i = 0; i < N; i++) { var a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), dx = X[b] - X[a], dy = Y[b] - Y[a], l = Math.sqrt(dx * dx + dy * dy) || 1; NX[i] = -dy / l; NY[i] = dx / l; }
    var total = Ln[N - 1], ph1 = R() * 6, ph2 = R() * 6;
    function pt(i, off) { return [X[i] + NX[i] * off, Y[i] + NY[i] * off]; }
    function half(i, side) { var l = Ln[i]; return Wd[i] / 2 * (1 + .14 * Math.sin(l / 41 + ph1 + side) + .07 * Math.sin(l / 13 + ph2 * side)); }
    var dl = '', dr = '', el1 = '', er = '';
    for (i = 0; i < N; i++) { var A = pt(i, half(i, 1)), B = pt(i, -half(i, 2)); dl += (i ? 'L' : 'M') + f(A[0]) + ' ' + f(A[1]); dr = 'L' + f(B[0]) + ' ' + f(B[1]) + dr; }
    function lens(i0, i1, off, w) { var P = []; for (var q = i0; q <= i1; q++) P.push(pt(q, off)); return P.length > 1 ? stroke(P, w) : ''; }
    function at(len) { var lo = 0, hi = N - 1; while (lo < hi) { var mid = (lo + hi) >> 1; if (Ln[mid] < len) lo = mid + 1; else hi = mid; } return lo; }
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute('viewBox', '0 0 ' + f(W) + ' ' + f(H)); svg.setAttribute('width', W); svg.setAttribute('height', H);
    var defs = el('defs', {}), gr = el('linearGradient', { id: 'wj-g', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 0, y2: H });
    [].forEach.call(home.querySelectorAll('.w-sec[data-rib]'), function (s) { var top = s.offsetTop, h = s.offsetHeight, c = s.getAttribute('data-rib');
      gr.appendChild(el('stop', { offset: f((top + h * .12) / H * 1000) / 1000, 'stop-color': c })); gr.appendChild(el('stop', { offset: f((top + h * .86) / H * 1000) / 1000, 'stop-color': c })); });
    defs.appendChild(gr); svg.appendChild(defs);
    /* ---- the channel is cut into the ground: soft outer shadow, lit lip, dark inner edge, light centre, then life on the banks */
    var secs = [].map.call(home.querySelectorAll('.w-sec[data-rib]'), function (s, q) { return { top: s.offsetTop, bot: s.offsetTop + s.offsetHeight, river: s.getAttribute('data-rib').toUpperCase() === RIVER.toUpperCase(), dark: s.classList.contains('w-dark'), tuft: TUFT[q % TUFT.length] }; });
    function secAt(y) { for (var q = 0; q < secs.length; q++) if (y < secs[q].bot) return secs[q]; return secs[secs.length - 1]; }
    var rib = dl + dr + 'z', cp = el('clipPath', { id: 'wj-c' }); cp.appendChild(el('path', { d: rib })); defs.appendChild(cp);
    svg.appendChild(el('path', { d: rib, fill: 'none', stroke: '#2A1E12', 'stroke-opacity': .13, 'stroke-width': 13, 'stroke-linejoin': 'round' }));
    svg.appendChild(el('path', { d: rib, fill: 'none', stroke: '#FFF7DC', 'stroke-opacity': .5, 'stroke-width': 5, 'stroke-linejoin': 'round' }));
    svg.appendChild(el('path', { d: rib, fill: 'url(#wj-g)' }));
    var inner = el('g', { 'clip-path': 'url(#wj-c)' }); svg.appendChild(inner);
    var cl = '', cr2 = ''; for (i = 0; i < N; i++) { var hc = Wd[i] * .2, A2 = pt(i, hc), B2 = pt(i, -hc); cl += (i ? 'L' : 'M') + f(A2[0]) + ' ' + f(A2[1]); cr2 = 'L' + f(B2[0]) + ' ' + f(B2[1]) + cr2; }
    inner.appendChild(el('path', { d: cl + cr2 + 'z', fill: '#fff', opacity: .13 }));
    inner.appendChild(el('path', { d: rib, fill: 'none', stroke: '#10243E', 'stroke-opacity': .3, 'stroke-width': 9, transform: 'translate(0 3.5)' }));
    inner.appendChild(el('path', { d: rib, fill: 'none', stroke: '#fff', 'stroke-opacity': .22, 'stroke-width': 4, transform: 'translate(0 -3)' }));
    var ripples = '', pebbles = '', tracks = '', stones = '', stonesHi = '', stonesSh = '', tufts = {}, len, sx;
    for (len = 26; len < total - 16; len += 30 + R() * 44) {
      i = at(len); var hw = Wd[i] / 2, sec = secAt(Y[i]); if (hw < 5) continue;
      if (sec.river) { var j2 = Math.min(N - 1, i + 2 + Math.floor(R() * 3)), off = (R() - .5) * hw * 1.2, P = [], q; for (q = i; q <= j2; q++) { var pp = pt(q, off + Math.sin((q - i) * 1.6) * 1.6); P.push(pp); } if (P.length > 1) ripples += stroke(P, 1.8 + R() * 1.6); }
      else { if (R() < .6) pebbles += blob(ring(X[i] + NX[i] * (R() - .5) * hw * 1.3, Y[i] + NY[i] * (R() - .5) * hw * 1.3, 1.8 + R() * 2.6, 1.4 + R() * 1.8, 6, R, .15, R() * 3)); else tracks += lens(i, Math.min(N - 1, i + 3), (R() < .5 ? 1 : -1) * hw * .35, 2.2 + R() * 1.4); }
    }
    for (len = 40; len < total - 30; len += 90 + R() * 90) {
      i = at(len); var hw2 = half(i, 1); if (hw2 < 7) continue; var side = R() < .5 ? 1 : -1, n3 = 1 + Math.floor(R() * 2.4);
      for (var s3 = 0; s3 < n3; s3++) { var i3 = Math.min(N - 1, i + s3 * 2), c0 = pt(i3, side * (hw2 + 1 + R() * 3)), rx = 4 + R() * 4.5, ry = 3 + R() * 2.6, rot = R() * 1.2 - .6;
        stonesSh += blob(ring(c0[0] + 1, c0[1] + 2.5, rx * 1.05, ry, 7, R, .08, rot)); stones += blob(ring(c0[0], c0[1], rx, ry, 7, R, .1, rot)); stonesHi += blob(ring(c0[0] - rx * .2, c0[1] - ry * .3, rx * .5, ry * .4, 6, R, .1, rot)); }
    }
    for (len = 18; len < total - 12; len += 34 + R() * 46) {
      i = at(len); var hw4 = half(i, 1); if (hw4 < 6) continue; var sd = R() < .5 ? 1 : -1, b0 = pt(i, sd * (hw4 - 1.5)), col = secAt(Y[i]).tuft, d4 = '';
      for (var bl = 0, nb = 3 + Math.floor(R() * 3); bl < nb; bl++) { var bx = b0[0] + (bl - nb / 2) * 3.2 + R() * 1.5, h4 = 7 + R() * 8, lean = (bl - nb / 2) * 2.2 + (R() - .5) * 3; d4 += stroke([[bx, b0[1] + 2], [bx + lean * .4, b0[1] - h4 * .5], [bx + lean, b0[1] - h4]], 3.2); }
      tufts[col] = (tufts[col] || '') + d4;
    }
    if (ripples) inner.appendChild(el('path', { d: ripples, fill: '#fff', opacity: .6 }));
    if (tracks) inner.appendChild(el('path', { d: tracks, fill: '#5B3A1A', opacity: .13 }));
    if (pebbles) inner.appendChild(el('path', { d: pebbles, fill: '#fff', opacity: .4 }));
    if (stones) { svg.appendChild(el('path', { d: stonesSh, fill: '#1F2A44', opacity: .22 })); svg.appendChild(el('path', { d: stones, fill: '#A8A296' })); svg.appendChild(el('path', { d: stonesHi, fill: '#E4DFD2', opacity: .8 })); }
    for (var tc in tufts) svg.appendChild(el('path', { d: tufts[tc], fill: tc }));
    /* thin gold thread: the line that literally draws itself (stroke-dashoffset tied to scroll) */
    var dc = ''; for (i = 0; i < N; i++) dc += (i ? 'L' : 'M') + f(X[i]) + ' ' + f(Y[i]);
    var thread = el('path', { d: dc, fill: 'none', stroke: '#B97400', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-dasharray': f(total) + ' ' + f(total), 'stroke-dashoffset': reduce ? 0 : f(total), opacity: .55 });
    svg.appendChild(thread);
    var groups = [], cur = '', curL = 0;
    for (len = 8; len < total - 10; len += 26) { i = at(len); var j3 = at(len + 15); if (j3 <= i) continue; cur += lens(i, j3, 0, 4.6); if (len - curL > 90) { groups.push([curL, cur]); cur = ''; curL = len; } }
    if (cur) groups.push([curL, cur]);
    var dashes = groups.map(function (g) { var p = el('path', { d: g[1], fill: '#F6B420', stroke: '#B97400', 'stroke-width': .8, 'class': 'jd' }); svg.appendChild(p); return [g[0], p]; });
    /* coins: always the same 24 (2 in the hero + 22 along the trail), never on text, buttons, the film, the TV or a character */
    var keep = [].map.call(home.querySelectorAll('[data-keep] h1,[data-keep] h2,[data-keep] p,[data-keep] .w-go>*,[data-keep]>button,[data-keep-box]'), function (e) { return rectOf(e, hb, 14, 12); });
    [].forEach.call(home.querySelectorAll('.w-ch'), function (e) { var r = e.getBoundingClientRect(), ix = r.width * .12, iy = r.height * .06; keep.push([r.left - hb.left + ix, r.top - hb.top + iy, r.right - hb.left - ix, r.bottom - hb.top - iy]); });
    /* never on the wooden 'Meet …' signs */
    [].forEach.call(home.querySelectorAll('.w-sign'), function (e) { keep.push(rectOf(e, hb, 10, 8)); });
    /* nothing to collect behind the running Arth: coins belong in front of him */
    [].forEach.call(home.querySelectorAll('.w-arthrun'), function (e) { var r = e.getBoundingClientRect(); keep.push([r.left - hb.left - r.width * 2.2, r.top - hb.top - 90, r.right - hb.left, r.bottom - hb.top + 30]); });
    var used = [], half44 = big ? 27 : 24;
    function clear(x, y, r) { for (var q = 0; q < keep.length; q++) { var k = keep[q]; if (x + r > k[0] && x - r < k[2] && y + r > k[1] && y - r < k[3]) return false; } for (q = 0; q < used.length; q++) { var ddx = used[q][0] - x, ddy = used[q][1] - y; if (ddx * ddx + ddy * ddy < 82 * 82) return false; } return x > r + 2 && x < W - r - 2; }
    while (layer.firstChild) layer.removeChild(layer.firstChild);
    COINS = []; var trail = [];
    [].forEach.call(home.querySelectorAll('.w-coin.w-static'), function (c, q) { if (!c.firstChild) c.appendChild(coinSVG(big ? 17 : 15, rng(900 + q))); c.setAttribute('data-id', 's' + q); c.classList.add('on'); COINS.push(c); var r = c.getBoundingClientRect(); used.push([r.left - hb.left + r.width / 2, r.top - hb.top + r.height / 2]); });
    for (var ck = 0; ck < TRAIL_N; ck++) {
      var target = 30 + (total - 44) * (ck + .5) / TRAIL_N, found = -1;
      for (var dd = 0; dd < total && found < 0; dd += 10) { var opts = dd ? [target + dd, target - dd] : [target]; for (var oi = 0; oi < opts.length && found < 0; oi++) { if (opts[oi] < 16 || opts[oi] > total - 6) continue; var ii = at(opts[oi]); if (clear(X[ii], Y[ii], half44)) found = ii; } }
      if (found < 0) found = at(target);
      var r = (big ? 16 : 13.5) * (.9 + R() * .25), c = document.createElement('button'); c.type = 'button'; c.className = 'w-coin'; c.setAttribute('aria-label', 'Coin'); c.setAttribute('data-id', 't' + ck); c.style.left = f(X[found]) + 'px'; c.style.top = f(Y[found]) + 'px';
      c.appendChild(coinSVG(r, R)); layer.appendChild(c); trail.push([Ln[found], c]); COINS.push(c); used.push([X[found], Y[found]]);
    }
    hint = null;
    if (COINS.length) { var first = COINS[0], fr = first.getBoundingClientRect(); hint = document.createElement('span'); hint.className = 'w-hint'; hint.textContent = 'Tap the coins!';
      hint.style.left = Math.max(6, Math.min(W - 136, fr.left - hb.left - 6)) + 'px'; hint.style.top = (fr.bottom - hb.top + 1) + 'px'; layer.appendChild(hint); }
    var maxY = [], mm = -1e9; for (i = 0; i < N; i++) { mm = Math.max(mm, Y[i]); maxY[i] = mm; }
    /* text, links and buttons the floating dock must never sit on (page positions) */
    DOCKKEEP = [].map.call(document.querySelectorAll('#v-home [data-keep] h1,#v-home [data-keep] h2,#v-home [data-keep] p,#v-home [data-keep] .w-go>*,#v-home [data-keep]>button,.w-band-in h2,.w-band-in p,.w-band-in li,.ft a,.ft p,.ft h4,.ft .base span'), function (e) { var r = e.getBoundingClientRect(); return [r.left, r.top + pageYOffset, r.right, r.bottom + pageYOffset]; }).filter(function (k) { return k[2] > k[0]; });
    S = { total: total, thread: thread, dashes: dashes, coins: trail, maxY: maxY, Ln: Ln, N: N };
    home.classList.add('w-live'); refresh(); draw();
  }
  function dockCheck() {
    if (!dock) return; var hide = false;
    if (!home.hidden) { var d = dock.getBoundingClientRect(), y = pageYOffset, l = d.left - 8, t = d.top + y - 8, r = d.right + 8, b = d.bottom + y + 8; if (!d.width) { l = innerWidth - 190; r = innerWidth; t = y + innerHeight - 76; b = y + innerHeight; }
      for (var q = 0; q < DOCKKEEP.length; q++) { var k = DOCKKEEP[q]; if (l < k[2] && r > k[0] && t < k[3] && b > k[1]) { hide = true; break; } } }
    dock.classList.toggle('w-dockhide', hide);
  }
  function draw() {
    dockCheck();
    if (!S || home.hidden) return;
    var edge = (window.innerHeight || 800) * .8 - home.getBoundingClientRect().top;
    var lo = 0, hi = S.N - 1; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (S.maxY[mid] <= edge) lo = mid; else hi = mid - 1; }
    var len = S.maxY[0] > edge ? 0 : S.Ln[lo];
    if (reduce) len = S.total;
    if (len < shown) len = shown; if (len === shown) return; shown = len;
    S.thread.setAttribute('stroke-dashoffset', Math.max(0, S.total - len).toFixed(1));
    var i; for (i = 0; i < S.dashes.length; i++) if (S.dashes[i][0] <= len) S.dashes[i][1].classList.add('on');
    for (i = 0; i < S.coins.length; i++) if (S.coins[i][0] <= len) S.coins[i][1].classList.add('on');
  }
  var tick = false;
  function onScroll() { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; draw(); }); }
  var rt = 0; function later() { clearTimeout(rt); rt = setTimeout(build, 120); }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', later); addEventListener('load', later);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
  if (window.ResizeObserver) new ResizeObserver(later).observe(home);

  /* ================= 3. living mascots ================= */
  var say = $('w-say'), sayT = 0, SPR = [];
  function bubble(btn) {
    var text = btn.getAttribute('data-say'); if (!say || !text) return;
    var hb = home.getBoundingClientRect(), r = btn.getBoundingClientRect(); say.textContent = text; say.hidden = false; say.style.left = '0px'; say.style.top = '0px';
    var bw = say.offsetWidth, bh = say.offsetHeight, cx = r.left - hb.left + r.width / 2, top = r.top - hb.top, W = hb.width;
    var keep = [].map.call(home.querySelectorAll('[data-keep] h1,[data-keep] h2,[data-keep] p,[data-keep] .w-go>*,[data-keep]>button,.w-tvbar,.w-reel,.w-film'), function (e) { return rectOf(e, hb, 4, 4); });
    [].forEach.call(home.querySelectorAll('.w-ch'), function (e) { if (e !== btn && !e.classList.contains('w-mit')) { var q = e.getBoundingClientRect(); keep.push([q.left - hb.left + q.width * .2, q.top - hb.top, q.right - hb.left - q.width * .2, q.top - hb.top + q.height * .45]); } });
    var cand = [[cx - bw / 2, top - bh + 14], [cx - bw * .8, top - bh + 20], [cx - bw * .2, top - bh + 20], [r.right - hb.left - 10, top], [r.left - hb.left - bw + 10, top], [cx - bw / 2, r.bottom - hb.top - 10]], best = null;
    for (var i = 0; i < cand.length && !best; i++) { var x = Math.max(6, Math.min(W - bw - 6, cand[i][0])), y = cand[i][1], ok = y >= 4;
      for (var q = 0; q < keep.length; q++) { var k = keep[q]; if (x < k[2] && x + bw > k[0] && y < k[3] && y + bh > k[1]) { ok = false; break; } } if (ok) best = [x, y]; }
    /* no free spot beside the speaker (e.g. Mitthu sits next to the headline): slide down to the first clear strip */
    keep.push([r.left - hb.left + r.width * .15, r.top - hb.top, r.right - hb.left - r.width * .15, r.top - hb.top + r.height * .5]);
    for (var dy = 0; dy <= 420 && !best; dy += 14) { var x2 = Math.max(6, Math.min(W - bw - 6, cx - bw * .7)), y2 = r.bottom - hb.top + dy, ok2 = true;
      for (var q2 = 0; q2 < keep.length; q2++) { var k2 = keep[q2]; if (x2 < k2[2] && x2 + bw > k2[0] && y2 < k2[3] && y2 + bh > k2[1]) { ok2 = false; break; } } if (ok2) best = [x2, y2]; }
    if (!best) best = [Math.max(6, Math.min(W - bw - 6, cand[0][0])), Math.max(4, cand[0][1])];
    say.style.left = best[0] + 'px'; say.style.top = best[1] + 'px'; say.style.animation = 'none'; void say.offsetWidth; say.style.animation = '';
    clearTimeout(sayT); sayT = setTimeout(function () { say.hidden = true; }, 2600);
  }
  home.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.w-act'); if (!b) return;
    b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); setTimeout(function () { b.classList.remove('pop'); }, 520);
    bubble(b); var s = b._spr; if (s) s.tap();
    if (/mitthu/.test((b.querySelector('img') || b).getAttribute('src') || '')) { sfx('chirp'); award('mitthu'); } else sfx('pop');
  });
  /* sprite sheets made from the same 3D cast: frame 0 is the still picture */
  function Sprite(node) {
    var btn = node.parentNode, kind = node.getAttribute('data-kind'), n = +node.getAttribute('data-n'), q = [], t = 0, self = this, R = rng(kind.length * 97 + n);
    this.node = node; this.sec = btn.closest('.w-sec'); this.ready = false; btn._spr = this;
    function show(fr) { node.style.backgroundPosition = (fr / (n - 1) * 100) + '% 0'; }
    var soft = kind === 'adrop' || kind === 'vdrop', node2 = null, cur = 0, topL = null;
    if (soft) { node2 = node.cloneNode(false); node2.removeAttribute('data-src'); btn.appendChild(node2); }
    /* soft frame change: the new frame fades in quickly on top of the old one (no see-through moment, no hard pop) */
    this.show = !soft ? show : function (fr) {
      if (!self.ready || fr === cur) return; cur = fr; var inc = topL === node2 ? node : node2, out = inc === node ? node2 : node; topL = inc;
      inc.style.backgroundImage = node.style.backgroundImage; inc.style.backgroundPosition = (fr / (n - 1) * 100) + '% 0';
      inc.style.transition = 'none'; inc.style.opacity = 0; inc.style.zIndex = 2; out.style.zIndex = 1; out.style.transition = 'none'; out.style.opacity = 1; void inc.offsetWidth;
      inc.style.transition = 'opacity .07s linear'; inc.style.opacity = 1; clearTimeout(self._ft); self._ft = setTimeout(function () { out.style.opacity = 0; }, 85); };
    this.load = function () { if (self.ready || self.loading) return; self.loading = true; var im = new Image(); im.onload = function () { node.style.backgroundImage = 'url(' + im.src + ')'; show(0); if (soft) { node.style.opacity = 1; node2.style.opacity = 0; topL = node; } self.ready = true; btn.classList.add('live'); }; im.src = (window.innerWidth < 760 && node.getAttribute('data-src-s')) || node.getAttribute('data-src'); };
    this.every = (kind === 'run' || kind === 'fly') ? 2 : 3; var sub = 0;
    this.tap = function () { if (kind === 'arth') q = [3, 4, 5, 6, 7, 8, 9, 4, 5, 6, 7, 8, 9, 10, 0]; else if (kind === 'vidya') q = [3, 4, 5, 6, 7, 8, 0]; else if (kind === 'fly' || kind === 'mitthu') q = [1, 1, 1, 1]; };
    this.step = function () {
      if (!self.ready || kind === 'adrop' || kind === 'vdrop') return; if (++sub % self.every) return; t++;
      if (kind === 'run') { show(t % 8); return; }
      if (kind === 'fly') { var bk = (t % 52) < 3 || q.length; if (q.length) q.shift(); show((t % 8) + (bk ? 8 : 0)); return; }
      if (self.freeze) { show(0); return; }
      if (kind === 'mitthu') { var ph = t % 6, blink = (t % 44) < 2 || q.length; if (q.length) q.shift(); show(ph + (blink ? 6 : 0)); return; }
      if (q.length) { show(q.shift()); return; }
      if (t % 38 === 0 || (kind === 'vidya' && t % 90 === 45)) { q = kind === 'vidya' && t % 90 === 45 ? [3, 4, 5, 6, 7, 8, 0] : [1, 2, 2, 1, 0]; }
    };
  }
  [].forEach.call(home.querySelectorAll('.w-spr'), function (nd) { SPR.push(new Sprite(nd)); });
  if (!reduce && SPR.length) setInterval(function () { if (home.hidden || document.hidden) return; for (var i = 0; i < SPR.length; i++) { var s = SPR[i]; if (s.sec && s.sec.classList.contains('w-off')) continue; s.step(); } }, 40);
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('w-off', !e.isIntersecting); if (e.isIntersecting) SPR.forEach(function (s) { if (s.sec === e.target) s.load(); }); }); }, { rootMargin: '160px 0px' });
    [].forEach.call(home.querySelectorAll('.w-sec'), function (s) { io.observe(s); });
  } else if (!reduce) SPR.forEach(function (s) { s.load(); });

  /* ---- hero: saving together. Arth drops his coin, Vidya her note, Mitthu his coin; the gullak hops; small cheer; rest; again. */
  (function () {
    var stage = $('w-stage'); if (!stage || reduce) return;
    var bA = stage.querySelector('.w-hA'), bV = stage.querySelector('.w-hV'), fly = $('w-flyer'), beak = $('w-beak'), golu = $('w-golu'), sec = stage.closest('.w-sec');
    var DROP = [[1, 230], [2, 230], [3, 230], [4, 230], [5, 110], [6, 105], [7, 110], [8, 250], [9, 290], [10, 290], [11, 0]], REACT = [[12, 150], [13, 150], [14, 280], [15, 150], [16, 150], [11, 0]], LAND = 1245;
    function play(s, seq, i) { if (i >= seq.length) return; s.show(seq[i][0]); if (seq[i][1]) setTimeout(function () { play(s, seq, i + 1); }, seq[i][1]); }
    function hop(big) { golu.classList.remove('hop', 'hop2'); void golu.offsetWidth; golu.classList.add(big ? 'hop2' : 'hop'); }
    function at(ms, f) { setTimeout(f, ms); }
    function loop() {
      var sA = bA._spr, sV = bV._spr, sM = fly.querySelector('.w-mit')._spr;
      if (home.hidden || document.hidden || sec.classList.contains('w-off') || !sA || !sV || !sA.ready || !sV.ready) { setTimeout(loop, 1200); return; }
      sA.show(0); sV.show(0); beak.style.opacity = 1; busy = true;
      at(700, function () { play(sA, DROP, 0); }); at(700 + LAND, function () { hop(); });
      at(3300, function () { play(sV, DROP, 0); }); at(3300 + LAND, function () { hop(); });
      at(5700, function () { fly.classList.add('down'); });
      at(6600, function () { var b = beak.getBoundingClientRect(), s = stage.getBoundingClientRect(), d = s.top + s.height * parseFloat(stage.style.getPropertyValue('--slot')) / 100 - b.top - b.height * .5;
        if (beak.animate) beak.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + d + 'px) scale(.8)', opacity: 1, offset: .92 }, { transform: 'translateY(' + d + 'px) scale(.6)', opacity: 0 }], { duration: 340, easing: 'ease-in' }); beak.style.opacity = 0; });
      at(6950, function () { hop(true); });
      at(7350, function () { fly.classList.add('land'); }); at(7850, function () { if (sM) sM.freeze = true; hop(); });
      at(7500, function () { busy = true; play(sA, REACT, 0); play(sV, REACT, 0); });
      at(8900, function () { if (sM) sM.freeze = false; fly.classList.remove('land', 'down'); });
      at(10800, function () { sA.show(0); sV.show(0); beak.style.opacity = 1; busy = false; });
      at(12400, loop);
    }
    var busy = false;
    [bA, bV].forEach(function (bt) { bt.addEventListener('click', function () { var s = bt._spr; if (s && s.ready && !busy) play(s, REACT, 0); }); });
    setTimeout(loop, 900);
  })();

  /* ---- hero chase with a purpose: Arth catches the coins, then drops one in the gullak; Vidya adds a note.
     Timed to the 10-second run cycle in the CSS (run 0–46%, at the gullak 49–92%). */
  (function () {
    var ch = $('w-chase'); if (!ch || reduce) return;
    var run = ch.querySelector('.w-rA'), bA = ch.querySelector('.w-rAd'), bV = ch.querySelector('.w-rV'), gol = ch.querySelector('.w-cgolu'); if (!run || !bA || !bV || !gol) return;
    var T = 10000, DROP = [[1, 230], [2, 230], [3, 230], [4, 230], [5, 110], [6, 105], [7, 110], [8, 250], [9, 290], [10, 290], [11, 0]], LAND = 1245, timers = [];
    function play(s, seq, i) { if (!s || i >= seq.length) return; s.show(seq[i][0]); if (seq[i][1]) timers.push(setTimeout(function () { play(s, seq, i + 1); }, seq[i][1])); }
    function hop() { gol.classList.remove('hop'); void gol.offsetWidth; gol.classList.add('hop'); }
    function cycle() {
      timers.forEach(clearTimeout); timers = [];
      var sA = bA._spr, sV = bV._spr; if (!sA || !sV) return;
      if (!sA.ready) sA.load(); if (!sV.ready) sV.load();
      sA.show(0); sV.show(0);
      timers.push(setTimeout(function () { play(sA, DROP, 0); }, T * .5));
      timers.push(setTimeout(hop, T * .5 + LAND));
      timers.push(setTimeout(function () { play(sV, DROP, 0); }, T * .66));
      timers.push(setTimeout(hop, T * .66 + LAND));
      timers.push(setTimeout(function () { sV.show(0); }, T * .9));
    }
    run.addEventListener('animationstart', cycle); run.addEventListener('animationiteration', cycle);
    var a = run.getAnimations ? run.getAnimations()[0] : null; if (a && a.currentTime < 400) cycle();
  })();

  /* coins tapped near the top of the page fly into the hero gullak */
  window.__avGullak = function () { var g = document.querySelector('#w-chase .w-cgolu'); if (!g) return null; var r = g.getBoundingClientRect(); return (r.bottom > 0 && r.top < innerHeight && r.width) ? g : null; };

  /* ================= 4. the TV: real episodes ================= */
  var reel = $('w-reel'), prev = $('w-prev'), next = $('w-next'), FREE = 'oT4PNeUzQI4';
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function wire() {
    [].forEach.call(reel.querySelectorAll('.w-th img'), function (im) { function gone() { if (im.parentNode) im.parentNode.removeChild(im); } if (im.complete && !im.naturalWidth && im.currentSrc) gone(); else im.addEventListener('error', gone); });
    ends();
  }
  function ends() { if (!prev || !next) return; var max = reel.scrollWidth - reel.clientWidth - 4; prev.disabled = reel.scrollLeft <= 4; next.disabled = reel.scrollLeft >= max; }
  function go(dir) { var li = reel.querySelector('li'), step = li ? li.getBoundingClientRect().width + 12 : reel.clientWidth * .8; reel.scrollBy({ left: dir * step * (reel.clientWidth > 600 ? 2 : 1), behavior: reduce ? 'auto' : 'smooth' }); }
  if (reel) {
    if (prev) prev.addEventListener('click', function () { go(-1); }); if (next) next.addEventListener('click', function () { go(1); });
    reel.addEventListener('scroll', function () { requestAnimationFrame(ends); }, { passive: true });
    reel.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    /* episode 1 opens in the free-episode window; the others go to the members' video page, exactly as before */
    reel.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('.w-ep'); if (a && a.getAttribute('data-free')) { var t = $('taste'); if (t) { e.preventDefault(); t.click(); } } });
    wire();
    var ph = [].map.call(reel.querySelectorAll('.w-ph'), function (s) { return s.outerHTML; });
    function fill(list) {
      var vids = (list || []).filter(function (v) { return v && v.id && !v.short; }); if (vids.length < 2) return;
      var dated = vids.filter(function (v) { return v.date; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }), newest = dated.length ? dated[0].id : '', free = vids.filter(function (v) { return v.id === FREE; }), rest = vids.filter(function (v) { return v.id !== FREE; });
      vids = free.concat(rest).slice(0, 8);
      reel.innerHTML = vids.map(function (v, i) { var id = encodeURIComponent(v.id), ln = window.AVLearn ? window.AVLearn(v.id) : '', fr = v.id === FREE, t = esc(v.title);
        return '<li><a class="w-ep" href="/episodes" data-yt="' + id + '"' + (fr ? ' data-free="1"' : '') + '><span class="w-th">' + ph[i % ph.length] + '<span class="w-pht" aria-hidden="true">' + t + '</span><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">' + (fr ? '<em class="w-tag">FREE</em>' : '') + '</span><span class="w-ept">' + (ln ? '<b class="w-lnum">' + esc(ln) + '</b>' : '') + t + (!fr && v.id === newest ? '<i class="w-newt">NEW</i>' : '') + '</span></a></li>'; }).join('');
      if (window.AVFullHindi && /[\u0900-\u097F]/.test(vids.map(function (v) { return v.title; }).join(''))) window.AVFullHindi();
      reel.scrollLeft = 0; wire();
    }
    function feed() { if (window.AVFeed) window.AVFeed().then(fill).catch(function () {}); }
    if (document.readyState === 'complete') feed(); else addEventListener('load', feed);
  }

  build();
  window.AVWorld = { rebuild: function () { lastW = 0; build(); }, state: function () { return S && { total: S.total, shown: shown, coins: COINS.length, on: COINS.filter(function (c) { return c.classList.contains('on'); }).length, got: count(), stickers: Object.keys(stk) }; } };
})();
