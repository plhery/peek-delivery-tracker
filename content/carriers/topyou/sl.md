---
title: TopYou sledenje: številke TYZR, skeni in kdo dostavlja
description: Sledite paketu TopYou (通邮 / SZTY56) iz Kitajske: številke TYZR…YQ, pomen skenov, dostavni prevozniki (USPS, GOFO, iMile, DPD) in kontakt v Shenzhenu.
slug: topyou-sledenje-posiljki
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 ali SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, ki navaja, da je bila ustanovljena leta 2016 v Shenzhenu) je čezmejni špediter, ki vodi mednarodne linije iz Kitajske. Prilepite svoj 17-mestni tovorni list `TYZR…YQ` v polje zgoraj (ali z velikimi črkami na `track.szty56.com`), da mu sledite iz Shenzhena skozi izvoz, let, carino in predajo na zadnji kilometer, kot so USPS v ZDA, GOFO v Franciji in Italiji, iMile v Nemčiji ali DPD v Avstriji.

## Sledilna številka TopYou: kako je videti

Tovorni listi TopYou so TYZR, ena črka, deset števk in YQ, skupaj 17 znakov; nekateri imajo namesto R drugo črko. Z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, črka, deset števk in YQ: tovorni list TopYou. |
| `TYZRA000000017YQ` | Samo devet števk: ni oblika TopYou. Preverite, ali manjka števka. |
| `JXCAB0000000017YQ` | Prav tako se konča z YQ, kot tovorni listi drugih kitajskih špediterjev, a se začne z JXC: številka [Juxi Express](carrier:juxi-express). |

