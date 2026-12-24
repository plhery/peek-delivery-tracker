---
title: InPost seuranta: numerot, tilat ja automaattinouto
description: Seuraa InPost-pakettia Britanniassa, Puolassa, Italiassa tai Portugalissa: JD/JJD/8YDR- ja 24-numeroiset tunnukset, Yodel by InPost, 3–5 päivän ajat ja tuki.
slug: inpost-paketin-seuranta
published: 2026-10-11
updated: 2026-12-25
---

Seuraa InPost-pakettia (tai Yodel by InPost) Iso-Britanniassa, Puolassa, Italiassa tai Portugalissa liittämällä seurantanumerosi (`JD`/`JJD` + 16 numeroa, `8YDR` + 9 numeroa, 24 numeroa tai 8 numeroa) yllä olevaan kenttään tai paikalliselle InPost-sivulle kuten [inpost.co.uk/tracking](https://inpost.co.uk/tracking). Hanki seurantanumero kaupasta tai myyjältä — pakettiautomaatin noutokoodisi (9 numeroa Iso-Britanniassa, 6-numeroinen PIN Portugalissa) avaa lokeron vasta paketin saavuttua (sinulla on 3 päivää noutaa Iso-Britanniassa ja noin 3 Italiassa).

## InPost-seurantanumero: muodot ja mistä sen löytää

InPost Italia kertoo numeron löytyvän kaupan tilausviesteistä ja InPostin noutoviesteistä; InPost Portugal neuvoo kysymään lähettäjältä. Ei sähköpostia? Katso [miten löydät seurantanumeron](guide:find-tracking-number).

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `JD0000000000000000` | JD ja 16 numeroa: Iso-Britannia. |
| `JJD0000000000000000` | JJD ja 16 numeroa: Iso-Britannia. |
| `8YDR000000000` | 8YDR ja 9 numeroa: Iso-Britannia. |
| `00XXX0000000A000` | Kaksi numeroa, kolme kirjainta, seitsemän numeroa, `A` ja kolme numeroa: Yodel-lähetystarran numero, Iso-Britannia. |
| `012345678901234567890123` | 24 numeroa: Puola ja Italia. Myös [bpost](carrier:bpost) ja [Ciblex](carrier:ciblex) käyttävät sitä. |
| `12345678` | 8 numeroa, kuten esimerkki sivulla inpost.pt. Sopii myös [Mondial Relaylle](carrier:mondial-relay). |

InPost UK kertoo numeroidensa alkavan yleensä kirjaimilla JD, JJD tai numerolla 8. JJD tai JD ja 18 numeroa on DHL:n numero. Noutokoodi, PIN, QR-koodi ja Puolan "kod nadania" (Allegro Lokalnie -säännöissä 9-numeroinen koodi, jonka InPost antaa myyjälle paketin lähettämiseen ilman tarran tulostusta) eivät toimi seurannassa. Jos kaupan sähköposti nimeää toisen kuljetusyhtiön, [numero voi kuulua sille](guide:tracking-number-formats).

## InPostin seurantavaiheet: mitä kukin päivitys tarkoittaa

InPost UK:n heinäkuun 2024 blogi luettelee sivustonsa otsikot järjestyksessä; ne ovat voineet muuttua sen jälkeen.

| InPost UK sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Sit tight, your parcel’s loading` | Lähettäjän pakkaama; InPostilla ei ole sitä vielä. |
| `We’re on it` | Lähettäjän jättämä, odottaa InPostin noutoa. |
| `It’s on the road` | InPostin verkostossa. Voi toistua. |
| `Not long now` | Paikallisessa jakelukeskuksessasi. |
| `It’s getting close` | InPost yrittää toimittaa sen tänään. |
| `Delivery day, yay!` | Automaatissa tai kaupassa: nouda 3 päivän kuluessa. |
| `Tick tock...` | Yksi päivä jäljellä noutoon. |
| `Uh oh` | Palaa lähettäjälle: ei noudettu tai InPost ei saanut sitä noutopisteeseen. |
| `It's back` | Takaisin lähettäjällä. |

`Delivery day, yay!` tarkoittaa, että paketti jo odottaa ja 3 päivääsi ovat alkaneet, ei sitä että kuljettaja olisi tulossa.

Englanniksi InPostin seurantapalvelu (se, jota Peek lukee) kutsuu muita vaiheita nimillä `Sent through Parcel Locker/Parcel Point` (lähettäjän automaatista tai noutopisteestä lähettämä), `Collected by the Courier` (InPostin kuriirin noutama, ei sinun noutamasi), `Handed over for delivery` (jakelussa, ovellesi tai automaattiin), `Failed delivery attempt` (kuriiri ei pystynyt toimittamaan) ja `Acceptance refusal` (vastaanotosta kieltäydytty).

## Nouto InPost-automaatista: koodit, aikarajat ja epäonnistuneet toimitukset

**Koodisi.** InPost UK lähettää sinulle sähköpostitse 9-numeroisen noutokoodin, tekstiviestittää sen kaupalle antamaasi puhelinnumeroon ja näyttää sen InPost-sovelluksessa. Automaatilla skannaa QR-koodi tai näppäile puhelinnumerosi ilman ensimmäistä nollaa ja sitten koodi. Italiassa ja Portugalissa ilmoitus sisältää noutokoodin tai PIN-koodin ja QR-koodin. Ei koodia? InPost UK:n sovellus näyttää sen kohdassa Tracking → Receiving, ja sen Remote Opening avaa lokeron ilman koodia; Italiassa sovelluksen "Apri a distanza" toimii noin 70 metrin säteellä automaatista.

| Missä | Noutoaika |
| --- | --- |
| Iso-Britannian automaatti tai kauppa | 3 päivää, muistutus 24 tuntia ennen päättymistä. Ei pidennystä. |
| Puola | Tarkista InPost Mobile -sovelluksesta tai InPostin puolalaiselta sivustolta. InPostin tiliehdot luettelevat Paczkomat-noudon pidennyksen palvelujen joukossa. |
| Italia | Yleensä noin 3 päivää; päivämäärä on InPostin sähköpostissa. Harvoin pidennetty. |
| Portugali | 5 kalenteripäivää kotimaan paketeille, vaikka InPostin sivuilla mainitaan myös 8. |

Sen jälkeen se palaa lähettäjälle; InPost Italia ei veloita sinulta siitä mitään, ja Iso-Britanniassa mahdollinen hyvitys tulee kaupalta. Etkö pääse paikalle? InPost UK ja Italia ehdottavat koodin jakamista jollekin, joka pääsee.

**Automaatti täynnä tai epäkunnossa.** InPost UK voi lähettää paketin läheiseen InPost Lockeriin tai Shopiin ja kertoa minne; InPost Portugal lähettää sähköpostia ja tekstiviestin odottaaksesi pisteen avautumista tai valitaksesi toisen, ja voi valita kotisi läheltä pisteen, ellet vastaa. InPostin seurantapalvelu voi näyttää tilan `Stored Parcel - Temporary Parcel Locker`: paketti odottaa läheisessä automaatissa samalla koodilla ja siirtyy valitsemaasi automaattiin, ellei sitä noudeta ajoissa (`The storage period has expired`).

**Iso-Britannian kotiinkuljetus** toimii maanantaista lauantaihin klo 7–21, ja sovelluksessa näkyy 2 tunnin aikaikkuna kuljettajan lähdettyä liikkeelle. Lähettääksesi kelpoisen paketin automaattiin sen sijaan napauta InPost-sovelluksessa "Manage my parcel" ja sitten "Deliver to Locker". Jäikö toimitus väliin? Tarkista seurannasta ensin naapuri tai turvallinen paikkasi; muutoin InPost jättää sen läheiseen InPost Lockeriin, jos sellainen on, tai yrittää uudelleen seuraavana arkipäivänä.

**Pisteen vaihtaminen Iso-Britannian ulkopuolella.** Puolassa InPostin tiliehdot luettelevat muutokset ja uudelleenohjaukset sovelluksen palveluissa. InPost Portugal ei voi vaihtaa pistettä paketin ollessa jo verkostossa, vaikka sen seuranta tai InPost Iberia -sovellus voi tarjota sitä tilasta riippuen. InPost Italian UKK viittaa sähköpostien linkkiin kotiinkuljetuksen siirtämiseksi automaattiin tai InPost Pointiin, kun taas toinen vastaus siellä sanoo, ettei sitä voi tehdä.

## InPost-seuranta ei päivity, paketti myöhässä tai kadonnut

**Iso-Britannia.** Kansainvälisten pakettien saapuminen InPostille voi kestää jopa viikon, eikä seuranta välttämättä liiku ennen sitä. Ei päivitystä 72 tuntiin sen jälkeen, kun InPost vastaanotti sen? Ota yhteyttä Customer Care -tiimiin. InPostin mukaan hyvitykset hoitaa myyjä tai kauppapaikka. Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Puola.** Puolan sääntelyviranomainen UKE antaa nämä yleiset säännöt jokaiselle postioperaattorille, ja InPost kuuluu sen postioperaattorirekisteriin. Lähettäjä voi tehdä reklamaation (reklamacja), ja samoin sinä heti kun paketti saapuu sinulle tai lähettäjä siirtää vaatimuksen sinulle. Tee reklamaatio 12 kuukauden kuluessa lähettämisestä ja 7 päivän kuluessa piilevästä vauriosta; ilmoita näkyvästä vauriosta pakettia vastaanottaessasi. Operaattori vastaa 30 päivän kuluessa, muuten reklamaatio katsotaan hyväksytyksi.

**Italia ja Portugali.** InPost Italia käsittelee kadonneet tai myöhästyneet paketit puhelimitse ja ohjaa sinut kauppaan vaurioituneen sisällön osalta; sen ehdoissa mainitaan Italian viestintäviranomainen AGCOM riitatilanteita varten. InPost Portugal hyväksyy viivästysvaatimuksen, kun paketti kestää yli 5 päivää lähetysilmoituksesta, ja katoamisvaatimuksen 30 päivän kuluttua.

## InPostin asiakaspalvelu ja puhelinnumero

Tilanne 24. joulukuuta 2026:

- **Iso-Britannia:** 0330 335 0950 verkkosi paikallispuhelun hinnalla, maanantaista perjantaihin klo 7–22, viikonloppuisin klo 8–20, tai "Leave a message" [InPostin tukisivulla](https://inpost.co.uk/yodel-help).
- **Puola:** yhteydenottolomake, tekoälychat InPost Mobile -sovelluksessa, +48 722 444 000 tai +48 746 600 000, tai kirje osoitteeseen InPost sp. z o.o., ul. Pana Tadeusza 4, 30-727 Kraków.
- **Italia:** +39 0238582894, maanantaista lauantaihin klo 8.00–20.00, tai [inpost.it/contatti-e-assistenza](https://inpost.it/contatti-e-assistenza).
- **Espanja ja Portugali:** Espanjassa 900 900 137 (maksuton, vain Espanjasta) tai +34 938 16 62 34 kaikista maista, maanantaista perjantaihin klo 8.30–20.30 ja lauantaisin klo 9.00–13.00; Portugalissa 211 245 624, arkisin klo 9.00–18.00.

## InPost-paketin seuranta Peekillä

[Peek](/) tunnistaa `8YDR`-numerot heti. 24-numeroisille, `JJD`-, `JD`- ja Yodel-tarranumeroille se kysyy InPostilta, tunteeko se ne (24 numerolle myös Austrian Postilta, ja bpostilta ensin, kun ne alkavat numeroilla 3232 tai 3299; Ciblexiltä vasta, kun mikään niistä ei tunne numeroa). Muita muotoja, 8 numeroa mukaan lukien, ei lueta InPostiksi vaikka valitsisit InPostin käsin; silloin kysytään vain yleisiltä seurantapalveluilta. Linkkejä inpost.pl:n seurantasivulta voi liittää, ja inpost.co.uk-linkin vain silloin kun se sisältää `8YDR`-numeron; linkkejä sivuilta inpost.it ja inpost.pt ei lueta, ja pelkkä numero riittää.

Espanjassa Peek seuraa InPostia merkinnän [Mondial Relay](carrier:mondial-relay) alla (hae "InPost Spain") ja lukee `FV`-numerot (FV ja 8 numeroa) sivulta inpost.es. 8-, 10- tai 12-numeroiselle espanjalaiselle numerolle paina "Change" ja valitse Mondial Relay; Peek hakee silloin Mondial Relayn ranskalaiselta sivulta, jonka ei ole vahvistettu löytävän InPost Spainin paketteja.

Se lukee InPostin palvelua osoitteessa inposteasy.com; kun tuo palvelu tuntee brittiläisen numeron vain sen luonnista tai ei lainkaan, Peek kysyy myös InPost UK:n omalta seurannalta osoitteessa inpost.co.uk. Näet tilan, 20 uusinta skannausta kunkin kaupungin tai keskuksen ja maan kanssa kartalla, toimitusajan ja kohdemaan; InPost ei anna arvioitua päivämäärää. 24-numeroiselle paketille, joka odottaa Paczkomatissa tai noutopisteessä, pisteen nimi ja osoite näkyvät heti kun InPostin puolalainen seuranta vahvistaa ne, ei koskaan koodisi. Peek pyytää InPostin palvelulta sen englanninkieliset sanamuodot, eikä italialaisessa pisteessä odottava paketti välttämättä näytä tilaa "Ready for pickup". Skannaukset ilman aikavyöhykettä jätetään pois. Peek ei säilytä vastaanottajan puhelinnumeroa; vastaanottajan nimi ja osoite sekä toimituksen kuittaajan nimi, kun InPost antaa ne, näytetään vain sinulle, ei niille, joille jaat linkin.

Peek ei seuraa InPost-pakettia eteenpäin toiselle kuljetusyhtiölle. Kun paketti on sinulla auki tai toimituspäivänä ilmoitusten ollessa päällä, se tarkistaa enintään 10 minuutin välein tai 2 minuutin välein (5 minuutin välein, kun sen on avattava InPost UK:n seuranta selaimessa) klo 6.00 paikallista aikaa alkaen sinä päivänä, jona InPost skannaa paketin jakeluun, kun InPostin oma seuranta vastaa (pelkkien seurantapalvelujen kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein), ja voi ilmoittaa sinulle jokaisesta muutoksesta. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kun toinen kuljetusyhtiö ottaa toimituksen hoitaakseen, kuten InPost tekee joidenkin ulkomaisten pakettien kohdalla, Peek noudattaa pakettia toimittavan kuljetusyhtiön tahtia. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa.

## Kysymyksiä InPost-seurannasta

### Onko InPost sama kuin Yodel?

Kyllä Iso-Britanniassa: InPost UK osti Yodelin huhtikuussa 2025, ja Yodel by InPost -paketteja seurataan InPostin verkkosivuston ja sovelluksen kautta. InPost aloitti Puolassa (InPost sp. z o.o., Krakova), kun taas emoyhtiö InPost S.A. on rekisteröity Luxemburgiin.

### Miltä InPost-seurantanumero näyttää?

Iso-Britanniassa InPost-numerot alkavat yleensä kirjaimilla `JD` tai `JJD` (jota seuraa 16 numeroa), `8YDR` (plus 9 numeroa) tai noudattavat Yodel-tarran muotoa. Puolassa ja Italiassa ne ovat 24 numeroa ja Portugalissa 8 numeroa — mikään näistä ei ole pakettiautomaatin noutokoodisi tai PIN-koodisi.

### Missä on InPost-automaatin noutokoodini tai 6-numeroinen PIN?

InPost UK lähettää 9-numeroisen noutokoodin sähköpostilla ja tekstiviestillä (myös InPost-sovelluksen kohdassa Tracking → Receiving; sovellus tukee myös Remote Opening -toimintoa). InPost Portugal lähettää 6-numeroisen PIN-koodin ja QR-koodin sähköpostilla tai tekstiviestillä; Italiassa tarkista InPostin noutosähköposti (sovelluksen "Apri a distanza" avaa lokeron noin 70 metrin säteellä), ja Puolassa tarkista InPost Mobile -sovellus.

### Kuinka kauan InPost toimittaa ja säilyttää paketteja automaatissa?

InPost UK kertoo lähettäjille toimituksen kestävän enintään 3 arkipäivää automaattiin tai kauppaan ja 4 kotiin. Iso-Britannian automaatit ja kaupat säilyttävät pakettia 3 päivää `Delivery day, yay!` -ilmoituksen jälkeen (ei pidennystä), Italia yleensä noin 3 päivää ja Portugali 5 kalenteripäivää kotimaan paketeille (jotkin sivut sanovat 8), ennen kuin se palaa lähettäjälle.

### Miten otan yhteyttä InPostin asiakaspalveluun?

Iso-Britannia: `0330 335 0950` (ma–pe 7–22, viikonloppuisin 8–20) tai "Leave a message" sivulla [inpost.co.uk/yodel-help](https://inpost.co.uk/yodel-help). Puola: `+48 722 444 000` / `+48 746 600 000` tai InPost Mobile -tekoälychat. Italia: `+39 0238582894` (ma–la 8.00–20.00) tai [inpost.it/contatti-e-assistenza](https://inpost.it/contatti-e-assistenza). Portugali: `211 245 624` (arkisin 9.00–18.00). Iso-Britanniassa InPostin mukaan hyvitykset hoitaa myyjä tai kauppapaikka.

:::sources
- [InPost UK: Tracking a parcel page](https://inpost.co.uk/tracking) – 72 tuntia, kansainväliset paketit, koodit, Tracking → Receiving, Remote Opening, toimitusajat (luettu 9. marraskuuta 2026)
- [InPost UK: Yodel by InPost help](https://inpost.co.uk/yodel-help) – Yodel, numerot, nouto, täysi automaatti, Deliver to Locker, toimitus, seuraava arkipäivä, hyvitykset, puhelin (luettu 9. marraskuuta 2026)
- [InPost UK: Track to the Future](https://inpost.co.uk/blog/tracking-explained) – verkkosivuston päivitykset ja niiden kirjoitusasu (luettu 9. marraskuuta 2026)
- [InPost: Who we are](https://inpost.eu/who-we-are) – Puola, Luxemburg
- [InPost: Home](https://inpost.eu/) – maat
- [InPost: Regulamin Konta InPost](https://terms.inpost-group.com/pl/regulamin) – InPost Mobile, Paczkomat-noudon pidennys, muutokset ja uudelleenohjaukset, puolalainen yhteydenottolomake, tekoälychat, puhelimet, osoite, AGCOM (luettu 9. marraskuuta 2026)
- [UKE: Rejestr operatorów pocztowych, InPost Sp. z o.o.](https://bip.uke.gov.pl/rop/rejestr-operatorow-pocztowych/?p=2&page=1&rejestr=B-00562) – rekisteröity postioperaattori, Krakova
- [UKE: Reklamacje usług pocztowych](https://cik.uke.gov.pl/uslugi-pocztowe/dochodzenie-roszczen/reklamacje/) – puolalaiset reklamaatiot: kuka tekee, 12 kuukautta, 30 päivän vastaus, hyväksytty jos ei vastausta
- [UKE: Reklamacje i odszkodowania](https://cik.uke.gov.pl/uslugi-pocztowe/pytania-i-odpowiedzi/reklamacje-i-odszkodowania-faq/2.html) – näkyvä vaurio toimituksessa, 7 päivää piilevälle vauriolle
- [Allegro: Regulamin Allegro, Załącznik 16A](https://policies.allegro.com/doc/f86a1a793dc4f5bc4b695b0ff0d54d974badab4169f5aaaddad89585c2c90690) – kod nadania Allegro Lokalniessa
- [InPost Italia: Contatti e assistenza](https://inpost.it/contatti-e-assistenza) – numero, PIN, koodit, Apri a distanza, uudelleenohjauslinkki, puhelin, ongelmat (luettu 9. marraskuuta 2026)
- [InPost Italia: Giacenza](https://inpost.it/news-giacenza-come-funziona-con-inpost) – noin 3 päivää, maksuton palautus (luettu 9. marraskuuta 2026)
- [InPost Italia: Pacco InPost, tempi di ritiro](https://inpost.it/news-ritiro-pacco-inpost-quanto-tempo-hai-disposizione-e-cosa-fare-se-il-termine-scade) – harvinaiset pidennykset
- [InPost Portugal: Rastrear Encomenda](https://www.inpost.pt/seguimento-do-envio) – 8 merkkiä
- [InPost Portugal: Como recolher uma encomenda](https://www.inpost.pt/recebe-a-tua-encomenda/como-recolher) – PIN, henkilötodistus, 5 tai 8 päivää
- [InPost Portugal: Fala connosco](https://www.inpost.pt/fala-connosco) – lähettäjä, 5 päivää, piste pois käytöstä, pisteen vaihto, korvausvaatimukset, puhelin ja aukioloajat (luettu 9. marraskuuta 2026)
- [InPost Easy: Parcel form](https://inposteasy.com/en) – palvelu, jota Peek lukee
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek näyttää, 24-numeroiset puolalaiset numerot, InPostin englanninkieliset sanamuodot, väliaikainen automaatti, luovutukset
:::
