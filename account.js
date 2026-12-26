/* Member dashboard on login.html: shows this device's Money IQ, budget and badge progress. */
(function () {
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function inr(n) { return '₹' + Math.round(n || 0).toLocaleString('en-IN'); }
  function esc(s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
  function tile(id, icon, title, main, sub, cta) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = '<span class="acc-ic">' + icon + '</span><small>' + title + '</small><b>' + main + '</b><em>' + sub + '</em><span class="acc-cta">' + cta + ' →</span>';
  }
  function render() {
    var D = window.MIQ_DATA, iq = get('av_moneyiq', []);
    var kid = iq.filter(function (h) { return h.g !== 'parent'; }).pop(), par = iq.filter(function (h) { return h.g === 'parent'; }).pop();
    if (kid || par) {
      var main = kid ? esc(kid.level) : esc(par.level);
      var sub = (kid ? 'Child · ' + (D ? D.groups[kid.g].label : '') + ' · ' + kid.total + '/' + kid.of : '') + (kid && par ? '<br>' : '') + (par ? 'You · ' + esc(par.level) + ' · ' + par.total + '/' + par.of : '');
      tile('acc-iq', '🧠', 'Money IQ', main, sub, 'See full report'); document.getElementById('acc-iq').href = 'money-iq.html?report=1';
    } else tile('acc-iq', '🧠', 'Money IQ', 'Not taken yet', '3 minutes · child &amp; parent tests', 'Take the test');

    var b = get('av_budget', null);
    function sum(l) { return (l || []).reduce(function (a, r) { return a + (+r.amt || 0); }, 0); }
    if (b && sum(b.income)) {
      var inc = sum(b.income), plan = sum(b.needs) + sum(b.wants), sv = sum(b.save);
      var d = new Date(), key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      var spent = (b.log && b.log[key] || []).reduce(function (a, e) { return a + e.amt; }, 0);
      tile('acc-bp', '💰', 'Budget · ' + d.toLocaleDateString('en-IN', { month: 'long' }), inr(spent) + ' <i>of ' + inr(plan) + '</i>',
        'Saving ' + Math.round(sv / inc * 100) + '% · ' + (b.goals || []).length + ' goal' + ((b.goals || []).length === 1 ? '' : 's'), 'Open planner');
    } else tile('acc-bp', '💰', 'Family Budget', 'Not set up yet', 'Budget, goals &amp; pocket money jars', 'Start planning');

    var badges = Object.keys(get('av-journey-badges', {})).length;
    tile('acc-badges', '⭐', 'Money Smart Journey', badges + ' of 6 badges', badges >= 6 ? 'Certificate unlocked!' : (6 - badges) + ' more for the certificate', 'Continue');
  }
  render();
  window.addEventListener('pageshow', render);
})();
