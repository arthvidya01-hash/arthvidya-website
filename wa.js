/* WhatsApp chat button for parents. The number is set below (country code + number, digits only).
   If it is emptied, no button is shown. Never shown on children's pages.
   The Workshops page has its own big button with the same number: change it there too (workshops.html). */
(function () {
  var WA_NUMBER = '919953262621';
  if (!WA_NUMBER) return;
  var kidsPages = /^\/(kids|tour-kids|game|game-more|journey|worksheet-1|worksheet-2|money-iq|admin)(\.html)?$/;
  if (kidsPages.test(location.pathname)) return;
  var msg = encodeURIComponent('Namaste, I have a question about Arth & Vidya.');
  if (document.querySelector('.wa-big')) return; /* the page already has its own big WhatsApp button */
  var a = document.createElement('a');
  a.href = 'https://wa.me/' + WA_NUMBER + '?text=' + msg;
  a.target = '_blank'; a.rel = 'noopener'; a.className = 'wa-btn';
  a.setAttribute('aria-label', 'Chat with us on WhatsApp');
  a.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#fff" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3 1 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.2-.3z"/></svg><span>Chat on WhatsApp</span>';
  document.body.appendChild(a);
})();
