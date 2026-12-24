---
title: GOFO Canada -seuranta: GFCA-numerot, tilat ja viivästykset
description: Seuraa GOFO-pakettia Kanadassa: miltä GFCA-numero näyttää, mitä GOFO:n skannaukset tarkoittavat Peekissä ja mitä tehdä, jos paketti viipyy, jää saamatta tai katoaa.
slug: gofo-canada-paketin-seuranta
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada on useissa maissa verkostoja ylläpitävän pakettikuljettaja GOFO:n Kanadan verkosto, ja se käyttää samaa seurantajärjestelmää kuin GOFO Yhdysvalloissa. GOFO kertoo Kanadan verkostonsa toimivan Torontossa ja Vancouverissa, ja peittoalue laajenee. Sen numerot alkavat kirjaimilla `GFCA`: seuraa numeroa GOFO:n Kanadan seurantasivulla osoitteessa gofo.com tai liitä se yllä olevaan kenttään. Eikö numeroa vielä ole? Katso [miten löydät seurantanumeron](guide:find-tracking-number).

## GOFO Canada -seurantanumero: miltä se näyttää

Peek liittää numeron GOFO Canadalle, kun sillä on tämä muoto isoilla tai pienillä kirjaimilla, välilyönneillä tai ilman:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `GFCA48291736405829` | GFCA ja 14 numeroa, GOFO Canadan rahtikirjanumero. Peek lukee heti GFCA:n perään kirjoitetun O-kirjaimen nollaksi |

GOFO antaa jokaiselle paketille myös seurantanumeron, joka joko toistaa `GFCA`-rahtikirjanumeron tai on kaupan oma viite. Peek seuraa vain `GFCA`-rahtikirjanumeroa, joten se on liitettävä numero.

**Samankaltaiset numerot.** GOFO:n muilla verkostoilla on omat muotonsa. `GFUS` ja 14 numeroa, `GF` ja 13, `CR` ja 12 tai `MGP` ja 13 kuuluvat [GOFO Expressille](carrier:gofo) Yhdysvalloissa; `GFFR`- ja `CIFR`-numerot [GOFO Francelle](carrier:gofo-fr); `GFIT`- ja `CIIT`-numerot [GOFO Italylle](carrier:gofo-it); `GFNL`- ja `GFES`-numerot GOFO:n Alankomaiden ja Espanjan verkostoille. Mikään niistä ei ole GOFO Canadan numero. Lisää muotojen erottamisesta: [seurantanumeroiden muodot](guide:tracking-number-formats).

## GOFO Canada -seurantatilojen selitykset

GOFO Canada käyttää GOFO US:n skannauskoodeja, ja Peek lukee ne samalla vastaavuudella. Kanadalainen paketti saa yleensä nämä skannaukset tässä järjestyksessä:

| GOFO:n skannaus | Peekin vaihe | Mitä se tarkoittaa sinulle |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Kauppa on luonut osoitekortin. Paketti ei ole vielä GOFO:lla. |
| `Arrived at GOFO Regional Hub` | In transit | Paketti on saapunut yhteen GOFO:n alueellisista keskuksista. |
| `Loaded on Vehicle` | In transit | Lastattu kuljetukseen GOFO:n toimipisteiden välillä matkalla jakeluasemalle. |
| `Arrived at GOFO Delivery Station` | In transit | GOFO:n asemalla, joka toimittaa sen. GOFO:n mukaan toimitus seuraa yleensä 1–2 kalenteripäivässä. |
| `Out for Delivery` | Out for delivery | Kuljettajalla. |
| `Delivered` | Delivered | Toimitettu. |

Koska koodit ovat yhteisiä, GOFO:n yhdysvaltalaisissa paketeissa näkyvä rivi näytetään samalla tavalla myös kanadalaisessa paketissa. `Delivery Exception, Business Closed` on epäonnistunut yritys, joka näytetään muodossa "Delivery attempted"; pilkun jälkeinen syy vaihtelee. `Label Cancelled` tarkoittaa, että osoitekortti peruutettiin luomisen jälkeen eikä tällä numerolla ole tulossa pakettia; Peek näyttää sen tilassa "Needs attention".

GOFO lisää joihinkin skannausriveihin tukipuhelimensa ja sähköpostinsa; Peek jättää sen rivin pois, kuten GOFO:n oma seurantasivukin tekee. Toimitusskannaus näytetään niin kuin GOFO sen kirjoittaa: `Delivered` ja kaikki, minkä GOFO lisää pilkun jälkeen.

## GOFO Canada -paketti myöhässä, jäänyt saamatta tai kadonnut

