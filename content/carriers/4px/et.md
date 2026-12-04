---
title: 4PX jälgimine: numbrid, staatused ja kontakt
description: Jälgi 4PX pakki Hiinast: milline 4PX number välja näeb, mida iga staatus tähendab, kes tarnib viimase miili ja kellelt küsida, kui jälgimine seisab.
slug: 4px-paki-jalgimine
published: 2026-12-03
updated: 2026-12-03
---

4PX (递四方速递, 4PX Express Co., Ltd.) on Shenzhenis Hiinas asuv piiriülene logistikaettevõte, mis saadab veebimüüjate pakke välismaale ja annab need viimase miili tarneks üle sinu riigi vedajale. Jälgi numbrit 4PX enda saidil [track.4px.com](https://track.4px.com/) või ülaltoodud kastis. Number tuleb poest või platvormilt, kust sa ostsid, sinu tellimuse tarneandmete alt.

## 4PX jälgimisnumber: milline see välja näeb

4PX ei avalda näidisnumbrit; selle sait võtab vastu 5 kuni 50 tähte ja numbrit. Levinumad kujud väljamõeldud numbritega:

| Number | Kelle oma |
| --- | --- |
| `4PX1234567890128CN` | 4PX, seejärel 13 numbrit ja CN: 4PX enda number. |
| `LP1234567890123CN` | LP, 13 numbrit ja CN: tõenäoliselt 4PX. |
| `LP12345678901234` | LP ja 14 numbrit, ilma CN-ita: [Cainiao](carrier:cainiao), AliExpressi logistikaviide. |
| `RR000000005GB` | Riigikoodiga lõppev [postisaadetise number](guide:tracking-number-formats): selle riigi post, siin Royal Mail. |
| `YT1234567890123456` | Mitte 4PX, vaid [YunExpress](carrier:yunexpress). |

Peek aktsepteerib ka väiketähti ja tühikuid. 4PX tulemuste leht võib näidata kahte numbrit: „4PX Order No.“ ja „Tracking No.“, mis kuulub sinu riigis tarnivale vedajale. Pood võib anda sulle selle kohaliku numbri 4PX numbri asemel; 4PX sait vastab ka osale neist.

## 4PX jälgimisstaatuste selgitus

4PX skaneerimisread on tavaliselt inglise keeles ning sait saab need tõlkida lihtsustatud hiina keelde või näidata algset teksti. Read, mida saajad näevad, järjekorras, milles pakk nendega kohtub:

| Mida 4PX kuvab | Mida see sulle tähendab |
| --- | --- |
| `Parcel information received` | Müüja lõi saadetise. Pakk ei ole veel 4PX käes. |
| `4px received shipment.` | Pakk jõudis 4PX lattu. |
| `Shipment arrived at facility and measured.` | Mõõdetud 4PX keskuses. |
| `Hand over to airline.` | Üle antud lennufirmale välislennuks. |
| `Arrival to the destination airport` | Maandunud sinu riigis. |
| `Customs clearance agent received the shipment in destnation country.` | Tollis sinu riigis (kirjaviga on 4PX enda oma). |
| `Released from customs: customs cleared.` | Tollivormistus on tehtud; pakk liigub edasi. |
| `In transit, it's progressing through post network` | Pakk on kohaliku vedaja käes. |
| `Out for delivery` | Kulleril kaasas, teel sinu poole. |
| `Delivery attempt unsuccessful` | Kuller ei saanud pakki üle anda. |
| `Delivered, in/at mailbox` | Kohale toimetatud sinu postkasti. |

`Shipping information received`, `Waybill generated`, `Shipping label created` ja `Advance notice - package information received.` tähendavad sama mis esimene rida. `Shipping label created, usps awaiting item` tähendab, et USPS silt on olemas ja USPS ei ole pakki veel skaneerinud; lõpp „usps awaiting item“ võib järgneda ka hilisematele ridadele.

Lisaks skaneeringutele paigutab 4PX iga paki ühe koondsildi alla. `receive forecast` on eelteade: 4PX-il on tellimus, kuid mitte veel pakki. `In Transit` hõlmab kõike laost kuni viimase miilini. `Arrived for Pickup` tähendab, et pakk ootab väljastuspunktis. `Exception` katab kättesaamatu saaja, vale aadressi, keeldumise, kahjustuse, kadumise, õigeks ajaks järele tulemata paki, viivituse, ebaõnnestunud esimese katse või tollitõrke. `Suspected return` tähendab, et tarniv vedaja võib selle tagasi saata. `Trajectory stalled` tähendab 15 päeva ilma uuenduseta ning `No Data Found` tähendab, et 4PX ei leia selle numbriga midagi: see võib olla valesti trükitud või uuendusi pole veel.

## 4PX tarne, kättesaamine ja ebaõnnestunud tarne

4PX ise sinu ukseni ei tarni. Selle sait ütleb, et pakk „antakse üle sihtriigi tarneettevõttele“, näiteks [Royal Mail](carrier:royal-mail) Ühendkuningriigis või [USPS](carrier:usps) USA-s. Kui see juhtub, annab tulemuste lehe kast „Terminal Service Provider“ selle ettevõtte kontaktandmed ja veebisaidi.

Tarnekatsed, teatekaardid, ümberplaneerimine ja hoiuaeg sõltuvad selle vedaja reeglitest, mitte 4PX omadest: 4PX reegleid ei avalda. Selle märkus staatuse `Arrived for Pickup` juures palub pakile järele tulla „esimesel võimalusel, et vältida selle tagastamist teenusepakkuja poolt“. Pärast staatust `Delivery attempt unsuccessful` kasuta „Tracking No.“ numbrit ja selle kasti kontakte, et küsida kohalikult vedajalt uut tarnet või kättesaamist.

## 4PX pakk ei uuene, on kadunud või tagastatud

**Jälgimist pole veel.** 4PX sait ütleb: „Sinu pakist ei ole praegu mingit jälge. Palun oota kannatlikult või võta tarne staatuse uurimiseks ühendust müüjaga.“ `No Data Found` võib tähendada ka trükiviga numbris.

**Päevadeks kinni jäänud.** Pärast 15 päeva ilma skaneeringuta märgib 4PX paki olekusse `Trajectory stalled` ja teatab, et see võib olla kadunud või hilinenud, või mõni vedaja ei sisestanud skaneeringuid. Kontrolli esmalt kohaliku vedaja jälgimist „Tracking No.“ numbriga. Rohkem infot juhendis [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Kohale toimetatud, aga pakki pole.** 4PX märkus staatuse `Successful delivery` all palub kinnituseks klienditeenindusega ühendust võtta. Alusta kohalikust vedajast, kes tarne tegi: vaata [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

**Tagastatud või kadunud.** 4PX ei avalda saajatele nõudemenetlust ega tähtaega ning kirjeldab oma saitidel tagastusi ja nõudeid müüjate teenustena. Leping 4PX-iga on poel või platvormil, seega küsi neilt tagasimakset või uut pakki, ja kohalikult vedajalt selgitust kõige kohta, mis juhtus tarnel.

## 4PX klienditeenindus ja kontaktnumber

Kontrollitud 11. oktoobril 2026: 4PX jälgimissait näitab kõigile ühte kontakti jaotises Help, Contact Us:

- **Telefon**: 0755-23508000, number Shenzhenis Hiinas (+86 755 2350 8000 välismaalt). Lahtiolekuaegu ega keeli pole antud.
- **E-post**: track@4px.com.
- **Aadress**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX ei avalda saajatele eraldi kontakti Ühendkuningriigi, Iirimaa, USA ega ühegi teise riigi jaoks. Kõiges, mis puudutab tellimust, on pood kiirem; lõpptarne puhul kasuta kohalikku vedajat kastist „Terminal Service Provider“.

## Jälgi 4PX pakki Peekiga

[Peek](/) tunneb `4PX…CN`-numbri kohe ära. CN-iga lõppeva LP-numbri puhul näitab rakendus „Checking tracking services…“ ja seejärel „4PX has this parcel.“, kui 4PX seda teab; kui ei, vali vedaja nupuga „Change“. Link lehelt track.4px.com kujul `#/result/0/` koos numbriga loetakse 4PX-iks sõltumata numbrist, nii et see töötab ka kohaliku „Tracking No.“ jaoks. Mitmest pakist koosnevad tellimused lähevad universaalsetesse jälgimisteenustesse.

See loeb 4PX-i inglise keeles ja kuvab staatuse, ajaloo iga skaneeringu asukohaga kaardil, tarneaja, sihtriigi ning kohaliku vedaja koos tema numbriga, kui see vedaja on Peeki nimekirjas (näiteks USPS). Siis saab pakki seal jälgida niipea, kui seal ilmub uuem edenemine. `Out for delivery`, `Delivery attempt unsuccessful` ja rida, kus on ainult `In transit`, ilmuvad Peeki enda sõnastuses; muud read nii, nagu 4PX neid kirjutab. 4PX ei anna eeldatavat tarnekuupäeva ega kaalu.

Skaneerimise kellaajad loetakse 4PX ajavööndites — ilma ajavööndita skaneering selle asukoha kella järgi — ja kuvatakse sinu seadme ajavööndis. Kui sul on pakk avatud või tarnepäeval teavitused sisse lülitatud, kontrollib Peek kuni iga 10 minuti järel, ning päeval, mil pakk läheb tarnele, alates kell 6:00 kohaliku aja järgi kuni iga 2 minuti järel, niikaua kui 4PX enda jälgimine vastab; muul ajal kord tunnis. Jälgimisteenuste kaudu on see kord tunnis, pärast vaikset päeva iga 3 tunni järel ja tarnepäeval samal tingimusel kuni iga 15 minuti järel. Kui tarne võtab üle teine vedaja, järgib Peek seejärel tarniva vedaja tempot. See võib sind teavitada igast skaneeringust, ainult olulistest sammudest või valikuga „Delivery only“. Pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis, ja pärast seitset päeva ilma uudisteta staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See ei saa sinu eest 4PX-i ega poega ühendust võtta.

## Küsimused 4PX jälgimise kohta

### Kus 4PX asub?

Shenzhenis Hiinas: selle jälgimissait annab nimeks 4PX Express Co., Ltd. piirkonnas BaoAn District, ShenZhen. 4PX ütleb, et ettevõte asutati 2004. aastal.

### Kas 4PX on usaldusväärne?

Jah, 4PX on tuntud Hiina logistikaettevõte, mis haldab oma ülemaailmset jälgimissaiti ja koos Cainiaoga logistikaparki Dongguanis. Kui sait kuvab `No Data Found`, ütleb 4PX, et number võib olla vale või veel uuendamata: kontrolli seda ja küsi seejärel poelt.

### Mida tähendab „Parcel information received“ 4PX paki puhul?

Müüja on loonud saadetise ja saatnud selle andmed, kuid 4PX ei ole pakki veel kätte saanud. Järgmine samm, nagu `4px received shipment.`, tuleb siis, kui pakk jõuab 4PX lattu.

### Kui kaua 4PX tarne aega võtab?

4PX ei avalda saajatele tarneaegu, seega lähtu hinnangust, mida pood või platvorm sinu tellimusele näitab. Kui 15 päeva jooksul midagi ei liigu, käsitleb 4PX pakki seiskununa.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – numbrireeglid, koondsildid, tõlge, kast Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – siltide vihjed, üleandmine kohalikule vedajale, jäljeta teade
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-post, aadress
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, nõuded
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – ettevõte ja müüjate teenused
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – tagastused müüja teenusena
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – asutatud 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – Cainiao ja 4PX logistikapark
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek näitab
:::
