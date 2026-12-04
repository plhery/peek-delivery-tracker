---
title: GEODIS Poland izsekošana: PL numurs, statusi un piegāde
description: Izsekojiet GEODIS Poland (agrāk PEKAES) sūtījumu Strefa Klienta: PL + 16 cipari, statusu nozīme, palešu piegāde, pretenzijas un +48 22 460 26 26.
slug: geodis-poland-sutijuma-sekosana
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network ar galveno biroju Błonie pilsētā, agrāk PEKAES līdz GEODIS to iegādājās 2021. gadā) ir SNCF piederošā GEODIS Polijas palešu un paku tīkls, kas Polijā kā standartu norāda 24 līdz 48 stundas (paletes uz privātām adresēm piegādā no pirmdienas līdz piektdienai, no 8:00 līdz 16:00). Tas, kas Jums jādara, ir atkarīgs no sūtītāja sniegtās informācijas:

- **Numurs ar PL un 16 cipariem vai saite uz Strefa Klienta:** GEODIS Poland sūtījums, paka vai palete. Ielīmējiet kādu no tiem augstāk esošajā laukā vai meklējiet numuru GEODIS Poland izsekošanas vietnē [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Cits GEODIS numurs:** Peek nolasa vēl vienu GEODIS izsekošanas sistēmu — GEODIS France, kuras numuri sākas ar 1G (zemāk). Meklēšana vietnē geodis.com atrod gaisa, jūras un pēdējās jūdzes sūtījumus, bet autotransporta sūtījumus novirza uz Strefa Klienta.
- **Nav numura:** to sniedz veikals vai sūtītājs, visbiežāk pasūtījuma apstiprinājumā vai izsūtīšanas e-pastā.

## GEODIS Poland izsekošanas numurs: formāts un kur to atrast

GEODIS apkalpo tikai uzņēmumus, tāpēc numurs ir tam, kurš nosūtīja preces ar GEODIS — parasti veikalam vai ražotājam: ja Jums tā nav, jautājiet sūtītājam. Joprojām nekā? Skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number).

| Numurs (izdomāts) | Kas tas ir |
| --- | --- |
| `PL4829105736491827` | PL un 16 cipari: GEODIS Poland sūtījuma numurs, ko tā izsekošanas vietne sauc par „Shipment No.“. |
| `1G0000000000` | 1G un 10 lielie burti vai cipari: [GEODIS](carrier:geodis) numurs Francijā, ko izseko GEODIS Francijas saņēmēju portālā, nevis Strefa Klienta. |

Vietnē Strefa Klienta ievadiet numuru laukā „Enter Shipment No.“ un nospiediet „Search“. Ja sistēma atbild `Shipment with such number does not exist`, tā numuru nepazīst: sazinieties ar veikalu vai sūtītāju, kā GEODIS iesaka gadījumos, kad numurs nedarbojas. Atbilde poļu valodā `Proszę wprowadzić właściwy numer przesyłki.` pieprasa derīgu sūtījuma numuru: pārbaudiet, vai nav drukas kļūdas.

## Ko nozīmē GEODIS Poland izsekošanas statusi

Strefa Klienta darbojas poļu un angļu valodā. Meklēšana vispirms parāda kopsavilkumu: statusu, piegādes valsti, termināļus, datumus, vienību skaitu un piegādes pasta indeksu un pilsētu. Saite „Details“ atver skenējumus, katru ar laiku un termināļa vietu. Angļu valodas formulējumi tādā secībā, kādā sūtījums ar tiem parasti sastopas:

| Ko raksta GEODIS | Ko tas nozīmē Jums |
| --- | --- |
| `Received from the sender` | GEODIS ir saņēmis sūtījumu no sūtītāja. |
| `Inbound Scan From Driver to Terminal` | Šoferis ir nogādājis sūtījumu terminālī: savākšanas terminālī pēc paņemšanas vai, pēc `Outbound for Delivery`, piegādes terminālī maršruta beigās. Ja pirms tā nav `Consignee Absent` vai `Failed delivery (SMS)`, tajā maršrutā piegādes mēģinājums nenotika: sūtījums gaida nākamo reisu. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Sūtījums ir izbraucis no šī termināļa ar kravas auto uz termināli, kas apkalpo Jūsu adresi. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Tas ir nonācis terminālī, no kura to piegādās. |
| `Awaiting Delivery` | Tas gaida šajā terminālī piegādes maršrutu. |
| `Outbound for Delivery` | Tas atrodas piegādes transportlīdzeklī. |
| `Consignee Absent` | Šoferis Jūs neatrada uz vietas. |
| `Failed delivery (SMS)` | Piegādes mēģinājums neizdevās, apstiprināts ar īsziņu. |
| `Awaiting designation of new delivery date` | GEODIS gaida jauna piegādes datuma noteikšanu. |
| `Awaiting Decision` | GEODIS gaida sūtītāja norādījumus. |
| `Delivery Refusal` | Saņēmējs atteicās pieņemt sūtījumu. |
| `Request for Return` | GEODIS ir saņēmis norādījumu par atgriešanu: sūtījums ir ceļā atpakaļ pie sūtītāja, bet vēl nav tur nonācis. |
| `Delivered` | Piegādāts. `Delivered (SMS)` nozīmē to pašu, apstiprināts ar īsziņu. |
| `Claim Received` | Ir iesniegta pretenzija. Tas ir tikai ieraksts; sūtījums nekustas. |

