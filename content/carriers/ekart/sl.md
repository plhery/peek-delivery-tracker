---
title: Sledenje Ekart: ID-ji za sledenje, statusi in RTO
description: Sledite paketu Ekart Logistics v Indiji: oblika 14-znakovnega ID-ja, pomen InscannedAtDH, undelivered_attempted in RTO ter stik.
slug: ekart-sledenje-posiljki
published: 2026-12-05
updated: 2026-12-26
---

Sledite paketu Ekart (eKart Logistics) v Indiji tako, da prilepite njegov 14-znakovni ID za sledenje (tri črke, `C`, `P` ali `R` in deset števk — na primer `FMPP…`) v zgornje polje ali na ekartlogistics.in. Uporabite ID za sledenje (ne številke naročila trgovine) iz sporočila prodajalca o odpremi. Če sledenje prikazuje `InscannedAtDH`, je vaš paket v dostavnem vozlišču pred odhodom na dostavo; `ShipmentRtoConfirmed` ali `Marked RTO` pomeni vračilo prodajalcu — najprej stopite v stik s trgovino ali tržiščem, saj Ekart ne navaja telefonske številke za prejemnike.

## ID za sledenje Ekart: kako je videti

Koda Peeka prepozna ID-je za sledenje Ekart kot tri črke, nato `C`, `P` ali `R`, nato deset števk: skupaj 14 znakov. Z izmišljenimi števkami:

| ID za sledenje (izmišljen) | Kaj je to |
| --- | --- |
| `FMPP4829105736` | Ena od skupin črk, ki jih Peek povezuje z Ekartom (navedene spodaj), nato `C`, `P` ali `R` in deset števk. Peek imenuje Ekart zgolj po obliki. |
| `ABCP4829105736` | Druge črke na začetku, enaka zgradba. Lahko pripada Ekartu, vendar Peek tega ne more vedeti le iz oblike, zato vpraša Ekart (glejte spodaj). |

Skupine črk, ki jih Peek povezuje z Ekartom, so `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` in `TEL`. Presledki in male črke pri lepljenju ID-ja v Peek niso pomembni. Dve izjemi: ID, ki se začne s `PB` v tej zgradbi, se bere kot britanski kurir [Parcelforce](carrier:parcelforce), ID, ki se začne s `HRBC`, pa ni ponujen kot Ekart, saj ustreza obliki AliExpress. Če je vaš paket prišel iz indijske trgovine, pritisnite "Change" in izberite Ekart.

Uporabite ID za sledenje, ne številke naročila trgovine. Ga ne najdete? Poiščite sledilno povezavo Ekart v sporočilu trgovine ali glejte [kako najti številko za sledenje](guide:find-tracking-number).

## Pojasnilo statusov sledenja Ekart

Sledilnik Ekart za vsako skeniranje navede datum, čas in mesto. Nekatere vrstice so v običajni angleščini, na primer `Shipment Created`. Druge sestavlja koda, ki ji sledita pomišljaj in ime vozlišča, na primer `InscannedAtDH` in nato vozlišče. Vrstice, ki jih koda Peeka pozna iz sledilnika Ekart, približno po vrstnem redu, v katerem jih paket prejme:

| Ekart navaja | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Prodajalec je naročil Ekart. Ekart paketa še nima. | "Label created" |
| `OutForPickupEvent` | Ekartova vožnja za prevzem je na poti k prodajalcu. Paket je še pri prodajalcu. | "Label created" |
| `NotPickedEvent` | Prevzem ni uspel: paket je še pri prodajalcu. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart je prevzel paket pri prodajalcu. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` in naslednje vozlišče | Premika se po omrežju Ekart med vozlišči. | "In transit" |
| `Expected` | Ciljno vozlišče je obveščeno, da paket prihaja. | "In transit" |
| `Received`, `Received at` in vozlišče | Prispel v vozlišče Ekart. | "In transit" |
| `InscannedAtFacility` | Skeniran pri vstopu v obrat Ekart. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | V dostavnem vozlišču (DH) za vaše območje: sledi dostava. | "In transit" |
| `Out For Delivery` | Danes na dostavni vožnji. | "Out for delivery" |
| `Delivered` | Dostavljeno vam. Po vrstici RTO: dostavljeno nazaj prodajalcu (spodaj). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Poskus dostave ni uspel. Hkrati se lahko ob vozlišču pojavi `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Dostavna vožnja se je končala brez poskusa. | "Delivery attempted" |
| `Unsuccessful` in razlog, kot `Unsuccessful Unable to attempt delivery due to operational issues` ali `Unsuccessful Undelivered. (Rescheduled to: …)` | Dnevna dostavna vožnja se je končala brez dostave, opisano z besedami. Datum po `Rescheduled to:` je dan naslednjega poskusa. Vrstica `Unsuccessful` glede prevzema se ne bere tako. | "Delivery attempted" |
| `PickupCancel` | Prevzem je bil preklican, preden je paket vstopil v omrežje Ekart. | "Needs attention" |
| `ShipmentRtoConfirmed` | Vračilo prodajalcu (RTO) je potrjeno: paket gre nazaj. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Z besedami, po vožnjah brez dostave: paket je označen za vračilo prodajalcu z razlogom po dvopičju. Poznejše vrstice opisujejo pot nazaj. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Na poti nazaj k prodajalcu. | "Return in progress" |

