/* What children can watch: chosen by the parent in Parents' Corner. Saved on this device only.
   Money stories are always on. */
(function () {
  var KEY = 'av-shows';
  var ALL = ['money', 'pauranik', 'festival', 'nani', 'riddles'];
  var NAMES = { money: 'Money Stories', pauranik: 'Pauranik Kathayein', festival: 'Festival Stories', nani: 'Nana-Nani ki Kahaniyan', riddles: 'Riddles' };
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  window.AVShows = {
    all: ALL, names: NAMES,
    on: function (p) { if (p === 'money') return true; var s = read(); return s[p] !== false; },
    set: function (p, val) { if (p === 'money') return; var s = read(); s[p] = !!val; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} },
    list: function () { return ALL.filter(function (p) { return window.AVShows.on(p); }); }
  };
})();
