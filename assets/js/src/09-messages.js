  /* 9. MESSAGES INDICATOR, MODAL & BOARD FILTERS */
  const messageModal = document.getElementById('message-modal');
  const activeMessageId = messageModal
    ? (messageModal.getAttribute('data-message-id') || CONFIG.DEFAULT_MESSAGE_ID)
    : CONFIG.DEFAULT_MESSAGE_ID;
  const modalSeenKey = 'lot_modal_seen_' + activeMessageId;
  const messagesVisitedKey = 'lot_messages_visited_' + activeMessageId;
  const legacyDismissedKey = 'lot_dismissed_msg_' + activeMessageId;
  const isMessageBoardPage = window.location.pathname.indexOf('message-board') !== -1 ||
                             window.location.pathname.indexOf('messages') !== -1;

  if (isMessageBoardPage) {
    try {
      localStorage.setItem(messagesVisitedKey, 'true');
      localStorage.setItem(modalSeenKey, 'true');
    } catch (e) {}
  }

  (function updateNavMessageIndicators() {
    let hasVisited = false;
    try { hasVisited = localStorage.getItem(messagesVisitedKey) === 'true'; } catch (e) {}
    document.querySelectorAll('.nav-message-indicator').forEach(function (ind) {
      ind.hidden = hasVisited;
    });
  })();

  if (messageModal) {
    let hasSeenModal = false;
    try {
      hasSeenModal = localStorage.getItem(modalSeenKey) === 'true' ||
                     localStorage.getItem(legacyDismissedKey) === 'true';
    } catch (e) {}

    if (!isMessageBoardPage && !hasSeenModal && typeof messageModal.showModal === 'function') {
      const interactionEvents = ['scroll', 'pointerdown', 'keydown'];
      const listenerOpts = { passive: true };
      const showMessageOnInteraction = function () {
        interactionEvents.forEach(function (evtName) {
          window.removeEventListener(evtName, showMessageOnInteraction, listenerOpts);
        });
        try { localStorage.setItem(modalSeenKey, 'true'); } catch (e) {}
        if (!messageModal.open) {
          try { messageModal.showModal(); } catch (err) {}
        }
      };
      interactionEvents.forEach(function (evtName) {
        window.addEventListener(evtName, showMessageOnInteraction, listenerOpts);
      });
    }

    const closeBtn = document.getElementById('message-modal-close-btn') ||
                     document.getElementById('message-modal-dont-show');
    if (closeBtn) closeBtn.addEventListener('click', function () { messageModal.close(); });
    messageModal.addEventListener('close', function () {
      try { localStorage.setItem(modalSeenKey, 'true'); } catch (e) {}
    });

    const readBtn = messageModal.querySelector('.message-modal__read-btn');
    if (readBtn) readBtn.addEventListener('click', function () { messageModal.close(); });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      messageModal.addEventListener('click', function (event) {
        if (event.target !== messageModal) return;
        const rect = messageModal.getBoundingClientRect();
        if (event.clientY < rect.top || event.clientY > rect.bottom ||
            event.clientX < rect.left || event.clientX > rect.right) {
          messageModal.close();
        }
      });
    }
  }

  const messageFilters = document.querySelectorAll('.message-filter-btn');
  const messageCards = document.querySelectorAll('.message-card');
  if (messageFilters.length > 0 && messageCards.length > 0) {
    messageFilters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-filter');
        messageFilters.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        messageCards.forEach(function (card) {
          const match = filter === 'all' || card.getAttribute('data-category') === filter;
          card.hidden = !match;
          if (match) card.classList.add('animate-fade-in');
        });
      });
    });
  }

  function highlightTargetMessage() {
    if (!window.location.hash) return;
    try {
      const targetCard = document.querySelector(window.location.hash);
      if (targetCard && targetCard.classList.contains('message-card')) {
        targetCard.classList.add('is-highlighted');
        const rect = targetCard.getBoundingClientRect();
        if (rect.top > 350 || rect.top < 0) {
          setTimeout(function () {
            targetCard.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
          }, 150);
        }
        setTimeout(function () { targetCard.classList.remove('is-highlighted'); }, 4000);
      }
    } catch (e) {}
  }
  if (window.location.hash) highlightTargetMessage();
  window.addEventListener('hashchange', highlightTargetMessage);
