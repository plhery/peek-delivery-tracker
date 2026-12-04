---
title: WanbExpress-seuranta: WNB…YQ-koodit, tilat ja toimitus
description: Seuraa WanbExpress-pakettia (Wanb Express / WANB) Kiinasta: WNB…YQ-koodit, skannausten merkitys, paikalliset jakajat (iMile, InPost, Poste Italiane) ja tulli.
slug: wanbexpress-paketin-seuranta
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express tai WANB) on kiinalainen rajat ylittävä kuljetusyhtiö, jonka skannaukset seuraavat paketteja Kiinasta ulos, lennon ja tullin läpi ennen luovutusta paikallisille jakelijoille kuten iMile (Saksa), InPost (Iso-Britannia) tai Poste Italiane (Italia). Liitä 17-merkkinen `WNB…YQ`-rahtikirjanumerosi yllä olevaan kenttään tai tarkista `tracking.wanbexpress.com` (reCAPTCHA-suojattu) nähdäksesi skannaukset ja jakavan yhtiön seurantakoodin.

## WanbExpress-seurantakoodi: miltä se näyttää

WanbExpressin rahtikirjat ovat WNB, kaksi kirjainta, kymmenen numeroa ja YQ, yhteensä 17 merkkiä. Keksityillä numeroilla:

| Koodi | Mikä se on |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, kaksi kirjainta, kymmenen numeroa ja YQ: WanbExpress-rahtikirja. |
| `WNBKG482910573YQ` | Vain yhdeksän numeroa: ei WanbExpressin muoto. Tarkista puuttuuko numero. |
| `JSEKG4829105736YQ` | Päättyy myös YQ:hon, mutta alkaa JSE:llä: [JS Express](carrier:js-express) -numero. |
| `JXCKG4829105736YQ` | Alussa JXC: [Juxi Express](carrier:juxi-express) -numero. |

Useiden kiinalaisten huolitsijoiden rahtikirjat päättyvät YQ:hon, kullakin omilla alkukirjaimillaan: WNB erottaa WanbExpressin. Välilyönneillä, väliviivoilla ja pienillä kirjaimilla ei ole merkitystä, kun liität koodin Peekiin.

**Mistä se löytyy.** Kauppa antaa koodin lähetyssähköpostissaan tai tilaussivullasi. Jos et löydä sitä, katso [miten löydät seurantakoodisi](guide:find-tracking-number).

**Seurantalinkki.** Linkki WanbExpressin seurantaan, joka päättyy `?trackingNumbers=` ja numeroon, avaa kyseisen paketin. WNB-numero on yhtäsuuruusmerkin jälkeinen osa: kopioi se sieltä Peekiin.

**Toinen numero.** WanbExpressin seuranta voi näyttää myös numeron, jota jakava kuljetusyhtiö käyttää paketille. Se numero kuuluu toiselle yhtiölle: tarkista se sen omasta seurannasta tai liitä Peekiin omana pakettinaan.

## WanbExpressin seurantatilojen selitykset

WanbExpressin skannaukset ovat englanniksi, kussakin aika ja joskus paikka. Tässä ne ovat siinä järjestyksessä, jossa Peekin koodi listaa ne:

