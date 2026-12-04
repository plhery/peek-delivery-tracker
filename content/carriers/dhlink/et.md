---
title: DHLink paki jälgimine: numbrid, staatused ja tarne
description: Jälgi DHgate'i tellimuse DHLinki pakki: milliseid numbreid DHLink vastu võtab, mida ingliskeelsed staatused tähendavad, kes tarnib ja kelle poole pöörduda.
slug: dhlink-paki-jalgimine
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) on DHgate'i (敦煌网) piiriülene logistikaplatvorm. 2014. aastal asutatud platvorm saadab DHgate'i müüjate ja teiste klientide tellimusi Hiinast või oma välisladudest ning annab need viimaseks etapiks üle sinu riigi vedajale. Jälgi numbrit DHLinki [jälgimislehel](https://www.dhlink.com/trackQuery?lang=en) või ülalolevas kastis. Võta number oma DHgate'i tellimusest või küsi seda müüjalt.

## DHLinki jälgimisnumber: kuidas see välja näeb

DHLink ei avalda numbriformaati. Selle jälgimissüsteem võtab korraga vastu kuni 40 numbrit ja tunneb ära nii Global Tracking No., Logistics Delivery No. kui ka DHLinki pealekorjenumbri (pickup number). DHLinki pakkidel esinevad kujud väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `FC0000000000000` | FC ja 13 numbrit: DHLinki enda number, „DHLink No.“ Mõnel liinil on see ühtlasi jälgimisnumber. |
| `XZG000000000WL` | XZG, 9 numbrit, WL: liinipartneri number, mille DHLink leiab jälgimisnumbrina. |
| `YLUS0000000000` | YLUS ja 10 numbrit: USA liin, mille tarnib GOFO. |
| `QH000000000000FS` | QH, 12 numbrit, FS: teine USA liin, mille tarnib GOFO. |
| `EYT0000000000HZ` | EYT, 10 numbrit, HZ: USA liin, mille tarnib SwiftX. |
| `CYS00000000000` | CYS ja 11 numbrit: USA liin, mille tarnib [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, YI, ZO, US või ZI, 10 numbrit, YQ: [Juxi Expressi](carrier:juxi-express) saatelehtede kuju, millele DHLinki jälgimine vastab samuti osade USA liini pakkide puhul. Peek tunneb iga JXC numbri ära Juxi Expressina ja küsib selle kohta ka DHLinkilt. |
| `RR000000005CN` | Kaks tähte, 9 numbrit ja CN: [China Posti](carrier:china-post) number. Osa DHLinki pakke liigub China Postiga sellise numbri all. |
| `GFUS00000000000000` | Mitte DHLinki oma: [GOFO Expressi](carrier:gofo) number, mõne USA liini viimane etapp. |

Tulemusel näitab DHLink välju „DHLink No.“ ja „Tracking No.“ ning kui tarnib teine vedaja, siis tolle vedaja „Last Leg No.“ Kui jälgimisnumber erineb DHLinki numbrist, kasuta jälgimisnumbrit: ainult DHLinki numbri järgi otsides ei pruugi selline pakk ilmuda. Ilma `lang=en` parameetrita aadressis avaneb leht hiina keeles.

## DHLinki jälgimisstaatuste selgitus

Tulemus näitab staatust (`In transit`, `Delivered`), lähte- ja sihtriigi koode, liini koodi, edenemisriba sammudega `Original Leaving`, `Destination Arrived`, `Pending delivery` ja `Delivered` ning iga skaneeringut koos kellaajaga. Tarnitud pakil on näha ka „Signed for - Signed for time“. Read tulevad mitmest voost, mistõttu sama skaneering ilmub sageli rohkem kui korra. DHLinki ingliskeelsed read järjekorras, nagu pakk neid kohtab:

| DHLink näitab | Mida see sinu jaoks tähendab |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Kagu-Euroopasse suunduval liinil: Pactic, Ungaris asuv platvorm, mida see liin läbib, sai paki andmed. Enne DHLinki laoskaneeringut näitab Peek „Label created“; kui rida ilmub uuesti pärast lendu, jääb pakk olekusse „In transit“. |
| `Arrive at the collection warehouse` | DHLinki kogumisladu Hiinas sai paki kätte. |
| `The collection warehouse has completed sorting` | Pakk on seal sorteeritud. |
| `Package received & scanned at warehouse` | DHLinki laos arvele võetud. |
| `Parcel handed over to carrier,waiting for transportation` | Kogumispunktis vastu võetud ja ootab vedu. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Laost lahkunud. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Mõnel liinil: liini ladu Hiinas pakkis saadetise lennu jaoks kotti, saabus lennu pealennusaatelehe number ja pakk lahkus laost. Peek näitab „In transit“. |
| `Customs export clearance completed`, `Package handed over to airline` | Hiina eksporditoll vabastas paki, seejärel võttis lennufirma selle üle. |
| `Flight departure`, `The flight has taken off` | Lendas Hiinast välja. |
| `Shipment Departed From Original Country at …` | Sama: lahkus Hiinast. |
| `Departed from airport of origin` | Lend lahkus Hiinast (Peekis „In transit“). |
| `The flight has arrived and the board is being dismantled` | Maandus; kaubaaluseid võetakse lahti. |
| `Dismantling the board` | Sama: alust võetakse saabumislennujaamas lahti (Peekis „In transit“). |
| `Shipment has arriveved at destination Country at …` | Sinu riigis. Kirjaviga pärineb DHLinkilt. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Pärast lendu partneri sõlm Euroopas, mida tähistab punktide asemel kood, seejärel liinivedu edasi. Kagu-Euroopasse suunduval liinil on need Pactici read selle Ungari sõlmest (kood HU). Peek näitab „In transit“. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Imporditoll vabastas paki; järgmisena korjab selle peale sinu riigi vedaja. |
| `UPS/USPS/Fedex` | Lähenemas on üleandmine USA vedajale. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Üle antud USA vedajale. Sulle ei ole veel kohale toimetatud. |
| `Package picked up by last-mile carrier` | Sinu riigi vedaja võttis paki üle. |
| `Scheduled for Delivery` | Kohaletoimetamisel. |
| `Shipment has delivered at …` | Kohale toimetatud. |

USA liinid lisavad sõlmeskaneeringuid nagu `Arrived at Origin Hub` ja `Departed Destination Hub`; ühel neist on `Shipping Order Created.` liini tellimus tund enne seda, kui ladu paki saab (Peekis „Label created“). Viimase etapi vedaja jaam võib pärast paki pealekorjet DHLinki laost kirjutada `Parcel received by ABC01.`, oma koodiga ABC01 asemel, ja mõni minut hiljem `Parcel departed from Facility.`, mõlemad „In transit“. Pärast üleandmist tulevad tarniva vedaja read, näiteks GOFO `Arrived at GOFO Delivery Station` või USPS-i `No Access to Delivery Location` (ebaõnnestunud katse). UniUni read on `Parcel received at UniUni sorting hub.`, `Parcel processed.` (samas sõlmes mõni minut enne jaotusringi) ja `Parcel scanned and in transit.`, vahel pärast sõlme linna ja osariiki — kõik Peekis „In transit“. China Posti liinidel ilmuvad ka China Posti read, osa ainult hiina keeles: `中国邮政 已收取邮件` (China Post võttis saadetise vastu), `送交出口海关` (esitatud eksporditollile), `已妥投` riigikoodi järel (kohale toimetatud). Tundmatu numbri puhul ütleb leht `There is no track for this waybill number`.

## Kes tarnib DHLinki pakke

DHLinki veebisait on kirjutatud müüjatele ega nimeta viimase etapi partnereid riikide kaupa. Selle jälgimissüsteem näitab, kes tarnib. USA liinidel ütleb üks skaneering, et pakk läks „UPS/USPS/Fedex“ kätte, täpsustamata kellele; järgnevad read kuuluvad sellele vedajale, näiteks [USPS-ile](carrier:usps). Osa USA liine lõpeb [GOFO Expressi](carrier:gofo) või SwiftX-i juures, kelle number kuvatakse väljal „Last Leg No.“ (GOFO enda jälgimine leiab tema tarnitavad DHgate'i pakid üles ka DHLinki numbri järgi, FC ja 13 numbrit); Šveitsis võib see number kuuluda [DPD Switzerlandile](carrier:dpd-ch). China Postiga liikuvad pakid hoiavad oma CN-numbri lõpuni: vaata [China Post](carrier:china-post), kes neid sinu riigis tarnib.

Kui tead vedajat ja selle numbrit, annab tema enda jälgimine kohalikud üksikasjad ning tarnekatsetele, teavitustele ja kättesaamisele kehtivad tema reeglid: vaata [luhtunud tarne](guide:missed-delivery). Alates 1. novembrist 2026 võtab EL väljastpoolt liitu tehtud veebitellimustelt 2 € käitlemistasu tooteliigi kohta; selle tasub müüja või tarniv vedaja ning võib selle sinule edasi kanda kassas või enne kohaletoimetamist. Hiinast tellitud kaupade tollimaksude ja muude tasude kohta vaata [tollis kinni peetud pakid](guide:customs).

## DHLinki pakk ei uuene, kadus või on märgitud kohaletoimetatuks, kuid puudub

**Ei leitud.** Kontrolli numbrit oma DHgate'i tellimuses ja proovi DHLinki numbri asemel jälgimisnumbrit. Viimase etapi number ei leia DHLinki lehelt midagi: kontrolli seda vastava vedaja juures. Kui valisid „Change“ kaudu DHLinki numbrile, mida DHLink ei tunne, näitab Peek „Waiting for DHLink“ ja jätkab kontrollimist. Kui DHLink ei tunne numbrit ka kaks päeva hiljem ja keegi teine pole selle kohta vastanud, näitab Peek „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Jäi pärast lendu või tolli seisma.** Otsi välja „Last Leg No.“ ja kontrolli seda tolle vedaja juures, kelle skaneeringud võivad olla DHLinki omadest uuemad. Rohkem lehtedel [miks jälgimine enam ei uuene](guide:tracking-not-updating) ja [paki jälgimine Hiinast](guide:tracking-from-china).

**Kohale toimetatud, kuid kadunud, kaotsis või hilinenud.** DHLinki tagasimakse- ja hüvitisreeglid probleemsete pakkide puhul on kirjutatud müüjatele: nõude esitab DHLinkile müüja ning sina suhtled müüja või DHgate'iga. Need välistavad ostja põhjustatud olukorrad: hilinenud tarne, kuna pakki ei võetud välja ega allkirjastatud, või ebaõnnestunud tollivormistus, kuna ostja ei aidanud õigel ajal. Seega võta pakk välja, vasta kiiresti tollipäringutele ja anna müüjale aegsasti teada: ta saab nõude esitada ainult 90 päeva jooksul alates saadetise vormistamisest. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received) ja [kadunud pakid](guide:lost-parcel).

## DHLinki kontakt ja klienditugi

Seisuga 4. november 2026 on DHLinki kontaktilehel üks klienditoe aadress, dhlinkservice@dhlink.com, ja platvormi päringuvorm. Saidil on ka vestlusassistent „AI 小飞“. Kontaktileht on hiinakeelne ega sisalda telefoninumbrit. Oma tellimuse asjus võta esmalt ühendust müüjaga DHgate'i kaudu; oma riigi tarneprobleemi puhul tarniva vedajaga.

## Jälgi DHLinki pakki Peekiga

[Peek](/) tunneb 10-numbrilise `YLUS`-numbri kohe DHLinkina ära. Selle FC, XZG, QH, EYT ja CYS numbrid on ainuüksi kuju järgi vaid nõrgad vasted: kleebi need ikkagi sisse — Peek jälgib üle 4 500 vedaja. See näitab „Checking tracking services…“ ja seejärel „DHLink has this parcel.“, kui DHLink numbrit tunneb; muidu vali „Change“ abil DHLink. Peek tunneb `JXC`-numbri (JXC, kaks tähte, 10 numbrit ja `YQ`) kohe ära kui [Juxi Express](carrier:juxi-express), ning kuna DHLinki jälgimine vastab osade `JXCYI`, `JXCZO`, `JXCUS` ja `JXCZI` pakkide kohta, küsib Peek pärast lisamist iga `JXC`-numbri kohta ka DHLinkilt: kui DHLink numbrit tunneb, jälgib Peek seda DHLinki all; muidu jälgib seda Juxi Expressina. China Posti number (kaks tähte, 9 numbrit, CN) läheb China Postile.

Peek loeb DHLinki jälgimissüsteemi. See näitab staatust, ajalugu koos iga skaneeringu koha ja sihtriigiga ning kuvab iga skaneeringu ühe korra. Hiinas tehtud skaneeringuid loetakse Pekingi aja järgi, USPS-i skaneeringuid nende USA osariigi aja järgi ja Ungarit läbiva liini Pactici ridu Budapesti aja järgi; ülejäänud säilitavad DHLinki antud kellaaja. DHLink ei anna tarneaega, kaalu ega teenuse nime ning Peek jätab välja sihtnumbrid ja tellimusviited. Selle ainus tarneprognoos on edastatud USPS-i skaneering „Out for Delivery, Expected Delivery …“, loetuna oma USA osariigi aja järgi: kuni see skaneering on uusim, näitab Peek selle päeva ajavahemikku, kui skaneering selle annab; ainult hiliseima kellaajaga skaneering ei lisa prognoosi, sest „Out for delivery“ tähendab juba tänast päeva. Kui „Last Leg No.“ on GOFO number (GFUS ja 14 numbrit), SwiftX-i number (SWX ja 18 numbrit) või DPD Switzerlandi number (14 numbrit, algusega 060 või 061), näitab Peek seda vedajat ja numbrit, küsib temalt ning lülitub talle ümber kohe, kui too näitab uuemat edenemist. Teised viimase etapi numbrid jäävad DHLinki ajalukku.

Seni kuni DHLinki jälgimissüsteem vastab, kontrollib Peek kuni iga 10 minuti järel, kui pakk on ekraanil või kui teavitused on sisse lülitatud ja tarnet oodatakse täna. Alates kella 6.00 vedaja kella järgi päeval, mil pakk läheb kohaletoimetamisele, võivad kontrollid käia iga 2 minuti järel, kui pakk on ekraanil või teavitused sees. Kui vedaja annab tarne ajavahemiku, algavad sagedasemad kontrollid kõige varem pool tundi enne selle algust. Muidu käivad kontrollid iga tund. Kui vastab ainult jälgimisteenus, kontrollib Peek iga tund, iga 3 tunni järel, kui uusim skaneering on päev vana, ning kuni iga 15 minuti järel kohaletoimetamisele mineku päeval, kui hoiad pakki lahti või teavitused sees. Kui pakki jälgitakse tarniva vedaja juures, kontrollib Peek selle vedaja enda tempos. See saab sind teavitada igal skaneeringul, olulistel sammudel või ainult tarnepäeval. Vedaja enda juures tehtavatel kontrollidel kontrollib Peek pärast kahte uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See ei saa sinu eest DHLinki, DHgate'i ega müüjaga ühendust võtta.

## Küsimused DHLinki jälgimise kohta

### Mis on DHLink?

DHgate'i piiriülene logistikaplatvorm, mida haldab Pekingis tegutsev 驼飞侠科技（北京）有限公司. 2014. aastal asutatud platvorm saadab tellimusi Hiinast ja välisladudest oma liinide ning partnervedajate kaudu.

### Kes tarnib minu DHLinki paki?

Vedaja sinu riigis. USA liinidel annab DHLink pakid üle UPS-ile, USPS-ile või FedExile, või GOFO-le, SwiftX-ile või UniUnile; Šveitsis vahel DPD-le. Otsi DHLinki tulemusest välja „Last Leg No.“

### Mida tähendab „The goods have been delivered to UPS/USPS/Fedex“?

DHLink andis paki USA vedajale üle. Sulle ei ole see veel kohale toimetatud: järgnevad selle vedaja skaneeringud.

:::sources
- [DHLink: Meist (关于我们)](https://www.dhlink.com/about/introduce) – asutatud 2014, DHgate'i piiriülene logistikaplatvorm DHgate'ile ja teistele klientidele
- [DHLink: Avaleht (首页)](https://www.dhlink.com/) – otsetarne Hiinast, välislaod, link DHgate'i tellimuste jälgimisele
- [DHLink: Jälgimine (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 numbrit, aktsepteeritud numbrid, tulemuse väljad, DHLink No., Tracking No., Last Leg No., edenemisriba, „There is no track for this waybill number“
- [DHLink: Kontakt (联系我们)](https://www.dhlink.com/about/connect) – klienditoe e-post, päringuvorm, vestlus
- [DHLink: Teenuseleping (服务协议)](https://www.dhlink.com/agreementPage/service) – haldaja 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLinki hüvitisreeglid)](https://seller.dhgate.com/help/c7502/516002.html) – hüvitis müüjatele, logistikaliigid, välistused ostja põhjustatud hilinenud tarne ja nurjunud tollivormistuse korral, nõuded 90 päeva jooksul logistikatellimusest
- [Revenue: Liidu käitlemistasu pressiteade](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € tooteliigi kohta alates 1. novembrist 2026 väljastpoolt EL-i ostetud kaupadele, tasub müüja või tarneettevõte, kes võib selle edasi kanda kassas või enne kohaletoimetamist
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numbrite kujud (YLUS tuntakse kohe ära; CYS UniUni USA liinil; JXC tuntakse ära Juxi Expressina ja küsitakse ka DHLinkilt), skaneeringute sõnastused (Pactici andme-, sõlme- ja liiniveoread; liini kottipakkimise, lennusaatelehe ja lennuread; UniUni sõlme- ja transiidiskaneeringud; USA liini tellimus; viimase etapi jaama vastuvõtt ja lahkumine), viimase etapi partnerid, GOFO jälgimine võtab vastu DHLinki FC numbreid, mida Peek loeb ja näitab
:::
