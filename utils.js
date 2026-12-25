/* Общие вспомогательные функции: даты, экранирование, проверки, события-подписки. */
(function (P) {
  'use strict';

  var U = P.utils = {};

  /* --- DOM --- */
  U.$ = function (sel, root) { return (root || document).querySelector(sel); };
  U.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Экранирование: ВСЕ пользовательские данные перед вставкой в HTML проходят через esc()
  U.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  /* --- Даты (формат хранения: ГГГГ-ММ-ДД) --- */
  U.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  U.iso = function (d) { return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()); };
  U.parse = function (iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
  U.today = function () { return U.iso(new Date()); };
  U.addDays = function (n, fromIso) {
    var d = fromIso ? U.parse(fromIso) : new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + n);
    return U.iso(d);
  };
  U.fmtLong = function (iso) {
    return U.parse(iso).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };
  U.fmtShort = function (iso) { return U.parse(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }).replace('.', ''); };
  U.monthShort = function (iso) { return U.parse(iso).toLocaleDateString('ru-RU', { month: 'short' }).replace('.', ''); };
  U.monthTitle = function (year, month) {
    var s = new Date(year, month, 1).toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }).replace(' г.', '');
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  /* --- Прочее --- */
  U.uid = function (prefix) { return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  U.validEmail = function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s); };
  U.validPhone = function (s) { return !s || /^[\d\s+()\-]{6,20}$/.test(s); };
  U.query = function (name) {
    try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; }
  };
  // plural(5, ['мероприятие','мероприятия','мероприятий']) -> 'мероприятий'
  U.plural = function (n, forms) {
    var a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  };
  U.download = function (filename, content, type) {
    var blob = new Blob([content], { type: type });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };

  /* --- Простая шина событий: страницы подписываются на 'changed', когда данные изменились --- */
  var handlers = {};
  P.bus = {
    on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); },
    emit: function (name, payload) { (handlers[name] || []).forEach(function (fn) { fn(payload); }); }
  };

})(window.Portal = window.Portal || {});