| WanbExpress sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Kauppa on varannut lähetyksen ja lähettänyt tiedot. Paketti ei ole vielä WanbExpressillä. | "Label created" |
| `Parcel received at Shenzhen Sorting Centre.` | Shenzhenin lajittelukeskus Kiinassa on saanut paketin: itse paketin ensimmäinen skannaus. | "Received by carrier" |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Lajiteltu ja sitten lähdössä tuosta keskuksesta. | "In transit" |
| `Customs declaration completed` | Paketin tulli-ilmoitus on valmis. Sanamuoto ei kerro minkä maan tullista on kyse, eikä se ole vielä tulliselvitys: se on `Custom clearance completed`. | "In transit" |
| `Parcel departure in Transit Facility, Parcel Departure` | Lähtenyt läpikulkukeskuksesta. | "In transit" |
| `Parcel is leaving Airport, Parcel Leaving Port` | Lähdössä lennolla kohdemaahan. | "In transit" |
| `Parcel arrives at Airport, Parcel Arrival` | Laskeutunut maahasi tai sen lähelle. Tulli seuraa seuraavaksi. | "In transit" |
| `Custom clearance completed` | Tuontitulli on päästänyt sen läpi. | "In transit" |
| `Parcel received by in JFK01.` | WanbExpress kirjaa sen vastaanotetuksi viimeistä osuutta varten. Sanamuodosta puuttuu vastaanottaja. | "In transit" |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Kumppanin ilmoitus omin sanoin, välitetty ilman WanbExpress-koodia: pakettia ei ole vielä luovutettu sille. | "Label created" tai myöhempi vaihe, jos skannaus on jo siirtänyt pakettia |
| `In transit along Poste Italiane’s logistic network` | Matkalla sinulle jakavan yhtiön verkostossa, tässä [Poste Italiane](carrier:poste-italiane)n. | "In transit" |
| `Parcel is out for delivery.` | Jakelukierroksella. | "Out for delivery" |
| `Consignee absent, Consignee could not be found.` | Jakelukumppanin kierros ei tavoittanut ketään. | "Delivery attempted" |
| `Placed in Parcelshop/Parcel locker` | Epäonnistuneen kierroksen jälkeen kumppani jätti paketin pakettipisteeseen tai automaattiin noudettavaksi. | "Ready for pickup" |
| `Parcel has been delivered.(Front door)` | Toimitettu. `(Front door)` kertoo mihin se jätettiin. | "Delivered" |

**Jakavan kuljetusyhtiön skannaukset.** Lennon jälkeen WanbExpressin seuranta välittää jakavan yhtiön omat skannaukset sen sanoin, yleensä ilman WanbExpress-koodia. Saksaan menevässä paketissa WanbExpressin historia näyttää [iMile](carrier:imile)n jakajana, kukin iMile-rivi keskuksensa tai asemansa nimen jälkeen 【hakasuluissa】:

| iMile sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Received.` | iMilen keskus kohdemaassa on saanut paketin. | "In transit" |
| `Arrived.` | Jakeluasemalla, varikolla joka jakaa alueellasi. | "In transit" |
| `Dispatch task assigned to DA.` | Kuljettaja (DA, delivery associate) on nimetty kierrokselle, mikä voi tapahtua tunteja ennen sen alkua. | "In transit" |
| `Shipment out for delivery.` | Jakelukierroksella. | "Out for delivery" |
| `<Route not completed>` | Kierros päättyi ennen kuin kuljettaja ehti paketin luo: yhtään ovea ei yritetty, joten kyse on viivästyksestä eikä yrityksestä. Paketti palaa jakeluasemalle (DS). | "In transit" |
| `Back To DS.` | Takaisin jakeluasemalla (DS). | "Delivery attempted" heti kierroksen jälkeen (`Shipment out for delivery.`); jo ilmoitetun yrityksen jälkeen ilmoitus, joka ei muuta mitään; `<Route not completed>` -rivin jälkeen "In transit" |
| `Scheduled to <2026-11-02> .` | Seuraavalle kierrokselle varattu päivä sen jälkeen, kun paketti palasi asemalle. | Säilyttää aiemman tilansa |

Muiden kumppaneiden liikkeet tulevat läpi samalla tavoin. Yhdysvaltoihin menevissä paketeissa `Parcel received by Transit Facility.` on viimeisen mailin kumppanin vastaanotto läpikulkukeskuksessa, `In Processing at Transit Facility.` sen lajittelu paketin saavuttua, `In Transit to Next Facility.` siirto jakavaa keskusta kohti ja `Parcel received by local Facility.` tuon keskuksen vastaanotto ennen jakelukierrosta. `It is currently in transit to the next facility` ja `The package is being transferred to the next facility` ovat kumppanin siirtoja keskusten välillä lennon jälkeen, ja `Shipment arrived to sorting centre / Shipment in the sorting centre` on kumppanin lajittelukeskuksen vastaanotto ennen kierrosta. Peek näyttää kaikki seitsemän tilana "In transit". Isoon-Britanniaan menevässä paketissa [InPost](carrier:inpost)in rivit voivat tulla läpi jo ennen kuin WanbExpressin lajittelukeskus on skannannut paketin: `Your parcel is on its way to InPost. Please check back for updates`, jonka Peek näyttää tilana "Label created", ja sitten `We have your parcel. Please check back for updates`, "Received by carrier". `We'll apply your My Account preferences to this parcel delivery` on InPostin huomautus vastaanottajan tiliasetusten soveltamisesta, ei skannaus: Peek säilyttää sen historiassa, mutta se ei muuta vaihetta. Ei myöskään `Consignee Contacted`, kumppanin kuriirin soitto sinulle, kirjattuna samalle minuutille kuin kierros, joka ei tavoittanut ketään.

