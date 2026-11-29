---
title: JRT sledenje: številke JRT…MM, letalski skeni in DHL
description: Sledite pošiljki JRT (今日通, Jinritong) iz Xiamena na Kitajskem: številke JRT…MM, kitajski in angleški skeni letov, predaja DHL/UPS/FedEx/CTT in pomoč.
slug: jrt-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) je čezmejni špediter iz Xiamena na Kitajskem, katerega številke za sledenje imajo obliko `JRT`, deset števk in `MM`. Prilepite svojo številko `JRT…MM` v zgornje polje in spremljajte pošiljko iz Kitajske skozi odhod leta, uvozno carino in predajo za končno dostavo: sledilnik JRT kopira skene DHL za Evropo, UPS za ZDA in J&T Express Mexico za Mehiko, medtem ko se njegove linije v Španijo in na Poljsko končajo pri CTT Express in InPost, linija FedEx na Irsko pa pri FedEx.

## Številka za sledenje JRT: kako je videti

Lastni tovorni listi JRT so sestavljeni iz JRT, desetih števk in MM, skupaj 15 znakov; JRT so začetnice 今日通. Z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `JRT0000000000MM` | JRT, deset števk in MM: tovorni list JRT. |
| `JRT000000000MM` | Samo devet števk: ni oblika JRT. Preverite, ali manjka števka. |
| `JRTO0000000000MM` | Črka O za JRT: Peek jo bere kot `JRT0000000000MM`, edino obliko, ki jo sledilnik JRT pozna. |
| `UP0000000000000000` | UP in šestnajst števk: referenca pošiljatelja, ki lahko najde naročilo JRT. Nič ne kaže, da jo uporabljajo le pošiljatelji JRT. |
| `RR000000005CN` | Dve črki, devet števk in CN: številka [China Post](carrier:china-post), ne JRT. |

Presledki in male črke v Peeku niso pomembni. Ne najdete številke? Glejte [kako najti številko za sledenje](guide:find-tracking-number). Sledilnik JRT najde naročilo tudi po prodajalčevi lastni referenci, vpisani natančno tako, kot jo je zapisal prodajalec, vključno z vezaji.

**Povezava s številkami namesto imena.** Sledilnik JRT teče na golem naslovu strežnika prek nešifriranega protokola HTTP, ne na spletni domeni, in Peek ne pozna nobene druge spletne strani JRT. Povezava nanj ima ta številski naslov na mestu imena strani ter vsebuje `trackIndex.htm`, `documentCode=` in številko ali referenco: prilepite jo lahko v Peek takšno, kot je. Peek sam ne daje povezave do sledilnika, saj bi nešifrirana povezava HTTP prenašala vašo številko v odprtem besedilu.

## Razlaga statusov sledenja JRT

Veliko vrstic JRT je zapisanih v kitajščini, ki ji sledi lastna angleščina JRT, in Peek jih navaja v celoti. V vrstnem redu, kot jih pošiljka dobi:

| JRT pravi | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `货物电子信息已经收到` | »The electronic cargo information has been received«: prodajalec je ustvaril naročilo. Zapisuje platforma Hualei (华磊) za sledilnikom JRT, ne sken. | »Label created« |
| `Shipment information received` | Podatki o pošiljki so prispeli v JRT; pošiljke še nihče ni skeniral. | »Label created« |
| `到达收货点` | Prispelo na sprejemno točko JRT: prvi sken v rokah JRT. | »Received by carrier« |
| `货物离开操作中心` | Pošiljka je zapustila operativni center JRT. | »In transit« |
| `深圳集散中心 已收货` | Vozlišče JRT v Šenženu je prejelo pošiljko po odhodu iz operativnega centra in pred letom. Peek jo prikaže v angleščini: »Received at the Shenzhen distribution center«. | »In transit« |
| `货物打包完成，已发往航司` | Zapakirano in na poti k letalskemu prevozniku pred letom. Peek jo prikaže v angleščini: »Goods packed and sent to the airline«. | »In transit« |
| `抵达航司已起飞` | Pri letalskem prevozniku in let je vzletel z letališča, navedenega v vrstici. Peek prikaže »Arrived at the airline, flight departed«. | »In transit« |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Oddano na letališču, čaka na razporeditev leta. »Delivered« pomeni na letališče, ne vam. | »In transit« |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Ocarinjeno za izvoz na Kitajskem, čaka na odhod leta na dan, naveden na mestu pikic. | »In transit« |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Let je vzletel. | »In transit« |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Pristalo. Palete se razstavljajo pred carino. | »In transit« |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | Na ciljnem letališču, čaka na prevzem in uvozno carino. | »At customs« |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Sortiranje na tistem letališču je počasno, zato prevzem zamuja, JRT pa je zaprosil za pospešitev. Zamuda, ne izgubljena pošiljka. | Brez novega statusa: ostane prejšnji |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Uvozno carinjenje je v teku. | »At customs« |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Opravilo carino in nadaljuje s tovornjakom. | »In transit« |
| `已交服务商 Delivered to service provider` | Predano podjetju, ki opravi zadnji del dostave. Ni dostavljeno vam. | »In transit« |

Nekatere vrstice, ki jih JRT piše samo v kitajščini, Peek prikaže v angleščini drugih špediterjev: `货物电子信息已经收到` kot »The electronic cargo information has been received«, `到达收货点` kot »Arrived at the receiving point«, `货物离开操作中心` kot »Goods leave the operation center« in `快件操作完成` kot »Shipment departed from facility«. Letališka vrstica za rezervacijo leta, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, navaja dan leta v obeh polovicah; Peek jo prikaže kot »Goods delivered to airport«, ker let šele sledi. Pred letom pridejo še tri vrstice samo v kitajščini, vse »In transit«: `分拣包裹已出库` kot »Sorted parcel has left the warehouse« (po operativnem centru), `货物到达口岸，预计…号航班起飞` kot »Arrived at the port, booked on a flight« (v odhodnem pristanišču, z datumom leta vključno z letnico na mestu pikic) in `预计…号航班飞` kot »Booked on a flight« (mesec.dan na mestu pikic).

Na liniji v Evropo pridejo samo v kitajščini tudi tri poznejše vrstice, ki jih Peek prikaže v angleščini, vse »In transit«: `航班已抵达` kot »Flight has arrived« (pristanek na imenovanem evropskem letališču), `清关完成，中转德国中` kot »Customs cleared, in transit to Germany« (ocarinjeno na prihodnem letališču, na poti do predaje v Nemčiji) in `抵达德国，已交服务商` kot »Arrived in Germany, handed to the delivering carrier« (predano dostavnemu podjetju, kot je DHL; ni dostava vam).

**Po cesti skozi Kazahstan.** Na cestni liniji JRT v Evropo pošiljka zapusti Kitajsko po kopnem namesto z letalom, s petimi vrsticami samo v kitajščini, ki jih Peek prikaže v angleščini, vse »In transit«: `已装柜发车，待抵达新疆` kot »Loaded into a container and on its way to Xinjiang« (po vozlišču v Šenženu), `已抵达新疆，换装/报关，待出境` kot »Arrived in Xinjiang for transloading and export declaration, waiting to leave China«, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` kot »Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one« (čakanje na meji, ne izgubljena pošiljka), `已出境，哈萨克斯坦阿拉木图` kot »Left China, Almaty, Kazakhstan« (čez mejo, v Almatyju) in `哈俄边境，待办理手续进入俄罗斯` kot »At the Kazakhstan–Russia border, awaiting the formalities to enter Russia« (meja tranzitne države, ne carina vaše države).

**Vrstice samo v angleščini.** Druge vrstice JRT pridejo samo v angleščini, v Peeku vse »In transit«, razen kjer je navedeno drugače:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: na poti na let. `Domestic customs clearance completed` je kitajska izvozna carina, ne carina vaše države.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: rezervacija leta.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` ali `Estimated arrival date is …`, z datumi na mestu pikic: let je rezerviran.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: v zraku.
- `Sorry, the second flight has been delayed and is expected to … land`: povezovalni let ima zamudo po odhodu prvega; nov dan pristanka je na mestu pikic.
- `During transportation to …`, s ciljno državo na mestu pikic: na poti v tisto državo.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (obvestilo letalske družbe o prihodu), `Dismantling and picking up goods in progress`: pristalo, pred carino.
- `Customs clearance of the cargo is in progress` in `Arrived at customs clearance warehouse` (v carinskem skladišču ciljne države): »At customs«. Nato `Customs clearance completed` ali `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` in `The goods have been handed over to the carrier`: na poti k dostavnemu podjetju ali predano njemu. Ni dostava vam.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (v skladišču JRT v ciljni državi) in `It has been handed over to the service provider.` (dostavnemu podjetju, kot je FedEx): po carini, ni prvi sken.
- `It has been transferred to the provider`: na letalski liniji v Španijo po prevozu iz Nizozemske, predano dostavnemu podjetju. Niti dostava vam niti prvi sken.
- `returned shipment has been received by processing center`: vrnjena pošiljka je nazaj v centru JRT (»Returned to sender«).

