---
title: Meiteshun jälgimine: AMTS numbrid, skännid ja kontakt
description: Jälgi Meiteshun Logisticsi (MTSCN / 美特顺) pakki Shenzhenist: AMTS…FS numbrid, ette kirjutatud sammud, kohalik kättetoimetamine ja kontakt.
slug: meiteshun-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) on piiriülene ekspedeerija Hiinas Shenzhenis, kelle saatelehed koosnevad tähisest `AMTS`, üheksast numbrist ja lõpust `FS`. Kleebi oma `AMTS…FS` number ülalolevasse kasti, et jälgida tellimust ja filtreerida välja ette kirjutatud sammud: Meiteshuni jälgimine kirjutab paki kogu ajajoone — sealhulgas `Delivered` — juba tellimuse loomisel, nii et `Delivered`-rida selle lehel ei tõenda iseenesest, et sinu pakk on kohale jõudnud.

## Meiteshuni jälgimisnumber: milline see välja näeb

Meiteshuni saatelehed on AMTS, üheksa numbrit ja FS. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `AMTS000000017FS` | AMTS, üheksa numbrit ja FS: Meiteshuni saateleht. |
| `AMTS00000001FS` | Ainult kaheksa numbrit: ei vasta Meiteshuni kujule. Kontrolli, kas mõni number puudub. |
| `RR482910576CN` | Kaks tähte, üheksa numbrit ja CN: [China Post](carrier:china-post) number, mitte Meiteshuni oma. |

Väiketähed ja tühikud ei loe, kui kleebid numbri Peeki.

**Kust seda leida.** Müüja broneerib paki Meiteshunis ja annab numbri edasi. Kui sa seda ei leia, vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number).

**Poe viitenumber.** Meiteshuni jälgimine leiab tellimuse ka müüja enda viite järgi, sisestatuna täpselt nii, nagu see anti koos sidekriipsudega, ning näitab seejärel AMTS-numbrit.

**Link numbritega nime asemel.** Meiteshuni jälgimine töötab paljal serveri numbriaadressil tavalise HTTP kaudu, mitte veebidomeenil. Sellele viival lingil on veebisaidi nime asemel see numbriaadress ning selles on `trackIndex.htm`, `documentCode=` ja sinu number või viide: võid selle kleepida Peeki sellisena, nagu see on.

## Meiteshuni jälgimisstaatuste selgitus

Iga Meiteshuni tellimus järgib sama stsenaariumi ja enamik selle samme on ette kirjutatud (allpool). Sõnastused stsenaariumi järjekorras koos sellega, mida Peek näitab seni, kuni vastav rida on uusim:

| Meiteshun ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Esimene samm: Meiteshuni pealekorje Shenzhenis. | „Received by carrier“ |
| `item inbound in sorting center` | Sorteerimiskeskuses, kohaga `ShenZhen`. | „In transit“ |
| `item outbound in sorting center` | Lahkub sellest sorteerimiskeskusest. | „In transit“ |
| `Arriving at the terminal` | Lennujaama terminalis, kohaga `Hong Kong`. | „In transit“ |
| `Leaving the terminal, the airline will take off` | Lend väljub Hongkongist. | „In transit“ |
| `Arriving at the destination country` | Maandunud sinu riigis, mida näidatakse kahetähelise koodiga (`US` Ameerika Ühendriikide puhul). | „In transit“ |
| `Customs clearanceisin progress` | Imporditoll sinu riigis. Puuduvad tühikud on Meiteshuni omad. | „At customs“ |
| `Customs clearance completed` | Tollist läbi ja uuesti teel. | „In transit“ |
| `Arriving at the mail processing center` | Töötlemiskeskuses sinu riigis. | „In transit“ |
| `Arrive at the sorting and distribution center` | Sinu lähedal asuvas sorteerimiskeskuses koos sinu linna või piirkonnaga. | „In transit“ |
| `package is on the way` | Samm enne kohaletoimetamist. See ei tähenda, et pakk oleks kulleriga teel. | „In transit“ |
| `Delivered` | Stsenaariumi viimane samm (allpool). | „Delivered“, kui Peek sammu tagasi ei hoia (allpool) |

