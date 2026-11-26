/* Marketing și atenție pe rețele sociale — conținut pe domeniu, nivelat pe pachet (Starter / Pro / Elite). */
(function () {
  const G = {
    local: {
      label: 'servicii locale',
      voice: ['practic', 'de încredere', 'direct'],
      platforms: [
        { n: 'Google Business Profile', role: 'Cine te caută acum, te găsește aici', cad: 'actualizare 1×/săptămână', why: 'Căutările „lângă mine” aduc cei mai calzi clienți; recenziile decid.' },
        { n: 'Facebook (pagină + grupuri locale)', role: 'Recomandări și comunitate', cad: '3 postări/săptămână + răspunsuri în grupuri', why: 'Grupurile orașului sunt locul unde oamenii cer recomandări.' },
        { n: 'Instagram Reels / TikTok', role: 'Atenție și dovadă înainte/după', cad: '3–5 clipuri/săptămână', why: 'Transformările vizuale se văd în 5 secunde și se distribuie.' }
      ],
      pillars: [
        { n: 'Înainte / După', d: 'Rezultatul tău, filmat în 15–20 de secunde.', hooks: ['Înainte / După: {t} în {c}, în sub 3 ore', 'Clientul nu credea că se poate. Uite rezultatul.'] },
        { n: 'Prețuri și transparență', d: 'Spui deschis cât costă și de ce.', hooks: ['Cât costă, de fapt, {t} în {c}?', 'Ce primești pentru 500 de lei și ce nu primești la prețul mic'] },
        { n: 'Greșeli și mituri', d: 'Educi clientul și te poziționezi expert.', hooks: ['3 greșeli pe care le fac oamenii din {c} când caută {t}', 'Nu angaja pe nimeni până nu pui aceste 4 întrebări'] },
        { n: 'Dovadă socială', d: 'Recenzii, mesaje, clienți reali.', hooks: ['Ce a scris un client după prima colaborare', 'Cum arată o zi de lucru la noi, fără filtre'] }
      ]
    },
    b2b: {
      label: 'servicii pentru firme',
      voice: ['profesionist', 'concret', 'orientat pe rezultat'],
      platforms: [
        { n: 'LinkedIn', role: 'Decidenți și parteneri', cad: '3 postări/săptămână + 10 conexiuni țintite/zi', why: 'Aici sunt cei care semnează contracte; postările de expertiză convertesc.' },
        { n: 'Google Business Profile + site', role: 'Căutări intenționate', cad: 'actualizare 1×/săptămână', why: 'Cine caută „{t} {c}” are deja nevoie.' },
        { n: 'Instagram / YouTube Shorts', role: 'Încredere și umanizare', cad: '2–3 clipuri/săptămână', why: 'Oamenii cumpără de la oameni: arată echipa și procesul.' }
      ],
      pillars: [
        { n: 'Studii de caz', d: 'Problemă → soluție → cifră.', hooks: ['Cum am redus costul cu 18% pentru o firmă din {c}', 'Problema reală a unui client și soluția în 3 pași'] },
        { n: 'Expertiză practică', d: 'Sfaturi aplicabile imediat.', hooks: ['Lista de verificare înainte să alegi {t}', '5 întrebări de pus oricărui furnizor de {t}'] },
        { n: 'Reglementări și noutăți', d: 'Ce se schimbă și ce înseamnă pentru ei.', hooks: ['Ce s-a schimbat în 2026 și cum te afectează', 'Greșeala care costă firmele din {c} cel mai mult'] },
        { n: 'Din culise', d: 'Procesul, echipa, standardele.', hooks: ['Cum lucrăm: de la cerere la livrare în 5 pași', 'Ce verificăm înainte să începem orice proiect'] }
      ]
    },
    expert: {
      label: 'servicii digitale și educație',
      voice: ['clar', 'practic', 'încrezător'],
      platforms: [
        { n: 'TikTok / Instagram Reels / YouTube Shorts', role: 'Atenție și autoritate', cad: '5 clipuri/săptămână (același clip, 3 platforme)', why: 'Un clip bun poate ajunge la mii de oameni fără reclame.' },
        { n: 'LinkedIn', role: 'Clienți B2B și parteneri', cad: '3 postări/săptămână', why: 'Pentru servicii și cursuri către firme, e canalul cu cea mai bună calitate de lead.' },
        { n: 'Newsletter / listă de e-mail', role: 'Audiență proprie', cad: '1 e-mail/săptămână', why: 'Platformele se schimbă; lista de e-mail rămâne a ta.' }
      ],
      pillars: [
        { n: 'Mini-lecții', d: 'Un singur lucru învățat în 30 de secunde.', hooks: ['Învață asta în 30 de secunde: {t}', 'Greșeala numărul 1 la {t} (și cum o repari)'] },
        { n: 'Rezultate și dovezi', d: 'Cifre, capturi, testimoniale.', hooks: ['Cum a ajuns un client de la 0 la primele vânzări în 21 de zile', 'Rezultatul real, cu cifre, fără exagerări'] },
        { n: 'Opinii clare', d: 'Poziții care atrag și separă.', hooks: ['Nu mai face asta dacă vrei rezultate în {t}', 'Sfatul pe care nu ți-l dă nimeni despre {t}'] },
        { n: 'Resurse gratuite', d: 'Un lucru util în schimbul unui comentariu.', hooks: ['Comentează GHID și ți-l trimit în DM', 'Șablonul pe care îl folosesc eu zilnic, gratuit'] }
      ]
    },
    product: {
      label: 'produse și comerț',
      voice: ['vizual', 'jucăuș', 'autentic'],
      platforms: [
        { n: 'TikTok', role: 'Descoperire și vânzări prin atenție', cad: '5–7 clipuri/săptămână', why: 'Demonstrațiile de produs și „cum se face” sunt formatele cu cea mai mare acoperire organică.' },
        { n: 'Instagram (Reels + Stories + Shop)', role: 'Brand și vânzare', cad: '4 Reels + Stories zilnic', why: 'Stories convertesc cel mai bine clienții care te cunosc deja.' },
        { n: 'Pinterest / Facebook Marketplace', role: 'Trafic constant, în timp', cad: '10 pinuri/săptămână', why: 'Pinurile aduc trafic luni la rând; Marketplace e util pentru cerere locală.' }
      ],
      pillars: [
        { n: 'Produsul în acțiune', d: 'Demonstrație, unboxing, comparații.', hooks: ['Uite ce primești, fără filtre', 'Testăm {t}: merită banii?'] },
        { n: 'Cum se face', d: 'Procesul, materialele, grija pentru detalii.', hooks: ['Cum facem o comandă, de la zero până la pachet', 'De ce ne ia mai mult și de ce merită'] },
        { n: 'Clienți și comenzi', d: 'UGC, mesaje, comenzi împachetate.', hooks: ['Comanda lui Andrei a ajuns azi. Reacția lui:', 'Cele mai frumoase mesaje primite luna asta'] },
        { n: 'Ofertă cu termen', d: 'Cantitate limitată, bonus, cod.', hooks: ['Doar 20 de bucăți în această serie', 'Comentează COD și primești 10% reducere'] }
      ]
    },
    food: {
      label: 'food & beverage',
      voice: ['gustos', 'cald', 'spontan'],
      platforms: [
        { n: 'TikTok + Instagram Reels', role: 'Poftă și descoperire', cad: '5–7 clipuri/săptămână', why: 'Mâncarea filmată bine (turnat, tăiat, întins) are cea mai mare retenție.' },
        { n: 'Google Maps / Business Profile', role: 'Decizia de a veni acum', cad: 'poze noi 1×/săptămână + răspuns la recenzii', why: 'Cei flămânzi caută pe hartă; fotografiile și recenziile decid.' },
        { n: 'Facebook + grupuri locale', role: 'Meniul zilei și evenimente', cad: '3 postări/săptămână', why: 'Publicul local și familiile încă îl folosesc intens.' }
      ],
      pillars: [
        { n: 'Pofta (food porn)', d: 'Prim-plan, sunet, mișcare.', hooks: ['Fă-ți poftă în 8 secunde: {t}', 'Cel mai bun moment din ziua noastră'] },
        { n: 'În bucătărie', d: 'Procesul, ingredientele, oamenii.', hooks: ['Ce intră, de fapt, în {t} la noi', 'Cum facem aluatul la 5 dimineața'] },
        { n: 'Clienții', d: 'Reacții, recenzii, poze de la ei.', hooks: ['Prima mușcătură a unui client din {c}', 'De ce se întorc la noi în fiecare săptămână'] },
        { n: 'Oferta zilei', d: 'Meniu, promoție, ora limită.', hooks: ['Doar azi în {c}: ofertă până la 18:00', 'Comentează MENIU și îți trimit meniul în DM'] }
      ]
    },
    beauty: {
      label: 'sănătate, beauty și wellness',
      voice: ['cald', 'sigur', 'îngrijit'],
      platforms: [
        { n: 'Instagram (Reels + Stories)', role: 'Transformări și încredere', cad: '4–5 Reels/săptămână + Stories zilnic', why: 'Transformările și rutinele se salvează și se trimit prietenelor.' },
        { n: 'TikTok', role: 'Descoperire și educație', cad: '4–5 clipuri/săptămână', why: 'Sfaturile scurte și mituri demontate aduc audiență nouă rapid.' },
        { n: 'Google Maps + programări online', role: 'Rezervări', cad: 'recenzii + poze noi lunar', why: 'Majoritatea rezervărilor noi pornesc din căutarea locală.' }
      ],
      pillars: [
        { n: 'Transformări', d: 'Înainte/după, cu acordul clientului.', hooks: ['Transformarea de azi, în 30 de secunde', 'Rezultatul după 3 ședințe'] },
        { n: 'Sfaturi de specialist', d: 'Educație simplă, fără jargon.', hooks: ['Greșeala pe care o faci acasă și cum o repari', '3 mituri despre {t} pe care nu trebuie să le crezi'] },
        { n: 'Experiența clientului', d: 'Atmosferă, ritual, grijă.', hooks: ['Cum arată o programare la noi, de la intrare la ieșire', 'De ce clientele noastre se întorc'] },
        { n: 'Oferte de sezon', d: 'Pachete, vouchere, locuri limitate.', hooks: ['Doar 6 locuri disponibile săptămâna asta în {c}', 'Comentează REZERV și îți trimit orele libere'] }
      ]
    },
    exp: {
      label: 'turism, divertisment și media',
      voice: ['vizual', 'energic', 'memorabil'],
      platforms: [
        { n: 'Instagram Reels + TikTok', role: 'Inspirație și dorință', cad: '5 clipuri/săptămână', why: 'Oamenii își aleg destinația și activitatea din clipuri scurte.' },
        { n: 'Google Maps + Booking / platforme de rezervări', role: 'Rezervări', cad: 'poze și recenzii constante', why: 'Rezervarea se decide după recenzii și poze recente.' },
        { n: 'YouTube Shorts / Facebook', role: 'Acoperire largă', cad: '3 clipuri/săptămână', why: 'Aceleași clipuri, a doua viață, public mai variat.' }
      ],
      pillars: [
        { n: 'Experiența', d: 'Cum se simte, nu doar cum arată.', hooks: ['POV: weekendul tău la {c}', 'Ce nu îți spune nimeni înainte să vii aici'] },
        { n: 'Povești de oaspeți', d: 'Oameni reali, momente reale.', hooks: ['Au venit pentru o zi, au rămas trei', 'Reacția lor la prima vedere'] },
        { n: 'Ghid local', d: 'Valoare în afara ofertei tale.', hooks: ['3 locuri din {c} pe care turiștii le ratează', 'Weekend în {c} cu un buget de 500 de lei'] },
        { n: 'Disponibilitate și oferte', d: 'Date libere, bonusuri.', hooks: ['Ultimele 3 date libere luna aceasta', 'Comentează DATA și îți trimit disponibilitatea'] }
      ]
    },
    agri: {
      label: 'agricultură și procesare',
      voice: ['autentic', 'cinstit', 'aproape de oameni'],
      platforms: [
        { n: 'Facebook + grupuri locale', role: 'Comenzi directe', cad: '4 postări/săptămână', why: 'Cumpărătorii de produse locale sunt foarte activi aici.' },
        { n: 'Instagram Reels / TikTok', role: 'Poveste și brand', cad: '3–4 clipuri/săptămână', why: 'Povestea fermei și procesul diferențiază de raft.' },
        { n: 'WhatsApp Business / Google Maps', role: 'Comenzi și livrare', cad: 'catalog actualizat săptămânal', why: 'Comenzile recurente se fac pe mesaj, nu pe site.' }
      ],
      pillars: [
        { n: 'De la câmp la masă', d: 'Procesul, sezonul, locul.', hooks: ['De unde vine {t} înainte să ajungă la tine', 'Dimineața la fermă, în 20 de secunde'] },
        { n: 'Oamenii din spate', d: 'Povestea ta, familia, munca.', hooks: ['De ce am început asta în {c}', 'O zi de muncă, fără filtre'] },
        { n: 'Calitate și dovezi', d: 'Etichete, analize, comparații.', hooks: ['Ce citești pe etichetă și ce ascunde de fapt', 'Diferența dintre produsul nostru și cel din hipermarket'] },
        { n: 'Comenzi și livrare', d: 'Cum comanzi, când livrezi.', hooks: ['Comandă până miercuri, livrăm sâmbătă în {c}', 'Comentează COMANDĂ și îți trimit lista de prețuri'] }
      ]
    }
  };
  const MAP = { local: 'local', real: 'b2b', energy: 'b2b', logistics: 'b2b', industry: 'b2b', pro: 'b2b', digital: 'expert', edu: 'expert', ecom: 'product', handmade: 'product', food: 'food', health: 'beauty', tourism: 'exp', leisure: 'exp', agri: 'agri' };

  const FORMULAS = [
    ['Rezultat + timp + fără obiecție', 'Cum am {rezultat} în {timp}, fără {obiecție}'],
    ['Greșeli', '3 greșeli pe care le fac cei din {oraș} când aleg {serviciu}'],
    ['Preț transparent', 'Cât costă, de fapt, {serviciu} în {oraș}'],
    ['Înainte / După', '{situația veche} → {situația nouă}, în {timp}'],
    ['Opinie clară', 'Nu mai face asta dacă vrei {rezultat}'],
    ['Comentariu → DM', 'Comentează {CUVÂNT} și îți trimit {resursă} în DM'],
    ['Curiozitate', 'Ce nu îți spune nimeni despre {subiect}']
  ];

  const lc = (s) => { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); };

  function groupOf(idea) { return G[MAP[idea.cat] || 'local']; }

  /** h = { e, TR, TT, money }, o = { chosen, ctx, p, pack, ec, profile } */
  function render(h, o) {
    const { e, TR, money } = h;
    const { chosen, ctx, p, pack, ec } = o;
    const top = chosen[0].idea, g = groupOf(top), city = ctx.name;
    const fill = (s) => String(s).replace(/\{t\}/g, lc(top.t)).replace(/\{c\}/g, city);
    const pro = pack !== 'starter', elite = pack === 'elite';
    const perWeek = p.hours < 5 ? 3 : p.hours < 10 ? 4 : p.hours < 20 ? 5 : 7;
    const rev = ((ec && ec.capacity) || 0) * 0.6 * ((ec && ec.ticket) || 0);
    const pct = ['digital', 'edu', 'ecom', 'handmade', 'food', 'health', 'tourism', 'leisure'].includes(top.cat) ? 0.12 : 0.08;
    const mkt = Math.max(150, Math.round((rev * pct) / 50) * 50 || 300);
    const paidTest = Math.round((mkt * 0.4) / 10) * 10;

    const list = (arr) => `<ul class="rp-bullets">${arr.map(t => `<li>${t}</li>`).join('')}</ul>`;
    const table = (head, rows) => `<div class="rp-table-wrap"><table class="rp-table"><thead><tr>${head.map(x => `<th>${e(TR(x))}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td>${i === 0 ? `<strong>${c}</strong>` : c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

    // 1. Poziționare
    let html = `<p class="rp-lead">${e(TR('Scopul: să te vadă oamenii potriviți din'))} ${e(city)}, ${e(TR('să înțeleagă în 3 secunde ce faci și să te contacteze. Nu ai nevoie de mulți urmăritori, ci de atenția celor care pot cumpăra.'))}</p>`;
    html += `<h5>${e(TR('Mesajul tău în 3 secunde'))}</h5>` + list([
      `<strong>${e(TR('Cine'))}:</strong> ${e(top.seg && top.seg[0] ? top.seg[0] : TR('clienții tăi ideali'))}.`,
      `<strong>${e(TR('Promisiunea'))}:</strong> ${e(TR('un rezultat concret, într-un timp clar, fără bătaie de cap'))} (${e(lc(top.t))}).`,
      `<strong>${e(TR('Dovada'))}:</strong> ${e(TR('recenzii, poze înainte/după, cifre, garanție'))}.`,
      `<strong>${e(TR('Ton'))}:</strong> ${e(g.voice.map(v => TR(v)).join(', '))}.`
    ]);

    // 2. Platforme
    html += `<h5>${e(TR('Unde ești prezent (și unde nu)'))}</h5>` + table(['Platformă', 'Rol', 'Ritm', 'De ce'], g.platforms.slice(0, pro ? 3 : 2).map(x => [e(TR(x.n)), e(TR(x.role)), e(TR(x.cad)), e(fill(TR(x.why)))]));
    html += `<p class="rp-small">${e(TR('Alege maximum 2 platforme la început și fă-le bine. Reutilizează același clip pe celelalte.'))}</p>`;

    // 3. Piloni
    html += `<h5>${e(TR('4 tipuri de conținut care atrag atenția'))}</h5>` + `<div class="rp-ideas mkt-pillars">${g.pillars.map((x, i) => `<article class="mkt-pillar"><span class="mkt-n">0${i + 1}</span><h6>${e(TR(x.n))}</h6><p>${e(TR(x.d))}</p><ul class="rp-bullets">${x.hooks.slice(0, pro ? 2 : 1).map(k => `<li>„${e(fill(TR(k)))}”</li>`).join('')}</ul></article>`).join('')}</div>`;

    // 4. Cârlige
    html += `<h5>${e(TR('Primele 3 secunde: formule care opresc scroll-ul'))}</h5>` + table(['Formulă', 'Model'], FORMULAS.slice(0, pro ? 7 : 4).map(f => [e(TR(f[0])), e(TR(f[1]))]));
    html += list([
      TR('Spune sau scrie promisiunea în prima secundă, nu te prezenta.'),
      TR('Subtitrează tot: majoritatea privesc fără sunet.'),
      TR('Clipuri de 15–30 de secunde, o singură idee, un singur îndemn la final.'),
      TR('Privirea spre cameră, lumină naturală, sunet clar: contează mai mult decât echipamentul.')
    ]);

    // 5. Plan
    if (!pro) {
      const days = [
        [TR('Zilele 1–2'), TR('Profil complet: poză clară, descriere cu promisiunea, link, ofertă de contact. Google Business verificat.')],
        [TR('Ziua 3'), TR('Filmează 6–8 clipuri dintr-o singură sesiune (lumină bună, 2 ore).')],
        [TR('Zilele 4–10'), TR('Postezi zilnic câte un clip, alternând cei 4 piloni.')],
        [TR('Zilele 11–14'), TR('Răspunzi la fiecare comentariu în 1 oră; vezi ce a mers și repeți.')]
      ];
      html += `<h5>${e(TR('Primele 14 zile'))}</h5>` + table(['Când', 'Ce faci'], days);
      html += list([
        TR('Greșeala frecventă: postezi doar oferte. Păstrează 3 din 4 postări pentru valoare, nu vânzare.'),
        TR('Nu cumpăra urmăritori și nu posta neregulat: algoritmul răsplătește constanța.')
      ]);
      html += `<p class="rp-small">${e(TR('În Pro și Elite primești calendar pe 30 de zile, buget de reclame, indicatori și, în Elite, plan pe 90 de zile cu colaborări.'))}</p>`;
      return html;
    }

    // Pro: calendar 30 zile
    const wk = [
      ['Săptămâna 1 · Fundație', 'Profil optimizat, 9 clipuri filmate în avans, primele 3 postate. Cere 10 recenzii de la clienți existenți sau cunoscuți.'],
      ['Săptămâna 2 · Dovadă', 'Înainte/după, mesaje și recenzii. Răspunde la toate comentariile în 1 oră. Intră în 5 grupuri locale și oferă valoare, nu reclamă.'],
      ['Săptămâna 3 · Ofertă', 'Ofertă clară cu termen (comentariu → DM). Un clip cu răspunsuri la cele mai frecvente obiecții.'],
      ['Săptămâna 4 · Analiză', 'Păstrează cele mai bune 3 clipuri, refă-le cu alt cârlig; oprește ce nu a funcționat.']
    ];
    html += `<h5>${e(TR('Calendar pe 30 de zile'))} · ${perWeek} ${e(TR('postări/săptămână'))}</h5>` + table(['Etapă', 'Ce faci'], wk.map(r => [e(TR(r[0])), e(TR(r[1]))]));
    const days = [[TR('Luni'), g.pillars[0].n], [TR('Marți'), g.pillars[2].n], [TR('Miercuri'), g.pillars[1].n], [TR('Joi'), g.pillars[3].n], [TR('Vineri'), g.pillars[0].n], [TR('Sâmbătă'), g.pillars[1].n], [TR('Duminică'), TR('Odihnă / povești (Stories)')]];
    html += `<h5>${e(TR('Ritmul unei săptămâni'))}</h5>` + table(['Ziua', 'Conținut'], days.slice(0, Math.max(perWeek, 3)).map(r => [e(r[0]), e(TR(r[1]))]));

    // Buget și reclame
    html += `<h5>${e(TR('Buget de marketing și reclame'))}</h5>` + list([
      `<strong>${e(TR('Buget lunar recomandat'))}:</strong> ${money(mkt)} (${Math.round(pct * 100)}% ${e(TR('din încasările estimate'))}). ${e(TR('Începe organic, apoi pune bani doar pe ce a funcționat.'))}`,
      `<strong>${e(TR('Test de reclame (primele 30 de zile)'))}:</strong> ${money(paidTest)}, ${e(TR('împărțit în 3 reclame cu cârlige diferite, rulate 7 zile'))}.`,
      `<strong>${e(TR('Țintire'))}:</strong> ${e(city)} ${e(TR('+ rază de 20–30 km, 25–55 ani; lasă platforma să optimizeze după mesaje primite'))}.`,
      `<strong>${e(TR('Obiectiv'))}:</strong> ${e(TR('mesaje / cereri de ofertă, nu „like-uri”'))}.`
    ]);

    // KPI
    html += `<h5>${e(TR('Indicatori de urmărit săptămânal'))}</h5>` + table(['Indicator', 'Țintă inițială', 'Ce faci dacă e sub țintă'], [
      [e(TR('Reținere 3 secunde')), TR('&gt; 50%'), e(TR('Schimbă primul cadru și prima propoziție'))],
      [e(TR('Salvări + distribuiri')), TR('&gt; 2% din vizualizări'), e(TR('Fă conținut mai util: liste, șabloane, prețuri'))],
      [e(TR('Cereri / mesaje')), TR('minimum 5 pe săptămână după luna 1'), e(TR('Pune oferta mai clară și îndemnul în prima parte'))],
      [e(TR('Timp de răspuns')), TR('&lt; 1 oră'), e(TR('Setează răspunsuri rapide și notificări'))],
      [e(TR('Cost per mesaj (reclame)')), TR('sub 5–10% din valoarea unui client'), e(TR('Oprește reclama și refă cârligul'))]
    ]);
    html += `<h5>${e(TR('Cum transformi atenția în clienți'))}</h5>` + list([
      TR('Comentariu → DM: „Comentează CUVÂNT și primești lista de prețuri”. Crește comentariile și îți dă contacte reale.'),
      TR('Un singur link în bio către WhatsApp sau programare, nu cinci.'),
      TR('Postare fixată cu oferta principală și 3 recenzii.'),
      TR('Fiecare client mulțumit primește un mesaj la 3 zile: cere o recenzie și o poză (cu acord).')
    ]);

    if (!elite) {
      html += `<p class="rp-small">${e(TR('În Elite primești și plan pe 90 de zile, strategie de colaborări cu creatori locali, mesaje de abordare și matrice de teste.'))}</p>`;
      return html;
    }

    // Elite: 90 zile, colaborări, testare, PR
    html += `<h5>${e(TR('Plan pe 90 de zile'))}</h5>` + table(['Fază', 'Obiectiv', 'Acțiuni'], [
      [e(TR('Zilele 1–30 · Construiești')), e(TR('Primele 1.000 de vizualizări constante și 10 recenzii')), e(TR('Profil, 12–20 clipuri, grupuri locale, test de 3 cârlige, recenzii'))],
      [e(TR('Zilele 31–60 · Amplifici')), e(TR('Conținut care aduce cereri constante')), e(TR('Dublezi ce a mers, reclame pe cele mai bune 2 clipuri, 3 colaborări locale'))],
      [e(TR('Zilele 61–90 · Scalezi')), e(TR('Sistem repetabil de clienți noi')), e(TR('Program de recomandare, pachet de fidelizare, buget reclame crescut cu 30% pe ce a adus clienți'))]
    ]);
    html += `<h5>${e(TR('Colaborări și atenție mare'))}</h5>` + list([
      `<strong>${e(TR('Micro-creatori locali'))}:</strong> ${e(TR('caută 5 creatori cu 3.000–30.000 de urmăritori din'))} ${e(city)}; ${e(TR('oferă schimb de servicii sau produse, nu bani, la început'))}.`,
      `<strong>${e(TR('Parteneriate'))}:</strong> ${e(TR('afaceri complementare care servesc același client; doi creatori pot face un clip comun'))}.`,
      `<strong>${e(TR('Provocare / concurs local'))}:</strong> ${e(TR('premiul vine din oferta ta, cu condiția „urmărește, comentează, etichetează”, doar dacă respectă regulile platformei'))}.`,
      `<strong>${e(TR('Presă locală'))}:</strong> ${e(TR('un comunicat scurt sau o poveste umană către site-uri și radiouri din oraș'))}.`
    ]);
    html += `<div class="rp-note"><strong>${e(TR('Mesaj de abordare a unui creator (model)'))}</strong><br>${e(TR('Salut, [Nume]! Îmi place cum filmezi [ce îi place]. Sunt [numele tău] de la [afacere] din'))} ${e(city)}. ${e(TR('Ți-aș oferi [serviciul/produsul] gratuit, să-l încerci și să spui sincer ce crezi. Fără obligații. Te interesează?'))}</div>`;
    html += `<h5>${e(TR('Matrice de testare (o variabilă pe săptămână)'))}</h5>` + table(['Săptămâna', 'Ce testezi', 'Cum măsori câștigătorul'], [
      ['1', e(TR('Cârligul (primele 3 secunde)')), e(TR('Reținere la 3 secunde'))],
      ['2', e(TR('Formatul: față în cameră vs. voce peste imagini')), e(TR('Vizualizări complete'))],
      ['3', e(TR('Îndemnul: comentariu → DM vs. link în bio')), e(TR('Număr de cereri'))],
      ['4', e(TR('Oferta: preț vs. bonus')), e(TR('Rata de conversie în clienți'))]
    ]);
    html += list([
      TR('Un clip = 5 bucăți: Reel, Short, TikTok, 3 Stories, 1 postare cu citat. Filmezi o dată, publici de 5 ori.'),
      TR('Setează răspunsuri rapide pentru întrebările frecvente (preț, program, locație).'),
      TR('Măsoară costul de achiziție al unui client pe fiecare canal și mută bugetul spre cel mai ieftin.')
    ]);
    return html;
  }

  window.CF_MKT = { render, groupOf };
})();