Daži skenējumi norāda uz aizkavēšanos: `Stopped at Hub` un `Stopped at Collection Terminal` (sūtījums aizturēts šķirošanas centrā vai sākotnējā terminālī), `Not Dispatched` (tas nokavēja plānoto kravas auto vai maršrutu, bet joprojām atrodas tīklā) un `Failure`. Rinda, kas sākas ar `Pseudoscan`, atceļ iepriekšējos piegādes, atgriešanas un pretenzijas skenējumus. Poļu lapa rāda tos pašus posmus poļu valodā, piemēram, `wydanie do dostawy` izsniegšanai piegādei un `doręczone` piegādātam sūtījumam. Vairāk par posmiem skatiet ceļvedī [izsekošanas statusi](guide:tracking-statuses).

## GEODIS piegāde Polijā: piegāde mājās, paziņošana un saņemšana

GEODIS vispārīgie noteikumi, kas ir spēkā kopš 2024. gada 4. novembra, nosaka piegādes kārtību. Tie saista klientu — uzņēmumu, kas pasūtīja pārvadājumu (parasti veikalu) — un lielāko daļu piegādes noteikumu attiecina uz palešu (salikto kravu) sūtījumiem:

- **Neveiksmīga piegāde.** Ja neesat mājās, šoferis atstāj paziņojumu par mēģinājumu. Pēc otrā neveiksmīgā mēģinājuma sūtījums tiek nosūtīts atpakaļ sūtītājam; tas tiek atgriezts arī tad, ja atsakāties no tā vai sūtītājs norādījis nepareizu adresi. Skatiet [neveiksmīga piegāde](guide:missed-delivery) un [atgriezts sūtītājam](guide:returned-to-sender).
- **Paletes uz privātu adresi.** GEODIS tās piegādā tikai darba dienās, no pirmdienas līdz piektdienai, no 8:00 līdz 16:00. Klientam jānorāda Jūsu mobilā tālruņa numurs: GEODIS uz to sūta piegādes paziņojumus un iepriekš saskaņo piegādi pa tālruni, SMS vai e-pastu, zvanot ne vēlāk kā dienā, kad var piegādāt. Ja neizdodas ar Jums sazināties divu darba dienu laikā, tas sazinās ar klientu un nosūta sūtījumu atpakaļ sūtītājam.
- **Izkraušana.** Šoferis paletes sūtījumu privātai adresei izkrauj zemes līmenī vai tuvākajā drošajā vietā ar cieto segumu, ja kravas auto tur nevar droši apstāties. Ienešana telpās („wniesienie“), noteikta stunda un piegāde līdz 10:00 vai 12:00 (tikai noteiktiem pasta indeksiem) ir atsevišķi pakalpojumi, ko var pasūtīt klients.
- **Saņemšana terminālī.** Kad klients lūdz, lai izņemat sūtījumu GEODIS terminālī, tas gaida 48 stundas, skaitot darba dienās no šī norādījuma. To var izņemt no pirmdienas līdz piektdienai, no 11:00 līdz 16:00; pēc tam tas tiek atgriezts sūtītājam.
- **Pēcmaksa.** Varat maksāt skaidrā naudā vai ar karti, BLIK vai citu bezskaidras naudas veidu, ko GEODIS pieņem, līdz 10 000 PLN.
- **Paraksts.** Jūs parakstāties šofera ierīcē vai piegādes dokumentos. GEODIS noteikumi paredz, ka pirms parakstīšanas nevarat pārbaudīt saturu, tāpēc apskatiet iepakojumu un visus bojājumus vai iztrūkumu uzreiz atzīmējiet dokumentos.

## GEODIS Poland sūtījums kavējas, bojāts vai nav piegādāts

**Neatjauninās.** Ja skenējumi dienām ilgi nemainās, skatiet [kāpēc izsekošana neatjauninās](guide:tracking-not-updating) un jautājiet veikalam.

