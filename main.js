/* Точка входа: сначала пароль, затем шапка, подвал и скрипт страницы. */
(function (P) {
  'use strict';

  P.pages = P.pages || {};

  function refresh() { P.store.load().catch(function (e) { P.toast(e.message); }); }

  function start() {
    var page = document.body.getAttribute('data-page');
    document.body.classList.remove('locked');
    P.layout.render(page);
    if (P.pages[page] && P.pages[page].init) P.pages[page].init();
    refresh();
    setInterval(refresh, 30000);                 // чужие изменения — раз в 30 секунд
    window.addEventListener('focus', refresh);
  }

  function showLogin() {
    var box = document.createElement('section');
    box.className = 'login-screen';
    box.innerHTML = '<form class="panel form-narrow" novalidate><h1>' + P.utils.esc(P.config.site.title) + '</h1>' +
      '<p>' + P.utils.esc(P.config.university.shortName) + '</p>' +
      '<div class="field"><label for="pw">Пароль</label><input id="pw" type="password" autocomplete="current-password"><div class="error"></div></div>' +
      '<button class="btn btn-primary" type="submit">Войти</button></form>';
    document.body.appendChild(box);
    var pw = box.querySelector('input');
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      P.store.login(pw.value).then(function (ok) {
        if (!ok) { P.forms.setError(pw, 'Не удалось войти: проверьте пароль и интернет'); return; }
        box.remove();
        start();
      });
    });
    pw.focus();
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!P.store.ready()) { document.body.textContent = 'База не подключена: заполните js/config.js (см. README.md).'; document.body.className = ''; return; }
    P.store.session().then(function (session) { if (session) start(); else showLogin(); });
  });

})(window.Portal = window.Portal || {});
