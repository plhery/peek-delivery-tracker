---
title: Paack paketin seuranta: tilausnumero, postinumero ja ajat
description: Seuraa Paack-pakettia tilausnumerolla ja postinumerolla: toimitusajat, tilojen merkitykset, PaackGo Pointit, Evri PK -numerot ja yhdistyminen Colis Privéen.
slug: paack-paketin-seuranta
published: 2026-12-04
updated: 2026-12-04
---

Paack on verkkokauppojen viimeisen mailin kuljetusyhtiö. Yhdessä Colis Privén kanssa, joka siirtyy vähitellen Paack-brändin alle tammikuusta 2027 alkaen, se toimii Espanjassa, Portugalissa, Ranskassa, Belgiassa ja Luxemburgissa. Seuraa pakettiasi ja tarkista arvioitu toimituspäivä sekä aikaikkuna syöttämällä sekä tilausnumero (tai osoitekortin viivakoodi) että toimitusosoitteen postinumero Paackin seurantasivulle, tai liitä numero yllä olevaan kenttään ja valitse Paack.

## Paack-seurantanumero: mistä sen löytää

Paackin seurantasivu pyytää tilausnumeroa tai paketin osoitekortin viivakoodinumeroa yhdessä toimitusosoitteen postinumeron kanssa. Suurin osa Paackin numeroista on kaupan omia tilausnumeroita tai osoitekorttien viivakoodeja, joten niillä ei ole kiinteää muotoa: katso kaupan tilaus- ja toimitusviesteistä tai osoitekortista. Eikö numeroa löydy? Kysy kaupalta tai katso [miten löydät seurantanumerosi](guide:find-tracking-number).

Koska kiinteää muotoa ei ole, tilausnumero voi muistuttaa toisen kuljetusyhtiön numeroa (keksityt esimerkit):

| Tilausnumero | Miltä se näyttää |
| --- | --- |
| `123456789AB` | Kirjaimia ja numeroita: ei vastaa mitään tiettyä kuljetusyhtiötä. |
| `12345678` | 8 numeroa: myös Mondial Relayn, [Colisweb](carrier:colisweb)in ja Heppnerin muoto. |
| `123456789012` | 12 numeroa: myös [FedEx](carrier:fedex)in, MRW:n, BRT:n ja muiden muoto. |

Jos kauppa kertoo Paackin toimittavan tilauksesi, numero kuuluu Paackille muodostaan riippumatta.

Väärä numero tai postinumero antaa ilmoituksen `Order not found. Incorrect order number or postal code.`

## Mitä Paackin seurantatilat tarkoittavat

Paackin sivu tiivistää matkan neljään vaiheeseen (tilaustiedot vastaanotettu, Paackin jakelukeskuksessa, jakelussa, toimitettu), ja historia lisää välivaiheet. Peek näyttää jokaisen vaiheen omin sanoin:

| Peekissä | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Shipment information received` | Kauppa on lähettänyt tilauksesi tiedot Paackille. Paketti ei ole vielä Paackilla. |
| `Shipment collected` | Paackin ensimmäinen skannaus paketista jakelukeskuksessaan. |
| `In transit` | Paketti on Paackilla, mutta se ei ole vielä jakelussa. |
| `Courier assigned` | Kuriiri on nimetty toimittamaan paketin. Rivi ilmestyy uudelleen ennen jokaista uutta yritystä. |
| `Out for delivery` | Kuriirin mukana näytetyssä aikaikkunassa. |
| `Delivery attempt failed`, `Delivery issue` | Ei toimitettu tällä kertaa: kuriiri ei voinut toimittaa pakettia, tai PaackGo Point -noutopisteesi oli kiinni, täynnä tai kieltäytyi paketista. |
| `New delivery attempt scheduled` | Paack yrittää uudelleen uudessa näytetyssä aikaikkunassa. Jos Paack ajoittaa uuden yrityksen täsmälleen epäonnistuneen yrityksen hetkellä, se kuuluu siihen vaiheeseen eikä Peek näytä sitä erikseen. |
| `Ready for pickup` | Odottaa PaackGo Point -noutopisteessä; Paackin sivu kertoo viimeisen noutopäivän. |
| `Delivered` | Toimitettu tai noudettu PaackGo Point -noutopisteestä. |
| `Returning to sender`, `Returned to sender` | Matkalla takaisin kauppaan tai palautunut sinne: esimerkiksi jäänyt noutamatta ajoissa, kieltäydytty tai maksamatta PaackGo Point -noutopisteessä. |
| `Shipment exception` | Ongelma paketin kanssa, kuten vaurio tai katoaminen PaackGo Point -noutopisteessä: ota yhteyttä kauppaan. |

## Paackin toimitusajat ja PaackGo Point -noutopisteet

**Aikaikkuna.** Paackin sivu näyttää arvioidun toimituspäivän ja aikaikkunan toimitusosoitteen paikallisessa ajassa. Epäonnistuneen yrityksen jälkeen näytetty aikaikkuna koskee uutta yritystä.

**PaackGo Points** ovat Paackin noutopisteitä. Kun pakettisi on perillä, Paackin sivu näyttää pisteen nimen ja osoitteen, viimeisen noutopäivän, noutokoodin ja QR-koodin. Jos et nouda sitä ajoissa, se palaa kauppaan.

## Paack-paketti myöhässä, toimittamatta tai vahingoittunut

Ostit kaupasta, et Paackilta, joten hyvitykset, palautukset ja peruutukset hoituvat kaupan kautta:

- **Myöhässä tai jumissa:** katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja kysy sitten kaupalta.
- **Palautettu kauppaan tai ei seurantanumeroa:** kysy kaupalta.
- **Kadonnut tai vahingoittunut:** ota yhteyttä kauppaan.
- **Merkitty toimitetuksi, mutta pakettia ei näy:** kysy kotitaloudeltasi ja naapureilta ja sitten kaupalta. Lisätietoa oppaassa [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

## Paack-paketin seuranta Peekillä

[Peek](/) tunnistaa Paackin heti `PK`-alkuisesta ja 18 numeron mittaisesta numerosta — numerosta paketeissa, jotka Paack toimittaa Evri Internationalin puolesta — ja seuraa niitä ilman postinumeroa. Peek tunnistaa Paackin heti myös Paackin paketeissa esiintyvistä osoitekorttien numeroista, joissa on `5340` ja 14 muuta numeroa tai `94501369` ja 15 muuta numeroa. SHEIN-pakettinumerolle (`C` tai `E`, kuusinumeroinen päivämäärä muodossa vuosi, kuukausi, päivä ja 8 muuta numeroa) "Change" listaa Paackin kohdassa "Fits this number". Paackin muilla numeroilla ei ole omaa muotoa, eikä Peek voi kysyä Paackilta, tunteeko se numeron. Muut kirjaimia sisältävät numerot jäävät yleensä ilman kuljetusyhtiötä ("Peek looks it up when you track"); pelkistä numeroista koostuva koodi voidaan tarjota toiselle samaa muotoa käyttävälle yhtiölle. Paina "Change" ja valitse Paack, tai liitä linkki Paackin seurantasivulle, jossa on `tracking_number=`, osoitteesta mydeliveries.paack.app tai paack.co/shipments/tracking.

Täytä sen jälkeen "Delivery postcode". Kenttä on merkitty valinnaiseksi, koska `PK`-numero ei tarvitse postinumeroa, mutta Paack näyttää muut tilaukset vain sen kanssa, eikä linkin sisällä olevaa postinumeroa käytetä. Ilman postinumeroa `PK`-numeroa seurataan Evri Internationalin kautta; postinumeron kanssa Peek kysyy ensin Paackin omalta sivulta ja siirtyy Evri Internationaliin, jos Paack ei löydä paria tai ei vastaa. Jos olet antanut postinumeron aiemmin, Peek ehdottaa sitä kentän alla ("Use …") pakettia lisättäessä ja kohdassa "Change carrier". Paack vastaa vain molempien täsmätessä, joten väärä pari näyttää tuntemattomalta numerolta. Postinumero lähetetään Paackille ja tarvittaessa seurantapalveluille. Peek muuttaa numeron isoiksi kirjaimiksi ja poistaa välilyönnit, pisteet ja yhdysmerkit: jos mitään ei löydy, kokeile myös Paackin sivua numerolla täsmälleen sellaisena kuin se on kirjoitettu.

Näet tilan, historian sekä arvioidun päivän ja aikaikkunan toimitusosoitteen kellonajassa (Kanariansaarten aika postinumeroille, jotka alkavat 35 tai 38). Historian kellonajat näkyvät sinun aikavyöhykkeelläsi: peektracker.com-sivustolla sekä iPhone- ja Android-sovelluksissa historian alla oleva rivi nimeää vyöhykkeen ("Times are in your time zone: …"). PaackGo Point -noutopisteessä Peekin pitäisi näyttää pisteen nimi ja osoite (ei vielä havaittu oikealla paketilla), mutta ei koskaan noutokoodia, QR-koodia tai määräaikaa: avaa niitä varten Paackin sivu. Vaiheet näkyvät Peekin omin sanoin; nouto PaackGo Point -noutopisteestä näkyy tilana "Delivered". Paack ei anna sijaintia skannauksilleen eikä nimeä toista kuljetusyhtiötä, joten Peek ei seuraa muuta yhtiötä. `PK`-numerolla historia tulee kuitenkin Evri Internationalin seurannasta sen sanamuodoilla ja paikoilla. Kaupan nimi jätetään pois eikä osoitettasi näytetä; nimesi näkyy kohdassa "Recipient" omalla pakettisivullasi, ei koskaan jaetussa linkissä. Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, tarkistukset ajetaan enintään 10 minuutin välein tai 2 minuutin välein päivänä, jona Paack skannaa paketin jakeluun, klo 6:00 paikallista aikaa alkaen tai, kun Paack antaa aikaikkunan, puoli tuntia ennen sen alkua, kunhan Paackin tai Evrin oma seuranta vastaa (pelkkien seurantapalvelujen kautta kerran tunnissa, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein samana päivänä); muulloin kerran tunnissa. Ilmoitukset voi valita jokaisesta skannauksesta, tärkeistä vaiheista tai vain toimituspäivältä. Kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa kerran tunnissa, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa.

## Kysymyksiä Paack-seurannasta

### Miten tarkistan Paack-toimituksen aikaikkunan?

Syötä tilausnumerosi ja toimitusosoitteen postinumero Paackin seurantasivulle (tai lisää molemmat Peekiin): Paack näyttää arvioidun toimituspäivän ja paikallisen aikaikkunan ja päivittää sen, kun uusi yritys sovitaan.

### Miksi Paack kysyy postinumeroani ja miksi se sanoo "Order not found"?

Paack käsittelee tilausnumeroa ja toimitusosoitteen postinumeroa parina — jos jompikumpi on väärin tai kuuluu toiseen osoitteeseen, Paack palauttaa ilmoituksen `Order not found`. Vain `PK` + 18 numeroa -koodit (Evri Internationalilta) toimivat Peekissä ilman postinumeroa.

### Mitä tarkoittaa, kun Paack siirtää toimituksen uuteen ajankohtaan?

Epäonnistuneen kotitoimitusyrityksen (`Delivery attempt failed`) tai suljetun/täyden PaackGo Point -noutopisteen (`Delivery issue`) jälkeen Paack aikatauluttaa uuden toimitusyrityksen ja päivittää arvioidun aikaikkunan seurantasivullaan.

### Miten PaackGo Point -nouto toimii?

Kun pakettisi saavuttaa tilan `Ready for pickup`, Paackin seurantasivu näyttää PaackGo Point -noutopisteen nimen ja osoitteen, viimeisen noutopäivän, noutokoodin ja QR-koodin. Määräajan jälkeen noutamatta jääneet paketit palautuvat kauppaan.

### Mikä Paack on ja miten se liittyy Colis Privéen?

Paack on verkkokaupan viimeisen mailin kuljetusyhtiö, joka yhdistyi Colis Privén kanssa kesällä 2026 toimiakseen yhteisen Paack-brändin alla, joka otetaan vähitellen käyttöön tammikuusta 2027 alkaen Ranskassa, Belgiassa, Luxemburgissa, Espanjassa ja Portugalissa. Siihen asti Colis Privén mukaan toimitus ja seuranta jatkuvat tavalliseen tapaan: seuraa pakettiasi kaupan nimeämällä kuljetusyhtiöllä.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. lokakuuta 2026: yhdessä kesästä 2026, yksi brändi tammikuusta 2027, viisi maata, toimitus ja seuranta tavalliseen tapaan
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – tilausnumero tai osoitekortin viivakoodi postinumeron kanssa, ei löytynyt -viesti, numeromuodot, vaiheet ja Peekin tallentamat sanamuodot, toimitusikkuna, PaackGo Points
:::
