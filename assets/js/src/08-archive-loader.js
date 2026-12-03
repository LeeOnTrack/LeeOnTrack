  /* 8. LAZY ARCHIVE LOADER (SEASON 1 & 2 ON RACE-INFO.HTML) */
  const archiveScripts = {};

  function loadArchiveScript(season) {
    if (window.LOT_ARCHIVES && window.LOT_ARCHIVES[season]) {
      return Promise.resolve(window.LOT_ARCHIVES[season]);
    }
    if (!archiveScripts[season]) {
      archiveScripts[season] = new Promise(function (resolve, reject) {
        const s = document.createElement('script');
        s.src = 'assets/data/' + season + '-archive.js';
        s.onload = function () {
          resolve((window.LOT_ARCHIVES && window.LOT_ARCHIVES[season]) || null);
        };
        s.onerror = function () { reject(new Error('Archive load failed')); };
        document.head.appendChild(s);
      });
    }
    return archiveScripts[season];
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function renderArchiveCell(cell) {
    if (cell.pos !== undefined) {
      const td = el('td', 'standings__cell--pos');
      const cls = cell.tier ? 'race-night__pos race-night__pos--' + cell.tier : 'race-night__pos';
      td.appendChild(el('span', cls, cell.pos));
      return td;
    }
    if (cell.driver !== undefined) {
      const th = document.createElement('th');
      th.setAttribute('scope', 'row');
      const wrap = el('span', 'standings__driver');
      if (cell.dot) wrap.appendChild(el('span', 'standings__dot standings__dot--' + cell.dot));
      if (cell.sub) {
        const inner = el('span', '', cell.driver);
        inner.appendChild(el('span', 'standings__sub', cell.sub));
        wrap.appendChild(inner);
      } else {
        wrap.appendChild(document.createTextNode(cell.driver));
      }
      th.appendChild(wrap);
      return th;
    }
    const td = el('td', cell.cls || '');
    if (cell.fl || cell.sub) {
      const inner = document.createElement('span');
      inner.appendChild(cell.fl ? el('span', 'standings__fl', cell.text) : document.createTextNode(cell.text));
      if (cell.sub) inner.appendChild(el('span', 'standings__sub', cell.sub));
      td.appendChild(inner);
    } else {
      td.textContent = cell.text;
    }
    return td;
  }

  function renderArchiveBlock(container, entry) {
    const frag = document.createDocumentFragment();
    if (entry.meta) frag.appendChild(el('p', 'race-night__meta', entry.meta));

    entry.tables.forEach(function (tbl) {
      const card = el('div', tbl.gold ? 'results-table-container results-table-container--gold' : 'results-table-container');
      const header = el('div', 'results-table-container__header');
      header.appendChild(el('h3', 'results-heading', tbl.heading));
      if (tbl.badge) header.appendChild(el('span', 'results-table-container__meta', tbl.badge));
      card.appendChild(header);

      const scrollWrap = el('div', 'standings');
      scrollWrap.setAttribute('tabindex', '0');
      scrollWrap.setAttribute('role', 'region');
      scrollWrap.setAttribute('aria-label', tbl.caption || tbl.heading);

      const table = el('table', 'standings__table ' + (tbl.variant || 'standings__table--results'));
      table.appendChild(el('caption', 'sr-only', tbl.caption || tbl.heading));

      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');
      tbl.columns.forEach(function (col) {
        const th = el('th', col.cls || '', col.label);
        th.setAttribute('scope', 'col');
        headRow.appendChild(th);
      });
      thead.appendChild(headRow);
      table.appendChild(thead);

      const tbody = document.createElement('tbody');
      tbl.rows.forEach(function (row) {
        const tr = document.createElement('tr');
        row.forEach(function (cell) { tr.appendChild(renderArchiveCell(cell)); });
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      scrollWrap.appendChild(table);
      card.appendChild(scrollWrap);
      frag.appendChild(card);
    });
    container.replaceChildren(frag);
  }

  function hydrateArchiveDetails(detailsEl) {
    if (!detailsEl || detailsEl.dataset.archiveLoaded === 'true') return;
    const season = detailsEl.dataset.archiveSeason;
    const key = detailsEl.dataset.archiveKey;
    const target = detailsEl.querySelector('[data-archive-target]');
    if (!season || !key || !target) return;
    detailsEl.dataset.archiveLoaded = 'loading';
    loadArchiveScript(season).then(function (data) {
      if (data && data[key]) {
        renderArchiveBlock(target, data[key]);
        detailsEl.dataset.archiveLoaded = 'true';
      }
    }).catch(function () {
      detailsEl.dataset.archiveLoaded = '';
    });
  }

  document.querySelectorAll('details[data-archive-season]').forEach(function (detailsEl) {
    detailsEl.addEventListener('toggle', function () {
      if (detailsEl.open) hydrateArchiveDetails(detailsEl);
    });
    if (detailsEl.open) hydrateArchiveDetails(detailsEl);
  });
