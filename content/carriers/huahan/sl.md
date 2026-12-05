---
title: HuaHan Logistics sledenje: številke HHW…YQ in kdo dostavlja
description: Sledi paketu HuaHan Logistics (华翰物流) s Kitajske: kako je videti številka HHW…YQ, kaj pomenijo skeniranja in kako najdeš, kdo dostavlja v tvoji državi.
slug: huahan-sledenje-posiljki
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, tudi HuaHan Express ali 华翰速递) je kitajski prevoznik, ki pakete z letalom pošlje iz Kitajske in jih v ciljni državi preda lokalnemu prevozniku, ki jih dostavi. Če je trgovina tvoje naročilo poslala s HuaHanom, poišči številko, ki se začne s HHW in konča z YQ, ter jo prilepi v zgornje polje. Lastno sledenje HuaHan je na njegovi spletni strani hh-exp.cn in lahko poimenuje prevoznika, ki dostavlja v tvoji bližini, skupaj s številko tega prevoznika za tvoj paket.

## Številka za sledenje HuaHan: kako je videti

Peek pozna tovorne liste HuaHan kot HHW, dve črki, deset števk in YQ — skupaj 17 znakov. Z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, dve črki, deset števk in YQ: tovorni list HuaHan. |
| `HHWCN482910573YQ` | Samo devet števk: ni oblika HuaHan. Preveri, ali manjka števka. |
| `WNBAA4829105736YQ` | Prav tako se konča z YQ, a se začne z WNB: številka [WanbExpress](carrier:wanbexpress). |
| `JXCAA4829105736YQ` | JXC spredaj: številka [Juxi Express](carrier:juxi-express). |

Številni kitajski špediterji zaključujejo svoje tovorne liste z YQ, vsak s svojimi črkami spredaj: prav HHW označuje HuaHan in noben drug prevoznik v Peekovem katalogu ga ne uporablja. Presledki, vezaji in male črke niso pomembni, ko številko prilepiš v Peek.

**Kje jo najdeš.** Trgovina posreduje številko v e-pošti o pošiljanju ali na strani tvojega naročila. Če je ne najdeš, glej [kako najti številko za sledenje](guide:find-tracking-number).

**Druga številka.** Sledenje HuaHan lahko prikaže tudi lastno številko lokalnega prevoznika za paket. HuaHan včasih doda pripono za podčrtajem, ki je številka prevoznika nima: izpusti jo, ko številko preverjaš na strani tega prevoznika.

## Pojasnilo statusov sledenja HuaHan

Sledenje HuaHan izpiše vsako skeniranje s časom, besedilom in krajem, najnovejša najprej. Njegova lastna skeniranja so v angleščini, nekatera s kitajščino spredaj. Tukaj so v vrstnem redu, kot jih navaja Peekova koda:

| HuaHan zapiše | Kaj to pomeni zate | Peek prikaže |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Trgovina je HuaHanu poslala podatke o paketu. HuaHan paketa še nima. | »Label created« |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHanov center na Kitajskem ima paket: v zgodovinah v Peekovi kodi v Šenženu. | »Received by carrier« |
| `快件操作完成 Shipment departed from facility` | Obdelano in na poti iz tega centra. | »In transit« |
| `Transfer to Origin airport` | Na poti na letališče. | »In transit« |
| `Export customs clearance completed` | Izvozno carinjenje pri odhodu je zaključeno. Ne carina tvoje države. | »In transit« |
| `Departed from airport of Origin` | Letalo je vzletelo. | »In transit« |
| `Import Customs clearance started` | Ima ga carina v ciljni državi. | »At customs« |
| `Arrived at destination airport` | Letalo je pristalo v ciljni državi. | »In transit« |
| `Import Customs clearance completed` | Uvozna carina ga je sprostila. | »In transit« |
| `Has been given to local carrier` | HuaHan ga je predal prevozniku, ki ga dostavi. Sledijo lastne vrstice tega prevoznika. | »In transit« |

**Vrstice lokalnega prevoznika.** Po predaji sledenje HuaHan posreduje skeniranja lokalnega prevoznika. Peek jih prebere iz HuaHanove kode za korak, kjer obstaja, ali iz njihovega besedila. Besedila, ki jih je Peekova koda srečala in jih pripisuje temu prevozniku:

| Po predaji | Kaj to pomeni zate | Peek prikaže |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Lokalni prevoznik ima paket. | »In transit« |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | V skladišču ali sortirnem centru lokalnega prevoznika, ali še vedno tam. | »In transit« |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | V vozlišču lokalnega prevoznika na Madžarskem, nato v premikanju med njegovimi vozlišči. | »In transit« |
| `In Transit, Picked Up` (sledi nemško `Einrollung` od DPD), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | V dostavnem depoju DPD: njegovo prihodno skeniranje tam, ne prevzem pri tebi, nato skeniranje za vsak dan, ko paket tam čaka. | »In transit« |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Na dostavni poti. | »Out for delivery« |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Na dostavni poti, z besedami [Sameday](carrier:sameday), kurirja v Romuniji in Bolgariji. | »Out for delivery« |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD ga je poskusil dostaviti in ni mogel. Z daljšo vrstico gre paket na prevzemno mesto. | »Delivery attempted« |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Po tem poskusu je DPD pustil paket na prevzemnem mestu, da ga prevzameš. | »Ready for pickup« |
| `The parcel has been successfully delivered.` | Dostavljeno. | »Delivered« |

HuaHan razvršča skeniranja lokalnega prevoznika za dostavo na poti, prevzemno mesto in dostavo pod svoje kode, Peek pa jih prikazuje kot »Out for delivery«, »Ready for pickup« ali »Delivered«, razen če besede imenujejo drug korak: HuaHan pod svojo kodo za dostavo na poti daje tudi odhod USPS iz distribucijskega centra.

**Dve vrstici, ki zmedeta ljudi.** `We will pick up your parcel from the sender soon.` se lahko pojavi blizu začetka, še preden HuaHan sploh prejme paket na Kitajskem: gre za obvestilo lokalnega prevoznika, da je bil obveščen o paketu, ne pa za prevzem pri tebi. Peek prikaže »Label created«. `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` je opomba tega prevoznika o preusmeritvi, za katero si zaprosil, prav tako zapisana, ko je paket še na Kitajskem. Ničesar ne premakne in Peek ji ne da lastnega statusa.

**Podatki, ne skeniranja.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, včasih brez pike, je DHL-ov zapis podatkov o paketu za zadnji del poti, posredovan preden ima HuaHan paket na Kitajskem ali po odhodu od tam. `货物电子信息已经收到` (prejeti elektronski podatki blaga) v kitajščini so podatki naročila in lahko pridejo po tem, ko ima HuaHan paket. Nobeno ni premik: Peek prikaže »Label created« ali ohrani status, ki ga je paket že imel.

**Eno skeniranje, dve vrstici.** Sledenje HuaHan lahko eno skeniranje lokalnega prevoznika izpiše dvakrat ob istem času: z besedami tega prevoznika in njegovim krajem ter brez kraja s splošnimi besedami HuaHana, na primer `Delivered, Parcel was delivered successfully`. Peek obdrži vrstico s krajem.

**Po pošti.** HuaHan lahko paket pošlje tudi prek China Posta. Njegovo sledenje tedaj posreduje skeniranja China Posta v kitajščini, s pošto v 【】, kasneje pa skeniranja ciljne pošte, kot jih kopira China Post. Peek jih prikaže v kitajščini, kot jih posreduje HuaHan:

| HuaHan posreduje | Kaj to pomeni zate | Peek prikaže |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post je prevzel paket od HuaHana: od tu gre po pošti. | »In transit« |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Sortirano, prispelo ali zapustilo urad China Posta na Kitajskem, imenovan v 【】. | »In transit« |
| `送交出口海关` | Predano izvozni carini na Kitajskem. To ni carina tvoje države. | »At customs« |
| `出口海关/放行` | Izvozna carina ga je sprostila. | »In transit« |
| `已交承运商运输` | Predano letalskemu prevozniku, ki ga pelje v tujino. | »In transit« |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Prispelo v ciljno državo, v center obdelave njene pošte ali na tranzitni urad na poti. | »In transit« |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Zadržano za uvozno carino tvoje države; oklepaj pove, da čaka predložitev mejnim ali varnostnim organom. | »At customs« |
| `境外进口互换局留存`, `送交境外进口海关` | Zadržano na izmenjalnem uradu ciljne pošte, nato predano uvozni carini. | »At customs« |
| `寄达地海关允许进口（无需缴税）` | Uvozna carina je dovolila uvoz brez plačila carine. | »In transit« |
| `离开【…】处理中心`, `已到达【…】投递局` | Zapustilo center obdelave v državi, navedeni v 【】, nato prispelo na dostavni urad. | »In transit« |