**RTO.** Peek bere `ShipmentRtoConfirmed`, vrstico `Marked RTO` ali katero koli vrstico, katere koda se začne z `Rto` ali `Return`, kot začetek vračila prodajalcu: ta vrstica in vsaka poznejša veljata za pot nazaj. `InscannedAtDH` takrat pomeni vozlišče prodajalca, ne vaše, poznejši `Delivered` pa pomeni, da je paket prispel k prodajalcu: Peek ga prikaže kot "Returned to sender", ne "Delivered". Več v [kaj pomenijo statusi sledenja](guide:tracking-statuses).

## Kako Ekart dostavlja v Indiji

Koda Peeka pozna Ekart samo v Indiji. Zgornje vrstice opisujejo pot: prevzem pri prodajalcu, vozlišča Ekart, dostavno vozlišče v vaši bližini, nato dostavna vožnja. Peek paketov Ekart ne predaja nobenemu drugemu prevozniku.

Po Ekartovih pogostih vprašanjih za prodajalce je rok dostave odvisen od poštne številke (pincode), kjer paket prevzamejo pri prodajalcu, po neuspeli dostavi pa Ekart poskusi še trikrat. Prodajalec lahko dostavo na željo kupca prestavi, dokler paket ni označen kot RTO. Če želite drug dan, vprašajte trgovino, ki je naročila Ekart. Glejte [zgrešena dostava](guide:missed-delivery).

## Sledenje Ekart se ne posodablja, RTO ali nedostavljeno

**Zataknjeno na `Shipment Created` ali `Pickup Requested`.** Prodajalec je naročil Ekart, vendar paketa še ni predal. `NotPickedEvent` pomeni neuspel prevzem. Vprašajte prodajalca, kdaj bo odposlan.

