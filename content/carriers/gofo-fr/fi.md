---
title: GOFO France -seuranta: GFFR-numerot, tilat ja apu
description: Seuraa GOFO-pakettia Ranskassa: miltä GFFR- ja CIFR-numerot näyttävät, mitä GOFO:n ranskankieliset tilat tarkoittavat ja keneen ottaa yhteyttä ongelmissa.
slug: gofo-france-paketin-seuranta
published: 2026-10-11
updated: 2026-11-20
---

GOFO France on useissa maissa toimivan pakettikuljetusyhtiö GOFO:n ranskalainen verkosto, ja se toimittaa paketteja Ranskan sisällä. Peekin kuljetusyhtiöluettelo tuntee sen myös nimellä CIRRO Parcel France. Sen seurantanumerot alkavat merkeillä `GFFR` tai `CIFR`: seuraa numeroa GOFO:n ranskalaisella seurantasivulla, osoitteessa gofo.com tai liitä se yllä olevaan kenttään. Eikö numeroa vielä ole? Katso [mistä löydät seurantanumeron](guide:find-tracking-number).

## GOFO-seurantanumero: miltä se näyttää

Nämä muodot Peek liittää GOFO Franceen, isoilla tai pienillä kirjaimilla:

| Muoto | Keksitty esimerkki |
| --- | --- |
| GFFR ja 13 numeroa | `GFFR1234567890123` |
| GFFR ja 14 numeroa | `GFFR48291736058418` |
| CIFR ja 13 numeroa | `CIFR1234567890123` |
| CIFR ja 14 numeroa | `CIFR12345678901234` |

Kaupan oma viite voi korvata numeron: `PK` ja 20 numeroa, joskus yhdysviivoilla kirjoitettuna, kuten `PK-1234567890123456789-0` (keksitty). GOFO Francen seuranta vastaa myös näihin viitteisiin, ja GOFO säilyttää ne oman `GFFR`- tai `CIFR`-rahtikirjansa rinnalla.

GOFO:n muut verkostot noudattavat samaa kaavaa omalla maakoodillaan `GF`- tai `CI`-alkujen perässä. `GFIT`- tai `CIIT`-numerot kuuluvat yhtiölle [GOFO Italy](carrier:gofo-it), `GFNL` tai `CINL` yhtiölle GOFO Netherlands ja `GFES` tai `CIES` yhtiölle GOFO Spain. `GFUS` ja 14 numeroa, `GF` ja vain 13 numeroa tai `CR` ja 12 numeroa kuuluvat Yhdysvaltojen erilliseen verkostoon [GOFO Express](carrier:gofo), ja `GFCA` ja 14 numeroa kuuluvat yhtiölle [GOFO Canada](carrier:gofo-ca). Mikään näistä ei ole GOFO Francen numero. Lisää muotojen erottamisesta: [seurantanumeroiden muodot](guide:tracking-number-formats).

## GOFO-seurantatilat: mitä ranskankieliset tekstit tarkoittavat

Peek lukee GOFO:n ranskankielistä seurantaa, joten skannaukset näkyvät GOFO:n ranskankielisinä teksteinä kielestäsi riippumatta. Yleisimmät tilat siinä järjestyksessä kuin paketti kohtaa ne:

| GOFO näyttää | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Kauppa valmistelee pakettia; GOFO ei ole vielä saanut sitä. |
| `Expédition en transit vers GOFO` | Matkalla GOFO:lle, joka ei ole vielä vastaanottanut sitä. |
| `Arrivé au site de prise en charge` | GOFO:n vastaanottopisteessä: GOFO:n ensimmäinen oma skannaus siitä. |
| `Votre colis a été pris en charge au centre de tri` | Skannattu sisään GOFO:n lajittelukeskuksessa. |
| `Colis en cours d'acheminement` | Matkalla GOFO:n toimipisteiden välillä. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | Alueesi GOFO-aluetoimipisteessä, joka jakaa sen. |
| `Le chauffeur est en route pour la livraison` | Jakelussa kuljettajan mukana. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Ei toimitettu: ketään ei ollut kotona. |
| `Livré` | Toimitettu. |

