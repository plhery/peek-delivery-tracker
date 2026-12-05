---
title: Sledenje WanbExpress: številke WNB…YQ, skeni in dostava
description: Sledite paketu WanbExpress (Wanb Express / WANB) iz Kitajske: številke WNB…YQ, pomen skenov, lokalni dostavljavci (iMile, InPost, Poste Italiane) in carina.
slug: wanbexpress-sledenje-posiljke
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express ali WANB) je kitajski čezmejni prevoznik, katerega skeniranja spremljajo pakete iz Kitajske, skozi let in carino, preden jih preda lokalnim prevoznikom, kot so iMile (Nemčija), InPost (Združeno kraljestvo) ali Poste Italiane (Italija). Prilepite svoj 17-znakovni tovorni list `WNB…YQ` v zgornje polje ali preverite na `tracking.wanbexpress.com` (zaščiteno z reCAPTCHA), da vidite skeniranja in številko za sledenje dostavnega prevoznika.

## Številka za sledenje WanbExpress: kako izgleda

Tovorni listi WanbExpressa so WNB, dve črki, deset števk in YQ, skupaj 17 znakov. Z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, dve črki, deset števk in YQ: tovorni list WanbExpressa. |
| `WNBKG482910573YQ` | Samo devet števk: ni oblika WanbExpressa. Preverite, ali manjka števka. |
| `JSEKG4829105736YQ` | Prav tako se konča z YQ, vendar se začne z JSE: številka [JS Express](carrier:js-express). |
| `JXCKG4829105736YQ` | JXC na začetku: številka [Juxi Express](carrier:juxi-express). |

Več kitajskih špediterjev konča svoje tovorne liste z YQ, vsak s svojimi začetnimi črkami: WNB je tisto, kar označuje WanbExpress. Presledki, vezaji in male črke v Peeku niso pomembni.

**Kje jo najti.** Trgovina navede številko v e-pošti o odpremi ali na strani vašega naročila. Če je ne najdete, si oglejte, [kako najti svojo številko za sledenje](guide:find-tracking-number).

**Povezava za sledenje.** Povezava na sledilnik WanbExpressa, ki se konča z `?trackingNumbers=` in številko, odpre prav ta paket. Številka WNB je del za enačajem: kopirajte jo od tam v Peek.

**Druga številka.** Sledilnik WanbExpressa lahko prikaže tudi številko, ki jo za paket uporablja dostavni prevoznik. Ta številka pripada drugemu prevozniku: poiščite jo v njegovem sledenju ali jo prilepite v Peek kot ločen paket.

## Razlaga statusov sledenja WanbExpress

Skeniranja WanbExpressa so v angleščini, vsako s časom in včasih krajem. Tukaj so v vrstnem redu, kot jih navaja koda Peeka:

| WanbExpress zapiše | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Trgovina je naročila pošiljko in poslala podatke. WanbExpress še nima paketa. | »Label created« |
| `Parcel received at Shenzhen Sorting Centre.` | Sortirni center v Šendženu na Kitajskem ima paket: prvo skeniranje samega paketa. | »Received by carrier« |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Razvrščeno, nato na poti iz tega centra. | »In transit« |
| `Customs declaration completed` | Carinska deklaracija za paket je opravljena. Besedilo ne pove, za carino katere države gre, in še ni carinjenje: to je `Custom clearance completed`. | »In transit« |
| `Parcel departure in Transit Facility, Parcel Departure` | Zapustil je tranzitni objekt. | »In transit« |
| `Parcel is leaving Airport, Parcel Leaving Port` | Odhaja z letom v ciljno državo. | »In transit« |
| `Parcel arrives at Airport, Parcel Arrival` | Pristal je v vaši državi ali blizu nje. Sledi carina. | »In transit« |
| `Custom clearance completed` | Uvozna carina ga je spustila naprej. | »In transit« |
| `Parcel received by in JFK01.` | WanbExpress ga beleži kot sprejem za zadnji del poti. Besedilo izpusti, kdo ga je sprejel. | »In transit« |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Obvestilo partnerja z njegovimi besedami, posredovano brez kode WanbExpressa: paket mu še ni bil predan. | »Label created«, ali kasnejša faza, če je skeniranje že premaknilo paket |
| `In transit along Poste Italiane’s logistic network` | Na poti k vam po logistični mreži dostavnega prevoznika, tukaj [Poste Italiane](carrier:poste-italiane). | »In transit« |
| `Parcel is out for delivery.` | Na dostavni poti. | »Out for delivery« |
| `Consignee absent, Consignee could not be found.` | Dostavni poskus partnerja ni našel nikogar. | »Delivery attempted« |
| `Placed in Parcelshop/Parcel locker` | Po neuspelem poskusu je partner paket pustil na prevzemnem mestu ali v paketomatu, da ga prevzamete. | »Ready for pickup« |
| `Parcel has been delivered.(Front door)` | Dostavljeno. `(Front door)` pove, kje je bil paket puščen. | »Delivered« |

