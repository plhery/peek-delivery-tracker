---
title: GEODIS Poland sledenje: številka PL, statusi in dostava
description: Sledite pošiljki GEODIS Poland (nekdanji PEKAES) v Strefa Klienta: številke PL + 16 števk, pomen statusov, dostava palet, reklamacije in +48 22 460 26 26.
slug: geodis-poland-sledenje-posiljki
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network s sedežem v kraju Błonie, nekdanji PEKAES, dokler ga GEODIS leta 2021 ni prevzel) je poljska paletna in paketna mreža družbe GEODIS v lasti SNCF, ki znotraj Poljske kot standard navaja 24 do 48 ur (palete na zasebne naslove prispejo od ponedeljka do petka, od 8:00 do 16:00). Kako ukrepate, je odvisno od tega, kaj vam je posredoval pošiljatelj:

- **Številka iz oznake PL in 16 števk ali povezava na Strefa Klienta:** pošiljka GEODIS Poland, paket ali paleta. Prilepite eno ali drugo v zgornje polje ali poiščite številko na sledilniku GEODIS Poland, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Druga številka GEODIS:** Peek bere še en sledilnik GEODIS, in sicer za GEODIS France, katerega številke se začnejo z 1G (spodaj). Iskanje na geodis.com najde letalske, pomorske in pošiljke zadnje milje, cestne pošiljke pa usmeri na Strefa Klienta.
- **Brez številke:** posreduje jo trgovina ali pošiljatelj, najpogosteje v potrditvi naročila ali e-pošti o odpremi.

## Številka za sledenje GEODIS Poland: oblika in kje jo najdete

GEODIS posluje izključno s podjetji, zato ima številko tisti, ki vam je pošiljko poslal prek GEODIS — običajno trgovina ali proizvajalec: če je nimate, vprašajte pošiljatelja. Še vedno nič? Oglejte si [kako najti številko za sledenje](guide:find-tracking-number).

| Številka (izmišljena) | Kaj je to |
| --- | --- |
| `PL4829105736491827` | PL in 16 števk: številka pošiljke GEODIS Poland, ki jo njegov sledilnik imenuje »Shipment No.«. |
| `1G0000000000` | 1G in 10 velikih črk ali števk: številka družbe [GEODIS](carrier:geodis) v Franciji, ki se spremlja na francoskem portalu za prejemnike družbe GEODIS, ne na Strefa Klienta. |

Na Strefa Klienta vpišite številko v polje »Enter Shipment No.« in kliknite »Search«. Če sledilnik odgovori `Shipment with such number does not exist`, številke ne pozna: obrnite se na trgovino ali pošiljatelja, kot svetuje GEODIS, kadar številka ne deluje. Odgovor v poljščini `Proszę wprowadzić właściwy numer przesyłki.` zahteva veljavno številko pošiljke: preverite, ali ste se zatipkali.

## Kaj pomenijo statusi sledenja GEODIS Poland

Strefa Klienta deluje v poljščini in angleščini. Iskanje najprej prikaže povzetek: status, državo dostave, terminale, datume, število kosov ter dostavno poštno številko in kraj. Povezava »Details« odpre skeniranja, vsako s časom in krajem terminala. Angleški zapisi v vrstnem redu, v katerem jih pošiljka običajno sreča:

| GEODIS zapiše | Kaj to pomeni za vas |
| --- | --- |
| `Received from the sender` | GEODIS je prevzel pošiljko pri pošiljatelju. |
| `Inbound Scan From Driver to Terminal` | Voznik jo je pripeljal na terminal: zbirni po prevzemu ali, po `Outbound for Delivery`, dostavni terminal ob koncu dostavne ture. Če pred tem ni `Consignee Absent` ali `Failed delivery (SMS)`, na tisti turi ni bilo poskusa dostave: pošiljka čaka na naslednjo. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Zapustila je ta terminal s tovornjakom proti terminalu, ki pokriva vaš naslov. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Prispela je na terminal, ki jo bo dostavil. |
| `Awaiting Delivery` | Na tem terminalu čaka na dostavno turo. |
| `Outbound for Delivery` | Je na dostavnem vozilu. |
| `Consignee Absent` | Voznik vas ni našel na naslovu. |
| `Failed delivery (SMS)` | Poskus dostave ni uspel, potrjeno s sporočilom SMS. |
| `Awaiting designation of new delivery date` | GEODIS čaka na določitev novega datuma dostave. |
| `Awaiting Decision` | GEODIS čaka na navodila pošiljatelja. |
| `Delivery Refusal` | Prejemnik je zavrnil pošiljko. |
| `Request for Return` | GEODIS ima navodilo za vračilo: pošiljka je na poti nazaj k pošiljatelju, vendar še ni tam. |
| `Delivered` | Dostavljeno. `Delivered (SMS)` pomeni isto, potrjeno s sporočilom SMS. |
| `Claim Received` | Vložena je bila reklamacija. Gre le za zapis; pošiljka se ne premika. |

