/* CashFlow — taxonomie pe domenii și subdomenii, ajutoare de construcție a ideilor și reclasificarea ideilor existente. */
(() => {
  const D = window.CF_DATA;
  const A = (s) => Object.fromEntries((s || '').split(' ').filter(Boolean).map(x => [x.replace(/\d$/, ''), Number(x.slice(-1))]));

  Object.assign(D.catLabels, {
    auto: TR('Auto și mobilitate'), retail: TR('Comerț cu amănuntul'), fin: TR('Servicii financiare și asigurări'), forest: TR('Silvicultură și prelucrarea lemnului'),
    extract: TR('Industrie extractivă și materiale'), water: TR('Apă, salubritate și mediu'), telecom: TR('Telecomunicații și tehnologie'), culture: TR('Artă, cultură și patrimoniu'),
    personal: TR('Servicii personale și de familie'), social: TR('Antreprenoriat social și non-profit'), rnd: TR('Cercetare, biotehnologie și farmaceutic'), light: TR('Industrie ușoară (textile, încălțăminte)'),
    bpo: TR('Servicii administrative și externalizare'), chem: TR('Chimie și materiale')
  });

  const traitText = {
    it: TR('Sectorul IT și veniturile ridicate din {c} susțin cererea pentru această activitate.'),
    corp: TR('Firmele și birourile din {c} formează o bază de clienți B2B pentru această activitate.'),
    uni: TR('Populația studențească din {c} susține cererea pentru această activitate.'),
    ind: TR('Baza industrială din {c} generează cerere constantă pentru această activitate.'),
    port: TR('Activitatea portuară și logistică din zona {c} susține cererea.'),
    tour: TR('Fluxul turistic din {c} susține cererea, cu variații sezoniere.'),
    mount: TR('Accesul la zone montane din apropierea {c} susține cererea.'),
    border: TR('Poziția de graniță a {c} apropie activitatea de piețele din vecinătate.'),
    new: TR('Dezvoltarea rezidențială din {c} susține cererea pentru această activitate.'),
    med: TR('Serviciile medicale din {c} susțin cererea pentru această activitate.'),
    spa: TR('Turismul balnear din zona {c} susține cererea.'),
    ski: TR('Sezonul de schi din zona {c} susține cererea.'),
    coast: TR('Litoralul din zona {c} susține cererea de vară.'),
    log: TR('Poziția logistică a {c} susține cererea.')
  };
  const catPerm = TR('înregistrare SRL sau PFA, autorizațiile specifice activității și avizele autorităților locale');
  const catTest = TR('obține 3–5 scrisori de intenție sau precomenzi de la clienți țintă înainte de investiția principală');

  // Constructor generic: valori implicite și texte derivate din trăsături.
  const X = (o) => {
    const aff = typeof o.aff === 'string' ? A(o.aff) : (o.aff || {});
    const why = o.why || Object.keys(aff).filter(t => aff[t] >= 2 && traitText[t]).sort((a, b) => aff[b] - aff[a]).slice(0, 3).map(t => [t, traitText[t]]);
    return {
      id: o.id, t: o.t, cat: o.cat, sub: o.sub || o.cat, mode: o.mode || 'fizic', cap: o.cap, mon: o.mon || [Math.round(o.cap[0] * 0.015 / 100) * 100 + 500, Math.round(o.cap[1] * 0.03 / 100) * 100 + 1000],
      hrs: o.hrs ?? 40, skill: o.sk ?? 1, risk: o.rk ?? 1, sat: o.sat ?? 1, minPop: o.mp ?? 0, seas: o.seas ?? 0, scale: o.sc ?? 1, rec: !!o.rec,
      aff, ticket: o.tk, unit: o.unit, margin: o.mg, hpu: o.hpu ?? 1, maxU: o.mx ?? null, pricePow: !!o.pricePow, spec: o.spec || null,
      seg: o.seg || [TR('clienți din zona de activitate'), TR('firme și parteneri locali')], comp: o.comp || TR('operatori existenți din zonă'),
      why, fb: o.fb || TR('Verifică cererea reală din {c} și etapizează investiția înainte de angajamente majore.'),
      perm: o.perm || catPerm, test: o.test || catTest, riskText: o.risk_ || TR('costuri fixe și variația cererii; verifică ipotezele cu oferte și date reale')
    };
  };

  // Proiect imobiliar de vânzare, cu model pe metru pătrat. Prețurile sunt ipoteze de bază (oraș mediu), ajustate în raport.
  const r50 = (n) => Math.round(n / 50000) * 50000;
  const R = (o) => {
    const tot = o.units * o.sqm, built = tot * 1.2;
    const capLo = r50((built * o.build[0] + o.units * o.land[0]) * 1.12), capHi = r50((built * o.build[1] + o.units * o.land[1]) * 1.12);
    const priceMid = (o.price[0] + o.price[1]) / 2, ticket = Math.round(o.sqm * priceMid / 1000) * 1000;
    const margin = Math.min(0.32, Math.max(0.08, 1 - ((capLo + capHi) / 2) / (o.units * ticket)));
    const idea = X({
      id: o.id, t: o.t, cat: 'real', sub: o.sub, mode: o.mode || 'fizic', cap: [capLo, capHi], mon: [8000 + o.units * 400, 20000 + o.units * 1200], hrs: 40, sk: 2, rk: 2, sat: o.sat ?? 1, mp: o.mp ?? 60,
      sc: 2, aff: o.aff, tk: ticket, unit: o.unitName || TR('unitate vândută'), mg: margin, hpu: 120, mx: Math.max(1, Math.round(o.units / 10)), pricePow: true,
      seg: o.seg, comp: o.comp, risk_: o.risk_, test: o.test || TR('pre-vinde 30% din unități pe plan, cu avans, înainte de turnarea fundației'),
      perm: o.perm || TR('certificat de urbanism, autorizație de construire, PUZ după caz, avize de utilități, recepție la terminarea lucrărilor, înscriere în cartea funciară')
    });
    idea.months = o.months;
    idea.spec = (ctx, f) => {
      const cm = ctx.costMul, pf = ctx.priceMul * cm;
      const rev = tot * priceMid * pf, costLo = capLo * cm, costHi = capHi * cm;
      const rows = [
        [TR('Configurație'), TT`${o.units} ${o.unitLabel || TR('unități')}, aproximativ ${o.sqm} mp utili fiecare (${f.ron(tot)} mp utili, ${f.ron(Math.round(built))} mp construiți, cu spații comune)`],
        o.landSqm ? [TR('Teren necesar'), TT`aproximativ ${f.ron(o.landSqm)} mp, în funcție de POT și CUT din zona vizată`] : null,
        [TR('Cost de construcție'), TT`${f.range(o.build[0] * cm, o.build[1] * cm)} pe mp construit (ipoteză, de validat cu deviz)`],
        [TT`Preț de vânzare în ${ctx.name}`, TT`${f.range(o.price[0] * pf, o.price[1] * pf)} pe mp util (ipoteză, de validat cu evaluări și anunțuri recente)`],
        [TR('Cost total al proiectului'), TT`${f.range(costLo, costHi)} (construcție, teren, proiectare, taxe și costuri de finanțare)`],
        [TR('Venit total din vânzări'), TT`${f.money(rev)} la prețul mediu`],
        [TR('Profit brut estimat'), `${f.range(Math.max(0, rev - costHi), Math.max(0, rev - costLo))}${rev < costHi ? TR(' (la limita superioară a costurilor, proiectul nu este rentabil)') : ''}`],
        [TR('Durată'), TT`aproximativ ${o.months} luni, din care ${o.permit || 6} luni pentru proiectare și autorizare`],
        [TR('Pre-vânzări recomandate'), TR('30–40% din unități înainte de turnarea fundației, pentru reducerea necesarului de credit')]
      ];
      return rows.filter(Boolean);
    };
    return idea;
  };

  // Taxonomie: domeniu (cat) -> subdomenii. Cheia 'sub' a fiecărei idei trebuie să existe aici.
  const groups = [
    { cat: 'real', subs: [['bloc', TR('Bloc de apartamente')], ['vile', TR('Ansamblu de case și vile')], ['case', TR('Case individuale la cheie')], ['brc', TR('Imobile pentru închiriere')], ['comercial', TR('Spații comerciale, birouri și hale')], ['reab', TR('Reabilitare, renovare și flipping')], ['teren', TR('Lotizare și terenuri')], ['materiale', TR('Materiale, utilaje și proiectare')], ['agentie', TR('Agenții imobiliare și evaluări')]] },
    { cat: 'tourism', subs: [['cazare', 'Cazare (pensiuni, hoteluri, glamping)'], ['restaurante', TR('Restaurante și baruri')], ['agrement', TR('Agrement și experiențe')], ['evenimente', TR('Locații de evenimente')]] },
    { cat: 'health', subs: [['clinici', TR('Clinici și laboratoare medicale')], ['beauty', TR('Beauty, fitness și wellness')], ['ingrijire', TR('Îngrijire și servicii sociale')], ['vet', 'Veterinar'], ['consiliere', TR('Consiliere și sănătate mintală')]] },
    { cat: 'agri', subs: [['vegetal', TR('Producție vegetală')], ['animale', TR('Creșterea animalelor')], ['procesare', TR('Procesare agroalimentară')], ['vin_miere', TR('Vin, miere și produse artizanale')], ['servicii_agri', TR('Servicii agricole și tehnologie')], ['piata', TR('Valorificare și vânzare directă')]] },
    { cat: 'forest', subs: [['exploatare', TR('Exploatare și silvicultură')], ['prelucrare', 'Prelucrarea lemnului'], ['case_lemn', TR('Case și structuri din lemn')], ['biomasa', TR('Biomasă și pelleți')]] },
    { cat: 'extract', subs: [['balastiera', TR('Balastieră și agregate')], ['piatra', TR('Piatră naturală și carieră')], ['materiale_c', TR('Materiale de construcții (BCA, beton, cărămidă)')]] },
    { cat: 'energy', subs: [['solar', TR('Energie solară')], ['mobilitate', TR('Mobilitate electrică')], ['reciclare', TR('Reciclare și economie circulară')], ['eficienta', TR('Eficiență energetică')], ['alt_energie', 'Alte surse (eolian, biogaz, hidro)']] },
    { cat: 'water', subs: [['apa', TR('Apă și tratare')], ['salubritate', TR('Salubritate și colectare')], ['mediu', TR('Mediu și consultanță ecologică')]] },
    { cat: 'industry', subs: [['metal', 'Prelucrare metale'], ['lemn', TR('Mobilier și lemn')], ['ambalaje', TR('Ambalaje și print')], ['electronice', TR('Electronice și prototipare')], ['plastic', TR('Mase plastice și cauciuc')], ['alimentar_ind', TR('Industrie alimentară')]] },
    { cat: 'light', subs: [['textile', TR('Confecții și textile')], ['incaltaminte', TR('Încălțăminte și marochinărie')]] },
    { cat: 'chem', subs: [['cosmetice', TR('Cosmetice și detergenți')], ['vopsele', TR('Vopsele și materiale speciale')]] },
    { cat: 'logistics', subs: [['curierat', TR('Curierat și livrări')], ['marfa', TR('Transport marfă')], ['depozit', TR('Depozitare și fulfillment')], ['persoane', TR('Transport de persoane')], ['utilaje_t', TR('Utilaje și transport specializat')]] },
    { cat: 'auto', subs: [['service', TR('Service și întreținere auto')], ['comert_auto', TR('Comerț auto și piese')], ['mobilitate_a', TR('Închirieri și școli')], ['electric', TR('Auto electric și hibrid')]] },
    { cat: 'retail', subs: [['alimentar', 'Retail alimentar'], ['specializat', 'Magazine specializate'], ['moda', TR('Modă și lifestyle')], ['farmacie', TR('Farmacii și produse de sănătate')], ['franciza', 'Francize']] },
    { cat: 'ecom', subs: [['brand', 'Brand propriu online (D2C)'], ['nisa', TR('Magazin online de nișă')], ['b2b', TR('Comerț B2B și import-export')], ['marketplace', TR('Marketplace și platforme')]] },
    { cat: 'digital', subs: [['software', TR('Software și produse digitale')], ['marketing', TR('Marketing și conținut')], ['it_servicii', TR('Servicii IT și securitate')], ['ai', TR('AI și automatizări')], ['jocuri', TR('Jocuri și aplicații')]] },
    { cat: 'telecom', subs: [['internet', TR('Internet și rețele')], ['hosting', TR('Hosting și centre de date')], ['iot', TR('IoT, sisteme smart și securitate electronică')]] },
    { cat: 'edu', subs: [['meditatii', TR('Meditații și pregătire')], ['it', 'Formare IT'], ['scoli', TR('Școli, grădinițe și after-school')], ['online', TR('Educație online')], ['formare', TR('Formare profesională')], ['arte_edu', TR('Arte, muzică și sport (educație)')]] },
    { cat: 'food', subs: [['cafenele', TR('Cafenele și baruri')], ['restaurante_f', TR('Restaurante și livrare')], ['productie', TR('Producție alimentară la scară mică')], ['mobil_food', TR('Food truck și vending')]] },
    { cat: 'local', subs: [['curatenie', TR('Curățenie, mentenanță și administrare')], ['animale', TR('Servicii pentru animale')], ['evenimente_l', 'Evenimente'], ['securitate', TR('Pază și securitate')], ['reparatii', TR('Reparații și servicii la domiciliu')], ['spalatorie', TR('Spălătorii și curățătorii')]] },
    { cat: 'personal', subs: [['familie', TR('Servicii pentru familie')], ['ingrijire_p', TR('Îngrijire personală')], ['funerar', TR('Servicii funerare și memoriale')], ['casa', TR('Casă și grădină')]] },
    { cat: 'handmade', subs: [['atelier', TR('Atelier și artizanat')], ['cadouri', 'Cadouri personalizate'], ['moda_h', TR('Accesorii și design vestimentar')]] },
    { cat: 'leisure', subs: [['copii', TR('Centre pentru copii')], ['media', TR('Media și producție de conținut')], ['agrement_l', TR('Agrement și jocuri')], ['sport', TR('Sport și cluburi')], ['culturale', TR('Cinema, muzică și spectacole')]] },
    { cat: 'culture', subs: [['galerii', TR('Galerii și muzee private')], ['patrimoniu', TR('Patrimoniu și turism cultural')], ['editura', TR('Edituri și librării')]] },
    { cat: 'pro', subs: [['contabil', TR('Contabilitate și fiscalitate')], ['consultanta', TR('Consultanță și granturi')], ['hr', 'Resurse umane'], ['juridic', 'Juridic'], ['traduceri', TR('Traduceri și localizare')], [TR('proiectare_p'), TR('Inginerie și expertiză tehnică')]] },
    { cat: 'fin', subs: [['asigurari', TR('Asigurări și brokeraj')], ['credit', TR('Credit și intermediere')], ['fintech', TR('Fintech și plăți')]] },
    { cat: 'bpo', subs: [['callcenter', TR('Call center și suport clienți')], ['birou', TR('Servicii de birou și back-office')], ['data', TR('Introducere și procesare de date')]] },
    { cat: 'rnd', subs: [['biotech', TR('Biotehnologie și laborator')], ['suplimente', TR('Suplimente și produse naturale')], ['dispozitive', 'Dispozitive medicale']] },
    { cat: 'social', subs: [['social_ent', TR('Întreprindere socială')], ['ong', TR('ONG și proiecte comunitare')], ['ecologie', TR('Proiecte ecologice și comunitare')]] }
  ];
  D.groups = groups;
  D.subLabels = {};
  groups.forEach(g => g.subs.forEach(([k, l]) => { D.subLabels[k] = l; }));

  // Reclasificarea ideilor existente în subdomenii (și, unde e cazul, în alt domeniu).
  const re = {
    clean: ['local', 'curatenie'], handy: ['local', 'curatenie'], facility: ['local', 'curatenie'], detail: ['auto', 'service'], autoservice: ['auto', 'service'], carwash: ['auto', 'service'],
    rental: ['tourism', 'cazare'], pets: ['local', 'animale'], events: ['local', 'evenimente_l'], security: ['local', 'securitate'], laundry: ['local', 'spalatorie'],
    minimarket: ['retail', 'alimentar'], franchise: ['retail', 'franciza'], mkt: ['digital', 'marketing'], smm: ['digital', 'marketing'], web: ['digital', 'software'],
    d2c: ['ecom', 'brand'], outdoor: ['ecom', 'nisa'], regional: ['ecom', 'nisa'], b2b: ['ecom', 'b2b'], crossborder: ['ecom', 'b2b'], localmarket: ['agri', 'piata'],
    edu: ['edu', 'meditatii'], ittrain: ['edu', 'it'], afterschool: ['edu', 'scoli'], kindergarten: ['edu', 'scoli'], onlineacademy: ['edu', 'online'], vocational: ['edu', 'formare'],
    catering: ['food', 'productie'], darkkitchen: ['food', 'restaurante_f'], patiserie: ['food', 'productie'], coffee: ['food', 'cafenele'], bakery: ['food', 'productie'], icecream: ['food', 'productie'], craftbrewery: ['food', 'cafenele'],
    gifts: ['handmade', 'cadouri'], craft: ['handmade', 'atelier'], ceramics: ['handmade', 'atelier'],
    pension: ['tourism', 'cazare'], glamp: ['tourism', 'cazare'], boutiquehotel: ['tourism', 'cazare'], tourag: ['tourism', 'agrement'], restaurant: ['tourism', 'restaurante'], rentgear: ['tourism', 'agrement'], weddingvenue: ['tourism', 'evenimente'],
    dental: ['health', 'clinici'], physio: ['health', 'clinici'], lab: ['health', 'clinici'], spa: ['health', 'beauty'], salon: ['health', 'beauty'], fitness: ['health', 'beauty'], seniors: ['health', 'ingrijire'], vetclinic: ['health', 'vet'], mentalhealth: ['health', 'consiliere'],
    developer: ['real', 'vile'], flip: ['real', 'reab'], rental6: ['real', 'brc'], construction: ['real', 'case'], coworking: ['real', 'comercial'], selfstorage: ['real', 'comercial'], architecture: ['real', 'materiale'],
    veggies: ['agri', 'vegetal'], hydroponics: ['agri', 'vegetal'], processing: ['agri', 'procesare'], honey: ['agri', 'vin_miere'], winery: ['agri', 'vin_miere'],
    solarinstall: ['energy', 'solar'], solarpark: ['energy', 'solar'], evcharge: ['energy', 'mobilitate'], recycling: ['energy', 'reciclare'], energyaudit: ['energy', 'eficienta'],
    courier: ['logistics', 'curierat'], freight: ['logistics', 'marfa'], fulfillment: ['logistics', 'depozit'], shuttle: ['logistics', 'persoane'],
    cnc: ['industry', 'metal'], furniture: ['industry', 'lemn'], print: ['industry', 'ambalaje'], print3d: ['industry', 'electronice'], copack: ['industry', 'ambalaje'], electronics: ['industry', 'electronice'],
    kidsplay: ['leisure', 'copii'], studio: ['leisure', 'media'], escape: ['leisure', 'agrement_l'], sportclub: ['leisure', 'sport'], contentplatform: ['leisure', 'media'], adventure: ['leisure', 'agrement_l'],
    accounting: ['pro', 'contabil'], grants: ['pro', 'consultanta'], recruitment: ['pro', 'hr'], law: ['pro', 'juridic'], translation: ['pro', 'traduceri']
  };
  D.ideas.forEach(i => { const r = re[i.id]; if (r) { i.cat = r[0]; i.sub = r[1]; } else if (!i.sub) i.sub = i.cat; });

  D.X = X; D.R = R;
  D.addIdeas = (list) => list.forEach(i => D.ideas.push(i));
  D.removeIdeas = (ids) => { D.ideas = D.ideas.filter(i => !ids.includes(i.id)); };
})();
