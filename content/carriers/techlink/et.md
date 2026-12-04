---
title: Techlink jälgimine: ZHPHD-numbrid, staatused ja abi
description: Jälgi Techlinki (智禾) pakki Hiinast: milline näeb välja ZHPHD-number, mida skaneeringud tähendavad, kes tarnib ja mida teha jälgimise peatumisel.
slug: techlink-paki-jalgimine
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) on Shenzhenis asuv logistikaettevõte, mis saadab veebimüüjate nimel pakke Hiinast Euroopasse ja Ameerikasse. Selle numbrid algavad tähtedega ZHPHD ja lõpevad tähtedega ML: sisesta oma number Techlinki jälgimislehel www.techlinksz.cn/trajectory või ülaltoodud kasti. Tellimuse saatnud pood annab numbri koos saatmisandmetega.

## Techlinki jälgimisnumber: milline see välja näeb

Techlink ei avalda numbrikuju. Selle saatelehed koosnevad 19 märgist: ZHPHD, kuus kuupäevana loetavat numbrit (aasta, kuu, päev), veel kuus numbrit ja ML. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, kuupäev, kuus numbrit, ML: Techlinki saateleht. |
| `ZHPHD261301000000ML` | 13. kuu ei ole kuupäev: ei ole Techlinki kuju. Kontrolli trükiviga. |
| `RR482910576CN` | Kaks tähte, üheksa numbrit ja CN: [China Posti](carrier:china-post) number, mitte Techlinki oma. |

Väiketähed ja tühikud ei loe, kui kleebid numbri Peeki. Kui sul on teistsuguse kujuga number, vaata [jälgimisnumbrite vormingud](guide:tracking-number-formats).

**Kust seda leida.** Techlinki kliendid on müüjad. Selle avaleht ütleb, et väikepakkide liinid Euroopasse ja Ameerikasse teenindavad müüjaid Amazonis, Walmartis ja „TK“-s ning iseseisvaid veebipoode. AliExpressi, Temut ega Sheini see ei nimeta. Müüja broneerib paki ja saadab numbri edasi, tavaliselt saatmiskirjas või sinu tellimuse lehel. Kui sa seda ei leia, vaata, [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number).

## Techlinki jälgimisstaatuste selgitus

Techlinki jälgimisleht võtab korraga vastu kuni 40 numbrit, ühe rea kohta või komadega eraldatuna. Leht jääb hiinakeelseks ka pärast menüü inglise keelele lülitamist. Iga numbri juures näitab see viimast skaneeringut, skaneeringute arvu (`条轨迹`, „skaneeringud“) ning lähte- ja sihtriiki hiina keeles. Klõpsa selle real või nupul `展开全部` („ava kõik“), et näha iga skaneeringut koos kellaaja ja kohaga.

Värviline märk iga numbri ees võtab kokku viimase skaneeringu: ▤ Techlinki laos, ➤ teel või kättetoimetamisel, roheline ✓ kohale toimetatud, punane ! probleem, näiteks ebaõnnestunud tarne, ja ? midagi ei leitud.

Techlink ei avalda oma skaneeringute loendit. Ta salvestab iga skaneeringu inglise ja hiina keeles koos kellaajaga ning enamiku puhul ka riigiga. Seni tema jälgijas nähtud read:

| Techlink kirjutab | Mida see sinu jaoks tähendab |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Müüja saatis Techlinkile tellimuse andmed. Techlinkil ei ole pakki veel käes. |
| `Parcel has been received and processed at original facility` (仓库入库) | Pakk on vastu võetud ja töödeldud Techlinki laos Hiinas. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Pakk on pakitud välismaaliini jaoks ja lahkub peagi Hiinast. |
| `Departed from the original facility` | Pakk lahkus Techlinki laost Hiinas. |
| `Export customs declaration completed` | Mandri-Hiina ekspordideklaratsioon, kirjutatud pärast paki lahkumist laost. Pakk ei ole tollis kinni. |
| `Parcel is in transit to origin airport` | Teel Hiinas, laost lähtelennujaama. |
| `Depart from the original airport` | Lend väljus lennujaamast Hiinas. |
| `Arrive at the destination airport` | Lend maandus sihtriigis. Järgneb imporditollivormistus. |
| `Shipment Received at Facility` | Pärast lendu jõudis pakk sihtriigi jaotuskeskusesse. |
| `Your shipment has arrived at sorting center` | Pärast lendu on pakk sihtriigi sorteerimiskeskuses. |
| `Your shipment has been processed at sorting center and ready for shipping` | See sorteerimiskeskus sorteeris paki järgmise etapi jaoks. |
| `Your shipment has departed from the transit origin` | Pakk lahkus sellest sorteerimiskeskusest järgmisele etapile. |
| `In transit, it is currently in transit to the next facility` | Pakk on teel kahe keskuse vahel sihtriigis. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Austraaliasse suunduva paki puhul: J&T Express Australia võttis selle pärast lendu Techlinkilt üle. Järgneda võib J&T klienditeeninduse number. |
| `The parcel is dispatched from the transit center to the next destination` | J&T Express Australia skaneering: pakk lahkus transiidikeskusest järgmisele etapile. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | J&T Express Australia skaneering: pakk on jaotuskeskuses ja seda valmistatakse ette järgmiseks etapiks. |

Peekis on paki staatus „Label created“ pärast esimest rida, „Received by carrier“ pärast teist ja „In transit“ pärast ükskõik millist ülejäänutest.

Tundmatu numbri puhul näitab leht `查询不到轨迹` („jälgimist ei leitud“), `未知 → 未知` (tundmatud riigid) ja `暂无最新轨迹` („viimast skaneeringut veel pole“).

## Kes toimetab kohale Techlinki pakid

Techlink seda ei ütle. Selle avaleht kirjeldab uksest ukseni liine: lennutransport Hiinast, tollivormistus 2023. aastal asutatud oma välisettevõtte kaudu ja kättetoimetamine oma kontode kaudu sihtriigi vedajate juures. Ühtegi neist vedajatest see oma saidil ei nimeta ja jälgimine ei anna vedaja nime. Itaalias näitavad Peeki loetud ajalood aga pakke, mis liiguvad vedajale [iMile](carrier:imile): Techlinki jälgimine edastab iMile’i ridu, mis algavad keskuse nimega sulgudes, nagu `【Milan center】Parcel shipped to【VEN 07】.` Austraalias võtab [J&T Express Australia](carrier:j-and-t-au) pakid pärast lendu Techlinkilt üle: tema skaneeringud ilmuvad Techlinki ajaloos alates reast `The parcel has been successfully picked up and is being prepared for transportation.` (vt ülalolevat tabelit). Ameerika Ühendriikides edastab Techlink seal osa pakke tarniva [YWE](carrier:ywe) skaneeringuid, näiteks `Parcel departed from Facility.` ja `Parcel received by local Facility.` (tema tarnejaam), kuni reani `Parcel is out for delivery.` või ebaõnnestunud tarneni.

Tema jälgija kirjed võivad sisaldada tarniva vedaja enda numbrit, kuid ilma vedaja nimeta, ja Techlinki lehel pole selle jaoks välja. Kui tead, milline vedaja paki kohale toimetab, näitab ülejäänut tema enda jälgimine ning kehtivad tema reeglid tarnekatsete, teatisekaartide, väljastuspunktide ja hoiutähtaja kohta. Techlink ei avalda neist ühtegi.

Techlinki uksest ukseni ekspressteenus on saadaval tasutud tollimaksudega (DDP) või tasumata tollimaksudega (DDU). See, kumma variandi müüja broneeris, määrab, kas impordimaksud võivad jääda sinu kanda: vaata [tollis kinni peetud pakid](guide:customs).

