---
title: Ekart seuranta: seurantatunnukset, tilat ja RTO
description: Seuraa Ekart Logistics -pakettia Intiassa: 14-merkkisen tunnuksen muoto, InscannedAtDH, undelivered_attempted ja RTO sekä yhteydenotto.
slug: ekart-paketin-seuranta
published: 2026-12-05
updated: 2026-12-26
---

Seuraa Ekart-pakettia (eKart Logistics) Intiassa liittämällä sen 14-merkkisen seurantatunnuksen (kolme kirjainta, `C`, `P` tai `R` sekä kymmenen numeroa — esimerkiksi `FMPP…`) yllä olevaan kenttään tai osoitteeseen ekartlogistics.in. Ota seurantatunnus (älä kaupan tilausnumeroa) myyjän lähetysviestistä. Jos seuranta näyttää `InscannedAtDH`, pakettisi on jakelukeskuksessa ennen jakeluun lähtöä; `ShipmentRtoConfirmed` tai `Marked RTO` tarkoittaa palautusta myyjälle — ota ensin yhteyttä kauppaan tai kauppapaikkaan, sillä Ekart ei ilmoita vastaanottajille puhelinnumeroa.

## Ekart-seurantatunnus: miltä se näyttää

Peekin koodi tunnistaa Ekartin seurantatunnukset muodosta kolme kirjainta, sitten `C`, `P` tai `R`, sitten kymmenen numeroa: yhteensä 14 merkkiä. Keksityin numeroin:

| Seurantatunnus (keksitty) | Mikä se on |
| --- | --- |
| `FMPP4829105736` | Yksi kirjainryhmistä, jotka Peek yhdistää Ekartiin (lueteltu alla), sitten `C`, `P` tai `R` ja kymmenen numeroa. Peek nimeää Ekartin pelkän muodon perusteella. |
| `ABCP4829105736` | Muut kirjaimet alussa, sama rakenne. Se voi olla Ekartin, mutta Peek ei pysty päättelemään sitä pelkästä muodosta, joten se kysyy Ekartilta (katso alla). |

Kirjainryhmät, jotka Peek yhdistää Ekartiin, ovat `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` ja `TEL`. Välilyönnit ja pienet kirjaimet eivät haittaa, kun liität tunnuksen Peekiin. Kaksi poikkeusta: tässä muodossa `PB`-alkuinen tunnus tulkitaan brittiläisen kuriirin [Parcelforce](carrier:parcelforce)n tunnukseksi, eikä `HRBC`-alkuista tarjota Ekartina, koska se sopii AliExpressin muotoon. Jos pakettisi tuli intialaisesta kaupasta, paina "Change" ja valitse Ekart.

Käytä seurantatunnusta, älä kaupan tilausnumeroa. Etkö löydä sitä? Etsi Ekart-seurantalinkki kaupan viestistä tai katso [kuinka löydät seurantanumerosi](guide:find-tracking-number).

## Ekart-seurantatilojen selitykset

Ekartin seuranta listaa jokaisen skannauksen päivämäärän, ajan ja kaupungin kanssa. Osa riveistä on tavallista englantia, kuten `Shipment Created`. Toiset ovat koodi, jota seuraa väliviiva ja keskuksen nimi, kuten `InscannedAtDH` ja sen jälkeen keskus. Rivit, jotka Peekin koodi tunnistaa Ekartin seurannasta, suunnilleen paketin etenemisen järjestyksessä:

| Ekart ilmoittaa | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Myyjä on tilannut Ekartin. Paketti ei ole vielä Ekartilla. | "Label created" |
| `OutForPickupEvent` | Ekartin noutokierros on matkalla myyjälle. Paketti on yhä myyjällä. | "Label created" |
| `NotPickedEvent` | Nouto epäonnistui: paketti on yhä myyjällä. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart on noutanut paketin myyjältä. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` ja seuraava keskus | Liikkuu Ekartin verkostossa keskusten välillä. | "In transit" |
| `Expected` | Kohdekeskus on saanut tiedon, että paketti on tulossa. | "In transit" |
| `Received`, `Received at` ja keskus | Saapunut Ekart-keskukseen. | "In transit" |
| `InscannedAtFacility` | Skannattu sisään Ekartin toimipaikassa. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | Alueesi jakelukeskuksessa (DH): seuraavaksi vuorossa on jakelu. | "In transit" |
| `Out For Delivery` | Jakelukierroksella tänään. | "Out for delivery" |
| `Delivered` | Toimitettu sinulle. RTO-rivin jälkeen: palautettu takaisin myyjälle (alla). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Toimitusta yritettiin, mutta se ei onnistunut. `undelivered_update` voi tulla samaan aikaan keskuksen vieressä. | "Delivery attempted" |
| `undelivered_unattempted` | Jakelukierros päättyi ilman toimitusyritystä. | "Delivery attempted" |
| `Unsuccessful` ja syy, kuten `Unsuccessful Unable to attempt delivery due to operational issues` tai `Unsuccessful Undelivered. (Rescheduled to: …)` | Päivän jakelukierros päättyi ilman toimitusta, sanallisesti ilmaistuna. Päivämäärä kohdan `Rescheduled to:` jälkeen on seuraavan yrityksen päivä. Noutoon liittyvää `Unsuccessful`-riviä ei tulkita näin. | "Delivery attempted" |
| `PickupCancel` | Nouto peruttiin ennen kuin paketti päätyi Ekartin verkostoon. | "Needs attention" |
| `ShipmentRtoConfirmed` | Palautus myyjälle (RTO) on vahvistettu: paketti on matkalla takaisin. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Sanallisesti, tuloksettomien jakelukierrosten jälkeen: paketti on merkitty palautettavaksi myyjälle, ja syy näkyy kaksoispisteen jälkeen. Myöhemmät rivit koskevat paluumatkaa. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Matkalla takaisin myyjälle. | "Return in progress" |

**RTO.** Peek tulkitsee merkinnän `ShipmentRtoConfirmed`, `Marked RTO` -rivin tai minkä tahansa rivin, jonka koodi alkaa `Rto` tai `Return`, palautuksen aluksi myyjälle: tuo rivi ja kaikki myöhemmät rivit koskevat paluumatkaa. `InscannedAtDH` tarkoittaa silloin myyjän keskusta, ei sinun, ja myöhempi `Delivered` tarkoittaa, että paketti saapui myyjälle: Peek näyttää sen tilana "Returned to sender", ei "Delivered". Lisää oppaassa [mitä seurantatilat tarkoittavat](guide:tracking-statuses).

## Miten Ekart toimittaa Intiassa

Peekin koodi tuntee Ekartin vain Intiassa. Yllä olevat rivit kuvaavat reitin: nouto myyjältä, Ekartin keskukset, lähelläsi oleva jakelukeskus ja sitten jakelukierros. Peek ei siirrä Ekart-paketteja millekään muulle kuljetusyhtiölle.

Ekartin myyjille tarkoitetun UKK:n mukaan toimitusaika riippuu siitä, miltä postinumeroalueelta (pincode) paketti noudetaan myyjältä, ja epäonnistuneen toimituksen jälkeen Ekart yrittää vielä kolme kertaa. Myyjä voi siirtää toimituspäivää asiakkaan pyynnöstä, kunhan pakettia ei ole merkitty RTO-palautukseksi. Jos haluat toisen päivän, kysy Ekartin tilanneelta kaupalta. Katso [epäonnistunut toimitus](guide:missed-delivery).

## Ekart-seuranta ei päivity, RTO tai ei toimitettu

**Juuttunut tilaan `Shipment Created` tai `Pickup Requested`.** Myyjä on tilannut Ekartin, mutta ei ole vielä luovuttanut pakettia. `NotPickedEvent` tarkoittaa epäonnistunutta noutoa. Kysy myyjältä, milloin tilaus lähtee.

**Ei uutta skannausta päiväkausiin.** Kun tilatulle, noudetulle tai matkalla olevalle paketille ei ole tullut uutta skannausta neljään päivään, Peek merkitsee sen kyseisen skannauksen päivällä: "No tracking update since Mon 12 Oct". Kysy kaupalta, mikä pakettia viivyttää. Katso [miksi seuranta ei päivity](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` tai `Unsuccessful`.** Toimitusta ei tapahtunut; `Rescheduled to:` kertoo päivän, jona Ekart aikoo yrittää uudelleen. Seurannan seuraavat rivit näyttävät, lähteekö paketti uudelleen jakeluun vai takaisin. Varmista, että kaupalla on oikea osoitteesi ja puhelinnumerosi.