**Skeniranja dostavnega prevoznika.** Po letu sledilnik WanbExpressa posreduje lastna skeniranja dostavnega prevoznika z njegovimi besedami, večinoma brez kode WanbExpressa. Pri paketu v Nemčijo zgodovina WanbExpressa prikazuje dostavo prek [iMile](carrier:imile), kjer vsaka vrstica iMile sledi imenu njegovega centra ali postaje v 【oklepajih】:

| iMile zapiše | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Received.` | Center iMile v ciljni državi ima paket. | »In transit« |
| `Arrived.` | Na dostavni postaji, skladišču, ki dostavlja na vaše območje. | »In transit« |
| `Dispatch task assigned to DA.` | Voznik (DA, delivery associate) je dodeljen poti, kar je lahko ure pred začetkom. | »In transit« |
| `Shipment out for delivery.` | Na dostavni poti. | »Out for delivery« |
| `<Route not completed>` | Pot se je končala, preden je voznik prišel do paketa: na nobenih vratih niso poskusili, zato gre za zamudo, ne za poskus. Paket se vrne na dostavno postajo (DS). | »In transit« |
| `Back To DS.` | Spet na dostavni postaji (DS). | »Delivery attempted« takoj po poti (`Shipment out for delivery.`); po že sporočenem poskusu obvestilo, ki ničesar ne spremeni; po `<Route not completed>` »In transit« |
| `Scheduled to <2026-11-02> .` | Dan, rezerviran za naslednjo pot, ko se je paket vrnil na postajo. | Ohrani stanje, ki ga je imel |

Premiki drugih partnerjev pridejo na enak način. Pri paketih v Združene države pomeni `Parcel received by Transit Facility.` sprejem partnerja za zadnji kilometer v tranzitnem objektu, `In Processing at Transit Facility.` sortiranje po prevzemu, `In Transit to Next Facility.` premik proti objektu, ki dostavlja, in `Parcel received by local Facility.` sprejem tega objekta pred dostavno potjo. `It is currently in transit to the next facility` in `The package is being transferred to the next facility` sta premika partnerja med njegovimi objekti po letu, `Shipment arrived to sorting centre / Shipment in the sorting centre` pa sprejem v sortirnem centru partnerja pred potjo. Peek vseh sedem prikaže kot »In transit«. Pri paketu v Združeno kraljestvo lahko vrstice [InPost](carrier:inpost) pridejo še preden je sortirni center WanbExpressa skeniral paket: `Your parcel is on its way to InPost. Please check back for updates`, kar Peek prikaže kot »Label created«, nato `We have your parcel. Please check back for updates`, »Received by carrier«. `We'll apply your My Account preferences to this parcel delivery` je opomba InPosta, da veljajo nastavitve računa prejemnika, ne skeniranje: Peek jo obdrži v zgodovini, a faze ne spremeni. Prav tako ničesar ne spremeni `Consignee Contacted` — klic partnerjevega kurirja, zabeležen v isti minuti kot dostavna pot, na kateri niso našli nikogar.

**Časi.** Čas vsakega skeniranja pride z zamikom glede na UTC. Peek jih bere tako in jih vse prikaže v časovnem pasu vaše naprave, najnovejšega najprej. O presledkih in predajah, skozi katere gredo paketi iz Kitajske, glejte [sledenje paketu iz Kitajske](guide:tracking-from-china).

## Kdo dostavlja pakete WanbExpress

Skeniranja WanbExpressa spremljajo paket iz Kitajske, skozi carino in do lokalnega prevoznika, ki ga dostavi. Sledilnik WanbExpressa lahko imenuje tega prevoznika, navede njegovo številko za paket in prikaže fotografijo dostave. Peek izpusti fotografijo dostave. Kadar zna določiti, komu pripada številka dostavnega prevoznika, prikaže »Delivery with …« in sledi temu prevozniku; sicer poglejte na sledilnik WanbExpressa ali vprašajte prodajalca.

