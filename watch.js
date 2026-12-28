/* Arth & Vidya: watch progress for members (window.AVW).
   - Plays videos in a pop-up YouTube player (IFrame Player API) instead of leaving the site.
   - Counts only the parts of a video that actually played: each second of normal playback adds to a
     list of watched segments, so jumping to the end does not count. A video is "Completed" at 75%.
   - Saved ONLY on this phone or computer (localStorage "av-watch:<member id>"): video id, length,
     watched segments, last position and the completion time. Nothing is sent to our database.
   - Viewing in the YouTube app or on youtube.com cannot be seen by this website, so it does not count.
   - "Special Member": completed 75% or more of the eligible videos (published long videos, no Shorts). */
(function () {
  if (window.AVW) return;
  var DONE = 0.75, STEP_MAX = 2.6;                       /* a normal 1-second tick, up to 2x speed */
  var KNOWN = ['oT4PNeUzQI4', 'dYcmpA9nuzo', 'YImd7jMmOrQ', 'PxtzOimQHM4'];   /* episodes that are always eligible */
  var HI = function () { try { return localStorage.getItem('av-lang') === 'hi'; } catch (e) { return false; } };

  /* ---------- who is logged in (same token the rest of the site uses) ---------- */
  function member() {
    try {
      var t = JSON.parse(localStorage.getItem('sb-cdcudodgaprfrrpigavp-auth-token') || 'null');
      if (!t) return null;
      var u = t.user || (t.currentSession && t.currentSession.user) || {};
      return u.id || u.email || 'member';
    } catch (e) { return null; }
  }
  function key() { var m = member(); return m ? 'av-watch:' + String(m).replace(/[^\w@.-]/g, '').slice(0, 80) : null; }

  /* ---------- storage ---------- */
  var cache = null, cacheKey = null;
  function db() {
    var k = key(); if (!k) return {};
    if (cache && cacheKey === k) return cache;
    try { cache = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { cache = {}; }
    cacheKey = k; return cache;
  }
  function save(fire) {
    var k = key(); if (!k || !cache) return;
    try { localStorage.setItem(k, JSON.stringify(cache)); } catch (e) {}
    if (fire !== false) { try { window.dispatchEvent(new CustomEvent('av-watch')); } catch (e) {} }
  }
  window.addEventListener('storage', function (e) { if (e.key && e.key === key()) { cache = null; refresh(); } });

  /* ---------- segment maths ---------- */
  function merge(s) {
    s = s.filter(function (x) { return x[1] > x[0]; }).sort(function (a, b) { return a[0] - b[0]; });
    var out = [];
    s.forEach(function (x) {
      var l = out[out.length - 1];
      if (l && x[0] <= l[1] + 0.5) l[1] = Math.max(l[1], x[1]); else out.push([x[0], x[1]]);
    });
    return out.map(function (x) { return [Math.round(x[0] * 10) / 10, Math.round(x[1] * 10) / 10]; });
  }
  function covered(r) { return (r && r.s || []).reduce(function (n, x) { return n + (x[1] - x[0]); }, 0); }
  function pct(id) {
    var r = db()[id]; if (!r || !r.d) return 0;
    return Math.max(0, Math.min(1, covered(r) / r.d));
  }
  function done(id) { var r = db()[id]; return !!(r && r.c); }
  function addSeg(id, a, b, dur) {
    var all = db(), r = all[id] || (all[id] = { d: 0, s: [], t: 0 });
    if (dur > 0) r.d = Math.round(dur);
    r.s = merge((r.s || []).concat([[a, b]]));
    r.t = Math.round(b);
    if (!r.c && r.d && covered(r) / r.d >= DONE) r.c = Date.now();
  }

  /* ---------- the pop-up player ---------- */
  var apiP = null;
  function api() {
    if (apiP) return apiP;
    apiP = new Promise(function (ok) {
      if (window.YT && window.YT.Player) return ok(window.YT);
      var prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (prev) try { prev(); } catch (e) {} ok(window.YT); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
      document.head.appendChild(s);
    });
    return apiP;
  }
  var box, player, cur = null, timer = null, lastT = null;
  function css() {
    if (document.getElementById('avw-css')) return;
    var st = document.createElement('style'); st.id = 'avw-css';
    st.textContent = '.avw-modal{position:fixed;inset:0;z-index:9999;background:rgba(14,22,40,.82);display:flex;align-items:center;justify-content:center;padding:16px}' +
      '.avw-box{width:min(960px,100%);background:#FFF8EC;border-radius:22px 18px 24px 18px;box-shadow:0 18px 60px rgba(0,0,0,.4);overflow:hidden}' +
      '.avw-top{display:flex;align-items:center;gap:10px;padding:10px 12px 10px 18px;font-weight:800;color:#17213A}' +
      '.avw-top b{flex:1;font-size:1.02rem;line-height:1.25}.avw-x{border:0;background:#17213A;color:#fff;width:40px;height:40px;border-radius:50%;font-size:1.3rem;cursor:pointer}' +
      '.avw-frame{position:relative;padding-top:56.25%;background:#000}.avw-frame>div,.avw-frame iframe{position:absolute;inset:0;width:100%;height:100%}' +
      '.avw-foot{display:flex;align-items:center;gap:10px;padding:10px 18px 14px;font:600 .92rem/1.3 inherit;color:#3A4560;flex-wrap:wrap}' +
      '.avw-foot .avw-track{flex:1;min-width:120px;height:10px;border-radius:9px;background:#EADFCB;overflow:hidden}.avw-foot .avw-fill{display:block;height:100%;background:#F2A31B;border-radius:9px;transition:width .4s}' +
      '.avw-foot.avw-ok .avw-fill{background:#2FA35A}.avw-foot a{color:#0E7F78;font-weight:800}' +
      '.avw-tag{position:absolute;left:8px;right:8px;bottom:8px;z-index:3;display:flex;align-items:center;gap:6px;pointer-events:none;font:800 .72rem/1 inherit;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6)}' +
      '.avw-tag .avw-track{flex:1;height:6px;border-radius:6px;background:rgba(255,255,255,.45);overflow:hidden}.avw-tag .avw-fill{display:block;height:100%;background:#F2A31B}' +
      '.avw-tag.avw-ok{left:auto;right:8px;top:8px;bottom:auto;background:#2FA35A;padding:5px 9px;border-radius:999px;text-shadow:none;box-shadow:0 2px 0 #1E7A40}' +
      '.avw-row{display:flex;align-items:center;gap:8px;margin-top:8px;font:700 .85rem/1.2 inherit;color:#3A4560}.avw-row .avw-track{flex:1;height:8px;border-radius:8px;background:#EADFCB;overflow:hidden}.avw-row .avw-fill{display:block;height:100%;background:#F2A31B}' +
      '.avw-row.avw-ok{color:#1E7A40}.avw-on .vid .seen{display:none}';
    document.head.appendChild(st);
  }
  function t(en, hi) { return HI() ? hi : en; }
  function footHTML(id) {
    var p = Math.round(pct(id) * 100), ok = done(id);
    return '<span class="avw-track"><span class="avw-fill" style="width:' + p + '%"></span></span><span>' +
      (ok ? t('✓ Completed', '✓ पूरा देखा') : t(p + '% watched · 75% completes it', p + '% देखा · 75% पर पूरा')) + '</span>' +
      '<a href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">' + t('Open on YouTube', 'YouTube पर खोलें') + '</a>';
  }
  function updFoot() {
    if (!box || !cur) return;
    var f = box.querySelector('.avw-foot'); f.innerHTML = footHTML(cur);
    f.classList.toggle('avw-ok', done(cur));
  }
  function tick() {
    if (!player || !player.getCurrentTime || !cur) return;
    var st = player.getPlayerState ? player.getPlayerState() : -1;
    var now = player.getCurrentTime(), dur = player.getDuration ? player.getDuration() : 0;
    if (st === 1 && lastT !== null) {
      var d = now - lastT;
      if (d > 0 && d <= STEP_MAX) { addSeg(cur, lastT, now, dur); save(false); }
    }
    lastT = st === 1 ? now : null;
    if (st === 1 || st === 2) { var r = db()[cur]; if (r) { r.t = Math.round(now); if (dur > 0) r.d = Math.round(dur); } }
    updFoot();
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function close() {
    if (!box) return;
    tick(); stopTimer(); save();
    try { player && player.destroy && player.destroy(); } catch (e) {}
    player = null; cur = null; lastT = null;
    box.remove(); box = null; document.documentElement.style.overflow = '';
    refresh();
  }
  function open(id, title) {
    if (!id) return;
    css(); if (box) close();
    cur = id; lastT = null;
    var r = db()[id], start = 0;
    if (r && r.t > 5 && (!r.d || r.t < r.d * 0.95)) start = r.t;          /* resume where they left off */
    box = document.createElement('div'); box.className = 'avw-modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<div class="avw-box"><div class="avw-top"><b></b><button type="button" class="avw-x" aria-label="Close">×</button></div>' +
      '<div class="avw-frame"><div id="avw-p"></div></div><div class="avw-foot"></div></div>';
    box.querySelector('b').textContent = title || 'Arth & Vidya';
    if (start) box.querySelector('b').textContent += t('  · resuming at ', '  · यहाँ से आगे: ') + Math.floor(start / 60) + ':' + ('0' + (start % 60)).slice(-2);
    document.body.appendChild(box); document.documentElement.style.overflow = 'hidden';
    box.querySelector('.avw-x').onclick = close;
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { document.removeEventListener('keydown', esc); close(); } });
    updFoot();
    api().then(function (YT) {
      if (cur !== id) return;
      player = new YT.Player('avw-p', {
        host: 'https://www.youtube-nocookie.com', videoId: id,
        playerVars: { autoplay: 1, rel: 0, modestbranding: 1, playsinline: 1, start: start },
        events: {
          onReady: function (e) { try { e.target.playVideo(); } catch (x) {} var d = e.target.getDuration(); var rr = db()[id] || (db()[id] = { d: 0, s: [], t: 0 }); if (d > 0) rr.d = Math.round(d); },
          onStateChange: function (e) { if (e.data === 2 || e.data === 0) { tick(); save(); } if (e.data !== 1) lastT = null; }
        }
      });
      stopTimer(); timer = setInterval(tick, 1000);
    });
    if (window.AVP && AVP.video) { try { AVP.video(id, title || ''); } catch (e) {} }   /* keeps "stories watched" in Parents' Corner */
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && cur) { tick(); save(); } });
  window.addEventListener('pagehide', function () { if (cur) { tick(); save(); } });

  /* ---------- progress on every card that shows a video ---------- */
  function idOf(el) {
    if (el.dataset && el.dataset.yt) return el.dataset.yt;
    var h = el.getAttribute && el.getAttribute('href') || '';
    var m = /youtube\.com\/watch\?v=([\w-]{6,})/.exec(h); return m ? m[1] : null;
  }
  var SEL = '[data-yt],a[href*="youtube.com/watch?v="]';
  function decorate(el) {
    var id = idOf(el); if (!id || el.closest('.avw-modal')) return;
    var host = el.querySelector('.th,.w-th,.thumb') || null;
    var old = el.querySelector('.avw-tag,.avw-row'); if (old) old.remove();
    var r = db()[id], p = Math.round(pct(id) * 100), ok = done(id);
    if (!r || (!ok && p < 1)) return;
    var html = ok ? '✓ ' + t('Completed', 'पूरा देखा') :
      '<span class="avw-track"><span class="avw-fill" style="width:' + p + '%"></span></span><span>' + p + '%</span>';
    var tag = document.createElement('span');
    if (host) { tag.className = 'avw-tag' + (ok ? ' avw-ok' : ''); if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(tag); }
    else { tag.className = 'avw-row' + (ok ? ' avw-ok' : ''); el.appendChild(tag); }
    tag.setAttribute('data-noi18n', ''); tag.innerHTML = html;
    tag.setAttribute('aria-label', ok ? t('Completed', 'पूरा देखा') : p + '% ' + t('watched', 'देखा'));
  }
  var pend = false;
  function refresh() {
    if (!member()) return;
    if (pend) return; pend = true;
    requestAnimationFrame(function () {
      pend = false; css(); document.documentElement.classList.add('avw-on');
      document.querySelectorAll(SEL).forEach(decorate);
      dash();
    });
  }
  window.addEventListener('av-watch', refresh);

  /* clicks: members watch here so progress can count; visitors keep the old behaviour */
  document.addEventListener('click', function (e) {
    if (!member() || e.defaultPrevented || e.button > 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var el = e.target.closest && e.target.closest(SEL); if (!el || el.closest('.avw-modal,.avw-foot,.avw-dash')) return;
    if (el.hasAttribute('data-free') && !el.closest('.vid')) { /* home TV for visitors keeps its own player */ }
    var id = idOf(el); if (!id) return;
    if (/\/shorts\//.test(el.getAttribute('href') || '')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var title = (el.getAttribute('aria-label') || '').replace(/^Play /, '') || (el.querySelector('b,h3,.t,.w-ept') || el).textContent.trim().slice(0, 90);
    open(id, title);
  }, true);

  /* ---------- eligible videos and the Special Member goal ---------- */
  var eligP = null;
  function eligible() {
    if (eligP) return eligP;
    eligP = new Promise(function (ok) {
      function fin(list) {
        var seen = {}, ids = [];
        KNOWN.concat((list || []).filter(function (v) { return v && v.id && !v.short; }).map(function (v) { return v.id; }))
          .forEach(function (id) { if (!seen[id]) { seen[id] = 1; ids.push(id); } });
        ok(ids);
      }
      function viaFeed() { try { window.AVFeed().then(fin, function () { fin([]); }); } catch (e) { fin([]); } }
      if (window.AVFeed) return viaFeed();
      var s = document.createElement('script'); s.src = '/pillars.js'; s.onload = function () { window.AVFeed ? viaFeed() : fin([]); }; s.onerror = function () { fin([]); };
      document.head.appendChild(s);
      setTimeout(function () { fin([]); }, 8000);
    });
    return eligP;
  }
  function stats(ids) {
    var total = ids.length, comp = ids.filter(done).length;
    var need = Math.max(0, Math.ceil(total * DONE) - comp);
    return { total: total, done: comp, pct: total ? Math.round(comp * 100 / total) : 0, need: need, special: total > 0 && need === 0 };
  }

  /* <div id="avw-dash"></div> anywhere shows the member's learning dashboard.
     <div data-avw-gate="special"> … </div> stays hidden until the member is a Special Member. */
  function dash() {
    var d = document.getElementById('avw-dash'), gates = document.querySelectorAll('[data-avw-gate]');
    if (!d && !gates.length) return;
    eligible().then(function (ids) {
      var s = stats(ids);
      if (d) {
        d.classList.add('avw-dash'); d.setAttribute('data-noi18n', '');
        d.innerHTML = '<div class="avw-dhead"><b>' + t('Learning dashboard', 'सीखने का dashboard') + '</b>' +
          (s.special ? '<span class="avw-badge">✓ ' + t('Special Member', 'Special Member') + '</span>' : '') + '</div>' +
          '<div class="avw-nums"><span><b>' + s.total + '</b>' + t('videos to watch', 'देखने वाले videos') + '</span><span><b>' + s.done + '</b>' + t('completed', 'पूरे देखे') + '</span><span><b>' + s.pct + '%</b>' + t('overall', 'कुल') + '</span></div>' +
          '<div class="avw-row' + (s.special ? ' avw-ok' : '') + '"><span class="avw-track"><span class="avw-fill" style="width:' + Math.min(100, Math.round(s.pct / 0.75)) + '%"></span></span><span>' + t('Goal 75%', 'लक्ष्य 75%') + '</span></div>' +
          '<p class="avw-msg">' + (s.special
            ? t('You can now request a habit video with your child\'s name. ', 'अब आप अपने बच्चे के नाम वाला habit video मँगवा सकते हैं। ') + '<a href="/story#custom">' + t('Request it →', 'मँगवाइए →') + '</a>'
            : t('Complete ' + s.need + ' more ' + (s.need === 1 ? 'video' : 'videos') + ' (75% of each) to unlock “Request a habit video for your child”.', s.need + ' और videos पूरे देखिए (हर video का 75%), फिर “अपने बच्चे के लिए habit video मँगवाइए” खुल जाएगा।')) + '</p>' +
          '<p class="avw-note">' + t('Counts videos watched on this website, on this phone or computer. Watching in the YouTube app cannot be counted.', 'इस website पर, इसी phone या computer पर देखे गए videos गिने जाते हैं। YouTube app में देखे videos गिने नहीं जा सकते।') + '</p>';
      }
      gates.forEach(function (g) {
        var ok = s.special;
        g.querySelectorAll('[data-avw-locked]').forEach(function (x) { x.hidden = ok; });
        g.querySelectorAll('[data-avw-open]').forEach(function (x) { x.hidden = !ok; });
        g.querySelectorAll('[data-avw-need]').forEach(function (x) { x.textContent = s.need; });
        g.querySelectorAll('[data-avw-progress]').forEach(function (x) { x.textContent = s.done + ' / ' + s.total; });
      });
    });
  }
  var dcss = '.avw-dash{background:#FFFDF7;border-radius:22px 18px 24px 18px;padding:16px 18px;box-shadow:0 4px 0 #F2D9A8;color:#17213A}' +
    '.avw-dhead{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.avw-dhead b{font-size:1.12rem}.avw-badge{background:#2FA35A;color:#fff;font-weight:800;font-size:.85rem;padding:5px 11px;border-radius:999px;box-shadow:0 2px 0 #1E7A40}' +
    '.avw-nums{display:flex;gap:10px;margin-top:10px;flex-wrap:wrap}.avw-nums span{flex:1;min-width:90px;background:#FFF3DC;border-radius:16px 12px 18px 12px;padding:8px 10px;font-size:.85rem;color:#3A4560}.avw-nums b{display:block;font-size:1.35rem;color:#17213A}' +
    '.avw-msg{margin:10px 0 0;font-weight:600}.avw-msg a{color:#0E7F78;font-weight:800}.avw-note{margin:6px 0 0;font-size:.8rem;color:#6A7390}';
  function dashCss() { if (document.getElementById('avw-dcss')) return; var st = document.createElement('style'); st.id = 'avw-dcss'; st.textContent = dcss; document.head.appendChild(st); }

  window.AVW = { open: open, pct: pct, done: done, eligible: eligible, stats: stats, refresh: refresh, _addSeg: addSeg, _db: db, _save: save };
  function boot() { if (!member()) return; dashCss(); refresh(); new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length) { var n = m[i].target; if (n.closest && n.closest('.avw-modal,.avw-dash')) continue; refresh(); return; } }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
