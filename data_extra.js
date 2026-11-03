/* CashFlow — date de referință, liste de verificare, finanțări și roluri.
   Salariile sunt referințe publice (a se vedea nota din raport); restul sunt liste editoriale, de verificat la momentul deciziei. */
(() => {
  const D = window.CF_DATA;

  // Salariu net mediu lunar de referință pe județ, în lei. Sursă: Salario (eJobs), primul semestru 2025, raportat de Economedia (17.07.2025).
  // Pentru șase județe sursa indică doar un minim de 4.000 lei; acestea sunt marcate ca minim.
  D.salaryRef = {
    source: 'Salario (eJobs), S1 2025, raportat de Economedia',
    national: 5266, nationalSource: 'INS, câștigul salarial mediu net în 2025, așa cum a fost raportat în presă',
    byCounty: {
      'București': [5665, false], 'Cluj': [5000, false], 'Timiș': [5000, false], 'Sibiu': [5000, false], 'Iași': [4700, false], 'Brașov': [4700, false], 'Constanța': [4700, false],
      'Argeș': [4500, false], 'Prahova': [4500, false], 'Dolj': [4500, false], 'Bihor': [4000, true], 'Arad': [4000, true], 'Galați': [4000, true], 'Alba': [4000, true], 'Olt': [4000, true], 'Tulcea': [4000, true],
      'Caraș-Severin': [3900, false], 'Maramureș': [3900, false], 'Mehedinți': [3800, false], 'Giurgiu': [3800, false], 'Teleorman': [3800, false]
    },
    // Estimare pentru județele fără valoare publică, după nivelul puterii de cumpărare din profilul orașului.
    fallbackByPp: [3900, 4200, 4600, 5000]
  };

  // Liste de verificare a amplasamentului, pe tipuri de proiect fizic.
  D.siteChecklist = {
    general: [
      'Proprietate sau drept de folosință asupra spațiului sau terenului: extras de carte funciară actualizat, fără sarcini neasumate (ipoteci, sechestre, litigii).',
      'Destinația spațiului: verifică în certificatul de urbanism și în regulamentul PUG sau PUZ că activitatea este permisă în zonă.',
      'Acces rutier, parcare și vizibilitate: numără, într-o zi lucrătoare și într-un weekend, trecătorii și vehiculele pe orele relevante pentru activitate.',
      'Utilități: putere electrică disponibilă, apă, canalizare, gaze sau încălzire; cere de la operatori condițiile de racordare și costul.',
      'Acord al vecinilor sau al asociației de proprietari, dacă spațiul este într-o clădire cu mai mulți proprietari.',
      'Siguranță la incendiu și evacuare: număr de ieșiri, lățimea căilor de evacuare, compartimentări; solicită un consultant ISU înainte de închiriere.',
      'Zgomot, program și reglementări locale (terasă, livrări, personal) conform hotărârilor consiliului local din {c}.',
      'Starea tehnică: instalații electrice și sanitare, acoperiș, umiditate; cere o expertiză sau un raport de inspecție înainte de angajament.',
      'Costul total al locației pe lună: chirie, întreținere, utilități, taxe locale (clădire și teren) și asigurare.',
      'Contractul de spațiu: durata de minimum 3 ani, clauză de reînnoire, indexare limitată, perioada de grație și dreptul de renunțare.'
    ],
    build: [
      'PUG și PUZ: coeficienții POT și CUT, înălțimea maximă, retragerile și funcțiunea permisă pe parcelă.',
      'Studiu geotehnic: capacitate portantă, nivelul apei freatice și riscul seismic; influențează direct costul fundației.',
      'Servituți și restricții: culoare de utilități, zone de protecție (ape, păduri, monumente istorice, arii protejate).',
      'Accesul pentru utilaje și organizarea șantierului: lățimea drumului, restricții de tonaj și program de lucru.',
      'Utilități la limita proprietății și capacitatea rețelei; costul extinderii rețelelor pe terenul tău.',
      'Riscuri naturale: inundabilitate, alunecări de teren; verifică hărțile de risc și solicită aviz de la ABA, după caz.',
      'Relația cu comunitatea: vecinii din apropiere, infrastructura de școli și transport, cerere reală pentru tipul de locuințe.'
    ],
    retail: [
      'Trafic pietonal și compoziția clientelei în jurul locației, pe zile și ore.',
      'Concurența directă la mai puțin de 500 m și produsele sau serviciile complementare din apropiere.',
      'Vitrina, vizibilitatea de la stradă și posibilitatea de a monta firmă; verifică regulamentul de publicitate al primăriei {c}.',
      'Locuri de încărcare și descărcare pentru marfă și program permis pentru aprovizionare.'
    ],
    food: [
      'Ventilație și hotă pentru bucătărie, grup sanitar separat, spațiu pentru deșeuri și racord la canalizare cu separator de grăsimi.',
      'Fluxul de producție (zona curată și zona murdară) conform cerințelor DSVSA; cere un plan înainte de amenajare.',
      'Puterea electrică și debitul de gaze pentru echipamente; costul de suplimentare.',
      'Terasă: reglementările locale din {c}, taxa de ocupare a domeniului public și restricții de program.'
    ],
    health: [
      'Circuite funcționale (pacienți, personal, deșeuri medicale) conform cerințelor DSP.',
      'Acces pentru persoane cu dizabilități și pentru sănătate (lift, rampe, uși late).',
      'Izolare fonică și vizuală pentru cabinete; instalații speciale pentru aparatură (alimentare, împământare, radiații).',
      'Parcări sau acces la transport public pentru pacienți.'
    ],
    tourism: [
      'Atractivitatea și accesibilitatea: distanța față de atracții, accesul iarna și semnalul de telefon sau internet.',
      'Capacitatea de apă, canalizare și alimentare cu energie în sezonul de vârf.',
      'Conformitatea cu cerințele de clasificare turistică (suprafețe, facilități, grupuri sanitare).',
      'Siguranță: acces pentru ambulanță și pompieri, evacuare și protecție împotriva riscurilor naturale locale.'
    ],
    industrial: [
      'Alimentare electrică de forță, gaze și apă industrială; costul și termenul de racordare.',
      'Încărcarea podelei, înălțimea utilă, uși și rampe de încărcare pentru utilaje și transport.',
      'Distanța față de zone rezidențiale și restricții de zgomot, emisii și program.',
      'Accesul pentru camioane și parcări pentru flotă; apropierea de drumuri naționale sau autostradă.'
    ]
  };

  // Tipuri de finanțare de verificat, pe domenii. Nu sunt apeluri deschise; se confirmă disponibilitatea la momentul depunerii.
  D.funding = {
    all: [
      ['Garanții pentru credite bancare', 'FNGCIMM și programe de garantare pentru IMM', 'reduc garanțiile cerute de bancă; se solicită prin banca finanțatoare'],
      ['Fonduri europene prin programele regionale 2021–2027', 'Agenția pentru Dezvoltare Regională din regiunea ta și Ministerul Investițiilor și Proiectelor Europene', 'apeluri periodice pentru IMM, cu cofinanțare; urmărește apelurile deschise'],
      ['Scheme de ajutor de stat sau de minimis pentru IMM', 'Ministerul Economiei, Antreprenoriatului și Turismului', 'se schimbă frecvent; verifică ghidurile în vigoare']
    ],
    agri: [['PS PAC 2023–2027: investiții în exploatații, tineri fermieri, procesare', 'AFIR și APIA', 'sprijin pentru utilaje, construcții agricole, plantații și procesare, cu criterii de eligibilitate stricte']],
    energy: [['Programe ale Administrației Fondului pentru Mediu', 'AFM', 'programe pentru panouri fotovoltaice, eficiență energetică și mobilitate electrică; apeluri cu bugete limitate'], ['Fondul pentru Modernizare', 'Ministerul Energiei', 'finanțare pentru proiecte de producție și stocare de energie curată']],
    tourism: [['Programe pentru infrastructura turistică și agroturism', 'Ministerul de resort și AFIR (mediul rural)', 'sprijin pentru cazare, agrement și servicii turistice, în funcție de apelurile deschise']],
    health: [['Credite cu garanție pentru echipamente medicale și leasing', 'Bănci și IFN-uri', 'finanțare pe echipamente cu gaj pe aparatură; programele publice se adresează mai ales unităților publice']],
    edu: [['Programe de formare profesională cofinanțate din Programul Educație și Ocupare', 'Ministerul Fondurilor Europene și furnizori acreditați', 'se adresează cursanților și angajatorilor, nu direct furnizorului de formare']],
    digital: [['Programe de digitalizare a IMM și de inovare', 'Programele europene și naționale pentru IMM', 'granturi pentru digitalizare și produse inovatoare, cu apeluri sporadice']],
    rnd: [['Programe de cercetare, dezvoltare și inovare', 'UEFISCDI, programe europene (Horizon Europe)', 'proiecte cu parteneriate și rate mari de respingere; necesită expertiză în scriere de proiecte']],
    social: [['Programul Incluziune și Demnitate Socială și alte linii dedicate economiei sociale', 'Ministerul Fondurilor Europene', 'pentru întreprinderi sociale și ONG cu componentă de ocupare și incluziune']],
    real: [['Programele care influențează cererea (de exemplu pentru achiziția primei locuințe)', 'Ministerul Finanțelor și băncile participante', 'afectează puterea de cumpărare a clienților; verifică starea lor actuală înainte de lansarea vânzărilor'], ['Credite pentru dezvoltare imobiliară', 'Bănci comerciale', 'finanțare etapizată în funcție de pre-vânzări, cu contribuție proprie de regulă de 30–40%']],
    logistics: [['Leasing pentru vehicule și echipamente', 'Bănci și societăți de leasing', 'finanțare pe vehicul cu avans de 10–30%']],
    industry: [['Scheme pentru modernizare și investiții în capacități de producție', 'Ministerul Economiei, ADR-uri, programe europene', 'cu cofinanțare; eligibilitatea depinde de codul CAEN și de dimensiunea firmei']]
  };

  // Roluri și ponderi pentru estimarea costului de personal. Multiplicatorii se aplică la salariul net de referință din județ.
  D.roles = {
    service: [['Personal operațional', 1.0, 0.7], ['Coordonator de echipă', 1.3, 0.2], ['Administrativ și relații clienți (part-time)', 0.9, 0.1]],
    tourism: [['Personal de servire și cameriste', 0.85, 0.6], ['Recepție și rezervări', 1.0, 0.2], ['Manager de unitate', 1.8, 0.1], ['Bucătari (dacă există restaurant)', 1.2, 0.1]],
    health: [['Medici sau specialiști', 3.2, 0.3], ['Asistenți medicali sau tehnicieni', 1.3, 0.35], ['Recepție și programări', 0.9, 0.2], ['Manager de clinică', 2.0, 0.15]],
    industry: [['Operatori și muncitori calificați', 1.0, 0.65], ['Șef de schimb sau de producție', 1.5, 0.1], ['Inginer sau tehnolog', 2.0, 0.1], ['Mentenanță', 1.2, 0.1], ['Administrativ și logistică', 1.0, 0.05]],
    retail: [['Vânzători sau consilieri', 0.85, 0.7], ['Gestionar sau responsabil de magazin', 1.2, 0.2], ['Administrativ (part-time)', 0.9, 0.1]],
    digital: [['Dezvoltatori sau specialiști', 2.4, 0.6], ['Project manager', 2.0, 0.15], ['Marketing și vânzări', 1.5, 0.15], ['Suport clienți', 1.0, 0.1]],
    food: [['Bucătari și personal de producție', 1.0, 0.5], ['Personal de servire și livrare', 0.85, 0.35], ['Responsabil de unitate', 1.5, 0.15]],
    logistics: [['Șoferi sau curieri', 1.1, 0.7], ['Dispecer și planificare', 1.2, 0.15], ['Administrativ și flotă', 1.0, 0.15]],
    edu: [['Profesori sau formatori', 1.3, 0.65], ['Coordonator educațional', 1.6, 0.15], ['Administrativ și înscrieri', 0.9, 0.2]],
    project: [['Manager de proiect', 2.2, 1], ['Arhitect și ingineri (colaboratori)', 2.4, 1], ['Diriginte de șantier (colaborator)', 1.6, 1], ['Contabil (colaborator)', 1.2, 1]]
  };
  D.roleSetFor = (idea) => {
    if (idea.pricePow || ['real'].includes(idea.cat) && idea.cap[1] >= 2000000) return 'project';
    const c = idea.cat;
    if (['tourism'].includes(c)) return 'tourism';
    if (['health'].includes(c)) return 'health';
    if (['industry', 'light', 'chem', 'forest', 'extract', 'agri', 'energy', 'water'].includes(c)) return 'industry';
    if (['retail', 'ecom'].includes(c)) return 'retail';
    if (['digital', 'telecom', 'bpo', 'pro', 'fin', 'rnd'].includes(c)) return 'digital';
    if (['food'].includes(c)) return 'food';
    if (['logistics', 'auto'].includes(c)) return 'logistics';
    if (['edu'].includes(c)) return 'edu';
    return 'service';
  };
})();
