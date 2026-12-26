/* Arth & Vidya — Parents' Corner: the child's progress summary at the top of the page.
   Everything is worked out on this device from what Kids' Corner already saved (progress.js) and the levels (unlock.js).
   Nothing is sent anywhere and nothing new is saved. No made-up scores: every number comes from the child's own activity. */
(function () {
  var box = document.getElementById('sum'), P = window.AVP; if (!box || !P) return;
  var D = window.MIQ_DATA || null, U = window.AVUnlock || null, DAY = 864e5;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ago(t) { var d = (Date.now() - t) / DAY; if (d < 1) { var h = Math.floor(d * 24); return h < 1 ? 'just now' : h + 'h ago'; } if (d < 2) return 'yesterday'; if (d < 7) return Math.floor(d) + ' days ago'; return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); }
  function N(v) { return '<b data-noi18n>' + esc(v) + '</b>'; }
  /* one week of the activity list: riddles, stories, and the number of different days with any activity */
  function week(log, from, to) {
    var now = Date.now(), r = 0, s = 0, days = {};
    log.forEach(function (l) { var a = now - l.at; if (a < from * DAY || a >= to * DAY) return; if (l.t === 'riddle') r++; if (l.t === 'video') s++; if (l.t !== 'start') days[new Date(l.at).toDateString()] = 1; });
    return { r: r, s: s, d: Object.keys(days).length };
  }
  function cell(label, a, b) {
    var dir = a > b ? 'up' : a < b ? 'down' : 'same', say = { up: 'More than last week', down: 'Less than last week', same: 'Same as last week' }[dir];
    return '<li class="' + dir + '"><span class="l">' + label + '</span><span class="v">' + N(a) + '<i role="img" aria-label="' + say + '" title="' + say + '"></i></span><span class="p"><span>Last week</span> ' + N(b) + '</span></li>';
  }
  function bar(label, pc, note, col) { return '<li><span class="l">' + label + '</span><span class="b"><i style="width:' + Math.max(0, Math.min(100, Math.round(pc))) + '%;background:' + col + '"></i></span><span class="n">' + note + '</span></li>'; }
  function draw() {
    var k = P.active(); box.hidden = !k; if (!k) { box.innerHTML = ''; return; }
    var log = k.log || [], vids = Object.keys(k.videos || {}).length, rid = +k.riddles || 0, badges = (k.badges || []).length, quiz = k.quiz || [], q = quiz[quiz.length - 1], prev = quiz.length > 1 ? quiz[quiz.length - 2] : null;
    var real = log.filter(function (l) { return l.t !== 'start'; }), age = k.age === 'k13' ? 'k10' : k.age;
    var h = '<div class="sm-head"><h2><span data-noi18n>' + esc(k.name) + '</span><span>\'s progress</span></h2>' + (real.length ? '<p class="sm-last"><span>Last active:</span> <span>' + esc(ago(real[0].at)) + '</span></p>' : '') + '</div>';
    if (!real.length && !vids && !rid && !badges && !q) {
      h += '<div class="sm-empty"><p>Nothing to show yet. Open Kids\' Corner together and watch a story or solve a riddle.</p><p class="sm-will"><span>You will then see here:</span></p><ul><li>This week and last week, side by side</li><li>The level now, and what opens next</li><li>Money IQ score and skills</li><li>One or two simple things to try at home</li></ul><a class="btn btn-gold" href="/kids">Open Kids\' Corner</a></div>';
      box.innerHTML = h + '<p class="sm-note">Based on activity on this phone.</p>'; return;
    }
    var w1 = week(log, 0, 7), w0 = week(log, 7, 14);
    h += '<ul class="sm-week" aria-label="This week">' + cell('Riddles solved', w1.r, w0.r) + cell('Stories watched', w1.s, w0.s) + cell('Days active', w1.d, w0.d) + '</ul>';
    /* level now and what opens next (same words as the unlock ladder) */
    var all = U && U.all(), lv = U ? (all ? 3 : U.level()) : 1;
    h += '<div class="sm-row sm-lv"><span class="sm-pill" data-noi18n>Level ' + lv + ' · ' + esc(U ? U.levelNames[lv] : '') + '</span><span class="sm-t">' + (lv >= 3 ? '<span>Everything is open.</span>' : '<span>' + esc(U.hints[lv + 1].replace(' to open', '') + ' to reach Level ' + (lv + 1) + '.') + '</span> <em>' + esc(U.progressText(lv + 1)) + '</em>') + '</span></div>';
    /* Money IQ */
    var weak = null, strong = null, names = D ? D.skills.child : {};
    if (q && q.per) { var ranked = Object.keys(names).filter(function (x) { return q.per[x] && q.per[x].n; }).map(function (x) { return { k: x, p: q.per[x].r / q.per[x].n }; }).sort(function (a, b) { return a.p - b.p; }); weak = ranked[0]; strong = ranked[ranked.length - 1]; if (weak && weak.p >= 1) weak = null; }
    if (q) {
      h += '<div class="sm-row sm-iq"><span class="sm-score" data-noi18n>' + esc(q.total) + '/' + esc(q.of) + '</span><span class="sm-t"><b>Money IQ</b> <span data-noi18n>· ' + esc(q.level || '') + '</span>' +
        (prev ? ' <em class="' + (q.total > prev.total ? 'up' : q.total < prev.total ? 'down' : 'same') + '">' + (q.total > prev.total ? '<span>up from</span> ' + N(prev.total) : q.total < prev.total ? '<span>was</span> ' + N(prev.total) : '<span>same as last time</span>') + '</em>' : '') +
        (strong ? '<br><span>Strongest:</span> <b data-noi18n>' + esc(names[strong.k]) + '</b>' : '') + (weak ? '<br><span>Needs practice:</span> <b data-noi18n>' + esc(names[weak.k]) + '</b>' : '') + '</span></div>';
    } else {
      var open = !U || U.isOpen('iq');
      h += '<div class="sm-row sm-iq"><span class="sm-score none" data-noi18n>?</span><span class="sm-t"><b>Money IQ</b> <span>not taken yet.</span>' + (open ? '<br><a class="sm-go" href="money-iq.html?g=' + age + '">Start the quiz</a>' : '<br><span>The quiz opens at Level 2.</span>') + '</span></div>';
    }
    /* how the child is doing in each area: only counts, no grades */
    var toBadge = rid % 5, left = 5 - toBadge;
    h += '<ul class="sm-bars" aria-label="Areas">' +
      bar('Money stories', Math.min(vids, 3) / 3 * 100, N(vids) + ' <span>watched</span>', '#1380F0') +
      bar('Riddles and thinking', rid && !toBadge ? 100 : toBadge * 20, N(rid) + ' <span>solved</span> · ' + N(left) + ' <span>to the next star badge</span>', '#F26D9E') +
      bar('Money IQ skills', q ? q.total / q.of * 100 : 0, q ? N(q.total + '/' + q.of) + ' <span>in the last quiz</span>' : '<span>No quiz yet</span>', '#F6B420') +
      bar('Journey badges', Math.min(badges, 6) / 6 * 100, N(badges + '/6'), '#12A39A') + '</ul>';
    /* what this means, in plain words (simple rules on the numbers above) */
    var tips = [];
    if (!w1.d) tips.push('No activity this week. Try a 5-minute riddle together in Kids\' Corner.');
    else if (w1.r + w1.s > w0.r + w0.s) tips.push('A good week: more done than last week. A "well done" from you goes a long way.');
    else if (w1.d >= 3) tips.push('A steady habit: active on 3 or more days this week.');
    if (weak && D && D.plans && D.plans[weak.k]) tips.push('<span>Home mission:</span> <span data-noi18n>' + esc(D.plans[weak.k].mission) + '</span>');
    else if (!q && (!U || U.isOpen('iq'))) tips.push('The Money IQ quiz takes about 5 minutes and shows which money skill to practise.');
    if (tips.length < 3 && lv < 3 && w1.s === 0 && vids < 3) tips.push('Watch one money story together this week. Three stories open the next level.');
    if (tips.length < 2 && q && !weak) tips.push('Full marks in the last quiz. Try the next age group, or retake it in a month.');
    if (tips.length) h += '<div class="sm-tips"><h3>What to try at home</h3><ul>' + tips.slice(0, 3).map(function (t) { return '<li>' + (t.charAt(0) === '<' ? t : esc(t)) + '</li>'; }).join('') + '</ul></div>';
    box.innerHTML = h + '<p class="sm-note">Based on activity on this phone.</p>';
  }
  draw(); P.onChange(draw); document.addEventListener('avp-kids', draw);
  if (P.pull) P.pull().then(draw);
  window.addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
})();