V vrsticah `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` in `Sorry, the second flight has been delayed and is expected to … land` so datumi v obliki mesec.dan: 11.12 pomeni 12. november.

**Vrstice s poševnico.** Pri nekaterih pošiljkah JRT združi kitajščino in angleščino s poševnico, v Peeku vse »In transit«: `预计…航班/Flight scheduled for …` (let je rezerviran, z dnevom v obeh polovicah na mestu pikic), `航班已启运/Package in transit to destination country` (v zraku), `航班已落地，拆板中/Package arrived at destination country` (pristalo, pred carino) in `货物已清关完成/Import customs clearance complete` (opravljena uvozna carina, pred prvim skenom dostavnega podjetja). Pred njimi je `国内清关完成` kitajska izvozna carina, ne carina vaše države (»In transit«). `预计配载航班…月…日,Expected flight on …`, z vejico namesto poševnice, imenuje let, na katerega naj bo pošiljka naložena, z dnevom v obeh polovicah na mestu pikic (`11月11日` in `November 11th` za 11. november): let šele prihaja (»In transit«), Peek pa tega dne ne šteje kot datum dostave. `航班已起飞,The flight has taken off from the origin`, prav tako z vejico: let je vzletel (»In transit«).

**Vrstice DHL in FedEx.** V Evropo sledilnik nadaljuje s skeni DHL, večinoma z malimi črkami: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL ima podatke nalepke: »Label created«), `shipment in transit to dhl` (na poti k DHL pred letom: »In transit«), `A preferred location was designated as a reception option for this shipment.` (mesto, ki ste ga izbrali za dostavo, zabeleženo še med potjo pošiljke k DHL: ne spremeni statusa), `The shipment has been posted by the sender at the retail outlet` (JRT je oddal pošiljko na poslovalnici Deutsche Post), `pick-up was successful.` (DHL je prevzel pošiljko po oddaji JRT, ne vaš prevzem), `the shipment has been processed in the parcel center of origin` in `loaded to movement / tour vehicle` (»In transit«). Kopirane so tudi poznejše vrstice DHL: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` in `The shipment is being prepared for delivery in the delivery depot` (depo pripravlja dostavno vožnjo, ki še ni odpeljala), vse »In transit«; `The shipment has been loaded onto the delivery vehicle` (na dostavni vožnji DHL: »Out for delivery«); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` ali `The recipient was not present. Please find more information here.` (dostava ni uspela, pri prvi in zadnji formulaciji nikogar ni bilo doma; »Please find more information here« je besedilo povezave za pomoč DHL) in `not delivered-bad address` (voznik ni našel naslova), vse »Delivery attempted«; `held for consignee collection` (puščeno na prevzemnem mestu) in `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (pripravljeno za prevzem v ParcelShopu ali poslovalnici), obe »Ready for pickup«; `shipment will be returned to origin-not ordered` (zavrnjeno kot nenaročeno) in `shipment will be returned to origin-bad address` (vrača se, ker naslova ni bilo mogoče najti), obe »Returned to sender«; ter `the shipment has been successfully delivered` (»Delivered«, ali »Returned to sender«, ko sledi vrstici o vračilu, saj je pošiljka tedaj prispela nazaj k pošiljatelju). Nekatere pošiljke se namesto tega začnejo z `Shipment information sent to FedEx`: podatki nalepke so bili poslani FedExu, ki dostavlja zadnji del (»Label created«). Sledilnik nato kopira angleške skene FedEx, kot so `Arrived at FedEx hub`, `Departed FedEx hub` in `On the way`, vse »In transit«. Vrstica FedEx `Delivery option requested, hold request received - check back later for shipment status` pomeni, da je prejemnik zaprosil FedEx za hrambo pošiljke in je FedEx zahtevo prejel; pošiljka je še vedno »In transit«.

**Vrstice JRT in UPS v Združene države.** Na liniji v ZDA JRT piše samo v kitajščini, Peek pa prikaže vrstice v angleščini, vse »In transit«: `…号航班`, z mesecem in dnevom leta na mestu pikic (`10/22号航班` je 22. oktober), kot »Booked on a flight«; `航班已飞` kot »Flight has flown«; `航班抵达` kot »Flight has arrived«; `提货中` kot »Picking up the goods« (na letališču po pristanku in pred carino); `清关完成，已提货，待交仓` kot »Customs clearance completed, goods picked up, awaiting hand-over to the warehouse«; in `已交仓` kot »Handed over to the warehouse«, skladišču dostavnega podjetja pred prvim skenom obrata UPS. Sledilnik nato kopira kitajske skene UPS, ki jih Peek prikaže v lastni angleščini UPS: `发件人已创建标签，但是 UPS 尚未收到包裹。` (»Shipper created a label, UPS has not received the package yet.«: »Label created«); `等待递送至 UPS Access Point? 地点。` (»Awaiting delivery to a UPS Access Point location.«, opomba UPS, da naj gre pošiljka v UPS Access Point, ki se lahko pojavi pred prvim skenom JRT; sledilnik znak registrirane blagovne znamke UPS zapiše kot vprašaj), ki ne spremeni statusa; `抵达设施` (»Arrived at Facility«), `离开设施` (»Departed from Facility«), `UPS 设施处理` (»Processing at UPS Facility«) in `已提取` (»Picked Up«, med skeni obratov UPS, ne vaš prevzem), vse »In transit«; `已装上递送车辆` (»Loaded on Delivery Vehicle«) in `准备今天递送` (»Out For Delivery Today«), »Out for delivery«; in `已递送` (»Delivered«).

**Vrstice J&T Express Mexico v Mehiko.** Na liniji JRT v Mehiko sledilnik po carini kopira španske vrstice J&T Express Mexico, z mestom in lokacijo J&T v oklepajih 【】 (tu prikazano kot 【…】), v Peeku vse »In transit« do dostavne vožnje: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (kurir J&T, imenovan na mestu pikic, je prevzel ocarinjeno pošiljko: korak na poti, niti prvi sken vaše pošiljke niti vaš prevzem; sledilnik JRT lahko ¡ prikaže kot ?, sledi pa lahko telefonska številka J&T), nato `【…】Tu envío ha llegado a【…】` (prispela na lokacijo J&T) in `【…】Tu envío ha salido de【…】con destino a【…】` (zapustila eno lokacijo J&T proti naslednji). Ko pošiljka prispe na dostavno lokacijo J&T, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` pomeni, da je kurir J&T, imenovan na mestu pikic, na poti na vaš dom: »Out for delivery« (za stavkom lahko sledi še besedilo).

