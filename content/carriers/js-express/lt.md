---
title: JS Express sekimas: JSE…YQ numeriai, skenai ir pristatymas
description: Sekite JS Express (急速国际) siuntą iš Kinijos: kaip atrodo JSE…YQ numeris, ką reiškia skenai ir kas pristato JAV, Kanadoje bei Europoje.
slug: js-express-siuntos-sekimas
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, dar vadinama JS EXP) yra Kinijos logistikos bendrovė tarpvalstybinėms internetinėms parduotuvėms, kurią Sudžou mieste valdo 急创速供应链管理（苏州）有限公司. Jei parduotuvė išsiuntė jūsų užsakymą per JS Express, numeris prasideda raidėmis JSE ir baigiasi YQ: įklijuokite jį į laukelį viršuje. JS Express išgabena siuntą iš Kinijos, o jūsų šalies kurjeris ją pristato: istorijoje matomi USPS, GOFO arba SpeedX Jungtinėse Valstijose, Straightship Kanadoje, Yodel Jungtinėje Karalystėje, DHL, iMile arba J&T Express Vokietijoje, Colissimo Prancūzijoje ir CTT Express Ispanijoje, taip pat FedEx tam tikrose linijose.

## JS Express sekimo numeris: kaip jis atrodo

JS Express važtaraščius sudaro JSE, dvi raidės, dešimt skaitmenų ir YQ — iš viso 17 simbolių. Su išgalvotais skaitmenimis:

| Numeris | Kas tai |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, dvi raidės, dešimt skaitmenų ir YQ: JS Express važtaraštis. |
| `JSEAA000000000YQ` | Tik devyni skaitmenys: ne JS Express formatas. Patikrinkite, ar netrūksta skaitmens. |
| `JXCAA0000000000YQ` | Taip pat baigiasi YQ, bet prasideda JXC: [Juxi Express](carrier:juxi-express) numeris. |

Kiti Kinijos ekspeditoriai naudoja tą patį išdėstymą su savo pradinėmis raidėmis: FEI reiškia 17FEIA, WNB — WanbExpress, SFC — SFC, CJP — CJ Packet. JSE žymi JS Express. Tarpai ir mažosios raidės Peek sistemoje nesvarbūs. Nulį, įvestą vietoj antrosios iš dviejų raidžių, jis skaito kaip O, o raidę O tarp dešimties skaitmenų — kaip nulį. JS Express sekimo sistemai reikia viso numerio: dalis numerio nieko neranda.

**Kur jį rasti.** Parduotuvė nurodo numerį išsiuntimo el. laiške arba jūsų užsakymo puslapyje. JS Express teigia glaudžiai bendradarbiaujanti su Amazon, Walmart, Shopify, eBay, AliExpress, Wish ir Shopee. Jei nerandate, žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

**Nėra dalinamos nuorodos.** JS Express sekimo puslapiai priima numerį formoje, todėl jokia nuoroda neatidaro vienos siuntos: kopijuokite numerį. Angliškas puslapis „Express Query“ atsako iškart; kiniškas pirmiausia paprašo paveikslėlio kodo (验证码).

## JS Express sekimo būsenų paaiškinimas

JS Express puslapis išvardija kiekvieną skeną kaip laiką, vietą 【skliaustuose】 ir formuluotę, naujausią viršuje su užrašu „Latest“. Formuluotės daugiausia anglų kalba. Eiliškumu, kuriuo siunta jas gauna:

| JS Express rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Parduotuvė išsiuntė užsakymo duomenis JS Express. JS Express pačios siuntos dar neturi. | „Label created“ |
| `PRE-ADVICE` | Partneris turi siuntos duomenis prieš tai, kai siunta pasiekia JS Express sandėlį. | Etapas, kurį siunta jau turėjo |
| `Item has been collected` | JS Express sandėlis Kinijoje gavo siuntą: pirmasis tikras skenas. | „Received by carrier“ |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Surūšiuota JS Express Kinijoje. | „In transit“ |
| `Domestic allocation has begun`, `Under domestic allocation` | Vis dar JS Express sandėlyje Kinijoje po rūšiavimo ir prieš išvykimą. | „In transit“ |
| `Waybill Generated for` | Kurjeris jūsų šalyje sukūrė savo važtaraštį, kol siunta dar yra JS Express sandėlyje Kinijoje. | „Label created“ arba etapas, kurį siunta jau turėjo, paprastai „In transit“ |
| `Arrive at transit center` | JS Express tranzito centre Kinijoje tarp rūšiavimo ir išvykimo. | „In transit“ |
| `Item departed from origin.`, `Arrive at international airport to abroad` | Išvyko, tuomet pasiekė oro uostą Kinijoje. | „In transit“ |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | Kai kuriose linijose tarp ankstesnių dviejų: eksporto centras Kinijoje surūšiuoja ir supakuoja siuntą, tada ji pasiekia išvykimo uostą Kinijoje. | „In transit“ |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Padalinys Kinijoje pasveria ir išmatuoja siuntą, tada išsiunčia ją skraidinančiai linijai. | „In transit“ |
| `Start on-site transportation and shipment` | Kinijos oro uoste po atvykimo: prasidėjo tvarkymas vietoje, prieš Kinijos eksporto muitinei paleidžiant siuntą. | „In transit“ |
| `Released From Export Customs` | Kinijos eksporto muitinė baigta. Ne jūsų šalies muitinė. | „In transit“ |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Skrydis išvyko, kartais su tarpiniu nusileidimu ir jungiamuoju skrydžiu. | „In transit“ |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Nusileido jūsų šalyje. NOA yra oro uosto antžeminio aptarnavimo pranešimas apie atvykimą. | „In transit“ |
| `The customs clearance agent is queuing up to pick up the goods` | Muitinės tarpininkas jūsų šalyje stovi eilėje oro uosto krovinių terminale paimti siuntos: jos dar neturi nei tarpininkas, nei muitinė. | „In transit“ |
| `The customs clearance agent has picked up the goods` | Tarpininkas paėmė siuntą iš krovinių terminalo importo muitiniam įforminimui. | „At customs“ |
| `The goods have been picked up abroad` | Tarpininkas jūsų šalyje paėmė siuntą iš oro uosto. Ne naujas paėmimas iš pardavėjo. | „In transit“ |
| `Customs clearance agent received the shipment in destnation country.` | Muitinės tarpininkas jūsų šalyje gavo siuntą importo įforminimui po skrydžio. „destnation“ yra pačios JS Express rašyba. | „At customs“ |
| `Inbound to customs temporary warehouse` | Muitinės sandėlyje, laukiama importo įforminimo. | „At customs“ |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Jūsų šalies muitinė ją praleido. | „In transit“ |
| `Depart from the destination distribution center.` | Paskirstymo centras jūsų šalyje po muitinės siunčia siuntą toliau. | „In transit“ |
| `In transit, it's progressing through post network` | Jūsų šalies paštas gabena siuntą savo tinkle prieš bet kokį pristatymo maršrutą. | „In transit“ |
| `collection by overseas warehouse` | JS Express sandėlis jūsų šalyje priėmė siuntą po muitinės. | „In transit“ |
| `Load cargo overseas`, `Vehicles depart from` | Tas sandėlis pakrauna siuntą kurjeriui, o automobilis išvyksta iš skene nurodytos vietos. | „In transit“ |
| `Delivery to local courier`, `Last Mile Delivery` | Perduota jūsų šalyje pristatančiam kurjeriui, prieš jo pirmąjį skeną. Dar nepristatyta jums. | „In transit“ |
| `Delivery in progress` | Kai kuriuose maršrutuose: vežėjas jūsų šalyje turi siuntą po to, kai ji pasiekė stotį, ir prieš pristatymo maršrutą. Nepaisant žodžių, dar neišvežta pristatyti. | „In transit“ |
| `到达待取` | Pačios JS Express kiniška būsena: atvyko, laukia atsiėmimo. Vieta nurodyta tik kaip šalis. | „Ready for pickup“ |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | Pačios JS Express pranešimas po kurjerio nepavykusio pristatymo: adresas neaiškus arba klaidingas. Prašoma susisiekti su vietos skyriumi, kurio telefono numerį pateikia JS Express puslapis; Peek telefono numerius praleidžia. | „Needs attention“ |