**`ShipmentRtoConfirmed` tai `Marked RTO: ORDER_REJECT`.** Paketti on matkalla takaisin myyjälle. Kun Ekartin seuranta näyttää sen siellä tilassa `Delivered`, Peek näyttää "Returned to sender". Pyydä kaupalta hyvitystä tai uutta lähetystä: katso [palautettu lähettäjälle](guide:returned-to-sender).

**`PickupCancel`.** Nouto myyjältä peruttiin, joten paketti ei koskaan tullut Ekartin verkostoon. Kysy myyjältä, onko tilauksesi yhä tulossa.

**Toimitettu, mutta mitään ei tullut.** Tarkista kotitaloutesi jäseniltä, naapureilta ja rakennuksen vartioinnista tai vastaanotosta ja ilmoita sitten kaupalle. Katso [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut tai vaurioitunut.** Kysy myyjältä tai kauppapaikalta, josta ostit: se tilasi Ekartin. Katso [kadonneet paketit](guide:lost-parcel) ja [vaurioituneet paketit](guide:damaged-parcel).

## Ekart-asiakaspalvelu ja yhteystiedot

Ekartin verkkosivuilla ei ole puhelinnumeroa eikä sähköpostia vastaanottajille; sen UKK ohjaa myyjät portaalin tukipyyntöön, johon vastataan 24 tunnin kuluessa. Tilausta koskevissa asioissa ota ensin yhteyttä kauppaan tai kauppapaikkaan, josta ostit: se tilasi Ekartin, ja hyvitys tai uusi paketti tulee siltä.

Ennen kuin maksat mitään pakettitekstiviestin pyytämää summaa, lue [toimitushuijausviestit](guide:delivery-scam-texts).

## Seuraa Ekart-pakettia Peekillä

Liitä seurantatunnus [Peekiin](/). Yllä luetelluista kirjainryhmistä ja perässä olevasta `C`, `P` tai `R` -kirjaimesta Peek nimeää Ekartin heti ("Detected carrier"); "Change" valitsee toisen kuljetusyhtiön. Muilla alkukirjaimilla Peek näyttää "Checking tracking services…" ja kysyy Ekartin seurannasta, löytyykö tunnus sieltä: heti kun sieltä tulee skannaus, Peek sanoo "Ekart has this parcel." ja seuraa sitä siellä. Jos Ekartin seurannassa ei vielä ole merkintöjä, Peek kysyy sen sijaan seurantapalveluilta; saadaksesi silti Ekartin omat rivit paina "Change", jossa Ekart on kohdassa "Fits this number", ja valitse se.

Myös Ekartin seurantalinkin (ekartlogistics.com, sitten shipmenttrack ja tunnus) liittäminen toimii: Peek poimii siitä tunnuksen ja nimeää Ekartin kirjaimista riippumatta. Jos myyjä lähetti sen sijaan shiprocket.co-seurantalinkin, voit liittää sen: Peek seuraa pakettia silloin [Shiprocket](carrier:shiprocket)in seurantasivulla, ei Ekartin. Jos Ekart valitaan käsin muulle kuin neljän kirjaimen ja kymmenen numeron tunnukselle, näkyviin tulee "doesn’t issue numbers like this one".

Ekartin alle lisätty paketti näyttää tilan "Waiting for Ekart" Ekartin ensimmäiseen skannaukseen asti. Kaksi päivää sen jälkeen, kun Ekart ensimmäisen kerran vastaa, ettei se tunne numeroa, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Ilman kuljetusyhtiötä lisätty paketti näyttää "No tracking history yet". Peek lukee Ekartin omaa seurantaa ilman tiliä tai puhelinnumeroa: jokaisen rivin Ekartin sanoin koodeineen, tarkan kellonajan ja Ekartin ilmoittaman kaupungin, uusimmat ensin ilman toistoja. Ajat näytetään laitteesi aikavyöhykkeessä; osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja sen nimeen. Se näyttää Ekartin arvioidun toimituspäivän paketin ollessa matkalla luoksesi ja poistaa sen, kun paketti on toimitettu tai palaa takaisin.

Kun sinulla on paketti auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa tilanteen enintään 10 minuutin välein tai 2 minuutin välein klo 6:00 Intian aikaa alkaen sinä päivänä, jona Ekart skannaa paketin jakeluun, kunhan Ekartin oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja enintään 15 minuutin välein samana päivänä, kun sinulla on paketti auki tai ilmoitukset ovat päällä); muulloin tunnin välein. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kahden päivän uutisettoman jakson jälkeen (12 tunnin jälkeen, jos paketti näyttää yhä "Label created" tai "Received by carrier") se tarkistaa tunnin välein, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Ilmoitukset: "Every scan", "Important steps" tai "Delivery only". Peek ei voi ottaa yhteyttä Ekartiin tai kauppaan puolestasi.

