/* Шапка и подвал сайта. Собираются из настроек config.js — на каждой странице одинаковые. */
(function (P) {
  'use strict';

  var C = P.config, U = P.utils;

  function renderHeader(page) {
    var nav = C.nav.map(function (n) {
      return '<a href="' + U.esc(n.href) + '"' + (n.id === page ? ' class="active" aria-current="page"' : '') + '>' + U.esc(n.title) + '</a>';
    }).join('');

    return '' +
      '<div class="topbar"><div class="container topbar-inner">' +
        '<span>' + U.esc(C.university.name) + (C.university.city ? ' · ' + U.esc(C.university.city) : '') + '</span>' +
        (C.university.website ? '<a href="' + U.esc(C.university.website) + '" target="_blank" rel="noopener">Официальный сайт университета</a>' : '') +
      '</div></div>' +
      '<header class="site-header"><div class="container header-inner">' +
        '<a class="brand" href="index.html" aria-label="' + U.esc(C.site.title) + ' — на главную">' +
          '<img class="brand-logo" src="assets/img/logo.svg" alt="" width="54" height="54">' +
          '<span class="brand-text"><span class="brand-uni">' + U.esc(C.university.shortName) + '</span>' +
          '<span class="brand-title">' + U.esc(C.site.title) + '</span></span></a>' +
        '<button type="button" class="nav-toggle" id="nav-toggle" aria-expanded="false" aria-controls="main-nav"><span class="sr-only">Меню</span><i></i><i></i><i></i></button>' +
        '<nav class="main-nav" id="main-nav" aria-label="Основное меню">' + nav + '<button type="button" class="btn btn-ghost btn-sm" id="btn-logout">Выйти</button></nav>' +
      '</div></header>';
  }

  function renderFooter() {
    var u = C.university, rows = '';
    if (u.address) rows += '<li>' + U.esc(u.address) + '</li>';
    if (u.phone) rows += '<li>Тел.: ' + U.esc(u.phone) + '</li>';
    if (u.email) rows += '<li><a href="mailto:' + U.esc(u.email) + '">' + U.esc(u.email) + '</a></li>';
    if (u.website) rows += '<li><a href="' + U.esc(u.website) + '" target="_blank" rel="noopener">' + U.esc(u.website.replace(/^https?:\/\//, '')) + '</a></li>';

    var links = C.nav.map(function (n) { return '<li><a href="' + U.esc(n.href) + '">' + U.esc(n.title) + '</a></li>'; }).join('');

    return '' +
      '<div class="container footer-grid">' +
        '<div><h2 class="footer-title">' + U.esc(C.site.title) + '</h2><p>' + U.esc(C.site.description) + '</p></div>' +
        '<div><h2 class="footer-title">Разделы</h2><ul class="footer-list">' + links + '</ul></div>' +
        '<div><h2 class="footer-title">Контакты</h2><ul class="footer-list"><li>' + U.esc(u.name) + '</li>' + rows + '</ul></div>' +
      '</div>' +
      '<div class="footer-bottom"><div class="container">© ' + new Date().getFullYear() + ' ' + U.esc(u.shortName) + ' · ' + U.esc(C.site.project) + '</div></div>';
  }

  P.layout = {
    render: function (page) {
      var h = U.$('#site-header'), f = U.$('#site-footer');
      if (h) h.innerHTML = renderHeader(page);
      if (f) f.innerHTML = renderFooter();

      var out = U.$('#btn-logout');
      if (out) out.addEventListener('click', function () { P.store.logout().then(function () { location.href = 'index.html'; }); });

      var toggle = U.$('#nav-toggle'), header = U.$('.site-header');
      if (toggle) toggle.addEventListener('click', function () {
        var open = header.classList.toggle('nav-open');
        toggle.setAttribute('aria-expanded', String(open));
      });
    }
  };

})(window.Portal = window.Portal || {});