**Kaj prikazuje koda Peeka.** Pri paketu v Nemčijo zgodovina WanbExpressa prikazuje dostavo prek iMile, eno skeniranje WanbExpressa pa imenuje mrežo Poste Italiane. Pri paketu v Združeno kraljestvo pridejo skozi vrstice InPosta.

**Poskusi dostave in prevzem.** Kdor koli dostavlja, veljajo njegova lastna pravila: koliko poskusov opravi, ali pusti obvestilo, kje čaka nedostavljen paket in kako dolgo. Peek ni našel pravil WanbExpressa za nič od tega. Ko poznate prevoznika in njegovo številko, preverite njegovo lastno sledenje in ga vprašajte, kako prestaviti dostavo. Glejte [zamujena dostava](guide:missed-delivery).

## Paket WanbExpress ne pride ali se je sledenje ustavilo

**Številka ni najdena.** Če sledilnik WanbExpressa številke ne pozna, Peek prikaže »Waiting for WanbExpress« in preverja naprej. Če WanbExpress številke še vedno ne pozna dva dni pozneje in zanjo ni odgovoril nihče drug, Peek prikaže »After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.« Preverite številko v sporočilu prodajalca znak za znakom: WNB, dve črki, deset števk, YQ. Če po nekaj dneh ni ničesar, vprašajte prodajalca, ali je bil paket res poslan.

**Ustavljeno pri `Shipping Order Created.` ali `Parcel Data Received`.** Trgovina je naročila pošiljko, toda WanbExpress paketa še ni skeniral. Vprašajte trgovino, kdaj je paket predala.

**Ustavljeno po `Parcel arrives at Airport, Parcel Arrival`.** Paket najverjetneje čaka na uvozno carino. Pri vnosu v EU (na primer Nemčijo ali Italijo) za spletno kupljeno blago velja 3 € carine na vrsto izdelka za pakete v vrednosti do 150 € in od 1. novembra 2026 še 2 € pristojbine Unije za obdelavo na vrsto izdelka, ne glede na vrednost. Če vas prosijo za plačilo uvoznih dajatev, glejte [paketi zadržani na carini](guide:customs); če tam stoji dolgo, obvestite prodajalca. Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Ničesar po `Custom clearance completed`.** Dostavni prevoznik ima paket ali ga bo kmalu prejel, njegovo lastno sledenje pa je lahko pred WanbExpressom. Poiščite njegovo ime in številko v sledilniku WanbExpressa ali vprašajte prodajalca, kateri prevoznik dostavlja in pod katero številko.

**Poskus dostave.** Po vrstici, kot je `Back To DS.` takoj po poti, dostavni prevoznik odloči, kdaj bo poskusil znova in kje paket čaka. Vprašajte tega prevoznika, ne WanbExpressa.

**Dostavljeno, a ni prišlo nič.** Poiščite fotografijo dostave v sledilniku WanbExpressa, nato vprašajte dostavnega prevoznika in prodajalca. Več v [dostavljeno, a ne prejeto](guide:delivered-not-received).

**Izgubljeno ali vrnjeno.** Paket pri WanbExpressu je naročil prodajalec, zato je prodajalec ali tržnica tisti, ki ga prosite za povračilo ali nov paket. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka in podpora strankam WanbExpress

Peek ni mogel preveriti spletnega mesta WanbExpressa, zato ta stran ne navaja kontaktnih podatkov WanbExpressa. Paket pri WanbExpressu je naročil prodajalec in je tisti, na katerega se obrnete glede svojega naročila, oziroma na tržnico, če prodajalec ne odgovori. Za samo dostavo vprašajte dostavnega prevoznika.

## Sledenje paketu WanbExpress s Peekom

[Peek](/) prepozna številko WanbExpressa po obliki: WNB, dve črki, deset števk in YQ, ki je ne uporablja noben drug prevoznik v njegovem katalogu, in vpraša sledilnik WanbExpressa samo s to številko. Račun, poštna številka ali telefonska številka niso potrebni.

Sledilnik WanbExpressa ne odgovori, dokler Googlov reCAPTCHA ne preveri, da sprašuje človek, zato ga Peek sprašuje iz brskalnika. Kadar sledilnik še vedno ne odgovori, se Peek obrne na sledilne storitve in prikaže njihovo zgodovino z njihovimi besedami. Ta zgodovina lahko zaostaja za lastno zgodovino WanbExpressa.

Iz sledilnika WanbExpressa Peek prikaže status, vsako skeniranje z njegovim krajem ter državo izvora in namembnosti iz zapisa WanbExpressa. Ko ta zapis paket označi kot na poti, na dostavi ali dostavljen, se Peek ravna po njem, tudi če besede zadnjega skeniranja povedo manj. Peek ne prikazuje predvidenega datuma dostave.

