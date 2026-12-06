---
title: Lingdong International seuranta: SZLD-koodit ja tilat
description: Seuraa Lingdong International (领东国际) SZLD-pakettia Shenzhenistä: koodimuoto, tilojen merkitykset, miksi seuranta pysähtyy tullin jälkeen ja yhteystiedot.
slug: lingdong-paketin-seuranta
published: 2026-12-01
updated: 2026-12-01
---

Lingdong International (领东国际, Shenzhen Lingdong International Freight Forwarding Co., Ltd.) on shenzheniläinen huolitsija, joka kuljettaa rajat ylittäviä verkkokauppapaketteja Kiinasta. Sen rahtikirjat alkavat tunnuksella `SZLD` ja kymmenellä numerolla: liitä koodisi yllä olevaan kenttään tai syötä se osoitteen lingdong56.com 快件查询 (pakettihaku) -kenttään. Lingdongin oma seuranta päättyy yleensä siihen, kun paketti läpäisee tuontitullauksen ja luovutetaan paikalliselle jakeluyhtiölle — jos päivitykset pysähtyvät siihen, kysy myyjältä paikallisen kuljetusyhtiön nimi ja seurantakoodi (tai etsi Lingdongin seurannasta siirtonumero 渠道转单号).

## Lingdong-seurantakoodi: miltä se näyttää

Lingdong ei julkaise numeromuotoaan. Rahtikirjat, joihin sen seuranta vastaa, alkavat kirjaimilla SZLD ja jatkuvat kymmenellä numerolla. Keksityillä numeroilla:

| Koodi | Mikä se on |
| --- | --- |
| `SZLD4829105736` | SZLD ja kymmenen numeroa: Lingdong Internationalin rahtikirja. |
| `SZLD482910573` | Vain yhdeksän numeroa: ei Lingdongin muotoa. Tarkista, puuttuuko numero. |
| `LX482910576CN` | Kaksi kirjainta, yhdeksän numeroa ja CN: China Postin koodi, ei Lingdongin. |

Pienillä kirjaimilla ja välilyönneillä ei ole merkitystä, kun liität koodin Peekiin.

**Mistä sen löytää.** Lingdongin asiakkaat ovat myyjiä Kiinassa. Sen verkkosivusto tarjoaa heille tilille kirjautumisen, hintalaskurin ja varausohjeet; seurantakenttää lukuun ottamatta sivustolla ei ole mitään vastaanottajille. Myyjä varaa kuljetuksen ja välittää koodin ostajalle, yleensä tilauksen toimitustietojen mukana. Jos et löydä sitä, katso [miten löydät seurantakoodisi](guide:find-tracking-number).

**Muut koodit.** Lingdongin seuranta löytää paketin myös myyjän antamalla viitteellä, joka näkyy tunnisteella 参考号 (viitenumero). Lingdong myy myös China Postin, PostNL:n, UPS:n, DHL:n ja FedExin palveluita, joten toisen yhtiön muotoa oleva koodi kuuluu kyseiselle yhtiölle: katso [seurantakoodien muodot](guide:tracking-number-formats).

## Lingdongin seurantatilojen selitykset

Lingdong ei julkaise luetteloa seurantatiloistaan. Se kirjoittaa skannaukset englanniksi tai kiinaksi niin, että englanti tulee perässä. Seurannassa näkyvät sanamuodot siinä järjestyksessä kuin paketti kohtaa ne:

| Lingdong ilmoittaa | Mitä se tarkoittaa sinulle |
| --- | --- |
| `货物电子信息已经收到` | Kiinaksi sähköiset lähetystiedot vastaanotettu: myyjä on luonut tilauksen. Paketti ei ole vielä Lingdongilla. |
| `Shipping Label Created` | Tilausta varten tehty osoitekortti, muutama tunti ennen ensimmäistä skannausta Lingdongin varastolla. |
| `Shipment arrived at facility` | Paketti saapui Lingdongin varastoon Shenzhenissä. Se on ensimmäinen skannaus Lingdongin hallussa. |
| `Shipment departed from facility` | Se lähti tuosta varastosta matkalle ulkomaille. |
| `预计…航班/Flight scheduled for …`, `预计…号航班【Expect flight ….】`, `预计…航班/Scheduled flight on …` | Varattu lennolle: pisteiden paikalla näkyy lennon päivä. |
| `送往航司途中【On the way to the airline company】` | Matkalla lentoyhtiölle. |
| `航班已起飞【The flight has taken off.】`, `航班已启运/Package in transit to destination country` | Lento on noussut ilmaan. |
| `航班抵达【Flight arrival】`, `航班已落地，拆板中/Package arrived at destination country` | Lento on laskeutunut; jälkimmäisessä sanamuodossa lennon lavoja puretaan. |
| `拆板作业中，等待取货通知【Under destuffing, waiting for pickup instructions.】` | Laskeutumisen jälkeen lennon lavoja puretaan samalla kun rahti odottaa noutoa tullaukseen: sinun ei tarvitse noutaa mitään. |
| `货物在清关【Customs clearance in progress】` | Tullissa kohdemaassa laskeutumisen jälkeen. |
| `已完成国内报关手续【Domestic customs clearance procedures have been completed.】`, `货物已清关完成/Import customs clearance complete`, `货物已完成清关【The goods have completed customs clearance】` | Kohdemaan tulli on selvittänyt paketin laskeutumisen jälkeen ja ennen jakelua. "Domestic" tarkoittaa tässä kohdemaata, ei Kiinaa. |
| `货物已交服务商【The shipment has been transferred to the logistics partner.】`, `包裹交接给本地物流商处理/Received by local delivery company` | Tullauksen jälkeen Lingdong on luovuttanut paketin sen toimittavalle yhtiölle. |

Kiinankielinen rivi ei ole paketin skannaus. Lingdongin seurantajärjestelmä kirjoittaa sen itse tilaukselle, jolla ei vielä ole skannauksia, päivättynä tilauksen luontihetkeen.

Peekissä kiinankielinen rivi ja `Shipping Label Created` näkyvät tilana "Label created", `Shipment arrived at facility` tilana "Received by carrier", `货物在清关【Customs clearance in progress】` tilana "At customs" ja kaikki muut taulukon rivit tilana "In transit".

Yksikään Lingdongin omista riveistä ei ole toimitusrivi: viimeinen on luovutus kohdemaan tullauksen jälkeen. Italiassa sen seuranta voi sen jälkeen välittää Poste Italianen skannauksia, `First parcel scan along Poste Italiane’s logistic network`, `In transit along Poste Italiane’s logistic network` ja `In transito, la spedizione è in transito`, aina riveihin `In consegna` ("Out for delivery") ja `Consegnata, la spedizione è stata consegnata` ("Delivered") asti. Yhdysvalloissa se voi välittää GOFO:n rivin `Arrived at GOFO Regional Hub`, kun paketti on otettu vastaan GOFO:n alueellisessa keskuksessa ("In transit"). Siellä toinen yhtiö toimittaa paketin, ja loput tiedot näkyvät sen seurannassa.

## Kuka toimittaa Lingdong-paketit

Lingdongin sivustolla luetellaan myyjille tarjottavat palvelut: pikkupakettilinjat (专线小包) Yhdysvaltoihin, Iso-Britanniaan, EU:hun, Australiaan, Meksikoon, Kanadaan ja Japaniin; China Postin ePacket (E邮宝) ja suurten pakettien palvelut; PostNL (荷兰邮政); linjat kevyille, kookkaille tavaroille; sekä UPS:n, DHL:n ja FedExin pikapalvelut, joiden edustajana se toimii. Se kuvaa itseään myös kansainväliseksi lentorahdin huolitsijaksi ja tarjoaa myyjille yksittäisten tilausten lähetystä ja varastointia.

Se ei kerro, mikä yhtiö hoitaa jakelun milläkin linjalla. China Postin pakettipalvelusta Lingdongin sivu kertoo, että se tavoittaa yli 200 maata ja aluetta lentoteitse, pintakuljetuksena tai näiden yhdistelmänä, seurannalla koko matkan ajan.