**Več dni brez novega skeniranja.** Ko naročeni, prevzeti paket ali paket na poti štiri dni nima novega skeniranja, ga Peek označi z dnem tega skeniranja: "No tracking update since Mon 12 Oct". Vprašajte trgovino, kaj ga zadržuje. Glejte [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` ali `Unsuccessful`.** Dostava se ni zgodila; `Rescheduled to:` podaja dan, ko namerava Ekart poskusiti znova. Naslednje vrstice sledilnika pokažejo, ali gre paket znova v dostavo ali nazaj. Preverite, ali ima trgovina vaš pravi naslov in telefonsko številko.

**`ShipmentRtoConfirmed` ali `Marked RTO: ORDER_REJECT`.** Paket se vrača prodajalcu. Ko ga sledilnik Ekart tam prikaže kot `Delivered`, Peek prikaže "Returned to sender". Prosite trgovino za vračilo kupnine ali ponovno pošiljanje: glejte [vrnjeno pošiljatelju](guide:returned-to-sender).

**`PickupCancel`.** Prevzem pri prodajalcu je bil preklican, tako da paket nikoli ni vstopil v omrežje Ekart. Vprašajte prodajalca, ali vaše naročilo še prihaja.

**Dostavljeno, vendar ni nič prišlo.** Preverite pri gospodinjstvu, sosedih ter varovanju ali recepciji stavbe, nato obvestite trgovino. Glejte [dostavljeno, a ne prejeto](guide:delivered-not-received).

**Izgubljeno ali poškodovano.** Vprašajte prodajalca ali tržišče, kjer ste kupili: Ekart so naročili oni. Glejte [izgubljeni paketi](guide:lost-parcel) in [poškodovani paketi](guide:damaged-parcel).

## Podpora strankam in stik Ekart

Spletna stran Ekart ne navaja telefonske številke ali e-pošte za prejemnike; njena pogosta vprašanja prodajalce usmerijo na zahtevek na portalu z odgovorom v 24 urah. Za naročilo najprej vprašajte trgovino ali tržišče, kjer ste kupili: oni so naročili Ekart, vračilo denarja ali nov paket pa uredijo oni.

Preden plačate kar koli na podlagi SMS-a o paketu, preberite [lažna SMS-sporočila o dostavi](guide:delivery-scam-texts).

## Sledite paketu Ekart s Peekom

Prilepite ID za sledenje v [Peek](/). Z eno od zgornjih skupin črk, ki ji sledi `C`, `P` ali `R`, Peek takoj navede Ekart ("Detected carrier"); "Change" izbere drugega prevoznika. Z drugimi črkami na začetku Peek prikaže "Checking tracking services…" in vpraša sledilnik Ekart, ali pozna ta ID: ko prikaže skeniranje, Peek sporoči "Ekart has this parcel." in mu sledi tam. Če sledilnik Ekart zanj še nima ničesar, Peek vpraša storitve sledenja; da kljub temu dobite lastne vrstice Ekart, pritisnite "Change", kjer je Ekart pod "Fits this number", in ga izberite.

Deluje tudi lepljenje sledilne povezave Ekart (ekartlogistics.com, nato shipmenttrack in ID): Peek izvleče ID in navede Ekart ne glede na črke. Če je prodajalec namesto tega poslal povezavo shiprocket.co, jo lahko prilepite: Peek takrat sledi paketu na sledilni strani [Shiprocket](carrier:shiprocket), ne na Ekartovi. Ročna izbira Ekarta za kar koli drugega kot štiri črke in deset števk prikaže "doesn’t issue numbers like this one".

Uvrščen pod Ekart, paket prikazuje "Waiting for Ekart" do prvega skeniranja Ekart. Dva dni po tem, ko Ekart prvič sporoči, da številke ne pozna, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. Paket, dodan brez prevoznika, prikazuje "No tracking history yet". Peek bere lastni sledilnik Ekart brez računa ali telefonske številke: vsako vrstico z besedami Ekarta, vključno s kodami, z natančnim časom in mestom, ki ga poda Ekart, najnovejše najprej in brez ponavljanj. Časi so prikazani v časovnem pasu vaše naprave; na peektracker.com in v aplikacijah za iPhone in Android se zgodovina konča z napisom "Times are in your time zone:" in njegovim imenom. Prikazuje Ekartov pričakovani datum dostave, dokler je paket na poti k vam, in ga umakne, ko je dostavljen ali se vrača.

Dokler imate paket odprt, ali na dan dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut, ali vsaki 2 minuti od 6.00 po indijskem času na dan, ko Ekart skenira paket za dostavo, dokler odgovarja lastni sledilnik Ekart (samo prek storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan, dokler ga imate odprtega ali so obvestila vklopljena); sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Po dveh dneh brez novosti (12 urah, dokler paket še kaže "Label created" ali "Received by carrier") preverja vsako uro, in vsakih 6 ur po sedmih dneh brez novosti pri "Label created". Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvestila: "Every scan", "Important steps" ali "Delivery only". Peek ne more v vašem imenu stopiti v stik z Ekartom ali trgovino.

## Vprašanja o sledenju Ekart

### Kako sledim svojemu paketu Ekart Logistics?

Prilepite 14-znakovni ID za sledenje iz e-pošte ali SMS-a trgovine o odpremi v zgornje polje v Peeku ali ga vnesite na ekartlogistics.in (ali prilepite povezavo `ekartlogistics.com/shipmenttrack/…` neposredno v Peek). Uporabite ID za sledenje, ne številke naročila trgovine.

### Kako je videti ID za sledenje Ekart?

ID za sledenje Ekart ima 14 znakov: tri črke, nato `C`, `P` ali `R`, nato deset števk — na primer `FMPP4829105736` (izmišljen). Peek samodejno prepozna 17 pogostih predpon (vključno s `FMP`, `DEL`, `MYN`, `MYS`, `SHO` in `SRT`) ter za druge štiričrkovne predpone preveri sledilnik Ekart.

### Kaj pomeni InscannedAtDH pri sledenju Ekart?

`InscannedAtDH` (in `PrimaryDHInscan`) pomeni, da je bil paket skeniran v dostavnem vozlišču (DH) Ekart. Na poti k vam je to lokalno vozlišče pred `Out For Delivery`; po skeniranju RTO pa je vozlišče prodajalca.

### Kaj pomenita undelivered_attempted in RTO pri sledenju Ekart?

`undelivered_attempted` ali `Unsuccessful` pomeni, da se je dostavna vožnja končala brez dostave (datum pri `Rescheduled to:` kaže naslednji poskus). `ShipmentRtoConfirmed` ali `Marked RTO: ORDER_REJECT` začne Return to Origin (RTO): paket se vrača prodajalcu, poznejši sken `Delivered` pa pomeni, da ga je prodajalec prejel nazaj.

### Kakšna je telefonska številka podpore Ekart za manjkajoč ali zamujen paket?

Spletna stran Ekart ne objavlja telefonske številke ali e-pošte podpore strankam za prejemnike (njena pogosta vprašanja pokrivajo zahtevke na portalu za prodajalce z odgovorom v 24 urah). Za zamude, vračila kupnine pri RTO ali zamenjave stopite v stik s trgovino ali tržiščem, kjer ste naročili.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – trije ponovni poskusi dostave, prestavitev pred RTO, podpora za prodajalce prek zahtevka na portalu, odgovor v 24 urah
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – imena, oblike ID-jev za sledenje in kako jih Peek prepozna, sledilne povezave, sledilnik Ekart, besedila in kode skeniranj s stopnjami, RTO, pričakovani datum dostave
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – sledilne povezave Shiprocket
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – obliki PB za Parcelforce in HRBC za AliExpress, prevozniki, ki jih prepoznavanje vpraša, predaje
:::
