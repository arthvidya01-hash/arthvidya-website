/* Check your Money IQ: free short result for everyone, full report and Parent's test for members. */
(function () {
  var D = window.MIQ_DATA, $ = function (id) { return document.getElementById(id); };
  var KEY = 'av_moneyiq';
  var LEVELS = [
    { min: 90, name: 'Money Master', img: 'images/vidya-full.webp' },
    { min: 70, name: 'Money Smart', img: 'images/arth-full.webp' },
    { min: 40, name: 'Money Explorer', img: 'images/mitthu-full.webp' },
    { min: 0, name: 'Money Sprout', img: 'images/mitthu-full.webp' }
  ];
  /* Optional link for the adult plan (leave empty to hide). */
  var ADULT_LINK = '';

  var member = null, state = null;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function saveAll(h) { try { localStorage.setItem(KEY, JSON.stringify(h.slice(-30))); } catch (e) {} }
  function show(id) { ['miq-start', 'miq-quiz', 'miq-result'].forEach(function (s) { $(s).hidden = s !== id; }); window.scrollTo(0, 0); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function level(pct) { for (var i = 0; i < LEVELS.length; i++) if (pct >= LEVELS[i].min) return LEVELS[i]; return LEVELS[LEVELS.length - 1]; }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function skillNames(g) { return D.skills[D.groups[g].who]; }

  /* Member check: signed-in families (Supabase session in this browser) see the full version. */
  function checkMember() {
    return new Promise(function (res) {
      var AV = window.AV; if (!AV || !AV.session()) return res(null);
      AV.ready().then(function () { var s = AV.session(); res(s ? s.user : null); });
    });
  }

  /* 2 random questions per skill from the bank, in random order, so every test is different. */
  /* Pick 2 questions per skill, preferring ones this device hasn't seen yet,
     so a family can take the test ~13 times before any question repeats. */
  function seenKey(g) { return 'av_miq_seen_' + g; }
  function qid(q) { var h = 0, s = q.q; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h.toString(36); }
  function pickQs(g) {
    var seen = {}; try { seen = JSON.parse(localStorage.getItem(seenKey(g)) || '{}') || {}; } catch (e) {}
    var by = {}; D.questions[g].forEach(function (q) { (by[q.skill] = by[q.skill] || []).push(q); });
    var out = [];
    Object.keys(by).forEach(function (k) {
      var fresh = by[k].filter(function (q) { return !seen[qid(q)]; });
      if (fresh.length < 2) { by[k].forEach(function (q) { delete seen[qid(q)]; }); fresh = by[k].slice(); } /* all seen: start this skill afresh */
      shuffle(fresh).slice(0, 2).forEach(function (q) { out.push(q); seen[qid(q)] = 1; });
    });
    try { localStorage.setItem(seenKey(g), JSON.stringify(seen)); } catch (e) {}
    return shuffle(out);
  }
  function start(g) {
    if (D.groups[g].members && !member) { $('miq-gate').hidden = false; $('miq-gate').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    state = { g: g, i: 0, answers: [], qs: pickQs(g) };
    $('miq-label').textContent = D.groups[g].label;
    $('miq-aloud').hidden = !D.groups[g].readAloud;
    show('miq-quiz'); ask();
  }

  function ask() {
    var q = state.qs[state.i], n = state.qs.length;
    $('miq-count').textContent = 'Question ' + (state.i + 1) + ' of ' + n;
    $('miq-progress').style.width = (state.i / n * 100) + '%';
    $('miq-q').textContent = q.q;
    $('miq-why').hidden = true; $('miq-next').hidden = true;
    var opts = $('miq-opts'); opts.innerHTML = '';
    shuffle(q.options.map(function (t, k) { return { t: t, right: k === 0 }; })).forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'miq-opt'; b.textContent = o.t;
      b.addEventListener('click', function () { pick(b, o.right); });
      b._right = o.right; opts.appendChild(b);
    });
  }

  function pick(btn, right) {
    var q = state.qs[state.i];
    state.answers.push({ skill: q.skill, right: right });
    $('miq-opts').querySelectorAll('.miq-opt').forEach(function (b) {
      b.disabled = true;
      if (b._right) b.classList.add('ok'); else if (b === btn) b.classList.add('no');
    });
    var w = $('miq-why'); w.hidden = false; w.className = 'miq-why ' + (right ? 'ok' : 'no');
    w.innerHTML = (right ? '<b>Well done! </b>' : '<b>Good try! </b>') + esc(q.why);
    var last = state.i === state.qs.length - 1;
    $('miq-next').textContent = last ? 'See my result →' : 'Next →';
    $('miq-next').hidden = false; $('miq-next').focus();
  }

  function next() {
    if (state.i < state.qs.length - 1) { state.i++; ask(); return; }
    $('miq-progress').style.width = '100%';
    finish();
  }

  function score(answers, g) {
    var names = skillNames(g), per = {};
    Object.keys(names).forEach(function (k) { per[k] = { r: 0, n: 0 }; });
    var total = 0;
    answers.forEach(function (a) { per[a.skill].n++; if (a.right) { per[a.skill].r++; total++; } });
    return { total: total, of: answers.length, pct: Math.round(total / answers.length * 100), per: per };
  }

  function finish() {
    var s = score(state.answers, state.g), lv = level(s.pct);
    var rec = { g: state.g, total: s.total, of: s.of, per: s.per, level: lv.name, at: Date.now() };
    var h = load(); h.push(rec); saveAll(h);
    /* anonymous count only: no score, no name, no account (privacy policy: children's activity is never linked to a child) */
    if (window.AV && AV.track) AV.track('click', 'Money IQ finished: ' + (D.groups[state.g].who === 'parent' ? 'parent' : 'child'));
    render(rec);
  }

  function ranked(rec) {
    return Object.keys(rec.per).filter(function (k) { return rec.per[k].n; })
      .map(function (k) { return { k: k, p: rec.per[k].r / rec.per[k].n }; })
      .sort(function (a, b) { return b.p - a.p; });
  }

  function render(rec) {
    var names = skillNames(rec.g), lv = level(Math.round(rec.total / rec.of * 100)), isParent = D.groups[rec.g].who === 'parent';
    var r = ranked(rec), strong = r[0], weak = r[r.length - 1];
    $('miq-res-who').textContent = isParent ? "Parent's Money IQ" : 'Money IQ · ' + D.groups[rec.g].label;
    $('miq-level').textContent = lv.name;
    $('miq-res-img').src = lv.img;
    $('miq-score').textContent = rec.total + ' out of ' + rec.of + ' correct';
    $('miq-strong').textContent = names[strong.k];
    $('miq-next-skill').textContent = weak.p === 1 ? 'Everything! Try the next age group' : names[weak.k];
    var msg = isParent
      ? 'I scored ' + rec.total + '/' + rec.of + ' (' + lv.name + ') on the Parent\'s Money IQ test. Can you beat me? '
      : 'My child is a "' + lv.name + '" on the Arth & Vidya Money IQ test (' + rec.total + '/' + rec.of + ')! Check your child\'s Money IQ free: ';
    $('miq-share').href = 'https://wa.me/?text=' + encodeURIComponent(msg + location.origin + '/money-iq.html');
    $('miq-locked').hidden = !!member; $('miq-report').hidden = !member;
    if (member) report(rec, r, names, isParent);
    show('miq-result');
  }

  function report(rec, r, names, isParent) {
    $('miq-skills').innerHTML = Object.keys(names).map(function (k) {
      var p = rec.per[k], pct = p.n ? Math.round(p.r / p.n * 100) : 0;
      return '<div class="miq-sk"><span>' + esc(names[k]) + '</span><i style="width:' + Math.max(pct, 4) + '%"></i><em>' + p.r + '/' + p.n + '</em></div>';
    }).join('');
    var weakest = r.slice().reverse().filter(function (x) { return x.p < 1; }).slice(0, 2);
    if (!weakest.length) { $('miq-plan').innerHTML = '<p class="miq-p">Perfect score! Try the next age group, or retake in a month to keep the habit going.</p>'; }
    else $('miq-plan').innerHTML = weakest.map(function (x, i) {
      var pl = D.plans[isParent && x.k === 'save' ? 'p_save' : x.k];
      if (isParent) return '<div class="miq-step"><b>' + (i + 1) + '. ' + esc(pl.title) + '</b><p>' + esc(pl.text) + '</p>' + (ADULT_LINK ? '<a href="' + ADULT_LINK + '" target="_blank" rel="noopener">Learn more →</a>' : '') + '</div>';
      return '<div class="miq-step"><b>' + (i + 1) + '. ' + esc(pl.title) + '</b>' +
        '<a href="' + pl.watch.href + '">▶ ' + esc(pl.watch.label) + '</a>' +
        '<a href="' + pl.play.href + '">🎮 ' + esc(pl.play.label) + '</a>' +
        '<p>🏠 Home mission: ' + esc(pl.mission) + '</p></div>';
    }).join('') + (isParent ? '<a class="btn btn-primary miq-bp" href="budget.html">💰 Open the Family Budget Planner</a><p class="miq-p miq-small">For learning only, not financial advice.</p>' : '');
    var past = load().filter(function (h) { return h.g === rec.g; });
    $('miq-history').innerHTML = past.length > 1
      ? '<h3 style="margin-top:28px">Progress</h3><div class="miq-hist">' + past.slice(-5).map(function (h) {
          return '<span><b>' + h.total + '/' + h.of + '</b>' + new Date(h.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + '</span>';
        }).join('') + '</div>'
      : '<p class="miq-p miq-small">Retake this test in a month to see the progress here.</p>';
    var kids = load().filter(function (h) { return D.groups[h.g].who === 'child'; });
    var beat = $('miq-beat');
    if (isParent && kids.length) {
      var k = kids[kids.length - 1];
      beat.innerHTML = '🏆 Your child scored <b>' + k.total + '/' + k.of + '</b>, you scored <b>' + rec.total + '/' + rec.of + '</b>. ' + (rec.total >= k.total ? 'You win this round!' : 'Your child wins this round!');
    } else if (!isParent) {
      beat.innerHTML = '🏆 Now it\'s your turn: can you beat your child? <button type="button" class="btn btn-teal" data-group="parent">Take the Parent\'s Money IQ</button>';
    } else beat.innerHTML = '';
  }

  document.querySelectorAll('[data-group]').forEach(function (b) { b.addEventListener('click', function () { start(b.getAttribute('data-group')); }); });
  $('miq-beat').addEventListener('click', function (e) { var b = e.target.closest('[data-group]'); if (b) start(b.getAttribute('data-group')); });
  $('miq-next').addEventListener('click', next);
  /* opened from Kids' Corner with an age: start that quiz straight away */
  var gq = (location.search.match(/[?&]g=(k4|k7|k10)(?:&|$)/) || [])[1]; if (gq) start(gq);
  $('miq-again').addEventListener('click', function () { $('miq-gate').hidden = true; show('miq-start'); });

  checkMember().then(function (u) {
    member = u;
    document.body.classList.toggle('is-member', !!u);
    /* Coming back after joining: show the full report for the last test taken today. */
    var h = load(), last = h[h.length - 1];
    var pending = false; try { pending = sessionStorage.getItem('miq_pending') === '1'; } catch (e) {}
    if (u && last && (/[?&]report=1/.test(location.search) || (pending && Date.now() - last.at < 864e5))) { try { sessionStorage.removeItem('miq_pending'); } catch (e) {} render(last); }
  });
  document.querySelectorAll('a[href*="next=money-iq"]').forEach(function (a) {
    a.addEventListener('click', function () { try { sessionStorage.setItem('miq_pending', '1'); } catch (e) {} });
  });
})();
