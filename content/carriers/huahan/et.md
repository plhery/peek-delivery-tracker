---
title: HuaHan Logistics paki jälgimine: HHW…YQ numbrid ja tarne
description: Jälgi HuaHan Logisticsi (华翰物流) pakki Hiinast: HHW…YQ numbri kuju, skaneeringute tähendus, kohalik vedaja, EL-i tollimaksud ja klienditugi.
slug: huahan-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

HuaHan Logistics (华翰物流, ka HuaHan Express või 华翰速递) on Hiina vedaja, mis lennutab pakid Hiinast välja ja annab need sihtriigis üle kohalikule vedajale, kes need kohale toimetab. Kui pood saatis sinu tellimuse HuaHaniga, otsi numbrit, mis algab tähtedega `HHW` ja lõpeb tähtedega `YQ`, ning kleebi see ülalolevasse lahtrisse. HuaHani enda jälgimissüsteem asub tema veebilehel `hh-exp.cn` ja võib nimetada sinu piirkonnas kohale toimetava vedaja koos tolle vedaja numbriga sinu paki jaoks.

## HuaHani jälgimisnumber: kuidas see välja näeb

Peek tunneb HuaHani saatelehti kujul `HHW`, kaks tähte, kümme numbrit ja `YQ` — kokku 17 märki. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `HHWCN4829105736YQ` | `HHW`, kaks tähte, kümme numbrit ja `YQ`: HuaHani saateleht. |
| `HHWCN482910573YQ` | Ainult üheksa numbrit: ei ole HuaHani kuju. Kontrolli, kas üks number on puudu. |
| `WNBAA4829105736YQ` | Lõpeb samuti tähtedega `YQ`, kuid algab tähtedega `WNB`: [WanbExpressi](carrier:wanbexpress) number. |
| `JXCAA4829105736YQ` | Ees `JXC`: [Juxi Expressi](carrier:juxi-express) number. |

Paljude Hiina ekspediitorite saatelehed lõpevad tähtedega `YQ`, igaühel ees oma tähed: `HHW` tähistab HuaHanit ja ükski teine vedaja Peeki kataloogis seda ei kasuta. Tühikud, sidekriipsud ja väiketähed ei loe, kui kleebid numbri Peeki.

**Kust seda leida.** Pood annab numbri saatmise e-kirjas või sinu tellimuse lehel. Kui sa ei leia seda, vaata [kuidas leida jälgimisnumber](guide:find-tracking-number) (inglise keeles).

**Teine number.** HuaHani jälgija võib näidata ka kohaliku vedaja enda numbrit paki jaoks. HuaHan lisab mõnikord allkriipsu järele järelliite, mida vedaja numbril pole: jäta see ära, kui otsid numbrit tolle vedaja veebilehelt.

## HuaHani jälgimisstaatuste selgitus

HuaHani jälgija loetleb iga skaneeringu koos kellaaja, sõnastuse ja kohaga, uuemad eespool. Tema enda skaneeringud on inglise keeles, osal ees hiinakeelne tekst. Siin on need järjekorras, nagu Peeki kood need esitab:

| HuaHan ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Pood saatis HuaHanile paki andmed. HuaHanil pole pakki veel käes. | „Label created“ |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHani keskusel Hiinas on pakk käes: Peeki koodis olevates ajaloos Shenzhenis. | „Received by carrier“ |
| `快件操作完成 Shipment departed from facility` | Töödeldud ja sellest keskusest väljumas. | „In transit“ |
| `Transfer to Origin airport` | Teel lennujaama. | „In transit“ |
| `Export customs clearance completed` | Eksporditoll teel välja on läbitud. Mitte sinu riigi toll. | „In transit“ |
| `Departed from airport of Origin` | Lend on väljunud. | „In transit“ |
| `Import Customs clearance started` | Sihtriigi tollil on pakk käes. | „At customs“ |
| `Arrived at destination airport` | Lend maandus sihtriigis. | „In transit“ |
| `Import Customs clearance completed` | Imporditoll lasi selle läbi. | „In transit“ |
| `Has been given to local carrier` | HuaHan andis paki üle vedajale, kes selle kohale toimetab. Järgnevad tolle vedaja enda read. | „In transit“ |

