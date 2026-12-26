/* Arth & Vidya shared page script (v36): phone menu, signed-in menu labels, gentle scroll reveal, footer year.
   Loaded on every page except /admin. No tracking here. */
(function () {
  var TOK = 'sb-cdcudodgaprfrrpigavp-auth-token';
  var signedIn = false; try { signedIn = !!localStorage.getItem(TOK); } catch (e) {}
  var each = function (sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); };

  /* ---- phone menu ---- */
  var mm = document.getElementById('mm'), mo = document.getElementById('mm-open'), mc = document.getElementById('mm-close');
  function menu(open) {
    if (!mm) return;
    mm.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
    if (mo) mo.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && mc) mc.focus(); else if (mo) mo.focus();
  }
  if (mo) mo.addEventListener('click', function () { menu(true); });
  if (mc) mc.addEventListener('click', function () { menu(false); });
  if (mm) each('#mm a,#mm [data-go]', function (a) { a.addEventListener('click', function () { mm.hidden = true; document.body.style.overflow = ''; }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mm && !mm.hidden) menu(false); });

  /* ---- signed-in families: "Log in" becomes "My account", "Join free" becomes "Log out",
          and the Kids'/Parents' Corner links go straight to the real corners ---- */
  if (signedIn) {
    var onAccount = /\/login(\.html)?$/.test(location.pathname);
    each('[data-nav=login]', function (a) {
      a.textContent = 'My account'; a.setAttribute('href', '/login'); a.removeAttribute('data-go');
      if (a.classList.contains('nav-login')) { a.classList.remove('dk'); a.classList.add('nav-cta'); } /* stays visible on phones */
    });
    each('[data-nav=join]', function (a) {
      a.textContent = 'Log out'; a.setAttribute('href', '/login?logout=1'); a.removeAttribute('data-go');
      if (a.classList.contains('nav-cta') && !a.classList.contains('nav-login')) { a.classList.remove('nav-cta'); a.classList.add('dk'); }
      if (onAccount) a.addEventListener('click', function (e) { var b = document.getElementById('lg-logout'); if (b) { e.preventDefault(); b.click(); } });
    });
    each('a[href="/tour-kids"]', function (a) { a.setAttribute('href', '/kids'); });
    each('a[href="/tour-parents"]', function (a) { a.setAttribute('href', '/parents'); });
    each('a.logo[href="/"]', function (a) { a.setAttribute('href', '/home'); });
    each('.only-member', function (el) { el.hidden = false; });
    each('.only-guest', function (el) { el.hidden = true; });
  }

  /* ---- gentle reveal on scroll ---- */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -5% 0px' });
    Array.prototype.forEach.call(rv, function (el) { io.observe(el); });
  } else Array.prototype.forEach.call(rv, function (el) { el.classList.add('on'); });

  var y = document.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();
})();