Kaksi ensimmäistä riviä johtavat usein harhaan: ennen kuin `Arrivé au site de prise en charge` tai lajittelukeskuksen skannaus ilmestyy, paketti ei ole GOFO:lla ja Peek näyttää sille tilan "Label created". Toimitus näkyy kaikilla kielillä pelkästään muodossa `Livré`: GOFO:n omalla toimitusrivillä voi olla lisätietoja, myös vastaanottajasta, jotka Peek jättää pois.

GOFO:n seuranta ryhmittelee paketit myös laajoihin luokkiin. `Alerte` on GOFO:n merkitsemä ongelma, jonka Peek näyttää tilana "Needs attention"; pelkästään se ei tarkoita, että toimitusta olisi yritetty. `Retourné` on lähettäjälle palaava paketti, joka näkyy tilana "Returned to sender".

## GOFO-paketti myöhässä, jäänyt väliin, kadonnut tai vahingoittunut

**Kuinka kauan kestää?** GOFO:n mukaan paketti toimitetaan tavallisesti kolmesta viiteen arkipäivässä Ranskaan saapumisen jälkeen ja yhdestä kahteen arkipäivässä sen jälkeen, kun seurannassa lukee "En cours de livraison" (GOFO:n ilmaisu, ei Peekin tila); tarkkaa toimitusaikaa GOFO ei pysty antamaan. EU:n ulkopuolelta tuleva paketti on ensin tullattava: ennen kuin se on kirjattu GOFO:n varastoon, seuranta ei välttämättä liiku. Tulleista, arvonlisäverosta ja 1. marraskuuta 2026 alkaen perittävästä 2 € käsittelymaksusta tuotetyyppiä kohti katso [tulliin jääneet paketit](guide:customs).

