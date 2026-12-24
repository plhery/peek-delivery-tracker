---
title: GOFO Italy izsekošana: GFIT numuri, statusi un sūdzības
description: Izsekojiet GOFO Italy (CIRRO Parcel Italy) sūtījumu: GFIT un CIIT numuri, itāļu statusu tulkojumi, neizdevušās piegādes, ES 30 dienu noteikums un AGCOM.
slug: gofo-italy-sutijuma-sekosana
published: 2026-12-03
updated: 2026-12-25
---

GOFO Italy (norādīts arī kā CIRRO Parcel Italy, ko pārvalda GOFO Italia s.r.l.) ir GOFO iekšzemes piegādes tīkls visā Itālijā. Izsekojiet `GFIT` vai `CIIT` paku GOFO Express itāļu izsekošanā vietnē gofo.com vai ielīmējiet izsekošanas numuru augstāk esošajā laukā. Ja Jums vēl nav numura, skatiet, [kā atrast izsekošanas numuru](guide:find-tracking-number).

## GOFO izsekošanas numurs: kā tas izskatās

Šie ir formāti, kurus Peek piesaista GOFO Italy, ar lielajiem vai mazajiem burtiem:

| Formāts | Izdomāts piemērs |
| --- | --- |
| GFIT un 13 cipari | `GFIT4829105736284` |
| GFIT un 14 cipari | `GFIT48291057362848` |
| CIIT un 13 cipari | `CIIT4829105736284` |
| CIIT un 14 cipari | `CIIT48291057362841` |

Citi GOFO tīkli izmanto to pašu modeli ar savu valsts kodu aiz `GF` vai `CI`. Numuri `GFFR` un `CIFR` pieder [GOFO France](carrier:gofo-fr), `GFNL` — GOFO Netherlands, bet `GFES` — GOFO Spain. `GFUS` ar 14 cipariem, `GF` ar tikai 13 vai `CR` ar 12 pieder [GOFO Express](carrier:gofo) Amerikas Savienotajās Valstīs, atsevišķam tīklam, bet `GFCA` ar 14 cipariem — [GOFO Canada](carrier:gofo-ca). Numuru, kas sākas ar `GFIT`, bet satur 12 vai 15 ciparus, Peek nepiesaista GOFO Italy: pārbaudiet, vai tajā nav pārrakstīšanās kļūdas. Vairāk par formātu atšķiršanu: [izsekošanas numuru formāti](guide:tracking-number-formats).

## GOFO izsekošanas statusi: ko nozīmē itāļu vārdi

Peek lasa GOFO itāļu izsekošanu. Parastie statusi tādā secībā, kādā paka ar tiem sastopas:

| GOFO vārdi | Ko tas nozīmē Jums |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Sūtītājs gatavo paku un drīz to nodos GOFO. |
| `Registrato presso il centro di trasferimento` | Ieskenēta GOFO pārkraušanas centrā. |
| `Il pacco ha lasciato il centro di smistamento` | Atstājusi GOFO šķirošanas centru. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Ieradusies Jūsu apgabala GOFO reģionālajā centrā. |
| `Preparazione alla consegna` | Tiek sagatavota depo pirms kurjera izbraukšanas. |
| `Il corriere è fuori per la consegna` | Piegādē pie kurjera. |
| `Consegna fallita, tipo:Destinatario assente` | Nav piegādāta: neviens nebija mājās. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nav piegādāta: adrese ir nepareiza. |
| `Il pacco è stato restituito al centro di smistamento` | Atgriezta GOFO šķirošanas centrā pēc neveiksmīgas piegādes. |
| `Consegnato` | Piegādāta. |

Divas rindas bieži mulsina. Kamēr pēc pirmās rindas neseko jauna skenēšana, GOFO pakas vēl nav, un Peek to rāda kā „Label created“. Un `Il pacco è stato restituito al centro di smistamento` nenozīmē, ka paka dodas atpakaļ uz veikalu: tā ir atpakaļ GOFO šķirošanas centrā, un Peek to rāda kā „Needs attention“.

GOFO izsekošana arī sadala pakas plašās kategorijās. `Avviso` ir GOFO atzīmēta problēma, ko Peek rāda kā „Needs attention“; pati par sevi tā nenozīmē, ka piegāde tikusi mēģināta. `Restituito` ir paka, kas atgriežas pie sūtītāja, parādīta kā „Sent back“.

Ja Jūsu paku GOFO Italy nodeva [YunExpress](carrier:yunexpress), paša YunExpress izsekošana var pārsūtīt GOFO skenēšanas angļu valodā: `Preparing for delivery` depo pirms kurjera izbraukšanas un `Package departed from sorting center` līdzās itāļu `Il pacco ha lasciato il centro di smistamento`.

## GOFO paka kavējas, neizdevusies piegāde, pazudusi vai bojāta