## Kysymyksiä Ekart-seurannasta

### Miten seuraan Ekart Logistics -pakettiani?

Liitä 14-merkkinen seurantatunnus kaupan lähetyssähköpostista tai tekstiviestistä yllä olevaan kenttään Peekissä, tai syötä se osoitteessa ekartlogistics.in (tai liitä `ekartlogistics.com/shipmenttrack/…`-linkki suoraan Peekiin). Käytä seurantatunnusta, älä kaupan tilausnumeroa.

### Miltä Ekart-seurantatunnus näyttää?

Ekart-seurantatunnuksessa on 14 merkkiä: kolme kirjainta, sitten `C`, `P` tai `R`, sitten kymmenen numeroa — esimerkiksi `FMPP4829105736` (keksitty). Peek tunnistaa 17 yleistä etuliitettä (mukaan lukien `FMP`, `DEL`, `MYN`, `MYS`, `SHO` ja `SRT`) automaattisesti ja tarkistaa Ekartin seurannasta muut nelikirjaimiset etuliitteet.

### Mitä InscannedAtDH tarkoittaa Ekart-seurannassa?

`InscannedAtDH` (ja `PrimaryDHInscan`) tarkoittaa, että paketti skannattiin sisään Ekartin jakelukeskukseen (DH). Matkalla luoksesi se on paikallinen keskus ennen tilaa `Out For Delivery`; RTO-skannauksen jälkeen se on myyjän keskus.

### Mitä undelivered_attempted ja RTO tarkoittavat Ekart-seurannassa?

`undelivered_attempted` tai `Unsuccessful` tarkoittaa, että jakelukierros päättyi ilman toimitusta (`Rescheduled to:` -päivämäärä kertoo seuraavan yrityksen). `ShipmentRtoConfirmed` tai `Marked RTO: ORDER_REJECT` käynnistää palautuksen lähettäjälle (RTO): paketti palaa myyjälle, ja myöhempi `Delivered`-skannaus tarkoittaa, että myyjä vastaanotti sen takaisin.

### Mikä on Ekartin asiakaspalvelunumero kadonneelle tai viivästyneelle paketille?

Ekartin verkkosivut eivät julkaise vastaanottajille asiakaspalvelun puhelinnumeroa tai sähköpostiosoitetta (sen UKK kattaa myyjäportaalin tukipyynnöt, joihin vastataan 24 tunnissa). Ota yhteyttä kauppaan tai kauppapaikkaan, josta tilasit, viivästyksistä, RTO-hyvityksistä tai korvaavasta lähetyksestä.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – kolme uutta toimitusyritystä, toimituspäivän siirto ennen RTO-merkintää, myyjien tuki portaalin tukipyynnöllä, vastaus 24 tunnin kuluessa
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – nimet, seurantatunnusten muodot ja miten Peek tunnistaa ne, seurantalinkit, Ekartin seuranta, skannaussanamuodot ja koodit vaiheineen, RTO, arvioitu toimituspäivä
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – Shiprocketin seurantalinkit
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Parcelforcen PB- ja AliExpressin HRBC-muodot, tunnistuksessa kysyttävät yhtiöt, luovutukset
:::
