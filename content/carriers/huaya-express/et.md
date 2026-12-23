---
title: Huaya Express jälgimine: HYYT-numbrid ja kus need peatuvad
description: Jälgi Huaya Expressi (华亚运通) pakki Guangzhoust: HYYT…GZ kuju, skaneeringute tähendus, miks uuendused peatuvad kohalikule vedajale üleandmisel ja kontakt.
slug: huaya-express-paki-jalgimine
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) on Guangzhou ekspediitor, mis saadab veebitellimusi Hiinast välismaale. Huaya ei avalda numbrivormingut; Peeki tuntud saatelehed on `HYYT`, kaksteist numbrit ja `GZ`: kleebi enda oma ülalolevasse kasti või järgi linki 物流跟踪 (logistikajälgimine) hyytgz.com ülamenüüs. Huaya jälgimine lõpeb reaga `It has been handed over to the service provider.` või pärast mõnda kohaliku vedaja skaneeringut (USA-s kohati kuni olekuni `Delivered`) ega nimeta kunagi seda vedajat ega tema numbrit, välja arvatud DHL-i kaudu läbi Saksamaa mineval liinil ja Mehhiko liinil, kus see kopeerib DHL-i ja J&T Expressi skaneeringuid, ning Rootsi liinil, mis nimetab Early Birdi.

## Huaya Expressi jälgimisnumber: kuidas see välja näeb

Huaya ei avalda numbrivormingut. Peeki tuntud ülesehitus on HYYT, kaksteist numbrit ja GZ. Näidisnumbrid, kõik väljamõeldud:

| Number | Mis see on |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, kaksteist numbrit, GZ: Huaya Expressi saatelehe kuju. |
| `HYYT00000000017GZ` | Üksteist numbrit: üks läks kopeerimisel kaduma. Kopeeri see uuesti müüja sõnumist. |
| `RR482910576CN` | CN-iga lõppev postijälgimisnumber: seda jälgib [China Post](carrier:china-post), mitte Huaya. |

Peek loeb numbrit tühikutega või ilma, suurte või väikeste tähtedega.

**Numbri saamine.** Huaya töötab poodide heaks: selle avaleht nimetab Shopify poode, Vovat, DHgate'i (敦煌) ja Facebooki müüjaid. Seega tuleb number poest, kust tellisid; kui sa pole seda veel saanud, vaata [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number). Huaya jälgija võtab vastu ka poe tellimusviite, sisestatuna täpselt nii, nagu pood selle kirjutas, koos sidekriipsudega.

**Jälgimislink IP-aadressiga.** Huaya jälgija ei asu lehel hyytgz.com, vaid numbrilisel aadressil tavalise HTTP kaudu. Kleebi sellele viitav link, milles on `trackIndex.htm`, `documentCode=` ja sinu number, otse Peeki. Lehe jaluses olev 物流跟踪 link avab selle asemel jälgimisteenuse 17TRACK.

## Huaya Expressi jälgimisolekute selgitus

Huaya jälgijal on hiinakeelne ja ingliskeelne versioon. Peeki tuntud skaneerimisread sealt on inglise keeles, välja arvatud lattu vastuvõtmine ja mõned hilisemad read lennujaama, lennu, tolli ja üleandmise kohta, mis võivad tulla hiina keeles, ning üks rida Rootsist, rootsi keeles. Järjekorras, kuidas pakk need saab:

| Huaya ütleb | Mida see sinu jaoks tähendab |
| --- | --- |
| `Shipping Label Created` | Sinu riigis kohale toimetava vedaja silt on olemas: ainult tellimuse andmed, Huayal pole pakki veel käes. |
| `Shipment not yet received or processed` | Samuti kohale toimetava vedaja rida, edastatud enne paki jõudmist Huaya vastuvõtupunkti: tollel vedajal on ainult tellimuse andmed ja ka Huayal pole pakki veel käes. |
| `Package received & scanned at warehouse`, `到达收货点` | Pakk on Huaya Guangzhou laos: esimene skaneering tema käes. Hiinakeelne rida ütleb, et see saabus vastuvõtupunkti. |
| `Package departed from the warehouse` | See on sellest laost lahkunud. |
| `Customs export clearance completed` | Mandri-Hiina on selle ekspordiks vabastanud. Sinu riigi impordikontroll tuleb hiljem. |
| `Package handed over to airline` | Üle antud lennufirmale rahvusvaheliseks etapiks. |
| `Shipment Announced` | Huaya on teavitanud vedajat, kes sinu riigis kohale toimetab. See vedaja pole pakki veel kätte saanud. |
| `Package in transit to destination country` | Teel sinu riiki. |
| `Package arrived at destination country` | Jõudis sinu riiki. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Sinu riigi toll on selle läbi lasknud; kohalik vedaja peab selle veel peale võtma. |
| `It has been handed over to the service provider.` | Kohalik vedaja on selle peale võtnud. Huaya ei nimeta seda vedajat ega tema numbrit ning Peeki tuntud read pärast seda on ühe USA vedaja skaneeringud: `Arrived at Origin Hub` tema esimeses sõlmpunktis Chicago O'Hare'i lennujaama juures, seejärel `Departed Origin Hub`, `Arrived at Destination Hub` (sulle lähim sõlmpunkt), `Departed Destination Hub`, `Arrived At Warehouse`, tema ladu enne kättetoimetamisringi, `Out for Delivery`, ring ise („Out for delivery“ Peekis), ja `Delivered` sinu linnas („Delivered“ Peekis). |
| `Din leverans ?r bokad med Early Bird.` | Rootsi keeles „Sinu tarne on broneeritud Early Birdiga“: Rootsis toimetab paki kohale [Early Bird](carrier:early-bird). Huaya jälgija kirjutab sõna `är` tähe `ä` märgina `?`. |

Huaya kellaajad tulevad ilma ajavööndita: need on Pekingi ajas, välja arvatud tema kopeeritud DHL-i skaneeringud ja USA vedaja skaneeringud USA linnas, mis hoiavad skaneerimiskoha aega, ning Mehhiko liinil kopeeritud J&T Expressi skaneeringud, mis on México ajas. Kui jälgijal pole numbri kohta midagi, kordab selle veerg 参考号 (viitenumber) numbrit ja ülejäänud rida jääb tühjaks.

## Kes toimetab Huaya Expressi pakid kohale

Huaya jälgimiskirje ei nimeta ühtegi tarnefirmat ega teist numbrit peale DHL-i Saksamaad läbiva liini kopeeritud DHL-i skaneeringutes, J&T Expressi Mehhiko liini kopeeritud skaneeringutes ja Early Birdi rootsikeelses reas. Ka selle veebisait ei anna selgust: müüjatele mõeldud lehed on omavahel vastuolus. Ühendkuningriigi liini leht lõpeb USPS-iga ning Austraalia liini lehel lennutatakse pakk USA-sse USPS-ile. Sinu paki kohale toimetav vedaja on see, keda müüja nimetab, seega küsi müüjalt selle vedaja nime ja jälgimisnumbrit. Imporditasusid käsitleb leht [tollis kinni peetud pakid](guide:customs).

## Huaya Expressi pakk ei saabu või jälgimine on kinni

**Viimane rida `It has been handed over to the service provider.`** Huaya jälgija ei pruugi pärast seda enam midagi lisada: seni nähtud hilisemad read on ühe USA vedaja skaneeringud alates reast `Arrived at Origin Hub` kuni olekuni `Delivered`. Pakk liigub nüüd kohaliku vedaja enda numbri all: küsi müüjalt vedaja nime ja seda numbrit ning jälgi seda seal. Taustainfo lehel [Hiinast tuleva paki jälgimine](guide:tracking-from-china).

