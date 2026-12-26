/* Arth & Vidya worksheet games: each worksheet is a set of short levels.
   Page sets window.WSG = {stop, badge, levels:[...]} before loading this file.
   Level types: catch, sort, piggy, memory, chain. Stars + badge saved in this browser. */
(function () {
  var G = window.WSG; if (!G) return;
  var stage = document.getElementById('g-stage'), mapEl = document.getElementById('g-map');
  var KEY = 'av-wsg-' + G.stop, stars = [];
  try { stars = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { stars = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(stars)); } catch (e) {} }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* tiny sounds (no files needed) */
  var AC = null, muted = false;
  function tone(f, d, type, when) {
    if (muted) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (when || 0);
      o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d); } catch (e) {}
  }
  var sfx = { ok: function () { tone(660, .12); tone(990, .16, 'sine', .09); }, no: function () { tone(220, .22, 'square'); },
    coin: function () { tone(1320, .08, 'triangle'); tone(1760, .12, 'triangle', .06); }, win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, .2, 'triangle', i * .12); }); } };
  var mb = document.getElementById('g-mute');
  if (mb) mb.addEventListener('click', function () { muted = !muted; mb.textContent = muted ? '🔇 Sound off' : '🔊 Sound on'; });

  function confetti() {
    var c = document.createElement('div'); c.className = 'g-confetti';
    for (var i = 0; i < 28; i++) { var s = document.createElement('i'); s.textContent = ['⭐', '🪙', '🎉', '✨'][i % 4]; s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = Math.random() * .4 + 's'; c.appendChild(s); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 2200);
  }
  function say(el, text, ok) { el.innerHTML = text; el.className = 'g-say ' + (ok ? 'ok' : ok === false ? 'no' : ''); }

  function paintMap(cur) {
    mapEl.innerHTML = G.levels.map(function (l, i) {
      var s = stars[i] || 0;
      return '<button type="button" class="g-node' + (i === cur ? ' cur' : '') + (s ? ' done' : '') + '" data-l="' + i + '"' + (i > 0 && !stars[i - 1] && i !== cur ? ' disabled' : '') + '>' +
        '<span class="g-ic">' + l.icon + '</span><span class="g-lv">Level ' + (i + 1) + '</span><span class="g-st">' + (s ? '⭐'.repeat(s) : '☆☆☆') + '</span></button>';
    }).join('');
  }
  mapEl.addEventListener('click', function (e) { var b = e.target.closest('.g-node'); if (b && !b.disabled) start(+b.getAttribute('data-l')); });

  var timer = null;
  function clear() { if (timer) { clearInterval(timer); timer = null; } stage.innerHTML = ''; }

  function finish(i, s, msg) {
    clear(); stars[i] = Math.max(stars[i] || 0, s); save(); paintMap(i); sfx.win(); confetti();
    var last = i === G.levels.length - 1, all = G.levels.every(function (_, k) { return stars[k]; });
    if (all) { try { var b = JSON.parse(localStorage.getItem('av-journey-badges') || '{}') || {}; var fresh = !b[G.stop]; b[G.stop] = 1; localStorage.setItem('av-journey-badges', JSON.stringify(b)); if (fresh && window.AV && AV.track) AV.track('click', 'Badge earned: stop ' + G.stop); } catch (e) {} }
    stage.innerHTML = '<div class="g-done"><img src="images/mitthu-full.webp" alt=""><div class="g-bigstars">' + '⭐'.repeat(s) + '☆'.repeat(3 - s) + '</div><h3>' + esc(msg) + '</h3>' +
      (all ? '<p class="g-badge">🏅 Badge earned: <b>' + esc(G.badge) + '</b></p>' : '') +
      '<div class="g-row">' + (s < 3 ? '<button type="button" class="jr-btn jr-print" data-again>↺ Play again for 3 stars</button>' : '') +
      (!last ? '<button type="button" class="jr-btn jr-play" data-next>Next level →</button>' : '<a class="jr-btn jr-play" href="#home-missions">🏠 Home missions</a>') + '</div></div>';
    stage.querySelector('[data-again]') && (stage.querySelector('[data-again]').onclick = function () { start(i); });
    stage.querySelector('[data-next]') && (stage.querySelector('[data-next]').onclick = function () { start(i + 1); });
  }

  function intro(i, L, go) {
    clear(); paintMap(i);
    stage.innerHTML = '<div class="g-intro"><span class="g-bigic">' + L.icon + '</span><span class="g-tag">Level ' + (i + 1) + '</span><h2>' + esc(L.title) + '</h2><p>' + esc(L.how) + '</p><button type="button" class="btn btn-primary g-go">▶ Start</button></div>';
    stage.querySelector('.g-go').onclick = function () { tone(440, .01); go(); };
  }

  /* ---------- CATCH: tap only the right falling things ---------- */
  function catchGame(i, L) {
    stage.innerHTML = '<div class="g-hud"><span>🎯 <b id="g-sc">0</b> / ' + L.goal + '</span><span>⏱ <b id="g-t">' + L.time + '</b>s</span></div><div class="g-sky" id="g-sky"></div><div class="g-say" id="g-say">' + esc(L.prompt) + '</div>';
    var sky = document.getElementById('g-sky'), sc = 0, miss = 0, t = L.time, sayEl = document.getElementById('g-say');
    function spawn() {
      var good = Math.random() < (L.ratio || .55), pool = good ? L.good : L.bad, it = pool[Math.floor(Math.random() * pool.length)];
      var b = document.createElement('button'); b.type = 'button'; b.className = 'g-fall'; b.innerHTML = '<span>' + it[0] + '</span><small>' + esc(it[1]) + '</small>';
      b.style.left = (5 + Math.random() * 78) + '%'; b.style.animationDuration = ((3.2 + Math.random() * 1.6) / (L.speed || 1)) + 's';
      b.onclick = function () {
        if (b.classList.contains('hit')) return; b.classList.add('hit');
        if (good) { sc++; document.getElementById('g-sc').textContent = sc; sfx.coin(); say(sayEl, '✅ ' + (L.yes || 'Yes! {x} is money!').replace('{x}', esc(it[1])), true); }
        else { miss++; sfx.no(); say(sayEl, '❌ ' + (L.nope || 'Oops! {x} is not money.').replace('{x}', esc(it[1])), false); }
        setTimeout(function () { b.remove(); }, 250);
        if (sc >= L.goal) finish(i, miss === 0 ? 3 : miss <= 2 ? 2 : 1, 'You caught ' + sc + ' money things!');
      };
      b.addEventListener('animationend', function () { b.remove(); });
      sky.appendChild(b);
    }
    spawn(); var tick = 0;
    timer = setInterval(function () {
      tick++; if (L.extra && tick % 3 === 0) spawn(); if (tick % 2 === 0) { t--; var te = document.getElementById('g-t'); if (te) te.textContent = t; }
      spawn();
      if (t <= 0) { if (sc >= Math.ceil(L.goal / 2)) finish(i, 1, 'Time up! You caught ' + sc + '.'); else { clear(); stage.innerHTML = '<div class="g-done"><h3>Time up! You caught ' + sc + '.</h3><p>Catch ' + Math.ceil(L.goal / 2) + ' or more to pass.</p><button type="button" class="btn btn-primary" id="g-re">↺ Try again</button></div>'; document.getElementById('g-re').onclick = function () { start(i); }; } }
    }, 500);
  }

  /* ---------- SORT: drag (or tap-tap) cards into baskets ---------- */
  function sortGame(i, L) {
    var cards = shuffle(L.cards), wrong = 0, placed = 0, sel = null;
    stage.innerHTML = '<div class="g-bins" style="--bins:' + L.bins.length + '">' + L.bins.map(function (b, k) { return '<div class="g-bin" data-k="' + k + '"><span class="g-binic">' + b[0] + '</span><b>' + esc(b[1]) + '</b><div class="g-binin"></div></div>'; }).join('') +
      '</div><div class="g-deck">' +
      cards.map(function (c, k) { return '<div class="g-card" data-a="' + c[2] + '" data-k="' + k + '"><span>' + c[0] + '</span>' + esc(c[1]) + '</div>'; }).join('') + '</div><div class="g-say" id="g-say">Drag the card into the right basket, or tap the card and then a basket.</div>';
    var sayEl = document.getElementById('g-say');
    function drop(card, bin) {
      var a = +card.getAttribute('data-a'), k = +bin.getAttribute('data-k'), txt = card.textContent;
      card.classList.remove('sel'); sel = null;
      if (a === k) { sfx.ok(); placed++; bin.querySelector('.g-binin').appendChild(card); card.classList.add('in'); bin.classList.add('flash'); setTimeout(function () { bin.classList.remove('flash'); }, 400); say(sayEl, '✅ ' + (L.why ? L.why[a] : 'Correct!'), true); }
      else { sfx.no(); wrong++; card.classList.add('shake'); setTimeout(function () { card.classList.remove('shake'); }, 400); say(sayEl, '❌ Not ' + esc(L.bins[k][1]) + '. Think again!', false); }
      if (placed === cards.length) setTimeout(function () { finish(i, wrong === 0 ? 3 : wrong <= 2 ? 2 : 1, 'All sorted!'); }, 500);
    }
    stage.querySelectorAll('.g-card').forEach(function (card) {
      var sx, sy, drag = false, ghost = null;
      card.addEventListener('pointerdown', function (e) { if (card.classList.contains('in')) return; sx = e.clientX; sy = e.clientY; drag = false; card.setPointerCapture(e.pointerId); });
      card.addEventListener('pointermove', function (e) {
        if (sx == null || card.classList.contains('in')) return;
        if (!drag && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) { drag = true; card.classList.add('drag'); }
        if (drag) { card.style.transform = 'translate(' + (e.clientX - sx) + 'px,' + (e.clientY - sy) + 'px) rotate(-3deg)'; }
      });
      card.addEventListener('pointerup', function (e) {
        if (sx == null) return; sx = null;
        if (drag) {
          card.classList.remove('drag'); card.style.transform = ''; card.style.visibility = 'hidden';
          var under = document.elementFromPoint(e.clientX, e.clientY); card.style.visibility = '';
          var bin = under && under.closest('.g-bin'); if (bin) drop(card, bin);
        } else if (!card.classList.contains('in')) {
          stage.querySelectorAll('.g-card.sel').forEach(function (c) { c.classList.remove('sel'); }); sel = card; card.classList.add('sel'); tone(500, .05);
        }
      });
    });
    stage.querySelectorAll('.g-bin').forEach(function (bin) { bin.addEventListener('click', function () { if (sel) drop(sel, bin); }); });
  }

  /* ---------- PIGGY: drop coins to make an exact amount ---------- */
  function piggyGame(i, L) {
    var total = 0, tries = 0;
    stage.innerHTML = '<div class="g-say" id="g-say">' + esc(L.prompt) + '</div><div class="g-piggy" id="g-pig"><span class="g-pigbig">🐷</span><div class="g-pigsum">₹<b id="g-sum">0</b> / ₹' + L.target + '</div></div>' +
      '<div class="g-coinrow">' + L.coins.map(function (v) { return '<button type="button" class="g-coin" data-v="' + v + '">₹' + v + '</button>'; }).join('') + '</div>' +
      '<div class="g-row"><button type="button" class="jr-btn jr-print" id="g-empty">↺ Empty piggy</button><button type="button" class="jr-btn jr-play" id="g-done">✅ Done!</button></div>';
    var sayEl = document.getElementById('g-say'), pig = document.getElementById('g-pig');
    function add(v) { total += v; document.getElementById('g-sum').textContent = total; sfx.coin(); pig.classList.remove('bump'); void pig.offsetWidth; pig.classList.add('bump'); }
    stage.querySelectorAll('.g-coin').forEach(function (c) {
      var sx, sy, drag = false;
      c.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; drag = false; c.setPointerCapture(e.pointerId); });
      c.addEventListener('pointermove', function (e) { if (sx == null) return; if (!drag && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) drag = true; if (drag) c.style.transform = 'translate(' + (e.clientX - sx) + 'px,' + (e.clientY - sy) + 'px)'; });
      c.addEventListener('pointerup', function (e) {
        if (sx == null) return; sx = null; c.style.transform = '';
        if (!drag) { add(+c.getAttribute('data-v')); return; }
        c.style.visibility = 'hidden'; var u = document.elementFromPoint(e.clientX, e.clientY); c.style.visibility = '';
        if (u && u.closest('#g-pig')) add(+c.getAttribute('data-v'));
      });
    });
    document.getElementById('g-empty').onclick = function () { total = 0; document.getElementById('g-sum').textContent = 0; };
    document.getElementById('g-done').onclick = function () {
      tries++;
      if (total === L.target) finish(i, tries === 1 ? 3 : tries === 2 ? 2 : 1, 'Exactly ₹' + L.target + '! ' + (L.win || ''));
      else { sfx.no(); say(sayEl, total > L.target ? '❌ Too much! That is ₹' + total + '. Empty and try again.' : '❌ Not enough yet. Add ₹' + (L.target - total) + ' more!', false); }
    };
  }

  /* ---------- MEMORY: flip cards to find pairs ---------- */
  function memoryGame(i, L) {
    var deck = shuffle(L.pairs.reduce(function (a, p, k) { return a.concat([[p[0], k], [p[1], k]]); }, [])), open = [], found = 0, flips = 0, lock = false;
    stage.innerHTML = '<div class="g-hud"><span>🧠 Pairs <b id="g-f">0</b> / ' + L.pairs.length + '</span><span>Flips <b id="g-fl">0</b></span></div><div class="g-mem">' +
      deck.map(function (d, k) { return '<button type="button" class="g-mc" data-p="' + d[1] + '" data-k="' + k + '"><span class="g-back">?</span><span class="g-face">' + esc(d[0]) + '</span></button>'; }).join('') + '</div><div class="g-say" id="g-say">' + esc(L.prompt) + '</div>';
    var sayEl = document.getElementById('g-say');
    stage.querySelector('.g-mem').addEventListener('click', function (e) {
      var c = e.target.closest('.g-mc'); if (!c || lock || c.classList.contains('up')) return;
      c.classList.add('up'); open.push(c); tone(520, .05);
      if (open.length === 2) {
        flips++; document.getElementById('g-fl').textContent = flips; lock = true;
        var a = open[0], b = open[1];
        if (a.getAttribute('data-p') === b.getAttribute('data-p')) {
          setTimeout(function () { a.classList.add('got'); b.classList.add('got'); sfx.ok(); found++; document.getElementById('g-f').textContent = found; say(sayEl, '✅ ' + esc(L.pairs[+a.getAttribute('data-p')][2]), true); open = []; lock = false;
            if (found === L.pairs.length) setTimeout(function () { finish(i, flips <= L.pairs.length + 2 ? 3 : flips <= L.pairs.length + 5 ? 2 : 1, 'You found all ' + found + ' pairs!'); }, 600); }, 350);
        } else setTimeout(function () { a.classList.remove('up'); b.classList.remove('up'); open = []; lock = false; }, 800);
      }
    });
  }

  /* ---------- CHAIN: help a character trade step by step ---------- */
  function chainGame(i, L) {
    var hold = L.start, trips = 0, wrong = 0, phase = 0;
    stage.innerHTML = '<div class="g-hold">' + esc(L.hero) + ' has: <b id="g-hold"></b> &nbsp;·&nbsp; Trips: <b id="g-trips">0</b></div><div class="g-people">' +
      L.people.map(function (p, k) { return '<button type="button" class="g-person" data-k="' + k + '"><span class="g-pic">' + p.icon + '</span><b>' + esc(p.name) + '</b><small>has ' + p.has + '</small></button>'; }).join('') +
      '</div><div class="g-say" id="g-say">' + esc(L.prompt) + '</div><div class="g-row" id="g-extra"></div>';
    var sayEl = document.getElementById('g-say');
    function paint() { document.getElementById('g-hold').textContent = hold; document.getElementById('g-trips').textContent = trips; }
    paint();
    stage.querySelector('.g-people').addEventListener('click', function (e) {
      var b = e.target.closest('.g-person'); if (!b) return; var p = L.people[+b.getAttribute('data-k')];
      if (phase === 1) {
        if (p.name === L.goalFrom) { sfx.win(); hold = p.has; paint(); say(sayEl, '🪙 ' + esc(L.coinWin), true); setTimeout(function () { finish(i, wrong === 0 ? 3 : wrong <= 2 ? 2 : 1, L.done); }, 1200); }
        else { sfx.no(); say(sayEl, esc(p.name) + ': "I don\'t have ' + esc(L.goal) + '!"', false); }
        return;
      }
      trips++; paint(); b.classList.remove('walk'); void b.offsetWidth; b.classList.add('walk');
      if (p.wants === hold) {
        sfx.ok(); say(sayEl, esc(p.name) + ': "' + esc(p.yes) + '"', true); hold = p.has; paint();
        if (hold === L.goal) {
          say(sayEl, '🎉 Got the ' + esc(L.goal) + ' after ' + trips + ' trips! ' + esc(L.tired), true);
          var ex = document.getElementById('g-extra');
          ex.innerHTML = '<button type="button" class="jr-btn jr-play" id="g-coins">🪙 Now try it with coins!</button>';
          document.getElementById('g-coins').onclick = function () { phase = 1; hold = L.coinStart; trips = 0; paint(); ex.innerHTML = ''; say(sayEl, esc(L.coinPrompt)); };
        }
      } else { wrong++; sfx.no(); say(sayEl, esc(p.name) + ': "' + esc(p.no) + '"', false); b.classList.add('shake'); setTimeout(function () { b.classList.remove('shake'); }, 400); }
    });
  }


  /* ---------- QUIZ: quick questions picked fresh from a bank; tricky levels have a timer ---------- */
  (function () { if (document.getElementById('g-quiz-css')) return; var st = document.createElement('style'); st.id = 'g-quiz-css';
    st.textContent = '.g-q{font:700 1.25rem/1.35 "Baloo 2",system-ui,sans-serif;margin:6px 0 12px;text-align:center}.g-qopts{display:grid;gap:10px;max-width:520px;margin:0 auto}' +
      '.g-qo{min-height:54px;padding:10px 16px;border:0;background:#fff;color:#1F2A44;font:600 1.05rem/1.3 Mukta,system-ui,sans-serif;text-align:left;cursor:pointer;border-radius:22px 14px 24px 12px/14px 24px 12px 22px;box-shadow:2px 3px 0 #F6B420}' +
      '.g-qo.ok{background:#DFF6E4;box-shadow:2px 3px 0 #2B8757}.g-qo.no{background:#FDE3DC;box-shadow:2px 3px 0 #F2643D}.g-qo:disabled{cursor:default}.g-qbar{height:8px;background:#F3E6C6;border-radius:6px;overflow:hidden;margin:4px 0 8px}.g-qopts+.g-say:empty{display:none}.g-qbar i{display:block;height:100%;background:#F6B420;transition:width .3s}';
    document.head.appendChild(st); })();
  function quizGame(i, L) {
    /* questions already seen in this chapter (here or in the Journey quiz) come last, so a child gets new ones first */
    var SK = 'av-qseen-' + G.stop, seen = []; try { seen = JSON.parse(localStorage.getItem(SK) || '[]') || []; } catch (e) {}
    if (L.bank.every(function (q) { return seen.indexOf(q[0]) >= 0; })) seen = [];
    var pick = shuffle(L.bank.filter(function (q) { return seen.indexOf(q[0]) < 0; })).concat(shuffle(L.bank.filter(function (q) { return seen.indexOf(q[0]) >= 0; }))).slice(0, L.n || 5);
    try { pick.forEach(function (q) { if (seen.indexOf(q[0]) < 0) seen.push(q[0]); }); localStorage.setItem(SK, JSON.stringify(seen.slice(-200))); } catch (e) {}
    var qs = pick.map(function (q) { var idx = shuffle(q[1].map(function (_, k) { return k; })); return [q[0], idx.map(function (k) { return q[1][k]; }), idx.indexOf(q[2]), q[3]]; });
    var at = 0, right = 0, left = 0;
    function show() {
      var q = qs[at]; left = L.secs || 0;
      stage.innerHTML = '<div class="g-hud"><span>❓ ' + (at + 1) + ' / ' + qs.length + '</span><span>✅ <b>' + right + '</b></span>' + (left ? '<span>⏱ <b id="g-qt">' + left + '</b>s</span>' : '') + '</div>' +
        '<div class="g-qbar"><i style="width:' + (at / qs.length * 100) + '%"></i></div><div class="g-q">' + esc(q[0]) + '</div><div class="g-qopts">' +
        q[1].map(function (o, k) { return '<button type="button" class="g-qo" data-k="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="g-say" id="g-say"></div>';
      var sayEl = document.getElementById('g-say'), done = false;
      function answer(k) {
        if (done) return; done = true; if (timer) { clearInterval(timer); timer = null; }
        var ok = k === q[2]; if (ok) { right++; sfx.ok(); } else sfx.no();
        stage.querySelectorAll('.g-qo').forEach(function (b, j) { b.disabled = true; if (j === q[2]) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
        say(sayEl, (ok ? '✅ ' : (k < 0 ? '⏱ Time up! ' : '❌ ')) + esc(q[3]), ok);
        setTimeout(function () { at++; if (at < qs.length) show(); else end(); }, ok ? 1300 : 2400);
      }
      stage.querySelector('.g-qopts').addEventListener('click', function (e) { var b = e.target.closest('.g-qo'); if (b) answer(+b.getAttribute('data-k')); });
      if (left) timer = setInterval(function () { left--; var t = document.getElementById('g-qt'); if (t) t.textContent = left; if (left <= 0) answer(-1); }, 1000);
    }
    function end() {
      var n = qs.length, pass = Math.ceil(n * .6);
      if (right >= pass) finish(i, right === n ? 3 : right >= n - 1 ? 2 : 1, 'You got ' + right + ' out of ' + n + '!');
      else { clear(); stage.innerHTML = '<div class="g-done"><h3>You got ' + right + ' out of ' + n + '.</h3><p>Get ' + pass + ' right to pass. You will get new questions!</p><div class="g-row"><button type="button" class="jr-btn jr-play" data-again>↺ Try again</button></div></div>';
        stage.querySelector('[data-again]').onclick = function () { start(i); }; }
    }
    show();
  }
  var RUN = { 'catch': catchGame, sort: sortGame, piggy: piggyGame, memory: memoryGame, chain: chainGame, quiz: quizGame };
  function start(i, quiet) {
    var L = G.levels[i]; intro(i, L, function () {
      clear(); paintMap(i);
      /* "pick": use a fresh random handful from a bigger bank, so each replay is different */
      var P = L; if (L.pick) { P = {}; for (var k in L) P[k] = L[k]; if (L.cards) P.cards = shuffle(L.cards).slice(0, L.pick); if (L.pairs) P.pairs = shuffle(L.pairs).slice(0, L.pick); }
      RUN[L.type](i, P);
    });
    var top = document.getElementById('g-top'); if (top && !quiet) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  var first = 0; while (first < G.levels.length - 1 && stars[first]) first++;
  paintMap(first); start(first, true);
})();
