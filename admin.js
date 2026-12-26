/* Arth & Vidya admin dashboard.
   Two locks: email code + authenticator app (database only shows data at "aal2").
   Data is held only in this page's memory: nothing is saved in the browser. Auto log-out after 15 minutes idle. */
(function () {
  var AV = window.AV, sb = AV.sb, $ = function (i) { return document.getElementById(i); };
  var GATES = ['g-email', 'g-code', 'g-enroll', 'g-mfa', 'g-no', 'g-wait'];
  var D = {}; /* data */
  var me = null, email = '', factorId = null;

  function gate(id) { GATES.forEach(function (g) { $(g).hidden = g !== id; }); $('dash').hidden = id !== 'dash'; var f = id !== 'dash' && $(id).querySelector('input'); if (f) setTimeout(function () { f.focus(); }, 50); }
  function say(id, t, ok) { var m = $(id); m.textContent = t; m.className = 'msg ' + (ok ? 'ok' : 'no'); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }
  function day(t) { return t ? new Date(t).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : ''; }
  function when(t) { return t ? new Date(t).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; }
  function yn(b) { return '<span class="pill ' + (b ? 'yes' : 'no') + '">' + (b ? 'Yes' : 'No') + '</span>'; }
  function digitsOnly(el) { el.addEventListener('input', function () { el.value = el.value.replace(/\D/g, '').slice(0, 6); }); }
  ['a-code', 'e-code', 'm-code'].forEach(function (i) { digitsOnly($(i)); });

  /* ---------- sign-in flow ---------- */
  function afterEmail() {
    return sb.auth.mfa.getAuthenticatorAssuranceLevel().then(function (r) {
      var lvl = r.data || {};
      if (lvl.currentLevel === 'aal2') return openDash();
      return sb.auth.mfa.listFactors().then(function (f) {
        var all = (f.data && f.data.all) || [];
        var ok = all.filter(function (x) { return x.factor_type === 'totp' && x.status === 'verified'; });
        if (ok.length) { factorId = ok[0].id; gate('g-mfa'); return; }
        /* clear half-finished set-ups, then start a fresh one */
        var stale = all.filter(function (x) { return x.status !== 'verified'; });
        return Promise.all(stale.map(function (x) { return sb.auth.mfa.unenroll({ factorId: x.id }); })).then(enroll);
      });
    });
  }
  function enroll() {
    return sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Arth & Vidya admin', issuer: 'Arth & Vidya admin' }).then(function (r) {
      if (r.error) throw r.error;
      factorId = r.data.id;
      $('e-qr').src = r.data.totp.qr_code;
      $('e-secret').textContent = r.data.totp.secret;
      gate('g-enroll');
    });
  }

  sb.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (!s) return gate('g-email');
    me = s.user; email = s.user.email; return afterEmail();
  }).catch(function () { gate('g-email'); });

  $('f-email').addEventListener('submit', function (e) {
    e.preventDefault();
    email = $('a-email').value.trim().toLowerCase();
    if (!AV.validEmail(email)) return say('a-msg', 'Please enter your admin email.', false);
    var b = $('a-send'); b.disabled = true;
    AV.sendCode(email, false).then(function () { $('a-to').textContent = email; gate('g-code'); }, function (err) { say('a-msg', AV.niceError(err), false); }).then(function () { b.disabled = false; });
  });
  $('f-code').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = $('a-check'); b.disabled = true;
    AV.checkCode(email, $('a-code').value).then(function (d) { me = d.user; return afterEmail(); })
      .catch(function (err) { say('c-msg', AV.niceError(err), false); }).then(function () { b.disabled = false; });
  });
  $('f-enroll').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = $('e-go'); b.disabled = true;
    sb.auth.mfa.challengeAndVerify({ factorId: factorId, code: $('e-code').value }).then(function (r) {
      if (r.error) throw r.error; return openDash();
    }).catch(function () { say('e-msg', 'That code did not match. Wait for a new code in the app and try again.', false); }).then(function () { b.disabled = false; });
  });
  $('f-mfa').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = $('m-go'); b.disabled = true;
    sb.auth.mfa.challengeAndVerify({ factorId: factorId, code: $('m-code').value }).then(function (r) {
      if (r.error) throw r.error; return openDash();
    }).catch(function () { say('m-msg', 'That code did not match. Wait for a new code in the app and try again.', false); }).then(function () { b.disabled = false; });
  });

  function logout() { AV.signOut().then(function () { D = {}; location.replace('/admin'); }); }
  $('logout').addEventListener('click', logout);

  /* auto log-out after 15 minutes without activity */
  var idle;
  function poke() { clearTimeout(idle); idle = setTimeout(function () { if (!$('dash').hidden) { alert('Logged out after 15 minutes without activity.'); logout(); } }, 15 * 60 * 1000); }
  ['click', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { addEventListener(ev, poke, { passive: true }); });

  function audit(action) { return sb.from('admin_audit').insert({ action: String(action).slice(0, 200) }).then(function () {}, function () {}); }

  function openDash() {
    return sb.rpc('is_admin').then(function (r) {
      if (r.error || r.data !== true) { return AV.signOut().then(function () { gate('g-no'); }); }
      $('who').textContent = email || (me && me.email) || '';
      try { localStorage.setItem('av-owner-device', '1'); } catch (e) {} /* stop counting the owner's own visits on this device */
      gate('dash'); poke(); audit('opened dashboard'); return load();
    });
  }

  /* ---------- data ---------- */
  function all(table, select, build) {
    var out = [], size = 1000, max = 50000;
    function page(from) {
      var q = sb.from(table).select(select).range(from, from + size - 1);
      if (build) q = build(q);
      return q.then(function (r) {
        if (r.error) throw r.error;
        out = out.concat(r.data || []);
        return (r.data || []).length === size && out.length < max ? page(from + size) : out;
      });
    }
    return page(0);
  }
  function since(days) { return new Date(Date.now() - days * 864e5).toISOString(); }

  function load() {
    $('refresh').disabled = true;
    return Promise.all([
      all('profiles', 'id,email,parent_name,mobile,city,role,consent_membership,consent_invites,consent_at,created_at,last_seen_at', function (q) { return q.order('created_at', { ascending: false }); }),
      all('children', 'parent_id,first_name,age_group,created_at'),
      all('registrations', '*', function (q) { return q.order('created_at', { ascending: false }); }),
      all('enquiries', '*', function (q) { return q.order('created_at', { ascending: false }); }),
      all('analytics_daily', '*', function (q) { return q.order('day', { ascending: false }); }),
      all('member_events', 'user_id,event_type,detail,created_at', function (q) { return q.gte('created_at', since(90)).order('created_at', { ascending: false }); }),
      sb.from('admin_audit').select('admin_id,action,created_at').order('created_at', { ascending: false }).limit(300).then(function (r) { return r.data || []; }),
      all('analytics_sessions', 'session_id,visitor_id,day,started_at,pages,actions,videos,seconds,visited_kids,member,joined,landing_page,exit_page,source,device,bounced', function (q) { return q.gte('day', since(90).slice(0, 10)); }),
      all('site_events', 'session_id,event,path,label,value,area,created_at', function (q) { return q.gte('created_at', since(90)).neq('event', 'page_view').order('created_at', { ascending: false }); }),
      all('site_events', 'path,created_at', function (q) { return q.gte('created_at', since(90)).eq('event', 'page_view'); })
    ]).then(function (r) {
      D = { profiles: r[0], children: r[1], regs: r[2], enqs: r[3], daily: r[4], events: r[5], audit: r[6], sessions: r[7], acts: r[8], pv: r[9] };
      D.byId = {}; D.profiles.forEach(function (p) { p.kids = []; p.logins = 0; D.byId[p.id] = p; });
      D.children.forEach(function (c) { var p = D.byId[c.parent_id]; if (p) p.kids.push(c); });
      D.events.forEach(function (e) { var p = D.byId[e.user_id]; if (p && e.event_type === 'login') p.logins++; });
      renderAll();
    }).catch(function (err) {
      alert('Could not load data: ' + ((err && err.message) || err) + '\nIf this keeps happening, log out and in again.');
    }).then(function () { $('refresh').disabled = false; });
  }
  $('refresh').addEventListener('click', function () { audit('refreshed dashboard'); load(); });

  /* ---------- tabs ---------- */
  $('tabs').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-t]'); if (!b) return;
    [].forEach.call($('tabs').children, function (x) { x.classList.toggle('on', x === b); });
    ['ov', 'mem', 'reg', 'enq', 'day', 'trf', 'act', 'aud'].forEach(function (t) { $('t-' + t).hidden = t !== b.dataset.t; });
    if (b.dataset.t === 'mem') audit('viewed members list');
    if (b.dataset.t === 'reg') audit('viewed workshop sign-ups');
    if (b.dataset.t === 'enq') audit('viewed enquiries');
  });

  /* ---------- render ---------- */
  function kpi(el, items) { $(el).innerHTML = items.map(function (k) { return '<div class="kpi"><small>' + k[0] + '</small><b>' + k[1] + '</b><em>' + (k[2] || '') + '</em></div>'; }).join(''); }
  function bars(el, axis, counts, days) {
    var keys = dayRange(days);
    var max = Math.max.apply(null, keys.map(function (k) { return counts[k] || 0; }).concat([1]));
    $(el).innerHTML = keys.map(function (k) { var n = counts[k] || 0; return '<i style="height:' + (n / max * 100) + '%" data-t="' + k.slice(5) + ': ' + n + '"></i>'; }).join('');
    $(axis).innerHTML = '<span>' + keys[0].slice(5) + '</span><span>' + keys[keys.length - 1].slice(5) + '</span>';
  }
  function perDay(rows, days) { var c = {}, lim = since(days); rows.forEach(function (r) { if (r.created_at >= lim) { var k = new Date(r.created_at); k.setMinutes(k.getMinutes() - k.getTimezoneOffset()); k = k.toISOString().slice(0, 10); c[k] = (c[k] || 0) + 1; } }); return c; }
  function top(rows, key, n, label) {
    var c = {}; rows.forEach(function (r) { var k = typeof key === 'function' ? key(r) : r[key]; if (k) c[k] = (c[k] || 0) + 1; });
    return Object.keys(c).sort(function (a, b) { return c[b] - c[a]; }).slice(0, n || 10).map(function (k) { return '<li><span>' + esc(label ? label(k) : k) + '</span><b>' + c[k] + '</b></li>'; }).join('') || '<li><span>No data yet</span></li>';
  }

  function renderAll() { renderOverview(); renderMembers(); renderRegs(); renderEnqs(); renderDaily(); renderTraffic(); renderActivity(); renderAudit(); }

  function renderOverview() {
    var mem = D.profiles.filter(function (p) { return p.role !== 'admin'; });
    var inv = mem.filter(function (p) { return p.consent_invites; }).length;
    var new7 = mem.filter(function (p) { return p.created_at >= since(7); }).length;
    var act30 = mem.filter(function (p) { return p.last_seen_at && p.last_seen_at >= since(30); }).length;
    var d30 = D.daily.filter(function (d) { return d.day >= since(30).slice(0, 10); });
    var vis30 = d30.reduce(function (a, d) { return a + d.visits; }, 0), ppl30 = d30.reduce(function (a, d) { return a + d.visitors_estimate; }, 0);
    kpi('kpis', [
      ['Member families', mem.length, new7 + ' new this week'],
      ['Invites allowed', inv, mem.length ? Math.round(inv / mem.length * 100) + '% of families' : ''],
      ['Active, 30 days', act30, 'families who visited'],
      ['Visits, 30 days', vis30, (vis30 / 30).toFixed(1) + ' a day on average'],
      ['Workshop sign-ups', D.regs.length, ''],
      ['Enquiries', D.enqs.length, D.enqs.filter(function (e) { return e.created_at >= since(7); }).length + ' this week']
    ]);
    var vc = {}; D.daily.forEach(function (d) { vc[d.day] = d.visits; });
    bars('ov-bars', 'ov-axis', vc, 30);
    bars('ov-mbars', 'ov-maxis', perDay(mem, 30), 30);
    var AG = { '4-6': '4–6 years', '7-9': '7–9 years', '10-14': '10–14 years' };
    $('ov-age').innerHTML = top(D.children, 'age_group', 5, function (k) { return AG[k] || k; });
    $('ov-city').innerHTML = top(mem, function (p) { return (p.city || '').trim().toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }, 8);
  }

  function memberFilter() {
    var q = $('mf-q').value.trim().toLowerCase(), age = $('mf-age').value, sd = $('mf-since').value, inv = $('mf-inv').checked;
    return D.profiles.filter(function (p) {
      if (p.role === 'admin') return false;
      if (inv && !p.consent_invites) return false;
      if (sd && p.created_at < since(+sd)) return false;
      if (age && !p.kids.some(function (k) { return k.age_group === age; })) return false;
      if (q && [p.parent_name, p.email, phone(p.mobile), p.city].join(' ').toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function renderMembers() {
    var l = memberFilter();
    $('mf-count').textContent = l.length + ' families shown';
    $('mf-rows').innerHTML = l.map(function (p) {
      return '<tr><td>' + day(p.created_at) + '</td><td>' + esc(p.parent_name) + '</td><td>' + esc(p.email) + '</td><td>' + esc(p.mobile) + '</td><td>' + esc(p.city) +
        '</td><td>' + p.kids.map(function (k) { return esc(k.first_name) + ' (' + k.age_group + ')'; }).join(', ') + '</td><td>' + yn(p.consent_invites) + '</td><td>' + day(p.last_seen_at) + '</td><td>' + p.logins + '</td></tr>';
    }).join('') || '<tr><td colspan="9">No families match.</td></tr>';
  }
  ['mf-q', 'mf-age', 'mf-since', 'mf-inv'].forEach(function (i) { $(i).addEventListener('input', renderMembers); $(i).addEventListener('change', renderMembers); });

  function renderRegs() {
    var q = $('rg-q').value.trim().toLowerCase();
    var l = D.regs.filter(function (r) { return !q || [r.event_name, r.parent_name, r.email, r.mobile].join(' ').toLowerCase().indexOf(q) >= 0; });
    $('rg-count').textContent = l.length + ' sign-ups';
    $('rg-rows').innerHTML = l.map(function (r) { return '<tr><td>' + when(r.created_at) + '</td><td>' + esc(r.event_name) + '</td><td>' + esc(r.parent_name) + '</td><td>' + esc(r.email) + '</td><td>' + esc(r.mobile) + '</td><td>' + yn(r.consent_invites) + '</td><td>' + yn(!!r.user_id) + '</td></tr>'; }).join('') || '<tr><td colspan="7">No sign-ups yet.</td></tr>';
    D.regShown = l;
  }
  $('rg-q').addEventListener('input', renderRegs);

  var KIND = { feedback: 'Feedback', story_request: 'Story request', school: 'School', corporate: 'Company', partner: 'Brand / partner', other: 'Contact' };
  function renderEnqs() {
    var q = $('eq-q').value.trim().toLowerCase(), k = $('eq-kind').value;
    var l = D.enqs.filter(function (r) { return (!k || r.kind === k) && (!q || [r.name, r.email, phone(r.mobile), r.message].join(' ').toLowerCase().indexOf(q) >= 0); });
    $('eq-count').textContent = l.length + ' messages';
    $('eq-rows').innerHTML = l.map(function (r) { return '<tr><td>' + when(r.created_at) + '</td><td>' + (KIND[r.kind] || esc(r.kind)) + '</td><td>' + esc(r.name) + '</td><td>' + esc(r.email) + '</td><td>' + esc(r.mobile) + '</td><td class="msgc">' + esc(r.message) + '</td></tr>'; }).join('') || '<tr><td colspan="6">No messages yet.</td></tr>';
    D.enqShown = l;
  }
  $('eq-q').addEventListener('input', renderEnqs); $('eq-kind').addEventListener('change', renderEnqs);

  var PAGE = { '/': 'Welcome page', '/home': 'Member home', '/kids': "Kids' Corner", '/parents': "Parents' Corner", '/login': 'Member area', '/episodes': 'Videos', '/journey': 'Worksheets & journey', '/game': 'Money Smart Game', '/money-iq': 'Money IQ', '/budget': 'Budget planner', '/workshops': 'Workshops', '/story': 'Story corner', '/about': 'About us', '/services': 'Schools & companies', '/brands': 'For brands', '/privacy': 'Privacy', '/survey': 'Feedback', '/tour-kids': "Kids' tour", '/tour-parents': "Parents' tour" };
  function pg(k) { return PAGE[k] ? PAGE[k] + '  (' + k + ')' : k; }
  function mins(sec) { sec = Math.round(sec || 0); return sec < 60 ? sec + 's' : Math.floor(sec / 60) + 'm ' + (sec % 60) + 's'; }
  function dayRange(days) { var out = [], now = new Date(); for (var i = days - 1; i >= 0; i--) { var d = new Date(now - i * 864e5); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); out.push(d.toISOString().slice(0, 10)); } return out; }

  function renderDaily() {
    var days = +$('dy-days').value, keys = dayRange(days), by = {};
    D.daily.forEach(function (d) { by[d.day] = d; });
    var rows = keys.map(function (k) { return by[k] || { day: k, visits: 0, visitors_estimate: 0, engaged_visits: 0, bounced_visits: 0, bounce_rate_pct: null, avg_seconds: 0, pages_per_visit: 0, kids_corner_visits: 0, parents_corner_visits: 0, visits_with_video: 0, member_visits: 0, new_joins: 0 }; });
    var sum = function (f) { return rows.reduce(function (a, r) { return a + (+r[f] || 0); }, 0); };
    var V = sum('visits'), B = sum('bounced_visits'), last7 = rows.slice(-7), prev7 = rows.slice(-14, -7);
    var a7 = last7.reduce(function (a, r) { return a + r.visits; }, 0) / 7, p7 = prev7.reduce(function (a, r) { return a + r.visits; }, 0) / 7;
    var trend = p7 ? Math.round((a7 - p7) / p7 * 100) : null;
    kpi('dy-kpis', [
      ['Average visits a day', (V / days).toFixed(1), 'last ' + days + ' days'],
      ['Last 7 days, per day', a7.toFixed(1), trend == null ? '' : (trend >= 0 ? '▲ ' : '▼ ') + Math.abs(trend) + '% vs the week before'],
      ['Did something', V ? Math.round((V - B) / V * 100) + '%' : '–', (V - B) + ' visits'],
      ['Just left (bounced)', V ? Math.round(B / V * 100) + '%' : '–', B + ' visits'],
      ["Kids' Corner visits", sum('kids_corner_visits'), ''],
      ['Visits with a video', sum('visits_with_video'), sum('visits') ? Math.round(sum('visits_with_video') / V * 100) + '% of visits' : '']
    ]);
    var vc = {}, bc = {}; rows.forEach(function (r) { vc[r.day] = r.visits; bc[r.day] = r.bounce_rate_pct || 0; });
    bars('dy-bars', 'dy-axis', vc, days); bars('dy-bbars', 'dy-baxis', bc, days);
    $('dy-rows').innerHTML = rows.slice().reverse().map(function (r) {
      return '<tr><td>' + day(r.day) + '</td><td>' + r.visits + '</td><td>' + r.visitors_estimate + '</td><td>' + r.engaged_visits + '</td><td>' + r.bounced_visits + '</td><td>' + (r.bounce_rate_pct == null ? '–' : r.bounce_rate_pct + '%') + '</td><td>' + mins(r.avg_seconds) + '</td><td>' + (r.pages_per_visit || 0) + '</td><td>' + r.kids_corner_visits + '</td><td>' + r.parents_corner_visits + '</td><td>' + r.visits_with_video + '</td><td>' + r.member_visits + '</td><td>' + r.new_joins + '</td></tr>';
    }).join('');
    D.dayShown = rows;
  }
  $('dy-days').addEventListener('change', renderDaily);
  $('dy-csv').addEventListener('click', function () {
    var l = (D.dayShown || []).slice().reverse(); audit('downloaded daily report (' + l.length + ' days)');
    csv('arthandvidya-daily-report', ['Day', 'Visits', 'People (estimate)', 'Did something', 'Just left', 'Bounce %', 'Avg seconds', 'Pages per visit', "Kids' Corner visits", "Parents' Corner visits", 'Visits with video', 'Video opens', 'Member visits', 'New joins'],
      l.map(function (r) { return [r.day, r.visits, r.visitors_estimate, r.engaged_visits, r.bounced_visits, r.bounce_rate_pct, r.avg_seconds, r.pages_per_visit, r.kids_corner_visits, r.parents_corner_visits, r.visits_with_video, r.video_opens || 0, r.member_visits, r.new_joins]; }));
  });

  function renderTraffic() {
    var days = +$('tf-days').value, lim = since(days), limD = lim.slice(0, 10);
    var S = D.sessions.filter(function (x) { return x.day >= limD; });
    var E = D.acts.filter(function (e) { return e.created_at >= lim; });
    var P = D.pv.filter(function (e) { return e.created_at >= lim; });
    function ev(t) { return E.filter(function (e) { return e.event === t; }); }
    $('tf-count').textContent = S.length + ' visits · ' + E.length + ' actions';
    /* funnel: visits -> opened join -> code sent -> joined */
    function steps(lbl) { var u = {}; E.forEach(function (e) { if (e.event === 'join_step' && e.label === lbl) u[e.session_id] = 1; }); return Object.keys(u).length; }
    var f = [['Visits', S.length], ['Opened "Join"', steps('opened join')], ['Asked for a code', steps('join code sent')], ['Joined', steps('joined')]];
    $('tf-funnel').innerHTML = f.map(function (x, i) { var pct = i && f[i - 1][1] ? ' (' + Math.round(x[1] / f[i - 1][1] * 100) + '% of previous)' : ''; return '<li><span>' + (i + 1) + '. ' + x[0] + '<small style="color:var(--muted)">' + pct + '</small></span><b>' + x[1] + '</b></li>'; }).join('');
    $('tf-clicks').innerHTML = top(ev('click'), function (e) { return e.label + '  ·  ' + (PAGE[e.path] || e.path); }, 15);
    $('tf-videos').innerHTML = top(ev('video_play'), 'label', 12);
    $('tf-pages').innerHTML = top(P, 'path', 15, pg);
    $('tf-exit').innerHTML = top(S, 'exit_page', 12, pg);
    $('tf-land').innerHTML = top(S, 'landing_page', 12, pg);
    $('tf-ref').innerHTML = top(S, 'source', 10, function (k) { return k === 'direct' ? 'Direct / typed / WhatsApp app' : k; });
    $('tf-dev').innerHTML = top(S, 'device', 3, function (k) { return { mobile: '📱 Phone', tablet: '📟 Tablet', desktop: '💻 Computer' }[k] || k; });
    $('tf-out').innerHTML = top(ev('download').concat(ev('outbound')), function (e) { return (e.event === 'download' ? '⬇️ ' : '↗ ') + e.label; }, 12);
    var fs = {}, fd = {}; ev('form_start').forEach(function (e) { fs[e.label] = (fs[e.label] || 0) + 1; }); ev('form_submit').forEach(function (e) { fd[e.label] = (fd[e.label] || 0) + 1; });
    $('tf-forms').innerHTML = Object.keys(fs).sort(function (a, b) { return fs[b] - fs[a]; }).map(function (k) { return '<li><span>' + esc(k) + '</span><b>' + (fd[k] || 0) + ' / ' + fs[k] + '</b></li>'; }).join('') || '<li><span>No data yet</span></li>';
    $('tf-scroll').innerHTML = top(ev('page_leave'), 'label', 5, function (k) { return 'Scrolled ' + k.replace('scroll ', ''); });
    var hrs = {}; for (var h = 0; h < 24; h++) hrs['h' + h] = 0;
    S.forEach(function (x) { var d = new Date(x.started_at); var ist = (d.getUTCHours() * 60 + d.getUTCMinutes() + 330) % 1440; hrs['h' + Math.floor(ist / 60)]++; });
    var mx = Math.max.apply(null, Object.keys(hrs).map(function (k) { return hrs[k]; }).concat([1]));
    $('tf-hours').innerHTML = Object.keys(hrs).map(function (k) { return '<i style="height:' + (hrs[k] / mx * 100) + '%" data-t="' + k.slice(1) + ':00 – ' + hrs[k] + '"></i>'; }).join('');
    var WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    $('tf-wday').innerHTML = top(S, function (x) { return WD[new Date(x.day + 'T12:00:00').getDay()]; }, 7);
  }
  $('tf-days').addEventListener('change', renderTraffic);

  var EV = { login: 'Logged in', form: 'Sent a form', workshop_view: 'Viewed workshops', video_open: 'Opened a video', money_iq: 'Money IQ', riddle: 'Riddle', worksheet: 'Worksheet', game: 'Game', other: 'Other' };
  function renderActivity() {
    $('ac-rows').innerHTML = D.events.slice(0, 500).map(function (e) { var p = D.byId[e.user_id] || {}; return '<tr><td>' + when(e.created_at) + '</td><td>' + esc(p.parent_name || p.email || '') + '</td><td>' + (EV[e.event_type] || esc(e.event_type)) + '</td><td>' + esc(e.detail ? (e.detail.form || JSON.stringify(e.detail)) : '') + '</td></tr>'; }).join('') || '<tr><td colspan="4">No activity yet.</td></tr>';
  }
  function renderAudit() {
    $('au-rows').innerHTML = D.audit.map(function (a) { var p = D.byId[a.admin_id] || {}; return '<tr><td>' + when(a.created_at) + '</td><td>' + esc(p.email || a.admin_id) + '</td><td>' + esc(a.action) + '</td></tr>'; }).join('') || '<tr><td colspan="3">Nothing yet.</td></tr>';
  }

  /* ---------- Excel-friendly downloads (CSV), each one recorded ---------- */
  /* "+919876543210" -> "91 98765 43210" (Excel keeps it as text; Brevo reads the country code) */
  function phone(m) { var d = String(m || '').replace(/\D/g, ''); return d.length === 12 ? d.slice(0, 2) + ' ' + d.slice(2, 7) + ' ' + d.slice(7) : d; }
  function csv(name, head, rows) {
    function cell(v) { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }
    var text = '﻿' + [head].concat(rows).map(function (r) { return r.map(cell).join(','); }).join('\r\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = name + '-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
  }
  $('mf-csv').addEventListener('click', function () {
    var l = memberFilter();
    audit('downloaded members list (' + l.length + ' rows' + ($('mf-inv').checked ? ', invites only' : '') + ')');
    csv('arthandvidya-members', ['Joined', 'Parent name', 'Email', 'Mobile', 'City', 'Children', 'Invites allowed', 'Last seen', 'Logins (90 days)'],
      l.map(function (p) { return [day(p.created_at), p.parent_name, p.email, phone(p.mobile), p.city, p.kids.map(function (k) { return k.first_name + ' (' + k.age_group + ')'; }).join('; '), p.consent_invites ? 'Yes' : 'No', day(p.last_seen_at), p.logins]; }));
  });
  $('rg-csv').addEventListener('click', function () {
    var l = D.regShown || []; audit('downloaded workshop sign-ups (' + l.length + ' rows)');
    csv('arthandvidya-workshop-signups', ['Date', 'Event', 'Parent', 'Email', 'Mobile', 'Invites allowed', 'Member'], l.map(function (r) { return [when(r.created_at), r.event_name, r.parent_name, r.email, phone(r.mobile), r.consent_invites ? 'Yes' : 'No', r.user_id ? 'Yes' : 'No']; }));
  });
  $('eq-csv').addEventListener('click', function () {
    var l = D.enqShown || []; audit('downloaded enquiries (' + l.length + ' rows)');
    csv('arthandvidya-enquiries', ['Date', 'Type', 'Name', 'Email', 'Mobile', 'Message'], l.map(function (r) { return [when(r.created_at), KIND[r.kind] || r.kind, r.name, r.email, phone(r.mobile), r.message]; }));
  });
})();