**Kurjerio skenai.** Po `Delivery to local courier` istorija tęsiasi kurjerio žodžiais. JAV — USPS: `Accepted at USPS Origin Facility` arba `Accepted at USPS Facility` (pirmasis skenas, ne nauja siunta), `Out for Delivery`, `Delivered, Front Door/Porch`. SpeedX skenai ateina be jo pavadinimo: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` ir `Processing at Designated Facility`, visi „In transit“. Kito JAV partnerio skenai taip pat ateina neįvardyti: `Arrived at Origin Hub` (pirmasis centras prie atvykimo oro uosto), `Departed Destination Hub` ir `Arrived At Warehouse` (paskutinės mylios sandėlis prieš išvežiojimą), visi „In transit“. Kanadoje — Straightship `Package is received at a Straightship station`, tada `Package will be delivered before 9:00pm`, vairuotojo maršrutas tą dieną („Out for delivery“: seka pristatymas arba bandymas), ir `Delivered` su miestu skliaustuose. Vokietijoje — DHL angliškai ir kartais su tašku gale: `The instruction data for this shipment have been provided by the sender to DHL electronically`, jos siuntos duomenų įrašas („Label created“ arba „In transit“, jei prieš tai jau buvo skenas), tada `The shipment is in transit to DHL` („In transit“); maža siunta gali gauti ir vokišką `Die Sendung wurde im Briefzentrum bearbeitet.` iš DHL laiškų centro („In transit“). iMile vairuotojas gali baigti maršrutą įrašu `Route not completed` („Delivery attempted“). J&T Express Germany eilutės ateina vokiškai su vietomis 【】 skliaustuose: `【】【】Ihr Sendung wurde abgeholt.` yra pirmasis jo skenas perėmus siuntą po skrydžio ir muitinės; toliau seka `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (išvyko iš vienos vietos į kitą) ir `【】Die Sendung ist bei【】 angekommen.` (centre arba pristatymo depe prieš išvežiojimą), visos „In transit“. Kur pristato FedEx, `Shipment information sent to FedEx` yra jo etiketė, įrašyta dar prieš JS Express sandėliui gaunant siuntą („Label created“); toliau seka `Arrived at FedEx location`, `Left FedEx origin facility` ir `On the way` („In transit“). Vengrijoje seka kurjerio `Arrived to HU HUB`, `Linehaul Transit` (kelionė iš centro į rūšiavimo centrą) ir `Shipment arrived to sorting centre / Shipment in the sorting centre`, visi „In transit“. Ispanijoje ispaniškas CTT Express `Enviado` reiškia, kad jis išsiuntė siuntą toliau ją priėmęs ir prieš išvežiojimą („In transit“).

