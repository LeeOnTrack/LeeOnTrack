  /* 4. NAVIGATION, DROPDOWN & SCROLL-TO-TOP */
  const toggle = document.querySelector('.nav-toggle');
  const menu = document.getElementById('nav-menu');
  const header = document.querySelector('.site-header');
  const scrollTop = document.querySelector('.scroll-top');

  function setMenu(open) {
    if (!toggle || !menu) return;
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open.toString());
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (open) {
      const firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus({ preventScroll: true });
    } else {
      toggle.focus({ preventScroll: true });
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    menu.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setMenu(false);
    });
  }

  const navDetailsList = document.querySelectorAll('.site-nav__details');
  if (navDetailsList.length > 0) {
    document.addEventListener('click', function (event) {
      navDetailsList.forEach(function (details) {
        if (details.open && !details.contains(event.target)) details.open = false;
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      navDetailsList.forEach(function (details) {
        if (details.open) {
          details.open = false;
          const summary = details.querySelector('summary');
          if (summary) summary.focus();
        }
      });
    });
    navDetailsList.forEach(function (details) {
      details.addEventListener('click', function (event) {
        if (event.target.closest('a')) details.open = false;
      });
      /** Keep nav dropdowns mutually exclusive across mouse and keyboard toggles. */
      details.addEventListener('toggle', function () {
        if (!details.open) return;
        navDetailsList.forEach(function (other) {
          if (other !== details && other.open) other.open = false;
        });
      });
    });
  }

  let ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    window.requestAnimationFrame(function () {
      const scrollY = window.scrollY;
      if (header) header.classList.toggle('is-scrolled', scrollY > 50);
      if (scrollTop) scrollTop.classList.toggle('is-visible', scrollY > 400);
      ticking = false;
    });
    ticking = true;
  }, { passive: true });

  if (scrollTop) {
    scrollTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });
  }