## Techlinki pakk ei jõua kohale või jälgimine seisab

**Ainult `Parcel electronic information received`.** Müüja broneeris paki, kuid see pole veel Techlinki lattu jõudnud. Kui mitme päeva jooksul midagi ei järgne, küsi müüjalt, kas see on teele pandud.

**Seisab pärast rida `Arrive at the destination airport`.** Lend maandus sinu riigis. Järgnevad imporditollivormistus ja üleandmine kohalikule vedajale, mis võib tuua päevi ilma ühegi skaneeringuta. Pärast seda rida on Techlinki jälgija seni näidanud ainult samme sihtriigi sees: sõlmpunkti, sorteerimiskeskust ja sealt edasi liikumist — ülalolevas tabelis viit rida algusega `Shipment Received at Facility` — ning mõne paki puhul ka tarniva vedaja enda skaneeringuid tema sõnastuses kuni reani `Parcel is out for delivery.`, kohaletoimetamiseni või ebaõnnestunud tarneni. Kui uuendusi ei lisandu, küsi müüjalt, milline vedaja sinu riigis tarnib, ja palu tema numbrit. Lähemalt artiklites [miks jälgimine lakkab uuenemast](guide:tracking-not-updating) ja [Hiinast saabuva paki jälgimine](guide:tracking-from-china).

**Midagi ei leitud.** Kontrolli numbrit müüjaga: ZHPHD-numbril on täpselt 19 märki. Pakk, mille müüja alles äsja broneeris, ei pruugi samuti veel midagi näidata.

**Kadunud, kahjustatud või märgitud kohaletoimetatuks, aga pakki pole.** Techlink ei avalda saajatele mingit nõudemenetlust. Leping Techlinkiga on müüjal, seega küsi müüjalt või müügiplatvormilt raha tagasi või uut pakki. Vaata [kadunud pakid](guide:lost-parcel) ja [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received); Amazoni tellimuse puhul [Amazoni tellimuste jälgimine](guide:amazon-orders).

## Techlinki kontaktnumber ja klienditeenindus

Techlinki sait www.techlinksz.cn ei loetle telefoninumbrit, e-posti aadressi ega kontori aadressi. Link 联系我们 (võta meiega ühendust) ei vii kuhugi ning saidil pole vestlust ega kontaktivormi.

Kõigis tellimusega seotud küsimustes pöördu müüja poole. Tarneprobleemi puhul oma riigis küsi kohalikult vedajalt, kui oled teada saanud, kes see on.

## Techlinki paki jälgimine Peekiga

[Peek](/) tuvastab ZHPHD-numbri puhul kohe Techlinki: ükski teine vedaja tema kataloogis seda kuju ei kasuta. Techlinki linki kleepida ei saa, sest tema jälgimisleht ei pane numbrit aadressi sisse.

Peek loeb Techlinki enda jälgijat — sedasama, mida kasutab tema jälgimisleht — ja näitab staatust, iga skaneeringut koos selle riigiga ning sihtriiki. Techlinki ingliskeelsed read kuvatakse nii, nagu ta need kirjutab. Tema enda skaneeringuid Hiinas ja kõiki välismaiseid skaneeringuid, mis algavad keskuse nimega sulgudes (`【…】`), loetakse Hiina aja järgi; Austraaliasse suunduva paki J&T Express Australia skaneeringuid Sydney aja järgi olenemata sellest, millises osariigis ladu asub; kõiki teisi skaneeringuid vastava riigi aja järgi. Peek näitab igaüht sinu seadme ajavööndis. Techlink ei anna eeldatavat tarnekuupäeva, kaalu ega teenuse nime, nii et Peek ei näita neid.

