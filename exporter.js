/* Выгрузка: файл календаря (.ics) — добавить событие в личный календарь. */
(function (P) {
  'use strict';

  var U = P.utils;

  function icsEscape(s) {
    return String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  }
  function icsStamp(date, time) {
    return date.replace(/-/g, '') + 'T' + (time || '00:00').replace(':', '') + '00';
  }

  P.exporter = {
    downloadIcs: function (ev) {
      var lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//YOGU Events Portal//RU', 'BEGIN:VEVENT',
        'UID:' + ev.id + '@yogu-events',
        'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z',
        'DTSTART:' + icsStamp(ev.date, ev.time),
        'DTEND:' + icsStamp(ev.date, ev.endTime || ev.time),
        'SUMMARY:' + icsEscape(ev.title),
        'LOCATION:' + icsEscape(ev.place),
        'DESCRIPTION:' + icsEscape(ev.description),
        'END:VEVENT', 'END:VCALENDAR'
      ];
      U.download('event-' + ev.id + '.ics', lines.join('\r\n'), 'text/calendar;charset=utf-8');
    }
  };

})(window.Portal = window.Portal || {});