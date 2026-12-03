#!/usr/bin/env node
/**
 * LeeOnTrack modular asset builder & minifier — zero dependencies (plain Node.js).
 * Bundles modular CSS (assets/css/src/*.css) and JS (assets/js/src/*.js) into
 * assets/css/styles.min.css and assets/js/main.min.js, minifies per-page CSS,
 * and updates cache-busting ?v= hashes across all HTML files.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const CSS_SRC_DIR = 'assets/css/src';
const CSS_OUT = 'assets/css/styles.min.css';
const PAGES_CSS_DIR = 'assets/css/pages';
const JS_SRC_DIR = 'assets/js/src';
const JS_OUT = 'assets/js/main.min.js';
const SKIP_DIRS = new Set(['.git', '.agents', 'node_modules', 'LeeOnTrack', 'tools', 'partials']);
const HASH_LENGTH = 10;

function skipString(src, i) {
  const quote = src[i];
  let j = i + 1;
  while (j < src.length && src[j] !== quote) j += src[j] === '\\' ? 2 : 1;
  return j + 1;
}

function minifyCss(src) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '"' || ch === "'") {
      const end = skipString(src, i);
      out += src.slice(i, end);
      i = end;
    } else if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
    } else if (/\s/.test(ch)) {
      while (i < src.length && /\s/.test(src[i])) i++;
      const prev = out[out.length - 1];
      const next = src[i];
      const noSpace = !prev || '{};,:>'.includes(prev) || (next && '{};,>'.includes(next));
      if (!noSpace) out += ' ';
    } else {
      out += ch;
      i++;
    }
  }
  return out.replace(/;}/g, '}').trim() + '\n';
}

function minifyJs(src) {
  let out = '';
  let i = 0;
  let lastSig = '';
  while (i < src.length) {
    const ch = src[i];
    const next = src[i + 1];
    if (ch === '"' || ch === "'" || ch === '`') {
      const end = skipString(src, i);
      out += src.slice(i, end);
      lastSig = ch;
      i = end;
    } else if (ch === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (ch === '/' && next === '*') {
      const end = src.indexOf('*/', i + 2);
      i = end === -1 ? src.length : end + 2;
    } else if (ch === '/' && (lastSig === '' || '(,=:[!&|?{};+-*%<>~^'.includes(lastSig))) {
      let j = i + 1;
      let inClass = false;
      while (j < src.length && (inClass || src[j] !== '/')) {
        if (src[j] === '\\') j++;
        else if (src[j] === '[') inClass = true;
        else if (src[j] === ']') inClass = false;
        j++;
      }
      j++;
      while (/[a-z]/i.test(src[j] || '')) j++;
      out += src.slice(i, j);
      lastSig = '/';
      i = j;
    } else {
      out += ch;
      if (!/\s/.test(ch)) lastSig = ch;
      i++;
    }
  }
  return out.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).join('\n') + '\n';
}

function contentHash(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, HASH_LENGTH);
}

function findHtml(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : findHtml(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

function concatDir(relDir, ext) {
  const fullDir = path.join(ROOT, relDir);
  return fs.readdirSync(fullDir)
    .filter((f) => f.endsWith(ext))
    .sort()
    .map((f) => fs.readFileSync(path.join(fullDir, f), 'utf8'))
    .join('\n');
}

function writeMin(srcText, outRel, minifier) {
  const min = minifier(srcText);
  fs.writeFileSync(path.join(ROOT, outRel), min, 'utf8');
  const pct = (100 - (min.length / srcText.length) * 100).toFixed(1);
  console.log(`${outRel}: ${(srcText.length / 1024).toFixed(1)} KB -> ${(min.length / 1024).toFixed(1)} KB (-${pct}%)`);
  return contentHash(min);
}

function buildPageCssModules() {
  const dir = path.join(ROOT, PAGES_CSS_DIR);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((n) => n.endsWith('.css') && !n.endsWith('.min.css'))
    .sort()
    .map((name) => {
      const base = name.slice(0, -4);
      const outRel = `${PAGES_CSS_DIR}/${base}.min.css`;
      const src = fs.readFileSync(path.join(dir, name), 'utf8');
      const hash = writeMin(src, outRel, minifyCss);
      const refRegex = new RegExp(`assets/css/pages/${base}(?:\\.min)?\\.css(?:\\?v=[0-9a-z]+)?`, 'g');
      return { refRegex, replacement: `${outRel}?v=${hash}` };
    });
}

function main() {
  const cssSrc = concatDir(CSS_SRC_DIR, '.css');
  const cssHash = writeMin(cssSrc, CSS_OUT, minifyCss);
  const jsSrc = `(function () {\n'use strict';\n${concatDir(JS_SRC_DIR, '.js')}\n})();\n`;
  const jsHash = writeMin(jsSrc, JS_OUT, minifyJs);
  const pageRules = buildPageCssModules();

  const rules = [
    { refRegex: /assets\/css\/styles(?:\.min)?\.css(?:\?v=[0-9a-z]+)?/g, replacement: `${CSS_OUT}?v=${cssHash}` },
    { refRegex: /assets\/js\/main(?:\.min)?\.js(?:\?v=[0-9a-z]+)?/g, replacement: `${JS_OUT}?v=${jsHash}` },
    ...pageRules
  ];

  let updated = 0;
  for (const file of findHtml(ROOT)) {
    const html = fs.readFileSync(file, 'utf8');
    const next = rules.reduce((acc, rule) => acc.replace(rule.refRegex, rule.replacement), html);
    if (next !== html) {
      fs.writeFileSync(file, next, 'utf8');
      updated++;
    }
  }
  console.log(`HTML references updated in ${updated} file(s) (css v=${cssHash}, js v=${jsHash}, page modules=${pageRules.length}).`);
}

if (require.main === module) main();
module.exports = { minifyCss, minifyJs };
