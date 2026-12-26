/* Arth & Vidya — step-by-step unlocks (v43).
   Things open one level at a time so a new family is not shown everything at once.
   Everything here is worked out from what is already saved ON THIS DEVICE (nothing is sent anywhere):
     av-progress        child profiles: stories watched, riddles solved (progress.js)
     av_moneyiq         Money IQ results (money-iq.js)
     av-journey-badges  worksheet / journey badges (ws-online.js, ws-games.js, journey.js)
     av-unlock-all      '1' when a grown-up has switched on "Show everything" (Parents' Corner)

   THE LADDER
     Level 1  just joined ............ stories and videos, today's riddle, Money Smart Game
     Level 2  3 stories OR 3 riddles . Money IQ, worksheet games
     Level 3  1 Money IQ OR 1 badge .. My Journey (badges + certificate), Family Budget Planner
   Money stories are never locked.

   HOW PAGES USE IT
     <a href="/money-iq" data-unlock="iq">…</a>   becomes a small locked card until the level is reached
     <body data-need="iq">                        the whole page shows a friendly "opens later" card
   To change the ladder, edit FEATURES and NEED below. */
(function () {
  var ALL_KEY = 'av-unlock-all', SEEN_KEY = 'av-level-seen';
  var FEATURES = {
    iq:      { level: 2, name: 'Money IQ' },
    sheets:  { level: 2, name: 'Worksheet games' },
    journey: { level: 3, name: 'My Journey' },
    budget:  { level: 3, name: 'Family Budget Planner', key: 'av_budget' } /* families who already made a budget keep it */
  };
  var NEED = { 2: { stories: 3, riddles: 3 }, 3: { quiz: 1, badges: 1 } };
  var HINT = { 2: 'Watch 3 stories or solve 3 riddles to open', 3: 'Finish one Money IQ or one worksheet to open' };
  var LEVEL_NAME = { 1: 'Explorer', 2: 'Smart Saver', 3: 'Money Star' };

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function json(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }

  /* what the child who is playing has done so far */
  function stats() {
    var st = { stories: 0, riddles: 0, quiz: 0, badges: 0, name: '' };
    var S = json('av-progress', null), k = null;
    if (S && S.kids && S.kids.length) k = S.kids.filter(function (x) { return x.id === S.active; })[0] || S.kids[0];
    if (k) {
      st.name = k.name || '';
      st.stories = Object.keys(k.videos || {}).length;
      st.riddles = +k.riddles || 0;
      st.quiz = (k.quiz || []).length;
      st.badges = (k.badges || []).length;
    }
    var iq = json('av_moneyiq', []); if (iq && iq.length) st.quiz = Math.max(st.quiz, iq.filter(function (r) { return r && r.g !== 'parent'; }).length);
    var b = json('av-journey-badges', {}); if (b) st.badges = Math.max(st.badges, Object.keys(b).length);
    return st;
  }
  function all() { return get(ALL_KEY) === '1'; }
  function level() {
    var s = stats();
    if (s.quiz >= NEED[3].quiz || s.badges >= NEED[3].badges) return 3;
    if (s.stories >= NEED[2].stories || s.riddles >= NEED[2].riddles) return 2;
    return 1;
  }
  function isOpen(f) {
    var F = FEATURES[f]; if (!F) return true;
    if (all()) return true;
    if (F.key && get(F.key)) return true;
    return level() >= F.level;
  }
  function hint(f) { var F = FEATURES[f]; return F ? HINT[F.level] : ''; }
  /* how far along the child is towards a level, for the little progress line */
  function progressText(lv) {
    var s = stats();
    if (lv === 2) return Math.min(s.stories, 3) + ' of 3 stories · ' + Math.min(s.riddles, 3) + ' of 3 riddles';
    if (lv === 3) return (s.quiz ? 'Money IQ done' : 'Money IQ not done yet') + ' · ' + s.badges + (s.badges === 1 ? ' badge' : ' badges');
    return '';
  }

  /* ---------- grown-up check: a simple sum ---------- */
  var dlg = null;
  function closeDlg() { if (dlg) { dlg.remove(); dlg = null; document.removeEventListener('keydown', onKey); } }
  function onKey(e) { if (e.key === 'Escape') closeDlg(); }
  function box(html) {
    closeDlg();
    dlg = document.createElement('div'); dlg.className = 'ul-dlg'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true');
    dlg.innerHTML = '<div class="ul-box">' + html + '</div>';
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-ul-close]')) closeDlg(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(dlg);
    return dlg;
  }
  function askGrownUp(done) {
    var a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    var d = box('<h2>Grown-ups only</h2><p>Please answer this sum to carry on.</p>' +
      '<form class="ul-sum"><label for="ul-ans">What is ' + a + ' + ' + b + '?</label>' +
      '<input id="ul-ans" inputmode="numeric" autocomplete="off" maxlength="3">' +
      '<p class="ul-msg" role="status"></p>' +
      '<div class="ul-row"><button type="button" class="ul-btn ghost" data-ul-close>Cancel</button><button type="submit" class="ul-btn">OK</button></div></form>');
    var inp = d.querySelector('input'); setTimeout(function () { inp.focus(); }, 30);
    d.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (+inp.value === a + b) { closeDlg(); done(); }
      else { d.querySelector('.ul-msg').textContent = 'Not quite. Please try again.'; inp.value = ''; inp.focus(); }
    });
  }
  function setAll(on) { try { if (on) localStorage.setItem(ALL_KEY, '1'); else localStorage.removeItem(ALL_KEY); } catch (e) {} apply(); }

  /* a child taps a locked card: say what opens it, and let a grown-up open it now */
  function lockedTap(f, href) {
    var F = FEATURES[f];
    var d = box('<div class="ul-lock" aria-hidden="true">🔒</div><h2>' + esc(F.name) + ' opens at Level ' + F.level + '</h2>' +
      '<p>' + esc(HINT[F.level]) + ' it.</p><p class="ul-prog">So far: ' + esc(progressText(F.level)) + '</p>' +
      '<div class="ul-row"><button type="button" class="ul-btn" data-ul-close>OK, got it!</button></div>' +
      '<button type="button" class="ul-link" id="ul-grown">I am a grown-up: open it now</button>');
    d.querySelector('#ul-grown').addEventListener('click', function () {
      askGrownUp(function () { setAll(true); if (href) location.href = href; });
    });
  }

  /* ---------- locked cards ---------- */
  function apply(root) {
    var list = (root || document).querySelectorAll('[data-unlock]');
    Array.prototype.forEach.call(list, function (el) {
      var f = el.getAttribute('data-unlock'), F = FEATURES[f]; if (!F) return;
      var open = isOpen(f), was = el.classList.contains('is-locked');
      var note = el.querySelector('small,.lk-note');
      if (!open) {
        if (!was) {
          el.classList.add('is-locked');
          if (note) { el.setAttribute('data-ul-text', note.textContent); }
          else { note = document.createElement('span'); note.className = 'lk-note lk-made'; el.appendChild(note); }
        }
        if (note) note.textContent = '🔒 ' + (el.hasAttribute('data-unlock-short') ? 'Level ' + F.level : HINT[F.level]);
        el.setAttribute('aria-label', F.name + ' (locked). ' + HINT[F.level]);
      } else if (was) {
        el.classList.remove('is-locked'); el.removeAttribute('aria-label');
        var made = el.querySelector('.lk-made'); if (made) made.remove();
        else if (note && el.hasAttribute('data-ul-text')) note.textContent = el.getAttribute('data-ul-text');
      }
    });
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-level-text]'), function (el) { el.textContent = 'Level ' + (all() ? 3 : level()) + ' · ' + LEVEL_NAME[all() ? 3 : level()]; });
    pageGate();
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.is-locked[data-unlock]'); if (!el) return;
    e.preventDefault(); e.stopPropagation();
    lockedTap(el.getAttribute('data-unlock'), el.getAttribute('href'));
  }, true);

  /* ---------- whole page: <body data-need="iq"> ---------- */
  var gate = null;
  function pageGate() {
    var b = document.body; if (!b) return;
    var f = b.getAttribute('data-need'); if (!f || !FEATURES[f]) return;
    /* parents open their own Money IQ and reports from Parents' Corner */
    var open = isOpen(f) || (f === 'iq' && /[?&](g=parent|report=1)/.test(location.search));
    document.documentElement.classList.toggle('need-lock', !open);
    if (open) { if (gate) { gate.remove(); gate = null; } return; }
    if (gate) return;
    var F = FEATURES[f], main = document.querySelector('main'); if (!main) { document.documentElement.classList.remove('need-lock'); return; }
    gate = document.createElement('section'); gate.className = 'ul-page';
    gate.innerHTML = '<div class="ul-card"><img src="/images/mitthu-full.webp" alt="Mitthu the parrot" width="265" height="520">' +
      '<span class="ul-pill">🔒 Opens at Level ' + F.level + '</span><h1>' + esc(F.name) + ' is waiting for you!</h1>' +
      '<p>' + esc(HINT[F.level]) + ' it.</p><p class="ul-prog">So far: ' + esc(progressText(F.level)) + '</p>' +
      '<div class="ul-row"><a class="ul-btn" href="/kids">Go to Kids\' Corner</a></div>' +
      '<button type="button" class="ul-link" id="ul-grown-page">I am a grown-up: open it now</button></div>';
    main.parentNode.insertBefore(gate, main);
    gate.querySelector('#ul-grown-page').addEventListener('click', function () { askGrownUp(function () { setAll(true); }); });
  }

  /* ---------- a little cheer when a new level opens ---------- */
  function cheer() {
    if (all()) return;
    var lv = level(), seen = +(get(SEEN_KEY) || 0);
    if (!seen) { try { localStorage.setItem(SEEN_KEY, String(lv)); } catch (e) {} return; }
    if (lv <= seen) return;
    try { localStorage.setItem(SEEN_KEY, String(lv)); } catch (e) {}
    var opened = Object.keys(FEATURES).filter(function (f) { return FEATURES[f].level === lv; }).map(function (f) { return FEATURES[f].name; });
    var t = document.createElement('div'); t.className = 'ul-toast'; t.setAttribute('role', 'status');
    t.innerHTML = '<b>🎉 Level ' + lv + ' is open!</b><span>New: ' + esc(opened.join(', ')) + '</span>';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 6000);
  }

  window.AVUnlock = {
    features: FEATURES, levelNames: LEVEL_NAME, hints: HINT,
    stats: stats, level: level, all: all, isOpen: isOpen, hint: hint, progressText: progressText,
    setAll: setAll, askGrownUp: askGrownUp, apply: apply, refresh: function () { apply(); cheer(); }
  };

  /* hide a locked page before it paints (only if this script ran, so nothing is ever stuck hidden) */
  (function early() {
    var m = document.currentScript && document.currentScript.getAttribute('data-need');
    if (m && FEATURES[m] && !isOpen(m) && !(m === 'iq' && /[?&](g=parent|report=1)/.test(location.search))) document.documentElement.classList.add('need-lock');
  })();
  function start() { apply(); cheer(); if (window.AVP && AVP.onChange) AVP.onChange(function () { apply(); cheer(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('pageshow', function (e) { if (e.persisted) apply(); });
})();
