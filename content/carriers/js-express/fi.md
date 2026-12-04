---
title: JS Express seuranta: JSE…YQ-numerot, skannaukset ja jakelu
description: Seuraa JS Express (急速国际) -pakettia Kiinasta: miltä JSE…YQ-numero näyttää, mitä skannaukset tarkoittavat ja kuka toimittaa Yhdysvalloissa, Kanadassa ja muualla.
slug: js-express-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, myös JS EXP) on kiinalainen logistiikkayhtiö rajat ylittäville verkkokaupoille, ja sitä operoi 急创速供应链管理（苏州）有限公司 Suzhoussa. Jos kauppa lähetti tilauksesi JS Expressillä, numero alkaa kirjaimilla JSE ja päättyy kirjaimiin YQ: liitä se yllä olevaan kenttään. JS Express kuljettaa paketin pois Kiinasta ja maasi kuriiri toimittaa sen: historiassa näkyvät USPS, GOFO tai SpeedX Yhdysvalloissa, Straightship Kanadassa, Yodel Isossa-Britanniassa, DHL, iMile tai J&T Express Saksassa, Colissimo Ranskassa ja CTT Express Espanjassa sekä FedEx tietyillä linjoilla.

## JS Express -seurantanumero: miltä se näyttää

JS Expressin rahtikirjat koostuvat tunnuksesta JSE, kahdesta kirjaimesta, kymmenestä numerosta ja lopusta YQ — yhteensä 17 merkkiä. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, kaksi kirjainta, kymmenen numeroa ja YQ: JS Expressin rahtikirja. |
| `JSEAA000000000YQ` | Vain yhdeksän numeroa: ei JS Expressin muotoa. Tarkista, puuttuuko numero. |
| `JXCAA0000000000YQ` | Päättyy myös kirjaimiin YQ, mutta alkaa tunnuksella JXC: [Juxi Expressin](carrier:juxi-express) numero. |

Muut kiinalaiset huolitsijat käyttävät samaa rakennetta omilla alkukirjaimillaan: FEI 17FEIA:lle, WNB WanbExpressille, SFC SFC:lle, CJP CJ Packetille. JSE tunnistaa JS Expressin. Välilyönneillä ja pienillä kirjaimilla ei ole väliä Peekissä. Se tulkitsee kahdesta kirjaimesta jälkimmäisen kohdalle kirjoitetun nollan O-kirjaimeksi ja kymmenen numeron joukkoon kirjoitetun O-kirjaimen nollaksi. JS Expressin seuranta vaatii koko numeron: osalla numerosta ei löydy mitään.

**Mistä sen löytää.** Kauppa antaa numeron toimitusvahvistuksessa tai tilaussivullasi. JS Express kertoo tekevänsä tiivistä yhteistyötä Amazonin, Walmartin, Shopifyn, eBayn, AliExpressin, Wishin ja Shopeen kanssa. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Ei jaettavaa linkkiä.** JS Expressin seurantasivut ottavat numeron lomakkeella, joten mikään linkki ei avaa yksittäistä pakettia: kopioi numero. Englanninkielinen sivu, "Express Query", vastaa heti; kiinankielinen pyytää ensin kuvakoodin (验证码).

## JS Express -seurantatilojen selitykset

JS Expressin sivu listaa jokaisen skannauksen kellonaikana, paikkana 【hakasuluissa】 ja kuvauksena, uusin ylimpänä ja "Latest" päällimmäisenä. Sanamuodot ovat pääosin englanniksi. Siinä järjestyksessä kuin paketti saa ne:

| JS Express sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Kauppa on lähettänyt tilauksen tiedot JS Expressille. JS Expressillä ei vielä ole pakettia. | "Label created" |
| `PRE-ADVICE` | Kumppanilla on paketin tiedot ennen kuin JS Expressin varastolla on pakettia. | Vaihe, jossa paketti jo oli |
| `Item has been collected` | JS Expressin varasto Kiinassa on vastaanottanut paketin: ensimmäinen todellinen skannaus. | "Received by carrier" |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Lajiteltu JS Expressillä Kiinassa. | "In transit" |
| `Domestic allocation has begun`, `Under domestic allocation` | Edelleen JS Expressin varastossa Kiinassa lajittelun jälkeen ja ennen lähtöä. | "In transit" |
| `Waybill Generated for` | Maasi kuriiri on luonut oman rahtikirjansa, kun paketti on yhä JS Expressin varastossa Kiinassa. | "Label created" tai vaihe, jossa paketti jo oli, yleensä "In transit" |
| `Arrive at transit center` | JS Expressin kauttakulkukeskuksessa Kiinassa lajittelun ja lähdön välissä. | "In transit" |
| `Item departed from origin.`, `Arrive at international airport to abroad` | Matkalla ulos, sitten lentoasemalla Kiinassa. | "In transit" |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | Joillakin linjoilla kahden edellisen välissä: vientikeskus Kiinassa lajittelee ja pakkaa paketin, sitten se saapuu lähtösatamaan Kiinassa. | "In transit" |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Toimipiste Kiinassa punnitsee ja mittaa paketin ja lähettää sen eteenpäin sen lennättävälle linjalle. | "In transit" |
| `Start on-site transportation and shipment` | Kiinan lentoasemalla saapumisen jälkeen: paikan päällä tapahtuva käsittely on alkanut ennen Kiinan vientitullin vapautusta. | "In transit" |
| `Released From Export Customs` | Kiinan vientitullaus on valmis. Ei oman maasi tulli. | "In transit" |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Lento on lähtenyt, joskus välilaskun ja jatkolennon kautta. | "In transit" |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Laskeutunut maahasi. NOA on lentoaseman maahuolinnan saapumisilmoitus. | "In transit" |
| `The customs clearance agent is queuing up to pick up the goods` | Maasi tullihuolitsija jonottaa lentoaseman rahtiterminaalissa noutaakseen lähetyksen: se ei vielä ole huolitsijalla eikä tullilla. | "In transit" |
| `The customs clearance agent has picked up the goods` | Huolitsija on noutanut lähetyksen rahtiterminaalista tuontitullausta varten. | "At customs" |
| `The goods have been picked up abroad` | Maasi huolitsija on noutanut lähetyksen lentoasemalta. Ei uusi nouto myyjältä. | "In transit" |
| `Customs clearance agent received the shipment in destnation country.` | Maasi tullihuolitsija on vastaanottanut lähetyksen tuontitullausta varten lennon jälkeen. "destnation" on JS Expressin oma kirjoitusasu. | "At customs" |
| `Inbound to customs temporary warehouse` | Tullivarastossa odottamassa tuontitullausta. | "At customs" |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Maasi tulli on vapauttanut paketin. | "In transit" |
| `Depart from the destination distribution center.` | Maasi jakelukeskus lähettää paketin eteenpäin tullin jälkeen. | "In transit" |
| `In transit, it's progressing through post network` | Maasi posti kuljettaa pakettia verkostossaan eteenpäin ennen jakelukierrosta. | "In transit" |
| `collection by overseas warehouse` | JS Expressin varasto maassasi on ottanut paketin vastaan tullin jälkeen. | "In transit" |
| `Load cargo overseas`, `Vehicles depart from` | Varasto lastaa paketin kuriirille, ja auto lähtee skannauksen näyttämästä paikasta. | "In transit" |
| `Delivery to local courier`, `Last Mile Delivery` | Luovutettu maassasi toimittavalle kuriirille ennen sen ensimmäistä skannausta. Ei vielä toimitettu sinulle. | "In transit" |
| `Delivery in progress` | Joillakin reiteillä: maasi kuljetusyhtiöllä on paketti sen saavuttua toimipaikkaan ja ennen jakelukierrosta. Sanoista huolimatta ei vielä jakelussa. | "In transit" |
| `到达待取` | JS Expressin oma kiinankielinen tila: saapunut, odottaa noutoa. Paikkana näkyy vain maa. | "Ready for pickup" |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | JS Expressin oma ilmoitus epäonnistuneen toimituksen jälkeen: osoite on epäselvä tai virheellinen. Se pyytää ottamaan yhteyttä paikalliseen toimipisteeseen, jonka puhelinnumeron JS Expressin sivu näyttää; Peek jättää puhelinnumerot pois. | "Needs attention" |

