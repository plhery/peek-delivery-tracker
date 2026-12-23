---
title: Amazon Logistics -seuranta: mistä katsoa ja mitä tehdä
description: Seuraa Amazon Logistics -tilaustasi Your Orders -sivulla: TBA- ja UK/DE/FR-numerot, Amazon Map Tracking, Amazon Lockerit (3 päivää) ja Counterit, A-to-z ja tuki.
slug: amazon-logistics-paketin-seuranta
published: 2026-10-11
updated: 2026-12-23
---

Amazon Logistics on Amazonin oma viimeisen mailin jakeluverkosto, joka tuo Amazon-tilaukset kotiovellesi Delivery Service Partners -kumppanien ja Amazon Flex -kuljettajien avulla. Seuraa Amazon-tilaustasi Your Orders -osiossa (verkkosivuston Returns & Orders -kohdasta tai Amazon-sovelluksen henkilökuvakkeesta) ja valitse Track Package — jossa myös Amazon Map Tracking aktivoituu, kun kuljettaja on 10 pysähdyksen päässä.

## Amazon Logistics -seurantakoodi

Napsauta Amazon.co.uk-sivustolla oikeasta yläkulmasta Returns & Orders. Napauta Amazon-sovelluksessa alareunan henkilökuvaketta: Your Orders listaa aiemmat ja tulevat toimitukset. Puhelimen selaimessa napauta henkilökuvaketta oikeassa yläkulmassa ja sitten Track & Manage Your Orders. Valitse tilaus ja valitse Track Package.

Kun pakettisi on 10 pysähdyksen päässä, Amazon lähettää push-ilmoituksen, jos olet ottanut toimitusilmoitukset käyttöön. Napauta sitä tai valitse Track Package seurataksesi pakettia reaaliajassa Amazon Map Tracking -kartalla ja nähdäksesi, milloin kuljettaja lähestyy.

Nämä ovat muodot, jotka Peek tunnistaa Amazon Logisticsiksi:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `TBA000000000000` | `TBA` ja 12 numeroa. |
| `TBC000000000000` | `TBC` ja 12 numeroa. |
| `TBM000000000000` | `TBM` ja 12 numeroa. |
| `TBAU000000000` | `TBAU` ja 9 numeroa: numero Amazonilta Australiassa. |
| `TBR482917364` | `TBR` ja 9 numeroa: numero Amazonilta Brasiliassa. |
| `UK0000000000` | Eurooppalainen maatunnus ja 10 numeroa (`UK`, `IE`, `FR`, `DE` ja muita). |

Kaksi samankaltaista muotoa. Tilausnumero, kuten `000-0000000-0000000`, ei ole seurantakoodi. Eivätkä kaksi muuta kirjainta ja 10 numeroa, kuten `US0000000000`, ole Amazon Logistics -muotoa. Eikö numeroa löydy lainkaan? Katso [miten löydät seurantakoodisi](guide:find-tracking-number).

## Mitä Amazon Logisticsin seurantatilat tarkoittavat

Amazonin ilmoittama tila on useimmiten pelkkä päivä. Nämä ovat sanat sivulla, jonka Amazonin sovelluksesta jaettu linkki avaa, ja se, mitä Peek näyttää, kun lisäät linkin:

| Amazon kirjoittaa | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Arriving tomorrow`, `Arriving Monday` | Paketti on matkalla tai lähdössä pian. Päivä on arvio ja voi muuttua. | "In transit" tai ennen lähtöä "Label created" |
| `Arriving today` | Sen pitäisi saapua tänään. Vasta kun Peek näyttää "Out for delivery", Amazon on ilmoittanut paketin olevan kuljettajalla. | "In transit", sitten "Out for delivery" |
| `Delivered today` | Amazonin mukaan paketti on toimitettu. Eikö sitä näy? Katso [toimitettu mutta ei saatu](guide:delivered-not-received). | "Delivered" |
| `Delivered`, kun paketti lähetettiin Lockeriin tai noutopisteeseen | Se on perillä ja odottaa sinua. Nouda se ennen määräajan loppua. | "Ready for pickup" |
| `Likely delivered` ja päivä | Amazon ei pysty enää seuraamaan pakettia ja vain olettaa sen saapuneen. Jos sinulla ei ole sitä, ota yhteyttä Amazoniin. | Viimeisin tiedossa oleva vaihe |
| `Delivery date currently unavailable` | Paketti on myöhässä, eikä Amazon ilmoita uutta toimituspäivää. Ota yhteyttä Amazoniin äläkä jää odottamaan. | "Needs attention" |
| `Cancelled` | Paketti palaa Amazonille esimerkiksi siksi, että siitä kieltäydyttiin ovella. | "Needs attention" |

Amazon kirjoittaa yleensä sivustonsa kielellä: amazon.de-sivustolla `Ankunft heute` tarkoittaa "Arriving today". Jaettu linkki ei näytä skannauksia eikä paikkoja, enintään aikavälin, ja lakkaa toimimasta joitakin viikkoja toimituksen jälkeen.

## Amazon Logistics -toimitus Lockereihin ja Countereihin

Isossa-Britanniassa voit tilata Amazon-paketin Amazon Locker -automaattiin tai Amazon Counter -noutopisteeseen kotiisi toimittamisen sijaan.

**Amazon Locker.** Valitse Locker kassalla: hae postinumerolla, osoitteella tai maamerkillä tai lisää yksi kohtaan Your Addresses. Amazon lähettää sitten sähköpostitse toimitusvahvistuksen ohjeineen. Saatat tarvita kuusinumeroisen koodin, viivakoodin tai Amazon Shopping -sovelluksen lokeron avaamiseen, joten ota puhelimesi mukaan. Jos haluat jonkun muun noutavan paketin, välitä sähköposti hänelle. Kaikkia tuotteita ei voi lähettää Lockeriin: muiden sääntöjen ohella sen on painettava alle 4,5 kg ja oltava pienempi kuin 42 × 35 × 32 cm, eikä ikärajoitettuja tuotteita voi lähettää sinne. Sinulla on kolme kalenteripäivää aikaa noutaa. Sen jälkeen Amazon palauttaa paketin ja hyvittää sinulle automaattisesti.

**Amazon Counter.** Counterit ovat kumppanikauppojen henkilökunnan hoitamia noutopisteitä. Valitse kassalla "Find a collect location nearby" nähdäksesi Counterit ja Lockerit noutoaikoineen. Amazon lähettää sinulle sähköpostia paketin saapuessa. Kaupasta riippuen saatat tarvita noutokoodin, henkilötodistuksen ja/tai allekirjoituksen; koodi löytyy myös tilauksesi seurantatiedoista. Jos et nouda pakettia ajoissa, Amazon hyvittää sinulle ja palauttaa paketin automaattisesti.

## Amazon Logistics -paketti ei ole saapunut tai myöhästyy

**Myöhässä tai kadoksissa.** Kun tilaus on lähetetty, sitä ei voi peruuttaa, mutta voit kieltäytyä paketista toimituksen yhteydessä tai palauttaa sen saapumisen jälkeen. Mitä tehdä seuraavaksi: [seuranta joka ei päivity](guide:tracking-not-updating), [epäonnistuneet toimitukset](guide:missed-delivery), [toimitettu mutta ei saatu](guide:delivered-not-received) ja [palautettu lähettäjälle](guide:returned-to-sender).

**Markkinapaikkamyyjät.** Itse tilauksen lähettävä myyjä hoitaa oman asiakaspalvelunsa; jos kohde oli Prime-kelpoinen, Amazon kehottaa ottamaan sen sijaan yhteyttä Amazonin asiakaspalveluun. Tavoittaaksesi myyjän valitse Your Orders -sivulla tilauksen vierestä View Your Item ja sitten Contact Seller. Myyjien tulisi vastata kahden arkipäivän kuluessa, ja heidän viestinsä näkyvät Message Centre -postilaatikossasi. Jos haluat hyvityksen eikä myyjä ole vastannut 48 tunnin kuluessa, useimpia markkinapaikkatilauksia suojaa A-to-z Guarantee, joka kattaa ajallaan toimituksen ja tuotteen kunnon: haet korvausta suoraan Amazonilta. Kuka lähettää minkäkin tilauksen: [Amazon-tilauksen seuranta](guide:amazon-orders).

## Amazon Logistics -puhelinnumero ja asiakaspalvelu

Amazonin asiakaspalvelu käsittelee tilauksiasi koskevat kysymykset. Sivustolla Amazon.co.uk:

- **Ohjesivut.** Customer Service -sivu vastaa yleisiin kysymyksiin tilauksen seurannasta vaurioituneen tuotteen vaihtamiseen.
- **Live-chat.** Valitse Customer Service -sivulla Something else ja sitten Contact Us (sovelluksessa: I need more help). Kirjoita "Chat with an associate now".
- **Puhelin.** Kirjoita samassa chatissa "Request a phone call", anna numerosi ja valitse "Call me now": Amazon soittaa sinulle. Asiakaspalvelijat vastaavat puheluihin joka päivä klo 6.00–24.00.
- **Sosiaalinen media.** @AmazonHelp vastaa Facebookissa, X:ssä ja Instagramissa ympäri vuorokauden.
- **Lockerilla.** Suora asiakaspalvelunumero on painettu jokaiseen Amazon Lockeriin.

> Jos viestissä mainitaan ostos, jota et ole tehnyt, Amazon kehottaa olemaan vastaamatta ja napsauttamatta mitään linkkiä: tarkista sen sijaan tilauksesi tililtäsi tai sovelluksesta. Amazon ei pyydä maksua puhelimitse tai sähköpostitse eikä koskaan pyydä sinua ostamaan lahjakorttia. Älä soita tekstiviestillä tai sähköpostilla tulleisiin tai hakutuloksista löytyneisiin numeroihin. Message Centre säilyttää tiedot kaikesta Amazonin yhteydenpidosta kanssasi, ja Amazonin itsepalvelutyökalulla voit ilmoittaa kaikesta epäilyttävästä. Lisää oppaassa [toimitushuijaustekstiviestit](guide:delivery-scam-texts).

## Amazon Logistics -seuranta Peekissä

[Peek](/) ei voi seurata Amazon Logistics -pakettia pelkällä numerolla: Amazon näyttää sen historian ja kuvan vain tililläsi, ja Amazonin sovelluksesta jaettu linkki kertoo vain tilan ja odotetun päivän. Liitä jokin näistä numeroista tai track.amazon-linkki, niin Peek tarkistaa ensin Amazonin julkisen Amazon Shipping -seurannan. Jos Amazon vastaa, kyseessä on [Amazon Shipping](carrier:amazon-shipping) -paketti tai Amazonin ulkopuolella tehty ostos, jonka Amazon kuljettaa myyjän puolesta, ja Peek seuraa sitä: "Public tracking is available with Amazon Shipping. Peek will keep this delivery up to date." Jos Amazon ei enää anna sen historiaa, se voi jäädä viitteeksi.

Muuten Peek sanoo "Peek can’t follow this number: Amazon shows its tracking only in your Amazon account." ja "In Amazon’s app, open the parcel’s tracking, tap Share tracking and pick Peek, or paste the link into Peek." sekä tarjoaa painikkeen "Open my Amazon orders", joka avaa tilaushistorian numeron osoittamalla sivustolla: amazon.co.uk koodille `UK`, amazon.ie koodille `IE`, amazon.com koodille `TBA`, amazon.ca koodille `TBC`, amazon.com.mx koodille `TBM`, amazon.com.au koodille `TBAU` ja amazon.com.br koodille `TBR`. Jos tarkistusta ei voi ajaa, napauta "Check again". Tilausnumero saa vastauksen "That looks like an Amazon order number".

## Kysymyksiä Amazon Logisticsista

### Miten seuraan Amazon Logistics -tilausta TBA- tai UK-numerolla?

Avaa Your Orders sillä Amazon-sivustolla tai sovelluksessa, josta tilasit, ja valitse Track Package. Amazon Logistics näyttää numeron seurannan vain tililläsi (tai Amazonin sovelluksesta jaetun linkin kautta, jota Peek voi seurata); jos `TBA`- tai maatunnusnumero vastaa Amazonin julkisessa seurannassa, kyseessä on toisen kaupan Amazon Shipping -paketti ja Peek seuraa sitä suoraan.

### Mikä on Amazon Logistics, ja onko se sama kuin Amazon?

Amazon Logistics on Amazonin oma viimeisen mailin jakeluverkosto, jota ajetaan Delivery Service Partners -kumppanien ja Amazon Flex -kuljettajien kautta. Amazonin lähettämissä tilauksissa asioit suoraan Amazonin asiakaspalvelun kanssa, kun taas itse lähettävät kolmannen osapuolen myyjät hoitavat oman tukensa.

### Kuinka kauan Amazon Lockerit ja Counterit säilyttävät pakettia?

Amazon Lockerit säilyttävät pakettia kolme kalenteripäivää ennen kuin Amazon palauttaa sen ja hyvittää sinulle automaattisesti. Myös Amazon Counterit palauttavat ja hyvittävät noutamattomat paketit automaattisesti noutoajan päätyttyä.

### Kuinka kauan Amazon Logistics kestää, ja näenkö live-kartan?

Your Orders näyttää toimituspäivän, ja kun kuljettaja on 10 pysähdyksen päässä, Amazon lähettää push-ilmoituksen (jos käytössä), jotta voit seurata pakettia reaaliajassa Amazon Map Tracking -kartalla.

### Miten otan yhteyttä Amazon Logisticsin asiakaspalveluun tai ilmoitan huijausviestistä?

Käytä Amazonin Customer Service -sivua live-chattiin ("Chat with an associate now") tai takaisinsoittoon ("Request a phone call", joka päivä klo 6.00–24.00) tai lähetä viesti @AmazonHelp-tilille 24/7. Älä koskaan napsauta linkkejä odottamattomissa ostostekstiviesteissä — Amazon ei koskaan pyydä maksua puhelimitse tai sähköpostitse eikä lahjakortteja.

:::sources
- [About Amazon UK: Who delivers my Amazon package in the UK?](https://www.aboutamazon.co.uk/news/operations/how-your-package-gets-from-amazons-warehouse-to-your-front-door) – Delivery Service Partners, Amazon Flex, muut kuriirit
- [About Amazon EU: Delivery and Logistics](https://www.aboutamazon.eu/what-we-do/delivery-and-logistics) – viimeinen maili jakeluasemilta
- [About Amazon UK: How to track an Amazon package](https://www.aboutamazon.co.uk/news/retail/how-to-track-an-amazon-package) – Your Orders, Track Package, karttaseuranta
- [About Amazon UK: How to use Amazon Locker](https://www.aboutamazon.co.uk/news/operations/how-to-use-amazon-locker) – Lockerin valinta, koodi, ehdot, kolme päivää, hyvitys, puhelinnumero Lockereissa
- [About Amazon UK: What is an Amazon Counter and how does it work?](https://www.aboutamazon.co.uk/news/retail/how-to-use-amazon-counter) – Counterit, noutokoodi, henkilötodistus, ikärajoitetut tuotteet
- [About Amazon UK: How to cancel an order on Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-cancel-an-amazon-order) – lähetetyt tilaukset, toimituksesta kieltäytyminen
- [About Amazon UK: How to contact a third-party seller on Amazon](https://www.aboutamazon.co.uk/news/small-businesses/how-to-contact-amazon-seller) – Prime-kohteet, kaksi arkipäivää, 48 tuntia, A-to-z Guarantee
- [About Amazon UK: How to contact Amazon UK Customer Service](https://www.aboutamazon.co.uk/news/retail/how-to-contact-amazon-uk-customer-service) – ohjesivut, chat, takaisinsoitto, puhelinajat, @AmazonHelp
- [About Amazon UK: 7 tips to avoid scams impersonating Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-avoid-scams-impersonating-amazon-this-holiday-season) – huijausviestit, Message Centre, ilmoittaminen
- [About Amazon EU: Amazon's €25 billion commitment to Ireland](https://www.aboutamazon.eu/news/job-creation-and-investment/amazons-25-billion-commitment-to-ireland-creating-jobs-driving-growth-and-building-infrastructure) – irlantilaiset jakeluasemat, seitsemän päivää viikossa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek tunnistaa ja tarkistaa
:::
