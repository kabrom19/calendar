/* Календарь: месячная сетка, список событий выбранного дня, фильтр по факультету. */
(function (P) {
  'use strict';

  var U = P.utils, S = P.store, UI = P.ui;
  P.pages = P.pages || {};

  var now = new Date();
  var cal = { y: now.getFullYear(), m: now.getMonth(), fac: 'all', sel: U.today() };

  function eventsOn(iso) {
    return S.all().filter(function (e) { return e.date === iso && UI.matchesFaculty(e, cal.fac); }).sort(S.byDate);
  }

  function renderGrid() {
    var first = new Date(cal.y, cal.m, 1);
    var offset = (first.getDay() + 6) % 7;                 // неделя начинается с понедельника
    var days = new Date(cal.y, cal.m + 1, 0).getDate();
    var title = U.monthTitle(cal.y, cal.m);
    var today = U.today();
    var html = '';

    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach(function (n) { html += '<div class="cal-dow">' + n + '</div>'; });
    for (var i = 0; i < offset; i++) html += '<div class="cal-cell is-out" aria-hidden="true"></div>';

    for (var d = 1; d <= days; d++) {
      var iso = cal.y + '-' + U.pad(cal.m + 1) + '-' + U.pad(d);
      var evs = eventsOn(iso);
      var chips = evs.slice(0, 2).map(function (e) {
        return '<span class="cal-chip" style="background:' + S.faculty(e.faculty).color + '" title="' + U.esc(e.title) + '">' + U.esc(e.time) + ' ' + U.esc(e.title) + '</span>';
      }).join('');
      var more = evs.length > 2 ? '<span class="cal-more">ещё ' + (evs.length - 2) + '</span>' : '';
      var dots = '<span class="cal-dots">' + evs.map(function (e) { return '<i style="background:' + S.faculty(e.faculty).color + '"></i>'; }).join('') + '</span>';

      html += '<button type="button" class="cal-cell' + (iso === today ? ' is-today' : '') + (iso === cal.sel ? ' is-selected' : '') + '" data-day="' + iso + '" ' +
        'aria-label="' + d + ' ' + U.esc(title) + ', мероприятий: ' + evs.length + '"><span class="cal-num">' + d + '</span>' + chips + more + dots + '</button>';
    }

    U.$('#cal-title').textContent = title;
    U.$('#cal-grid').innerHTML = html;
  }

  function renderDay() {
    var evs = eventsOn(cal.sel);
    U.$('#day-title').textContent = U.fmtLong(cal.sel);
    U.$('#day-events').innerHTML = evs.length ? evs.map(function (e) {
      var f = S.faculty(e.faculty);
      return '<button type="button" class="day-item" data-open="' + U.esc(e.id) + '" style="--accent:' + f.color + '">' +
        '<time>' + U.esc(e.time) + '</time>' +
        '<span><strong>' + U.esc(e.title) + '</strong>' +
        '<span class="muted">' + U.esc(f.name) + ' · ' + U.esc(e.place) + '</span></span></button>';
    }).join('') : '<p class="muted">В этот день мероприятий нет.</p>';
  }

  function renderUpcoming() {
    var list = S.all().filter(function (e) { return !S.isPast(e); }).sort(S.byDate).slice(0, 3);
    U.$('#home-upcoming').innerHTML = list.length ? list.map(UI.eventCard).join('') : '<p class="muted">Предстоящих мероприятий пока нет.</p>';
  }

  function renderAll() { renderGrid(); renderDay(); renderUpcoming(); }

  function shift(delta) {
    cal.m += delta;
    if (cal.m < 0) { cal.m = 11; cal.y--; }
    if (cal.m > 11) { cal.m = 0; cal.y++; }
    renderGrid();
  }

  P.pages.calendar = {
    init: function () {
      var fromUrl = U.query('fac');                 // переход с главной по факультету
      if (fromUrl && S.hasFaculty(fromUrl)) cal.fac = fromUrl;
      UI.facultyChips(U.$('#faculty-chips'), cal.fac, function (id) { cal.fac = id; renderAll(); });

      U.$('#cal-legend').innerHTML = S.faculties().map(function (f) {
        return '<span><i class="dot" style="background:' + f.color + '"></i>' + U.esc(f.short || f.name) + '</span>';
      }).join('');

      U.$('#cal-prev').addEventListener('click', function () { shift(-1); });
      U.$('#cal-next').addEventListener('click', function () { shift(1); });
      U.$('#cal-today').addEventListener('click', function () {
        var n = new Date(); cal.y = n.getFullYear(); cal.m = n.getMonth(); cal.sel = U.today(); renderAll();
      });
      U.$('#cal-grid').addEventListener('click', function (e) {
        var cell = e.target.closest('[data-day]');
        if (!cell) return;
        cal.sel = cell.getAttribute('data-day');
        U.$$('.cal-cell', U.$('#cal-grid')).forEach(function (c) { c.classList.toggle('is-selected', c === cell); });
        renderDay();
      });

      UI.bindOpen(U.$('#day-events'));
      UI.bindOpen(U.$('#home-upcoming'));
      U.$('#btn-new').addEventListener('click', function () { this.href = 'new.html?date=' + cal.sel; });
      P.bus.on('changed', renderAll);
      renderAll();
    }
  };

})(window.Portal = window.Portal || {});