**Kavējas.** Polijas patērētāju tiesību aizsardzības iestāde UOKiK norāda, ka pārdevējam jāpiegādā preces nekavējoties un ne vēlāk kā 30 dienu laikā no pirkuma, ja neesat vienojušies citādi. Pēc tam varat dot pārdevējam papildu termiņu, un, ja preces joprojām nepienāk, atteikties no līguma.

**Bojātas vai trūkstošas preces.** Piegādes brīdī kopā ar šoferi noformējiet bojājumu aktu („protokół szkody“) uz GEODIS veidlapas, ko parakstāt abi. Par slēptiem bojājumiem vai iztrūkumu ziņojiet GEODIS 7 dienu laikā no saņemšanas; pretenzijas iesniedzējam jāpierāda, ka tie radušies pirms piegādes. Saglabājiet preces GEODIS apskatei un uzņemiet fotogrāfijas, kurās redzams datums un laiks. GEODIS pretenzijas veidlapa brīdina, ka bojājumu akts pats par sevi nav pretenzija. Skatiet [bojāts sūtījums](guide:damaged-parcel).

**Kurš iesniedz pretenziju.** Pēc GEODIS noteikumiem pretenzijas iesniedz klients vai persona ar klienta rakstisku pilnvarojumu. Tās rakstiski un bez kavēšanās nosūta pretenziju nodaļai Błonie pilsētā: 14 dienu laikā no saņemšanas bojājuma vai iztrūkuma gadījumā un 21 dienas laikā no plānotās piegādes dienas kavēšanās vai nozaudēšanas gadījumā. Kā pircējs jautājumu risināt ar veikalu: UOKiK norāda, ka pārdevējs ir atbildīgs par sūtījumu līdz brīdim, kad to saņemat, pat ja bojājumu izraisījis pārvadātājs, tāpēc pretenziju iesniedzat pārdevējam, kurš vēršas pie pārvadātāja.

## GEODIS Poland kontakti un klientu apkalpošana

GEODIS saziņas kanāli Polijā, pārbaudīti 2026. gada 14. novembrī:

- **Klientu apkalpošana (Dział Obsługi Klienta):** +48 22 460 26 26, kā norādīts Strefa Klienta poļu lapā. Darba laiks nav norādīts.
- **Pretenzijas pa pastu:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Pretenzijas un bojājumu akta veidlapas atrodamas Strefa Klienta.
- **Atrašanās vietas:** [GEODIS Polijas kontaktu lapa](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) uzskaita 42 vietas Polijā ar adresēm, tostarp GEODIS Road Network filiāles.
- **Tiešsaistes veidlapa:** veidlapa vietnē geodis.com paredzēta cenu piedāvājumiem un prasa uzņēmuma nosaukumu — tā domāta uzņēmumiem.

## GEODIS Poland sūtījuma izsekošana ar Peek

PL un 16 cipari nav tikai GEODIS piederošs formāts (PL apzīmē Poliju), tāpēc Peek nevar noteikt GEODIS Poland pēc paša numura vien. Ielīmējiet to tik un tā: Peek atbalsta vairāk nekā 4 500 pārvadātāju. Tas jautā GEODIS Poland, vai tas pazīst numuru, un parāda „GEODIS Poland has this parcel.“, kad numurs tiek atrasts. Ja GEODIS to vēl neuzrāda, pie sūtījuma redzams „Probably GEODIS Poland“ un „Waiting for GEODIS Poland’s first scan“, kamēr Peek turpina pārbaudīt; ja GEODIS to joprojām neuzrāda pēc nedēļas, Peek iesaka pārbaudīt numuru pie sūtītāja vai izvēlēties citu pārvadātāju. Lai pats iestatītu pārvadātāju, nospiediet „Change“ pārvadātāja rindā un izvēlieties „GEODIS Poland“ sadaļā „Fits this number“ vai meklējiet to; arī ievadot Pekaes, tas tiek atrasts. Tikai „GEODIS“ ir GEODIS France. Jau pievienotam sūtījumam izmantojiet „Change carrier“. Saitei uz Strefa Klienta ar numuru tas viss nav vajadzīgs: Peek uzreiz atpazīst to kā GEODIS Poland.

Peek nolasa Strefa Klienta angļu valodā un rāda statusu, katru skenējumu GEODIS angļu formulējumā ar termināļa vietu, piegādes laiku un galamērķa valsti. Skenējumi Polijas termināļos tiek nolasīti Varšavas laikā; terminālis ārvalstīs saglabā savu vietējo laiku. Peek katru laiku rāda Jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un joslas nosaukumu. Kad rinda `Pseudoscan` atceļ agrākus skenējumus, Peek tos arī noņem, bet `Claim Received` atstāj statusu nemainītu. GEODIS izsekošana nesniedz paredzamo piegādes datumu, svaru, pakalpojuma nosaukumu, saņēmēja vārdu vai piegādes apliecinājumu. Peek izlaiž piegādes pasta indeksu, vienību skaitu, termināļu kodus un piezīmes, kurās var būt parakstītāja vārds. Kamēr sūtījums ir ceļā, maršruts Jūsu kartē var beigties piegādes pilsētā; kopīgotajās saitēs tā netiek rādīta.

