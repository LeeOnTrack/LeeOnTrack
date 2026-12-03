  /* 6. GDPR COOKIE CONSENT & GOOGLE ANALYTICS */
  const consentBanner = document.getElementById('consent-banner');
  const consentKey = CONFIG.CONSENT_KEY;
  const gaMeasurementId = CONFIG.GA_MEASUREMENT_ID;
  const gaCookieDomain = CONFIG.GA_COOKIE_DOMAIN;
  let consent = null;
  let gaLoaded = false;

  function loadGoogleAnalytics() {
    if (gaLoaded || window['ga-disable-' + gaMeasurementId]) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = window.gtag || gtag;
    window.gtag('js', new Date());
    const host = window.location.hostname;
    const onSiteDomain = host === gaCookieDomain || host.endsWith('.' + gaCookieDomain);
    window.gtag('config', gaMeasurementId, {
      anonymize_ip: true,
      cookie_domain: onSiteDomain ? gaCookieDomain : 'none'
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaMeasurementId;
    document.head.appendChild(script);
  }

  function applyConsent(choice) {
    if (choice === 'accept') {
      window['ga-disable-' + gaMeasurementId] = false;
      loadGoogleAnalytics();
    } else if (choice === 'reject') {
      window['ga-disable-' + gaMeasurementId] = true;
    }

    document.querySelectorAll('[data-consent="analytics"]').forEach(function (el) {
      if (choice === 'accept') {
        if (el.dataset.src) { el.src = el.dataset.src; el.removeAttribute('data-src'); }
        if (el.dataset.href) { el.href = el.dataset.href; el.removeAttribute('data-href'); }
        if (el.type === 'text/plain') el.type = 'text/javascript';
      }
      el.hidden = choice !== 'accept';
    });
  }

  try { consent = localStorage.getItem(consentKey); } catch (e) { consent = null; }
  if (consent) applyConsent(consent);

  if (consentBanner) {
    if (!consent) {
      consentBanner.hidden = false;
      window.setTimeout(function () { consentBanner.classList.add('is-visible'); }, 50);
    }
    consentBanner.addEventListener('click', function (event) {
      const button = event.target.closest('[data-consent]');
      if (!button) return;
      const choice = button.dataset.consent;
      try { localStorage.setItem(consentKey, choice); } catch (e) {}
      applyConsent(choice);
      consentBanner.classList.remove('is-visible');
      window.setTimeout(function () { consentBanner.hidden = true; }, 250);
    });
  }
