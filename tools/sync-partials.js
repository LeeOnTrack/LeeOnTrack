#!/usr/bin/env node
/**
 * Syncs shared HTML partials (header, footer, consent banner, announcement modal,
 * and per-page minimal SVG symbol sprite) into site HTML files while preserving EOL.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PARTIALS_DIR = path.join(ROOT, 'partials');

const PAGE_VARS = {
  'index.html': {
    SKIP_HREF: '#home',
    LOGO_HREF: '#home',
    HOME_PREFIX: '',
    GALLERY_HREF: '#gallery',
    RACE_HREF: '#race-night',
    CURR_GALLERY: '',
    CURR_JOIN: '',
    CURR_RACE: '',
    CURR_PARTNERS: '',
    CURR_MSG: ''
  },
  'application.html': { CURR_JOIN: ' aria-current="page"' },
  'gallery.html': { SKIP_HREF: '#main-content', CURR_GALLERY: ' aria-current="page"' },
  'message-board.html': { SKIP_HREF: '#main-content', CURR_MSG: ' aria-current="page"' },
  'partners.html': { CURR_PARTNERS: ' aria-current="page"' },
  'race-info.html': { CURR_RACE: ' aria-current="page"' },
  'policy-acknowledgement.html': {},
  'privacy.html': {},
  'terms.html': {},
  'thank-you.html': {}
};

const SPRITE_TARGETS = [
  ...Object.keys(PAGE_VARS),
  '404.html',
  'links/index.html'
];

const JS_DYNAMIC_ICONS = ['triangle-exclamation', 'circle-exclamation', 'spinner', 'paper-plane', 'check'];

function readPartial(name) {
  return fs.readFileSync(path.join(PARTIALS_DIR, name), 'utf8').replace(/\r?\n$/, '');
}

function parseSymbols(spriteSvg) {
  const symbols = new Map();
  for (const m of spriteSvg.matchAll(/<symbol id="icon-([a-z0-9-]+)"[\s\S]*?<\/symbol>/g)) {
    symbols.set(m[1], m[0]);
  }
  return symbols;
}

function renderTemplate(template, pageName) {
  const defaults = {
    SKIP_HREF: '#main',
    LOGO_HREF: 'index.html',
    HOME_PREFIX: 'index.html',
    GALLERY_HREF: 'gallery.html',
    RACE_HREF: 'race-info.html',
    CURR_GALLERY: '',
    CURR_JOIN: '',
    CURR_RACE: '',
    CURR_PARTNERS: '',
    CURR_MSG: ''
  };
  const vars = { ...defaults, ...(PAGE_VARS[pageName] || {}) };
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, k) => vars[k] !== undefined ? vars[k] : '');
}

function replaceBlock(html, key, replacement) {
  const re = new RegExp(`<!-- PARTIAL:${key}:start -->[\\s\\S]*?<!-- PARTIAL:${key}:end -->`, 'g');
  return html.replace(re, `<!-- PARTIAL:${key}:start -->\n${replacement}\n<!-- PARTIAL:${key}:end -->`);
}

function buildPageSprite(html, symbolMap) {
  const withoutSprite = html.replace(/<!-- PARTIAL:svg-sprite:start -->[\s\S]*?<!-- PARTIAL:svg-sprite:end -->/, '');
  const used = new Set();
  for (const m of withoutSprite.matchAll(/#icon-([a-z0-9-]+)/g)) {
    used.add(m[1]);
  }
  if (/id="applicationForm"|id="policyAckForm"|class="discount-copy-btn"/.test(withoutSprite)) {
    JS_DYNAMIC_ICONS.forEach((n) => used.add(n));
  }
  const defs = [...used].sort().map((n) => symbolMap.get(n)).filter(Boolean);
  return `<svg xmlns="http://www.w3.org/2000/svg" class="svg-sprite" aria-hidden="true">\n  ${defs.join('\n  ')}\n</svg>`;
}

function syncAll() {
  const headerTpl = readPartial('header.html');
  const footerTpl = readPartial('footer.html');
  const consentTpl = readPartial('consent-banner.html');
  const modalTpl = readPartial('announcement-modal.html');
  const symbolMap = parseSymbols(readPartial('icons.svg'));

  let count = 0;
  for (const rel of SPRITE_TARGETS) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const orig = fs.readFileSync(full, 'utf8');
    let next = orig;
    if (PAGE_VARS[rel]) {
      next = replaceBlock(next, 'header', renderTemplate(headerTpl, rel));
      next = replaceBlock(next, 'footer', renderTemplate(footerTpl, rel));
      next = replaceBlock(next, 'consent-banner', consentTpl);
      if (rel !== 'message-board.html') {
        next = replaceBlock(next, 'announcement-modal', modalTpl);
      }
    }
    const spriteMarkup = buildPageSprite(next, symbolMap);
    next = replaceBlock(next, 'svg-sprite', spriteMarkup);
    const normalized = next.replace(/\r?\n/g, orig.includes('\r\n') ? '\r\n' : '\n');
    if (normalized !== orig) {
      fs.writeFileSync(full, normalized, 'utf8');
      count++;
    }
  }
  console.log(`[sync-partials] Synchronized partials across ${count} HTML file(s).`);
}

if (require.main === module) syncAll();
module.exports = { syncAll };
