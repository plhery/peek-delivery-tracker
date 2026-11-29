---
title: JRT sekimas: JRT…MM numeriai, skrydžių skenai ir DHL
description: Sekite JRT (今日通, Jinritong) siuntą iš Siameno, Kinijos: JRT…MM numeriai, kinų ir anglų skrydžių skenai, perdavimas DHL/UPS/FedEx/CTT ir pagalba.
slug: jrt-siuntos-sekimas
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) yra tarpvalstybinis krovinių ekspeditorius Siamene, Kinijoje, kurio sekimo numeriai sudaryti iš `JRT`, dešimties skaitmenų ir `MM`. Įklijuokite savo numerį `JRT…MM` į laukelį viršuje, kad sektumėte siuntą iš Kinijos per skrydžio išvykimą, importo muitinę ir perdavimą galutiniam pristatymui: JRT sekimo sistema kopijuoja DHL skenus į Europą, UPS į Jungtines Valstijas ir J&T Express Mexico į Meksiką, o jos linijos į Ispaniją ir Lenkiją baigiasi pas CTT Express ir InPost, o FedEx linija į Airiją — pas FedEx.

## JRT sekimo numeris: kaip jis atrodo

JRT važtaraščius sudaro JRT, dešimt skaitmenų ir MM — iš viso 15 simbolių; JRT yra 今日通 inicialai. Su išgalvotais skaitmenimis:

| Numeris | Kas tai |
| --- | --- |
| `JRT0000000000MM` | JRT, dešimt skaitmenų ir MM: JRT važtaraštis. |
| `JRT000000000MM` | Tik devyni skaitmenys: ne JRT formatas. Patikrinkite, ar netrūksta skaitmens. |
| `JRTO0000000000MM` | Raidė O po JRT: Peek ją skaito kaip `JRT0000000000MM` — vienintelę formą, kurią žino JRT sekimo sistema. |
| `UP0000000000000000` | UP ir šešiolika skaitmenų: siuntėjo nuoroda, pagal kurią galima rasti JRT užsakymą. Niekas nerodo, kad ją naudoja tik JRT siuntėjai. |
| `RR000000005CN` | Dvi raidės, devyni skaitmenys ir CN: [China Post](carrier:china-post) numeris, ne JRT. |

Tarpai ir mažosios raidės Peek sistemoje nesvarbūs. Nerandate numerio? Žr. [kaip rasti sekimo numerį](guide:find-tracking-number). JRT sekimo sistema taip pat randa užsakymą pagal paties pardavėjo nuorodą, įvestą tiksliai taip, kaip ją parašė pardavėjas, įskaitant brūkšnelius.

**Nuoroda su skaičiais vietoj pavadinimo.** JRT sekimo sistema veikia tiesioginiu serverio adresu per paprastą HTTP, o ne žiniatinklio domene, ir Peek nežino jokios kitos JRT svetainės. Nuoroda į ją turi tą skaitinį adresą svetainės pavadinimo vietoje bei apima `trackIndex.htm`, `documentCode=` ir numerį ar nuorodą: galite ją įklijuoti į Peek tokią, kokia yra. Pats Peek nuorodos į sekimo sistemą nededa: nešifruota HTTP nuoroda perduotų jūsų numerį atviru tekstu.

## JRT sekimo būsenų paaiškinimas

Daugelis JRT eilučių pateikiamos kinų kalba, po kurios eina pačios JRT anglų kalba, ir Peek jas cituoja visas. Eiliškumu, kuriuo siunta jas gauna:

| JRT rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `货物电子信息已经收到` | „The electronic cargo information has been received“: pardavėjas sukūrė užsakymą. Įrašo Hualei (华磊) — platforma, kuria veikia JRT sekimo sistema — o ne skenavimas. | „Label created“ |
| `Shipment information received` | Siuntos duomenys pasiekė JRT; pačios siuntos dar niekas nenuskanavo. | „Label created“ |
| `到达收货点` | Atvyko į JRT priėmimo punktą: pirmasis skenavimas JRT rankose. | „Received by carrier“ |
| `货物离开操作中心` | Siunta išvyko iš JRT operacijų centro. | „In transit“ |
| `深圳集散中心 已收货` | JRT centras Šendžene gavo siuntą po išvykimo iš operacijų centro ir prieš skrydį. Peek tai rodo angliškai: „Received at the Shenzhen distribution center“. | „In transit“ |
| `货物打包完成，已发往航司` | Supakuota ir išsiųsta oro linijoms prieš skrydį. Peek tai rodo angliškai: „Goods packed and sent to the airline“. | „In transit“ |
| `抵达航司已起飞` | Pas oro linijas, o lėktuvas išskrido iš eilutėje nurodyto oro uosto. Peek rodo „Arrived at the airline, flight departed“. | „In transit“ |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Pristatyta į oro uostą, laukiama skrydžio. „Delivered“ reiškia į oro uostą, ne jums. | „In transit“ |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Atliktas eksporto įforminimas Kinijoje, laukiama skrydžio daugtaškio vietoje nurodytą dieną. | „In transit“ |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Skrydis išvyko. | „In transit“ |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Nusileido. Padėklai išardomi prieš muitinę. | „In transit“ |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | Paskirties oro uoste, laukiama paėmimo ir importo muitinės. | „At customs“ |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Rūšiavimas tame oro uoste lėtas, todėl paėmimas vėluoja, o JRT paprašė paspartinti. Tai vėlavimas, o ne dingusi siunta. | Naujos būsenos nėra: išlieka ankstesnė |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Vyksta importo muitinės įforminimas. | „At customs“ |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Muitinė praeita, siunta išvyko sunkvežimiu. | „In transit“ |
| `已交服务商 Delivered to service provider` | Perduota įmonei, vykdančiai galutinį pristatymą. Dar nepristatyta jums. | „In transit“ |

Kai kurias tik kiniškai JRT rašomas eilutes Peek rodo kitų ekspeditorių vartojama anglų kalba: `货物电子信息已经收到` kaip „The electronic cargo information has been received“, `到达收货点` kaip „Arrived at the receiving point“, `货物离开操作中心` kaip „Goods leave the operation center“ ir `快件操作完成` kaip „Shipment departed from facility“. Skrydį rezervuojanti oro uosto eilutė `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …` abiejose pusėse nurodo skrydžio dieną; Peek ją rodo kaip „Goods delivered to airport“, nes skrydis dar tik įvyks. Prieš skrydį pasirodo dar trys vien kiniškos eilutės, visos „In transit“: `分拣包裹已出库` kaip „Sorted parcel has left the warehouse“ (po operacijų centro), `货物到达口岸，预计…号航班起飞` kaip „Arrived at the port, booked on a flight“ (išvykimo uoste, su skrydžio data įskaitant metus daugtaškio vietoje) ir `预计…号航班飞` kaip „Booked on a flight“ (mėnuo.diena daugtaškio vietoje).

Linijoje į Europą vien kiniškai ateina ir trys vėlesnės eilutės, kurias Peek rodo angliškai, visas kaip „In transit“: `航班已抵达` kaip „Flight has arrived“ (nusileidimas nurodytame Europos oro uoste), `清关完成，中转德国中` kaip „Customs cleared, in transit to Germany“ (išmuitinta atvykimo oro uoste, pakeliui į perdavimą Vokietijoje) ir `抵达德国，已交服务商` kaip „Arrived in Germany, handed to the delivering carrier“ (perduota pristatančiai įmonei, pavyzdžiui, DHL; ne pristatymas jums).

