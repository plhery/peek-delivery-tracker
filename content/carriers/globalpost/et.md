---
title: GlobalPost paki jälgimine: GP numbrid ja kes tarnib
description: Jälgi GlobalPost (GP…US/GB või SDC) pakki: miks Economy peatub pärast tolli, kohalikud partnerid, tarneajad, kadunud pakid ja klienditugi.
slug: globalpost-paki-jalgimine
published: 2026-12-05
updated: 2026-12-05
---

Jälgi GlobalPost pakki (Auctane'i osa, mida kasutavad ShipStationi ja Stamps.com-i müüjad), kleepides selle `GP` numbri (`GP`, neli teenusetähte, kümme numbrit ja `US` või `GB` — või vanema `SDC` + 15-numbrilise sildi) ülalolevasse kasti või lehele goglobalpost.com/tracking. GlobalPost töötleb pakke oma saatmiskeskustes ja annab lõpptarne üle kohalikule postile või kullerile (kuvatud jälgijas jaotise "Final Mile Tracking By" all); GlobalPost Economy puhul lõpeb jälgimine tavaliselt pärast imporditolli. Kui pakk pole saabunud 30 päeva jooksul alates saatmisest, võta esmalt ühendust müüjaga.

## GlobalPost jälgimisnumber: milline see välja näeb

Peek tunneb GlobalPosti praegused numbrid ära nende kuju järgi: GP, neli tähte teenuse jaoks, kümme numbrit ning seejärel US või GB riigi järgi, kust pakk saadeti. Väljamõeldud tähtede ja numbritega:

| Number (väljamõeldud) | Mis see on |
| --- | --- |
| `GPECON4829105736US` | GP, neli tähte, kümme numbrit ja US: Ameerika Ühendriikidest saadetud GlobalPosti pakk. |
| `GPSTND4829105736GB` | Sama, lõpuga GB: saadetud Ühendkuningriigist. |
| `SDC482910573649182` | SDC ja 15 numbrit: vanem GlobalPosti silt. Peek ei nimeta vedajat ainuüksi numbri põhjal: vali GlobalPost nupuga "Change". |
| `GPECON482910573US` | Ainult üheksa numbrit: Peek ei tunne ära ühtegi vedajat. Kontrolli, kas mõni number on puudu. |
| `LZ482910576US` | USA postisaadetise number, mitte GlobalPosti kuju: Peek nimetab [USPS](carrier:usps)-i. Kui valid sellele GlobalPosti, ütleb Peek, et see "doesn’t issue numbers like this one". |

Peek ei arvesta tühikuid, sidekriipse ega väiketähti.

**Kust seda leida.** Müüja saatmiskirjast või oma tellimuse lehelt. Kui sa ei leia seda, vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number) ja [jälgimisnumbrite vormingud](guide:tracking-number-formats).

**Teine number.** Jaotises "Final Mile Tracking By" võib GlobalPosti jälgija anda tarneettevõtte enda numbri paki jaoks ning avada paki ka selle numbriga.

## GlobalPost jälgimisstaatuste selgitus

GlobalPosti jälgija loetleb skannimised uusimast alates, igaühe koos kellaaja, sõnastuse ja enamasti kohaga, ning esitab oma partnerite skannimised oma sõnadega. Järjekorras, nagu pakk neid läbib:

| GlobalPost ütleb | Mida see sinu jaoks tähendab | Peek kuvab |
| --- | --- | --- |
| `Label Created` | Müüja lõi sildi. Midagi pole veel liikunud. | "Label created" |
| `Data Received` | GlobalPost sai müüjalt paki andmed, mitte veel pakki ennast. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partner skannis selle: USPS teel GlobalPosti poole või sinu riigi post. | "In transit" |
| `Arrived at GlobalPost Facility` | GlobalPosti saatmiskeskus sai paki kätte. USPS-i skannimised teel sinna võivad tulla enne. | "Received by carrier" või "In transit" pärast varasemat skannimist teel |
| `Departed GlobalPost Facility` | See lahkus sellest keskusest. | "In transit" |
| `Departed from Origin Country` | See lahkus Ameerika Ühendriikidest või Ühendkuningriigist. | "In transit" |
| `In Transit`, `In-Transit` | Teel. | "In transit" |
| `Arrived in Destination Country` | See jõudis sinu riiki. | "In transit" |
| `In Customs` | See on sinu riigi tollis. | "At customs" |
| `Cleared Customs` | Toll lasi selle edasi. | "In transit" |
| `Out for Delivery` | Tänasel tarneringil. | "Out for delivery" |
| `Attempted Delivery` | Tarneettevõte proovis kohale toimetada; keegi ei saanud seda vastu võtta. | "Delivery attempted" |
| `Exception, No Action Required` | Probleem tarnel sinu riigis, mille pärast sa ei pea midagi tegema. | "Needs attention" |
| `Delayed, No Action Required` | Hilineb; sinu poolt ei ole vaja midagi teha. | "Needs attention" |
| `Delivered` | Kohale toimetatud. | "Delivered" |

