---
title: JCEX paki jälgimine: JCZ numbrid, staatused ja vedaja
description: Jälgi Hiinast tulevat JCEX pakki: milline on JCZ saatelehe number, mida iga staatus tähendab, kes sinu riigis kohale toimetab ja keda küsida.
slug: jcex-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) on Hiinas Hangzhous asuv logistikaettevõte, mis saadab veebimüüjate pakke välismaale ja annab need viimaseks lõiguks üle sinu riigi vedajale, näiteks [USPS-ile](carrier:usps) Ameerika Ühendriikides või Colissimole Prantsusmaal. Jälgi numbrit JCEX-i jälgijas, [track.jcex.com](https://track.jcex.com/), või ülalolevas kastis. Pood annab selle sinu tellimuse tarneandmetes.

## JCEX jälgimisnumber: kuidas see välja näeb

JCEX ei avalda numbrivormingut. Selle saatelehenumbrid algavad tähtedega JCZ ja lõpevad tähtedega DH või IN. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 numbrit ja DH (või IN, nagu `JCZ1234567890IN`): JCEX-i saateleht. |
| `JCZ123456789DH` | Ainult 9 numbrit: valesti sisestatud number, mitte JCEX-i kuju. |

Väiketähed ja tühikud ei loe Peekis. JCEX-i jälgija võtab korraga vastu kuni 100 komadega eraldatud numbrit.

**Kust seda leida.** Ükski JCEX-i leht ei ütle, kuidas number sinuni jõuab. Müüja broneerib paki ja annab numbri saatmismeilis või tellimuse lehel. Kui sa seda ei leia, vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number).

**Teine number.** JCEX-i jälgija võib saatelehe kõrval näidata teist numbrit, `跟踪单号` (jälgimisnumber), kui JCEX selle täidab. Peek seda ei loe: kui kohaletoimetamise teeb USPS või Colissimo, ilmuvad nende skannid selle asemel JCEX-i ajaloos.

## JCEX jälgimisstaatuste selgitus

JCEX-i jälgija on ainult hiina keeles, kuid iga rea tekst võib olla inglise, hiina või mõlemas keeles pärast UTC nihet, kellaaega ja kohta. Read, mida inimesed näevad, selles järjekorras, kuidas pakk neist tavaliselt läbi käib, koos sellega, mida Peek näitab seni, kuni iga rida on uusim:

| JCEX ütleb | Mida see sinu jaoks tähendab | Peek näitab |
| --- | --- | --- |
| `Shipment order info received` | Müüja saatis tellimuse JCEX-ile. Pakk ei ole veel JCEX-i käes. | „Label created“ |
| `Arrive at the delivery point` | JCEX-i ladu Hiinas on paki vastu võtnud. Mitte sinu kohalik väljastuspunkt. | „In transit“ |
| `Item outbound in sorting center` | Lahkus JCEX-i sorteerimiskeskusest. | „In transit“ |
| `Departed from origin facility to airport` | Teel lennujaama. | „In transit“ |
| `Flight dispatched（航班已飞）` | Lend on väljunud. | „In transit“ |
| `Flight arrived（航班已落地）` | Maandus sihtriigis. | „In transit“ |
| `Customs held（清关中）` | Imporditoll. Hiinakeelne osa ütleb „tollivormistuses“: mitte tingimata probleem. | „At customs“ |
| `Clearance processing complete（清关完成）` | Tollist läbi. | „In transit“ |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Ootab veokit kohaletoimetava vedaja juurde. | „In transit“ |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Üle antud kohaletoimetava vedaja depoole, mitte sinule. | „In transit“ |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Pakk on kohaletoimetava vedaja käes. | „In transit“ |
| `out for delivery` | Kohaletoimetamisel. | „Out for delivery“ |
| `Delivered` | Sinule kohale toimetatud. | „Delivered“ |

