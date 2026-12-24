---
title: Econt-seuranta: lähetysnumero, tilat ja toimipisteet
description: Seuraa Econt-pakettia Bulgariassa: mistä löydät lähetysnumeron, mitä Econtin englanninkieliset tilat tarkoittavat, toimipisteet, Econtomatit ja yhteystiedot.
slug: econt-paketin-seuranta
published: 2026-12-03
updated: 2026-12-25
---

Econt Express on vuonna 1993 perustettu bulgarialainen kuriiriyhtiö, joka toimittaa kotiovellesi, toimipisteisiinsä ja Econtomat-pakettiautomaatteihin. Seuraa pakettia kohdassa "Track a shipment" osoitteessa [econt.com](https://www.econt.com/en/services/track-shipment), Econtin sähköpostin tai tekstiviestin linkistä tai liittämällä lähetysnumero yllä olevaan kenttään. Numero tulee Econtin ilmoituksesta tai kaupan lähetyssähköpostista.

## Econt-seurantanumero: mistä sen löydät

Econt kutsuu sitä lähetysnumeroksi (shipment number) tai rahtikirjanumeroksi (waybill number). Econtin sähköpostit ja tekstiviestit sisältävät linkin, joka avaa seurannan; tekstiviesti on lähettäjän maksama lisäpalvelu, joten jokaiseen pakettiin ei tule tekstiviestiä. Ei viestiä? Kysy kaupalta tai katso, [mistä muualta löydät seurantanumeron](guide:find-tracking-number).

Econt ei julkaise muotosääntöä, mutta sen XML-integraatio-oppaan esimerkkirahtikirjanumeroissa on 13 numeroa, ja Peek lukee myös Econtin lähetysnumerot 13-numeroisina, kuten keksitty `1048291057364`.

Kolmetoista numeroa sopii myös muille kuljetusyhtiöille, muun muassa [DPD Francelle](carrier:dpd-fr), Ukrainan [Ukrposhtalle](carrier:ukrposhta) ja Romanian [FAN Courierille](carrier:fan-courier), joten tarkista, minkä kuljetusyhtiön kaupan sähköposti tai tekstiviesti mainitsee.

## Mitä Econtin seurantatilat tarkoittavat

econt.com avautuu bulgariaksi, ja kielen voi vaihtaa englanniksi. Nämä ovat Econtin englanninkieliset skannaustekstit siinä muodossa kuin Peek ne lukee ja siinä järjestyksessä kuin paketti ne kohtaa.

| Econtin tila | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Awaiting delivery to Econt` | Lähettäjä on [luonut lähetystarran](guide:tracking-statuses), mutta ei ole vielä luovuttanut pakettia. |
| `Submitted to courier` | Ensimmäisenä listassa: kuriiri on noutanut sen lähettäjältä. Myöhemmin: se on jakelussa. |
| `Arrival at an office` | Se on saapunut vieressä mainittuun Econtin toimipisteeseen tai logistiikkakeskukseen, mahdollisesti noutopisteeseesi. |
| `Received by line-haul` | Se on runkokuljetuksessa keskusten välillä; paikka näyttää reitin kaupungista kaupunkiin. |
| `Change delivery terms` | Joku muutti toimitusta, esimerkiksi toimipistettä. Paketti ei ole liikkunut. |
| `Shipment forwarding` | Se lähetetään edelleen toiseen paikkaan. |
| `Failed delivery` | Kuriiri ei pystynyt toimittamaan pakettia ja vei sen takaisin toimipisteeseen. |
| `Delivered` | Toimitettu sinulle tai noudettu. |
| `Delivery return` | Se palaa lähettäjälle. |
| `Shipment destruction` | Paketti hävitetään; Peek näyttää "Needs attention". Kysy kaupalta tai Econtilta. |
| `Return receipt: Delivered` | Allekirjoitettu saantitodistus saapui lähettäjälle; se ei kerro mitään uutta paketistasi. |

`Submitted to courier` on hämäävä merkintä: samat sanat tarkoittavat noutoa alussa ja jakelua lopussa, joten lue, mikä sitä edelsi. `Failed delivery` antaa syyn sulkeissa. Rivi `Change delivery terms` kertoo, mikä muuttui.

Bulgariankielisellä sivustolla yhteenvedossa lukee `В офис`, kun paketti odottaa toimipisteessä (valmis noudettavaksi, kun Econt nimeää säilyttävän toimipisteen), ja `Доставена`, kun se on toimitettu. `Information` on huomautus ilman vaihetta.

## Econtin toimitus, toimipisteet ja Econtomatit

**Kotiovelle** Econt toimittaa kaupungin sisällä osoitteeseen seuraavan arkipäivän klo 18:00 mennessä; muualla oman aikataulunsa mukaan. Sähköposti tai tekstiviesti kertoo, missä paketti on ja millä toimipisteellä tai kuriirilla se on. Lähettäjä voi tilata toimitusajan tai lauantaitoimituksen lisämaksusta.

**Toimipisteessä** seuraavaksi arkipäiväksi lähetetty paketti on perillä varhain aamulla toimipisteen avautuessa. Econt veloittaa päiväkohtaisen säilytysmaksun, kun paketti on odottanut yli seitsemän päivää.

**Econtomat-automaatilla**, avoinna 24/7: valitse "Receive a shipment", skannaa QR-koodi tai syötä kaksi PIN-koodia, maksa kortilla Econt-sovelluksessa jos maksettavaa on, ja ota paketti avautuneesta lokerosta. Econtomatit ottavat enintään 61 x 44 x 37 cm kokoisia paketteja.

**Toimituksen muuttaminen.** Econtin mukaan voit muuttaa vastaanottajaa, toimituspaikkaa ja -aikaa milloin tahansa: puhelimitse, sähköposti-ilmoituksen kautta tai e-Econt-profiilissasi. Vaihtoehtoihin kuuluvat toinen toimipiste, osoite, kaupunki tai päivä taikka jättäminen naapurille.

**Tavaroiden tarkistaminen.** Econtin hinnastossa on kolme maksutonta vaihtoehtoa, jotka lähettäjä voi lisätä sinulle: Review, Review and Test sekä Review, Test and Select.

## Econt-paketti myöhässä, kadonnut tai vaurioitunut

Econt ilmoittaa toimitusajaksi seuraavan arkipäivän paikkakunnille, joilla on Econtin toimipiste, enintään kolme arkipäivää paikkakunnille ilman toimipistettä ja yhdestä kahteen arkipäivää Econtomatista riippuen siitä, milloin paketti lähetettiin. Ei liikettä päiväkausiin? Katso [seuranta, joka ei päivity](guide:tracking-not-updating), ja kysy sitten Econtilta tai kaupalta.

**Vaurioitunut, puuttuva tai kadonnut.** Tee reklamaatio kohdasta "I want to file a claim" Econtin asiakaspalvelusivulla ja ilmoita kaupalle.

## Econtin puhelinnumero ja asiakaspalvelu

Econtin kanavat sen [asiakaspalvelusivulla](https://www.econt.com/en/client-center):

- **Bulgariasta tai Kreikasta:** 0 7001 7300, paikallispuhelun hinnalla tai liittymäsi hinnaston mukaan.
- **Muista maista:** +359 88 565 43 21, liittymäsi hinnaston mukaan.
- **Chat** palvelussa "Ask Ena".
- **Toimipisteet** ja niiden aukioloajat samalla sivulla olevasta toimipistehausta.

## Econt-paketin seuranta Peekillä

[Peek](/) ei pysty tunnistamaan Econt-pakettia sen 13 numerosta: se tarjoaa niitä muille kuljetusyhtiöille, kuten Delhiverylle, ja kysyy Econtilta ensimmäisenä, kun lisäät numeron verkkosivustolla Bulgariasta tai sovelluksessa puhelimella, jonka alueeksi on asetettu Bulgaria. Kaikkialta muualta Peek kysyy Econtilta viimeisenä, kun muut kuljetusyhtiöt ja seurantapalvelut eivät ole löytäneet numeroa. Kun kirjoitat numeron tämän sivun kenttään, Peek kysyy ensimmäisenä Econtilta, olitpa missä tahansa. Jos mikään ei tunne sitä, näet tekstin "not found yet · Peek keeps checking": valitse "Econt" kohdasta "Change". Tai liitä econt.com-linkki, jossa on `/services/track-shipment/`, `/tracking/` tai `/tracking/?num=` ja numero, mikä nimeää Econtin heti.

Tämän jälkeen se näyttää oman tilansa, joka asetetaan Econtin yhteenvedon perusteella sen ratkaistessa tilan, historian kartalla jokaisen toimipisteskannauksen toimipisteen kera (toimipiste, jonka Econt nimeää bulgariaksi, näkyy kaupunkinaan silloin kun Peek pystyy paikantamaan sen) sekä toimitusajan. Paketin odottaessa näkyy sen Econtin toimipisteen nimi, joka säilyttää pakettia. Peek ei näytä Econt-paketeille arvioitua toimituspäivää eikä painoa. Kollimäärä sekä lähettäjä- ja tilausviitteet jätetään pois; vastaanottajan nimi näkyy paketin lisänneelle kohdassa "Recipient", ja jaettu pakettilinkki piilottaa sen.

Skannaukset säilyttävät yllä olevat englanninkieliset tekstit; toimitus, jonka Econt kuittaa nimellä, näkyy muodossa `Delivered: <name>` paketin lisänneelle, ja Peekin omin sanoin ilman nimeä tai jaetussa linkissä; `Return receipt: …` -rivit eivät muuta mitään. Kellonajat luetaan Sofian aikana. Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, se tarkistaa enintään 10 minuutin välein, tai 2 minuutin välein klo 6:00 Sofian aikaa alkaen sinä päivänä, kun Econt skannaa paketin jakeluun, niin kauan kuin Econtin oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, uutisettoman vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Se voi ilmoittaa jokaisesta skannauksesta, tärkeistä vaiheista tai vain toimituspäivänä. Kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä tilaa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa.

## Kysymyksiä Econt-seurannasta

### Voinko nähdä Econt-seurannan englanniksi?

Peekissä kyllä: se näyttää Econtin skannaukset yllä olevan taulukon englanninkielisillä merkinnöillä. Myös econt.com-sivustolla on englanninkielinen versio kohdalla "Track a shipment".

### Kuinka kauan Econtin toimitus kestää?

Bulgariassa seuraava arkipäivä paikkakunnilla, joilla on Econtin toimipiste, enintään kolme arkipäivää paikkakunnilla, joilla ei ole, ja yhdestä kahteen arkipäivää Econtomatista riippuen lähetysajankohdasta, Econt kertoo.

### Miten seuraan Econt-pakettia rahtikirjanumerolla?

Liitä numero yllä olevaan kenttään ja valitse "Econt" kohdasta "Change": Peek ei pysty tunnistamaan Econtia pelkistä numeroista. Tai syötä se kohtaan "Track a shipment" osoitteessa econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – "Track a shipment" englanninkielisellä sivustolla
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bulgariankielinen sivusto ja merkinnät
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – perustettu 1993, Bulgaria
- [Econt: Customer service center](https://www.econt.com/en/client-center) – puhelinnumerot ja puheluhinta, Ask Ena, toimipisteet, "I want to file a claim"
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – seuraava arkipäivä, toimitusajat, aikaikkunat, lauantai, säilytysmaksu, muutokset, ilmoitukset, tarkistusvaihtoehdot
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, mitat, miten noutaa
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – seurantalinkki ilmoituksissa
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – naapuri, edelleenlähetys, toimipisteen valinta
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-numeroiset esimerkkirahtikirjanumerot
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek lukee
:::
