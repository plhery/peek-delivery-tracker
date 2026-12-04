---
title: Shouwu sledenje: številke SWECN…YQ, statusi in dostava
description: Sledite paketu Shouwu International (守务国际) iz Kitajske: kako je videti številka SWECN…YQ, kaj pomenijo statusi in kdo opravi dostavo.
slug: shouwu-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, tudi SWE) je logistično podjetje iz Šanghaja, ki pošilja pakete za spletne prodajalce na Kitajskem v Evropo in Združene države, kjer jih dostavi lokalna pošta ali kurir. Če je trgovina vaše naročilo poslala s Shouwu, se številka začne s SWECN in konča z YQ: prilepite jo v zgornje polje ali v sledilnik Shouwu na [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Trgovina vam da številko skupaj s podatki o odpremi naročila.

## Številka za sledenje Shouwu: kako je videti

Tovorni listi Shouwu so sestavljeni iz SWECN, dvanajstih števk in YQ, skupaj 19 znakov. Z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, dvanajst števk in YQ: tovorni list Shouwu. |
| `SWECN48291057364YQ` | Samo enajst števk: ni oblika Shouwu. Preverite, ali manjka števka. |
| `JSEAA4829105736YQ` | Prav tako se konča na YQ, vendar se začne z JSE: številka [JS Express](carrier:js-express). |

Tudi drugi kitajski špediterji zaključujejo svoje tovorne liste z YQ, z lastnimi uvodnimi črkami in v katalogu Peeka večinoma z desetimi števkami. SWECN in dvanajst števk označujeta Shouwu. Presledki, vezaji in male črke v Peeku niso pomembni.

**Kje jo najdete.** Če je ni v e-pošti o odpremi iz trgovine ali na strani naročila, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

**Namesto nje lahko dobite številko kurirja.** Shouwu dovoli prodajalcu izbrati, katero številko posreduje: lastno številko Shouwu, ki paket spremlja od začetka do konca, ali številko kurirja, ki dostavlja v vaši državi. Paket Shouwu lahko tako prispe k vam pod številko [Royal Mail](carrier:royal-mail), Yodel ali [Evri](carrier:evri) v Združenem kraljestvu oziroma pod številko [USPS](carrier:usps) v ZDA. Vseeno jo prilepite: Peek spremlja več kot 4.500 prevoznikov.

**Povezava za sledenje.** Gumb »Copy Link« pri Shouwu ustvari povezavo do sledilnika z `?q=` in številko. Odpre ta paket, celotno povezavo pa lahko prilepite v Peek. Sledilnik Shouwu sprejme do 40 številk hkrati, po eno na vrstico.

## Razlaga statusov sledenja Shouwu

Sledilnik Shouwu je v angleščini pod kitajskim naslovom. Za vsak paket poda status in ciljno državo, nato pa uro in besedilo vsakega skena, ne pa kraja.

| Status Shouwu | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Not Found` | Shouwu pod to številko še nima ničesar: »We seem can't identify the number.« | »Waiting for Shouwu International« |
| `Preparing` | Shouwu ga pojasnjuje kot paket, oddan v njegovo skladišče na Kitajskem oziroma tam stehtan in zapečaten. Lahko se prikaže pred prvim skenom. | »Label created«, nato »Received by carrier« po prevzemu partnerja ali skenu v skladišču |
| `In Transit` | Vse od predaje prevozniku do carine in poti znotraj vaše države. | »In transit« ali fazo najnovejšega skena, na primer »At customs«; »Label created«, dokler obstajajo le podatki naročila in `Carrier received the shipment` |
| `Undelivered` | Poskus dostave ni uspel. | »Delivery attempted«, ali »Ready for pickup« oziroma »Returned to sender«, če tako pove najnovejši sken |
| `Delivered` | Dostavljeno naslovniku. | »Delivered« |

Shouwu svoje statuse opisuje kot »auto-judged by the system« in »only for information reference use«. Več povedo skeni:

| Shouwu pravi | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Prodajalec je rezerviral pošiljko. Shouwu je še nima. | »Label created« |
| `Carrier received the shipment` | Shouwu to zapiše dve uri po podatkih naročila, dni pred prvim skenom v skladišču: paketa še nima nihče. | »Label created« |
| `Picked up by Shipping Partner` | Prevozni partner Shouwu je prevzel paket pri prodajalcu: prvi sken po podatkih naročila. | »Received by carrier« |
| `Arrival processing center` | Skladišče Shouwu na Kitajskem je sprejelo paket. | »Received by carrier« |
| `Package processing completed` | Skladišče je z njim končalo pred letom. | »Received by carrier« |
| `Shipment started the customs clearance process at origin` | Začelo se je izvozno carinjenje na Kitajskem, običajen korak pred letom. Carina paketa ne zadržuje. | »In transit« |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Poslano iz pretovornega skladišča na letališče, kjer poteka kitajsko izvozno carinjenje: ne gre za carino vaše države. | »In transit« |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Kitajska ga je sprostila za izvoz; nič ni zadržano. | »In transit« |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Na odhodnem letališču po izvoznem carinjenju, naklada se na let. | »In transit« |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Na letališču v Šanghaju, nato odletelo iz Kitajske. | »In transit« |
| `The ship has already set sail` | Na morski liniji: ladja je izplula iz Kitajske po izvoznem carinjenju in pred prihodom v tuje pristanišče. | »In transit« |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Pristalo v vaši državi. | »In transit« |
| `NOA received` | Agent v vaši državi je prejel obvestilo letalske družbe o prihodu; sledi carina. | »In transit« |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Carina vaše države ga carini. | »At customs« |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Carina vaše države ga je sprostila. | »In transit« |
| `Scheduled For Delivery` | Vrstica Shouwu po uvoznem carinjenju, dni pred depojem in dostavnim krogom kurirja: dostava je načrtovana, ne v teku. | »In transit« |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Predano kurirju, ki dostavlja v vaši državi, ne dostavljeno vam (»deliverey« je črkovanje Shouwu). | »In transit« |
| `Your consignment has been picked up` | Kurir ga je po carini prevzel iz tujega skladišča Shouwu: ne gre za prevzem pri prodajalcu (ta je `Picked up by Shipping Partner` na začetku) niti za vaš prevzem. | »In transit« |
| `Picked up` | V ZDA je FedEx prevzel paket iz skladišča Shouwu po uvoznem carinjenju (vrstica navaja kraj in poštno številko). Ne gre za prevzem pri prodajalcu (`Picked up by Shipping Partner`) niti za vaš prevzem. | »In transit« |
| `Arrived at FedEx location`, `Departed FedEx location` | Lastni skeni FedExa v njegovih objektih v ZDA po prevzemu paketa iz skladišča Shouwu. | »In transit« |
| `The shipment has been processed in the destination parcel center` | DHL ga je sortiral v paketnem centru, ki pokriva vaš naslov, pred dostavnim krogom. | »In transit« |
| `Mis routed` | Kurir, ki dostavlja v Nemčiji, je paket poslal v napačen objekt in ga preusmerja naprej: zamuda, ne ustavitev. Dostavni krog lahko pride še isti dan. | »In transit« |
| `Out for delivery` | Na dostavnem krogu lokalnega kurirja. | »Out for delivery« |
| `Abnormal delivery` | Krog ni dostavil. Razlog kurirja sledi kot ločen sken v lomljenih oklepajih, na primer `<Incorrect address.>`. | »Delivery attempted« |
| `The recipient is unknown` | Dostavni krog DHL v Nemčiji na naslovu ni našel takšnega prejemnika; paket gre nazaj. | »Delivery attempted« |
| `Shipment will be returned to origin-Bad address` | DHL pošilja paket nazaj, ker ni mogel najti naslova: je na poti nazaj, še ne pri pošiljatelju. Vprašajte prodajalca. | »Needs attention« |
| `Delivered by post man`, `This parcel has been delivered` | Lokalna pošta ali kurir ga je dostavil. | »Delivered«, ko status Shouwu pokaže `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL ga je iz svojega paketnega centra dostavil neposredno na poslovni naslov. Če je DHL paket poslal nazaj, ista vrstica pomeni, da je vračilo prispelo k pošiljatelju. | »Delivered«, ali »Returned to sender« po vračilu |

Kadar v Italiji dostavlja iMile, zgodovina Shouwu prenaša vrstice iMile s centrom v oklepajih 【】 (pri vas je lahko naveden drug center kot Milan center ali ROM 10):

| Shouwu pravi | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `【Milan center】Received.` | Center iMile je prejel paket. | »In transit« |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Odposlano na dostavno postajo iMile, nato prispelo tja. | »In transit« |
| `【ROM 10】Shipment out for delivery.` | Na dostavnem krogu iMile. | »Out for delivery« |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Voznik vas ni našel doma in paket je nazaj na dostavni postaji. | »Delivery attempted« |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Po dveh neuspelih krogih ga postaja pošlje nazaj v center iMile. | »In transit« |
| `Back to Sender for reason: wrong recipient address or address related problem` | Po neuspelih krogih iMile paket pošlje nazaj, tukaj zaradi naslova (za dvopičjem je lahko drug razlog): je na poti nazaj, še ne pri pošiljatelju. Vprašajte prodajalca. | »Needs attention« |
| `【Milan Transit Center】Order Closed.` | iMile zapre naročilo za dostavo brez dostave; vprašajte prodajalca. | »Needs attention« |

**Kadar dostavlja DPD.** Na liniji, ki jo dostavlja [DPD](carrier:dpd-de), zgodovina Shouwu nadaljuje z besedili DPD, od katerih se vsako konča s piko: `In transit.`, nato `At parcel delivery centre.`, dostavni depo DPD pred krogom in spet po zgrešenem poskusu (»In transit«), ter `Out for delivery.` (»Out for delivery«). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` je krog, ki je spodletel zaradi napačnega naslova: paket se vrne v depo DPD, ne k pošiljatelju (»Delivery attempted«).

**Vrstice v kitajščini.** Nekateri paketi dobijo tudi vrstice, ki jih Shouwu zapiše v kitajščini in jih Peek prikaže, kot so zapisane. `货物电子信息已经收到` (elektronski podatki o blagu prejeti) pride s podatki naročila: »Label created«. Nato vse »In transit«: `申报过港中` za kodo pošiljke (serija je prijavljena za pot v Hongkong), `已到港，安排航班中` (v odhodnem pristanišču, čaka na let), `预计23号的航班` (rezerviran let, tu za 23.; s `二程` spredaj za drugi odsek), `航班已飞` in `二程航班已飞` (let ali let drugega odseka je vzletel) ter `已落地` (pristalo). `已落地，清关提货中` (pristalo, v carinjenju in prevzemu od letalske družbe) je »At customs«; `清关完成` (ocarinjeno) in `已交仓扫描` (skenirano v depoju dostavnega kurirja) sta spet »In transit«.

**Časi zamaknjeni za ure.** Sistem Shouwu beleži lokalni čas vsakega skena, kot da bi šlo za pekinški čas, tudi pri skenih v tujini, sledilnik pa to pretvori v vaš časovni pas. Tako je sken v Združenem kraljestvu ali ZDA videti ure prezgodaj, let pa ure krajši. Ravnajte se po vrstnem redu vrstic. Peek določi uro vsakega skena iz njegovega kraja ali odseka poti ter jih prikaže v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in njegovim imenom.

## Kdo dostavlja pakete Shouwu

Shouwu pravi, da sodeluje neposredno z USPS, Royal Mail, La Poste, DHL, DPD in Hermes. Njegove strani linij v kitajščini imenujejo kurirje po državah:

- **Združeno kraljestvo.** Britanske linije pokrivajo celotno Združeno kraljestvo. Kurirji zadnje milje so Royal Mail, Yodel in Evri (tam zapisano ERVI); linija za blago z baterijami gre večinoma prek Royal Mail.
- **Združene države.** Ameriške linije pokrivajo vso državo, dostavlja večinoma USPS; v zgodovinah, ki jih je Peek prebral, tam dostavlja tudi [FedEx](carrier:fedex).
- **Evropska unija.** Shouwu ima tudi linije za Nemčijo, kjer glede na linijo večinoma dostavljajo [DHL](carrier:dhl), [Hermes](carrier:hermes-de) ali [DPD](carrier:dpd-de), Francijo (večinoma [Colissimo](carrier:la-poste)), Nizozemsko (večinoma DHL), Švedsko (večinoma [Early Bird](carrier:early-bird)) in Italijo (ekonomična linija 10 do 12 delovnih dni, dostavljata UniUni in [Poste Italiane](carrier:poste-italiane); v zgodovinah, ki jih je Peek prebral, tam dostavlja tudi [iMile](carrier:imile) z zgornjimi vrsticami). Tudi tu lahko prodajalec posreduje številko kurirja.
- **Irska, Kanada in Avstralija.** Shouwu zanje ne navaja linije in ne imenuje kurirja. Vprašajte prodajalca, kdo dostavlja.

Sledilnik Shouwu ne daje imena ali številke kurirja onkraj tega, kar morebiti pove besedilo skena.

**Zamujene dostave.** Poskusi, obvestila in prevzemna mesta sledijo pravilom kurirja. Pod `Undelivered` sledilnik Shouwu naroča, da takoj stopite v stik s prevoznikom za novo dostavo ali prevzamete paket pred rokom prevoznika, sicer »might be returned to the sender«. Kitajski pogoji linij Shouwu za Združeno kraljestvo in ZDA navajajo, da se nedostavljiv paket ne vrne na Kitajsko in se privzeto uniči. Kakor koli že, na obvestilo se odzovite hitro. Glejte [zamujena dostava](guide:missed-delivery) in [neprevzeti paketi](guide:uncollected-parcel).

## Paket Shouwu ne prispe ali sledenje stoji

**`Not Found`.** Shouwu navaja štiri razloge: paketa še ni prevzel, še ga ni skeniral, številka je napačna ali pa je bil paket poslan tako dolgo nazaj, da je sledenje izginilo. Obdelava po njegovih besedah običajno traja nekaj dni. Peek prikazuje »Waiting for Shouwu International« in še naprej preverja. Če Shouwu številke ne pozna niti po dveh dneh in nanjo ne odgovori nobena druga storitev, Peek prikaže »After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.« Preverite številko znak za znakom; če po nekaj dneh ni ničesar, vprašajte prodajalca.

**Obstalo na `Preparing`, `Shipment information received` ali `Carrier received the shipment`.** Shouwu paketa še nima ali ga še ni odposlal iz skladišča. Vprašajte prodajalca, kdaj je bil oddan.

**Obstalo na carini.** Po `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` ali `已落地，清关提货中` čaka na carino vaše države. Na linijah v EU je blago, kupljeno prek spleta zunaj EU, zdaj obdavčeno s carino €3 na vrsto izdelka za pakete v vrednosti do €150 (od 1. julija 2026) in manipulativno pristojbino EU €2 na vrsto izdelka ne glede na vrednost (od 1. novembra 2026); strani linij Shouwu ne navajajo, kdo ju plača. Če od vas zahtevajo uvozne dajatve, glejte [paketi na carini](guide:customs).

**Nič po `Delivery to local courier`.** Paket ima kurir, vendar sledilnik Shouwu ne navede številke kurirja. Prosite prodajalca za številko kurirja in jo prilepite v Peek. Več v [zakaj se sledenje ne posodablja več](guide:tracking-not-updating) in [sledenje paketu iz Kitajske](guide:tracking-from-china).

**Dostavljeno, vendar ni prišlo nič.** Pogoji linij Shouwu pravijo, da kadar stran kurirja kaže dostavo, ki ni nikoli prispela, Shouwu pomaga pri preverjanju, a ne plača ničesar. Zato najprej vprašajte kurirja, nato prodajalca. V ZDA USPS sprejema iskanje Missing Mail od pošiljatelja ali prejemnika po 7 dneh od odpreme. Glejte [dostavljeno, a ne prejeto](guide:delivered-not-received).

**Izgubljeno ali poškodovano.** Stranka Shouwu je prodajalec in po pogojih linij Shouwu mora vložiti zahtevek v 30 dneh od dneva, ko je Shouwu poslal paket. Za paket brez skena dostave po sprejemu v skladišče Shouwu plača Shouwu prijavljeno vrednost plus poštnino, največ 200 juanov na pošiljko, in nič za škodo med prevozom. Zato prosite trgovino ali tržnico za vračilo kupnine ali nov paket in ne čakajte. Glejte [izgubljeni paketi](guide:lost-parcel).

## Kontaktna številka in podpora strankam Shouwu

Kot je bilo prebrano 30. oktobra 2026, je spletna stran Shouwu, www.sedel.com, v kitajščini in namenjena prodajalcem, ki rezervirajo pošiljke. Navaja mobilne številke sedeža v Šanghaju in petih podružnic, povezavo za klepet QQ in kode WeChat. Ni e-poštnega naslova, kontaktnega obrazca, stika v angleščini niti česar koli za prejemnike. Sledilnik sploh ne podaja stika.

Za svoje naročilo vprašajte prodajalca: ta je rezerviral paket pri Shouwu in vlaga zahtevke. Za samo dostavo vprašajte kurirja v vaši državi.

## Sledenje paketu Shouwu s Peekom

[Peek](/) prepozna številko Shouwu po obliki: SWECN, dvanajst števk in YQ, ki je ne uporablja noben drug prevoznik v katalogu, in z njo vpraša sledilnik Shouwu. Račun, poštna številka ali telefonska številka niso potrebni.

Peek prevzame fazo paketa iz statusa Shouwu kot v zgornjih tabelah ter prikaže ciljno državo in vsak sken z njegovim krajem, ki ga stran Shouwu izpusti. Kraj s števko, kot je poštna številka, se izpusti. Shouwu ne daje ocene dostave, zato Peek ne pokaže pričakovanega datuma dostave.

Brez imenovanega kurirja Peek ne pokaže vrstice »Delivery with« in paketa ne preda kurirju, niti kadar zgodovina prenaša vrstice iMile. Če imate številko kurirja, jo dodajte v Peek kot ločen paket.

Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut, od 6. ure po lokalnem času na dan, ko gre paket v dostavo, pa do vsaki 2 minuti, dokler odgovarja lastni sledilnik Shouwu; sicer vsako uro. Prek sledilnih storitev preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan dostave pod enakim pogojem. Po dveh dneh brez novic (po 12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za vsak sken, samo pomembne korake (dostava, prevzem, carina, neuspeli poskusi in vračila) ali »Delivery only«. Namesto vas ne more stopiti v stik s Shouwu ali prodajalcem.

## Vprašanja o sledenju Shouwu

### Kaj je Shouwu International (守务国际)?

Logistično podjetje iz Šanghaja, 上海守务国际物流有限公司, ki pošilja pakete za čezmejne spletne prodajalce. Navaja, da je začelo leta 2018 kot letalski špediter in leta 2019 prešlo na e-trgovinske linije v Evropo in ZDA.

### Kje lahko sledim paketu Shouwu?

V zgornjem polju ali na angleškem sledilniku Shouwu na admin.shshouwu.com. Uporabite celotno številko SWECN…YQ.

### Kdo dostavlja pakete Shouwu v Združenem kraljestvu in ZDA?

Lokalna pošta ali kurir: strani linij Shouwu imenujejo Royal Mail, Yodel in Evri v Združenem kraljestvu ter večinoma USPS v ZDA. Za Irsko, Kanado in Avstralijo ne imenujejo nikogar, zato vprašajte prodajalca.

### Koliko časa potrebuje Shouwu za dostavo?

Odvisno od linije, ki jo je izbral prodajalec. Okvirni časi Shouwu so 5 do 8 delovnih dni na britanski standardni liniji, 10 do 12 na britanski ekonomični, 6 do 8 na ameriški standardni in 8 do 12 na ameriški ekonomični. V EU so 4 do 7 delovnih dni za Nemčijo in Francijo, 4 do 8 za Nizozemsko in Švedsko ter 10 do 12 za Italijo.

### Na koga se obrnem glede pogrešanega paketa Shouwu?

Na prodajalca, pri katerem ste naročili: paket pri Shouwu je rezerviral on in lahko vloži zahtevek v 30 dneh od odpreme. Shouwu ne objavlja stika za prejemnike.

:::sources
- [Shouwu International: 守务国际包裹追踪 (sledenje paketom)](https://admin.shshouwu.com/track.html) – angleški sledilnik, 40 številk, statusi in njihova pojasnila, skeni brez krajev, »Copy Link«, »Not Found«
- [Shouwu International: 首页 (domača stran)](http://www.sedel.com/) – seznam stikov, klepet QQ, ime podjetja
- [Shouwu International: 关于我们 (o nas)](http://www.sedel.com/about-us.html) – 2018 in 2019, neposredni partnerji
- [Shouwu International: 主营线路 (glavne linije)](http://www.sedel.com/main-route.html) – linije po državah
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, izbira številke, 5 do 8 delovnih dni, brez vračila na Kitajsko, zahtevki
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 do 12 delovnih dni
- [Shouwu International: 英国带电 (UK, baterije)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – večinoma Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – večinoma USPS, 6 do 8 delovnih dni, brez vračila na Kitajsko, zahtevki
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 do 12 delovnih dni
- [Shouwu International: 德国标快 (Nemčija standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – večinoma DHL, izbira številke, 4 do 7 delovnih dni, zahtevki
- [Shouwu International: 德国经济 (Nemčija economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – večinoma Hermes, 4 do 7 delovnih dni
- [Shouwu International: 德国带电 (Nemčija, baterije)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – večinoma DPD, 4 do 7 delovnih dni
- [Shouwu International: 法国标快 (Francija standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – večinoma Colissimo, 4 do 7 delovnih dni
- [Shouwu International: 荷兰标快 (Nizozemska standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – večinoma DHL, 4 do 8 delovnih dni
- [Shouwu International: 瑞典经济 (Švedska economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – večinoma EarlyBird, 4 do 8 delovnih dni
- [Shouwu International: 意大利经济 (Italija economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni in Poste Italiane, izbira številke, 10 do 12 delovnih dni
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 od 1. julija 2026, manipulativna pristojbina €2 od 1. novembra 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – pošiljatelji ali prejemniki, od 7 dni
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblika številke, sledilnik in povezava, statusi, besedila skenov in faze (vrstice za izvozno in ciljno carinjenje, nalaganje na letališču in predajo prebrane od 9. novembra, prevzem partnerja pri prodajalcu, prevzem FedEx iz skladišča v ZDA in odhod ladje iz Kitajske od 14. novembra, lastni skeni FedEx in dostava DHL poslovnemu kupcu od 15. novembra), vrstice iMile prenesene v Italiji (tudi vračilo pošiljatelju), vrstice DPD, ure, kraji, kaj prikazuje Peek
:::