Nekaj skeniranj nakazuje zastoj: `Stopped at Hub` in `Stopped at Collection Terminal` (pošiljka je zadržana v sortirnem središču ali na prvem terminalu), `Not Dispatched` (zamudila je načrtovani tovornjak ali turo, vendar je še vedno v mreži) in `Failure`. Vrstica, ki se začne s `Pseudoscan`, razveljavi predhodne zapise o dostavi, vračilu in reklamaciji. Poljska stran prikazuje enake korake v poljščini, kot sta `wydanie do dostawy` za v dostavi in `doręczone` za dostavljeno. Več o fazah najdete v vodniku [statusi sledenja](guide:tracking-statuses).

## Dostava GEODIS na Poljskem: dostava na dom, obveščanje in prevzem

Splošni pogoji družbe GEODIS, ki veljajo od 4. novembra 2024, določajo potek dostave. Zavezujejo naročnika — podjetje, ki je naročilo prevoz (običajno trgovino) — in podajajo večino pravil dostave za paletne (zbirne) pošiljke:

- **Neuspešna dostava.** Če vas ni doma, voznik pusti obvestilo o poskusu. Po drugem neuspelem poskusu se pošiljka vrne pošiljatelju; vrne se tudi, če jo zavrnete ali je pošiljatelj navedel napačen naslov. Oglejte si [neuspešna dostava](guide:missed-delivery) in [vrnjeno pošiljatelju](guide:returned-to-sender).
- **Palete na zasebni naslov.** GEODIS jih dostavlja le ob delovnih dneh, od ponedeljka do petka, od 8:00 do 16:00. Naročnik mora posredovati vašo mobilno številko: GEODIS nanjo pošilja obvestila in dostavo vnaprej uskladi po telefonu, SMS-u ali e-pošti, pri čemer pokliče najpozneje na dan, ko lahko dostavi. Če vas v dveh delovnih dneh ne more doseči, stopi v stik z naročnikom in pošiljko pošlje nazaj pošiljatelju.
- **Razkladanje.** Voznik paletno pošiljko na zasebni naslov razloži na nivo tal ali na najbližje varno, utrjeno mesto, če tovornjak tam ne more varno ustaviti. Vnos (»wniesienie«), določena ura in dostava do 10:00 ali 12:00 (le za nekatere poštne številke) so ločene storitve, ki jih lahko naroči naročnik.
- **Prevzem na terminalu.** Kadar naročnik zahteva, da pošiljko prevzamete na terminalu GEODIS, ta čaka 48 ur, šteto v delovnih dneh od tega navodila. Prevzamete jo lahko od ponedeljka do petka, od 11:00 do 16:00; po tem roku se vrne pošiljatelju.
- **Plačilo po povzetju.** Plačate lahko z gotovino ali s kartico, sistemom BLIK ali drugim brezgotovinskim načinom, ki ga GEODIS sprejema, do 10.000 PLN.
- **Podpis.** Podpišete se na voznikovo napravo ali na dostavne dokumente. Pogoji družbe GEODIS določajo, da pred podpisom vsebine ne morete preveriti, zato preglejte embalažo in morebitne poškodbe ali manjkajoče kose takoj zapišite v dokumente.

## Pošiljka GEODIS Poland zamuja, je poškodovana ali ni dostavljena

**Se ne posodablja.** Če skeniranja za več dni zastanejo, si oglejte [sledenje se ne posodablja](guide:tracking-not-updating) in vprašajte trgovino.