Peek izpušča fotografije dostave in naslov prejemnika, ki ju lahko prikazuje sledilnik WanbExpressa. Ko sledilnik WanbExpressa poda številko dostavnega prevoznika in Peek ugotovi, čigava je, lahko Peek prikaže »Delivery with …« in sledi paketu v sledenju tega prevoznika; sicer za lastna skeniranja tega prevoznika v Peek dodajte še njegovo številko. Peek sledi več kot 5.500 prevoznikom.

Medtem ko imate paket odprt, ali na dan njegove dostave z vklopljenimi obvestili, in sledilnik WanbExpressa odgovarja, Peek preverja do vsakih 10 minut in do vsaki 2 minuti od 6. ure zjutraj po uri WanbExpressa na dan, ko gre paket na dostavo (vsakih 5 minut, ko preverjanje odpre brskalnik); sicer vsako uro. Dokler namesto tega odgovarjajo sledilne storitve, preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tistega dne, medtem ko ga imate odprtega ali so vklopljena obvestila. Po dveh dneh brez novic (12 urah, medtem ko paket še vedno prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko o vsakem skeniranju, samo o pomembnih korakih ali z »Delivery only«. »Important steps« (dostava, prevzem, carina, zgrešeni poskusi in vračila) pokriva dostavno pot, zgrešen poskus in dostavo, ne pa carinskih vrstic WanbExpressa, ki jih Peek šteje kot »In transit«. Peek namesto vas ne more stopiti v stik z WanbExpressom ali prodajalcem.

## Vprašanja o sledenju WanbExpress

### Kaj je WanbExpress (Wanb Express / WANB)?

Kitajski čezmejni prevoznik, imenovan tudi Wanb Express, WanBang Express ali WANB. V kodi Peeka se njegova skeniranja začnejo v sortirnem centru v Šendženu, pokrivajo let in carino ter se nadaljujejo s skeniranji lokalnega prevoznika v vaši državi.

### Kje lahko sledim paketu WanbExpress WNB…YQ?

Prilepite celotno 17-znakovno številko `WNB…YQ` (`WNB`, dve črki, deset števk, `YQ`) v zgornje polje ali na tracking.wanbexpress.com, ki uporablja Google reCAPTCHA in lahko prikaže tudi ime ter številko dostavnega prevoznika.

### Kaj pomeni »Customs declaration completed« pri WanbExpressu?

Da je carinska deklaracija za vaš paket opravljena — to še ni uvozno carinjenje, ki se pojavi kot `Custom clearance completed`. Peek obe vrstici prikaže kot »In transit«.

### Kdo dostavlja pakete WanbExpress v Nemčiji, Združenem kraljestvu, Italiji ali ZDA?

Lokalni prevoznik, ki ga lahko sledilnik WanbExpressa imenuje skupaj z drugo številko za sledenje. Koda Peeka kaže iMile v Nemčiji, vrstice InPosta v Združenem kraljestvu, mrežo Poste Italiane v Italiji ter lokalne tranzitne/dostavne centre v ZDA; preverite sledilnik WanbExpressa ali vprašajte prodajalca.

### Koga kontaktirati glede ustavljenega ali manjkajočega paketa WanbExpress?

Najprej kontaktirajte prodajalca ali tržnico, saj je trgovina naročila pošiljko pri WanbExpressu; za težave pri dostavi na zadnjem kilometru kontaktirajte lokalnega prevoznika, ko imate njegovo številko za sledenje.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – imena, oblika številke WNB, sledilnik, preverjanje reCAPTCHA in povezava, ki odpre en paket, besedila skeniranj in njihove faze, posredovana skeniranja iMile pri paketu v Nemčijo in vrstica za naslednjo pot, posredovani premiki ameriškega partnerja za zadnji kilometer in drugih partnerjev, posredovane vrstice InPosta pri paketu v Združeno kraljestvo in opomba o nastavitvah računa, ki ničesar ne premakne, skeniranje, ki imenuje mrežo Poste Italiane, časi z zamiki UTC, kaj prikazuje sledilnik (dostavni prevoznik, njegova številka, fotografije dostave, naslov prejemnika), kaj Peek obdrži in izpusti ter sledilne storitve, na katere se obrne
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € carine na vrsto izdelka do 150 € od 1. julija 2026, 2 € pristojbine Unije za obdelavo od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € na vrsto izdelka enako kot 3 € carine, ne glede na vrednost
:::