Na liniji v Evropo so lastne vrstice JRT v pekinškem času: 17:00 tam je pozimi 09:00 v Londonu in 10:00 v Berlinu. Kopirane vrstice DHL so namesto tega v lokalnem času DHL: tiste, ki se začnejo s `The shipment …`, `The international shipment …`, `the instruction data …` ali `A preferred location …`, vrstice vozil za prevoz in dostavo, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` in `shipment will be returned to origin …`. Peek takšno vrstico z imenom kraja v Nemčiji ali ciljni državi bere v času tega kraja. Brez kraja (oznaka države ob vrstici ne imenuje kraja) podatke nalepke ter vrstice o izvorno-paketnem centru, izvoznem paketnem centru in prevozu v ciljno državo bere po nemškem času, ostalo pa po času ciljne države (po nemškem času, če zapis JRT ne navaja cilja). Peek bere kopirane skene UPS in vsako vrstico v ZDA v lokalnem času njenega kraja (opombo UPS Access Point le, kadar imenuje kraj v ZDA). Kopirane vrstice J&T Express Mexico sledijo uri J&T v Ciudad de Méxicu, 14 ur za Pekingom, in Peek jih bere tako, medtem ko lastne vrstice JRT na tej poti ostajajo po pekinškem času.

## Kdo dostavlja pošiljke JRT

**V Evropo** se linije JRT končajo pri DHL — vse razen linije FedEx na Irsko (spodaj), linije v Španijo, ki se konča pri CTT Express, in linije na Poljsko, ki se konča pri InPost. Na linijah DHL JRT odda pošiljko v poslovalnici Deutsche Post in njegov sledilnik kopira skene DHL. Ko JRT pošiljko odda, njegov zapis vsebuje številko DHL namesto številke JRT, vendar še vedno brez imena linije. Kadar Peek prepozna, da je številka od DHL, prikaže »Delivery with DHL« s številko (ali »Announced to DHL, not received yet«, dokler ima DHL samo najavo brez lastnega skena) in preide na lastno sledenje DHL, ko DHL pošiljko skenira (več spodaj). Če ne, prosite prodajalca za številko DHL: sledenje DHL spremlja pošiljko do dostave (glejte [DHL Paket](carrier:dhl) za njegove številke in statuse). Na liniji v Španijo `En tránsito internacional. Pendiente de recepción en CTT Express` pomeni, da je bil CTT Express obveščen o prihajajoči pošiljki, vendar je še nima (»In transit«).

**Uvozne dajatve v EU.** Na letalskih linijah JRT pošiljka opravi uvozno carinjenje na letališču pristanka (vrstice »At customs« zgoraj). Od 1. novembra 2026 EU zaračunava pristojbino EU za obdelavo €2 na vrsto izdelka za blago, kupljeno prek spleta zunaj EU; kdo jo zahteva od vas skupaj z DDV ali carino, je opisano v [pošiljke, zadržane na carini](guide:customs).

**V Združene države** se linije JRT končajo pri UPS: JRT odda pošiljko v skladišču dostavnega podjetja (`已交仓`), njegov sledilnik pa kopira skene UPS vse do dostave.

**V Mehiko** se linija JRT konča pri J&T Express Mexico, katere španske skene sledilnik kopira (zgoraj).

**Na liniji FedEx na Irsko**, katere ime storitve vključuje FedEx, JRT odda pošiljko FedExu in zapis nato vsebuje številko FedEx namesto številke JRT. Ko številka ustreza eni od oblik FedEx, Peek prikaže »Delivery with FedEx« s številko (ali »Announced to FedEx, not received yet«, dokler ima FedEx le najavo) in preide na lastno sledenje FedEx, ko FedEx pošiljko skenira, enako kot pri DHL (več spodaj). Kadar dostavlja FedEx, Peek pa ne prikaže številke FedEx, prosite prodajalca zanjo in jo spremljajte na [FedEx](carrier:fedex).

**Drugod** Peek ne ve, kdo dostavlja pošiljke JRT. Vprašajte prodajalca, katero podjetje dostavlja vaše naročilo in pod katero številko: poskusi dostave, prevzemna mesta in roki hrambe sledijo pravilom tega podjetja. Ste dobili zahtevo za uvozne dajatve? Glejte [pošiljke, zadržane na carini](guide:customs).

## Pošiljka JRT ne prispe ali se sledenje ne premakne

**Samo prve vrstice.** `货物电子信息已经收到`, `Shipment information received` ali zgolj vrstica o nalepki DHL ali FedEx pomeni, da je prodajalec pošiljko rezerviral, nihče pa je še ni skeniral. Če po nekaj dneh ni ničesar novega, vprašajte prodajalca, ali je bila dejansko poslana.

**Čakanje na let.** Vrstica o letu pove dan, za katerega je let rezerviran, `航班延误，预计…号飞出 Flight delayed, estimated departure on …` pa novega. Če ta dan mine brez vrstice o odhodu, obvestite prodajalca.

**Nič po `已交服务商`, `Delivery to final service provider` ali `已交仓`.** Del JRT je končan. Če njegov sledilnik ne kopira skenov DHL, UPS, FedEx ali J&T Express Mexico oziroma Peek ne prikaže številke DHL ali FedEx, so naslednji koraki v sledenju dostavnega podjetja: prosite prodajalca za to številko. Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje pošiljki iz Kitajske](guide:tracking-from-china).

**Nič najdenega.** Za številko, ki je ne pozna, sledilnik JRT prikaže en rezultat s številko kot referenco in vsemi drugimi stolpci praznimi. Peek ta odgovor šteje kot nenajden: prikaže »Waiting for JRT«, dva dni pozneje pa »Check the tracking number«. Primerjajte številko s prodajalčevim sporočilom, znak za znakom.

**Naslov ni bil najden.** Po `not delivered-bad address` preverite naslov v naročilu in nemudoma obvestite prodajalca. Če sledi `shipment will be returned to origin-bad address`, se pošiljka vrača: prosite prodajalca za vračilo kupnine ali novo pošiljko.

**Dostavljeno, a nič ni prispelo.** Sken o dostavi pripada dostavnemu podjetju, ne JRT: povprašajte to podjetje, nato obvestite prodajalca. Več v [označeno kot dostavljeno, a neprejeto](guide:delivered-not-received).

**Izgubljeno ali vrnjeno.** Pošiljko je pri JRT rezerviral prodajalec, zato za vračilo kupnine ali novo pošiljko zaprosite prodajalca ali spletno tržnico. Glejte [izgubljene pošiljke](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka in podpora strankam JRT

Na dan 29. oktobra 2026 Peek ni našel nobenih kontaktnih podatkov za JRT: razen sledilnika ne pozna nobene spletne strani podjetja ter nobene telefonske številke, e-pošte ali naslova za prejemnike. Pošiljko je pri JRT rezerviral prodajalec, zato se glede naročila obrnite na prodajalca, če pa se ne odzove, na tržnico.

## Sledite pošiljki JRT z aplikacijo Peek

[Peek](/) prepozna številko JRT po njeni obliki — JRT, deset števk in MM, ki je ne uporablja noben drug prevoznik v njegovem katalogu — ter povezavo do sledilnika JRT (zgoraj). Za referenco UP s šestnajstimi števkami Peek vpraša sledilnik JRT, ali jo pozna, in izbere JRT, ko jo potrdi. Nobena druga referenca nima prepoznavne oblike: vseeno jo prilepite, saj Peek spremlja več kot 4.500 prevoznikov, nato pritisnite »Change« in izberite JRT (najde ga tudi vnos 今日通 ali Jinritong) ali uporabite »Change carrier« pri že dodani pošiljki. Ko sledite referenci, Peek nato prikaže številko JRT pod »JRT tracks this as«, dokler JRT pošiljke ne preda in zapis namesto nje ne vsebuje številke DHL ali FedEx. Peek pa izpusti vezaje, zato reference z vezaji prek Peeka ni mogoče najti: prosite prodajalca za številko JRT…MM.

Peek prikaže status, vsako vrstico z njenim krajem in ciljno državo, kadar jo zapis JRT navaja, pri čemer upošteva vrstice in ne povzetka zapisa. Časi se berejo po pekinškem času, razen pri vrsticah z drugo uro (zgoraj), in prikažejo v časovnem pasu vaše naprave. Peek zadrži vrstico, zapisano več kot dvanajst ur pred časom, ki ga nosi, ali več kot šest ur pred njim v isti sekundi kot takšna vrstica, ter vsako vrstico z datumom po preverjanju. Zgodovina se tedaj do dostave ali vračila začne z »Other sites may show more steps, but they’re only predictions.«, »Show them« pa prikaže te vrstice sivo, vsako s »Predicted for« in njenim dnem. Takšna vrstica nikoli ne šteje kot sken: ne spremeni statusa in ne pošlje obvestila. Peek izpusti imena, naslov, poštne številke, težo, pristojbine, podpis in dokazilo o dostavi ter ne prikazuje predvidenega datuma dostave: JRT ga ne posreduje.

V Združene države Peek spremlja pošiljke prek sledilnika JRT s kopiranimi skeni UPS, razen če zapis JRT vsebuje lastno številko dostavnega prevoznika, kot je 1Z… družbe UPS: tedaj Peek preide na tega prevoznika, kot pri drugih številkah spodaj. V Evropo Peek takoj, ko zapis JRT vsebuje številko, za katero prepozna, da je od DHL, povpraša tudi DHL in preide na sledenje DHL, ko DHL prikaže sken vsaj tako svež kot zadnji od JRT, pri čemer skene JRT ohrani v zgodovini; dotlej ostaja pri sledilniku JRT s kopiranimi skeni DHL. Na liniji FedEx na Irsko Peek enako ravna s FedExom, ko zapis JRT vsebuje številko ene od oblik FedEx. Peek preda pošiljko tudi [Swiss Post](carrier:swiss-post), kadar zapis navaja linijo in številko Swiss Post za Švico ali Lihtenštajn. Pri drugi številki v zapisu namesto JRT Peek povpraša pošto ciljne države, če gre za mednarodno številko poštne pošiljke (dve črki, devet števk, dve črki), sicer edinega prevoznika, katerega obliki zanesljivo ustreza, in preide tja na enak način. Če dobite od prodajalca kakšno drugo dostavno številko, jo dodajte kot samostojno pošiljko.

Dokler imate pošiljko odprto ali na dan dostave z vklopljenimi obvestili, Peek preverja največ vsakih 10 minut; sicer vsako uro, kar velja tudi vedno, ko JRT utihne (12 ur pri prvih vrsticah ali dva dni brez novosti). Ko je pošiljka »Out for delivery«, Peek preverja največ vsaki 2 minuti od 06:00 po lokalnem času na dan dostave, dokler JRT ali prevoznik, ki je prevzel pošiljko, odgovarja neposredno (vsakih 5 minut, kadar poizvedba pri tem prevozniku zahteva brskalnik, kot velja včasih za DHL, FedEx in UPS). Prek sledilnih storitev preverja vsako uro, vsake 3 ure po mirnem dnevu in največ vsakih 15 minut na dan dostave pod istim pogojem. Po predaji prevozniku z lastnim tempom se Peek drži tega, tudi med dostavo. Na liniji v Evropo ta status nastavi kopirana vrstica DHL `The shipment has been loaded onto the delivery vehicle` (po predaji pa lastno sledenje novega prevoznika), na liniji v ZDA kopirani vrstici UPS `已装上递送车辆` in `准备今天递送`, na liniji v Mehiko pa `…está en camino a tu domicilio.` družbe J&T Express Mexico. Obvešča vas lahko o vsakem skenu, samo o pomembnih korakih ali »Delivery only«. »Important steps« (dostava, prevzem, carina, neuspeli poskusi in vračila) vas obvestijo o vrsticah JRT »At customs« in `returned shipment has been received by processing center`, o kopiranih vrsticah DHL o dostavi, neuspelem poskusu, prevzemnem mestu, izročitvi in vračilu, o kopiranih vrsticah UPS o dostavi in izročitvi ter o kopirani vrstici J&T Express Mexico `…está en camino a tu domicilio.`, ne pa o letih JRT, `已交服务商` ali `已交仓`. Peek ne more stopiti v stik z JRT ali prodajalcem namesto vas.

## Vprašanja o sledenju JRT

### Kaj je JRT (今日通 / Jinritong) in kako je videti številka JRT…MM?

JRT je 厦门今日通商贸有限公司 (Xiamen Jinritong), špediter v Xiamenu na Kitajskem. Njegovi tovorni listi imajo 15 znakov (`JRT`, deset števk in `MM`; devet števk pomeni manjkajočo števko), njegov sledilnik pa teče na platformi Hualei (华磊).

### Zakaj JRT piše »delivered«, čeprav moja pošiljka ni prispela?

Zaradi angleških prevodov JRT: `Cargo delivered to airport` pomeni, da je JRT oddal pošiljko za let, `Delivered to service provider` ali `Delivery to final service provider` pa predajo lokalnemu prevozniku. Nobeno ne pomeni dostave vam, zato ju Peek ohranja kot »In transit«.

### Kdo dostavlja pošiljke JRT v Evropi, ZDA in Mehiki?

V Evropo večina linij JRT predaja DHL-u (s CTT Express na španski liniji, InPost na Poljskem in FedEx na liniji FedEx na Irsko). V Združene države JRT predaja UPS-u, v Mehiko pa J&T Express Mexico. Drugod vprašajte prodajalca, katero podjetje dostavlja in kakšna je njegova številka.

### Ali za pošiljke JRT iz Kitajske veljajo carinske pristojbine EU?

Za spletna naročila, poslana zunaj EU, od 1. novembra 2026 velja pristojbina EU za obdelavo Evropske komisije v višini €2 na vrsto izdelka ob morebitni carini ali DDV; kako jo prevozniki pobirajo, preberite v [pošiljke, zadržane na carini](guide:customs).

### Kako stopim v stik z JRT glede zataknjene ali izgubljene pošiljke?

Obrnite se na prodajalca ali spletno tržnico, kjer ste naročili — pošiljko je pri JRT rezerviral prodajalec. Poleg njegovega nešifriranega sledilnika HTTP Peek za JRT ni našel nobene spletne strani, telefonske številke ali e-pošte za prejemnike.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ime in začetnice podjetja, platforma Hualei, sledilnik na golem naslovu prek nešifriranega HTTP, njegove povezave in brez objavljene povezave, oblike številk JRT…MM in UP, črka O za JRT brana kot JRT, iskanje po številki ali referenci z vezaji, besedila vrstic in njihove stopnje, angleščina za izključno kitajske vrstice, kitajske vrstice v Evropo od pristanka do predaje v Nemčiji, kopirane vrstice DHL in poslovalnica Deutsche Post, ameriška linija in kopirane vrstice UPS po njihovem lokalnem času, linija FedEx in njeni kopirani skeni, številka DHL ali FedEx v zapisu po predaji, predaja DHL in na liniji FedEx na Irsko FedExu, predaja Swiss Post, pekinški čas in lokalni čas DHL za kopirane vrstice glede na kraj, odgovor za neznano številko, kaj Peek prikaže, zadrži in izpusti, vrstice DHL za napačen naslov, cestna linija skozi Xinjiang in Kazahstan, zamujeni let, obvestilo CTT Express, kopirane vrstice J&T Express Mexico v Mehiko in čas Ciudad de Méxica, zaključeno carinjenje na cilju ter vrstice DHL o prihodu, uvoznem paketnem centru in dostavnem vozilu (9. november), vrstice DHL o neuspeli dostavi in ParcelShopu z besedilom povezave za pomoč (10. november), vrstica o letu za natovarjanje pošiljke (13. november), meja Kazahstan–Rusija na cestni liniji, predaja ponudniku na letalski liniji v Španijo in opomba UPS Access Point (14. november)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – pristojbina EU za obdelavo €2 od 1. novembra 2026
:::
