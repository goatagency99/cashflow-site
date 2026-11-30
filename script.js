(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const D = window.CF_DATA;
  const CCS = window.CF_COUNTRIES;
  let COUNTRY = 'RO';
  const isRO = () => COUNTRY === 'RO';
  const CY = () => CCS.C[COUNTRY];
  const curK = () => (CY().k || 1);
  const form = $('#profile-form');
  const packageSelect = $('#package-select');
  const result = $('#report-result');
  const reportSection = $('#report');
  const prices = { starter: 89, pro: 149, elite: 349 };
  const packageNames = () => ({ starter: 'Starter · Business Idea Report', pro: 'Pro · Business Blueprint', elite: 'Elite · Premium Business Strategy' });

  $('#year').textContent = new Date().getFullYear();
  // The live reference artwork is used for the preview. Save it locally before replacing the original site.
  const artworkProbe = new Image();
  artworkProbe.onload = () => { const art = $('.hero-art'); if (art) art.classList.add('uses-real-art'); };
  artworkProbe.src = 'hand.jpg';
  const menuButton = $('.menu-toggle');
  const nav = $('.nav-links');
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false');
  }));

  $$('.choose-plan').forEach(link => link.addEventListener('click', () => {
    packageSelect.value = link.dataset.choose;
  }));

  // Secțiunea „afacere existentă” (doar Elite): CUI + nume.
  const bizBlock = $('#biz-block'), bizCui = $('#biz-cui'), bizName = $('#biz-name'), bizHint = $('#biz-cui-hint');
  const cuiDigits = (v) => String(v || '').toUpperCase().replace(/^RO/, '').replace(/\D/g, '');
  const cuiValid = (v) => {
    const d = cuiDigits(v); if (d.length < 2 || d.length > 10) return false;
    const key = [7, 5, 3, 2, 1, 7, 5, 3, 2], body = d.slice(0, -1).padStart(9, '0');
    let sum = 0; for (let i = 0; i < 9; i++) sum += Number(body[i]) * key[i];
    let c = (sum * 10) % 11; if (c === 10) c = 0; return c === Number(d.slice(-1));
  };
  function syncBiz() {
    const on = packageSelect.value === 'elite' && isRO(); bizBlock.hidden = !on;
    if (!on) { bizCui.setCustomValidity(''); return; }
    const v = bizCui.value.trim();
    if (!v) { bizCui.setCustomValidity(''); bizHint.textContent = ''; }
    else if (!cuiValid(v)) { const m = TR('CUI invalid. Verifică cifrele (ex. RO12345678).'); bizCui.setCustomValidity(m); bizHint.textContent = m; }
    else { bizCui.setCustomValidity(''); bizHint.textContent = TR('CUI valid.'); }
    bizName.setCustomValidity(v && !bizName.value.trim() ? TR('Completează și numele afacerii.') : '');
  }
  packageSelect.addEventListener('change', syncBiz);
  $$('.choose-plan').forEach(l => l.addEventListener('click', () => setTimeout(syncBiz, 0)));
  bizCui.addEventListener('input', syncBiz); bizName.addEventListener('input', syncBiz);
  syncBiz();
  { const setMonths = () => { const out = [], d = new Date(); for (let k = 6; k >= 1; k--) out.push(new Date(d.getFullYear(), d.getMonth() - k, 1).toLocaleDateString((window.CF_I18N && CF_I18N.locale) || 'ro-RO', { month: 'short', year: '2-digit' })); $$('#biz-months b').forEach((b, i) => { b.setAttribute('data-i18n-skip', ''); b.textContent = out[i]; }); }; setMonths(); document.addEventListener('cf-lang', setMonths); }
  $$('.price-card').forEach(card => card.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    $$('.price-card').forEach(x => x.classList.remove('selected'));
    card.classList.add('selected');
  }));

  /* ---------- utilitare ---------- */
  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  }
  const e = escapeHtml;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\btg\b/g, 'targu').replace(/\br\b/g, 'ramnicu').replace(/[^a-z0-9]+/g, ' ').trim();
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const roundTo = (n, step) => Math.round(n / step) * step;
  const ron = (n) => Math.round(n).toLocaleString(CF_I18N.locale);
  const langNow = () => (window.CF_I18N && CF_I18N.state && CF_I18N.state.lang) || 'ro';
  const Lx = (o) => (o && typeof o === 'object') ? (o[langNow()] || o.en || o.ro || '') : (o || '');
  const roundD = (v) => isRO() ? (v >= 5000 ? roundTo(v, 100) : roundTo(v, 50)) : (v >= 5000 ? roundTo(v, 100) : v >= 500 ? roundTo(v, 50) : v >= 100 ? roundTo(v, 10) : Math.round(v));
  const eur = (num) => (langNow() === 'en' ? '€' + num : num + '\u00a0€');
  // moneyD: valoare deja în moneda afișată; money: valoare internă (bază România, în lei) convertită în moneda țării
  const moneyD = (v) => isRO() ? ron(roundD(v)) + TR(' lei') : eur(ron(roundD(v)));
  const money = (n) => moneyD(n * curK());
  const rangeD = (a, b) => isRO() ? TT`${ron(roundD(a))}–${ron(roundD(b))} lei` : (langNow() === 'en' ? '€' + ron(roundD(a)) + '–' + ron(roundD(b)) : ron(roundD(a)) + '–' + ron(roundD(b)) + '\u00a0€');
  const range = (a, b) => rangeD(a * curK(), b * curK());
  const curSep = () => isRO() ? TR(' lei') : ' €';
  const cv = (n) => n * curK();
  /* idei specifice țării: D.ideas + CF_COUNTRY_IDEAS pentru țara curentă, localizate per limbă (cache) */
  const _ciCache = {};
  const IDEAS = () => {
    if (COUNTRY === 'RO' || !window.CF_COUNTRY_IDEAS) return D.ideas;
    const lg = langNow(), key = COUNTRY + '|' + lg;
    if (!_ciCache[key]) {
      const extra = window.CF_COUNTRY_IDEAS.filter(x => x.cc === COUNTRY).map(x => {
        const L = x.L[lg] || x.L.en || x.L.ro;
        const [t, unit, seg, comp, why, perm, test, riskText] = L;
        const best = Object.keys(x.aff).sort((a, b) => x.aff[b] - x.aff[a])[0] || 'tour';
        return Object.assign({}, x, { t, unit, seg: seg.split('|'), comp, why: [[best, why]], fb: why, perm, test, riskText });
      });
      _ciCache[key] = D.ideas.concat(extra);
    }
    return _ciCache[key];
  };
  const fill = (text, city) => text.replace(/\{c\}/g, city);
  const pick = (arr, i) => arr[Math.min(i, arr.length - 1)];

  /* ---------- formular: județe și orașe ---------- */
  const countySelect = $('select[name="county"]');
  const cityInput = $('input[name="city"]');
  const cityList = $('#city-list');
  const cityHint = $('#city-hint');
  const industrySelect = $('select[name="industry"]');
  const buildIndustrySelect = () => { const v = industrySelect.value; industrySelect.innerHTML = TR('<option value="" selected>Deschis la sugestii</option>') + D.groups.map(g => TT`<optgroup label="${e(D.catLabels[g.cat])}"><option value="cat:${g.cat}">Orice proiect din domeniu</option>${g.subs.map(([k, l]) => `<option value="sub:${k}">${e(l)}</option>`).join('')}</optgroup>`).join(''); industrySelect.value = v; };
  buildIndustrySelect();
  const countyNames = Object.keys(D.counties).sort((a, b) => a.localeCompare(b, 'ro'));
  /* ---------- țări (România + Italia, Franța, Germania, Spania) ---------- */
  const CTRY = {}, geoLoading = {};
  const regionText = (tags) => { const t = tags.map(x => Lx(CCS.TAGS[x])); return TT`Regiune cu ${t[0]}, ${t[1]} și ${t[2]}.`; };
  function buildCountryData(cc) {
    const g = window.CF_GEO[cc];
    const regions = {};
    g.regions.forEach(([name, pp, tags]) => { const tg = tags.split(','); regions[name] = { pp, tags: tg, get text() { return regionText(tg); } }; });
    const cities = g.cities.map(([name, ri, pop, tr, pp]) => ({ name, county: g.regions[ri][0], pop, traits: tr ? tr.split(',') : [], pp, note: '' }));
    CTRY[cc] = { regions, cities, names: Object.keys(regions).sort((a, b) => a.localeCompare(b, CF_I18N.locale)) };
  }
  function ensureCountry(cc) {
    if (cc === 'RO' || CTRY[cc]) return Promise.resolve();
    if (window.CF_GEO && window.CF_GEO[cc]) { buildCountryData(cc); return Promise.resolve(); }
    if (geoLoading[cc]) return geoLoading[cc];
    geoLoading[cc] = new Promise((res, rej) => {
      const sc = document.createElement('script'); sc.src = CCS.C[cc].geo;
      sc.onload = () => { try { buildCountryData(cc); res(); } catch (err) { delete geoLoading[cc]; rej(err); } };
      sc.onerror = () => { delete geoLoading[cc]; rej(new Error('geo')); };
      document.head.appendChild(sc);
    });
    return geoLoading[cc];
  }
  const citiesNow = () => isRO() ? D.cities : ((CTRY[COUNTRY] && CTRY[COUNTRY].cities) || []);
  const regionNamesNow = () => isRO() ? countyNames : ((CTRY[COUNTRY] && CTRY[COUNTRY].names) || []);
  const buildCountySelect = () => {
    const v = countySelect.value;
    const ph = isRO() ? TR('<option value="" disabled selected>Alege județul</option>') : `<option value="" disabled selected>${e(Lx(CY().regionPh))}</option>`;
    const names = regionNamesNow();
    countySelect.innerHTML = ph + names.map(n => `<option value="${e(n)}">${e(n)}</option>`).join('');
    if (v && names.includes(v)) countySelect.value = v; else countySelect.selectedIndex = 0;
  };
  buildCountySelect();

  const refreshCityList = () => {
    const county = countySelect.value;
    const items = citiesNow().filter(c => !county || c.county === county).sort((a, b) => a.name.localeCompare(b.name, isRO() ? 'ro' : CF_I18N.locale));
    cityList.innerHTML = items.map(c => `<option value="${e(c.name)}"></option>`).join('');
  };
  const refreshCityHint = () => {
    const value = cityInput.value.trim();
    if (!value) { cityHint.textContent = ''; cityHint.className = 'field-hint'; return; }
    const hit = findCity(value, countySelect.value);
    if (hit.city) {
      cityHint.textContent = TT`Profil local disponibil: ${hit.city.name}, ${hit.city.county}`;
      cityHint.className = 'field-hint ok';
    } else {
      cityHint.textContent = isRO() ? TR('Localitate fără profil dedicat. Analiza folosește profilul regiunii și ipoteze pentru localități mici.') : Lx(CY().hintSmall);
      cityHint.className = 'field-hint warn';
    }
  };
  countySelect.addEventListener('change', () => { refreshCityList(); refreshCityHint(); });
  cityInput.addEventListener('input', refreshCityHint);
  refreshCityList();

  /* ---------- selectorul de țară și moneda formularului ---------- */
  const countrySelect = $('#country-select'), budgetSelect = $('select[name="budget"]');
  const regionLabelEl = $('#region-label'), goalLabelEl = $('#goal-label');
  const buildCountrySelect = () => {
    const v = COUNTRY;
    countrySelect.innerHTML = CCS.list.map(cc => `<option value="${cc}">${e(Lx(CCS.nameLabels[cc]))}</option>`).join('');
    countrySelect.value = v;
  };
  const buildBudgetSelect = () => {
    const v = budgetSelect.value;
    const opts = isRO()
      ? Object.keys(budgetMap).map(k => [k, TR(k.charAt(0).toUpperCase() + k.slice(1))])
      : CCS.BUDGET_EUR.map(m => [m.v, eurLabel(m)]);
    budgetSelect.innerHTML = `<option value="" disabled selected>${e(TR('Alege bugetul'))}</option>` + opts.map(([val, lab]) => `<option value="${e(val)}">${e(lab)}</option>`).join('');
    if (v && opts.some(o => o[0] === v)) budgetSelect.value = v; else budgetSelect.selectedIndex = 0;
  };
  const syncCountryLabels = () => {
    regionLabelEl.textContent = isRO() ? TR('Județ') : Lx(CY().regionLabel);
    const g = TR('Obiectiv financiar lunar (lei)');
    goalLabelEl.textContent = isRO() ? g : g.replace(/\((?:lei|RON)\)/i, '(€)');
    cityInput.placeholder = isRO() ? TR('ex. Cluj-Napoca') : CY().cityPh;
    syncBiz();
  };
  async function applyCountry(cc, reset) {
    if (cc !== 'RO') { try { await ensureCountry(cc); } catch (_) { cc = 'RO'; } }
    COUNTRY = cc;
    if (reset) { cityInput.value = ''; countySelect.selectedIndex = 0; budgetSelect.selectedIndex = 0; }
    buildCountrySelect(); buildCountySelect(); refreshCityList(); refreshCityHint(); buildBudgetSelect(); syncCountryLabels();
  }
  countrySelect.addEventListener('change', () => applyCountry(countrySelect.value, true));

  /* ---------- context local ---------- */
  function findCity(cityRaw, county) {
    const q = norm(cityRaw);
    if (!q) return { city: null, mismatch: false };
    const aliases = { 'cluj': 'cluj napoca', 'napoca': 'cluj napoca', 'turnu severin': 'drobeta turnu severin', 'severin': 'drobeta turnu severin', 'valcea': 'ramnicu valcea', 'neamt': 'piatra neamt', 'bucuresti sector': 'bucuresti', 'sf gheorghe': 'sfantu gheorghe' };
    const xAl = { 'milan': 'milano', 'turin': 'torino', 'naples': 'napoli', 'florence': 'firenze', 'rome': 'roma', 'venice': 'venezia', 'genoa': 'genova', 'munich': 'munchen', 'muenchen': 'munchen', 'cologne': 'koln', 'koeln': 'koln', 'nuremberg': 'nurnberg', 'nuernberg': 'nurnberg', 'hanover': 'hannover', 'duesseldorf': 'dusseldorf', 'frankfurt': 'frankfurt am main', 'freiburg': 'freiburg im breisgau', 'seville': 'sevilla', 'saragossa': 'zaragoza', 'vitoria': 'vitoria gasteiz', 'san sebastian': 'san sebastian', 'marseilles': 'marseille', 'lyons': 'lyon', 'florenz': 'firenze', 'mailand': 'milano', 'rom': 'roma', 'venedig': 'venezia', 'neapel': 'napoli', 'turin ': 'torino' };
    const qq = isRO() ? (aliases[q] || (q.startsWith('bucuresti') ? 'bucuresti' : q)) : (xAl[q] || q);
    const matches = citiesNow().filter(c => { const n = norm(c.name); return n === qq || (qq.length >= 4 && n.startsWith(qq)); });
    matches.sort((a, b) => (norm(a.name) === qq ? 0 : 1) - (norm(b.name) === qq ? 0 : 1) || a.name.length - b.name.length);
    if (!matches.length) return { city: null, mismatch: false };
    const inCounty = matches.find(c => c.county === county);
    if (inCounty) return { city: inCounty, mismatch: false };
    return { city: matches[0], mismatch: !!county };
  }

  const tiers = () => [
    { min: 1000, key: TR('metropolă'), label: TR('metropolă'), comp: 3, cost: 1.2 },
    { min: 200, key: 'mare', label: TR('oraș mare'), comp: 2, cost: 1.08 },
    { min: 100, key: 'medie-mare', label: TR('oraș de dimensiune medie-mare'), comp: 1.5, cost: 1 },
    { min: 50, key: 'mediu', label: TR('oraș mediu'), comp: 1, cost: 0.92 },
    { min: 0, key: 'mic', label: TR('oraș mic'), comp: 0, cost: 0.85 }
  ];
  const ppLabels = () => [TR('sub media națională'), TR('apropiată de media națională'), TR('peste media națională'), TR('ridicată în context național')];
  const ppMul = [0.85, 0.95, 1.05, 1.15];

  function buildContext(profile) {
    const { city, mismatch } = findCity(profile.city, profile.county);
    const county = profile.county;
    const G = isRO() ? null : CTRY[COUNTRY];
    const regionKey = isRO() ? (D.counties[city ? city.county : county] || 'Centru') : (city ? city.county : county);
    const region = isRO() ? D.regions[regionKey] : (G.regions[regionKey] || { pp: 1, text: '' });
    const pop = city ? city.pop : 40;
    const tier = tiers().find(t => pop >= t.min);
    const pp = city ? (city.pp ?? region.pp) : Math.max(0, region.pp - 1);
    const name = city ? city.name : profile.city.trim().replace(/\s+/g, ' ').replace(/^./, c => c.toUpperCase());
    return {
      name, county: city ? city.county : county, countyInput: county, mismatch, profiled: !!city,
      regionKey, regionText: region.text, pop, popKnown: !!city, tier, pp,
      traits: city ? city.traits : [], note: city ? city.note : '',
      costMul: tier.cost, priceMul: ppMul[pp]
    };
  }

  const popText = (ctx) => {
    if (!ctx.popKnown) return TR('necunoscută (se presupune sub 50 de mii de locuitori)');
    if (ctx.pop >= 1000) return TT`aprox. ${(ctx.pop / 1000).toFixed(1).replace('.', ',')} milioane de locuitori`;
    return TT`aprox. ${ron(ctx.pop < 20 ? Math.max(1, Math.round(ctx.pop)) : roundTo(ctx.pop, 5))} ${ctx.pop < 2 ? 'mie' : 'mii'} de locuitori`;
  };

  /* ---------- profilul utilizatorului ---------- */
  const budgetRange = (v) => {
    if (budgetMap[v]) return budgetMap[v];
    const m = CCS.BUDGET_EUR.find(x => x.v === v);
    return m ? [m.lo / curK(), m.hi / curK()] : null;
  };
  const eurLabel = (m) => {
    const nf = (n) => n.toLocaleString(CF_I18N.locale), en = langNow() === 'en';
    if (m.lo === 0) return CCS.S('Sub {0} €', 'Under €{0}', 'Sotto {0} €', 'Moins de {0} €', 'Unter {0} €', 'Menos de {0} €')[langNow()].replace('{0}', nf(m.hi));
    if (m.hi >= 5000000) return CCS.S('Peste {0} €', 'Over €{0}', 'Oltre {0} €', 'Plus de {0} €', 'Über {0} €', 'Más de {0} €')[langNow()].replace('{0}', nf(m.lo));
    return en ? '€' + nf(m.lo) + '–€' + nf(m.hi) : nf(m.lo) + '–' + nf(m.hi) + ' €';
  };
  const BL = (b) => { const m = CCS.BUDGET_EUR.find(x => x.v === b); return m ? eurLabel(m) : TR(b); };
  const budgetMap = { 'sub 3.000 lei': [0, 3000], '3.000–10.000 lei': [3000, 10000], '10.000–30.000 lei': [10000, 30000], '30.000–100.000 lei': [30000, 100000], '100.000–500.000 lei': [100000, 500000], '500.000–2.000.000 lei': [500000, 2000000], 'peste 2.000.000 lei': [2000000, 20000000] };
  const hoursMap = { 'Sub 5 ore': 4, '5–10 ore': 8, '10–20 ore': 15, 'Peste 20 de ore': 25, 'Full-time': 40 };
  function parseProfile(raw) {
    const exp = raw.experience || '';
    const risk = raw.risk || '';
    const work = raw.workstyle || '';
    return {
      raw,
      budget: budgetRange(raw.budget) || [0, 3000],
      hours: hoursMap[raw.hours] || 15, hoursKnown: !!hoursMap[raw.hours],
      skill: exp.startsWith('Începător') ? 0 : exp.startsWith('Am experiență') ? 1 : exp ? 2 : 1,
      risk: risk.startsWith('Scăzută') ? 0 : risk.startsWith('Moderată') ? 1 : risk.startsWith('Ridicată') ? 2 : 1,
      work: work.startsWith('Online') ? 'online' : work.startsWith('La locație') ? 'fizic' : work.startsWith('Hibrid') ? 'hibrid' : null,
      pref: (() => { const m = /^(cat|sub):(.+)$/.exec(raw.industry || ''); if (!m) return null; const subCat = m[1] === 'sub' ? (D.groups.find(g => g.subs.some(([k]) => k === m[2])) || {}).cat : null; return { type: m[1], key: m[2], subCat }; })(),
      goal: Math.max(0, Number(raw.goal || 0)) / curK()
    };
  }

  buildCountrySelect(); buildBudgetSelect(); syncCountryLabels();

  /* ---------- scorare ---------- */
  function scoreIdea(idea, ctx, p) {
    const tw = ctx.traits.reduce((s, t) => s + (idea.aff[t] || 0), 0);
    let local = 25 + 65 * (1 - Math.exp(-tw / 4));
    if (idea.minPop > 0 && ctx.pop < idea.minPop) local -= (1 - ctx.pop / idea.minPop) * 35;
    if (tw === 0 && idea.mode !== 'online') local -= 8;
    local -= ctx.tier.comp * idea.sat * 4;
    local += (ctx.pp - 1) * 3;
    local = clamp(local, 5, 100);

    const lo = idea.cap[0] * ctx.costMul, hi = idea.cap[1] * ctx.costMul, bl = p.budget[0], bh = p.budget[1];
    let capital;
    if (lo > bh * 1.05) capital = 0;
    else if (hi <= bh) { const ratio = bl > 0 ? bl / hi : 0; capital = ratio <= 3 ? 100 : ratio <= 10 ? 80 : 45; }
    else capital = 35 + 55 * clamp((bh - lo) / (hi - lo), 0, 1);

    let time = p.hours >= idea.hrs ? 100 : 40 + 60 * (p.hours / idea.hrs);
    { const load = economics(idea, ctx, p).realist.load; if (load > 1) time = Math.max(10, time - Math.min(40, (load - 1) * 50 * (p.goal > 0 ? 1 : 0.5))); }

    const expScore = p.skill >= idea.skill ? 100 : 100 - 45 * (idea.skill - p.skill);
    const riskScore = p.risk >= idea.risk ? 100 : 100 - 35 * (idea.risk - p.risk);
    const workScore = !p.work ? 90 : (idea.mode === p.work ? 100 : (idea.mode === 'hibrid' || p.work === 'hibrid' ? 85 : 50));
    const profile = 0.4 * expScore + 0.3 * riskScore + 0.3 * workScore;

    const total = 0.35 * local + 0.25 * capital + 0.2 * time + 0.2 * profile;
    const pf = p.pref;
    const exact = !!pf && (pf.type === 'sub' ? idea.sub === pf.key : idea.cat === pf.key);
    const bonus = !pf ? 0 : exact ? (pf.type === 'sub' ? 22 : 12) : (pf.type === 'sub' && idea.cat === pf.subCat ? 6 : 0);
    const scaleBonus = bl >= 100000 ? 10 * Math.min(1, ((lo + hi) / 2) / bl) : 0;
    const overBudget = capital === 0;
    const totalAdj = overBudget ? Math.min(total, 35) : total;
    const ccBonus = idea.cc ? 8 : 0; /* ideile specifice țării primesc un avans, ca să apară alături de cele generale */
    return { local, capital, time, profile, total: totalAdj, key: totalAdj + bonus + scaleBonus + ccBonus, prefMatch: exact, overBudget, sameCat: !!pf && (pf.type === 'sub' ? idea.cat === pf.subCat : idea.cat === pf.key) };
  }

  function chooseIdeas(ctx, p) {
    const all = IDEAS().map(idea => ({ idea, s: scoreIdea(idea, ctx, p) }));
    const chosen = [];
    const take = (list) => { for (const x of list) { if (chosen.length === 3) break; if (!chosen.includes(x)) chosen.push(x); } };
    if (p.pref) {
      /* domeniul ales rămâne prioritar doar cât încape în buget; altfel se propun alternative din buget (întâi aceeași categorie) */
      const byKey = (a, b) => b.s.key - a.s.key;
      const byCost = (a, b) => a.idea.cap[0] - b.idea.cap[0];
      const exact = all.filter(x => x.s.prefMatch), same = all.filter(x => !x.s.prefMatch && x.s.sameCat);
      take(exact.filter(x => !x.s.overBudget).sort(byKey));
      take(same.filter(x => !x.s.overBudget).sort(byKey));
      take(all.filter(x => !x.s.overBudget).sort(byKey));
      take(all.slice().sort(byCost));
      return chosen;
    }
    const scored = all.filter(x => x.s.capital > 0).sort((a, b) => b.s.key - a.s.key);
    const perCat = {};
    for (const x of scored) {
      if (chosen.length === 3) break;
      if ((perCat[x.idea.cat] || 0) >= 2) continue;
      chosen.push(x); perCat[x.idea.cat] = (perCat[x.idea.cat] || 0) + 1;
    }
    take(scored);
    return chosen;
  }

  /* ---------- model financiar ---------- */
  const refTiers = [[3000, 2000], [10000, 3000], [30000, 4000], [100000, 6000], [500000, 10000], [2000000, 20000], [Infinity, 40000]];
  function economics(idea, ctx, p) {
    const refGoal = p.goal > 0 ? p.goal : refTiers.find(([lim]) => p.budget[1] <= lim)[1];
    const tmul = idea.cat === 'ecom' ? 1 : idea.pricePow ? ctx.priceMul * ctx.costMul : ctx.priceMul;
    const ticket = idea.ticket * tmul;
    const varCost = idea.pricePow ? idea.ticket * (1 - idea.margin) * ctx.costMul : ticket * (1 - idea.margin);
    const capex = [idea.cap[0] * ctx.costMul, idea.cap[1] * ctx.costMul];
    const mon = [idea.mon[0] * ctx.costMul, idea.mon[1] * ctx.costMul];
    const fixed = (mon[0] + mon[1]) / 2;
    const capacity = idea.maxU || p.hours * 4.33 / idea.hpu;
    const netUnit = (price, vc) => price - vc;
    const need = (goal, fx, nu) => nu > 0 ? (goal + fx) / nu : Infinity;
    const scen = [
      { name: TR('Conservator'), assump: TR('preț mediu −10%, costuri variabile +5%'), nu: netUnit(ticket * 0.9, varCost * 1.05) },
      { name: TR('Realist'), assump: TR('valorile din ipoteze'), nu: netUnit(ticket, varCost) },
      { name: TR('Optimist'), assump: TR('preț mediu +8%'), nu: netUnit(ticket * 1.08, varCost) }
    ].map(s => { const units = need(refGoal, fixed, s.nu); return { ...s, units, week: units / 4.33, load: units / capacity }; });
    const realist = scen[1];
    const capexMid = (capex[0] + capex[1]) / 2;
    return {
      refGoal, goalDeclared: p.goal > 0, ticket, varCost, capex, mon, fixed, capacity, scen, realist,
      netAt60: capacity * 0.6 * realist.nu - fixed,
      payback: capexMid / refGoal,
      cacCap: idea.rec ? realist.nu * 3 : realist.nu,
      sens: {
        price: need(refGoal, fixed, netUnit(ticket * 0.85, varCost)),
        fixed: need(refGoal, fixed * 1.2, realist.nu),
        capacityLoad: realist.units / (capacity * 0.7)
      }
    };
  }

  const verdict = (load) => load <= 0.75 ? ['ok', TR('Realizabil')] : load <= 1 ? ['warn', TR('La limita capacității')] : ['bad', TR('Necesită extindere')];
  const compBase = (idea, ctx) => {
    if (idea.cat === 'ecom') return 'online';
    const x = ctx.tier.comp + idea.sat * 0.6;
    return x < 1.2 ? 'redusă' : x < 2.4 ? 'moderată' : x < 3.4 ? 'ridicată' : 'foarte ridicată';
  };
  const compLevel = (idea, ctx) => {
    const b = compBase(idea, ctx);
    if (b === 'online') return TR('ridicată (piață online națională, nu locală)');
    return idea.cat === 'digital' ? TT`${TR(b)} (se concurează și la distanță)` : TR(b);
  };
  const seasBase = (idea, ctx) => {
    let s = idea.seas;
    if ((ctx.traits.includes('coast') || ctx.traits.includes('ski')) && (idea.aff.tour || 0) > 0) s = Math.min(2, s + 1);
    return ['redusă', 'moderată', 'ridicată'][s];
  };
  const seasLevel = (idea, ctx) => TR(seasBase(idea, ctx));
  const scaleLevel = (idea) => [TR('limitat'), TR('moderat'), TR('ridicat')][idea.scale];
  const modeLabel = () => ({ online: TR('Online'), fizic: TR('La locație fizică'), hibrid: TR('Hibrid') });
  const scoreLabels = () => ({ local: TR('cererea locală'), capital: TR('compatibilitatea cu bugetul'), time: TR('timpul disponibil'), profile: TR('potrivirea cu experiența și riscul') });

  function whyLines(idea, ctx) {
    const hits = idea.why.filter(([t]) => ctx.traits.includes(t)).sort((a, b) => (idea.aff[b[0]] || 0) - (idea.aff[a[0]] || 0)).slice(0, 2).map(([, txt]) => fill(txt, ctx.name));
    return hits.length ? hits : [fill(idea.fb, ctx.name)];
  }

  /* ---------- componente de randare ---------- */
  const tag = (kind) => {
    const map = { data: TR('Date orientative'), est: TR('Estimare'), hyp: TR('Ipoteză') };
    return `<span class="rp-tag rp-tag-${kind}">${map[kind]}</span>`;
  };
  const bar = (label, v) => `<div class="rp-bar"><span>${e(label)}</span><i><b style="width:${Math.round(v)}%"></b></i><em>${Math.round(v)}</em></div>`;
  const fact = (label, value) => `<div class="rp-fact"><dt>${e(label)}</dt><dd>${value}</dd></div>`;
  const markOpen = (html) => html.replace('<section class="rp-sec"', '<section class="rp-sec" data-open="1"');
  const section = (title, kicker, body, tagKind) => `<section class="rp-sec"><div class="rp-sec-head"><div><span class="rp-kicker">${e(kicker)}</span><h4>${e(title)}</h4></div>${tagKind ? tag(tagKind) : ''}</div>${body}</section>`;

  function refCode(profile, ctx) {
    const src = [profile.budget, profile.package, ctx.name, profile.industry, profile.hours, profile.goal].join('|');
    let h = 0; for (const ch of src) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return 'CF-' + h.toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  }

  function renderCityProfile(ctx, pack) {
    const traitText = ctx.traits.length ? ctx.traits.map(t => D.traitLabels[t]).join(', ') : TR('nu sunt evidențiate motoare economice specifice; analiza se bazează pe cererea locală generală');
    const costPct = Math.round((ctx.costMul - 1) * 100);
    const items = [
      isRO() ? fact(TR('Localitate'), TT`${e(ctx.name)}, județul ${e(ctx.county)}`) : fact(TR('Localitate'), `${e(ctx.name)}, ${e(ctx.county)} (${e(Lx(CCS.nameLabels[COUNTRY]))})`),
      isRO() ? fact(TR('Regiune de dezvoltare'), e(ctx.regionKey)) : '',
      fact(TR('Dimensiune'), `${e(ctx.tier.label)}; ${e(popText(ctx))}`),
      fact(TR('Motoare economice locale'), e(traitText)),
      fact(TR('Putere de cumpărare relativă'), `${e(ppLabels()[ctx.pp])} ${tag('est')}`),
      fact(isRO() ? TR('Salariu net de referință în județ') : TR('Salariu net de referință în regiune'), `${money(salRef(ctx).net)}${salRef(ctx).minOnly ? ' (minim raportat)' : ''}${salRef(ctx).estimated ? ' (estimare)' : ''} ${tag(salRef(ctx).estimated ? 'est' : 'data')}`),
      fact(TR('Nivel de costuri locale'), `${costPct === 0 ? TR('nivel de referință') : (costPct > 0 ? '+' : '−') + Math.abs(costPct) + TR('% față de nivelul de referință')} ${tag('hyp')}`)
    ];
    const notes = [
      TT`<p><strong>Context regional.</strong> ${e(ctx.regionText)}</p>`,
      ctx.note ? TT`<p><strong>Particularitate locală.</strong> ${e(ctx.note)}</p>` : '',
      !ctx.profiled && !isRO() ? TT`<p class="rp-alert"><strong>Localitate fără profil dedicat.</strong> „${e(ctx.name)}” nu se află în lista orașelor cu peste 20.000 de locuitori. Analiza folosește profilul regiunii ${e(ctx.regionKey)} și ipoteze prudente pentru localități mici. Concluziile trebuie validate cu date locale.</p>` : '',
      !ctx.profiled && isRO() ? TT`<p class="rp-alert"><strong>Localitate fără profil dedicat.</strong> „${e(ctx.name)}” nu se află în baza de profiluri locale. Analiza folosește profilul regiunii ${e(ctx.regionKey)} și ipoteze prudente pentru localități sub 50 de mii de locuitori. Concluziile trebuie validate cu date locale.</p>` : '',
      ctx.mismatch && !isRO() ? TT`<p class="rp-alert"><strong>Verifică datele introduse.</strong> Regiunea selectată (${e(ctx.countyInput)}) diferă de regiunea în care se află ${e(ctx.name)} (${e(ctx.county)}). Analiza folosește profilul orașului.</p>` : '',
      ctx.mismatch && isRO() ? TT`<p class="rp-alert"><strong>Verifică datele introduse.</strong> Județul selectat (${e(ctx.countyInput)}) diferă de județul în care se află ${e(ctx.name)} (${e(ctx.county)}). Analiza folosește profilul orașului.</p>` : ''
    ].join('');
    const effect = TT`<ul class="rp-bullets">
      <li><strong>Cerere:</strong> trăsăturile locale cresc sau scad scorul fiecărei direcții (de exemplu birouri și IT pentru servicii B2B, turism pentru cazare și comerț de cadouri).</li>
      <li><strong>Concurență:</strong> dimensiunea orașului (${e(ctx.tier.label)}) determină nivelul de saturație estimat pentru fiecare categorie.</li>
      <li><strong>Prețuri și costuri:</strong> tarifele mediilor de lucru sunt ajustate cu un factor de putere de cumpărare (×${ctx.priceMul.toFixed(2).replace('.', ',')}), iar investiția și costurile fixe cu un factor de cost local (×${ctx.costMul.toFixed(2).replace('.', ',')}).</li>
    </ul>`;
    return section(TT`Profil de piață: ${ctx.name}`, TR('Analiza locală'), TT`<dl class="rp-facts rp-facts-3">${items.filter(Boolean).join('')}</dl><div class="rp-notes">${notes}</div><h5>Cum influențează orașul rezultatele</h5>${effect}`, 'data');
  }

  function renderIdea(x, i, ctx, p, pack) {
    const { idea, s } = x;
    const ec = economics(idea, ctx, p);
    const reasons = whyLines(idea, ctx);
    const top = i === 0;
    const base = [
      fact(TR('Investiție inițială'), `${range(ec.capex[0], ec.capex[1])} ${tag('hyp')}`),
      fact(TR('Cost lunar fix'), `${range(ec.mon[0], ec.mon[1])} ${tag('hyp')}`),
      fact(TR('Concurență locală'), `${e(compLevel(idea, ctx))} ${tag('est')}`),
      fact(TR('Sezonalitate'), e(seasLevel(idea, ctx))),
      fact(TR('Clienți țintă'), `<ul class="rp-bullets rp-tight">${idea.seg.map(t => `<li>${e(t)}</li>`).join('')}</ul>`),
      fact(TR('Principal risc'), e(idea.riskText))
    ];
    const capMidIdea = (ec.capex[0] + ec.capex[1]) / 2;
    const budgetCeil = p.budget[1] >= 20000000 ? p.budget[0] * 1.5 : p.budget[1];
    const usePct = Math.round(capMidIdea / budgetCeil * 100);
    base.splice(2, 0, fact(TR('Potrivire cu bugetul'), usePct > 100 ? TT`Investiția la mijlocul intervalului (${money(capMidIdea)}) depășește cu aproximativ ${money(capMidIdea - budgetCeil)} bugetul declarat (${e(BL(p.raw.budget))}); începe cu varianta minimă a intervalului sau mărește bugetul ${tag('est')}` : TT`${usePct}% din plafonul declarat (${e(TR(p.raw.budget))}); după investiția la mijlocul intervalului rămân aproximativ ${money(Math.max(0, budgetCeil - capMidIdea))} pentru rezervă și marketing ${tag('est')}`));
    const bpI = blueprint(idea, ctx, p, ec);
    const opps = [reasons[0], TT`Clienți accesibili: ${idea.seg.slice(0, 2).join(TR(' și '))}.`, TT`Potențial de scalare ${scaleLevel(idea)}${idea.rec ? TR(', cu venit recurent') : ''}${s.local >= 70 ? TR('; piața locală este favorabilă (indice ') + Math.round(s.local) + ')' : ''}.`];
    const rks = [cap1(idea.riskText) + '.', TT`Concurență locală ${compLevel(idea, ctx)}.`];
    if (seasBase(idea, ctx) !== 'redusă') rks.push(TT`Sezonalitate ${seasLevel(idea, ctx)}; planifică lichiditatea.`);
    if (s.capital < 70) rks.push(TR('Investiția se apropie de limita bugetului; etapizează sau caută finanțare.'));
    if (s.time < 70) rks.push(TR('Timpul declarat este sub necesarul estimat al activității.'));
    rks.push(TT`Autorizare, pași de parcurs înainte de lansare: ${bpI.permitCount}.`);
    const oppRisk = TT`<div class="rp-oprisk"><div><h6>Oportunități</h6><ul class="rp-bullets">${opps.map(t => `<li>${e(t)}</li>`).join('')}</ul></div><div><h6>Riscuri cheie</h6><ul class="rp-bullets">${rks.slice(0, 5).map(t => `<li>${e(t)}</li>`).join('')}</ul></div></div>`;
    let essentials = '';
    if (pack === 'starter') {
      base.push(fact(TR('Primul pas de verificat'), e(idea.test.charAt(0).toUpperCase() + idea.test.slice(1))));
      essentials = TT`<div class="rp-essentials"><h6>Acte și autorizări esențiale (listă de bază)</h6><ul class="rp-bullets">${[...bpI.ph.A.slice(0, 2), ...bpI.ph.B.slice(0, 4)].map(st => `<li><strong>${e(st.t)}</strong> — ${e(st.inst)}</li>`).join('')}</ul><p class="rp-small">Pachetele Pro și Elite detaliază fiecare pas cu documente, termene și calendar.</p></div>`;
    }
    let specBlock = '';
    if (idea.spec) {
      const rows = idea.spec(ctx, { money, range, ron });
      specBlock = TT`<div class="rp-spec"><h6>Parametri specifici proiectului ${tag('hyp')}</h6><dl class="rp-spec-list">${rows.map(([l, v]) => `<div><dt>${e(l)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl></div>`;
    }
    let extra = '';
    if (pack !== 'starter') {
      base.splice(3, 0, fact(TR('Concurenți tipici'), e(idea.comp)));
      base.push(fact(TR('Cadru de autorizare'), TT`${e(idea.perm.charAt(0).toUpperCase() + idea.perm.slice(1))}. Verifică la ghișeul unic al primăriei.`));
      extra = TT`
      <div class="rp-model">
        <h5>Costuri de pornire și costuri lunare ${tag('hyp')}</h5>
        ${costSplit(idea, ec)}
        ${fteOf(idea, ec) !== null ? TT`<p class="rp-model-intro">Necesar de personal estimat în scenariul realist: aproximativ ${fteOf(idea, ec) < 0.5 ? TR('sub o jumătate de normă') : fteOf(idea, ec).toFixed(1).replace('.', ',') + TR(' norme întregi')}, inclusiv timpul tău.</p>` : TR('<p class="rp-model-intro">Pentru acest tip de proiect, echipa este formată din manager de proiect, arhitect și ingineri, diriginte de șantier, constructor general și contabil.</p>')}
      </div>
      <div class="rp-model">
        <h5>Model financiar orientativ ${tag('hyp')}</h5>
        <p class="rp-model-intro">Ipoteze de lucru: unitate de calcul „${e(idea.unit)}”, la aproximativ ${money(ec.ticket)}, marjă de contribuție ${Math.round(idea.margin * 100)}%, costuri fixe de ${money(ec.fixed)} pe lună. Capacitate estimată: ${ron(Math.round(ec.capacity))} pe lună ${idea.maxU ? TR('(capacitate fizică, cu personal)') : TT`la ${p.hours} ore pe săptămână`}.
        Venit net țintă: ${money(ec.refGoal)}${ec.goalDeclared ? TR(' (obiectivul tău declarat)') : TR(' (reper, deoarece nu ai completat obiectivul lunar)')}.</p>
        <div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Scenariu</th><th>Ipoteză</th><th>${e(idea.unit.charAt(0).toUpperCase() + idea.unit.slice(1))} / lună</th><th>Pe săptămână</th><th>Încărcare</th><th>Evaluare</th></tr></thead><tbody>
        ${ec.scen.map(sc => { const v = verdict(sc.load); return Number.isFinite(sc.units) ? `<tr><td>${sc.name}</td><td>${e(sc.assump)}</td><td class="num">${ron(Math.ceil(sc.units))}</td><td class="num">${ron(Math.ceil(sc.week))}</td><td class="num">${Math.round(sc.load * 100)}%</td><td><span class="rp-chip rp-chip-${v[0]}">${v[1]}</span></td></tr>` : TT`<tr><td>${sc.name}</td><td>${e(sc.assump)}</td><td colspan="4">Marja nu acoperă costul variabil în acest scenariu</td></tr>`; }).join('')}
        </tbody></table></div>
        <ul class="rp-bullets">
          <li><strong>Venit net la 60% din capacitatea declarată:</strong> ${ec.netAt60 >= 0 ? '' : '−'}${money(Math.abs(ec.netAt60))} pe lună ${tag('est')}</li>
          <li><strong>Recuperarea investiției (mijlocul intervalului):</strong> aproximativ ${ec.payback < 1 ? TR('sub o lună') : Math.ceil(ec.payback) + TR(' luni')} după atingerea venitului net țintă ${tag('hyp')}</li>
        </ul>
      </div>`;
    }
    if (pack === 'elite') {
      extra += TT`
      <div class="rp-model">
        <h5>Indicatori și sensibilitate ${tag('hyp')}</h5>
        <ul class="rp-bullets">
          <li><strong>Prag de cost de achiziție client:</strong> maximum ${money(ec.cacCap)} ${idea.rec ? TR('(aproximativ 3 luni de marjă per client recurent)') : TR('(marja unei prime tranzacții)')}.</li>
          <li><strong>Dacă prețul mediu scade cu 15%:</strong> necesarul ajunge la ${Number.isFinite(ec.sens.price) ? ron(Math.ceil(ec.sens.price)) + ' ' + e(unitPM(idea.unit)) : TR('un nivel la care marja nu mai acoperă costurile')} (față de ${ron(Math.ceil(ec.realist.units))} în scenariul realist).</li>
          <li><strong>Dacă costurile fixe cresc cu 20%:</strong> necesarul devine ${ron(Math.ceil(ec.sens.fixed))} ${e(unitPM(idea.unit))}.</li>
          <li><strong>Dacă timpul disponibil scade cu 30%:</strong> încărcarea capacității urcă la ${Math.round(ec.sens.capacityLoad * 100)}%.</li>
        </ul>
      </div>`;
    }
    return TT`
    <article class="rp-idea${top ? ' is-top' : ''}">
      <header class="rp-idea-head">
        <div class="rp-idea-title">
          <span class="rp-rank">${top ? TR('Direcția prioritară') : TR('Direcția ') + (i + 1)}</span>
          <h5>${e(idea.t)}</h5>
          <div class="rp-badges"><span>${e(D.catLabels[idea.cat])}</span>${D.subLabels[idea.sub] && idea.sub !== idea.cat ? `<span>${e(D.subLabels[idea.sub])}</span>` : ''}<span>${e(modeLabel()[idea.mode])}</span>${s.prefMatch ? '<span class="pref">Corespunde domeniului ales</span>' : ''}</div>
        </div>
        <div class="rp-score" aria-label="${TR('Potrivire cu profilul tău')} ${Math.round(s.total)}/100"><strong>${Math.round(s.total)}</strong><span>/100<br>${TR('potrivire')}</span></div>
      </header>
      <div class="rp-bars">${bar(TR('Piață locală'), s.local)}${bar(TR('Buget'), s.capital)}${bar(TR('Timp'), s.time)}${bar(TR('Profil'), s.profile)}</div>
      <div class="rp-why"><h6>${TT`De ce în ${e(ctx.name)}`}</h6>${reasons.map(r => `<p>${e(r)}</p>`).join('')}</div>
      ${specBlock}
      <dl class="rp-facts rp-facts-2">${base.join('')}</dl>
      ${oppRisk}
      ${essentials}
      ${extra}
    </article>`;
  }

  function renderComparison(chosen, ctx, p) {
    const econ = chosen.map(x => economics(x.idea, ctx, p));
    const rows = [
      [TR('Potrivire cu profilul tău'), chosen.map(x => `<strong>${Math.round(x.s.total)}</strong>/100`)],
      [TR('Piață locală'), chosen.map(x => Math.round(x.s.local))],
      [TR('Compatibilitate cu bugetul'), chosen.map(x => Math.round(x.s.capital))],
      [TR('Investiție inițială'), econ.map(c => range(c.capex[0], c.capex[1]))],
      [TR('Cost lunar fix'), econ.map(c => range(c.mon[0], c.mon[1]))],
      [TR('Volum lunar necesar (scenariu realist)'), econ.map((c, i) => `${ron(Math.ceil(c.realist.units))} ${e(chosen[i].idea.unit)}`)],
      [TR('Încărcare capacitate'), econ.map(c => { const v = verdict(c.realist.load); return `<span class="rp-chip rp-chip-${v[0]}">${Math.round(c.realist.load * 100)}%</span>`; })],
      [TR('Concurență locală'), chosen.map(x => e(compLevel(x.idea, ctx)))],
      [TR('Sezonalitate'), chosen.map(x => e(seasLevel(x.idea, ctx)))],
      [TR('Potențial de scalare'), chosen.map(x => e(scaleLevel(x.idea)))],
      [TR('Recuperare investiție (după atingerea țintei)'), econ.map(c => c.payback < 1 ? TR('sub 1 lună') : TT`~${Math.ceil(c.payback)} luni`)],
      [TR('Rentabilitate lunară în modelul pe 36 de luni'), chosen.map((x, i) => { const cf = cashflow(x.idea, econ[i]); return cf.be ? TR('luna ') + cf.be : TR('după luna 36'); })],
      [TR('Recuperarea investiției în modelul pe 36 de luni'), chosen.map((x, i) => { const cf = cashflow(x.idea, econ[i]); return cf.pb ? TR('luna ') + cf.pb : TR('după luna 36'); })],
      [TR('Proceduri de autorizare'), chosen.map((x, i) => { const b = blueprint(x.idea, ctx, p, econ[i]); return TT`${b.permitCount} proceduri, ${rangeMonths(b.totLo, b.totHi)} până la deschidere`; })]
    ];
    const head = `<tr><th></th>${chosen.map((x, i) => `<th>${i + 1}. ${e(x.idea.t)}</th>`).join('')}</tr>`;
    return section(TR('Comparație strategică'), 'Elite', `<div class="rp-table-wrap"><table class="rp-table rp-compare"><thead>${head}</thead><tbody>${rows.map(([l, cells]) => `<tr><th scope="row">${e(l)}</th>${cells.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`, 'est');
  }

  function renderPlan(top, ctx, p) {
    const idea = top.idea, ec = economics(idea, ctx, p);
    const phases = [
      [TR('Zilele 1–30'), TR('Validare'), [
        TT`Cartografiază 15–20 de concurenți direcți din ${ctx.name}: ofertă, preț, program și recenzii.`,
        `${idea.test.charAt(0).toUpperCase() + idea.test.slice(1)}.`,
        TT`Clarifică cadrul legal: ${idea.perm}.`,
        TT`Cere oferte reale de la furnizori și recalculează investiția față de intervalul de ${range(ec.capex[0], ec.capex[1])}.`
      ]],
      [TR('Zilele 31–60'), TR('Pilot'), [
        TT`Lansează oferta pilot la 5–10 clienți din ${ctx.name}, cu preț și condiții scrise.`,
        TT`Măsoară timpul real pe ${idea.unit} și costul real, apoi compară cu ipotezele (${money(ec.ticket)} și ${Math.round(idea.margin * 100)}% marjă).`,
        TR('Colectează recenzii și recomandări de la primii clienți.')
      ]],
      [TR('Zilele 61–90'), TR('Decizie'), [
        TT`Ia decizia continuare / ajustare / oprire pe baza pragului: cel puțin ${ron(Math.ceil(ec.realist.units * 0.3))} ${idea.unit} în luna a treia (30% din necesarul realist).`,
        TT`Verifică dacă costul de achiziție client rămâne sub ${money(ec.cacCap)}.`,
        TR('Stabilește bugetul de scalare și prioritățile pentru următoarele 90 de zile.')
      ]]
    ];
    return section(TT`Plan de acțiune pe 90 de zile`, TR('Direcția prioritară'), `<p class="rp-lead">${e(idea.t)}</p><div class="rp-plan">${phases.map(([when, name, steps]) => `<div class="rp-phase"><span>${when}</span><h6>${name}</h6><ul class="rp-bullets">${steps.map(t => `<li>${e(t)}</li>`).join('')}</ul></div>`).join('')}</div>`, 'hyp');
  }


  function renderInvestment(top, ctx, p, pack) {
    const idea = top.idea, ec = economics(idea, ctx, p);
    const lo = ec.capex[0], hi = ec.capex[1], mid = (lo + hi) / 2, reserve = ec.fixed * 6, need = hi + reserve;
    const bh = p.budget[1];
    const status = bh >= need ? ['ok', TR('Acoperit de buget')] : bh >= mid ? ['warn', TR('Necesită finanțare suplimentară sau etapizare')] : ['bad', TR('Peste buget; necesită parteneri sau credit')];
    const roi = ec.refGoal * 12 / mid * 100;
    const rows = [
      [TR('Necesar total de capital'), TT`${range(lo + reserve, need)} (investiție + rezervă de lichiditate de 6 luni de costuri fixe, ${money(reserve)})`],
      [TR('Poziția față de buget'), TT`<span class="rp-chip rp-chip-${status[0]}">${status[1]}</span> bugetul declarat: ${e(BL(p.raw.budget))}`],
      [TR('Etapizare recomandată'), TT`Faza 1, pregătire, proiectare și autorizări (15%): ${money(mid * 0.15)}. Faza 2, execuție și dotare (60%): ${money(mid * 0.6)}. Faza 3, lansare și rezervă pentru depășiri (25%): ${money(mid * 0.25)}.`],
      [TR('Structură de finanțare orientativă'), TT`Capital propriu de minimum 30–40% (${money(mid * 0.3)}–${money(mid * 0.4)}), restul din credit investițional, leasing sau finanțări nerambursabile. Disponibilitatea programelor de finanțare variază și trebuie verificată la momentul deciziei.`],
      [TR('Randament anual simplificat'), TT`${roi.toFixed(0).replace('.', ',')}% pe an la un venit net de ${money(ec.refGoal)} pe lună${ec.goalDeclared ? '' : ' (reper)'}, față de mijlocul investiției`],
      [TR('Recuperare estimată'), ec.payback < 12 ? TT`aproximativ ${Math.ceil(ec.payback)} luni` : TT`aproximativ ${(ec.payback / 12).toFixed(1).replace('.', ',')} ani (${Math.ceil(ec.payback)} luni)`],
      [TR('Formă juridică și control'), TR('SRL dedicat proiectului, contabilitate separată, buget lunar și raport de investiție trimestrial; asigurări pentru clădiri, echipamente și răspundere civilă.')]
    ];
    const dd = pack === 'elite' ? TT`<h5>Verificare prealabilă (due diligence)</h5><ul class="rp-bullets">
      <li>Titlul de proprietate sau contractul de superficie și situația juridică a terenului sau a spațiului.</li>
      <li>Certificatul de urbanism și posibilitatea de obținere a autorizațiilor pentru destinația proiectată.</li>
      <li>Cel puțin 3 oferte ferme pentru echipamente sau execuție, cu termene și garanții.</li>
      <li>Studiu de piață local pentru ${e(ctx.name)}: concurență directă, prețuri și grad de ocupare sau utilizare.</li>
      <li>Contracte-cadru sau scrisori de intenție de la clienți ancoră pentru minimum 30% din capacitate.</li>
      <li>Analiza fiscală (TVA, impozit pe profit sau micro, amortizare) cu un consultant autorizat.</li></ul>` : '';
    return section(TR('Structură de investiție și finanțare'), TR('Investiții mari'), TT`<p class="rp-lead">${e(idea.t)}</p><div class="rp-table-wrap"><table class="rp-table"><tbody>${rows.map(([a, b]) => `<tr><th scope="row">${e(a)}</th><td>${b}</td></tr>`).join('')}</tbody></table></div>${dd}<p class="rp-small">Pentru investiții de această dimensiune, validează structura de finanțare și forma juridică cu un consultant financiar și un avocat înaintea oricărui angajament.</p>`, 'hyp');
  }

  /* ---------- Blueprint, juridic, cash-flow, riscuri, roadmap ---------- */
  const fill2 = (t, ctx) => String(t).replace(/\{c\}/g, ctx.name).replace(/\{county\}/g, ctx.county);
  const unitBase = (u) => String(u).replace(/\s*(pe lună|per month|al mese|par mois|pro Monat|al mes)$/i, '');
  const unitPM = (u) => (/pe lună|per month|al mese|par mois|pro Monat|al mes/i.test(u) ? u : u + TR(' pe lună'));
  const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const mths = (w) => { const m = w / 4.33; return m < 1 ? TT`${Math.max(1, Math.round(w))} săpt.` : TT`${m < 10 ? m.toFixed(1).replace('.0', '').replace('.', ',') : Math.round(m)} luni`; };
  const rangeMonths = (lo, hi) => `${mths(lo)}–${mths(hi)}`;

  function fteOf(idea, ec) {
    if (idea.pricePow) return null;
    const units = Math.min(ec.realist.units, ec.capacity);
    return Number.isFinite(units) ? units * idea.hpu / 160 : null;
  }

  function contractList(idea, profs, fte) {
    const list = [];
    if (idea.mode !== 'online') list.push(TR('Contract de închiriere sau de proprietate asupra spațiului: destinația spațiului, durata de minimum 3 ani, indexarea chiriei, dreptul de reînnoire și garanția.'));
    list.push(TR('Contracte cu furnizorii: preț, termene de livrare, garanții și clauze de calitate.'));
    list.push(TR('Condiții generale sau contract-tip cu clienții: preț, termene, reclamații, limitarea răspunderii și protecția datelor.'));
    list.push(fte !== null && fte >= 1 ? TR('Contracte individuale de muncă, fișe de post și clauze de confidențialitate.') : TR('Contracte de colaborare cu prestatorii externi (PFA sau SRL), cu livrabile și termene de plată.'));
    if (profs.includes('build')) list.push(TR('Contract de execuție cu constructorul general: preț ferm sau pe deviz, grafic, penalități de întârziere, garanție de bună execuție și reținere din plăți (de regulă 5–10%).'));
    if (profs.includes('sales')) list.push(TR('Antecontract și contract autentic de vânzare, cu avans, clauze de penalizare și calendar de plăți.'));
    if (profs.includes('health')) list.push(TR('Contracte cu medicii colaboratori, cu răspundere profesională și program de lucru.'));
    if (profs.includes('transport')) list.push(TR('Contracte-cadru de transport (CMR) și contracte de leasing pentru vehicule.'));
    if (profs.includes('energy')) list.push(TR('Contract de vânzare a energiei (inclusiv PPA) și contract de operare și mentenanță.'));
    if (profs.includes('food')) list.push(TR('Contracte cu furnizorii de materii prime, cu trasabilitate și certificate de calitate.'));
    if (profs.includes('tourism')) list.push(TR('Contracte cu platformele de rezervări și cu agențiile partenere, cu politica de anulare.'));
    if (profs.includes('ecom')) list.push(TR('Contracte cu curierii și cu procesatorul de plăți; termeni și condiții de comerț electronic.'));
    return list;
  }

  function blueprint(idea, ctx, p, ec) {
    const profs = D.permitProfiles(idea);
    const fte = fteOf(idea, ec);
    const take = (key) => (D.permitSteps[key] || []).map(([t, inst, docs, time, lo, hi]) => ({ t: fill2(t, ctx), inst: fill2(inst, ctx), docs: docs.map(d => fill2(d, ctx)), time, lo, hi }));
    const ph = { A: [], B: [], C: [], D: [], E: [] };
    profs.forEach(k => { if (k === 'setup') ph.A.push(...take(k)); else if (k === 'sales') ph.E.push(...take(k)); else ph.B.push(...take(k)); });
    const hi = ec.capex[1];
    if (hi >= 100000) ph.C.push({ t: TR('Plan de afaceri și model financiar pentru finanțator'), inst: TR('Tu, contabilul și, după caz, un consultant'), docs: [TR('plan de afaceri cu proiecții pe 3–5 ani'), TR('situații financiare ale firmei și ale asociaților, după caz'), TR('oferte ferme de la furnizori și deviz'), TR('dovada contribuției proprii'), TR('certificate fiscale de la ANAF și de la primărie')], time: TR('2–4 săptămâni'), lo: 2, hi: 4 });
    if (hi >= 500000 || (hi >= 150000 && p.budget[1] < hi)) ph.C.push({ t: TR('Credit investițional, leasing sau finanțare nerambursabilă'), inst: TR('Bancă, IFN sau autoritatea de management al programului'), docs: [TR('cerere de credit și dosar de finanțare'), TR('garanții (ipotecă imobiliară sau mobiliară, garanții de stat unde sunt disponibile)'), TR('extras de carte funciară pentru imobilele ipotecate și evaluare ANEVAR'), TR('asigurarea bunurilor aduse în garanție'), TR('contribuția proprie dovedită în cont')], time: TR('4–12 săptămâni'), lo: 4, hi: 12 });
    ph.C.push({ t: TR('Contracte esențiale'), inst: TR('Tu și un avocat sau consilier juridic'), docs: contractList(idea, profs, fte), time: TR('2–6 săptămâni'), lo: 2, hi: 6 });
    const physicalBuild = profs.includes('build');
    const dTier = idea.months ? null : physicalBuild ? (hi < 500000 ? [16, 30] : hi < 2000000 ? [30, 60] : hi < 8000000 ? [60, 100] : [90, 140]) : (hi < 100000 ? [3, 8] : hi < 500000 ? [6, 14] : hi < 2000000 ? [10, 22] : [16, 36]);
    if (!physicalBuild || !idea.months) ph.D.push({ t: physicalBuild ? TR('Execuție și dotare (se desfășoară după autorizația de construire)') : TR('Amenajare, echipare și dotare'), inst: physicalBuild ? TR('Furnizori, executanți și diriginte de șantier') : TR('Furnizori și executanți'), docs: [TR('minimum 3 oferte pentru fiecare achiziție majoră'), TR('contracte cu garanții și termene'), TR('procese-verbale de recepție a echipamentelor'), TR('facturi și documente de proveniență pentru bunurile achiziționate')], time: dTier ? rangeMonths(dTier[0], dTier[1]) : TR('conform graficului proiectului'), lo: dTier ? dTier[0] : 0, hi: dTier ? dTier[1] : 0 });
    if (fte !== null && fte >= 1) ph.D.push(...take('employees'));
    ph.D.push({ t: TR('Testare operațională (soft launch)'), inst: TR('Echipa proprie'), docs: [TR('procese de lucru scrise și listă de verificare a calității'), TR('test cu 5–10 clienți-pilot'), TR('ajustarea prețurilor și a programului')], time: TR('1–3 săptămâni'), lo: 1, hi: 3 });
    ph.E.unshift({ t: TR('Lansare comercială și colectarea primelor recenzii'), inst: TR('Echipa proprie'), docs: [TR('campanie de lansare cu buget fix'), TR('mărturii și recenzii verificabile'), TR('urmărirea zilnică a vânzărilor')], time: TR('4 săptămâni'), lo: 4, hi: 4 });
    ph.E.push({ t: TR('Prima raportare fiscală și evidența costurilor reale'), inst: TR('Contabil'), docs: [TR('declarațiile aferente regimului fiscal ales'), TR('evidența comparativă a costurilor reale față de buget'), TR('ajustarea ipotezelor modelului financiar')], time: TR('în luna de după lansare'), lo: 0, hi: 0 });
    const sum = (arr, k) => arr.reduce((s, x) => s + x[k], 0);
    let totLo, totHi;
    if (idea.months) { totLo = idea.months * 4.33 * 0.85; totHi = idea.months * 4.33 * 1.15; }
    else { totLo = sum(ph.A, 'lo') + 0.75 * sum(ph.B, 'lo') + sum(ph.D, 'lo') + 4; totHi = sum(ph.A, 'hi') + 0.75 * sum(ph.B, 'hi') + sum(ph.D, 'hi') + 4; }
    return { ph, profs, fte, totLo, totHi, permitCount: ph.B.length };
  }

  function renderBlueprint(idea, ctx, p, ec, headingTag = 'h5') {
    const b = blueprint(idea, ctx, p, ec);
    const names = { A: TR('A. Constituire și pregătire'), B: TR('B. Autorizări, avize și acte de funcționare'), C: TR('C. Finanțare și contracte'), D: TR('D. Execuție, dotare și testare'), E: TR('E. Lansare și primele 30 de zile') };
    const rows = Object.keys(names).filter(k => b.ph[k].length).map(k => `<tr class="rp-phase-row"><td colspan="4">${names[k]}</td></tr>${b.ph[k].map(s => `<tr><td><strong>${e(s.t)}</strong></td><td>${e(s.inst)}</td><td><ul class="rp-bullets rp-tight rp-docs">${s.docs.map(d => `<li>${e(d)}</li>`).join('')}</ul></td><td>${e(s.time)}</td></tr>`).join('')}`).join('');
    return TT`<p class="rp-lead">${e(idea.t)}</p>
      <p>Calendar orientativ de la decizie până la deschidere: <strong>${rangeMonths(b.totLo, b.totHi)}</strong>, cu ${b.permitCount} proceduri de autorizare în faza B. ${tag('hyp')}</p>
      <div class="rp-table-wrap"><table class="rp-table rp-blueprint"><thead><tr><th>Pas</th><th>Instituție sau parte implicată</th><th>Documente și acte uzuale</th><th>Termen orientativ</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="rp-small">Termenele sunt orientative, iar lista exactă a documentelor se confirmă la ghișeul fiecărei instituții înainte de depunere. Procedurile și taxele se modifică, deci verifică versiunea în vigoare la momentul depunerii.</p>`;
  }

  function costSplit(idea, ec) {
    const c = idea.cat;
    let up, mo;
    if (idea.pricePow) up = [[TR('Teren și costuri de achiziție'), 25], [TR('Construcție și instalații'), 52], [TR('Proiectare, autorizări și avize'), 6], [TR('Taxe și costuri de finanțare'), 7], [TR('Marketing și vânzări'), 4], [TR('Rezervă pentru depășiri'), 6]];
    else if (idea.mode === 'online' || ['digital', 'telecom', 'bpo'].includes(c)) up = [[TR('Dezvoltare și echipă la lansare'), 45], [TR('Marketing de lansare'), 20], [TR('Instrumente, echipamente și licențe'), 10], [TR('Juridic și autorizări'), 5], [TR('Rezervă de lichiditate'), 20]];
    else if (['industry', 'light', 'chem', 'energy', 'logistics', 'forest', 'extract', 'water'].includes(c)) up = [[TR('Utilaje și vehicule'), 58], [TR('Amenajare, racordări și infrastructură'), 14], [TR('Autorizări, avize și proiectare'), 6], [TR('Capital de lucru inițial'), 10], [TR('Rezervă pentru depășiri'), 12]];
    else if (c === 'agri') up = [[TR('Teren, arendă și plantație sau efectiv'), 33], [TR('Utilaje și echipamente'), 25], [TR('Construcții și amenajări'), 15], [TR('Autorizări și avize'), 3], [TR('Capital de lucru'), 14], [TR('Rezervă'), 10]];
    else if (['pro', 'edu', 'personal', 'local', 'fin', 'social', 'culture'].includes(c)) up = [[TR('Echipamente și materiale'), 25], [TR('Amenajare spațiu'), 20], [TR('Autorizări, atestări și avize'), 8], [TR('Marketing de lansare'), 17], [TR('Capital de lucru'), 15], [TR('Rezervă'), 15]];
    else up = [[TR('Amenajare spațiu'), 30], [TR('Echipamente și dotări'), 30], [TR('Autorizări, avize și proiectare'), 6], [TR('Stoc și capital de lucru'), 12], [TR('Marketing de lansare'), 7], [TR('Rezervă pentru depășiri'), 15]];
    if (idea.mode === 'online' || ['digital', 'telecom', 'bpo'].includes(c) || ['pro', 'fin'].includes(c)) mo = [[TR('Echipă și colaboratori'), 52], [TR('Instrumente software și infrastructură'), 12], [TR('Marketing și achiziție clienți'), 18], [TR('Contabilitate, taxe locale și avize'), 6], [TR('Asigurări și diverse'), 12]];
    else mo = [[TR('Personal'), 44], [TR('Spațiu, utilități și mentenanță'), 22], [TR('Marketing'), 9], [TR('Consumabile și reparații'), 12], [TR('Contabilitate, taxe locale și avize'), 5], [TR('Asigurări și diverse'), 8]];
    const capMid = (ec.capex[0] + ec.capex[1]) / 2;
    const tbl = (rows0, base0, head) => TT`<div class="rp-table-wrap"><table class="rp-table rp-split"><thead><tr><th>${head}</th><th>Pondere</th><th>Sumă orientativă</th></tr></thead><tbody>${(() => { const rows = rows0, base = cv(base0); const step = base >= 5000 ? 100 : 50; const tot = roundTo(base, step); let acc = 0; return rows.map(([l, pct], i) => { const v = i === rows.length - 1 ? tot - acc : roundTo(base * pct / 100, step); acc += v; return `<tr><td>${e(l)}</td><td class="num">${pct}%</td><td class="num">${ron(v)}${curSep()}</td></tr>`; }).join(''); })()}<tr><td><strong>Total</strong></td><td class="num">100%</td><td class="num"><strong>${money(base0)}</strong></td></tr></tbody></table></div>`;
    return TT`<div class="rp-split-grid"><div><h6>Costuri de pornire (mijlocul intervalului)</h6>${tbl(up, capMid, TR('Categorie'))}</div><div><h6>Costuri lunare fixe</h6>${tbl(mo, ec.fixed, TR('Categorie'))}</div></div>`;
  }

  function cashflow(idea, ec, months = 36) {
    const ramp = idea.pricePow ? Math.max(6, Math.round(idea.months * 0.5)) : ['food', 'tourism', 'health', 'retail'].includes(idea.cat) ? 8 : 6;
    const start = idea.pricePow ? Math.ceil(idea.months * 0.5) : 0;
    const target = Number.isFinite(ec.realist.units) ? Math.min(ec.realist.units, ec.capacity * 0.95) : 0;
    const capexMid = (ec.capex[0] + ec.capex[1]) / 2;
    let cum = -capexMid, be = null, pb = null;
    const rows = [], series = [];
    for (let m = 1; m <= months; m++) {
      const r = m <= start ? 0 : Math.min(1, (m - start) / ramp);
      const units = target * r;
      const revenue = units * ec.ticket, varc = units * ec.varCost;
      const net = revenue - varc - ec.fixed;
      cum += net;
      if (be === null && net >= 0 && r > 0) be = m;
      if (pb === null && cum >= 0) pb = m;
      rows.push({ m, units, revenue, varc, fixed: ec.fixed, net, cum });
      series.push(cum);
    }
    return { rows, series, be, pb, capexMid };
  }

  function renderCashflow(idea, ec) {
    const cf = cashflow(idea, ec);
    const r12 = cf.rows.slice(0, 12);
    const fmtn = (n) => { const r = roundTo(cv(n), isRO() ? 100 : 50); return r === 0 ? '0' : (r < 0 ? '−' : '') + ron(Math.abs(r)); };
    const note = TT`Prag de rentabilitate lunară: ${cf.be ? TR('luna ') + cf.be : TR('după luna 36')}. Recuperarea investiției: ${cf.pb ? TR('luna ') + cf.pb : TR('după luna 36')}. Modelul presupune o creștere liniară a volumului până la nivelul din scenariul realist, în limita capacității ${tag('hyp')}.`;
    const cfHtml = TT`<p class="rp-lead">${e(idea.t)}</p><p>${note}</p>
      <div class="rp-table-wrap"><table class="rp-table rp-cash"><thead><tr><th>Luna</th><th>Volum</th><th>Venituri</th><th>Costuri variabile</th><th>Costuri fixe</th><th>Net lunar</th><th>Cumulat (după investiție)</th></tr></thead><tbody>
      <tr><td>0</td><td colspan="5">Investiția inițială (mijlocul intervalului)</td><td class="num">${fmtn(-cf.capexMid)}</td></tr>
      ${r12.map(r => `<tr><td>${r.m}</td><td class="num">${ron(Math.round(r.units))}</td><td class="num">${fmtn(r.revenue)}</td><td class="num">${fmtn(r.varc)}</td><td class="num">${fmtn(r.fixed)}</td><td class="num ${r.net < 0 ? 'neg' : 'pos'}">${fmtn(r.net)}</td><td class="num ${r.cum < 0 ? 'neg' : 'pos'}">${fmtn(r.cum)}</td></tr>`).join('')}
      </tbody></table></div><p class="rp-small">Sumele sunt în lei, rotunjite la 100.</p>`;
    if (isRO()) return cfHtml;
    const j0 = cfHtml.lastIndexOf('<p class="rp-small">');
    return j0 < 0 ? cfHtml : cfHtml.slice(0, j0) + `<p class="rp-small">${e(TR('Sumele sunt în euro, rotunjite la 50.'))}</p>`;
  }

  function renderChart(chosen, ctx, p) {
    const colors = ['#171713', '#d83a1c', '#4e4e72'];
    const data = chosen.map(x => { const ec = economics(x.idea, ctx, p); return { name: x.idea.t, cf: cashflow(x.idea, ec), ec }; });
    const all = data.flatMap(d => d.cf.series.concat([-d.cf.capexMid]));
    const lo = Math.min(...all), hi = Math.max(...all);
    const ymin = Math.min(lo, 0), ymax = Math.max(hi, 0) || 1;
    const W = 760, H = 300, L = 70, R = 16, T = 16, B = 40;
    const X = (m) => L + (W - L - R) * m / 36, Y = (v) => T + (H - T - B) * (1 - (v - ymin) / (ymax - ymin));
    const fmtAxis = (v0) => { const v = cv(v0); return isRO() ? (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + TR(' mil. lei') : Math.round(v / 1000) + TR(' mii lei')) : (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(1).replace('.', ',') + ' M€' : Math.round(v / 1000) + 'k €'); };
    const ticks = [ymin, ymin + (ymax - ymin) / 2, ymax, 0].filter((v, i, a) => a.findIndex(w => Math.abs(w - v) < (ymax - ymin) * 0.04) === i);
    const lines = data.map((d, i) => { const pts = [[0, -d.cf.capexMid]].concat(d.cf.series.map((v, k) => [k + 1, v])); return `<polyline fill="none" stroke="${colors[i]}" stroke-width="2.2" points="${pts.map(([m, v]) => `${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}"/>`; }).join('');
    const grid = ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="${v === 0 ? '#171713' : '#d6d5c9'}" stroke-width="${v === 0 ? 1.4 : 1}"/><text x="${L - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#5c5c50">${e(fmtAxis(v))}</text>`).join('');
    const xl = [0, 12, 24, 36].map(m => TT`<text x="${X(m).toFixed(1)}" y="${H - 14}" text-anchor="middle" font-size="11" fill="#5c5c50">luna ${m}</text>`).join('');
    const legend = data.map((d, i) => `<li><i style="background:${colors[i]}"></i>${e(d.name)}${d.cf.pb ? TT` <em>(recuperare în luna ${d.cf.pb})</em>` : TR(' <em>(recuperare după luna 36)</em>')}</li>`).join('');
    return TT`<figure class="rp-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cash-flow cumulat pe 36 de luni pentru cele trei direcții"><title>Cash-flow cumulat pe 36 de luni, după investiția inițială</title>${grid}${xl}${lines}</svg><figcaption>Cash-flow cumulat după investiție, în scenariul realist, pe 36 de luni.</figcaption><ul class="rp-legend">${legend}</ul></figure>`;
  }

  function legalTblX() {
    const lg = CY().legal, row = (k, a, b) => `<tr><th scope="row">${e(k)}</th><td>${e(a)}</td><td>${e(b)}</td></tr>`;
    return `<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${e(TR('Criteriu'))}</th><th>${e(lg.small)}</th><th>${e(lg.corp)}</th></tr></thead><tbody>`
      + row(TR('Răspundere'), TR('nelimitată, cu patrimoniul personal'), TR('limitată la capitalul societății, cu excepții pentru administratori'))
      + row(TR('Înființare'), Lx(lg.setupSmall), Lx(lg.setupCorp))
      + row(TR('Impozitare'), Lx(lg.taxSmall), Lx(lg.taxCorp))
      + row(TR('Atragerea de finanțare'), TR('mai greu de finanțat și de combinat cu parteneri'), TR('potrivit pentru credit, asociați și finanțări nerambursabile'))
      + row(TR('Angajați și contracte mari'), TR('posibil, dar cu administrare mai limitată'), TR('forma preferată de clienți mari, bănci și licitații'))
      + '</tbody></table></div>';
  }
  function legalFiscalX() {
    const lg = CY().legal;
    return `<h5>${e(TR('Fiscalitate și obligații de bază'))}</h5><ul class="rp-bullets">${lg.tax.map(t => `<li>${e(Lx(t))}</li>`).join('')}<li>${e(TT`Plafoanele, cotele și termenele se modifică des: confirmă-le cu ${Lx(lg.advisor)} înainte de înregistrare.`)}</li></ul>`;
  }
  function renderLegal(chosen, ctx, p, pack) {
    const top = chosen[0].idea, ec = economics(top, ctx, p), fte = fteOf(top, ec);
    const regulated = ['health', 'fin', 'pro', 'transport'].includes(top.cat) || D.permitProfiles(top).some(k => ['health', 'pharmacy', 'finreg', 'security', 'transport'].includes(k));
    const needSrl = ec.capex[1] > 150000 || (fte !== null && fte >= 1) || top.risk >= 2 || regulated || top.cat === 'real';
    const rec = isRO() ? (needSrl ? 'SRL' : TR('PFA sau II')) : (needSrl ? CY().legal.corp : CY().legal.small);
    const why = needSrl ? [ec.capex[1] > 150000 ? TR('investiția depășește nivelul la care răspunderea nelimitată cu patrimoniul personal este acceptabilă') : null, fte !== null && fte >= 1 ? TR('vei avea angajați și contracte comerciale mai complexe') : null, top.risk >= 2 ? TR('activitatea are risc operațional ridicat') : null, regulated ? TR('activitatea este reglementată și cere asigurări și autorizări de societate') : null, top.cat === 'real' ? TR('proiectele imobiliare se desfășoară de regulă într-o societate dedicată proiectului') : null].filter(Boolean) : [TR('investiția și riscul sunt moderate, iar formalitățile sunt mai simple'), TR('costurile administrative sunt mai mici la început, cu posibilitatea de trecere la SRL pe măsură ce afacerea crește')];
    const tbl = !isRO() ? legalTblX() : TT`<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Criteriu</th><th>PFA / II</th><th>SRL</th></tr></thead><tbody>
      <tr><th scope="row">Răspundere</th><td>nelimitată, cu patrimoniul personal (PFA) sau limitată la patrimoniul afectat (II)</td><td>limitată la capitalul social, cu excepții pentru administratori</td></tr>
      <tr><th scope="row">Înființare</th><td>procedură simplă la ONRC, fără capital social</td><td>act constitutiv, capital social minim legal, declarația beneficiarului real</td></tr>
      <tr><th scope="row">Impozitare</th><td>impozit pe venit (sistem real sau normă de venit, după activitate)</td><td>impozit pe veniturile microîntreprinderii sau impozit pe profit, în funcție de cifra de afaceri și activitate</td></tr>
      <tr><th scope="row">Contabilitate</th><td>evidență simplificată în sistem real sau fără evidență în normă de venit</td><td>contabilitate în partidă dublă, situații financiare anuale</td></tr>
      <tr><th scope="row">Atragerea de finanțare</th><td>mai greu de finanțat și de combinat cu parteneri</td><td>potrivit pentru credit, asociați și finanțări nerambursabile</td></tr>
      <tr><th scope="row">Angajați și contracte mari</th><td>posibil, dar cu administrare mai limitată</td><td>forma preferată de clienți mari, bănci și licitații</td></tr></tbody></table></div>`;
    const contracts = TT`<h5>Contracte esențiale pentru direcția prioritară</h5><ul class="rp-bullets">${contractList(top, D.permitProfiles(top), fte).map(t => `<li>${e(t)}</li>`).join('')}</ul>`;
    const fiscal = !isRO() ? legalFiscalX() : TT`<h5>Fiscalitate și obligații de bază</h5><ul class="rp-bullets">
      <li>Regimul fiscal (microîntreprindere sau impozit pe profit, sistem real sau normă de venit) depinde de cifra de afaceri și de codul CAEN. Plafoanele și cotele se modifică des, deci confirmă-le cu un contabil înainte de înregistrare.</li>
      <li>TVA: înregistrarea devine obligatorie la depășirea plafonului de scutire în vigoare; poți opta și mai devreme dacă ai clienți plătitori de TVA.</li>
      <li>e-Factura este obligatorie în relațiile cu clienți firme, iar casa de marcat fiscală în vânzările către persoane fizice, cu excepțiile prevăzute de lege.</li>
      <li>Contribuții sociale: CAS și CASS pentru venituri din activități independente, peste pragurile legale; pentru SRL, contribuții salariale prin ștatul de plată.</li></ul>`;
    const elite = pack === 'elite' ? TT`<h5>Structuri avansate (Elite)</h5><ul class="rp-bullets">
      <li><strong>Societate dedicată proiectului (SPV):</strong> izolează riscul proiectului de restul patrimoniului și simplifică intrarea unui partener sau a unui finanțator.</li>
      <li><strong>Asociere în participațiune:</strong> utilă când un partener contribuie cu terenul, spațiul sau know-how-ul, fără a înființa o societate nouă; necesită contract clar privind împărțirea profitului, pierderilor și controlului.</li>
      <li><strong>Garanții pentru finanțare:</strong> ipotecă imobiliară, gaj pe echipamente (garanție reală mobiliară) și, unde sunt disponibile, garanții de stat pentru IMM-uri.</li>
      <li><strong>Registrul beneficiarilor reali:</strong> declarația se depune la ONRC la înființare și la fiecare modificare a structurii de proprietate.</li>
      <li><strong>Asigurări:</strong> clădiri, echipamente, răspundere civilă, răspundere profesională și întreruperea activității (business interruption).</li></ul>` : '';
    return section(TR('Forma juridică, fiscalitate și contracte'), pack === 'elite' ? 'Elite · Pro' : 'Pro', TT`<p class="rp-lead">Pentru direcția prioritară, forma recomandată este <em>${rec}</em>.</p><ul class="rp-bullets">${why.map(t => `<li>${e(cap1(t))}.</li>`).join('')}</ul>${tbl}${contracts}${fiscal}${elite}<p class="rp-small">Informațiile sunt generale și nu înlocuiesc consultanța unui contabil sau avocat. Legislația fiscală se modifică frecvent.</p>`, 'hyp');
  }

  function riskLevelChip(l) { return `<span class="rp-chip rp-chip-${l === 'ridicată' ? 'bad' : l === 'moderată' ? 'warn' : 'ok'}">${TR(l)}</span>`; }
  function renderRiskRegister(chosen, ctx, p) {
    const top = chosen[0].idea, ec = economics(top, ctx, p), bp = blueprint(top, ctx, p, ec);
    const u70 = Number.isFinite(ec.realist.units) ? ec.realist.units * 0.7 : 0;
    const net70 = u70 * ec.realist.nu - ec.fixed;
    const rows = [
      [TR('Întârzieri la autorizare'), bp.permitCount >= 6 ? 'ridicată' : 'moderată', 'ridicată', TT`Fiecare 2 luni de întârziere costă aproximativ ${money(ec.fixed * 2)} în costuri fixe, fără venituri.`, TR('Depune dosarele în paralel, angajează un consultant sau proiectant cu experiență locală și rezervă 2–3 luni în calendar.')],
      [TR('Cerere sub ipoteză'), 'moderată', 'ridicată', TT`La un volum cu 30% mai mic decât în scenariul realist, rezultatul lunar este ${net70 >= 0 ? '' : '−'}${money(Math.abs(net70))}.`, TR('Validează cu precomenzi și contracte-cadru; etapizează investiția pe module.')],
      [TR('Depășirea bugetului de investiție'), ec.capex[1] > 500000 ? 'ridicată' : 'moderată', 'ridicată', TT`O depășire de 20% ridică necesarul maxim la ${money(ec.capex[1] * 1.2)}.`, TR('Cere oferte ferme, contracte cu preț ferm și o rezervă de 10–15% din investiție.')],
      [TR('Sezonalitate și concentrare a cererii'), seasBase(top, ctx), 'moderată', TT`Sezonalitatea estimată este ${seasLevel(top, ctx)}; planifică lichiditatea pentru lunile slabe.`, TR('Păstrează în cont o rezervă de minimum 3–6 luni de costuri fixe.')],
      [TR('Concurență locală'), ['ridicată', 'foarte ridicată', 'online'].includes(compBase(top, ctx)) ? 'ridicată' : 'moderată', 'moderată', TT`Nivel estimat în ${ctx.name}: ${compLevel(top, ctx)}.`, TR('Diferențiază oferta (nișă, calitate, servicii) și monitorizează prețurile concurenților lunar.')],
      [TR('Personal calificat'), 'moderată', 'moderată', TR('Rotația și recrutarea afectează calitatea și costurile.'), TR('Contracte clare, formare internă și colaboratori de rezervă.')],
      [TR('Modificări de reglementare și fiscale'), 'moderată', 'moderată', TR('Taxele, cotele și condițiile de autorizare se pot modifica pe durata proiectului.'), TR('Consultă un contabil trimestrial și abonează-te la buletinele autorităților relevante.')],
      [TR('Presiune pe preț'), 'moderată', 'ridicată', TT`Dacă prețul mediu scade cu 15%, volumul necesar devine ${Number.isFinite(ec.sens.price) ? ron(Math.ceil(ec.sens.price)) + ' ' + unitPM(top.unit) : 'neviabil'}.`, TR('Definește un preț minim acceptat și renunță la comenzile sub acesta.')]
    ];
    return section(TR('Registru de riscuri'), 'Elite', TT`<p class="rp-lead">${e(top.t)}</p><div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Risc</th><th>Probabilitate</th><th>Impact</th><th>Cuantificare</th><th>Măsură de reducere</th></tr></thead><tbody>${rows.map(([r, pr, im, q, m]) => `<tr><td><strong>${e(r)}</strong></td><td>${riskLevelChip(pr)}</td><td>${riskLevelChip(im)}</td><td>${e(q)}</td><td>${e(m)}</td></tr>`).join('')}</tbody></table></div>`, 'est');
  }

  function renderCompliance(top, ctx, p) {
    const profs = D.permitProfiles(top);
    const monthly = [TR('Raportarea facturilor în e-Factura în termenul legal și evidența încasărilor și plăților'), TR('Declarațiile fiscale lunare sau trimestriale aferente regimului ales (verifică calendarul fiscal ANAF)'), TR('Plata contribuțiilor și a salariilor, dacă ai angajați')];
    const yearly = [TR('Situațiile financiare anuale și declarațiile de impozit pe profit sau venit'), TR('Reînnoirea asigurărilor de răspundere civilă și a bunurilor'), TR('Actualizarea registrului de prelucrări GDPR și a politicilor de confidențialitate')];
    const event = [TR('Notificarea modificărilor la ONRC (sediu, administrator, CAEN, structură de proprietate)'), TR('Reînnoirea contractelor de spațiu și a licențelor software')];
    if (profs.includes('food')) { monthly.push(TR('Controlul igienei, trasabilitatea loturilor și registrul de temperaturi')); yearly.push(TR('Reînnoirea autorizațiilor DSVSA și DSP, analize periodice ale apei și ale produselor')); }
    if (profs.includes('health')) yearly.push(TR('Avizul anual de liberă practică și reînnoirea asigurării de malpraxis; verificarea aparaturii medicale'));
    if (profs.includes('transport')) { monthly.push(TR('Verificarea tahografelor și a timpilor de conducere')); yearly.push(TR('ITP anual al vehiculelor, reînnoirea licenței și a copiilor conforme')); }
    if (profs.includes('industrial')) yearly.push(TR('Verificări ISCIR pentru echipamentele sub presiune și de ridicat; instructaj SSM periodic'));
    if (profs.includes('fire')) yearly.push(TR('Verificarea instalațiilor de stingere și a planurilor de evacuare, conform ISU'));
    if (profs.includes('employees') || fteOf(top, economics(top, ctx, p)) >= 1) yearly.push(TR('Medicina muncii anuală și instructajul SSM și PSI'));
    if (profs.includes('build')) event.push(TR('Garanția de bună execuție, remedierea defectelor și urmărirea comportării în timp a construcției'));
    if (profs.includes('environment')) yearly.push(TR('Raportarea către mediu (deșeuri, emisii) și reînnoirea autorizației de mediu'));
    if (profs.includes('energy')) yearly.push(TR('Raportări ANRE și revizii tehnice ale instalațiilor'));
    const col = (title, items) => `<div class="rp-valid"><h6>${title}</h6><ul class="rp-bullets">${items.map(t => `<li>${e(t)}</li>`).join('')}</ul></div>`;
    return section(TR('Calendar de conformitate'), 'Elite', TT`<p class="rp-lead">${e(top.t)}</p><div class="rp-valid-grid">${col(TR('Lunar și trimestrial'), monthly)}${col('Anual', yearly)}${col(TR('La eveniment'), event)}</div><p class="rp-small">Termenele exacte se verifică în calendarul fiscal ANAF și în actele de autorizare primite.</p>`);
  }

  function renderRoadmap(top, ctx, p) {
    const ec = economics(top, ctx, p), bp = blueprint(top, ctx, p, ec);
    const total = Math.max(3, Math.round((bp.totLo + bp.totHi) / 2 / 4.33));
    const permits = Math.max(1, Math.round(0.4 * total));
    const stages = [
      [TR('Luna 1'), TR('Validare și decizie'), TR('Interviuri, precomenzi, oferte ferme și buget actualizat'), TR('Poartă 1: continuă dacă cel puțin 3 din 10 contacte confirmă intenția de plată și costul total rămâne în plafonul bugetului.')],
      [TT`Lunile 1–${Math.min(3, total)}`, TR('Constituire și finanțare'), TR('Societate înregistrată, cont bancar, plan de afaceri și, după caz, dosar de credit aprobat'), TR('Poartă 2: continuă dacă finanțarea acoperă cel puțin necesarul total de capital, inclusiv rezerva.')],
      [TT`Lunile 2–${Math.min(total, 2 + permits)}`, TR('Autorizări și avize'), TR('Autorizațiile din faza B a blueprintului, depuse în paralel'), TR('Poartă 3: nu angaja cheltuieli majore (execuție, echipamente) înainte de autorizațiile esențiale.')],
      [TT`Lunile ${Math.min(total, 3)}–${Math.max(total - 1, 3)}`, TR('Execuție și dotare'), TR('Echipare sau construcție, recrutare, procese de lucru și testare'), TR('Poartă 4: respectă bugetul cu o abatere sub 10% sau reia negocierea cu furnizorii.')],
      [TT`Luna ${total}`, TR('Lansare'), TR('Deschiderea comercială și primii clienți'), TR('Poartă 5: atinge cel puțin 30% din volumul realist în prima lună de operare.')],
      [TT`Lunile ${total + 1}–${total + 6}`, TR('Stabilizare'), TR('Creșterea volumului, recenzii, ajustarea prețurilor și raportare lunară'), TT`Poartă 6: atinge pragul de rentabilitate lunară într-un termen de 6–12 luni de la lansare.`],
      [TT`Lunile ${total + 7}–${total + 12}`, TR('Optimizare și scalare'), TR('Extinderea ofertei sau a capacității, optimizarea costurilor'), TR('Poartă 7: decide extinderea numai după 3 luni consecutive de rezultat pozitiv.')]
    ];
    return section(TR('Roadmap cu porți de decizie'), 'Elite', TT`<p class="rp-lead">${e(top.t)}</p><div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Perioadă</th><th>Etapă</th><th>Livrabile</th><th>Poartă de decizie</th></tr></thead><tbody>${stages.map(([a, b, c, d]) => `<tr><td>${e(a)}</td><td><strong>${e(b)}</strong></td><td>${e(c)}</td><td>${e(d)}</td></tr>`).join('')}</tbody></table></div><p class="rp-small">Calendarul pornește de la durata estimată în blueprint și trebuie ajustat după termenele reale ale autorităților din ${e(ctx.name)}.</p>`, 'hyp');
  }

  function renderPackBox(pack) {
    const rank = { starter: 0, pro: 1, elite: 2 }, my = rank[pack];
    const items = [
      [TR('Rezumat executiv și profil de piață local'), 0], [TR('Trei direcții personalizate, cu oportunități și riscuri'), 0], [TR('Estimări de investiție și potrivire cu bugetul'), 0], [TR('Acte și autorizări esențiale (listă de bază)'), 0],
      [TR('Model financiar pe 3 scenarii și costuri de pornire detaliate'), 1], [TR('Proiecție de cash-flow pe 12 luni'), 1], [TR('Forma juridică, fiscalitate și contracte'), 1], [TR('Blueprint de implementare cu acte, instituții și termene (direcția prioritară)'), 1], [TR('Plan de acțiune pe 90 de zile'), 1], [isRO() ? TR('Structură de investiție și finanțare (bugete de la 100.000 lei)') : TT`Structură de investiție și finanțare (bugete de la ${money(100000)})`, 1],
      [TR('Comparație strategică a celor 3 direcții'), 2], [TR('Blueprint complet pentru toate cele 3 direcții'), 2], [TR('Proiecție pe 36 de luni cu grafic comparativ'), 2], [TR('Validare, sensibilitate și indicatori'), 2], [TR('Registru de riscuri, calendar de conformitate și roadmap cu porți'), 2], [TR('Surse extinse și verificare prealabilă (due diligence)'), 2]
    ];
    const names = ['Starter', 'Pro', 'Elite'];
    return TT`<div class="rp-packbox"><h6>Ce include pachetul ${names[my]}</h6><ul>${items.map(([t, r]) => `<li class="${r <= my ? 'on' : 'off'}"><span aria-hidden="true">${r <= my ? '✓' : '·'}</span>${e(t)}${r > my ? TT` <em>(în ${names[r]})</em>` : ''}</li>`).join('')}</ul></div>`;
  }

  /* ---------- Date salariale, roluri, listă de amplasament, finanțări, instrumente interactive ---------- */
  let lastReport = null;
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* fără stocare */ } }
  };

  function salRef(ctx) {
    if (!isRO()) { const sl = CY().salary; return { net: sl.net * sl.byPp[ctx.pp] / curK(), minOnly: false, estimated: true }; }
    const known = D.salaryRef.byCounty[ctx.county];
    if (known) return { net: known[0], minOnly: known[1], estimated: false };
    return { net: D.salaryRef.fallbackByPp[ctx.pp], minOnly: false, estimated: true };
  }

  function renderRoles(top, ctx, p, ec) {
    const idea = top.idea, fte = fteOf(idea, ec), set = D.roleSetFor(idea), roles = D.roles[set], sal = salRef(ctx);
    const project = set === 'project';
    const heads = project ? null : Math.max(1, fte);
    const rows = roles.map(([name, mult, w]) => {
      const norms = project ? 1 : Math.max(0.1, Math.round(heads * w * 10) / 10);
      const net = sal.net * mult, cost = net * (isRO() ? 1.75 : CY().empFactor) * norms;
      return { name, norms, net, cost };
    });
    const total = rows.reduce((s, r) => s + r.cost, 0);
    const modelStaff = ec.fixed * 0.44;
    const note = project
      ? TR('Pentru un proiect imobiliar sau de construcție, echipa este mică și se completează cu constructorul general și subcontractori; costurile lor intră în devizul de execuție.')
      : TT`Costul calculat al personalului (${money(total)}) se compară cu ponderea de aproximativ 44% din costurile fixe din model (${money(modelStaff)}). ${total > modelStaff * 1.25 ? TR('Personalul estimat depășește ponderea din model; verifică dacă volumul poate fi deservit cu mai puține norme.') : total < modelStaff * 0.6 ? TR('Personalul estimat este sub ponderea din model; costul real include și alte categorii.') : TR('Cele două estimări sunt apropiate.')}`;
    const secHtml = section(TR('Echipă, roluri și costuri de personal'), 'Pro', TT`<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Rol</th><th>Norme întregi</th><th>Salariu net estimat</th><th>Cost total pentru angajator / lună</th></tr></thead><tbody>${rows.map(r => `<tr><td>${e(r.name)}</td><td class="num">${String(r.norms).replace('.', ',')}</td><td class="num">${money(r.net)}</td><td class="num">${money(r.cost)}</td></tr>`).join('')}<tr><td><strong>Total estimat</strong></td><td class="num">${String(Math.round(rows.reduce((s, r) => s + r.norms, 0) * 10) / 10).replace('.', ',')}</td><td></td><td class="num"><strong>${money(total)}</strong></td></tr></tbody></table></div>
      <p class="rp-small">Salariul net de referință pentru județul ${e(ctx.county)}: ${money(sal.net)}${sal.minOnly ? TR(' (valoare minimă raportată)') : ''}${sal.estimated ? TR(' (estimare după nivelul puterii de cumpărare, fără valoare publică pentru județ)') : ''}. Sursa: ${e(D.salaryRef.source)}; media națională netă în 2025, raportată din date INS, este de ${ron(D.salaryRef.national)} lei. Costul total pentru angajator se estimează aproximativ la 1,75 × salariul net și diferă în funcție de facilitățile fiscale aplicabile. ${e(note)}</p>`, 'est');
    if (isRO()) return secHtml;
    const i0 = secHtml.lastIndexOf('<p class="rp-small">'), i1 = secHtml.indexOf('</p>', i0);
    if (i0 < 0 || i1 < 0) return secHtml;
    const para = TT`<p class="rp-small">Salariul net de referință pentru ${e(Lx(CY().regionOf))} ${e(ctx.county)}: ${money(sal.net)} (estimare orientativă). Sursa: ${e(Lx(CY().salary.source))}. Costul total pentru angajator se estimează aproximativ la ${CY().empFactor.toFixed(2).replace('.', ',')} × salariul net și diferă în funcție de contribuțiile și facilitățile aplicabile. ${e(note)}</p>`;
    return secHtml.slice(0, i0) + para + secHtml.slice(i1 + 4);
  }

  function renderSiteChecklist(top, ctx, ref) {
    const idea = top.idea;
    if (idea.mode === 'online' || ['digital', 'pro', 'fin', 'bpo'].includes(idea.cat) && idea.mode !== 'fizic') return '';
    const profs = D.permitProfiles(idea);
    const groups = [[TR('Verificări generale ale amplasamentului'), D.siteChecklist.general]];
    if (profs.includes('build')) groups.push([TR('Teren și construcție'), D.siteChecklist.build]);
    if (['retail', 'food', 'personal', 'local', 'auto'].includes(idea.cat)) groups.push([TR('Trafic și vizibilitate'), D.siteChecklist.retail]);
    if (profs.includes('food')) groups.push([TR('Spațiu alimentar'), D.siteChecklist.food]);
    if (profs.includes('health')) groups.push([TR('Spațiu medical'), D.siteChecklist.health]);
    if (profs.includes('tourism')) groups.push([TR('Spațiu turistic'), D.siteChecklist.tourism]);
    if (profs.includes('industrial') || ['logistics', 'industry', 'energy'].includes(idea.cat)) groups.push([TR('Spațiu industrial și logistic'), D.siteChecklist.industrial]);
    const key = `cf-chk-${ref}-${idea.id}`, saved = store.get(key, {});
    const body = groups.map(([t, items], gi) => `<div class="rp-valid"><h6>${e(t)}</h6><ul class="rp-checks">${items.map((it, i) => { const id = `${gi}-${i}`; return `<li><label><input type="checkbox" data-chk="${id}" data-key="${e(key)}"${saved[id] ? ' checked' : ''}><span>${e(fill2(it, ctx))}</span></label></li>`; }).join('')}</ul></div>`).join('');
    return section(TR('Listă de verificare a amplasamentului'), 'Pro', TT`<p class="rp-lead">${e(idea.t)}</p><div class="rp-checks-grid">${body}</div><p class="rp-small">Bifările se păstrează doar în acest browser.</p>`);
  }

  function renderFunding(top) {
    const idea = top.idea;
    const rows = isRO() ? [...D.funding.all, ...(D.funding[idea.cat] || [])] : [...CY().funding.all, ...(CY().funding[idea.cat] || [])].map(([a, b, c]) => [Lx(a), b, Lx(c)]);
    return section(TR('Surse de finanțare de verificat'), 'Pro', TT`<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Tip de finanțare</th><th>Instituție sau intermediar</th><th>Ce de verificat</th></tr></thead><tbody>${rows.map(([a, b, c]) => `<tr><td><strong>${e(a)}</strong></td><td>${e(b)}</td><td>${e(c)}</td></tr>`).join('')}</tbody></table></div><p class="rp-small">Lista conține tipuri de finanțare, nu apeluri deschise. Disponibilitatea, bugetele și criteriile se schimbă; confirmă-le pe site-ul instituției la data depunerii.</p>`, 'hyp');
  }

  /* ---------- Simulare financiară interactivă ---------- */
  function simulate(q, months = 60) {
    const r = q.rate / 100 / 12, n = Math.round(q.years * 12);
    const pmt = q.loan > 0 && n > 0 ? (r > 0 ? q.loan * r / (1 - Math.pow(1 + r, -n)) : q.loan / n) : 0;
    let cum = -(q.capex - q.loan), be = null, pb = null;
    const series = [cum];
    for (let m = 1; m <= months; m++) {
      const ramp = m <= q.delay ? 0 : Math.min(1, (m - q.delay) / Math.max(1, q.ramp));
      const op = q.units * ramp * q.price * (q.margin / 100) - q.fixed;
      const net = op - (m <= n ? pmt : 0);
      cum += net;
      if (be === null && ramp > 0 && net >= 0) be = m;
      if (pb === null && cum >= 0) pb = m;
      series.push(cum);
    }
    const steadyOp = q.units * q.price * (q.margin / 100) - q.fixed;
    return { series, be, pb, pmt, steadyOp, dscr: pmt > 0 ? steadyOp / pmt : null, interest: pmt * n - q.loan, steadyNet: steadyOp - pmt };
  }
  const defaultsFor = (idea, ec) => {
    const capMid = (ec.capex[0] + ec.capex[1]) / 2;
    const units = Number.isFinite(ec.realist.units) ? Math.min(ec.realist.units, ec.capacity * 0.95) : 0;
    return {
      price: Math.round(cv(ec.ticket)), margin: Math.round((1 - ec.varCost / ec.ticket) * 100), units: Math.round(units * 10) / 10, fixed: Math.round(cv(ec.fixed)), capex: Math.round(cv(capMid)),
      delay: idea.pricePow ? Math.ceil(idea.months * 0.5) : 0, ramp: idea.pricePow ? Math.max(6, Math.round(idea.months * 0.5)) : ['food', 'tourism', 'health', 'retail'].includes(idea.cat) ? 8 : 6,
      loan: 0, rate: 9, years: 7
    };
  };

  function renderTools(chosen, ctx, p, pack) {
    const opts = (pack === 'elite' ? chosen : chosen.slice(0, 1)).map((x, i) => `<option value="${i}">${e(x.idea.t)}</option>`).join('');
    const fields = [['price', TR('Preț mediu pe unitate (lei)')], ['margin', TR('Marjă de contribuție (%)')], ['units', TR('Volum lunar la regim stabil')], ['fixed', TR('Costuri fixe lunare (lei)')], ['capex', TR('Investiție inițială (lei)')], ['delay', TR('Luni până la prima vânzare')], ['ramp', TR('Luni de creștere până la volum')], ['loan', TR('Credit (lei)')], ['rate', TR('Dobândă anuală (%)')], ['years', TR('Durata creditului (ani)')]];
    return section(TR('Model financiar interactiv'), pack === 'elite' ? 'Elite · Pro' : 'Pro', TT`<div class="rp-tools no-export" id="rp-tools">
      ${pack === 'elite' ? TT`<label class="rp-tool-pick"><span>Direcție analizată</span><select id="tool-idea">${opts}</select></label>` : `<p class="rp-lead">${e(chosen[0].idea.t)}</p>`}
      <div class="rp-tool-grid">${fields.map(([k, l]) => `<label><span>${e(l)}</span><input type="number" step="any" min="0" id="tool-${k}" inputmode="decimal"></label>`).join('')}</div>
      <div class="rp-presets" role="group" aria-label="Scenarii rapide">
        <button type="button" class="rp-chipbtn" data-preset="price">Preț −15%</button><button type="button" class="rp-chipbtn" data-preset="demand">Cerere −30%</button><button type="button" class="rp-chipbtn" data-preset="delay">Întârziere de 3 luni</button><button type="button" class="rp-chipbtn" data-preset="cost">Costuri fixe +20%</button><button type="button" class="rp-chipbtn" data-preset="loan">Credit de 60% la 9%</button><button type="button" class="rp-chipbtn rp-chipbtn-reset" data-preset="reset">Resetează</button>
      </div>
      <div class="rp-tool-out" id="tool-out" aria-live="polite"></div>
      <p class="rp-small">Calculele folosesc ipotezele de mai sus și un model liniar de creștere. Rezultatele nu sunt prognoze. Dacă introduci un credit, rata se plătește din rezultatul lunar și se afișează acoperirea ratei (DSCR); băncile cer de regulă minimum 1,2–1,3.</p>
    </div>`, 'hyp');
  }

  function initTools(root) {
    const host = root.querySelector('#rp-tools'); if (!host || !lastReport) return;
    const { chosen, ctx, p, pack } = lastReport;
    const sel = host.querySelector('#tool-idea');
    const keys = ['price', 'margin', 'units', 'fixed', 'capex', 'delay', 'ramp', 'loan', 'rate', 'years'];
    let base;
    const inputs = Object.fromEntries(keys.map(k => [k, host.querySelector('#tool-' + k)]));
    const read = () => Object.fromEntries(keys.map(k => [k, Math.max(0, Number(inputs[k].value) || 0)]));
    const write = (q) => keys.forEach(k => { inputs[k].value = q[k]; });
    const load = () => { const x = chosen[sel ? Number(sel.value) : 0]; base = defaultsFor(x.idea, economics(x.idea, ctx, p)); write(base); render(); };
    const render = () => {
      const q = read(); const res = simulate(q);
      const out = host.querySelector('#tool-out');
      const fm = (n) => (n < 0 ? '−' : '') + moneyD(Math.abs(n));
      const cards = [
        [TR('Rezultat lunar la regim stabil'), fm(res.steadyNet), res.steadyNet >= 0 ? 'ok' : 'bad'],
        q.loan > 0 ? [TR('Rata lunară'), moneyD(res.pmt), 'n'] : null,
        q.loan > 0 ? [TR('Acoperirea ratei (DSCR)'), res.dscr === null ? '—' : res.dscr.toFixed(2).replace('.', ','), res.dscr !== null && res.dscr >= 1.3 ? 'ok' : res.dscr !== null && res.dscr >= 1.2 ? 'warn' : 'bad'] : null,
        q.loan > 0 ? [TR('Dobânzi totale'), moneyD(Math.max(0, res.interest)), 'n'] : null,
        [TR('Prag de rentabilitate lunară'), res.be ? TR('luna ') + res.be : TR('după luna 60'), res.be ? (res.be <= 12 ? 'ok' : 'warn') : 'bad'],
        [TR('Recuperarea investiției proprii'), res.pb ? TR('luna ') + res.pb : TR('după luna 60'), res.pb ? (res.pb <= 36 ? 'ok' : 'warn') : 'bad']
      ].filter(Boolean);
      const W = 640, H = 170, L = 8, R = 8, T = 10, B = 22;
      const lo = Math.min(...res.series, 0), hi = Math.max(...res.series, 0), span = (hi - lo) || 1;
      const X = (m) => L + (W - L - R) * m / 60, Y = (v) => T + (H - T - B) * (1 - (v - lo) / span);
      const pts = res.series.map((v, m) => `${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      out.innerHTML = TT`<div class="rp-kpis">${cards.map(([l, v, s]) => `<div class="rp-kpi rp-kpi-${s}"><span>${e(l)}</span><strong>${e(v)}</strong></div>`).join('')}</div>
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Cash-flow cumulat pe 60 de luni"><title>Cash-flow cumulat pe 60 de luni</title><line x1="${L}" x2="${W - R}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#171713" stroke-width="1.2"/><polyline fill="none" stroke="#d83a1c" stroke-width="2.2" points="${pts}"/><text x="${L}" y="${H - 6}" font-size="10" fill="#5c5c50">luna 0</text><text x="${W - R}" y="${H - 6}" font-size="10" text-anchor="end" fill="#5c5c50">luna 60</text></svg>`;
    };
    keys.forEach(k => inputs[k].addEventListener('input', render));
    if (sel) sel.addEventListener('change', load);
    host.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
      const t = b.dataset.preset, q = read();
      if (t === 'reset') { write(base); render(); return; }
      if (t === 'price') { q.margin = Math.max(0, Math.round((1 - (1 - q.margin / 100) / 0.85) * 100)); q.price = Math.round(q.price * 0.85); }
      if (t === 'demand') q.units = Math.round(q.units * 0.7 * 10) / 10;
      if (t === 'delay') q.delay += 3;
      if (t === 'cost') q.fixed = Math.round(q.fixed * 1.2);
      if (t === 'loan') { q.loan = Math.round(q.capex * 0.6); q.rate = 9; q.years = 7; }
      write(q); render();
    }));
    load();
  }

  /* ---------- Hartă de concurență ---------- */
  function renderCompetitors(top, ctx, ec, ref) {
    return section(TR('Hartă de concurență locală'), 'Pro', TT`<div class="rp-tools no-export" id="rp-comp" data-key="cf-comp-${e(ref)}-${e(top.idea.id)}" data-price="${Math.round(cv(ec.ticket))}" data-unit="${e(top.idea.unit)}">
      <p class="rp-lead">${e(top.idea.t)} în ${e(ctx.name)}</p>
      <p>Adaugă concurenții pe care i-ai identificat (Google Maps, anunțuri, vizite). Aplicația calculează prețul mediu și poziționarea ta.</p>
      <form class="rp-comp-form" id="comp-form"><label><span>Concurent</span><input id="comp-name" maxlength="60" required></label><label><span>Preț (lei)</span><input id="comp-price" type="number" min="0" step="any" required></label><label><span>Scor recenzii (1–5)</span><input id="comp-rating" type="number" min="1" max="5" step="0.1"></label><label><span>Distanță (km)</span><input id="comp-dist" type="number" min="0" step="0.1"></label><button type="submit" class="rp-chipbtn">Adaugă</button></form>
      <div id="comp-out"></div></div><p class="rp-small">Datele se păstrează doar în acest browser. Prețul de referință din model este ${money(ec.ticket)} pe ${e(top.idea.unit)}.</p>`);
  }
  function initCompetitors(root) {
    const host = root.querySelector('#rp-comp'); if (!host) return;
    const key = host.dataset.key, ref = Number(host.dataset.price);
    let list = store.get(key, []);
    const out = host.querySelector('#comp-out');
    const draw = () => {
      if (!list.length) { out.innerHTML = TR('<p class="rp-small">Nu ai adăugat încă niciun concurent.</p>'); return; }
      const prices = list.map(c => c.price), avg = prices.reduce((a, b) => a + b, 0) / prices.length;
      const diff = (ref / avg - 1) * 100;
      out.innerHTML = TT`<div class="rp-kpis"><div class="rp-kpi"><span>Concurenți</span><strong>${list.length}</strong></div><div class="rp-kpi"><span>Preț mediu</span><strong>${moneyD(avg)}</strong></div><div class="rp-kpi"><span>Interval</span><strong>${rangeD(Math.min(...prices), Math.max(...prices))}</strong></div><div class="rp-kpi rp-kpi-${Math.abs(diff) <= 15 ? 'ok' : 'warn'}"><span>Prețul tău din model față de medie</span><strong>${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(0)}%</strong></div></div>
      <div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Concurent</th><th>Preț</th><th>Recenzii</th><th>Distanță</th><th></th></tr></thead><tbody>${list.map((c, i) => TT`<tr><td>${e(c.name)}</td><td class="num">${moneyD(c.price)}</td><td class="num">${c.rating ? c.rating : '—'}</td><td class="num">${c.dist != null ? c.dist + ' km' : '—'}</td><td><button type="button" class="rp-chipbtn" data-del="${i}">Șterge</button></td></tr>`).join('')}</tbody></table></div>`;
      out.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { list.splice(Number(b.dataset.del), 1); store.set(key, list); draw(); }));
    };
    host.querySelector('#comp-form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = host.querySelector('#comp-name').value.trim(), price = Number(host.querySelector('#comp-price').value);
      if (!name || !(price >= 0)) return;
      const rt = Number(host.querySelector('#comp-rating').value), ds = host.querySelector('#comp-dist').value;
      list.push({ name, price, rating: rt >= 1 && rt <= 5 ? rt : null, dist: ds === '' ? null : Number(ds) });
      store.set(key, list.slice(-30)); list = list.slice(-30); ev.target.reset(); draw();
    });
    draw();
  }

  /* ---------- Documente, exporturi și e-mail ---------- */
  function templateVars(top, ctx, p, ec, bp) {
    const cf = cashflow(top.idea, ec);
    return {
      oras: ctx.name, judet: ctx.county, idee: top.idea.t, data: new Date().toLocaleDateString(CF_I18N.locale),
      capex: range(ec.capex[0], ec.capex[1]), mon: range(ec.mon[0], ec.mon[1]), goal: money(ec.refGoal) + TR(' net pe lună'),
      volum: `${ron(Math.ceil(ec.realist.units))} ${unitPM(top.idea.unit)}`, payback: cf.pb ? TR('luna ') + cf.pb + TR(' în modelul pe 36 de luni') : TR('după luna 36'),
      piata: TT`${ctx.tier.label}; putere de cumpărare ${ppLabels()[ctx.pp]}; concurență ${compLevel(top.idea, ctx)}`, risc: cap1(top.idea.riskText) + '.', calendar: rangeMonths(bp.totLo, bp.totHi)
    };
  }
  function renderDocuments(top, ctx, p, ec, pack) {
    const bp = blueprint(top.idea, ctx, p, ec);
    const ids = pack === 'elite' ? ['act', 'inchiriere', 'prestari', 'antecontract', 'credit', 'plan'] : ['act', 'inchiriere', 'prestari', 'plan'];
    const rows = ids.map(id => TT`<li><div><strong>${e(CF_TPL.docs[id].title)}</strong></div><button type="button" class="rp-chipbtn" data-tpl="${id}">Descarcă (.docx)</button></li>`).join('');
    return section(TR('Documente și șabloane'), pack === 'elite' ? 'Elite · Pro' : 'Pro', TT`<div class="no-export"><p>Modele orientative, completate cu datele din raport (oraș, proiect, investiție, calendar). Toate trebuie adaptate și verificate de un avocat, notar sau contabil.</p><ul class="rp-doclist">${rows}</ul></div>`, 'hyp');
  }

  function renderActionBar(pack, profile, ref) {
    return TT`<div class="rp-actions no-export" id="rp-actions"><h6>Salvează și trimite raportul</h6>
      <div class="rp-actions-row"><button type="button" class="button button-light" data-act="pdf">Descarcă PDF</button><button type="button" class="button button-outline" data-act="docx">Descarcă Word (.docx)</button><button type="button" class="button button-outline" data-act="html">Descarcă HTML</button><button type="button" class="button button-outline" data-act="mail">Trimite pe e-mail</button></div>
      <form class="rp-mailbox" id="rp-mailbox" hidden><label><span>Adresa de e-mail</span><input type="email" id="rp-mail-to" value="${e(profile.email)}" required></label><button type="submit" class="button button-light">Trimite raportul</button></form>
      <p class="rp-status" id="rp-status" role="status" aria-live="polite"></p></div>`;
  }

  function initActions(root) {
    if (!lastReport) return;
    const { profile, ref, pack, ctx } = lastReport;
    const status = root.querySelector('#rp-status');
    const say = (t, kind) => { status.textContent = t; status.dataset.kind = kind || ''; };
    const reportEl = () => root;
    const baseName = TT`Raport-CashFlow-${ref}`;
    const wrap = async (label, fn) => { say(label + '…'); try { const r = await fn(); if (r === 'declined') say(TR('Salvarea a fost refuzată.')); else if (r === 'unsupported') say(TR('Formatul nu poate fi salvat în acest mod de vizualizare.')); else say(TR('Gata. Fișierul a fost trimis către descărcare.'), 'ok'); } catch (err) { say(TR('Nu s-a putut genera fișierul. Verifică conexiunea și încearcă din nou.'), 'bad'); } };
    root.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'pdf') wrap(TR('Se generează PDF-ul (poate dura până la o jumătate de minut)'), async () => { const blob = await CF_EXPORT.buildPdf(reportEl(), (i, n) => say(TT`Se generează PDF-ul: secțiunea ${i + 1} din ${n}…`)); return CF_EXPORT.saveFile(baseName + '.pdf', blob); });
      if (a === 'docx') wrap(TR('Se generează documentul Word'), async () => { const blob = await CF_EXPORT.buildDocx(CF_EXPORT.domToBlocks(reportEl())); return CF_EXPORT.saveFile(baseName + '.docx', blob); });
      if (a === 'html') wrap(TR('Se pregătește fișierul HTML'), async () => CF_EXPORT.saveFile(baseName + '.html', CF_EXPORT.standaloneHtml(reportEl(), TR('Raport CashFlow ') + ctx.name)));
      if (a === 'mail') { const f = root.querySelector('#rp-mailbox'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); }
    }));
    root.querySelector('#rp-mailbox').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const to = root.querySelector('#rp-mail-to').value.trim();
      const cfg = window.CF_CONFIG || {};
      const subject = TT`Raportul tău CashFlow: ${ctx.name} (${ref})`;
      if (cfg.sendEndpoint) {
        say(TR('Se trimite e-mailul…'));
        try {
          const res = await CF_EXPORT.sendViaEndpoint(cfg.sendEndpoint, { to, subject, html: CF_EXPORT.standaloneHtml(reportEl(), subject), text: CF_EXPORT.plainSummary(reportEl()), ref, pack, sessionId: store.get('cf-session', null) });
          if (res.status === 503 || res.status === 404) throw new Error('off');
          if (res.ok) say(TT`Raportul a fost trimis la ${to}.`, 'ok');
          else say(res.data && res.data.error ? TT`Trimiterea a eșuat: ${res.data.error}` : TR('Trimiterea a eșuat. Încearcă din nou sau descarcă raportul.'), 'bad');
          return;
        } catch (err) { if (!err || err.message !== 'off') { say(TR('Serverul de e-mail nu a răspuns. Descarcă raportul și trimite-l manual.'), 'bad'); return; } }
      }
      const body = [TR('Bună,'), '', TT`Raportul CashFlow pentru ${ctx.name} (${ref}) este atașat. Rezumat:`, '', CF_EXPORT.plainSummary(reportEl()).slice(0, 1200), ''].join('\n');
      const href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.innerHTML = TT`Trimiterea automată nu este activată în această versiune (necesită serverul de e-mail din pachetul backend). Alternative: descarcă PDF-ul, apoi <a href="${e(href)}">deschide mesajul în aplicația ta de e-mail</a> și atașează fișierul; mesajul poate să nu se deschidă în toate aplicațiile. <button type="button" class="rp-chipbtn" id="rp-copysum">Copiază rezumatul</button>`;
      status.dataset.kind = 'warn';
      const cp = status.querySelector('#rp-copysum');
      if (cp) cp.addEventListener('click', async () => { try { await navigator.clipboard.writeText(body); cp.textContent = TR('Copiat'); } catch (_) { cp.textContent = TR('Nu s-a putut copia'); } });
    });
    root.querySelectorAll('[data-tpl]').forEach(b => b.addEventListener('click', async () => {
      const t = CF_TPL.docs[b.dataset.tpl]; if (!t) return;
      const ec = economics(lastReport.chosen[0].idea, ctx, lastReport.p), bp = blueprint(lastReport.chosen[0].idea, ctx, lastReport.p, ec);
      const blocks = t.build(templateVars(lastReport.chosen[0], ctx, lastReport.p, ec, bp));
      b.disabled = true; const old = b.textContent; b.textContent = TR('Se generează…');
      try { const blob = await CF_EXPORT.buildDocx(blocks.map(x => x.t === 'h' ? { t: 'h2', text: x.text } : x)); const r = await CF_EXPORT.saveFile(`${t.file}-${ref}.docx`, blob); b.textContent = r === 'saved' ? TR('Descărcat') : old; } catch (_) { b.textContent = TR('Eroare, încearcă din nou'); }
      setTimeout(() => { b.textContent = old; b.disabled = false; }, 2500);
    }));
    root.querySelectorAll('[data-chk]').forEach(c => c.addEventListener('change', () => { const s = store.get(c.dataset.key, {}); s[c.dataset.chk] = c.checked; store.set(c.dataset.key, s); }));
  }

  /* ---------- Întrebări despre raport (Claude) ---------- */
  function renderQA() {
    return TT`<section class="rp-sec no-export" id="rp-qa" hidden><div class="rp-sec-head"><div><span class="rp-kicker">Pro</span><h4>Întreabă despre raport</h4></div></div>
      <p>Pune o întrebare despre raportul tău. Răspunsul folosește doar conținutul raportului și poate conține greșeli; nu înlocuiește consultanța de specialitate.</p>
      <form class="rp-qa-form" id="qa-form"><input id="qa-input" maxlength="400" placeholder="ex. Ce autorizări îmi iau cel mai mult timp?" required><button type="submit" class="button button-light" id="qa-send">Întreabă</button></form>
      <div class="rp-qa-out" id="qa-out" aria-live="polite"></div></section>`;
  }
  async function initQA(root) {
    const sec = root.querySelector('#rp-qa'); if (!sec) return;
    let sample = null;
    try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (_) { sample = null; }
    if (!sample) return;
    sec.hidden = false;
    const out = sec.querySelector('#qa-out'), input = sec.querySelector('#qa-input'), btn = sec.querySelector('#qa-send');
    let ctl = null;
    sec.querySelector('#qa-form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const q = input.value.trim(); if (!q) return;
      const ctx = CF_EXPORT.plainSummary(root).slice(0, 14000);
      ctl = new AbortController(); btn.disabled = true; out.textContent = TR('Se gândește…');
      try {
        await sample(/*i18n:off*/`Ești consultant de afaceri. Răspunde în limba ${CF_I18N.langName()}, concis și precis, doar pe baza raportului de mai jos. Dacă răspunsul nu se află în raport, spune acest lucru și indică ce ar trebui verificat. Nu inventa cifre și nu oferi sfaturi juridice sau fiscale definitive.\n\nRAPORT:\n${ctx}\n\nÎNTREBARE: ${q}`, { signal: ctl.signal, cache: false, modelTier: 'quick', onText: ({ text }) => { out.textContent = text; } });
      } catch (err) {
        const code = err && err.code;
        out.textContent = code === 'not_granted' ? TR('Funcția nu este permisă în acest mod de vizualizare.') : code === 'rate_limited' ? TR('Prea multe cereri. Încearcă mai târziu.') : (err && err.text) || TR('Nu am putut obține un răspuns. Încearcă din nou.');
      } finally { btn.disabled = false; }
    });
  }

  /* ---------- Istoric local ---------- */
  function saveHistory(profile, ref, pack, name) {
    const list = store.get('cf-history', []).filter(h => h.ref !== ref);
    list.unshift({ ref, ts: Date.now(), pack, name, profile });
    store.set('cf-history', list.slice(0, 8));
    renderHistory();
  }
  function renderHistory() {
    const host = $('#history'); if (!host) return;
    const list = store.get('cf-history', []);
    if (!list.length) { host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    host.innerHTML = TT`<h6>Rapoartele tale recente (salvate doar în acest browser)</h6><ul>${list.map((h, i) => `<li><span><strong>${e(h.name)}</strong> · ${e(packageNames()[h.pack] || h.pack)} · ${e(new Date(h.ts).toLocaleDateString(CF_I18N.locale))}</span><button type="button" class="rp-chipbtn" data-open="${i}">Redeschide</button></li>`).join('')}</ul><button type="button" class="rp-chipbtn" id="hist-clear">Șterge istoricul</button>`;
    host.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => {
      const h = list[Number(b.dataset.open)]; if (!h) return;
      applyCountry(h.profile.country || 'RO').then(() => {
        Object.entries(h.profile).forEach(([k, v]) => { const f = form.elements[k]; if (f && f.type !== 'checkbox') f.value = v; });
        countySelect.dispatchEvent(new Event('change')); cityInput.value = h.profile.city; refreshCityHint();
        showReport(h.profile, false);
      });
    }));
    const clr = host.querySelector('#hist-clear'); if (clr) clr.addEventListener('click', () => { store.set('cf-history', []); renderHistory(); });
  }

  function renderValidation(chosen, ctx, p) {
    const blocks = chosen.map(x => {
      const ec = economics(x.idea, ctx, p);
      return TT`<div class="rp-valid"><h6>${e(x.idea.t)}</h6><ul class="rp-bullets">
        <li><strong>Test:</strong> ${e(x.idea.test)}.</li>
        <li><strong>Continuă dacă:</strong> cel puțin 3 din 10 contacte confirmă intenția de plată sau plătesc un avans în 30 de zile, la un preț de minimum ${money(ec.ticket * 0.9)} pe ${e(x.idea.unit)}.</li>
        <li><strong>Reevaluează dacă:</strong> prețul acceptat este sub ${money(ec.ticket * 0.85)} sau timpul real pe ${e(x.idea.unit)} depășește cu 25% ipoteza de ${x.idea.hpu.toString().replace('.', ',')} ore.</li>
      </ul></div>`;
    }).join('');
    return section(TR('Strategie de validare și criterii de decizie'), 'Elite', TT`<div class="rp-valid-grid">${blocks}</div><p class="rp-small">Pragurile sunt criterii propuse pentru decizie, nu valori de piață. Ajustează-le după primele conversații cu clienți.</p>`, 'hyp');
  }

  function renderRisks(chosen, ctx, p) {
    const items = [TT`<strong>Direcția prioritară:</strong> ${e(chosen[0].idea.riskText.charAt(0).toUpperCase() + chosen[0].idea.riskText.slice(1))}.`];
    if (ctx.tier.comp >= 2) items.push(TT`<strong>Local:</strong> ${e(ctx.name)} este un ${e(ctx.tier.label)}, deci concurența este densă, iar chiriile și salariile sunt mai ridicate. Diferențierea trebuie să fie clară din prima ofertă.`);
    else items.push(TT`<strong>Local:</strong> volumul cererii din ${e(ctx.name)} este limitat, deci pragul de rentabilitate se atinge cu un număr mic de clienți și dependența de câțiva dintre ei este un risc.`);
    if (ctx.pp === 0) items.push(TR('<strong>Preț:</strong> piața locală este sensibilă la preț. Ofertele premium au nevoie de dovezi concrete (recenzii, garanții, demonstrații).'));
    if (ctx.traits.includes('coast') || ctx.traits.includes('ski') || (ctx.traits.includes('tour') && chosen.some(x => (x.idea.aff.tour || 0) >= 2))) items.push(TR('<strong>Sezonalitate:</strong> cererea turistică variază pe parcursul anului. Planifică fluxul de numerar pentru lunile slabe.'));
    if (p.goal > 0) {
      const ec = economics(chosen[0].idea, ctx, p);
      if (ec.realist.load > 1) items.push(TT`<strong>Obiectiv:</strong> venitul net de ${money(p.goal)} depășește capacitatea la ${p.hours} ore pe săptămână pentru direcția prioritară. Prevede ore suplimentare sau un angajat.`);
    }
    if (!ctx.profiled) items.push(TR('<strong>Date:</strong> localitatea nu are profil dedicat, iar concluziile locale sunt mai puțin precise.'));
    return section(TR('Riscuri și puncte de atenție'), TR('Evaluare'), `<ul class="rp-bullets">${items.map(t => `<li>${t}</li>`).join('')}</ul>`);
  }

  function renderSources(ctx, pack) {
    const rows = [
      ['INS (baza TEMPO)', TT`Populație, câștiguri salariale și număr de firme pentru județul ${ctx.county} și pentru ${ctx.name}`],
      ['ONRC', TT`Număr de firme active pe codul CAEN al direcției alese, în județul ${ctx.county}`],
      [TT`Primăria ${ctx.name} (ghișeul unic)`, TR('Autorizații, taxe locale și reguli de funcționare pentru activitatea aleasă')],
      [TT`Camera de Comerț și Industrie ${ctx.county}`, TR('Studii de piață locale și contacte de afaceri')],
      [TR('Google Maps și platforme de recenzii'), TT`Audit al concurenților direcți din ${ctx.name}: număr, prețuri, recenzii`]
    ];
    if (!isRO()) { rows.length = 0; CY().sources.forEach(([a, b]) => rows.push([a, Lx(b)])); rows.push([TR('Google Maps și platforme de recenzii'), TT`Audit al concurenților direcți din ${ctx.name}: număr, prețuri, recenzii`]); }
    if (pack === 'elite') { if (isRO()) rows.push(['ANAF', TR('Regim fiscal (microîntreprindere, PFA), TVA și obligații de raportare')]); rows.push([TR('Evidențe de piață ale furnizorilor'), TR('Oferte reale pentru echipamente și consumabile')]); }
    return section(TT`Verificarea datelor pentru ${ctx.name}`, TR('Surse recomandate'), TT`<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Sursă</th><th>Ce verifici</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><td>${e(a)}</td><td>${e(b)}</td></tr>`).join('')}</tbody></table></div>`);
  }

  function renderMethod(pack) {
    return section(TR('Metodologie și limite'), TR('Transparență'), TT`
      <p>Fiecare direcție primește un indice de aliniere de la 0 la 100, calculat din patru componente: <strong>piață locală</strong> (35%), <strong>compatibilitate cu bugetul</strong> (25%), <strong>timp disponibil</strong> (20%) și <strong>potrivire cu profilul</strong> (20%: experiență, toleranță la risc, mod de lucru). Direcțiile al căror cost minim depășește bugetul sunt excluse. Indicele măsoară potrivirea și nu prognozează veniturile.</p>
      <ul class="rp-bullets">
        <li><strong>Date orientative:</strong> profilul orașului este o sinteză calitativă, cu dimensiuni rotunjite, și trebuie verificat cu surse oficiale.</li>
        <li><strong>Estimări:</strong> nivelul concurenței și puterea de cumpărare sunt aprecieri relative, nu statistici.</li>
        <li><strong>Ipoteze:</strong> investițiile, costurile, prețurile și marjele sunt intervale de lucru, ajustate pentru oraș, și trebuie înlocuite cu oferte și prețuri reale.</li>
      </ul>
      <p class="report-warning">${TR('Cifrele din raport sunt estimări orientative. Raportul nu constituie consultanță financiară, juridică sau fiscală și nu garantează profit.')}</p>` + (isRO() ? '' : `<p class="rp-small">${e(TT`Pentru ${Lx(CCS.nameLabels[COUNTRY])}, modelul pornește de la un set de costuri și prețuri de lucru convertite în euro cu un coeficient de cost pe țară (×${CY().costIdx.toFixed(2).replace('.', ',')} față de nivelul de referință), iar salariile, formele juridice, taxele și finanțările sunt cele ale țării. Orașele din listă au peste 20.000 de locuitori; profilul economic al fiecărui oraș este derivat prin reguli din poziție, dimensiune și funcție administrativă, nu din statistici locale. Toate valorile sunt orientative și se confirmă cu surse oficiale.`)}</p>`));
  }

  /* ---------- Răspunsuri directe, în funcție de profil ---------- */
  function renderAnswer(chosen, ctx, p, profile) {
    const top = chosen[0], idea = top.idea, ec = economics(idea, ctx, p), s = top.s;
    const mid = (ec.capex[0] + ec.capex[1]) / 2;
    const ceil = p.budget[1] >= 20000000 ? p.budget[0] * 1.5 : p.budget[1];
    const load = ec.realist.load, maxNet = ec.capacity * ec.realist.nu - ec.fixed;
    const hrsNeeded = idea.maxU ? null : Math.ceil(ec.realist.units / 4.33 * idea.hpu);
    const unitN = Math.ceil(ec.realist.units);
    const fits = ec.capex[1] <= ceil ? 'ok' : ec.capex[0] <= ceil ? 'part' : 'no';
    const verdictKey = (load <= 0.8 && fits === 'ok') ? 'go' : (load <= 1.25 && fits !== 'no') ? 'step' : 'adjust';
    const head = {
      go: [TR('Pornește'), TR('Profilul tău se potrivește cu direcția aleasă, iar cifrele încap în bugetul și timpul declarat.')],
      step: [TR('Pornește etapizat'), TR('Direcția merită, dar începe mic: bugetul sau timpul sunt la limită pentru obiectivul tău.')],
      adjust: [TR('Ajustează înainte să investești'), TR('Pentru obiectivul și resursele declarate, cifrele nu se închid încă. Mai jos vezi ce poți schimba.')]
    }[verdictKey];
    const cards = [];
    // 1. Ce să faci
    const why = whyLines(idea, ctx)[0];
    const exp = ['Pentru un început fără experiență, direcția are un test simplu de făcut fără investiție mare.', 'Experiența ta din domeniu este un avantaj: poți cere un preț mai bun de la început.', 'Faptul că ai mai avut o afacere te ajută la partea de prețuri, clienți și cash-flow.'][Math.min(2, p.skill === 1 ? 1 : p.skill === 0 ? 0 : 2)];
    cards.push([TR('Ce să faci'), TT`<strong>${e(idea.t)}</strong> în ${e(ctx.name)}. ${e(why)} ${e(TR(exp))}`]);
    // 2. Cât costă
    const costTxt = fits === 'ok'
      ? TT`Investiția inițială este de ${range(ec.capex[0], ec.capex[1])} și încape în bugetul tău (${e(BL(profile.budget))}). Poți păstra aproximativ ${money(Math.max(0, ceil - mid))} ca rezervă.`
      : fits === 'part'
        ? TT`Investiția este de ${range(ec.capex[0], ec.capex[1])}. Partea de jos a intervalului încape în buget, partea de sus nu. Pornește cu varianta minimă (${money(ec.capex[0])}) și adaugă echipament sau stoc doar după primii clienți plătitori.`
        : TT`Investiția de ${range(ec.capex[0], ec.capex[1])} depășește bugetul declarat (${e(BL(profile.budget))}). Alege o direcție mai ieftină din cele de mai jos sau mărește bugetul.`;
    cards.push([TR('Cât costă'), costTxt]);
    // 3. Ce poți câștiga
    let earn;
    if (!Number.isFinite(ec.realist.units)) earn = TR('La prețurile estimate, marja nu acoperă costurile fixe. Crește prețul sau reduce costurile înainte de lansare.');
    else if (load <= 1) earn = TT`Pentru ${money(ec.refGoal)} net pe lună ai nevoie de aproximativ ${ron(unitN)} × „${e(unitBase(idea.unit))}” pe lună, adică ${Math.round(load * 100)}% din ce poți face la orele declarate.${hrsNeeded ? TT` Asta înseamnă cam ${hrsNeeded} ore pe săptămână.` : ''}`;
    else earn = TT`Pentru ${money(ec.refGoal)} net pe lună ar trebui ${ron(unitN)} × „${e(unitBase(idea.unit))}” pe lună, mai mult decât poți face la orele declarate (${Math.round(load * 100)}% din capacitate). Realist, la timpul tău ajungi la aproximativ ${money(Math.max(0, maxNet * 0.6))} net pe lună; pentru ținta completă ai nevoie de ${hrsNeeded ? TT`aproximativ ${hrsNeeded} ore pe săptămână` : TR('mai multă capacitate')} sau de un ajutor.`;
    cards.push([TR('Ce poți câștiga realist'), earn]);
    // 4. Primul pas
    const step = p.risk === 0 ? TR('Testează fără să cheltui: caută 3 clienți care plătesc un avans sau o precomandă.') : p.risk === 2 ? TR('Fă un pilot scurt cu preț real, apoi mărește investiția în pași.') : TR('Fă un test controlat de 30 de zile cu 3–5 clienți plătitori.');
    cards.push([TR('Primul pas, săptămâna aceasta'), TT`${e(cap1(idea.test))}. ${e(step)}`]);
    // 5. Atenție la
    const subs = ['local', 'capital', 'time', 'profile'];
    const worst = subs.reduce((a, b) => s[b] < s[a] ? b : a);
    const warnWeak = {
      local: TR('Cererea locală este slabă pentru această direcție: validează cu 10 clienți înainte să investești.'),
      capital: TR('Bugetul este punctul sensibil: etapizează cheltuielile și păstrează o rezervă de 2–3 luni de costuri fixe.'),
      time: TR('Timpul este punctul sensibil: nu începe cu mai mult volum decât poți livra la calitate bună.'),
      profile: TR('Potrivirea cu experiența și riscul este mai slabă: începe cu un colaborator sau cu un client-pilot care te ghidează.')
    }[worst];
    const warnOk = {
      local: TR('Cererea locală este acceptabilă, dar cel mai puțin sigură dintre factori: confirm-o cu 10 conversații înainte de investiția principală.'),
      capital: TR('Nu ai probleme majore; păstrează totuși o rezervă de 2–3 luni de costuri fixe.'),
      time: TR('Nu ai probleme majore; ține evidența orelor reale în prima lună și ajustează volumul.'),
      profile: TR('Nu ai probleme majore; un client-pilot te ajută să-ți confirmi prețul și oferta.')
    }[worst];
    const warn = s[worst] < 60 ? warnWeak : warnOk;
    cards.push([TR('Atenție la'), TT`${e(idea.riskText.charAt(0).toUpperCase() + idea.riskText.slice(1))}. ${e(warn)}`]);
    // 6. Alternative, fiecare cu rolul ei
    const roles = [];
    const mids = chosen.map(x => { const c = economics(x.idea, ctx, p).capex; return (c[0] + c[1]) / 2; });
    const cheapest = mids.indexOf(Math.min(...mids));
    const bigger = chosen.reduce((bi, x, i) => (x.idea.scale > chosen[bi].idea.scale ? i : bi), 0);
    chosen.slice(1).forEach((x, k) => {
      const i = k + 1; let role;
      if (i === cheapest && i !== 0) role = TR('cea mai ieftină de pornit');
      else if (i === bigger && i !== 0) role = TR('cu cel mai mare potențial de creștere');
      else role = x.s.local >= chosen[0].s.local ? TR('cu cererea locală cea mai bună') : TR('o variantă mai sigură');
      roles.push(TT`<li><strong>${e(x.idea.t)}</strong> — ${e(role)} (potrivire ${Math.round(x.s.total)}/100, ${range(...economics(x.idea, ctx, p).capex)}).</li>`);
    });
    cards.push([TR('Dacă vrei alternativă'), `<ul class="rp-bullets">${roles.join('')}</ul>`]);
    return `<div class="rp-answer rp-answer-${verdictKey}"><div class="rp-answer-head"><span class="rp-verdict">${e(head[0])}</span><p>${e(head[1])}</p></div><div class="rp-answer-grid">${cards.map(([q, a]) => `<div class="rp-qa-card"><h6>${e(q)}</h6><p>${a}</p></div>`).join('')}</div></div>`;
  }


  // Afacere existentă (Elite): încasări reale, grafic, diagnostic și plan de îmbunătățire.
  function bizSeries(profile) {
    const rows = [];
    for (let i = 1; i <= 6; i++) {
      const r = profile['bizRev' + i], c = profile['bizCost' + i];
      const hasR = r !== undefined && r !== '' && !isNaN(Number(r)), hasC = c !== undefined && c !== '' && !isNaN(Number(c));
      if (hasR || hasC) rows.push({ i, rev: hasR ? Number(r) : 0, cost: hasC ? Number(c) : 0 });
    }
    return rows;
  }
  function monthLabels(n) {
    const out = [], d = new Date(); d.setDate(1);
    for (let k = n; k >= 1; k--) { const x = new Date(d.getFullYear(), d.getMonth() - k, 1); out.push(x.toLocaleDateString((window.CF_I18N && CF_I18N.locale) || 'ro-RO', { month: 'short' })); }
    return out;
  }
  function bizChart(rows, labels) {
    const W = 640, H = 300, L = 54, R = 14, T = 22, B = 44, iw = W - L - R, ih = H - T - B;
    const vals = rows.flatMap(r => [r.rev, r.cost, r.rev - r.cost]);
    let mx = Math.max(1, ...vals), mn = Math.min(0, ...vals);
    const raw = (mx - mn) / 4 || 1, pw = Math.pow(10, Math.floor(Math.log10(raw))), nf = raw / pw, stp = (nf <= 1 ? 1 : nf <= 2 ? 2 : nf <= 2.5 ? 2.5 : nf <= 5 ? 5 : 10) * pw;
    mx = Math.ceil(mx / stp) * stp; mn = Math.floor(mn / stp) * stp; if (mn < 0) mn -= stp * 0.35; const span = mx - mn || 1;
    const y = v => T + ih - ((v - mn) / span) * ih, y0 = y(0);
    const step = iw / rows.length, bw = Math.min(26, step / 3);
    const nice = v => { const a = Math.abs(v), t = a >= 1000 ? Math.round(a / 100) / 10 + 'k' : String(Math.round(a)); return (v < 0 ? '−' : '') + t; };
    let g = '';
    for (let v = Math.ceil(mn / stp) * stp; v <= mx + 1e-9; v += stp) { const yy = y(v); g += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="#d5d3c6" stroke-width="1"/><text x="${L - 8}" y="${yy + 3}" text-anchor="end" font-size="10" fill="#6a6a60">${nice(v)}</text>`; }
    g += `<line x1="${L}" x2="${W - R}" y1="${y0}" y2="${y0}" stroke="#25251e" stroke-width="1.2"/>`;
    let bars = '', pts = [];
    rows.forEach((r, k) => {
      const cx = L + step * k + step / 2, res = r.rev - r.cost;
      bars += `<rect x="${cx - bw - 1}" y="${Math.min(y(r.rev), y0)}" width="${bw}" height="${Math.abs(y0 - y(r.rev))}" fill="#3d8f5a"><title>${e(TR('Încasări'))}: ${r.rev}</title></rect>`;
      bars += `<rect x="${cx + 1}" y="${Math.min(y(r.cost), y0)}" width="${bw}" height="${Math.abs(y0 - y(r.cost))}" fill="#a02a3d"><title>${e(TR('Cheltuieli'))}: ${r.cost}</title></rect>`;
      pts.push([cx, y(res)]);
      bars += `<text x="${cx}" y="${H - B + 16}" text-anchor="middle" font-size="10" fill="#4a4a42">${e(labels[r.i - 1] || ('L' + r.i))}</text>`;
      bars += `<text x="${cx}" y="${y(res) + (res >= 0 ? -8 : 15)}" text-anchor="middle" font-size="10" font-weight="700" stroke="#fbfaf3" stroke-width="3" paint-order="stroke" fill="${res >= 0 ? '#1f6a3b' : '#a02a3d'}">${res > 0 ? '+' : ''}${nice(res)}</text>`;
    });
    const line = pts.length > 1 ? `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#161613" stroke-width="2" stroke-dasharray="5 3"/>` : '';
    const dots = pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#161613"/>`).join('');
    return `<figure class="biz-chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(TR('Încasări, cheltuieli și rezultat lunar'))}">${g}${bars}${line}${dots}</svg>
      <figcaption><span><i style="background:#3d8f5a"></i>${e(TR('Încasări'))}</span><span><i style="background:#a02a3d"></i>${e(TR('Cheltuieli'))}</span><span><i class="ln"></i>${e(TR('Rezultat (încasări − cheltuieli)'))}</span></figcaption></figure>`;
  }
  function renderBusiness(profile, ctx, top, ec) {
    const cuiRaw = (profile.bizCui || '').trim(), name = (profile.bizName || '').trim();
    const rows = bizSeries(profile);
    if (!cuiRaw && !name && !rows.length) return '';
    const cui = cuiDigits(cuiRaw), ok = cuiRaw ? cuiValid(cuiRaw) : false;
    const months = Number(profile.bizMonths) || 0, prob = profile.bizProblem || '';
    const idBlock = `<div class="biz-id" id="biz-id" data-cui="${e(cui)}"><dl class="rp-meta">
      <div><dt>${TR('Afacere')}</dt><dd>${e(name || '—')}</dd></div>
      <div><dt>CUI</dt><dd>${e(cuiRaw || '—')} ${cuiRaw ? (ok ? '✓' : '✗') : ''}</dd></div>
      ${months ? `<div><dt>${TR('Vechime')}</dt><dd>${months} ${TR('luni')}</dd></div>` : ''}
      ${prob ? `<div><dt>${TR('Problema principală')}</dt><dd>${e(TR(prob))}</dd></div>` : ''}</dl>
      <p class="rp-small" id="biz-live">${ok ? TR('Se caută datele publice ale firmei (ANAF)…') : (cuiRaw ? TR('CUI invalid: verifică-l pentru a putea căuta firma.') : '')}</p></div>`;

    let body = idBlock;
    const sum = (a, f) => a.reduce((t, x) => t + f(x), 0), avg = (a, f) => a.length ? sum(a, f) / a.length : 0;
    const lastN = rows.slice(-3), firstN = rows.slice(0, Math.min(3, Math.max(1, rows.length - 3)));
    let gap = 0, lever = [];
    if (rows.length >= 1) {
      const aRev = avg(rows, x => x.rev), aCost = avg(rows, x => x.cost), aRes = aRev - aCost;
      const lRev = avg(lastN, x => x.rev), lCost = avg(lastN, x => x.cost); gap = lCost - lRev;
      const tot = sum(rows, x => x.rev - x.cost), lossMonths = rows.filter(x => x.rev < x.cost).length;
      const trend = (rows.length >= 4) ? { rev: avg(rows.slice(-2), x => x.rev) / Math.max(1, avg(rows.slice(0, 2), x => x.rev)) - 1, cost: avg(rows.slice(-2), x => x.cost) / Math.max(1, avg(rows.slice(0, 2), x => x.cost)) - 1 } : null;
      const margin = lRev > 0 ? (lRev - lCost) / lRev * 100 : null;
      const ratio = lRev > 0 ? lCost / lRev : null;
      const labels = monthLabels(6);
      const kpi = (k, v, c) => `<div class="biz-kpi${c ? ' ' + c : ''}"><span>${e(k)}</span><strong>${v}</strong></div>`;
      body += `<h5>${TR('Cum stă afacerea acum')}</h5>${bizChart(rows, labels)}
        <div class="biz-kpis">${kpi(TR('Încasări medii / lună'), money(aRev))}${kpi(TR('Cheltuieli medii / lună'), money(aCost))}${kpi(TR('Rezultat mediu / lună'), (aRes >= 0 ? '+' : '−') + money(Math.abs(aRes)), aRes >= 0 ? 'good' : 'bad')}${kpi(TR('Rezultat cumulat'), (tot >= 0 ? '+' : '−') + money(Math.abs(tot)), tot >= 0 ? 'good' : 'bad')}${kpi(TR('Luni pe pierdere'), `${lossMonths} / ${rows.length}`, lossMonths ? 'bad' : 'good')}${ratio != null ? kpi(TR('Cheltuieli la 1 leu încasat'), ratio.toFixed(2).replace('.', ',') + ' lei', ratio > 1 ? 'bad' : 'good') : ''}</div>`;
      // diagnostic
      const dx = [];
      if (trend) {
        if (trend.rev < -0.1) dx.push(TT`Încasările au scăzut cu ${Math.round(-trend.rev * 100)}% de la începutul perioadei.`);
        else if (trend.rev > 0.1) dx.push(TT`Încasările cresc (+${Math.round(trend.rev * 100)}%), dar tot nu acoperă cheltuielile, deci problema e în costuri sau în preț.`);
        else dx.push(TR('Încasările sunt aproape constante: afacerea nu crește singură.'));
        if (trend.cost > 0.1) dx.push(TT`Cheltuielile au crescut cu ${Math.round(trend.cost * 100)}%.`);
        else if (trend.cost < -0.1) dx.push(TT`Cheltuielile au scăzut cu ${Math.round(-trend.cost * 100)}%.`);
      }
      if (gap > 0) dx.push(TT`În ultimele ${lastN.length} luni pierzi în medie ${money(gap)} pe lună. Pragul de rentabilitate cere +${Math.round(gap / Math.max(1, lRev) * 100)}% încasări sau −${Math.round(gap / Math.max(1, lCost) * 100)}% cheltuieli.`);
      else dx.push(TT`În ultimele ${lastN.length} luni afacerea acoperă cheltuielile (rest ${money(-gap)} pe lună, marjă ${Math.round(margin || 0)}%). Prioritatea e creșterea marjei și a volumului.`);
      body += `<h5>${TR('Ce arată cifrele tale')}</h5>${`<ul class="rp-bullets">${dx.map(t => `<li>${t}</li>`).join('')}</ul>`}`;
      // pârghii cuantificate
      const costCut = Math.round(lCost * 0.10 / 10) * 10, price = Math.round(lRev * 0.05 / 10) * 10;
      const revFall = trend && trend.rev < -0.1 ? Math.round((avg(rows.slice(0, 2), x => x.rev) - avg(rows.slice(-2), x => x.rev)) / 3 / 10) * 10 : 0;
      const mk = Math.round(lRev * 0.10 / 10) * 10;
      lever = [
        { t: TR('Reduci costurile fără să afectezi vânzările'), d: TR('Revizuiești toate cheltuielile lunare și renegociezi chiria, furnizorii, abonamentele. Taie ce nu aduce clienți.'), v: costCut },
        { t: TR('Ajustezi prețul cu 5%'), d: TR('Un preț mai mare, cu o ofertă mai clară (pachete, bonusuri), crește încasările fără clienți noi.'), v: price },
        revFall > 0 ? { t: TR('Reactivezi clienții pierduși'), d: TR('Contactezi clienții din ultimele 12 luni cu o ofertă personală. Țintă: recuperezi o treime din scădere.'), v: revFall } : null,
        { t: TR('Marketing pe rețele sociale, pe ce funcționează'), d: TR('Plan din secțiunea „Marketing” a raportului: clipuri constante, recenzii, oferte cu termen și reclame testate.'), v: mk },
        { t: TR('Încasezi mai repede'), d: TR('Avans de 30–50% la comandă, plată la livrare, facturi cu termen scurt. Nu schimbă rezultatul, dar reduce presiunea pe numerar.'), v: 0 }
      ].filter(Boolean);
      const totalV = lever.reduce((t, x) => t + x.v, 0);
      body += `<h5>${TR('Cum o îmbunătățim (din cifrele tale)')}</h5><div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${TR('Pârghie')}</th><th>${TR('Ce faci')}</th><th>${TR('Impact estimat / lună')}</th></tr></thead><tbody>${lever.map(x => `<tr><td><strong>${x.t}</strong></td><td>${x.d}</td><td>${x.v ? '≈ +' + money(x.v) : '—'}</td></tr>`).join('')}</tbody></table></div>
        <p class="rp-small">${gap > 0 ? TT`Dacă aplici primele patru, impactul cumulat estimat este de ${money(totalV)} pe lună, față de o pierdere de ${money(gap)}.` : TR('Estimările sunt orientative și se aplică pe baza ultimelor luni.')} ${TR('Efectele nu sunt garantate și depind de piață.')}</p>`;
      // proiecție 90 zile
      const cutR = gap > 0 ? 0.10 : 0.05, grow = 0.06;
      const proj = [1, 2, 3].map(n => { const rr = lRev * Math.pow(1 + grow, n), cc = lCost * (1 - cutR * Math.min(1, n / 2)); return { n, rr, cc, res: rr - cc }; });
      body += `<h5>${TR('Proiecție pe 90 de zile (estimare, cu planul aplicat)')}</h5><div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${TR('Luna')}</th><th>${TR('Încasări')}</th><th>${TR('Cheltuieli')}</th><th>${TR('Rezultat')}</th></tr></thead><tbody>${proj.map(r => `<tr><td><strong>+${r.n}</strong></td><td>${money(r.rr)}</td><td>${money(r.cc)}</td><td><strong>${r.res >= 0 ? '+' : '−'}${money(Math.abs(r.res))}</strong></td></tr>`).join('')}</tbody></table></div>
        <p class="rp-small">${TR('Ipoteze: costuri reduse treptat cu 5–10% în primele 2 luni și încasări +6% pe lună. Sunt ipoteze de lucru, nu promisiuni.')}</p>`;
    } else {
      body += `<p class="rp-small">${TR('Completează încasările și cheltuielile din ultimele luni în formular pentru grafic și diagnostic exact.')}</p>`;
    }
    const steps = {
      'Vânzări prea mici': [TR('Verifică de unde vin clienții actuali și care canal aduce cel mai bine.'), TR('Compară prețul și oferta cu 5 concurenți din zonă; testează o ofertă clară, cu preț fix.'), TR('Cere 10 recenzii de la clienți mulțumiți și afișează-le.')],
      'Costuri prea mari': [TR('Listează toate cheltuielile lunare și taie, pentru 30 de zile, tot ce nu aduce clienți.'), TR('Renegociază chiria și furnizorii; cere oferte concurente.'), TR('Transformă costurile fixe în variabile unde se poate (colaboratori, comision).')],
      'Puțini clienți noi': [TR('Măsoară costul de achiziție al unui client pe fiecare canal (reclame, recomandări, Google Maps).'), TR('Completează profilul Google Business și cere recenzii.'), TR('Fă un parteneriat local care să trimită clienți constant.')],
      'Probleme de cash-flow': [TR('Cere avans sau plata la livrare; scurtează termenele de încasare.'), TR('Prioritizează plățile: taxe și salarii înaintea celor flexibile.'), TR('Ține o proiecție de numerar pe 13 săptămâni, actualizată săptămânal.')],
      'Concurență puternică': [TR('Alege o nișă sau un segment pe care concurenții îl ignoră și specializează-te acolo.'), TR('Diferențiază-te prin garanție, viteză sau serviciu; nu doar prin preț.'), TR('Fidelizează clienții existenți: ei costă mai puțin decât cei noi.')],
      'Echipă / operațiuni': [TR('Scrie procesele-cheie pe o pagină și stabilește cine răspunde de fiecare.'), TR('Elimină sarcinile care nu aduc bani sau nu protejează calitatea.'), TR('Măsoară 3 indicatori săptămânal (comenzi, încasări, reclamații).')]
    }[prob] || [TR('Începe cu cifrele: încasări, cheltuieli și numărul de clienți pe ultimele 6 luni.'), TR('Identifică un singur blocaj principal și rezolvă-l în 30 de zile.')];
    body += `<h5>${TR('Plan de redresare pe 30 de zile')}</h5><ul class="rp-bullets">${steps.map(t => `<li>${t}</li>`).join('')}</ul>`;
    const capLo = ec && ec.capex ? money(ec.capex[0]) : '', capHi = ec && ec.capex ? money(ec.capex[1]) : '';
    body += `<h5>${TR('Repari, schimbi direcția sau închizi?')}</h5><div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${TR('Decizie')}</th><th>${TR('Când are sens')}</th></tr></thead><tbody>
      <tr><td><strong>${TR('Repari')}</strong></td><td>${TR('Ai clienți și încasări constante, iar pierderea vine dintr-un blocaj clar (preț, costuri, un canal slab).')}</td></tr>
      <tr><td><strong>${TR('Schimbi direcția')}</strong></td><td>${top ? TT`Cererea din ${e(ctx.name)} nu susține oferta actuală. Direcția prioritară din raport (${e(top.idea.t)}) cere o investiție de ${capLo}–${capHi}.` : ''}</td></tr>
      <tr><td><strong>${TR('Închizi sau suspenzi')}</strong></td><td>${TR('Pierderea lunară continuă după 90 de zile de măsuri și nu există un plan clar de creștere. Consultă un contabil pentru suspendare, dizolvare sau radiere.')}</td></tr>
    </tbody></table></div>`;
    const q = encodeURIComponent(name || cui);
    const links = [
      ['ANAF · Verificare firmă (TVA, stare)', 'https://www.anaf.ro/RegistruTVA/'],
      ['Ministerul Finanțelor · Situații financiare', 'https://mfinante.gov.ro/apps/infocodfiscal.html'],
      ['Registrul Comerțului · ONRC', 'https://www.onrc.ro/'],
      ['Portal Just · Dosare ale firmei', 'https://portal.just.ro/'],
      ['Google Maps · Recenzii și concurență', 'https://www.google.com/maps/search/' + q],
      ['Google · Ce se spune online', 'https://www.google.com/search?q=' + q]
    ].map(([t, u]) => `<li><a href="${e(u)}" target="_blank" rel="noopener noreferrer">${e(TR(t))}</a></li>`).join('');
    body += `<h5>${TR('Verifică firma în surse oficiale')}</h5><ul class="rp-bullets">${links}</ul>
      <p class="rp-small">${TR('Analiza se bazează pe cifrele introduse de tine și pe datele publice disponibile; nu înlocuiește un audit contabil sau consultanța unui avocat.')}</p>`;
    return section(TR('Research despre afacerea ta'), 'Elite', body, 'hyp');
  }
  async function initBiz(root) {
    const box = root.querySelector('#biz-id'); if (!box) return;
    const cui = box.dataset.cui, live = box.querySelector('#biz-live');
    if (!cui || !live || !cuiValid(cui)) return;
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 6000);
      const d = new Date().toISOString().slice(0, 10);
      const r = await fetch('https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([{ cui: Number(cui), data: d }]), signal: ctl.signal });
      clearTimeout(t); const j = await r.json(); const f = (j.found || [])[0];
      if (!f) { live.textContent = TR('Firma nu a fost găsită în baza ANAF. Verifică CUI-ul.'); return; }
      const g = f.date_generale || {}, tva = f.inregistrare_scop_Tva || {}, inact = f.stare_inactiv || {};
      const rows = [[TR('Denumire (ANAF)'), g.denumire], [TR('Adresă'), g.adresa], [TR('Stare'), g.stare_inregistrare], [TR('Cod CAEN'), g.cod_CAEN], [TR('Plătitor TVA'), tva.scpTVA ? TR('Da') : TR('Nu')], [TR('Inactiv fiscal'), inact.statusInactivi ? TR('Da') : TR('Nu')]].filter(x => x[1]);
      live.innerHTML = `<strong>${TR('Date publice ANAF')}</strong><dl class="rp-meta">${rows.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(String(v))}</dd></div>`).join('')}</dl>`;
    } catch (_) { live.textContent = TR('Căutarea automată nu a putut fi făcută din browser. Folosește linkurile oficiale de mai jos.'); }
  }
  /* ---------- raportul ---------- */
  const escRx = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function localizeHtml(html, region) {
    const gl = CY().glossary, keys = Object.keys(gl).filter(k => k !== 'II').sort((a, b) => b.length - a.length);
    const rx = new RegExp('(?<![\\p{L}\\p{N}_])(' + keys.map(escRx).join('|') + ')(?![\\p{L}\\p{N}_])', 'gu');
    const rg = region ? new RegExp('(?:jude[țt]ul|provincia d[ie]|county of|d[ée]partement(?: d[eu]s?)?|Landkreis|Kreis)\\s+' + escRx(region) + '|' + escRx(region) + ' [Cc]ounty', 'g') : null;
    return html.split(/(<[^>]*>)/).map(part => part.charAt(0) === '<' ? part : (rg ? part.replace(rg, region) : part).replace(rx, (m) => gl[m]).replace(/\((?:lei|RON)\)/g, '(€)').replace(/(\d[\d.]*)\s*(?:de\s+)?(?:lei|Lei|RON)(?![\p{L}])/gu, (m, n) => moneyD(parseInt(n.replace(/\./g, ''), 10) / (CCS.FX || 5)))).join('');
  }
  function buildReport(profile) {
    COUNTRY = profile.country || 'RO';
    const html = buildReportRaw(profile);
    return isRO() ? html : localizeHtml(html, lastReport && lastReport.ctx ? lastReport.ctx.county : '');
  }
  function buildReportRaw(profile) {
    const pack = profile.package;
    const p = parseProfile(profile);
    const ctx = buildContext(profile);
    const chosen = chooseIdeas(ctx, p);
    const top = chosen[0];
    const topEc = economics(top.idea, ctx, p);
    const subs = ['local', 'capital', 'time', 'profile'];
    const best = subs.reduce((a, b) => top.s[b] > top.s[a] ? b : a);
    const worst = subs.reduce((a, b) => top.s[b] < top.s[a] ? b : a);
    const traitNames = ctx.traits.slice(0, 3).map(t => D.traitLabels[t]).join(', ');
    const date = new Date().toLocaleDateString(CF_I18N.locale, { day: 'numeric', month: 'long', year: 'numeric' });

    const summaryPoints = [
      TT`<strong>Piața ${e(ctx.name)}:</strong> ${ctx.traits.length ? TT`${e(ctx.tier.label)} cu repere economice în ${e(traitNames)}.` : TT`${e(ctx.tier.label)} fără repere economice distincte în baza de profiluri.`} Puterea de cumpărare este ${e(ppLabels()[ctx.pp])}.`,
      TT`<strong>Investiție:</strong> ${range(topEc.capex[0], topEc.capex[1])} pentru direcția prioritară, față de bugetul declarat ${e(BL(profile.budget))}.`,
      p.goal > 0
        ? (Number.isFinite(topEc.realist.units) ? TT`<strong>Obiectiv:</strong> ${money(p.goal)} net pe lună înseamnă aproximativ ${ron(Math.ceil(topEc.realist.units))} × „${e(unitBase(top.idea.unit))}” pe lună${topEc.realist.load > 1 ? TT`, mai mult decât acoperi la ${e(TR(profile.hours || '').toLowerCase())}; vezi răspunsul de mai jos` : TT`, adică ${Math.round(topEc.realist.load * 100)}% din capacitatea ta`}.` : TR('<strong>Obiectiv:</strong> marja estimată nu acoperă costurile fixe; ajustează prețul înainte de lansare.'))
        : TR('<strong>Obiectiv:</strong> nu ai declarat un venit lunar țintă, deci calculele folosesc un reper de ') + money(topEc.refGoal) + TR(' net pe lună, potrivit bugetului ales.')
    ];

    const summary = TT`
      <div class="rp-summary">
        <div class="rp-hero-score"><strong>${Math.round(top.s.total)}</strong><span>${TR('Potrivire cu profilul tău')}<br>${TR('direcția prioritară')}</span></div>
        <div>
          <p class="rp-lead">${TT`Pentru profilul tău în ${e(ctx.name)}, direcția cu cea mai bună potrivire este <em>${e(top.idea.t)}</em>. Punctul tău forte: ${e(scoreLabels()[best])}. Cel mai mult merită atenție: ${e(scoreLabels()[worst])}.`}</p>
          <ul class="rp-bullets">${summaryPoints.map(t => `<li>${t}</li>`).join('')}</ul>
        </div>
      </div>`;

    const ref = refCode(profile, ctx);
    lastReport = { profile, ctx, p, chosen, pack, ref };
    const parts = [];
    const elite = pack === 'elite', notStarter = pack !== 'starter';
    const topEcX = economics(top.idea, ctx, p);
    let prefNote = '';
    if (p.pref && !chosen.some(x => x.s.prefMatch && !x.s.overBudget)) {
      const pool = IDEAS().filter(i => p.pref.type === 'sub' ? i.sub === p.pref.key : i.cat === p.pref.key);
      if (pool.length) {
        const minCap = Math.min(...pool.map(i => i.cap[0] * ctx.costMul));
        const label = p.pref.type === 'sub' ? D.subLabels[p.pref.key] : D.catLabels[p.pref.key];
        prefNote = TT`<p class="rp-alert"><strong>Domeniul ales nu se încadrează în buget.</strong> Cele mai accesibile proiecte din „${e(label)}” încep de la aproximativ ${money(minCap)} în ${e(ctx.name)}, peste plafonul declarat (${e(BL(profile.budget))}). Raportul propune alternative care încap în bugetul tău (întâi din același domeniu, apoi din altele). Pentru domeniul ales, reia chestionarul cu un buget mai mare.</p>`;
      }
    }
    parts.push(section(TR('Pe scurt'), TR('Concluzie'), prefNote + summary + renderAnswer(chosen, ctx, p, profile)));
    if (elite && isRO()) { const biz = renderBusiness(profile, ctx, top, topEcX); if (biz) parts.push(markOpen(biz)); }
    if (isRO()) parts.push(`<section class="rp-sec no-export m3-sec"><div class="rp-sec-head"><div><span class="rp-kicker">${e(TR('Harta 3D'))}</span><h4>${e(TR('Afacerea ta pe harta României'))}</h4></div></div><div class="m3-host" data-map3d="${e(JSON.stringify({ county: ctx.county, cat: top.idea.cat, sub: top.idea.sub || '', id: top.idea.id || '', title: top.idea.t, surname: (profile.surname || '').trim() }))}"></div></section>`);
    parts.push(renderCityProfile(ctx, pack));
    parts.push(section(pack === 'starter' ? TR('Trei direcții de afaceri') : TR('Direcții analizate'), TR('Recomandări'), `<div class="rp-ideas">${chosen.map((x, i) => renderIdea(x, i, ctx, p, pack)).join('')}</div>`));
    if (elite) parts.push(renderComparison(chosen, ctx, p));
    if (window.CF_MKT) parts.push(markOpen(section(TR('Marketing și atenție pe rețele sociale'), TR(pack === 'starter' ? 'Starter · Esențial' : pack === 'pro' ? 'Pro · Plan complet' : 'Elite · Strategie completă'), CF_MKT.render({ e, TR, TT, money }, { chosen, ctx, p, pack, ec: topEcX, profile }), 'hyp')));
    if (notStarter) parts.push(renderLegal(chosen, ctx, p, pack));
    if (notStarter) parts.push(renderRoles(top, ctx, p, topEcX));
    if (notStarter) {
      const bpBody = elite
        ? chosen.map((x, i) => `<details class="rp-details"${i === 0 ? ' open' : ''}><summary>${i === 0 ? TR('Direcția prioritară') : TR('Direcția ') + (i + 1)}: ${e(x.idea.t)}</summary>${renderBlueprint(x.idea, ctx, p, economics(x.idea, ctx, p))}</details>`).join('')
        : renderBlueprint(top.idea, ctx, p, topEcX);
      parts.push(section(TR('Blueprint de implementare, acte și autorizări'), elite ? TR('Elite · toate direcțiile') : TR('Pro · direcția prioritară'), bpBody, 'hyp'));
      { const site = renderSiteChecklist(top, ctx, ref); if (site) parts.push(site); }
      parts.push(section(elite ? TR('Proiecție de cash-flow pe 36 de luni') : TR('Proiecție de cash-flow pe 12 luni'), notStarter ? (elite ? 'Elite' : 'Pro') : 'Pro', (elite ? renderChart(chosen, ctx, p) : '') + renderCashflow(top.idea, topEcX), 'hyp'));
      parts.push(renderTools(chosen, ctx, p, pack));
      parts.push(renderCompetitors(top, ctx, topEcX, ref));
      parts.push(renderPlan(top, ctx, p));
    }
    if (notStarter && p.budget[1] >= 100000) parts.push(renderInvestment(top, ctx, p, pack));
    if (notStarter) { parts.push(renderFunding(top)); if (isRO()) parts.push(renderDocuments(top, ctx, p, topEcX, pack)); parts.push(renderQA()); }
    if (elite) { parts.push(renderRoadmap(top.idea, ctx, p)); parts.push(renderValidation(chosen, ctx, p)); parts.push(renderRiskRegister(chosen, ctx, p)); parts.push(renderCompliance(top.idea, ctx, p)); }
    parts.push(renderRisks(chosen, ctx, p));
    parts.push(renderSources(ctx, pack));
    parts.push(renderMethod(pack));

    return TT`
      <header class="rp-head">
        <div class="rp-label">CASHFLOW · RAPORT DE OPORTUNITATE · ${ref}</div>
        <h3>${TR('Raportul tău de afaceri')}<br><em>${e(ctx.name)}, ${e(ctx.county)}</em></h3>
        <dl class="rp-meta">
          <div><dt>Pachet</dt><dd>${e(packageNames()[pack])}</dd></div>
          <div><dt>Buget</dt><dd>${e(BL(profile.budget))}</dd></div>
          <div><dt>Timp disponibil</dt><dd>${p.hoursKnown ? e(TR(profile.hours)) : TR('nespecificat (se presupune 10–20 ore)')}</dd></div>
          <div><dt>Data</dt><dd>${e(date)}</dd></div>
        </dl>
        ${renderPackBox(pack)}
        ${renderActionBar(pack, profile, ref)}
      </header>
      ${parts.join('')}
      <footer class="rp-foot">
        <p>Raportul nu a fost trimis la ${e(profile.email)}. Nu a fost efectuată nicio plată.</p>
        <button type="button" class="button button-outline" id="close-report">Închide raportul</button>
      </footer>`;
  }

  function showReport(profile, isNew, keepScroll) {
    const cc = profile.country || 'RO';
    if (cc !== 'RO' && !CTRY[cc]) { ensureCountry(cc).then(() => showReport(profile, isNew, keepScroll)).catch(() => showReport(Object.assign({}, profile, { country: 'RO' }), isNew, keepScroll)); return; }
    COUNTRY = cc;
    result.innerHTML = buildReport(profile);
    if (window.CF_MAP3D) { try { CF_MAP3D.mountAll(result); } catch (_) { /* fără hartă */ } }
    result.querySelectorAll('.rp-idea').forEach(card => {
      const why = card.querySelector('.rp-why'); if (!why) return;
      const rest = []; for (let n = why.nextElementSibling; n; n = n.nextElementSibling) rest.push(n);
      if (!rest.length) return;
      const d = document.createElement('details'); d.className = 'rp-more';
      const s = document.createElement('summary'); s.textContent = TR('Cifre și detalii');
      d.append(s, ...rest); card.append(d);
    });
    // raport scurt: doar esențialul e deschis, restul se desface la atingere
    [...result.children].filter(n => n.classList && n.classList.contains('rp-sec')).forEach((sec, i) => {
      if (i === 0 || i === 1 || i === 3) return;
      const head = sec.querySelector('.rp-sec-head'); if (!head) return;
      const det = document.createElement('details'); det.className = 'rp-fold'; if (sec.dataset.open === '1') det.open = true;
      const sum = document.createElement('summary'); sum.append(head);
      sec.replaceWith(det); det.append(sum, sec);
    });
    reportSection.hidden = false;
    $('#close-report', result).addEventListener('click', () => { reportSection.hidden = true; $('#questionnaire').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    initTools(result); initCompetitors(result); initActions(result); initQA(result); initBiz(result);
    if (isNew && lastReport) saveHistory(profile, lastReport.ref, lastReport.pack, lastReport.ctx.name);
    if (!keepScroll) reportSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.addEventListener('cf-lang', () => {
    buildIndustrySelect(); buildCountrySelect(); buildCountySelect(); refreshCityList(); refreshCityHint(); buildBudgetSelect(); syncCountryLabels(); renderHistory();
    if (lastReport && !reportSection.hidden) showReport(lastReport.profile, false, true);
  });

  // Acord de prelucrare a datelor cu caracter personal, cerut după apăsarea butonului.
  function askDataConsent() {
    return new Promise((resolve) => {
      const wrap = document.createElement('div');
      wrap.className = 'gdpr-modal';
      wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-labelledby', 'gdpr-title');
      wrap.innerHTML = `<div class="gdpr-box">
        <p class="gdpr-eyebrow">${TR('Datele tale')}</p>
        <h3 id="gdpr-title">${TR('Acord privind prelucrarea datelor cu caracter personal')}</h3>
        <div class="gdpr-text">
          <p>${TR('Pentru a-ți genera raportul, prelucrăm datele introduse în formular (profil, buget, oraș, obiective, adresa de e-mail), conform Regulamentului (UE) 2016/679 (GDPR).')}</p>
          <ul>
            <li>${TR('Scop: generarea și livrarea raportului personalizat și răspunsul la solicitarea ta.')}</li>
            <li>${TR('Temei legal: consimțământul tău, dat prin acest acord.')}</li>
            <li>${TR('Nu vindem și nu cedăm datele tale unor terți în scopuri de marketing.')}</li>
            <li>${TR('Păstrăm datele doar cât este necesar pentru scopul de mai sus sau cât cere legea.')}</li>
            <li>${TR('Ai dreptul de acces, rectificare, ștergere, restricționare, portabilitate și opoziție, precum și dreptul de a-ți retrage oricând acordul, fără a afecta prelucrarea de până atunci.')}</li>
            <li>${TR('Poți depune o plângere la ANSPDCP (dataprotection.ro).')}</li>
          </ul>
        </div>
        <label class="check-field gdpr-check"><input type="checkbox" id="gdpr-ok"><span>${TR('Sunt de acord cu prelucrarea datelor mele cu caracter personal în scopurile de mai sus.')}</span></label>
        <div class="gdpr-actions"><button type="button" class="button button-outline" id="gdpr-no">${TR('Anulează')}</button><button type="button" class="button button-light" id="gdpr-yes" disabled>${TR('Sunt de acord și continui')} <span>↗&#xFE0E;</span></button></div>
      </div>`;
      document.body.appendChild(wrap);
      const ok = wrap.querySelector('#gdpr-ok'), yes = wrap.querySelector('#gdpr-yes'), no = wrap.querySelector('#gdpr-no');
      const prev = document.activeElement; document.body.classList.add('gdpr-open');
      const close = (v) => { document.removeEventListener('keydown', onKey); wrap.remove(); document.body.classList.remove('gdpr-open'); if (prev && prev.focus) prev.focus(); resolve(v); };
      const onKey = (e) => { if (e.key === 'Escape') close(false); };
      document.addEventListener('keydown', onKey);
      ok.addEventListener('change', () => { yes.disabled = !ok.checked; });
      yes.addEventListener('click', () => { if (ok.checked) close(true); });
      no.addEventListener('click', () => close(false));
      wrap.addEventListener('click', (e) => { if (e.target === wrap) close(false); });
      ok.focus();
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const profile = Object.fromEntries(new FormData(form).entries());
    const cfg = window.CF_CONFIG || {};
    if (!(await askDataConsent())) return;
    if (cfg.checkoutEndpoint) {
      store.set('cf-pending', profile);
      const btn = form.querySelector('.form-submit'); const old = btn.innerHTML; btn.disabled = true; btn.textContent = TR('Se deschide plata…');
      try {
        const res = await CF_EXPORT.sendViaEndpoint(cfg.checkoutEndpoint, { package: profile.package, email: profile.email, returnUrl: location.origin + location.pathname });
        if (res.ok && res.data && res.data.url) { location.href = res.data.url; return; }
        if (res.status === 503) { store.set('cf-pending', null); btn.disabled = false; btn.innerHTML = old; showReport(profile, true); return; } /* plata nu e configurată încă: raportul se generează ca înainte */
        $('.form-disclaimer').textContent = TR('Plata nu a putut fi inițiată. Încearcă din nou sau contactează suportul.');
      } catch (_) { $('.form-disclaimer').textContent = TR('Serverul de plată nu a răspuns. Încearcă din nou.'); }
      btn.disabled = false; btn.innerHTML = old; return;
    }
    showReport(profile, true);
  });

  // Întoarcerea de la plată: regenerează raportul din profilul salvat și îl trimite pe e-mail.
  (async () => {
    const cfg = window.CF_CONFIG || {};
    let sid = null; try { sid = new URLSearchParams(location.search).get('session_id'); } catch (_) { /* fără parametri */ }
    const pending = store.get('cf-pending', null);
    if (!cfg.checkoutEndpoint || !sid || !pending) return;
    store.set('cf-session', sid); store.set('cf-pending', null);
    try { history.replaceState(null, '', location.pathname); } catch (_) { /* fără istoric */ }
    let paid = false;
    try { const v = await fetch('/api/verify?session_id=' + encodeURIComponent(sid)); const j = await v.json(); paid = !!(j && j.paid && (!j.package || j.package === pending.package)); } catch (_) { paid = false; }
    if (!paid) { $('.form-disclaimer').textContent = TR('Plata nu a putut fi confirmată. Dacă ai plătit, contactează suportul.'); return; }
    showReport(pending, true);
    if (cfg.sendEndpoint && lastReport) {
      const st = result.querySelector('#rp-status');
      try {
        const subject = TT`Raportul tău CashFlow: ${lastReport.ctx.name} (${lastReport.ref})`;
        const r = await CF_EXPORT.sendViaEndpoint(cfg.sendEndpoint, { to: pending.email, subject, html: CF_EXPORT.standaloneHtml(result, subject), text: CF_EXPORT.plainSummary(result), ref: lastReport.ref, pack: lastReport.pack, sessionId: sid });
        if (st) { st.textContent = r.ok ? TT`Plata a fost confirmată, iar raportul a fost trimis la ${pending.email}.` : TR('Plata a fost confirmată, dar e-mailul nu a putut fi trimis. Descarcă raportul de mai jos.'); st.dataset.kind = r.ok ? 'ok' : 'bad'; }
      } catch (_) { if (st) { st.textContent = TR('Plata a fost confirmată, dar e-mailul nu a putut fi trimis. Descarcă raportul de mai jos.'); st.dataset.kind = 'bad'; } }
    }
  })();
  renderHistory();
  CF_I18N.init();

  // These local price controls are intentionally demo-only, not a secure admin panel.
  const adminFields = { starter: $('#admin-starter'), pro: $('#admin-pro'), elite: $('#admin-elite') };
  try {
    const saved = JSON.parse(localStorage.getItem('cashflow-demo-prices') || 'null');
    if (saved) Object.entries(adminFields).forEach(([key, field]) => { if (saved[key] != null && field) field.value = saved[key]; });
  } catch (_) {}
  const savePrices = $('#save-prices');
  if (savePrices) savePrices.addEventListener('click', () => {
    const current = {};
    Object.entries(adminFields).forEach(([key, field]) => {
      const amount = Math.max(0, Number(field.value || 0)); current[key] = amount;
      const card = $(`.price-card[data-package="${key}"] .price strong`);
      if (card) card.textContent = amount.toLocaleString(CF_I18N.locale);
      prices[key] = amount;
    });
    try { localStorage.setItem('cashflow-demo-prices', JSON.stringify(current)); } catch (_) {}
    $('#admin-status').textContent = TR('Prețuri demonstrative salvate doar în acest browser. Nu s-au modificat prețurile unei platforme live.');
  });
})();

/* ghid pachete: „Care ți se potrivește?” */
(function(){var bar=document.querySelector('.pk-choose');if(!bar)return;
bar.addEventListener('click',function(e){var b=e.target.closest('button[data-rec]');if(!b)return;
bar.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
document.querySelectorAll('.price-card').forEach(function(c){c.classList.toggle('rec',c.dataset.package===b.dataset.rec)});});})();
