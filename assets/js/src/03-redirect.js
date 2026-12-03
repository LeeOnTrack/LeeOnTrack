  /* 3. REDIRECT STUBS & DEFERRED STYLESHEETS */
  const redirectTarget = document.documentElement.getAttribute('data-redirect-url');
  if (redirectTarget) {
    const preserveHash = document.documentElement.getAttribute('data-preserve-hash') === 'true';
    const defaultHash = document.documentElement.getAttribute('data-default-hash') || '';
    const currentHash = window.location.hash && window.location.hash.startsWith('#')
      ? window.location.hash
      : '';
    const hashSuffix = preserveHash ? (currentHash || defaultHash) : '';
    window.location.replace(redirectTarget + hashSuffix);
  } else {
    document.querySelectorAll('link[data-defer-css]').forEach(function (link) {
      link.media = 'all';
    });
  }