**Ootamine pärast imporditolli rida.** Tollivormistus on tehtud ja pakk ootab, et kohalik vedaja selle peale võtaks. Kui ilma üleandmisreata möödub mitu päeva, anna müüjale teada. Vaata [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Tulemus puudub.** Peek käsitleb Huaya vastust tundmatule numbrile (ülal) nii, nagu oleks Huaya saadetise kirja pannud, kuid skaneeringut veel pole: Peek jätkab kontrollimist ja kuvab „Waiting for Huaya Express“, ilma palveta numbrit kontrollida. Seega kontrolli ise sisestatut müüja sõnumi järgi: HYYT, kaksteist numbrit, GZ. Kui see on õige ja Huayal pole endiselt midagi, palu müüjal kinnitada, et ta broneeris paki Huaya kaudu.

**Hilineb, kadunud või tagastatud.** Huaya kahjunõuete tingimused on kirjutatud temalt tellivatele poodidele, mitte sulle. Küsi müüjalt uut pakki või raha tagastamist ning kui müüja enam ei vasta, ava vaidlus turuplatsil, kust ostsid. Vaata [kadunud pakid](guide:lost-parcel), [saatjale tagastatud](guide:returned-to-sender) ja [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

## Huaya Expressi kontaktnumber ja klienditeenindus

Mida hyytgz.com loetleb, kõik hiina keeles:

- **Telefon**: 18039073131, mida sait nimetab ettevõtte teenindusliiniks (公司服务热线), 19927659392 ja kontaktilehel 15659593733 (ka WeChatis). Need on Hiina mobiilinumbrid: väljastpoolt Mandri-Hiinat helistades lisa +86. Lahtiolekuaegu ega keeli ei ole antud.
- **E-post**: 2065332407@qq.com, QQ Maili aadress, mis on märgitud ettevõtte e-postiks (公司邮箱).
- **Vorm**: leht 投诉建议 (kaebused ja ettepanekud) küsib sinu nime, mobiilinumbrit, e-posti aadressi ja sõnumit.
- **Asukoht**: Guangzhou Baiyuni piirkond (广州市白云区), nagu on kirjas selle lehtede jaluses.

Lehed 关于我们 (meist) ja 服务网点 (esindused) ei sisalda midagi peale pealkirja ning ükski leht ei ole kirjutatud saajatele. Kõiges, mis puudutab sinu tellimust, alusta poest.

## Jälgi Huaya Expressi pakki Peekiga

Kleebi HYYT…GZ number või link Huaya jälgijale selle numbriga pärast `documentCode=` ning [Peek](/) paigutab selle kohe Huaya Expressi alla: Peeki kataloogis kuulub see ülesehitus ainult Huayale. Poe tellimusviide ei näe kuidagi eriline välja, kuid Peek jälgib üle 5500 vedaja: sisesta viide ja vali seejärel „Change“ alt Huaya Express (selle toovad esile ka 华亚运通 või GZHY). Juba lisatud paki puhul kasuta valikut „Change carrier“. Peek näitab siis ka numbrit, mille all Huaya tellimust jälgib. Peek jätab aga sidekriipsud ära, seega otsi sidekriipsudega viidet Huaya enda jälgijast.

Peek saab oma uuendused Huaya enda jälgijast: iga rea Huaya enda sõnadega koos kohaga, kui see on olemas, pluss sihtriigi. Sildirida ja `Shipment not yet received or processed` kuvatakse kui „Label created“, laoskaneering kui „Received by carrier“, ülaltoodud hilisemad read kui „In transit“ ning USA vedaja `Out for Delivery` ja `Delivered` kui „Out for delivery“ ja „Delivered“. Ajad teisendatakse Pekingi ajast sinu seadme ajavööndisse (DHL-i kopeeritud skaneeringud ja USA vedaja skaneeringud USA linnas skaneerimiskoha ajast, J&T Expressi kopeeritud skaneeringud México ajast); saidil peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu tekstiga „Times are in your time zone:“ ja selle nimega. Kui Huaya jälgija näitab rida, mille kellaaeg ei ole Pekingis veel kätte jõudnud, jätab Peek selle seni skaneeringutest välja. Peek hoiab kinni ka rea, mille kohta kirje näitab, et see kirjutati rohkem kui kaksteist tundi enne sellel olevat aega või rohkem kui kuus tundi enne seda samal sekundil sellise reaga: see on ennustus, mitte skaneering. Ajalugu algab siis tekstiga „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“, kuni pakk on kohale toimetatud või tagastatud ning „Show them“ loetleb need read hallina, igaühe juures „Predicted for“ ja päev, kuni päev on ees, ning „Written in advance for“, kui see on möödas; need ei lähe kunagi arvesse skaneeringuna, ei muuda olekut ega saada teavitust. Kui mõni neist on kohaletoimetamine, mille aeg on käes, ja ükski skaneering ei ütle, et pakk on kohale toimetatud või tagastatud, lisab Peek oleku alla: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.“ Huaya ei anna kättetoimetamiskuupäeva, seega Peek seda ei näita.

Huaya kirje ei anna Peekile ühtegi tarnefirmat ega numbrit, mida edasi jälgida, seega jääb Peek Huaya jälgija juurde, mille ajalugu lõpeb üleandmisreaga või sellele järgnevate USA vedaja skaneeringutega, kohati kuni kättetoimetamiseni; ainult DHL-i kaudu läbi Saksamaa mineval liinil või Mehhiko liinil liigub see edasi DHL-i või J&T Expressi skaneeringutega, mida Huaya kopeerib. Ülejäänud osa jälgimiseks lisa müüjalt saadud kohaliku vedaja number teise pakina.

Peek loeb mõlemad tolliread teel olevaks, sest need teatavad tollivormistusest, mitte kinnipidamisest, kuid hiinakeelse rea `航班落地，清关中` (maandunud, tollivormistus pooleli) olekuks „At customs“. Seega annab „Important steps“ (kättetoimetamine, järeletulemine, toll, ebaõnnestunud katsed ja tagastused) Huaya enda ridadest märku ainult selle ühe kohta ning „Delivery only“ jääb vaikseks. DHL-i ja J&T Expressi kopeeritud skaneeringud ning USA vedaja skaneeringud teavitavad nagu iga teise vedaja omad: kättetoimetamisringist ja kättetoimetamisest ka seadega „Delivery only“.

## Küsimused Huaya Expressi jälgimise kohta

### Mis on Huaya Express (华亚运通)?

See on 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), Guangzhou ekspediitor, mis saadab pakke Shopify poodide, Vova, DHgate'i ja Facebooki müüjate eest. Selle sait ütleb, et ettevõte kasutab peamiselt China Posti, oma tollimakse sisaldavaid liine USA-sse ja Euroopasse, tundliku kauba liine ning nelja suurt kiirkullerfirmat.

### Kuidas Huaya Expressi jälgimisnumber välja näeb?

Huaya ei avalda numbrivormingut; Peeki tuntud saatelehed on 18 tähemärki pikad: `HYYT`, kaksteist numbrit ja `GZ`. Kleebi see ülalolevasse kasti Peekis (mis tunneb Huaya Expressi kohe ära) või ava Huaya jälgija hyytgz.com ülamenüü 物流跟踪 lingi kaudu.

### Miks minu Huaya jälgimine peatus real „It has been handed over to the service provider.“?

Huaya lõik lõpeb niipea, kui sinu riigi kohalik vedaja võtab paki pärast imporditolli peale. Huaya ei nimeta seda vedajat ega tema numbrit isegi siis, kui edastab USA vedaja skaneeringuid (kohati kuni olekuni `Delivered`); ainult DHL-i kaudu läbi Saksamaa minev liin ja Mehhiko liin, mille DHL-i ja J&T Expressi skaneeringuid see kopeerib, ning Early Birdi nimetav Rootsi liin ütlevad, kes kohale toimetab. Küsi müüjalt vedaja nime ja numbrit.

### Kellega võtta ühendust kadunud või hilineva Huaya Expressi paki korral?

Võta ühendust poe või turuplatsiga, kust ostsid: Huaya kahjunõuete tingimused on kirjutatud saatjatele ning hyytgz.com loetleb ainult Hiina mobiilinumbrid (`18039073131`, `19927659392`, `15659593733`), QQ Maili aadressi (`2065332407@qq.com`) ja kaebuste vormi, kõik hiina keeles, ilma ühegi saajatele mõeldud leheta.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (avaleht)](http://hyytgz.com/) – ettevõtte nimi ja logo, teenindatavad poed, põhiteenused, 物流跟踪 lingid (hiina- ja ingliskeelne jälgija, 17TRACK), teenindusliin, ettevõtte e-post, Baiyuni aadress
- [Huaya Express: 欧洲双清包税小包 (Euroopa ja Ühendkuningriigi liinid)](http://hyytgz.com/ywfw.php?id=21) – Ühendkuningriigi liinid USA tekstiga, mis lõpevad USPS-iga; kahjunõuete tingimused saatjatele
- [Huaya Express: 澳大利亚专线小包 (Austraalia liin)](http://hyytgz.com/ywfw.php?id=27) – Austraalia liin lennutatud USA-sse USPS-ile; kahjunõuete tingimused saatjatele
- [Huaya Express: 投诉建议 (kaebused ja ettepanekud)](http://hyytgz.com/message.php) – vormi väljad
- [Huaya Express: 关于我们 (meist)](http://hyytgz.com/about.php) – sisu puudub
- [Huaya Express: 服务网点 (esindused)](http://hyytgz.com/outlets.php) – sisu puudub
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ingliskeelne ettevõtte nimi, jälgija aadress ja lingid, HYYT kuju, skaneeringute sõnastused ja tähendused (USA vedaja omad kuni olekuni `Delivered`, kohale toimetava vedaja rida enne vastuvõtupunkti), Pekingi kell (kohalik kell DHL-i kopeeritud skaneeringutele ja USA vedaja skaneeringutele USA linnas, México aeg J&T Expressi kopeeritud skaneeringutele), kontrollist hilisema ajaga read, vastus tundmatule numbrile, otsing viite järgi, kohale toimetavat vedajat ei nimetata, mida Peek näitab
:::
