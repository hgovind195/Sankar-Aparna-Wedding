/* Shared Wedding Wishes & Comments Wall
 * Talks to GET/POST /api/wishes and POST /api/wishes/:id/heart
 * so every guest who opens the link sees all wishes in real time.
 */
(function () {
  var LIKED_KEY = 'sankar_aparna_hearted_wishes_v1';
  var HOST_PIN_KEY = 'sankar_aparna_host_pin_v1';
  var REFRESH_MS = 15000;
  var knownIds = new Set();
  var firstLoad = true;
  var currentWishes = [];

  function getHostPin() {
    try {
      return sessionStorage.getItem(HOST_PIN_KEY) || '';
    } catch {
      return '';
    }
  }

  function setHostPin(pin) {
    try {
      if (pin) sessionStorage.setItem(HOST_PIN_KEY, pin);
      else sessionStorage.removeItem(HOST_PIN_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  function isHostUnlocked() {
    return getHostPin().length > 0;
  }

  function getLikedSet() {
    try {
      var raw = localStorage.getItem(LIKED_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function saveLikedSet(set) {
    try {
      localStorage.setItem(LIKED_KEY, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage failures
    }
  }

  function formatTimeAgo(isoString) {
    var then = new Date(isoString).getTime();
    if (!then) return '';
    var diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000));
    if (diffSec < 45) return 'Just now';
    var diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + 'm ago';
    var diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + 'h ago';
    var diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return diffDay + 'd ago';
    try {
      return new Date(then).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return '';
    }
  }

  function getInitials(name) {
    var parts = (name || 'G').trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (parts[0] || 'G').slice(0, 2).toUpperCase();
  }

  function buildHeartIcon() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
    path.setAttribute('fill', 'currentColor');
    svg.appendChild(path);
    return svg;
  }

  function buildTrashIcon() {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.9');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    var poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', '3 6 5 6 21 6');
    var p1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p1.setAttribute('d', 'M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6');
    var p2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p2.setAttribute('d', 'M10 11v6M14 11v6');
    var p3 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p3.setAttribute('d', 'M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2');

    svg.appendChild(poly);
    svg.appendChild(p1);
    svg.appendChild(p2);
    svg.appendChild(p3);
    return svg;
  }

  function renderWishCard(wish, isNew, likedSet, onDelete) {
    var card = document.createElement('article');
    card.className = 'wish-card' + (isNew ? ' wish-card--new' : '');
    card.setAttribute('data-wish-id', wish.id);

    // Header row: avatar + name + relation + tag
    var header = document.createElement('header');
    header.className = 'wish-card__header';

    var avatar = document.createElement('div');
    avatar.className = 'wish-avatar';
    avatar.setAttribute('aria-hidden', 'true');
    avatar.textContent = getInitials(wish.name);

    var identity = document.createElement('div');
    identity.className = 'wish-card__identity';

    var nameEl = document.createElement('h3');
    nameEl.className = 'wish-card__name text-title-lg text-primary';
    nameEl.textContent = wish.name;

    var metaEl = document.createElement('p');
    metaEl.className = 'wish-card__meta text-body-sm text-on-surface-variant';
    var metaParts = [];
    if (wish.relation) metaParts.push(wish.relation);
    var ago = formatTimeAgo(wish.createdAt);
    if (ago) metaParts.push(ago);
    metaEl.textContent = metaParts.join(' · ');

    identity.appendChild(nameEl);
    if (metaParts.length) identity.appendChild(metaEl);

    var tagEl = document.createElement('span');
    tagEl.className = 'wish-tag';
    tagEl.textContent = wish.tag || 'Blessings';

    header.appendChild(avatar);
    header.appendChild(identity);
    header.appendChild(tagEl);

    // Message body
    var body = document.createElement('p');
    body.className = 'wish-card__message text-body-md text-on-surface';
    body.textContent = wish.message;

    // Footer with interactive Bless/Heart button (+ Host-only Delete button)
    var footer = document.createElement('footer');
    footer.className = 'wish-card__footer' + (isHostUnlocked() ? '' : ' wish-card__footer--guest');

    var deleteBtn = null;
    if (isHostUnlocked()) {
      deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'wish-delete-btn';
      deleteBtn.setAttribute('aria-label', 'Delete wish from ' + wish.name);
      deleteBtn.setAttribute('title', 'Delete comment');
      deleteBtn.appendChild(buildTrashIcon());
      var deleteLabel = document.createElement('span');
      deleteLabel.textContent = 'Delete';
      deleteBtn.appendChild(deleteLabel);

      deleteBtn.addEventListener('click', function () {
        if (!window.confirm('Delete this wish from ' + wish.name + '?')) return;
        deleteBtn.disabled = true;
        card.classList.add('wish-card--removing');

        fetch('/api/wishes/' + encodeURIComponent(wish.id), {
          method: 'DELETE',
          headers: { 'X-Host-Pin': getHostPin() }
        })
          .then(function (res) {
            return res.json().then(function (data) {
              if (!res.ok) {
                if (res.status === 401) {
                  setHostPin('');
                  throw new Error('Host session expired. Please unlock again.');
                }
                throw new Error(data.error || 'Could not delete wish.');
              }
              return data;
            });
          })
          .then(function (data) {
            knownIds.delete(wish.id);
            if (likedSet.has(wish.id)) {
              likedSet.delete(wish.id);
              saveLikedSet(likedSet);
            }
            setTimeout(function () {
              if (typeof onDelete === 'function') onDelete(data.wishes || []);
            }, 260);
            if (window.WeddingUI) window.WeddingUI.showToast('Comment deleted');
          })
          .catch(function (err) {
            card.classList.remove('wish-card--removing');
            deleteBtn.disabled = false;
            if (window.WeddingUI) window.WeddingUI.showToast(err.message || 'Could not delete comment');
          });
      });
    }

    var heartBtn = document.createElement('button');
    heartBtn.type = 'button';
    heartBtn.className = 'wish-heart-btn' + (likedSet.has(wish.id) ? ' is-hearted' : '');
    heartBtn.setAttribute('aria-label', 'Send heart to wish from ' + wish.name);
    heartBtn.setAttribute('aria-pressed', likedSet.has(wish.id) ? 'true' : 'false');

    var heartIcon = buildHeartIcon();
    var heartCount = document.createElement('span');
    heartCount.className = 'tabular-nums';
    heartCount.textContent = String(Number(wish.hearts || 0));

    heartBtn.appendChild(heartIcon);
    heartBtn.appendChild(heartCount);

    heartBtn.addEventListener('click', function (event) {
      if (likedSet.has(wish.id)) {
        if (window.WeddingUI) window.WeddingUI.showToast('You already sent love to this wish');
        return;
      }

      heartBtn.disabled = true;
      fetch('/api/wishes/' + encodeURIComponent(wish.id) + '/heart', { method: 'POST' })
        .then(function (res) {
          if (!res.ok) throw new Error('Failed');
          return res.json();
        })
        .then(function (data) {
          likedSet.add(wish.id);
          saveLikedSet(likedSet);
          heartBtn.classList.add('is-hearted', 'is-popping');
          heartBtn.setAttribute('aria-pressed', 'true');
          heartCount.textContent = String(Number(data.wish.hearts || 1));
          if (window.WeddingAnim && window.WeddingAnim.burst) {
            window.WeddingAnim.burst(event.clientX, event.clientY, 8, 56);
          }
        })
        .catch(function () {
          if (window.WeddingUI) window.WeddingUI.showToast('Could not send love right now');
        })
        .finally(function () {
          heartBtn.disabled = false;
        });
    });

    if (deleteBtn) footer.appendChild(deleteBtn);
    footer.appendChild(heartBtn);
    card.appendChild(header);
    card.appendChild(body);
    card.appendChild(footer);

    return card;
  }

  function renderWishes(wishes, listEl, countEl, emptyEl, clearBtn) {
    currentWishes = wishes || [];
    if (countEl) {
      countEl.textContent = currentWishes.length + (currentWishes.length === 1 ? ' Wish' : ' Wishes');
    }
    if (clearBtn) {
      if (isHostUnlocked() && currentWishes.length > 0) clearBtn.classList.remove('hidden');
      else clearBtn.classList.add('hidden');
    }

    if (!currentWishes.length) {
      listEl.innerHTML = '';
      if (emptyEl) emptyEl.classList.remove('hidden');
      firstLoad = false;
      return;
    }

    if (emptyEl) emptyEl.classList.add('hidden');
    var likedSet = getLikedSet();
    var frag = document.createDocumentFragment();

    currentWishes.forEach(function (wish) {
      var isNew = !firstLoad && !knownIds.has(wish.id);
      knownIds.add(wish.id);
      frag.appendChild(renderWishCard(wish, isNew, likedSet, function (updatedWishes) {
        renderWishes(updatedWishes, listEl, countEl, emptyEl, clearBtn);
      }));
    });

    listEl.innerHTML = '';
    listEl.appendChild(frag);
    firstLoad = false;
  }

  function initWishesWall() {
    var form = document.getElementById('wish-form');
    var nameInput = document.getElementById('wish-name');
    var relationInput = document.getElementById('wish-relation');
    var messageInput = document.getElementById('wish-message');
    var charCountEl = document.getElementById('wish-char-count');
    var honeypotInput = document.getElementById('wish-website');
    var submitBtn = document.getElementById('wish-submit-btn');
    var listEl = document.getElementById('wishes-list');
    var countEl = document.getElementById('wishes-count');
    var emptyEl = document.getElementById('wishes-empty');
    var statusEl = document.getElementById('wishes-status');
    var refreshBtn = document.getElementById('wishes-refresh-btn');
    var clearBtn = document.getElementById('wishes-clear-btn');
    var hostModeBtn = document.getElementById('host-mode-btn');
    var hostModeLabel = document.getElementById('host-mode-label');
    var pinModal = document.getElementById('host-pin-modal');
    var pinForm = document.getElementById('host-pin-form');
    var pinInput = document.getElementById('host-pin-input');
    var pinError = document.getElementById('host-pin-error');
    var pinCancel = document.getElementById('host-pin-cancel');
    var pinSubmit = document.getElementById('host-pin-submit');

    if (!form || !listEl) return;

    function updateHostUI() {
      var unlocked = isHostUnlocked();
      if (hostModeBtn) {
        hostModeBtn.classList.toggle('is-unlocked', unlocked);
      }
      if (hostModeLabel) {
        hostModeLabel.textContent = unlocked ? 'Lock Host Mode' : 'Host';
      }
      renderWishes(currentWishes, listEl, countEl, emptyEl, clearBtn);
    }

    function openPinModal() {
      if (!pinModal) return;
      pinError.classList.add('hidden');
      pinInput.value = '';
      pinModal.classList.remove('hidden');
      setTimeout(function () { pinInput.focus(); }, 60);
    }

    function closePinModal() {
      if (!pinModal) return;
      pinModal.classList.add('hidden');
      pinInput.value = '';
      pinError.classList.add('hidden');
    }

    if (hostModeBtn) {
      hostModeBtn.addEventListener('click', function () {
        if (isHostUnlocked()) {
          setHostPin('');
          updateHostUI();
          if (window.WeddingUI) window.WeddingUI.showToast('Host mode locked');
        } else {
          openPinModal();
        }
      });
    }

    if (pinCancel) {
      pinCancel.addEventListener('click', closePinModal);
    }

    if (pinModal) {
      pinModal.addEventListener('click', function (event) {
        if (event.target === pinModal) closePinModal();
      });
    }

    if (pinForm) {
      pinForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var pin = pinInput.value.trim();
        if (!pin) return;

        pinSubmit.disabled = true;
        pinError.classList.add('hidden');

        fetch('/api/host/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pin: pin })
        })
          .then(function (res) {
            return res.json().then(function (data) {
              if (!res.ok) throw new Error(data.error || 'Incorrect Host PIN.');
              return data;
            });
          })
          .then(function () {
            setHostPin(pin);
            closePinModal();
            updateHostUI();
            if (window.WeddingUI) window.WeddingUI.showToast('Host mode unlocked');
          })
          .catch(function (err) {
            pinError.textContent = err.message || 'Incorrect Host PIN.';
            pinError.classList.remove('hidden');
            pinInput.select();
          })
          .finally(function () {
            pinSubmit.disabled = false;
          });
      });
    }

    function loadWishes(silent) {
      if (!silent && statusEl) {
        statusEl.textContent = 'Loading wishes...';
        statusEl.classList.remove('hidden');
      }

      fetch('/api/wishes', { cache: 'no-store' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (data) {
          if (statusEl) statusEl.classList.add('hidden');
          renderWishes(data.wishes || [], listEl, countEl, emptyEl, clearBtn);
        })
        .catch(function () {
          if (!silent && statusEl) {
            statusEl.textContent = 'Unable to reach the wishes server. Please check your connection and retry.';
            statusEl.classList.remove('hidden');
          }
        });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!currentWishes.length) return;
        if (!window.confirm('Delete all ' + currentWishes.length + ' comments for everyone?')) return;
        clearBtn.disabled = true;

        fetch('/api/wishes', {
          method: 'DELETE',
          headers: { 'X-Host-Pin': getHostPin() }
        })
          .then(function (res) {
            if (!res.ok) {
              if (res.status === 401) {
                setHostPin('');
                updateHostUI();
                throw new Error('Host session expired. Please unlock again.');
              }
              throw new Error('Could not clear comments.');
            }
            return res.json();
          })
          .then(function (data) {
            knownIds.clear();
            saveLikedSet(new Set());
            renderWishes(data.wishes || [], listEl, countEl, emptyEl, clearBtn);
            if (window.WeddingUI) window.WeddingUI.showToast('All comments cleared');
          })
          .catch(function (err) {
            if (window.WeddingUI) window.WeddingUI.showToast(err.message || 'Could not clear comments');
          })
          .finally(function () {
            clearBtn.disabled = false;
          });
      });
    }

    if (messageInput && charCountEl) {
      messageInput.addEventListener('input', function () {
        charCountEl.textContent = messageInput.value.length + ' / 500';
      });
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        refreshBtn.classList.add('is-spinning');
        if (hostModeBtn && isHostUnlocked()) {
      hostModeBtn.classList.add('is-unlocked');
      if (hostModeLabel) hostModeLabel.textContent = 'Lock Host Mode';
    }

    loadWishes(false);
        setTimeout(function () { refreshBtn.classList.remove('is-spinning'); }, 650);
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = nameInput.value.trim();
      var relation = relationInput.value.trim();
      var message = messageInput.value.trim();
      var tagRadio = form.querySelector('input[name="wishTag"]:checked');
      var tag = tagRadio ? tagRadio.value : 'Blessings';

      if (!name) {
        if (window.WeddingUI) window.WeddingUI.showToast('Please enter your name');
        nameInput.focus();
        return;
      }
      if (message.length < 2) {
        if (window.WeddingUI) window.WeddingUI.showToast('Please write a short blessing or wish');
        messageInput.focus();
        return;
      }

      submitBtn.disabled = true;
      var originalLabel = submitBtn.querySelector('span');
      if (originalLabel) originalLabel.textContent = 'Posting...';

      fetch('/api/wishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name,
          relation: relation,
          tag: tag,
          message: message,
          website: honeypotInput ? honeypotInput.value : ''
        })
      })
        .then(function (res) {
          return res.json().then(function (data) {
            if (!res.ok) throw new Error(data.error || 'Could not post wish.');
            return data;
          });
        })
        .then(function (data) {
          form.reset();
          if (charCountEl) charCountEl.textContent = '0 / 500';
          var defaultTag = form.querySelector('input[name="wishTag"][value="Blessings"]');
          if (defaultTag) defaultTag.checked = true;

          renderWishes(data.wishes || [], listEl, countEl, emptyEl, clearBtn);

          if (window.WeddingAnim && window.WeddingAnim.celebrate) {
            window.WeddingAnim.celebrate();
          }
          if (window.WeddingUI) {
            window.WeddingUI.showToast('Your wish has been shared with everyone!');
          }

          var wall = document.getElementById('wishes-wall');
          if (wall) {
            wall.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        })
        .catch(function (err) {
          if (window.WeddingUI) {
            window.WeddingUI.showToast(err.message || 'Could not post your wish. Try again.');
          }
        })
        .finally(function () {
          submitBtn.disabled = false;
          if (originalLabel) originalLabel.textContent = 'Post Your Wish';
        });
    });

    if (hostModeBtn && isHostUnlocked()) {
      hostModeBtn.classList.add('is-unlocked');
      if (hostModeLabel) hostModeLabel.textContent = 'Lock Host Mode';
    }

    loadWishes(false);
    setInterval(function () {
      if (!document.hidden) loadWishes(true);
    }, REFRESH_MS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWishesWall);
  } else {
    initWishesWall();
  }
})();