**Ei liiku.** Jos näkyy vain `Shipping Label Created`, paketti ei ole vielä GOFO:lla: kaupan on vielä luovutettava se, ja seuraavasta päivästä alkaen Peek sanoo "The sender hasn’t handed it to GOFO Canada yet." Peek jatkaa kyselyä GOFO:lta, ja jos kuluu neljä päivää ilman uutta skannausta sen jälkeen kun GOFO on saanut paketin, ennen kuin se on jakelussa, Peekin pakettisivu kertoo siitä. Lisää aiheesta [seuranta ei päivity](guide:tracking-not-updating).

**Epäonnistunut toimitus.** Epäonnistunut yritys näkyy tilassa "Delivery attempted", ja GOFO:n syy näkyy skannausrivillä. GOFO:n mukaan jakelussa olleelle paketille yritetään uutta toimitusta yleensä 24 tunnin kuluessa; osoiteongelmassa, kuten puuttuvassa asunnon numerossa, se voi palata paikalliseen varastoon osoitteen tarkistuksen ajaksi. Jatko riippuu GOFO:sta ja kaupasta: katso [epäonnistuneet toimitukset](guide:missed-delivery) tarkistusohjeista. Jos tekstiviestissä pyydetään maksamaan GOFO-paketin uudelleentoimituksesta, lue [toimitushuijausviestit](guide:delivery-scam-texts) ennen kuin napautat mitään.

**Toimitettu, mutta ei vastaanotettu.** Peek näyttää, milloin GOFO skannasi paketin toimitetuksi, ja tiedot, jotka GOFO lisää toimitusrivilleen, mutta ei GOFO:n toimituskuvaa. GOFO:n oma seurantasivu osoitteessa gofo.com/ca/track näyttää toimitustodistuksen, useimmiten kuvan paikasta, johon paketti jätettiin; se kysyy tilauksessa käytetyn vastaanottajan nimen. Katso ensin kotisi ympäristö: postilaatikon tai yhteisen postilaatikkoalueen luota, ja kysy naapurilta, kanssasi asuvalta tai talon vahtimestarilta tai vartioinnilta. Jos se puuttuu edelleen, ilmoita asiasta GOFO:lle (katso yhteystiedot alta), mahdollisuuksien mukaan kuvan kanssa kotisi tai rakennuksesi ulkopuolelta, ja ota yhteyttä kauppaan tilausnumerosi ja `GFCA`-numeron kanssa. Katso [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received).

**Myöhässä tai kadonnut.** Kysy lähettäneeltä kaupalta: sillä on tilauksesi ja sen lähetystiedot, ja GOFO:n mukaan lähettäjä voi tehdä tiedustelun GOFO:lle puolestasi. Katso [kadonneet paketit](guide:lost-parcel), mitä kysyä. Jos paketti on matkalla takaisin kauppaan, katso [palautettu lähettäjälle](guide:returned-to-sender): GOFO:n mukaan palautettua pakettia ei voi pysäyttää matkalla, joten pyydä kaupalta korvaava tuote tai uusi lähetys.

Tilasitko Temusta tai Sheinistä? Katso [Temu-tilaukset](guide:temu-orders) ja [Shein-tilaukset](guide:shein-orders). Tuontimaksuista katso [tulli](guide:customs).

## GOFO Canada -asiakaspalvelu

Myöhästyneessä, puuttuvassa tai vahingoittuneessa tilauksessa aloita lähettäneestä kaupasta ja pidä `GFCA`-numerosi sekä tilausnumerosi käsillä. GOFO:n omat Kanadan sivut ovat osoitteessa gofo.com.

