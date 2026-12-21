/* Live countdown to Sunday, 31 January 2027, 10:30 AM IST (UTC+05:30)
 * plus downloadable .ics calendar file generator.
 */
(function () {
  var targetTime = new Date('2027-01-31T10:30:00+05:30').getTime();

  function pad(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function initCountdown() {
    var daysEl = document.getElementById('cd-days');
    var hoursEl = document.getElementById('cd-hours');
    var minsEl = document.getElementById('cd-minutes');
    var secsEl = document.getElementById('cd-seconds');
    var statusEl = document.getElementById('cd-status');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    function setTickValue(el, nextValue) {
      if (el.textContent === nextValue) return;
      el.textContent = nextValue;
      el.classList.remove('is-ticking');
      void el.offsetWidth;
      el.classList.add('is-ticking');
    }

    function updateCountdown() {
      var diff = targetTime - Date.now();
      if (diff <= 0) {
        setTickValue(daysEl, '00');
        setTickValue(hoursEl, '00');
        setTickValue(minsEl, '00');
        setTickValue(secsEl, '00');
        if (statusEl) {
          statusEl.textContent = 'Today is the auspicious wedding day of Sankar & Aparna!';
        }
        return;
      }

      var days = Math.floor(diff / 86400000);
      var hours = Math.floor((diff % 86400000) / 3600000);
      var minutes = Math.floor((diff % 3600000) / 60000);
      var seconds = Math.floor((diff % 60000) / 1000);

      setTickValue(daysEl, pad(days));
      setTickValue(hoursEl, pad(hours));
      setTickValue(minsEl, pad(minutes));
      setTickValue(secsEl, pad(seconds));
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  function initIcsDownload() {
    var btn = document.getElementById('download-ics-btn');
    if (!btn) return;

    btn.addEventListener('click', function () {
      var ics = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Sankar & Aparna Wedding//Invitation//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:sankar-aparna-marriage-20270131@wedding.local',
        'DTSTAMP:20261221T060000Z',
        'DTSTART:20270131T050000Z',
        'DTEND:20270131T083000Z',
        'SUMMARY:Sankar & Aparna — Wedding Ceremony',
        'DESCRIPTION:Wedding ceremony commences at 10:30 AM IST. Auspicious Muhurtham at 11:00 AM, followed by traditional Kerala Sadhya.',
        'LOCATION:Akhilanjali Convention Centre, Varanad, Kerala',
        'END:VEVENT',
        'BEGIN:VEVENT',
        'UID:sankar-aparna-reception-20270131@wedding.local',
        'DTSTAMP:20261221T060000Z',
        'DTSTART:20270131T113000Z',
        'DTEND:20270131T160000Z',
        'SUMMARY:Sankar & Aparna — Wedding Reception',
        'DESCRIPTION:Evening Wedding Reception from 5:00 PM to 9:30 PM IST.',
        'LOCATION:Hilltop Convention Center, Cherthala, Kerala',
        'END:VEVENT',
        'END:VCALENDAR'
      ].join('\r\n');

      var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'sankar-aparna-wedding.ics';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);

      if (window.WeddingUI) {
        window.WeddingUI.showToast('Calendar invite (.ics) downloaded');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initCountdown();
      initIcsDownload();
    });
  } else {
    initCountdown();
    initIcsDownload();
  }
})();
