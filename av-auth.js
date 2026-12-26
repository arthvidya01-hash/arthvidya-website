/* Arth & Vidya login helpers (Supabase, email code – no passwords).
   Needs supabase.js and av-track.js loaded first. */
(function () {
  var AV = window.AV;
  AV.PRIVACY_VERSION = '2026-12-12';
  AV.sb = AV.sb || window.supabase.createClient(AV.SB_URL, AV.SB_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  var sb = AV.sb;

  AV.validEmail = function (e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); };
  AV.mobileDigits = function (v) { v = String(v || '').replace(/\D/g, ''); if (v.length > 10 && v.indexOf('91') === 0) v = v.slice(2); if (v.length === 11 && v[0] === '0') v = v.slice(1); return v; };

  AV.niceError = function (e) {
    var m = (e && (e.message || e.error_description || e.msg)) || '';
    if (/rate|seconds|too many|security purposes/i.test(m)) return 'Please wait a minute before asking for another code.';
    if (/expired|invalid|otp|token/i.test(m)) return 'That code is not right or has expired. Check the newest email, or ask for a new code.';
    if (/signups? not allowed|user not found|not found/i.test(m)) return 'We could not find an account with this email. New here? Tap "Join free".';
    if (/fetch|network|failed/i.test(m)) return 'No internet connection? Please check and try again.';
    return m || 'Something went wrong. Please try again.';
  };

  /* step 1: email a 6-digit code. create=true for new families */
  AV.sendCode = function (email, create, meta) {
    return sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: !!create, data: meta || undefined } })
      .then(function (r) { if (r.error) throw r.error; });
  };

  /* step 2: check the code; leaves the family signed in */
  AV.checkCode = function (email, code) {
    return sb.auth.verifyOtp({ email: email, token: String(code).replace(/\D/g, ''), type: 'email' })
      .then(function (r) { if (r.error) throw r.error; AV.mark(r.data.user); return r.data; });
  };

  /* small name marker the older pages read for the greeting (no secrets in it) */
  AV.mark = function (u) {
    if (!u) return;
    var md = u.user_metadata || {};
    try { localStorage.setItem('gotrue.user', JSON.stringify({ email: u.email, user_metadata: { full_name: md.full_name || '' } })); } catch (e) {}
  };

  AV.user = function () { return sb.auth.getSession().then(function (r) { var s = r.data && r.data.session; if (s) AV.mark(s.user); return s ? s.user : null; }); };

  AV.signOut = function () {
    return sb.auth.signOut().catch(function () {}).then(function () {
      ['gotrue.user', 'av_seen', 'av_ws_reserved'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
    });
  };

  /* save the parent's details + consent the first time (and on edits) */
  AV.saveProfile = function (uid, p) {
    var row = {};
    if (p.parent_name != null) row.parent_name = String(p.parent_name).trim().slice(0, 80) || null;
    if (p.mobile != null) row.mobile = p.mobile ? '+91' + AV.mobileDigits(p.mobile) : null;
    if (p.city != null) row.city = String(p.city).trim().slice(0, 60) || null;
    if (p.consent_membership != null) row.consent_membership = !!p.consent_membership;
    if (p.consent_invites != null) row.consent_invites = !!p.consent_invites;
    if (p.consent_membership || p.consent_invites != null) { row.consent_at = new Date().toISOString(); row.privacy_version = AV.PRIVACY_VERSION; }
    return sb.from('profiles').update(row).eq('id', uid).then(function (r) { if (r.error) throw r.error; });
  };

  AV.addChild = function (uid, firstName, ageGroup) {
    return sb.from('children').insert({ parent_id: uid, first_name: String(firstName).trim().slice(0, 40), age_group: ageGroup })
      .then(function (r) { if (r.error) throw r.error; });
  };

  AV.loginEvent = function (uid) {
    return sb.from('member_events').insert({ user_id: uid, event_type: 'login' }).then(function () {}, function () {});
  };

  /* only allow same-site page names after login */
  AV.nextPage = function (def) {
    var n = (location.search.match(/[?&]next=([^&]+)/) || [])[1];
    n = n ? decodeURIComponent(n) : '';
    return /^[a-z0-9-]+(\.html)?([?#][\w=&#.-]*)?$/i.test(n) ? n : (def || 'home.html');
  };
})();