**Kurjeris be pavadinimo.** Kai kuriose linijose JS Express perduoda pristatančio kurjerio skenus didžiosiomis raidėmis nenurodydama kurjerio ar jo šalies. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` ir `SHIPMENT PROCESSED` reiškia, kad kurjerio centras priėmė siuntą, o `DEPARTED FROM DEPOT` — kad ji išvyko į pristatymo depą, visi „In transit“. `RECEIVED AT LOCAL DEPOT` yra tas depas prieš kiekvieną maršrutą ir vėl po nepavykusio: paties kurjerio depas, ne atsiėmimo punktas, todėl Peek palieka ankstesnės eilutės būseną. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` ir `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` yra nepavykę pristatymai („Delivery attempted“). Po trečiojo kurjeris prašo suplanuoti pristatymą; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` tada reiškia, kad siunta keliauja į jūsų susitartą pristatymą („In transit“). `DELIVERY EXCEPTION` yra problema kurjerio centre prieš maršrutą, o `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION` po `ARRIVE AT THE WAREHOUSE` („In transit“) reiškia, kad kurjeris laiko siuntą, kol bus patvirtinti duomenys: Peek abu rodo kaip „Needs attention“. Jei Peek nerodo kurjerio numerio, paklauskite pardavėjo, kas pristato ir ko reikia kurjeriui.

**Eilutės, kurios nėra skenai.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` ir Europos centre `Shipment Data Uploaded`, paskui `Processed` yra partnerio siuntos duomenų įrašai, kartais dienomis anksčiau nei jis gauna siuntą. `Consignee Contacted`, įrašyta tą pačią akimirką, kai pristatantis kurjeris fiksuoja nepavykusį pristatymą, yra jo skambutis ar žinutė jums: ji taip pat nekeičia būsenos.

**Laikai ne iš eilės.** Laikuose nėra laiko juostos ir jie maišo laikrodžius: Pekino laikas Kinijoje, vietos laikas oro uostuose ir pas daugumą kurjerių bei UTC Straightship atveju, valandomis priekyje Kanados laikrodžių. Vadovaukitės eilučių tvarka, ne laikais. Peek sistemoje vokiškos J&T Express Germany eilutės rodo laikus, kuriuos pateikia pačios J&T Express Germany sekimo sistema.

## Kas pristato JS Express siuntas

**Jungtinės Valstijos.** JS Express istorija rodo [USPS](carrier:usps) pristatymą su USPS skenais iki įteikimo, arba [GOFO](carrier:gofo) su GOFO skenais nuo rūšiavimo centro iki išvežiojimo, arba [SpeedX](carrier:speedx), kurio skenai jo neįvardija. Kai USPS jau turi siuntą, USPS priima Missing Mail paiešką iš siuntėjo ar gavėjo, praėjus 7 dienoms nuo išsiuntimo.

**Kanada.** Kanados kurjeris [Straightship](carrier:straightship) pristato dalį JS Express siuntų; jo skenai matomi JS Express istorijoje.

**Vokietija, Prancūzija ir Ispanija.** JS Express Europos linija aptarnauja tokias šalis kaip Jungtinė Karalystė, Prancūzija, Vokietija, Italija, Ispanija, Šveicarija ir Danija, išskyrus kai kuriuos atokius pašto kodus. Vokietijai JS Express paskutinei myliai įvardija DPD bei kitus kurjerius ir teigia, kad per 98 % siuntų pristatoma per 8 darbo dienas; istorija ten rodė [DHL Paket](carrier:dhl) skenus, [iMile](carrier:imile) iš Vokietijos centro ir [J&T Express Germany](carrier:j-and-t-de) vokiečių kalba. Prancūzijoje ji rodė [Colissimo](carrier:la-poste) prancūziškai, o Ispanijoje — [CTT Express](carrier:ctt-express).

**Jungtinė Karalystė, Airija, Australija ir kitur.** Kai kuriose linijose istorijoje matomi [FedEx](carrier:fedex) skenai. Jungtinėje Karalystėje JS Express istorija rodo Yodel skenus; du iš jų, `DESPATCHED AND ON ROUTE TO YODEL` ir `PARCEL PICKED UP`, ateina siuntai vis dar esant JS Express sandėlyje Kinijoje. Australijai JS Express įvardija Australia Post ir Fastway, dabar [Aramex Australia](carrier:aramex-au), iki 4 kg, ir DPEX virš 4 kg. JS Express įraše gali būti vietinio kurjerio numeris, bet ne pavadinimas, o JS Express puslapis nerodo nė vieno. Peek įvardija kurjerį, kai tas numeris tinka vienam vežėjui jūsų šalyje, o dėl [pašto siuntos numerio](guide:tracking-number-formats) (dvi raidės, devyni skaitmenys, dvi raidės) klausia jūsų šalies pašto; plačiau žemiau. Jei Peek nenurodo kurjerio, paklauskite pardavėjo, kas pristato.

