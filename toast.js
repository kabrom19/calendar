/* Короткие всплывающие уведомления. */
(function (P) {
  'use strict';

  var el = null, timer = null;

  P.toast = function (message) {
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { el.classList.remove('show'); }, 3200);
  };

})(window.Portal = window.Portal || {});
