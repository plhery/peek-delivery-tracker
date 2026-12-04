---
title: Ozoni jälgimine: tellimusnumbrid ja staatused eesti keeles
description: Jälgi Ozoni (Ozon Rocket) tellimust: sidekriipsudega tellimusnumbrid, venekeelsed tarne- ja tollistaatused tõlgituna, väljastuspunktid ja tracking.ozon.ru.
slug: ozon-logistics-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

Jälgi Ozoni (Ozon Rocket / Ozon Доставка) tellimust Venemaal, Valgevenes või Kasahstanis, kleepides oma tellimusnumbri **koos sidekriipsudega** (kolm numbrirühma nagu 8-4-1 või 10-4-1, või kood algusega `PL-`) ülalolevasse lahtrisse või aadressil `tracking.ozon.ru`. Peek loeb Ozoni jälgimissüsteemi otse ilma kontota ja näitab ingliskeelseid staatusesilte Ozoni venekeelsete sammude kõrval; allolevad tabelid selgitavad Ozoni tarne-, väljastuspunkti- (`Заказ в пункте выдачи`) ja tollisamme.

## Ozoni jälgimisnumber: kuidas see välja näeb

Peek tunneb Ozoni puhul kahte kuju ja mõlemad kirjutatakse sidekriipsudega. Sidekriipsud on olulised: ilma nendeta näevad numbrid välja nagu teiste vedajate koodid. Väljamõeldud numbritega:

| Number (väljamõeldud) | Mis see on |
| --- | --- |
| `48291057-0362-1` | 8 numbrit, 4 numbrit ja 1 number sidekriipsudega ühendatult. Peek tunneb selle kuju järgi kohe ära Ozoni. |
| `4829105736-2841-2` | Sama, aga alguses on 10 numbrit. Peek tunneb ka selle puhul Ozoni ära. |
| `4829105703621` | Esimene number ilma sidekriipsudeta või tühikutega sidekriipsude asemel. DPD France’il, Ukrposhtal ja teistel vedajatel on 13-kohalised numbrid, seega ei ütle pelgalt numbrid Peekile, et tegu on Ozoniga. Kui lisad selle Venemaalt, Valgevenest või Kasahstanist, küsib Peek esmalt Ozonilt, kas see numbrit tunneb; mujalt küsib ta Ozonilt viimasena, kui teised vedajad ja jälgimisteenused pole seda leidnud. Kirjuta sidekriipsud tagasi või vali Ozon ise (allpool). Sama kehtib 15 numbri kohta — pikkus, mida kasutavad FedEx ja teised. |
| `PL-482910-57362` | `PL`, 6 numbrit ja seejärel veel tähti või numbreid koos sidekriipsudega. Peek tunneb ära Ozoni. |
| `PL-482910-5736` | `PL` ja täpselt 10 numbrit on ka Amazoni numbrite kuju. Peek peab seda [Amazoni](carrier:amazon-logistics) numbriks ega luba sellele Ozoni valida, mistõttu ta ei saa seda Ozoniga jälgida. |

Väiketähed ei loe: `pl-` töötab nagu `PL-`. Ei leia oma numbrit? Vaata [kuidas leida jälgimisnumber](guide:find-tracking-number) (inglise keeles) ja [jälgimisnumbrite kujud](guide:tracking-number-formats) (inglise keeles).

## Ozoni jälgimisstaatuste tähendus

Peeki kood loetleb sammud, mida Ozoni jälgimine näitab vene keeles. Peek loeb seda jälgimissüsteemi ja näitab neid samme samade venekeelsete sõnadega, välja arvatud `Заказ в работе`, `Заказ на пути к границе страны назначения` ja `Заказ прибывает на приграничный пункт`, mille ta välja jätab (vaata „Jälgi Ozoni tellimust Peekiga“).

**Riigisiseselt.** Ligikaudu selles järjekorras, nagu tellimus need saab:

| Ozon ütleb | Mida see sulle tähendab |
| --- | --- |
| `Передается в доставку` | Müüja on su tellimuse pakkinud ja annab seda kohaletoimetamiseks üle. Ozonil ei pruugi seda veel käes olla. |
| `Заказ принят перевозчиком.` | Vedaja on tellimuse vastu võtnud: see on teel. |
| `Заказ отправили на сортировочный терминал`, `Заказ отправлен на сортировочный терминал.` | Saadeti sorteerimiskeskusesse. |
| `Заказ покинул сортировочный терминал.` | Lahkus sorteerimiskeskusest. |
| `Заказ ожидает отправки в город получателя.` | Ootab edasisaatmist sinu linna. |
| `Заказ везут в город получателя` | On teel sinu linna. |
| `Заказ везут` | On teel. |
| `Заказ передали в курьерскую доставку` | Anti üle kullertoimetusele. Kuller helistab sulle seejärel aja kokkuleppimiseks. |
| `Заказ в пункте выдачи` | On sinu väljastuspunktis. Mine sellele järele. |
| `Заказ получен в пункте выдачи.` | Võtsid selle väljastuspunktist või postkontorist välja: kohale toimetatud. |
| `Заказ успешно доставлен получателю.` | Kohale toimetatud. Ozoni jälgimine ütleb nii siis, kui tellimus ei läinud väljastuspunkti ega postkontorisse, näiteks kui selle toob kuller. |
| `Заказ отменён` | Tellimus tühistati. |
| `Заказ в работе` | Tellimus on töös. Ozoni jälgimine näitab seda kohatäitena, mitte teekonna sammuna. |

**Teisest riigist.** Välismaalt saadetud tellimus saab lisaks tollisamme, ligikaudu selles järjekorras:

| Ozon ütleb | Mida see sulle tähendab |
| --- | --- |
| `Заказ везут на таможню в стране отправления` | On teel tolli riigis, kust see saadeti. |
| `Заказ привезли на таможню для экспортного таможенного оформления` | On selles riigis eksporditollis. |
| `Заказ покинул зону экспортного таможенного оформления` | Lahkus eksporditollist. |
| `Заказ на пути к границе страны назначения` | On teel sinu riigi piiri poole. |
| `Заказ прибывает на приграничный пункт` | Saabub piiripunkti. |
| `Заказ привезли в страну назначения` | On jõudnud sinu riiki. |
| `Заказ передан на импортное таможенное оформление.` | Anti sinu riigis üle imporditolli. |
| `Заказ проходит импортное таможенное оформление` | Läbib imporditolli. |
| `Заказ выпущен импортной таможней.` | Imporditoll vabastas saadetise: jälle teel. |
| `Импортная таможня задержала заказ` | Imporditoll hoiab tellimust täiendavaks kontrolliks kinni. |

## Kuidas Ozon kohale toimetab: kuller või väljastuspunkt

Sammud näitavad, mil viisil su tellimus tuleb.

**Ukseni.** Pärast sammu `Заказ передали в курьерскую доставку` toob kuller tellimuse kohale ja helistab sulle enne aja kokkuleppimiseks. Viimane samm on `Заказ успешно доставлен получателю.`

**Väljastuspunkti.** Oota sammu `Заказ в пункте выдачи`, seejärel mine sellele järele. Kui oled paki kätte saanud, näitab Ozoni jälgimine `Заказ получен в пункте выдачи.` Samad sõnad ilmuvad ka siis, kui võtad tellimuse välja postkontorist.

Peek ei saanud Ozoni veebilehte lugeda, seega ei anna see leht tarneaegu, lahtiolekuaegu, hoiutähtaegu ega kättetoimetamiskatsete reegleid. Küsi nende kohta Ozonilt. Vaata ka [välja võtmata pakid](guide:uncollected-parcel) (inglise keeles) ja [ebaõnnestunud kättetoimetamised](guide:missed-delivery) (inglise keeles).

**Välismaalt.** Ülaltoodud tollisammud näitavad, kus teisest riigist tulev tellimus asub. See leht ei anna tollireegleid ega tasusid: Peek ei saanud neid ametlikult lehelt kontrollida. Vaata [tollis kinni peetud pakid](guide:customs) (inglise keeles).

## Ozoni tellimus ei saabu või jälgimine seisab

**Veel mitte midagi või ainult `Передается в доставку`.** Müüja ei pruugi olla tellimust veel üle andnud või Ozoni jälgimisel pole numbrit veel kirjas. Peek jätkab küsimist. Kui lisasid numbri ilma sidekriipsudeta, vali sellele Ozon valikuga „Change carrier“.

**Peek on Ozoni jälgimisest maas.** Kui Ozoni jälgimine Peekile ei vasta, täidab lünga mõni jälgimisteenus ja see võib Ozonist maha jääda. Võrdle lehega `tracking.ozon.ru`, enne kui muretsed.

**Päevi pole uut sammu.** Kui uusim samm on neli või enam päeva vana ajal, mil Peek näitab „Label created“, „Received by carrier“ või „In transit“, märgib Peek selle vastava sammu kuupäevaga: „No tracking update since Mon 12 Oct“. Rohkem lehel [miks jälgimine enam ei uuene](guide:tracking-not-updating) (inglise keeles).

