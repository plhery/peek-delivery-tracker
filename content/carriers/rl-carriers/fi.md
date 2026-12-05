---
title: R+L Carriers -seuranta: PRO-numerot, tilat ja vaatimukset
description: Seuraa R+L Carriers -rahtilähetystä PRO-numerolla: muoto ja tarkistusnumero, Shipment Delayed ja Not Found, 800-543-5589 ja korvausvaatimukset.
slug: rl-carriers-paketin-seuranta
published: 2026-12-04
updated: 2026-12-04
---

Seuraa R+L Carriersin (R&L Carriers) yhdysvaltalaista rahtilähetystä sen PRO-numerolla: yhdeksän numeroa tai kaksi kirjainta ja seitsemän numeroa, päättyen tarkistusnumeroon (joskus kirjoitettu väliviivalla tai alun kirjaimella `I`). Liitä PRO-numero yllä olevaan kenttään tai syötä jopa 25 PRO-numeroa tai noutopyyntötunnusta lähetysten seurantasivulla osoitteessa rlcarriers.com. Jos rahtisi on myöhässä, kadonnut tai vahingoittunut, aloita rahdin tilanneesta kaupasta tai lähettäjästä tai soita R+L Carriersille numeroon 800-543-5589.

## R+L Carriers -seurantanumero: PRO-numero

R+L:n seuranta hakee rahtia sen PRO-numerolla. Peek tuntee sille nämä muodot. Keksityillä numeroilla:

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `48291057-3` | Yhdeksän numeroa, viimeinen on tarkistusnumero, tässä väliviivan jälkeen kirjoitettuna. |
| `482910573` | Sama PRO-numero ilman väliviivaa. |
| `RL482910-5` | Kaksi kirjainta ja seitsemän numeroa, viimeinen on tarkistusnumero. Voidaan kirjoittaa myös ilman väliviivaa. |
| `I482910573` | PRO-numero siten kuin R+L:n seuranta sen kirjoittaa, kirjaimella `I` edessä. `I` ei ole osa numeroa: Peek hyväksyy PRO-numeron sen kanssa tai ilman. |

R+L:n seuranta tarkistaa viimeisen numeron, joten näppäilyvirhe voidaan havaita (katso alla). Peek poistaa välilyönnit ja väliviivat ennen kuin kysyy R+L:ltä. Sen luettelo tuntee R+L Carriersin myös nimillä R&L Carriers, R and L Carriers ja RL Carriers.

**Mistä sen löytää.** Kaupan lähetysviestistä tai tilaussivultasi; yritysten välisessä rahdissa kysy lähettäneeltä yritykseltä. Katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Muut kuljettajat, joilla on sama muoto.** Pelkät yhdeksän numeroa sopivat myös kuljettajille [TNT](carrier:tnt), TForce Freight ja XPO, ja `I` sekä yhdeksän numeroa sopii kuljettajalle [Australia Post](carrier:australia-post). Jos sähköpostisi mainitsee jonkin niistä, seuraa siellä. Lisää: [seurantanumeroiden muodot](guide:tracking-number-formats).

## Mitä R+L Carriersin seurantatilat tarkoittavat

R+L:n seuranta tiivistää lähetyksen sen historian yläpuolelle ja listaa sitten jokaisen rivin päivämäärineen ja kellonaikoineen. Terminaalit nimetään kaupungin ja osavaltion mukaan. Sen riveissä ei ole koodia: Peek lukee niiden sanamuodon. Järjestyksessä, jossa lähetys kohtaa ne, pisteiden edustaessa kaupunkia ja osavaltiota tai terminaalia:

| R+L sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Picked Up in …` | R+L on noutanut rahdin lähettäjältä lähettäjän kaupungissa. Peek näyttää koko tekstin, mutta ei ota kaupunkia rivin paikaksi. | "Received by carrier" |
| `Arrived at origin terminal` | Se on saapunut lähettäjän puolen R+L-terminaaliin. | "In transit" |
| `Departed … in route to …` | Se on lähtenyt yhdestä terminaalista seuraavaan tai määräterminaaliin. | "In transit" |
| `Arrived at …` | Se on saapunut matkan varrella olevaan terminaaliin, joka nimetään kaupunkinsa mukaan. | "In transit" |
| `Arrived at destination terminal` | Se on sinun puolesi terminaalissa, viimeisessä pysähdyksessä ennen toimitusta. | "In transit" |
| `Shipment Delayed` | Jokin on viivästyttänyt sitä. R+L:n yhteenveto kutsuu tällöin lähetystä viivästyneeksi ja säilyttää arvioidun toimituspäivän. | "In transit" |
| `Delivered` | Toimitettu. | "Delivered" |

**Yhteenveto.** Rivien yläpuolella R+L:n seuranta kutsuu lähetystä matkalla olevaksi, viivästyneeksi tai toimitetuksi. Kun yhteenveto on rivejä edellä, Peek noudattaa yhteenvetoa: toimitetuksi merkitty lähetys näyttää "Delivered", vaikka uusin rivi ei niin sanoisi. Kun seurannassa on yhteenveto mutta ei vielä rivejä, Peek näyttää pelkän tilan.

Peekin koodi ei tunne R+L:n sanamuotoja jakelulle, epäonnistuneelle toimitukselle, ongelmalle tai palautukselle. Muut rivit noudattavat sääntöjä, joita Peek käyttää kaikille kuljettajille. Rivi, jota mikään niistä ei tunnista, näkyy silti sellaisena kuin se on kirjoitettu ja lasketaan merkiksi rahdin liikkumisesta ("In transit"); toimituksen jälkeen se ei muuta mitään. Lisää: [seurantatilojen selitykset](guide:tracking-statuses).

## Miten R+L Carriers toimittaa

Rahdin liikkuessa R+L:n seuranta antaa arvioidun toimituspäivän, ja Peek näyttää sen kunnes lähetys on toimitettu. R+L:n seuranta ei nimeä toimitukselle muuta kuljettajaa, eikä Peekin koodi luovuta lähetystä kenellekään.

Tämä sivu ei anna toimitusaikoja, toimitusajanvarauksia, toimitusyrityksiä eikä sääntöjä rahdin noutamisesta terminaalista. Kysy rahdin tilanneelta kaupalta tai yritykseltä, miten ja milloin se tulee ovellesi: rahtitilaus R+L:n kanssa on heillä.

## R+L Carriers -lähetys ei löydy, myöhässä, vahingoittunut tai kadonnut

**Ei löydy.** Tuntemattomalle PRO-numerolle R+L:n seuranta vastaa `No records found for Number:` ja sen perässä PRO-numero `I`-kirjaimella alussa. Peek näyttää tällöin "Waiting for R+L Carriers" R+L Carriersin alle merkitylle PRO-numerolle ja kysyy myöhemmin uudelleen. Tarkista jokainen numero kaupan sähköpostista. Jos numero on oikein, kysy lähettäjältä, onko R+L noutanut rahdin.

**Yksi numero on väärin.** PRO-numerolle, jonka tarkistusnumero ei täsmää, R+L:n seuranta vastaa PRO-numerolla ja sen jälkeen tekstillä `Pro number failed check digit validation.` Peek näyttää tällöin "Check the tracking number". Vertaa numeroa merkki merkiltä kaupan sähköpostiin tai rahtiasiakirjoihin.

**Myöhässä tai ei päivity.** Tekstin `Shipment Delayed` jälkeen Peek pitää lähetyksen tilassa "In transit" R+L:n arvioidun päivän kanssa. Neljän päivän kuluttua ilman uutta riviä lähetys, joka näyttää "Received by carrier" tai "In transit", saa merkinnän viimeisimmän rivinsä päivästä ("No tracking update since Mon 12 Oct"). Kysy kaupalta tai lähettäjältä. Katso [seuranta ei päivity](guide:tracking-not-updating).

**Vahingoittunut, vajaa tai kadonnut.** Kerro ensin kaupalle tai lähettäjälle: he tilasivat rahdin. Yhdysvaltain osavaltioiden välillä kuljetusyrityksen kuljettamalle rahdille liittovaltion laki asettaa nämä säännöt:

- Kuljettaja on vastuussa rahdin todellisesta katoamisesta tai vahingoittumisesta sille henkilölle, jolla on kuitin tai rahtikirjan (bill of lading) nojalla oikeus korvaukseen. Sen vastuu voidaan rajoittaa lähettäjän ilmoittamaan tai kuljettajan kanssa kirjallisesti sovittuun arvoon.
- Kuljettaja ei saa antaa alle 9 kuukautta korvausvaatimuksen jättämiseen eikä alle 2 vuotta oikeustoimien aloittamiseen laskettuna päivästä, jona se kirjallisesti hylkää minkä tahansa osan vaatimuksesta. Rahtikirja tai sopimus määrää todellisen määräajan.
- Korvausvaatimus on kuljettajalle näiden määräaikojen puitteissa jätetty kirjallinen pyyntö, joka yksilöi lähetyksen, pitää kuljettajaa vastuullisena ja vaatii määritettyä tai määritettävissä olevaa rahasummaa. Merkintä vahingosta tai puutteesta luovutuskuitissa ei yksinään ole korvausvaatimus.
- Kun kuljettaja niitä tarvitsee, vaatimukseen liitetään rahtikirja, todiste rahtikuluista ja lasku. Kokonaisen kollin tai lähetyksen jäädessä saapumatta, jos kuljettaja ei voi muutoin vahvistaa katoamista, se saa vastaanottajalta (consignee) vahvistetun kirjallisen vakuutuksen siitä, ettei rahti ole saapunut muuta kautta.
- Kuljettaja kuittaa vaatimuksen kirjallisesti 30 päivän kuluessa. Se maksaa, hylkää tai tekee sitovan kirjallisen tarjouksen 120 päivän kuluessa; jos se ei pysty siihen, se kirjoittaa vaatimuksen tilasta tuolloin ja sen jälkeen 60 päivän välein.

Jos seuranta sanoo `Delivered` eikä mitään ole saapunut, katso [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received). Lisää sivuilla [vahingoittuneet paketit](guide:damaged-parcel) ja [kadonneet paketit](guide:lost-parcel).

## R+L Carriersin asiakaspalvelu ja yhteystiedot

Kuten R+L Carriersin verkkosivuilla luettiin 17. marraskuuta 2026:

- **Puhelin:** 800-543-5589, numero jonka R+L antaa sivujensa yläreunassa.
- **R+L Cares:** lomake R+L:n sivustolla ratkaisematonta ongelmaa, kysymystä tai palautetta varten; R+L kertoo sen menevän suoraan ylimmälle johdolle.
- **Vaatimukset:** R+L:n sivustolta on linkki Cargo Claims -sivulle, jossa ovat ohjeet rahtikorvausvaatimuksen tekemiseen.

R+L kuljettaa rahdin sen tilaajan lukuun, joten kysy ensin heiltä: verkkokaupalta verkkotilauksessa, lähettävältä yritykseltä yritysten välisessä rahdissa. Heillä on rahtitilaus ja he voivat hoitaa asian R+L:n kanssa.

## Seuraa R+L Carriers -lähetystä Peekillä

Yhdeksännumeroisen PRO-numeron muoto ei kerro Peekille, että se kuuluu R+L:lle: yhdeksän numeroa sopii muillekin kuljettajille. Liitä se silti: Peek seuraa yli 5 500 kuljettajaa. Kahdelle kirjaimelle ja seitsemälle numerolle Peek kysyy R+L:ltä heti ja näyttää "R+L Carriers has this parcel.", kun R+L tuntee PRO-numeron. Yhdeksälle numerolle, joissa on väliviiva ennen tarkistusnumeroa, Peek listaa R+L:n sopivien kuljettajien joukkoon ja kysyy siltä yhdessä kuljettajien TNT, TForce Freight ja XPO kanssa. Peek poistaa väliviivan lisätessäsi numeron, ja yhdeksälle numerolle ilman väliviivaa se kysyy kuljettajilta TNT, TForce Freight ja XPO, kun numero läpäisee niiden tarkistuksen, mutta ei R+L:ltä: paina "Change" ja hae R+L Carriers nimellä. Jo lisätyssä lähetyksessä käytä valintaa "Change carrier". Jos seurantapalvelu sitten näyttää rahdin liikkuvan ja nimeää R+L Carriersin, Peek liittää lähetyksen R+L:lle ja kysyy R+L:n seurannalta myöhemmissä tarkistuksissa.

Kun edessä on `I`, numero sopii kuljettajille R+L Carriers ja Australia Post: Peek kysyy R+L:ltä, ei Australia Postilta, ja liittää lähetyksen R+L:lle, kun R+L tuntee PRO-numeron. Myös linkki R+L:n lähetysten seurantasivulle, jossa on PRO (`pro=`), toimii: Peek nimeää R+L:n heti ("Detected carrier").

Peek kysyy R+L:n seurannalta pelkällä PRO-numerolla: tiliä tai postinumeroa ei tarvita. Se näyttää tilan, jokaisen rivin (terminaalin kaupungin ja osavaltion kanssa, kun rivi ne mainitsee), arvioidun toimituspäivän ja painon omissa yksiköissäsi (R+L antaa paunoina). Se näyttää sinulle vastaanottajan nimen ja lähetyksen ollessa matkalla myös vastaanottajan paikkakunnan kartalla (jaettu linkki jättää molemmat pois). Se jättää pois kollimäärän, viitteet, lähettäjän, vastaanottajan muun osoitteen, rahtikirjanumeron ja asiakirjat. R+L:n seuranta ei anna Peekille toimitustodistusta. "Open the R+L Carriers website" lähetyksen sivulla avaa PRO-numeron R+L:n seurannassa.

Kun R+L:n seurantaan ei saada yhteyttä tai se ei pysty lukemaan lähetystä, Peek kysyy [seurantapalveluilta](guide:universal-tracker) ja näyttää niiden historian niiden omilla sanoilla.

R+L:n riveillä on päivämäärä ja kellonaika mutta ei aikavyöhykettä. Peek lukee jokaisen sen terminaalin kaupungin kellon mukaan, muuten terminaalin osavaltion (pääaikavyöhykkeen, jos osavaltiossa on useita), muuten edellisen tai seuraavan rivin mukaan, muuten Eastern Time -ajan mukaan, ja näyttää jokaisen ajan laitteesi aikavyöhykkeessä.

Peek tarkistaa enintään 10 minuutin välein, kun pidät lähetystä auki tai sen toimituspäivänä ilmoitusten ollessa päällä, kunhan R+L:n oma seuranta vastaa (pelkkien seurantapalvelujen kautta kerran tunnissa, hiljaisen päivän jälkeen 3 tunnin välein ja toimituspäivänä enintään 15 minuutin välein); muulloin, ja kun lähetyksessä ei ole ollut uutta riviä kahteen päivään (12 tuntiin, kun se näyttää yhä "Label created" tai "Received by carrier"), se tarkistaa kerran tunnissa ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun lähetyksen ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai lähetyksen linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun lähetys on jakelussa. Se voi ilmoittaa sinulle vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Peek ei voi ottaa puolestasi yhteyttä R+L:ään, kauppaan tai lähettäjään, sopia toimitusta eikä tehdä korvausvaatimusta.

## Kysymyksiä R+L Carriers -seurannasta

### Mikä on R+L Carriersin PRO-numero ja mistä sen löytää?

PRO-numero on R+L Carriersin rahdin seurantanumero: yhdeksän numeroa tai kaksi kirjainta ja seitsemän numeroa, joista viimeinen on tarkistusnumero (joskus esitetty väliviivan jälkeen tai alun `I`-kirjaimella R+L:n seurannassa). Saat sen kaupan lähetysviestistä tai rahdin tilanneelta yritykseltä.

### Miksi R+L Carriers sanoo "No records found for Number" tai että tarkistusnumero epäonnistui?

`Pro number failed check digit validation.` tarkoittaa, että vähintään yksi numero on kirjoitettu väärin: vertaa jokaista numeroa lähetysviestiin. `No records found for Number:` tarkoittaa, ettei R+L:n seurannassa ole vielä tietuetta — varmista, että sähköposti mainitsee R+L Carriersin, ja kysy lähettäjältä, onko R+L noutanut rahdin.

### Mitä "Shipment Delayed" tarkoittaa R+L Carriersin seurannassa?

Jokin on viivästyttänyt rahtia matkalla, eikä rivi anna syytä. R+L:n yhteenveto merkitsee lähetyksen viivästyneeksi säilyttäen arvioidun toimituspäivän, ja Peek pitää sen tilassa "In transit" — kysy päivitystä kaupalta tai lähettäjältä.

### Mikä on R+L Carriersin asiakaspalvelun puhelinnumero?

Soita numeroon 800-543-5589 (ilmoitettu R+L Carriersin sivuston yläreunassa) tai lähetä R+L Cares -lomake osoitteessa rlcarriers.com ratkaisemattomissa asioissa. Verkkotilauksessa ota ensin yhteyttä kauppaan tai lähettäjään, sillä rahtitilaus on heillä.

### Kuinka kauan minulla on aikaa jättää rahtikorvausvaatimus R+L Carriersille?

Yhdysvaltain osavaltioiden välisessä rahdissa liittovaltion laki (49 U.S.C. 14706 ja 49 CFR Part 370) ei salli kuljettajan antaa alle 9 kuukautta kirjallisen korvausvaatimuksen jättämiseen eikä alle 2 vuotta kanteen nostamiseen sen jälkeen, kun se kirjallisesti hylkää minkä tahansa osan vaatimuksesta, ja rahtikirja tai sopimus asettaa todellisen rajan; kuljettajien on kuitattava vaatimus 30 päivän kuluessa ja ratkaistava tai päivitettävä se 120 päivän kuluessa. Aloita rahdin tilanneesta tahosta ja tutustu R+L:n Cargo Claims -sivuun.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – nimet, PRO-muodot ja `I` edessä, seurantalinkit, seurannan sanamuodot ja vaiheet, yhteenveto, ei-löytynyt- ja tarkistusnumerovastaukset, arvioitu toimituspäivä, paino, kellot, mitä Peek jättää pois
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – muotoja jakavat kuljettajat, ei luovutusta, seurantapalvelut vararatkaisuna
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO-numero tai noutopyyntötunnus, enintään 25 numeroa, muut viitteet MyRLC:llä (luettu 17. marraskuuta 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – lomake ongelmille, kysymyksille ja palautteelle, lähetetään R+L:n ylimmälle johdolle; 800-543-5589 sivun yläreunassa; Cargo Claims -linkki rahtikorvausvaatimuksen ohjeisiin (luettu 17. marraskuuta 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – vastuu rahtikirjan nojalla oikeutetulle, rajoitettu arvo, 9 kuukautta vaatimukseen ja 2 vuotta kanteeseen
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – mitä vaatimus sisältää, merkinnät luovutuskuitteihin, liiteasiakirjat, 30, 120 ja 60 päivää
:::
