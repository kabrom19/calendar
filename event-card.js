/* Карточка мероприятия. */
(function (P) {
  'use strict';

  var U = P.utils, S = P.store;
  var UI = P.ui = P.ui || {};

  UI.facultyTag = function (id) {
    var f = S.faculty(id);
    return '<span class="tag"><span class="dot" style="background:' + f.color + '"></span>' + U.esc(f.short || f.name) + '</span>';
  };

  UI.timeRange = function (ev) { return U.esc(ev.time) + (ev.endTime ? '–' + U.esc(ev.endTime) : ''); };

  UI.eventCard = function (ev) {
    var f = S.faculty(ev.faculty), d = U.parse(ev.date);
    return '<button type="button" class="event-card" data-open="' + U.esc(ev.id) + '" style="--accent:' + f.color + '" aria-label="Открыть: ' + U.esc(ev.title) + '">' +
      '<span class="event-date"><b>' + d.getDate() + '</b><span>' + U.esc(U.monthShort(ev.date)) + '</span></span>' +
      '<span class="event-main"><span class="event-title">' + U.esc(ev.title) + '</span>' +
      '<span class="event-meta">' + UI.timeRange(ev) + ' · ' + U.esc(ev.place) + '</span>' +
      '<span class="tags">' + UI.facultyTag(ev.faculty) + '<span class="tag">' + U.esc(ev.category) + '</span>' +
      (S.isPast(ev) ? '<span class="tag tag-muted">Завершено</span>' : '') + '</span></span></button>';
  };

  // Делегирование клика: любой элемент с data-open="id" внутри container открывает карточку события
  UI.bindOpen = function (container) {
    container.addEventListener('click', function (e) {
      var el = e.target.closest('[data-open]');
      if (el) UI.openEvent(el.getAttribute('data-open'));
    });
  };

})(window.Portal = window.Portal || {});