**Keliu per Kazachstaną.** JRT kelių transporto linija į Europą siunta išvyksta iš Kinijos sausuma vietoj skrydžio, su penkiomis vien kiniškomis eilutėmis, kurias Peek rodo angliškai, visas kaip „In transit“: `已装柜发车，待抵达新疆` kaip „Loaded into a container and on its way to Xinjiang“ (po Šendženo centro), `已抵达新疆，换装/报关，待出境` kaip „Arrived in Xinjiang for transloading and export declaration, waiting to leave China“, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` kaip „Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one“ (laukimas prie sienos, ne dingusi siunta), `已出境，哈萨克斯坦阿拉木图` kaip „Left China, Almaty, Kazakhstan“ (už sienos, Almatoje) ir `哈俄边境，待办理手续进入俄罗斯` kaip „At the Kazakhstan–Russia border, awaiting the formalities to enter Russia“ (tranzitinės šalies siena, ne jūsų šalies muitinė).

**Tik angliškos eilutės.** Kitos JRT eilutės pateikiamos tik anglų kalba, Peek sistemoje visos „In transit“, jei nenurodyta kitaip:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: pakeliui į skrydį. `Domestic customs clearance completed` yra Kinijos eksporto muitinė, ne jūsų šalies muitinė.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: užsakomas skrydis.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` arba `Estimated arrival date is …`, su datomis daugtaškio vietoje: skrydis užsakytas.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: ore.
- `Sorry, the second flight has been delayed and is expected to … land`: jungiamasis skrydis vėluoja išskridus pirmajam; nauja nusileidimo diena nurodyta daugtaškio vietoje.
- `During transportation to …`, su paskirties šalimi daugtaškio vietoje: pakeliui į tą šalį.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (oro linijų atvykimo pranešimas), `Dismantling and picking up goods in progress`: nusileido, prieš muitinę.
- `Customs clearance of the cargo is in progress` ir `Arrived at customs clearance warehouse` (paskirties šalies muitinės sandėlyje): „At customs“. Tada `Customs clearance completed` arba `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` ir `The goods have been handed over to the carrier`: pakeliui pas pristatančią įmonę arba jai perduota. Ne pristatymas jums.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (JRT sandėlyje paskirties šalyje) ir `It has been handed over to the service provider.` (pristatančiai įmonei, pavyzdžiui, FedEx): po muitinės, ne pirmasis skenavimas.
- `It has been transferred to the provider`: oro linijoje į Ispaniją po gabenimo iš Nyderlandų, perduota pristatančiai įmonei. Nei pristatymas jums, nei pirmasis skenavimas.
- `returned shipment has been received by processing center`: grąžinta siunta grįžo į JRT centrą („Returned to sender“).

Eilutėse `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` ir `Sorry, the second flight has been delayed and is expected to … land` datos rašomos mėnuo.diena formatu: 11.12 reiškia lapkričio 12 d.

**Eilutės su pasviruoju brūkšniu.** Kai kurioms siuntoms JRT sujungia kinų ir anglų tekstą pasviruoju brūkšniu, Peek sistemoje visos „In transit“: `预计…航班/Flight scheduled for …` (skrydis užsakytas, jo diena abiejose pusėse daugtaškio vietoje), `航班已启运/Package in transit to destination country` (ore), `航班已落地，拆板中/Package arrived at destination country` (nusileido, prieš muitinę) ir `货物已清关完成/Import customs clearance complete` (praeita importo muitinė, prieš pristatančios įmonės pirmą skeną). Prieš jas esanti `国内清关完成` yra Kinijos eksporto muitinė, ne jūsų šalies muitinė („In transit“). `预计配载航班…月…日,Expected flight on …`, su kableliu vietoj brūkšnio, įvardija skrydį, į kurį siunta bus pakrauta, su diena abiejose pusėse daugtaškio vietoje (`11月11日` ir `November 11th` lapkričio 11 d.): skrydis dar tik įvyks („In transit“), ir Peek nelaiko šios dienos pristatymo data. `航班已起飞,The flight has taken off from the origin`, taip pat su kableliu: skrydis išvyko („In transit“).

