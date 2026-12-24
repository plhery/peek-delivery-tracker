---
title: 17FEIA sledenje: številke FEI…YQ, statusi in dostava
description: Sledite paketu 17FEIA (一起飞) iz Kitajske: 17-znakovna oblika FEI…YQ, "Awaiting carrie scan" in carinski statusi, predaja DPD/DHL/FedExu in podpora.
slug: 17feia-sledenje-posiljki
published: 2026-12-05
updated: 2026-12-25
---

Sledite paketu 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) iz Kitajske tako, da prilepite njegovo 17-znakovno številko `FEI…YQ` (`FEI`, dve črki kot `SZ`, deset števk in `YQ`) v zgornje polje ali na www.17feia.com. 17FEIA odpremlja pakete iz svojih skladišč v Šenženu ali Šanghaju, opravi uvozno carinjenje in preda dostavo lokalnemu partnerju — kadar njegov zapis navede DPD Germany, DHL ali FedEx s številko partnerja, Peek predaji sledi samodejno.

## Številka za sledenje 17FEIA: kako je videti

Peek pozna številke 17FEIA kot FEI, dve črki, deset števk in YQ: skupaj 17 znakov. Pri odhodih iz Šenžena sta dve črki za FEI vedno SZ. Vsak spodnji primer je izmišljen:

| Številka | Kaj je to |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, dve črki, deset števk in YQ: številka 17FEIA. Peek imenuje 17FEIA samo iz številke. |
| `FEISZ482910573YQ` | Samo devet števk: ni oblika 17FEIA. Preverite, ali manjka števka. |
| `FEISZ4829105736AB` | Dve drugi črki namesto YQ na koncu. Peek ne imenuje 17FEIA samo iz številke, temveč vpraša sledilnik 17FEIA, ali ga ima. |
| `HHWKG4829105736YQ` | YQ, vendar z HHW spredaj: številka [HuaHan Logistics](carrier:huahan). |

V Peeku male črke, presledki in vezaji ne igrajo vloge.

**Kje jo najdete.** V sporočilu o odpremi, na strani vašega naročila ali v vašem računu pri posredniku za prepošiljanje, če ste ga uporabili. Sicer glejte [kako najti svojo številko za sledenje](guide:find-tracking-number). Pozneje lahko zapis 17FEIA Peeku poda tudi lastno številko prevoznika, ki dostavlja.

## Razlaga statusov sledenja 17FEIA

Zapis 17FEIA večini vrstic poda kratko oznako v kitajščini in vrstico besedila, najnovejše najprej. Peek prikaže angleško besedilo in korak prebere iz oznake. Lastne vrstice 17FEIA v vrstnem redu, v katerem jih paket običajno sreča:

| 17FEIA pravi | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Item information received.` | 17FEIA ima podatke paketa, še ne samega paketa. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Na poti v skladišče 17FEIA, ki ga še nima. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | Skladišče 17FEIA v Šenženu ali Šanghaju ima paket. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Skladišče čaka, da stranka 17FEIA, ki je naročila pošiljko, potrdi naročilo. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Naročilo je potrjeno. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Paket je zapustil skladišče. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Paket je v postopku izvozne deklaracije na Kitajskem, kar je običajen korak pred letom. Carina ga ne zadržuje in to ni carina vaše države. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Let je zapustil Kitajsko. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Postanek na poti, nato naslednji let. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Pristal je tam, kjer gre paket skozi uvozno carinjenje. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Carinski posrednik je prevzel pošiljko v svoje skladišče za carinjenje. Ne gre za dostavo vam. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Uvozna carina ga pregleduje. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Po pristanku leta v carinskem pristanišču uvozna carina pregleduje pošiljko in je še ni sprostila. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Uvozna carina ga je spustila naprej. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Predano v depo dostavnega prevoznika. Naslednje pride prvo skeniranje tega prevoznika ("carrie" je zapis sledilnika). | "In transit" |

**Dve vrstici, ki ne premakneta ničesar.** `Estimated departure date:` z datumom je načrt, zapisan pred letom, ne skeniranje: Peek jo izpusti. `Flight delayed.` (`航班延误`) pomeni zamudo leta: Peek ohrani status prejšnje vrstice.

**Vrstica napredka.** Sledilna stran 17FEIA prikazuje tudi vrstico od 仓库收货 (prevzem v skladišču) prek 飞机起飞 (letalo vzletelo) in 飞机落地 (letalo pristalo) do 成功签收 (podpisano). Peek vrstice napredka ne kopira, vendar vrstico z oznako 成功签收 prikaže kot "Delivered".

**Vrstice dostavnega prevoznika.** Po predaji lahko sledilnik 17FEIA posreduje skeniranja dostavnega prevoznika z oznako 运输途中 (na poti), z njegovimi besedami in krajem, na primer DHL-ovo `The international shipment has been processed in the export parcel center`. Peek jih bere po besedilu: prevzem ostane "In transit", medtem ko izhod na dostavo ali dostava premakneta status naprej.

**Zakaj so časi videti pomešani.** Skladiščni koraki na Kitajskem so po pekinškem času (UTC+8), pozimi 8 ur pred Londonom in 13 pred New Yorkom. Skeniranja dostavnega prevoznika so po lokalnem času. Vrstice leta in carine ne navajajo kraja, časovni pas, ki jim ga da 17FEIA, pa ni vedno njihov. Upoštevajte vrstni red vrstic.

## Kdo dostavlja pakete 17FEIA

Po uvoznem carinjenju 17FEIA preda paket prevozniku, ki ga pripelje do vas. Na [17feia.com](https://www.17feia.com/) 17FEIA oglašuje dostavo že od 7 dni v Evropi, 6 dni v Združenem kraljestvu in 12 dni v ZDA.

**Kaj kaže Peekova koda.** Peek pozna tri imena, ki jih 17FEIA daje partnerjem: DPD-DE za [DPD Germany](carrier:dpd-de), DE-DHL za [DHL](carrier:dhl) v Nemčiji in FEDEX-GROUND za [FedEx](carrier:fedex). V zapisu 17FEIA bere pet ciljev: Nemčijo, Francijo, Nizozemsko, Poljsko in Združene države. Ena zgodovina v Peekovi kodi kaže, kako DHL v Nemčiji sprejme paket, namenjen v Francijo, da ga preda podjetju, ki dostavlja tam.

**Neuspešna dostava.** Poskusi in prevzem sledijo pravilom dostavnega prevoznika: vprašajte ga z njegovo lastno številko. Glejte [neuspešna dostava](guide:missed-delivery).

**Carina v EU.** Za blago, kupljeno prek spleta zunaj EU, od 1. julija 2026 velja €3 carine na postavko za pakete v vrednosti do €150, od 1. novembra 2026 pa še €2 pristojbine Unije za obdelavo na postavko ne glede na vrednost. Postavka je blago z enako tarifno uvrstitvijo, opisom in, kjer je zahtevano, poreklom. Peek ni mogel preveriti, kako se ti obračunajo pri paketu 17FEIA: vprašajte prodajalca ali svojega posrednika, ali ju je vaša cena vključevala. Drugje je to, kar dolgujete, odvisno od vaše države. Dokler uvozna carina pregleduje pošiljko in je še ni sprostila, zapis 17FEIA navaja `Customs inspection in Progress, Release Pending.` Glejte [paketi, zadržani na carini](guide:customs), pred plačilom po SMS-u ali e-pošti pa [lažni SMS-i o dostavi](guide:delivery-scam-texts).

## Paket 17FEIA se ne posodablja, je izgubljen ali vrnjen

17FEIA dela za tistega, ki je naročil pošiljko: prodajalca ali posrednika, ki ste ga uporabili. Pri zamudi, izgubi, poškodbi ali vračilu paketa se najprej obrnite nanje.

**Številka ni najdena.** Za številko, ki je ne pozna, sledilnik 17FEIA ne prikaže napredka. Paket prikazuje "Waiting for 17FEIA" in Peek še naprej preverja. Če 17FEIA dva dni pozneje številke še vedno ne pozna in zanjo ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. Preverite številko glede na sporočilo o odpremi: FEI, dve črki, deset števk, YQ.

**Obtičalo na `The order has information pending customer confirmation.`** Če ste uporabili posrednika, preverite svoj račun ali sporočila tam. Sicer vprašajte prodajalca.

**Tišina po letu.** Po `Flight has departed.` morda več dni ne bo nič novega. Po štirih dneh brez nove vrstice Peek paket označi z dnem te vrstice ("No tracking update since Mon 12 Oct"). Glejte [zakaj sledenje preneha s posodobitvami](guide:tracking-not-updating) in [sledenje paketom iz Kitajske](guide:tracking-from-china).

**Dostavljeno, a ni prišlo nič.** Preverite okolico doma in vprašajte sosede, nato dostavnega prevoznika in prodajalca. Glejte [dostavljeno, a ni prejeto](guide:delivered-not-received).

**Izgubljeno ali vrnjeno.** Prosite prodajalca ali posrednika za vračilo denarja ali nov paket. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Stik in podpora strankam 17FEIA

Na [17feia.com](https://www.17feia.com/) 17FEIA navaja (na dan 23. decembra 2026) telefon `400-880-9976`, kitajsko servisno številko, e-pošto `info@17feia.com` in naslov pisarne v Šanghaju: `上海市闵行区中春路7001号明谷科技园G栋7层`. Glede svojega naročila vprašajte prodajalca ali posrednika, ki je naročil pošiljko: oni so stranke 17FEIA. Glede dostave vprašajte dostavnega prevoznika.

## Sledite paketu 17FEIA s Peekom

[Peek](/) takoj imenuje 17FEIA iz številke FEI…YQ ("Detected carrier"): noben drug prevoznik, ki mu sledi Peek, ne uporablja te oblike. Deluje tudi povezava na sledilno stran 17FEIA s številko za `orderNumber=`. Poštna številka ali račun nista potrebna.

Vsako drugo številko, na primer od dostavnega prevoznika, vseeno prilepite: Peek spremlja več kot 5500 prevoznikov. Kadar oblika ustreza več prevoznikom, nobenemu z gotovostjo, Peek prikaže "Checking tracking services…", medtem ko poizveduje okoli; kadar ne ustreza nobenemu, jo Peek poišče, takoj ko jo dodate. Če želite prevoznika izbrati sami, tapnite "Change" in poiščite 17FEIA, Feia ali 一起飞, ali uporabite "Change carrier" pri paketu, ki ste ga že dodali. Peek vpraša 17FEIA le o številkah, sestavljenih iz FEI, dveh črk, desetih števk in dveh črk: pri drugi številki vrstica pove, da 17FEIA "doesn’t issue numbers like this one".

Peek prikaže status, vsako vrstico v angleščini 17FEIA z njenim krajem, kadar je naveden, in ciljno državo. Skladiščne korake bere po pekinškem času, skeniranja dostavnega prevoznika pa po lokalnem času njihovega kraja, čase pa prikaže v časovnem pasu vaše naprave. Vrstice leta in carine ne navajajo kraja, zato Peek vzame uro okoliških vrstic: pekinški čas, dokler vrstica ne pove, da je let prispel, nato uro dostavnega prevoznika, če 17FEIA posreduje njegova skeniranja, sicer uro vaše države. Ti časi lahko odstopajo za nekaj ur. Peek izpusti vrstico napredka, poreklo, poštne številke in težo. 17FEIA ne poda predvidenega datuma dostave, imena storitve, podatkov pošiljatelja ali prejemnika niti dokazila o dostavi.

Kadar 17FEIA navede DPD Germany, DHL ali FedEx s številko oblike tega prevoznika, kartica paketa to sporoči (na primer "Delivery with DPD Germany") in navede to številko za številko 17FEIA. Dokler ima ta prevoznik samo najavo paketa brez lastnega skeniranja, kartica namesto tega prikaže "Announced to …, not received yet". Ko ta prevoznik prikaže skeniranje vsaj tako sveže kot najnovejše od 17FEIA, Peek tam sledi paketu in ohrani zgodovino 17FEIA. Kadar sledilnik 17FEIA ni dosegljiv, Peek namesto tega vpraša sledilne storitve in prikaže njihovo zgodovino z njihovimi besedami.

Dokler imate paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti od 6.00 po lokalnem času na dan, ko gre paket na dostavo, dokler odgovarja lastni sledilnik 17FEIA (samo prek sledilnih storitev vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan); sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Po dveh dneh brez novic (12 ur, dokler paket še prikazuje "Label created" ali "Received by carrier") Peek preverja vsako uro, po sedmih dneh brez novic na "Label created" pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za "Every scan", "Important steps" ali "Delivery only"; "Important steps" vključuje carino v carinskem pristanišču, ne pa izvozne deklaracije na Kitajskem. Peek namesto vas ne more stopiti v stik s 17FEIA, prodajalcem ali vašim posrednikom.

## Vprašanja o sledenju 17FEIA

### Kaj je 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) je kitajsko čezmejno logistično podjetje, ki sprejema pakete v svojih skladiščih v Šenženu ali Šanghaju, jih z letalom ali tovornjakom pošlje v tujino in po uvoznem carinjenju preda lokalnemu prevozniku. Njegovi tovorni listi imajo 17 znakov: `FEI`, dve črki, deset števk in `YQ`.

### Kje lahko sledim številki FEI…YQ?

Prilepite celotno 17-znakovno številko `FEI…YQ` (ali povezavo `17feia.com` z `orderNumber=`) v zgornje polje v Peeku, ki takoj prepozna 17FEIA, ali jo poiščite neposredno na www.17feia.com.

### Kaj pomeni "Arrived at delivery hub，Awaiting carrie scan." pri sledenju 17FEIA?

Uvozno carinjenje je končano in 17FEIA je paket oddal v depo lokalnega dostavnega prevoznika ("carrie" je zapis 17FEIA), kjer čaka na prvo skeniranje tega prevoznika. Ko ga lokalni prevoznik poskenira, se lahko njegov sledilnik posodobi pred sledilnikom 17FEIA.

### Kdo dostavlja pakete 17FEIA po carini?

Lokalni prevoznik, kateremu 17FEIA preda paket po uvoznem carinjenju. Peekova koda prepozna predaje za DPD Germany (`DPD-DE`), DHL v Nemčiji (`DE-DHL`) in FedEx (`FEDEX-GROUND`), kadar zapis 17FEIA vsebuje tega prevoznika in številko; sicer vprašajte prodajalca ali posrednika.

### Na koga naj se obrnem, če je moj paket 17FEIA obtičal ali ga ni?

Obrnite se na prodajalca ali posrednika, ki je naročil pošiljko: oni so stranka 17FEIA (na spletnem mestu navaja telefon `400-880-9976` in e-pošto `info@17feia.com`). Ko paket poskenira lokalni prevoznik, se glede dostave obrnite nanj.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 carine na postavko do €150 od 1. julija 2026, €2 pristojbine Unije za obdelavo od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 na postavko ne glede na vrednost, kaj je postavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – imena, oblika številke in odhodi iz Šenžena, sledilnik in povezava, oznake, vrstice in koraki (vključno s carinskim pregledom), vrstica napredka, skladišča, ure, partnerji, cilji, kaj Peek bere, predaja
:::