Pristatymo bandymai, pranešimai ir atsiėmimo punktai atitinka vietinio kurjerio taisykles: JS Express jokių neskelbia. Eilutė `到达待取` nurodo tik šalį, todėl patikrinkite kurjerio sekimą arba paklauskite pardavėjo, kur siunta laukia.

## JS Express siunta neatvyksta arba sekimas įstrigo

**„未获取到任何数据,请提供有效单号!“** JS Express angliškas puslapis taip kiniškai atsako nežinomam numeriui: „duomenų nerasta, nurodykite galiojantį važtaraščio numerį“. `No track data for now!` reiškia, kad skenų dar nėra. Peek abiem atvejais rodo „Waiting for JS Express“ ir tikrina toliau. Jei po dviejų dienų JS Express vis dar nežino numerio ir niekas kitas į jį neatsakė, Peek rodo „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Patikrinkite numerį simbolis po simbolio; jei po kelių dienų nieko neatsiranda, paklauskite pardavėjo, ar siunta išsiųsta.

**Įstrigo ties `Electronic notification of order creation received.`** JS Express dar nepaėmė siuntos. Paklauskite parduotuvės, kada ji buvo perduota.

**Įstrigo ties `Inbound to customs temporary warehouse`.** Laukiama jūsų šalies muitinės. Kai kuriuose maršrutuose eilutės būna `Start Custom clearance Process`, paskui `customs clearance completed`; ankstesnė `Under customs clearance, please wait patiently.` yra Kinijos eksporto muitinė išvykimo oro uoste, todėl Peek jai rodo „In transit“. JS Express parduoda Europos liniją ir standartinę JAV liniją su sumokėtais muitais (DDP): importo mokesčius ji surenka iš parduotuvės iš anksto, tad šiose linijose jų neturėtų prašyti. Jei kurjeris prašo sumokėti, prieš mokėdami pasitikrinkite pas pardavėją. ES nuo 2026 m. lapkričio 1 d. taikomas €2 tvarkymo mokestis už kiekvieną prekių rūšį; jį sumoka pardavėjas arba pristatanti įmonė ir gali perkelti jums. Žr. [muitinėje sulaikytos siuntos](guide:customs); jei siunta ten išbūna dienas, praneškite pardavėjui. Daugiau — [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Nieko po `Delivery to local courier`.** Ją turi vietinis kurjeris. Jei Peek rodo kurjerio numerį, tikrinkite jį kurjerio sekime; jei ne, paklauskite pardavėjo, kas pristato.

**Pristatyta, bet niekas neatvyko.** Pirmiausia klauskite vietinio kurjerio (JAV — USPS), paskui pardavėjo. JAV linijoje JS Express padeda patikrinti pristatymą, kurį rodo kurjeris, bet kurio negavote, tačiau kompensacijos nemoka, todėl lemia pardavėjo taisyklės. Žr. [pažymėta kaip pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi, apgadinta arba grąžinta.** JS Express klientas yra pardavėjas. Pagal JS Express sąlygas klientas pretenziją pateikia raštu per 30 dienų nuo siuntos gavimo JS Express, o dėl apdraustų siuntų kreipiasi per savo paskyrą. Todėl nedelsdami prašykite parduotuvės arba prekyvietės grąžinti pinigus arba išsiųsti naują siuntą. Siunta, kurios negalima pristatyti (nieko namuose, atsisakyta, neteisingas adresas, muitinė), grąžinama už mokestį siuntėjo prašymu arba sunaikinama; JAV linijoje JS Express grąžintos siuntos nei pargabena į Kiniją, nei siunčia pakartotinai. Kai kuriuose maršrutuose `Refused` ir paskui `Returned` reiškia, kad siuntos atsisakyta pristatymo metu ir ji grįžo į kurjerio rūšiavimo centrą, dar ne pas pardavėją: Peek rodo „Needs attention“. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## JS Express kontaktinis numeris ir klientų aptarnavimas

2026 m. spalio 30 d. duomenimis, JS Express kontaktų puslapyje kinų kalba pateikta toliau nurodyta informacija. Angliškas kontaktų puslapis senesnis ir vis dar pateikia kitus numerius bei adresus.

- **Karštoji linija**: 400-0353-518 — kiniškas paslaugų numeris, nurodytas ir tarptautinėms užklausoms. JS Express neskelbia darbo valandų ir nenurodo, ar jis veikia iš užsienio.
- **QQ ir WeChat**: įmonės QQ 4000353518 ir oficiali WeChat paskyra js-express.
- **Skundai**: forma angliškame skundų puslapyje ir ta pati karštoji linija.
- **Biurai**: būstinė ir sandėlis Sudžou, kiti sandėliai Kinijoje bei jos tinklo biurai Honkonge ir Valnute, Kalifornijoje. Vienintelis JAV biuro telefonas yra kiniška karštoji linija.

JS Express pretenzijos teikiamos per pardavėją, užsakiusį siuntą. Dėl užsakymo klauskite pardavėjo; dėl pristatymo — vietinio kurjerio.

## Sekite JS Express siuntą su Peek

[Peek](/) atpažįsta JS Express numerį iš jo formato — JSE, dvi raidės, dešimt skaitmenų ir YQ, kurio nenaudoja joks kitas vežėjas kataloge — ir pagal jį klausia JS Express sekimo sistemos. Jei turite tik vietinio kurjerio numerį, įklijuokite jį: Peek seka daugiau nei 4 500 vežėjų.

Peek rodo JS Express angliško puslapio istoriją, kiekvieną skeną su vieta ir paskirties šalį, kurios tas puslapis nerodo. `到达待取` rodoma kaip „Arrived, awaiting collection“. Telefono numeriai pašalinami; pasirašiusiojo vardas paliekamas. Peek praleidžia pristatymo nuotraukas ir parduotuvės užsakymo numerį, kurie gali būti JS Express įraše. Kaip numatomą pristatymą jis rodo JS Express prognozuojamą dieną; kai siunta išvežta pristatyti, įskaitant Straightship `Package will be delivered before 9:00pm`, diena neberodoma, nes „Out for delivery“ jau reiškia šiandien. Eilutės, kurios nėra skenai, būsenos nekeičia.

Peek skaito eilutes Kinijoje Pekino laiku, Straightship — UTC, o vokiškas J&T Express Germany eilutes — su kiekvienoje eilutėje nurodytu poslinkiu, kitų laikrodį nustato iš vietos ar paskirties ir visas rodo jūsų įrenginio laiko juosta, naujausias viršuje.

Kai kurjerio numeris tinka vienam jūsų šalyje veikiančiam vežėjui, pavyzdžiui, USPS brūkšninis kodas JAV arba Straightship numeris Kanadoje, Peek rodo „Delivery with“ tą vežėją su jo numeriu ir klausia jo taip pat; tarptautinis pašto siuntos numeris eina jūsų šalies paštui. Kol tas vežėjas turi tik pranešimą apie siuntą be savo skeno, vietoj to rodoma „Announced to …, not received yet“. Kai tik tas vežėjas parodo bent tokį pat naują skeną kaip naujausias JS Express, Peek seka siuntą ten, rodo abu numerius ir išsaugo JS Express skenus. Iki tol jis lieka su JS Express, kurio istorijoje dažnai būna ir kurjerio skenai.

Kol siunta atverta arba pristatymo dieną įjungus pranešimus, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes (kas 5, kai JS Express sekimą tenka atverti naršyklėje) nuo 6:00 vietos laiku dieną, kai siunta išvežama pristatyti, kol atsako pats JS Express sekiklis; kitu atveju kas valandą. Per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių pristatymo dieną tomis pačiomis sąlygomis. Kai pristatymą perima kitas vežėjas, Peek laikosi pristatančio vežėjo tempo. Su SpeedX numeriu siuntai į JAV Peek gali ją sekti per [SpeedX](carrier:speedx). Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie kiekvieną skeną, tik svarbius žingsnius (muitinė, problemos, „Ready for pickup“, išvežta pristatyti, pristatymas ir grąžinimas) arba „Delivery only“. Peek negali susisiekti su JS Express ar pardavėju už jus.

## Klausimai apie JS Express sekimą

### Kas yra JS Express (急速国际)?

Kinijos logistikos bendrovė tarpvalstybiniams internetiniams pardavėjams, kurią valdo 急创速供应链管理（苏州）有限公司. Ji teigia pradėjusi veiklą Honkonge 2010 m., o bazę Sudžou atidariusi 2011 m.

### Kur galiu sekti JS Express siuntą?

Laukelyje viršuje arba JS Express angliškame puslapyje „Express Query“ adresu js-exp.com. Kiniškas puslapis pirmiausia paprašo paveikslėlio kodo.

### Ką reiškia 未获取到任何数据 JS Express sekime?

„Duomenų nerasta“: JS Express sekiklis nežino numerio dėl rašybos klaidos arba todėl, kad JS Express siuntos dar negavo. Patikrinkite numerį pas pardavėją.

### Kas pristato JS Express siuntas mano šalyje?

Kurjeris jūsų šalyje. JS Express istorija rodo USPS, GOFO arba SpeedX pristatymą JAV, Straightship Kanadoje, Yodel Jungtinėje Karalystėje, DHL, iMile arba J&T Express Vokietijoje, Colissimo Prancūzijoje ir CTT Express Ispanijoje, taip pat FedEx tam tikrose linijose. Kitur paklauskite pardavėjo, kuri įmonė pristato.

### Su kuo susisiekti dėl dingusios JS Express siuntos?

Su pardavėju, iš kurio užsakėte: jis užsakė siuntą pas JS Express ir teikia pretenzijas. JS Express karštoji linija 400-0353-518 yra kiniškas numeris.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – valdanti bendrovė
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Honkongas 2010, Sudžou 2011, tarpvalstybinė el. prekyba
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Sudžou 2011, filialai, platformos
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – angliškas sekiklis, ką rodo, jo atsakymai
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – paveikslėlio kodas
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – klientų pretenzijos, 30 dienų, nepristatomos siuntos
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 dienų nuo JS Express gavimo, pretenzijos iš kliento paskyros
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – forma, karštoji linija
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – karštoji linija, QQ, WeChat, senesni numeriai ir adresai
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – karštoji linija tarptautinėms užklausoms, QQ, WeChat, biurai
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – Vokietijos linija: DPD ir kiti, per 98 % per 8 darbo dienas; Australijos linija: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – sumokėti muitai (DDP), grąžintos siuntos nei pargabenamos į Kiniją, nei siunčiamos iš naujo, pristatyta bet negauta
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – šalys, sumokėti muitai (DDP), atokūs pašto kodai
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway tapo Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 už prekių rūšį nuo 2026 m. lapkričio 1 d., moka pardavėjas ar pristatanti įmonė, gali būti perkeltas
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – siuntėjai ar gavėjai, nuo 7 dienų
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numerių formatai, skenų formuluotės ir etapai, laikrodžiai (vokiškos J&T Express Germany eilutės pagal nurodytą poslinkį nuo lapkričio 9 d.), USPS, GOFO, SpeedX, Straightship, Yodel, DHL, iMile, J&T Express Germany, FedEx, Colissimo ir CTT Express skenai, neįvardyto kurjerio centro, depo, nepavykusio pristatymo, nukreipimo ir išimties skenai, neįvardyto JAV partnerio centro skenai, iMile Vokietijos centrai, naršyklės rezervinis būdas, muitinė, atsisakymai ir grąžinimai, kurjerio numeris, ką rodo Peek ir kaip perduoda siuntą
:::