**Prek Landmark Globala.** Pri nekaterih paketih sledenje HuaHan prenaša vrstice [Landmark Globala](carrier:landmark-global) v angleščini. Prvi dve prideta, preden ima HuaHan paket na Kitajskem; ostale sledijo predaji Landmark Globala omrežju [bpost](carrier:bpost), ki opravi dostavo:

| HuaHan prenaša | Kaj to pomeni zate | Peek prikaže |
| --- | --- | --- |
| `Shipment Data Uploaded` | Zapis Landmark Globala o podatkih pošiljatelja. Ni premik. | »Label created« |
| `Processed` | Obdelava Landmark Globala v isti minuti kot ta zapis. Ni prejem paketa: obvestilo, in Peek ohrani fazo pred njim. | Faza pred njim |
| `Incoming scan at facility` | Depo ima paket po predaji omrežju bpost. | »In transit« |
| `Outgoing scan at facility` | Zapustil je ta depo. Dostavna pot je lahko še dneve stran. | »In transit« |
| `Out for delivery (On the way)` | Na dostavni poti. | »Out for delivery« |
| `Delivery attempt (Delivery not possible)` | Dostavna pot, ki ga ni dostavila. | »Delivery attempted« |

HuaHan razvršča `Outgoing scan at facility` pod svojo kodo za dostavo na poti, toda besede označujejo odhod iz depoja, zato Peek prikaže »In transit«.

## Kdo dostavlja pakete HuaHan

Po `Has been given to local carrier` paket dostavi prevoznik v ciljni državi, sledenje HuaHan pa ga lahko poimenuje in poda njegovo številko.

**Kaj kaže Peekova koda.** Ena zgodovina HuaHan prikazuje dostavo prek Sameday: njena vrstica za dostavo na poti kaže na aplikacijo SAMEDAY. Peekova koda pričakuje od HuaHana tudi številke [USPS](carrier:usps): ko HuaHan poda dolgo črtno kodo nalepke USPS, Peek iz nje obdrži lastno številko za sledenje USPS. [DHL](carrier:dhl) je rezerviran za zadnji del poti nekaterih paketov: zgoraj citirana podatkovna vrstica je njegov zapis podatkov pošiljatelja. DPD dostavlja nekatere: njegova skeniranja depoja, kot je `In Transit, Scanned By DPD At parcel delivery centre.`, so v zgornji tabeli. [CTT Express](carrier:ctt-express) je najavljen za zadnji del poti drugih: sledenje HuaHan posreduje njegovo obvestilo `Pendiente de recepción en CTT Express` (»čaka na prejem pri CTT Express«) nekaj minut po prihodnem skeniranju HuaHana na Kitajskem, po madridskem času, in Peek prikaže »Label created«. Drugi potujejo prek [Landmark Globala](carrier:landmark-global): sledenje HuaHan prenaša njegove vrstice od zapisa podatkov pošiljatelja do dostavne poti, po predaji Landmark Globala pa dostavlja omrežje bpost (glej »Prek Landmark Globala« zgoraj). Poleg teh koda ne veže nobenega prevoznika na nobeno državo: Peek sledi tistemu, ki ga HuaHan imenuje za tvoj paket.

**Poskusi dostave in prevzem.** Poskusi, obvestila ter kje in kako dolgo zamujeni paket čaka sledijo pravilom lokalnega prevoznika: vprašaj tega prevoznika z njegovo številko za nov termin dostave. Glej [zamujena dostava](guide:missed-delivery) in [neprevzeti paketi](guide:uncollected-parcel).

**Carina v EU.** Blago, kupljeno na spletu zunaj EU, nosi €3 carine na postavko za pakete vrednosti do €150 od 1. julija 2026 in €2 pristojbine EU za obravnavo na postavko ne glede na vrednost od 1. novembra 2026. Postavka je blago z enako tarifno uvrstitvijo, opisom in, kadar se zahteva, poreklom. Peek ni mogel preveriti, ali jih HuaHan prodajalcu zaračuna vnaprej: vprašaj trgovino, ali jih je vključevala tvoja cena. Drugje je znesek, ki ga dolguješ, odvisen od tvoje države. Glej [paketi, zadržani na carini](guide:customs).

## Paket HuaHan ne prispe ali sledenje stoji

