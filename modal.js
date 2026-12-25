/* Всплывающее окно (модальное) на базе <dialog>. */
(function (P) {
  'use strict';

  var U = P.utils;
  var dlg = null;

  function ensure() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.className = 'modal';
    dlg.setAttribute('aria-labelledby', 'modal-title');
    dlg.addEventListener('click', function (e) { if (e.target === dlg) P.modal.close(); });
    dlg.addEventListener('close', function () { dlg.innerHTML = ''; });   // чистим, чтобы старые формы не оставались в DOM
    document.body.appendChild(dlg);
    return dlg;
  }

  P.modal = {
    el: function () { return ensure(); },
    open: function (html) {
      var d = ensure();
      d.innerHTML = '<div class="modal-body"><button type="button" class="modal-close" aria-label="Закрыть">×</button>' + html + '</div>';
      U.$('.modal-close', d).addEventListener('click', P.modal.close);
      if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
      return d;
    },
    close: function () { if (dlg && dlg.open) dlg.close(); }
  };

})(window.Portal = window.Portal || {});