Rida võib lõppeda GlobalPosti märkusega, et jälgimisuuendused võivad aega võtta: sõnastus enne seda on staatus. Iga muud rida loeb Peek selle sõnastuse järgi reeglitega, mida ta kasutab iga vedaja puhul; tundmatu rida kuvatakse nii, nagu see on kirjutatud.

**Tagastused.** GlobalPosti jälgija näitab tagastust kohaletoimetamisena: tagasi saadetud pakk lõpeb samuti reaga `Delivered`, asukohaga saatja linnas. Kui see linn asub teises riigis kui sinu oma, kuvab Peek "Returned to sender".

## Kes tarnib GlobalPosti pakke sinu riigis

GlobalPost annab Economy ja Standard pakid välismaareisiks üle postivedajale, näiteks USPS-ile. Selle lehed ei nimeta tarnepartnerit riikide kaupa, kuid selle jälgija võib seda teha koos partneri numbriga.

**Mida jälgimine näitab, sõltub teenusest**, mille müüja valis:

| Teenus | Jälgimine | Tollimaksud ja maksud | Aeg, mille GlobalPost müüjale annab |
| --- | --- | --- | --- |
| Economy | sinu riiki, kuni see läbib tolli | sina maksad | 10 kuni 14 tööpäeva |
| Standard | sinu ukseni | sina maksad | 6 kuni 10 tööpäeva |
| Plus, Plus – Duties & Taxes Included | sinu ukseni | müüja maksab | 5 kuni 8 tööpäeva |
| Flat Rate (varem Go) | sinu ukseni | müüja hinnas | 6 kuni 10 tööpäeva |

Ameerika Ühendriikidest jõuab Plus enam kui 30 riiki, nende seas Ühendkuningriiki, Iirimaale, Kanadasse ja Austraaliasse; Flat Rate katab Kanada, Austraalia, Uus-Meremaa, Hongkongi ja Mehhiko. Pole kindel, kumb see on? Küsi müüjalt.

**Ebaõnnestunud tarne ja kättesaamine.** Sinu riigis tarniv ettevõte teeb tarnekatsed ja hoiab üle andmata jäänud pakki: küsi temalt tema numbriga. Vaata [ebaõnnestunud tarne](guide:missed-delivery), [kätte saamata jäänud pakid](guide:uncollected-parcel) ja postide lehti: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Toll.** Economy ja Standard puhul maksad tollimaksud ja maksud sina ("Delivered Duties Unpaid"). Iirimaal ja ülejäänud EL-is kehtib väljastpoolt EL-i veebist ostetud kaupadele alates 1. juulist 2026 €3 tollimaks tooteliigi kohta kuni €150 väärtusega pakkidele ning alates 1. novembrist 2026 €2 liidu käitlustasu tooteliigi kohta väärtusest olenemata. EL-i käibemaksualal tuleb maksta ka impordi käibemaks, kui seda ei küsitud ostul IOSS-i kaudu. Põhja-Iirimaa loetakse kaupade tolli ja käibemaksu osas EL-i territooriumiks, ütleb Euroopa Komisjon. GlobalPosti teenuselehed ei ütle, kuidas €2 tasu kogutakse: küsi müüjalt, kas sinu hind sisaldas seda. Mujal vaata [tollis kinni peetud pakid](guide:customs).

## GlobalPost pakk ei uuene, on kadunud või tagastatud

**Veel mitte midagi.** Kuni GlobalPosti jälgijal ei ole numbri kohta ühtegi rida, kuvab Peek "Waiting for GlobalPost" ja jätkab kontrollimist. Kui GlobalPost ei tunne numbrit ka kahe päeva pärast ja ükski jälgimisteenus seda ei leia, ütleb Peek: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Ainult `Label Created` korral ei pruugi pakk olla veel GlobalPostini jõudnud. Kui mõne päeva pärast midagi ei tule, küsi müüjalt, kas see saadeti ära.

