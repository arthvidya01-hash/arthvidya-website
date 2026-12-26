/* Family Budget Planner (members only). All figures are stored in this browser only (localStorage). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'av_budget';
  var TARGET = { needs: 50, wants: 30, save: 20 };
  var NAMES = { needs: 'Needs', wants: 'Wants', save: 'Savings' };
  function rows(list) { return list.map(function (n) { return { name: n, amt: 0 }; }); }
  var DEFAULT = {
    income: rows(['Salary (take-home)', 'Other income']),
    needs: rows(['Rent / home loan EMI', 'Groceries & milk', 'School fees & books', 'Electricity, water & gas', 'Phone & internet', 'Insurance premiums', 'Transport & fuel', 'Other loan EMIs']),
    wants: rows(['Eating out & food delivery', 'Shopping & clothes', 'OTT & subscriptions', 'Trips & outings', 'Gifts & celebrations']),
    save: rows(['SIPs / mutual funds', 'RD / FD', 'PPF / extra PF', 'Emergency fund']),
    goals: [], log: {}, kids: { pm: 0, save: 40, share: 10, goal: '', goalAmt: 0 }, notified: false
  };
  var S;
  function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } if (!S) S = JSON.parse(JSON.stringify(DEFAULT)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function inr(n) { n = Math.round(n || 0); return (n < 0 ? '−₹' : '₹') + Math.abs(n).toLocaleString('en-IN'); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; }
  function sum(list) { return list.reduce(function (a, r) { return a + (+r.amt || 0); }, 0); }
  function monthKey(d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function totals() { return { inc: sum(S.income), needs: sum(S.needs), wants: sum(S.wants), save: sum(S.save) }; }

  /* ---------- PLAN ---------- */
  function renderLists() {
    document.querySelectorAll('[data-list]').forEach(function (box) {
      var k = box.getAttribute('data-list');
      box.innerHTML = S[k].map(function (r, i) {
        return '<div class="bp-row"><input class="bp-name" data-k="' + k + '" data-i="' + i + '" value="' + esc(r.name) + '" aria-label="Item name">' +
          '<span class="bp-rs">₹</span><input class="bp-amt" type="number" inputmode="numeric" min="0" data-k="' + k + '" data-i="' + i + '" value="' + (r.amt || '') + '" placeholder="0" aria-label="' + esc(r.name) + ' amount">' +
          '<button type="button" class="bp-del" data-k="' + k + '" data-i="' + i + '" aria-label="Remove">×</button></div>';
      }).join('') + '<div class="bp-subtotal">Total <b>' + inr(sum(S[k])) + '</b></div>';
    });
  }
  function bar(label, val, inc, target, cls) {
    var pct = inc ? Math.round(val / inc * 100) : 0;
    var ok = cls === 'save' ? pct >= target : pct <= target;
    return '<div class="bp-bar ' + cls + '"><div class="bp-bar-top"><b>' + label + '</b><span>' + inr(val) + ' · <b class="' + (inc ? (ok ? 'g' : 'r') : '') + '">' + pct + '%</b> <small>guide ' + target + '%</small></span></div>' +
      '<div class="bp-track"><i style="width:' + Math.min(pct, 100) + '%"></i><em style="left:' + target + '%"></em></div></div>';
  }
  function renderSummary() {
    var t = totals(), left = t.inc - t.needs - t.wants - t.save;
    var h = '<h3>Your money map</h3>';
    if (!t.inc) { $('bp-summary').innerHTML = h + '<p class="bp-help">Start by entering your monthly take-home income on the left. Then fill in what you spend.</p>'; $('bp-tips').innerHTML = ''; return; }
    h += '<div class="bp-inc">Income <b>' + inr(t.inc) + '</b></div>' + bar('Needs', t.needs, t.inc, 50, 'needs') + bar('Wants', t.wants, t.inc, 30, 'wants') + bar('Savings', t.save, t.inc, 20, 'save');
    h += '<div class="bp-left ' + (left < 0 ? 'r' : left > 0 ? 'y' : 'g') + '">' + (left < 0 ? '⚠️ You are spending ' + inr(-left) + ' more than you earn.' : left > 0 ? '💡 ' + inr(left) + ' a month is not planned yet. Give it a job: move it to savings or a goal.' : '✅ Every rupee has a job. Well planned!') + '</div>';
    $('bp-summary').innerHTML = h;
    renderTips(t, left);
  }
  function renderTips(t, left) {
    var tips = [], wp = t.wants / t.inc * 100, np = t.needs / t.inc * 100, sp = t.save / t.inc * 100;
    if (wp > 30) {
      var top = S.wants.slice().sort(function (a, b) { return b.amt - a.amt; }).filter(function (r) { return r.amt > 0; }).slice(0, 2);
      top.forEach(function (r) { var cut = Math.round(r.amt * 0.25 / 100) * 100 || Math.round(r.amt * 0.25); tips.push('✂️ Cut <b>' + esc(r.name) + '</b> by 25% (' + inr(cut) + ' a month) and save <b>' + inr(cut * 12) + '</b> a year.'); });
    }
    if (np > 50) {
      var big = S.needs.slice().sort(function (a, b) { return b.amt - a.amt; })[0];
      tips.push('🏠 Needs take ' + Math.round(np) + '% of income. Your biggest is <b>' + esc(big.name) + '</b> (' + inr(big.amt) + '). If it is a loan, check if part-prepayment or a lower rate is possible.');
    }
    if (sp < 20) tips.push('🌱 Saving ' + Math.round(sp) + '% now. To reach 20%, save <b>' + inr(t.inc * 0.2 - t.save) + '</b> more each month. Set up an automatic transfer on salary day.');
    var monthly = t.needs + t.wants;
    if (monthly) tips.push('🛟 Emergency fund target: 6 months of expenses = <b>' + inr(monthly * 6) + '</b>.');
    if (wp <= 30 && np <= 50 && sp >= 20) tips.unshift('🏆 Your budget matches the 50-30-20 guide. Great job!');
    $('bp-tips').innerHTML = '<h3>Where to improve</h3>' + tips.map(function (x) { return '<p class="bp-tip">' + x + '</p>'; }).join('');
  }

  /* ---------- GOALS ---------- */
  function monthsUntil(ym) { var p = ym.split('-'), now = new Date(); return Math.max(1, (+p[0] - now.getFullYear()) * 12 + (+p[1] - 1 - now.getMonth())); }
  function renderGoals() {
    var need = 0;
    $('bp-goal-list').innerHTML = S.goals.length ? S.goals.map(function (g, i) {
      var m = monthsUntil(g.date), rest = Math.max(0, g.amt - (g.saved || 0)), per = rest / m, pct = Math.min(100, Math.round((g.saved || 0) / g.amt * 100));
      need += per;
      var d = new Date(g.date + '-01').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
      return '<div class="bp-goal"><div class="bp-goal-top"><b>' + esc(g.name) + '</b><button type="button" class="bp-del" data-goal="' + i + '" aria-label="Remove goal">×</button></div>' +
        '<div class="bp-goal-meta">' + inr(g.amt) + ' by ' + d + ' · ' + m + ' months left</div>' +
        '<div class="bp-track"><i style="width:' + pct + '%"></i></div>' +
        '<div class="bp-goal-meta">Saved ' + inr(g.saved || 0) + ' (' + pct + '%) · Save <b>' + inr(per) + '/month</b> <label class="bp-upd">Update saved ₹ <input type="number" inputmode="numeric" min="0" data-gsaved="' + i + '" value="' + (g.saved || '') + '"></label></div></div>';
    }).join('') : '<p class="bp-help">No goals yet. Add your first one below.</p>';
    var s = totals().save;
    $('bp-goal-total').innerHTML = S.goals.length ? 'All goals need <b>' + inr(need) + '/month</b>. Your savings budget is <b>' + inr(s) + '/month</b>. ' +
      (s >= need ? '<span class="g">✅ You can reach every goal on time.</span>' : '<span class="r">⚠️ Short by ' + inr(need - s) + '/month. Move some money from Wants, or push a goal date later.</span>') +
      '<br><small>Figures do not count any interest or returns, so the real amount needed may be a little lower.</small>' : '';
  }

  /* ---------- TRACK ---------- */
  function log() { var k = monthKey(); S.log[k] = S.log[k] || []; return S.log[k]; }
  function spentBy() { var m = {}; log().forEach(function (e) { m[e.cat] = (m[e.cat] || 0) + e.amt; }); return m; }
  function renderTrack() {
    $('bp-month').textContent = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    var cats = [];
    ['needs', 'wants'].forEach(function (b) { S[b].forEach(function (r) { cats.push({ id: b + '|' + r.name, b: b, name: r.name, budget: +r.amt || 0 }); }); });
    $('s-cat').innerHTML = ['needs', 'wants'].map(function (b) {
      return '<optgroup label="' + NAMES[b] + '">' + cats.filter(function (c) { return c.b === b; }).map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
    var sp = spentBy(), alerts = [];
    var h = ['needs', 'wants'].map(function (b) {
      var bTot = sum(S[b]), bSpent = 0;
      var inner = cats.filter(function (c) { return c.b === b && (c.budget || sp[c.id]); }).map(function (c) {
        var s = sp[c.id] || 0; bSpent += s; var pct = c.budget ? Math.round(s / c.budget * 100) : (s ? 101 : 0), over = s > c.budget;
        if (over && s) alerts.push('You have crossed your <b>' + esc(c.name) + '</b> budget by <b>' + inr(s - c.budget) + '</b>.');
        else if (c.budget && pct >= 80) alerts.push('<b>' + esc(c.name) + '</b> is at ' + pct + '% of its budget. Only ' + inr(c.budget - s) + ' left.');
        return '<div class="bp-tline' + (over ? ' over' : pct >= 80 ? ' warn' : '') + '"><div class="bp-bar-top"><span>' + esc(c.name) + '</span><span>' + inr(s) + ' / ' + inr(c.budget) + '</span></div><div class="bp-track"><i style="width:' + Math.min(pct, 100) + '%"></i></div></div>';
      }).join('');
      return '<h4 class="bp-h4">' + NAMES[b] + ' <span>' + inr(bSpent) + ' of ' + inr(bTot) + ' · ' + inr(bTot - bSpent) + ' left</span></h4>' + (inner || '<p class="bp-help">Set amounts in "My budget" to track them here.</p>');
    }).join('');
    $('bp-track-bars').innerHTML = h;
    var a = $('bp-alert'); a.hidden = !alerts.length; a.innerHTML = alerts.length ? '🔔 ' + alerts.join('<br>🔔 ') : '';
    var L = log();
    $('bp-log').innerHTML = L.length ? L.slice().reverse().map(function (e, ri) {
      var i = L.length - 1 - ri;
      return '<div class="bp-entry"><span><b>' + inr(e.amt) + '</b> ' + esc(e.cat.split('|')[1]) + (e.note ? ' · ' + esc(e.note) : '') + '<small>' + new Date(e.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + '</small></span><button type="button" class="bp-del" data-log="' + i + '" aria-label="Remove spend">×</button></div>';
    }).join('') : '<p class="bp-help">No spends added this month yet.</p>';
    var t = totals(), n = 0, w = 0; L.forEach(function (e) { if (e.cat.indexOf('needs|') === 0) n += e.amt; else w += e.amt; });
    var msg = 'Our family budget, ' + new Date().toLocaleDateString('en-IN', { month: 'long' }) + ':\nNeeds: ' + inr(n) + ' of ' + inr(t.needs) + '\nWants: ' + inr(w) + ' of ' + inr(t.wants) + '\nSavings planned: ' + inr(t.save) + '\n' + (alerts.length ? '⚠️ ' + alerts.length + ' budget alert(s) this month' : '✅ All within budget') + '\n(Arth & Vidya Family Budget Planner)';
    $('bp-wa').href = 'https://wa.me/?text=' + encodeURIComponent(msg);
  }

  /* ---------- KIDS ---------- */
  function renderKids() {
    var k = S.kids; $('k-pm').value = k.pm || ''; $('k-save').value = k.save; $('k-share').value = k.share; $('k-goal').value = k.goal || ''; $('k-goal-amt').value = k.goalAmt || '';
    var pm = +k.pm || 0, sv = Math.min(100, +k.save || 0), sh = Math.min(100 - sv, +k.share || 0), spd = 100 - sv - sh;
    var jars = [['Spend', spd, '🍦'], ['Save', sv, '🐷'], ['Share', sh, '🤝']];
    $('bp-jars').innerHTML = jars.map(function (j) { return '<div class="bp-jar"><span>' + j[2] + '</span><b>' + j[0] + '</b><em>' + inr(pm * j[1] / 100) + '<small>/week · ' + j[1] + '%</small></em></div>'; }).join('');
    var perWeek = pm * sv / 100;
    $('bp-kid-goal').innerHTML = k.goal && k.goalAmt && perWeek ? '🎯 Saving ' + inr(perWeek) + ' a week, <b>' + esc(k.goal) + '</b> will be theirs in <b>' + Math.ceil(k.goalAmt / perWeek) + ' weeks</b>. <a href="gifts/ArthAndVidya_Gullak_Savings_Tracker.pdf" target="_blank" rel="noopener">Print our gullak tracker</a> to colour in each week!' : '';
  }

  function renderAll() { renderLists(); renderSummary(); renderGoals(); renderTrack(); renderKids(); }

  /* ---------- EVENTS ---------- */
  function bind() {
    document.querySelectorAll('.bp-tab').forEach(function (t) {
      t.addEventListener('click', function () {
        var id = t.getAttribute('data-tab');
        document.querySelectorAll('.bp-tab').forEach(function (x) { x.classList.toggle('on', x === t); });
        ['plan', 'goals', 'track', 'kids'].forEach(function (p) { $('bp-' + p).hidden = p !== id; });
        if (id === 'track') renderTrack(); if (id === 'goals') renderGoals();
      });
    });
    var plan = $('bp-plan');
    plan.addEventListener('input', function (e) {
      var el = e.target, k = el.getAttribute('data-k'), i = +el.getAttribute('data-i'); if (!k) return;
      if (el.classList.contains('bp-amt')) S[k][i].amt = Math.max(0, +el.value || 0); else S[k][i].name = el.value;
      save(); renderSummary();
      var sub = el.closest('[data-list]').querySelector('.bp-subtotal b'); if (sub) sub.textContent = inr(sum(S[k]));
    });
    plan.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add]'), del = e.target.closest('.bp-del');
      if (add) { var k = add.getAttribute('data-add'); S[k].push({ name: '', amt: 0 }); save(); renderLists(); var ins = document.querySelectorAll('[data-list="' + k + '"] .bp-name'); ins[ins.length - 1].focus(); }
      if (del) { S[del.getAttribute('data-k')].splice(+del.getAttribute('data-i'), 1); save(); renderLists(); renderSummary(); }
    });
    $('bp-goal-form').addEventListener('submit', function (e) {
      e.preventDefault();
      S.goals.push({ name: $('g-name').value.trim(), amt: +$('g-amt').value, saved: +$('g-saved').value || 0, date: $('g-date').value });
      save(); e.target.reset(); setMinMonth(); renderGoals();
    });
    document.querySelectorAll('[data-idea]').forEach(function (b) { b.addEventListener('click', function () { $('g-name').value = b.getAttribute('data-idea'); $('g-amt').focus(); }); });
    $('bp-goals').addEventListener('click', function (e) { var d = e.target.closest('[data-goal]'); if (d) { S.goals.splice(+d.getAttribute('data-goal'), 1); save(); renderGoals(); } });
    $('bp-goals').addEventListener('change', function (e) { var g = e.target.getAttribute('data-gsaved'); if (g != null) { S.goals[+g].saved = Math.max(0, +e.target.value || 0); save(); renderGoals(); } });
    $('bp-spend-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var amt = +$('s-amt').value; if (!amt) return;
      log().push({ cat: $('s-cat').value, amt: amt, note: $('s-note').value.trim(), at: Date.now() });
      save(); $('s-amt').value = ''; $('s-note').value = ''; renderTrack();
    });
    $('bp-track').addEventListener('click', function (e) { var d = e.target.closest('[data-log]'); if (d) { log().splice(+d.getAttribute('data-log'), 1); save(); renderTrack(); } });
    ['k-pm', 'k-save', 'k-share', 'k-goal', 'k-goal-amt'].forEach(function (id) {
      $(id).addEventListener('change', function () {
        S.kids = { pm: +$('k-pm').value || 0, save: +$('k-save').value || 0, share: +$('k-share').value || 0, goal: $('k-goal').value.trim(), goalAmt: +$('k-goal-amt').value || 0 };
        save(); renderKids();
      });
    });
    $('bp-clear').addEventListener('click', function () {
      if (!confirm('Delete all your budget figures from this device?')) return;
      try { localStorage.removeItem(KEY); } catch (e) {} load(); renderAll();
    });
  }
  function setMinMonth() { $('g-date').min = monthKey(); }

  /* ---------- MEMBERS ONLY ---------- */
  function checkMember() {
    return new Promise(function (res) {
      var AV = window.AV; if (!AV || !AV.session()) return res(null);
      AV.ready().then(function () { var s = AV.session(); res(s ? s.user : null); });
    });
  }
  checkMember().then(function (u) {
    $('bp-wait').hidden = true;
    if (!u) { $('bp-locked').hidden = false; return; }
    $('bp-app').hidden = false;
    load(); setMinMonth(); bind(); renderAll();
  });
})();
