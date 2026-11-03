/* CashFlow — modele de documente orientative. Fiecare model este un punct de plecare, nu un act gata de semnat. */
window.CF_TPL = (() => {
  const NOTE = /*i18n:def*/'MODEL ORIENTATIV. Textul trebuie adaptat situației concrete și verificat de un avocat sau notar înainte de semnare. Legislația se modifică; verifică versiunea în vigoare. Câmpurile marcate cu [●] se completează.';
  const L = (v, k, d) => (v && v[k]) || d || '[●]';
  const list = {
    articol: (n, t) => ({ t: 'h', text: `Art. ${n}. ${t}` })
  };

  const docs = {
    act: {
      title: 'Act constitutiv SRL (asociat unic)', file: 'Model-act-constitutiv-SRL',
      build: (v) => [
        { t: 'title', text: TR('ACT CONSTITUTIV AL SOCIETĂȚII [DENUMIRE] S.R.L.') }, { t: 'note', text: TR(NOTE) },
        { t: 'h', text: TR('Capitolul I. Asociatul și forma juridică') },
        { t: 'p', text: TT`Subsemnatul/Subsemnata [NUME ȘI PRENUME], cetățean [●], născut(ă) la data de [●] în [●], domiciliat(ă) în [ADRESA], identificat(ă) cu CI/pașaport seria [●] nr. [●], CNP [●], în calitate de asociat unic, constituie o societate cu răspundere limitată, persoană juridică română, conform Legii societăților nr. 31/1990.` },
        { t: 'h', text: TR('Capitolul II. Denumirea, sediul și durata') },
        { t: 'p', text: TT`Denumirea societății este [DENUMIRE] S.R.L. Sediul social este în ${L(v, 'oras')}, județul ${L(v, 'judet')}, [STRADA, NR., BLOC, SCARA, AP.]. Durata societății este nelimitată. Sediul poate fi schimbat prin decizia asociatului unic, cu înregistrare la Registrul Comerțului.` },
        { t: 'h', text: TR('Capitolul III. Obiectul de activitate') },
        { t: 'p', text: TT`Obiectul principal de activitate este: [DOMENIU PRINCIPAL] (cod CAEN conform Rev. 3, de verificat în nomenclatorul ONRC). Activitatea vizată în planul de afaceri: ${L(v, 'idee')}. Activitățile secundare se enumeră cu codurile CAEN aferente: [●].` },
        { t: 'h', text: TR('Capitolul IV. Capitalul social') },
        { t: 'p', text: TR('Capitalul social subscris și vărsat este de [●] lei, împărțit în [●] părți sociale de [●] lei fiecare, deținute integral de asociatul unic. Aportul este în numerar și a fost depus în contul bancar al societății, conform dovezii atașate. Majorarea sau reducerea capitalului se face prin decizia asociatului unic, în condițiile legii.') },
        { t: 'h', text: TR('Capitolul V. Administrarea și reprezentarea') },
        { t: 'p', text: TR('Societatea este administrată de [NUME ȘI PRENUME], în calitate de administrator, cu puteri de reprezentare [individuale / comune], pe o durată de [●] ani. Administratorul răspunde potrivit legii și poate fi revocat prin decizia asociatului unic.') },
        { t: 'h', text: TR('Capitolul VI. Beneficiarul real') },
        { t: 'p', text: TR('Beneficiarul real al societății este [NUME ȘI PRENUME], cu o deținere de 100%. Orice modificare se declară la Registrul Comerțului în termenul legal.') },
        { t: 'h', text: TR('Capitolul VII. Profit, pierderi și dizolvare') },
        { t: 'p', text: TR('Profitul net se repartizează conform deciziei asociatului unic, cu respectarea fondului de rezervă legal. Societatea se dizolvă în cazurile prevăzute de lege. Lichidarea se face de un lichidator numit de asociat.') },
        { t: 'h', text: TR('Capitolul VIII. Dispoziții finale') },
        { t: 'p', text: TT`Prezentul act se completează cu dispozițiile legii. Încheiat astăzi, ${L(v, 'data')}, într-un exemplar original.` },
        { t: 'p', text: TR('Asociat unic: [NUME ȘI PRENUME]    Semnătura: __________________') }
      ]
    },
    antecontract: {
      title: TR('Antecontract de vânzare-cumpărare (imobil)'), file: 'Model-antecontract-vanzare-cumparare',
      build: (v) => [
        { t: 'title', text: TR('ANTECONTRACT (PROMISIUNE BILATERALĂ) DE VÂNZARE-CUMPĂRARE') }, { t: 'note', text: TR(NOTE) },
        { t: 'p', text: TT`Încheiat astăzi, ${L(v, 'data')}, în ${L(v, 'oras')}, între:` },
        { t: 'p', text: TR('1. [PROMITENT-VÂNZĂTOR: nume sau denumire, CNP/CUI, domiciliu sau sediu, reprezentat prin ●], în calitate de promitent-vânzător; și') },
        { t: 'p', text: TR('2. [PROMITENT-CUMPĂRĂTOR: nume sau denumire, CNP/CUI, domiciliu sau sediu], în calitate de promitent-cumpărător.') },
        { t: 'h', text: TR('Art. 1. Obiectul') },
        { t: 'p', text: TT`Promitentul-vânzător se obligă să vândă, iar promitentul-cumpărător să cumpere imobilul situat în ${L(v, 'oras')}, județul ${L(v, 'judet')}, [ADRESA, NR. CADASTRAL, NR. CARTE FUNCIARĂ], având [●] mp utili, liber de sarcini, cu excepția celor declarate expres: [●].` },
        { t: 'h', text: TR('Art. 2. Prețul și modalitatea de plată') },
        { t: 'p', text: TR('Prețul de vânzare este de [●] lei. Avansul de [●] lei, reprezentând [●]% din preț, se plătește la data semnării, prin [transfer bancar / numerar], și se reține ca parte a prețului. Restul de [●] lei se plătește la data semnării contractului în formă autentică, la notar.') },
        { t: 'h', text: TR('Art. 3. Termenul') },
        { t: 'p', text: TR('Contractul de vânzare în formă autentică se încheie până la data de [●], cu condiția îndeplinirii condițiilor din art. 4.') },
        { t: 'h', text: TR('Art. 4. Condiții premergătoare') },
        { t: 'p', text: TR('Vânzătorul predă documentația: extras de carte funciară actualizat, certificat energetic, certificat fiscal, acordul coproprietarilor, dacă este cazul, și orice alt act necesar la notar. Părțile depun diligențe pentru obținerea documentelor în termenul stabilit.') },
        { t: 'h', text: TR('Art. 5. Clauza penală') },
        { t: 'p', text: TR('Dacă vânzătorul refuză să încheie contractul în termen, restituie avansul în dublu. Dacă cumpărătorul refuză să încheie contractul în termen, pierde avansul. Clauzele se pot ajusta de părți, în limitele legii.') },
        { t: 'h', text: TR('Art. 6. Predarea posesiei și riscul') },
        { t: 'p', text: TR('Predarea se face la data [●], pe bază de proces-verbal. Până la predare, riscul pieirii sau deteriorării aparține vânzătorului.') },
        { t: 'h', text: TR('Art. 7. Dispoziții finale') },
        { t: 'p', text: TR('Litigiile se soluționează amiabil, iar în caz contrar de instanțele competente din [●]. Prezentul act se încheie în [●] exemplare.') },
        { t: 'p', text: TR('Promitent-vânzător: ________________    Promitent-cumpărător: ________________') }
      ]
    },
    inchiriere: {
      title: TR('Contract de închiriere spațiu comercial'), file: 'Model-contract-inchiriere-spatiu',
      build: (v) => [
        { t: 'title', text: TR('CONTRACT DE ÎNCHIRIERE A UNUI SPAȚIU CU DESTINAȚIE COMERCIALĂ') }, { t: 'note', text: TR(NOTE) },
        { t: 'p', text: TT`Încheiat astăzi, ${L(v, 'data')}, în ${L(v, 'oras')}, între [PROPRIETAR] (locator) și [FIRMA ȘI CUI] (locatar).` },
        { t: 'h', text: TR('Art. 1. Obiectul') }, { t: 'p', text: TT`Locatorul închiriază locatarului spațiul din ${L(v, 'oras')}, județul ${L(v, 'judet')}, [ADRESA], în suprafață de [●] mp, în scopul desfășurării activității: ${L(v, 'idee')}.` },
        { t: 'h', text: TR('Art. 2. Durata') }, { t: 'p', text: TR('Contractul se încheie pe [●] ani (recomandat minimum 3), de la data predării. Se prelungește prin acord scris, cu notificare cu [●] zile înainte. Locatarul beneficiază de [●] luni de perioadă de grație pentru amenajare, fără chirie.') },
        { t: 'h', text: TR('Art. 3. Chiria și plata') }, { t: 'p', text: TR('Chiria lunară este de [●] lei [fără TVA]. Se plătește până la data de [●] a lunii, în contul [●]. Chiria se indexează anual cu [indicele IPC al INS, plafonat la ●%].') },
        { t: 'h', text: TR('Art. 4. Garanția') }, { t: 'p', text: TR('Locatarul constituie o garanție de [●] chirii lunare, restituită în [●] zile de la încetare, după deducerea eventualelor sume datorate.') },
        { t: 'h', text: TR('Art. 5. Utilități și întreținere') }, { t: 'p', text: TR('Utilitățile se plătesc pe baza contoarelor individuale. Reparațiile curente sunt în sarcina locatarului; reparațiile structurale și ale instalațiilor generale, în sarcina locatorului.') },
        { t: 'h', text: TR('Art. 6. Amenajări') }, { t: 'p', text: TR('Locatarul poate efectua amenajări cu acordul scris al locatorului. La încetare, bunurile mobile se ridică, iar amenajările fixe rămân sau se readuc la starea inițială, conform acordului.') },
        { t: 'h', text: TR('Art. 7. Subînchiriere și cesiune') }, { t: 'p', text: TR('Subînchirierea și cesiunea necesită acordul scris al locatorului, care nu poate fi refuzat nejustificat.') },
        { t: 'h', text: TR('Art. 8. Încetarea') }, { t: 'p', text: TR('Contractul încetează la expirarea termenului, prin acordul părților sau prin reziliere pentru neîndeplinirea obligațiilor, după o notificare de remediere de [●] zile. Preavizul pentru denunțare unilaterală este de [●] zile.') },
        { t: 'h', text: TR('Art. 9. Dispoziții finale') }, { t: 'p', text: TR('Contractul se înregistrează, după caz, la organul fiscal. Litigiile se soluționează amiabil sau la instanța competentă.') },
        { t: 'p', text: 'Locator: ________________    Locatar: ________________' }
      ]
    },
    prestari: {
      title: TR('Contract de prestări servicii'), file: 'Model-contract-prestari-servicii',
      build: (v) => [
        { t: 'title', text: TR('CONTRACT DE PRESTĂRI SERVICII') }, { t: 'note', text: TR(NOTE) },
        { t: 'p', text: TT`Încheiat astăzi, ${L(v, 'data')}, în ${L(v, 'oras')}, între [PRESTATOR: firmă, CUI, sediu] și [BENEFICIAR: firmă, CUI, sediu].` },
        { t: 'h', text: TR('Art. 1. Obiectul') }, { t: 'p', text: TT`Prestatorul execută pentru beneficiar serviciile aferente activității ${L(v, 'idee')}, descrise în Anexa 1 (livrabile, termene, criterii de acceptare).` },
        { t: 'h', text: TR('Art. 2. Prețul și plata') }, { t: 'p', text: TR('Prețul este de [●] lei [fără TVA], plătibil [în avans de ●% și restul la livrare / lunar]. Factura se emite electronic prin e-Factura, iar termenul de plată este de [●] zile de la primire.') },
        { t: 'h', text: TR('Art. 3. Durata') }, { t: 'p', text: TR('Contractul este valabil de la [●] până la [●], cu posibilitatea de prelungire prin act adițional.') },
        { t: 'h', text: TR('Art. 4. Obligațiile părților') }, { t: 'li', text: TR('Prestatorul execută serviciile cu diligență profesională și respectă termenele din Anexa 1.') }, { t: 'li', text: TR('Beneficiarul furnizează informațiile și accesul necesare și plătește la termen.') },
        { t: 'h', text: TR('Art. 5. Proprietate intelectuală') }, { t: 'p', text: TR('Drepturile asupra livrabilelor se transmit beneficiarului la plata integrală, cu excepția instrumentelor și materialelor preexistente ale prestatorului.') },
        { t: 'h', text: TR('Art. 6. Confidențialitate și date personale') }, { t: 'p', text: TR('Părțile păstrează confidențialitatea informațiilor schimbate. Prelucrarea datelor cu caracter personal se face conform Regulamentului (UE) 2016/679; părțile încheie un acord de prelucrare, dacă este cazul.') },
        { t: 'h', text: TR('Art. 7. Răspunderea') }, { t: 'p', text: TR('Răspunderea prestatorului este limitată la valoarea serviciilor facturate în ultimele [●] luni, cu excepția culpei grave sau a intenției.') },
        { t: 'h', text: TR('Art. 8. Încetarea') }, { t: 'p', text: TR('Oricare parte poate denunța contractul cu un preaviz de [●] zile. Rezilierea se face după o notificare de remediere de [●] zile.') },
        { t: 'h', text: TR('Art. 9. Litigii') }, { t: 'p', text: TR('Litigiile se soluționează amiabil, iar în caz contrar de instanța competentă din [●].') },
        { t: 'p', text: 'Prestator: ________________    Beneficiar: ________________' }
      ]
    },
    credit: {
      title: TR('Listă de verificare pentru dosarul de credit'), file: 'Lista-dosar-credit',
      build: (v) => [
        { t: 'title', text: TT`LISTĂ DE VERIFICARE: DOSAR DE CREDIT PENTRU ${String(v.idee || TR('PROIECT')).toUpperCase()}` }, { t: 'note', text: TR('Lista este orientativă. Fiecare bancă are cerințe proprii; confirmă lista cu consilierul băncii înainte de depunere.') },
        { t: 'h', text: TR('A. Documente privind solicitantul') },
        { t: 'li', text: TR('Certificat constatator de la Registrul Comerțului și act constitutiv actualizat.') }, { t: 'li', text: TR('Acte de identitate ale asociaților și administratorilor; declarația privind beneficiarul real.') }, { t: 'li', text: TR('Situații financiare pe ultimii 2–3 ani, balanță de verificare la zi și declarații fiscale (sau, pentru firme noi, planul de afaceri detaliat).') }, { t: 'li', text: TR('Certificate de atestare fiscală de la ANAF și de la primărie; extras din Centrala Riscului de Credit (de la bancă).') },
        { t: 'h', text: TR('B. Documente privind proiectul') },
        { t: 'li', text: TT`Plan de afaceri cu proiecții financiare pe 3–5 ani. Investiția estimată în raport: ${L(v, 'capex')}.` }, { t: 'li', text: TR('Oferte ferme sau proforme pentru echipamente, lucrări și servicii, minimum 3 pentru achizițiile majore.') }, { t: 'li', text: TR('Autorizații, avize și acorduri obținute sau în curs (certificat de urbanism, autorizație de construire, aviz de mediu etc.).') }, { t: 'li', text: TR('Contracte semnate sau scrisori de intenție cu clienți și furnizori ancoră.') },
        { t: 'h', text: TR('C. Garanții') },
        { t: 'li', text: TR('Extras de carte funciară pentru imobilele propuse în garanție și raport de evaluare ANEVAR.') }, { t: 'li', text: TR('Polițe de asigurare pentru bunurile aduse în garanție, cu banca drept beneficiar.') }, { t: 'li', text: TR('Garanții de stat sau garanții FNGCIMM, dacă sunt disponibile pentru tipul de credit.') },
        { t: 'h', text: TR('D. Contribuția proprie') },
        { t: 'li', text: TR('Dovada fondurilor proprii în cont (de regulă 20–40% din valoarea proiectului).') },
        { t: 'h', text: TR('E. Verificări interne înainte de depunere') },
        { t: 'li', text: TR('Acoperirea ratei: raportul dintre rezultatul lunar înainte de rată și rata creditului (DSCR) de minimum 1,2–1,3 în scenariul prudent.') }, { t: 'li', text: TR('Calendarul de rambursare compatibil cu sezonalitatea activității.') }, { t: 'li', text: TR('Plan de rezervă pentru întârzieri de autorizare sau vânzări sub ipoteză.') }
      ]
    },
    plan: {
      title: TR('Plan de afaceri, structură pre-completată'), file: TR('Plan-de-afaceri-structura'),
      build: (v) => [
        { t: 'title', text: TT`PLAN DE AFACERI: ${String(v.idee || TR('[PROIECT]')).toUpperCase()}` }, { t: 'note', text: TR('Structura este pre-completată cu datele din raportul CashFlow. Înlocuiește ipotezele cu oferte și date reale înainte de a-l prezenta unui finanțator.') },
        { t: 'h', text: TR('1. Rezumat executiv') }, { t: 'p', text: TT`Proiect: ${L(v, 'idee')}, în ${L(v, 'oras')}, județul ${L(v, 'judet')}. Investiție orientativă: ${L(v, 'capex')}. Cost lunar fix orientativ: ${L(v, 'mon')}. Obiectiv: ${L(v, 'goal')}.` },
        { t: 'h', text: TR('2. Descrierea afacerii') }, { t: 'p', text: TR('[Ce vinzi, cui, cum, la ce preț, ce te diferențiază.]') },
        { t: 'h', text: TR('3. Analiza pieței locale') }, { t: 'p', text: TT`Piața din ${L(v, 'oras')}: ${L(v, 'piata')}. [Completează cu număr de clienți potențiali, concurenți directi și prețuri verificate.]` },
        { t: 'h', text: TR('4. Plan operațional') }, { t: 'p', text: TR('[Locație, echipamente, furnizori, program, procese.]') },
        { t: 'h', text: TR('5. Plan de marketing și vânzări') }, { t: 'p', text: TR('[Canale, mesaj, buget de lansare, indicatori.]') },
        { t: 'h', text: TR('6. Echipa și organizarea') }, { t: 'p', text: TR('[Roluri, număr de angajați, costuri salariale.]') },
        { t: 'h', text: TR('7. Plan financiar') }, { t: 'p', text: TT`Venit net țintă: ${L(v, 'goal')}. Volum necesar în scenariul realist: ${L(v, 'volum')}. Recuperarea investiției: ${L(v, 'payback')}. [Atașează proiecția pe 36 de luni.]` },
        { t: 'h', text: TR('8. Riscuri și măsuri') }, { t: 'p', text: TT`${L(v, 'risc')} [Completează registrul de riscuri cu măsuri concrete.]` },
        { t: 'h', text: TR('9. Autorizări și calendar') }, { t: 'p', text: TT`Calendar orientativ până la deschidere: ${L(v, 'calendar')}. [Atașează lista de autorizări din raport.]` },
        { t: 'h', text: TR('10. Necesar de finanțare') }, { t: 'p', text: TR('[Surse: capital propriu, credit, granturi; destinația fondurilor.]') }
      ]
    }
  };
  return { docs };
})();
