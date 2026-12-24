---
title: Speedaf Express -seuranta: numerot, tilat ja yhteystiedot
description: Seuraa Speedaf Express (速达非) -pakettia Kiinasta Nigeriaan, Keniaan, Ghanaan, Pakistaniin tai Arabiemiraatteihin: NG/KE/PK-numerot, pending Tax ja tuki.
slug: speedaf-paketin-seuranta
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, perustettu 2019 ZTO yhtenä alkuperäisistä osakkeenomistajista) lennättää verkkokauppapaketteja Kiinasta Afrikkaan, Lähi-itään, Pakistaniin ja osaan Eurooppaa sekä toimittaa ne omien kuriiriensa kautta (5–10 arkipäivän ohjeellinen aika eParcel-palvelussa). Seuraa maakoodillista rahtikirjaasi (`NG…`, `KE…`, `PK…`, `AE…`) isoilla kirjaimilla sivulla [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), Speedafin sovelluksessa tai yllä olevassa kentässä.

## Speedaf-seurantanumero: miltä se näyttää

Speedaf-numero alkaa kohdemaan maakoodilla: NG Nigeria, KE Kenia ja niin edelleen. Kaksi muotoa keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `NG482910573R` | Maakoodi, 9 numeroa ja kirjain, yleensä R, joskus E. |
| `KE482910573649` | Maakoodi ja 12 numeroa. |
| `PK482910573649T` | Sama muoto T-kirjaimella lopussa. |
| `LP48291057364918` | Ei Speedaf: AliExpressin [Cainiao](carrier:cainiao)-viite. |

Speedafin seuranta ottaa kerrallaan enintään 20 numeroa, yhden riviä kohden. Kirjoita ne isoilla kirjaimilla: pienet kirjaimet se tulkitsee tuntemattomiksi. Eikö numeroa ole lainkaan? Katso [miten seurantanumero löytyy](guide:find-tracking-number) tai [AliExpress-tilaukset](guide:aliexpress-orders).

## Mitä Speedafin seurantatilat tarkoittavat

Speedaf kirjoittaa skannauksensa englanniksi, muuten kiinaksi ja joskus oman maasi kielellä. Toimipisteet näkyvät hakasuluissa, kuten 【this】, rivin sisällä. Siinä järjestyksessä kuin Kiinasta tuleva paketti kohtaa ne:

| Speedaf ilmoittaa | Peek näyttää | Mitä se tarkoittaa sinulle |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Ennen tekstiä nimetty Speedafin varasto Kiinassa on vastaanottanut paketin. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Lajiteltu erään ja lähtenyt varastolta. |
| `clearance in progress` | In transit | Vienti-ilmoitus Kiinassa. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Lentoasemalle, rahtilennolle ja laskeutunut maahasi. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Siirretty lentoasemalta tulliin maassasi. |
| `pending Tax` | At customs | Tulli on maksettava ennen kuin tulli vapauttaa paketin (katso alla). |
| `Customs clearance tax paid` | At customs | Maksu on suoritettu; tullaus jatkuu. |
| `Customs Clearance Completed` | In transit | Tulli on vapauttanut sen. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | Speedafin varastolla tai jakelukeskuksessa maassasi. |
| `Received in` | In transit | Ensimmäinen Speedaf-toimipiste maassasi on vastaanottanut sen. Ei uusi nouto. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Matkalla Speedafin keskusten ja sinulle toimittavan toimipisteen välillä. |
| `scanned for delivery` | Out for delivery | Kuriirilla jakelussa. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Toimitus siirrettiin toiselle päivälle, joka mainitaan suluissa perässä. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Paketista kieltäydyttiin. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kuriiri palasi, koska tullimaksua ei ollut maksettu. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | Paketti on edellä mainitussa Speedaf-toimipisteessä. Nouda noutokoodillasi. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Toimitettu tai noudettu. Rivi voi kertoa noutopaikan. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Matkalla takaisin Speedafin varastoon. |
| `Warehouse received` | Returned to sender | Palautettu paketti on takaisin Speedafin varastossa. |

