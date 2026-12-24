---
title: 17FEIA paki jälgimine: FEI…YQ numbrid, staatused ja tarne
description: Jälgi Hiinast tulevat 17FEIA (一起飞) pakki: 17-märgiline FEI…YQ kood, "Awaiting carrie scan" ja tollistaatused, DPD/DHL/FedEx üleandmine ja tugi.
slug: 17feia-paki-jalgimine
published: 2026-12-05
updated: 2026-12-25
---

Jälgi Hiinast tulevat 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) pakki, kleepides selle 17-märgilise `FEI…YQ` numbri (`FEI`, kaks tähte nagu `SZ`, kümme numbrit ja `YQ`) ülalolevasse kasti või lehele www.17feia.com. 17FEIA saadab pakid välja oma Shenzheni või Shanghai ladudest, läbib imporditolli ja annab kohaletoimetamise üle kohalikule partnerile — kui selle kirje nimetab DPD Germany, DHL-i või FedExi koos partneri numbriga, jälgib Peek üleandmist automaatselt.

## 17FEIA jälgimisnumber: milline see välja näeb

Peek tunneb 17FEIA numbreid kujul FEI, kaks tähte, kümme numbrit ja YQ: kokku 17 märki. Shenzhenist lähtuvate saadetiste puhul on kaks tähte pärast FEI-d SZ. Kõik allolevad näited on väljamõeldud:

| Number | Mis see on |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, kaks tähte, kümme numbrit ja YQ: 17FEIA number. Peek nimetab 17FEIA ainuüksi numbri põhjal. |
| `FEISZ482910573YQ` | Ainult üheksa numbrit: ei vasta 17FEIA kujule. Kontrolli, kas mõni number on puudu. |
| `FEISZ4829105736AB` | Lõpus on kaks muud tähte kui YQ. Peek ei nimeta 17FEIA-d ainuüksi numbri põhjal, kuid küsib 17FEIA jälgijalt, kas pakk on seal olemas. |
| `HHWKG4829105736YQ` | YQ, kuid ees on HHW: [HuaHan Logistics](carrier:huahan)i number. |

Peekis ei loe väiketähed, tühikud ega sidekriipsud.

**Kust seda leida.** Tarne e-kirjast, oma tellimuse lehelt või edasisaatja kontolt, kui kasutasid edasisaatjat. Vastasel juhul vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number). Hiljem võib 17FEIA kirje anda Peekile ka kohaletoimetava vedaja enda numbri.

## 17FEIA jälgimisstaatuste selgitus

17FEIA kirje lisab enamikule ridadele lühikese hiinakeelse sildi ja tekstirea, uusimad eespool. Peek kuvab ingliskeelse teksti ja loeb etapi sildilt. 17FEIA enda read selles järjekorras, nagu pakk neid tavaliselt läbib:

| 17FEIA ütleb | Mida see sinu jaoks tähendab | Peek kuvab |
| --- | --- | --- |
| `Item information received.` | 17FEIA-l on paki andmed, mitte veel pakk ise. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Teel 17FEIA lattu, kus seda veel ei ole. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIA ladu Shenzhenis või Shanghais sai paki kätte. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Ladu ootab, et saadetise tellinud 17FEIA klient kinnitaks tellimuse. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Tellimus on kinnitatud. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Pakk lahkus laost. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Pakki deklareeritakse Hiinas ekspordiks — tavapärane samm enne lendu. Toll ei pea seda kinni ja see ei ole sinu riigi toll. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Lend väljus Hiinast. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Vahepeatus teel, seejärel järgmine lend. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Maandus seal, kus pakk läbib imporditolli. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Tollimaakler võttis saadetise tollivormistuseks oma lattu. See ei ole kohaletoimetamine sinule. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Imporditoll kontrollib seda. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Pärast lennu maandumist tollisadamas kontrollib imporditoll saadetist ega ole seda veel vabastanud. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Imporditoll lasi selle läbi. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Üle antud kohaletoimetava vedaja depoosse. Järgneb selle vedaja esimene skannimine ("carrie" on jälgija enda kirjapilt). | "In transit" |