`The order information has been sent` ja `货物电子信息已经收到` tähendavad sama mis esimene rida, `到达收货点(包裹已入库)` seda, et JCEX-i kogumispunkt võttis paki arvele. `under clearance` on imporditoll ja `CUSTOMS CLEARANCE COMPLETE` selle lõpp. `InTransit_Arrival` ja `InTransit_Departure` tähistavad sõlmpunkti Hongkongis ning `turck transferring（卡车运输中）` (JCEX-i kirjapilt) veokis olevat pakki. Pärast üleandmist tulevad kohaletoimetava vedaja enda read: USPS-i omad inglise keeles, nagu `Departed USPS Regional Facility`, `In Transit to Next Facility` ja `ARRIVAL AT POST OFFICE` (kõik „In transit“), Colissimo omad prantsuse keeles. Colissimo rida `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (kohalikus jaotuskeskuses, valmistatakse ringiks ette) kuvatakse kui „Out for delivery“ ning `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` kui „Delivery attempted“. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` on alles kohaletoimetava vedaja silt enne paki saamist: „Label created“.

Ridade kohal paigutab JCEX-i jälgija iga paki kokkuvõttesildi alla, mis on märkuses lahti seletatud: `收到信息` (ootab pealekorjet), `运输中` (teel), `到达待取` (ootab väljastuspunktis), `派送途中` (kohaletoimetamisel), `投递失败` (ebaõnnestunud tarnekatse), `可能异常` (võimalik probleem), `运输过久` (kaua teel ilma tarneta) või `查询不到` (jälgimist ei leitud).

Kaks asja ajavad inimesi segadusse. JCEX arvestab kohaletoimetava vedaja depoole üleandmise kohale toimetatuks, nii et selle leht võib märkida paki olekusse `已签收` (allkirjaga vastu võetud), kuigi see on endiselt tol vedajal: loe uusimaid ridu. Ja `Arrive at the delivery point` tuleb alguses Hiinas, mitte sinu lähedal.

## Kes toimetab JCEX pakid kohale

