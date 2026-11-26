/* CashFlow — internaționalizare. Româna este limba sursă; celelalte limbi sunt dicționare cheie→text, încărcate la cerere.
   TR(text) traduce un text; TT`...` traduce un șablon cu valori ({0}, {1}...). Datele (D) și pagina statică se traduc la schimbarea limbii. */
window.CF_I18N = (() => {
  const LANGS = [['ro', 'Română', 'ro-RO'], ['en', 'English', 'en-GB'], ['it', 'Italiano', 'it-IT'], ['fr', 'Français', 'fr-FR'], ['de', 'Deutsch', 'de-DE'], ['es', 'Español', 'es-ES']];
  const state = { lang: 'ro', dict: null, locale: 'ro-RO' };
  const dicts = {};
  const norm = (s) => String(s).replace(/\s+/g, ' ').trim();

  const TR = (s) => { const d = state.dict; if (!d) return s; const v = d[s]; return typeof v === 'string' ? v : s; };
  const TT = (strs, ...vals) => {
    const d = state.dict;
    if (d) {
      let key = ''; strs.forEach((p, i) => { key += (i ? '{' + (i - 1) + '}' : '') + p; });
      const v = d[norm(key)];
      if (typeof v === 'string') return v.replace(/\{(\d+)\}/g, (_, i) => (vals[+i] ?? ''));
    }
    let out = ''; strs.forEach((p, i) => { out += (i ? vals[i - 1] : '') + p; }); return out;
  };

  /* ---------- date: frunzele traductibile din obiectul D ---------- */
  function dataLeaves(D) {
    const out = [];
    const add = (obj, key) => { if (obj && typeof obj[key] === 'string' && obj[key]) out.push([obj, key, obj[key]]); };
    const each = (arr, fn) => (arr || []).forEach(fn);
    Object.values(D.regions || {}).forEach(r => add(r, 'text'));
    ['traitLabels', 'catLabels', 'subLabels'].forEach(k => Object.keys(D[k] || {}).forEach(x => add(D[k], x)));
    each(D.groups, g => each(g.subs, s => add(s, 1)));
    each(D.cities, c => add(c, 'note'));
    each(D.ideas, i => { ['t', 'unit', 'comp', 'fb', 'perm', 'test', 'riskText'].forEach(k => add(i, k)); each(i.seg, (_, n) => add(i.seg, n)); each(i.why, w => add(w, 1)); });
    Object.values(D.permitSteps || {}).forEach(list => each(list, st => { add(st, 0); add(st, 1); add(st, 3); each(st[2], (_, n) => add(st[2], n)); }));
    Object.values(D.siteChecklist || {}).forEach(list => each(list, (_, n) => add(list, n)));
    Object.values(D.funding || {}).forEach(list => each(list, row => { add(row, 0); add(row, 1); add(row, 2); }));
    Object.values(D.roles || {}).forEach(list => each(list, row => add(row, 0)));
    if (D.salaryRef) { add(D.salaryRef, 'source'); add(D.salaryRef, 'nationalSource'); }
    if (window.CF_TPL) Object.values(window.CF_TPL.docs).forEach(d => add(d, 'title'));
    return out;
  }
  let leaves = null;
  function applyData() {
    if (!window.CF_DATA) return;
    if (!leaves) leaves = dataLeaves(window.CF_DATA);
    leaves.forEach(([o, k, orig]) => { o[k] = TR(orig); });
  }

  /* ---------- pagina statică ---------- */
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  let domItems = null;
  function collectDom() {
    const items = [];
    const walk = (n) => {
      if (n.nodeType === 3) { const t = n.nodeValue; const tr = t.trim(); if (tr) items.push({ n, orig: t, key: tr }); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'TEXTAREA'].includes(tag)) return;
      if (n.hasAttribute('data-i18n-skip') || n.id === 'report-result') return;
      ATTRS.forEach(a => { const v = n.getAttribute(a); if (v && v.trim()) items.push({ el: n, attr: a, orig: v, key: v.trim() }); });
      for (let c = n.firstChild; c; c = c.nextSibling) walk(c);
    };
    walk(document.body);
    const meta = document.querySelector('meta[name="description"]');
    if (meta) items.push({ el: meta, attr: 'content', orig: meta.getAttribute('content'), key: meta.getAttribute('content').trim() });
    items.push({ title: true, orig: document.title, key: document.title.trim() });
    return items;
  }
  function applyDom() {
    if (!domItems) domItems = collectDom();
    domItems.forEach(it => {
      const tr = TR(it.key);
      if (it.title) { document.title = tr; return; }
      if (it.attr) { it.el.setAttribute(it.attr, it.orig.replace(it.key, tr)); return; }
      if (it.n.parentNode) it.n.nodeValue = it.orig.replace(it.key, tr);
    });
  }

  /* ---------- limbi ---------- */
  function loadDict(code) {
    if (dicts[code]) return Promise.resolve(dicts[code]);
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = `lang/${code}.js`; s.async = true;
      s.onload = () => (window.CF_LANG && window.CF_LANG[code] ? (dicts[code] = window.CF_LANG[code], res(dicts[code])) : rej(new Error('dict')));
      s.onerror = () => rej(new Error('load'));
      document.head.appendChild(s);
    });
  }
  function useDict(code, dict) {
    const info = LANGS.find(l => l[0] === code) || LANGS[0];
    state.lang = info[0]; state.locale = info[2]; state.dict = dict;
    document.documentElement.lang = info[0];
    applyData();
    if (typeof document !== 'undefined' && document.body) applyDom();
    document.dispatchEvent(new CustomEvent('cf-lang', { detail: { lang: info[0] } }));
  }
  async function setLang(code, remember = true) {
    const known = LANGS.some(l => l[0] === code) ? code : 'ro';
    let dict = null;
    try { dict = await loadDict(known); } catch (_) { useDict('ro', null); return false; }
    useDict(known, dict);
    if (remember) { try { localStorage.setItem('cf-lang', known); } catch (_) { /* fără stocare */ } }
    return true;
  }
  function detect() {
    let saved = null; try { saved = localStorage.getItem('cf-lang'); } catch (_) { /* fără stocare */ }
    if (saved && LANGS.some(l => l[0] === saved)) return saved;
    const nav = ((navigator.languages && navigator.languages[0]) || navigator.language || 'ro').slice(0, 2).toLowerCase();
    return LANGS.some(l => l[0] === nav) ? nav : 'ro';
  }
  const NAMES = { ro: 'română', en: 'engleză', it: 'italiană', fr: 'franceză', de: 'germană', es: 'spaniolă' };
  function savedLang() { try { const v = localStorage.getItem('cf-lang'); return v && LANGS.some(l => l[0] === v) ? v : null; } catch (_) { return null; } }
  function init() {
    const sel = document.getElementById('lang-select');
    const gate = document.getElementById('lang-gate');
    const start = detect();
    if (gate) {
      gate.hidden = !!savedLang();
      const sugg = gate.querySelector(`[data-lang="${start}"]`); if (sugg) sugg.classList.add('suggested');
      gate.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', async () => {
        await setLang(b.dataset.lang); if (sel) sel.value = state.lang; gate.classList.add('leaving'); document.body.classList.remove('gate-open'); document.body.classList.add('atm-reveal'); setTimeout(() => { gate.hidden = true; gate.classList.remove('leaving'); }, 650); setTimeout(() => document.body.classList.remove('atm-reveal'), 3200);
      }));
      if (!gate.hidden) document.body.classList.add('gate-open');
    }
    if (sel) {
      sel.innerHTML = LANGS.map(l => `<option value="${l[0]}">${l[1]}</option>`).join('');
      sel.value = start;
      sel.addEventListener('change', () => setLang(sel.value));
    }
    setLang(start, false);
  }

  return { LANGS, state, TR, TT, norm, setLang, useDict, init, dataLeaves, collectDom, applyData, applyDom, get locale() { return state.locale; }, langName: () => NAMES[state.lang] || 'română' };
})();
window.TR = window.CF_I18N.TR;
window.TT = window.CF_I18N.TT;