**Nekustas.** Peek turpina jautāt GOFO. Ja paiet četras dienas bez jaunas skenēšanas pirms paka nodota piegādei, Peek pakas lapa par to paziņo un pievieno saiti uz GOFO Italy palīdzības lapu („Get help from GOFO Italy“). Ja redzama tikai sūtītāja sagatavošanas rinda, lapa no nākamās dienas tā vietā rāda „The sender hasn’t handed it to GOFO Italy yet.“. Skatiet arī, [kāpēc izsekošana pārtrauc atjaunināties](guide:tracking-not-updating).

**Neizdevusies piegāde.** Pēc `Consegna fallita, tipo:Destinatario assente` vai `Consegna fallita, tipo:L'indirizzo è errato` Peek rāda „Delivery attempted“, tāpat kā pie neveiksmīga mēģinājuma ar jebkuru citu iemeslu aiz `tipo:`. Tālākais ir atkarīgs no GOFO: skatiet [neizdevušās piegādes](guide:missed-delivery), lai zinātu, ko pārbaudīt.

**Kavējas.** Saskaņā ar ES patērētāju noteikumiem veikalam jāpiegādā 30 dienu laikā, ja neesat vienojušies par citu termiņu. Ja tas tā nerīkojas, dodiet tam papildu saprātīgu termiņu; ja beidzas arī tas, varat atcelt pasūtījumu un saņemt atpakaļ naudu.