Lingdong ei julkaise toimitusaikoja eikä sääntöjä toimitusyrityksistä, saapumisilmoituksista, noutopisteistä tai säilytysajoista. Kun paikallinen kuljetusyhtiö saa paketin, sen säännöt pätevät. EU:ssa peritään 1. heinäkuuta 2026 alkaen EU:n ulkopuolelta tulevista enintään 150 € arvoisista verkkotilauksista 3 €:n tilapäinen tulli tuotetyyppiä kohden; 1. marraskuuta 2026 alkaen EU:n ulkopuolelta etämyyntinä myydyistä tavaroista peritään arvosta riippumatta lisäksi 2 €:n EU:n käsittelymaksu tuotetyyppiä kohden. 3 €:n tulli ei muuta arvonlisäveron perintää enintään 150 € paketeista: jos kauppa käyttää EU:n IOSS-järjestelmää, arvonlisävero peritään tilausta maksaessasi eikä sitä makseta enää tuonnissa. Lisätietoja maksuista Iso-Britanniassa, Irlannissa, Yhdysvalloissa, Kanadassa ja Australiassa on oppaassa [tulliin jääneet paketit](guide:customs).

## Lingdong-paketti ei saavu tai seuranta on jumissa

**Jumiutunut tilaan `Shipment departed from facility`.** Se tarkoittaa, että paketti lähti Lingdongin varastosta Shenzhenissä. Lento- ja tullirivejä voi tulla perässä, mutta yksikään Lingdongin omista riveistä ei ole toimitusmerkintä, joten Lingdongin historia voi pysyä paikallaan samalla kun paketti liikkuu eteenpäin. Kysy myyjältä, mikä yhtiö toimittaa sen maassasi, ja pyydä sen seurantakoodi; loput näkyvät sen seurannassa. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [Kiinasta tulevan paketin seuranta](guide:tracking-from-china).

**Jumiutunut luovutuksen jälkeen.** `货物已交服务商【The shipment has been transferred to the logistics partner.】` päättää Lingdongin osuuden. Neljä päivää uusimman rivin jälkeen Peek merkitsee pakettiin tuon rivin päivän ("No tracking update since Mon 12 Oct"), vaikka jakeluyhtiö kuljettaisi sitä eteenpäin. Jos Lingdongin seuranta näyttää paketillesi koodin 渠道转单号 (kanavan siirtonumero), se on jakeluyhtiön koodi: lisää se Peekiin omana pakettinaan. Jos ei, pyydä sitä myyjältä.

**Vain kiinankielinen rivi.** `货物电子信息已经收到` yksinään tarkoittaa, että myyjä on varannut kuljetuksen, mutta paketti ei ole vielä saapunut Lingdongin varastolle. Jos mitään ei tule useampaan päivään, kysy myyjältä, onko paketti lähetetty.

**Mitään ei löytynyt.** Koodille, jota se ei tunne, Lingdongin seuranta näyttää koodin kaikki muut kentät tyhjinä. Peek tulkitsee vastauksen niin, ettei koodia löydy: se näyttää "Waiting for Lingdong International" ja kahden päivän kuluttua "Check the tracking number". Vertaa koodia myyjän viestiin.

**Kadonnut, vahingoittunut tai palautettu.** Lingdong ei julkaise korvaus- tai reklamaatioprosessia vastaanottajille: sen kuljetusehtosivu on tyhjä. Sivustolla on chat-painike ongelmapaketteja, korvausvaatimuksia ja valituksia varten, mutta sopimus Lingdongin kanssa on myyjällä, joten pyydä hyvitystä tai uutta pakettia myyjältä tai kauppapaikalta.

## Lingdongin puhelinnumero ja asiakaspalvelu

Kuten osoitteessa lingdong56.com ilmoitetaan, vain kiinaksi:

- **Puhelin**: kaksi kiinalaista matkapuhelinnumeroa sivuston ylätunnisteessa ja yhteystietosivulla (联系我们). Aukioloaikoja tai kieliä ei mainita.
- **QQ**: sivuston chat-painikkeet tarjouksia, suurempia toimituksia sekä ongelmapaketteja, korvausvaatimuksia ja valituksia varten avaavat kaikki keskustelun kiinalaisessa QQ-viestisovelluksessa.
- **Osoite**: 深圳市宝安区福海街道展城社区福园二路10号濠和智创B栋625, Bao'anin alue, Shenzhen.

Lingdong ei ilmoita sähköpostiosoitetta eikä toimistoa Kiinan ulkopuolella. Kaikissa tilaustasi koskevissa asioissa oikea taho on myyjä.

## Seuraa Lingdong-pakettia Peekissä