**Zamuda.** Poljski organ za varstvo potrošnikov UOKiK določa, da mora prodajalec blago dobaviti brez odlašanja in v 30 dneh od nakupa, razen če ste se dogovorili drugače. Po tem lahko prodajalcu določite dodaten rok, in če blago še vedno ne prispe, odstopite od pogodbe.

**Poškodovani ali manjkajoči izdelki.** Ob dostavi z voznikom sestavite zapisnik o škodi (»protokół szkody«) na obrazcu GEODIS, ki ga podpišeta oba. Skrito poškodbo ali primanjkljaj prijavite družbi GEODIS v 7 dneh od prejema; kdor vlaga zahtevek, mora dokazati, da je škoda nastala pred dostavo. Blago shranite za ogled GEODIS in posnemite fotografije z vidnim datumom in uro. Reklamacijski obrazec GEODIS opozarja, da sam zapisnik o škodi še ni reklamacija. Oglejte si [poškodovan paket](guide:damaged-parcel).

**Kdo vloži reklamacijo.** Po pogojih GEODIS reklamacijo vloži naročnik ali oseba, ki jo ta pisno pooblasti. Pisno se pošlje oddelku za reklamacije v kraju Błonie brez odlašanja: v 14 dneh od prejema za poškodbo ali primanjkljaj in v 21 dneh od načrtovanega dne dostave za zamudo ali izgubo. Kot kupec zadevo urejate s trgovino: UOKiK poudarja, da je prodajalec odgovoren za pošiljko, dokler je ne prejmete, tudi če je škodo povzročil prevoznik, zato reklamirate pri prodajalcu, ta pa zahtevek uveljavlja pri prevozniku.

## Kontakt in podpora strankam GEODIS Poland

Kontaktni kanali GEODIS na Poljskem, preverjeni 14. novembra 2026:

- **Podpora strankam (Dział Obsługi Klienta):** +48 22 460 26 26, kot je navedeno na poljski strani Strefa Klienta. Delovni čas ni naveden.
- **Reklamacije po pošti:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Obrazca za reklamacijo in zapisnik o škodi sta na Strefa Klienta.
- **Lokacije:** [poljska kontaktna stran GEODIS](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) navaja 42 lokacij na Poljskem z naslovi, med njimi podružnice GEODIS Road Network.
- **Spletni obrazec:** obrazec na geodis.com je namenjen ponudbam in zahteva ime podjetja: namenjen je podjetjem.

## Sledenje pošiljki GEODIS Poland s Peek

PL in 16 števk ni oblika, ki bi pripadala izključno GEODIS (PL pomeni Poljsko), zato Peek ne more prepoznati GEODIS Poland zgolj iz številke. Vseeno jo prilepite: Peek spremlja več kot 4.500 prevoznikov. Vpraša GEODIS Poland, ali številko pozna, in prikaže »GEODIS Poland has this parcel.«, ko jo prepozna. Če je GEODIS še ne navaja, pri pošiljki piše »Probably GEODIS Poland« in »Waiting for GEODIS Poland’s first scan«, medtem ko Peek nadaljuje preverjanje; če je GEODIS ne prikaže niti po enem tednu, Peek predlaga, da številko preverite pri pošiljatelju ali izberete drugega prevoznika. Če želite prevoznika nastaviti sami, pritisnite »Change« v vrstici prevoznika in pod »Fits this number« izberite »GEODIS Poland«, ali ga poiščite; najde ga tudi vnos Pekaes. Samo »GEODIS« je GEODIS France. Pri že dodani pošiljki uporabite »Change carrier«. Povezava na Strefa Klienta s številko ne potrebuje ničesar od tega: Peek jo neposredno prepozna kot GEODIS Poland.

Peek bere Strefa Klienta v angleščini ter prikaže status, vsako skeniranje v angleškem besedilu GEODIS s krajem terminala, čas dostave in ciljno državo. Skeniranja na poljskih terminalih se berejo po varšavskem času; terminal v tujini ohrani svojo uro. Peek vsak čas prikaže v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in njegovim imenom. Kadar vrstica `Pseudoscan` razveljavi prejšnja skeniranja, jih odstrani tudi Peek, `Claim Received` pa pusti status nespremenjen. Sledilnik GEODIS ne navaja pričakovanega datuma dostave, teže, imena storitve, imena prejemnika ali dokazila o dostavi. Peek izpusti dostavno poštno številko, število kosov, kode terminalov ter opombe, ki lahko vsebujejo ime podpisnika. Dokler je pošiljka na poti, se lahko pot na vašem zemljevidu konča v kraju dostave; povezave, ki jih delite, tega ne prikazujejo.