**Päevade kaupa pole uuendust.** GlobalPost ütleb, et rahvusvahelistel saadetistel võivad uuendused aega võtta ning ilm, pühad, streigid ja toll võivad neid edasi lükata. Economy puhul lõpeb jälgimine pärast sinu riigi tolli. Kui veel teel oleval pakil pole neli päeva uut skannimist olnud, märgib Peek selle viimase skannimise päevaga ("No tracking update since Mon 12 Oct") ja märkusega, et pakid on pikkadel lendudel, tollis või nädalavahetusel sageli vaiksed; kolme nädala pärast ilma millegi uueta soovitab märkus selle asemel küsida müüjalt. Märkus lingib GlobalPosti tugilehele ("Get help from GlobalPost") või tarneettevõtte abilehele, niipea kui Peek jälgib pakki seal ja seda lehte tunneb. Pakk, mis näitab endiselt "Label created", ei saa märkust ega linki: Peek ütleb "The sender hasn’t handed it to GlobalPost yet." Vaata [miks jälgimine lakkab uuenemast](guide:tracking-not-updating).

**Pole 30 päeva pärast kohal.** GlobalPost palub sul võtta ühendust müüjaga, kui pakk pole saabunud 30 päeva jooksul saatmiskuupäevast: müüja saab asja uurida ja esitada GlobalPostile nõude 90 päeva jooksul saatmisest. Nõue võtab aega kuni kolm nädalat. Vaata [kadunud pakid](guide:lost-parcel).

**Kohale toimetatud, kuid midagi ei tulnud.** Küsi jälgimises nimetatud tarneettevõttelt, seejärel müüjalt. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kättetoimetamatu või tagastatud.** GlobalPost nimetab tavalised põhjused: vale või puudulik aadress, maksmata tollimaksud või maksud, märkamata jäänud tolliteated, keelatud esemed või pakk, mida ei saa riiki tollida. Siis tegeleb sellega sihtriigi post: enamasti läheb see müüjale tagasi või ootab kohalikus postkontoris. GlobalPost ei saa anda tagastuse kuupäeva ega saa postilt selle jaoks uut jälgimisnumbrit. Selle tingimused välistavad kättetoimetamatud pakid nõuetest, seega küsi müüjalt raha tagasi või uut pakki. Vaata [saatjale tagastatud](guide:returned-to-sender).

## GlobalPost klienditugi ja kontakt

GlobalPosti klienditugi vastab aadressil info@goglobalpost.com ja telefonil (888) 899-1255, esmaspäevast reedeni 6:00 kuni 18:00 Vaikse ookeani aja järgi (Pacific time). Selle [kontaktivorm](https://www.goglobalpost.com/contact-support/) võtab vastu ka saajaid: vali "Recipient" ja anna jälgimisnumber. GlobalPost ütleb, et tema tugimeeskond näeb sama teavet mis jälgimislehel.

Saabumata jäänud paki korral suunab GlobalPost sind esmalt müüja juurde: müüja tellis tarne ja esitab võimaliku nõude. Hiinast China Postiga saadetud pakk ei ole GlobalPosti saadetis, ütleb GlobalPost: küsi saatjalt.

## Jälgi GlobalPost pakki Peekiga

[Peek](/) nimetab GlobalPosti kohe GP-numbri põhjal ("Detected carrier") ja küsib GlobalPosti jälgijalt ainuüksi selle numbriga: postiindeksit ega kontot pole vaja. Toimib ka link GlobalPosti jälgijast. Vanema SDC-numbri puhul vali GlobalPost nupuga "Change". Kui sul on ainult tarneettevõtte number, kleebi see siiski: Peek jälgib enam kui 5 500 vedajat.

Peek kuvab staatuse, iga skannimise koos kohaga, sihtriigi ning tarneettevõtte koos tema numbriga, kui GlobalPost neid nimetab. Ta jätab välja edenemisriba, saatja ja sinu linna ning postiindeksid. GlobalPost ei anna eeldatavat tarnekuupäeva, kaalu ega kättetoimetamise tõendit, nii et Peek ei kuva neist ühtegi. "Open the GlobalPost website" avab numbri GlobalPosti jälgijas.

GlobalPosti kellaaegadel ei ole ajavööndit: Peek loeb iga skannimise selle koha või paki etapi kella järgi ja kuvab selle sinu seadme ajavööndis; lehel peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu tekstiga "Times are in your time zone:" ja selle nimega.

Kui GlobalPost nimetab tarneettevõtte, mida Peek selle nime all tunneb, kuvab pakikaart "Delivery with" selle ettevõttega ja loetleb tema numbri pärast GP-numbrit, ning Peek küsib ka sellelt ettevõttelt. Kuni sellel ettevõttel on ainult paki eelteade ilma oma skannimiseta, näitab kaart selle asemel "Announced to …, not received yet". Numbri puhul, mille juures pole Peeki tuntud ettevõtet, küsib Peek postisaadetise numbri kohta sinu riigi postilt või sellelt ühelt vedajalt, millele numbri kuju viitab. Niipea kui sellel ettevõttel on skannimine, mis on vähemalt sama värske kui GlobalPosti uusim, jälgib Peek pakki seal ja säilitab GlobalPosti ajaloo.

Seni kui pakk on lahti või selle tarnepäeval koos sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja päeval, mil pakk läheb kulleri kätte, alates kell 6:00 kohaliku aja järgi kuni iga 2 minuti järel (iga 5 minuti järel, kui tal tuleb GlobalPosti jälgija avada brauseris), kuni GlobalPosti enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja päeval, mil pakk läheb kulleri kätte, kuni iga 15 minuti järel); muul ajal, ja pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab endiselt "Label created" või "Received by carrier"), kontrollib ta kord tunnis, ja iga 6 tunni järel pärast seitset päeva ilma uudisteta staatuses "Label created". Kui Peek jälgib pakki tarneettevõtte juures, järgib ta selle ettevõtte tempot. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta võib sind teavitada valikutega "Every scan", "Important steps" või "Delivery only". Peek ei saa sinu eest GlobalPosti ega müüjaga ühendust võtta.

