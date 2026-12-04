---
title: Sledenje DHLink pošiljke: številke, statusi, dostava
description: Sledite pošiljki DHLink iz naročila na DHgate: katere številke DHLink sprejme, pomen angleških statusov, kdo dostavlja v vaši državi in na koga se obrniti.
slug: dhlink-sledenje-posiljke
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) je čezmejna logistična platforma portala DHgate (敦煌网). Ustanovljen leta 2014 pošilja naročila za prodajalce na DHgate in druge stranke iz Kitajske ali iz svojih skladišč v tujini ter jih za zadnji del poti preda dostavljavcu v vaši državi. Številko spremljajte na DHLinkovi [strani za sledenje](https://www.dhlink.com/trackQuery?lang=en) ali v zgornjem polju. Številko poiščite v naročilu na DHgate ali zanjo zaprosite prodajalca.

## Številka za sledenje DHLink: kako je videti

DHLink ne objavlja oblike številk. Njegovo sledenje sprejme do 40 številk hkrati in prepozna tisto, čemur pravi Global Tracking No., Logistics Delivery No. ter številko prevzema DHLink (pickup number). Oblike, ki se pojavljajo na pošiljkah DHLink, z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `FC0000000000000` | FC in 13 števk: lastna številka DHLinka, »DHLink No.« Na nekaterih linijah je hkrati tudi številka za sledenje. |
| `XZG000000000WL` | XZG, 9 števk, WL: številka partnerja na liniji, ki jo DHLink najde kot številko za sledenje. |
| `YLUS0000000000` | YLUS in 10 števk: ameriška linija, ki jo dostavlja GOFO. |
| `QH000000000000FS` | QH, 12 števk, FS: druga ameriška linija, ki jo dostavlja GOFO. |
| `EYT0000000000HZ` | EYT, 10 števk, HZ: ameriška linija, ki jo dostavlja SwiftX. |
| `CYS00000000000` | CYS in 11 števk: ameriška linija, ki jo dostavlja [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, YI, ZO, US ali ZI, 10 števk, YQ: oblika tovornih listov [Juxi Express](carrier:juxi-express), na katero DHLinkovo sledenje prav tako odgovori za del pošiljk na ameriški liniji. Peek vsako številko JXC prepozna kot Juxi Express in o njej povpraša tudi DHLink. |
| `RR000000005CN` | Dve črki, 9 števk in CN: številka [China Post](carrier:china-post). Nekatere pošiljke DHLink potujejo s China Post pod takšno številko. |
| `GFUS00000000000000` | Ni DHLinkova: številka [GOFO Express](carrier:gofo), zadnji del poti na nekaterih ameriških linijah. |

Pri rezultatu DHLink navede »DHLink No.« in »Tracking No.« ter, kadar dostavlja drug prevoznik, »Last Leg No.« za tega prevoznika. Če se številka za sledenje razlikuje od številke DHLink, uporabite številko za sledenje: če pošiljko iščete samo po številki DHLink, se morda ne prikaže. Brez `lang=en` v spletnem naslovu se stran odpre v kitajščini.

## Razlaga statusov sledenja DHLink

Rezultat prikazuje status (`In transit`, `Delivered`), kodi države izvora in ciljne države, kodo linije, vrstico napredka z `Original Leaving`, `Destination Arrived`, `Pending delivery` in `Delivered` ter vsako skeniranje z uro. Dostavljena pošiljka prikaže tudi »Signed for - Signed for time«. Vrstice prihajajo iz več virov, zato se isto skeniranje pogosto pojavi več kot enkrat. Angleške vrstice DHLinka po vrstnem redu, v katerem jih sreča pošiljka:

| DHLink zapiše | Kaj to pomeni za vas |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Na liniji proti jugovzhodni Evropi: Pactic, platforma na Madžarskem, prek katere poteka ta linija, ima podatke o pošiljki. Pred skeniranjem v skladišču DHLink Peek prikaže »Label created«; ko se vrstica po letu ponovno pojavi, pošiljka ostane »In transit«. |
| `Arrive at the collection warehouse` | Zbirno skladišče DHLinka na Kitajskem ima pošiljko. |
| `The collection warehouse has completed sorting` | Tam je bila razvrščena. |
| `Package received & scanned at warehouse` | Sprejeta in skenirana v skladišču DHLinka. |
| `Parcel handed over to carrier,waiting for transportation` | Zbirna točka jo ima in čaka na prevoz. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Zapustila je skladišče. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Na nekaterih linijah: skladišče linije na Kitajskem je pošiljko dalo v vrečo za let, prispela je glavna številka letalskega tovornega lista in pošiljka je zapustila skladišče. Peek prikaže »In transit«. |
| `Customs export clearance completed`, `Package handed over to airline` | Kitajska izvozna carina jo je sprostila, nato jo je prevzel letalski prevoznik. |
| `Flight departure`, `The flight has taken off` | Odletela je iz Kitajske. |
| `Shipment Departed From Original Country at …` | Enako: zapustila je Kitajsko. |
| `Departed from airport of origin` | Let je zapustil Kitajsko (»In transit« v Peeku). |
| `The flight has arrived and the board is being dismantled` | Pristala je; palete se razstavljajo. |
| `Dismantling the board` | Enako: paleta se razstavlja na ciljnem letališču (»In transit« v Peeku). |
| `Shipment has arriveved at destination Country at …` | V vaši državi. Tipkarska napaka je DHLinkova. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Po letu vozlišče partnerja v Evropi, označeno s kodo namesto pikic, nato linijski prevoz naprej. Na liniji proti jugovzhodni Evropi so to vrstice Pactica iz njegovega vozlišča na Madžarskem (koda HU). Peek prikaže »In transit«. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Uvozna carina jo je sprostila; kot naslednji jo prevzame dostavljavec v vaši državi. |
| `UPS/USPS/Fedex` | Sledi predaja ameriškemu dostavljavcu. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Predano ameriškemu dostavljavcu. Vam še ni dostavljeno. |
| `Package picked up by last-mile carrier` | Dostavljavec v vaši državi jo je prevzel. |
| `Scheduled for Delivery` | V dostavi. |
| `Shipment has delivered at …` | Dostavljeno. |

Ameriške linije dodajajo skeniranja v vozliščih, kot sta `Arrived at Origin Hub` in `Departed Destination Hub`; na eni je `Shipping Order Created.` naročilo linije eno uro preden njeno skladišče dobi pošiljko (»Label created« v Peeku). Objekt dostavljavca za zadnji del poti lahko po prevzemu pošiljke iz skladišča DHLink zapiše `Parcel received by ABC01.` z lastno kodo namesto ABC01, nato pa nekaj minut pozneje `Parcel departed from Facility.` — oboje »In transit«. Po predaji sledijo vrstice dostavljavca, ki dostavlja, kot sta GOFO-jeva `Arrived at GOFO Delivery Station` ali USPS-jeva `No Access to Delivery Location` (neuspešen poskus). UniUnijeve so `Parcel received at UniUni sorting hub.`, `Parcel processed.` (v tem vozlišču, nekaj minut pred dostavno turo) in `Parcel scanned and in transit.`, včasih za mestom in zvezno državo vozlišča — vse »In transit« v Peeku. Na linijah China Post se pojavijo tudi vrstice China Post, nekatere le v kitajščini: `中国邮政 已收取邮件` (China Post je prevzela pošiljko), `送交出口海关` (predloženo izvozni carini), `已妥投` za kodo države (dostavljeno). Za številko, ki je ne pozna, stran izpiše `There is no track for this waybill number`.

## Kdo dostavlja pošiljke DHLink

Spletno mesto DHLinka je napisano za prodajalce in ne navaja partnerjev za zadnji del poti po državah. Njegovo sledenje pokaže, kdo dostavlja. Na ameriških linijah eno skeniranje zapiše, da je šla pošiljka k »UPS/USPS/Fedex«, ne da bi povedalo kateremu; vrstice, ki sledijo, pripadajo temu prevozniku, na primer [USPS](carrier:usps). Nekatere ameriške linije se končajo pri [GOFO Express](carrier:gofo) ali SwiftX, katerih številka se pokaže kot »Last Leg No.« (lastno sledenje GOFO najde pošiljke DHgate, ki jih dostavlja, tudi po njihovi številki DHLink, FC in 13 števk); v Švici je ta številka lahko od [DPD Switzerland](carrier:dpd-ch). Pošiljke, ki jih prevaža China Post, obdržijo svojo številko CN do konca: poglejte [China Post](carrier:china-post) za to, kdo jih dostavlja v vaši državi.

Ko poznate dostavljavca in njegovo številko, ima njegovo lastno sledenje lokalne podrobnosti, za poskuse dostave, obvestila in prevzem pa veljajo njegova pravila: poglejte [zgrešena dostava](guide:missed-delivery). Od 1. novembra 2026 EU zaračunava 2 € manipulativnega stroška na vrsto izdelka za spletna naročila iz držav zunaj Unije; plača ga prodajalec ali dostavljavec in ga lahko prenese na vas pri plačilu ali pred dostavo. Za carine in druge stroške za blago iz Kitajske poglejte [pošiljke na carini](guide:customs).

## Pošiljka DHLink se ne posodablja, je izgubljena ali označena kot dostavljena, a manjka

**Ni najdeno.** Preverite številko pri naročilu na DHgate in poskusite s številko za sledenje namesto številke DHLink. Številka zadnjega dela poti na strani DHLinka ne najde ničesar: preverite jo pri tem dostavljavcu. Če ste s »Change« izbrali DHLink za številko, ki je DHLink ne pozna, Peek prikaže »Waiting for DHLink« in preverja naprej. Če DHLink številke ne pozna niti dva dni pozneje in zanjo ni odgovoril nihče drug, Peek prikaže »After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.«

**Zataknjena po letu ali carini.** Poiščite »Last Leg No.« in jo preverite pri tem dostavljavcu, katerega skeniranja so lahko novejša od DHLinkovih. Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje pošiljke iz Kitajske](guide:tracking-from-china).

**Dostavljena, a je ni, izgubljena ali zamuja.** Pravila DHLinka za vračila in odškodnine za problematične pošiljke so napisana za prodajalce: prodajalec uveljavlja zahtevek pri DHLinku, vi pa urejate zadevo s prodajalcem ali DHgateom. Izključujejo primere, ki jih povzroči kupec: pozno dostavo, ker pošiljka ni bila prevzeta ali podpisana, ali neuspešno carinjenje, ker kupec ni pomagal pravočasno. Zato jo prevzemite, hitro odgovorite na zahteve carine in zgodaj obvestite prodajalca: zahtevek lahko vloži le v 90 dneh od naročila pošiljke. Poglejte [dostavljeno, a neprejeto](guide:delivered-not-received) in [izgubljene pošiljke](guide:lost-parcel).

## Stik in podpora strankam DHLink

Po podatkih z dne 4. novembra 2026 navaja kontaktna stran DHLinka en naslov podpore strankam, dhlinkservice@dhlink.com, in obrazec za povpraševanje na platformi. Stran ima tudi klepetalnega pomočnika, »AI 小飞«. Kontaktna stran je v kitajščini in ne navaja telefonske številke. Glede svojega naročila najprej stopite v stik s prodajalcem prek DHgatea; glede težave z dostavo v vaši državi pa z dostavljavcem, ki dostavlja.

## Sledite pošiljki DHLink s Peekom

[Peek](/) številko `YLUS` z 10 števkami takoj prepozna kot DHLink. Njegove številke FC, XZG, QH, EYT in CYS so po sami obliki le šibka ujemanja: vseeno jih prilepite — Peek spremlja več kot 4 500 dostavljavcev. Prikaže »Checking tracking services…« in nato »DHLink has this parcel.«, ko DHLink pozna številko; sicer izberite DHLink z »Change«. Peek takoj prepozna številko `JXC` (JXC, dve črki, 10 števk in `YQ`) kot [Juxi Express](carrier:juxi-express), in ker sledenje DHLinka odgovarja za del pošiljk `JXCYI`, `JXCZO`, `JXCUS` in `JXCZI`, Peek po dodajanju za vsako številko `JXC` povpraša tudi DHLink: kadar DHLink številko pozna, jo Peek spremlja pod DHLinkom; sicer jo spremlja kot Juxi Express. Številka China Post (dve črki, 9 števk, CN) gre k China Post.

Peek bere sledenje DHLinka. Prikazuje status, zgodovino z mestom vsakega skeniranja in ciljno državo ter vsako skeniranje navede enkrat. Skeniranja na Kitajskem bere po pekinškem času, skeniranja USPS po času njihove ameriške zvezne države in vrstice Pactica na liniji prek Madžarske po budimpeštanskem času; preostala obdržijo čas, ki ga poda DHLink. DHLink ne poda časa dostave, teže ali imena storitve, Peek pa izpusti poštne številke in reference naročil. Njegova edina ocena dostave je posredovano skeniranje USPS »Out for Delivery, Expected Delivery …«, prebrano po času njegove ameriške zvezne države: dokler je to skeniranje najnovejše, Peek prikaže časovno okno tistega dne, kadar ga skeniranje navede; skeniranje samo z najpoznejšo uro ne doda ocene, saj »Out for delivery« že pomeni danes. Kadar je »Last Leg No.« številka GOFO (GFUS in 14 števk), SwiftX (SWX in 18 števk) ali DPD Switzerland (14 števk z začetkom 060 ali 061), Peek prikaže tega dostavljavca in njegovo številko, ga vpraša ter preklopi nanj, takoj ko pokaže novejši napredek. Druge številke zadnjega dela poti ostanejo v zgodovini DHLinka.

Dokler sledenje DHLinka odgovarja, Peek preverja do vsakih 10 minut s pošiljko na zaslonu ali z vključenimi obvestili, če je dostava predvidena danes. Od 6. ure po uri dostavljavca na dan, ko gre pošiljka v dostavo, lahko preverjanja tečejo na vsaki 2 minuti s pošiljko na zaslonu ali z vključenimi obvestili. Če dostavljavec poda časovno okno dostave, se hitrejša preverjanja začnejo najzgodneje pol ure pred njegovim začetkom. Sicer so preverjanja vsako uro. Kadar odgovarja samo storitev za sledenje, Peek preverja vsako uro, vsake 3 ure, ko je zadnje skeniranje staro en dan, in do vsakih 15 minut na dan, ko gre pošiljka v dostavo, dokler jo imate odprto ali imate vključena obvestila. Ko pošiljko spremlja pri dostavljavcu, ki jo dostavlja, Peek preverja v ritmu tega dostavljavca. Obvešča vas lahko pri vsakem skeniranju, pri pomembnih korakih ali samo na dan dostave. Pri preverjanjih pri samem dostavljavcu po dveh dneh brez novic (12 urah, dokler pošiljka še kaže »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novic pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Namesto vas ne more stopiti v stik z DHLinkom, DHgateom ali prodajalcem.

## Vprašanja o sledenju DHLink

### Kaj je DHLink?

Čezmejna logistična platforma DHgatea, ki jo v Pekingu upravlja 驼飞侠科技（北京）有限公司. Ustanovljen leta 2014 pošilja naročila iz Kitajske in iz tujih skladišč prek lastnih linij in partnerskih dostavljavcev.

### Kdo dostavlja moj paket DHLink?

Dostavljavec v vaši državi. Na ameriških linijah DHLink pošiljke predaja UPS-u, USPS-u ali FedExu, ali GOFO-u, SwiftX-u ali UniUniju; v Švici včasih DPD-ju. Poiščite »Last Leg No.« pri rezultatu DHLinka.

### Kaj pomeni »The goods have been delivered to UPS/USPS/Fedex«?

DHLink je pošiljko predal ameriškemu dostavljavcu. Še ni dostavljena vam: sledijo skeniranja tega dostavljavca.

:::sources
- [DHLink: O nas (关于我们)](https://www.dhlink.com/about/introduce) – ustanovljen 2014, čezmejna logistična platforma DHgatea, za DHgate in druge stranke
- [DHLink: Domača stran (首页)](https://www.dhlink.com/) – neposredno pošiljanje iz Kitajske, tuja skladišča, povezava na sledenje naročil DHgate
- [DHLink: Sledenje (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 številk, sprejete številke, polja rezultata, DHLink No., Tracking No., Last Leg No., vrstica napredka, »There is no track for this waybill number«
- [DHLink: Stik (联系我们)](https://www.dhlink.com/about/connect) – e-naslov podpore strankam, obrazec za povpraševanje, klepet
- [DHLink: Pogodba o storitvah (服务协议)](https://www.dhlink.com/agreementPage/service) – upravljavec 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (Pravila odškodnin DHLink)](https://seller.dhgate.com/help/c7502/516002.html) – odškodnine za prodajalce, vrste logistike, izključitve za zamudo pri dostavi in neuspešno carinjenje po krivdi kupca, zahtevki v 90 dneh od logističnega naročila
- [Revenue: Sporočilo za javnost o pristojbini Unije za obdelavo](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € na vrsto izdelka od 1. novembra 2026 za blago, kupljeno zunaj EU, plača prodajalec ali dostavna družba, ki ga lahko prenese pri plačilu ali pred dostavo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk (YLUS takoj prepoznan; CYS na ameriški liniji UniUni; JXC prepoznan kot Juxi Express in vprašan tudi DHLink), besedila skeniranj (vrstice Pactica za podatke, vozlišče in linijski prevoz; vrstice linije za pakiranje v vreče, letalski tovorni list in let; skeniranja vozlišča in tranzita UniUni; naročilo ameriške linije; prevzem in odhod objekta za zadnji del poti), partnerji za zadnji del poti, sledenje GOFO sprejme številke FC DHLinka, kaj bere in prikazuje Peek
:::