**Kuriirin skannaukset.** Rivin `Delivery to local courier` jälkeen historia jatkuu kuriirin sanoin. Yhdysvalloissa USPS:n rivit: `Accepted at USPS Origin Facility` tai `Accepted at USPS Facility` (sen ensimmäinen skannaus, ei uusi lähetys), `Out for Delivery`, `Delivered, Front Door/Porch`. SpeedX:n rivit tulevat ilman sen nimeä: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` ja `Processing at Designated Facility`, kaikki "In transit". Myös toisen yhdysvaltalaisen kumppanin skannaukset tulevat nimettöminä: `Arrived at Origin Hub` (sen ensimmäinen keskus saapumislentoaseman luona), `Departed Destination Hub` ja `Arrived At Warehouse` (loppujakelun varasto ennen jakelukierrosta), kaikki "In transit". Kanadassa Straightshipin `Package is received at a Straightship station`, sitten `Package will be delivered before 9:00pm`, kuljettajan kierros sinä päivänä ("Out for delivery": toimitus tai yritys seuraa), ja `Delivered` kaupunki suluissa. Saksassa DHL:n rivit englanniksi ja joskus pisteellä lopussa: `The instruction data for this shipment have been provided by the sender to DHL electronically`, sen kirjaus paketin tiedoista ("Label created" tai "In transit", jos edellä oli jo skannaus), sitten `The shipment is in transit to DHL` ("In transit"); pieni paketti voi saada myös saksankielisen rivin `Die Sendung wurde im Briefzentrum bearbeitet.` DHL:n kirjekeskuksesta ("In transit"). iMilen kuljettaja voi päättää kierroksen riviin `Route not completed` ("Delivery attempted"). J&T Express Germanyn rivit tulevat saksaksi paikat 【】-sulkeissa: `【】【】Ihr Sendung wurde abgeholt.` on sen ensimmäinen skannaus sen ottaessa paketin vastaan lennon ja tullin jälkeen; `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (lähti yhdestä paikasta seuraavaan) ja `【】Die Sendung ist bei【】 angekommen.` (keskuksessa tai jakeluterminaalissa ennen kierrosta) seuraavat, kaikki "In transit". Kun FedEx toimittaa, `Shipment information sent to FedEx` on sen osoitekortti, kirjattu ennen kuin paketti on JS Expressin varastossa ("Label created"); `Arrived at FedEx location`, `Left FedEx origin facility` ja `On the way` seuraavat ("In transit"). Unkarissa seuraavat kuriirin `Arrived to HU HUB`, `Linehaul Transit` (kuljetus keskuksesta lajittelukeskukseen) ja `Shipment arrived to sorting centre / Shipment in the sorting centre`, kaikki "In transit". Espanjassa CTT Expressin espanjankielinen `Enviado` tarkoittaa, että se on lähettänyt paketin eteenpäin vastaanoton jälkeen ja ennen jakelukierrosta ("In transit").

