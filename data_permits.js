/* CashFlow — biblioteca de pași legali, acte și autorizări, pe profiluri de activitate.
   Termenele sunt orientative și depind de autoritatea locală; lista exactă a documentelor se confirmă la ghișeu înainte de depunere. */
(() => {
  const D = window.CF_DATA;
  // [titlu, instituție, documente uzuale, termen orientativ, săptămâni min, săptămâni max]
  const P = {
    setup: [
      ['Alegerea formei de organizare (PFA, II sau SRL) și a regimului fiscal', 'Contabil autorizat și ONRC', ['analiza cifrei de afaceri estimate', 'decizia privind răspunderea (limitată sau nelimitată)', 'alegerea codurilor CAEN principale și secundare'], '1–3 zile', 0.2, 0.6],
      ['Înregistrarea la Registrul Comerțului', 'ONRC, județul {county}', ['cerere de înregistrare', 'act constitutiv (SRL) sau declarație pe propria răspundere (PFA, II)', 'dovada sediului social (contract de închiriere, comodat sau act de proprietate) și acordul asociației de proprietari, după caz', 'copii ale actelor de identitate ale asociaților și administratorilor', 'specimen de semnătură', 'dovada rezervării denumirii (SRL)', 'declarația privind beneficiarul real (SRL)', 'dovada vărsării capitalului social'], '3–5 zile lucrătoare', 0.6, 1],
      ['Cont bancar, capital social și semnături autorizate', 'Bancă comercială', ['certificat de înregistrare și act constitutiv', 'documente de identitate', 'dovada beneficiarului real'], '2–5 zile', 0.4, 1],
      ['Înregistrări fiscale: e-Factura, casa de marcat, TVA (după caz)', 'ANAF (administrația fiscală de care aparține sediul)', ['înrolare în SPV pentru e-Factura (obligatorie în relațiile B2B)', 'aparat de marcat electronic fiscal, dacă vinzi către persoane fizice', 'formular de înregistrare în scopuri de TVA, dacă depășești plafonul de scutire sau optezi pentru plătitor'], '1–10 zile', 0.4, 1.5],
      ['Asigurare de răspundere civilă și a bunurilor', 'Asigurător sau broker autorizat ASF', ['descrierea activității', 'valoarea bunurilor și a stocurilor', 'cerințele clienților sau ale contractelor'], '2–5 zile', 0.4, 0.8],
      ['Conformitate GDPR (dacă prelucrezi date ale clienților)', 'Proprietar de afacere; ANSPDCP ca autoritate de control', ['politică de confidențialitate', 'registru de prelucrări', 'acorduri de prelucrare cu furnizorii', 'bannere de consimțământ pentru cookie-uri pe site'], '1–2 săptămâni', 0.5, 2]
    ],
    employees: [
      ['Angajare: contracte de muncă și înregistrarea în REGES-Online', 'Inspecția Muncii (ITM {county})', ['contract individual de muncă', 'fișa postului', 'transmiterea în REGES-Online înainte de începerea activității', 'dosar de personal cu acte de studii și cazier, după caz'], '1–3 zile pe angajat', 0.2, 0.6],
      ['Securitate și sănătate în muncă, PSI și medicina muncii', 'Serviciu extern autorizat de SSM și medicină a muncii', ['evaluarea riscurilor', 'instructaj introductiv și periodic', 'fișe de aptitudine la medicina muncii', 'plan de evacuare și stingătoare conform PSI'], '1–3 săptămâni', 1, 3]
    ],
    build: [
      ['Documentație cadastrală: extras de carte funciară și plan topografic', 'OCPI {county} și topograf autorizat ANCPI', ['extras de carte funciară pentru informare (actualizat)', 'act de proprietate sau de concesiune', 'plan de amplasament și delimitare a corpului de proprietate'], '1–3 săptămâni', 1, 3],
      ['Certificat de urbanism (CU)', 'Primăria {c}, serviciul de urbanism', ['cerere tip', 'extras de carte funciară', 'plan de încadrare în zonă și plan de situație', 'dovada achitării taxei'], 'termen legal de emitere de 30 de zile', 3, 5],
      ['Avize și acorduri de utilități impuse prin CU (energie, apă și canal, gaze, ISU, DSP, mediu)', 'Operatorii de utilități, ISU {county}, DSP {county}, APM {county}', ['cererea pentru fiecare aviz', 'planul de situație și memoriul tehnic', 'schițe de branșament', 'dovada plății tarifelor'], '3–10 săptămâni', 3, 10],
      ['Proiect tehnic: DTAC, PT și verificare tehnică', 'Arhitect, ingineri de rezistență și instalații, verificatori tehnici atestați', ['studiu geotehnic', 'expertiză tehnică (pentru reabilitări)', 'DTAC pentru autorizație', 'proiect tehnic și detalii de execuție', 'referate de verificare tehnică'], '2–5 luni', 8, 22],
      ['Autorizația de construire (AC)', 'Primăria {c} sau Consiliul Județean, după caz', ['cerere tip', 'certificatul de urbanism', 'DTAC cu avizele solicitate', 'dovada dreptului asupra terenului', 'dovada plății taxelor'], 'termen legal de 30 de zile de la dosarul complet', 3, 6],
      ['Anunțul de începere a lucrărilor și înregistrarea la ISC', 'ISC (Inspecția de Stat în Construcții)', ['comunicarea de începere a lucrărilor', 'diriginte de șantier autorizat', 'plan de calitate', 'plata cotei legale către ISC'], 'înainte de începerea lucrărilor', 0.5, 1],
      ['Execuție, recepție la terminarea lucrărilor și cartea tehnică a construcției', 'Comisie de recepție; ISC, după caz', ['procese-verbale de lucrări ascunse', 'declarații de conformitate', 'proces-verbal de recepție', 'cartea tehnică'], 'la finalul execuției', 2, 4],
      ['Intabularea construcției și, după caz, divizarea pe unități individuale', 'OCPI {county}', ['procesul-verbal de recepție', 'documentația cadastrală', 'extrase de carte funciară pentru fiecare unitate'], '2–6 săptămâni', 2, 6]
    ],
    sales: [
      ['Antecontract și contract autentic de vânzare', 'Notar public', ['antecontract cu avans și clauze de penalizare', 'extras de carte funciară', 'certificat fiscal al vânzătorului', 'contract de vânzare în formă autentică'], 'pe parcursul vânzării, cu pre-vânzări după autorizare', 0, 0]
    ],
    environment: [
      ['Acord de mediu și, după caz, autorizație de mediu', 'APM {county}', ['memoriu de prezentare', 'plan de situație', 'certificat de urbanism', 'studii de impact (după caz)', 'anunțuri publice conform procedurii'], '2–6 luni', 8, 24],
      ['Aviz de gospodărire a apelor și gestionarea deșeurilor', 'Apele Române (ABA) și operatori autorizați de deșeuri', ['contracte de preluare a deșeurilor', 'plan de gestionare a deșeurilor', 'aviz pentru captare sau evacuare, după caz'], '1–3 luni', 4, 12]
    ],
    food: [
      ['Autorizare sanitar-veterinară și pentru siguranța alimentelor', 'DSVSA {county}', ['cerere', 'plan HACCP', 'planul spațiului și fluxurile de producție', 'dovada dreptului asupra spațiului', 'contract de dezinsecție, deratizare și dezinfecție', 'certificate de calificare în igienă pentru personal'], '2–6 săptămâni', 2, 6],
      ['Notificare sau autorizare sanitară de funcționare', 'DSP {county}', ['cerere', 'planuri și memoriu tehnic', 'dovada dreptului asupra spațiului', 'contract pentru colectarea deșeurilor și a uleiului uzat'], '2–4 săptămâni', 2, 4],
      ['Autorizația de funcționare și, după caz, a terasei', 'Primăria {c}', ['cerere', 'avizul DSVSA și DSP', 'declarație sau aviz de securitate la incendiu', 'contract de spațiu', 'taxa pentru ocuparea domeniului public, după caz'], '1–3 săptămâni', 1, 3]
    ],
    fire: [
      ['Securitate la incendiu: aviz sau declarație PSI', 'ISU {county}', ['documentație de securitate la incendiu', 'planuri de evacuare', 'dovada instalațiilor de stingere și avertizare', 'autorizație ISU pentru construcții de risc'], '3–8 săptămâni', 3, 8]
    ],
    health: [
      ['Autorizare sanitară de funcționare a unității medicale', 'DSP {county}', ['cerere', 'planul spațiului și fluxurilor', 'contracte pentru deșeuri medicale și dezinfecție', 'dovada dotării și a personalului calificat', 'dovada dreptului asupra spațiului'], '4–8 săptămâni', 4, 8],
      ['Drept de liberă practică, asigurare profesională și înscriere în colegiul de profil', 'Colegiul Medicilor, Dentiștilor, Farmaciștilor sau Veterinarilor', ['diplomă și certificat de membru', 'asigurare de malpraxis', 'avizul anual de liberă practică'], '2–4 săptămâni', 2, 4],
      ['Contract cu casa de asigurări (opțional) și acreditări', 'CJAS {county}', ['dosar de contractare', 'dovada autorizării', 'personal înregistrat în sistemul informatic'], '1–3 luni', 4, 12]
    ],
    tourism: [
      ['Clasificarea structurii de primire turistică și certificatul de clasificare', 'Autoritatea națională pentru turism (ministerul de resort)', ['cerere de clasificare', 'autorizația de construire sau funcționare', 'avize sanitare, ISU și DSVSA', 'inventarul facilităților'], '2–6 săptămâni', 2, 6],
      ['Licență sau brevet pentru agenții de turism și poliță de insolvabilitate', 'Autoritatea națională pentru turism', ['cerere', 'dovada capacității profesionale a managerului', 'asigurare de insolvabilitate sau garanție', 'contract-cadru cu clienții'], '2–6 săptămâni', 2, 6],
      ['Taxe locale specifice și contracte cu platformele de rezervări', 'Primăria {c}; platforme (de exemplu Booking, Airbnb)', ['declarația pentru taxa hotelieră sau de stațiune (dacă există)', 'contracte de listare și politici de anulare'], '1–2 săptămâni', 1, 2]
    ],
    transport: [
      ['Licență de transport și copii conforme pentru vehicule', 'ARR (Autoritatea Rutieră Română), agenția {county}', ['certificat de competență profesională al managerului de transport', 'dovada capacității financiare', 'dovada sediului și a spațiului de parcare', 'certificate de înmatriculare și ITP valabil', 'cazier fiscal și judiciar al administratorului'], '3–6 săptămâni', 3, 6],
      ['Asigurări obligatorii și facultative pentru transport (RCA, CASCO, CMR)', 'Asigurători autorizați', ['polițe pentru fiecare vehicul', 'asigurare de răspundere pentru marfă (CMR)'], '1 săptămână', 0.5, 1],
      ['Tahograf, ITP periodic și atestate pentru șoferi', 'RAR, ARR', ['atestat de șofer profesionist', 'tahograf digital și calibrare periodică', 'ITP anual'], '1–3 săptămâni', 1, 3]
    ],
    energy: [
      ['Aviz tehnic de racordare (ATR) și contract de racordare', 'Operatorul de distribuție sau transport (de exemplu zona {county})', ['cerere de racordare', 'plan de situație', 'dovada dreptului asupra terenului', 'dimensionarea puterii instalate'], '1–6 luni', 4, 24],
      ['Autorizații ANRE și înregistrare ca prosumator sau producător', 'ANRE', ['cerere de autorizare', 'proiect tehnic al instalației', 'atestate pentru proiectanți și executanți', 'contract de vânzare a energiei'], '2–5 luni', 8, 20],
      ['Autorizație de construire pentru instalațiile care o necesită', 'Primăria {c}', ['certificat de urbanism', 'documentația tehnică', 'avize de mediu și racordare'], 'termen legal de 30 de zile', 3, 6]
    ],
    education: [
      ['Autorizare de funcționare și acreditare ca furnizor de educație sau formare', 'ARACIP, ANC sau inspectoratul școlar județean', ['cerere', 'curriculă și regulament intern', 'dovada calificării personalului', 'dovada spațiului și a dotărilor', 'autorizare sanitară și ISU'], '2–6 luni', 8, 24],
      ['Autorizare sanitară pentru spații cu copii', 'DSP {county}', ['planul spațiului', 'contracte pentru DDD și deșeuri', 'carnete sau fișe medicale ale personalului'], '3–6 săptămâni', 3, 6]
    ],
    retail: [
      ['Autorizația de funcționare pentru spațiul comercial', 'Primăria {c}', ['cerere', 'contractul de spațiu', 'declarația privind securitatea la incendiu', 'avize sanitare și de siguranță a produselor, după caz'], '1–3 săptămâni', 1, 3],
      ['Aviz de înregistrare pentru casa de marcat și afișarea informațiilor pentru consumatori', 'ANAF, ANPC', ['aparat de marcat electronic fiscal înregistrat', 'afișarea prețurilor, a politicii de retur și a datelor firmei'], '1–2 săptămâni', 1, 2]
    ],
    pharmacy: [
      ['Autorizarea farmaciei și numirea farmacistului-șef', 'Ministerul Sănătății, DSP {county} și Colegiul Farmaciștilor', ['cerere de autorizare', 'planul spațiului și dotările', 'farmacist-șef cu drept de liberă practică', 'contracte cu distribuitori autorizați', 'registre pentru substanțe controlate, după caz'], '2–5 luni', 8, 20]
    ],
    ecom: [
      ['Conformitate de comerț electronic: informare, retur și soluționare alternativă a litigiilor', 'ANPC', ['termeni și condiții', 'politică de retur de 14 zile', 'informare pentru soluționarea alternativă a litigiilor', 'date de identificare a firmei pe site'], '1–2 săptămâni', 1, 2],
      ['Înregistrări pentru TVA la vânzări în UE (OSS) și EORI pentru import', 'ANAF, Vama', ['înregistrare în OSS, dacă vinzi la distanță în UE', 'cod EORI pentru import sau export'], '1–3 săptămâni', 1, 3]
    ],
    auto: [
      ['Autorizare RAR pentru activități auto reglementate', 'RAR (Registrul Auto Român)', ['cerere', 'dotări și atestări pentru personal', 'procedurile de lucru', 'dovada spațiului'], '3–8 săptămâni', 3, 8],
      ['Avize de mediu pentru deșeuri auto (ulei, baterii, anvelope)', 'APM {county} și operatori autorizați', ['contracte de preluare a deșeurilor', 'registrul deșeurilor'], '2–4 săptămâni', 2, 4]
    ],
    industrial: [
      ['Autorizația de funcționare și încadrarea în clasa de risc', 'Primăria {c}, ISU {county}, DSP {county}', ['planul spațiului industrial', 'declarații privind siguranța și protecția mediului', 'evaluarea riscurilor'], '3–8 săptămâni', 3, 8],
      ['Autorizații ISCIR pentru echipamente sub presiune și ridicat', 'ISCIR', ['cărți tehnice ale echipamentelor', 'personal autorizat (stivuitoriști, macaragii)', 'verificări tehnice periodice'], '2–6 săptămâni', 2, 6]
    ],
    agri: [
      ['Înregistrarea ca fermier la APIA și în registrul agricol', 'APIA, primăria {c} (registrul agricol)', ['contract de arendă sau proprietate', 'plan de culturi', 'cerere unică de plată (anual)'], '2–4 săptămâni', 2, 4],
      ['Înregistrarea exploatației și a animalelor în sistemul sanitar-veterinar', 'DSVSA {county}', ['cerere de înregistrare', 'dovada spațiilor de adăpostire', 'documente de proveniență pentru animale', 'plan de biosecuritate'], '2–6 săptămâni', 2, 6],
      ['Autorizații pentru produse de protecție a plantelor și utilaje', 'Direcția agricolă și ISCIR, după caz', ['atestat pentru aplicarea tratamentelor', 'certificate pentru utilaje'], '2–4 săptămâni', 2, 4]
    ],
    forest: [
      ['Atestări și autorizări în silvicultură, acces la SUMAL', 'Ministerul Mediului, ocolul silvic și Garda Forestieră', ['atestat pentru operatori economici din domeniu', 'contract de prestări sau de achiziție cu proprietarul', 'declarații de exploatare', 'trasabilitate prin SUMAL'], '1–3 luni', 4, 12]
    ],
    mining: [
      ['Licență de exploatare și plan de reabilitare a terenului', 'ANRM (Agenția Națională pentru Resurse Minerale)', ['licență de exploatare', 'studiu de fezabilitate și perimetru delimitat', 'plan de închidere și reabilitare', 'garanție de reabilitare'], '4–12 luni', 16, 48]
    ],
    security: [
      ['Licență pentru servicii de pază și securitate', 'IGPR (Inspectoratul General al Poliției Române)', ['cerere', 'personal atestat ca agent de securitate', 'plan de pază', 'asigurare de răspundere'], '2–5 luni', 8, 20]
    ],
    finreg: [
      ['Autorizare sau înregistrare la autoritatea de supraveghere', 'ASF (asigurări, brokeraj) sau BNR (instituții de plată)', ['dosar de autorizare', 'dovada capitalului minim', 'persoane cu funcții-cheie evaluate', 'proceduri AML și KYC', 'asigurare de răspundere profesională'], '3–9 luni', 12, 36]
    ],
    pro: [
      ['Atestare profesională și asigurare de răspundere', 'Corpul profesional relevant (CECCAR, barou, ANEVAR, OAR etc.)', ['diplomă și stagiu', 'dovada calității de membru', 'asigurare de răspundere profesională'], '2–8 săptămâni', 2, 8]
    ],
    telecom: [
      ['Notificare ca furnizor de rețele sau servicii de comunicații electronice', 'ANCOM', ['notificare de începere a activității', 'descrierea serviciilor', 'respectarea obligațiilor de securitate a rețelelor'], '2–6 săptămâni', 2, 6]
    ],
    rnd: [
      ['Notificări pentru suplimente, dispozitive medicale și cosmetice', 'Ministerul Sănătății, ANMDMR, portalul CPNP pentru cosmetice', ['notificarea produsului', 'dosar tehnic și evaluare de siguranță', 'etichetare conformă', 'bune practici de fabricație'], '1–4 luni', 4, 16]
    ],
    social: [
      ['Atestat de întreprindere socială sau înregistrare ca asociație sau fundație', 'ANOFM (atestat) sau judecătoria competentă (ONG)', ['act constitutiv', 'statut', 'dovada patrimoniului inițial', 'raport de impact social'], '1–3 luni', 4, 12]
    ],
    service: [
      ['Autorizații specifice activității de servicii și contracte-tip cu clienții', 'Primăria {c} și autoritățile de resort', ['dovada calificării, după caz', 'contract-tip de prestări servicii', 'condiții generale și politică de reclamații'], '1–3 săptămâni', 1, 3]
    ],
    funeral: [
      ['Avize pentru servicii funerare și transport mortuar', 'DSP {county}, primăria {c}', ['autorizare sanitară', 'vehicule autorizate pentru transport', 'contracte cu cimitire și crematorii'], '3–6 săptămâni', 3, 6]
    ],
    culture: [
      ['Autorizare pentru muzee, colecții sau obiecte de patrimoniu', 'Ministerul Culturii (direcția județeană pentru cultură)', ['acord pentru obiecte de patrimoniu', 'regulament de funcționare', 'avize ISU și de securitate'], '2–5 luni', 8, 20]
    ],
    leisure: [
      ['Avize de siguranță pentru echipamente și activități cu public', 'ISU {county}, ISC și DSP {county}', ['certificate de conformitate pentru echipamente', 'plan de evacuare', 'asigurare de răspundere civilă', 'evaluare a riscurilor'], '3–6 săptămâni', 3, 6]
    ]
  };

  // Alegerea profilurilor pentru o idee, după domeniu, subdomeniu și mărimea investiției.
  D.permitProfiles = (idea) => {
    const prof = ['setup'];
    const big = idea.cap[1] >= 800000;
    const c = idea.cat, s = idea.sub;
    const add = (...x) => x.forEach(k => { if (!prof.includes(k)) prof.push(k); });
    if (c === 'real') {
      if (['bloc', 'vile', 'case', 'brc', 'comercial', 'reab', 'teren'].includes(s) && !['coworking', 'selfstorage'].includes(idea.id)) add('build', 'fire');
      if (idea.pricePow) add('sales');
      if (['materiale'].includes(s) && ['prefab', 'materials'].includes(idea.id)) add('industrial', 'environment');
      if (['coworking', 'selfstorage'].includes(idea.id)) add('build', 'fire', 'service');
      if (s === 'agentie' || idea.id === 'architecture') add('pro');
      if (idea.id === 'equiprent') add('industrial');
    } else if (c === 'tourism') { add('tourism', 'fire'); if (s === 'restaurante' || s === 'evenimente' || idea.id === 'agrotur') add('food'); if (big) add('build'); }
    else if (c === 'health') { add(s === 'vet' ? 'health' : 'health'); if (['clinici', 'ingrijire', 'beauty'].includes(s) && big) add('build'); if (s === 'beauty' || s === 'ingrijire') add('fire'); }
    else if (c === 'food') add('food', 'fire');
    else if (c === 'retail') { add('retail'); if (s === 'farmacie') add('pharmacy'); if (s === 'alimentar') add('food'); }
    else if (c === 'auto') { add('auto', 'fire'); if (big) add('environment'); }
    else if (c === 'logistics') { add('transport'); if (['depozit'].includes(s)) add('fire', 'build'); if (idea.id === 'coldchain') add('food'); }
    else if (c === 'energy') { add('energy'); if (['reciclare', 'alt_energie'].includes(s)) add('environment'); }
    else if (c === 'water') add('environment', s === 'salubritate' ? 'transport' : 'service');
    else if (c === 'industry') { add('industrial', 'environment', 'fire'); if (s === 'alimentar_ind' || idea.id === 'copack') add('food'); if (big) add('build'); }
    else if (c === 'light' || c === 'chem') add('industrial', 'environment', 'fire');
    else if (c === 'agri') { add('agri'); if (s === 'procesare' || s === 'vin_miere') add('food'); if (big) add('build'); }
    else if (c === 'forest') add('forest', 'environment', 'industrial');
    else if (c === 'extract') add('mining', 'environment', 'build');
    else if (c === 'edu') { add('education'); if (idea.id === 'privateschool' || idea.id === 'kindergarten') add('fire'); }
    else if (c === 'leisure') { add('leisure', 'fire'); if (big) add('build'); }
    else if (c === 'culture') add('culture', 'fire');
    else if (c === 'pro') add('pro');
    else if (c === 'fin') add('finreg', 'pro');
    else if (c === 'telecom') { if (idea.id === 'isp') add('telecom'); if (idea.id === 'datacenter') add('fire'); }
    else if (c === 'bpo') add('service');
    else if (c === 'rnd') { add('rnd'); if (s === 'biotech') add('health'); }
    else if (c === 'social') add('social');
    else if (c === 'personal') add(s === 'funerar' ? 'funeral' : 'service');
    else if (c === 'local') { if (s === 'securitate') add('security'); else if (s === 'spalatorie') add('environment', 'service'); else add('service'); }
    else if (c === 'ecom') add('ecom');
    else if (c === 'digital') { if (idea.id === 'localapp') add('ecom'); }
    else if (c === 'handmade') add('service');
    if (idea.mode === 'online' && !prof.includes('ecom') && ['ecom', 'digital'].includes(c)) { /* GDPR deja în setup */ }
    return prof;
  };
  D.permitSteps = P;
})();
