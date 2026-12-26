/* Arth & Vidya: privacy-first visitor counting, cookie choice, form copies and member "last seen".
   - Nothing is counted until the visitor taps "Allow" on the cookie banner.
   - Page views are anonymous: a random id, the page, where they came from, phone/tablet/computer. No IP, no name.
   - Kids' pages are never linked to a member: only the parent's own actions (login, forms, workshop sign-ups) are logged.
   Uses the public "publishable" key only. All reading is locked to the admin by the database rules. */
(function () {
  var SB = 'https://cdcudodgaprfrrpigavp.supabase.co';
  var KEY = 'sb_publishable_cOMZ6YRAtb9Lj-Fh5b10Sw_67Dpqn5h';
  var TOK = 'sb-cdcudodgaprfrrpigavp-auth-token';
  var CONSENT = 'av_cookie_choice'; /* 'yes' | 'no' */
  var AV = window.AV = window.AV || {};
  AV.SB_URL = SB; AV.SB_KEY = KEY; AV.TOKEN_KEY = TOK;

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  /* signed-in member? (Supabase keeps the session in this browser) */
  AV.session = function () {
    try { var s = JSON.parse(ls(TOK) || 'null'); if (s && s.access_token && s.user) return s; } catch (e) {}
    return null;
  };
  /* session usable for direct database calls (not about to expire)? */
  AV.fresh = function () { var s = AV.session(); return s && s.expires_at && s.expires_at * 1000 > Date.now() + 30000 ? s : null; };
  /* session gone but old name marker left behind? clean it up */
  if (!AV.session() && ls('gotrue.user')) ls('gotrue.user', null);

  /* tiny REST helper: anon by default, member token when signed in and still fresh */
  AV.rest = function (path, method, body, extraHeaders) {
    var h = { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
    var s = AV.fresh();
    if (s) h.Authorization = 'Bearer ' + s.access_token;
    for (var k in (extraHeaders || {})) h[k] = extraHeaders[k];
    return fetch(SB + '/rest/v1/' + path, { method: method || 'GET', headers: h, body: body ? JSON.stringify(body) : undefined, keepalive: true });
  };
  function cut(s, n) { s = (s == null ? '' : String(s)).trim(); return s.length > n ? s.slice(0, n) : s; }
  function digits(s) { return cut(String(s || '').replace(/[^\d+]/g, ''), 15); }

  /* ---------- anonymous site analytics ----------
     Every visit is counted anonymously with a "visit id" that lives only until the tab closes.
     A device id (to spot returning visitors) is kept only if the visitor taps "Allow".
     No names, no IP addresses, no typed text: only pages, buttons/links tapped, videos opened, time and scroll. */
  var path = location.pathname.replace(/\.html$/, '').replace(/\/index$/, '/') || '/';
  /* the owner's own devices (where the admin dashboard has been opened) are never counted */
  var isAdmin = /^\/admin/.test(path) || ls('av-owner-device') === '1';
  var AREA = /^\/(kids|tour-kids|game|game-more|journey|worksheet|worksheets)/.test(path) ? 'kids'
    : /^\/(parents|tour-parents|budget)/.test(path) ? 'parents'
    : /^\/(login|home)$/.test(path) ? 'member' : 'public';

  function device() { var w = Math.min(screen.width, innerWidth); return w < 700 ? 'mobile' : w < 1100 ? 'tablet' : 'desktop'; }
  function uuid() { return crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); }); }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  /* a visit = this tab until it closes, or 30 minutes of no activity */
  function sessionId() {
    var id = ss('av_sid'), last = +ss('av_sid_t') || 0;
    if (!id || Date.now() - last > 30 * 60 * 1000) { id = uuid(); ss('av_sid', id); ss('av_sid_new', '1'); } else ss('av_sid_new', '0');
    ss('av_sid_t', String(Date.now())); return id;
  }
  var SID = isAdmin ? null : sessionId();
  function vid() {
    if (ls(CONSENT) !== 'yes') return null;
    var v = ls('av_vid'); if (!v) { v = uuid(); ls('av_vid', v); } return v;
  }
  var REF = '';
  try { if (document.referrer) { var r0 = new URL(document.referrer); REF = r0.host === location.host ? '' : r0.host.replace(/^www\./, ''); } } catch (e) {}
  var utm = /[?&]utm_source=([^&]+)/.exec(location.search); if (utm) REF = 'utm:' + decodeURIComponent(utm[1]);

  /* AV.track('click', 'Join free') - used by pages for special steps too */
  AV.track = function (event, label, value) {
    if (isAdmin || !SID) return;
    ss('av_sid_t', String(Date.now()));
    AV.rest('site_events', 'POST', {
      session_id: SID, visitor_id: vid(), event: event, path: cut(path, 200),
      label: label == null ? null : cut(label, 120), value: value == null ? null : Math.round(value),
      referrer: event === 'page_view' ? (cut(REF, 200) || null) : null, device: device(), area: AREA, is_member: !!AV.session()
    }).catch(function () {});
  };

  /* clicks: links and buttons only, described by their short visible text or destination */
  function labelOf(el) {
    /* areas that show a child's name (profile chips, child tabs) are never described: only the fact of a tap is counted */
    if (el.closest('[data-private]')) return 'child profile area';
    var t = el.getAttribute('data-track') || el.getAttribute('aria-label') || (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t && el.querySelector('img')) t = el.querySelector('img').getAttribute('alt') || '';
    var href = el.getAttribute('href') || '';
    if (/^(mailto|tel):/i.test(href)) return href.split(':')[0] + ' link'; /* never record addresses or numbers */
    return cut(t || href || el.id || el.tagName.toLowerCase(), 80);
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button,[role=button],summary');
    if (!el || el.closest('.avck')) return;
    var href = el.getAttribute('href') || '';
    if (/youtube\.com\/watch|youtu\.be\/|youtube\.com\/shorts/.test(href) || /^taste/.test(el.id || '')) {
      var vidId = (/[?&]v=([\w-]{6,})/.exec(href) || /youtu\.be\/([\w-]{6,})/.exec(href) || /shorts\/([\w-]{6,})/.exec(href) || [])[1];
      AV.track('video_play', cut((el.getAttribute('title') || el.textContent || '').replace(/\s+/g, ' ').trim(), 80) || vidId || 'video');
      return;
    }
    if (/\.pdf($|\?)|\.apk($|\?)/i.test(href)) { AV.track('download', href.split('/').pop()); return; }
    if (/^https?:/i.test(href) && href.indexOf(location.host) < 0) { AV.track('outbound', href.replace(/^https?:\/\/(www\.)?/, '').split(/[?#]/)[0]); return; }
    AV.track('click', labelOf(el));
  }, true);

  /* form started (first time a field is used) - never the typed text */
  document.addEventListener('focusin', function (e) {
    var f = e.target.form; if (!f || f.__avStarted || f.closest('.avck')) return;
    f.__avStarted = true; AV.track('form_start', f.getAttribute('name') || f.id || 'form');
  });

  /* time on page and how far they scrolled, sent when they leave */
  var t0 = Date.now(), maxScroll = 0, sentLeave = false;
  addEventListener('scroll', function () {
    var h = document.documentElement, p = (h.scrollTop + innerHeight) / Math.max(h.scrollHeight, 1) * 100;
    if (p > maxScroll) maxScroll = Math.min(100, p);
  }, { passive: true });
  function leave() {
    if (sentLeave) return; sentLeave = true;
    AV.track('page_leave', 'scroll ' + Math.round(maxScroll / 25) * 25 + '%', (Date.now() - t0) / 1000);
  }
  addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); else if (sentLeave) { sentLeave = false; t0 = Date.now(); } });

  function count() {
    if (isAdmin) return;
    AV.track('page_view', ss('av_sid_new') === '1' ? 'visit start' : null);
    ss('av_sid_new', '0');
  }

  /* ---------- cookie choice: only about remembering this device ---------- */
  function banner() {
    if (isAdmin || ls(CONSENT)) return;
    var css = document.createElement('style');
    css.textContent = '.avck{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:auto;background:#17213A;color:#fff;border-radius:18px;padding:16px 18px;box-shadow:0 18px 40px -16px rgba(0,0,0,.45);font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}'
      + '.avck p{margin:0 0 12px}.avck a{color:#F2B632}.avck .b{display:flex;gap:10px;flex-wrap:wrap}'
      + '.avck button{flex:1;min-width:130px;border:0;border-radius:12px;padding:11px 14px;font:inherit;font-weight:700;cursor:pointer}'
      + '.avck .y{background:#F2B632;color:#17213A}.avck .n{background:#3A4054;color:#fff}';
    document.head.appendChild(css);
    var d = document.createElement('div');
    d.className = 'avck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookie choice');
    d.innerHTML = '<p>We count visits anonymously to make the site better: no names, no selling. May we also remember this device, so a return visit isn\'t counted as a new person? <a href="/privacy#cookies">Details</a></p>'
      + '<div class="b"><button type="button" class="y">Allow</button><button type="button" class="n">No thanks</button></div>';
    document.body.appendChild(d);
    d.querySelector('.y').onclick = function () { ls(CONSENT, 'yes'); d.remove(); AV.track('consent', 'allow'); };
    d.querySelector('.n').onclick = function () { ls(CONSENT, 'no'); ls('av_vid', null); d.remove(); AV.track('consent', 'decline'); };
  }
  /* lets the privacy page offer "change my choice" */
  AV.resetCookieChoice = function () { ls(CONSENT, null); ls('av_vid', null); banner(); };

  /* ---------- member: last seen (once a day) + parent actions ---------- */
  AV.logEvent = function (type, detail) {
    var s = AV.fresh(); if (!s) return Promise.resolve();
    return AV.rest('member_events', 'POST', { user_id: s.user.id, event_type: type, detail: detail || null }).catch(function () {});
  };
  function lastSeen() {
    var s = AV.fresh(); if (!s || isAdmin) return;
    var today = new Date().toISOString().slice(0, 10);
    if (ls('av_seen') === today) return;
    AV.rest('profiles?id=eq.' + s.user.id, 'PATCH', { last_seen_at: new Date().toISOString() }).then(function (r) { if (r.ok) ls('av_seen', today); }).catch(function () {});
  }
  /* only grown-up pages are noted against the parent's account */
  var PARENT_PAGES = { '/workshops': 'workshop_view' };

  /* ---------- copy website forms into the private database ---------- */
  var FORMS = {
    'partner-enquiry': function (f) { return { kind: /school/i.test(f.org_type || '') ? 'school' : 'corporate', name: f.contact_name, email: f.email, mobile: f.phone, message: ['Organisation: ' + (f.organisation || ''), 'Type: ' + (f.org_type || ''), 'Role: ' + (f.role || ''), 'City: ' + (f.city || ''), 'Audience: ' + (f.audience_size || ''), f.message || ''].join('\n') }; },
    'brand-enquiry': function (f) { return { kind: 'partner', name: f.contact_name, email: f.email, mobile: f.phone, message: ['Brand: ' + (f.brand || ''), 'Website: ' + (f.website || ''), 'Role: ' + (f.role || ''), 'Interest: ' + (f.interest || ''), 'Budget: ' + (f.budget || ''), f.message || ''].join('\n') }; },
    'contact': function (f) { return { kind: 'other', name: f.name, email: f.email, message: 'Topic: ' + (f.topic || '') + '\n' + (f.message || '') }; },
    'episode-feedback': function (f) { return { kind: 'feedback', email: f.email, message: ['Episode: ' + (f.episode || ''), 'Rating: ' + (f.overall_rating || ''), 'Pace: ' + (f.pace || ''), 'Watched till end: ' + (f.watched_till_end || ''), 'Change one thing: ' + (f.change_one_thing || '')].join('\n') }; },
    'game-feedback': function (f) { return { kind: 'feedback', name: f.name, mobile: f.whatsapp, message: ['Game feedback', 'Child age: ' + (f.child_age || ''), 'Enjoyed: ' + (f.enjoyed || ''), 'Easy: ' + (f.easy || ''), 'Improve: ' + (f.improve || '')].join('\n') }; },
    /* child's first name stays with the story team's email only; the database keeps the age */
    'story-request': function (f) { return { kind: 'story_request', name: f.parent_name, email: f.email, mobile: f.whatsapp, message: ['Story request', 'Child age: ' + (f.child_age || ''), 'Language: ' + (f.language || ''), 'Problem: ' + (f.the_problem || ''), 'Habit: ' + (f.habit || f.good_habit || ''), 'Goal: ' + (f.goal || ''), f.note || ''].join('\n') }; },
    'custom-video': function (f) { return { kind: 'story_request', name: f.parent_name, email: f.email, mobile: f.whatsapp, message: ['Custom video', 'Child age: ' + (f.child_age || ''), 'Language: ' + (f.language || ''), 'Good habit: ' + (f.good_habit || ''), f.note || ''].join('\n') }; }
  };
  document.addEventListener('submit', function (e) {
    var form = e.target, name = form && form.getAttribute('name');
    AV.track('form_submit', name || form.id || 'form');
    if (!name || !FORMS[name]) return;
    var fd = {}; try { new FormData(form).forEach(function (v, k) { if (typeof v === 'string' && !fd[k]) fd[k] = v; }); } catch (x) { return; }
    if (fd['bot-field']) return;
    var row = FORMS[name](fd), s = AV.fresh();
    var out = { kind: row.kind, name: cut(row.name, 80) || null, email: cut(row.email, 120) || null, mobile: digits(row.mobile) || null, message: cut(row.message, 2000) || null, consent_invites: false, user_id: s ? s.user.id : null };
    AV.rest('enquiries', 'POST', out).catch(function () {});
    if (s) AV.logEvent('form', { form: name });
  }, true);

  /* ---------- workshop "Reserve a spot" for members ---------- */
  function workshopButton() {
    var b = document.querySelector('.ev-reserve'); if (!b) return;
    b.addEventListener('click', function (e) {
      if (!AV.session()) return; /* not signed in: the link takes them to join */
      e.preventDefault();
      var s = AV.fresh();
      if (!s) { location.href = '/login?next=workshops.html'; return; } /* session needs a refresh first */
      var meta = s.user.user_metadata || {}, mark = 'av_ws_reserved';
      if (ls(mark)) { b.textContent = '✅ Spot reserved – we will email the dates'; return; }
      b.textContent = 'Reserving…';
      AV.rest('registrations', 'POST', { user_id: s.user.id, event_name: 'Workshop – next dates', parent_name: cut(meta.full_name || (s.user.email || '').split('@')[0], 80), email: cut(s.user.email, 120), mobile: digits(meta.mobile) || null, consent_invites: true })
        .then(function (r) {
          if (!r.ok) throw 0;
          ls(mark, '1'); AV.logEvent('form', { form: 'workshop-reserve' });
          b.textContent = '✅ Spot reserved – we will email the dates';
        }).catch(function () { b.textContent = 'Could not reserve – please try again'; });
    });
  }

  /* member session older than an hour? load the login library once to refresh it quietly */
  AV.ready = function () {
    if (!AV.session() || AV.fresh()) return Promise.resolve();
    if (AV._refreshing) return AV._refreshing;
    return AV._refreshing = new Promise(function (res) {
      function go() {
        try {
          AV.sb = AV.sb || window.supabase.createClient(SB, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
          AV.sb.auth.getSession().then(function () { res(); }, function () { res(); });
        } catch (e) { res(); }
      }
      if (window.supabase) return go();
      var sc = document.createElement('script'); sc.src = '/supabase.js'; sc.onload = go; sc.onerror = function () { res(); };
      document.head.appendChild(sc);
    });
  };

  function start() {
    banner(); count(); workshopButton();
    AV.ready().then(function () {
      if (!AV.session()) { ls('gotrue.user', null); return; }
      lastSeen();
      if (PARENT_PAGES[path]) AV.logEvent(PARENT_PAGES[path]);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
