---
title: Paack izsekošana: pasūtījuma numurs, pasta indekss, laiki
description: Izsekojiet Paack paku ar pasūtījuma numuru un pasta indeksu: piegādes logi, statusu nozīmes, PaackGo Points, Evri PK numuri un apvienošanās ar Colis Privé.
slug: paack-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-04
---

Paack ir pēdējās jūdzes piegādes pārvadātājs tiešsaistes veikaliem. Kopā ar Colis Privé, kas no 2027. gada janvāra pakāpeniski pārņem Paack zīmolu, tas darbojas Spānijā, Portugālē, Francijā, Beļģijā un Luksemburgā. Izsekojiet savu paku un pārbaudiet paredzamo piegādes dienu un laika logu, Paack izsekošanas lapā ievadot gan pasūtījuma numuru (vai uzlīmes svītrkodu), gan piegādes pasta indeksu, vai ielīmējiet numuru lodziņā augstāk un izvēlieties Paack.

## Paack izsekošanas numurs: kur to atrast

Paack izsekošanas lapa pieprasa pasūtījuma numuru vai svītrkoda numuru uz pakas uzlīmes kopā ar piegādes pasta indeksu. Lielākā daļa Paack numuru ir paša veikala pasūtījuma numuri vai uzlīmju svītrkodi, tāpēc tiem nav fiksēta formāta: meklējiet veikala pasūtījuma un nosūtīšanas ziņojumos vai uz uzlīmes. Nav numura? Jautājiet veikalam vai skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number).

Bez fiksēta formāta pasūtījuma numurs var izskatīties kā cita pārvadātāja numurs (izdomāti piemēri):

| Pasūtījuma numurs | Kam tas līdzinās |
| --- | --- |
| `123456789AB` | Burti un cipari: nevienam konkrētam pārvadātājam. |
| `12345678` | 8 cipari: arī Mondial Relay, [Colisweb](carrier:colisweb) un Heppner formāts. |
| `123456789012` | 12 cipari: arī [FedEx](carrier:fedex), MRW, BRT un citu formāts. |

Ja veikals saka, ka pasūtījumu piegādā Paack, numurs pieder Paack neatkarīgi no tā formāta.

Nepareizs numurs vai pasta indekss dod `Order not found. Incorrect order number or postal code.`

## Ko nozīmē Paack izsekošanas statusi

Paack lapa apkopo ceļu četros soļos (pasūtījuma dati saņemti, Paack izplatīšanas centrā, nodots piegādei, piegādāts), un vēsture pievieno starpsoļus. Peek katru soli rāda ar saviem vārdiem:

| Peek | Ko tas nozīmē jums |
| --- | --- |
| `Shipment information received` | Veikals nosūtījis Paack jūsu pasūtījuma datus. Paack pakas vēl nav. |
| `Shipment collected` | Paack pirmais pakas skenējums tās izplatīšanas centrā. |
| `In transit` | Paka ir pie Paack; tā vēl nav nodota piegādei. |
| `Courier assigned` | Piegādei norīkots kurjers. Tas atkal parādās pirms katra jauna mēģinājuma. |
| `Out for delivery` | Pie kurjera, norādītajā laika logā. |
| `Delivery attempt failed`, `Delivery issue` | Šoreiz netika piegādāta: kurjers nevarēja piegādāt, vai arī jūsu PaackGo Point bija slēgts, pilns vai atteicās no pakas. |
| `New delivery attempt scheduled` | Paack mēģinās vēlreiz jaunajā norādītajā laika logā. Kad Paack to ieplāno tieši neveiksmīgā mēģinājuma brīdī, tas ietilpst tajā solī un Peek to atsevišķi nerāda. |
| `Ready for pickup` | Gaida PaackGo Point punktā; Paack lapā norādīta pēdējā izņemšanas diena. |
| `Delivered` | Piegādāta vai izņemta PaackGo Point punktā. |
| `Returning to sender`, `Returned to sender` | Dodas atpakaļ uz veikalu vai jau ir tur atpakaļ: piemēram, nav izņemta laikā, atteikta vai palikusi neapmaksāta PaackGo Point punktā. |
| `Shipment exception` | Problēma ar paku, piemēram, bojājums vai zudums PaackGo Point punktā: sazinieties ar veikalu. |

