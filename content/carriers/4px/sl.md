---
title: 4PX sledenje: številke, statusi in kontakt
description: Sledite paketu 4PX iz Kitajske: kako je videti številka 4PX, kaj pomeni vsak status, kdo dostavi zadnjo miljo in koga vprašati, ko sledenje obstane.
slug: 4px-sledenje-posiljki
published: 2026-12-03
updated: 2026-12-03
---

4PX (递四方速递, 4PX Express Co., Ltd.) je čezmejna logistična družba s sedežem v Šenženu na Kitajskem, ki pošilja pakete v tujino za spletne prodajalce in jih za zadnjo miljo preda prevozniku v vaši državi. Številki sledite na lastni strani družbe 4PX, [track.4px.com](https://track.4px.com/), ali v zgornjem polju. Številko dobite v trgovini ali na tržnici, kjer ste kupovali, v podatkih o pošiljanju vašega naročila.

## Številka za sledenje 4PX: kako je videti

4PX ne objavlja vzorčne številke; njena stran sprejme od 5 do 50 črk in števk. Pogoste oblike z izmišljenimi števkami:

| Številka | Čigava je |
| --- | --- |
| `4PX1234567890128CN` | 4PX, nato 13 števk, nato CN: lastna številka 4PX. |
| `LP1234567890123CN` | LP, 13 števk in CN: verjetno 4PX. |
| `LP12345678901234` | LP in 14 števk, brez CN: [Cainiao](carrier:cainiao), logistična referenca AliExpressa. |
| `RR000000005GB` | [Mednarodna poštna številka za sledenje](guide:tracking-number-formats), ki se konča s kodo države: pošta te države, tukaj Royal Mail. |
| `YT1234567890123456` | Ne 4PX, ampak [YunExpress](carrier:yunexpress). |

Peek sprejme tudi male črke in presledke. Stran z rezultati 4PX lahko prikaže dve številki: »4PX Order No.« in »Tracking No.«, ki pripada prevozniku, ki dostavlja v vaši državi. Trgovina vam lahko posreduje to lokalno številko namesto številke 4PX; stran 4PX odgovori tudi na del njih.

## Razlaga statusov sledenja 4PX

Vrstice skeniranja 4PX so običajno v angleščini, stran pa jih lahko prevede v poenostavljeno kitajščino ali prikaže izvirno besedilo. Vrstice, ki jih ljudje vidijo, v vrstnem redu, v katerem jih sreča paket:

| 4PX zapiše | Kaj to pomeni za vas |
| --- | --- |
| `Parcel information received` | Prodajalec je ustvaril pošiljko. 4PX paketa še nima. |
| `4px received shipment.` | 4PX ima paket v svojem skladišču. |
| `Shipment arrived at facility and measured.` | Izmerjen v obratu družbe 4PX. |
| `Hand over to airline.` | Predan letalskemu prevozniku za let v tujino. |
| `Arrival to the destination airport` | Pristal je v vaši državi. |
| `Customs clearance agent received the shipment in destnation country.` | Na carini v vaši državi (zatipk je pri samem 4PX). |
| `Released from customs: customs cleared.` | Carinjenje je končano; paket gre naprej. |
| `In transit, it's progressing through post network` | Ima ga lokalni prevoznik. |
| `Out for delivery` | Pri dostavljavcu, na poti k vam. |
| `Delivery attempt unsuccessful` | Dostavljavec ga ni mogel dostaviti. |
| `Delivered, in/at mailbox` | Dostavljeno v vaš nabiralnik. |

`Shipping information received`, `Waybill generated`, `Shipping label created` in `Advance notice - package information received.` pomenijo isto kot prva vrstica. `Shipping label created, usps awaiting item` pomeni, da obstaja nalepka USPS in USPS paketa še ni skeniral; zaključek »usps awaiting item« se lahko pojavi tudi za poznejšimi vrsticami.

Poleg skeniranj 4PX vsak paket uvrsti pod eno zbirno oznako. `receive forecast` je predhodna najava: 4PX ima naročilo, ne pa še paketa. `In Transit` zajema vse od skladišča do zadnje milje. `Arrived for Pickup` pomeni, da paket čaka na prevzemnem mestu. `Exception` zajema nedosegljivega prejemnika, napačen naslov, zavrnitev, poškodbo, izgubo, pravočasno neprevzet paket, zamudo, neuspešen prvi poskus ali carinske težave. `Suspected return` pomeni, da ga lahko dostavni prevoznik pošlje nazaj. `Trajectory stalled` pomeni 15 dni brez posodobitve, `No Data Found` pa pomeni, da 4PX pod to številko ne najde ničesar: morda je narobe natipkana ali še nima posodobitev.

## Dostava 4PX, prevzem in neuspešna dostava

4PX sama ne dostavlja do vaših vrat. Njena stran pravi, da se paket »predaja dostavnemu podjetju v ciljni državi«, na primer [Royal Mail](carrier:royal-mail) v Združenem kraljestvu ali [USPS](carrier:usps) v ZDA. Ko se to zgodi, polje »Terminal Service Provider« na strani z rezultati prikaže kontaktne podatke in spletno stran tega podjetja.

Poskusi dostave, obvestila, prestavljanje termina in rok hrambe so pravila tega prevoznika, ne 4PX: 4PX jih ne objavlja. Njena opomba ob `Arrived for Pickup` vas prosi, da paket prevzamete »čim prej, da se izognete vrnitvi s strani ponudnika storitev«. Po `Delivery attempt unsuccessful` uporabite »Tracking No.« in kontakt v tem polju, da pri lokalnem prevozniku povprašate o novi dostavi ali prevzemu.

## Paket 4PX se ne posodablja, je izgubljen ali vrnjen

**Še brez sledenja.** Stran 4PX navaja: »Trenutno ni nobene sledi za vaš paket. Prosimo, potrpežljivo počakajte ali kontaktirajte prodajalca za preverjanje statusa dostave.« `No Data Found` lahko pomeni tudi narobe vneseno številko.

**Zastoj več dni.** Po 15 dneh brez skeniranja 4PX paket uvrsti pod `Trajectory stalled` in zapiše, da je morda izgubljen ali zamuja, oziroma da prevoznik ni vnesel svojih skeniranj. Najprej preverite lastno sledenje lokalnega prevoznika s številko »Tracking No.«. Več v vodniku [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Dostavljeno, vendar ga ni.** Opomba 4PX pod `Successful delivery` vas prosi, da za potrditev kontaktirate podporo strankam. Začnite pri lokalnem prevozniku, ki je opravil dostavo: glejte [dostavljeno, vendar neprejeto](guide:delivered-not-received).

**Vrnjeno ali izgubljeno.** 4PX ne objavlja reklamacijskega postopka ali roka za prejemnike, na svojih straneh pa vračila in reklamacije opisuje kot storitve za prodajalce. Pogodbo s 4PX ima trgovina ali tržnica, zato tam zaprosite za vračilo kupnine ali nov paket, lokalnega prevoznika pa povprašajte o vsem, kar se je zgodilo ob dostavi.

## Podpora strankam in kontaktna številka 4PX

Po podatkih z 11. oktobra 2026 spletna stran za sledenje 4PX navaja en kontakt za vse pod Help, Contact Us:

- **Telefon**: 0755-23508000, številka v Šenženu na Kitajskem (+86 755 2350 8000 iz tujine). Delovni čas in jeziki niso navedeni.
- **E-pošta**: track@4px.com.
- **Naslov**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX ne navaja kontakta za prejemnike za Združeno kraljestvo, Irsko, ZDA ali katero koli drugo državo. Za vse v zvezi z naročilom je trgovina hitrejša; za končno dostavo uporabite lokalnega prevoznika v polju »Terminal Service Provider«.

## Sledite paketu 4PX s Peek

[Peek](/) takoj prepozna številko `4PX…CN`. Pri številki LP, ki se konča s CN, aplikacija prikaže »Checking tracking services…« in nato »4PX has this parcel.«, ko jo 4PX pozna; če je ne, izberite prevoznika z gumbom »Change«. Povezava s track.4px.com s `#/result/0/` in številko se bere kot 4PX ne glede na to, katero številko vsebuje, zato deluje tudi za lokalno »Tracking No.«. Naročila iz več paketov gredo prek univerzalnih sledilnih storitev.

Bere 4PX v angleščini in prikaže status, zgodovino z mestom vsakega skeniranja na zemljevidu, čas dostave, ciljno državo ter lokalnega prevoznika z njegovo številko, kadar je ta prevoznik na Peekovem seznamu (na primer USPS). Takrat je mogoče paket spremljati tam, takoj ko pokaže novejši napredek. `Out for delivery`, `Delivery attempt unsuccessful` in vrstica, v kateri piše samo `In transit`, se prikažejo z lastnimi besedami Peeka; druge vrstice tako, kot jih napiše 4PX. 4PX ne daje pričakovanega datuma dostave ali teže.

Časi skeniranj se berejo v časovnih pasovih 4PX — skeniranje brez časovnega pasu po lokalni uri tistega kraja — in prikažejo v časovnem pasu vaše naprave. Dokler imate paket odprt ali na dan dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut, od 6:00 po lokalnem času na dan, ko je paket v dostavi, pa do vsaki 2 minuti, dokler se odziva lastni sledilnik 4PX; sicer vsako uro. Prek sledilnih storitev preverja vsako uro, po mirnem dnevu vsake 3 ure in na dan dostave pod istim pogojem do vsakih 15 minut. Ko dostavo prevzame drug prevoznik, Peek sledi tempu dostavnega prevoznika. Obvešča vas lahko o vsakem skeniranju, le pomembnih korakih ali z možnostjo »Delivery only«. Po dveh dneh brez novosti (12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Namesto vas ne more kontaktirati 4PX ali trgovine.

## Vprašanja o sledenju 4PX

### Kje ima sedež 4PX?

V Šenženu na Kitajskem: njena stran za sledenje navaja 4PX Express Co., Ltd. v BaoAn District, ShenZhen. 4PX navaja, da je bila ustanovljena leta 2004.

### Ali je 4PX zanesljiv?

Da, 4PX je uveljavljena kitajska logistična družba, ki upravlja lastno globalno stran za sledenje in skupaj s Cainiaom logistični park v Dongguanu. Če stran prikaže `No Data Found`, 4PX pravi, da je številka morda napačna ali še ni posodobljena: preverite jo in nato vprašajte trgovino.

### Kaj pomeni »Parcel information received« pri paketu 4PX?

Prodajalec je ustvaril pošiljko in poslal njene podatke, vendar 4PX paketa še ni prejel. Naslednji korak, kot je `4px received shipment.`, sledi, ko paket prispe v skladišče 4PX.

### Kako dolgo traja pošiljanje s 4PX?

4PX ne objavlja dostavnih časov za prejemnike, zato velja ocena, ki jo trgovina ali tržnica prikaže za vaše naročilo. Če se 15 dni nič ne premakne, 4PX paket obravnava kot obstal.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – pravila številk, zbirne oznake, prevod, polje Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – pojasnila oznak, predaja lokalnemu prevozniku, sporočilo brez sledi
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-pošta, naslov
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamacije
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – družba in storitve za prodajalce
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – vračila kot storitev za prodajalce
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – ustanovljeno 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – logistični park Cainiao in 4PX
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj prikazuje Peek
:::
