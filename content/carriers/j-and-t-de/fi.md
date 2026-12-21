---
title: J&T Express Germany seuranta: JTDE-numerot ja tilat
description: Seuraa J&T Express -pakettia Saksassa: miltä JTDE-numero näyttää, mitä kukin seurantarivi tarkoittaa ja miten toimia, jos paketti viivästyy tai katoaa.
slug: jt-express-germany-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt am Main) on J&T Express -pakettikonsernin saksalainen verkosto, joka toimittaa paketteja Saksassa. Jos verkkokauppa lähetti tilauksesi J&T:llä, seurantanumero alkaa kirjaimilla `JTDE`: liitä se yllä olevaan kenttään tai hae sitä [J&T:n omasta seurannasta osoitteessa jtexpress.de](https://www.jtexpress.de/tracking). Tilauksen lähettänyt kauppa antaa numeron toimitusviestissään tai tilaussivullasi.

## J&T Express Germanyn seurantanumero: miltä se näyttää

J&T:n usein kysyttyjen kysymysten sivun mukaan sen seurantanumerot alkavat kirjaimilla JTDE. Peek tuntee niille vain yhden muodon: `JTDE` ja sen jälkeen 12 numeroa, yhteensä 16 merkkiä. Keksityillä numeroilla:

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `JTDE000000000005` | `JTDE` ja 12 numeroa: J&T Express Germanyn paketti. Peek tunnistaa J&T Express Germanyn heti. |
| `JTDE00000000000` | Yksi numero liian vähän: ei vastaa J&T Express Germanyn muotoa, eikä Peek tunnista kuljetusyhtiötä. Tarkista, puuttuuko numero. |

Jos `JTDE`-alkuisessa numerossa on yksi merkki liian vähän tai liian paljon eikä mikään kuljetusyhtiö vastaa siihen, paketin sivu osoitteessa peektracker.com ilmoittaa siitä ("This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped." tai "… but has one character too many, so it may be mistyped.") ja pyytää vertaamaan numeroa toimitusviestiisi.

**Mistä numeron löytää.** J&T kertoo, että lähettäjä antaa numeron ja että se löytyy kaupan tilaussivulta, tilausvahvistuksesta, lähetyksestä kertovasta sähköpostista tai tekstiviestistä, toimituksesta ilmoittavista tai sen vahvistavista sähköposteista sekä paketin osoitekortista. Jos et löydä numeroa, J&T ohjaa ottamaan yhteyttä lähettäjään tai kauppapaikan asiakaspalveluun. Katso myös [miten löydät seurantanumeron](guide:find-tracking-number).

J&T:n seuranta hyväksyy enintään 10 numeroa yhdellä haulla välilyönneillä tai pilkuilla erotettuina.

**Samankaltaiset numerot.** J&T:n verkostoilla muissa maissa on omat seurantansa ja numeromuotonsa: `JTUK` ja 12 numeroa kuuluu yhtiölle [J&T Express UK](carrier:j-and-t-uk), `JTAU` ja 12 numeroa yhtiölle [J&T Express Australia](carrier:j-and-t-au), `JTE` ja 12 numeroa yhtiölle [J&T Express Middle East](carrier:j-and-t-middle-east), ja `JT` sekä 13 numeroa on J&T:n käytössä Kaakkois-Aasiassa ja Kiinassa ([J&T Express China](carrier:j-and-t-cn)). Vain `JTDE` kuuluu Saksan verkostolle. Jos J&T:n seuranta vastaa `Keine Abfrageergebnisse` (englanniksi `No tracking records yet`) tai Peek näyttää edelleen tilaa "Waiting for J&T Express Germany", vertaa numeroa kaupan sähköpostiin tai kysy kaupalta.

## J&T Express Germanyn seurantatilojen selitykset

J&T:n seuranta näyttää jokaisen tapahtuman kellonaikana ja yhtenä lauseena ilman paikkakuntaa. Sivusto avautuu saksaksi; jos vaihdat kielivalikosta englannin tai kiinan, se lataa tapahtumat kyseisellä kielellä. Peek pyytää lauseet englanniksi, joten alla ovat rivit, joita Peek näyttää siinä järjestyksessä kuin paketti ne kulkee:

| J&T:n tila | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T on noutanut paketin lähettäjältä. | "Received by carrier" |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Paketti saapui J&T:n lajittelukeskukseen. | "In transit" |
| `The shipment is dispatched from the transit center to the next destination` | Paketti lähti lajittelukeskuksesta seuraavaan etappiin. | "In transit" |
| `Your package has been loaded and is on its way to you` | Paketti on jakeluautossa matkalla toimitettavaksi. | "Out for delivery" |
| `Delivery failed because the address could not be found` | Kuljettaja ei löytänyt osoitettasi. | "Delivery attempted" |
| `Delivery failed, customer refused to accept` | Vastaanottaja kieltäytyi ottamasta pakettia vastaan. | "Delivery attempted" |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Kuljettaja vei paketin noutopisteeseen: J&T lähettää noutotiedot sähköpostitse. | "Ready for pickup" |
| `Your package has been successfully delivered.` | Toimitettu. J&T lisää toimitustavan (katso alla). | "Delivered" |
| `Returns have begun` | Epäonnistuneen toimituksen jälkeen paketti on matkalla takaisin lähettäjälle. | "Returned to sender" |
| `The shipment has been returned` | Palautus on valmis. | "Returned to sender" |

Lause, jota ei ole tässä taulukossa, käsitellään Peekin kaikille kuljetusyhtiöille yhteisten sääntöjen mukaan; tunnistamaton rivi näytetään sellaisena kuin J&T sen kirjoitti, ja sen tilaksi tulee "In transit", ellei paketti ole jo jakelussa tai sitä pidemmällä — silloin aiempi tila säilyy.

Kuormausrivi voi näkyä useamman kerran: J&T kirjaa sen jokaiselle jakelukierrokselle. Toimitusrivi jatkuu toimitustavalla 【】-sulkeissa ja päättyy asiakaspalveluriviin. Peek poistaa asiakaspalvelurivin ja säilyttää toimitustavan ilman sulkeita vain silloin, kun se on jokin näistä kuudesta:

- `Left with neighbor`: jätetty naapurille;
- `Front Door Porch`: ulko-ovelle;
- `Front Desk Reception`: vastaanottotiskille;
- `Garden Yard`: puutarhaan tai pihalle;
- `Mailbox`: postilaatikkoon;
- `Garage`: autotalliin.

Naapurille jätetty paketti näkyy siis Peekissä muodossa `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Kuka naapuri?** J&T:n seurannassa kyseisen tapahtuman yhteydessä näkyy linkki `Zustelldetails anzeigen` (englanninkielisellä sivulla `Click to view delivery details`). Napsauta sitä ja syötä toimitusosoitteen postinumero nähdäksesi naapurin nimen ja talonumeron; viiden väärän postinumeron jälkeen joudut odottamaan ennen uutta yritystä. Peek kysyy tietoja pelkällä seurantanumerolla ja näyttää vain, että paketti jätettiin naapurille — ei nimeä eikä osoitetta. Se jättää pois myös kaikki nimet ja puhelinnumerot, joita J&T:n rivi sisältää.

## J&T Express Germanyn toimitus: naapurit, turvalliset paikat ja kuvat

Peekin koodissa olevien lähetyshistorioiden perusteella J&T:n kuriiri kuormaa paketin jakelukierrokselle ja sitten toimittaa sen, jättää noutopisteeseen tai kirjaa syyn toimituksen epäonnistumiselle. Peekin koodi ei näytä luovutusta toiselle kuljetusyhtiölle: J&T:n seuranta seuraa pakettia toimitukseen asti. Ovellasi käyvä kuljettaja voi työskennellä yhdelle J&T:n franchising-kumppaneista: J&T kertoo verkkosivuillaan etsivänsä kumppaneita kaikkialta Saksasta pakettien jakeluun.

**Jakelussa.** Rivi `Your package has been loaded and is on its way to you` tarkoittaa, että paketti on jakelukierroksella. Näissä historioissa se tulee samana aamuna muutamia tunteja ennen toimitusta. J&T:n seuranta ei anna aikaikkunaa eikä arvioitua toimituspäivää, joten Peek ei voi näyttää niitä.

**Toimitusvalinnat.** Pakettisi toimitusilmoitussähköpostissa on linkki J&T:n [toimitusvalintojen sivulle](https://www.jtexpress.de/delivery-preference). Vahvista postinumerosi ja valitse jokin J&T:n tarjoamista tavoista: kuittaus itsellesi, naapurille (ilmoitat naapurin nimen sekä asuuko hän naapurissa vai samassa kerroksessa) tai vastaanottotiskille, taikka jättö ilman kuittausta ulko-ovelle, puutarhaan, postilaatikkoon tai autotalliin. J&T kertoo kuljettajan noudattavan valintaasi, mikä vähentää uusintayrityksiä ja väärään paikkaan toimitettuja paketteja, ja että antamiasi tietoja käytetään vain kyseiseen toimitukseen. Jos valitset jättöpaikan ilman kuittausta, sivu varoittaa katoamisriskin siirtyvän sinulle heti kun paketti on jätetty sinne. Jos paketin tila ei enää salli valintaa, sivu ilmoittaa siitä.

**Toimituskuva.** J&T:n toimitustodistuksen tietosuojaselosteen mukaan kuljettaja kuvaa paketin luovuttaessaan sen sinulle tai jättäessään sen sovittuun paikkaan siten, että kuvaan rajataan vain paketti ja tarvittava osa jättöpaikasta; vahingossa kuvaan osuneet henkilöt sumennetaan automaattisesti. J&T poistaa kuvan pääsääntöisesti kuuden kuukauden kuluttua toimituksesta, voi säilyttää sitä tämän ajan kuluessa tehdyn reklamaation ratkaisuun asti ja voi näyttää kuvan lähettäjälle reklamaation selvittämiseksi.

**Kieltäytyminen tai osoitetta ei löydy.** Rivin `Delivery failed, customer refused to accept` jälkeen kuriiri kuormasi paketin uudelle kierrokselle seuraavana aamuna Peekin koodin tuntemissa historioissa. Rivin `Delivery failed because the address could not be found` jälkeen tarkista tilauksesi osoite. Jos jokin puuttuu, kuten huoneiston numero tai ovikellon nimi, ilmoita kaupalle heti, sillä kauppa tilasi kuljetuksen antamallasi osoitteella. Myös J&T:n UKK kehottaa ottamaan heti yhteyttä lähettäjään tai kauppapaikkaan: kun paketti on lähtenyt, osoitteen muuttamisen mahdollisuus riippuu sen sijainnista ja lähettäjän säännöistä. Epäonnistunutta toimitusta voi seurata `Returns have begun`. Katso [miten toimitusosoitetta muutetaan](guide:change-delivery-address) ja [epäonnistuneet toimitukset](guide:missed-delivery).

**Yritykset ja nouto.** J&T:n verkkosivuilla ei kerrota toimitusyritysten määrää, säilytysaikaa eikä jakeluaikoja, eikä niillä luetella pakettipisteitä, automaatteja tai terminaaleja, joista paketin voisi noutaa. Yksi Peekin koodin tuntema J&T Express Germanyn rivi kuitenkin kertoo paketin toimitetun noutopisteeseen ja noutotietojen tulevan J&T:n sähköpostissa. Kysy kaupalta tai tarkista toimitusviestisi.

## Kun J&T Expressin paketti viivästyy, katoaa tai palautuu

Kauppa valitsi J&T:n, joten verkkokauppatilauksessa kauppa on ensisijainen yhteyshenkilösi. Saksan lain mukaan kuluttajan ostaessa yritykseltä myyjä kantaa kuljetuksen aikaisen katoamis- ja vahingoittumisriskin, ellet ole itse palkannut kuljetusyhtiötä, jota myyjä ei ollut etukäteen nimennyt.

**Seuranta ei liiku.** J&T ei julkaise toimitusaikoja vastaanottajille. Jos paketti on tilassa "Received by carrier" tai "In transit" ilman uutta riviä neljään päivään, Peek merkitsee sen viimeisimmän rivin päivämäärällä ("No tracking update since Mon 12 Oct") ja näyttää linkin "Get help from J&T Express Germany". Jos mitään ei tapahdu sen jälkeenkään, kysy kaupalta tai soita J&T:n puhelinpalveluun seurantanumerosi kanssa. Lisätietoa oppaassa [kun seuranta ei päivity](guide:tracking-not-updating).

**Ei vielä seurantatietoja.** Numero, jota J&T:n seuranta ei vielä tunne, näkyy tilassa "Waiting for J&T Express Germany". Kaupat luovat numeron usein ennen kuin paketti luovutetaan kuljetukseen. Jos J&T ei tunne numeroa vielä kahden päivän kuluttuakaan eikä mikään muu palvelu ole vastannut siihen, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata. Tarkista numero kaupalta ja kysy, onko paketti todella lähetetty.

**Merkitty toimitetuksi, mutta paketti puuttuu.** Lue toimitusrivi Peekistä: jos siinä mainitaan paikka, kuten `Mailbox` tai `Garage`, katso sieltä; jos siinä lukee `Left with neighbor`, kysy naapureiltasi tai tarkista naapurin tiedot J&T:n seurannasta (katso yllä). Myös J&T:n UKK pyytää tarkistamaan, ottiko perheenjäsen, naapuri tai talon henkilökunta paketin vastaan. Eikö pakettia silti löydy? Ilmoita siitä J&T:n puhelinpalveluun ja pyydä kaupalta hyvitystä tai uutta pakettia seurantanumerosi kanssa. Katso myös [merkitty toimitetuksi, mutta ei saapunut](guide:delivered-not-received).

**Kadonnut, vaurioitunut tai palautettu.** Pyydä kaupalta hyvitystä tai uutta lähetystä seurantanumerosi kanssa. J&T:n UKK ei sisällä korvauslomaketta, määräaikaa eikä korvausperusteita vastaanottajille; määräajat tulevat Saksan laista. Saksan kauppalain (HGB) 438 §:n mukaan näkyvästä vauriosta on ilmoitettava viimeistään luovutuksen yhteydessä (kuljettajalle ilmoittaminen riittää) ja piilevästä vauriosta seitsemän päivän kuluessa toimituksesta tekstimuodossa, esimerkiksi sähköpostitse J&T:lle; määräaika täyttyy, kun ilmoitus lähetetään ajoissa. Jos et pääse J&T:n kanssa sopuun kadonneesta tai vaurioituneesta paketista, voit viedä asian Bundesnetzagenturin postialan sovitteluelimeen (Schlichtungsstelle Post), joka on maksuton, käsittelee sekä vastaanottajien että lähettäjien hakemuksia ja pyytää hakemusta verkkolomakkeellaan. Suurten verkkokauppojen paketit kulkevat kuitenkin usein erityisehdoilla, jotka sulkevat sovittelun pois; tällöin voit silti kääntyä Bundesnetzagenturin postiasioiden kuluttajapalvelun (Verbraucherservice Post) puoleen. Katso [kadonneet paketit](guide:lost-parcel), [vaurioituneet paketit](guide:damaged-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## J&T Express Germanyn asiakaspalvelu ja yhteystiedot

J&T Express Germanyn yhteyskanavat sellaisina kuin ne luettiin [sen yhteystietosivulta](https://www.jtexpress.de/get-help) 14. marraskuuta 2026:

- **Puhelin:** +49 6931090650 (Saksasta 069 31090650), maanantaista perjantaihin klo 8.00–20.00, suljettu pyhäpäivinä.
- **Sähköposti:** de-jtservice@jtexpress.de.
- **Live-chat:** "Start Chat" englanninkielisillä yhteys- ja UKK-sivuilla (luettu 3. marraskuuta 2026; 14. marraskuuta saksankielisillä sivuilla lukee "Chat starten").
- **Toimituskuvat ja henkilötiedot:** de-dpo@jtexpress.de (toimitustodistuksen tietosuojaselosteesta).
- **Toimipaikka:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Oikeudellisessa ilmoituksessa rekisteröity osoite on Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Verkkokauppatilauksessa ota silti ensin yhteyttä kauppaan, sillä se tilasi toimituksen J&T:ltä. Kauppapaikan tilauksessa käytä tilaussivun tukitoimintoa. Kun paketin seuranta on pysähtynyt, Peekin linkki "Get help from J&T Express Germany" avaa J&T:n yhteystietosivun.

## J&T Express Germanyn pakettien seuranta Peekissä

[Peek](/) tunnistaa J&T Express Germanyn heti `JTDE`-numerosta ("Detected carrier"), kirjoititpa sen välilyönneillä tai ilman, isoilla tai pienillä kirjaimilla, ja kysyy J&T:n omasta seurannasta pelkällä numerolla ilman postinumeroa tai tiliä. Myös www.jtexpress.de/tracking-linkki, jossa on `?q=` ja numero, toimii; jos linkissä on muunlainen numero, Peek lukee sen aivan kuin olisit liittänyt sen yksinään. Jos numerosi ei ole `JTDE`-muotoa, liitä se silti: Peek seuraa yli 5 500 kuljetusyhtiötä. J&T Express Germanyn valitseminen painikkeella "Change" toiselle numeromuodolle ei auta: Peek vastaa, että se "doesn’t issue numbers like this one".

Peek näyttää tilan, jokaisen tapahtuman tarkan kellonajan ja toimitusajan. J&T antaa jokaisen tapahtuman tarkkana ajankohtana, joten Peek näyttää sen laitteesi aikavyöhykkeessä; osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historian viimeinen rivi ilmoittaa aikavyöhykkeen ("Times are in your time zone: …"). Tapahtumat tulevat J&T:n englanniksi, vaikka lukisit ne saksaksi osoitteessa jtexpress.de. J&T ei anna paikkakuntaa, arvioitua toimituspäivää eikä painoa, joten Peek ei näytä karttaa. Hyvin pitkästä historiasta säilytetään 100 uusinta tapahtumaa. Paketin sivulla oleva linkki "Open the J&T Express Germany website" avaa numerosi J&T:n omassa seurannassa.

Kunnes J&T skannaa paketin, Peek jatkaa kyselyä ja näyttää tilan "Waiting for J&T Express Germany" (tai kahden päivän kuluttua pyynnön tarkistaa numero, jos J&T ei vieläkään tunne sitä). Peek ei kysy J&T Express Germanyn paketeista miltään seurantapalvelulta: jokainen tapahtuma tulee J&T:n omasta seurannasta. Jos J&T:n seuranta vastaa myöhemmin ilman tapahtumia paketille, jolla oli jo tapahtumia, Peek säilyttää aiemmin löytämänsä tapahtumat ja ilmoittaa tilanteen jatkuessa: "The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking."

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tiedot enintään 10 minuutin välein, ja enintään 2 minuutin välein paikallista aikaa klo 6 alkaen sinä päivänä, jona J&T kirjaa paketin jakeluun, kun J&T:n oma seuranta vastaa; muulloin tunnin välein. Kahden päivän kuluttua ilman uutta tapahtumaa (12 tunnin kuluttua, kun tilana on "Received by carrier") tarkistusväli harvenee tuntiin, ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Voit valita ilmoitukset vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Peek ei voi ottaa yhteyttä J&T:hen tai kauppaan puolestasi, muuttaa osoitetta tai varata uutta toimitusta.

## Usein kysyttyä J&T Express Germanyn seurannasta

### Onko J&T Express Germany luotettava?

Kyllä. Frankfurt am Mainiin rekisteröity J&T Express Germany GmbH on saksalainen yhtiö, joka kuuluu vuonna 2015 Indonesiassa perustettuun ja Hongkongissa pörssilistattuun J&T Express -pakettikonserniin. Saksan postivalvoja Bundesnetzagentur on merkinnyt yhtiön postipalveluntarjoajien rekisteriinsä 1. syyskuuta 2026 alkaen. J&T etsii franchising-kumppaneita kaikkialta Saksasta viimeisen kilometrin jakeluun ja noutoihin. Jokainen yllä olevan tilataulukon lause on luettu aidoista J&T Express Germanyn lähetyksistä.

### Millä naapurilla J&T-pakettini on?

J&T:n seuranta kertoo sen: napsauta toimitustapahtuman alla linkkiä `Zustelldetails anzeigen` (englanniksi `Click to view delivery details`) ja syötä toimitusosoitteen postinumero nähdäksesi naapurin nimen ja talonumeron. Peek näyttää vain merkinnän `Left with neighbor` ilman nimeä tai osoitetta.

### Onko J&T Expressillä pakettipisteitä Saksassa?

J&T:n saksalainen sivusto ei luettele yhtään, mutta yksi Peekin tuntema J&T Express Germanyn rivi kertoo paketin toimitetun noutopisteeseen ja tietojen tulevan sähköpostilla J&T:ltä. Toimitusvalintojen sivulla voit pyytää toimitusta suoraan sinulle, naapurille, vastaanottotiskille tai turvalliseen paikkaan osoitteessasi.

### Miksi J&T-seurantanumeroni ei löydy?

Tarkista, että se alkaa kirjaimilla `JTDE` ja sen perässä on 12 numeroa: J&T:n muiden verkostojen numerot, kuten `JTUK` Isossa-Britanniassa, eivät kuulu Saksan verkostoon. Jos numero on oikein, J&T:llä ei ehkä vielä ole pakettia: sen seuranta vastaa `Keine Abfrageergebnisse` (`No tracking records yet`) ja Peek näyttää tilan "Waiting for J&T Express Germany". Jos J&T ei tunne numeroa vielä kahden päivän jälkeenkään eikä mikään muu palvelu ole vastannut siihen, Peek pyytää tarkistamaan numeron, valitsemaan toisen kuljetusyhtiön tai poistamaan paketin. Jos J&T:llä ei ole merkintöjä useankaan päivän jälkeen, kysy kaupalta.

### Miten otan yhteyttä J&T Expressiin Saksassa?

Soita numeroon +49 6931090650 (maanantaista perjantaihin klo 8.00–20.00), käytä live-chatia osoitteessa jtexpress.de tai lähetä sähköpostia osoitteeseen de-jtservice@jtexpress.de. Verkkokauppatilauksessa kysy ensin kaupalta, koska se tilasi toimituksen.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – seuranta, enintään 10 numeroa, kielet, tapahtumien uudelleenlataus, ei-tietoja-viesti, naapurin tiedot postinumeron takana, viisi yritystä
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE-numerot ja mistä ne löytyvät, merkitty toimitetuksi mutta ei saapunut, väärä osoite, live-chat; ei toimitusaikoja, yritysmääriä tai korvaussääntöjä
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – linkki ilmoitussähköpostissa, postinumerotarkistus, tavat kuittauksella ja ilman, riski valitussa paikassa, vähemmän uusintatoimituksia ja virhetoimituksia, tiedot vain kyseiseen toimitukseen
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – puhelin, aukioloajat, chat, sähköposti, toimipaikan osoite
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt am Main
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – toimituskuvat, kuusi kuukautta, reklamaatiot, tietosuojan yhteystieto
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franchising-kumppanit kaikkialta Saksasta viimeisen kilometrin jakeluun ja noutoon
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – perustettu 2015 Indonesiassa, listaus Hongkongissa
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – nimet, JTDE-muoto, seurantalinkit, aidoista paketeista luetut lauseet ja niiden vaiheet, jakelukierrokset, toimitustavat, pois jätetyt tiedot, tukisivu
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – englanninkieliset lauseet, tarkat tapahtuma-ajat, ei paikkakuntaa, arvioitua päivää eikä painoa, nimet ja puhelinnumerot pois, 100 uusinta tapahtumaa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – muiden J&T-verkostojen numeromuodot, ei luovutusta toiselle yhtiölle, ei kyselyjä seurantapalveluilta
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – myyjän kuljetusriski
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – näkyvän vaurion ilmoitus luovutettaessa, piilevä vaurio seitsemän päivän kuluessa, tekstimuoto, ajoissa lähettäminen riittää
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – postipalveluntarjoajien rekisteri: J&T Express Germany GmbH merkitty 1. syyskuuta 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – vastaanottajat voivat hakea, verkkolomake, maksuton, verkkokauppapakettien erityisehdot, Verbraucherservice Post
:::
