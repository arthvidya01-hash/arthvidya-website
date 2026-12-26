/* Arth & Vidya online worksheets — same activities as the printable PDFs.
   Each page sets window.WS = {id, badge, pdf, parts:[...]} before loading this file.
   Progress is kept in this browser so a child can come back and finish later. */
(function () {
  var W = window.WS; if (!W) return;
  var KEY = 'av-ws-' + W.id, st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { st = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  var root = document.getElementById('ws-parts');
  var COLORS = ['#4C8DF6', '#E4577A', '#22C08B', '#FF9F1C'];

  W.parts.forEach(function (p, pi) {
    var box = document.createElement('div'); box.className = 'wsp'; box.setAttribute('data-pi', pi);
    var h = '<h2><b>' + (pi + 1) + '</b>' + esc(p.title) + '</h2>' + (p.hint ? '<p class="wsp-hint">' + esc(p.hint) + '</p>' : '');
    var s = st[pi] = st[pi] || {};
    if (p.type === 'mcq') {
      p.qs.forEach(function (q, qi) {
        h += '<div class="ws-q">' + esc(q[0]) + '</div><div class="ws-opts" data-qi="' + qi + '">' +
          q[1].map(function (o, oi) { return '<button type="button" class="ws-o' + (s[qi] === oi ? ' sel' : '') + '" data-oi="' + oi + '">' + esc(o) + '</button>'; }).join('') + '</div>';
      });
    } else if (p.type === 'match') {
      h += '<p class="wsp-hint">Tap a box on the left, then its partner on the right.</p><div class="ws-match"><div class="ws-col">' +
        p.left.map(function (l, i) { return '<button type="button" class="ws-m ws-ml" data-i="' + i + '">' + esc(l) + '</button>'; }).join('') + '</div><div class="ws-col">' +
        p.right.map(function (r, i) { return '<button type="button" class="ws-m ws-mr" data-i="' + i + '">' + esc(r) + '</button>'; }).join('') + '</div></div>';
    } else if (p.type === 'order') {
      h += '<div class="ws-order">' + p.items.map(function (it, i) { return '<button type="button" class="ws-ord" data-i="' + i + '"><span class="ws-ordn"></span>' + esc(it) + '</button>'; }).join('') +
        '</div><button type="button" class="ws-reset">↺ Start again</button>';
    } else if (p.type === 'coins') {
      h += '<div class="ws-coins"><div class="ws-pig">🐷<div class="ws-pigc"></div></div><button type="button" class="ws-addc">+ Drop a coin</button><button type="button" class="ws-reset">↺ Empty</button></div>';
    } else if (p.type === 'ticks') {
      h += '<div class="ws-ticks">' + p.items.map(function (it, i) { return '<button type="button" class="ws-t' + (s[i] ? ' sel' : '') + '" data-i="' + i + '">' + esc(it) + '</button>'; }).join('') + '</div>' +
        (p.sign ? '<label class="ws-sign"><input type="checkbox" class="ws-signc"' + (s.sign ? ' checked' : '') + '> ' + esc(p.sign) + '</label>' : '') + (p.tip ? '<p class="wsp-tip">💡 ' + esc(p.tip) + '</p>' : '');
    } else if (p.type === 'week') {
      h += '<div class="ws-week">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d, i) { return '<button type="button" class="ws-day' + (s[i] ? ' sel' : '') + '" data-i="' + i + '"><span>' + d + '</span><em class="ws-coin">₹</em></button>'; }).join('') + '</div>';
    } else if (p.type === 'text') {
      h += '<textarea class="ws-text" rows="3" placeholder="' + esc(p.placeholder || 'Write here…') + '">' + esc(s.v || '') + '</textarea>' + (p.sign ? '<label class="ws-sign"><input type="checkbox" class="ws-signc"' + (s.sign ? ' checked' : '') + '> ' + esc(p.sign) + '</label>' : '');
    } else if (p.type === 'draw') {
      h += '<div class="ws-drawwrap"><canvas class="ws-canvas" width="900" height="380" aria-label="Drawing area"></canvas><span class="ws-drawph">' + esc(p.placeholder || 'Draw here with your finger') + '</span></div>' +
        '<div class="ws-drawtools">' + ['#2A2140', '#E4577A', '#FF9F1C', '#22C08B', '#4C8DF6', '#E8B100'].map(function (c, i) { return '<button type="button" class="ws-pen' + (i === 0 ? ' sel' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="Colour"></button>'; }).join('') + '<button type="button" class="ws-reset">↺ Clear</button></div>';
    }
    box.innerHTML = h; root.appendChild(box);
    wire(box, p, s, pi);
  });

  function wire(box, p, s, pi) {
    if (p.type === 'mcq') box.addEventListener('click', function (e) {
      var b = e.target.closest('.ws-o'); if (!b || box.classList.contains('checked')) return;
      var qi = +b.parentNode.getAttribute('data-qi'); s[qi] = +b.getAttribute('data-oi'); save();
      b.parentNode.querySelectorAll('.ws-o').forEach(function (o) { o.classList.toggle('sel', o === b); });
    });
    if (p.type === 'match') {
      s.pairs = s.pairs || {}; var pick = null;
      function paint() {
        box.querySelectorAll('.ws-m').forEach(function (m) { m.style.borderColor = ''; m.style.background = ''; m.classList.remove('picked'); });
        Object.keys(s.pairs).forEach(function (l, k) {
          var c = COLORS[k % COLORS.length], L = box.querySelector('.ws-ml[data-i="' + l + '"]'), R = box.querySelector('.ws-mr[data-i="' + s.pairs[l] + '"]');
          [L, R].forEach(function (el) { if (el) { el.style.borderColor = c; el.style.background = c + '22'; } });
        });
        if (pick !== null) box.querySelector('.ws-ml[data-i="' + pick + '"]').classList.add('picked');
      }
      box.addEventListener('click', function (e) {
        if (box.classList.contains('checked')) return;
        var l = e.target.closest('.ws-ml'), r = e.target.closest('.ws-mr');
        if (l) { pick = l.getAttribute('data-i'); delete s.pairs[pick]; }
        else if (r && pick !== null) { var ri = r.getAttribute('data-i'); Object.keys(s.pairs).forEach(function (k) { if (s.pairs[k] === ri) delete s.pairs[k]; }); s.pairs[pick] = ri; pick = null; save(); }
        paint();
      }); paint();
    }
    if (p.type === 'order') {
      s.seq = s.seq || [];
      function paintO() { box.querySelectorAll('.ws-ord').forEach(function (b) { var n = s.seq.indexOf(b.getAttribute('data-i')); b.querySelector('.ws-ordn').textContent = n > -1 ? n + 1 : ''; b.classList.toggle('sel', n > -1); }); }
      box.addEventListener('click', function (e) {
        if (box.classList.contains('checked')) return;
        if (e.target.closest('.ws-reset')) { s.seq = []; save(); paintO(); return; }
        var b = e.target.closest('.ws-ord'); if (!b) return; var i = b.getAttribute('data-i');
        if (s.seq.indexOf(i) === -1) { s.seq.push(i); save(); paintO(); }
      }); paintO();
    }
    if (p.type === 'coins') {
      s.n = s.n || 0; var pc = box.querySelector('.ws-pigc');
      function paintC() { pc.innerHTML = '🪙'.repeat(s.n) + '<b>' + s.n + ' × ₹1 = ₹' + s.n + '</b>'; }
      box.addEventListener('click', function (e) {
        if (box.classList.contains('checked')) return;
        if (e.target.closest('.ws-addc')) { if (s.n < 12) s.n++; } else if (e.target.closest('.ws-reset')) s.n = 0; else return;
        save(); paintC();
      }); paintC();
    }
    if (p.type === 'ticks') box.addEventListener('click', function (e) {
      var b = e.target.closest('.ws-t'); if (!b) return; var i = b.getAttribute('data-i'); s[i] = !s[i]; b.classList.toggle('sel', !!s[i]); save();
    });
    if (p.type === 'week') box.addEventListener('click', function (e) {
      var b = e.target.closest('.ws-day'); if (!b) return; var i = b.getAttribute('data-i'); s[i] = !s[i]; b.classList.toggle('sel', !!s[i]); save(); if (s[i]) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
    });
    if (p.type === 'text') box.querySelector('.ws-text').addEventListener('input', function (e) { s.v = e.target.value; save(); });
    var sg = box.querySelector('.ws-signc'); if (sg) sg.addEventListener('change', function () { s.sign = sg.checked; save(); });
    if (p.type === 'draw') {
      var cv = box.querySelector('.ws-canvas'), ctx = cv.getContext('2d'), ph = box.querySelector('.ws-drawph'), col = '#2A2140', down = false, lx, ly;
      if (s.img) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0); }; im.src = s.img; ph.hidden = true; }
      function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; }
      cv.addEventListener('pointerdown', function (e) { down = true; cv.setPointerCapture(e.pointerId); var q = pt(e); lx = q[0]; ly = q[1]; ph.hidden = true; });
      cv.addEventListener('pointermove', function (e) { if (!down) return; var q = pt(e); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(q[0], q[1]); ctx.stroke(); lx = q[0]; ly = q[1]; });
      function up() { if (!down) return; down = false; try { s.img = cv.toDataURL('image/png'); save(); } catch (e) {} }
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      box.addEventListener('click', function (e) {
        var pen = e.target.closest('.ws-pen'); if (pen) { col = pen.getAttribute('data-c'); box.querySelectorAll('.ws-pen').forEach(function (x) { x.classList.toggle('sel', x === pen); }); }
        if (e.target.closest('.ws-reset')) { ctx.clearRect(0, 0, cv.width, cv.height); delete s.img; ph.hidden = false; save(); }
      });
    }
  }

  // Check answers: only the parts that have a right answer are scored
  var chk = document.getElementById('ws-check'); if (chk) chk.addEventListener('click', function () {
    var right = 0, total = 0, missing = 0;
    W.parts.forEach(function (p, pi) {
      var s = st[pi] || {}, box = root.querySelector('[data-pi="' + pi + '"]');
      if (p.type === 'mcq') p.qs.forEach(function (q, qi) {
        total++; var got = s[qi]; if (got === undefined) missing++; if (got === q[2]) right++;
        box.querySelectorAll('.ws-opts[data-qi="' + qi + '"] .ws-o').forEach(function (o, oi) { o.classList.toggle('ok', oi === q[2]); o.classList.toggle('no', oi === got && got !== q[2]); });
      });
      if (p.type === 'match') { var pr = s.pairs || {}; p.answer.forEach(function (a, li) { total++; if (pr[li] === undefined) missing++; if (+pr[li] === a) right++; }); }
      if (p.type === 'order') { total++; var sq = (s.seq || []).join(','); if ((s.seq || []).length < p.answer.length) missing++; if (sq === p.answer.join(',')) right++; }
      if (p.type === 'coins') { total++; if (!s.n) missing++; if (s.n === p.answer) right++; }
      if (['mcq', 'match', 'order', 'coins'].indexOf(p.type) > -1) box.classList.add('checked');
    });
    var pct = total ? right / total : 0, stars = pct >= .9 ? 3 : pct >= .6 ? 2 : 1, res = document.getElementById('ws-result');
    var badge = pct >= .6;
    if (badge) { try { var b = JSON.parse(localStorage.getItem('av-journey-badges') || '{}') || {}; b[W.stop] = 1; localStorage.setItem('av-journey-badges', JSON.stringify(b)); } catch (e) {} }
    res.innerHTML = '<div class="ws-stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div><h3>' + right + ' out of ' + total + ' correct!</h3><p>' +
      (badge ? 'Badge earned: <b>' + esc(W.badge) + '</b> ⭐ Green shows the right answers.' : 'Green shows the right answers. Watch the story again and have another go!') +
      (missing ? '<br>You skipped ' + missing + ' answer' + (missing > 1 ? 's' : '') + '.' : '') + '</p><div class="jr-acts" style="justify-content:center"><button type="button" class="jr-btn jr-play" id="ws-retry">↺ Try again</button><a class="jr-btn jr-print" href="journey.html">⭐ Back to my Journey</a></div>';
    res.hidden = false; res.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('ws-retry').onclick = function () { W.parts.forEach(function (p, pi) { if (['mcq', 'match', 'order', 'coins'].indexOf(p.type) > -1) delete st[pi]; }); save(); location.reload(); };
  });
})();