**Kaks rida, mis midagi ei muuda.** `Estimated departure date:` koos kuupäevaga on enne lendu kirjutatud plaan, mitte skannimine: Peek jätab selle välja. `Flight delayed.` (`航班延误`) tähendab, et lend hilineb: Peek säilitab eelmise rea staatuse.

**Edenemisriba.** 17FEIA jälgimislehel on ka riba alates 仓库收货 (vastuvõtt laos) läbi 飞机起飞 (lennuk tõusis õhku) ja 飞机落地 (lennuk maandus) kuni 成功签收 (allkirjastatud). Peek ei kopeeri riba, kuid kuvab sildiga 成功签收 rea staatusena "Delivered".

**Kohaletoimetava vedaja read.** Pärast üleandmist võib 17FEIA jälgija edasi anda kohaletoimetava vedaja skannimisi sildiga 运输途中 (teel), selle vedaja sõnadega ja kohaga, näiteks DHL-i `The international shipment has been processed in the export parcel center`. Peek loeb neid sõnastuse järgi: vastuvõtt jääb "In transit", samas kui kulleri kätte minek või kohaletoimetamine viib staatust edasi.

**Miks kellaajad tunduvad vales järjekorras.** Hiina laosammud on Pekingi aja järgi (UTC+8), talvel 8 tundi Londonist ja 13 tundi New Yorgist ees. Kohaletoimetava vedaja skannimised on kohaliku aja järgi. Lennu- ja tolliread ei nimeta kohta ning ajavöönd, mille 17FEIA neile annab, ei ole alati nende oma. Lähtu ridade järjekorrast.

## Kes tarnib 17FEIA pakke