JCEX ise sinu riigis kohale ei toimeta. Selle lehed ütlevad, et väikepakid (kuni 2 kg, lennupostiga) toimetab kohale post ning raskemad ekspresspakid post või kommertskuller. JCEX-i jälgijas loetud ajalugudes toimetas Ameerika Ühendriikides kohale USPS ja Prantsusmaal [La Poste'i](carrier:la-poste) pakiteenus Colissimo.

JCEX ei avalda reegleid tarnekatsete, teadete, väljastuspunktide ega hoiuaja kohta: need kuuluvad kohaletoimetavale vedajale ja tema read JCEX-i ajaloos ütlevad, mida ta tegi. Ühes Prantsusmaa ajaloos kirjutas Colissimo, et ei saanud pakki kohale toimetada ja viib selle uuesti kohaletoimetamisele järgmisel päeval (välja arvatud pühapäevad ja riigipühad). Peek ei näita selle vedaja enda numbrit, nii et küsi see müüjalt, kui pead tarnet ümber korraldama.

## JCEX pakk ei jõua kohale või jälgimine on kinni

**Kes tegutseb.** JCEX-i kliendid on müüjad, kes sellega saadavad. JCEX ei avalda saajatele kahjunõude teed, nii et hilinenud, kadunud, kahjustatud või tagastatud paki korral võta ühendust müüja või ostukohaga.

**Jälgimist pole veel.** JCEX-i jälgija näitab `查询不到` ilma ridadeta nii uue saatelehe puhul, mida see pole veel skanninud, kui ka tundmatu numbri puhul; Peek näitab samal ajal „Waiting for JCEX“. Kui JCEX-i vastus loetleb saatelehe, jääb see esimese skannini ilma palveta numbrit kontrollida. Kui JCEX ei tunne numbrit ka kahe päeva pärast ja miski muu pole selle kohta vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Peeki kontol kontrollitakse numbrit seejärel uuesti ainult 3 ja 7 päeva pärast lisamist ning pärast 14 päeva enam mitte, kui just pakki ei värskendata või selle linki ei avata. Igal juhul, kui midagi ei muutu, kontrolli numbrit müüjalt. Kui `Shipment order info received` on ka päev hiljem ainus rida, märgib Peek, et müüja pole pakki veel JCEX-ile üle andnud: küsi müüjalt, millal ta seda teeb.

**Uuendusi pole.** JCEX ei ütle, kui pika aja järel loetakse pakk olekusse `运输过久`. Kui midagi ei liigu, küsi müüjalt, kes paki tellis ja saab JCEX-ilt uurida. Rohkem juhendites [miks jälgimine ei uuene](guide:tracking-not-updating) ja [Hiinast tellitud pakkide jälgimine](guide:tracking-from-china); tolliseisakute või imporditasude kohta, mis EL-is sisaldavad nüüd 2 € käitlustasu iga tooteliigi kohta (kehtib alates 1. novembrist 2026), vaata [tollis kinni peetud pakid](guide:customs).

**Kohale toimetatud, aga pakki pole.** Kontrolli, kas tarnerida pärineb kohaletoimetavalt vedajalt, mitte JCEX-i üleandmisest. Kui pärineb, vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

## JCEX kontaktnumber ja klienditeenindus

Seisuga 21. oktoober 2026 loetleb JCEX ühe komplekti kanaleid, kõik Hiinas:

- **Infoliin**: 400-887-1083, Hiina teenindusnumber, 9:00 kuni 18:00 Hiina aja järgi esmaspäevast reedeni. Nädalavahetustel ja riigipühadel suletud.
- **E-post**: cs@jcex.com.cn, mida saidi jalus nimetab kaebuste aadressiks.
- **WeChat**: klienditeeninduse konto, märgitud saidi jaluses samade lahtiolekuaegadega.
- **Peakontor**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Hiina.

Kontaktleht loetleb ka müüjaid teenindavaid harukontoreid üle Hiina, kuid mitte ühtegi kontakti välismaa saajatele. Tellimuse osas küsi müüjalt; lõpliku kohaletoimetamise osas kohaletoimetavalt vedajalt.

## Jälgi JCEX pakki Peekiga

[Peek](/) tunneb JCEX-i kohe ära `JCZ…DH` või `JCZ…IN` numbri põhjal, mida ei jaga ükski teine tema kataloogi vedaja. Kleebitav on ka track.jcex.com link parameetriga `?nums=` ja numbriga. Peek jälgib ainult JCEX-i JCZ saatelehenumbreid: tellimusnumbri puhul küsi müüjalt saatelehte.

Peek loeb JCEX-i enda jälgimist ja näitab staatust, ajalugu koos iga skanni kohaga kaardil, tarneaega ja sihtriiki. See näitab rea ingliskeelset teksti seal, kus JCEX-il see on, ning kohaletoimetava vedaja ridu nii, nagu ta need kirjutas, välja arvatud täpsed vasted nagu `Delivered`, mis ilmuvad Peeki enda sõnadega. `Arrive at the delivery point` ja üleandmine depoole lähevad kirja teel olevana, mitte kättesaamiseks valmis või kohale toimetatuna. Iga skanni aeg loetakse JCEX-i antud kella järgi — Hiina või sinu riigi oma — ja kuvatakse sinu ajavööndis. Pärast päringut dateeritud read ning ajajoon, mille JCEX vahel kuni üleandmiseni ette kirjutab, ei ole skannid: Peek jätab need skannidest välja ja näitab JCEX-i korratud rida ühe korra. JCEX-i ette kirjutatud rida ei lähe kunagi skannina arvesse: see ei muuda staatust ega eeldatavat kuupäeva ega saada teavitust. Ajalugu algab sel juhul reaga „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ kuni pakk on kohale toimetatud või tagastatud, ning „Show them“ loetleb need read hallilt, igaühel „Predicted for“ ja selle päev, kuni päev on ees, ning „Written in advance for“, kui see on möödas. Kui mõni neist on kohaletoimetamine, mille aeg on käes, ja ükski skann ei ütle, et pakk on kohale toimetatud või tagastatud, lisab Peek staatuse alla: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.“

Kuna JCEX ei nimeta kohaletoimetavat vedajat ja Peek ei loe teist numbrit, jälgib Peek JCEX-i numbrit lõpuni, mitte ei lülitu ümber USPS-ile või Colissimole, kelle skannid saabuvad JCEX-i ajaloo kaudu. JCEX-i puhul ei näita see eeldatavat tarnekuupäeva, teenust ega tarnetõendit.

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib see kuni iga 10 minuti järel või iga 2 minuti järel alates kella 6.00 kohaliku aja järgi päeval, mil pakk läheb kohaletoimetamisele, kui JCEX-i enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. See saab sind teavitada igast skannist, ainult tähtsatest sammudest või valikuga „Delivery only“. Pärast kaht päeva uudisteta (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Sinu eest JCEX-i ega müüjaga see ühendust võtta ei saa.

## Küsimused JCEX jälgimise kohta

### Kas JCEX on usaldusväärne?

Jah. JCEX on 2000. aastal Hiinas Hangzhous asutatud Jiacheng International Logisticsi kaubamärk, milles on alates 2021. aastast osalus Shanghais noteeritud ettevõttel Huamao Logistics. Ettevõte ütleb, et on määratud logistikapartner sellistele platvormidele nagu Alibaba.com, Cainiao ja DHgate.

### Mida tähendab JCEX-is „Arrive at the delivery point“?

See tähendab, et JCEX-i ladu Hiinas on paki vastu võtnud. See tuleb ajaloo alguses, enne lendu, ega ole kuidagi seotud sinu lähedal asuva väljastuspunktiga.

### Miks ütleb JCEX kohale toimetatud, kui mul pole pakki?

JCEX arvestab kohaletoimetava vedaja depoole üleandmise kohale toimetatuks: rida `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` tähendab, et pakk on nüüd kohaliku vedaja käes. Oota selle vedaja enda ridu, mis lõpevad reaga `Delivered`.

### Kes toimetab JCEX pakid kohale USA-s?

JCEX-i jälgijas loetud USA ajalugudes toimetas kohale USPS. Selle read, nagu `ARRIVAL AT POST OFFICE` ja `out for delivery`, ilmuvad JCEX-i ajaloos.

### Kui kaua JCEX-i kohaletoimetamine aega võtab?

Oma väikepakkide liinil ütleb JCEX müüjatele 13 kuni 16 tööpäeva Ameerika Ühendriikidesse, 8 kuni 11 Ühendkuningriiki ja 9 kuni 13 Euroopasse. Lähtuda tuleks poe hinnangust sinu tellimusele.

:::sources
- [JCEX: 全球轨迹查询平台 (jälgimine)](https://track.jcex.com/) – ainult hiinakeelne jälgija, kuni 100 numbrit, kokkuvõttesildid ja märkused, skannide sõnastus, nähtud kohaletoimetavad vedajad, tühi teine number, üleandmine kohale toimetatuna arvel
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – infoliin, e-post, lahtiolekuajad, peakontor, harukontorid
- [JCEX: 佳成国际物流 (avaleht)](https://www.jcex.com/) – kaebuste e-post, WeChati klienditeenindus, lahtiolekuajad, Huamao osalus
- [JCEX: 佳成介绍 (meist)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – asutatud 2000, piiriülesed e-kaubanduse müüjad, Huamao 2021
- [JCEX: Ingliskeelne sait](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, teenindatavad platvormid, kaebuste e-post
- [JCEX: 国际小包 (väikepakid)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – kuni 2 kg, lennuga, toimetab kohale post, tarneajad
- [JCEX: 国际快递与快运 (ekspress ja kaubavedu)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – toimetab kohale post või kommertskullerid
- [Euroopa Komisjon: EL-i tollireform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € liidu käitlustasu alates 1. novembrist 2026
- [Euroopa Komisjon: Juhend 3 EUR tollimaksu ja liidu käitlustasu kohta](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € kaugmüügis müüdud tooteliigi kohta olenemata väärtusest
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek näitab, numbrikuju, lao- ja üleandmisread, skannide sõnastus, USPS-i ja Colissimo edastatud read, ette kirjutatud read
:::