## Küsimused GlobalPost jälgimise kohta

### Kas GlobalPost on usaldusväärne ja milline näeb välja GP jälgimisnumber?

Jah: GlobalPost on osa Auctane'ist, saadab üle 220 riiki selliste platvormide kaudu nagu ShipStation ja Stamps.com ning ütleb, et on kohale toimetanud üle 60 miljoni saadetise. Praegustel numbritel on 18 märki — `GP`, neli tähte teenuse jaoks, kümme numbrit ja `US` või `GB` — samas kui vanemad sildid algavad tähtedega `SDC` pluss 15 numbrit.

### Miks minu GlobalPost Economy jälgimine pärast tolli peatus?

GlobalPost Economy puhul lõpeb jälgimine siis, kui pakk jõuab sinu riiki ja läbib tolli, nii et pakk võib siiski kohale jõuda ilma edasiste uuendusteta. Standard, Plus ja Flat Rate sisaldavad uksest ukseni jälgimist; vaata GlobalPosti jälgijast jaotist "Final Mile Tracking By" kohaliku vedaja numbri leidmiseks.

### Kes tarnib GlobalPosti pakke minu riigis?

Kohalik postioperaator või kommertsvedaja sinu sihtriigis. GlobalPosti jälgija võib näidata vedajat ja tema enda jälgimisnumbrit jaotises "Final Mile Tracking By" ning Peek küsib ka sellelt vedajalt, kui ta teda tunneb, või sinu riigi postilt postisaadetise numbri kohta.

### Kui kaua GlobalPosti tarne aega võtab?

GlobalPost nimetab lähedalasuvatesse riikidesse 5 kuni 6 päeva ja kaugemale kuni 20 päeva; müüjatele nimetab ta 10 kuni 14 tööpäeva Economy, 6 kuni 10 Standardi ja Flat Rate'i ning 5 kuni 8 Plusi jaoks (tollimaksud ja maksud hinnas) alates hetkest, mil saatmiskeskus pakki töötleb.

### Kuidas ma GlobalPostiga ühendust võtan või kadunud pakist teatan?

Kirjuta aadressile `info@goglobalpost.com`, helista `(888) 899-1255` (esmaspäevast reedeni 6:00–18:00 Pacific time) või kasuta valikut "Recipient" lehel [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Kui sinu pakk pole saabunud 30 päeva jooksul saatmisest, palub GlobalPost saajatel võtta esmalt ühendust müüjaga, kuna nõude esitab 90 päeva jooksul müüja.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, kuidas see toimib, jälgimine, viivitused, tarneajad, tagastused, nõuded, kättetoimetamatute pakkide puhul nõudeid ei rahuldata
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – teenuste võrdlus: jälgimine, tollimaksud, tarneajad
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-post, telefon, lahtiolekuajad, vorm, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – riigid, kohale toimetatud saadetised
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – jälgija
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – saatmiskeskused, tarneaeg hinnanguna
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tollimaks tooteliigi kohta kuni €150, €2 liidu käitlustasu, kuupäevad
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 tooteliigi kohta väärtusest olenemata
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – numbrikujud, sõnastused, tarnepartner, tagastused, kellad
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS-i numbrikuju, üleandmine tarneettevõttele
:::
