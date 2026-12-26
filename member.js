/* Member area (login.html): family details, children, privacy controls. */
(function () {
  var AV = window.AV, sb = AV.sb, $ = function (i) { return document.getElementById(i); };
  var uid = null, email = '';
  function say(id, t, ok) { var m = $(id); m.textContent = t; m.className = 'mf-msg ' + (ok ? 'ok' : 'no'); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  var AGE = { '4-6': '4–6 years', '7-9': '7–9 years', '10-14': '10–14 years' };

  /* "Log out" in the top menu of any page lands here */
  if (/[?&]logout=1/.test(location.search)) { AV.signOut().then(function () { location.replace('/'); }); return; }

  AV.user().then(function (u) {
    if (!u) { location.replace('/?login&next=' + encodeURIComponent('login.html' + location.search)); return; }
    uid = u.id; email = u.email;
    $('lg-wait').hidden = true; $('lg-in').hidden = false;
    var nx = /[?&]next=([a-z0-9-]+(?:\.html)?)(?:&|$)/i.exec(location.search);
    if (nx) { location.replace('/' + nx[1]); return; }
    loadProfile(); loadKids();
  });

  function loadProfile() {
    sb.from('profiles').select('parent_name,mobile,city,consent_invites').eq('id', uid).single().then(function (r) {
      var p = r.data || {};
      var name = p.parent_name || email.split('@')[0];
      $('lg-hi').textContent = name.split(' ')[0];
      $('mf-name').value = p.parent_name || '';
      $('mf-mobile').value = (p.mobile || '').replace(/^\+91/, '');
      $('mf-city').value = p.city || '';
      $('mf-email').value = email;
      $('mf-inv').checked = !!p.consent_invites;
      try { localStorage.setItem('gotrue.user', JSON.stringify({ email: email, user_metadata: { full_name: p.parent_name || '' } })); } catch (e) {}
    });
  }

  $('mf-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var mob = AV.mobileDigits($('mf-mobile').value);
    if (mob && !/^[6-9]\d{9}$/.test(mob)) return say('mf-msg', 'Please enter a 10-digit mobile number (or leave it empty).', false);
    if ($('mf-name').value.trim().length < 2) return say('mf-msg', 'Please enter your name.', false);
    var b = $('mf-save'); b.disabled = true;
    AV.saveProfile(uid, { parent_name: $('mf-name').value, mobile: mob, city: $('mf-city').value, consent_invites: $('mf-inv').checked })
      .then(function () { say('mf-msg', '✅ Saved.', true); loadProfile(); }, function (err) { say('mf-msg', AV.niceError(err), false); })
      .then(function () { b.disabled = false; });
  });

  function loadKids() {
    sb.from('children').select('id,first_name,age_group').eq('parent_id', uid).order('created_at').then(function (r) {
      var l = r.data || [];
      $('mf-kids').innerHTML = l.length ? l.map(function (k) {
        return '<li><span><b>' + esc(k.first_name) + '</b> · ' + (AGE[k.age_group] || k.age_group) + '</span><button type="button" data-del="' + k.id + '">Remove</button></li>';
      }).join('') : '<li>No children added yet.</li>';
    });
  }
  $('mf-kids').addEventListener('click', function (e) {
    var b = e.target.closest('[data-del]'); if (!b) return;
    if (!confirm('Remove this child from your account?')) return;
    sb.from('children').delete().eq('id', b.getAttribute('data-del')).then(function (r) { if (r.error) say('mf-kmsg', AV.niceError(r.error), false); loadKids(); });
  });
  $('mf-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = $('mf-kname').value.trim(), a = $('mf-kage').value;
    if (!n || !a) return say('mf-kmsg', 'Please type a first name and choose an age group.', false);
    AV.addChild(uid, n, a).then(function () { $('mf-kname').value = ''; $('mf-kage').value = ''; say('mf-kmsg', '✅ Added.', true); loadKids(); }, function (err) { say('mf-kmsg', AV.niceError(err), false); });
  });

  /* download everything we hold about this family */
  $('mf-export').addEventListener('click', function () {
    Promise.all([
      sb.from('profiles').select('*').eq('id', uid).single(),
      sb.from('children').select('first_name,age_group,created_at').eq('parent_id', uid),
      sb.from('member_events').select('event_type,detail,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(1000)
    ]).then(function (r) {
      var p = r[0].data || {}, kids = r[1].data || [], acts = r[2].data || [];
      function d(t) { return t ? new Date(t).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '–'; }
      function yn(b) { return b ? 'Yes' : 'No'; }
      var ACT = { login: 'Logged in', form: 'Sent a form', workshop_view: 'Viewed workshops' };
      function row(k, v) { return '<tr><th>' + k + '</th><td>' + esc(v) + '</td></tr>'; }
      var html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>My data – Arth & Vidya</title>'
        + '<style>body{font:15px/1.5 Arial,sans-serif;color:#222;max-width:720px;margin:30px auto;padding:0 18px}h1{font-size:22px}h2{font-size:17px;margin-top:28px}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:8px 10px;border-bottom:1px solid #eee;vertical-align:top}th{width:42%;color:#555;font-weight:600}.n{color:#666;font-size:13px}@media print{button{display:none}}</style></head><body>'
        + '<h1>Arth &amp; Vidya – the data we hold for your family</h1><p class="n">Downloaded on ' + d(new Date()) + '. To save as PDF: press Ctrl+P (or Share → Print on a phone) and choose "Save as PDF". <button onclick="print()">Print / Save as PDF</button></p>'
        + '<h2>Your account</h2><table>'
        + row('Parent’s name', p.parent_name || '–') + row('Email (login)', p.email || '–') + row('Mobile', p.mobile || '–') + row('City', p.city || '–')
        + row('Joined on', d(p.created_at)) + row('Last visit', d(p.last_seen_at))
        + row('Agreed to the Privacy Policy', yn(p.consent_membership) + (p.privacy_version ? ' (version ' + p.privacy_version + ')' : '')) + row('Invites for workshops & episodes', yn(p.consent_invites)) + row('Consent recorded on', d(p.consent_at))
        + '</table><h2>Your children</h2><table>' + (kids.length ? kids.map(function (k) { return row(k.first_name, (AGE[k.age_group] || k.age_group) + ' · added ' + d(k.created_at)); }).join('') : '<tr><td>None added</td></tr>')
        + '</table><h2>Your activity (last ' + acts.length + ' records)</h2><table>' + (acts.length ? acts.map(function (x) { return row(d(x.created_at), (ACT[x.event_type] || x.event_type) + (x.detail && x.detail.form ? ' (' + x.detail.form + ')' : '')); }).join('') : '<tr><td>No activity yet</td></tr>')
        + '</table><p class="n" style="margin-top:24px">Workshop sign-ups and messages you sent us are also kept, and are deleted when you delete your account. Your child’s games, badges, Money IQ answers and budgets stay only on your own phone or computer and are not sent to us. Questions? arthvidya.co.in/privacy</p></body></html>';
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
      a.download = 'arthandvidya-my-data.html'; document.body.appendChild(a); a.click(); a.remove();
      say('mf-pmsg', '✅ Downloaded. Open the file to read it, or print it as a PDF.', true);
    }, function () { say('mf-pmsg', 'Could not download right now. Please try again.', false); });
  });

  $('mf-delete').addEventListener('click', function () { $('mf-delbox').hidden = !$('mf-delbox').hidden; });
  $('mf-delgo').addEventListener('click', function () {
    if ($('mf-deltype').value.trim().toUpperCase() !== 'DELETE') return say('mf-pmsg', 'Please type DELETE to confirm.', false);
    var b = this; b.disabled = true;
    sb.rpc('delete_my_account').then(function (r) {
      if (r.error) throw r.error;
      return AV.signOut();
    }).then(function () {
      ['av_budget', 'av_moneyiq', 'av-journey-badges'].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      alert('Your account and data have been deleted. Thank you for being part of the Arth & Vidya family.');
      location.replace('/');
    }).catch(function (err) { say('mf-pmsg', AV.niceError(err), false); b.disabled = false; });
  });

  $('lg-logout').addEventListener('click', function () { AV.signOut().then(function () { location.replace('/'); }); });
})();