**DHL ir FedEx eilutės.** Į Europą sekimo sistema tęsia su DHL skenais, dažniausiai mažosiomis raidėmis: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL gavo etiketės duomenis: „Label created“), `shipment in transit to dhl` (pakeliui pas DHL prieš skrydį: „In transit“), `A preferred location was designated as a reception option for this shipment.` (jūsų pasirinkta pristatymo vieta, užfiksuota dar siuntai keliaujant pas DHL: būsenos nekeičia), `The shipment has been posted by the sender at the retail outlet` (JRT perdavė siuntą Deutsche Post skyriuje), `pick-up was successful.` (DHL paėmė siuntą po JRT perdavimo, ne jūsų atsiėmimas), `the shipment has been processed in the parcel center of origin` ir `loaded to movement / tour vehicle` („In transit“). Kopijuojamos ir vėlesnės DHL eilutės: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` ir `The shipment is being prepared for delivery in the delivery depot` (depas ruošia išvežiojimą, kuris dar neišvyko), visos „In transit“; `The shipment has been loaded onto the delivery vehicle` (DHL pristatymo maršrute: „Out for delivery“); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` arba `The recipient was not present. Please find more information here.` (pristatyti nepavyko, o pirmoje ir paskutinėje formuluotėse nieko nebuvo namuose; „Please find more information here“ yra DHL pagalbos nuorodos tekstas) ir `not delivered-bad address` (vairuotojas nerado adreso), visos „Delivery attempted“; `held for consignee collection` (palikta atsiėmimo punkte) ir `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (palikta ParcelShop arba skyriuje atsiėmimui), abi „Ready for pickup“; `shipment will be returned to origin-not ordered` (atsisakyta kaip neužsakytos) ir `shipment will be returned to origin-bad address` (grįžta, nes nerastas adresas), abi „Returned to sender“; ir `the shipment has been successfully delivered` („Delivered“, arba „Returned to sender“ po grąžinimo eilutės, nes siunta tuomet pasiekė siuntėją). Kai kurios siuntos vietoj to prasideda `Shipment information sent to FedEx`: etiketės duomenys išsiųsti FedEx, kuris pristato paskutinę atkarpą („Label created“). Tuomet sistema kopijuoja angliškus FedEx skenus, tokius kaip `Arrived at FedEx hub`, `Departed FedEx hub` ir `On the way`, visi „In transit“. FedEx eilutė `Delivery option requested, hold request received - check back later for shipment status` reiškia, kad gavėjas paprašė FedEx palaikyti siuntą ir FedEx gavo prašymą; siunta tebėra „In transit“.

**JRT ir UPS eilutės į Jungtines Valstijas.** Linijoje į JAV JRT rašo tik kiniškai, o Peek rodo jos eilutes angliškai, visas kaip „In transit“: `…号航班`, su skrydžio mėnesiu ir diena daugtaškio vietoje (`10/22号航班` yra spalio 22 d.), kaip „Booked on a flight“; `航班已飞` kaip „Flight has flown“; `航班抵达` kaip „Flight has arrived“; `提货中` kaip „Picking up the goods“ (oro uoste po nusileidimo ir prieš muitinę); `清关完成，已提货，待交仓` kaip „Customs clearance completed, goods picked up, awaiting hand-over to the warehouse“; ir `已交仓` kaip „Handed over to the warehouse“, pristatančios įmonės sandėliui prieš pirmąjį UPS centro skeną. Tada sistema kopijuoja kiniškus UPS skenus, kuriuos Peek rodo pačios UPS anglų kalba: `发件人已创建标签，但是 UPS 尚未收到包裹。` („Shipper created a label, UPS has not received the package yet.“: „Label created“); `等待递送至 UPS Access Point? 地点。` („Awaiting delivery to a UPS Access Point location.“, UPS pastaba, kad siunta keliaus į UPS Access Point, galinti pasirodyti dar prieš pirmą JRT skeną; sekimo sistema UPS registruoto ženklo simbolį rašo kaip klaustuką), kuri būsenos nekeičia; `抵达设施` („Arrived at Facility“), `离开设施` („Departed from Facility“), `UPS 设施处理` („Processing at UPS Facility“) ir `已提取` („Picked Up“, tarp UPS centrų skenų, ne jūsų atsiėmimas), visos „In transit“; `已装上递送车辆` („Loaded on Delivery Vehicle“) ir `准备今天递送` („Out For Delivery Today“), „Out for delivery“; ir `已递送` („Delivered“).

**J&T Express Mexico eilutės į Meksiką.** JRT linijoje į Meksiką po muitinės sistema kopijuoja ispaniškas J&T Express Mexico eilutes su miestu ir J&T padaliniu 【】 skliaustuose (čia rodoma kaip 【…】), Peek sistemoje visas kaip „In transit“ iki išvežiojimo: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (J&T kurjeris, įvardytas daugtaškio vietoje, paėmė išmuitintą siuntą: tarpinis žingsnis, ne pirmasis jūsų siuntos skenas ir ne jūsų atsiėmimas; JRT sekimo sistema ¡ gali rodyti kaip ?, o toliau gali būti J&T telefono numeris), tada `【…】Tu envío ha llegado a【…】` (pasiekė J&T padalinį) ir `【…】Tu envío ha salido de【…】con destino a【…】` (išvyko iš vieno J&T padalinio į kitą). Kai siunta pasiekia pristatantį J&T padalinį, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` reiškia, kad daugtaškio vietoje įvardytas J&T kurjeris važiuoja pas jus: „Out for delivery“ (po sakinio gali būti daugiau teksto).

