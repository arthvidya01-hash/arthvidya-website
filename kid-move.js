/* Kids' pages: Arth's fist pump and Vidya's "idea!" tap come alive after the page has loaded.
   People who prefer no motion, or who are saving data, keep the still pictures. */
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var c = navigator.connection; if (c && c.saveData) return;
  var MAP = { 'arth-yes.webp': '/images/arth-move.webp', 'vidya-idea.webp': '/images/vidya-move.webp' };
  function go() {
    [].forEach.call(document.querySelectorAll('img.side'), function (img) {
      var key = (img.getAttribute('src') || '').split('/').pop(), anim = MAP[key]; if (!anim) return;
      var pre = new Image();
      pre.onload = function () { img.src = anim; };
      pre.src = anim;
    });
  }
  if (document.readyState === 'complete') setTimeout(go, 300); else addEventListener('load', function () { setTimeout(go, 300); });
})();
