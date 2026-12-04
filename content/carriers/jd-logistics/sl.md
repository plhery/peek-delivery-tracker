---
title: JD Logistics sledenje: številke JD, statusi in stik
description: Sledite paketu JD Logistics (京东物流): videz številk JD in VG, pomen korakov JD, kdo dostavlja v ZDA in kako stopiti v stik z JD.
slug: jd-logistics-sledenje-posiljki
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) je logistična dejavnost podjetja JD.com, ki tudi sama kotira na borzi v Hongkongu. V tujini deluje pod blagovnima znamkama JoyLogistics in JoyExpress: pošilja zaloge prodajalcev iz svojih skladišč v ZDA, Združenem kraljestvu, Avstraliji in drugih državah ter prevaža pakete iz Kitajske za spletne prodajalce. Sledite paketu na [mednarodnem sledilniku JD](https://www.jingdonglogistics.com/Tracking) v angleščini ali prilepite številko v zgornje polje. Številko pošlje trgovina, ki je odpremila vaše naročilo.

## Številka za sledenje JD Logistics: kako je videti

Oblike, ki jih Peek prepozna kot JD Logistics, in ena, ki to ni, z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `JD4829105736491` | JD in 13 števk: tovorni list JD Logistics. |
| `JDA482910573649` | JD, črka in 12 števk: prav tako JD Logistics. |
| `JDAP48291057364` | JD, dve črki in 11 števk: prav tako JD Logistics. |
| `VG48291057364` | VG in 11 števk: prav tako JD Logistics, vendar imajo to obliko lahko tudi številke La Poste, zato Peek ne poimenuje JD takoj (spodaj). |
| `JD482910573649182736` | JD in 18 števk: ni JD Logistics. To obliko uporablja [DHL Paket](carrier:dhl). |

Male črke, presledki in vezaji v Peeku niso pomembni. Mednarodni sledilnik JD sprejme do 100 številk naenkrat, ločenih s presledki: pritisnite Enter ali »Track«.

**Kje jo najdete.** Posreduje jo trgovina, ki je naročila JD, v svojem e-poštnem sporočilu o odpremi ali na strani naročila. Če je ne najdete, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

**Paket znotraj Kitajske.** Paket na poti znotraj Kitajske, na primer v skladišče posrednika, spremljate na kitajski strani JD, [jdl.com](https://www.jdl.com/orderSearch). Vpišite številko tovornega lista ali paketa pod `运单查询` (iskanje tovornega lista) in pritisnite `立即查询` (išči zdaj). Sprejme več številk, ločenih z vejicami, presledki ali prelomi vrstic.

## Razlaga statusov sledenja JD Logistics

Mednarodno sledenje JD navaja vsak korak v angleščini skupaj s krajem, kjer se je zgodil. To so koraki, ki jih je Peek videl z besedami JD, po vrstnem redu, v katerem jih sreča paket iz enega od skladišč JD v tujini:

| JD navaja | Status v Peeku | Kaj pomeni za vas |
| --- | --- | --- |
| `Picking Completed.` | »Received by carrier« | Vaše naročilo je bilo pripravljeno v skladišču JD, kjer je že bila zaloga prodajalca. |
| `Weighed at Warehouse.` | »Received by carrier« | Stehtano v istem skladišču pred odhodom. |
| `Departed from Warehouse.` | »In transit« | Zapustilo je skladišče JD. |
| `Handed over to Carrier` | »In transit« | JD ga je predal prevozniku, ki dostavlja v vaši bližini. |
| `Shipping Label Created` | brez spremembe | Nalepka tega prevoznika, posredovana prek JD. Status paketa ostane nespremenjen. |
| `Arrived at GOFO Regional Hub` | »In transit« | V ZDA: GOFO Express, prevoznik, za katerega zgodovina JD kaže, da dostavlja tam, ga je skeniral v svojem vozlišču. |

**Paket iz Kitajske** sreča druge korake v tem vrstnem redu. Najprej `Shipment Picked up` (prevzeto v trgovini), nato `Arrived at Warehouse`, `Weighed at Warehouse` in `Consolidation Completed` v skladišču JD na Kitajskem, kjer ostane do odhoda: vsi kot »Received by carrier«. Konsolidirano pomeni zapakirano z drugimi paketi za let, ne dostavljeno. Nato, vsi kot »In transit«: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (izvozno carinjenje končano), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (zapis JD: carinska agencija je prevzela ocarinjeni paket, ne vi) in `Handover to local carrier`. V ZDA pod kodami JD sledijo koraki GOFO: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (naloženo v vozlišču GOFO) in `Arrived at GOFO Delivery Station` (»In transit«), nato `Out for Delivery` (»Out for delivery«).

**Številka lokalnega prevoznika.** Na sledilniku JD se vrstica `Departed from Warehouse.` pri paketu iz Kitajske konča z »Tracking no« in številko, ki jo je paketu dal prevoznik, ki dostavlja pri vas (v ZDA številka GOFO, ki se začne z GFUS). Peek to številko izpusti iz vrstice, vendar z njo povpraša sledilnik tega prevoznika, kadar oblika številke poimenuje prevoznika, tako kot GFUS in 14 števk poimenujeta GOFO. Takoj ko GOFO prikaže skeniranje vsaj tako sveže kot najnovejše od JD, Peek sledi paketu tam, ohrani korake JD v zgodovini in paket prikazuje »Delivery with GOFO Express«. Za številko, ki je Peek ne more povezati s prevoznikom, jo poiščite na strani lokalnega prevoznika.

Ostale korake JD bere Peek po kodi, ki jo JD dodeli vsakemu: ustvarjeno naročilo (»Label created«); začeto carinjenje (»At customs«); carinjenje zaključeno, razkladanje ali nakladanje v sortirnem centru, razkladanje na ciljni lokaciji ter paket, poslan v tuji sortirni center ali prispel vanj (»In transit«); kurir JD na poti k vam (»Out for delivery«); podpisano ob prevzemu (»Delivered«). Vsaka vrstica ohrani lastne besede JD. Vrstica JD za dostavo navaja kurirja in njegovo telefonsko številko: Peek izpusti oboje.

**Vrstice iz kitajskega sledilnika JD.** Za paket znotraj Kitajske so vrstice v kitajščini. Med njimi so `京东快件已取件` (prevzeto od pošiljatelja), `已到达【…】` (prispelo na lokacijo v oklepajih: sortirni center ali dostavno postajo pred kurirjevo vožnjo), `正在派送中` (na dostavi) in `已送达` (dostavljeno).

## Dostava JD Logistics v ZDA, Združenem kraljestvu, Kanadi in Avstraliji

**Paketi iz Kitajske.** Storitev JD Cross-Border Parcels za spletne prodajalce, ki pošiljajo iz Kitajske, navaja ZDA, Združeno kraljestvo, Avstralijo, Kanado, Mehiko in Rusijo. Prodajalci izberejo standardno, ekspresno ali ekonomično pošiljanje. JD pošlje pakete z letalom, nato jih preda lokalnim partnerjem za zadnjo fazo, kar po navedbah JD v povprečju traja 3 do 6 delovnih dni. Teh partnerjev ne imenuje. V ZDA zgodovina JD kaže, da dostavlja [GOFO Express](carrier:gofo), in koraki GOFO prihajajo v lastnem sledenju JD.

**Paketi iz skladišča JD blizu vas.** JD upravlja skladišča tudi v tujini: med drugim v ZDA (New Jersey, Los Angeles in Atlanta), v Angliji in v Sydneyju. Prodajalec, ki tam hrani zalogo, lahko vaše naročilo pošlje iz vaše države: takrat zgodovina najprej prikaže `Picking Completed.` in `Weighed at Warehouse.`. Paket iz Kitajske se namesto tega začne s `Shipment Picked up`.

Strani JD ne navajajo, koliko poskusov dostave opravi lokalni prevoznik ali kje čaka paket ob neuspeli dostavi: to je odvisno od prevoznika v vaši državi. Glejte [neuspela dostava](guide:missed-delivery).

**Carina.** Paket iz Kitajske gre skozi carino v vaši državi. Pravila JD za mednarodni ekspres iz Kitajske navajajo, da lahko pri carinjenju nastanejo carine in davki, da jih plača pošiljatelj ali prejemnik ter da jih poštnina ne vključuje. Vprašajte trgovino, ali jih je vaša cena vključevala. Več v [paketi, zadržani na carini](guide:customs).

## Paket JD Logistics se ne posodablja, je izgubljen ali vrnjen

**Še nič.** Če sledilnik JD pod to številko ne najde ničesar, jo preverite pri prodajalcu. Peek prikazuje »Waiting for JD Logistics« in nadaljuje preverjanje.

**Več dni brez posodobitve.** Ko paket v statusu »Label created«, »Received by carrier« ali »In transit« že 4 dni nima novega skeniranja, Peek zapiše, da paketi na dolgih letih, na carini ali čez vikend pogosto potihnejo (po treh tednih brez skeniranja namesto tega svetuje, da vprašate prodajalca), in doda povezavo »Get help from JD Logistics« na kontaktno stran JD (ko prevzame GOFO, »Get help from GOFO Express« in stran za podporo strankam GOFO). Pošiljka, ki je še vedno na »Label created«, ne dobi nobenega od teh dveh obvestil: Peek zapiše »The sender hasn’t handed it to JD Logistics yet.«. Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje paketom iz Kitajske](guide:tracking-from-china).

**Zamuda ali izguba.** JD je naročil prodajalec, zato najprej vprašajte prodajalca. Za mednarodni ekspres iz Kitajske pravila JD ocenjeni čas dostave na tovornem listu označujejo le kot okvirni podatek: JD ob zamudi ne povrne poštnine in ne izplača odškodnine. Glejte [izgubljeni paketi](guide:lost-parcel).

**Vrnjeno.** Pravila JD za mednarodni ekspres iz Kitajske ne ponujajo storitve vračila, ko paket enkrat zapusti celinsko Kitajsko. Če želite vrniti naročilo, vprašajte trgovino, kako. Glejte [vrnjeno pošiljatelju](guide:returned-to-sender).

**Dostavljeno, a ga ni tam.** Vprašajte trgovino, preverite pri sosedih in na recepciji stavbe ter glejte [dostavljeno, vendar ne prejeto](guide:delivered-not-received).

## Podpora strankam in stik JD Logistics

Mednarodna [stran Contact Us podjetja JD](https://www.jingdonglogistics.com/contact) navaja podporo strankam po državah z delovnim časom:

- **Združene države**: org.cs.us1@jd.com, od ponedeljka do petka, od 8:00 do 17:00.
- **Združeno kraljestvo**: org.cs.eu1@jd.com, od ponedeljka do petka, od 9:00 do 18:00, enaka podpora strankam kot za Nemčijo, Nizozemsko in Francijo.
- **Avstralija**: +61 (02) 87239755 in org.cs.intl1@jd.com, od ponedeljka do petka, od 9:00 do 18:00.

JD za te ure ne navaja časovnega pasu, ob državnih praznikih je zaprt in ne navaja stika za Kanado ali Irsko. Na Kitajskem je JD-jeva telefonska linija 950616, zapisana kot 0086 950616 na angleški strani International Express podjetja JD; [stran Contact Us na jdl.com](https://www.jdl.com/en/contactUs) ima tudi gumb »Online Consultation«. Za samo naročilo vprašajte trgovino: JD je naročil prodajalec, ne vi.

## Sledite paketu JD Logistics s Peekom

[Peek](/) takoj prepozna JD Logistics iz oblik JD… v zgornji tabeli. Številka VG ustreza tudi obliki La Poste: Peek jo preveri pri La Poste in drugih storitvah sledenja, in če je ne najdejo, tapnite »Change« ter izberite JD Logistics. Povezava za sledenje na jingdonglogistics.com z `waybillCodes=` razvrsti paket pod JD Logistics ne glede na to, katero številko vsebuje; iz povezave jdl.com Peek vzame številko le, če ima eno od oblik JD…. Če je vaša številka JD videti drugače, jo vseeno prilepite: Peek spremlja več kot 4.500 prevoznikov. Nato tapnite »Change« in izberite JD Logistics pod »All carriers« (tudi iskanje Jingdong ali 京东物流 ga najde), ali uporabite »Change carrier« pri paketu, ki ste ga že dodali.

Peek bere mednarodno sledenje JD: status, vsak korak z besedami JD z mestom in državo (v angleščini, tudi kadar JD napiše državo v kitajščini) in čas dostave. Časi se berejo po uri kraja, ki je opravil skeniranje, in prikažejo v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android vrstica pod zgodovino imenuje ta pas. Peek za pakete JD ne prikazuje pričakovanega datuma dostave. Izpusti podatke o prejemniku in fotografije dostave, ki jih lahko vsebuje sledenje JD, ime in telefon kurirja ter številko lokalnega prevoznika na koncu vrstice o odhodu.

Za številke JD za pakete znotraj Kitajske (JD in 13 števk, ki se začnejo z 0; JDJ, JDK, JDV ali JDX in 12 števk; JDVA, JDVB, JDVC ali JDAZ in 11) Peek odpre kitajski sledilnik JD na jdl.com namesto mednarodnega. Za JDW in 12 števk ali JDAP in 11 bere samo mednarodni sledilnik; za druge številke JD najprej mednarodnega, nato kitajskega, ko prvi nima ničesar. Peek prikaže kitajske vrstice v kitajščini, brez imena kurirja, telefonske številke ali imena podpisnika. Kitajski sledilnik JD pogosto zahteva preverjanje, ki ga Peek ne more opraviti: Peek ga nato za to številko pusti pri miru 6 ur ali več, do enega dneva, zato če paket znotraj Kitajske v Peeku ne pokaže ničesar, ga poiščite na jdl.com. Prazen odgovor od JD ne dokazuje, da je številka napačna: Peek preverja naprej.

Dokler imate paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti (vsakih 5, kadar mora odpreti kitajski sledilnik JD) od 6.00 po lokalnem času na dan, ko JD skenira paket kot na dostavi, dokler lastni sledilnik JD odgovarja; sicer vsako uro. Samo prek storitev sledenja je to vsako uro, vsake 3 ure po tihem dnevu in do vsakih 15 minut na dan, ko je paket na dostavi, dokler ga imate odprtega ali so obvestila vklopljena. Ko dostavo prevzame drug prevoznik, Peek sledi ritmu prevoznika, ki paket dostavlja. Po dveh dneh brez novic (12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novic pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za »Every scan«, »Important steps« ali »Delivery only«. Namesto vas ne more stopiti v stik z JD ali trgovino.

## Vprašanja o sledenju JD Logistics

### Ali je JD Logistics verodostojen?

Da. JD.com je začel graditi svoje nacionalno logistično omrežje leta 2007, leta 2017 ustanovil JD Logistics kot poslovno skupino in ga maja 2021 uvrstil na hongkonško borzo (borzna koda 2618). Na dan 30. junija 2026 je imel po lastnih navedbah več kot 1.600 lastnih skladišč in še 2.000, ki jih upravljajo tretje osebe, na 26 trgih.

### Kako sledim paketu JD Logistics?

Na jingdonglogistics.com/Tracking ali na jdl.com za paket znotraj Kitajske. Ali prilepite številko v zgornje polje.

### Kdo dostavlja pakete JD Logistics v ZDA?

JD ne imenuje svojih lokalnih partnerjev. V ZDA zgodovina JD kaže, da dostavlja GOFO Express: po `Handed over to Carrier` ali `Handover to local carrier` v lastnem sledenju JD sledijo koraki, kot sta `Arrived at GOFO Regional Hub` in `Arrived at GOFO Delivery Station`. Ko vrstica o odhodu JD navede številko GFUS od GOFO, Peek sledi paketu tudi na sledilniku GOFO, takoj ko ga GOFO skenira.

### Zakaj se moje sledenje JD Logistics ne posodablja?

JD pod to številko še nima ničesar, paket je na letu ali na carini, ali pa lokalni prevoznik še ni poročal. Po 4 dneh brez skeniranja vprašajte prodajalca ali podporo strankam JD za svojo državo. Za paket znotraj Kitajske preverite jdl.com.

### Kako stopim v stik z JD Logistics?

Prek strani Contact Us na jingdonglogistics.com, ki navaja podporo strankam in ure za ZDA, Združeno kraljestvo, Avstralijo in druge države, ne pa za Kanado ali Irsko. Na Kitajskem prek strani Contact Us na jdl.com. Glede naročila najprej vprašajte trgovino.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – angleški sledilnik, do 100 številk ločenih s presledki, Enter ali »Track«
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – logistična dejavnost JD.com, HKEX 2618, JoyLogistics in JoyExpress, skladišča in trgi 30. junija 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – e-naslovi podpore strankam, avstralska številka, delovni čas in zaprti dnevi po državah, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – pokrite države, možnosti pošiljanja, leti, partnerji za zadnjo fazo, 3 do 6 delovnih dni
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – skladišča v ZDA
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – skladišče v Angliji
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – skladišča v Sydneyju
- [JDL: 运单查询 (iskanje tovornega lista)](https://www.jdl.com/orderSearch) – kitajski sledilnik, številka tovornega lista ali paketa, več številk
- [JDL: 服务细则 (pravila storitve)](https://www.jdl.com/serviceDetails) – mednarodni ekspres: carine in davki, ocena le okvirna, brez vračil po odhodu v tujino
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – ekspres iz Kitajske za prejemnike v tujini, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – linija 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, uvrstitev na borzo v Hongkongu maja 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk in povezave, besedila in kode korakov JD, GOFO v zgodovini JD, kaj Peek bere in kaj izpusti, kitajski sledilnik JD in katere številke ga odprejo, predaja GOFO
:::