Tellimusele, millel veel samme pole, kirjutab platvorm üksi `货物电子信息已经收到`: „kauba elektrooniline teave on kätte saadud“. Müüja on tellimuse loonud, kuid keegi pole pakki skänninud; Peek näitab rida hiina keeles staatuse „Label created“ all.

Sammu kohanimi on alguses enne koma ja sinu riigi sammud lisavad sõnastuse järele sinu linna või piirkonna ja sihtnumbri. Iga kellaaeg on Pekingi aja järgi, ka sinu riigi sammude puhul: kell 21.00 Meiteshuni jälgimisel on pärastlõuna Londonis ja hommik New Yorgis.

**Ette kirjutatud sammud.** Meiteshun peab oma jälgimist enda jälgimislehel Hualei (华磊) ekspedeerijaplatvormil, mida kasutavad ka teised Hiina ekspedeerijad, näiteks [Pengyou](carrier:pengyou). Meiteshuni puhul kirjutatakse kõik tellimuse sammud selle loomisel, igaüks talle kavandatud kellaajaga, pealekorjest kuni `Delivered`-ni. See on prognoos, mitte sinu paki skännid: need näitavad, kus pakk pidi teatud kuupäeval olema. Jälgimisteenused, mis kopeerivad Meiteshuni kirjet, näitavad samu samme.

## Kes toimetab Meiteshuni pakid kohale

Meiteshuni sammud sinu riigis ei nimeta seal kohaletoimetavat ettevõtet. Teenuse nimi selle kirjetes on MTS全球小包, MTS global small parcel. Meiteshuni jälgimislehel võib number veeru 渠道转单号 (üleandmisnumber) või 跟踪号码 (jälgimisnumber) all, kui see pole sinu AMTS-number, kuuluda kohaletoimetavale ettevõttele: lisa see Peeki eraldi pakina.

Peek ei leidnud Meiteshunilt tarneaegu ega reegleid tarnekatsete, väljastuspunktide või hoiuaja kohta. Küsi müüjalt, milline ettevõte sinu tellimuse kohale toimetab, ja palu selle numbrit: loevad selle ettevõtte jälgimine ja reeglid. Kui sult küsitakse imporditasusid — mis EL-is hõlmavad nüüd €2 käitlustasu tooteliigi kohta olenemata paki väärtusest (kehtib alates 1. novembrist 2026) — vaata [tollis kinni peetud pakid](guide:customs).

## Meiteshuni pakk ei saabu või jälgimine seisab

