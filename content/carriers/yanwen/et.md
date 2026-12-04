---
title: Yanwen paki jälgimine: UL…YP formaat ja kes tarnib
description: Jälgi Yanwen pakki (UL…YP, UK…YP, BYS või YW numbrid): mida iga staatus tähendab, milline kohalik vedaja tarnib, tarneajad ja Yanweni kontaktid.
slug: yanwen-paki-jalgimine
published: 2026-10-11
updated: 2026-11-27
---

Jälgimisnumber, milles on kaks tähte (sageli `UL` või `UK`), 9 numbrit ja lõpus `YP` — või `BYS` ja 9 numbrit — kuulub Yanwenile, 1998. aastal Pekingis asutatud Hiina logistikaettevõttele, mis saadab veebitellimusi välismaale ja annab need viimaseks miiliks üle kohalikule vedajale. Jälgi oma pakki Yanweni lehel [track.yw56.com.cn](https://track.yw56.com.cn/en/index) või ülalolevas kastis; number tuleb poest või turuplatsilt sinu tellimuse tarneandmetest.

## Yanwen jälgimisnumber: kuidas see välja näeb

Yanwen ei avalda näidisnumbrit ega saajatele mõeldud abilehte. Kujud, mida Yanweni pakid kannavad, väljamõeldud numbritega:

| Number | Kellele kuulub |
| --- | --- |
| `BYS123456789` | BYS ja 9 numbrit: Yanwen. |
| `UL000000005YP` | Kaks tähte, 9 numbrit, seejärel YP: Yanwen. UL ja UK on sagedased algused. |
| `YWABC123456789012` | YW, kolm tähte ja 12 numbrit: USA-s kohale toimetatava paki viimase miili number. |
| `RR000000005CN` | Sama postitüüpi kuju lõpuga CN: [China Post](carrier:china-post), mitte Yanwen. |
| `YT1234567890123456` | Mitte Yanwen, vaid [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Mitte Yanwen, vaid [Cainiao](carrier:cainiao), AliExpressi logistikaviide. |

Yanweni postitüüpi number lõpeb alati tähtedega YP; mis tahes muu lõpp kuulub mõnele teisele postile. Yanweni tulemuste leht näitab kahte numbrit: „Tracking Number“, mis on Yanweni oma, ja „Last Mile Tracking“, mis kuulub sinu riigis tarnivale vedajale. Kui pood andis sulle selle kohaliku numbri, vastab Yanweni leht ka sellele. Kui sa ei leia ühtegi numbrit, küsi seda poest.

Yanweni leht võtab korraga vastu kuni 100 numbrit, kuid iseteeninduslik jälgimine hõlmab ainult viimase aasta saatelehti. China Posti tooteid see ei jälgi.

## Yanwen jälgimisstaatuste selgitus

Yanweni jälgimisleht on ainult inglise ja hiina keeles ning Yanweni enda skannimisread on mõlemas versioonis inglise keeles. Read, mida inimesed näevad, selles järjekorras, nagu pakk neid läbib:

| Yanwen ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `Order processed by shipper` | Müüja on saadetise broneerinud. Yanwenil pole pakki veel käes. |
| `Yanwen Pickup Scan` | Pakk on Hiinas Yanweni käes. |
| `Yanwen facility - Outbound` | See on lahkunud Yanweni sorteerimiskeskusest. |
| `Tendered for Delivery` | Üle antud välismaale saatmiseks, minutid pärast Yanweni sorteerimiskeskusest lahkumist ja enne eksporditolli. Sõnastusest hoolimata pole see kättetoimetamisring. |
| `International shipment release - Export` | Eksporditoll Hiinas on läbitud. |
| `Port of departure - Departure` | Üle antud lennufirmale ja lennukiga teele saadetud. |
| `Port of destination - Arrival` | Saabunud sinu riiki või selle lähedusse. |
| `International shipment release - Import` | Imporditoll on selle vabastanud. |
| `Batch delivery to carrier` | Üle antud kohalikule vedajale. Edasi järgnevad tema skannimised. |
| `Parcel is out for delivery.` | Teel sinu poole (Yanweni enda USA teenus). |
| `<User not at home>` | Kättetoimetamiskatse ebaõnnestus, kohalikult vedajalt edastatuna. |
| `Delivered.` | Kohale toimetatud, ühe kohaliku vedaja sõnastuses. |

`Order Submited.` ja `Waybill Generated` tähendavad sama mis esimene rida: olemas on vaid silt ja pakk ei pruugi veel olla müüja juurest lahkunud. `Shipping Order Created.` on partneri tellimusteade: Peek säilitab etapi, mis pakil juba oli. `Pick up by local carrier at destination port` tähendab sama mis `Batch delivery to carrier`. Pärast seda on read kohaliku vedaja enda omad, mõnikord riigikoodi eesliite või sulgudes depoo nimega: näiteks USPS-i `Out for Delivery` või `Delivered, In/At Mailbox`. Ühe kohaliku vedaja read tulevad suurtähtedega ilma tema nimeta: `ARRIVE TRANSITHUB` (tema transiidikeskus), `TASK ASSIGNED` (tema tarneülesanne) ja `ORDER SORTED` (tema sorteerimine), kõik Peekis „In transit“. Itaalias on `First parcel scan along Poste Italiane’s logistic network` Poste Italiane esimene skannimine pärast Yanweni üleandmist, mitte uus pealekorje („In transit“). USPS-i `Shipping Label Created, USPS Awaiting Item` võib ilmuda ajal, mil pakk on veel Hiinas: see on ainult USPS-i märge sildi kohta, nii et Peek säilitab paki varasema etapi ega näita sellele asukohta. DHL-i `The recipient has selected a Packstation as the new delivery address.` võib samuti saabuda ajal, mil pakk on veel Hiinas: see märgib vaid, et valisid tarneks DHL Packstationi, ja Peek käsitleb seda samamoodi.

Mõned pakid antakse pärast rida `Yanwen facility - Outbound` üle China Postile. Yanwen edastab seejärel China Posti skannimised hiina keeles, mida selgitatakse [China Posti](carrier:china-post) lehel; `中国邮政已收取邮件` ongi see üleandmine. `【…】退回，备注:安检退回` tähendab, et sorteerimiskeskus saatis paki turvakontrollis tagasi ja tegeleb sellega enne edasisaatmist: see ei ole tagastus müüjale. Peek näitab seda olekuna „Needs attention“.

Skannimiste kohal paigutab Yanwen iga paki kategooriasse. `Info_Received` on sildi etapp. `In_Transportation` hõlmab kõike alates lennust kuni tolli ja kohaliku lõiguni. `End_of_Tracking` tähendab, et Yanwen lõpetas paki jälgimise: see ei ütle midagi paki asukoha kohta ega ole kohaletoimetamine ega kaotus. `Not_Found` koos reaga `No information was found` tähendab, et Yanwenil pole selle numbri all midagi. Kohale toimetatud paki rida näitab kulunud päevade arvu, näiteks „Delivered（7d）“.

## Yanwen tarne, kättesaamine ja ebaõnnestunud tarne

Yanwen ei toimeta Euroopas ise kohale: ta ütleb, et töötab „kohalike vedajatega viimase miili pakitarne täitmiseks“. Kui ta selle vedaja nimetab, näitab tulemuste leht märkuste kasti väljadega „Distributor“, „Distributor Website“ ja „Contact Number“. Mõne paki puhul on kast tühi.

Kes kohale toimetab, sõltub riigist ja poe valitud teenusest. Yanweni teenuste loend nimetab näiteks Ühendkuningriigi liine [Royal Maili](carrier:royal-mail), Yodeli, Hermese ja [Evri](carrier:evri) kaudu. USA-s on Yanweni lehel jälgitavaid pakke kohale toimetanud [USPS](carrier:usps), [UniUni](carrier:uniuni) või YanwenExpress — USA viimase miili ettevõte, mille leht ei ütle, kas see on Yanweniga seotud (vt [YWE](carrier:ywe)) — ja Kanadas Emile või UniUni. Austraalias annab Yanwen oma pakid saabumissadamas partiidena üle ettevõttele [J&T Express Australia](carrier:j-and-t-au); J&T skannimised ilmuvad seejärel Yanweni ajaloos ja Peek näitab J&T pealekorjet olekuna „In transit“.

Tarnekatsed, teatekaardid, ümberplaneerimine ja hoiustamisaeg sõltuvad kohaliku vedaja reeglitest: Yanwen ei avalda ühtegi neist. `Available_For_Pick_Up` tähendab, et pakk ootab väljastuspunktis; `Undelivered` tähendab, et tarne ebaõnnestus. Kasuta numbrit „Last Mile Tracking“ ja märkuste kastis olevat kontakti, et paluda sellelt vedajalt uut tarnet.

Tulemuste lehel näitab iga skannimine oma GMT ajavahet.

## Yanwen pakk ei uuene, kadunud või tagastatud

**Jälgimine puudub veel.** Kuni pakk on olekus `Info_Received`, on müüja sildi loonud, kuid ei pruugi olla pakki veel üle andnud. Küsi poest, millal see saadeti.

**Päevade kaupa paigal.** Kui pakk on jõudnud kohaliku vedaja kätte, kontrolli kohaliku vedaja enda jälgimist „Last Mile Tracking“ numbriga. Lähemalt lehel [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Kohale toimetatud, kuid pakki pole.** Tarne tegi kohalik vedaja, nii et alusta temast ja seejärel pöördu poe poole. Vt [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud, kahjustatud või tagastatud.** Yanwen ei avalda saajatele kahjunõude protsessi, tähtaega ega hüvitist. Tema lehed on mõeldud müüjatele ning leping Yanweniga on poel või turuplatsil, seega küsi neilt tagasimakset või uut pakki. `Exception` ja `Returned` on Yanweni kategooriad nende juhtumite jaoks.

**Vanemad pakid.** Saatelehed kaovad iseteeninduslikust jälgimisest aasta pärast; Yanweni teade ütleb, et infoliini töötaja saab neid siiski veel otsida.

## Yanwen kontaktnumber ja klienditeenindus

Yanwen loetleb järgmised kanalid:

- **Infoliin**: 400-108-5656, esmaspäevast laupäevani kell 9.00–18.00 tema hiinakeelse kontaktlehe järgi. 400-number on Hiina teenindusnumber; Yanwen ei ütle, kas see töötab välismaalt või milliseid keeli räägitakse.
- **E-post**: marketing@yw56.com.cn, ainus aadress tema ingliskeelsel lehel. Yanwen ei nimeta seda klienditoe aadressiks.
- **Muud kanalid**: veebivestlus lehe yw56.com.cn paremas alanurgas, kliendiportaal ja WeChati konto — kõik hiina keeles ja suunatud müüjatele.
- **USA viimane miil**: YanwenExpressi klienditoe lehel ei kuvata telefoninumbrit ega e-posti aadressi.

Yanwen ei avalda kontakti ühegi Euroopa riigi jaoks. Tellimuse küsimustes on pood või turuplats kiirem; tarne enda jaoks kasuta märkuste kastis olevat vedajat ja numbrit.

## Jälgi Yanwen pakki Peekiga

[Peek](/) tunneb kohe ära BYS-numbrid, YP-numbrid ja USA YW-numbrid. Vale kontrollnumbriga YP-numbrit ei tunta ära Yanwenina: vali Yanwen nupuga „Change“. Link aadressilt track.yw56.com.cn parameetriga `nums=` loetakse Yanweniks olenemata sellest, millist numbrit see sisaldab, nii et see töötab ka kohaliku numbriga.

See näitab staatust, ajalugu iga skannimise linna või piirkonnaga kaardil, tarneaega, sihtriiki ja kohalikku vedajat koos tema numbriga („Delivery with“ see vedaja või „Announced to …, not received yet“, kuni sel vedajal on ainult paki eelteade ilma oma skannimiseta). Kui Yanwen nimetab kohaliku vedaja Peeki loendist ja number sobib sellega, küsib Peek sellelt vedajalt ja lülitub talle üle kohe, kui see näitab uuemat edenemist. Yanwen ei anna eeldatavat tarnekuupäeva; Peek ei näita väljastuspunkti ning eemaldab tellimuse viited, kontaktid ja sihtnumbrid.

Skannimisajad loetakse Yanweni GMT ajavahedega ja kuvatakse sinu seadme ajavööndis ning korduvad skannimised eemaldatakse. Edastatud USPS-i samm `In Transit to Next Facility` kesköise kellaajaga näitab ainult päeva, sest USPS dateerib neid samme ainult päeva täpsusega. `Delivered` ja `Out for delivery` kuvatakse Peeki enda sõnadega; ülejäänud read nii, nagu need on kirjutatud, sealhulgas `Delivered.`. Kui hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel alates kell 6.00 kohaliku aja järgi päeval, mil pakk läheb kättetoimetamisele, niikaua kui Yanweni enda jälgimine vastab; muidu kord tunnis. Jälgimisteenuste kaudu toimub kontroll kord tunnis, iga 3 tunni järel pärast vaikset päeva ja sama tingimuse korral kuni iga 15 minuti järel tarnepäeval. Kui tarne võtab üle teine vedaja, järgib Peek tolle vedaja tempot. See saab sind teavitada igast skannimisest, ainult olulistest sammudest või režiimis „Delivery only“. Pärast kahte uudisteta päeva (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See ei saa sinu eest Yanweni ega poega ühendust võtta.

## Küsimused Yanwen jälgimise kohta

### Mida tähendab YP-ga lõppev jälgimisnumber (nagu UL…YP)?

Kaks tähte (sageli `UL` või `UK`), 9 numbrit ja `YP` on Yanweni postitüüpi jälgimisformaat — `YP` tähistab Yanweni, mitte mõne riigi posti. Yanwen korraldab veo Hiinast välja ja annab paki sinu riigis üle kohalikule vedajale, kes võib määrata teise viimase miili jälgimisnumbri.

### Kus on minu Yanweni pakk?

Viimane skannimine näitab selle etappi ja, kui see on salvestatud, linna või piirkonda. Kui ilmub `Batch delivery to carrier`, on pakk sinu riigi kohaliku vedaja käes: vaata Yanweni tulemuste lehelt või Peekist selle vedaja nime ja viimase miili jälgimisnumbrit.

### Mida tähendab Yanwen facility - Outbound?

Pakk on lahkunud Yanweni sorteerimiskeskusest Hiinas. Järgnevad `Arrived at domestic terminal station`, eksporditoll (`International shipment release - Export`) ja rahvusvaheline lend.

### Kas Yanwen on usaldusväärne?

Jah. Yanwen on 1998. aastal Pekingis asutatud logistikaettevõte, millest sai 2015. aastal AliExpressi ja eBay soovitatud logistikapartner ning mis saadab piiriüleseid pakke, mille viimase miili toimetavad kohale kohalikud vedajad.

### Kui kaua võtab Yanweni tarne aega?

Yanwen ei avalda saajatele tarneaegu, seega lähtu tarnehinnangust, mida pood või turuplats sinu tellimuse juures näitab. Iseteeninduslik jälgimine hõlmab viimase aasta saatelehti; Hiinast tulevate pakkide kohta üldiselt vt [paki jälgimine Hiinast](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – jälgimisleht, keeled, tulemuste veerud, kategooriad, märkuste kast, infoliin
- [Yanwen: 燕文追踪 (jälgimine, hiina k)](https://track.yw56.com.cn/) – ingliskeelsed skannimised, China Posti teade
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – ettevõte, 1998 Peking, viimane miil kohalike vedajatega, infoliin, e-post
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress ja eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – infoliin, e-post
- [Yanwen: 联系我们 (kontakt)](https://www.yw56.com.cn/webfile/联系我们/) – infoliini tööaeg, tooteliinid Royal Maili, Yodeli, Hermese ja Evri kaudu
- [Yanwen: 关于官方快件查询入口及服务的通告 (ametlikud jälgimiskanalid)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numbrit, ühe aasta piirang, telefonipäring, vestlus, portaal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – viimase miili tarne USA-s
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – telefoninumber ja e-posti aadress puuduvad
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek näitab, J&T Express Australia skannimised pärast partii üleandmist, DHL-i Packstationi teade, kohaliku vedaja suurtähtedega skannimised, Poste Italiane esimene skannimine
:::
