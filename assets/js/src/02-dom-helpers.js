  /* 2. SAFE DOM & SVG ICON HELPERS */
  const SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * Builds a decorative inline SVG sprite icon (<svg class="icon"><use href="#icon-..."></use></svg>).
   */
  function createIcon(iconName) {
    const clean = String(iconName || '').replace(/^fa-(?:solid|regular|brands)\s+fa-/, '');
    const isSpin = clean.indexOf('fa-spin') !== -1 || clean === 'spinner';
    const name = clean.replace(/\s+fa-spin/g, '').replace(/^fa-/, '').trim();
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', isSpin ? 'icon icon--spin' : 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', '#icon-' + name);
    svg.appendChild(use);
    return svg;
  }

  /**
   * Updates a button label with optional leading/trailing SVG icons safely.
   */
  function setButtonContent(button, label, options) {
    if (!button) return;
    const opts = options || {};
    const nodes = [];
    if (opts.leadingIcon) {
      nodes.push(createIcon(opts.leadingIcon), document.createTextNode(' '));
    }
    nodes.push(document.createTextNode(label));
    if (opts.trailingIcon) {
      nodes.push(document.createTextNode(' '), createIcon(opts.trailingIcon));
    }
    button.replaceChildren.apply(button, nodes);
  }

  /**
   * Displays an accessible status error banner without innerHTML.
   */
  function showFormError(statusEl, iconName, messageText, emailAddress, reducedMotionQuery) {
    if (!statusEl) return;
    statusEl.hidden = false;
    statusEl.className = 'application__status application__status--error';
    const nodes = [createIcon(iconName), document.createTextNode(' ' + messageText)];
    if (emailAddress) {
      const link = document.createElement('a');
      link.href = 'mailto:' + emailAddress;
      link.textContent = emailAddress;
      nodes.push(link, document.createTextNode('.'));
    }
    statusEl.replaceChildren.apply(statusEl, nodes);
    statusEl.scrollIntoView({
      behavior: reducedMotionQuery && reducedMotionQuery.matches ? 'auto' : 'smooth',
      block: 'nearest'
    });
  }
