/* Shared UI utilities — copy-to-clipboard toast notification */
(function () {
  var toastTimer = null;

  function ensureToast() {
    var existing = document.getElementById('toast-notification');
    if (existing) return existing;
    var el = document.createElement('div');
    el.id = 'toast-notification';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
    return el;
  }

  function showToast(message) {
    var toast = ensureToast();
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  window.WeddingUI = { showToast: showToast };

  document.addEventListener('click', function (event) {
    var trigger = event.target.closest('[data-copy-text]');
    if (!trigger) return;
    var text = trigger.getAttribute('data-copy-text') || '';
    var label = trigger.getAttribute('data-copy-label') || 'Copied to clipboard';

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(label);
      }).catch(function () {
        fallbackCopy(text, label);
      });
    } else {
      fallbackCopy(text, label);
    }
  });

  function fallbackCopy(text, label) {
    var input = document.createElement('textarea');
    input.value = text;
    input.setAttribute('readonly', '');
    input.style.position = 'fixed';
    input.style.left = '-9999px';
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
      showToast(label);
    } catch (err) {
      showToast('Unable to copy automatically');
    }
    document.body.removeChild(input);
  }
})();