## Paack piegādes laika logi un PaackGo Points

**Laika logs.** Paack lapa norāda paredzamo piegādes dienu un laika logu pēc piegādes adreses vietējā laika. Pēc neveiksmīga mēģinājuma redzamais laika logs attiecas uz jauno mēģinājumu.

**PaackGo Points** ir Paack saņemšanas punkti. Kad paka ir tur, Paack lapa rāda punkta nosaukumu un adresi, pēdējo dienu tās izņemšanai, saņemšanas kodu un QR kodu. Ja neizņemsiet to laikā, tā dodas atpakaļ uz veikalu.

## Paack paka kavējas, nav piegādāta vai ir bojāta

Jūs pirkāt no veikala, nevis no Paack, tāpēc naudas atmaksa, preču atgriešana un atcelšana notiek caur veikalu:

- **Kavējas vai iestrēgusi:** skatiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating), pēc tam jautājiet veikalam.
- **Atgriezta veikalā vai nav izsekošanas numura:** jautājiet veikalam.
- **Pazudusi vai bojāta:** sazinieties ar veikalu.
- **Piegādāta, bet tās nav:** pajautājiet mājsaimniecībai un kaimiņiem, tad veikalam. Vairāk skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received).

## Paack pakas izsekošana ar Peek

[Peek](/) uzreiz nosauc Paack numuriem ar `PK` un 18 cipariem — numuram uz pakām, ko Paack piegādā Evri International uzdevumā — un izseko tos bez pasta indeksa. Uzreiz nosauc Paack arī uzlīmes numuram ar `5340` un vēl 14 cipariem vai ar `94501369` un vēl 15 cipariem, kas parādās uz Paack pakām. SHEIN pakas numuram (`C` vai `E`, sešciparu datums — gads, mēnesis, diena — un vēl 8 cipari) "Change" norāda Paack sadaļā "Fits this number". Citiem Paack numuriem nav sava formāta, un Peek nevar jautāt Paack, vai tā kādu pazīst. Jebkurš cits numurs ar burtiem parasti paliek bez pārvadātāja ("Peek looks it up when you track"); numurs tikai no cipariem var tikt piedāvāts citam pārvadātājam ar šo formātu. Nospiediet "Change" un izvēlieties Paack, vai ielīmējiet saiti uz Paack izsekošanas lapu ar `tracking_number=` no mydeliveries.paack.app vai paack.co/shipments/tracking.

Pēc tam aizpildiet "Delivery postcode". Tas ir atzīmēts kā neobligāts, jo `PK` numuram tā nevajag, taču citus pasūtījumus Paack rāda tikai ar to, un saitē esošs pasta indekss netiek izmantots. `PK` numurs bez pasta indeksa tiek izsekots caur Evri International; ar to Peek vispirms vaicā paša Paack lapai un pāriet uz Evri International, ja Paack neatrod pāri vai neatbild. Ja iepriekš esat ievadījis pasta indeksu, Peek to piedāvā zem lauka ("Use …") pakas pievienošanas brīdī un sadaļā "Change carrier". Paack atbild tikai tad, kad abi sakrīt, tāpēc nepareizs pāris izskatās pēc nezināma numura. Pasta indekss tiek nosūtīts Paack un vajadzības gadījumā izsekošanas servisiem. Peek pārvērš numuru lielajos burtos un izņem atstarpes, punktus un defises: ja nekas neparādās, pamēģiniet arī Paack lapu ar numuru tieši tā, kā tas uzrakstīts.

