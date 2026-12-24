---
title: ePost Global paki jälgimine: EPG numbrid ja kes tarnib
description: Jälgi ePost Globali (PPX Track / RRD) pakki: 10–15-kohaline EPG kuju, "Data Received" ja "In transit to" üleandmised partnerile, ELi toll ja tarnijad.
slug: epost-global-paki-jalgimine
published: 2026-12-04
updated: 2026-12-25
---

Jälgi ePost Globali (tuntud ka nimedega PPX Track, RR Donnelley või RRD International Logistics) pakki, kleepides selle `EPG` numbri (`EPG` ja 10–15 numbrit) ülalolevasse lahtrisse või aadressile epgtrack.com. Peeki koodis olevates ajalugudes skannib paki sisse üks selle USA töötlemiskeskustest, seejärel annab ePost Global paki üle kohalikule posti- või kullerpartnerile, kes on nimetatud real `In transit to … tracking #: …` — kui Peek seda partnerit tunneb, jälgib see üleandmist automaatselt.

## ePost Globali jälgimisnumber: kuidas see välja näeb

Peek tunneb ePost Globali puhul üht kuju: EPG ja 10–15 numbrit. Väljamõeldud numbritega:

| Number (väljamõeldud) | Mis see on |
| --- | --- |
| `EPG482910573649182` | EPG ja 15 numbrit: ePost Globali number. |
| `EPG4829105736` | EPG ja 10 numbrit: samuti ePost Globali oma, lühim, mille Peek vastu võtab. |
| `EPG482910573` | Ainult üheksa numbrit: pole ePost Globali kuju. Kolm tähte ja üheksa numbrit sobivad [Purolator](carrier:purolator)ile ja teistele vedajatele, sealhulgas TNT Australiale, nii et Peek küsib Purolatorilt ja TNT Australialt, kumb numbrit tunneb. Kui valid sellele ePost Globali, ütleb Peek, et see "doesn’t issue numbers like this one". Kontrolli, ega mõni number puudu pole. |
| `EPG4829105736491827` | 16 numbrit, üks üleliia: Peek ei tunne ühtki vedajat ära. Kontrolli, ega pole liigset numbrit. |
| `LZ482910576US` | Kaks tähte, üheksa numbrit ja US: USA postinumber. Peek nimetab [USPS](carrier:usps)-i enamiku puhul, mis algavad C, E, L või R-ga. Et näha ka ePost Globali enda ridu, lisa EPG number. |

Tühikud, sidekriipsud ja väiketähed ei loe, kui kleebid numbri Peeki.

**Kust see leida.** Poe saatmiskirjast või oma tellimuse lehelt. Kui sa seda ei leia, vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number) ja [jälgimisnumbrite vorminguid](guide:tracking-number-formats).

## ePost Globali jälgimisstaatuste selgitus

ePost Globali jälgija esitab iga rea kellaaja, sõnastuse ja enamasti kohaga. Selle enda read järjekorras, milles pakk nendega kohtub:

| ePost Global ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Data Received` | Pood on saatnud ePost Globalile paki andmed. ePost Globalil pole pakki veel käes. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Lisatakse minut pärast andmeid iga kord: osa sildist, mitte märk sellest, et pakk liigub. | "Label created" |
| `Parcel Received and Processing` | Ühel ePost Globali töötlemiskeskustest on pakk käes. Rida annab keskuse linna ja osariigi. | "Received by carrier" |
| `Parcel Shipped` | Pakk on töötlemiskeskusest lahkunud. | "In transit" |
| `In transit to … tracking #: …` | Üle antud partnerile, kes viib selle edasi, minut pärast teele saatmist. Rida nimetab partneri teenuse ja annab partneri enda numbri pakile. Seal võib seista ka `In transit via …` või `tracking#:`. | "In transit" |
| `In transit` | Sama üleandmine ilma teenuse või numbrita. | "In transit" |

**Partneri read.** Pärast üleandmist edastab ePost Globali jälgija partneri enda read. Need, mida Peeki kood tunneb:

| Pärast üleandmist | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partneril OSM Worldwide on paki andmed olemas. | muutusteta |
| `Arrived at OSM facility`, `Departed OSM facility` | OSM Worldwide'i keskuses, seejärel teel sealt välja. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Pakk on OSM Worldwide'i enda tarnepartneri käes. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partneril [ECMS Express](carrier:ecms-express) on pakk oma ekspordilaos. | "In transit" |
| `Customer Information Manifested` | DAI Postil, Uus-Meremaa partneril, on paki andmed olemas. | muutusteta |
| `Checked in at origin hub` | DAI Posti keskuses Ameerika Ühendriikides. | "In transit" |
| `Airline Delay` | Lend hilineb: hilinemine, mitte probleem pakiga. | "In transit" |
| `Collected from the airline for processing` | Lennult vastu võetud sihtriigis. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL Springi kaudu on paki kätte saanud ja vedamiseks kirja pannud. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL Springi kaudu on selle lisanud lennusaadetisele. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Poste'i teated pakile, mille PostNL toob Prantsusmaale: see on alles sinna teel. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | GLS-i Euroopa võrgustik: pakk on oma keskusest lahkunud ja jõudnud seejärel sinu riigi pakikeskusse. | "In transit" |
| `The parcel is expected to be delivered during the day.` | GLS-i Euroopa võrgustik: pakk on täna kulleriga teel. | "Out for delivery" |
| `The parcel has been delivered.` | GLS-i Euroopa võrgustik: kohale toimetatud. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Paki puhul, mille tarnib [Royal Mail](carrier:royal-mail), selle partner Ühendkuningriigis: teel Ühendkuningriiki, depoos enne ja pärast tolli, seejärel jaotuskontorisse. | "In transit" |
| `Arrived in customs` | Sama partner: Ühendkuningriigi tollis samal minutil, kui depoo paki sisse skannib. | "At customs" |
| `Ready for Collection` | Sama partner: pakk ootab sind väljastuspunktis. | "Ready for pickup" |

Partneri vastuvõtt pärast rida `Parcel Shipped` loeb teel olemisena, mitte uue algusena. Teisi partneri ridu, näiteks kohaletoimetamist, loeb Peek nende sõnastuse järgi samade reeglitega, mida kasutab iga vedaja puhul. Tundmatu rida kuvatakse kirjapandud kujul ja loeb olekuna "In transit", kui pakk pole juba kulleri käes või kaugemal: sel juhul jääb staatus samaks.

## Kes tarnib ePost Globali pakke

ePost Global ütleb, et tema posti- ja viimase miili vedajate võrgustik hõlmab kuut kontinenti. Peeki koodis olevates ajalugudes on partnerite seas OSM Worldwide, DAI Post Uus-Meremaa jaoks, ECMS Express, GLS-i Euroopa võrgustik, Royal Mail Ühendkuningriigis ja [PostNL](carrier:postnl) Springi kaudu, kus Prantsusmaal võtab pärast PostNL-i üle [La Poste](carrier:la-poste). Kui ePost Global partnerit ei nimeta, kuid annab postinumbri (kaks tähte, üheksa numbrit, kaks tähte), küsib Peek sihtriigi postilt, näiteks [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) või [Australia Post](carrier:australia-post): vaata allpool.

**Tarnekatsed ja kättesaamine.** Katsed ja koht, kus üle andmata jäänud pakk ootab, järgivad partneri reegleid: küsi partnerilt tema numbriga. Vaata [ebaõnnestunud tarne](guide:missed-delivery) ja [välja võtmata pakid](guide:uncollected-parcel).

**Toll ELis.** Väljastpoolt ELi veebis ostetud kaupadele kehtib alates 1. juulist 2026 tollimaks €3 kaubaartikli kohta kuni €150 väärtusega pakkidel ning alates 1. novembrist 2026 ka €2 liidu käitlemistasu kaubaartikli kohta olenemata väärtusest. Kaubaartikkel tähendab sama tariifse klassifikatsiooni, kirjelduse ja vajadusel päritoluga kaupu. ELi käibemaksualal lisandub impordikäibemaks, kui seda ei tasutud ostmisel IOSS-i kaudu. ePost Global ütleb, et nii DDP- kui ka DDU-saadetised kuuluvad tollimaksu ja tasu alla: DDP puhul maksab saatja tasud enne paki saabumist, nii et üleandmisel ei maksa sa midagi; DDU puhul maksad need üleandmisel. Saksamaa ei võta enam DDU-saadetisi vastu ja ePost lülitas 26. oktoobril DDU-suunamise sinna välja. Mujal sõltub makstav summa sinu riigist. Vaata [tollis kinni peetud pakid](guide:customs).