**Kohaliku vedaja read.** Pärast üleandmist edastab HuaHani jälgija kohaliku vedaja skaneeringud. Peek loeb neid sammu juures oleva HuaHani koodi järgi, kui see on olemas, või sõnastuse järgi. Sõnastused, mida Peeki kood on kohanud ja sellele vedajale omistab:

| Pärast üleandmist | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Kohalikul vedajal on pakk käes. | „In transit“ |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | Kohaliku vedaja laos või sorteerimiskeskuses, või endiselt seal. | „In transit“ |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | Kohaliku vedaja sõlmpunktis Ungaris, seejärel liigub sõlmpunktide vahel. | „In transit“ |
| `In Transit, Picked Up` (millele järgneb DPD saksakeelne `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | DPD jaotuskeskuses: saabumisskaneering seal, mitte pealekorje sinult, seejärel skaneering iga päeva kohta, mil pakk seal ootab. | „In transit“ |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Kulleriringil. | „Out for delivery“ |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Kulleriringil [Sameday](carrier:sameday) sõnadega — kuller Rumeenias ja Bulgaarias. | „Out for delivery“ |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD püüdis pakki kätte toimetada, kuid ei õnnestunud. Pikema rea korral liigub pakk edasi väljastuspunkti. | „Delivery attempted“ |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Pärast seda katset jättis DPD paki sulle väljastuspunkti järeletulemiseks. | „Ready for pickup“ |
| `The parcel has been successfully delivered.` | Kohale toimetatud. | „Delivered“ |

HuaHan liigitab kohaliku vedaja kulleriringi, väljastuspunkti ja kohaletoimetamise skaneeringud oma koodide alla ning Peek näitab neid kui „Out for delivery“, „Ready for pickup“ või „Delivered“, välja arvatud juhul, kui sõnad nimetavad muud sammu: HuaHan paneb ka USPS-i lahkumise jaotuskeskusest oma kulleriringi koodi alla.

**Kaks segadust tekitavat rida.** `We will pick up your parcel from the sender soon.` võib ilmuda üsna alguses, enne kui HuaHan on paki Hiinas üldse kätte saanud: see on kohaliku vedaja teade, et talle anti pakist teada, mitte pealekorje sinult. Peek näitab „Label created“. `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` on selle vedaja märge sinu palutud ümbersuunamise kohta, samuti kirjutatud ajal, mil pakk on veel Hiinas. See ei liiguta midagi ja Peek ei anna sellele eraldi staatust.

**Andmed, mitte skaneeringud.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, mõnikord ilma punktita lõpus, on DHL-i kirje paki andmete kohta viimaseks etapiks, edastatud enne HuaHani kättesaamist Hiinas või pärast sealt lahkumist. Hiinakeelne `货物电子信息已经收到` (kauba elektroonilised andmed saadud) on tellimuse andmed ja võib tulla ka pärast seda, kui pakk on HuaHani käes. Kumbki ei ole liikumine: Peek näitab „Label created“ või hoiab alles pakil juba olnud staatuse.

**Üks skaneering, kaks rida.** HuaHani jälgija võib loetleda sama kohaliku vedaja skaneeringu samal kellaajal kaks korda: selle vedaja sõnadega koos kohaga ja ilma kohata HuaHani üldsõnalises vormis, nagu `Delivered, Parcel was delivered successfully`. Peek hoiab alles kohaga rea.

**Postiga.** HuaHan võib saata paki ka China Posti kaudu. Siis edastab tema jälgija China Posti skaneeringud hiina keeles, osakonnaga `【】` sulgudes, ja hiljem sihtposti skaneeringud nii, nagu China Post need kopeerib. Peek näitab neid hiina keeles, nagu HuaHan need edastab:

| HuaHan edastab | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post sai paki HuaHanilt kätte: siit edasi liigub see postiga. | „In transit“ |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Sorteeritud, saabunud või lahkub Hiinas asuvast China Posti osakonnast, mis on nimetatud sulgudes `【】`. | „In transit“ |
| `送交出口海关` | Üle antud eksporditollile Hiinas. Mitte sinu riigi toll. | „At customs“ |
| `出口海关/放行` | Eksporditoll vabastas selle. | „In transit“ |
| `已交承运商运输` | Üle antud lennufirmale, mis selle välismaale lennutab. | „In transit“ |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Saabunud sihtriiki, selle posti töötluskeskusesse või teel olevasse transiitosakonda. | „In transit“ |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Kinni peetud sinu riigi imporditollis; sulgudes seisab, et ootab esitamist piiri- või julgeolekuasutustele. | „At customs“ |
| `境外进口互换局留存`, `送交境外进口海关` | Hoiul sihtposti vahetusasutuses, seejärel üle antud imporditollile. | „At customs“ |
| `寄达地海关允许进口（无需缴税）` | Imporditoll lasi selle sisse ilma tollimaksuta. | „In transit“ |
| `离开【…】处理中心`, `已到达【…】投递局` | Lahkus `【】` sulgudes nimetatud riigi töötluskeskusest, seejärel saabus kättetoimetamisosakonda. | „In transit“ |

**Läbi Landmark Globali.** Mõne paki puhul edastab HuaHani jälgija [Landmark Globali](carrier:landmark-global) read inglise keeles. Esimesed kaks tulevad enne, kui HuaHanil on pakk Hiinas käes; ülejäänud järgnevad Landmark Globali üleandmisele [bposti](carrier:bpost) võrku, mis toimetab paki kohale:

| HuaHan edastab | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Shipment Data Uploaded` | Landmark Globali kirje saatja andmete kohta. Mitte liikumine. | „Label created“ |
| `Processed` | Landmark Globali töötlus samal minutil selle kirjega. Mitte paki kättesaamine: teade, ja Peek hoiab alles eelmise etapi. | Eelmine etapp |
| `Incoming scan at facility` | Depool on pakk käes pärast üleandmist bposti võrku. | „In transit“ |
| `Outgoing scan at facility` | Lahkus sellest depoost. Kulleriring võib olla veel päevade kaugusel. | „In transit“ |
| `Out for delivery (On the way)` | Kulleriringil. | „Out for delivery“ |
| `Delivery attempt (Delivery not possible)` | Kulleriring, mis ei suutnud pakki kätte toimetada. | „Delivery attempted“ |

HuaHan liigitab `Outgoing scan at facility` oma kulleriringi koodi alla, kuid sõnad nimetavad lahkumist depoost, nii et Peek näitab „In transit“.

## Kes toimetab kohale HuaHani pakid

Pärast rida `Has been given to local carrier` toimetab paki kohale sihtriigi vedaja ning HuaHani jälgija võib seda nimetada ja anda tema numbri.

**Mida näitab Peeki kood.** Üks HuaHani ajalugu näitab kohaletoimetajana Samedayd: tema kulleriringi rida viitab SAMEDAY rakendusele. Peeki kood ootab HuaHanilt ka [USPS-i](carrier:usps) numbreid: kui HuaHan annab USPS-i pika sildivöötkoodi, võtab Peek sellest välja USPS-i enda jälgimisnumbri. Mõne paki viimaseks etapiks on broneeritud [DHL](carrier:dhl): ülal tsiteeritud andmerida on tema kirje saatja andmete kohta. Osa pakke toimetab kohale DPD: tema depooskaneeringud, nagu `In Transit, Scanned By DPD At parcel delivery centre.`, on ülalolevas tabelis. Teiste viimaseks etapiks teatatakse [CTT Express](carrier:ctt-express): HuaHani jälgija edastab tema teate `Pendiente de recepción en CTT Express` („ootab vastuvõttu CTT Expressis“) minutid pärast HuaHani saabumisskaneeringut Hiinas Madridi aja järgi, ja Peek näitab „Label created“. Teised liiguvad läbi [Landmark Globali](carrier:landmark-global): HuaHani jälgija edastab tema read alates saatja andmete kirjest kuni kulleriringini ja pärast Landmark Globali üleandmist toimetab paki kohale bposti võrk (vaata ülal „Läbi Landmark Globali“). Peale nende ei seo kood ühtegi vedajat konkreetse riigiga: Peek lähtub sellest, kelle HuaHan sinu paki puhul nimetab.

**Kättetoimetamiskatsed ja järeletulemine.** Katsed, teatised ning kus ja kui kaua kätte saamata pakk ootab, sõltuvad kohaliku vedaja reeglitest: uue tarne kokkuleppimiseks pöördu tolle vedaja poole tema numbriga. Vaata [ebaõnnestunud kättetoimetamine](guide:missed-delivery) (inglise keeles) ja [välja võtmata pakid](guide:uncollected-parcel) (inglise keeles).

**Toll EL-is.** Väljastpoolt EL-i internetist ostetud kaupadele kehtib alates 1. juulist 2026 kuni €150 väärtusega pakkides €3 tollimaks iga kaubaartikli kohta ja alates 1. novembrist 2026 väärtusest sõltumata €2 liidu käitlustasu artikli kohta. Artikkel on kaubad, millel on sama tariifiklassifikatsioon, kirjeldus ja vajaduse korral päritolu. Peek ei saanud kontrollida, kas HuaHan küsib need müüjalt ette: küsi poelt, kas sinu hind sisaldas neid. Mujal sõltub makstav summa sinu riigist. Vaata [tollis kinni peetud pakid](guide:customs) (inglise keeles).

## HuaHani pakk ei saabu või jälgimine seisab

**Numbrit ei leitud.** Kui HuaHanil pole numbri kohta kirjet, vastab tema jälgija `没有找到记录` („kirjet ei leitud“), ja Peek näitab „Waiting for HuaHan Logistics“ ning jätkab kontrollimist. Kui HuaHan ei tunne numbrit ka kaks päeva hiljem ja keegi teine pole selle kohta vastanud, näitab Peek „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Kontrolli numbrit müüja sõnumiga märk-märgilt: `HHW`, kaks tähte, kümme numbrit, `YQ`. Kui mõne päeva pärast midagi ei ilmu, küsi müüjalt, kas pakk tõesti saadeti teele.

**Seisab real `Shipment information received`.** Pood on saatmise broneerinud, kuid HuaHan ei ole pakki veel skaneerinud. Küsi poelt, millal see üle anti.

**Seisab real `Import Customs clearance started`.** Pakk on sinu riigi tollis. Kui sinult küsitakse imporditasusid, vaata [tollis kinni peetud pakid](guide:customs) (inglise keeles); kui see jääb sinna pikaks ajaks, anna müüjale teada.

**Mitte midagi pärast `Has been given to local carrier`.** Pakk on kohaliku vedaja käes ja tema enda jälgimine võib HuaHani omast ees olla. Otsi tema nimi ja number HuaHani jälgijast või Peeki pakikaardilt, kui Peek seda vedajat tunneb, või küsi müüjalt, milline vedaja kohale toimetab.

**Päevi pole uuendust.** Kui teel oleval pakil pole neli päeva uut skaneeringut olnud, märgistab Peek selle viimase skaneeringu päevaga („No tracking update since Mon 12 Oct“) ja märgib, et pikad lennud, toll ja nädalavahetused jätavad sageli pausid; kolme nädala järel ilma uudisteta soovitab ta küsida müüjalt. Vaata [miks jälgimine enam ei uuene](guide:tracking-not-updating) (inglise keeles) ja [pakkide jälgimine Hiinast](guide:tracking-from-china) (inglise keeles).

**Kohale toimetatud, aga midagi ei tulnud.** Kontrolli, kuhu pakk jäeti, ja küsi naabritelt, seejärel kohalikult vedajalt ja müüjalt. Vaata [kohale toimetatud, aga kätte saamata](guide:delivered-not-received) (inglise keeles).

**Kadunud või tagastatud.** Müüja broneeris paki HuaHanis, nii et raha tagastamist või uut pakki küsi müüjalt või platvormilt. Vaata [kadunud pakid](guide:lost-parcel) (inglise keeles) ja [saatjale tagastatud](guide:returned-to-sender) (inglise keeles).

## HuaHani kontaktnumber ja klienditeenindus

Oma veebilehel ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) annab HuaHan infotelefoni **Hiinas**, `400-015-6080`, ilma avaldatud lahtiolekuaegadeta, ning peakontori Shenzhenis; saajatele mõeldud klienditoe e-posti aadressi ta ei anna. Müüja broneeris paki HuaHanis ja temalt tuleb tellimuse kohta küsida — ning platvormilt, kui müüja ei vasta. Kohaletoimetamise enda kohta küsi kohalikult vedajalt.

