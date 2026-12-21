---
title: JCEX paketin seuranta: JCZ-numerot, tilat ja toimittaja
description: Seuraa Kiinasta tulevaa JCEX-pakettia: miltä JCZ-rahtikirjanumero näyttää, mitä kukin tila tarkoittaa, kuka toimittaa maassasi ja yhteystiedot.
slug: jcex-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) on kiinalaisessa Hangzhoussa toimiva logistiikkayhtiö, joka kuljettaa verkkokauppiaiden paketteja ulkomaille ja luovuttaa ne viimeistä osuutta varten kohdemaan kuljettajalle, kuten [USPS:lle](carrier:usps) Yhdysvalloissa tai Colissimolle Ranskassa. Seuraa numeroa JCEX:n seurannassa, [track.jcex.com](https://track.jcex.com/), tai yllä olevassa ruudussa. Kauppa antaa sen tilauksesi toimitustiedoissa.

## JCEX-seurantanumero: miltä se näyttää

JCEX ei julkaise numeromuotoa. Sen rahtikirjanumerot alkavat JCZ:llä ja päättyvät DH:hon tai IN:ään. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 numeroa ja DH (tai IN, kuten `JCZ1234567890IN`): JCEX-rahtikirja. |
| `JCZ123456789DH` | Vain 9 numeroa: väärin kirjoitettu numero, ei JCEX-muoto. |

Pienet kirjaimet ja välilyönnit eivät vaikuta Peekissä. JCEX:n seuranta hyväksyy jopa 100 numeroa kerrallaan pilkuilla erotettuina.

**Mistä sen löytää.** Mikään JCEX:n sivu ei kerro, miten numero tavoittaa sinut. Myyjä tilaa kuljetuksen ja antaa numeron lähetyssähköpostissa tai tilaussivulla. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Toinen numero.** JCEX:n seuranta voi näyttää toisen numeron, `跟踪单号` (seurantanumero), rahtikirjan vieressä, kun JCEX täyttää sen. Peek ei lue sitä: kun USPS tai Colissimo toimittaa paketin, niiden skannaukset ilmestyvät sen sijaan JCEX:n historiaan.

## JCEX-seurantatilojen selitykset

JCEX:n seuranta on vain kiinaksi, mutta kunkin rivin teksti voi olla englanniksi, kiinaksi tai molemmilla UTC-poikkeaman, kellonajan ja paikan jälkeen. Rivit, joita vastaanottajat näkevät paketin tavallisessa järjestyksessä, sekä se, mitä Peek näyttää kunkin ollessa uusin:

| JCEX sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipment order info received` | Myyjä lähetti tilauksen JCEX:lle. Paketti ei vielä ole JCEX:llä. | "Label created" |
| `Arrive at the delivery point` | JCEX:n varasto Kiinassa on vastaanottanut paketin. Ei paikallinen noutopisteesi. | "In transit" |
| `Item outbound in sorting center` | Lähti JCEX:n lajittelukeskuksesta. | "In transit" |
| `Departed from origin facility to airport` | Matkalla lentokentälle. | "In transit" |
| `Flight dispatched（航班已飞）` | Lento on lähtenyt. | "In transit" |
| `Flight arrived（航班已落地）` | Laskeutui kohdemaahan. | "In transit" |
| `Customs held（清关中）` | Tuontitulli. Kiinankielinen osa tarkoittaa "tulliselvityksessä": ei välttämättä ongelma. | "At customs" |
| `Clearance processing complete（清关完成）` | Tullin läpi. | "In transit" |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Odottaa rekkaa toimittavalle kuljettajalle. | "In transit" |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Luovutettu toimittavan kuljettajan varikolle, ei sinulle. | "In transit" |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Toimittavalla kuljettajalla on paketti. | "In transit" |
| `out for delivery` | Jakelussa. | "Out for delivery" |
| `Delivered` | Toimitettu sinulle. | "Delivered" |

`The order information has been sent` ja `货物电子信息已经收到` tarkoittavat samaa kuin ensimmäinen rivi, ja `到达收货点(包裹已入库)` tarkoittaa, että JCEX:n keräyspiste kirjasi paketin sisään. `under clearance` on tuontitulli ja `CUSTOMS CLEARANCE COMPLETE` sen päättyminen. `InTransit_Arrival` ja `InTransit_Departure` merkitsevät Hongkongin keskusta ja `turck transferring（卡车运输中）` (JCEX:n kirjoitusasu) pakettia rekassa. Luovutuksen jälkeen tulevat toimittavan kuljettajan omat rivit: USPS:n englanniksi, kuten `Departed USPS Regional Facility`, `In Transit to Next Facility` ja `ARRIVAL AT POST OFFICE` (kaikki "In transit"), Colissimon ranskaksi. Colissimon `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (paikallisessa jakelutoimipaikassa valmisteltavana kierrokselle) näkyy tilana "Out for delivery", ja `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` tilana "Delivery attempted". `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` on vasta toimittavan kuljettajan tarra ennen kuin paketti on sillä: "Label created".

Rivien yläpuolella JCEX:n seuranta ryhmittelee jokaisen paketin yhteenvetotunnisteen alle, joka selitetään huomautuksessa: `收到信息` (odottaa noutoa), `运输中` (kuljetuksessa), `到达待取` (odottaa toimituspaikassa), `派送途中` (jakelussa), `投递失败` (epäonnistunut toimitusyritys), `可能异常` (mahdollinen ongelma), `运输过久` (pitkään kuljetuksessa ilman toimitusta) tai `查询不到` (seurantaa ei löytynyt).

Kaksi asiaa hämmentää. JCEX kirjaa luovutuksen toimittavan kuljettajan varikolle toimitetuksi, joten sen sivu voi merkitä paketin tilaan `已签收` (kuitattu), vaikka kyseisellä kuljettajalla on se yhä: lue uusimmat rivit. Lisäksi `Arrive at the delivery point` tulee alussa Kiinassa, ei lähelläsi.

## Kuka toimittaa JCEX-paketit

JCEX ei toimita maassasi itse. Sen sivuilla sanotaan, että pienet paketit (enintään 2 kg, lentoteitse) toimittaa posti ja painavammat pikapaketit posti tai kaupallinen kuriiri. JCEX:n seurannasta luetuissa historioissa USPS toimitti Yhdysvalloissa ja [La Posten](carrier:la-poste) pakettipalvelu Colissimo Ranskassa.

JCEX ei julkaise sääntöjä toimitusyrityksistä, saapumisilmoituksista, noutopisteistä tai säilytysajasta: ne kuuluvat toimittavalle kuljettajalle, ja sen rivit JCEX:n historiassa kertovat, mitä se teki. Yhdessä ranskalaisessa historiassa Colissimo kirjoitti, ettei voinut toimittaa pakettia ja veisi sen jakeluun uudelleen seuraavana päivänä (sunnuntaita ja pyhäpäiviä lukuun ottamatta). Peek ei näytä kyseisen kuljettajan omaa numeroa, joten pyydä se myyjältä, jos sinun täytyy järjestää toimitus uudelleen.

## JCEX-paketti ei saavu tai seuranta on jumissa

**Kuka toimii.** JCEX:n asiakkaita ovat sen kautta lähettävät myyjät. JCEX ei julkaise reklamaatioreittiä vastaanottajille, joten myöhästyneen, kadonneen, vahingoittuneen tai palautetun paketin kohdalla ota yhteyttä myyjään tai markkinapaikkaan, jolta ostit.

**Ei seurantaa vielä.** JCEX:n seuranta näyttää `查询不到` ilman rivejä sekä uudelle rahtikirjalle, jota ei ole vielä skannattu, että tuntemattomalle numerolle; Peek näyttää sillä välin "Waiting for JCEX". Jos JCEX:n vastaus listaa rahtikirjan, tila pysyy ensimmäiseen skannaukseen asti ilman kehotusta tarkistaa numero. Jos JCEX ei vieläkään tunne numeroa kahden päivän kuluttua eikä mikään muu ole vastannut siitä, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata. Joka tapauksessa, jos mikään ei muutu, tarkista numero myyjältä. Jos `Shipment order info received` on yhä ainoa rivi päivää myöhemmin, Peek huomauttaa, ettei myyjä ole vielä luovuttanut pakettia JCEX:lle: kysy myyjältä, milloin se tapahtuu.

**Ei päivitystä.** JCEX ei kerro, kuinka pitkän ajan jälkeen paketti lasketaan tilaan `运输过久`. Jos mikään ei liiku, kysy myyjältä, joka tilasi paketin ja voi kysyä JCEX:ltä. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [pakettien seuranta Kiinasta](guide:tracking-from-china); tullipysäytyksistä tai tuontimaksuista, joihin EU:ssa kuuluu nyt 2 € käsittelymaksu tuotetyyppiä kohti (voimassa 1. marraskuuta 2026 alkaen), katso [tulliin jääneet paketit](guide:customs).

**Toimitettu, mutta ei perillä.** Tarkista, että toimitusrivi tulee toimittavalta kuljettajalta eikä JCEX:n luovutuksesta. Jos tulee, katso [toimitettu mutta ei saatu](guide:delivered-not-received).

## JCEX-puhelinnumero ja asiakaspalvelu

Lokakuun 21. päivänä 2026 luetun tiedon mukaan JCEX ilmoittaa yhden kanavajoukon, kaikki Kiinassa:

- **Palvelulinja**: 400-887-1083, kiinalainen palvelunumero, klo 9.00–18.00 Kiinan aikaa maanantaista perjantaihin. Suljettu viikonloppuisin ja pyhäpäivinä.
- **Sähköposti**: cs@jcex.com.cn, jota sivuston alatunniste kutsuu valitusosoitteeksi.
- **WeChat**: asiakaspalvelutili, mainittu sivuston alatunnisteessa samoilla aukioloajoilla.
- **Pääkonttori**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Kiina.

Yhteystietosivu listaa myös myyjiä palvelevia toimipisteitä ympäri Kiinaa, mutta ei yhteystietoja ulkomaisille vastaanottajille. Tilauksesta kysy myyjältä; loppujakelusta toimittavalta kuljettajalta.

## Seuraa JCEX-pakettia Peekillä

[Peek](/) tunnistaa JCEX:n heti `JCZ…DH`- tai `JCZ…IN`-numerosta, jota mikään muu sen luettelon kuljettaja ei jaa. Myös track.jcex.com-linkki, jossa on `?nums=` ja numero, voidaan liittää. Peek seuraa vain JCEX:n JCZ-rahtikirjanumeroita: tilausnumerolle pyydä rahtikirjanumero myyjältä.

Peek lukee JCEX:n omaa seurantaa ja näyttää tilan, historian kunkin skannauksen paikkakuntineen kartalla, toimitusajan ja kohdemaan. Se näyttää rivin englanninkielisen tekstin siellä, missä JCEX:llä sellainen on, sekä toimittavan kuljettajan rivit sellaisina kuin se ne kirjoitti, lukuun ottamatta täsmällisiä osumia kuten `Delivered`, jotka näkyvät Peekin omin sanoin. `Arrive at the delivery point` ja luovutus varikolle lasketaan kuljetuksessa oleviksi, ei noudettaviksi tai toimitetuiksi. Kunkin skannauksen aika luetaan JCEX:n sille antamassa ajassa, Kiinan tai maasi kellossa, ja näytetään omalla aikavyöhykkeelläsi. Hakua myöhemmälle päivätyt rivit ja aikajana, jonka JCEX joskus kirjoittaa etukäteen luovutukseen saakka, eivät ole skannauksia: Peek jättää ne pois skannauksista ja näyttää JCEX:n toistaman rivin vain kerran. JCEX:n etukäteen kirjoittama rivi ei koskaan kelpaa skannaukseksi: se ei muuta tilaa tai arvioitua päivää eikä lähetä ilmoitusta. Historia alkaa silloin tekstillä "JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." kunnes paketti on toimitettu tai palautettu, ja "Show them" listaa nämä rivit harmaannettuina, kunkin kohdalla "Predicted for" ja sen päivä, kun päivä on vielä edessä, ja "Written in advance for", kun se on ohi. Jos jokin niistä on toimitus, jonka aika on tullut, eikä mikään skannaus kerro, että paketti on toimitettu tai palautettu, Peek lisää tilan alle: "JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX."

Koska JCEX ei nimeä toimittavaa kuljettajaa eikä Peek lue toista numeroa, Peek seuraa JCEX-numeroa loppuun asti sen sijaan, että vaihtaisi USPS:ään tai Colissimoon, joiden skannaukset tulevat JCEX:n historian kautta. Se ei näytä arvioitua toimituspäivää, palvelua tai toimitustodistusta JCEX:lle.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, se tarkistaa jopa 10 minuutin välein tai 2 minuutin välein klo 6.00 paikallista aikaa sinä päivänä, kun paketti menee jakeluun, kun JCEX:n oma seuranta vastaa (pelkkien seurantapalvelujen kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muulloin tunnin välein. Se voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai valinnalla "Delivery only". Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se ei voi ottaa yhteyttä JCEX:ään tai myyjään puolestasi.

## Kysymyksiä JCEX-seurannasta

### Onko JCEX luotettava?

Kyllä. JCEX on vuonna 2000 Kiinan Hangzhoussa perustetun Jiacheng International Logisticsin brändi, josta Shanghaissa listattu Huamao Logistics on omistanut osuuden vuodesta 2021. Se kertoo olevansa nimetty logistiikkakumppani esimerkiksi Alibaba.comille, Cainiaolle ja DHgatelle.

### Mitä "Arrive at the delivery point" tarkoittaa JCEX:ssä?

Se tarkoittaa, että JCEX:n varasto Kiinassa on vastaanottanut paketin. Se tulee historian alkupäässä, ennen lentoa, eikä liity mitenkään lähelläsi olevaan noutopisteeseen.

### Miksi JCEX sanoo toimitetuksi, vaikka minulla ei ole pakettiani?

JCEX kirjaa luovutuksen toimittavan kuljettajan varikolle toimitetuksi: rivi `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` tarkoittaa, että paketti on nyt paikallisella kuljettajalla. Odota kyseisen kuljettajan omia rivejä, jotka päättyvät kohtaan `Delivered`.

### Kuka toimittaa JCEX-paketit Yhdysvalloissa?

JCEX:n seurannasta luetuissa yhdysvaltalaisissa historioissa toimittaja oli USPS. Sen rivit, kuten `ARRIVAL AT POST OFFICE` ja `out for delivery`, näkyvät JCEX:n historiassa.

### Kuinka kauan JCEX:n toimitus kestää?

Pienpakettilinjallaan JCEX kertoo myyjille 13–16 arkipäivää Yhdysvaltoihin, 8–11 Isoon-Britanniaan ja 9–13 Eurooppaan. Kaupan antama arvio tilauksellesi on se, jota kannattaa seurata.

:::sources
- [JCEX: 全球轨迹查询平台 (seuranta)](https://track.jcex.com/) – vain kiinankielinen seuranta, jopa 100 numeroa, yhteenvetotunnisteet ja huomautukset, skannaustekstit, havaitut toimittavat kuljettajat, tyhjä toinen numero, luovutus kirjattu toimitetuksi
- [JCEX: 联系我们 (yhteystiedot)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – palvelulinja, sähköposti, aukioloajat, pääkonttori, toimipisteet
- [JCEX: 佳成国际物流 (etusivu)](https://www.jcex.com/) – valitussähköposti, WeChat-asiakaspalvelu, aukioloajat, Huamaon omistusosuus
- [JCEX: 佳成介绍 (tietoa yrityksestä)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – perustettu 2000, rajat ylittävät verkkokauppiaat, Huamao 2021
- [JCEX: Englanninkielinen sivusto](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, palvellut alustat, valitussähköposti
- [JCEX: 国际小包 (pienpaketit)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – enintään 2 kg, lentoteitse, postin toimittama, toimitusajat
- [JCEX: 国际快递与快运 (pika- ja rahtilähetykset)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – postin tai kaupallisten kuriirien toimittama
- [Euroopan komissio: EU:n tulliuudistus](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € unionin käsittelymaksu 1. marraskuuta 2026 alkaen
- [Euroopan komissio: Ohjeistus 3 euron tullista ja unionin käsittelymaksusta](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € etämyynnissä myytyä tuotetyyppiä kohti arvosta riippumatta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek näyttää, numeromuoto, varasto- ja luovutusrivit, skannaustekstit, USPS:n ja Colissimon välitetyt rivit, etukäteen kirjoitetut rivit
:::
