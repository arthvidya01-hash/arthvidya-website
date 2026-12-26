/* Arth & Vidya — four content pillars, filled automatically from the YouTube channel.
   /yt-feed is forwarded by Netlify (see _redirects) to the channel's public feed (latest ~15 uploads).
   Each video is sorted into a pillar by words in its title/description. To add a word, edit WORDS below. */
(function () {
  var WORDS = {
    riddles: ['riddle', 'paheli', 'पहेली', 'puzzle', 'mystery', 'guess', 'बूझो', 'jasoosi', 'जासूसी', 'tricky tinku'],
    festival: ['diwali', 'दिवाली', 'dhanteras', 'धनतेरस', 'govardhan', 'गोवर्धन', 'bhai dooj', 'भाई दूज', 'holi', 'होली',
      'festival', 'त्योहार', 'tyohar', 'chhath', 'छठ', 'navratri', 'नवरात्रि', 'dussehra', 'दशहरा', 'janmashtami', 'जन्माष्टमी',
      'ganesh chaturthi', 'गणेश चतुर्थी', 'rakhi', 'raksha', 'रक्षा', 'eid', 'ईद', 'christmas', 'guru nanak', 'gurpurab', 'karva', 'करवा',
      'lohri', 'लोहड़ी', 'sankranti', 'संक्रांति', 'pongal', 'onam', 'baisakhi', 'बैसाखी', 'narak chaturdashi', 'नरक चतुर्दशी'],
    pauranik: ['ramayan', 'रामायण', 'mahabharat', 'महाभारत', 'pauranik', 'पौराणिक', 'mythology', 'katha', 'कथा', 'sita', 'सीता',
      'narad', 'नारद', 'vishnu', 'विष्णु', 'shiv', 'शिव', 'hanuman', 'हनुमान', 'krishna', 'कृष्ण', 'shri ram', 'श्री राम', 'श्रीराम',
      'ganesh', 'गणेश', 'durga', 'दुर्गा', 'bhagwan', 'भगवान', 'religious', 'puja', 'पूजा', 'ravan', 'रावण'],
    money: ['money story', 'money stories', 'money for kids', 'history of money', 'money hunt', 'money invented', 'first coins', 'barter', 'पैसे', 'पैसा', 'gullak', 'गुल्लक', 'saving', 'need or want', 'मनी'],
    nani: ['nani', 'nana', 'नानी', 'नाना', 'kahani', 'कहानी', 'birbal', 'बीरबल', 'akbar', 'अकबर', 'tenali', 'तेनाली',
      'chanakya', 'चाणक्य', 'bholu', 'भोलू', 'folk tale', 'panchatantra']
  };
  /* Learning numbers for money stories. Add a line here when an episode needs a fixed number.
     New money episodes uploaded after LAST_DATE get the next numbers automatically, oldest first. */
  var LEARN = { 'oT4PNeUzQI4': '1', 'dYcmpA9nuzo': '2', 'YImd7jMmOrQ': '3 · Part 1', 'PxtzOimQHM4': '3 · Part 2' };
  var LAST_NUM = 3, LAST_DATE = '2026-12-13';
  window.AVLearn = function (id) { return LEARN[id] ? 'Learning ' + LEARN[id] : ''; };
  var ORDER = ['riddles', 'festival', 'pauranik', 'money', 'nani']; // checked in this order; anything else is a Money Story

  /* Sort by the TITLE first; use the description only when the title gives no clue
     (descriptions often list other series, e.g. "Tricky Tinku"). */
  function match(text) {
    text = text.toLowerCase();
    for (var i = 0; i < ORDER.length; i++) {
      var ws = WORDS[ORDER[i]];
      for (var j = 0; j < ws.length; j++) if (text.indexOf(ws[j]) !== -1) return ORDER[i];
    }
    return null;
  }
  function pillarOf(v) { return match(v.title) || match(v.desc) || 'money'; }
  function esc(s) { var d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML; }
  function card(v, isNew) {
    var short = v.href.indexOf('/shorts/') !== -1;
    var url = short ? 'https://www.youtube.com/shorts/' + encodeURIComponent(v.id) : 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
    var d = v.date ? new Date(v.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    return '<a class="ep ep-auto" href="' + url + '" target="_blank" rel="noopener">' +
      '<div class="thumb" style="background:#000 url(\'https://i.ytimg.com/vi/' + encodeURIComponent(v.id) + '/hqdefault.jpg\') center/cover">' +
      (isNew ? '<span class="label new">NEW</span>' : '') + (short ? '<span class="label short-tag">SHORT</span>' : '') +
      '<span class="play"></span></div>' +
      '<div class="body">' + (window.AVLearn(v.id) ? '<span class="lnum">' + esc(window.AVLearn(v.id)) + '</span>' : '') + '<h3>' + esc(v.title) + '</h3><span class="meta">' + esc(d) + '</span>' +
      '<span class="more">Watch on YouTube →</span></div></a>';
  }

  var feed = null;
  function load() {
    if (feed) return feed;
    feed = fetch('/yt-feed', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
    .then(function (xml) {
      var doc = new DOMParser().parseFromString(xml, 'application/xml');
      return Array.prototype.slice.call(doc.getElementsByTagName('entry')).map(function (e) {
        var idEl = e.getElementsByTagName('yt:videoId')[0] || e.getElementsByTagNameNS('*', 'videoId')[0];
        var link = e.getElementsByTagName('link')[0];
        var desc = e.getElementsByTagNameNS('*', 'description')[0];
        var v = {
          id: idEl ? idEl.textContent : '',
          title: (e.getElementsByTagName('title')[0] || {}).textContent || '',
          href: link ? link.getAttribute('href') : '',
          date: (e.getElementsByTagName('published')[0] || {}).textContent || '',
          desc: desc ? desc.textContent : ''
        };
        v.pillar = pillarOf(v); v.short = v.href.indexOf('/shorts/') !== -1;
        return v;
      }).filter(function (v) { return v.id; });
    }).then(function (list) {
      list.filter(function (v) { return v.pillar === 'money' && !v.short && !LEARN[v.id] && v.date.slice(0, 10) > LAST_DATE; })
        .sort(function (a, b) { return a.date < b.date ? -1 : 1; })
        .forEach(function (v, i) { LEARN[v.id] = String(LAST_NUM + 1 + i); });
      return list;
    });
    return feed;
  }
  /* other pages can ask for the sorted list: AVFeed().then(function (videos) { ... }) */
  window.AVFeed = load;

  if (window.AVShows) document.querySelectorAll('[id^="pl-"]').forEach(function (sh) {
    var p = sh.id.slice(3); if (!AVShows.on(p)) sh.hidden = true;
  });
  var grids = document.querySelectorAll('[data-pillar]');
  if (!grids.length) return;

  load()
    .then(function (vids) {
      if (!vids.length) return;
      var newest = vids[0].id;
      grids.forEach(function (g) {
        var p = g.getAttribute('data-pillar'), max = +(g.getAttribute('data-max') || 3);
        var list = vids.filter(function (v) { return pillarOf(v) === p; });
        // long videos first, then Shorts
        list.sort(function (a, b) { return (a.href.indexOf('/shorts/') !== -1) - (b.href.indexOf('/shorts/') !== -1); });
        list = list.slice(0, max);
        if (list.length) g.innerHTML = list.map(function (v) { return card(v, v.id === newest); }).join('');
      });
    })
    .catch(function () { /* keep the "coming soon" cards already in the page */ });
})();