Toimitusongelmiin tai seurantakysymyksiin GOFO listaa nämä kanavat [Kanadan asiakaspalvelusivullaan](https://www.gofo.com/ca/customer-service):

- **Sähköposti:** tracking@mail.gofo.com seurantaa varten ja complaints@mail.gofo.com valituksia varten; usein kysytyissä kysymyksissä GOFO mainitsee myös osoitteen cs@mail.gofo.com
- **Puhelin (vastaanottajien palvelunumero):** +1 (949) 688-6032, maanantaista perjantaihin klo 9–21, lauantaina ja sunnuntaina klo 11–19 (GOFO ei ilmoita aikavyöhykettä).
- **WhatsApp:** +1 (787) 469-5811, maanantaista perjantaihin klo 9–21, lauantaina ja sunnuntaina klo 11–20 Eastern Time -aikaa.
- **Verkossa:** yhteydenottolomake, joka kysyy rahtikirjanumeroa, sekä chat, molemmat samalla sivulla.

## Seuraa GOFO Canada -pakettia Peekillä

[Peek](/) tunnistaa GOFO Canada -numeron sen muodosta: `GFCA` ja 14 numeroa, isoilla tai pienillä kirjaimilla, välilyönneillä tai ilman. Myös gofo.com-sivuston GOFO Canada -seurantalinkki, jossa on `searchID=` ja numero, toimii. Peek seuraa vain `GFCA`-rahtikirjanumeroa, ei kaupan viitettä.

Peek lukee GOFO Canadan oman seurannan: tilan, jokaisen skannauksen ajankohtineen sekä GOFO:n antaman kaupungin ja provinssin, nuo paikat kartalla, toimitusajan ja kohdemaan. Skannaukset näkyvät sellaisina kuin GOFO ne kirjoittaa, ilman tukiriviä. Peek näyttää GOFO:n arvioidun toimituspäivän, kunnes paketti on jakelussa, toimitettu, palautettu tai noutopisteessä, ja jättää pois toimituskuvat, koordinaatit ja painon.

Kun pidät pakettia auki Peekissä tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 30 minuutin välein, myös jakelun aikana (pelkkien seurantapalvelujen kautta kerran tunnissa ja hiljaisen päivän jälkeen 3 tunnin välein, kunnes paketti on jakelussa). Muulloin se tarkistaa kerran tunnissa. Se odottaa tunnin epäonnistuneen tarkistuksen jälkeen, ja käsin tehty päivitys odottaa saman verran. Kun 12 tuntia on kulunut pelkällä tilalla "Label created" tai "Received by carrier", tai kaksi päivää ilman uutisia, se tarkistaa kerran tunnissa, ja 6 tunnin välein seitsemän päivän kuluttua tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa.

Kun uusin skannaus on neljä päivää vanha ja paketti on edelleen tilassa "Label created", "Received by carrier" tai "In transit", Peek merkitsee sen kyseisen skannauksen päivällä, kuten "No tracking update since Mon 12 Oct". Paketin sivulla lukee tällöin "Parcels often go quiet on long flights, at customs or over a weekend." sekä "Get help from GOFO Canada" -linkki GOFO:n Kanadan asiakaspalvelusivulle. Kolmen viikon kuluttua ilman uutta skannausta se näyttää "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Paketti, jossa näkyy vain `Shipping Label Created`, ei saa kumpaakaan huomautusta: Peek sanoo "The sender hasn’t handed it to GOFO Canada yet."

Peek voi ilmoittaa sinulle vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Se ei voi varata uudelleentoimitusta eikä ottaa puolestasi yhteyttä GOFO:oon tai kauppaan.

## Kysymyksiä GOFO Canada -seurannasta

### Onko GOFO Canada luotettava?

Corporations Canada listaa GOFO EXPRESS CANADA INC. -yhtiön aktiiviseksi liittovaltion yhtiöksi, numero 1807362-7, rekisteröitynä toimipaikkana Mississauga, Ontario. Se siirtyi Canada Business Corporations Act -lain piiriin heinäkuussa 2026 Ontariosta. GOFO:lla on verkostot myös Yhdysvalloissa, Ranskassa, Italiassa, Alankomaissa ja Espanjassa, joita Peek seuraa erikseen.

### Mitä "Loaded on Vehicle" tarkoittaa?

GOFO on lastannut paketin kuljetukseen kahden toimipisteensä välille ennen kuin se saavuttaa jakeluaseman, josta se tuodaan sinulle. Seuraava skannaus on yleensä `Arrived at GOFO Delivery Station`, sitten `Out for Delivery`.

### Miksi GOFO-seurantanumeroni ei toimi?

Tarkista ensin muoto: GOFO Canada -numero on `GFCA` ja 14 numeroa. `GFUS`-, `GFFR`- tai `GFIT`-numero kuuluu GOFO:n Yhdysvaltain, Ranskan tai Italian verkostolle, joita Peek seuraa niiden omilla nimillä. Jos `GFCA`-numerolla ei silti löydy mitään, vertaa sitä kaupan lähetysviestiin ja kysy sitten kaupalta.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktiivinen liittovaltion yhtiö 1807362-7, siirretty Ontariosta CBCA:n alaisuuteen 2026-07-08, rekisteröity toimipaikka Mississauga
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – numeromuoto, linkit, GOFO US:n kanssa yhteiset skannaustekstit ja vaiheet, tukirivi, mitä Peek säilyttää ja jättää pois, GOFO US:n MGP-numerot, GOFO Canadan tukilinkki
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – sähköposti, vastaanottajien palvelunumero ja aukioloajat, WhatsApp, lomake ja chat; toimitustodistus, mistä etsiä, uusi yritys 24 tunnin kuluessa, 1–2 päivää jakeluasemalta, viivästykset ja katoamiset lähettäjän kautta, palautuksia ei voi pysäyttää
- [GOFO Canada](https://www.gofo.com/ca) – toimii Torontossa ja Vancouverissa, peittoalue laajenee
:::