**`Импортная таможня задержала заказ`.** Toll kontrollib tellimust. Oota sammu `Заказ выпущен импортной таможней.` Kui pikka aega midagi ei muutu, küsi selle kohta Ozonilt.

**`Заказ отменён`.** Tellimus tühistati, nii et see ei tule kohale. Küsi Ozonilt või poelt, kust ostsid, raha tagastamise kohta.

**Kohale toimetatud, aga midagi ei tulnud.** Kontrolli, kas keegi võttis selle sinu eest vastu, ja võta seejärel ühendust Ozoniga. Rohkem lehel [kohale toimetatud, aga kätte saamata](guide:delivered-not-received) (inglise keeles).

**Kadunud.** Võta oma tellimuse asjus ühendust Ozoni või poega, kust ostsid. Vaata [kadunud pakid](guide:lost-parcel) (inglise keeles).

## Ozoni klienditeenindus ja kontakt

Peek ei saanud Ozoni veebilehte lugeda, seega ei loetle see leht telefoninumbrit ega e-posti aadressi: Peek annab ainult kontaktid, mida on saadud lugeda vedaja enda lehtedelt. Ozoni jälgimine on `tracking.ozon.ru`.

Ozonist ostetud tellimuse puhul võta ühendust Ozoniga. Teisest poest tellitud paki puhul küsi esmalt sealt poest: tema tellis veo.

## Jälgi Ozoni tellimust Peekiga

[Peek](/) jälgib Ozoni numbrit ainult numbri enda järgi: pole vaja kontot, telefoninumbrit ega koodi.

- **Koos sidekriipsudega.** Peek määrab kohe Ozoni („Detected carrier“) ja salvestab paki Ozoni alla.
- **Ilma sidekriipsudeta.** Peek ei saa ainult numbrite järgi vedajat öelda. Kleebi see siiski: Peek jälgib üle 4500 vedaja. Samal ajal kui ta küsib selle kujuga numbreid kasutavatelt vedajatelt ja jälgimisteenustelt, näitab ta „Checking tracking services…“. Venemaalt, Valgevenest või Kasahstanist lisatuna on Ozon neist esimene; mujalt küsib Peek Ozonilt viimasena, kui teised vedajad ja jälgimisteenused pole numbrit leidnud. Kui jälgimisteenused nimetavad kuupäevastatud sammudega Ozoni, paneb Peek paki ise Ozoni alla. Või vajuta „Change“ ja otsi Ozon. Juba lisatud pakil kasuta „Change carrier“.
- **Link.** Kleebi `tracking.ozon.ru` link koos numbriga (`track=`) või `rocket.ozon.ru` jälgimislink (`SearchId=`), ja Peek jälgib seda numbrit Ozoniga.

**Kust sammud tulevad.** Peek loeb Ozoni jälgimissüsteemi ja näitab iga sammu Ozoni venekeelsete sõnadega nagu ülalolevates tabelites, koos kellaaja ja Ozoni eeldatavate tarnekuupäevadega. Peek hoiab alles ajavööndi, mille Ozon kellaajaga kaasa annab, loeb ajavööndita kellaaja Moskva ajaks ja näitab neid sinu seadme ajavööndis; aadressil `peektracker.com` ning iPhone’i ja Androidi rakendustes lõpeb ajalugu reaga „Times are in your time zone:“ ja selle nimega. Ozon ei anna sammule asukohta, nii et kaarti pole. Kuni Ozoni jälgimine numbrit tunneb, näitab Peek „Waiting for Ozon“ või ilma vedajata lisatud numbri puhul „No tracking history yet“. Kui Ozoni jälgimine Peekile ei vasta, küsib Peek selle asemel jälgimisteenustelt — järgemööda ParcelsApp, Ship24 ja 17TRACK — ja näitab esimese paki leidnud teenuse ajalugu selle teenuse sõnadega, mis võib lehest `tracking.ozon.ru` maha jääda. Peeki enda Ozoni päring ei võta `PL-`-numbrit: Peek näitab sellele „Check the tracking number“, kuni mõni jälgimisteenus paki leiab.

**Link paki lehel.** „Open the Ozon website“ avab numbri Ozoni jälgimislehel. Kui mõni jälgimisteenus täitis lünga, avab link selle asemel tolle teenuse, näiteks „Open the ParcelsApp website“.

