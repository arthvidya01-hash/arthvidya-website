/* Arth & Vidya — small extras for the hand-drawn pages other than the home page (v45): the two corners, About, the peek pages, Workshops, member home.
   1. Mitthu flaps and Arth runs (the same picture sheets as the home page). People who prefer no motion keep the still pictures.
   2. The two round buttons under the Kids' Corner TV slide the episode cards on a phone.
   Nothing here touches login, progress, unlocks or the parent switches. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); };

  /* ---- picture sheets ---- */
  if (!reduce) {
    var list = [];
    each('.cspr[data-src]', function (node) {
      var s = { node: node, n: +node.getAttribute('data-n'), kind: node.getAttribute('data-kind'), t: 0, ready: false, vis: true };
      var im = new Image();
      im.onload = function () { node.style.backgroundImage = 'url(' + im.src + ')'; node.parentNode.classList.add('live'); s.ready = true; };
      im.src = node.getAttribute('data-src');
      list.push(s);
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { s.vis = es[0].isIntersecting; }).observe(node);
    });
    if (list.length) setInterval(function () {
      if (document.hidden) return;
      list.forEach(function (s) {
        if (!s.ready || !s.vis) return; s.t++;
        var fr = s.kind === 'run' ? s.t % 8 : s.kind === 'drop' ? Math.min(s.t % (s.n + 22), s.n - 1) : (s.t % 6) + ((s.t % 44) < 2 ? 6 : 0);
        s.node.style.backgroundPosition = (fr / (s.n - 1) * 100) + '% 0';
      });
    }, 110);
  }

  /* ---- signed-in families: no lock marks. Visitors: "Join free / Log in" opens the small chooser (same as the home page). ---- */
  var signed = false; try { signed = !!localStorage.getItem('sb-cdcudodgaprfrrpigavp-auth-token'); } catch (e) {}
  var choose = document.getElementById('w-choose'), chFocus = null;
  if (signed) { document.documentElement.classList.add('av-in'); each('[data-corner]', function (a) { a.removeAttribute('aria-label'); }); }
  else if (choose) {
    var closeChoose = function (back) { if (choose.hidden) return; choose.hidden = true; if (back && chFocus && chFocus.focus) chFocus.focus({ preventScroll: true }); };
    document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-chooser]'); if (!t) return; e.preventDefault(); chFocus = t.offsetWidth ? t : document.getElementById('mm-open'); choose.hidden = false; var f = choose.querySelector('.w-pick'); if (f) f.focus({ preventScroll: true }); });
    choose.addEventListener('click', function (e) { if (e.target === choose || (e.target.closest && e.target.closest('#w-choose-x'))) closeChoose(true); });
    choose.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); closeChoose(true); return; }
      if (e.key !== 'Tab') return; var fs = choose.querySelectorAll('button,a'), first = fs[0], last = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ---- older pages (body.wold): make every small line at least 16px, and give plain white boxes the hand-drawn shape.
          Looks only: nothing is read, saved or sent. It runs again when a page draws new content (quiz steps, lists). ---- */
  if (document.body.classList.contains('wold')) {
    var tidy = function () {
      var main = document.querySelector('main'); if (!main) return;
      var roots = [main].concat([].slice.call(document.querySelectorAll('.ul-dlg,.ul-page,.dlg,.modal,[role=dialog]:not(#mm):not(#w-choose)')));
      roots.forEach(function (root) {
        var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, seen = [];
        while ((n = w.nextNode())) { var p = n.parentElement; if (!p || p.__fs || !n.nodeValue.trim() || p.closest('svg,canvas,script,style,[data-keepsize]')) continue; p.__fs = 1; seen.push(p); }
        seen.forEach(function (p) { if (parseFloat(getComputedStyle(p).fontSize) < 15.9) p.style.fontSize = '1rem'; });
        [].forEach.call(root.querySelectorAll('div,section,article,form,li,details,fieldset'), function (el) {
          if (el.__hd) return; el.__hd = 1; var c = getComputedStyle(el), r = el.getBoundingClientRect();
          if (r.width < 200 || r.height < 70 || parseFloat(c.borderTopLeftRadius) < 12) return;
          var bg = c.backgroundColor.match(/[\d.]+/g) || [], white = bg.length >= 3 && +bg[0] > 244 && +bg[1] > 240 && +bg[2] > 225 && (bg.length < 4 || +bg[3] > .9);
          if (white && (parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none')) el.classList.add('w-hd');
        });
      });
    };
    var tt = null, later = function () { clearTimeout(tt); tt = setTimeout(tidy, 60); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tidy); else tidy();
    addEventListener('load', later);
    if ('MutationObserver' in window) new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'open'] });
  }

  /* ---- TV buttons ---- */
  var box = document.getElementById('vids'), prev = document.getElementById('ck-prev'), next = document.getElementById('ck-next');
  if (box && prev && next) {
    var step = function (d) { var c = box.querySelector('.vid'); var w = c ? c.getBoundingClientRect().width + 12 : 260; box.scrollBy({ left: d * w, behavior: reduce ? 'auto' : 'smooth' }); };
    var upd = function () { var max = box.scrollWidth - box.clientWidth; prev.disabled = box.scrollLeft < 8; next.disabled = box.scrollLeft > max - 8; };
    prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
    box.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    if ('MutationObserver' in window) new MutationObserver(function () { box.scrollLeft = 0; upd(); }).observe(box, { childList: true });
    upd();
  }
})();

/* Owner only: an "Admin" link in the footer. Runs after the page has loaded, for logged-in people only. The same database check the admin page uses (is_admin)
   decides; the answer is kept for this browser session, so it is asked once, not on every page. Any error: no link. */
(function () {
  function run() {
    try {
      var AV = window.AV; if (!AV || !AV.fresh || !AV.SB_URL) return;
      var s = AV.fresh(); if (!s || !s.access_token) return;
      var uid = (s.user && s.user.id) || '', k = 'av-adm', c = null;
      function show() {
        var col = document.querySelector('.ft [data-ft="help"]'); if (!col || document.getElementById('ft-admin')) return;
        try { localStorage.setItem('av-owner-device', '1'); } catch (e) {} /* owner's device: stop counting its visits */
        var a = document.createElement('a'); a.id = 'ft-admin'; a.href = '/admin'; a.textContent = 'Admin'; a.setAttribute('data-noi18n', ''); col.appendChild(a);
      }
      try { c = sessionStorage.getItem(k); } catch (e) {}
      if (c === uid + ':1') { show(); return; }
      if (c === uid + ':0') return;
      fetch(AV.SB_URL + '/rest/v1/rpc/is_admin', { method: 'POST', headers: { apikey: AV.SB_KEY, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: '{}' })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (d) { try { sessionStorage.setItem(k, uid + ':' + (d === true ? 1 : 0)); } catch (e) {} if (d === true) show(); }, function () {});
    } catch (e) {}
  }
  function later() { if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 4000 }); else setTimeout(run, 1200); }
  if (document.readyState === 'complete') later(); else addEventListener('load', later);
})();