**Ajat.** Kunkin skannauksen aika tulee UTC-erotuksensa kanssa. Peek lukee ne siten ja näyttää ne kaikki laitteesi aikavyöhykkeessä, uusin ensin. Kiinasta tulevien pakettien tauoista ja luovutuksista kertoo [paketin seuranta Kiinasta](guide:tracking-from-china).

## Kuka toimittaa WanbExpress-paketit

WanbExpressin skannaukset seuraavat pakettia ulos Kiinasta, tullin läpi ja edelleen paikalliselle kuljetusyhtiölle, joka toimittaa sen. WanbExpressin seuranta voi nimetä tuon yhtiön, antaa sen numeron paketille ja näyttää toimituskuvan. Peek jättää toimituskuvan pois. Kun se tunnistaa kenelle jakavan yhtiön numero kuuluu, se näyttää "Delivery with …" ja seuraa tuota yhtiötä; muuten katso WanbExpressin seurannasta tai kysy myyjältä.

**Mitä Peekin koodi näyttää.** Saksaan menevässä paketissa WanbExpressin historia näyttää iMilen jakajana, ja yksi WanbExpress-skannaus nimeää Poste Italianen verkoston. Isoon-Britanniaan menevässä paketissa InPostin rivit tulevat läpi.

**Toimitusyritykset ja nouto.** Toimittavan yhtiön omat säännöt pätevät: kuinka monta yritystä tehdään, jätetäänkö ilmoituslappu, missä toimittamaton paketti odottaa ja kuinka kauan. Peek ei löytänyt WanbExpressiltä sääntöjä näistä mistään. Kun tiedät kuljetusyhtiön ja sen numeron, tarkista sen oma seuranta ja kysy siltä uuden toimituksen sopimisesta. Katso [epäonnistunut toimitus](guide:missed-delivery).

## WanbExpress-paketti ei saavu tai seuranta on jumissa

**Numeroa ei löydy.** Jos WanbExpressin seuranta ei tunne numeroa, Peek näyttää "Waiting for WanbExpress" ja jatkaa tarkistamista. Jos WanbExpress ei kahden päivän kuluttua edelleenkään tunne numeroa eikä mikään muu ole vastannut sille, Peek näyttää "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Tarkista numero myyjän viestistä merkki merkiltä: WNB, kaksi kirjainta, kymmenen numeroa, YQ. Jos muutaman päivän kuluttua ei tule mitään, kysy myyjältä lähetettiinkö paketti todella.

**Jumiutunut tilaan `Shipping Order Created.` tai `Parcel Data Received`.** Kauppa on varannut lähetyksen, mutta WanbExpress ei ole vielä skannannut pakettia. Kysy kaupalta milloin se luovutti paketin.