**Atzīmēta `Consegnato`, bet pakas nav.** Par pasūtījuma piegādi atbild veikals: veikala pienākums ir sazināties ar pārvadātāju un pierādīt, ka paka tika piegādāta, bet, ja tas to nespēj, nosūtīt preci vēlreiz vai atmaksāt naudu. Ko vispirms pārbaudīt ap mājokli, skatiet sadaļā [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Bojāta.** Veikals atbild par jebkādiem bojājumiem no nosūtīšanas brīža līdz pakas saņemšanai, tāpēc, kad iespējams, pārbaudiet to kurjera klātbūtnē. Ja kaste ir redzami bojāta, Itālijas pasta regulators AGCOM norāda, ka varat no tās atteikties vai pieņemt ar atrunu. Vairāk sadaļā [bojātas pakas](guide:damaged-parcel).

## Kā iesniegt sūdzību par GOFO Italy piegādi

Sāciet ar veikalu, kas nosūtīja paku, jo par piegādi atbild tas. Sūdzībai pret pašu pārvadātāju Itālijas sakaru regulators AGCOM nosaka vienotu kārtību pasta operatoriem, un pakas līdz 31,5 kg tiek uzskatītas par pasta sūtījumiem:

1. Nosūtiet operatoram rakstisku sūdzību veidlapā no tā tīmekļvietnes vai veidlapā, ko pieprasāt pa e-pastu. Tam jāatbild 45 dienu laikā.
2. Ja atbilde Jūs neapmierina vai 45 dienu laikā atbildes nav, lūdziet operatoram samierināšanu (conciliation). Tā noslēdzas 60 dienu laikā.
3. Ja neizdodas arī tas, Jums ir 90 dienas, lai lūgtu AGCOM izšķirt strīdu ar tā veidlapu Formulario CP. AGCOM pieņem lēmumu 150 dienu laikā, un lēmums ir saistošs abām pusēm.

AGCOM var noteikt noteikumos paredzētu atmaksu vai kompensāciju, bet ne zaudējumu atlīdzību; tās dēļ un jebkurā brīdī tā vietā varat vērsties tiesā. Ja operators neatbild uz Jūsu sūdzību vai samierināšanas pieprasījumu, ziņojiet par to AGCOM portālā Portale delle segnalazioni. AGCOM kontaktu centrs atbild no pirmdienas līdz piektdienai, no 10:00 līdz 14:00, pa tālruni 800.185060 no fiksētā tālruņa vai 081.750750 no mobilā tālruņa vai ārvalstīm.

## GOFO Italy klientu serviss

GOFO Italy palīdzības lapa atrodas tā itāļu vietnē gofo.com, un Peek uz to pievieno saiti „Get help from GOFO Italy“, kad paiet četras dienas bez jaunas skenēšanas pēc tam, kad GOFO paku saņēmis, un pirms tā nodota piegādei. Aiz tā stāvošajam uzņēmumam GOFO Italia s.r.l. juridiskā adrese ir Via Juan Manuel Fangio 11, 20045 Lainate (MI). [Kontaktu lapā](https://www.gofo.com/it/contact-us) norādīts tālrunis `+39 02 9994 9488`, no pirmdienas līdz piektdienai plkst. 9.00–18.00, un e-pasts `cs@it.gofo.com`. Turiet pa rokai savu `GFIT` vai `CIIT` numuru un pasūtījuma numuru.

## GOFO Italy pakas izsekošana ar Peek

[Peek](/) pats atpazīst `GFIT` un `CIIT` numurus. Varat arī ielīmēt saiti no GOFO itāļu izsekošanas lapas (vietnē gofo.com vai gofoexpress.it, ar `id=` un numuru).

Kamēr turat paku atvērtu vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek lasa GOFO itāļu izsekošanu līdz pat ik pēc 10 minūtēm, un līdz pat ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika dienā, kad GOFO ieskenē paku piegādei, kamēr atbild paša GOFO izsekošana (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc dienas bez jaunumiem un līdz pat ik pēc 15 minūtēm tajā dienā); citādi — reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas parāda statusu, vēsturi ar vietu, ko GOFO norāda katrai skenēšanai, piegādes laiku un šīs vietas kartē, un var paziņot par katru skenēšanu, tikai par svarīgiem posmiem vai tikai piegādes dienā. Kur GOFO norāda tikai depo kodu vai valsti, skenēšana vietu nerāda. Kamēr GOFO nenorāda pirmo skenēšanu, Peek rāda „Waiting for GOFO Italy“ un turpina jautāt, nevis uzreiz nosauc numuru par nezināmu. Ja divas dienas vēlāk GOFO numuru joprojām nepazīst un nekas cits uz to nav atbildējis, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Peek kontā numurs pēc tam tiek atkārtoti pārbaudīts tikai 3 un 7 dienas pēc pievienošanas, bet pēc 14 dienām vairs ne, ja vien sūtījumu neatsvaidzina vai neatver tā saiti. Ja GOFO uzrāda sūtījumu, bet vēl nav to noskenējis, tas numuru pazīst: Peek turpina pārbaudīt un rāda „Waiting for GOFO Italy“, nelūdzot pārbaudīt numuru. Peek rāda GOFO paredzēto piegādes datumu, līdz paka ir piegādē, piegādāta, atgriezta vai saņemšanas punktā; tas nerāda svaru un izlaiž piegādes fotogrāfijas un GOFO paziņojumus. Tas nevar sazināties ar GOFO vai veikalu Jūsu vietā.

## Jautājumi par GOFO izsekošanu

### Kā izsekot GOFO Italy paku ar GFIT vai CIIT numuru?

Ielīmējiet savu `GFIT` vai `CIIT` numuru (13 vai 14 cipari) augstāk esošajā laukā vai ievadiet to vietnē gofo.com. Peek rāda piegādes posmu, vienlaikus saglabājot GOFO itāļu skenēšanas rindas — piemēram, `Il corriere è fuori per la consegna` nozīmē, ka paka ir piegādē pie kurjera.

### Vai GOFO Express Italy ir tas pats kas CIRRO Parcel Italy?

Jā, izsekošanai Itālijā: Peek pārvadātāju saraksts indeksē GOFO Italy ar alternatīvo nosaukumu CIRRO Parcel Italy. Etiķete, kurā minēts tikai „Cirro“, var piederēt arī GOFO Francijas vai Nīderlandes tīklam.

### Ko nozīmē „Il pacco è stato restituito al centro di smistamento“?

Tas nozīmē, ka paka atgriezās GOFO šķirošanas centrā pēc neveiksmīga piegādes mēģinājuma (piemēram, `Destinatario assente`), nevis to, ka tā jau dodas atpakaļ uz veikalu. Peek to atzīmē kā „Needs attention“, savukārt `Restituito` nozīmē atgriešanu sūtītājam.

### Vai GOFO Italy ir uzticams uzņēmums?

GOFO Itālijas uzņēmums ir GOFO Italia s.r.l., reģistrēts Lainatē (Milāna). Lēmumā Determina n. 12/26/DSP (2026. gada 2. septembrī) pasta regulators AGCOM fiksēja trīs 2026. gada 17. jūnijā paziņotus iespējamus pārkāpumus; GOFO atzina un samaksāja samazinātus naudas sodus par apsūdzībām saistībā ar pakalpojumu hartu un strīdu procedūru, vienlaikus apstrīdot apsūdzību par atļauju.

### Ko varu darīt, ja mana GOFO Italy paka kavējas, ir bojāta vai pazudusi?

Sāciet ar veikalu: saskaņā ar ES noteikumiem tam jāpiegādā 30 dienu laikā, ja nav norunāts citādi, un jāpierāda piegāde, ja paka ar atzīmi `Consegnato` tā arī neatnāca. Pret pašu pārvadātāju (pakām līdz 31,5 kg) nosūtiet rakstisku sūdzību (45 dienu atbildes termiņš), tad samierināšanu (60 dienas) un AGCOM Formulario CP (90 dienas) vai zvaniet AGCOM pa tālruni 800.185060 / 081.750750. Vairāk sadaļā [pazudušas pakas](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., juridiskā adrese Lainatē, AGCOM 2026. gada process un samazinātā apmērā samaksātais sods (2026. gada 2. septembris)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – sūdzība 45 dienu laikā, samierināšana 60 dienu laikā, Formulario CP 90 dienu laikā, pakas līdz 31,5 kg, bojātas pakas, kontaktu centrs
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – piegāde 30 dienu laikā, papildu termiņš, bojājumi līdz saņemšanai
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – veikals pierāda piegādi, pakas pārbaude piegādes brīdī
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numuru formāti, saites, itāļu skenēšanas formulējumi un kategorijas, YunExpress angļu pārsūtītie paziņojumi, CIRRO Parcel Italy, ko Peek rāda un ko izlaiž
:::
