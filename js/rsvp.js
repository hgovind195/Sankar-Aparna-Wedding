/* RSVP form state, mutually exclusive attendance logic, and localStorage persistence */
(function () {
  var STORAGE_KEY = 'sankar_aparna_rsvp_v1';

  function initRsvp() {
    var formSection = document.getElementById('rsvp-form-section');
    var form = document.getElementById('rsvp-form');
    var successSection = document.getElementById('rsvp-success');
    var summaryEl = document.getElementById('rsvp-summary');
    var wishPreviewEl = document.getElementById('rsvp-wish-preview');
    var editBtn = document.getElementById('edit-rsvp-btn');
    var unableBox = document.getElementById('unable-attend');
    var nameInput = document.getElementById('guest-name');
    var contactInput = document.getElementById('guest-contact');
    var countSelect = document.getElementById('guest-count');
    var travelInput = document.getElementById('travel-note');
    var blessingsInput = document.getElementById('blessings-msg');

    if (!form || !formSection || !successSection) return;

    var eventBoxes = Array.prototype.slice.call(form.querySelectorAll('input[name="events"]'));

    unableBox.addEventListener('change', function () {
      if (unableBox.checked) {
        eventBoxes.forEach(function (box) {
          if (box !== unableBox) box.checked = false;
        });
      }
    });

    eventBoxes.forEach(function (box) {
      if (box !== unableBox) {
        box.addEventListener('change', function () {
          if (box.checked) unableBox.checked = false;
        });
      }
    });

    function showConfirmation(record) {
      var isUnable = record.events.length === 1 && record.events[0].indexOf('Unable to attend') === 0;
      if (isUnable) {
        summaryEl.textContent = record.name + ' — thank you for letting us know and for your warm blessings for Sankar & Aparna.';
      } else {
        summaryEl.textContent = record.name + ' (' + record.count + ') — confirmed for: ' + record.events.join(' & ') + '. We look forward to celebrating with you!';
      }

      if (record.blessings) {
        wishPreviewEl.textContent = '“' + record.blessings + '”';
        wishPreviewEl.classList.remove('hidden');
      } else {
        wishPreviewEl.classList.add('hidden');
      }

      formSection.classList.add('hidden');
      successSection.classList.remove('hidden');
    }

    function restoreSaved() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        var saved = JSON.parse(raw);
        if (!saved || !saved.name) return;

        nameInput.value = saved.name || '';
        contactInput.value = saved.contact || '';
        if (saved.count) countSelect.value = saved.count;
        travelInput.value = saved.travel || '';
        blessingsInput.value = saved.blessings || '';

        if (Array.isArray(saved.events) && saved.events.length) {
          eventBoxes.forEach(function (box) {
            box.checked = saved.events.indexOf(box.value) !== -1;
          });
        }

        showConfirmation(saved);
      } catch (err) {
        // Ignore invalid localStorage data
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = nameInput.value.trim();
      var contact = contactInput.value.trim();
      if (!name || !contact) {
        if (window.WeddingUI) {
          window.WeddingUI.showToast('Please enter your name and contact details');
        }
        return;
      }

      var chosen = eventBoxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
      if (!chosen.length) {
        chosen = ['Marriage Ceremony & Sadhya (10:30 AM · Varanad)'];
      }

      var record = {
        name: name,
        contact: contact,
        count: countSelect.value,
        travel: travelInput.value.trim(),
        blessings: blessingsInput.value.trim(),
        events: chosen,
        updatedAt: new Date().toISOString()
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
      } catch (err) {
        // Continue gracefully if storage is unavailable
      }

      showConfirmation(record);
      successSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (window.WeddingAnim && window.WeddingAnim.celebrate) {
        window.WeddingAnim.celebrate();
      }
      if (window.WeddingUI) {
        window.WeddingUI.showToast('Your RSVP has been saved');
      }
    });

    editBtn.addEventListener('click', function () {
      successSection.classList.add('hidden');
      formSection.classList.remove('hidden');
      nameInput.focus();
    });

    restoreSaved();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRsvp);
  } else {
    initRsvp();
  }
})();
