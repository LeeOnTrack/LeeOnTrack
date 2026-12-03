  /* 7. ACCORDIONS & RESULTS NAVIGATION */
  document.querySelectorAll('.accordion--single').forEach(function (group) {
    group.addEventListener('toggle', function (event) {
      const item = event.target;
      if (item.tagName !== 'DETAILS' || !item.open) return;
      group.querySelectorAll('details').forEach(function (other) {
        if (other !== item) other.open = false;
      });
    }, true);
  });

  const galleryAccordion = document.getElementById('gallery-accordion');
  if (galleryAccordion) {
    const galleryDesktop = window.matchMedia('(min-width: 64rem)');
    function syncGalleryAccordion() {
      galleryAccordion.open = galleryDesktop.matches;
    }
    galleryDesktop.addEventListener('change', syncGalleryAccordion);
    syncGalleryAccordion();
  }

  function openHashDetails() {
    if (!location.hash) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target && target.tagName === 'DETAILS') target.open = true;
  }

  window.addEventListener('hashchange', openHashDetails);
  openHashDetails();

  document.querySelectorAll('.results-nav a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) return;
      event.preventDefault();
      if (target.tagName === 'DETAILS') target.open = true;
      target.scrollIntoView({
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  });
