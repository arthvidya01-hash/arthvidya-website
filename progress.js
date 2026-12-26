/* Arth & Vidya progress: child profiles + activity. window.AVP
   - Each child's FIRST NAME and AGE GROUP are also kept in the parent's account (table "children", the same list as
     My account), so the profiles appear on every phone the parent logs in on. Nothing else about a child is uploaded.
   - Stars, riddles, videos, badges, quiz results and the activity log stay on this device only (privacy rule).
   - Nothing is ever thrown away: a removed child goes to a "recently removed" list (S.trash) and can be restored,
     two open tabs never overwrite each other, and Parents' Corner can save / open a backup file of this device's progress.
   Kids' Corner writes to it; Parents' Corner reads it. */
(function () {
  var KEY = 'av-progress', LOG_MAX = 300, timer = null;
  function now() { return Date.now(); }
  function blank() { return { v: 1, kids: [], active: null, parentQuiz: [], seen: { quizAt: 0 }, trash: [], updatedAt: 0 }; }
  function read() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.kids) { s.trash = s.trash || []; s._readAt = s.updatedAt || 0; return s; } } catch (e) {} return blank(); }
  var S = read();
  /* Privacy: children's progress stays on this device only. Only first name + age group go to the parent's account. */

  function writeLocal() {
    try {
      var old = JSON.parse(localStorage.getItem(KEY) || 'null');
      /* another tab saved something newer: fold it in first, so neither tab's progress is lost */
      if (old && old.kids && old.updatedAt > (S._readAt || 0) && window.AVKEEP) S = window.AVKEEP.mergeProgress(S, old);
      if (old && old.kids && old.kids.length > S.kids.length) localStorage.setItem(KEY + '-bak', JSON.stringify(old)); /* safety copy */
      localStorage.setItem(KEY, JSON.stringify(S)); S._readAt = S.updatedAt;
    } catch (e) {}
  }
  function save() { S.updatedAt = now(); writeLocal(); fire(); }

  var subs = [];
  function fire() { subs.forEach(function (f) { try { f(S); } catch (e) {} }); }

  function kid(id) { return S.kids.filter(function (k) { return k.id === (id || S.active); })[0] || null; }
  function newKid(name, age) {
    return { id: 'k' + now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), name: name, age: age || 'k7', created: now(),
      stars: 0, riddles: 0, videos: {}, badges: [], quiz: [], log: [] };
  }
  function log(k, type, text) { k.log.unshift({ at: now(), t: type, x: text }); if (k.log.length > LOG_MAX) k.log.length = LOG_MAX; }

  /* bring in things other pages saved on this device (journey badges, Money IQ results) */
  function syncDevice() {
    var k = kid(), changed = false;
    try {
      var b = JSON.parse(localStorage.getItem('av-journey-badges') || '{}') || {};
      if (k) Object.keys(b).forEach(function (stop) { if (k.badges.indexOf(stop) < 0) { k.badges.push(stop); log(k, 'badge', 'Earned the Stop ' + stop + ' badge'); changed = true; } });
    } catch (e) {}
    try {
      var h = JSON.parse(localStorage.getItem('av_moneyiq') || '[]') || [];
      h.forEach(function (r) {
        if (!r.at || r.at <= (S.seen.quizAt || 0)) return;
        var rec = { g: r.g, total: r.total, of: r.of, per: r.per, level: r.level, at: r.at };
        if (r.g !== 'parent' && !k) return; /* wait until a child profile exists */
        if (r.g === 'parent') { S.parentQuiz.push(rec); S.parentQuiz = S.parentQuiz.slice(-10); }
        else { k.quiz.push(rec); k.quiz = k.quiz.slice(-10); log(k, 'quiz', 'Money IQ: ' + r.total + '/' + r.of + ' (' + r.level + ')'); }
        changed = true; S.seen.quizAt = Math.max(S.seen.quizAt || 0, r.at);
      });
    } catch (e) {}
    if (changed) save();
  }

  /* kept for the pages that call AVP.pull() */
  function pull() { syncDevice(); return Promise.resolve(S); }

  /* ---------- whose children: the signed-in parent's (by account id) ---------- */
  var TOK = 'sb-cdcudodgaprfrrpigavp-auth-token';
  function sess() { try { var s = JSON.parse(localStorage.getItem(TOK) || 'null'); return s && s.user && s.user.id ? s : null; } catch (e) { return null; } }
  function me() { var s = sess(); return s ? s.user.id : null; }
  function mine(k) { var u = me(); return !k.owner || k.owner === u; }
  function visible() { return S.kids.filter(mine); }
  function activeKid() { var k = kid(); if (k && mine(k)) return k; var v = visible(); return v[0] || null; }
  function trashKid(k, why) {
    S.kids = S.kids.filter(function (x) { return x.id !== k.id; });
    k.removedAt = now(); k.why = why; S.trash = (S.trash || []).filter(function (x) { return x.id !== k.id; });
    S.trash.unshift(k); if (S.trash.length > 12) S.trash.length = 12;
    if (S.active === k.id) { var v = visible(); S.active = v[0] ? v[0].id : null; }
  }

  /* ---------- account list of children (first name + age group only) ---------- */
  var AGEG = { k4: '4-6', k7: '7-9', k10: '10-14', k13: '10-14' }, GAGE = { '4-6': 'k4', '7-9': 'k7', '10-14': 'k10' };
  function norm(n) { return String(n || '').trim().toLowerCase(); }
  function client() {
    return new Promise(function (res, rej) {
      var AV = window.AV = window.AV || {};
      function mk() {
        try { AV.sb = AV.sb || window.supabase.createClient(AV.SB_URL || 'https://cdcudodgaprfrrpigavp.supabase.co', AV.SB_KEY || 'sb_publishable_cOMZ6YRAtb9Lj-Fh5b10Sw_67Dpqn5h',
          { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }); res(AV.sb); } catch (e) { rej(e); }
      }
      if (AV.sb || window.supabase) return mk();
      var s = document.createElement('script'); s.src = '/supabase.js'; s.async = true; s.onload = mk; s.onerror = rej; document.head.appendChild(s);
    });
  }
  var busy = false, again = false;
  function accountSync() {
    if (!sess()) return Promise.resolve(false);
    if (busy) { again = true; return Promise.resolve(false); }
    busy = true;
    return client().then(function (sb) {
      return sb.auth.getSession().then(function (r) {
        var u = r && r.data && r.data.session && r.data.session.user; if (!u) return false;
        return sb.from('children').select('id,first_name,age_group').eq('parent_id', u.id).then(function (q) {
          if (q.error || !q.data) return false; /* any problem: change nothing */
          return reconcile(sb, u.id, q.data);
        });
      });
    }).catch(function () { return false; }).then(function (ch) {
      busy = false; if (again) { again = false; setTimeout(accountSync, 400); }
      return ch;
    });
  }
  function reconcile(sb, uid, rows) {
    S = read(); var before = JSON.stringify(visible().map(function (k) { return [k.id, k.name, k.age]; })), jobs = [];
    var byCid = {}; rows.forEach(function (r) { byCid[r.id] = r; });
    var trashed = {}; (S.trash || []).forEach(function (t) { if (t.cid) trashed[t.cid] = t; });
    /* 1. removed in My account (on any device): move to "recently removed", progress kept */
    S.kids.slice().forEach(function (k) { if (k.cid && k.owner === uid && !byCid[k.cid]) trashKid(k, 'account'); });
    /* 2. every child in the account appears here */
    rows.forEach(function (r) {
      var k = S.kids.filter(function (x) { return x.cid === r.id; })[0];
      if (!k) k = S.kids.filter(function (x) { return !x.cid && (!x.owner || x.owner === uid) && norm(x.name) === norm(r.first_name); })[0];
      if (!k && trashed[r.id]) { /* removed here while offline: finish removing it from the account */
        jobs.push(sb.from('children').delete().eq('id', r.id).then(function () {})); return;
      }
      if (!k) { k = newKid(String(r.first_name).trim(), GAGE[r.age_group] || 'k7'); log(k, 'start', 'Added from your account'); S.kids.push(k); }
      k.cid = r.id; k.owner = uid;
      if (k.dirty) { var p = k; jobs.push(sb.from('children').update({ first_name: p.name.trim().slice(0, 40), age_group: AGEG[p.age] || '7-9' }).eq('id', r.id)
        .then(function (x) { if (!x.error) { var y = kid(p.id); if (y) { delete y.dirty; writeLocal(); } } })); }
      else { if (r.first_name && k.name !== r.first_name) k.name = r.first_name; if (AGEG[k.age] !== r.age_group && GAGE[r.age_group]) k.age = GAGE[r.age_group]; }
    });
    /* 3. children made on this device go into the account */
    S.kids.forEach(function (k) {
      if (k.cid || (k.owner && k.owner !== uid)) return;
      k.owner = uid; var p = k;
      jobs.push(sb.from('children').insert({ parent_id: uid, first_name: p.name.trim().slice(0, 40), age_group: AGEG[p.age] || '7-9' }).select('id').single()
        .then(function (x) { if (!x.error && x.data) { var y = kid(p.id); if (y) { y.cid = x.data.id; writeLocal(); } } }));
    });
    if (!S.active || !kid(S.active) || !mine(kid(S.active))) { var v = visible(); S.active = v[0] ? v[0].id : null; }
    save();
    var changed = JSON.stringify(visible().map(function (k) { return [k.id, k.name, k.age]; })) !== before;
    if (changed) try { document.dispatchEvent(new Event('avp-kids')); } catch (e) {}
    return Promise.all(jobs).then(function () { return changed; }, function () { return changed; });
  }
  function pushKid(k) { if (!k) return; if (k.cid) k.dirty = 1; setTimeout(accountSync, 50); }

  /* ---------- backup file (Parents' Corner) ---------- */
  function backupText() { return JSON.stringify({ app: 'arthvidya', kind: 'backup', v: 1, at: now(), data: window.AVKEEP ? window.AVKEEP.collect() : { 'av-progress': JSON.stringify(S) } }); }
  function restoreText(txt) {
    var o = JSON.parse(txt); if (!o || o.app !== 'arthvidya' || !o.data) throw new Error('not a backup');
    if (window.AVKEEP) window.AVKEEP.mergeAll(o.data); else if (o.data['av-progress']) localStorage.setItem(KEY, o.data['av-progress']);
    S = read(); fire(); try { document.dispatchEvent(new Event('avp-kids')); } catch (e) {} setTimeout(accountSync, 50);
    return visible().length;
  }

  window.AVP = {
    state: function () { return S; },
    kids: visible,
    active: activeKid,
    addKid: function (name, age) { var k = newKid(name, age); var u = me(); if (u) k.owner = u; S.kids.push(k); S.active = k.id; log(k, 'start', 'Joined Kids\' Corner'); save(); pushKid(k); return k; },
    setActive: function (id) { if (kid(id)) { S.active = id; save(); } },
    updateKid: function (id, f) { var k = kid(id); if (k) { if (f.name) k.name = f.name; if (f.age) k.age = f.age; save(); pushKid(k); } },
    removeKid: function (id) {
      var k = kid(id); if (!k) return; trashKid(k, 'here'); save();
      if (k.cid) client().then(function (sb) { return sb.from('children').delete().eq('id', k.cid); }).catch(function () {});
    },
    trash: function () { return (S.trash || []).filter(mine); },
    restoreKid: function (id) {
      var t = (S.trash || []).filter(function (x) { return x.id === id; })[0]; if (!t) return null;
      S.trash = S.trash.filter(function (x) { return x.id !== id; }); delete t.removedAt; delete t.why; delete t.cid; t.restoredAt = now(); /* goes back into the account as new */
      S.kids.push(t); S.active = t.id; save(); pushKid(t); return t;
    },
    riddle: function (q) { var k = activeKid(); if (!k) return; k.riddles++; k.stars++; log(k, 'riddle', 'Solved a riddle: "' + q.slice(0, 60) + (q.length > 60 ? '…' : '') + '"'); save(); },
    video: function (id, title) { var k = activeKid(); if (!k) return; k.videos[id] = (k.videos[id] || 0) + 1; log(k, 'video', 'Watched "' + title + '"'); save(); },
    visit: function (what) { var k = activeKid(); if (!k) return; log(k, 'visit', what); save(); },
    pull: pull,
    sync: syncDevice,
    accountSync: accountSync,
    backupText: backupText,
    restoreText: restoreText,
    onChange: function (f) { subs.push(f); }
  };
  syncDevice();
  /* another tab changed progress: show it here too */
  window.addEventListener('storage', function (e) { if (e.key === KEY && e.newValue) { S = read(); fire(); try { document.dispatchEvent(new Event('avp-kids')); } catch (x) {} } });
  /* ask the browser not to clear this site's saved data when space runs low */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(function (p) { if (!p) navigator.storage.persist(); }); } catch (e) {}
  /* bring this account's children in, a moment after the page is ready */
  if (sess()) { var go = function () { setTimeout(accountSync, 600); }; if (document.readyState === 'complete') go(); else addEventListener('load', go); }
  window.addEventListener('focus', function () { if (sess()) accountSync(); });
})();