Kui Techlinki kirje sisaldab tarniva vedaja numbrit, vaatab Peek selle kuju. Rahvusvaheline postisaadetise number (kaks tähte, üheksa numbrit, kaks tähte) osutab sihtriigi postile; number, mida Peeki kataloogis kasutab ainult üks vedaja, osutab sellele vedajale. Kui Peek loeb selle vedaja enda jälgimist, küsib ta temalt ja lülitub ümber kohe, kui see näitab vähemalt sama värsket edasiminekut kui Techlink. Pakk säilitab oma ZHPHD-numbri ja näitab selle kõrval teist numbrit. Muul juhul jääb Peek Techlinki jälgija juurde, mille seni nähtud read lõpevad real `Arrive at the destination airport` või mõned sammud hiljem sihtriigis: arvesta, et ajalugu lõpeb seal.

Kuni hoiad pakki avatuna või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel, ning päeval, mil pakk läheb kättetoimetamisele, alates kella 6.00-st kohaliku aja järgi kuni iga 2 minuti järel, seni kuni Techlinki enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul juhul kord tunnis. Pärast kaht päeva ilma uudisteta (12 tundi, kuni pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis, ja pärast seitset päeva ilma uudisteta staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Teavituste jaoks vali „Every scan“, „Important steps“ või „Delivery only“. Ta ei saa sinu eest Techlinki ega müüjaga ühendust võtta.

## Küsimused Techlinki jälgimise kohta

### Mis on Techlink?

Techlink on 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), ettevõte, mis saadab veebimüüjate nimel pakke Hiinast väikepakkide liinidega Euroopasse ja Ameerikasse. Selle sait on www.techlinksz.cn.

### Mis on ZHPHD jälgimisnumber?

Techlinki saateleht: ZHPHD, kuus kuupäevana loetavat numbrit, veel kuus numbrit ja ML. Jälgi seda Techlinki jälgimislehel või Peekis, mis tunneb selle kohe ära.

### Kes toimetab kohale Techlinki pakid?

Vedaja sinu riigis, keda Techlink ei nimeta; Itaalias on tema jälgimine edastanud iMile’i skaneeringuid, Ameerika Ühendriikides YWE ja Austraalias J&T Express Australia omi, kes võtab pakid pärast lendu üle. Tema jälgija võib sisaldada selle vedaja numbrit ilma nimeta, nii et küsi müüjalt, milline vedaja see on, või lase Peekil numbrit jälgida, kui selle kuju reedab vedaja.

### Miks mu Techlinki jälgimine peatus?

Seni Techlinki jälgijas nähtud skaneeringud lõpevad lennu maandumisel sinu riigis (`Arrive at the destination airport`) või mõned sammud hiljem sealses sõlmpunktis või sorteerimiskeskuses või teel kahe keskuse vahel (`In transit, it is currently in transit to the next facility`); mõne paki puhul edastab Techlink ka tarniva vedaja skaneeringuid kuni reani `Parcel is out for delivery.`, kohaletoimetamiseni või ebaõnnestunud tarneni. Üleandmisele järgnev kajastub kohaliku vedaja jälgimises, seega küsi müüjalt selle vedaja nime ja numbrit ning võta müüjaga ühendust, kui pakk hilineb.

:::sources
- [Techlink: 智禾官网 (avaleht)](http://www.techlinksz.cn/) – ettevõtte nimi, väikepakkide liinid Euroopasse ja Ameerikasse, Amazon, Walmart, TK ja iseseisvad poed, DDU ja DDP uksest ukseni, tollivormistus välismaal ja 2023. aasta ettevõte, tarnekontod sihtkohas, sihtkohata kontaktilink
- [Techlink: 轨迹跟踪 (jälgimine)](http://www.techlinksz.cn/trajectory) – kuni 40 numbrit, hiinakeelne leht, riigid, staatusesümbolid, vastus tundmatule numbrile
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD numbrikuju, skaneeringute sõnastused inglise ja hiina keeles, iMile’i read Itaalias, J&T Express Australia ülevõtmine Austraalias, YWE skaneeringud Ameerika Ühendriikides, jälgija vastused ja tarniva vedaja number, mida Peek näitab
:::