**Številka ni najdena.** Ko HuaHan nima zapisa o številki, njegovo sledenje odgovori 没有找到记录 (»zapis ni najden«), Peek pa prikaže »Waiting for HuaHan Logistics« in še naprej preverja. Če HuaHan številke še vedno ne pozna dva dni kasneje in zanjo ni odgovoril nihče drug, Peek prikaže »After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.«. Preveri številko po sporočilu prodajalca znak za znakom: HHW, dve črki, deset števk, YQ. Če se po nekaj dneh nič ne pojavi, vprašaj prodajalca, ali je bil paket res poslan.

**Zastoj na `Shipment information received`.** Trgovina je naročila pošiljko, vendar HuaHan paketa še ni poskeniral. Vprašaj trgovino, kdaj ga je predala.

**Zastoj na `Import Customs clearance started`.** Paket ima carina v tvoji državi. Če te prosijo za plačilo uvoznih dajatev, glej [paketi, zadržani na carini](guide:customs); če tam ostane dlje časa, obvesti prodajalca.

**Nič po `Has been given to local carrier`.** Paket ima lokalni prevoznik in njegovo lastno sledenje je lahko pred HuaHanovim. Poišči njegovo ime in številko na sledenju HuaHan ali na kartici paketa v Peeku, kadar Peek tega prevoznika pozna, ali vprašaj prodajalca, kateri prevoznik dostavlja.

**Brez posodobitve več dni.** Ko paket, ki je še na poti, štiri dni nima novega skeniranja, ga Peek označi z dnevom zadnjega skeniranja (»No tracking update since Mon 12 Oct«) in opozori, da so paketi pogosto tihi na dolgih letih, na carini ali čez vikend; po treh tednih brez novosti svetuje, da raje vprašaš prodajalca. Glej [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje paketom s Kitajske](guide:tracking-from-china).

**Dostavljeno, vendar ni prišlo nič.** Preveri, kje je bil odložen, in vprašaj sosede, nato lokalnega prevoznika in prodajalca. Glej [dostavljeno, a neprejeto](guide:delivered-not-received).

**Izgubljeno ali vrnjeno.** Paket je pri HuaHanu rezerviral prodajalec, zato od prodajalca ali tržnice zahtevaj vračilo kupnine ali nov paket. Glej [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka in podpora strankam HuaHan

Na svoji spletni strani ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) HuaHan navaja telefonsko linijo na **Kitajskem**, `400-015-6080`, brez objavljenega delovnega časa, in sedež v Šenženu; e-pošte podpore za prejemnike ne navaja. Prodajalec je paket rezerviral pri HuaHanu in na njega se obrni glede naročila, na tržnico pa, če prodajalec ne odgovarja. Za samo dostavo vprašaj lokalnega prevoznika.

## Sledi paketu HuaHan s Peek

[Peek](/) takoj poimenuje HuaHan Logistics iz številke HHW…YQ (»Detected carrier«) in povpraša sledenje HuaHan zgolj s to celotno številko: račun, poštna številka ali telefonska številka niso potrebni. Za številko naročila zaprosi prodajalca za tovorni list HHW…YQ. Če imaš le številko lokalnega prevoznika, prilepi raje to: Peek sledi več kot 5.500 prevoznikom.

Peek prikazuje status, vsako skeniranje z njegovim krajem in ciljno državo iz zapisa HuaHana. Sledenje HuaHan izpisuje čase brez časovnega pasu. Peek bere HuaHanova lastna skeniranja po uri njihovega kraja ali odseka, na katerem je bil paket: pekinški čas na Kitajskem. Skeniranja lokalnega prevoznika po `Has been given to local carrier` se berejo po uri tvoje države, kadar ima en časovni pas. Vsak čas je prikazan v časovnem pasu tvoje naprave. HuaHan ne poda pričakovanega datuma dostave ali teže, zato Peek ne prikaže nobenega.

Ko HuaHan poimenuje lokalnega prevoznika, ki ga Peek pozna, s številko v obliki tega prevoznika, kartica paketa to pove (na primer »Delivery with USPS« ali »Announced to USPS, not received yet«, dokler ima ta prevoznik le najavo paketa brez lastnega skeniranja) in navede številko tega prevoznika za HuaHanovo. Peek nato povpraša tudi tega prevoznika. Če HuaHan poda poštno sprejemno številko (dve črki, devet števk, dve črki) in nobenega prevoznika, ki ga Peek pozna, Peek povpraša pošto ciljne države; pri drugi številki edinega prevoznika, na katerega kaže njena oblika. Ko ta prevoznik prikaže skeniranje, vsaj tako sveže kot najnovejše pri HuaHanu, Peek sledi paketu tam in obdrži HuaHanovo zgodovino. Če HuaHan ne poda številke za lokalnega prevoznika, Peek ostane pri sledenju HuaHan, ki še naprej posreduje skeniranja tega prevoznika.