[Peek](/) tunnistaa SZLD-koodin heti Lingdong Internationaliksi — samaa muotoa ei käytä mikään muu kuljetusyhtiö sen luettelossa. Myös linkin Lingdongin seurantaan, jossa on `documentCode=` ja seurantakoodi, voi liittää.

Peek lukee Lingdongin oman seurannan ja näyttää tilan, jokaisen skannauksen paikkakuntineen sekä kohdemaan, kun Lingdongin tietue ilmoittaa sen. Kaksikielisestä rivistä (kiina ja perässä englanti) Peek näyttää englanninkielisen puoliskon; pelkästään kiinankielinen rivi `货物电子信息已经收到` ja Poste Italianen italiankieliset skannaukset näkyvät sellaisinaan. Skannausajat luetaan Kiinan ajassa, koska seuranta ei kerro aikavyöhykettä, mutta `Shipping Label Created` ja GOFOn skannaukset Yhdysvaltain ajassa; rivi, joka on päivätty myöhemmäksi kuin Peekin lukuhetki, odottaa siihen saakka. Peek pidättää myös rivin, joka on kirjattu yli 12 tuntia ennen sen ilmoittamaa aikaa, tai yli 6 tuntia ennen sitä samalla sekunnilla tällaisen rivin kanssa, tai seurantajärjestelmän mukautetun seurantatoiminnon (轨迹定制) rivin, joka voi sijoittaa paketin ulkomaille jo ennen lentoasemalle saapumista: nämä ovat ennusteita, eivät skannauksia. Historia alkaa silloin tekstillä "Lingdong International’s site lists the whole route in advance, delivery included. Those steps aren’t real scans." kunnes paketti on toimitettu tai palautettu, ja "Show them" listaa nämä rivit harmaina, jokaisen kohdalla "Predicted for" ja sen päivä, kun päivä on vielä edessä, ja "Written in advance for", kun se on ohi. Tällaista riviä ei koskaan lasketa skannaukseksi: se ei muuta tilaa eikä lähetä ilmoitusta. Jos jokin niistä on toimitus, jonka aika on tullut, eikä mikään skannaus kerro, että paketti on toimitettu tai palautettu, Peek lisää tilan alle: "Lingdong International shows estimates rather than real scans. If you have any questions, contact the seller or Lingdong International." Peek jättää pois seurannan näyttämän vastaanottajan nimen eikä näytä arvioitua toimituspäivää, sillä Lingdong ei anna sellaista.

Ellei Lingdongin tietue nimeä jakeluyhtiötä, jolle Peek voi siirtää paketin, paketin historia päättyy Peekissä samaan kohtaan kuin Lingdongilla. Ainoa tällainen kuljetusyhtiö, jonka Peek siitä tunnistaa, on [Swiss Post](carrier:swiss-post), kun tietue nimeää linjakseen Swiss Postin, sisältää Swiss Postin koodin eikä ilmoita kohdemaata Sveitsin ja Liechtensteinin ulkopuolella: paketti näyttää silloin "Delivery with Swiss Post" (tai "Announced to Swiss Post, not received yet" niin kauan kuin Swiss Postilla on vain ennakkoilmoitus ilman omaa skannausta), ja Peek seuraa sitä siellä heti kun Swiss Postilla on vähintään yhtä tuore skannaus kuin Lingdongin uusin, säilyttäen Lingdongin skannaukset. Lingdong ei ilmoita käyttävänsä Swiss Postia. Jos myyjä antaa sinulle paikallisen kuljetusyhtiön koodin, lisää se omana pakettinaan.

Kun pidät pakettia auki, tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilanteen jopa 10 minuutin välein, ja jopa 2 minuutin välein päivänä, jolloin paketti näyttää tilan "Out for delivery" (klo 6 paikallista aikaa alkaen tai, jos kuljetusyhtiö antaa aikaikkunan, puoli tuntia ennen sen alkamista), kun Lingdongin tai Swiss Postin oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein): Lingdongin seurannan riveistä Poste Italianen `In consegna` ja toimittavan yrityksen `OUT FOR DELIVERY` antavat tämän tilan, ja Swiss Postin skannaukset voivat antaa sen luovutuksen jälkeen. Muulloin, sekä 12 tunnin jälkeen ilman uutta skannausta tiloissa "Label created" tai "Received by carrier", tai muuten kahden päivän jälkeen, se tarkistaa kerran tunnissa, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa valintasi mukaan tiloista "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä Lingdongiin tai myyjään puolestasi.

