/* Окно мероприятия: подробности и добавление в свой календарь (.ics). Регистрации нет. */
(function (P) {
  'use strict';

  var U = P.utils, S = P.store;
  var UI = P.ui = P.ui || {};

  UI.openEvent = function (id) {
    var ev = S.find(id);
    if (!ev) return;
    var f = S.faculty(ev.faculty);

    P.modal.open(
      '<h2 id="modal-title" class="modal-title">' + U.esc(ev.title) + '</h2>' +
      '<div class="tags">' + UI.facultyTag(ev.faculty) + '<span class="tag">' + U.esc(ev.category) + '</span>' +
      (S.isPast(ev) ? '<span class="tag tag-muted">Завершено</span>' : '') + '</div>' +
      '<dl class="detail-list">' +
        '<div><dt>Дата</dt><dd>' + U.esc(U.fmtLong(ev.date)) + '</dd></div>' +
        '<div><dt>Время</dt><dd>' + UI.timeRange(ev).replace('–', ' – ') + '</dd></div>' +
        '<div><dt>Место</dt><dd>' + U.esc(ev.place) + '</dd></div>' +
        '<div><dt>Организатор</dt><dd>' + U.esc(ev.organizer || '—') + '</dd></div>' +
        '<div><dt>Факультет</dt><dd>' + U.esc(f.name) + '</dd></div>' +
      '</dl>' +
      (ev.description ? '<p>' + U.esc(ev.description) + '</p>' : '') +
      '<div class="btn-row"><button type="button" class="btn btn-primary btn-sm" id="btn-ics">Добавить в календарь (.ics)</button></div>'
    );

    U.$('#btn-ics').addEventListener('click', function () {
      P.exporter.downloadIcs(ev);
      P.toast('Файл календаря скачан');
    });
  };

})(window.Portal = window.Portal || {});