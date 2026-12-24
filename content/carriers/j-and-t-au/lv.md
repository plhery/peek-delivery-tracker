---
title: J&T Express Australia izsekošana: JTAU numuri un statusi
description: Seko J&T Express Australia pakai: kā izskatās JTAU numurs, ko nozīmē katrs statuss un ko darīt, ja paka kavējas, pazudusi vai nav piegādāta.
slug: jt-express-australia-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) ir J&T Express Austrālijas atzars — sūtījumu grupas, kas pārvalda J&T Dienvidaustrumāzijā un Ķīnā. Tā piegādā pakas Austrālijā e-komercijas platformām, zīmoliem un mazumtirgotājiem, tostarp pasūtījumus no ārvalstīm pēc muitošanas. Ja veikals nosūtīja tavu pasūtījumu ar J&T, izsekošanas numurs sākas ar `JTAU`: ielīmē to augstāk esošajā laukā vai pārbaudi [pašas J&T izsekošanā](https://www.jtexpress.au/tracking). Numurs ir veikalam, kas nosūtīja pasūtījumu — tā nosūtīšanas e-pastā vai tavā pasūtījuma lapā.

## J&T Express Australia izsekošanas numurs: kā tas izskatās

J&T to dēvē par tracking number vai waybill number. Austrālijas J&T pavadzīmes numurs ir `JTAU` un 12 cipari, kopā 16 rakstzīmes, un Peek nepazīst citu tā formu. Ar izdomātiem cipariem:

| Numurs (izdomāts) | Kas tas ir |
| --- | --- |
| `JTAU482910573649` | `JTAU` un 12 cipari: J&T Express Australia paka. Peek uzreiz atpazīst J&T Express Australia. |
| `JTAU48291057364` | Par vienu ciparu īsāks. Neatbilst J&T Express Australia formai, un Peek neatpazīst nevienu pārvadātāju: pārbaudi, vai netrūkst cipara. Ja neviens pārvadātājs par to neatbild, peektracker.com rāda "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` un 12 cipari: [J&T Express UK](carrier:j-and-t-uk), nevis Austrālijas tīkls. |
| `JTDE482910573649` | `JTDE` un 12 cipari: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` un 12 cipari: [J&T Express Middle East](carrier:j-and-t-middle-east) Saūda Arābijā, AAE un Kuveitā. |
| `JT4829105736491` | `JT` un 13 cipari: J&T tīkli Dienvidaustrumāzijā un Ķīnā ([J&T Express China](carrier:j-and-t-cn)). |

J&T tīkliem citās valstīs ir savas izsekošanas sistēmas un savi numuri: tikai `JTAU` pieder Austrālijas tīklam. Atstarpes, defises un mazie burti Peek neietekmē: `jtau 4829 1057 3649` darbojas tāpat kā pirmā rinda. Peek katalogs šo pārvadātāju pazīst arī kā J&T Express (AU), J&T Express AU, J&T Australia un JT Express Australia.

**Kur to atrast.** Veikala nosūtīšanas e-pastā, veikala vai tirdzniecības platformas pasūtījuma lapā vai paziņojumā par piegādi. J&T saņem tavu vārdu, adresi un kontaktinformāciju no sūtītāja vai platformas, kurā pasūtīji, tāpēc, ja nevari atrast numuru, jautā veikalam vai skati, [kā atrast izsekošanas numuru](guide:find-tracking-number).

**Meklēšana.** J&T izsekošana rāda `No tracking records yet`, ja nepazīst numuru. Ja Peek turpina rādīt "Waiting for J&T Express Australia", salīdzini visas 16 rakstzīmes ar veikala e-pastu un tad jautā veikalam.

## J&T Express Australia izsekošanas statusu skaidrojums

J&T izsekošana katram skenējumam norāda laiku un vienu teikumu bez depo vai pilsētas. Peek pieprasa teikumus angļu valodā. Šīs ir rindas, kuras Peek kods redzējis reālām J&T Express Australia pakām, secībā, kādā paka tās iziet:

| J&T statuss | Ko tas nozīmē tev | Peek rāda |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Paka no ārvalstīm ir izgājusi muitu, un J&T to paņēmis no muitas brokera. J&T pirmais skenējums importētai pakai. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T ir saņēmis paku un gatavo to pārvadāšanai. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Nonākusi J&T centrā, gatava nākamajam posmam. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Izbraukusi no J&T centra uz nākamo pieturu. | "In transit" |
| `Your parcel is out for delivery.` | Ir ceļā pie tevis piegādei. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kurjers atrada ēku slēgtu, un J&T mēģinās vēlreiz. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Piegāde neizdevās, jo adrese šķiet nepareiza, un J&T lūdz to precizēt. | "Delivery attempted" |
| `Your parcel has been delivered.` | Piegādāta. | "Delivered" |

`The parcel has been picked up from customs clearance.` izklausās pēc aizturēšanas muitā, bet nozīmē pretējo: muitošana ir pabeigta un paka ir pie J&T. Vairāk par pakām no ārvalstīm ceļvedī [muita](guide:customs).

Teikumam ārpus šīs tabulas piemēro noteikumus, ko Peek izmanto jebkuram pārvadātājam; ja Peek to neatpazīst, tas tiek parādīts tā, kā to uzrakstījis J&T, un uzskatīts par "In transit", ja vien paka jau nav nodota piegādei vai tālāk — tad statuss paliek nemainīgs.

J&T izsekošanā daži teikumi beidzas ar J&T klientu apkalpošanas tālruni vai aicinājumu piezvanīt. Peek to izlaiž. Tas izņem arī visu kvadrātiekavās, tālruņu numurus un kurjeru, šoferu un sūtītāju vārdus. Tas, kurš pievienoja paku, redz, kurš parakstījās, saņēma vai izņēma to; kopīgota saite rāda piegādi kā "Delivered" bez vārda. Tā kā skenējumos nav norādīta vieta, nedz J&T izsekošana, nedz Peek nevar pateikt, kurā štatā vai depo paka atrodas.

## J&T Express Australia piegāde un piegādes apliecinājums

J&T piesaista piegādes partnerus visā Austrālijā — uzņēmumus, kas veic pēdējās jūdzes piegādi un savākšanu. Reālajās pakās aiz Peek koda J&T kurjers paņem paku piegādei un tad to vai nu piegādā, vai ziņo, kāpēc piegāde neizdevās. Peek kods neuzrāda nodošanu citam pārvadātājam: J&T izsekošana seko pakai līdz tavām durvīm.

**Pakas no ārvalstu līnijām.** Līnijas, kas pārvadā pakas no ārvalstīm, Austrālijā var tās nodot J&T. Ķīnas loģistikas uzņēmums [Yanwen](carrier:yanwen) nodod pakas partijās ierašanās ostā, un Yanwen paša izsekošana tad pārņem J&T teikumus, daļu no tiem ar J&T klientu apkalpošanas tālruni beigās. Ja pasūtījums nāca ar Yanwen numuru, turpini sekot tam numuram: Peek rāda J&T skenējumus tā vēsturē bez tālruņa numura un J&T paņemšanu rāda kā "In transit", jo Yanwen paka bija jau krietni agrāk.

**Nodota piegādei.** `Your parcel is out for delivery.` nozīmē, ka paka ir piegādes maršrutā. J&T izsekošana nedod piegādes laika logu vai paredzamo dienu, tāpēc arī Peek to nevar rādīt.

**Slēgta ēka.** `The building was closed when we arrived. We'll try again.` nozīmē, ka J&T atvedīs paku citu reizi. Reālajā pakā, kur Peek kods to redzēja, tas sekoja uzreiz pēc nodošanas piegādei, un paka pēc tam atkal izbrauca no tranzīta centra. Ja ēka dienā bieži ir slēgta, pajautā veikalam, vai vari izmantot citu piegādes adresi.

**Adreses problēma.** Pēc `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` pārbaudi adresi pasūtījumā. Ja kaut kā trūkst, piemēram, dzīvokļa numura vai pasta indeksa, uzreiz pasaki veikalam: tas pasūtīja piegādi ar tevis norādīto adresi. Skati [kā mainīt piegādes adresi](guide:change-delivery-address) un [neveiksmīgas piegādes](guide:missed-delivery).

**Mēģinājumi, drošas vietas un saņemšanas punkti.** J&T savā tīmekļvietnē nenorāda, cik reižu mēģina piegādāt, vai atstāj pakas drošā vietā un cik ilgi glabā nepiegādātu paku. Neviena no Peek kodam zināmajām J&T Express Australia rindām nesūta paku uz saņemšanas punktu vai pakomātu. Jautā veikalam vai skati piegādes paziņojumus.

**Piegādes apliecinājums.** J&T privātuma paziņojums apraksta, kas notiek pie tavām durvīm:

- Šoferis reģistrē katru piegādi vai piegādes mēģinājumu J&T lietotnē. Ieraksts var ietvert pakas fotoattēlus vietā, kur tā atstāta, datumu un laiku, šofera ierīces atrašanās vietu, parakstu, kur tas vajadzīgs, un piegādes piezīmes.
- J&T uzdod šoferiem fotografēt paku atstāšanas vietā, pēc iespējas turot ārpus kadra cilvēkus, numura zīmes un mājokļu iekštelpas.
- Piegādes apliecinājumu saņem kā saiti ar SMS vai citu elektronisku paziņojumu. Ikviens ar šo saiti var to atvērt, un tajā nav norādīts šofera vārds.
- Ja nevēlies, lai tiktu uzņemts fotoattēls, J&T iesaka iesniegt piegādes norādījumus pa privātuma kontaktu dataprotection@jtexpress.au.

## J&T paka nekustas, pazudusi vai piegādāta, bet nav saņemta

Veikals izvēlējās J&T, tāpēc tiešsaistes pasūtījumam veikals ir tavs pirmais kontakts.

**Nav jaunu skenējumu.** Paka ar statusu "Received by carrier" vai "In transit", kurai četras dienas nav jaunas rindas, Peek saņem atzīmi ar pēdējās rindas dienu ("No tracking update since Mon 12 Oct") un saiti "Get help from J&T Express Australia". Ja arī pēc tam nekas nekustas, ar izsekošanas numuru vērsies pie veikala vai J&T klientu apkalpošanas (zemāk). Vairāk ceļvedī [izsekošana neatjauninās](guide:tracking-not-updating).

**Vēl nav izsekošanas.** Numurs, ko J&T izsekošana vēl nepazīst, rādās kā "Waiting for J&T Express Australia". Veikali bieži izveido numuru pirms pakas nodošanas. Ja pēc divām dienām J&T joprojām nepazīst numuru un nekas cits par to nav atbildējis, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Peek kontā numurs pēc tam tiek atkārtoti pārbaudīts tikai 3 un 7 dienas pēc pievienošanas, bet pēc 14 dienām vairs ne, ja vien sūtījumu neatsvaidzina vai neatver tā saiti. Pārbaudi numuru ar veikalu un pajautā, vai paka patiešām nosūtīta.

**Piegādāta, bet nav atrodama.** Atver piegādes apliecinājuma saiti J&T SMS ziņā un pārbaudi fotoattēlā redzamo vietu, pēc tam pie durvīm, pie mājiniekiem un kaimiņiem. Joprojām pazudusi? Ziņo veikalam un J&T ar izsekošanas numuru: J&T privātuma paziņojums norāda, ka tas izmanto šos ierakstus pazudušu, bojātu un nepareizi piegādātu paku izmeklēšanai. Lūdz veikalam naudas atmaksu vai jaunu paku. Skati arī [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Pazudusi vai bojāta.** J&T vietnē nav aprakstīta pretenziju iesniegšanas kārtība saņēmējiem. Piegādes apliecinājumu saņem arī veikals vai tirdzniecības platforma, tāpēc ar izsekošanas numuru pieprasi no tā atmaksu vai aizvietošanu. Skati [pazudušas pakas](guide:lost-parcel) un [bojātas pakas](guide:damaged-parcel).

## J&T Express Australia klientu apkalpošana un kontakti

Kā norādīts [J&T kontaktu lapā](https://www.jtexpress.au/contact):

- **Tālrunis:** 13 18 18, darba laiks no 08:00 līdz 20:00. Lapā dienas nav minētas.
- **E-pasts:** service@jtexpress.au.

Otra adrese lapā paredzēta uzņēmumiem (business@jtexpress.au). J&T privātuma paziņojumā minēts, ka tā zvanu centrs un klientu atbalsta sniedzēji atrodas Malaizijā un Filipīnās.

Tiešsaistes pasūtījumam informē arī veikalu: tas pasūtīja piegādi ar J&T. Platformas pasūtījumam izmanto palīdzību pasūtījuma lapā. Pakai, kas apstājusies, Peek saite "Get help from J&T Express Australia" atver J&T kontaktu lapu.

Pēc piegādes J&T var nosūtīt SMS ar piegādes apliecinājuma saiti, tāpēc īsziņa par J&T paku ne vienmēr ir viltota. Ja tajā lūdz maksāt vai ievadīt savus datus, pirms jebkādas pieskaršanās pārbaudi to pēc ceļveža [krāpnieciskas piegādes īsziņas](guide:delivery-scam-texts).

## J&T Express Australia paku izsekošana ar Peek

[Peek](/) uzreiz atpazīst J&T Express Australia pēc `JTAU` numura ("Detected carrier"), ievadīta ar vai bez atstarpēm, lielajiem vai mazajiem burtiem, un vaicā pašas J&T izsekošanai tikai ar numuru: bez pasta indeksa vai konta. Darbojas arī www.jtexpress.au/tracking saite ar `?q=` un numuru; ja tajā ir cita veida numurs, Peek nolasa to tā, it kā tu būtu ielīmējis numuru vienu pašu. Ja tev nav `JTAU` numurs, ielīmē to tik un tā: Peek seko vairāk nekā 5 500 pārvadātājiem. 13 ciparu `JT` numurs atbilst J&T tīkliem Dienvidaustrumāzijā un Ķīnā: Peek jautā J&T Express China un izsekošanas servisiem ("Checking tracking services…"). Izvēloties J&T Express Australia ar "Change" citai formai, tas nepalīdz: Peek paziņo, ka tas "doesn’t issue numbers like this one".

Peek rāda statusu, katru skenējumu precīzā laikā un piegādes laiku. J&T katru skenējumu sniedz kā precīzu brīdi, tāpēc Peek to rāda tavas ierīces laika joslā; vietnē peektracker.com, kā arī iPhone un Android lietotnēs vēsture beidzas ar "Times are in your time zone:" un tās nosaukumu. Skenējumi nāk J&T angļu valodā. J&T nesniedz vietu, paredzamo piegādes dienu vai svaru, tāpēc Peek nerāda karti. Peek nerāda arī J&T piegādes apliecinājumu: fotoattēlam atver saiti J&T SMS ziņā. J&T izsekošana var parādīt arī biroja kontaktinformāciju; Peek to izlaiž. Ļoti garā vēsturē tiek saglabāti 100 jaunākie skenējumi. "Open the J&T Express Australia website" pakas lapā atver tavu numuru J&T izsekošanā.

Kamēr J&T nenoskenē paku, Peek turpina vaicāt un rāda "Waiting for J&T Express Australia" (vai lūgumu pārbaudīt numuru, ja pēc divām dienām J&T to joprojām nepazīst). Kad J&T izsekošana nav sasniedzama vai nepazīst numuru, Peek vaicā izsekošanas servisiem un parāda viņu vēsturi viņu vārdiem.

Kamēr paka ir atvērta vai piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm un ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika dienā, kad J&T to noskenē kā nodotu piegādei, kamēr J&T atbild (tikai caur izsekošanas servisiem: reizi stundā, ik pēc 3 stundām pēc klusas dienas, līdz ik pēc 15 minūtēm tajā dienā); citādi reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Pēc divām klusām dienām (pēc 12 stundām statusā "Received by carrier") reizi stundā, un ik pēc 6 stundām pēc septiņām dienām statusā "Label created". Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Brīdinājumi: "Every scan", "Important steps" vai "Delivery only". Peek nevar sazināties ar J&T vai veikalu, mainīt adresi vai pārplānot piegādi.

## Jautājumi par J&T Express Australia izsekošanu

### Vai J&T Express Australia ir uzticams pārvadātājs?

Jā. Australian Business Register uzrāda J&T EXPRESS AUSTRALIA PTY LTD kā Austrālijas privātu uzņēmumu ar ABN (18 698 743 609), kas aktīvs kopš 2026. gada 4. jūnija, un galveno darbības vietu Jaundienvidvelsā; tā privātuma paziņojumā norādīts reģistrēts birojs Villawood NSW. Tas pieder Honkongā kotētajai (01519.HK) sūtījumu grupai J&T Express, kas sākās Indonēzijā 2015. gadā. Tā izsekošanas numuri sākas ar `JTAU`, un katrs teikums augstāk esošajā statusu tabulā ir nolasīts no reālām J&T Express Australia pakām.

### Ko J&T izsekošanā nozīmē "picked up from customs clearance"?

Muitošana ir pabeigta. Paka ieradās no ārvalstīm, izgāja muitu, un J&T to paņēma no muitas brokera piegādei. Tas ir J&T pirmais skenējums importētai pakai, un Peek to rāda kā "Received by carrier", nevis kā aizturēšanu muitā.

### Kāpēc mans J&T izsekošanas numurs netiek atrasts?

Pārbaudi, vai tas sākas ar `JTAU` un tam seko 12 cipari: citu J&T tīklu numuri, piemēram, `JTUK` Apvienotajā Karalistē, nav Austrālijas. Ja numurs ir pareizs, J&T, iespējams, vēl nav saņēmis paku: tā izsekošana rāda `No tracking records yet`, un Peek rāda "Waiting for J&T Express Australia". Ja pēc divām dienām J&T joprojām nepazīst numuru un nekas cits par to nav atbildējis, Peek par to informē un piebilst, ka paka no ārvalstīm var parādīties tikai pēc vairākām dienām. Ja J&T ierakstu nav arī tad, jautā veikalam.

### Kā sazināties ar J&T Express Australia?

Zvani 13 18 18 (darba laiks 08:00 līdz 20:00) vai raksti uz service@jtexpress.au, kā norādīts kontaktu lapā. Tiešsaistes pasūtījumam informē arī veikalu: tas pasūtīja piegādi.

### Vai J&T Express Australia uzņem fotoattēlu piegādes brīdī?

Jā. Tā privātuma paziņojumā teikts, ka šoferi fotografē paku un vietu, kur to atstāja, un tu saņem piegādes apliecinājumu kā saiti ar SMS vai citu elektronisku paziņojumu.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – izsekošana, tracking vai waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – tālrunis 13 18 18, darba laiks, klientu apkalpošanas un biznesa e-pasti; e-komercijas platformas, zīmoli un mazumtirgotāji
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – piegādes partneri visā Austrālijā pēdējās jūdzes piegādei un savākšanai
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express grupa, 01519.HK, dibināta Indonēzijā 2015. gadā, Dienvidaustrumāzija un Ķīna
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – uzņēmuma nosaukums un reģistrēts birojs; saņēmēja dati no sūtītājiem un tirdzniecības platformām; piegādes apliecinājums, fotoattēli un SMS saite; norādījumi bez foto un privātuma kontakts; izmeklēšanas; piegādes apliecinājums sūtītājiem; atbalsta sniedzēji Malaizijā un Filipīnās
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – nosaukumi, JTAU forma, izsekošanas saites, no reālām pakām nolasīti teikumi un to posmi, paņemšana no muitas, neveiksmīgas piegādes, angļu valodas teikumi, precīzi skenēšanas laiki, bez vietas, paredzamās dienas, svara vai piegādes apliecinājuma, izlaistas klientu servisa rindas, teksts kvadrātiekavās, vārdi aiz lomas un tālruņu numuri, saglabāts parakstītājs, biroja kontaktinformācija, 100 jaunākie skenējumi, palīdzības lapa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – citu J&T tīklu formas, bez nodošanas citam pārvadātājam, izsekošanas servisi kā rezerve, Yanwen partiju nodošana J&T un tā izsekošanā pārsūtītie J&T skenējumi
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktīvs ABN kopš 2026. gada 4. jūnija, Austrālijas privāts uzņēmums, galvenā darbības vieta NSW
:::