Pärast imporditolli annab 17FEIA paki üle vedajale, kes viib selle sinuni. Lehel [17feia.com](https://www.17feia.com/) reklaamib 17FEIA kohaletoimetamist alates 7 päevast Euroopas, 6 päevast Ühendkuningriigis ja 12 päevast USA-s.

**Mida Peeki kood näitab.** Peek tunneb kolme nime, mida 17FEIA oma partneritele annab: DPD-DE tähistab [DPD Germany](carrier:dpd-de), DE-DHL tähistab [DHL](carrier:dhl)-i Saksamaal ja FEDEX-GROUND tähistab [FedEx](carrier:fedex)it. Ta loeb 17FEIA kirjest viis sihtriiki: Saksamaa, Prantsusmaa, Holland, Poola ja Ameerika Ühendriigid. Üks ajalugu Peeki koodis näitab, kuidas DHL Saksamaal võtab vastu Prantsusmaale suunduva paki, et anda see üle seal tarnivale ettevõttele.

**Ebaõnnestunud tarne.** Katsete arv ja kättesaamine järgivad kohaletoimetava vedaja reegleid: küsi temalt tema enda numbriga. Vaata [ebaõnnestunud tarne](guide:missed-delivery).

**Toll EL-is.** Väljastpoolt EL-i veebist ostetud kaupadele kehtib alates 1. juulist 2026 €3 tollimaks kaubaartikli kohta kuni €150 väärtusega pakkidele ning alates 1. novembrist 2026 €2 liidu käitlustasu kaubaartikli kohta väärtusest olenemata. Kaubaartikkel tähendab kaupu, millel on sama tariifne klassifikatsioon, kirjeldus ja vajaduse korral päritolu. Peek ei saanud kontrollida, kuidas neid 17FEIA paki puhul sisse nõutakse: küsi müüjalt või oma edasisaatjalt, kas sinu hind sisaldas neid. Mujal sõltub makstav summa sinu riigist. Kuni imporditoll saadetist kontrollib ega ole seda vabastanud, näitab 17FEIA kirje `Customs inspection in Progress, Release Pending.` Vaata [tollis kinni peetud pakid](guide:customs) ja enne SMS-i või e-kirja peale maksmist [petusõnumid pakitarne kohta](guide:delivery-scam-texts).

## 17FEIA pakk ei uuene, on kadunud või tagastatud

17FEIA töötab selle jaoks, kes saadetise tellis: müüja või edasisaatja, keda kasutasid. Hilinenud, kadunud, kahjustatud või tagastatud paki korral võta esmalt ühendust nendega.

**Numbrit ei leitud.** Numbri puhul, mida ta ei tunne, ei näita 17FEIA jälgija mingit edenemist. Pakk näitab "Waiting for 17FEIA" ja Peek jätkab kontrollimist. Kui 17FEIA ei tunne numbrit ka kahe päeva pärast ja miski muu pole selle kohta vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Kontrolli numbrit saatmisteate põhjal: FEI, kaks tähte, kümme numbrit, YQ.

**Kinni real `The order has information pending customer confirmation.`** Kui kasutasid edasisaatjat, kontrolli seal oma kontot või sõnumeid. Vastasel juhul küsi müüjalt.

**Vaikus pärast lendu.** Pärast rida `Flight has departed.` ei pruugi päevade kaupa midagi uut tulla. Nelja päeva pärast ilma uue reata märgib Peek paki selle rea päevaga ("No tracking update since Mon 12 Oct"). Vaata [miks jälgimine lakkab uuenemast](guide:tracking-not-updating) ja [Hiinast tulevate pakkide jälgimine](guide:tracking-from-china).

**Kohale toimetatud, kuid midagi ei tulnud.** Vaata oma kodu ümbrus üle ja küsi naabritelt, seejärel kohaletoimetavalt vedajalt ja müüjalt. Vaata [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud või tagastatud.** Küsi müüjalt või edasisaatjalt raha tagasi või uut pakki. Vaata [kadunud pakid](guide:lost-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

## 17FEIA kontakt ja klienditugi

Lehel [17feia.com](https://www.17feia.com/) annab 17FEIA (23. detsembri 2026 seisuga) telefoni `400-880-9976`, mis on Hiina teenindusnumber, e-posti `info@17feia.com` ja Shanghai kontori aadressi: `上海市闵行区中春路7001号明谷科技园G栋7层`. Oma tellimuse kohta küsi müüjalt või edasisaatjalt, kes saadetise tellis: nemad on 17FEIA kliendid. Kohaletoimetamise kohta küsi kohaletoimetavalt vedajalt.

## Jälgi 17FEIA pakki Peekiga

[Peek](/) nimetab 17FEIA kohe FEI…YQ numbri põhjal ("Detected carrier"): ükski teine Peeki jälgitav vedaja seda kuju ei kasuta. Toimib ka link 17FEIA jälgimislehele numbriga pärast `orderNumber=`. Postiindeksit ega kontot ei ole vaja.

Kleebi siiski iga muu number, näiteks kohaletoimetava vedaja oma: Peek jälgib enam kui 5 500 vedajat. Kui kuju sobib mitmele vedajale, ühelegi kindlalt mitte, kuvab Peek ümberringi küsides "Checking tracking services…"; kui see ei sobi ühelegi, otsib Peek selle üles kohe, kui paki lisad. Vedaja ise määramiseks puuduta "Change" ja otsi 17FEIA, Feia või 一起飞 või kasuta juba lisatud pakil "Change carrier". Peek küsib 17FEIA-lt ainult numbrite kohta, mis koosnevad osadest FEI, kaks tähte, kümme numbrit ja kaks tähte: muu numbri korral ütleb rida, et 17FEIA "doesn’t issue numbers like this one".

Peek kuvab staatuse, iga rea 17FEIA inglise keeles koos kohaga, kus see on antud, ja sihtriigi. Ta loeb laosammud Pekingi aja järgi ja kohaletoimetava vedaja skannimised nende koha kohaliku aja järgi ning kuvab kellaajad sinu seadme ajavööndis. Lennu- ja tolliread ei nimeta kohta, nii et Peek võtab ümbritsevate ridade kella: Pekingi aeg kuni rida ütleb, et lend saabus, seejärel kohaletoimetava vedaja kell, kui 17FEIA edastab tema skannimisi, vastasel juhul sinu riigi kell. Need kellaajad võivad paar tundi erineda. Peek jätab välja edenemisriba, lähteriigi, postiindeksid ja kaalu. 17FEIA ei anna eeldatavat tarnekuupäeva, teenuse nime, saatja ega saaja andmeid ega kättetoimetamise tõendit.

Kui 17FEIA nimetab DPD Germany, DHL-i või FedExi selle vedaja kujuga numbriga, näitab pakikaart seda (näiteks "Delivery with DPD Germany") ja loetleb selle numbri pärast 17FEIA numbrit. Kuni sellel vedajal on ainult paki eelteade ilma oma skannimiseta, näitab kaart selle asemel "Announced to …, not received yet". Niipea kui see vedaja näitab skannimist, mis on vähemalt sama värske kui 17FEIA uusim, jälgib Peek pakki seal ja säilitab 17FEIA ajaloo. Kui 17FEIA jälgijat ei saa kätte, küsib Peek selle asemel jälgimisteenustelt ja kuvab nende ajaloo nende sõnadega.

Seni kui pakk on lahti või selle tarnepäeval koos sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja päeval, mil pakk läheb kulleri kätte, alates kell 6:00 kohaliku aja järgi kuni iga 2 minuti järel, seni kuni 17FEIA enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja päeval, mil pakk läheb kulleri kätte, kuni iga 15 minuti järel); muul ajal kord tunnis. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab endiselt "Label created" või "Received by carrier") kontrollib Peek kord tunnis, ja iga 6 tunni järel pärast seitset päeva ilma uudisteta staatuses "Label created". Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta võib sind teavitada valikutega "Every scan", "Important steps" või "Delivery only"; "Important steps" hõlmab tolli tollisadamas, mitte ekspordideklaratsiooni Hiinas. Peek ei saa sinu eest 17FEIA, müüja ega edasisaatjaga ühendust võtta.

## Küsimused 17FEIA jälgimise kohta

### Mis on 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) on Hiina piiriülene logistikaettevõte, mis võtab pakid vastu oma Shenzheni või Shanghai ladudes, saadab need välismaale lennuki või veokiga ja annab pärast imporditolli üle kohalikule vedajale. Selle veokirjad on 17 märki pikad: `FEI`, kaks tähte, kümme numbrit ja `YQ`.

### Kus ma saan jälgida FEI…YQ numbrit?

Kleebi kogu 17-märgiline `FEI…YQ` number (või `17feia.com` link, mis sisaldab `orderNumber=`) ülalolevasse kasti Peekis, mis tuvastab 17FEIA kohe, või otsi seda otse lehel www.17feia.com.

### Mida tähendab "Arrived at delivery hub，Awaiting carrie scan." 17FEIA jälgimisel?

Imporditoll on lõppenud ja 17FEIA on viinud paki kohaliku tarnevedaja depoosse ("carrie" on 17FEIA kirjapilt), kus see ootab tolle vedaja esimest skannimist. Kui kohalik vedaja on selle skanninud, võib tema jälgija uueneda enne 17FEIA oma.

### Kes tarnib 17FEIA pakke pärast tolli?

Kohalik vedaja, kellele 17FEIA annab paki üle pärast impordivormistust. Peeki kood tunneb ära üleandmised DPD Germany (`DPD-DE`), DHL-i Saksamaal (`DE-DHL`) ja FedExi (`FEDEX-GROUND`) kätte, kui 17FEIA kirje sisaldab seda vedajat ja numbrit; vastasel juhul küsi müüjalt või edasisaatjalt.

### Kellega võtta ühendust, kui minu 17FEIA pakk on kinni või kadunud?

Võta ühendust müüja või edasisaatjaga, kes saadetise tellis: nemad on 17FEIA klient (selle veebisaidil on telefon `400-880-9976` ja e-post `info@17feia.com`). Kui kohalik vedaja on paki skanninud, võta kohaletoimetamise asjus ühendust selle vedajaga.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tollimaks kaubaartikli kohta kuni €150 alates 1. juulist 2026, €2 liidu käitlustasu alates 1. novembrist 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 kaubaartikli kohta väärtusest olenemata, mis on kaubaartikkel
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimed, numbrikuju ja väljumised Shenzhenist, jälgija ja link, sildid, read ja etapid (sh tollikontroll), edenemisriba, laod, kellad, partnerid, sihtkohad, mida Peek loeb, üleandmine
:::