## ePost Globali pakk ei uuene, on kadunud või tagastatud

**Pole veel midagi.** Kui ePost Globali jälgijas pole numbri kohta uuendust, näitab Peek "Waiting for ePost Global" ja jätkab kontrollimist. Kontrolli numbrit: EPG ja 10–15 numbrit. Kui ePost Global ei tunne numbrit ka kahe päeva pärast ja ükski jälgimisteenus seda samuti ei leia, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Kui paari päeva pärast midagi ei ilmu, küsi poest, kas pakk pandi tõesti teele.

**Pärast üleandmist pole uudiseid.** Pakk on partneri käes ja tema enda jälgimine võib olla ePost Globalist ees. Peek jälgib pakki seal, kui saab (vaata allpool). Muul juhul leia partneri nimi ja number üleandmisrealt.

**Päevi ilma uuenduseta.** Pärast nelja päeva ilma uue reata märgib Peek paki viimase rea päevaga ("No tracking update since Mon 12 Oct"), märgib, et pakid jäävad pikkadel lendudel, tollis või nädalavahetusel sageli vaikseks (pärast kolme nädalat ilma uudisteta soovitab see küsida müüjalt) ja lisab lingi "Get help from ePost Global", või partneri enda oma kohe, kui Peek jälgib pakki partneri juures, kelle abilehte ta tunneb. Saadetis, mis on endiselt olekus "Label created", ei saa ei märkust ega linki: Peek kirjutab "The sender hasn’t handed it to ePost Global yet." Vaata [miks jälgimine ei uuene](guide:tracking-not-updating).