Pelkkä `In Transit` voi kätkeä pidätyksen: taustalla oleva Speedaf-koodi tarkoittaa inventointiin pysäytettyä pakettia. `Products not for personal use` ja `Clearance Exception` tarkoittavat, että tullilla on kysymys tai ongelma; `Long Time Tax No Paid,Email To Sender` tarkoittaa, että maksu on odottanut pitkään ja Speedaf kirjoittaa lähettäjälle. Kiinaksi tarkkaile merkintöjä `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") ja `包裹【已签收】` ("Delivered").

## Speedaf-toimitus: ovelle, noutopiste ja yritykset

Speedaf käyttää omia viimeisen kilometrin kuriireja, joilla on ovelta ovelle -toimitus ja postiennakko (COD). "Look for Service Site" -sivu näyttää toimipisteet kartalla.

Toimitussäännöt tulevat kunkin maan lähettäjälle kirjoitetuista ehdoista, ja ne vaihtelevat. Nigerian ja Arabiemiraattien ehdot koskevat Speedafin kotimaan toimituksia niissä:

- **Arabiemiraatit:** "Every shipment will have 3 free delivery attempts"; toimittamatta jäänyt paketti palaa lähettäjälle.
- **Kenia, Uganda ja Pakistan:** paketti palautuu lähettäjälle, jos se "cannot be delivered successfully upon a third attempt", tai jos kieltäydyt siitä tai maksuista. Kaikki kolme lisäävät, että Speedaf toimittaa osoitteeseen, "but not necessarily to the named receiver in person".
- **Nigeria ja Arabiemiraatit:** paketti katsotaan toimituskelvottomaksi, jos kieltäydyt siitä tai COD-summasta, jos osoite on väärä tai Speedafin alueen ulkopuolella, tai jos pyytämäsi toimituspäivä "exceeds Speedaf holding time". Kumpikaan ei ilmoita tuota säilytysaikaa.

Speedaf ei julkaise noutomääräaikaa toimipisteilleen. Menikö kuriiri ohi? Katso [epäonnistuneet toimitukset](guide:missed-delivery).

## Speedaf-tullimaksu: pending Tax

Jos tullimaksua on maksettavana, seuranta pysähtyy tilaan `pending Tax`. Etelä-Afrikkaan menevän paketin kohdalla Speedafin seurantasivu näyttää silloin rahtikirjanumeron vieressä linkin "I want to pay taxes", ja maksun jälkeen "Taxes paid".

Jos tekstiviesti tai sähköposti pyytää maksua, vertaa sitä ensin seurantaan osoitteessa speedaf.com: katso [toimitushuijausviestit](guide:delivery-scam-texts) ja [tulliin pysähtyneet paketit](guide:customs).

## Speedaf-paketti myöhässä, kadonnut tai toimitettu saamatta

**Jumissa.** Jos seuranta ei ole liikkunut päiviin, katso [paketin seuranta Kiinasta](guide:tracking-from-china) ja [seuranta ei päivity](guide:tracking-not-updating).

**Kuka voi tehdä korvausvaatimuksen.** Speedafin Kenian, Ugandan ja Pakistanin ehdoissa todetaan "The claim is only between the shipper and SPEEDAF"; Nigerian ja Arabiemiraattien ehdoissa "Claims will only be settled with the Shipper." Verkkokauppatilauksessa lähettäjä on kauppa, joten pyydä kaupalta tai markkinapaikalta hyvitystä tai uutta pakettia.

**Ilmoita kaupalle nopeasti.** Speedafin ehdoissa on lyhyet määräajat:

- **Vahinko:** kirjallisesti 7 kalenteripäivän kuluessa toimituksesta Keniassa ja Ugandassa, 72 tunnin kuluessa Nigeriassa ja Arabiemiraateissa, 48 tunnin kuluessa Saudi-Arabiassa.
- **Toimitettu, mutta ei vastaanotettu:** kiistetty toimitustodiste 5 kalenteripäivän kuluessa Nigeriassa ja Arabiemiraateissa, 5 arkipäivän kuluessa Pakistanissa.
- **Kadonnut:** Nigeriassa ja Arabiemiraateissa seurantavalitus 14 kalenteripäivän kuluessa noudosta. Jos skannausta ei ole yli 24 tuntiin, Speedaf etsii pakettia 7 arkipäivää ja toteaa sen sitten kadonneeksi, ellei sitä löydy.

Speedafin seurantasivu kertoo, kuka kuittasi paketin: tarkista se ensin. Lisää oppaissa [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received) ja [kadonneet paketit](guide:lost-parcel).

## Speedafin yhteystiedot ja asiakaspalvelu

28. lokakuuta 2026 luetun mukaan (Egypti ja Marokko 8. marraskuuta, Nigeria ja Kiina 14. marraskuuta 2026) jokainen Speedafin maasivusto listaa omat yhteystietonsa sivun alareunassa (Irlanti ja Sambia avautuvat maavalitsimesta: valitse maa, sitten English):

| Maa | Puhelin | Sähköposti | Aukioloajat |
| --- | --- | --- | --- |
| Nigeria | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (myös WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | Ma–pe 8:00–17:00, la 8:00–14:00 |
| Ghana | +233 30 824 9100 | gh.info@speedaf.com | Ma–la 8:30–17:30 |
| Kenia | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | Ma–pe 8:00–18:00, la 8:00–14:00 |
| Uganda | +256 709 198 795 | ug.info@speedaf.com | Ma–pe 9:00–17:00, la 9:00–14:00 |
| Sambia | +260 971269390 | zm.info@speedaf.com | Ma–pe 7:45–17:15, la 8:00–13:00 |
| Etelä-Afrikka | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | ei ilmoitettu |
| Pakistan | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | Ma–su 9:00–18:00 |
| Arabiemiraatit | +971 800 178 | ae.info@speedaf.com | Ma–la 9:00–18:00 |
| Saudi-Arabia | ei ilmoitettu | sa.info@speedaf.com | ei ilmoitettu |
| Irlanti | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | Ma–pe 8:30–17:30 |
| Egypti | +20 15818, +20 1050383370 | eg.info@speedaf.com | La–to 9:00–18:00 |
| Marokko | +212 522 100 888 | ma.info@speedaf.com | Ma–pe 9:00–18:00 |
| Kiina | +86 400 888 0975 | info@speedaf.com | Ma–pe 9:30–18:30 |

Speedafin Help Center lisää tukilinjan listan muille maille: Kazakstan +7 778 371 9358, Mauritius 4687316, Malediivit +960 7678788, Sveitsi +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, ma–pe 8:00–18:30), Serbia +41 798559737, Montenegro +382 60021040, Albania +355 45620111. Jokaisella sivustolla on myös "Customer Support" -lomake.

## Speedaf-paketin seuranta Peekillä

[Peek](/) tunnistaa Speedaf-numeron sen muodosta, kun se alkaa kirjaimilla NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV tai TR, minkä jälkeen tulee 9 numeroa ja R tai E, tai kun jonkin näistä koodeista tai CV:n tai IE:n jälkeen tulee 12 numeroa ja T. Kun 12 numeron perässä ei ole T:tä, muoto ei riitä yksinään: Peek kysyy Speedafilta, jolloin näet "Checking tracking services…", ja sitten "Speedaf has this parcel.", jos Speedaf tuntee numeron. Peek ei tunne numeromuotoa Sveitsille, Albanialle, Montenegrolle tai Serbialle: niille ja kaikille muotoihin sopimattomille numeroille valitse "Speedaf" toiminnolla "Change". Speedaf.com-seurantalinkki, jossa on `tradeNo=`, luetaan Speedafiksi riippumatta sen sisältämästä numerosta. Peek lähettää numeron isoilla kirjaimilla, joten pienet kirjaimet kelpaavat.

Peek lukee Speedafin oman seurannan: tilan, historian, kohdemaan ja toimitusajan. Jokaisessa skannauksessa on sen toimipisteen kello, Kiinan aika varastoilla ja sitten oman maasi aika, ja Peek näyttää sen laitteesi aikavyöhykkeessä; peektracker.com-sivustolla sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja aikavyöhykkeen nimeen. Speedaf mainitsee toimipisteensä vain tekstirivien sisällä, joten karttaa ei ole; arvioitua toimituspäivää Peek ei yleensä näytä: kun Speedaf siirtää toimituksen toiselle päivälle, uusi päivä lukee kyseisen skannauksen rivillä. Jos Speedaf tuntee numeron mutta ei näytä skannauksia, kuten eräillä vanhemmilla paketeilla, Peek näyttää "Waiting for Speedaf" ja jatkaa tarkistamista; jos 12-numeroista numeroa ei ole merkitty Speedafille, paketin sivu kysyy "Do you know who delivers it?", kunnes jokin kuljetusyhtiö tuntee numeron. Jos Speedaf ei kahden päivän kuluttua vieläkään tunne Speedafille merkityn paketin numeroa eikä mikään muu ole vastannut sille, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata.

Paketin kuitanneen henkilön nimi säilyy sinulle toimitusskannauksessa; jaettu linkki piilottaa sen ja näyttää kyseisen skannauksen muodossa `Delivered`. Peek jättää pois myös toimitustodisteen, tullin maksulinkin ja laatikoiden määrän ja seuraa vain lisäämääsi numeroa, ei rahtikirjan muita laatikoita. Speedaf toimittaa itse, joten toista kuljetusyhtiötä ei ole.

Kun pidät paketin auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa jopa 10 minuutin välein ja jopa 2 minuutin välein klo 6:00 paikallista aikaa alkaen päivänä, jona Speedaf skannaa paketin jakeluun, kun Speedafin oma seuranta vastaa (pelkkien seurantapalvelujen kautta tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja samana päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa jokaisesta skannauksesta, vain tärkeistä vaiheista tai asetuksella "Delivery only". Se ei voi maksaa tullia, muuttaa toimitusaikaa tai ottaa puolestasi yhteyttä Speedafiin tai kauppaan.

## Kysymyksiä Speedafin seurannasta

### Onko Speedaf Express luotettava?

Kyllä. Speedaf on vuonna 2019 perustettu logistiikkayhtiö, jonka alkuperäisiin osakkeenomistajiin kuuluu ZTO; sillä on oma seuranta osoitteessa speedaf.com ja omat viimeisen kilometrin kuriirit Afrikassa, Lähi-idässä, Pakistanissa ja valituilla Euroopan markkinoilla.

### Mihin maihin Speedaf toimittaa ja kauanko se kestää?

Speedaf listaa Kiinan lisäksi Egyptin, Etelä-Afrikan, Marokon, Arabiemiraatit, Ghanan, Nigerian, Kenian, Ugandan, Saudi-Arabian, Pakistanin, Kazakstanin, Mauritiuksen, Malediivit, Sveitsin, Montenegron, Albanian, Irlannin, Serbian ja Sambian. Sen eParcel-palvelu ilmoittaa 5–10 arkipäivän ohjeellisen kuljetusajan Kiinasta (ei taattu).

### Mitä "pending Tax" tarkoittaa Speedafin seurannassa?

Tulli tai vero on maksettava ennen kuin maasi tulli vapauttaa paketin (Etelä-Afrikalle speedaf.com lisää linkin "I want to pay taxes"). Maksun jälkeen seuraavat `Customs clearance tax paid` ja `Customs Clearance Completed`.

### Kuinka monta toimitusyritystä Speedaf tekee?

Arabiemiraateissa Speedafin ehdot lupaavat 3 maksutonta toimitusyritystä, ja Keniassa, Ugandassa ja Pakistanissa paketti palautuu lähettäjälle, jos kolmas yritys epäonnistuu tai kieltäydyt toimituksesta tai maksuista.

### Miten otan yhteyttä Speedafin asiakaspalveluun Nigeriassa, Keniassa, Ghanassa, Pakistanissa tai Arabiemiraateissa?

Käytä yllä olevan taulukon oman maasi paikallista tukilinjaa tai sähköpostia — esim. Nigeria `+234 800 070 7070`, Kenia `+254 741 000 666`, Ghana `+233 30 824 9100`, Pakistan `+92 311 118 7654` tai Arabiemiraatit `+971 800 178`. Korvausvaatimukset käsitellään vain lähettäjän kanssa, joten ota myös nopeasti yhteyttä kauppaan.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – perustettu 2019, ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – maat; Irlannin ja Sambian yhteystiedot (valitse maa, sitten English); Kiinan yhteystiedot (luettu 14. marraskuuta 2026)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – paketit Kiinasta verkkomyyjille, 5-10 arkipäivää
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – omat viimeisen kilometrin kuriirit, COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, ovelta ovelle
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – kuljetusaika; seuranta sivustolla tai asiakassovelluksessa, tukilinjat maittain (luettu 14. marraskuuta 2026)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – jopa 20 numeroa; tullilinkki Etelä-Afrikalle
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – toimipistekartta
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – yhteydenottolomake
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – puhelimet, sähköpostit, aukioloajat, WhatsApp (luettu 14. marraskuuta 2026)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – puhelin, sähköposti, aukioloajat
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – puhelimet, sähköposti, aukioloajat, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – puhelin, sähköposti, aukioloajat
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – puhelimet, sähköposti, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – puhelin, sähköposti, aukioloajat, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – puhelin, sähköposti, aukioloajat
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – sähköposti
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – puhelimet, sähköposti, aukioloajat (luettu 8. marraskuuta 2026)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – puhelin, sähköposti, aukioloajat (luettu 8. marraskuuta 2026)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – yritykset, kieltäytyminen, vastaanottaja, korvausvaatimukset, toimitusajat
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – sama Ugandalle
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – yritykset, vastaanottaja, korvausvaatimukset, kiistetty toimitus
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – kotimaan toimitus: yritykset, toimituskelvottomat paketit, vaatimusajat, vaatimukset lähettäjän kanssa
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – kotimaan toimitus: toimituskelvottomat paketit, vaatimusajat, vaatimukset lähettäjän kanssa
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – vahinko 48 tunnin sisällä
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – verkosto, numeromuodot (RE, RW ja TR tarkistettu 8. marraskuuta 2026), skannausten sanamuodot ja merkitykset, mitä Speedafin sivu ja Peek näyttävät
:::