## Jälgi HuaHani pakki Peekiga

[Peek](/) määrab `HHW…YQ` numbri põhjal kohe HuaHan Logisticsi („Detected carrier“) ja pärib HuaHani jälgijalt ainult selle täispika numbri alusel: pole vaja kontot, postiindeksit ega telefoninumbrit. Tellimusnumbri puhul küsi müüjalt `HHW…YQ` saatelehte. Kui sul on ainult kohaliku vedaja number, kleebi hoopis see: Peek jälgib üle 5500 vedaja.

Peek näitab staatust, iga skaneeringut selle asukohaga ja HuaHani kirjes olevat sihtriiki. HuaHani jälgija trükib kellaajad ilma ajavööndita. Peek loeb HuaHani enda skaneeringuid nende asukoha või teekonnaetapi kella järgi: Hiinas Pekingi aeg. Kohaliku vedaja skaneeringuid pärast `Has been given to local carrier` loetakse sinu riigi aja järgi, kui riigil on üks ajavöönd. Kõiki kellaaegu näidatakse sinu seadme ajavööndis. HuaHan ei anna eeldatavat tarnekuupäeva ega kaalu, nii et Peek ei näita kumbagi.

Kui HuaHan nimetab kohaliku vedaja, keda Peek tunneb, selle vedaja kujuga numbriga, ütleb pakikaart seda (näiteks „Delivery with USPS“, või „Announced to USPS, not received yet“, kuni tol vedajal on ainult paki eelteade ilma enda skaneeringuta) ja loetleb tolle vedaja numbri HuaHani oma järel. Peek pärib siis ka tollelt vedajalt. Kui HuaHan annab postinumbri (kaks tähte, üheksa numbrit, kaks tähte) ilma Peeki tuntud vedajata, pärib Peek sihtriigi postilt; muu numbri puhul ainsalt vedajalt, millele selle kuju viitab. Kui too vedaja näitab vähemalt sama värsket skaneeringut kui HuaHani viimane, jälgib Peek pakki seal ja hoiab HuaHani ajaloo alles. Kui HuaHan kohaliku vedaja numbrit ei anna, jääb Peek HuaHani jälgija juurde, mis edastab tolle vedaja skaneeringuid edasi.

