/* Проверка форм: подсветка ошибок и автоматическое снятие подсветки при исправлении. */
(function (P) {
  'use strict';

  P.forms = {
    // Показать/скрыть ошибку у поля. Возвращает true, если ошибки нет.
    setError: function (input, message) {
      var field = input.closest('.field');
      field.classList.toggle('invalid', !!message);
      var box = field.querySelector('.error');
      if (box) box.textContent = message || '';
      return !message;
    },
    // Перейти к первому полю с ошибкой
    focusFirstInvalid: function (root) {
      var bad = root.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
      if (bad) bad.focus();
    }
  };

  function clear(e) {
    var field = e.target.closest && e.target.closest('.field.invalid');
    if (!field) return;
    field.classList.remove('invalid');
    var box = field.querySelector('.error');
    if (box) box.textContent = '';
  }
  document.addEventListener('input', clear);
  document.addEventListener('change', clear);

})(window.Portal = window.Portal || {});
