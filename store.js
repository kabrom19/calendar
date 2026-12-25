/* Общие данные: таблица events в Supabase. Мероприятие = бронь аудитории. */
(function (P) {
  'use strict';

  var D = P.data, U = P.utils, C = P.config.supabase;
  var db = window.supabase && C.url.indexOf('http') === 0 ? window.supabase.createClient(C.url, C.key) : null;
  var events = [];
  var S = P.store = {};

  function fail(error) {
    if (!error) return;
    throw new Error(error.code === '23P01' ? 'Аудиторию только что заняли на это время' : 'Нет связи с базой: ' + error.message);
  }

  S.ready = function () { return !!db; };
  S.load = function () {
    return db.from('events').select('*').then(function (r) {
      fail(r.error);
      var next = r.data.map(function (e) {
        e.time = e.time.slice(0, 5); e.endTime = e.endTime.slice(0, 5); return e;
      });
      if (JSON.stringify(next) !== JSON.stringify(events)) { events = next; P.bus.emit('changed'); }
    });
  };
  function write(query) {
    return query.select().then(function (r) {
      fail(r.error);
      if (!r.data.length) throw new Error('Запись уже удалена или нет доступа');
      return S.load();
    });
  }

  S.faculties = function () { return D.faculties; };
  S.faculty = function (id) { return D.faculties.filter(function (f) { return f.id === id; })[0] || D.faculties[0]; };
  S.hasFaculty = function (id) { return D.faculties.some(function (f) { return f.id === id; }); };
  S.rooms = function () { return D.rooms; };

  S.byDate = function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); };
  S.all = function () { return events.slice(); };
  S.find = function (id) { return events.filter(function (e) { return e.id === id; })[0]; };
  S.isPast = function (ev) { return ev.date < U.today(); };
  S.add = function (data) { return write(db.from('events').insert(data)); };
  S.update = function (id, data) { return write(db.from('events').update(data).eq('id', id)); };
  S.remove = function (id) { return write(db.from('events').delete().eq('id', id)); };

  S.findClash = function (data, ignoreId) {
    function key(e) { return e.roomId === 'other' ? e.place.trim().toLowerCase() : e.roomId; }
    return events.filter(function (e) {
      return e.id !== ignoreId && e.date === data.date && key(e) === key(data) && data.time < e.endTime && e.time < data.endTime;
    })[0];
  };

  S.session = function () { return db.auth.getSession().then(function (r) { return r.data.session; }); };
  S.login = function (password) {
    return db.auth.signInWithPassword({ email: C.email, password: password }).then(function (r) { return !r.error; });
  };
  S.logout = function () { return db.auth.signOut(); };

})(window.Portal = window.Portal || {});
