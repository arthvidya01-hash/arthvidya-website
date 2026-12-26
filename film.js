/* Plays the gullak film only while it is on screen; people who prefer no motion keep the still picture. */
(function(){var v=document.getElementById('gullak-film');if(!v)return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  if('IntersectionObserver' in window){new IntersectionObserver(function(e){e[0].isIntersecting?v.play().catch(function(){}):v.pause()},{threshold:.25}).observe(v)}else{v.play().catch(function(){})}
})();
