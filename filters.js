/* Кнопки-«чипсы» выбора факультета (используются в афише и календаре). */
(function (P) {
  'use strict';

  var U = P.utils, S = P.store;
  var UI = P.ui = P.ui || {};

  // container — элемент; current — выбранный id; onChange(id) — вызывается при выборе
  UI.facultyChips = function (container, current, onChange) {
    container.innerHTML = S.faculties().map(function (f) {
      return '<button type="button" class="chip" data-fac="' + U.esc(f.id) + '" aria-pressed="' + (f.id === current) + '">' +
        (f.id === 'all' ? '' : '<span class="dot" style="background:' + f.color + '"></span>') +
        U.esc(f.id === 'all' ? f.name : (f.short || f.name)) + '</button>';
    }).join('');

    container.onclick = function (e) {
      var b = e.target.closest('[data-fac]');
      if (!b) return;
      var id = b.getAttribute('data-fac');
      U.$$('[data-fac]', container).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      onChange(id);
    };
  };

  // Подходит ли мероприятие под выбранный факультет (общеуниверситетские видны всем)
  UI.matchesFaculty = function (ev, facultyId) {
    return facultyId === 'all' || ev.faculty === facultyId || ev.faculty === 'all';
  };

})(window.Portal = window.Portal || {});