Presledki in male črke niso pomembni, ko številko prilepite v Peek. Lastni sledilnik TopYou, [track.szty56.com](https://track.szty56.com/), loči velike in male črke, zato številko tam vtipkajte z velikimi črkami. Če je ne najdete v podatkih naročila, glejte [kako najti sledilno številko](guide:find-tracking-number).

**Druga številka.** Zapis TopYou lahko vsebuje tudi lastno številko dostavnega prevoznika, ki jo prikaže sledilnik TopYou.

**Kopirajte številko, ne povezave.** Peek ne bere nobene povezave s sledilnika TopYou: prilepite samo številko.

## Razlaga statusov sledenja TopYou

TopYou piše svoje skene v angleščini. Po vrstnem redu, v katerem jih paket prejme:

| TopYou zapiše | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Parcel Data Received` | Trgovina je poslala podatke o paketu družbi TopYou, a TopYou paketa še nima. | »Label created« |
| `Arrived at the first mile sorting center` | Skladišče TopYou na Kitajskem ima paket: prvi sken v rokah TopYou. | »Received by carrier« |
| `Departed from the first mile sorting center` | Zapustil je to skladišče. | »In transit« |
| `Arrived at airport of the original country` | Na letališču odhoda, pred letom. | »In transit« |
| `Departed from Airport to destination country` | Let v vašo državo je poletel. | »In transit« |
| `Arrived at destination airport` | Pristal je v vaši državi. | »In transit« |
| `Departed from customs of` | Carina vaše države ga je sprostila. TopYou pusti državo za »of« prazno, Peek pa »of« izpusti. | »In transit« |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | V ZDA: USPS je po letu prevzel paket od TopYou. Ne gre za novo pošiljko. | »In transit« |

**Novejši tovorni listi.** TopYou na novejših tovornih listih nekatere iste korake ubesedi drugače:

| TopYou zapiše | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou ima paket na Kitajskem: njegov prvi sken. | »Received by carrier« |
| `Shipment arrived at a carrier facility` | Nadaljuje iz prvega skladišča TopYou. Paket ni sprejet znova. | »In transit« |
| `Shipment started the customs clearance process at origin` | Kitajsko izvozno carinjenje, rutinski korak pred letom. Carina ga ne zadržuje in ne gre za uvozno carino vaše države. | »In transit« |
| `Shipment arrived in the destination country` | Prispel je v vašo državo. | »In transit« |
| `Shipment started the customs clearance process at destination` | Ima ga uvozna carina vaše države. | »At customs« |
| `Shipment completed the customs clearance process at destination` | Ocarinjen in na poti k dostavnemu prevozniku. | »In transit« |
| `Shipment is out for delivery` | Še ni v dostavi, ne glede na besede: v Franciji in Italiji označuje predajo GOFO v njegovem prvem sortirnem centru, dni preden se voznik GOFO odpravi na pot. | »In transit« |

**Linije, ki jih dostavlja pošta.** Na liniji, ki jo dostavlja pošta vaše države, TopYou svoje skene do carine vaše države ubesedi še drugače:

| TopYou zapiše | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Accepted by carrier` | TopYou ima paket na Kitajskem: njegov prvi sken. | »Received by carrier« |
| `Inbound in sorting center` | Nekaj minut pozneje zaveden v prvem skladišču TopYou. Še se ne premika. | »Received by carrier« |
| `Outbound in sorting center` | Zapustil je to skladišče. TopYou doda `, Lastmile Number:` in številko, pod katero ga dostavlja pošta; Peek ta konec vrstice odstrani. | »In transit« |
| `Received by line-haul`, `Hand over to airline` | Prevzet za prevoz, nato izročen letalski družbi. | »In transit« |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Postanek na poti v vašo državo. | »In transit« |
| `Airline arrived at destination country`, `Arrive at destination country` | Prispel je v vašo državo. | »In transit« |
| `Export clearance success` | Kitajska izvozna carina ga je sprostila. Ni zadržan. | »In transit« |
| `Import clearance success` | Carina vaše države ga je sprostila za pošto. Pošta lahko vseeno prikaže svoje carinske skene. | »In transit« |
| `Customs Clearance Completed Successfully` | Carina vaše države ga je sprostila, nekaj minut po predaji dostavnemu prevozniku, ki zdaj ima paket. | »In transit« |

**Skeni dostavnega prevoznika.** Po predaji lahko sledilnik TopYou nadaljuje z lastnimi skeni dostavnega prevoznika: USPS pri paketu v ZDA, GOFO v Franciji in Italiji, na primer `Arrived at sorting center`, `The package left sorting center` in `Package departed from sorting center` (v enem od sortirnih centrov GOFO ali ob odhodu iz njega: »In transit«), `Arrived at GOFO Regional Destination Facility` (v regionalnem depoju GOFO: »In transit«) in `The driver is out for delivery` (voznik GOFO ga prinaša: »Out for delivery«).

V Nemčiji prihajajo skeni iMile kot ime koraka iMile, vejica in stavek iMile: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (poslan naprej iz centra iMile: »In transit«), `Delivery, Your order has arrived at 【Dortmund01】` (na postaji iMile, s katere se dostavlja: »In transit«), `Delivery, Your order has assigned delivery drvier.` (voznik je določen, vendar še ni odšel na pot; zatipk je iMilejev: »In transit«) in `Delivery, Our delivery associate is out for delivery.` (voznik iMile ga prinaša: »Out for delivery«). Vrstica, ki se začne z `Delivery`, torej ne pomeni, da je voznik že na poti. Vrstica iMile, ki ničesar ne premakne, na primer inventura, pusti status nespremenjen. Obvestilo prevzemne točke, ki se začne z `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.`, pomeni, da paket tam čaka na prevzem z vašo kodo za prevzem: »Ready for pickup«.

V Avstriji prihajajo skeni DPD v angleščini DPD: `In parcel delivery center` (v dostavnem depoju DPD: »In transit«), `In delivery` (voznik DPD ga prinaša: »Out for delivery«), `Unfortunately, consignee not present. Notification was left.` (nikogar ni bilo in DPD je pustil obvestilo: »Delivery attempted«), `Parcel was handed over to Pickup parcel shop` in `Takeover by Pickup parcel shop` (čaka vas v DPD Pickup parcelshopu: »Ready for pickup«) in `Parcel was not picked up` (ni bil pravočasno prevzet, zato ga DPD vrača pošiljatelju: »Needs attention«).

Ko minesta dva dneva brez novega skena, TopYou v svojem imenu zapiše `Parcel in transit` (»In transit«): to je obvestilo TopYou, ne nov sken, in še ni znak, da vam voznik že prinaša paket.

## Kdo dostavlja pakete TopYou

**Združene države.** USPS prevzame paket z linije TopYou po letu in sledilnik TopYou lahko nadaljuje z njegovimi skeni. Druga številka v zapisu TopYou je takrat tista, po kateri mu sledi [USPS](carrier:usps).

**Francija in Italija.** Dostavlja lahko GOFO: [GOFO France](carrier:gofo-fr) ali [GOFO Italy](carrier:gofo-it). Sledilnik TopYou predajo prikaže kot `Shipment is out for delivery`, nato sledijo skeni GOFO.

**Nemčija.** Dostavlja lahko [iMile](carrier:imile), sledilnik TopYou pa nato nadaljuje s skeni iMile.

**Avstrija.** Dostavlja lahko [DPD Austria](carrier:dpd-at), sledilnik TopYou pa nato nadaljuje s skeni DPD.

**Drugje.** Zapis TopYou lahko navede številko dostavnega prevoznika, ne pa njegovega imena, in tudi ime linije TopYou, po kateri potuje vaš paket, tega ne razkrije: linija lahko nosi ime drugega prevoznika. Na liniji, ki jo dostavlja pošta, številka pošte zaključuje tudi vrstico `Outbound in sorting center`, za `Lastmile Number:`. Zato vprašajte prodajalca, katero podjetje dostavlja vaše naročilo.

## Paket TopYou ne prispe ali sledenje stoji

**Obstal na `Shipment started the customs clearance process at destination`.** Paket ima carina vaše države. Če od vas zahtevajo uvozne dajatve, ki v EU zdaj vključujejo pristojbino za obdelavo 2 € na vrsto izdelka (velja od 1. novembra 2026), glejte [paketi, zadržani na carini](guide:customs); če tam ostane več dni, obvestite prodajalca. Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Nič po `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` ali `Import clearance success`.** Paket bi moral imeti dostavni prevoznik. Poiščite njegovo številko na sledilniku TopYou ali vprašajte prodajalca, kateri prevoznik dostavlja in pod katero številko. Ozadje v [sledenje paketu iz Kitajske](guide:tracking-from-china).

**Ni najdeno ali še ni skenov.** Sledilnik TopYou odgovori 查询不到 (ni najdeno) za številko, ki je ne pozna, in lahko odgovori 暂无轨迹信息 (še ni podatkov sledenja) pred prvim skenom. Peek tedaj prikaže »Waiting for TopYou« in preverja naprej; če TopYou številke ne pozna niti dva dni pozneje in zanjo ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. Peek iz odgovora TopYou razbere, kdaj TopYou pošiljko navaja, vendar je še ni skeniral. Takrat TopYou številko pozna: Peek preverja naprej in prikazuje »Waiting for TopYou« brez prošnje za preverjanje številke. Če TopYou en dan ali več prikazuje le `Parcel Data Received`, Peek sporoči »The sender hasn’t handed it to TopYou yet.« Vprašajte trgovino, kdaj ga bo poslala. Preverite številko znak za znakom po sporočilu prodajalca; če po nekaj dneh ni ničesar, vprašajte prodajalca, ali je bil paket res poslan.

**Dostavljeno, a nič ni prišlo.** Pri ameriškem paketu, ki ga dostavlja USPS: vprašajte na svoji pošti, nato obvestite prodajalca. Več v [dostavljeno, a ne prejeto](guide:delivered-not-received).

**Izgubljeno ali vrnjeno.** Prodajalec je paket naročil pri TopYou, zato za vračilo kupnine ali nov paket zaprosite prodajalca ali tržnico. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka TopYou in podpora strankam

Po podatkih z dne 23. decembra 2026 spletna stran TopYou, [szty56.com](https://www.szty56.com/), navaja telefonsko številko v Shenzhenu, +86 755 8181 9898 (0755-81819898 znotraj Kitajske), telefonsko linijo za informacije +86 180 2584 4454, e-pošto `2543370662@qq.com` in delovni čas od 9.00 do 18.00 ob delavnikih, brez časovnega pasu. Ne navaja nobene službe za prejemnike: njegove stranke so trgovine, ki pošiljajo z njim. Prodajalec je naročil paket pri TopYou in je pravi naslov za vprašanja o naročilu, tržnica pa, če prodajalec ne odgovori.

## Sledenje paketu TopYou s Peekom

[Peek](/) prepozna številko TopYou po njeni obliki: TYZR, črka, deset števk in YQ, ki je ne uporablja noben drug prevoznik v njegovem katalogu. Z drugo črko namesto R je oblika le šibko ujemanje: Peek prikaže »Checking tracking services…« in vpraša sledilnik TopYou, ali številko pozna. Peek vpraša sledilnik TopYou samo za številke teh dveh oblik. Če imate le številko dostavnega prevoznika, prilepite to: Peek spremlja več kot 5.500 prevoznikov.

Peek bere lastni sledilnik TopYou in prikazuje status, vsak sken z besedami TopYou ali prevoznika, ki ga prenaša, ciljno državo in težo iz zapisa TopYou. Kraj, ki je samo država, se iz lastnih skenov TopYou izpusti, tako da sken na letališču na Kitajskem ni videti, kot da je v vaši državi. Ko zapis TopYou označi paket kot dostavljen ali vrnjen, Peek prikaže »Delivered« ali »Returned to sender«, tudi če besede zadnjega skena tega ne povedo. Lastni skeni TopYou so po pekinškem času. Za skene dostavnega prevoznika, ki jih prenaša, sledilnik TopYou ne navede vedno pravega časovnega pasu, zato Peek sam določi njihov čas; vse prikaže v časovnem pasu vaše naprave. Pričakovanega datuma dostave ni: TopYou ga ne poda.

Ko zapis TopYou vsebuje številko dostavnega prevoznika, jo Peek preizkusi pri pošti vaše države, če gre za veljavno mednarodno številko poštne pošiljke (dve črki, devet števk s pravilno kontrolno števko, dve črki), ali sicer pri tistem enem prevozniku, kateremu oblika zanesljivo pripada, če Peek bere lastni sledilnik tega prevoznika. Takoj ko ta prevoznik pokaže sken, vsaj tako svež kot zadnji sken TopYou, Peek sledi paketu tam in prikazuje obe številki, s skeni TopYou ohranjenimi v zgodovini. Številke, ki je Peek ne more pripisati enemu samemu prevozniku, na primer samo 20 števk, ki jih uporabljajo USPS in drugi, ne preizkuša: Peek ostane pri sledilniku TopYou, ki lahko prikazuje tudi skene dostavnega prevoznika.

Peek preverja do vsakih 10 minut, dokler imate paket odprt, ali na dan dostave z vključenimi obvestili (sicer vsako uro), ter vsako uro, ko TopYou utihne: po 12 urah brez novega skena, dokler paket še prikazuje »Label created« ali »Received by carrier«, ali po dveh dneh na kateremkoli drugem koraku, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko gre paket v dostavo, preverja do vsaki 2 minuti: na ta dan, od 6. ure po lokalnem času, dokler odgovarja lastni sledilnik TopYou. Prek sledilnih storitev preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan, ko gre paket v dostavo, dokler imate paket odprt ali vključena obvestila. Ko dostavo prevzame drug prevoznik, Peek sledi ritmu prevoznika, ki paket dostavlja. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko o vsakem skenu, samo pomembnih korakih ali »Delivery only«. »Important steps« (dostava, prevzem, carina, neuspeli poskusi in vračila) vas obvesti o carini vaše države (`Shipment started the customs clearance process at destination`), o vrstici GOFO `The driver is out for delivery` in vrstici iMile `Delivery, Our delivery associate is out for delivery.` ter o dostavi, ne pa o izvoznem carinjenju na Kitajskem, letu, sprostitvi s carine ali `Shipment is out for delivery`. Peek ne more namesto vas stopiti v stik s TopYou ali prodajalcem.

## Vprašanja o sledenju TopYou

### Kaj je TopYou (通邮 / SZTY56)?

To je 深圳市通邮物流科技（集团）股份有限公司, imenovana tudi 通邮集团, Tongyou ali SZTY56, čezmejni špediter iz Shenzhena na Kitajskem. Navaja, da je bila ustanovljena leta 2016, da ima podružnice in sortirne centre v Shenzhenu, Guangzhouju, Šanghaju in drugih kitajskih mestih ter da obdela več kot 800.000 naročil na dan.

### Kako je videti sledilna številka TopYou in zakaj ni najdena?

Tovorni listi TopYou imajo 17 znakov: `TYZR` (ali `TYZ` in druga črka), eno črko, deset števk in `YQ`. Sledilnik TopYou na track.szty56.com razlikuje velike in male črke ter odgovori 查询不到, kadar je neznana, ali 暂无轨迹信息 pred prvim skenom.

### Zakaj TopYou prikazuje mojo državo, preden moj paket zapusti Kitajsko?

Ker sledilnik TopYou zapiše ciljno državo ob svoje lastne skene, celo na odhodnem letališču. Ravnajte se po besedilu: `Arrived at airport of the original country` pomeni, da paket še čaka na svoj let.

### Kdo dostavlja pakete TopYou v ZDA, Evropi in drugje?

V Združenih državah po letu prevzame USPS. V Franciji in Italiji je to lahko GOFO, v Nemčiji iMile in v Avstriji DPD. Drugje lahko zapis TopYou prikaže drugo sledilno številko brez navedbe prevoznika: vprašajte prodajalca, katero podjetje dostavlja.

### Kako stopim v stik s TopYou glede zapoznelega ali izgubljenega paketa?

Najprej vprašajte prodajalca ali tržnico, saj je pošiljko pri TopYou naročila trgovina. Spletna stran TopYou szty56.com navaja telefonsko številko v Shenzhenu (+86 755 8181 9898, delavniki 9.00–18.00), ne pa podpore za prejemnike.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefon, delovni čas
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – ustanovljeno 2016, podružnice, naročila na dan, storitve
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – sledilnik TopYou
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – pristojbina Unije za obdelavo 2 € od 1. novembra 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € na vrsto izdelka, prodanega na daljavo, ne glede na vrednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ime podjetja in druga imena, oblika številke TYZR, velike črke na sledilniku TopYou, nobene povezave, ki bi jo bral Peek, besedila skenov in njihove faze, ciljna država ob lastnih skenih TopYou, pekinški čas in ure prenesenih skenov, prevzem USPS v ZDA, GOFO v Franciji in Italiji, iMile v Nemčiji in DPD v Avstriji, preneseni skeni dostavnega prevoznika in obvestilo prevzemne točke, druga številka, številka Lastmile na poštni liniji in ime linije, neznane številke in številke brez skenov, podatki o paketu pred prevzemom TopYou, kaj Peek prikaže in kako preda paket
:::