**„Delivered“, kuid midagi ei tulnud.** See samm võib olla stsenaariumi prognoos, mitte tegelik skänn. Anna müüjale teada, et pakk pole saabunud, ja küsi kohaletoimetava ettevõtte numbrit. Rohkem juhendis [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Iga samm õigel ajal, aga pakki pole.** Sammud kirjutati tellimuse loomisel, nii et need näitavad plaani, mitte paki tegelikku asukohta. Lähtu poe antud tarnehinnangust ja küsi müüjalt, kui see möödub.

**Peekis Shenzhenis kinni.** Kui Peek näitab ainult esimesi samme Shenzhenis, samal ajal kui müüja saadetud jälgimislink näitab rohkem, kirjutati Peeki skännidest puuduvad sammud ette või on nende kuupäev hilisem kui Peeki kontroll (allpool). Ette kirjutatud samm ei loe kunagi skännina: see ei muuda staatust ega eeldatavat kuupäeva ega saada teavitust. Kuni pakk pole kohale toimetatud ega tagastatud, alustab Peek jälgimisajalugu lausega „Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ ja näitab tagasi hoitud samme hallina „Show them“ all, igaüht märkega „Predicted for“ ja selle päevaga, kuni päev on ees, ning „Written in advance for“, kui see on möödas. Kui mõni neist on kohaletoimetamine, mille aeg on käes, ja ükski skänn ei ütle, et pakk on kohale toimetatud või tagastatud, lisab Peek staatuse alla: „Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Otsi Meiteshuni jälgimislehelt oma riigis kohaletoimetava ettevõtte nime ja jälgimisnumbrit; kui neid pole, küsi müüjalt. Rohkem juhendites [miks jälgimine lakkab uuenemast](guide:tracking-not-updating) ja [Hiinast tuleva paki jälgimine](guide:tracking-from-china).

**Midagi ei leitud.** Tundmatu numbri puhul näitab Meiteshuni jälgimine numbrit viitena ja jätab kõik ülejäänud väljad tühjaks. Peek loeb selle vastuse mitteleituks: see näitab „Waiting for Meiteshun Logistics“ ja kahe päeva pärast „Check the tracking number“. Kontrolli numbrit müüjaga.

**Kadunud, kahjustatud või tagastatud.** Müüja broneeris paki Meiteshunis, nii et küsi raha tagasi või uut pakki müüjalt või müügiplatvormilt. Vaata [kadunud pakid](guide:lost-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

## Meiteshuni kontaktnumber ja klienditeenindus

Kõige tellimusega seonduva puhul küsi esmalt müüjalt: see broneeris paki Meiteshunis. Kui müüja ei vasta, pöördu müügiplatvormi poole. Kui kumbki ei aita, loetleb 17TRACKi leht Meiteshuni kohta e-posti aadressi szmeiteshun@163.com, veebilehe mtswl.com.cn ja kontori Shenzheni Longgangi linnaosas, kuid mitte telefoninumbrit (loetud 10. novembril 2026): lisa kirja oma AMTS-number ja müüja nimi.

## Jälgi Meiteshuni pakki Peekiga

[Peek](/) tunneb Meiteshuni numbri ära selle kuju järgi: AMTS, üheksa numbrit ja FS, mida ei kasuta ükski teine vedaja tema kataloogis. Kleebitav on ka Meiteshuni jälgimislink, milles on `documentCode=` ja number või müüja viide. 22-märgilise viite puhul, mis algab märkidega `N20` (kuupäev, kellaaeg ja seitse numbrit), küsib Peek otse Meiteshunilt ja valib selle, kui Meiteshun seda tunneb. Ühtki teist müüja viidet Peek kuju järgi ei erista: kleebi see siiski, sest Peek jälgib üle 4500 vedaja, vajuta seejärel „Change“ ja vali Meiteshun Logistics (selle leiab ka otsides 美特顺 või MTSCN), või kasuta juba lisatud pakil „Change carrier“. Seejärel näitab Peek ka tellimuse AMTS-numbrit. Siiski eemaldab Peek sidekriipsud nii trükitult kui lingis, seega otsi sidekriipsudega viidet Meiteshuni enda jälgimislehelt.

Peek loeb Meiteshuni enda jälgimist ja näitab staatust, iga skänni koos kohaga ning sihtriiki. Skännid kuvatakse nii, nagu Meiteshun need kirjutab: `Customs clearanceisin progress` loetakse tolliks ja `package is on the way` teel olevaks, mitte kulleriga teel olevaks. Peek jätab sinu riigi sammudest alles sinu linna ja jätab välja sihtnumbri. Skänniajad loetakse Pekingi aja järgi ja näidatakse sinu seadme ajavööndis. Peek jätab välja nimed, aadressi, kaalu, tasud, allkirja ja kättetoimetamistõendi, mida Meiteshuni kirje võib sisaldada, ega näita eeldatavat tarnepäeva, sest Meiteshun seda ei anna.

Peek hoiab tagasi iga sammu, mis on kirjutatud rohkem kui kaksteist tundi enne sellel olevat aega, ja iga sammu, mille kuupäev on Pekingi aja järgi pärast kontrollimise hetke. Ta lähtub alles jäetud sammudest, mitte kirje koondstaatusest. Kui kogu tellimuse stsenaarium kirjutati loomisel, jätab Peek alles ainult enne seda hetke või kuni kuus tundi pärast seda dateeritud sammud, nii et tollal kirjutatud `Delivered` jääb tagasi hoituks. Kui Peek peab lugema lehte `trackIndex.htm`, sest jälgimispäring ei anna numbrile samme, hoiab ta seal tagasi iga `Delivered`-rea: see leht ei näita, millal samm kirjutati. Tellimusel, mille kõik sammud on tagasi hoitud, pole Peekis veel jälgimisajalugu ja see näitab „Waiting for Meiteshun Logistics“ ilma numbri kontrollimise palveta: Peek loeb ette kirjutatud sammud märgiks, et tellimus on Meiteshunil olemas, samamoodi nagu veel skännimata saadetise puhul, ning küsib Meiteshuni jälgimiselt edasi. Olenemata sellest, kas Peek hoiab tagasi osa samme või kõik, jätab ta kõrvale ka jälgimisteenuste tehtud koopiad neist sammudest.

Peek jälgib pakki Meiteshuni jälgimislehel. Meiteshuni kirjed ei nimeta kunagi välismaal kohaletoimetavat vedajat, nii et Peek üleandmist ei tee: lisa müüjalt saadud kohaletoimetava vedaja number eraldi pakina.

Kui pakk on sul avatud või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel päeval, mil pakk läheb kulleriga tarnele (alates kella 6-st kohaliku aja järgi või, kui vedaja annab ajavahemiku, pool tundi enne selle algust), seni kuni Meiteshuni enda jälgimine vastab — kuigi ükski tuntud Meiteshuni samm seda staatust ei anna. Muul ajal kontrollib ta iga tund. Jälgimisteenuste kaudu kontrollitakse iga tund, vaikse päeva järel iga 3 tunni tagant ja tarnepäeval samal tingimusel kuni iga 15 minuti järel. Kahe uudisteta päeva järel (või 12 tunni järel, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib ta iga tund, milleni loomisel kirjutatud stsenaariumiga tellimus kiiresti jõuab, ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta võib teavitada sind igast skännist, ainult tähtsatest sammudest või „Delivery only“ režiimis ega saa sinu eest Meiteshuni või müüjaga ühendust võtta.

## Küsimused Meiteshuni jälgimise kohta

### Mis on Meiteshun Logistics (MTSCN / 美特顺)?

See on 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), ekspedeerimisettevõte Shenzhenis Hiinas. Selle saatelehenumbrid on `AMTS`, üheksa numbrit ja `FS`, ning kirjetes on teenuse nimeks MTS全球小包.

### Kas AMTS…FS jälgimisnumber pärineb China Postilt?

Ei. `AMTS`, üheksa numbrit ja `FS` on Meiteshuni vorming (kaheksa numbrit tähendab puuduvat numbrit). China Posti rahvusvahelised numbrid koosnevad kahest tähest, üheksast numbrist ja lõpust `CN`.

### Miks Meiteshun näitab „Delivered“, kui mu pakk pole kohale jõudnud?

Meiteshuni Hualei jälgimine kirjutab kogu kavandatud ajajoone — sealhulgas kohaletoimetamise — tellimuse loomisel. Peek hoiab need ennustatud sammud tagasi, et need ei annaks valeteateid; teata müüjale, et pakk pole saabunud, ja küsi kohaliku vedaja numbrit.

### Kes toimetab Meiteshuni (MTSCN) pakke minu riigis kohale?

Meiteshuni sammud ei nimeta kunagi kohalikku tarneettevõtet. Vaata Meiteshuni jälgimislehel veergudest 渠道转单号 (üleandmisnumber) või 跟踪号码, kas seal on teine jälgimisnumber, või küsi müüjalt, milline ettevõte kohalikku tarnet teeb, ja lisa see number Peeki.

### Kuidas ma saan Meiteshun Logisticsiga kadunud paki asjus ühendust võtta?

Alusta müüjast (või müügiplatvormist), sest saadetise broneeris müüja. Kui kumbki ei vasta, nimetab 17TRACK aadressi szmeiteshun@163.com ja veebilehte mtswl.com.cn (Shenzhen Longgangi kontor, telefoninumbrit pole); lisa oma `AMTS`-number ja müüja nimi.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – Meiteshuni e-posti aadress, veebileht ja Shenzheni kontor, telefon puudub
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 liidu käitlustasu alates 1. novembrist 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 kaugmüügis müüdud tooteliigi kohta olenemata väärtusest, arvestatuna deklaratsioonirea kohta (üks tooteliigi kohta) samamoodi nagu €3 tollimaks
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ettevõtte nimi, Hualei platvorm, AMTS-numbri kuju, jälgimine ja selle lingid, otsing viite järgi, stsenaarium ja sõnastused, kohanimed ja Pekingi aeg, ette kirjutatud sammud, vastus tundmatu numbri korral, platvormi hiinakeelne rida, teenuse nimi, kohaletoimetava ettevõtte puudumine sammudes, jälgimislehe üleandmis- ja jälgimisnumbri veerud, mida Peek näitab, tagasi hoiab ja välja jätab
:::
