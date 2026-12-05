---
title: HYWL jälgimine: Huiyi Logistics TRK-numbrid ja skaneeringud
description: Jälgi HYWL (Huiyi Logistics, 汇一物流) pakki Hiinast: millised on TRK-numbrid, mida tähendavad inglise- ja hiinakeelsed skaneeringud ning kelle poole pöörduda.
slug: hywl-paki-jalgimine
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) on 深圳市汇一物流有限公司, logistikaettevõte Shenzhenis Hiinas, mis saadab veebimüüjate pakke välismaale. Kui pood pani su tellimuse teele HYWL-iga, koosneb su number tähtedest TRK ja veel kaheteistkümnest märgist või neljast tähest, kahest numbrist, tähest D, neljast numbrist ja neljast tähest: kleebi see ülalolevasse kasti. HYWL-i enda jälgimisleht on selle veebisaidil hiina keeles ning selle sammud tulevad inglise, hiina või mõlemas keeles. HYWL ei nimeta ettevõtet, mis paki sinu riigis kohale toimetab.

## HYWL jälgimisnumber: kuidas see välja näeb

HYWL-i numbreid on kahes vormingus, mõlemad 15 märki pikad. Väljamõeldud märkidega:

| Number | Mis see on |
| --- | --- |
| `TRK000000000000` | TRK ja kaksteist märki, igaüks number või täht vahemikus A–F: vorming, mille HYWL-i veebisait toob näitena. |
| `AAAA00D0000AAAA` | Neli tähte, kaks numbrit, D, neli numbrit ja neli tähte: HYWL-i teine vorming. |
| `TRK00000000000` | Ainult üksteist märki pärast TRK-d: ei ole HYWL-i vorming. Kontrolli, kas mõni märk on puudu. |

Ükski teine vedaja Peeki kataloogis kumbagi vormingut ei kasuta, kuid mõlemad on ainult nõrgad vasted, mistõttu Peek kontrollib HYWL-i jälgimislehelt üle, enne kui loeb numbri HYWL-i omaks (lähemalt allpool). Tühikud, sidekriipsud ja väiketähed ei loe Peekis. HYWL-i enda jälgimisleht loeb numbrit täpselt nii, nagu see on sisestatud, seega kirjuta see seal suurtähtedega.

**Kust seda leida.** Müüja vormistab paki HYWL-is ja annab numbri edasi saatekinnituse e-kirjas või su tellimuse lehel. Kui sa seda ei leia, vaata [kuidas leida jälgimisnumbrit](guide:find-tracking-number).

**Jälgimislink.** Link HYWL-i jälgimislehele, mis lõpeb `?number=` või `?trackingNumber=` ja numbriga, avab just selle ühe paki. Kleebi kogu link Peeki: see loeb numbri välja ja lisab paki kohe Huiyi Logisticsi alla.

## HYWL jälgimisstaatuste selgitus

HYWL-i kirje annab igale sammule staatuse ja sõnastuse. Selle jälgimisleht näitab üleval paki staatust ning allpool iga sammu aega, sõnastust ja kohta, alustades vanimast. Staatused:

| HYWL-i staatus | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Picked Up` | Pakk on HYWL-i käes. | „Received by carrier“ |
| `In Transit` | Kõik alates HYWL-i vastuvõtupunktist lahkumisest Hiinas kuni teekonnani sinu riigis. | „In transit“ |
| `Customs` | Tollisamm. Need, mis on Peeki koodis, tähendavad, et Hiina eksporditoll on tehtud. | „In transit“ nende puhul, „At customs“ kõigi teiste puhul |
| `Out for Delivery` | Kohaletoimetamisel. | „Out for delivery“ |
| `Delivered` | Kohale toimetatud. | „Delivered“ |

Sõnastused annavad rohkem infot. Järjekorras, kuidas pakk need saab:

| HYWL ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) võttis paki vastu. See on esimene samm linna ja kontori koodiga. | „Received by carrier“ |
| `Departed Pickup Point`, `离开收寄点` | Pakk lahkus punktist, kus HYWL selle vastu võttis. | „In transit“ |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Sorteerimiskeskuses Hiinas, seejärel sealt lahkumine. | „In transit“ |
| `邮件到达处理中心`, `邮件离开处理中心` | Saabus sorteerimiskeskusesse, seejärel lahkus sealt. | „In transit“ |
| `Received by Carrier`, `承运商接收` | HYWL-i liini vedaja võttis paki HYWL-ilt üle. See ei ole uus saadetis. | „In transit“ |
| `Departure from`, `启运` | Lahkus sulgudes nimetatud kohast. | „In transit“ |
| `In Transit`, `快件在该国内转运中, 干线中转` | Teel. Hiinakeelne tekst ütleb, et pakk liigub Hiina sees põhiliinil. | „In transit“ |
| `Customs Clearance Completed`, `出口清关完成` | Hiina eksporditoll on läbitud. See ei ole veel sinu riigi toll. | „In transit“ |
| `Departure from International Hub`, `Arrival at Transit Hub` | Lahkus rahvusvahelisest sõlmpunktist, seejärel jõudis teel transiitsõlme. | „In transit“ |
| `Arrival at` | Saabus sihtriiki, mis on märgitud riigikoodiga sulgudes. | „In transit“ |
| `邮件在该国内转运中` | Liigub sihtriigi sees. | „In transit“ |
| `Arrival at Processing Center`, `Departure from Processing Center` | Sorteerimiskeskuses sinu riigis, seejärel sealt lahkumine, sulgudes sinu linn. | „In transit“ |
| `Dispatching`, `出门投递` | Kohaletoimetamisel. | „Out for delivery“ |
| `Delivered`, `已妥投` | Kohale toimetatud. | „Delivered“ |

**Kohad.** HYWL-i sammud sinu riigis nimetavad su linna ja postiindeksit, esimene samm aga linna ja kontori koodi. Iga sammu kohaks märgib Peek ainult linna, kuid sammu sõnastus säilitab postiindeksi ja iga nime pärast „signed by“ või 签收人 nii, nagu HYWL need kirjutab. Jagatud lingil kuvatakse tarne kujul „Delivered“ ning ülejäänud samme, mis nimetavad su linna ja postiindeksit, ei näidata.

**Sammud kahes keeles.** Kui HYWL kirjutab sammu inglise ja seejärel hiina keeles sama kohaga (näiteks `Dispatching` ja siis `出门投递`), jätab Peek alles ainult ingliskeelse poole koos kohaga nurksulgudes.

**Kellaajad.** HYWL-i jälgimisleht kuvab iga kellaaja ilma ajavööndita. Sammud, mille koht on hiina keeles või Shenzhenis, Guangzhous, Dongguanis, Huizhous või Hongkongis, on Pekingi aja järgi: talvel on sealne 20:00 Londonis keskpäev ja New Yorgis kell 7 hommikul.

**Ette dateeritud sammud.** HYWL-i jälgimislehel öeldakse, et selle töötajad loovad tellimused ja haldavad nende jälgimist sisemises taustasüsteemis. Kirjes võib olla samme, mille kuupäev on hilisem kui vaatamise hetk, ja HYWL-i jälgimisleht näitab neid sellegipoolest staatuse all, mis võib samuti ajast ees olla. Peek hoiab iga sellise HYWL-i jälgimislehe sammu kinni, kuni selle aeg on kätte jõudnud: Hiinas toimunud sammu puhul Pekingi aja järgi, kõigi teiste puhul lugedes aega UTC-na. Peek lähtub sammudest, mille ta alles jätab, mitte HYWL-i staatusest. Ette dateeritud samm ei ole veel toimunud, isegi mitte `Delivered`.

## Kes toimetab HYWL pakid kohale

HYWL-i veebisait ütleb, et pakub liine välismaale tarnimisega, kuid ei nimeta ühtegi ettevõtet, kes need kohale viib, ning HYWL-i jälgimisleht ei anna paki kohta ei vedajat ega selle numbrit. Ka Peeki kood ei nimeta ühtegi, mitte üheski riigis. Seega ei tea Peek, kes toimetab HYWL-i pakke kohale USA-s, Ühendkuningriigis, Iirimaal, Kanadas või Austraalias, ega saa pakki neile edasi anda.

HYWL-i enda sammud ulatuvad kuni kohaletoimetamiseni: `Dispatching`, seejärel `Delivered`. Peek ei leidnud HYWL-i tarneaegu ega reegleid kättetoimetamiskatsete, teatiste, väljastuspunktide või hoiutähtaja kohta: need sõltuvad kohaletoimetavast ettevõttest. Kui tarne läheb viltu, küsi müüjalt, milline ettevõte su tellimuse kohale viib ja mis on selle jälgimisnumber, ning vaata seejärel [ebaõnnestunud kohaletoimetamine](guide:missed-delivery).

## HYWL pakk ei jõua kohale või jälgimine seisab

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。“** HYWL-i jälgimisleht näitab seda teadet, kui ei leia numbrit või ei saa vastata: „praegu ei õnnestu jälgimisandmeid laadida, kontrolli, kas number on õige, või proovi hiljem uuesti“. Kontrolli number märk-märgilt üle, suurtähtedega. Kui paari päeva pärast ei tule midagi, küsi müüjalt, kas pakk on ikka päriselt teele pandud.

**„已查到单号，暂无更多轨迹节点。“** „Number leitud, rohkem jälgimissamme praegu pole“: tellimus on olemas, kuid HYWL ei ole sellele veel ühtegi sammu lisanud. Küsi müüjalt, millal pakk üle anti.

**HYWL-i jälgimisleht näitab rohkem kui Peek.** Peek hoiab HYWL-i jälgimislehelt kinni sammud, mille aeg on pärast kontrollimise hetke, nii et HYWL-i lehel võib olla samme, mida Peek ei kuva. Kontrolli nende kellaaegu: ette dateeritud samm ei ole veel toimunud. Lähtu poe antud eeldatavast tarneajast ja küsi müüjalt, kui see on möödas. Rohkem infot leiad juhenditest [miks jälgimine ei uuene](guide:tracking-not-updating) ja [Hiinast tuleva paki jälgimine](guide:tracking-from-china).

**Pärast `Arrival at` ei tule midagi.** Pakk on jõudnud sinu riiki. Iirimaal ja ülejäänud EL-is tuleb väljastpoolt EL-i tehtud veebitellimuselt maksta 3 € tollimaksu iga kaubaliigi kohta, kui tellimuse väärtus on kuni 150 € (alates 1. juulist 2026), ning alates 1. novembrist 2026 ka 2 € EL-i käitlustasu iga kaubaliigi kohta olenemata väärtusest. HYWL ei ütle, kes need maksab. Kui sul palutakse tasuda impordimakse, vaata [tollis kinni peetud pakid](guide:customs). Kui pakk seisab päevade kaupa, küsi müüjalt, milline ettevõte seda tarnib ja millise numbriga.

**`Delivered`, aga midagi ei jõudnud kohale.** Kontrolli esmalt sammu kellaaega: kui see on veel ees, ei ole samm toimunud. Kui see on möödas, anna müüjale teada ja küsi, milline ettevõte paki kohale viis. Vaata [märgitud kohale toimetatuks, kuid kätte saamata](guide:delivered-not-received).

**Kadunud või tagasi saadetud.** Paki tellis HYWL-ilt müüja, seega tuleb raha tagastamist või uut pakki küsida müüjalt või turuplatsilt. Vaata [kadunud pakid](guide:lost-parcel) ja [saatjale tagasi saadetud](guide:returned-to-sender).

## HYWL kontaktnumber ja klienditeenindus

Seisuga 30. oktoober 2026 on HYWL-i veebisait hiina keeles ja mõeldud saadetisi vormistavatele müüjatele. Seal on toodud aadress Shenzheni Yantiani linnaosas ning telefoninumbri ja e-posti koha peal seisab 待补充 („lisamisel“).

Paki broneeris HYWL-is müüja, seega küsi oma tellimuse kohta müüjalt – ja kui müüja ei vasta, siis turuplatsilt.

## Jälgi HYWL pakki Peekiga

[Peek](/) ei saa HYWL-i numbris ainult kuju põhjal kindel olla. Kleebi see siiski sisse: Peek jälgib enam kui 5 500 vedajat. Lisamise ajal küsib Peek HYWL-i jälgimislehelt („Checking tracking services…“) ja näitab „Huiyi Logistics has this parcel.“, kui jälgimisleht numbrit tunneb. Vastasel juhul vajuta „Change“ ja vali Huiyi Logistics jaotisest „Fits this number“ (ka HYWL või 汇一物流 sisestamine leiab selle üles) või kasuta juba lisatud pakil valikut „Change carrier“.

Kui lisad TRK-numbri vedajat valimata ja HYWL ei näita seda veel, kuvab Peek „Probably Huiyi Logistics“ ning „Waiting for Huiyi Logistics’s first scan“ ja jätkab küsimist. Nädala pärast palub see sul numbri üle kontrollida või teise vedaja valida.

Peek näitab staatust, iga sammu koos selle kohaga ning sihtriiki, kui HYWL-i kirje selle annab. Hiinas toimunud samme loeb see Pekingi aja järgi, teiste kellaaja tuletab nende asukohast või etapist, kus pakk oli, ning kuvab kõik ajad sinu seadme ajavööndis, alustades uusimast; lehel peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu reaga „Times are in your time zone:“ ja ajavööndi nimega. See jätab välja lähteriigi. Kuni pakk on teel, võib marsruut sinu kaardil lõppeda sinu linnas; jagatud linkidel seda ei näidata. HYWL ei anna eeldatavat tarnekuupäeva, kaalu, kohaletoimetavat ettevõtet ega selle numbrit, saatja või saaja nime ega tarnetõendit, mistõttu Peek ei näita neist ühtegi.

Kui HYWL-i jälgimislehele ei pääse ligi, küsib Peek selle asemel jälgimisteenustelt ja näitab nende hoitavat ajalugu nende endi sõnadega. Nende koopiad võivad näidata ette dateeritud samme, kuid samm, mille aeg on üle tunni hilisem kui Peeki kontroll, ei saa kunagi paki staatuseks. Seega kontrolli iga sammu kellaaega.

Peek jääb HYWL-i jälgimislehe juurde: kui müüja annab sulle kohaletoimetava ettevõtte numbri, lisa see eraldi pakina. Kui hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel. Sammuga `Dispatching` või `出门投递` näitab pakk „Out for delivery“ ja samadel tingimustel kontrollib Peek kuni iga 2 minuti järel, kuid ainult seni, kuni vastab HYWL-i enda jälgimisleht, selle sammu päeval ja alates kella 6-st kohaliku aja järgi; kui vastavad jälgimisteenused, siis kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel, ainult kui hoiad pakki lahti või teavitused on sisse lülitatud. Muul ajal ja pärast kaht uudisteta päeva (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib sind teavitada igast skaneeringust, ainult olulistest sammudest või ainult tarnest: „Important steps“ katab `Dispatching` ja `Delivered`, mitte HYWL-i eksporditolli ega sorteerimist. Peek ei saa sinu eest HYWL-i ega müüjaga ühendust võtta.

## Küsimused HYWL jälgimise kohta

### Mis on HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics) on logistikaettevõte Shenzhenis Hiinas. See ütleb, et asutati 2013. aastal ning saadab pakke välismaale piiriülestele veebimüüjatele ja kaubandusettevõtetele. Selle numbrid algavad tähtedega TRK või sisaldavad numbrite vahel tähte D.

### Kus ma saan HYWL pakki jälgida?

Ülalolevas kastis või HYWL-i jälgimislehel aadressil szhywl.it.com hiina keeles: sisesta number suurtähtedega ja vajuta 官网查询. Teine nupp, 17TRACK 查询, avab sama numbri jälgimisteenuses 17TRACK.

### Mida tähendavad 出门投递 ja 已妥投 HYWL jälgimises?

出门投递 tähendab kohaletoimetamisel – HYWL-i ingliskeelses sõnastuses `Dispatching`. 已妥投 tähendab kohale toimetatud: `Delivered`. Kontrolli sammu kellaaega: HYWL-i jälgimisleht näitab ka ette dateeritud samme, mis ei ole veel toimunud.

### Kes toimetab HYWL pakid minu riigis kohale?

HYWL ei ütle seda ning selle jälgimisleht ei anna kohaletoimetavat ettevõtet ega selle numbrit; ka Peeki kood ei nimeta ühtegi. Küsi müüjalt, milline ettevõte su tellimuse kohale toimetab.

### Kelle poole pöörduda kadunud HYWL paki pärast?

Müüja poole, kellelt tellisid: tema broneeris paki HYWL-is. HYWL-i veebisait ei anna telefoninumbrit ega e-posti aadressi, ainult 待补充 („lisamisel“).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (avaleht)](https://www.szhywl.it.com/) – ettevõtte nimi, Shenzhen, 2013, kliendid ja teenused, tarne välismaale, jälgimislehe kaks nuppu, aadress Yantianis, telefon ja e-post „lisamisel“
- [Huiyi Logistics: 物流轨迹查询 (jälgimine)](https://www.szhywl.it.com/track.html) – avalik jälgimisleht, tellimusi ja jälgimist hallatakse taustasüsteemis, selle teated, ajad kuvatakse salvestatud kujul, ühe paki avav link
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tollimaks iga kaubaliigi kohta kuni 150 € alates 1. juulist 2026, 2 € käitlustasu alates 1. novembrist 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimed, numbrivormingud ja nende nõrk vaste, lingid, koodid, sõnastused ja nende etapid, kahekeelsete sammude ingliskeelne pool, kohad ja postiindeksid, Pekingi aeg, kinni hoitud ette dateeritud sammud, puuduv kohaletoimetaja, mida Peek näitab ja mida välja jätab
:::
