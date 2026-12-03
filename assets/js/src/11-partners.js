  /* 11. PARTNER DISCOUNT CODE COPY */
  document.querySelectorAll('.discount-copy-btn').forEach(function (button) {
    button.addEventListener('click', async function () {
      const code = button.getAttribute('data-code') || CONFIG.DEFAULT_DISCOUNT_CODE;
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(code); copied = true; } catch (err) {}
      }
      if (!copied) {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.className = 'clipboard-helper';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        try { document.execCommand('copy'); copied = true; } catch (fallbackErr) {}
        document.body.removeChild(textarea);
      }
      if (!copied) return;

      if (!button._originalNodes) {
        button._originalNodes = Array.from(button.childNodes, function (n) { return n.cloneNode(true); });
      }
      const copiedText = button.getAttribute('data-copied-text') || 'Copied!';
      button.classList.add('is-copied');
      setButtonContent(button, copiedText, { leadingIcon: 'check' });
      button.setAttribute('aria-label', 'Code ' + code + ' copied to clipboard');

      let live = document.getElementById('copy-live-region');
      if (!live) {
        live = document.createElement('div');
        live.id = 'copy-live-region';
        live.className = 'sr-only';
        live.setAttribute('role', 'status');
        live.setAttribute('aria-live', 'polite');
        document.body.appendChild(live);
      }
      live.textContent = 'Discount code ' + code + ' copied to clipboard';

      clearTimeout(button._copyTimer);
      button._copyTimer = setTimeout(function () {
        button.classList.remove('is-copied');
        button.replaceChildren.apply(
          button,
          button._originalNodes.map(function (n) { return n.cloneNode(true); })
        );
        button.setAttribute('aria-label', 'Copy discount code ' + code);
        live.textContent = '';
      }, CONFIG.COPY_RESET_DELAY_MS);
    });
  });