## Kysymyksiä Lingdong-seurannasta

### Mikä on Lingdong International (领东国际)?

Se on Shenzhen Lingdong International Freight Forwarding Co., Ltd. (深圳市领东国际货运代理有限公司), shenzheniläinen huolitsija, joka lähettää paketteja ulkomaille kiinalaisten verkkokauppiaiden puolesta. Sen verkkosivusto on lingdong56.com, ja sen rahtikirjat alkavat tunnuksella `SZLD` ja kymmenellä numerolla.

### Missä voin seurata SZLD-seurantakoodia?

Liitä `SZLD`-koodisi yllä olevaan kenttään Peekissä, joka tunnistaa Lingdong Internationalin heti, tai syötä se osoitteen lingdong56.com 快件查询 (pakettihaku) -kenttään. Lingdongin seuranta hyväksyy myös myyjän viitenumeron (参考号).

### Miksi Lingdong-seuranta on jumissa tilassa "Shipment departed from facility" tai tullin jälkeen?

`Shipment departed from facility` tarkoittaa, että paketti lähti Lingdongin Shenzhenin varastosta, ja `货物已交服务商【The shipment has been transferred to the logistics partner.】` on kohta, johon Lingdongin oma historia päättyy. Yksikään Lingdongin omista skannauksista ei ole ovella tehtävä toimitusskannaus: etsi Lingdongin seurannasta 渠道转单号 (kanavan siirtonumero) tai kysy myyjältä paikallista kuljetusyhtiötä ja sen seurantakoodia.

### Kuinka kauan Lingdong Internationalin toimitus kestää?

Lingdong ei julkaise toimitusaikoja osoitteessa lingdong56.com. Seuraa sen kaupan tai kauppapaikan ilmoittamaa toimitusarviota, josta teit tilauksen.

### Keneen otan yhteyttä kadonneesta tai viivästyneestä Lingdong-paketista?

Ota yhteyttä myyjään tai kauppapaikkaan, josta ostit: myyjä varasi lähetyksen ja hänellä on sopimus Lingdongin kanssa. Lingdongin sivusto ilmoittaa vain kaksi kiinalaista matkapuhelinnumeroa ja kiinankieliset QQ-chat-painikkeet, ilman vastaanottajatukea tai julkaistua reklamaatioprosessia.

:::sources
- [Lingdong: 深圳市领东国际货运代理有限公司 (etusivu)](http://www.lingdong56.com/) – seurantakenttä ja sen avaama seuranta, palvelut myyjille, puhelimet, QQ-chat-painikkeet
- [Lingdong: 公司介绍 (tietoa yrityksestä)](http://www.lingdong56.com/gsjs.html) – huolinta, pikkupaketit, pikapalvelut, lentorahti
- [Lingdong: 主营业务 (pääpalvelut)](http://www.lingdong56.com/zyyw.html) – linjat maittain, ePacket, PostNL, China Postin suuret paketit, China Postin 200 maata ja kuljetusmuodot
- [Lingdong: 快递业务 (pikapalvelut)](http://www.lingdong56.com/kdyw.html) – UPS:n, DHL:n ja FedExin edustaja
- [Lingdong: 联系我们 (yhteystiedot)](http://www.lingdong56.com/lxwm.html) – osoite, puhelimet
- [Lingdong: 运输条款 (kuljetusehdot)](http://www.lingdong56.com/ystk.html) – sivu ei sisällä ehtoja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SZLD-koodin muoto, skannausten sanamuodot ja vaiheet, seurannan vastaukset ja siirtonumero, mitä Peek näyttää ja jättää pois, luovutus Swiss Postille
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – tilapäinen 3 €:n tulli tuotetyyppiä kohden enintään 150 € lähetyksistä 1. heinäkuuta 2026 alkaen, 2 €:n EU:n käsittelymaksu 1. marraskuuta 2026 alkaen
- [European Commission: The temporary EUR 3 customs duty and the Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 €:n maksu tuotetyyppiä kohden etämyynnissä arvosta riippumatta; enintään 150 € lähetysten arvonlisäverojärjestelmät ennallaan, IOSS-alv peritään tilauksen maksun yhteydessä
:::
