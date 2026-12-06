---
title: Xinghe Freight jälgimine: GZXH…YQ numbrid ja skaneeringud
description: Jälgi Guangzhoust saadetud Xinghe Freight (星和货运) GZXH…YQ pakki: miks see kasutab GZYL-i jälgijat, ette ajastatud „Delivered“ sammud, EL-i tasud ja kontakt.
slug: xinghe-freight-tracking
published: 2026-11-28
updated: 2026-11-28
---

Jälgi Xinghe Freighti (星和货运, 广州星和货运代理有限公司, asutatud Guangzhous 2014. aastal) pakki, kleepides selle 16-märgilise numbri `GZXH` + 10 numbrit + `YQ` ülalolevasse kasti. Xinghe Freighti veebileht suunab jälgimispäringud GZYL-i krüpteerimata HTTP jälgijasse, kus sammud — sealhulgas `Delivered` — võivad olla ette ajastatud, mitte päriselt skaneeritud; Peek loeb seda jälgijat sinu eest, eristab prognoositud sammud päris skaneeringutest ja kasutab vajadusel jälgimisteenuseid.

## Xinghe Freighti jälgimisnumber: kuidas see välja näeb

Numbrid, mida Peek tunneb Xinghe Freighti omadena, on GZXH, kümme numbrit ja YQ — kokku 16 märki. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `GZXH4829105736YQ` | GZXH, kümme numbrit ja YQ: Xinghe Freighti kuju. Peek määrab Xinghe Freighti kohe. |
| `GZXH4829105736Y` | Sama ilma viimase Q-ta, nagu seda sageli sisestatakse: Peek määrab Xinghe Freighti ja lisab päringuks Q tagasi. |
| `GZXH482910573YQ` | Ainult üheksa numbrit: ei vasta Xinghe kujule. Peek määrab siiski Xinghe Freighti, kuid ütleb esimesel päringul, et see vedaja selliseid numbreid ei väljasta: kontrolli, kas mõni number jäi puudu. |
| `YL4829105736YQ` | YL, kümme numbrit ja YQ: [GZYL-i](carrier:gzyl) saatelehtede kuju. Sama jälgija, teine ekspediitor. |
| `JXCAA4829105736YQ` | Lõpeb samuti tähtedega YQ nagu paljude Hiina ekspediitorite numbrid, kuid algab tähtedega JXC: [Juxi Expressi](carrier:juxi-express) number. |

Tühikud, sidekriipsud ja väiketähed ei loe, kui kleebid numbri Peeki.

**Kust seda leida.** Müüja vormistab paki Xinghes ja edastab numbri sulle. Kui sa ei leia seda, vaata juhist [kuidas jälgimisnumbrit leida (inglise keeles)](guide:find-tracking-number).

## Xinghe Freighti jälgimisstaatuste selgitus

Xinghe jälgimine töötab GZYL-i jälgijas, seega ilmuvad sammud GZYL-i sõnastuses: inglise keeles koos kirjavigadega. Peek loeb neid GZYL-i sammude loendi järgi. Järjekorras, milles pakk neid läbib:

| Jälgija ütleb | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Order information received` | Müüja saatis tellimuse andmed. Pakki pole veel kellegi käes. | „Label created“ |
| `Arrive at the cross border receiving point` | Pakk on ekspediitori käes: esimene skaneering tema juures. | „Received by carrier“ |
| `Goods leave the operation center` | Pakk lahkus töötluskeskusest. | „In transit“ |
| `Arrive at the international airport` | Lennujaamas, ootab oma lendu. | „In transit“ |
| `Departing from the airport` | Lend on väljunud. | „In transit“ |
| `Item arrives at destination airport` | Maandunud sinu riigis. | „In transit“ |
| `local carrier Agent Import customs clearance` | Agent sinu riigis teeb pakile imporditollivormistust. | „At customs“ |
| `The import customs keep it for inspection` | Sinu riigi toll kontrollib pakki. | „At customs“ |
| `Customs clearance completed` | Tollist läbi ja uuesti teel. | „In transit“ |
| `Internationaliy Package received at processing center` | Sinu riigi töötluskeskus võttis tollitud paki vastu. See ei ole uus pealekorje. | „In transit“ |
| `Leave the email processing center` | Pakk lahkus sellest töötluskeskusest. | „In transit“ |
| `Arrival sorting, distribution center` | Sinu riigi jaotuskeskuses, linna nimega sõnade järel. | „In transit“ |
| `Leaving the sorting center` | Lahkub sorteerimiskeskusest, linna nimega. | „In transit“ |
| `Package is on the way` | Liigub sinu riigis edasi, koos linna nimega. See ei tähenda, et pakk on kulleriga kättetoimetamisel. | „In transit“ |
| `Delivered` | Kättetoimetamine, koos linnaga. See võib olla plaan, mitte skaneering: vt allpool. | „Delivered“ koos märkusega, kui Peek seda just tagasi ei hoia (allpool) |

**Läbi Hongkongi.** Pakil võib ilmuda ka `香港处理中心已收寄【Hong Kong】`: postivastuvõtt Hongkongi töötluskeskuses, mida jälgija vahendab hiina keeles koos linnaga sulgudes. Peek näitab seda rida kirjutatud kujul staatuse „Received by carrier“ all.

**Hiinakeelne rida.** Tellimusel, millel pole veel ühtegi skaneeringut, võib jälgija leht näidata `货物电子信息已经收到`, mis tähendab, et kauba elektrooniline teave on kätte saadud. Selle rea kirjutab platvorm ise. Müüja lõi tellimuse, kuid keegi pole pakki skaneerinud. Peek näitab seda rida hiina keeles staatuse „Label created“ all.

**Kellaajad.** Peek loeb iga jälgija kellaaega Pekingi ajana, sealhulgas sinu riigis tehtud samme, ja näitab seda sinu seadme ajavööndis. Talvel on 20:00 Pekingis kell 13:00 Pariisis või Berliinis, 12:00 Londonis ja 7:00 New Yorgis.

**Ette kirjutatud sammud.** Sellel jälgimisplatvormil saavad ekspediitorid kirjutada ette kogu paki ajajoone alates pealekorjest kuni viimase sammuni sinu riigis, ja jälgija kuvab iga sammu siis, kui selle aeg kätte jõuab. Selline samm on plaan, mitte skaneering. GZYL-i jälgijas lõpeb plaan seejärel reaga `Delivered`, mille platvorm lisab näidataval päeval õhtuse partiina: dateeritud plaani viimasele sammule järgnevale päevale Pekingi tööajal, olenemata sinu riigist. Peek hoiab need sammud tagasi (vt allpool), kuid jälgimisteenuse koopia võib neid siiski näidata, nii et sealsed sõnad `Delivered` ei tõesta, et pakk kohale jõudis.

## Kes toimetab Xinghe Freighti pakke kätte

Peek ei tea, kes toimetab Xinghe pakke sinu riigis kätte. Sealsete sammude tekst ei nimeta ühtegi ettevõtet ja sama kehtib Xinghe veebilehe kohta. Ainus kohaletoimetav ettevõte, kellele Peek saab Xinghe paki üle anda, on [Swiss Post](carrier:swiss-post) Šveitsis ja Liechtensteinis, kui Xinghe kirje seda nimetab.

Xinghe enda veebileht ei ütle midagi veebiostlejate pakkide kohta: pole tarneaegu, kättetoimetamiskatseid ega väljastuspunkte. Need on kättetoimetava ettevõtte reeglid. Küsi müüjalt, milline ettevõte sinu tellimuse kätte toimetab, ja küsi selle jälgimisnumbrit.

**Tollimaksud EL-is.** Alates 1. juulist 2026 maksavad väljastpoolt EL-i veebist ostetud kaubad kuni €150 väärtusega pakkides €3 tollimaksu tooteliigi kohta. Alates 1. novembrist 2026 lisandub väärtusest olenemata ka €2 suurune EL-i käitlemistasu (Union handling fee) tooteliigi kohta. Üks toode tähendab siin pakis olevaid kaupu, millel on sama tariifiklassifikatsioon ja kirjeldus ning päritolu, kui seda tuleb deklareerida, olenemata kogusest. Mida ja kuidas maksad Ühendkuningriigis, Iirimaal, USA-s, Kanadas ja Austraalias, loe juhendist [tolli kinni jäänud pakid (inglise keeles)](guide:customs).

## Xinghe Freighti pakk ei saabu või jälgimine seisab

**Ainult `Order information received` või `货物电子信息已经收到`.** Müüja lõi tellimuse, kuid keegi pole pakki skaneerinud. Kui mõne päeva järel midagi ei järgne, küsi müüjalt, kas see saadeti päriselt teele.

**„Waiting for Xinghe Freight“.** Peekil pole sinu numbri kohta veel ühtegi sammu: GZYL-i jälgija ei tunne seda või sisaldab ainult ette kirjutatud sammude plaani, mis võib lõppeda reaga `Delivered`, ja ka Peeki küsitletud jälgimisteenustel pole midagi. Peek jätkab kontrollimist. Tundmatu numbri puhul näitab GZYL-i jälgija ühte tulemust, kus number on viitena ja kõik teised väljad tühjad. Peek käsitleb seda vastusena „ei leitud“: see näitab „Waiting for Xinghe Freight“ ja kahe päeva pärast „Check the tracking number“. Ette kirjutatud plaan läheb kirja nii, et tellimus on Xinghel olemas, mistõttu jääb kuvatuks „Waiting for Xinghe Freight“ ilma numbri kontrollimise palveta. Võrdle numbrit müüja sõnumiga.

**Tollis kinni.** Kui sinult küsitakse imporditasusid, vaata [tolli kinni jäänud pakid (inglise keeles)](guide:customs). Kui pakk seisab seal päevi, anna müüjale teada.

**Jälgija või jälgimisteenus näitab rohkem kui Peek.** Lisasammud, sealhulgas `Delivered`, võivad olla plaan, mida Peek tagasi hoiab, mitte skaneeringud. Lähtu poe antud tarneprognoosist ja küsi müüjalt, kui see on möödunud. Lähemalt juhenditest [miks jälgimine ei uuene (inglise keeles)](guide:tracking-not-updating) ja [Hiinast tuleva paki jälgimine (inglise keeles)](guide:tracking-from-china).

**`Delivered`, kuid midagi ei tulnud.** See samm võib olla osa ette kirjutatud ajajoonest. Kui pakki ei toimeta kätte Swiss Post, märgib Peek selle „Delivered“ all ära: „Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight.“ Anna müüjale teada, et pakk pole saabunud, ning küsi, milline ettevõte seda kätte toimetab ja mis on selle number. Lähemalt juhendist [kohale toimetatud, kuid kätte saamata (inglise keeles)](guide:delivered-not-received).

**Kadunud või tagastatud.** Müüja vormistas paki Xinghes, seega küsi tagasimakset või uut pakki müüjalt või turuplatsilt. Vaata [kadunud pakid (inglise keeles)](guide:lost-parcel) ja [tagastatud saatjale (inglise keeles)](guide:returned-to-sender).

## Xinghe Freighti kontaktnumber ja klienditeenindus

Xinghe veebileht xinghe-express.cn, nagu loeti 6. novembril 2026, on ainult hiina keeles ja loetleb:

- **Infoliin**: 19924483103, mis on lehe väitel avatud ööpäev läbi, iga päev (+86 199 2448 3103 välismaalt).
- **E-post**: 3975605292@qq.com, äripäringuteks ja hinnapakkumisteks.
- **Aadress**: Guangzhou, Guangdongi provints, ilma tänavata. Täisaadressi saamiseks palub leht kõigepealt ühendust võtta.

Lehel pole midagi välismaal asuvatele saajatele: selle kontaktivorm avab vaid e-kirja samale aadressile. Xinghe klient on müüja, seega küsi oma tellimuse kohta esmalt müüjalt ja kui müüja ei vasta, siis turuplatsilt.

## Jälgi Xinghe Freighti pakki Peekiga

[Peek](/) määrab GZXH…YQ numbri puhul Xinghe Freighti kohe koos märkega „Detected carrier“. Kui müüja andis sulle teise kujuga numbri, kleebi see ikkagi: Peek jälgib enam kui 5 500 vedajat. Numbri käsitsi Xinghe alla panemiseks vajuta „Change“ ja otsi Xinghe Freight (ka 星和货运 kirjutamine leiab selle) või kasuta juba lisatud pakil valikut „Change carrier“.

Peek pärib GZYL-i jälgijast, nagu teeb ka Xinghe enda jälgimiskast. See näitab staatust, iga sammu koos selle kohaga ja sihtriiki, kui kirje selle annab. Kellaaegu loetakse Pekingi ajana ja näidatakse sinu seadme ajavööndis. Peek jätab välja nimed, aadressi, postiindeksid, kaalu, makseandmed, allkirja ja kättetoimetamistõendi, mida kirje võib sisaldada, ega näita oodatavat tarnepäeva: jälgija seda ei anna.

Kui jälgija ei tunne sinu numbrit, pärib Peek selle asemel jälgimisteenustest ja näitab nende koopiat sammudest, mis võib olla kõik, mis Peekil Xinghe numbri kohta on. Kuni kummalgi pole selle kohta ühtegi sammu, näitab pakk „Waiting for Xinghe Freight“ ja kahe päeva pärast „Check the tracking number“.

Peek hoiab tagasi iga sammu, mis on kirjutatud enam kui 12 tundi enne selle näidatud kellaaega, iga sammu, mis on kirjutatud samal sekundil kui enam kui pool tundi enne oma aega kirjutatud samm (välja arvatud tellimuse registreerimine), ning iga sammu, mille kuupäev on Pekingi aja järgi pärast kontrolli hetke. Ette kirjutatud sammudega kirjes hoiab see tagasi ka rea `Delivered`, isegi kui see kirjutati samal päeval. See lähtub alles jäetud sammudest, mitte kirje koondstaatusest, ning jätab kõrvale ka jälgimisteenuste koopiad nendest sammudest, mida see ette kirjutatuna tagasi hoiab, sealhulgas `Delivered`, isegi kui see jätab teised sammud alles. Kui aga jälgijal pole sinu numbri kohta kirjet või seda ei saa kätte, ei suuda Peek eristada jälgimisteenuse koopias olevat planeeritud sammu päris skaneeringust. Kui Peek hoiab ette kirjutatud samme tagasi, algab jälgimisajalugu kuni paki kättetoimetamise või tagastamiseni ühe reaga: „Xinghe Freight’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ Selle järel olev „Show them“ kuvab need sammud hallina, uuemad eespool, igaühel jälgija antud päev („Predicted for Mon 12 Oct“, kuni päev on ees, ja „Written in advance for Mon 12 Oct“, kui see on möödas). Kui mõni neist on kohaletoimetamine, mille aeg on käes, ja ükski skaneering ei ütle, et pakk on kohale toimetatud või tagastatud, lisab Peek staatuse alla: „Xinghe Freight shows estimates rather than real scans. If you have any questions, contact the seller or Xinghe Freight.“ Selline samm ei lähe kunagi arvesse skaneeringuna: see ei muuda staatust ega saada teavitust.

Peale Swiss Posti ei anna Peek Xinghe pakki üle kohaletoimetavale ettevõttele: kui müüja annab sulle selle ettevõtte numbri, lisa see eraldi pakina. Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel; muidu ja pärast paki vaikseks jäämist kord tunnis ning pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib teavitada igast skaneeringust, ainult olulistest sammudest või ainult kättetoimetamisest: „Important steps“ katab kaks tollisammu ja `Delivered`, mitte lende ega sorteerimist. Peek ei saa sinu eest Xinghe Freighti, GZYL-i ega müüjaga ühendust võtta.

## Küsimused Xinghe Freighti jälgimise kohta

### Mis on Xinghe Freight (星和货运)?

广州星和货运代理有限公司 (Guangzhou Xinghe Freight Forwarding), 2014. aastal Guangzhous asutatud logistikaekspediitor, mis tegeleb mere-, õhu- ja maismaaveo, laevaagendi teenuste ja tollidokumentidega. Selle pakinumbritel on 16 märki: `GZXH`, kümme numbrit ja `YQ`.

### Miks näitab minu Xinghe Freighti pakk GZYL-i jälgimist?

Xinghe jälgimiskast suunab päringud otse GZYL-i jälgijasse, mistõttu sammude sõnastus ühtib GZYL-i omaga; Peek hoiab paki Xinghe Freighti all ja loeb seda jälgijat sinu eest.

### Kes toimetab Xinghe Freighti pakke minu riigis kätte?

Ei Xinghe veebileht ega jälgija nimeta kohalikku tarnepartnerit (Peek saab selle üle anda ainult Swiss Postile Šveitsis ja Liechtensteinis, kui Xinghe kirje seda nimetab). Küsi müüjalt, milline kohalik vedaja sinu paki kätte toimetab, ja selle jälgimisnumbrit.

### Miks näitab Peek minu GZXH-numbri kohta vähem samme või mitte midagi?

Kas jälgijal pole veel kirjet või sisaldab see ette kirjutatud samme — sealhulgas ajastatud `Delivered` — mida Peek hoiab tagasi „Show them“ all, mitte ei loe skaneeringuteks. Võrdle numbrit müüja e-kirjaga ja küsi müüjalt, kui mõne päeva järel midagi ei uuene.

### Kuidas võtta ühendust Xinghe Freightiga?

Küsi kõigepealt müüjalt või turuplatsilt, sest saadetise broneeris müüja. Xinghe hiinakeelne leht (xinghe-express.cn) loetleb ööpäevaringse infoliini 19924483103 (+86 199 2448 3103 välismaalt) ja äri-e-posti 3975605292@qq.com, ilma eraldi kanalita välismaistele saajatele.

:::sources
- [Xinghe Freight: 广州星和货运代理有限公司 (home page)](http://xinghe-express.cn/) – ettevõtte nimi, ekspedeerimisteenused, jälgimiskast mis avab GZYL-i jälgija, infoliin ja e-post
- [Xinghe Freight: 关于我们 (about)](http://xinghe-express.cn/about.html) – asutatud 2014, mere-, õhu- ja maismaavedu, laevaagendi teenus, tollideklaratsioon
- [Xinghe Freight: 产品服务 (services)](http://xinghe-express.cn/services.html) – pakutavad teenused, mitte midagi veebiostlejate pakkide kohta
- [Xinghe Freight: 联系我们 (contact)](http://xinghe-express.cn/contact.html) – ööpäevaringne infoliin, e-post äripäringuteks ja pakkumisteks, aadressiks ainult Guangzhou, enne külastamist ühendust võtta, e-kirja avav kontaktivorm
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tollimaks tooteliigi kohta kuni €150 pakkidele alates 1. juulist 2026, €2 EL-i käitlemistasu alates 1. novembrist 2026
- [European Commission: Guidance on the €3 customs duty and the Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – käitlemistasu toote kohta väärtusest olenemata, mis on toode
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimed, GZXH…YQ numbrikuju, Xinghe lugemine GZYL-i jälgijast, sammude sõnastused ja staatused, Hongkongi vastuvõtt, hiinakeelne rida, Pekingi kell, ette kirjutatud ajajooned, jälgimisteenused varuvariandina, jälgija vastus tundmatule numbrile, üleandmine Swiss Postile, mida Peek näitab, tagasi hoiab ja välja jätab
:::