Kamēr sūtījums Jums ir atvērts vai piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm, bet no plkst. 6:00 pēc vietējā laika dienā, kad GEODIS noskenē sūtījumu piegādei — līdz ik pēc 2 minūtēm, kamēr atbild paša GEODIS izsekošana (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm tajā dienā); citādi reizi stundā. Pēc divām dienām bez ziņām (pēc 12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez ziņām pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenējumu, svarīgiem posmiem vai tikai piegādes dienu. Tas nevar noteikt piegādes datumu, sarunāt saņemšanu vai iesniegt pretenziju: zvaniet GEODIS vai sazinieties ar veikalu.

## Jautājumi par GEODIS Poland izsekošanu

### Vai GEODIS Poland ir tas pats, kas PEKAES?

Jā. GEODIS iegādājās PEKAES 2021. gadā, un tīklu tagad pārvalda GEODIS Road Network. Tā izsekošana joprojām darbojas vietnē strefaklienta.pekaes.geodis.pl.

### Cik ilgi GEODIS piegādā pakas un paletes Polijā?

GEODIS Polijā kā standartu norāda 24 līdz 48 stundas vai nākamo dienu līdz pusdienlaikam ar eksprespiegādi. Noteikumi pakām līdz 30 kg nosaka 48 stundas no paņemšanas (neskaitot brīvdienas un svētku dienas), bet paletēm — 2 darba dienas, abiem „parasti“.

### Vai GEODIS Polijā piegādā sestdienās un vai šoferis ienesīs pasūtījumu iekšā?

GEODIS noteikumos sestdienas piegādes nav minētas: paletes uz privātām adresēm piegādā no pirmdienas līdz piektdienai, no 8:00 līdz 16:00 zemes līmenī. Ienešana („wniesienie“) tiek piedāvāta tikai palešu sūtījumiem, kad to pasūtījis sūtītājs (līdz 300 kg, 150 m no izkraušanas vietas, līdz otrajam stāvam bez lifta).

### Cik piegādes mēģinājumus veic GEODIS Poland un cik ilgi sūtījums gaida terminālī?

Pēc otrā neveiksmīgā mēģinājuma sūtījums tiek atgriezts sūtītājam. Kad sūtītājs pieprasa saņemšanu terminālī, sūtījums gaida 48 stundas (darba dienās) un to var izņemt no pirmdienas līdz piektdienai, no 11:00 līdz 16:00.

### Kāds ir GEODIS Poland klientu apkalpošanas tālruņa numurs un kā ziņot par bojājumu?

Zvaniet Dział Obsługi Klienta pa tālruni +48 22 460 26 26. Redzama bojājuma gadījumā kopā ar šoferi parakstiet bojājumu aktu („protokół szkody“); par slēptu bojājumu ziņojiet 7 dienu laikā no saņemšanas un tiešsaistes pasūtījumiem sazinieties ar veikalu (klients rakstiskas pretenzijas iesniedz 14 dienu laikā no saņemšanas par bojājumu vai 21 dienas laikā no plānotās piegādes dienas par kavēšanos vai nozaudēšanu).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – meklēšanas lauks un poga (lasīts 2026. gada 14. novembrī), atbilde par neatrastu numuru, pretenziju un bojājumu akta veidlapas
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – klientu apkalpošanas numurs, vispārīgie noteikumi
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – klients, mēģinājumi, paletes uz privātām adresēm, paziņošana, izkraušana, ienešana, saņemšana terminālī, pēcmaksa, parakstīšana, piegādes laiki, pretenzijas
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – pretenziju adrese, bojājumu akts nav pretenzija
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – kur atrodas numurs, gaisa, jūras un pēdējās jūdzes sūtījumi geodis.com, autotransports savā izsekošanas sistēmā, nedarbojošs numurs
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta kā GEODIS izsekošana
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – tikai uzņēmumiem, tranzīta laiki
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontakta veidlapa, 42 atrašanās vietas
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – PEKAES iegāde 2021. gadā, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – pārdevēja atbildība līdz piegādei
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dienas, papildu termiņš, atteikums
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numura forma, saites uz Strefa Klienta, statusu formulējumi, maršruta atgriešana terminālī, GEODIS France numuri, ko nolasa Peek
:::
