---
title: iMile seuranta: numerot, tilat ja kuka toimittaa
description: Seuraa iMile-pakettia: miltä iMile-numerot näyttävät, mitä englanninkieliset skannaukset tarkoittavat, kuka toimittaa maassasi ja miten tavoitat iMilen.
slug: imile-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

iMile on Dubaissa vuonna 2017 perustettu verkkokaupan kuljetusyhtiö. Se kuljettaa paketteja rajojen yli, myös Kiinasta, hoitaa tullauksen ja toimittaa viimeisen osuuden omilla kuriireillaan joissakin maissa. Seuraa numeroa iMilen omalla sivulla [imile.com/track](https://www.imile.com/en/track) tai yllä olevassa kentässä. Numero tulee kaupalta tilauksesi lähetystiedoista.

## iMile-seurantanumero: miltä se näyttää

iMile ei julkaise esimerkkikoodia. iMilen paketeissa esiintyvät muodot keksityillä numeroilla:

| Numero | Kenelle se kuuluu |
| --- | --- |
| `IM06010000000000` | IM, 0601 ja kymmenen numeroa: iMile. |
| `IM00000000000000` | IM ja 14 numeroa: myös iMile. |
| `6010125000000` | 13 numeroa, jotka alkavat numerolla 6, seuraavat kuusi päivämäärän muodossa (kuukausi, päivä, vuosi): iMilen oma rahtikirjanumero. |
| `49000000000000` | 14 numeroa alkaen 49: nähty iMilen paketeissa Italiassa. Myös DPD, BRT ja Chronopost käyttävät 14 numeroa, joten pelkkä muoto ei riitä, mutta Peek kysyy iMileltä ensimmäisten joukossa. |
| `3000000000000` | 13 numeroa alkaen 3: usein iMilen, mutta myös FAN Courier ja muut kuljetusyhtiöt aloittavat 13-numeroisia koodeja numerolla 3. Pelkkä muoto ei riitä: Peek kysyy iMileltä niiden ohella. |
| `2000000000000` | Muut 13-numeroiset numerot: eivät ole iMilen muotoja. Delhivery, Yunda ja Korea Post käyttävät 13 numeroa. |
| `LP00000000000000` | Ei iMile vaan [Cainiao](carrier:cainiao), AliExpressin logistiikkaviite. |

Kirjoita se iMilen seurantasivulla kohtaan "TYPE YOUR ORDER NUMBER"; historia näkyy kohdassa "ORDER STATUS". Numero, jota iMile ei tunne, jättää kentän tyhjäksi ilman virheilmoitusta. Jos et löydä numeroa lainkaan, katso [mistä seurantanumero löytyy](guide:find-tracking-number) ja kysy sitten kaupalta.

## iMile-seurantatilojen selitykset

Alla olevat iMilen skannaukset ovat sen englanninkielisessä sanamuodossa, sellaisina kuin Peek ne lukee. Hakasulkeissa 【】 olevat nimet ovat sen keskuksia tai lentokenttäkoodeja, joten omassasi näkyy muita paikkoja. Rivit, joita ihmiset näkevät, järjestyksessä jossa paketti ne kohtaa:

| iMile sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Order submitted, pending to receive.` | Myyjä on varannut toimituksen. Paketti ei ole vielä iMilellä. |
| `Your order has been picked up.` | iMile on noutanut sen lähettäjältä. |
| `【IST】The flight has taken off.` | Lento lähtenyt; koodi on lähtölentoasema. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Laskeutunut maahasi tai sen lähelle, odottaa tullausta. |
| `Clearance Processing` | Tulli tarkastaa pakettia. |
| `【Milan center】Your order has been received.` | iMilen ensimmäisessä keskuksessa kohdemaassa. |
| `Your order has been shipped from 【Milan center】.` | Matkalla seuraavaan keskukseen tai jakeluasemalle. |
| `Parcel is currently being processed.` | Asemalla, joka jakaa alueellesi. |
| `Our delivery associate is out for delivery.` | Jakeluauton kyydissä tänään. |
| `User not at home` | Yritys epäonnistui: tämä on kuljettajan syy. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Epäonnistuneen yrityksen jälkeen paketti on palannut asemalle. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Epäonnistuneen yrityksen jälkeen olet sopinut noutavasi paketin itse. Se ei ole vielä liikkunut. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Se odottaa rivin mainitsemassa noutopisteessä annetussa osoitteessa: nouda se noutokoodillasi. "Delivered" tarkoittaa siihen pisteeseen, ei sinulle; Peek näyttää "Ready for pickup". |
| `【Contact Error】need to return.` | Kuljettaja ei tavoittanut sinua, ja palautus alkaa. |
| `Your order has been delivered successfully.` | Toimitettu. |
| `Order delivery failed, returning to sender.` | Se on matkalla takaisin lähettäjälle. |
| `【Milan Transit Center】Shipment returned to origin.` | Palautettu lähettäjälle. |

`Order Submited.` tarkoittaa samaa kuin ensimmäinen rivi eurooppalaisella paketilla; kirjoitusvirhe on iMilen, samoin kuin rivissä `Your order has assigned delivery drvier.`, joka nimeää kuljettajan ennen auton lähtöä. `Shipment is scheduled to` ja sen jälkeinen päivämäärä hakasulkeissa varaa toimituspäivän. `Scheduled Delivery` jakelukierroksen ja yrityksen päättymisen tai seuraavan kierroksen välillä varaa toimituksen uudelleen ilman päivää: mikään ei liiku, joten Peek säilyttää aiemman tilan.

Kuljettajan syyt epäonnistuneeseen yritykseen rivin `User not at home` lisäksi: `wrong address` (tai iMilen tarkennuksella sulkeissa `Wrong Address(Insufficient address details)`: osoitteesta puuttuu tietoja), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, rivi joka alkaa "failed to schedule due to" ja syy hakasulkeissa, kuten "noanswer" (kuljettaja ei saanut sovittua toimitusta kanssasi), sekä `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Myös `Lost order` voi näkyä kuljettajan syynä jakelukierroksella. Se ei yksinään tarkoita, että paketti olisi kadonnut: seuraa seuraavia skannauksia. Tullipysähdyksistä katso [tulli ja tuontimaksut](guide:customs).

## iMilen toimitus Isossa-Britanniassa, Yhdysvalloissa, Irlannissa, Kanadassa ja Australiassa

iMilen International Dropship Delivery -palvelu mainitsee "Self-owned last-mile delivery team". Sen reitit Kiinasta kulkevat Yhdistyneisiin arabiemiirikuntiin, Saudi-Arabiaan, Meksikoon, Omaniin, Kuwaitiin, Qatariin, Bahrainiin, Libanoniin, Australiaan, Jordaniaan, Etelä-Afrikkaan ja Malesiaan. Tämän sivun kattamista maista vain Australia on tuolla listalla.

**Australia.** iMilellä on australialainen sivusto ja yhtiö, iMile Delivery & Logistic Pty Ltd, South Granvillessa Uudessa Etelä-Walesissa. Se kertoo toimittavansa tilauksia australialaiselle verkkokaupalle The Nile suurissa australialaiskaupungeissa. Sen yhteystiedot ovat alla.

**Iso-Britannia.** iMilellä on brittiläinen sivusto ja yhtiö rekisteröidyllä osoitteella Lontoossa, iMile Logistics Co., Ltd. Se ei julkaise brittiläistä puhelinnumeroa, sähköpostia, toimitussääntöjä eikä kumppanikuljettajaa.

**Yhdysvallat, Kanada ja Irlanti.** Yksikään näistä kolmesta ei ole iMilen toimipaikkaluettelossa, eivätkä iMilen sivut kerro, kuka sen paketit siellä toimittaa. Kysy kaupalta, mikä kuljetusyhtiö toimittaa, ja jatka iMilen seurantasivun tarkistamista.

**Epäonnistuneet yritykset ja nouto.** iMile ei julkaise näille maille sääntöä yritysten määrästä, ilmoituskorteista tai siitä, kuinka kauan se säilyttää pakettia. Sen omat skannaukset kertovat, mitä tapahtui: kuljettajan syy, sitten paketti takaisin asemalla, sitten uusi kierros, `【Contact Error】need to return.` tai, jos sovit noudosta, rivi joka nimeää noutopisteen, jossa se odottaa (ks. edellä). iMile mainitsee PUDO-pisteet (pick up, drop off) palveluidensa joukossa, mutta ei nimeä yhtäkään näissä maissa. Sen yleinen FAQ, joka on kirjoitettu enimmäkseen Arabiemiirikunnille, sanoo:

- sen asiakaslinja ottaa vastaan "rescheduling requests";
- osoitteen muuttamiseksi ota yhteyttä asiakastukeen "before the shipment reaches the final delivery stage" tai käytä iMile Online Botia;
- sen toimitustodiste on "A photo of the delivered parcel at the drop-off location" ja "A digital signature from the recipient (If applicable)".

iMilen seurantasivulla on toimitustodistenäkymä, joka pyytää sinua vahvistamaan olevasi valtuutettu käyttäjä. iMilen omalla sivulla jotkin jakeluskannaukset lisäävät kuljettajan puhelinnumeron tai iMilen asiakaspalvelunumeron. Lisää oppaassa [epäonnistunut toimitus](guide:missed-delivery).

## iMile-paketti ei päivity, kadonnut tai palautettu

**Ei vielä seurantaa.** Kun ainoa rivi on `Order submitted, pending to receive.`, myyjä on varannut toimituksen, mutta ei ehkä ole vielä luovuttanut pakettia. Kysy kaupalta, milloin se lähetettiin.

**Jumissa päiviä.** Kiinasta tulevat paketit ovat usein hiljaa lennon, tullin ja maasi ensimmäisen keskuksen välillä. Lisää oppaissa [paketin seuranta Kiinasta](guide:tracking-from-china) ja [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Tulli ja maksut.** Irlannissa, kuten koko EU:ssa, EU:n ulkopuolelta — esimerkiksi Kiinasta — lähetetystä verkkotilauksesta maksetaan 3 € tullia tuotetyyppiä kohti, kun sen arvo on enintään 150 € (1.7.2026 alkaen), ja 1.11.2026 alkaen EU:n 2 € käsittelymaksu tuotetyyppiä kohti arvosta riippumatta. iMile ei kerro, miten tulli, ALV ja maksu maksetaan sen paketeissa: kauppa tietää, sisältyivätkö ne hintaan. Mitä maksat ja milloin: [tulli ja tuontimaksut](guide:customs).

**Seurantalinkki ei toimi.** iMilen FAQ neuvoo päivittämään sivun tai avaamaan sen toisessa selaimessa, tyhjentämään evästeet ja ottamaan sitten yhteyttä asiakastukeen tilausnumerollasi uuden linkin saamiseksi.

**Toimitettu, mutta ei perillä.** Etsi toimitustodistekuva iMilen sivulta, tarkista oven ympäristö ja kysy naapureilta, ota sitten yhteyttä iMileen ja kauppaan. Katso [toimitettu mutta ei saatu](guide:delivered-not-received).

**Kadonnut, vahingoittunut tai palautettu.** iMile ei julkaise reklamaatioprosessia vastaanottajille näissä maissa. Kaupalla on sopimus iMilen kanssa, joten pyydä siltä hyvitystä tai uutta pakettia. Katso [kadonnut paketti](guide:lost-parcel) ja rivin `Order delivery failed, returning to sender.` jälkeen [palautettu lähettäjälle](guide:returned-to-sender).

## iMilen puhelinnumero ja asiakaspalvelu

22.10.2026 luettujen tietojen mukaan iMile listaa seuraavat kanavat:

- **iMile Chat**: imile.com-sivun oikean alakulman chat-painike avaa virtuaaliavustajan, joka vastaa englanniksi, arabiaksi, espanjaksi, italiaksi, portugaliksi, unkariksi tai saksaksi.
- **Australia**: palvelunumero +61 272 557 988, sähköposti customerservice-aus@imile.me ja +61 423796724 vain WhatsApp-viesteille.
- **Iso-Britannia**: ei puhelinnumeroa eikä sähköpostia. Brittiläinen oikeudellinen ilmoitus nimeää vain yhtiön ja sen rekisteröidyn osoitteen.
- **Yhdysvallat, Kanada, Irlanti**: yhteystietoja ei julkaistu.
- **Customer Support -lomake**: sivustolla imile.com tarkoitukseen "a query or need assistance regarding your shipment", joskin se vaatii myös yrityksen nimen ja päivittäisten tilausten määrän.

Itse tilauksessa kauppa on nopeampi. Se varasi iMilen ja voi avata tapauksen sen kanssa.

## iMile-paketin seuranta Peekillä

[Peek](/) tunnistaa `IM0601…`-numerot heti iMileksi. Muille 14-numeroisille IM-numeroille, 49:llä alkaville 14-numeroisille numeroille ja 6:lla tai 3:lla alkaville 13-numeroisille numeroille, joita myös muut kuljetusyhtiöt käyttävät, pelkkä muoto ei riitä: liitä se silti, Peek seuraa yli 5 500 kuljetusyhtiötä. Kun lisäät sellaisen, Peek kysyy niiltä kuljetusyhtiöiltä, joiden numerot näyttävät tältä — iMileltä ensimmäisten joukossa 49:llä alkaville numeroille ja 6:lla alkaville päivämäärämuotoisille numeroille — ja näyttää "iMile has this parcel.", kun iMile tuntee sen. Jos mikään ei vielä vastaa tai väärä yhtiö ilmestyy, valitse iMile painikkeella "Change". Linkit imile.comin seurantasivulta (`/track?waybillNo=`) luetaan iMileksi.

Peek lukee iMilen seurantaa englanniksi. Se näyttää tilan, historian jokaisen skannauksen keskuksineen tai paikkakuntineen kartalla sekä kohdemaan, jossa skannausajat luetaan kyseisen maan kellon mukaan ja näytetään laitteesi aikavyöhykkeessä. Paketille, jonka Cainiao kuljettaa ulos Kiinasta iMilen puolesta, Peek lisää Cainiaon aiemmat skannaukset (nouto, lajittelu, vienti, lento, tuonti) iMilen historian alkuun.

Peek näyttää uusimman `Shipment is scheduled to` -rivin varaaman päivän arvioituna toimituspäivänä epäonnistuneeseen yritykseen, ongelmaan, noutopisteeseen saapumiseen, toimitukseen, palautukseen tai kyseisen päivän jälkeiseen skannaukseen saakka. Se jättää pois iMilen aikataulutetun lennon, toimitustodisteen, allekirjoittajan, yhteystiedot ja maksutiedot sekä poistaa skannauksista kuljettajan puhelinnumeron ja iMilen asiakaslinjan. Tunnisteet kuten "Out for delivery" ja "Delivery attempted" ovat Peekin omia; skannausrivit näkyvät niin kuin iMile ne kirjoitti. Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein, ja enintään 2 minuutin välein klo 6 paikallista aikaa alkaen sinä päivänä, jona iMile skannaa paketin jakeluun, kun iMilen oma seuranta vastaa (pelkkien seurantapalvelujen kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja tuona päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kahden hiljaisen päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä iMileen tai kauppaan puolestasi.

## Kysymyksiä iMile-seurannasta

### Missä iMile-pakettini on?

Viimeisin skannaus kertoo sen vaiheen, ja hakasulkeissa 【】 oleva keskus tai lentokenttä kertoo missä. `Our delivery associate is out for delivery.` tarkoittaa, että sen pitäisi tulla tänään; kuljettajan syy sen jälkeen tarkoittaa, että yritys epäonnistui.

### Kuka toimittaa iMile-paketit Yhdysvalloissa tai Isossa-Britanniassa?

iMilen sivut eivät kerro sitä. Se ei listaa toimistoa tai yhteystietoja Yhdysvalloissa, ja sen brittiläinen sivusto antaa vain yrityksen osoitteen. Kysy kaupalta, mikä kuljetusyhtiö toimittaa, ja seuraa iMilen seurantaa toimitusskannausten varalta.

### Mitä Order Submited tarkoittaa iMilessä?

Myyjä on luonut toimitustilauksen, mutta paketti ei ole vielä iMilellä. Kirjoitusvirhe on iMilen. `Your order has been picked up.` seuraa, kun iMile noutaa sen.

### Onko iMile luotettava?

Kyllä. iMile on Dubaissa vuonna 2017 perustettu kuljetusyhtiö, jolla on oma seurantasivu ja yhtiöitä muun muassa Australiassa, Isossa-Britanniassa, Saksassa ja Italiassa. Australiassa se kertoo toimittavansa verkkokaupalle The Nile.

:::sources
- [iMile: Home page](https://www.imile.com/en) – perustettu Dubaissa 2017, rajat ylittävä toimitus ja tulli, PUDO-pisteet, The Nile Australiassa
- [iMile: Track Your Shipment](https://www.imile.com/en/track) – seurantasivu, "ORDER STATUS", tyhjä tulos, toimitustodistenäkymä
- [iMile: FAQs](https://www.imile.com/en/CustomerService/FAQ) – seuranta, asiakaslinja uudelleenajoitukseen, osoitteenmuutos, Online Bot, toimitustodiste, linkki ei toimi
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – oma viimeisen osuuden jakelutiimi, reitit Kiinasta
- [iMile: Office Locations](https://www.imile.com/en/CustomerService/OfficeLocations) – listatut maat, yhtiöt Saksassa ja Italiassa, australialainen palvelunumero, sähköposti ja WhatsApp, ei brittiläistä yhteystietoa
- [iMile: Legal Notice (Australia)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, puhelin, sähköposti
- [iMile: Legal Notice (United Kingdom)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., vain rekisteröity osoite
- [iMile: Customer Support](https://www.imile.com/en/CustomerService/CustomerSupport) – yhteydenottolomake ja sen kentät
- [iMile: iMile Chat](https://help.imile.com/) – virtuaaliavustaja ja sen kielet
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tulli tuotetyyppiä kohti enintään 150 €:oon 1.7.2026 alkaen, 2 € EU-käsittelymaksu 1.11.2026 alkaen
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € tuotetyyppiä kohti kuten 3 €, arvosta riippumatta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuodot, tilojen sanamuodot, mitä Peek näyttää
:::
