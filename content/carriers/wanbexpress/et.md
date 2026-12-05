---
title: WanbExpress paki jälgimine: WNB…YQ numbrid, skannid, tarne
description: Jälgi WanbExpressi (Wanb Express / WANB) pakki Hiinast: WNB…YQ numbrid, skaneeringute tähendus, kohalikud vedajad (iMile, InPost, Poste Italiane) ja toll.
slug: wanbexpress-paki-jalgimine
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express või WANB) on Hiina piiriülene vedaja, kelle skaneeringud jälgivad pakke Hiinast välja, läbi lennu ja tolli, enne kui see annab need üle kohalikele vedajatele nagu iMile (Saksamaa), InPost (Ühendkuningriik) või Poste Italiane (Itaalia). Kleebi oma 17-märgiline `WNB…YQ` saatelehe number ülalolevasse kasti või kontrolli aadressil `tracking.wanbexpress.com` (kaitstud reCAPTCHA-ga), et näha skaneeringuid ja kohaletoimetava vedaja jälgimisnumbrit.

## WanbExpressi jälgimisnumber: kuidas see välja näeb

WanbExpressi saatelehed koosnevad tähtedest WNB, kahest tähest, kümnest numbrist ja lõpust YQ — kokku 17 märki. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, kaks tähte, kümme numbrit ja YQ: WanbExpressi saateleht. |
| `WNBKG482910573YQ` | Ainult üheksa numbrit: ei ole WanbExpressi kuju. Kontrolli, kas üks number on puudu. |
| `JSEKG4829105736YQ` | Lõpeb samuti YQ-ga, aga algab JSE-ga: [JS Expressi](carrier:js-express) number. |
| `JXCKG4829105736YQ` | JXC ees: [Juxi Expressi](carrier:juxi-express) number. |

Mitu Hiina ekspedeerijat lõpetavad oma saatelehed YQ-ga, igaühel ees omad tähed: WNB tähistab WanbExpressi. Tühikud, sidekriipsud ja väiketähed ei loe, kui kleebid numbri Peeki.

**Kust seda leida.** Pood annab numbri oma saatmise e-kirjas või sinu tellimuse lehel. Kui sa seda ei leia, vaata, [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number).

**Jälgimislink.** Link WanbExpressi jälgijale, mis lõpeb `?trackingNumbers=` ja numbriga, avab just selle paki. WNB-number on osa pärast võrdusmärki: kopeeri see sealt Peeki.

**Teine number.** WanbExpressi jälgija võib näidata ka numbrit, mida kasutab paki jaoks kohaletoimetav vedaja. See number kuulub teisele vedajale: otsi seda tema jälgimisest või kleebi Peeki eraldi pakina.

## WanbExpressi jälgimisstaatuste selgitus

WanbExpressi skaneeringud on inglise keeles, igaühel aeg ja mõnikord koht. Siin on need järjekorras, milles Peeki kood neid loetleb:

| WanbExpress ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Pood broneeris paki ja saatis andmed. Pakk pole veel WanbExpressi käes. | „Label created“ |
| `Parcel received at Shenzhen Sorting Centre.` | Hiina Shenzheni sorteerimiskeskusel on pakk käes: paki enda esimene skaneering. | „Received by carrier“ |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sorteeritud ja seejärel teel sellest keskusest välja. | „In transit“ |
| `Customs declaration completed` | Paki tollideklaratsioon on valmis. Sõnastus ei ütle, millise riigi tollist jutt käib, ja see ei ole veel tollivormistus: see on `Custom clearance completed`. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Lahkus transiitkeskusest. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Lahkub lennuga sihtriiki. | „In transit“ |
| `Parcel arrives at Airport, Parcel Arrival` | Maandus sinu riigis või selle lähedal. Järgmisena tuleb toll. | „In transit“ |
| `Custom clearance completed` | Imporditoll lasi paki läbi. | „In transit“ |
| `Parcel received by in JFK01.` | WanbExpress märgib selle vastuvõtmisena viimaseks lõiguks. Sõnastus jätab välja, kes paki vastu võttis. | „In transit“ |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Partneri teade tema enda sõnadega, edastatud ilma WanbExpressi koodita: pakki pole talle veel üle antud. | „Label created“, või hilisem etapp, kui skaneering on pakki juba edasi liigutanud |
| `In transit along Poste Italiane’s logistic network` | Teel sinu poole kohaletoimetava vedaja võrgustikus, siin [Poste Italiane](carrier:poste-italiane) võrgustikus. | „In transit“ |
| `Parcel is out for delivery.` | Kohaletoimetamisringil. | „Out for delivery“ |
| `Consignee absent, Consignee could not be found.` | Tarnepartneri ring ei leidnud kedagi. | „Delivery attempted“ |
| `Placed in Parcelshop/Parcel locker` | Pärast ebaõnnestunud ringi jättis partner paki pakipunkti või pakiautomaati järele tulemiseks. | „Ready for pickup“ |
| `Parcel has been delivered.(Front door)` | Kohale toimetatud. `(Front door)` ütleb, kuhu see jäeti. | „Delivered“ |