**Jumiutunut tilan `Parcel arrives at Airport, Parcel Arrival` jälkeen.** Paketti odottaa todennäköisimmin tuontitullia. EU:hun (esimerkiksi Saksaan tai Italiaan) verkosta ostetuista tavaroista maksetaan 3 € tullia tuotetyyppiä kohden enintään 150 € arvoisissa paketeissa ja 1. marraskuuta 2026 alkaen 2 € unionin käsittelymaksu tuotetyyppiä kohden arvosta riippumatta. Jos sinua pyydetään maksamaan tuontimaksuja, katso [tulliin jääneet paketit](guide:customs); jos se seisoo siellä pitkään, kerro myyjälle. Lisää oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Ei mitään tilan `Custom clearance completed` jälkeen.** Jakavalla yhtiöllä on paketti tai se saa sen pian, ja sen oma seuranta voi olla WanbExpressiä edellä. Etsi sen nimi ja numero WanbExpressin seurannasta tai kysy myyjältä mikä yhtiö jakaa ja millä numerolla.

**Toimitusyritys.** Kun heti kierroksen jälkeen tulee rivi kuten `Back To DS.`, jakava yhtiö päättää milloin se yrittää uudelleen ja missä paketti odottaa. Kysy tuolta yhtiöltä, älä WanbExpressiltä.

**Toimitettu, mutta mitään ei tullut.** Etsi toimituskuvaa WanbExpressin seurannasta ja kysy sitten jakavalta yhtiöltä ja myyjältä. Lisää oppaassa [toimitettu mutta ei saatu](guide:delivered-not-received).

**Kadonnut tai palautettu.** Myyjä varasi paketin WanbExpressiltä, joten myyjä tai markkinapaikka on taho, jolta pyydetään hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## WanbExpress-puhelinnumero ja asiakaspalvelu

Peek ei pystynyt tarkistamaan WanbExpressin verkkosivustoa, joten tällä sivulla ei ole WanbExpressin yhteystietoja. Myyjä varasi paketin WanbExpressiltä ja häneltä kysytään tilauksestasi, tai markkinapaikalta jos myyjä ei vastaa. Itse toimituksesta kysy jakavalta kuljetusyhtiöltä.

## WanbExpress-paketin seuranta Peekillä

[Peek](/) tunnistaa WanbExpress-numeron sen muodosta: WNB, kaksi kirjainta, kymmenen numeroa ja YQ, jota mikään muu sen luettelon kuljetusyhtiö ei käytä, ja kysyy WanbExpressin seurantaa pelkällä numerolla. Tiliä, postinumeroa tai puhelinnumeroa ei tarvita.

WanbExpressin seuranta ei vastaa ennen kuin Googlen reCAPTCHA on tarkistanut, että kysyjä on ihminen, joten Peek kysyy sitä selaimesta. Kun seuranta ei silti vastaa, Peek kääntyy seurantapalvelujen puoleen ja näyttää niiden historian niiden omin sanoin. Tuo historia voi laahata WanbExpressin oman perässä.

WanbExpressin seurannasta Peek näyttää tilan, jokaisen skannauksen paikkoineen sekä lähetys- ja kohdemaan WanbExpressin tietueesta. Kun tuo tietue merkitsee paketin olevan matkalla, jakelussa tai toimitettu, Peek toimii sen mukaan, vaikka viimeisen skannauksen sanat sanoisivat vähemmän. Peek ei näytä arvioitua toimituspäivää.

Peek jättää pois toimituskuvat ja vastaanottajan osoitteen, jotka WanbExpressin seuranta voi näyttää. Kun WanbExpressin seuranta antaa jakavan yhtiön numeron ja Peek tunnistaa kenelle se kuuluu, Peek voi näyttää "Delivery with …" ja seurata pakettia tuon yhtiön seurannassa; muuten lisää myös sen numero Peekiin yhtiön omia skannauksia varten. Peek seuraa yli 4 500 kuljetusyhtiötä.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä ja WanbExpressin seuranta vastaa, Peek tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein klo 6.00 alkaen WanbExpressin kellon mukaan sinä päivänä, jona paketti lähtee jakeluun (5 minuutin välein, kun tarkistus avaa selaimen); muulloin kerran tunnissa. Kun seurantapalvelut vastaavat sen sijaan, se tarkistaa tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein kyseisenä päivänä pitäessäsi pakettia auki tai ilmoitusten ollessa päällä. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai "Delivery only". "Important steps" (toimitus, nouto, tulli, epäonnistuneet yritykset ja palautukset) kattaa jakelukierroksen, epäonnistuneen yrityksen ja toimituksen, mutta ei WanbExpressin tullirivejä, jotka Peek laskee tilaan "In transit". Peek ei voi ottaa yhteyttä WanbExpressiin tai myyjään puolestasi.