**Ei liiku.** Peek kysyy GOFO:lta edelleen. Jos kuluu neljä päivää ilman uutta skannausta ennen kuin paketti on jakelussa, Peekin pakettisivu kertoo siitä ja linkittää GOFO Francen tukisivulle ("Get help from GOFO France"). Jos näkyvissä on vain `Votre colis est en cours de préparation par l'expéditeur` tai `Expédition en transit vers GOFO`, sivu näyttää seuraavasta päivästä alkaen sen sijaan "The sender hasn’t handed it to GOFO France yet." GOFO pyytää ottamaan yhteyttä, jos Ranskassa tai EU:ssa ei tapahdu muutosta yli viiteen arkipäivään. Katso myös [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Väliin jäänyt toimitus.** Rivin `Échec de la livraison, motif : Le destinataire n'est pas chez lui` jälkeen Peek näyttää "Delivery attempted"; epäonnistunut yritys muulla syyllä tekstin `motif :` jälkeen näkyy tilana "Needs attention". GOFO tekee enintään kolme toimitusyritystä; jos ne epäonnistuvat, se säilyttää pakettia varastollaan 14 päivää: ota yhteyttä tuona aikana uuden toimituksen sopimiseksi, tai paketti palautuu lähettäjälle. GOFO ei tarjoa noutopistettä, toimituspäivän vaihtoa eikä palautusta pyynnöstä: jos et enää halua pakettia, hoida palautus kaupan kautta. Kun et ole kotona, kuljettaja voi myös jättää paketin postilaatikkoosi tai naapurille: ilmoita GOFO:lle etukäteen, jos et halua sitä. Osoitteen muuttamiseksi käytä osoitteesta cs@fr.gofo.com lähetettyä lomaketta ennen kuin paketti luovutetaan kuljettajalle; jos et saanut sitä tai linkki on vanhentunut, ota nopeasti yhteyttä GOFO:oon. Katso oppaasta [väliin jäänyt toimitus](guide:missed-delivery), mitä kannattaa tarkistaa.

**Myöhässä.** EU:n kuluttajasääntöjen mukaan kaupan on toimitettava tilaus 30 päivän kuluessa, ellette ole sopineet muusta ajasta. Jos näin ei tapahdu, anna sille kohtuullinen lisäaika; jos sekin umpeutuu, voit perua tilauksen ja saada rahasi takaisin.

**Merkitty `Livré`, mutta ei löydy.** Katso ensin toimitustodistus GOFO:n seurantasivulta: siinä kerrotaan, minne paketti jätettiin, joskus valokuvan kera (Peek ei näytä sitä). Tarkista postilaatikkosi, kysy naapureilta tai talon kiinteistönhoitajalta ja ilmoita asiasta nopeasti GOFO:lle; kuvat talosi tai rakennuksesi ulkopuolesta ja sisäänkäynnistä voivat nopeuttaa selvitystä, mutta eivät ole pakollisia. Kauppa on vastuussa tilauksesi toimittamisesta: kaupan tehtävä on ottaa yhteyttä kuljetusyhtiöön ja todistaa toimitus, ja ellei se pysty siihen, lähettää tuote uudelleen tai hyvittää rahat. Lisää sivulla [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

**Vahingoittunut.** Kauppa vastaa kaikista vaurioista lähetyksestä siihen saakka, kun vastaanotat paketin, vaikka vahinko olisi tapahtunut kuljetuksen aikana. Tarkista paketti kuljettajan nähden aina kun mahdollista. Lisää sivulla [vahingoittuneet paketit](guide:damaged-parcel).

## GOFO Francen asiakaspalvelu

GOFO Francen tukisivu on sen ranskalaisella sivustolla osoitteessa gofo.com, ja Peek linkittää siihen tekstillä "Get help from GOFO France", kun paketti on jo GOFO:lla ja neljä päivää kuluu ilman uutta skannausta ennen kuin se on jakelussa. 10. marraskuuta 2026 sivu antoi vastaanottajille seuraavat yhteystiedot:

- **Puhelin:** +33 9 70 70 90 65, maanantaista perjantaihin klo 9.00–18.00, pyhäpäiviä lukuun ottamatta;
- **Sähköposti:** cs@fr.gofo.com.

Ota yhteyttä GOFO:oon itse toimituksesta: toimitustodistuksesta, uudesta yrityksestä ja osoitteesta. Myöhässä olevassa, kadonneessa tai vahingoittuneessa tilauksessa aloita lähettäneestä kaupasta, koska kauppa vastaa toimituksesta. Pidä `GFFR`- tai `CIFR`-numerosi ja tilausnumerosi käsillä.

## GOFO France -paketin seuranta Peekillä

[Peek](/) tunnistaa `GFFR`- ja `CIFR`-numerot sellaisenaan. Voit myös liittää linkin GOFO:n ranskalaiselta seurantasivulta (osoitteesta gofo.com tai gofoexpress.fr, jossa on `id=` ja numero). Myös `PK`-viite toimii: Peek kysyy siitä GOFO Francelta ja nimeää kuljetusyhtiön heti, kun GOFO tuntee numeron.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek lukee GOFO:n ranskankielistä seurantaa enintään 10 minuutin välein ja enintään 2 minuutin välein klo 6.00 paikallista aikaa alkaen sinä päivänä, jona GOFO skannaa paketin jakeluun, kun GOFO:n oma seuranta vastaa (pelkkien seurantapalvelujen kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se näyttää tilan, historian GOFO:n kullekin skannaukselle ilmoittamine paikkoineen, toimitusajan ja kyseiset paikat kartalla, ja voi ilmoittaa sinulle jokaisesta skannauksesta, vain tärkeistä vaiheista tai vain toimituspäivänä. Jos GOFO antaa vain terminaalin koodin tai maan, skannaus ei näytä paikkaa. GOFO antaa kunkin skannauksen paikallisen ajan, ja Peek muuntaa sen sinun aikavyöhykkeellesi; osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historian alla oleva viimeinen rivi nimeää sen ("Times are in your time zone: …"). Ennen kuin GOFO listaa ensimmäisen skannauksen, Peek näyttää "Waiting for GOFO France" ja jatkaa kysymistä sen sijaan, että kutsuisi numeroa heti tuntemattomaksi. Jos GOFO ei vieläkään tunne numeroa kahden päivän kuluttua eikä mikään muu ole vastannut siitä, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata. Jos GOFO listaa lähetyksen mutta ei ole vielä skannannut sitä, se tuntee numeron: Peek jatkaa tarkistamista ja näyttää "Waiting for GOFO France" ilman pyyntöä tarkistaa numeroa. Peek näyttää GOFO:n arvioidun toimituspäivän, kunnes paketti on jakelussa, toimitettu, palautettu tai noutopisteessä; se ei näytä painoa ja jättää pois toimituskuvat sekä GOFO:n ilmoitukset. Se ei voi ottaa yhteyttä GOFO:oon tai kauppaan puolestasi.

## Kysymyksiä GOFO-seurannasta

### Mitä "Expédition en transit vers GOFO" tarkoittaa?

Paketti on matkalla GOFO:lle, joka ei ole vielä vastaanottanut sitä. Seuraavaksi tulee GOFO:n ensimmäinen oma skannaus: `Arrivé au site de prise en charge` tai `Votre colis a été pris en charge au centre de tri`. Siihen saakka Peek näyttää paketin tilassa "Label created".

### Onko GOFO luotettava?

Kyllä. GOFO FRANCE on ranskalainen SAS-yhtiö, joka on merkitty INSEE:n Sirene-rekisteriin tunnuksella Siren 978 559 839, toiminut toukokuusta 2023 alkaen ja jonka pääkonttori on Marly-la-Villessä (Val-d'Oise).

### Onko GOFO sama kuin CIRRO Parcel?

Ranskassa seurannan kannalta kyllä: Peekin kuljetusyhtiöluettelo antaa GOFO Francelle toiseksi nimeksi CIRRO Parcel France. Pelkän sanan "Cirro" näyttävä seuranta voi tarkoittaa GOFO:n Ranskan, Italian tai Alankomaiden verkostoa tai Cirron omaa rajat ylittävää linjaa, joka luovuttaa paketit kansallisille posteille niiden numeroilla.

### Mitä voin tehdä, jos GOFO-pakettini on kadonnut?

Ota yhteyttä kauppaan. EU:n sääntöjen mukaan se vastaa toimituksesta, kunnes paketti saavuttaa sinut, joten ellei se pysty todistamaan toimitusta, sen on lähetettävä tuote uudelleen tai hyvitettävä rahasi. Lisää sivulla [kadonneet paketit](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – puhelin, sähköposti, aukioloajat; UKK (ranskaksi): toimitusajat, "En cours de livraison", ei tarkkaa kellonaikaa, tullaus, seuranta ei liiku, yritykset, varasto, postilaatikko tai naapuri, ei noutopistettä, päivän vaihto tai palautus, osoitelomake ja vanhentunut linkki, toimitustodistus, kuvat selvitykseen
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € käsittelymaksu 1. marraskuuta 2026 alkaen
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, toiminut 26. toukokuuta 2023 alkaen, pääkonttori Marly-la-Villessä
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – toimitus 30 päivän kuluessa, lisäaika, vahingot vastaanottoon asti
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – kauppa todistaa toimituksen, paketin tarkistaminen toimituksen yhteydessä
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuodot, PK-viitteet, linkit, ranskankieliset skannaustekstit ja luokat, CIRRO Parcel France, mitä Peek näyttää ja jättää pois
:::