**Kohaletoimetava vedaja skaneeringud.** Pärast lendu edastab WanbExpressi jälgija kohaletoimetava vedaja enda skaneeringud tema sõnadega, enamasti ilma WanbExpressi koodita. Saksamaale mineval pakil näitab WanbExpressi ajalugu kohaletoimetajana [iMile'i](carrier:imile), kus iga iMile'i rida järgneb keskuse või jaama nimele 【sulgudes】:

| iMile ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Received.` | iMile'i keskus sihtriigis on paki kätte saanud. | „In transit“ |
| `Arrived.` | Tarnejaamas, depoos, mis toimetab sinu piirkonda. | „In transit“ |
| `Dispatch task assigned to DA.` | Ringile on määratud juht (DA, delivery associate), mis võib toimuda tunde enne ringi algust. | „In transit“ |
| `Shipment out for delivery.` | Kohaletoimetamisringil. | „Out for delivery“ |
| `<Route not completed>` | Ring lõppes enne, kui juht pakini jõudis: ühelgi uksel ei proovitud, nii et see on viivitus, mitte tarnekatse. Pakk läheb tagasi tarnejaama (DS). | „In transit“ |
| `Back To DS.` | Tagasi tarnejaamas (DS). | „Delivery attempted“ kohe pärast ringi (`Shipment out for delivery.`); pärast juba teatatud katset teade, mis midagi ei muuda; pärast `<Route not completed>` „In transit“ |
| `Scheduled to <2026-11-02> .` | Päev, mis broneeriti järgmiseks ringiks pärast paki jaama naasmist. | Säilitab senise oleku |

Teiste partnerite liikumised tulevad läbi samamoodi. USA-sse minevatel pakkidel tähendab `Parcel received by Transit Facility.` viimase miili partneri vastuvõttu transiitkeskuses, `In Processing at Transit Facility.` sorteerimist pärast paki saamist, `In Transit to Next Facility.` liikumist kohaletoimetava keskuse suunas ja `Parcel received by local Facility.` selle keskuse vastuvõttu enne tarneringi. `It is currently in transit to the next facility` ja `The package is being transferred to the next facility` on partneri liikumised tema keskuste vahel pärast lendu, ning `Shipment arrived to sorting centre / Shipment in the sorting centre` on partneri sorteerimiskeskuse vastuvõtt enne ringi. Peek näitab kõiki seitset olekuna „In transit“. Ühendkuningriiki mineval pakil võivad [InPosti](carrier:inpost) read läbi tulla enne, kui WanbExpressi sorteerimiskeskus on paki skaneerinud: `Your parcel is on its way to InPost. Please check back for updates`, mida Peek näitab olekuna „Label created“, seejärel `We have your parcel. Please check back for updates`, „Received by carrier“. `We'll apply your My Account preferences to this parcel delivery` on InPosti märkus, et kehtivad saaja konto eelistused, mitte skaneering: Peek hoiab selle ajaloos, aga etappi see ei muuda. Samuti ei muuda midagi `Consignee Contacted` — partneri kulleri kõne sulle, logitud samal minutil kui ring, mis kedagi ei leidnud.

**Ajad.** Iga skaneeringu aeg tuleb koos UTC-nihkega. Peek loeb neid nii ja kuvab kõik sinu seadme ajavööndis, uusim eespool. Hiinast tulevate pakkide pauside ja üleandmiste kohta vaata [paki jälgimine Hiinast](guide:tracking-from-china).

## Kes toimetab WanbExpressi pakid kohale

WanbExpressi skaneeringud jälgivad pakki Hiinast välja, läbi tolli ja kohaliku vedajani, kes selle kohale toimetab. WanbExpressi jälgija võib selle vedaja nimetada, anda tema numbri pakile ja näidata tarnefotot. Peek jätab tarnefoto välja. Kui ta tunneb ära, kellele kuulub kohaletoimetava vedaja number, näitab ta „Delivery with …“ ja jälgib seda vedajat; muidu vaata WanbExpressi jälgijast või küsi müüjalt.

**Mida Peeki kood näitab.** Saksamaale mineval pakil näitab WanbExpressi ajalugu kohaletoimetajana iMile'i, ja üks WanbExpressi skaneering nimetab Poste Italiane võrgustikku. Ühendkuningriiki mineval pakil tulevad läbi InPosti read.

**Tarnekatsed ja kättesaamine.** Ükskõik kes kohale toimetab, kehtivad tema enda reeglid: mitu katset ta teeb, kas jätab teatekaardi, kus ebaõnnestunud tarnega pakk ootab ja kui kaua. Peek ei leidnud nende ühegi kohta WanbExpressi reegleid. Kui tead vedajat ja selle numbrit, kontrolli tema enda jälgimist ja küsi temalt, kuidas uus tarne kokku leppida. Vaata [ebaõnnestunud tarne](guide:missed-delivery).

## WanbExpressi pakk ei saabu või jälgimine seisab

**Numbrit ei leitud.** Kui WanbExpressi jälgija numbrit ei tunne, näitab Peek „Waiting for WanbExpress“ ja jätkab kontrollimist. Kui WanbExpress numbrit ka kaks päeva hiljem ei tunne ja keegi teine pole selle kohta vastanud, näitab Peek „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Kontrolli numbrit müüja sõnumist märk haaval: WNB, kaks tähte, kümme numbrit, YQ. Kui mõne päeva järel midagi ei ilmu, küsi müüjalt, kas pakk tõesti saadeti.

**Kinni olekus `Shipping Order Created.` või `Parcel Data Received`.** Pood broneeris saadetise, aga WanbExpress pole pakki veel skaneerinud. Küsi poest, millal nad paki üle andsid.

**Kinni pärast rida `Parcel arrives at Airport, Parcel Arrival`.** Pakk ootab kõige tõenäolisemalt imporditolli. EL-i (näiteks Saksamaale või Itaaliasse) saabuvatel veebist ostetud kaupadel on kuni 150 € väärtusega pakkidel 3 € tollimaks tooteliigi kohta ja alates 1. novembrist 2026 ka 2 € liidu käitlustasu tooteliigi kohta olenemata väärtusest. Kui sinult küsitakse imporditasusid, vaata [tollis kinni peetud pakid](guide:customs); kui see seisab seal kaua, anna müüjale teada. Rohkem juhendis [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Mitte midagi pärast rida `Custom clearance completed`.** Kohaletoimetaval vedajal on pakk juba käes või jõuab see kohe temani ning tema enda jälgimine võib olla WanbExpressist ees. Leia tema nimi ja number WanbExpressi jälgijast või küsi müüjalt, milline vedaja kohale toimetab ja millise numbriga.

**Tarnekatse.** Pärast sellist rida nagu `Back To DS.` kohe pärast ringi otsustab kohaletoimetav vedaja, millal ta uuesti proovib ja kus pakk ootab. Küsi sellelt vedajalt, mitte WanbExpressilt.

**Kohale toimetatud, aga midagi ei tulnud.** Otsi tarnefotot WanbExpressi jälgijast, seejärel küsi kohaletoimetavalt vedajalt ja müüjalt. Rohkem juhendis [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

**Kadunud või tagastatud.** Paki broneeris WanbExpressiga müüja, seega on müüja või turuplats see, kellelt küsida tagasimakset või uut pakki. Vaata [kadunud pakid](guide:lost-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

## WanbExpressi kontaktnumber ja klienditeenindus

Peek ei saanud WanbExpressi veebisaiti kontrollida, seega ei loetle see leht WanbExpressi kontaktandmeid. Paki broneeris WanbExpressiga müüja ja temalt tuleks küsida oma tellimuse kohta, või turuplatsilt, kui müüja ei vasta. Tarne enda kohta küsi kohaletoimetavalt vedajalt.

## WanbExpressi paki jälgimine Peekiga

[Peek](/) tunneb WanbExpressi numbri ära selle kuju järgi: WNB, kaks tähte, kümme numbrit ja YQ, mida ei kasuta ükski teine vedaja tema kataloogis, ning küsib WanbExpressi jälgijat ainult selle numbriga. Kontot, postiindeksit ega telefoninumbrit pole vaja.

WanbExpressi jälgija ei vasta enne, kui Google'i reCAPTCHA on kontrollinud, et küsija on inimene, seega küsib Peek seda brauserist. Kui jälgija ikkagi ei vasta, pöördub Peek jälgimisteenuste poole ja näitab nende ajalugu nende sõnadega. See ajalugu võib WanbExpressi enda omast maha jääda.

WanbExpressi jälgijast näitab Peek staatust, iga skaneeringut koos selle kohaga ning lähte- ja sihtriiki WanbExpressi kirjest. Kui see kirje märgib paki teel olevaks, kohaletoimetamisel olevaks või kohaletoimetatuks, lähtub Peek sellest, isegi kui viimase skaneeringu sõnad ütlevad vähem. Peek ei näita eeldatavat tarnekuupäeva.

Peek jätab välja tarnefotod ja saaja aadressi, mida WanbExpressi jälgija võib näidata. Kui WanbExpressi jälgija annab kohaletoimetava vedaja numbri ja Peek tunneb ära, kellele see kuulub, saab Peek näidata „Delivery with …“ ja jälgida pakki selle vedaja jälgimises; muidu lisa selle vedaja enda skaneeringute jaoks ka tema number Peeki. Peek jälgib üle 5 500 vedaja.

Kui sul on pakk avatud, või selle tarnepäeval sisselülitatud teavitustega, ja WanbExpressi jälgija vastab, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel alates kell 6.00 WanbExpressi kella järgi päeval, mil pakk läheb kohaletoimetamisele (iga 5 minuti järel, kui kontroll avab brauseri); muul ajal kord tunnis. Kui selle asemel vastavad jälgimisteenused, kontrollib see kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kuni iga 15 minuti järel sel päeval, kui sul on pakk avatud või teavitused sees. Pärast kaht uudisteta päeva (12 tunni pärast, kui pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See saab sind teavitada igast skaneeringust, ainult olulistest sammudest või valikuga „Delivery only“. „Important steps“ (tarne, kättesaamine, toll, ebaõnnestunud katsed ja tagastused) hõlmab tarneringi, ebaõnnestunud katset ja kohaletoimetamist, kuid mitte WanbExpressi tolliridu, mida Peek loeb olekuks „In transit“. Peek ei saa sinu eest WanbExpressi ega müüjaga ühendust võtta.

## Küsimused WanbExpressi jälgimise kohta

### Mis on WanbExpress (Wanb Express / WANB)?

Hiina piiriülene vedaja, keda nimetatakse ka Wanb Express, WanBang Express või WANB. Peeki koodis algavad selle skaneeringud Shenzheni sorteerimiskeskusest, katavad lennu ja tolli ning jätkuvad kohaliku vedaja skaneeringutega sinu riigis.

### Kus saan jälgida WanbExpressi WNB…YQ pakki?

Kleebi kogu 17-märgiline number `WNB…YQ` (`WNB`, kaks tähte, kümme numbrit, `YQ`) ülalolevasse kasti või lehele tracking.wanbexpress.com, mis kasutab Google reCAPTCHA-d ja võib näidata ka kohaletoimetava vedaja nime ja numbrit.

### Mida tähendab „Customs declaration completed“ WanbExpressis?

Et sinu paki tollideklaratsioon on valmis — see pole veel imporditollivormistus, mis ilmub kujul `Custom clearance completed`. Peek näitab mõlemat rida olekuna „In transit“.

### Kes toimetab WanbExpressi pakid kohale Saksamaal, Ühendkuningriigis, Itaalias või USA-s?

Kohalik vedaja, kelle WanbExpressi jälgija võib nimetada koos teise jälgimisnumbriga. Peeki kood näitab Saksamaal iMile'i, Ühendkuningriigis InPosti ridu, Itaalias Poste Italiane võrgustikku ning USA-s kohalikke transiit-/tarnekeskusi; kontrolli WanbExpressi jälgijat või küsi müüjalt.

### Kellega võtta ühendust kinni jäänud või kadunud WanbExpressi paki puhul?

Võta esmalt ühendust müüja või turuplatsiga, sest saadetise broneeris WanbExpressiga pood; viimase miili tarneprobleemide korral võta ühendust kohaliku vedajaga, kui sul on tema jälgimisnumber.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimed, WNB-numbri kuju, jälgija, selle reCAPTCHA kontroll ja ühe paki avav link, skaneeringute sõnastused ja nende etapid, iMile'i edastatud skaneeringud Saksamaale mineval pakil ja järgmise ringi rida, USA viimase miili partneri ja teiste partnerite edastatud liikumised, InPosti edastatud read Ühendkuningriiki mineval pakil ja konto eelistuste märkus, mis midagi ei liiguta, Poste Italiane võrgustikku nimetav skaneering, ajad UTC-nihetega, mida jälgija näitab (kohaletoimetav vedaja, selle number, tarnefotod, saaja aadress), mida Peek alles jätab ja välja jätab ning jälgimisteenused, mille poole ta pöördub
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tollimaks tooteliigi kohta kuni 150 € alates 1. juulist 2026, 2 € liidu käitlustasu alates 1. novembrist 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € tooteliigi kohta nagu 3 € tollimaks, olenemata väärtusest
:::