**Teise vedaja pakk.** Peek hoiab Ozoni numbrit ilma sidekriipsudeta. Kuni Ozoni jälgimine pole pakki näidanud, küsib tulemusteta päring paki esimesel 30 päeval ja enne jälgimisteenuseid ka mõnelt vedajalt, kelle numbrites on sama palju kohti, näiteks Ukrposhtalt ja Delhiverylt 13 puhul või Hermes Germanylt ja BRT-lt 15 puhul. Kui mõni neist näitab paki liikumist, tõstab Peek paki sinna üle ja näitab „Swapped automatically from Ozon“.

**Teine vedaja toimetab kohale.** Kui jälgimisteenus nimetab sinu pakile teise vedaja koos tolle numbriga ja Peek loeb tolle vedaja enda jälgimist, küsib Peek ka temalt. Kui see näitab vähemalt sama värsket skaneeringut kui teenuse viimane, jälgib Peek pakki edasi sealt.

**Kontrollid ja teavitused.** Kui hoiad paki lahti või selle tarnepäeval sisselülitatud teavitustega ja Ozoni jälgimine vastab, kontrollib Peek kuni iga 10 minuti järel; muidu ja pärast kahte uudisteta päeva (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kord tunnis. Kui pakki näitab jälgimisteenus, kontrollib Peek seda kord tunnis ja päeval, mil pakk läheb kohaletoimetamisele, kuni iga 15 minuti järel, kui hoiad selle lahti või teavitused on sees. Kui ööpäev möödub uue sammuta, kontrollib ta iga 3 tunni järel. Mõlemal juhul kontrollib ta pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta saab teavitada sind valikutega „Every scan“, „Important steps“ või „Delivery only“. Väljastuspunkti puhul vali „Important steps“: „Delivery only“ ei ütle sulle, millal tellimus on järeletulemiseks valmis. Peek ei saa sinu eest Ozoni ega müüjaga ühendust võtta.

## Küsimused Ozoni jälgimise kohta

### Kuidas Ozoni jälgimisnumber välja näeb?

Peek seob Ozoniga kaks kuju, mõlemad sidekriipsudega: kolm numbrirühma — 8 või 10 numbrit, siis 4, siis 1 — nagu `48291057-0362-1`, ning numbrid algusega `PL-`, nagu `PL-482910-57362`. Kirjuta sidekriipsud: ilma nendeta ei saa Peek aru, et number on Ozoni oma.

### Miks Peek minu Ozoni numbrit ära ei tunne?

Sa kirjutasid selle tõenäoliselt ilma sidekriipsudeta või tühikutega. Kirjuta see uuesti kujul `48291057-0362-1` oma numbritega või vajuta „Change“ ja vali Ozon.

### Mida tähendab „Заказ в пункте выдачи“ Ozoni jälgimises?

Sinu tellimus on jõudnud väljastuspunkti ja ootab järeletulemist (vali Peekis „Important steps“ teavitused, et kuuleksid sellest kohe saabumisel). Kui oled selle välja võtnud, näitab Ozon `Заказ получен в пункте выдачи.`

### Kas ma saan Ozoni tellimust inglise keeles jälgida?

Jah. Kleebi sidekriipsudega tellimusnumber Peeki, et näha ingliskeelseid etapisilte („In transit“, „At customs“, „Ready for pickup“, „Delivered“) ja eeldatavaid tarnekuupäevi Ozoni venekeelse skaneerimisajaloo kõrval, kõik teisendatuna sinu seadme ajavööndisse.

### Mida tähendavad „Импортная таможня задержала заказ“ ja „Заказ отменён“?

`Импортная таможня задержала заказ` tähendab, et imporditoll hoiab piiriülest tellimust täiendavaks kontrolliks kinni — oota sammu `Заказ выпущен импортной таможней.` või võta Ozoniga ühendust, kui see jääb seisma. `Заказ отменён` tähendab, et tellimus tühistati, seega küsi Ozonilt või poelt raha tagasi.

:::sources
- [Universal Parcel Scraper: Ozon](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ozon-logistics) – nimed, riigid, kaks numbrikuju ja nende sidekriipsud, tracking.ozon.ru ja rocket.ozon.ru lingid, mida Peek loeb aadressilt tracking.ozon.ru ja välja jätab, Ozoni jälgimise venekeelsed sammud ja nende tähendus, kulleri kõne, kättesaamine väljastuspunktist või postkontorist
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – 13 ja 15 kohaga numbreid jagavad vedajad, Amazoni numbrid, jälgimisteenuste järjekord, paki esimesel 30 päeval küsitavad vedajad, jälgimisteenuse nimetatud üleandmised
:::