**Kohale toimetatud, aga midagi ei tulnud.** Küsi partnerilt, seejärel poest. Vaata [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

**Kadunud või tagastatud.** Küsi poest või turuplatsilt tagasimakset või uut pakki. Vaata [kadunud pakid](guide:lost-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

## ePost Globali klienditeenindus ja kontakt

Saidil epostglobalshipping.com annab ePost Global tasuta numbri +1 866-784-8444 ja kohaliku numbri +1 310-784-8485 ilma lahtiolekuaegade ja toe e-postita. Selle veebiassistent ePost Assist asub aadressil epostassist.epgtrack.com ning klienditoe kontaktilehel on tugivorm. Liikumise peatanud paki juures lingib Peek ePost Globali klienditoe lehele tekstiga "Get help from ePost Global".

Poest tehtud tellimuse puhul küsi kõigepealt poest: tarne tellis pood. Kui pakk on partneri käes, küsi tarne enda kohta partnerilt.

## Jälgi ePost Globali pakki Peekiga

[Peek](/) tunneb ePost Globali kohe ära EPG ja 10–15 numbri järgi ("Detected carrier") ning küsib ePost Globali jälgijast ainult selle numbri alusel: postiindeksit ega kontot pole vaja. Toimib ka jälgimislink ePost Globali jälgijast või PPX Trackist: Peek võtab numbri sellest, esimese kui lingis on mitu. Kui sul on ainult partneri number, kleebi see sellegipoolest: Peek jälgib üle 5500 vedaja.

Peek näitab staatust, iga rida koos selle asukohaga, sihtriiki ning partnerit ja tema numbrit, kui ePost Global need annab. See jätab välja jälgija edenemisriba, postiindeksid ja lennusaatelehtede numbrid. ePost Globali jälgija ei anna eeldatavat tarnekuupäeva, kaalu ega tarnetõendit, seega ei näita neid ka Peek. Paki lehel olev link "Open the ePost Global website" avab numbri ePost Globali jälgijas.

Jälgija kuvab ajad ilma ajavööndita. Peek loeb read `Parcel Received and Processing` ja `Parcel Shipped` töötlemiskeskuse osariigi kella järgi, kui kogu osariik peab üht aega, GLS-i read Kesk-Euroopa aja ja Royal Maili read Ühendkuningriigi aja järgi, ning muud read nende asukoha või paki teelõigu kella järgi. Iga aeg kuvatakse sinu seadme ajavööndis; aadressil peektracker.com ning iPhone'i ja Androidi äppides lõpeb ajalugu reaga "Times are in your time zone:" ja selle nimega.

Kui ePost Global nimetab partneri, keda Peek tunneb, ütleb pakikaart seda (näiteks "Delivery with PostNL" või "Announced to PostNL, not received yet", kuni sel partneril on ainult paki eelteade ilma oma skannimiseta) ja lisab EPG numbri järele partneri numbri, kui ePost Global selle annab. Seejärel küsib Peek ka sellelt partnerilt: tema numbri või EPG numbri järgi, kui ePost Global muud ei anna. Kui partnerit pole nimetatud, küsib Peek postinumbri puhul sihtriigi postilt, nagu eespool, ja teise numbri puhul sellelt ühelt vedajalt, kellele kuju viitab. Peek küsib ainult vedajatelt, kelle enda jälgimist ta loeb. Niipea kui see vedaja näitab skannimist, mis on vähemalt sama värske kui ePost Globali uusim, jälgib Peek pakki seal ja hoiab ePost Globali ajaloo alles. Muul ajal jääb Peek ePost Globali jälgija ja selle koopiate juurde partneri ridadest. Nii on ka paki puhul, mille tarnib GLS-i Euroopa võrgustik: ePost Global ei ütle, milline riiklik GLS-i ettevõte seda tarnib.

Kui hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel alates kella 6.00 kohaliku aja järgi päeval, mil pakk läheb jaotusse, seni kuni ePost Globali enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Kui tarne võtab üle teine vedaja, järgib Peek tolle vedaja tempot. Pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab endiselt "Label created" või "Received by carrier") kontrollib Peek kord tunnis ja iga 6 tunni järel pärast seitset päeva ilma uudisteta olekus "Label created". Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib teavitada valikute "Every scan", "Important steps" või "Delivery only" järgi. Peek ei saa sinu eest ePost Globali ega poega ühendust võtta.

## Küsimused ePost Globali jälgimise kohta

### Mis on PPX Track (RRD) ja kuidas näeb välja EPG number?

PPX Track (ja RR Donnelley / RRD International Logistics) on teised nimed, mille Peeki kataloog seob ePost Globaliga. Selle jälgimisnumbrid on `EPG` ja 10–15 numbrit ning Peek võtab vastu ka jälgimislingid saitidelt epgtrack.com või PPX Track.

### Mida tähendab "In transit to" ePost Globali jälgimises?

`In transit to … tracking #: …` (või `In transit via …`) ilmub kohe pärast rida `Parcel Shipped` ja märgib üleandmist ePost Globali USA töötlemiskeskusest partnerile, kes viib sinu paki edasi, koos selle partneri enda jälgimisnumbriga.

### Miks on minu ePost Globali jälgimine kinni olekus "Data Received"?

`Data Received` (ja `Shipment in Transit to the ePost Global Processing Center` minut hiljem) tähendab ainult seda, et pood edastas tellimuse andmed. Füüsiliselt pole pakk ePost Globali käes enne rida `Parcel Received and Processing` — küsi poest, millal see saadetise teele pani.

### Kes tarnib ePost Globali pakke minu riigis?

Kohalik partner, kes on nimetatud ePost Globali üleandmisreal: Peeki koodis olevates ajalugudes kuuluvad partnerite hulka OSM Worldwide, DAI Post (Uus-Meremaa), ECMS Express, GLS-i Euroopa võrgustik, Royal Mail (Ühendkuningriik), PostNL Springi kaudu ja La Poste (Prantsusmaa), lisaks sihtriigi rahvuslikud postid rahvusvaheliste postinumbrite puhul.

### Kuidas võtta ühendust ePost Globaliga?

Küsi kõigepealt poest: tarne tellis pood. ePost Global annab kaks telefoninumbrit, +1 866-784-8444 ja +1 310-784-8485, kuid mitte toe e-posti, ning liikumise peatanud paki juures avab Peeki link "Get help from ePost Global" ePost Globali klienditoe lehe.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tollimaks artikli kohta kuni €150 alates 1. juulist 2026, €2 liidu käitlemistasu alates 1. novembrist 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 artikli kohta olenemata väärtusest, mis on artikkel
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – nimed, EPG kuju, jälgimislingid, jälgija, sõnastused ja etapid, partnerite read, kellad, partner ja tema number, sihtriik, mis välja jäetakse, abileht
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Purolatori ja USPS-i numbrikujud, üleandmine partnerile või sinu riigi postile
:::