Dokler imate pošiljko odprto ali na dan dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut, od 6:00 po lokalnem času na dan, ko GEODIS pošiljko skenira v dostavi, pa do vsaki 2 minuti, dokler se odziva lastni sledilnik GEODIS (samo prek sledilnih storitev vsako uro, vsake 3 ure po mirnem dnevu in na tisti dan do vsakih 15 minut); sicer vsako uro. Po dveh dneh brez novosti (po 12 urah, dokler pošiljka še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko o vsakem skeniranju, pomembnih korakih ali samo na dan dostave. Ne more določiti datuma dostave, urediti prevzema ali vložiti reklamacije: pokličite GEODIS ali vprašajte trgovino.

## Vprašanja o sledenju GEODIS Poland

### Ali je GEODIS Poland isto kot PEKAES?

Da. GEODIS je leta 2021 kupil PEKAES, mrežo pa zdaj upravlja GEODIS Road Network. Njegovo sledenje še vedno deluje na naslovu strefaklienta.pekaes.geodis.pl.

### Kako dolgo GEODIS potrebuje za dostavo paketov in palet na Poljskem?

GEODIS za dostavo znotraj Poljske kot standard navaja 24 do 48 ur oziroma naslednji dan pred poldnevom pri ekspresni storitvi. Njegovi pogoji za pakete do 30 kg določajo 48 ur od prevzema (brez vikendov in praznikov), za palete pa 2 delovna dneva, oboje »praviloma«.

### Ali GEODIS na Poljskem dostavlja ob sobotah in ali bo voznik naročilo prinesel v notranjost?

Pogoji družbe GEODIS ne omenjajo sobotnih dostav: palete na zasebne naslove dostavlja od ponedeljka do petka, od 8:00 do 16:00, na nivo tal. Vnos (»wniesienie«) je na voljo samo za paletne pošiljke, kadar ga naroči pošiljatelj (do 300 kg, 150 m od mesta razkladanja, do drugega nadstropja brez dvigala).

### Koliko poskusov dostave opravi GEODIS Poland in kako dolgo čaka prevzem na terminalu?

Po drugem neuspelem poskusu se pošiljka vrne pošiljatelju. Kadar pošiljatelj zaprosi za prevzem na terminalu, pošiljka čaka 48 ur (v delovnih dneh) in jo je mogoče prevzeti od ponedeljka do petka, od 11:00 do 16:00.

### Kakšna je telefonska številka podpore strankam GEODIS Poland in kako prijavim poškodbo?

Pokličite Dział Obsługi Klienta na +48 22 460 26 26. Ob vidni poškodbi z voznikom podpišite zapisnik o škodi (»protokół szkody«); skrito poškodbo prijavite v 7 dneh od prejema in se za spletna naročila obrnite na trgovino (naročnik pisno reklamacijo vloži v 14 dneh od prejema za poškodbo oziroma v 21 dneh od načrtovanega dne dostave za zamudo ali izgubo).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – iskalno polje in gumb (prebrano 14. novembra 2026), odgovor za neznano številko, obrazca za reklamacijo in zapisnik o škodi
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – telefonska številka podpore strankam, splošni pogoji
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – naročnik, poskusi, palete na zasebne naslove, obveščanje, razkladanje, vnos, prevzem na terminalu, povzetje, podpisovanje, dostavni časi, reklamacije
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – naslov za reklamacije, zapisnik o škodi ni reklamacija
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – kje je številka, letalske, pomorske in pošiljke zadnje milje na geodis.com, cestni prevoz v lastnem sledilniku, nedelujoča številka
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta kot sledilnik GEODIS
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – samo za podjetja, tranzitni časi
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktni obrazec, 42 lokacij
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – nakup PEKAES leta 2021, SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – prodajalec odgovoren do dostave
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dni, dodaten rok, odstop
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblika številke, povezave na Strefa Klienta, zapisi statusov, tura vrnjena na terminal, številke GEODIS France, kaj bere Peek
:::