## Kysymyksiä WanbExpress-seurannasta

### Mikä on WanbExpress (Wanb Express / WANB)?

Kiinalainen rajat ylittävä kuljetusyhtiö, jota kutsutaan myös nimillä Wanb Express, WanBang Express tai WANB. Peekin koodissa sen skannaukset alkavat Shenzhenin lajittelukeskuksesta, kattavat lennon ja tullin ja jatkuvat paikallisen kuljetusyhtiön skannauksilla maassasi.

### Missä voin seurata WanbExpress WNB…YQ -pakettia?

Liitä koko 17-merkkinen `WNB…YQ`-numero (`WNB`, kaksi kirjainta, kymmenen numeroa, `YQ`) yllä olevaan kenttään tai sivustolle tracking.wanbexpress.com, joka käyttää Google reCAPTCHAa ja voi näyttää myös jakavan yhtiön nimen ja numeron.

### Mitä "Customs declaration completed" tarkoittaa WanbExpressillä?

Että pakettisi tulli-ilmoitus on valmis — se ei ole vielä tuontitulliselvitys, joka näkyy muodossa `Custom clearance completed`. Peek näyttää molemmat rivit tilana "In transit".

### Kuka toimittaa WanbExpress-paketit Saksassa, Isossa-Britanniassa, Italiassa tai USA:ssa?

Paikallinen kuljetusyhtiö, jonka WanbExpressin seuranta voi nimetä toisen seurantakoodin rinnalla. Peekin koodi näyttää iMilen Saksassa, InPostin rivit Isossa-Britanniassa, Poste Italianen verkoston Italiassa sekä paikalliset yhdysvaltalaiset läpikulku- ja jakelukeskukset; tarkista WanbExpressin seuranta tai kysy myyjältä.

### Keneen otan yhteyttä jumiutuneesta tai kadonneesta WanbExpress-paketista?

Ota ensin yhteys myyjään tai markkinapaikkaan, koska kauppa varasi lähetyksen WanbExpressiltä; viimeisen mailin toimitusongelmissa ota yhteys paikalliseen kuljetusyhtiöön, kun sinulla on sen seurantakoodi.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimet, WNB-numeromuoto, seuranta, sen reCAPTCHA-tarkistus ja yhden paketin avaava linkki, skannausten sanamuodot ja niiden vaiheet, iMilen välitetyt skannaukset Saksaan menevässä paketissa ja sen seuraavan kierroksen rivi, USA:n viimeisen mailin kumppanin ja muiden kumppaneiden välitetyt liikkeet, InPostin välitetyt rivit Isoon-Britanniaan menevässä paketissa ja sen tiliasetushuomautus joka ei siirrä mitään, Poste Italianen verkoston nimeävä skannaus, ajat UTC-erotuksineen, mitä seuranta näyttää (jakava yhtiö, sen numero, toimituskuvat, vastaanottajan osoite), mitä Peek säilyttää ja jättää pois sekä seurantapalvelut joihin se kääntyy
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € tulli tuotetyyppiä kohden enintään 150 € asti 1. heinäkuuta 2026 alkaen, 2 € unionin käsittelymaksu 1. marraskuuta 2026 alkaen
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € tuotetyyppiä kohden kuten 3 € tulli, arvosta riippumatta
:::