**Kuriiri ilman nimeä.** Joillakin linjoilla JS Express välittää jakelukuriirin skannaukset suuraakkosin mainitsematta kuriiria tai sen maata. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` ja `SHIPMENT PROCESSED` tarkoittavat kuriirin keskuksen ottaneen paketin vastaan, ja `DEPARTED FROM DEPOT` sen lähtöä kohti jakeluterminaalia, kaikki "In transit". `RECEIVED AT LOCAL DEPOT` on tuo terminaali ennen jokaista kierrosta ja uudelleen epäonnistuneen yrityksen jälkeen: kuriirin oma terminaali, ei noutopiste, joten Peek säilyttää edellisen rivin tilan. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` ja `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` ovat epäonnistuneita toimituksia ("Delivery attempted"). Kolmannen kohdalla kuriiri pyytää sinua varaamaan toimituksen; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` tarkoittaa sitten, että paketti on matkalla järjestämääsi toimitukseen ("In transit"). `DELIVERY EXCEPTION` on ongelma kuriirin keskuksessa ennen kierrosta, ja `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION` rivin `ARRIVE AT THE WAREHOUSE` ("In transit") jälkeen tarkoittaa, että kuriiri pitää pakettia tietojen vahvistukseen saakka: Peek näyttää molemmat tilana "Needs attention". Jos Peek ei näytä kuriirin numeroa, kysy myyjältä, kuka toimittaa ja mitä kuriiri tarvitsee.

**Rivit, jotka eivät ole skannauksia.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS:n `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` sekä eurooppalaisessa keskuksessa `Shipment Data Uploaded` ja sitten `Processed` ovat kumppanin kirjauksia paketin tiedoista, joskus päiviä ennen kuin paketti on sillä. `Consignee Contacted`, joka kirjataan samalla hetkellä kun kuriiri kirjaa epäonnistuneen toimituksen, on sen soitto tai viesti sinulle: sekään ei muuta tilaa.

**Kellonajat väärässä järjestyksessä.** Kellonajoissa ei ole aikavyöhykettä ja ne sekoittavat eri kelloja: Pekingin aika Kiinassa, paikallinen aika lentoasemilla ja useimmilla kuriireilla sekä UTC Straightshipillä, tuntikausia Kanadan kelloja edellä. Seuraa rivien järjestystä, älä kellonaikoja. Peekissä J&T Express Germanyn saksankieliset rivit näyttävät J&T Express Germanyn oman seurannan antamat ajat.

## Kuka toimittaa JS Express -paketit

**Yhdysvallat.** JS Expressin historiassa toimittajana näkyy [USPS](carrier:usps) skannauksineen toimitukseen asti, tai [GOFO](carrier:gofo) skannauksineen lajittelukeskuksesta jakelukierrokseen, tai [SpeedX](carrier:speedx), jonka skannaukset eivät mainitse nimeä. Kun paketti on USPS:llä, USPS ottaa vastaan Missing Mail -etsinnän lähettäjältä tai vastaanottajalta 7 päivän kuluttua postituksesta.

**Kanada.** [Straightship](carrier:straightship), kanadalainen kuriiri, toimittaa osan JS Expressin paketeista; sen skannaukset näkyvät JS Expressin historiassa.

**Saksa, Ranska ja Espanja.** JS Expressin Euroopan-linja kattaa esimerkiksi Ison-Britannian, Ranskan, Saksan, Italian, Espanjan, Sveitsin ja Tanskan, mutta ei tiettyjä syrjäisiä postinumeroalueita. Saksaan JS Express mainitsee loppujakeluun DPD:n ja muut kuriirit ja kertoo yli 98 % paketeista toimitettavan 8 arkipäivässä; historia siellä on näyttänyt [DHL Paketin](carrier:dhl) skannauksia, [iMilen](carrier:imile) skannauksia saksalaisesta keskuksesta ja [J&T Express Germanyn](carrier:j-and-t-de) skannauksia saksaksi. Ranskassa se on näyttänyt [Colissimon](carrier:la-poste) skannauksia ranskaksi ja Espanjassa [CTT Expressin](carrier:ctt-express).

**Iso-Britannia, Irlanti, Australia ja muut maat.** Joillakin linjoilla historiassa näkyy [FedExin](carrier:fedex) skannauksia. Isossa-Britanniassa JS Expressin historia näyttää Yodelin skannauksia; kaksi niistä, `DESPATCHED AND ON ROUTE TO YODEL` ja `PARCEL PICKED UP`, tulee paketin ollessa yhä JS Expressin varastossa Kiinassa. Australiaan JS Express mainitsee alle 4 kg:lle Australia Postin ja Fastwayn, nykyisin [Aramex Australia](carrier:aramex-au), sekä sitä painavammille DPEXin. JS Expressin tietue voi sisältää paikallisen kuriirin numeron muttei sen nimeä, eikä JS Expressin sivu näytä kumpaakaan. Peek nimeää kuriirin, kun numero sopii yhteen kuljetusyhtiöön maassasi, ja kysyy maasi postilta [postilähetystunnuksesta](guide:tracking-number-formats) (kaksi kirjainta, yhdeksän numeroa, kaksi kirjainta); lisää alla. Jos Peek ei nimeä kuriiria, kysy myyjältä, kuka toimittaa.

Toimitusyritykset, saapumisilmoitukset ja noutopisteet noudattavat paikallisen kuriirin sääntöjä: JS Express ei julkaise omia. `到达待取`-rivi mainitsee vain maan, joten tarkista kuriirin seuranta tai kysy myyjältä, missä paketti odottaa.

## JS Express -paketti ei saavu tai seuranta on jumissa

**"未获取到任何数据,请提供有效单号!"** JS Expressin englanninkielinen sivu vastaa näin kiinaksi tuntemattomaan numeroon: "tietoja ei löytynyt, anna kelvollinen rahtikirjanumero". `No track data for now!` tarkoittaa, ettei skannauksia vielä ole. Peek näyttää molemmille "Waiting for JS Express" ja jatkaa tarkistamista. Jos JS Express ei edelleenkään tunne numeroa kahden päivän kuluttua eikä mikään muu ole vastannut siihen, Peek näyttää "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Tarkista numero merkki merkiltä; jos mitään ei ilmesty muutamassa päivässä, kysy myyjältä, onko paketti lähetetty.

**Jumissa rivillä `Electronic notification of order creation received.`** JS Express ei ole vielä noutanut pakettia. Kysy kaupalta, milloin se luovutettiin.

**Jumissa rivillä `Inbound to customs temporary warehouse`.** Paketti odottaa maasi tullia. Joillakin reiteillä rivit kuuluvat `Start Custom clearance Process` ja sitten `customs clearance completed`; aiempi `Under customs clearance, please wait patiently.` on Kiinan vientitulli lähtölentoasemalla, joten Peek näyttää sille "In transit". JS Express myy Euroopan-linjansa ja Yhdysvaltojen vakiolinjansa tullit maksettuina (DDP): se perii tuontiverot kaupalta etukäteen, joten näillä linjoilla sinulta ei pitäisi pyytää niitä. Jos kuriiri pyytää maksua, tarkista asia myyjältä ennen maksamista. EU:ssa on 1. marraskuuta 2026 alkaen peritty €2 käsittelymaksu tuotetyyppiä kohti; myyjä tai toimitusyhtiö maksaa sen ja voi siirtää sen sinulle. Katso [tullissa olevat paketit](guide:customs); jos paketti pysyy siellä päiviä, ilmoita myyjälle. Lisää sivuilla [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [paketin seuranta Kiinasta](guide:tracking-from-china).

**Ei mitään rivin `Delivery to local courier` jälkeen.** Paketti on paikallisella kuriirilla. Jos Peek näyttää kuriirin numeron, tarkista se kyseisen kuriirin seurannasta; muuten kysy myyjältä, kuka toimittaa.

**Toimitettu, mutta mitään ei tullut.** Kysy ensin paikalliselta kuriirilta (Yhdysvalloissa USPS:ltä), sitten myyjältä. Yhdysvaltojen-linjallaan JS Express auttaa selvittämään toimitusta, jonka kuriiri näyttää mutta jota et saanut, muttei maksa siitä korvausta, joten myyjän omat ehdot ratkaisevat. Katso [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut, vahingoittunut tai palautunut.** Myyjä on JS Expressin asiakas. JS Expressin ehtojen mukaan asiakas reklamoi kirjallisesti 30 päivän kuluessa siitä, kun JS Express vastaanotti paketin, ja hakee korvausta vakuutetuista paketeista oman tilinsä kautta. Pyydä siis kaupalta tai markkinapaikalta hyvitystä tai uutta pakettia äläkä odota. Paketti, jota ei voida toimittaa (ei ketään kotona, kieltäydytty, väärä osoite, tulli), palautetaan maksua vastaan lähettäjän pyynnöstä tai tuhotaan; Yhdysvaltojen-linjalla JS Express ei tuo palautettua pakettia takaisin Kiinaan eikä lähetä sitä uudelleen. Joillakin reiteillä `Refused` ja sitten `Returned` tarkoittavat, että paketista kieltäydyttiin jakelukierroksella ja se on takaisin kuriirin lajittelukeskuksessa, ei vielä myyjällä: Peek näyttää "Needs attention". Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## JS Express -yhteystiedot ja asiakaspalvelu

Kiinankielisellä yhteystietosivulla 30. lokakuuta 2026 luetun mukaan JS Express ilmoittaa seuraavat tiedot. Englanninkielinen yhteystietosivu on vanhempi ja antaa yhä muita numeroita ja osoitteita.

- **Palvelupuhelin**: 400-0353-518, kiinalainen palvelunumero, joka annetaan myös kansainvälisiin kyselyihin. JS Express ei julkaise aukioloaikoja eikä kerro, toimiiko se ulkomailta.
- **QQ ja WeChat**: yritys-QQ 4000353518 ja virallinen WeChat-tili js-express.
- **Valitukset**: lomake englanninkielisellä valitussivulla sekä sama palvelupuhelin.
- **Toimistot**: pääkonttori ja varasto Suzhoussa, lisää varastoja ympäri Kiinaa sekä verkoston toimistot Hongkongissa ja Walnutissa Kaliforniassa. Yhdysvaltojen toimiston ainoa puhelinnumero on kiinalainen palvelunumero.

JS Expressin reklamaatiot kulkevat paketin varanneen myyjän kautta. Tilauksestasi kysy myyjältä; itse toimituksesta paikalliselta kuriirilta.

## Seuraa JS Express -pakettia Peekillä

[Peek](/) tunnistaa JS Expressin numeron sen muodosta — JSE, kaksi kirjainta, kymmenen numeroa ja YQ, jota mikään muu sen luettelon kuljetusyhtiö ei käytä — ja kysyy sillä JS Expressin seurannasta. Jos sinulla on vain paikallisen kuriirin numero, liitä se sen sijaan: Peek seuraa yli 4 500 kuljetusyhtiötä.

Peek näyttää JS Expressin englanninkielisen sivun historian, jokaisen skannauksen paikkakuntineen sekä kohdemaan, jonka sivu jättää pois. `到达待取` näkyy tekstinä "Arrived, awaiting collection". Puhelinnumerot poistetaan; kuittaajan nimi säilytetään. Peek jättää pois toimituskuvat ja kaupan tilausnumeron, jotka JS Expressin tietue voi sisältää. Odotettuna toimituspäivänä se näyttää JS Expressin arvion päivän; kun paketti on jakelussa, Straightshipin `Package will be delivered before 9:00pm` mukaan lukien, päivää ei enää näytetä, koska "Out for delivery" tarkoittaa jo tätä päivää. Rivit, jotka eivät ole skannauksia, eivät muuta tilaa.

Peek lukee Kiinan rivit Pekingin ajassa, Straightshipin rivit UTC-ajassa ja J&T Express Germanyn saksankieliset rivit kunkin rivin ilmoittamalla aikavyöhyke-erolla, päättelee muiden kellon paikasta tai kohdemaasta ja näyttää kaikki laitteesi aikavyöhykkeessä, uusin ensin.

Kun kuriirin numero sopii yhteen maassasi toimivaan kuljetusyhtiöön, kuten USPS-viivakoodi Yhdysvalloissa tai Straightship-numero Kanadassa, Peek näyttää "Delivery with" kyseisellä kuljetusyhtiöllä ja sen numerolla sekä kysyy myös siltä; kansainvälinen postilähetystunnus ohjautuu maasi postille. Kun kyseisellä yhtiöllä on vasta ennakkoilmoitus ilman omaa skannausta, sen sijaan näkyy "Announced to …, not received yet". Kun yhtiö näyttää skannauksen, joka on vähintään yhtä uusi kuin JS Expressin uusin, Peek seuraa pakettia siellä, näyttää molemmat numerot ja säilyttää JS Expressin skannaukset. Siihen asti se pysyy JS Expressillä, jonka historia sisältää usein myös kuriirin skannaukset.

Kun sinulla on paketti auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein ja enintään 2 minuutin välein (5 minuutin välein, kun sen on avattava JS Expressin seuranta selaimessa) klo 6 paikallista aikaa alkaen päivänä, jona paketti lähtee jakeluun, kun JS Expressin oma seuranta vastaa; muuten tunnin välein. Seurantapalveluiden kautta tarkistus tapahtuu tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein toimituspäivänä samalla ehdolla. Kun toinen kuljetusyhtiö ottaa toimituksen hoitaakseen, Peek noudattaa toimittavan yhtiön tahtia. SpeedX:n numerolla Yhdysvaltoihin menevälle paketille Peek voi seurata sitä [SpeedX:ssä](carrier:speedx). Kahden päivän hiljaisuuden jälkeen (12 tuntia, kun paketti näyttää vielä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa jokaisesta skannauksesta, vain tärkeistä vaiheista (tulli, ongelmat, "Ready for pickup", jakelussa, toimitus ja palautus) tai "Delivery only". Peek ei voi ottaa yhteyttä JS Expressiin tai myyjään puolestasi.

## Kysymyksiä JS Expressin seurannasta

### Mikä on JS Express (急速国际)?

Kiinalainen logistiikkayhtiö rajat ylittäville verkkomyyjille, jota operoi 急创速供应链管理（苏州）有限公司. Se kertoo aloittaneensa Hongkongissa vuonna 2010 ja avanneensa Suzhoun tukikohtansa vuonna 2011.

### Missä voin seurata JS Express -pakettia?

Yllä olevassa kentässä tai JS Expressin englanninkielisellä "Express Query" -sivulla osoitteessa js-exp.com. Sen kiinankielinen sivu kysyy ensin kuvakoodia.

### Mitä 未获取到任何数据 tarkoittaa JS Expressin seurannassa?

"Tietoja ei löytynyt": JS Expressin seuranta ei tunne numeroa kirjoitusvirheen vuoksi tai siksi, ettei JS Express ole vielä vastaanottanut sitä. Tarkista numero myyjältä.

### Kuka toimittaa JS Express -paketit maassani?

Paikallinen kuriiri maassasi. JS Expressin historia näyttää Yhdysvalloissa USPS:n, GOFOn tai SpeedX:n, Kanadassa Straightshipin, Isossa-Britanniassa Yodelin, Saksassa DHL:n, iMilen tai J&T Expressin, Ranskassa Colissimon ja Espanjassa CTT Expressin sekä joillakin linjoilla FedExin. Muualla kysy myyjältä, mikä yhtiö toimittaa.

### Kehen otan yhteyttä kadonneesta JS Express -paketista?

Myyjään, jolta tilasit: myyjä varasi paketin JS Expressiltä ja tekee reklamaatiot. JS Expressin palvelupuhelin 400-0353-518 on kiinalainen numero.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – operoiva yhtiö
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Hongkong 2010, Suzhou 2011, rajat ylittävä verkkokauppa
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Suzhou 2011, sivuliikkeet, alustat
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – englanninkielinen seuranta, näytettävät tiedot, vastaukset
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – kuvakoodi
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – asiakkaan reklamaatiot, 30 päivää, toimittamattomat paketit
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 päivää JS Expressin vastaanotosta, reklamaatiot asiakkaan tililtä
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – lomake, palvelupuhelin
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – palvelupuhelin, QQ, WeChat, vanhemmat numerot ja osoitteet
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – palvelupuhelin kansainvälisiin kyselyihin, QQ, WeChat, toimistot
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – Saksan-linja: DPD ja muut, yli 98 % 8 arkipäivässä; Australian-linja: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – tullit maksettu (DDP), palautuksia ei tuoda Kiinaan eikä lähetetä uudelleen, toimitettu mutta ei saatu
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – maat, tullit maksettu (DDP), syrjäiset postinumeroalueet
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastwaysta tuli Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 tuotetyyppiä kohti 1. marraskuuta 2026 alkaen, maksaa myyjä tai toimitusyhtiö, voidaan siirtää ostajalle
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – lähettäjät tai vastaanottajat, 7 päivästä alkaen
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuodot, skannausten sanamuodot ja vaiheet, kellot (J&T Express Germanyn rivit ilmoitetulla aikavyöhyke-erolla 9. marraskuuta alkaen), USPS:n, GOFOn, SpeedX:n, Straightshipin, Yodelin, DHL:n, iMilen, J&T Express Germanyn, FedExin, Colissimon ja CTT Expressin skannaukset, nimettömän kuriirin keskus-, terminaali-, epäonnistuneen toimituksen, uudelleenohjauksen ja poikkeaman skannaukset, nimettömän USA-kumppanin keskusskannaukset, iMilen saksalaiset keskukset, selainvarajärjestelmä, tulli, kieltäytymiset ja palautukset, kuriirin numero, mitä Peek näyttää ja miten se luovuttaa paketin
:::
