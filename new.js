/* Новое мероприятие = бронирование аудитории: форма, шкала занятости, список с правкой и удалением. */
(function (P) {
  'use strict';

  var U = P.utils, S = P.store, D = P.data, F = P.forms;
  P.pages = P.pages || {};

  var editing = null;
  var START = P.config.booking.dayStart, END = P.config.booking.dayEnd;

  function g(id) { return U.$('#n-' + id); }
  function toMin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function options(list) {
    return list.map(function (x) { return '<option value="' + U.esc(x.id) + '">' + U.esc(x.name) + '</option>'; }).join('');
  }
  function toggleOther() { U.$('#other-wrap').hidden = g('room').value !== 'other'; }

  function renderBoard() {
    var day = U.$('#bk-date').value;
    var list = S.all().filter(function (e) { return e.date === day; }).sort(S.byDate);
    var rooms = S.rooms().slice();
    list.forEach(function (e) {
      if (e.roomId === 'other' && !rooms.some(function (r) { return r.name.toLowerCase() === e.place.toLowerCase(); }))
        rooms.push({ id: 'other', name: e.place, color: '#4b5568' });
    });
    var hours = '';
    for (var h = START; h <= END; h++) hours += '<span>' + h + ':00</span>';
    var span = (END - START) * 60;

    U.$('#bk-board').innerHTML = rooms.map(function (r) {
      var blocks = list.filter(function (e) {
        return e.roomId === r.id && (r.id !== 'other' || e.place.toLowerCase() === r.name.toLowerCase());
      }).map(function (e) {
        var left = (toMin(e.time) - START * 60) / span * 100, width = (toMin(e.endTime) - toMin(e.time)) / span * 100;
        return '<button type="button" class="bk-block" data-open="' + U.esc(e.id) + '" style="left:' + left + '%;width:' + width + '%;background:' + r.color + '" title="' +
          U.esc(e.time + '–' + e.endTime + ' · ' + e.title + ' · ' + e.organizer) + '">' + U.esc(e.time + '–' + e.endTime) + '</button>';
      }).join('');
      return '<div class="bk-row"><div class="bk-room" style="--accent:' + r.color + '"><b>' + U.esc(r.name) + '</b></div>' +
        '<div class="bk-trackwrap"><div class="bk-hours">' + hours + '</div><div class="bk-track">' +
        (blocks || '<span class="bk-free">Свободна весь день</span>') + '</div></div></div>';
    }).join('');
  }

  function renderTable() {
    var list = S.all().sort(S.byDate);
    U.$('#admin-table-body').innerHTML = list.length ? list.map(function (e) {
      return '<tr><td data-label="Мероприятие"><strong>' + U.esc(e.title) + '</strong><br><span class="muted">' + U.esc(e.place) + '</span></td>' +
        '<td data-label="Дата">' + U.esc(U.fmtShort(e.date) + ', ' + e.time + '–' + e.endTime) + '</td>' +
        '<td data-label="Факультет">' + U.esc(S.faculty(e.faculty).short) + '</td>' +
        '<td class="actions"><button type="button" class="btn btn-ghost btn-sm" data-edit="' + U.esc(e.id) + '">Изменить</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-del="' + U.esc(e.id) + '">Удалить</button></td></tr>';
    }).join('') : '<tr><td colspan="4" class="muted">Мероприятий пока нет.</td></tr>';
  }

  function resetForm() {
    editing = null;
    U.$('#ev-form').reset();
    U.$('#form-title').textContent = 'Новое мероприятие';
    U.$('#form-cancel').hidden = true;
    U.$$('.field.invalid', U.$('#ev-form')).forEach(function (f) { f.classList.remove('invalid'); });
    U.$$('.error', U.$('#ev-form')).forEach(function (x) { x.textContent = ''; });
    toggleOther();
  }

  function startEdit(id) {
    var ev = S.find(id);
    if (!ev) return;
    resetForm();
    editing = ev;
    var map = { title: ev.title, date: ev.date, time: ev.time, end: ev.endTime, room: ev.roomId, other: ev.roomId === 'other' ? ev.place : '',
      fac: ev.faculty, cat: ev.category, org: ev.organizer, contact: ev.contact, desc: ev.description };
    Object.keys(map).forEach(function (k) { g(k).value = map[k] || ''; });
    toggleOther();
    U.$('#form-title').textContent = 'Редактирование мероприятия';
    U.$('#form-cancel').hidden = false;
    U.$('#form-card').scrollIntoView({ behavior: 'smooth' });
  }

  function submit() {
    var title = g('title'), date = g('date'), time = g('time'), end = g('end'), room = g('room'), other = g('other'), org = g('org');
    var isOther = room.value === 'other', ok = true;
    function check(el, msg) { ok = F.setError(el, msg) && ok; }

    check(title, title.value.trim().length < 5 ? 'Минимум 5 символов' : '');
    check(date, !date.value ? 'Укажите дату' : (date.value < U.today() && !(editing && editing.date === date.value) ? 'Эта дата уже прошла' : ''));
    check(time, !time.value ? 'Укажите время начала' : (toMin(time.value) < START * 60 ? 'Рабочий день начинается в ' + START + ':00' : ''));
    check(end, !end.value ? 'Укажите время окончания' : (end.value <= time.value ? 'Окончание должно быть позже начала' :
      (toMin(end.value) > END * 60 ? 'Рабочий день заканчивается в ' + END + ':00' : '')));
    check(room, room.value ? '' : 'Выберите аудиторию');
    check(other, isOther && !other.value.trim() ? 'Введите название аудитории' : '');
    check(org, org.value.trim().length < 3 ? 'Укажите ФИО или кафедру' : '');
    if (!ok) { F.focusFirstInvalid(U.$('#ev-form')); return; }

    // Если в «Другое» вписали название из списка, считаем это той же аудиторией
    var typed = other.value.trim();
    var known = S.rooms().filter(function (r) {
      return isOther ? r.name.toLowerCase() === typed.toLowerCase() : r.id === room.value;
    })[0];
    var data = {
      title: title.value.trim(), date: date.value, time: time.value, endTime: end.value,
      roomId: known ? known.id : 'other', place: known ? known.name : typed,
      faculty: g('fac').value, category: g('cat').value,
      organizer: org.value.trim(), contact: g('contact').value.trim(), description: g('desc').value.trim()
    };
    var clash = S.findClash(data, editing && editing.id);
    if (clash) {
      F.setError(room, 'Аудитория занята ' + clash.time + '–' + clash.endTime + ': ' + clash.title);
      room.focus();
      return;
    }
    var button = U.$('#form-submit');
    button.disabled = true;
    (editing ? S.update(editing.id, data) : S.add(data)).then(function () {
      P.toast('Мероприятие сохранено, аудитория забронирована');
      resetForm();
      U.$('#bk-date').value = data.date;
      renderBoard();
    }).catch(function (e) { P.toast(e.message); }).then(function () { button.disabled = false; });
  }

  P.pages['new'] = {
    init: function () {
      g('room').innerHTML = '<option value="">Выберите…</option>' + options(S.rooms().concat({ id: 'other', name: 'Другое' }));
      g('fac').innerHTML = options(S.faculties());
      g('cat').innerHTML = D.categories.map(function (c) { return '<option>' + U.esc(c) + '</option>'; }).join('');
      var day = U.query('date');
      resetForm();
      if (day && day >= U.today()) g('date').value = day;
      U.$('#bk-date').value = day || U.today();

      g('room').addEventListener('change', toggleOther);
      g('date').addEventListener('change', function () { if (g('date').value) { U.$('#bk-date').value = g('date').value; renderBoard(); } });
      U.$('#bk-date').addEventListener('change', renderBoard);
      U.$('#ev-form').addEventListener('submit', function (e) { e.preventDefault(); submit(); });
      U.$('#form-cancel').addEventListener('click', resetForm);
      U.$('#admin-table-body').addEventListener('click', function (e) {
        var ed = e.target.closest('[data-edit]'), del = e.target.closest('[data-del]');
        if (ed) return startEdit(ed.getAttribute('data-edit'));
        if (del) {
          var ev = S.find(del.getAttribute('data-del'));
          if (ev && confirm('Удалить «' + ev.title + '» и освободить аудиторию?')) {
            if (editing && editing.id === ev.id) resetForm();
            S.remove(ev.id).catch(function (err) { P.toast(err.message); });
          }
        }
      });
      P.ui.bindOpen(U.$('#bk-board'));
      P.bus.on('changed', function () { renderBoard(); renderTable(); });
      renderBoard();
      renderTable();
    }
  };

})(window.Portal = window.Portal || {});