Kui HuaHani jälgijaga ei saa ühendust, küsib Peek selle asemel jälgimisteenustelt ja näitab nende hoitud ajalugu nende sõnadega.

Kui hoiad paki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel alates kella 6-st kohaliku aja järgi päeval, mil pakk läheb kohaletoimetamisele (iga 5 minuti järel, kui kontroll avab brauseri), kuni HuaHani enda jälgija vastab; muidu kord tunnis. Jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kuni iga 15 minuti järel tarnepäeval samal tingimusel. Kui kohaletoimetamise võtab üle teine vedaja, järgib Peek tolle vedaja tempot. Pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta saab teavitada sind valikutega „Every scan“, „Important steps“ või „Delivery only“. „Important steps“ katab rea `Import Customs clearance started`, China Posti tolliskaneeringud, mida HuaHan edastab hiina keeles postiga saadetud paki puhul (näiteks `送交出口海关` ja `送交境外进口海关`), kulleriringi, väljastuspunkti ja kohaletoimetamise, mitte aga lende ega HuaHani enda eksporditolliskaneeringuid: eksporditoll teel lennujaama, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, on tavapärane samm enne lendu ja Peek näitab seda kui „In transit“. Peek ei saa sinu eest HuaHani ega müüjaga ühendust võtta.

## Küsimused HuaHani jälgimise kohta

