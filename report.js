/* CashFlow — motor de raport (versiune de test, rulează local în browser).
   Fără AI și fără cercetare live: scoring pe reguli + ipoteze declarate. */
(function (root) {
  'use strict';

  var fmt = function (n) { return Math.round(n).toLocaleString('ro-RO'); };
  var esc = function (v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  var PACKS = {
    starter: { name: 'Starter — Business Idea Report', level: 1 },
    pro: { name: 'Pro — Business Blueprint', level: 2 },
    elite: { name: 'Elite — Premium Business Strategy', level: 3 }
  };

  // mode: local | online | hybrid; skill 1..3 (cât de multă experiență cere); risk 1..3
  // ticket = venit mediu per client/vânzare; margin = ce rămâne după costuri directe (ipoteze de lucru)
  var IDEAS = [
    { id: 'clean', cat: 'Servicii locale', mode: 'local', skill: 1, risk: 1, hrs: 10, lo: 1500, hi: 6000, fix: 400, ticket: 350, margin: 0.45,
      name: 'Curățenie profesională (locuințe și birouri mici)', kw: 'firmă curățenie',
      what: 'Servicii recurente de curățenie pentru apartamente, birouri mici și după renovare.',
      offer: 'pachet lunar de curățenie cu preț fix și program stabil', aud: 'familii ocupate, birouri sub 10 persoane, proprietari care închiriază în regim hotelier',
      legal: 'verifică forma de organizare (PFA/SRL), codul CAEN potrivit și asigurarea de răspundere', r1: 'cerere sezonieră și clienți care schimbă rapid furnizorul', r2: 'dependența de 1–2 oameni de încredere pentru calitate constantă' },
    { id: 'handy', cat: 'Servicii locale', mode: 'local', skill: 2, risk: 1, hrs: 12, lo: 1000, hi: 5000, fix: 300, ticket: 250, margin: 0.6,
      name: 'Mici reparații și mentenanță la domiciliu', kw: 'meseriaș reparații la domiciliu',
      what: 'Intervenții rapide: montaj, mici reparații, mentenanță pentru apartamente și case.',
      offer: 'intervenție la preț stabilit, cu garanție pe lucrare', aud: 'proprietari și chiriași fără timp, administratori de imobile',
      legal: 'unele lucrări (electric, gaze) cer autorizare; limitează oferta la ce ai voie să faci', r1: 'deplasări lungi care consumă marja', r2: 'cerere neregulată între sezoane' },
    { id: 'carwash', cat: 'Servicii locale', mode: 'local', skill: 1, risk: 2, hrs: 15, lo: 3000, hi: 12000, fix: 500, ticket: 200, margin: 0.55,
      name: 'Spălătorie auto mobilă / detailing', kw: 'detailing auto',
      what: 'Curățare și detailing la locația clientului, cu abonamente pentru flote mici.',
      offer: 'pachete: exterior, interior, complet, plus abonament lunar', aud: 'șoferi din cartiere fără spălătorii, firme cu 3–10 mașini',
      legal: 'verifică regulile locale pentru evacuarea apei și consumabilele folosite', r1: 'vreme nefavorabilă și program neregulat', r2: 'echipament și consumabile care se uzează repede' },
    { id: 'pets', cat: 'Servicii locale', mode: 'local', skill: 1, risk: 1, hrs: 8, lo: 500, hi: 3000, fix: 150, ticket: 80, margin: 0.8,
      name: 'Servicii pentru animale de companie (plimbare, pet sitting)', kw: 'pet sitting',
      what: 'Plimbare, vizite la domiciliu și pet sitting pentru proprietari ocupați.',
      offer: 'abonament de plimbări + pachete pentru vacanțe', aud: 'proprietari de câini și pisici din zone rezidențiale',
      legal: 'verifică asigurarea de răspundere și acordurile scrise cu proprietarii', r1: 'răspundere pentru animale', r2: 'cerere concentrată în sezon de vacanță' },
    { id: 'shop', cat: 'Comerț online', mode: 'online', skill: 2, risk: 3, hrs: 12, lo: 2000, hi: 10000, fix: 600, ticket: 180, margin: 0.3,
      name: 'Magazin online de nișă (precomenzi, stoc minim)', kw: 'magazin online nișă',
      what: 'Magazin cu o nișă clară, testat prin precomenzi înainte de a cumpăra stoc.',
      offer: 'o gamă mică de 5–10 produse, cu poveste și livrare rapidă', aud: 'o comunitate precisă (hobby, sport, stil de viață), nu „toată lumea”',
      legal: 'verifică obligațiile de comerț online: informări, retur 14 zile, facturare', r1: 'costul de atragere a clienților poate mânca marja', r2: 'retururi și stocuri nevândute' },
    { id: 'custom', cat: 'Producție / handmade', mode: 'hybrid', skill: 2, risk: 2, hrs: 15, lo: 1500, hi: 8000, fix: 300, ticket: 120, margin: 0.5,
      name: 'Produse personalizate la comandă (print, cadouri)', kw: 'cadouri personalizate',
      what: 'Obiecte personalizate la comandă, pentru evenimente și cadouri corporate.',
      offer: 'colecție mică de produse + personalizare rapidă și seturi pentru firme', aud: 'persoane care cumpără cadouri, organizatori de evenimente, HR din firme mici',
      legal: 'atenție la drepturile de autor pentru imagini și logo-uri folosite', r1: 'cerere sezonieră (sărbători)', r2: 'timp mare petrecut pe comenzi mici' },
    { id: 'candle', cat: 'Producție / handmade', mode: 'hybrid', skill: 1, risk: 2, hrs: 12, lo: 1500, hi: 7000, fix: 250, ticket: 130, margin: 0.55,
      name: 'Lumânări, săpunuri și cutii cadou handmade', kw: 'lumânări handmade',
      what: 'Produse handmade vândute online, la târguri și ca seturi pentru cadouri corporate.',
      offer: 'o linie de 3–4 arome/produse și cutii-cadou cu preț fix', aud: 'cumpărători de cadouri, hoteluri/pensiuni mici, târguri locale',
      legal: 'cosmeticele cer notificare și respectarea regulilor de etichetare; verifică înainte de vânzare', r1: 'conformare la reguli de siguranță și etichetare', r2: 'diferențiere dificilă față de produse similare' },
    { id: 'thrift', cat: 'Comerț online', mode: 'online', skill: 1, risk: 1, hrs: 8, lo: 500, hi: 3000, fix: 100, ticket: 90, margin: 0.45,
      name: 'Revânzare second-hand / vintage curatoriată', kw: 'second hand vintage',
      what: 'Selecție atent aleasă de haine și obiecte vândute pe platforme și rețele sociale.',
      offer: 'colecții mici, fotografiate bine, cu descrieri și mărimi clare', aud: 'cumpărători de modă sustenabilă și piese unice',
      legal: 'verifică limitele de venit ocazional vs. activitate economică și forma de organizare', r1: 'aprovizionare inconstantă', r2: 'timp mare pe fotografii și răspunsuri' },
    { id: 'social', cat: 'Servicii digitale', mode: 'online', skill: 2, risk: 1, hrs: 10, lo: 300, hi: 3000, fix: 150, ticket: 900, margin: 0.75,
      name: 'Administrare social media pentru firme locale', kw: 'agenție social media',
      what: 'Calendar de conținut, postări și raportare lunară pentru afaceri mici.',
      offer: 'pachet lunar fix: 12 postări + raport simplu', aud: 'restaurante, saloane, clinici, magazine care nu au timp de rețele',
      legal: 'contract clar: livrabile, drepturi asupra conținutului, perioada de reziliere', r1: 'clienți care întârzie aprobările și plățile', r2: 'rezultate greu de atribuit doar conținutului' },
    { id: 'web', cat: 'Servicii digitale', mode: 'online', skill: 3, risk: 1, hrs: 12, lo: 300, hi: 2500, fix: 100, ticket: 1800, margin: 0.85,
      name: 'Site-uri și landing page-uri pentru IMM-uri', kw: 'creare site firmă',
      what: 'Site-uri simple, rapide, orientate pe cereri de ofertă, cu mentenanță lunară.',
      offer: 'site în 10 zile la preț fix + abonament de mentenanță', aud: 'meseriași, cabinete, firme mici cu prezență online slabă',
      legal: 'clarifică proprietatea codului, domeniului și a conținutului în contract', r1: 'proiecte care se întind din cauza lipsei de materiale de la client', r2: 'concurență puternică la prețuri mici' },
    { id: 'auto', cat: 'Servicii digitale', mode: 'online', skill: 3, risk: 2, hrs: 10, lo: 300, hi: 2000, fix: 100, ticket: 1200, margin: 0.8,
      name: 'Automatizări și raportare pentru firme mici', kw: 'automatizare procese firmă',
      what: 'Automatizarea sarcinilor repetitive: facturi, oferte, rapoarte, integrări simple.',
      offer: 'audit de 1 oră + implementare pe un proces, cu preț fix', aud: 'firme mici cu multă muncă manuală în Excel/e-mail',
      legal: 'atenție la datele personale ale clienților tăi (GDPR) și accesele primite', r1: 'cerere greu de explicat fără exemple concrete', r2: 'responsabilitate pentru erori în procese critice' },
    { id: 'creative', cat: 'Servicii digitale', mode: 'online', skill: 2, risk: 1, hrs: 12, lo: 500, hi: 5000, fix: 100, ticket: 700, margin: 0.85,
      name: 'Freelancing creativ (design, video, editare)', kw: 'designer freelancer',
      what: 'Servicii creative pe proiect sau abonament pentru branduri mici.',
      offer: 'pachete cu livrabile și număr fix de revizii', aud: 'branduri mici, creatori de conținut, agenții fără echipă internă',
      legal: 'contract cu cesiune de drepturi și limită de revizii', r1: 'proiecte neregulate și prețuri comprimate', r2: 'revizii nelimitate dacă nu sunt delimitate' },
    { id: 'tutor', cat: 'Educație și training', mode: 'online', skill: 2, risk: 1, hrs: 6, lo: 300, hi: 2500, fix: 100, ticket: 150, margin: 0.85,
      name: 'Meditații sau cohortă mică online', kw: 'meditații online',
      what: 'Lecții individuale sau o cohortă mică pe o competență clară.',
      offer: 'pachet de 8 ședințe cu obiectiv măsurabil', aud: 'elevi, studenți, adulți care vor o competență precisă',
      legal: 'dacă lucrezi cu minori, ia acordul părinților și clarifică facturarea', r1: 'retenție slabă după primele ședințe', r2: 'program fragmentat' },
    { id: 'workshop', cat: 'Educație și training', mode: 'local', skill: 2, risk: 2, hrs: 8, lo: 1000, hi: 6000, fix: 300, ticket: 200, margin: 0.6,
      name: 'Workshopuri pentru adulți (8–15 participanți)', kw: 'workshop adulți',
      what: 'Evenimente practice cu bilet, cu partener pentru locație și materiale.',
      offer: 'workshop de 3 ore cu materiale incluse, plus variantă pentru echipe', aud: 'persoane care caută experiențe, firme pentru team-building',
      legal: 'verifică asigurarea evenimentului și contractul cu locația', r1: 'număr insuficient de participanți la primele ediții', r2: 'costul locației și al materialelor' },
    { id: 'bake', cat: 'Food & beverage', mode: 'local', skill: 2, risk: 2, hrs: 15, lo: 2000, hi: 9000, fix: 300, ticket: 150, margin: 0.5,
      name: 'Patiserie / gustări la comandă', kw: 'patiserie la comandă',
      what: 'Produse la comandă pentru evenimente, birouri și cadouri.',
      offer: 'meniu scurt de 4–6 produse, comandă cu 48h înainte', aud: 'birouri, petreceri private, cumpărători de cadouri',
      legal: 'activitatea alimentară cere înregistrare/autorizare sanitar-veterinară (DSVSA) — verifică înainte de a vinde', r1: 'cerințe de autorizare și igienă', r2: 'pierderi la produse perisabile' },
    { id: 'catering', cat: 'Food & beverage', mode: 'local', skill: 2, risk: 3, hrs: 25, lo: 8000, hi: 30000, fix: 1500, ticket: 600, margin: 0.35,
      name: 'Catering pentru birouri', kw: 'catering birouri',
      what: 'Prânzuri și coffee-break pentru firme, cu comenzi recurente.',
      offer: 'abonament săptămânal de prânzuri + oferte pentru evenimente', aud: 'birouri de 15–60 persoane din zonele de afaceri',
      legal: 'autorizare sanitar-veterinară, trasabilitate și norme de igienă', r1: 'marjă mică și costuri fixe ridicate', r2: 'dependență de câțiva clienți mari' },
    { id: 'agency', cat: 'Servicii digitale', mode: 'online', skill: 3, risk: 2, hrs: 20, lo: 5000, hi: 30000, fix: 1500, ticket: 3500, margin: 0.6,
      name: 'Agenție mică (marketing / producție video) cu colaboratori', kw: 'agenție marketing',
      what: 'Agenție ușoară: tu vinzi și coordonezi, colaboratori execută proiectele.',
      offer: 'proiecte pe pachete cu livrabile clare și retainer lunar', aud: 'IMM-uri cu buget de marketing și fără echipă internă',
      legal: 'contracte cu colaboratorii (confidențialitate, cesiune) și cu clienții', r1: 'flux de numerar neregulat', r2: 'calitate dependentă de colaboratori' },
    { id: 'laundry', cat: 'Servicii locale', mode: 'local', skill: 2, risk: 3, hrs: 10, lo: 30000, hi: 90000, fix: 4000, ticket: 45, margin: 0.6,
      name: 'Punct de servicii cu echipamente (ex. spălătorie self-service)', kw: 'spălătorie self service',
      what: 'Activitate cu echipamente, venit din volum mare de tranzacții mici.',
      offer: 'program extins, plată simplă, abonamente pentru clienți fideli', aud: 'locuitori din blocuri dense, studenți, pensiuni',
      legal: 'spațiu comercial, branșamente, autorizații — validează toate costurile fixe înainte', r1: 'investiție inițială mare și amortizare lentă', r2: 'depinde de trafic și locație' }
  ];

  var BUDGETS = { 'sub 3.000 lei': 3000, '3.000–10.000 lei': 10000, '10.000–30.000 lei': 30000, 'peste 30.000 lei': 100000 };
  var HOURS = { 'Sub 5 ore': 4, '5–10 ore': 8, '10–20 ore': 15, 'Peste 20 de ore': 25, 'Full-time': 40 };

  function expLevel(v) {
    if (!v) return null;
    if (v.indexOf('Începător') === 0) return 0;
    if (v.indexOf('Am experiență') === 0) return 1;
    if (v.indexOf('Am mai avut') === 0) return 2;
    return 3;
  }
  function riskPref(v) {
    if (!v) return null;
    if (v.indexOf('Scăzută') === 0) return 1;
    if (v.indexOf('Moderată') === 0) return 2;
    return 3;
  }

  function score(idea, p) {
    var pts = 0, why = [], parts = {};
    var B = BUDGETS[p.budget];
    // buget (25)
    var b = 12;
    if (B) {
      if (idea.lo > B) { b = -40; }
      else if (idea.hi <= B) { b = 25; why.push('investiția inițială estimată (' + fmt(idea.lo) + '–' + fmt(idea.hi) + ' lei) încape în bugetul tău'); }
      else { b = Math.round(25 * (B - idea.lo) / (idea.hi - idea.lo)); why.push('poți porni cu o variantă minimală, la partea de jos a intervalului de ' + fmt(idea.lo) + '–' + fmt(idea.hi) + ' lei'); }
      if (idea.hi * 12 < B) b -= 6;
    }
    parts.buget = Math.max(0, b); pts += b;
    // timp (20)
    var h = HOURS[p.hours], t = 12;
    if (h) {
      var r = h / idea.hrs;
      t = r >= 1 ? 20 : Math.round(20 * r);
      if (r >= 1) why.push('timpul disponibil (' + p.hours.toLowerCase() + ') acoperă cele ~' + idea.hrs + ' ore/săpt. necesare'); else why.push('cere ~' + idea.hrs + ' ore/săpt., peste timpul tău — începe cu volum mic');
    }
    parts.timp = Math.max(0, t); pts += t;
    // risc (15)
    var rp = riskPref(p.risk), rk = 10;
    if (rp) {
      var d = idea.risk - rp;
      rk = d <= 0 ? (d === 0 ? 15 : 12) : 15 - 8 * d;
      if (d <= 0) why.push('nivelul de risc se potrivește cu toleranța ta'); else why.push('risc mai mare decât preferi — testează în pași mici');
    }
    parts.risc = Math.max(0, rk); pts += rk;
    // experiență (15)
    var el = expLevel(p.experience), ex = 10;
    if (el !== null) {
      var gap = (idea.skill - 1) - Math.min(el, 2);
      ex = 15 - 6 * Math.max(0, gap);
      if (gap <= 0) why.push('nu cere mai multă experiență decât ai'); else why.push('cere competențe peste nivelul tău actual — plănuiește o perioadă de învățare');
    }
    parts.experiență = Math.max(0, ex); pts += ex;
    // domeniu (15)
    var ind = 8;
    if (p.industry) { if (idea.cat.indexOf(p.industry.split(' ')[0]) === 0 || p.industry.indexOf(idea.cat.split(' ')[0]) === 0) { ind = 15; why.push('este în domeniul pe care îl preferi (' + idea.cat.toLowerCase() + ')'); } else ind = 0; }
    parts.domeniu = ind; pts += ind;
    // mod de lucru (10)
    var w = 6;
    if (p.workstyle) {
      var s = p.workstyle;
      if (s.indexOf('Online') === 0) w = idea.mode === 'online' ? 10 : idea.mode === 'hybrid' ? 5 : 0;
      else if (s.indexOf('La locație') === 0) w = idea.mode === 'local' ? 10 : idea.mode === 'hybrid' ? 5 : 0;
      else if (s.indexOf('Hibrid') === 0) w = idea.mode === 'hybrid' ? 10 : 6;
      if (w >= 10) why.push('se potrivește cu modul în care vrei să lucrezi');
    }
    parts['mod de lucru'] = w; pts += w;
    return { total: Math.max(0, Math.min(100, Math.round(pts))), why: why, parts: parts };
  }

  function pick(p) {
    var scored = IDEAS.map(function (i) { return { idea: i, s: score(i, p) }; }).sort(function (a, b) { return b.s.total - a.s.total; });
    var out = [], perCat = {};
    for (var k = 0; k < scored.length && out.length < 3; k++) {
      var c = scored[k].idea.cat;
      if (!p.industry && (perCat[c] || 0) >= 1) continue;
      perCat[c] = (perCat[c] || 0) + 1; out.push(scored[k]);
    }
    for (k = 0; k < scored.length && out.length < 3; k++) if (out.indexOf(scored[k]) < 0) out.push(scored[k]);
    return out;
  }

  function econ(idea, goal) {
    var unit = idea.ticket * idea.margin;
    var mid = (idea.lo + idea.hi) / 2;
    var o = { unit: unit, mid: mid, be: Math.ceil(mid / unit) };
    if (goal > 0) o.need = Math.max(1, Math.ceil((goal + idea.fix) / unit));
    return o;
  }

  function label(idea) { return idea.mode === 'local' ? 'client' : idea.ticket >= 700 ? 'client' : 'comandă'; }

  function plural(u) { return u === 'client' ? 'clienți' : 'comenzi'; }

  function riskText(r) { return r === 1 ? 'scăzut' : r === 2 ? 'moderat' : 'ridicat'; }

  function meter(parts) {
    var max = { buget: 25, timp: 20, risc: 15, 'experiență': 15, domeniu: 15, 'mod de lucru': 10 };
    return '<div class="meters">' + Object.keys(parts).map(function (k) {
      var pc = Math.round(100 * Math.max(0, parts[k]) / max[k]);
      return '<div class="meter"><span>' + esc(k) + '</span><i><b style="width:' + pc + '%"></b></i></div>';
    }).join('') + '</div>';
  }

  function plan90(idea, p, city) {
    var h = HOURS[p.hours] || idea.hrs;
    var pace = h >= idea.hrs ? 'ritm normal' : 'ritm redus (ai mai puțin timp decât ideal)';
    return [
      ['Zilele 1–30 · Validare', ['Vorbește cu 10 potențiali clienți din ' + city + ' și notează ce plătesc deja și cât.', 'Pe Google Maps caută „' + idea.kw + ' ' + city + '”: notează 10 competitori (preț, recenzii, program).', 'Formulează oferta: ' + idea.offer + '.', 'Lămurește partea legală: ' + idea.legal + '.']],
      ['Zilele 31–60 · Pilot', ['Lansează oferta către 3–5 clienți-pilot, cu preț real (nu gratuit).', 'Urmărește timpul și costul real per ' + label(idea) + ' și compară-l cu ipotezele din raport.', 'Cere recenzii/recomandări de la primii clienți.']],
      ['Zilele 61–90 · Decizie', ['Calculează marja reală și numărul de ' + plural(label(idea)) + ' repetabili pe lună.', 'Dacă atingi pragul din regula de decizie, mărește investiția treptat; altfel ajustează oferta sau oprește testul.', 'Ritm planificat: ' + pace + '.']]
    ];
  }

  function ideaBlock(item, idx, p, level, goal, city) {
    var idea = item.idea, s = item.s, e = econ(idea, goal), u = label(idea);
    var html = '<article class="rp-idea"><header><span class="rp-letter">' + 'ABC'[idx] + '</span><div><h4>' + esc(idea.name) + '</h4><span class="rp-tag">' + esc(idea.cat.toUpperCase()) + ' · RISC ' + esc(riskText(idea.risk).toUpperCase()) + '</span></div><div class="rp-score"><strong>' + s.total + '</strong><small>/100 potrivire</small></div></header>';
    html += '<p>' + esc(idea.what) + '</p>';
    html += '<ul class="rp-facts"><li><b>Investiție inițială orientativă</b>' + fmt(idea.lo) + '–' + fmt(idea.hi) + ' lei</li><li><b>Efort estimat</b>~' + idea.hrs + ' ore/săpt.</li><li><b>Contribuție per ' + u + '</b>≈ ' + fmt(e.unit) + ' lei (din ' + fmt(idea.ticket) + ' lei, marjă ipotetică ' + Math.round(idea.margin * 100) + '%)</li>' +
      (e.need ? '<li><b>Pentru obiectivul tău</b>≈ ' + e.need + ' ' + plural(u) + ' pe lună, cu costuri lunare de ~' + fmt(idea.fix) + ' lei</li>' : '') +
      '<li><b>Recuperarea investiției</b>după ~' + e.be + ' ' + plural(u) + ' (pe baza mijlocului intervalului)</li></ul>';
    html += '<h5>De ce se potrivește</h5><ul>' + s.why.slice(0, level === 1 ? 3 : 5).map(function (w) { return '<li>' + esc(w.charAt(0).toUpperCase() + w.slice(1)) + '.</li>'; }).join('') + '</ul>';
    html += '<h5>Principalele riscuri</h5><ul><li>' + esc(idea.r1.charAt(0).toUpperCase() + idea.r1.slice(1)) + '.</li><li>' + esc(idea.r2.charAt(0).toUpperCase() + idea.r2.slice(1)) + '.</li></ul>';
    if (level >= 2) {
      html += meter(s.parts);
      html += '<h5>Public țintă și concurență</h5><p><b>Public:</b> ' + esc(idea.aud) + '.<br><b>Concurență:</b> caută „' + esc(idea.kw) + ' ' + esc(city) + '” și compară oferta, prețurile și recenziile primilor 10.</p>';
      if (e.need) {
        var c = [Math.max(1, Math.ceil(e.need * 0.4)), e.need, Math.ceil(e.need * 1.5)];
        var nm = ['Prudent', 'La țintă', 'Peste țintă'];
        html += '<h5>Scenarii financiare (calcul ilustrativ)</h5><table class="rp-table"><thead><tr><th>Scenariu</th><th>' + plural(u).charAt(0).toUpperCase() + plural(u).slice(1) + '/lună</th><th>Contribuție netă/lună*</th></tr></thead><tbody>' +
          c.map(function (n, i) { return '<tr><td>' + nm[i] + '</td><td>' + n + '</td><td>' + fmt(n * e.unit - idea.fix) + ' lei</td></tr>'; }).join('') + '</tbody></table><p class="rp-note">* înainte de taxe și impozite; calcul pe ipotezele de mai sus (venit mediu, marjă, costuri lunare), nu o prognoză.</p>';
      } else {
        html += '<p class="rp-note">Adaugă un obiectiv financiar lunar în chestionar pentru a vedea scenariile financiare.</p>';
      }
      html += '<h5>Plan pe 90 de zile</h5>' + plan90(idea, p, city).map(function (ph) { return '<div class="rp-phase"><strong>' + esc(ph[0]) + '</strong><ul>' + ph[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('');
    } else {
      html += '<h5>Primul pas</h5><p>Vorbește cu 5–10 potențiali clienți din ' + esc(city) + ' despre: ' + esc(idea.offer) + '.</p>';
    }
    return html + '</article>';
  }

  function comparison(items, goal) {
    var rows = items.map(function (it, i) {
      var e = econ(it.idea, goal);
      return '<tr><td>' + 'ABC'[i] + ' · ' + esc(it.idea.name) + '</td><td>' + it.s.total + '</td><td>' + fmt(it.idea.lo) + '–' + fmt(it.idea.hi) + '</td><td>~' + it.idea.hrs + '</td><td>' + esc(riskText(it.idea.risk)) + '</td><td>' + (e.need || '—') + '</td><td>' + e.be + '</td></tr>';
    }).join('');
    return '<h4 class="rp-h">Comparație una lângă alta</h4><div class="rp-scroll"><table class="rp-table"><thead><tr><th>Direcție</th><th>Potrivire</th><th>Investiție (lei)</th><th>Ore/săpt.</th><th>Risc</th><th>Necesar/lună</th><th>Prag recuperare</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function eliteExtras(items, p, goal, city) {
    var top = items[0].idea;
    var html = '<h4 class="rp-h">Strategie de validare</h4><ul>' +
      '<li><b>Experiment 1 (14 zile):</b> 10 conversații cu potențiali clienți din ' + esc(city) + '. Criteriu de reușită: cel puțin 3 spun că ar plăti oferta „' + esc(top.offer) + '”.</li>' +
      '<li><b>Experiment 2 (30 zile):</b> 3–5 clienți-pilot plătitori. Criteriu: cel puțin 2 cer a doua comandă sau recomandă mai departe.</li>' +
      '<li><b>Experiment 3 (60 zile):</b> compară costul și timpul real cu ipotezele; ajustează prețul înainte să investești în echipament sau stoc.</li></ul>' +
      '<h4 class="rp-h">Indicatori cheie (KPI)</h4><ul><li>Costul de atragere a unui client vs. contribuția per ' + label(top) + ' (≈ ' + fmt(top.ticket * top.margin) + ' lei).</li><li>Rata de conversie din conversație în ofertă acceptată.</li><li>Rata de revenire după prima comandă.</li><li>Ore reale lucrate pe client față de ~' + top.hrs + ' ore/săpt. planificate.</li></ul>' +
      '<h4 class="rp-h">Regula de decizie (go / no-go)</h4><ul><li><b>Go:</b> experimentele 1 și 2 reușesc și marja reală ≥ marja ipotetică din raport.</li><li><b>Ajustează:</b> cererea există, dar marja e sub ipoteză — schimbă prețul sau oferta.</li><li><b>Stop:</b> sub 2 clienți plătitori după 60 de zile de efort constant.</li></ul>' +
      '<h4 class="rp-h">Listă de verificare pentru cercetare</h4><ul><li>Forma de organizare și codul CAEN potrivit (verifică la ONRC/ANAF sau cu un contabil).</li><li>' + esc(top.legal.charAt(0).toUpperCase() + top.legal.slice(1)) + '.</li><li>Prețurile reale ale competitorilor din ' + esc(city) + ' (captură de ecran + dată).</li><li>Costuri reale de echipament/stoc de la 2–3 furnizori.</li></ul>';
    return html;
  }

  function build(p) {
    var level = (PACKS[p.package] || PACKS.starter).level;
    var city = [p.city, p.county].filter(Boolean).join(', ') || 'zona ta';
    var goal = Number(p.goal || 0);
    var items = pick(p);
    var html = '<div class="rp-label">CASHFLOW / RAPORT DE TEST / NU ESTE LIVRABIL PLĂTIT</div>' +
      '<h3 id="report-title">Profilul tău de analiză</h3>' +
      '<div class="rp-chips"><span><b>Locație</b>' + esc(city) + '</span><span><b>Buget</b>' + esc(p.budget || '—') + '</span><span><b>Pachet</b>' + esc((PACKS[p.package] || PACKS.starter).name) + '</span>' + (p.hours ? '<span><b>Timp</b>' + esc(p.hours) + '/săpt.</span>' : '') + (p.risk ? '<span><b>Risc</b>' + esc(p.risk.split(' — ')[0]) + '</span>' : '') + '</div>' +
      (goal > 0 ? '<p><b>Obiectiv financiar lunar:</b> ' + fmt(goal) + ' lei. Este un obiectiv declarat, nu o prognoză sau o promisiune de venit.</p>' : '') +
      '<p class="rp-lead">Am clasat ' + IDEAS.length + ' direcții după potrivirea cu profilul tău (buget, timp, risc, experiență, domeniu, mod de lucru). Primele trei:</p>' +
      items.map(function (it, i) { return ideaBlock(it, i, p, level, goal, city); }).join('');
    if (level >= 3) html += comparison(items, goal) + eliteExtras(items, p, goal, city);
    html += '<h4 class="rp-h">Următorul pas recomandat</h4><p>Alege direcția cu cea mai bună potrivire și rulează experimentul de 14 zile înainte să investești. Verifică cerințele legale și construiește un buget realist cu cifre de la furnizori reali.</p>' +
      '<p class="rp-warning">Raport de test generat local în browser, pe baza unor reguli și ipoteze declarate (venituri medii și marje ilustrative). Nu folosește un model AI, nu face cercetare live, nu se trimite la ' + esc(p.email || 'adresa ta') + ' și nu a fost efectuată nicio plată. Nu reprezintă consultanță financiară, juridică sau fiscală și nu garantează profit.</p>';
    return html;
  }

  var api = { build: build, pick: pick, score: score, IDEAS: IDEAS, esc: esc };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CFReport = api;
})(typeof window !== 'undefined' ? window : this);