Linijoje į Europą pačios JRT eilutės nurodomos Pekino laiku: 17:00 ten žiemą yra 09:00 Londone ir 10:00 Berlyne. Kopijuojamos DHL eilutės nurodomos DHL vietiniu laiku: prasidedančios `The shipment …`, `The international shipment …`, `the instruction data …` arba `A preferred location …`, transporto / maršruto priemonių eilutės, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` ir `shipment will be returned to origin …`. Peek tokią eilutę, įvardijančią miestą Vokietijoje ar paskirties šalyje, skaito to miesto laiku. Be miesto (šalies kodas greta eilutės miesto neįvardija) etiketės duomenis bei eilutes apie išsiuntimo ir eksporto siuntų centrus ir transportą į paskirties šalį jis skaito Vokietijos laiku, o likusias — paskirties šalies laiku (Vokietijos laiku, jei JRT įrašas nenurodo paskirties). Kopijuojamus UPS skenus ir bet kurią eilutę su vieta JAV Peek skaito tos vietos vietiniu laiku (UPS Access Point pastabą tik tada, kai nurodyta vieta JAV). Kopijuojamos J&T Express Mexico eilutės eina pagal J&T laikrodį Meksike, 14 valandų atsiliekantį nuo Pekino, ir Peek jas taip skaito, o pačios JRT eilutės tame maršrute lieka pagal Pekino laiką.

## Kas pristato JRT siuntas

**Į Europą** JRT linijos baigiasi su DHL — išskyrus FedEx liniją į Airiją (žemiau), liniją į Ispaniją, kuri baigiasi su CTT Express, ir liniją į Lenkiją, kuri baigiasi su InPost. DHL linijose JRT įteikia siuntą Deutsche Post skyriuje, o jo sekimo sistema kopijuoja DHL skenus. JRT perdavus siuntą, jos įraše vietoj JRT numerio atsiranda DHL numeris, nors vis dar be linijos pavadinimo. Kai Peek atpažįsta, kad numeris priklauso DHL, jis rodo „Delivery with DHL“ su numeriu (arba „Announced to DHL, not received yet“, kol DHL turi tik pranešimą be savo skeno) ir pereina prie DHL sekimo, kai DHL nuskanuoja siuntą (plačiau žemiau). Jei ne, paprašykite pardavėjo DHL numerio: DHL sekimas seka siuntą iki pristatymo (žr. [DHL Paket](carrier:dhl) apie jo numerius ir būsenas). Linijoje į Ispaniją `En tránsito internacional. Pendiente de recepción en CTT Express` reiškia, kad CTT Express pranešta apie atvykstančią siuntą, bet jos dar neturi („In transit“).

**Importo mokesčiai ES.** JRT oro linijose siunta praeina importo muitinę nusileidimo oro uoste (eilutės „At customs“ viršuje). Nuo 2026 m. lapkričio 1 d. ES taiko €2 tvarkymo mokestį už kiekvieną prekių rūšį internetu pirktoms prekėms iš už ES ribų; kas jį surenka kartu su PVM ar muitu, rasite [muitinėje sulaikytos siuntos](guide:customs).

**Į Jungtines Valstijas** JRT linijos baigiasi su UPS: JRT perduoda siuntą pristatančios įmonės sandėlyje (`已交仓`), o jo sekimo sistema kopijuoja UPS skenus iki pristatymo.

**Į Meksiką** JRT linija baigiasi su J&T Express Mexico, kurios ispaniškus skenus kopijuoja sekimo sistema (viršuje).

**FedEx linijoje į Airiją**, kurios paslaugos pavadinime minimas FedEx, JRT perduoda siuntą FedEx, o įraše tuomet vietoj JRT numerio laikomas FedEx numeris. Kai tas numeris atitinka kurį nors FedEx formatą, Peek rodo „Delivery with FedEx“ su numeriu (arba „Announced to FedEx, not received yet“, kol FedEx turi tik pranešimą) ir pereina prie FedEx sekimo, kai FedEx nuskanuoja siuntą, kaip ir DHL atveju (plačiau žemiau). Kai pristato FedEx, o Peek nerodo FedEx numerio, paprašykite jo pardavėjo ir sekite per [FedEx](carrier:fedex).

**Kitur** Peek nežino, kas pristato JRT siuntas. Paklauskite pardavėjo, kuri įmonė pristato jūsų užsakymą ir kokiu numeriu: pristatymo bandymams, atsiėmimo punktams ir saugojimo terminams galioja tos įmonės taisyklės. Paprašė sumokėti importo mokesčius? Žr. [muitinėje sulaikytos siuntos](guide:customs).

## JRT siunta neatvyksta arba sekimas įstrigo

**Tik pirmosios eilutės.** `货物电子信息已经收到`, `Shipment information received` arba vien tik DHL ar FedEx etiketės eilutė reiškia, kad pardavėjas užregistravo siuntą, bet niekas jos nenuskanavo. Jei po kelių dienų niekas nesikeičia, paklauskite pardavėjo, ar ji tikrai išsiųsta.

**Laukiama skrydžio.** Skrydžio eilutė nurodo dieną, kuriai skrydis rezervuotas, o `航班延误，预计…号飞出 Flight delayed, estimated departure on …` — naują dieną. Jei ta diena praeina be išvykimo eilutės, praneškite pardavėjui.

**Nieko po `已交服务商`, `Delivery to final service provider` arba `已交仓`.** JRT dalis baigta. Jei jo sistema nekopijuoja DHL, UPS, FedEx ar J&T Express Mexico skenų arba Peek nerodo DHL ar FedEx numerio, tolesni žingsniai matomi pristatančios įmonės sekime: paprašykite to numerio pardavėjo. Daugiau — [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Nieko nerasta.** Nežinomam numeriui JRT sekimo sistema parodo vieną rezultatą su numeriu kaip nuoroda ir visais kitais tuščiais stulpeliais. Peek tą atsakymą laiko nerastu: rodo „Waiting for JRT“, o po dviejų dienų — „Check the tracking number“. Patikrinkite numerį su pardavėjo žinute, simbolis po simbolio.

**Adresas nerastas.** Po `not delivered-bad address` patikrinkite adresą užsakyme ir nedelsdami praneškite pardavėjui. Jei seka `shipment will be returned to origin-bad address`, siunta grąžinama: prašykite pardavėjo grąžinti pinigus arba išsiųsti naują siuntą.

**Pristatyta, bet niekas neatvyko.** Pristatymo skenas priklauso pristatančiai įmonei, ne JRT: teiraukitės jos, o tada praneškite pardavėjui. Daugiau — [pažymėta kaip pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba grąžinta.** Siuntą pas JRT užsakė pardavėjas, tad pinigų grąžinimo ar naujos siuntos prašykite pardavėjo arba prekyvietės. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## JRT kontaktinis numeris ir klientų aptarnavimas

2026 m. spalio 29 d. duomenimis, Peek nerado jokių JRT kontaktinių duomenų: be sekimo sistemos nežino jokios įmonės svetainės ir jokio telefono numerio, el. pašto ar adreso gavėjams. Siuntą pas JRT užsakė pardavėjas, todėl dėl užsakymo kreipkitės į pardavėją, o jei jis neatsako — į prekyvietę.

## Sekite JRT siuntą su Peek

[Peek](/) atpažįsta JRT numerį iš jo formato — JRT, dešimt skaitmenų ir MM, kurio nenaudoja joks kitas vežėjas jo kataloge — taip pat nuorodą į JRT sekimo sistemą (viršuje). Šešiolikos skaitmenų UP nuorodai Peek paklausia JRT sekimo sistemos, ar ji ją žino, ir pasirenka JRT, kai ši patvirtina. Jokia kita nuoroda neturi atpažįstamo formato: vis tiek ją įklijuokite, nes Peek seka daugiau nei 4 500 vežėjų, tada paspauskite „Change“ ir pasirinkite JRT (įvedus 今日通 arba Jinritong taip pat randama), arba jau pridėtai siuntai naudokite „Change carrier“. Sekant nuorodą Peek rodo JRT numerį prie „JRT tracks this as“, kol JRT perduoda siuntą ir įraše atsiranda DHL arba FedEx numeris. Tačiau Peek pašalina brūkšnelius, todėl nuoroda su brūkšneliais per Peek nerandama: paprašykite pardavėjo JRT…MM numerio.

Peek rodo būseną, kiekvieną eilutę su jos vieta ir paskirties šalį, kai ją nurodo JRT įrašas, vadovaudamasis eilutėmis, o ne įrašo santrauka. Laikas skaitomas Pekino laiku, išskyrus eilutes su kitu laikrodžiu (viršuje), ir rodomas jūsų įrenginio laiko juosta. Peek sulaiko eilutę, įrašytą daugiau nei dvylika valandų prieš joje nurodytą laiką, arba daugiau nei šešias valandas prieš jį tą pačią sekundę kaip tokia eilutė, bei kiekvieną eilutę su data po tikrinimo. Tada istorija iki pristatymo ar grąžinimo prasideda „Other sites may show more steps, but they’re only predictions.“, o „Show them“ parodo tas eilutes pilkai, kiekvieną su „Predicted for“ ir jos diena. Tokia eilutė niekada nelaikoma skenu: ji nekeičia būsenos ir nesiunčia įspėjimo. Peek praleidžia vardus, adresą, pašto kodus, svorį, mokesčius, parašą ir pristatymo įrodymą bei nerodo numatomos pristatymo datos: JRT jos nepateikia.

Į Jungtines Valstijas Peek seka siuntas JRT sekimo sistemoje su kopijuojamais UPS skenais, nebent JRT įraše būtų paties pristatančio vežėjo numeris, pavyzdžiui, UPS 1Z…: tuomet Peek pereina prie to vežėjo, kaip ir su kitais numeriais žemiau. Į Europą, kai tik JRT įraše atsiranda numeris, kurį Peek atpažįsta kaip DHL, Peek paklausia ir DHL bei pereina prie DHL sekimo, kai DHL parodo bent tokį pat naują skeną kaip naujausias JRT, išsaugodamas JRT skenus istorijoje; iki tol lieka JRT sistemoje su kopijuojamais DHL skenais. FedEx linijoje į Airiją Peek elgiasi taip pat su FedEx, kai tik JRT įraše atsiranda numeris vienu iš FedEx formatų. Peek taip pat perduoda [Swiss Post](carrier:swiss-post), kai įraše nurodyta Swiss Post linija ir numeris siuntai į Šveicariją arba Lichtenšteiną. Esant kitam numeriui įraše vietoj JRT, Peek klausia paskirties šalies pašto, jei tai tarptautinis pašto siuntos numeris (dvi raidės, devyni skaitmenys, dvi raidės), kitu atveju — vienintelio vežėjo, kurio formatą jis tikrai atitinka, ir pereina ten tuo pačiu būdu. Gavę bet kokį kitą pristatymo numerį iš pardavėjo, pridėkite jį kaip atskirą siuntą.

Kol siunta atverta arba jos pristatymo dieną įjungus pranešimus, Peek tikrina iki kas 10 minučių; kitu atveju kas valandą, kaip ir visais atvejais JRT nutilus (12 valandų ties pirmosiomis eilutėmis arba dvi dienos be naujienų). Kai siunta „Out for delivery“, Peek tikrina iki kas 2 minutes nuo 06:00 vietos laiku išvežiojimo dieną, kol pats JRT arba perėmęs vežėjas atsako (kas 5 minutes, kai to vežėjo užklausai reikia naršyklės, kaip gali būti su DHL, FedEx ir UPS). Per sekimo paslaugas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių pristatymo dieną tomis pačiomis sąlygomis. Po perdavimo vežėjui, turinčiam savo tempą, Peek jo laikosi, įskaitant išvežiojimą. Linijoje į Europą tą būseną nustato kopijuojama DHL eilutė `The shipment has been loaded onto the delivery vehicle` (po perdavimo — paties naujojo vežėjo sekimas), linijoje į JAV — kopijuojamos UPS eilutės `已装上递送车辆` ir `准备今天递送`, o linijoje į Meksiką — J&T Express Mexico `…está en camino a tu domicilio.`. Jis gali pranešti apie kiekvieną skeną, tik svarbius žingsnius arba „Delivery only“. „Important steps“ (pristatymas, atsiėmimas, muitinė, nepavykę bandymai ir grąžinimai) įspėja apie JRT eilutes „At customs“ ir `returned shipment has been received by processing center`, apie kopijuojamas DHL eilutes dėl išvežiojimo, nepavykusio bandymo, atsiėmimo punkto, pristatymo ir grąžinimo, apie kopijuojamas UPS išvežiojimo ir pristatymo eilutes bei kopijuojamą J&T Express Mexico `…está en camino a tu domicilio.`, bet ne apie JRT skrydžius, `已交服务商` ar `已交仓`. Peek negali susisiekti su JRT ar pardavėju už jus.

## Klausimai apie JRT sekimą

### Kas yra JRT (今日通 / Jinritong) ir kaip atrodo JRT…MM numeris?

JRT yra 厦门今日通商贸有限公司 (Xiamen Jinritong) — ekspeditorius Siamene, Kinijoje. Jo važtaraščiai yra 15 simbolių (`JRT`, dešimt skaitmenų ir `MM`; devyni skaitmenys reiškia trūkstamą skaitmenį), o sekimo sistema veikia Hualei (华磊) platformoje.

### Kodėl JRT rašo „delivered“, nors mano siunta neatvyko?

Dėl JRT angliškų vertimų: `Cargo delivered to airport` reiškia, kad JRT atidavė siuntą skrydžiui, o `Delivered to service provider` arba `Delivery to final service provider` — perdavimą vietiniam vežėjui. Nei vienas nereiškia pristatymo jums, ir Peek juos palieka kaip „In transit“.

### Kas pristato JRT siuntas Europoje, JAV ir Meksikoje?

Į Europą dauguma JRT linijų perduoda DHL (su CTT Express Ispanijos linijoje, InPost Lenkijoje ir FedEx Airijos FedEx linijoje). Į Jungtines Valstijas JRT perduoda UPS, o į Meksiką — J&T Express Mexico. Kitur paklauskite pardavėjo, kuri įmonė pristato ir koks jos numeris.

### Ar JRT siuntoms iš Kinijos taikomi ES muitinės mokesčiai?

Internetiniams užsakymams, išsiųstiems iš už ES ribų, nuo 2026 m. lapkričio 1 d. taikomas Europos Komisijos €2 ES tvarkymo mokestis už kiekvieną prekių rūšį kartu su taikomu muitu ar PVM; kaip vežėjai jį renka, žr. [muitinėje sulaikytos siuntos](guide:customs).

### Kaip susisiekti su JRT dėl įstrigusios ar dingusios siuntos?

Susisiekite su pardavėju arba prekyviete, kurioje užsakėte — siuntą pas JRT užsakė pardavėjas. Be paprasto HTTP sekiklio Peek nerado jokios JRT svetainės, telefono numerio ar el. pašto adreso gavėjams.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – įmonės pavadinimas ir inicialai, Hualei platforma, sekiklis tiesioginiu adresu per paprastą HTTP, jo nuorodos ir jokios paskelbtos nuorodos, JRT…MM ir UP numerių formatai, raidė O po JRT skaitoma kaip JRT, paieška pagal numerį arba nuorodą su brūkšneliais, eilučių formuluotės ir jų etapai, anglų kalba vien kiniškoms eilutėms, tik kiniškos eilutės į Europą nuo nusileidimo iki perdavimo Vokietijoje, kopijuojamos DHL eilutės ir Deutsche Post skyrius, JAV linija ir kopijuojamos UPS eilutės vietos laiku, FedEx linija ir jos kopijuojami skenai, DHL ar FedEx numeris įraše po perdavimo, perdavimas DHL ir FedEx linijoje į Airiją FedEx, perdavimas Swiss Post, Pekino laikas ir DHL vietos laikas kopijuojamoms eilutėms pagal nurodytą miestą, atsakymas nežinomam numeriui, ką Peek rodo, sulaiko ir praleidžia, DHL neteisingo adreso eilutės, kelių linija per Sindziangą ir Kazachstaną, vėluojantis skrydis, CTT Express pranešimas, kopijuojamos J&T Express Mexico eilutės į Meksiką ir Meksiko laikas, baigtas išmuitinimas paskirties vietoje bei DHL atvykimo, importo centro ir pristatymo automobilio eilutės (lapkričio 9 d.), DHL nepavykusio pristatymo ir ParcelShop eilutės su pagalbos nuorodos tekstu (lapkričio 10 d.), skrydžio, į kurį kraunama siunta, eilutė (lapkričio 13 d.), Kazachstano–Rusijos siena kelių linijoje, perdavimas teikėjui oro linijoje į Ispaniją ir UPS Access Point pastaba (lapkričio 14 d.)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 ES tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
:::
