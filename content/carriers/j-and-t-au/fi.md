---
title: J&T Express Australia -seuranta: JTAU-numerot ja tilat
description: Seuraa J&T Express Australia -pakettia: miltä JTAU-numero näyttää, mitä seurantatilat tarkoittavat ja mitä tehdä, jos paketti myöhästyy tai katoaa.
slug: jt-express-australia-paketin-seuranta
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) on Kaakkois-Aasiassa ja Kiinassa toimivan J&T Express -pakettikonsernin australialainen tytäryhtiö. Se toimittaa paketteja Australiassa verkkokauppa-alustoille, brändeille ja jälleenmyyjille, mukaan lukien ulkomailta tulevat tilaukset niiden läpäistyä tullin. Jos kauppa lähetti tilauksesi J&T:llä, seurantanumero alkaa kirjaimilla `JTAU`: liitä se yllä olevaan kenttään tai tarkista se [J&T:n omassa seurannassa](https://www.jtexpress.au/tracking). Numero on tilauksen lähettäneellä kaupalla, sen toimitusvahvistussähköpostissa tai tilaussivullasi.

## J&T Express Australia -seurantanumero: miltä se näyttää

J&T kutsuu sitä seurantanumeroksi tai rahtikirjanumeroksi. Australialainen J&T-rahtikirjanumero koostuu etuliitteestä `JTAU` ja 12 numerosta, yhteensä 16 merkistä, eikä Peek tunne sille muuta muotoa. Keksityillä numeroilla:

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `JTAU482910573649` | `JTAU` ja 12 numeroa: J&T Express Australian paketti. Peek tunnistaa J&T Express Australian heti. |
| `JTAU48291057364` | Yksi numero puuttuu. Ei vastaa J&T Express Australian muotoa, eikä Peek tunnista mitään kuljetusyhtiötä: tarkista, puuttuuko yksi numero. Jos mikään kuljetusyhtiö ei vastaa sille, peektracker.com ilmoittaa "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` ja 12 numeroa: [J&T Express UK](carrier:j-and-t-uk), ei Australian verkosto. |
| `JTDE482910573649` | `JTDE` ja 12 numeroa: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` ja 12 numeroa: [J&T Express Middle East](carrier:j-and-t-middle-east) Saudi-Arabiassa, Arabiemiraateissa ja Kuwaitissa. |
| `JT4829105736491` | `JT` ja 13 numeroa: J&T:n verkostot Kaakkois-Aasiassa ja Kiinassa ([J&T Express China](carrier:j-and-t-cn)). |

J&T:n muiden maiden verkostoilla on omat seurantasivunsa ja omat numeronsa: vain `JTAU` kuuluu Australian verkostoon. Välilyönneillä, väliviivoilla ja pienillä kirjaimilla ei ole Peekissä merkitystä: `jtau 4829 1057 3649` toimii samoin kuin ensimmäinen rivi. Peekin luettelo tuntee kuljetusyhtiön myös nimillä J&T Express (AU), J&T Express AU, J&T Australia ja JT Express Australia.

**Mistä se löytyy.** Kaupan toimitusvahvistussähköpostista, kaupan tai markkinapaikan tilaussivulta tai toimitusta koskevasta viestistä. J&T saa nimesi, osoitteesi ja yhteystietosi lähettäjältä tai markkinapaikalta, jolta tilasit, joten jos et löydä numeroa, kysy kaupalta tai katso [miten seurantanumero löytyy](guide:find-tracking-number).

**Haku.** J&T:n seuranta näyttää `No tracking records yet`, kun se ei tunne numeroa. Jos Peek näyttää edelleen tilaa "Waiting for J&T Express Australia", tarkista kaikki 16 merkkiä kaupan sähköpostista ja kysy sitten kaupalta.

## J&T Express Australia -seurantatilojen selitykset

J&T:n seuranta ilmoittaa jokaisesta skannauksesta ajan ja yhden lauseen ilman terminaalia tai paikkakuntaa. Peek pyytää lauseet englanniksi. Nämä ovat rivit, jotka Peekin koodi on nähnyt oikeilla J&T Express Australian paketeilla siinä järjestyksessä kuin paketti kulkee niiden läpi:

| J&T:n tila | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Ulkomailta tullut paketti on läpäissyt tullin, ja J&T on noutanut sen tullihuolitsijalta. J&T:n ensimmäinen skannaus maahantuodulle paketille. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T on vastaanottanut paketin ja valmistelee sen kuljetusta. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Paketti on saapunut J&T:n keskukseen ja odottaa seuraavaa osuutta. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Paketti on lähtenyt J&T:n keskuksesta kohti seuraavaa pysähdyspaikkaa. | "In transit" |
| `Your parcel is out for delivery.` | Paketti on matkalla sinulle toimitettavaksi. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kuriiri totesi rakennuksen suljetuksi, ja J&T yrittää uudelleen. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Toimitus epäonnistui, koska osoite vaikuttaa virheelliseltä, ja J&T pyytää korjattua osoitetta. | "Delivery attempted" |
| `Your parcel has been delivered.` | Toimitettu. | "Delivered" |

`The parcel has been picked up from customs clearance.` kuulostaa tullipysäytykseltä, mutta tarkoittaa päinvastaista: tullaus on valmis ja paketti on J&T:llä. Lisää ulkomaisista paketeista oppaassa [tullaus](guide:customs).

Taulukon ulkopuolinen lause käsitellään kaikkia kuljetusyhtiöitä koskevilla Peekin säännöillä; jos Peek ei tunnista lausetta, se näytetään J&T:n kirjoittamassa muodossa tilalla "In transit", ellei paketti ole jo jakelussa tai sitä pidemmällä, jolloin aiempi tila säilyy.

J&T:n seurannassa osa lauseista päättyy J&T:n asiakaspalvelunumeroon tai kehotukseen soittaa sinne. Peek jättää tämän pois. Se poistaa myös hakasuluissa olevat tekstit, puhelinnumerot sekä kuriirien, kuljettajien ja lähettäjien nimet. Paketin lisännyt käyttäjä näkee, kuka sen kuittasi, vastaanotti tai nouti; jaettu linkki näyttää toimituksen tilana "Delivered" ilman nimeä. Koska skannaukset eivät kerro paikkaa, J&T:n seuranta ja Peek eivät pysty kertomaan, missä osavaltiossa tai terminaalissa paketti on.

## J&T Express Australian toimitus ja toimitustodiste

J&T rekrytoi toimituskumppaneita eri puolilta Australiaa, eli yrityksiä, jotka hoitavat viimeisen kilometrin jakelun ja noudot. Peekin koodin taustalla olevissa oikeissa paketeissa J&T:n kuriiri ottaa paketin jakeluun ja joko toimittaa sen tai ilmoittaa syyn toimituksen epäonnistumiseen. Peekin koodi ei näytä luovutusta toiselle kuljetusyhtiölle: J&T:n seuranta seuraa pakettia kotiovellesi asti.

**Ulkomaisilta linjoilta tulevat paketit.** Kansainväliset kuljetuslinjat voivat luovuttaa paketteja J&T:lle Australiassa. Kiinalainen logistiikkayhtiö [Yanwen](carrier:yanwen) luovuttaa pakettinsa erissä saapumissatamassa, minkä jälkeen Yanwenin oma seuranta sisältää J&T:n lauseet, joista osan perässä on J&T:n asiakaspalvelunumero. Jos tilauksesi tuli Yanwen-numerolla, jatka sen seuraamista: Peek näyttää J&T:n skannaukset sen historiassa ilman kyseistä numeroa ja merkitsee J&T:n noudon tilaksi "In transit", koska paketti on ollut Yanwenilla jo pitkään.

**Jakelussa.** `Your parcel is out for delivery.` tarkoittaa, että paketti on jakelukierroksella. J&T:n seuranta ei anna toimitusikkunaa tai arvioitua toimituspäivää, joten Peek ei voi näyttää niitä.

**Rakennus suljettu.** `The building was closed when we arrived. We'll try again.` tarkoittaa, että J&T tuo paketin toisella kertaa. Oikeassa paketissa, jossa Peekin koodi näki tämän tilan, se ilmestyi heti paketin lähdettyä jakeluun, ja paketti lähti sen jälkeen uudelleen kuljetuskeskuksesta. Jos rakennus on päivisin usein suljettu, kysy kaupalta, voitko käyttää toista toimitusosoitetta.

**Osoiteongelma.** Ilmoituksen `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` jälkeen tarkista tilauksesi osoite. Jos jokin tieto, kuten asunnon numero tai postinumero, puuttuu, ota heti yhteyttä kauppaan: se tilasi kuljetuksen antamallasi osoitteella. Katso [toimitusosoitteen muuttaminen](guide:change-delivery-address) ja [epäonnistunut toimitus](guide:missed-delivery).

**Toimitusyritykset, turvalliset paikat ja noutopisteet.** J&T ei kerro verkkosivuillaan, kuinka monta kertaa se yrittää toimitusta, jättääkö se paketteja turvalliseen paikkaan tai kuinka kauan se säilyttää toimittamatta jäänyttä pakettia. Mikään Peekin koodin tuntemista J&T Express Australian riveistä ei ohjaa pakettia noutopisteeseen tai pakettiautomaattiin. Kysy kaupalta tai tarkista toimitusviestisi.

**Toimitustodiste.** J&T:n tietosuojaseloste kuvaa, mitä ovellasi tapahtuu:

- Kuljettaja kirjaa jokaisen toimituksen tai toimitusyrityksen J&T:n sovellukseen. Tietue voi sisältää kuvia paketista jättöpaikassa, päivämäärän ja kellonajan, kuljettajan laitteen sijainnin, allekirjoituksen tarvittaessa sekä toimitushuomautuksia.
- J&T ohjeistaa kuljettajiaan kuvaamaan paketin jättöpaikassa siten, että ihmiset, rekisterikilvet ja asuntojen sisätilat jäävät mahdollisuuksien mukaan kuvan ulkopuolelle.
- Saat toimitustodisteen linkkinä tekstiviestillä tai muulla sähköisellä ilmoituksella. Kuka tahansa linkin saanut voi avata sen, eikä siinä mainita kuljettajan nimeä.
- Jos et halua, että paketista otetaan kuvaa, J&T pyytää toimittamaan toimitusohjeet tietosuojayhteysosoitteeseen dataprotection@jtexpress.au.

## J&T-paketti ei liiku, katosi tai merkitty toimitetuksi saamatta

Kauppa valitsi J&T:n, joten verkkokauppatilauksessa kauppa on ensimmäinen yhteyshenkilösi.

**Ei uusia skannauksia.** Paketti, jonka tila on "Received by carrier" tai "In transit" ilman uutta riviä neljään päivään, saa Peekissä merkinnän viimeisimmän rivin päivämäärästä ("No tracking update since Mon 12 Oct") ja linkin "Get help from J&T Express Australia". Jos mikään ei liiku senkään jälkeen, ota seurantanumerosi kanssa yhteyttä kauppaan tai J&T:n asiakaspalveluun (alla). Lisää oppaassa [seuranta ei päivity](guide:tracking-not-updating).

**Ei vielä seurantatietoja.** Numero, jota J&T:n seuranta ei vielä tunne, näkyy tilassa "Waiting for J&T Express Australia". Kaupat luovat numeron usein ennen kuin luovuttavat paketin kuljetettavaksi. Jos J&T ei kahden päivän kuluttua vieläkään tunne numeroa eikä mikään muu palvelu ole vastannut sille, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata. Tarkista numero kaupalta ja kysy, onko paketti varmasti lähetetty.

**Merkitty toimitetuksi, mutta pakettia ei löydy.** Avaa J&T:n tekstiviestissä oleva toimitustodistelinkki ja tarkista kuvassa näkyvä paikka, sen jälkeen oviesi ympäristö, kotitaloutesi jäsenet ja naapurit. Eikö pakettia vieläkään löydy? Ilmoita asiasta seurantanumeron kanssa kaupalle ja J&T:lle: J&T:n tietosuojaselosteen mukaan se käyttää näitä tietoja kadonneiden, vahingoittuneiden ja väärään osoitteeseen toimitettujen pakettien selvittämiseen. Pyydä kaupalta hyvitystä tai uutta pakettia. Katso myös [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut tai vahingoittunut.** J&T:n sivustolla ei ole vastaanottajille tarkoitettua korvausmenettelyä. Myös kauppa tai markkinapaikka saa toimitustodisteen, joten pyydä siltä hyvitystä tai korvaavaa lähetystä seurantanumerosi kanssa. Katso [kadonneet paketit](guide:lost-parcel) ja [vahingoittuneet paketit](guide:damaged-parcel).

## J&T Express Australian asiakaspalvelu ja yhteystiedot

[J&T:n yhteystietosivun](https://www.jtexpress.au/contact) mukaan:

- **Puhelin:** 13 18 18, aukioloajat 08:00–20:00. Sivulla ei mainita viikonpäiviä.
- **Sähköposti:** service@jtexpress.au.

Sivun toinen osoite on yrityksille (business@jtexpress.au). J&T:n tietosuojaselosteen mukaan sen puhelinkeskus ja asiakaspalveluntarjoajat sijaitsevat Malesiassa ja Filippiineillä.

Verkkokauppatilauksessa ilmoita myös kaupalle: se tilasi toimituksen J&T:ltä. Markkinapaikkatilauksessa käytä tilaussivun tukitoimintoa. Pysähtyneessä paketissa Peekin "Get help from J&T Express Australia" -linkki avaa J&T:n yhteystietosivun.

J&T voi lähettää sinulle toimitustodistelinkin tekstiviestillä toimituksen jälkeen, joten J&T-pakettia koskeva tekstiviesti ei ole automaattisesti huijaus. Jos viestissä pyydetään maksua tai henkilötietojasi, tarkista se oppaasta [toimitushuijausviestit](guide:delivery-scam-texts) ennen kuin napautat mitään.

## J&T Express Australian pakettien seuranta Peekillä

[Peek](/) tunnistaa J&T Express Australian heti `JTAU`-numerosta ("Detected carrier"), olipa se kirjoitettu välilyönneillä tai ilman, isoilla tai pienillä kirjaimilla, ja hakee tiedot J&T:n omasta seurannasta pelkällä numerolla ilman postinumeroa tai tiliä. Myös www.jtexpress.au/tracking-linkki, jossa on `?q=` ja numero, toimii; jos linkissä on toisenlainen numero, Peek lukee sen ikään kuin olisit liittänyt numeron sellaisenaan. Jos numerosi ei ole `JTAU`-muotoinen, liitä se silti: Peek seuraa yli 5 500 kuljetusyhtiötä. 13-numeroinen `JT`-numero sopii J&T:n verkostoihin Kaakkois-Aasiassa ja Kiinassa: Peek kysyy J&T Express Chinalta ja seurantapalveluilta ("Checking tracking services…"). J&T Express Australian valitseminen "Change"-toiminnolla toisenmuotoiselle numerolle ei auta: Peek ilmoittaa, että se "doesn’t issue numbers like this one".

Peek näyttää tilan, jokaisen skannauksen tarkan ajan sekä toimitusajan. J&T antaa jokaiselle skannaukselle tarkan ajankohdan, joten Peek näyttää sen laitteesi aikavyöhykkeessä; peektracker.com-sivustolla sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja aikavyöhykkeen nimeen. Skannaukset tulevat J&T:n englanninkielisinä. J&T ei ilmoita paikkaa, arvioitua toimituspäivää tai painoa, joten Peek ei näytä karttaa. Peek ei myöskään näytä J&T:n toimitustodistetta: avaa kuva J&T:n tekstiviestin linkistä. J&T:n seuranta voi näyttää myös toimiston yhteystietoja; Peek jättää ne pois. Hyvin pitkässä historiassa se säilyttää 100 uusinta skannausta. Pakettisivun "Open the J&T Express Australia website" avaa numerosi J&T:n seurannassa.

Kunnes J&T skannaa paketin, Peek jatkaa kyselyä ja näyttää "Waiting for J&T Express Australia" (tai kahden päivän jälkeen pyynnön tarkistaa numero, jos J&T ei edelleenkään tunne sitä). Kun J&T:n seuranta ei ole tavoitettavissa tai ei tunne numeroa, Peek kysyy seurantapalveluilta ja näyttää niiden historian niiden omilla sanoilla.

Kun paketti on auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tiedot jopa 10 minuutin välein ja 2 minuutin välein klo 6:00 paikallista aikaa alkaen päivänä, jona J&T skannaa sen jakeluun, kun J&T vastaa (pelkkien seurantapalvelujen kautta tunnin välein, hiljaisen päivän jälkeen 3 tunnin välein ja samana päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kahden hiljaisen päivän jälkeen (12 tunnin jälkeen tilassa "Received by carrier") tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Ilmoitukset: "Every scan", "Important steps" tai "Delivery only". Peek ei voi ottaa yhteyttä J&T:hen tai kauppaan, muuttaa osoitetta tai varata uutta toimitusta.

## Kysymyksiä J&T Express Australian seurannasta

### Onko J&T Express Australia luotettava?

Kyllä. Australian Business Register listaa J&T EXPRESS AUSTRALIA PTY LTD:n australialaiseksi yksityiseksi yritykseksi, jolla on 4. kesäkuuta 2026 lähtien aktiivinen ABN-tunnus (18 698 743 609) ja päätoimipaikka Uudessa Etelä-Walesissa; sen tietosuojaselosteessa ilmoitetaan rekisteröity toimipaikka Villawoodissa NSW:ssä. Se kuuluu Hongkongin pörssissä listattuun (01519.HK) J&T Express -pakettikonserniin, joka perustettiin Indonesiassa vuonna 2015. Sen seurantanumerot alkavat kirjaimilla `JTAU`, ja jokainen yllä olevan tilataulukon lause on luettu oikeista J&T Express Australian paketeista.

### Mitä "picked up from customs clearance" tarkoittaa J&T:n seurannassa?

Tullaus on valmis. Paketti tuli ulkomailta, läpäisi tullin, ja J&T nouti sen tullihuolitsijalta toimitettavaksi. Se on J&T:n ensimmäinen skannaus maahantuodulle paketille, ja Peek näyttää sen tilana "Received by carrier", ei tullipysäytyksenä.

### Miksi J&T-seurantanumeroani ei löydy?

Tarkista, että se alkaa kirjaimilla `JTAU` ja sen perässä on 12 numeroa: J&T:n muiden verkostojen numerot, kuten `JTUK` Isossa-Britanniassa, eivät ole australialaisia. Jos numero on oikein, paketti ei ehkä ole vielä J&T:llä: sen seuranta ilmoittaa `No tracking records yet`, ja Peek näyttää "Waiting for J&T Express Australia". Jos J&T ei kahden päivän kuluttua vieläkään tunne numeroa eikä mikään muu palvelu ole vastannut sille, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Jos J&T:llä ei ole merkintöjä useankaan päivän jälkeen, kysy kaupalta.

### Miten otan yhteyttä J&T Express Australiaan?

Soita numeroon 13 18 18 (aukioloajat 08:00–20:00) tai lähetä sähköpostia osoitteeseen service@jtexpress.au yhteystietosivun mukaisesti. Verkkokauppatilauksessa ilmoita myös kaupalle: se tilasi toimituksen.

### Ottaako J&T Express Australia kuvan toimituksen yhteydessä?

Kyllä. Sen tietosuojaselosteen mukaan kuljettajat kuvaavat paketin ja paikan, johon se jätettiin, ja saat toimitustodisteen linkkinä tekstiviestillä tai muulla sähköisellä ilmoituksella.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – seuranta, seurantanumero tai rahtikirjanumero, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – puhelin 13 18 18, aukioloajat, asiakaspalvelu- ja yrityssähköpostit; verkkokauppa-alustat, brändit ja jälleenmyyjät
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – toimituskumppanit eri puolilla Australiaa viimeisen kilometrin jakeluun ja noutoihin
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express -konserni, 01519.HK, perustettu Indonesiassa 2015, Kaakkois-Aasia ja Kiina
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – yrityksen nimi ja rekisteröity toimipaikka; vastaanottajatiedot lähettäjiltä ja markkinapaikoilta; toimitustodiste, kuvat ja tekstiviestilinkki; kuvauskielto-ohjeet ja tietosuojayhteys; selvitykset; toimitustodiste lähettäjille; tukipalvelut Malesiassa ja Filippiineillä
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – nimet, JTAU-muoto, seurantalinkit, oikeista paketeista luetut seurantataulukon lauseet ja vaiheet, tullinouto, epäonnistuneet toimitukset, englanninkieliset lauseet, tarkat skannausajat, ei paikkaa, arvioitua päivää, painoa tai toimitustodistetta, asiakaspalvelurivit, hakasulut, roolin jälkeiset nimet ja puhelinnumerot jätetty pois, kuittaajan nimi säilytetty, toimiston yhteystiedot, 100 uusinta skannausta, tukisivu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – muiden J&T-verkostojen muodot, ei luovutusta toiselle kuljetusyhtiölle, seurantapalvelut varajärjestelmänä, Yanwenin eräluovutus J&T:lle ja sen seurannan välittämät J&T-skannaukset
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktiivinen ABN 4. kesäkuuta 2026 lähtien, australialainen yksityinen yritys, päätoimipaikka NSW:ssä
:::