### Mis on HuaHan Logistics (华翰物流)?

Hiina vedaja, mida nimetatakse ka HuaHan Expressiks või `华翰速递`, mis saadab pakke välismaale. Peeki koodis olevates ajaloos algavad tema skaneeringud keskusest Shenzhenis, järgivad lendu ja tolli ning lõpevad sihtriigis kohale toimetava kohaliku vedaja skaneeringutega.

### Kus ma saan HuaHani pakki jälgida?

Ülalolevas lahtris või HuaHani enda jälgijas lehel `hh-exp.cn`. See jälgija palub enne läbida kontrolli: järjekorras klõpsamise või lihtsa tehte. Kasuta tervet `HHW…YQ` numbrit.

### Mida tähendab „Has been given to local carrier“ HuaHani jälgimises?

Imporditoll lasi paki läbi ja HuaHan andis selle üle vedajale, kes selle sinu riigis kohale toimetab. Tolle vedaja skaneeringud järgnevad HuaHani ajaloos.

### Kes toimetab kohale HuaHani pakid minu riigis?

Kohalik vedaja, keda HuaHani jälgija võib nimetada koos tema numbriga paki jaoks. Peeki kood näitab ühes ajaloos Samedayd ja DPD depooskaneeringuid, loeb USPS-i numbreid, sisaldab mõne paki viimase etapi kohta DHL-i andmeid ja CTT Expressi teadet ning loeb teiste puhul Landmark Globali ridu, kus pärast üleandmist toimetab kohale bposti võrk: vaata HuaHani jälgijat või küsi müüjalt.

### Kelle poole pöörduda kadunud HuaHani paki korral?

Müüja poole, kellelt tellisid: tema broneeris paki HuaHanis. HuaHani enda infotelefon asub Hiinas (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tollimaks artikli kohta kuni €150 alates 1. juulist 2026, €2 liidu käitlustasu alates 1. novembrist 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 artikli kohta olenemata väärtusest, mis on artikkel
- [HuaHan Express: 联系我们 (kontakt hiina keeles)](https://www.hh-exp.com/lxwm) – Shenzheni peakontor ja ametlik infotelefon 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimed, HHW numbrikuju, jälgija ja selle tehtekontroll, skaneeringute sõnastused, koodid ja nende etapid, kohaliku vedaja edastatud skaneeringud ja topeltread, Sameday sõnastus, DPD depooskaneeringud, katsed ja väljastuspunkt, CTT Expressi teade, China Posti ja sihtposti hiinakeelsed skaneeringud postiliinil ja nende etapid, Landmark Globali edastatud read, üleandmine bposti võrku ja nende etapid, kohaliku vedaja nimi ja number allkriipsuga järelliitega ning USPS-i vöötkoodid, kellaajad, sihtriik, tarnekuupäeva ja kaalu puudumine, üleandmine
:::