Jūs redzat statusu, vēsturi un paredzamo dienu un laika logu pēc piegādes adreses pulksteņa (Kanāriju salu laiks pasta indeksiem, kas sākas ar 35 vai 38). Vēstures laiki tiek rādīti jūsu laika joslā: vietnē peektracker.com un iPhone un Android lietotnēs rinda zem tās nosauc joslu ("Times are in your time zone: …"). PaackGo Point punktā Peek būtu jārāda tā nosaukums un adrese (uz reālas pakas vēl nav redzēts), taču nekad saņemšanas kods, QR kods vai termiņš: tiem atveriet Paack lapu. Soļi parādās ar paša Peek vārdiem; izņemšana PaackGo Point punktā parādās kā "Delivered". Paack nenorāda skenējumu vietu un nenosauc citu pārvadātāju, tāpēc Peek nevienam citam neseko. Tomēr `PK` numuram vēsture nāk no Evri International izsekotāja ar tā formulējumiem un vietām. Veikala nosaukums tiek izlaists, un jūsu adrese netiek rādīta; jūsu vārds redzams zem "Recipient" jūsu pakas lapā, nekad koplietotā saitē. Kamēr turat paku atvērtu vai tās piegādes dienā ar ieslēgtiem paziņojumiem, pārbaudes notiek līdz pat ik pēc 10 minūtēm, vai ik pēc 2 minūtēm dienā, kad Paack noskenē paku piegādei, no plkst. 6:00 pēc vietējā laika vai, kad Paack norāda laika logu, pusstundu pirms tā sākuma, kamēr atbild paša Paack vai Evri izsekotājs (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc mierīgas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi — reizi stundā. Peek var jums paziņot par katru skenējumu, svarīgiem soļiem vai tikai piegādes dienā. Pēc divām dienām bez jaunumiem (12 stundas, kamēr paka joprojām rāda "Label created" vai "Received by carrier") Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie "Label created". Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei.

## Jautājumi par Paack izsekošanu

### Kā es varu pārbaudīt savu Paack piegādes laika logu?

Ievadiet pasūtījuma numuru un piegādes pasta indeksu Paack izsekošanas lapā (vai pievienojiet abus Peek): Paack rāda paredzamo piegādes dienu un vietējo laika logu, un atjaunina to, kad tiek ieplānots jauns mēģinājums.

### Kāpēc Paack prasa manu pasta indeksu un kāpēc raksta "Order not found"?

Paack uztver pasūtījuma numuru un piegādes pasta indeksu kā pāri — ja kāds no tiem ir nepareizs vai pieder citai adresei, Paack atgriež `Order not found`. Bez pasta indeksa Peek izseko tikai `PK` + 18 ciparu numurus (no Evri International).

### Ko nozīmē, kad Paack pārplāno piegādi?

Pēc neveiksmīga piegādes mēģinājuma mājās (`Delivery attempt failed`) vai slēgta/pilna PaackGo Point (`Delivery issue`) Paack ieplāno vēl vienu piegādes mēģinājumu un atjaunina paredzamo laika logu savā izsekošanas lapā.

### Kā darbojas saņemšana PaackGo Point punktā?

Kad paka sasniedz `Ready for pickup`, Paack izsekošanas lapā parādās PaackGo Point nosaukums un adrese, jūsu pēdējā izņemšanas diena, saņemšanas kods un QR kods. Pakas, kas atstātas pēc termiņa, tiek atgrieztas veikalā.

### Kas ir Paack un kā tas saistīts ar Colis Privé?

Paack ir e-komercijas pēdējās jūdzes pārvadātājs, kas 2026. gada vasarā apvienojās ar Colis Privé, lai darbotos ar vienotu Paack zīmolu, ko pakāpeniski ievieš no 2027. gada janvāra Francijā, Beļģijā, Luksemburgā, Spānijā un Portugālē. Līdz tam, kā norāda Colis Privé, piegāde un izsekošana turpinās kā parasti: izsekojiet paku pie pārvadātāja, kuru norāda jūsu veikals.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 2026. gada 16. oktobris: kopā kopš 2026. gada vasaras, viens zīmols no 2027. gada janvāra, piecas valstis, piegāde un izsekošana kā parasti
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – pasūtījuma numurs vai uzlīmes svītrkods ar pasta indeksu, ziņojums nav atrasts, numuru formāti, soļi un Peek saglabātie formulējumi, piegādes logs, PaackGo Points
:::