Ko sledenje HuaHan ni dosegljivo, Peek namesto tega povpraša storitve za sledenje in prikaže zgodovino, ki jo imajo, z njihovimi besedami.

Medtem ko imaš paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti od 6.00 po lokalnem času na dan, ko paket odide v dostavo (vsakih 5, ko preverjanje odpre brskalnik), dokler se odziva lastno sledenje HuaHan; sicer vsako uro. Prek storitev sledenja preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan dostave pod istim pogojem. Ko dostavo prevzame drug prevoznik, Peek sledi tempu tega prevoznika. Po dveh dneh brez novosti (12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča te lahko o »Every scan«, »Important steps« ali »Delivery only«. »Important steps« zajema `Import Customs clearance started`, carinska skeniranja China Posta, ki jih HuaHan posreduje v kitajščini za paket, poslan po pošti (na primer `送交出口海关` in `送交境外进口海关`), dostavno pot, prevzemno mesto in dostavo, ne pa letov ali HuaHanovih lastnih skeniranj izvozne carine: izvozno carinjenje na poti do letališča, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, je rutinski korak pred letom in Peek ga prikaže kot »In transit«. Peek namesto tebe ne more stopiti v stik s HuaHanom ali prodajalcem.

## Vprašanja o sledenju HuaHan

### Kaj je HuaHan Logistics (华翰物流)?

Kitajski prevoznik, imenovan tudi HuaHan Express ali 华翰速递, ki pošilja pakete v tujino. V zgodovinah, ki jih hrani Peekova koda, se njegova skeniranja začnejo v centru v Šenženu, sledijo letu in carini ter se končajo s skeniranji lokalnega prevoznika, ki dostavlja v ciljni državi.

### Kje lahko sledim paketu HuaHan?

V zgornjem polju ali na HuaHanovem lastnem sledenju na hh-exp.cn. To sledenje najprej zahteva, da opraviš preverjanje: klikanje po vrstnem redu ali preprost seštevek. Uporabi celotno številko HHW…YQ.

### Kaj pomeni »Has been given to local carrier« pri sledenju HuaHan?

Uvozna carina je paket spustila naprej in HuaHan ga je predal prevozniku, ki ga dostavlja v tvoji državi. Skeniranja tega prevoznika sledijo v zgodovini HuaHana.

### Kdo dostavlja pakete HuaHan v moji državi?

Lokalni prevoznik, ki ga sledenje HuaHan lahko poimenuje z njegovo številko za paket. Peekova koda kaže Sameday v eni zgodovini in skeniranja depoja DPD, bere številke USPS, hrani podatke DHL in obvestilo CTT Express za zadnji del poti nekaterih paketov ter bere vrstice Landmark Globala za druge, pri čemer po predaji dostavlja omrežje bpost: preveri sledenje HuaHan ali vprašaj prodajalca.

### Na koga se obrnem zaradi pogrešanega paketa HuaHan?

Na prodajalca, pri katerem si naročil: ta je rezerviral paket pri HuaHanu. Lastna telefonska linija HuaHana je na Kitajskem (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 carina na postavko do €150 od 1. julija 2026, €2 pristojbina EU za obravnavo od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 na postavko ne glede na vrednost, kaj je postavka
- [HuaHan Express: 联系我们 (kontakt, v kitajščini)](https://www.hh-exp.com/lxwm) – sedež v Šenženu in uradna telefonska linija 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – imena, oblika številke HHW, sledenje in njegovo preverjanje s seštevkom, besedila skeniranj, kode in njihove faze, posredovana skeniranja lokalnega prevoznika in podvojene vrstice, besedilo Sameday, skeniranja depoja DPD, poskusi in prevzemno mesto, obvestilo CTT Express, skeniranja China Posta in ciljne pošte v kitajščini na poštni liniji in njihove faze, prenesene vrstice Landmark Globala, predaja omrežju bpost in njihove faze, ime in številka lokalnega prevoznika s pripono za podčrtajem in črtne kode USPS, ure, ciljna država, brez datuma dostave ali teže, predaja
:::
