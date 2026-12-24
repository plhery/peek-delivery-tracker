---
title: SEUR seuranta: numerot, tilat ja Pickup-pisteet
description: Seuraa SEUR-pakettia Espanjassa: miltä numero näyttää, mitä SEUR:n espanjankieliset tilat tarkoittavat, Pickup-pisteet, epäonnistuneet toimitukset ja tuki.
slug: seur-paketin-seuranta
published: 2026-11-29
updated: 2026-12-25
---

SEUR on espanjalainen paketti- ja pikakuljetusyhtiö, joka kuuluu myös DPD:tä hallinnoivaan Geopost-konserniin. Seuraa lähetystä ilman tiliä SEUR:n miSEUR-seurantasivulla osoitteessa seur.com, SEUR:n seurantalinkillä tai liittämällä numero yllä olevaan kenttään.

## SEUR-seurantanumero: miltä se näyttää ja mistä sen löytää

SEUR:n numerot ovat yleensä 14- tai 21-numeroisia, ja myös 7-numeroinen koodi toimii:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `19999999999980` | 14 numeroa |
| `739204815620374815264` | 21 numeroa |
| `7392048` | 7 numeroa |

Katso kaupan lähetysvahvistuksesta tai tilaussivultasi. Eikö numeroa ole lainkaan? Katso [miten löydät seurantanumerosi](guide:find-tracking-number).

Neljätoista numeroa sopii myös DPD:lle, BRT:lle ja muille, joten tarkista kaupan sähköpostista, mikä kuljetusyhtiö siinä mainitaan.

## Mitä SEUR:n seurantatilat tarkoittavat

SEUR:n seurantasivu toimii espanjaksi ja englanniksi. Alla olevat tilat ovat espanjankielisiä suuraakkosin kirjoitettuja tekstejä, sellaisina kuin SEUR ne kirjoittaa.

| SEUR:n tila | Mitä se tarkoittaa sinulle |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Lähettäjä on luonut lähetyksen. Paketti ei ole vielä SEUR:lla. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Nouto on tilattu: paketti ei ole vielä SEUR:lla. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Tilattua noutoa on muutettu. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kuriiri on vahvistanut noudon päivän reitille (*REPATIDOR* on SEUR:n kirjoitusasu). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kuriiri ei saanut noudettua sitä: lähettäjä oli kiinni tai poissa. Kyse ei ole epäonnistuneesta toimituksesta sinulle: Peek näyttää yhä "Label created". |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kuriiri on noutanut paketin: se on nyt SEUR:lla. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Lähettäjä on jättänyt sen SEUR Pickup -pisteeseen, josta SEUR noutaa sen. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR on vastaanottanut sen lähtöterminaalissaan ja se on matkalla. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Matkalla terminaaliin, joka jakaa paketit alueellasi. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | Alueesi jakeluterminaalissa, jakelukierros on vielä edessä: ei vielä jakelussa, joten Peek näyttää "In transit" (*EN ENVÍO* on SEUR:n kirjoitusasu). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Toimituspäivä on sovittu. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Viivästynyt: toimitus voi viivästyä suunnitellusta. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Jakelussa tänään. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Jakelussa, toisesta maasta tulevalle tai toiseen maahan menevälle paketille. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Epäonnistunut toimitus: ketään ei ollut paikalla tai paikka oli suljettu. Voit sopia uuden toimituksen. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Ei toimitettu: toimitusosoite on virheellinen. Peek näyttää "Delivery attempted". |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Ei toimitettu: osoite on virheellinen tai vanhentunut. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Ei toimitettu: pyydetty SEUR Pickup -piste ei voinut ottaa pakettia vastaan. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Noudettavissa SEUR Pickup -pisteestä. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Toimitettu. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Toimitettu naapurille. |

Viivästysviestissä ei kerrota syytä eikä kestoa. Tullin kautta kulkevissa paketeissa näkyy ennen toimitusta myös tullivaiheita, kuten saapuminen tulliin ja tullaus.

## SEUR-toimitus, Pickup-pisteet ja epäonnistuneet toimitukset

**Epäonnistunut toimitus.** Seuranta näyttää `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, ja voit sopia uuden toimituksen. Jos toimitus siirretään SEUR Pickup -pisteeseen, näet tekstin `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup -pisteet ja pakettiautomaatit.** SEUR:lla on tuhansia Pickup-myymälöitä ja pakettiautomaatteja; etsi lähin osoitteesta seur.com. Kun pakettisi on perillä siellä, seuranta näyttää `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, ja myymälästä noudon jälkeen `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Kun pyydetty Pickup-piste ei voinut ottaa pakettia vastaan, seuranta sanoo `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Jos pakettiautomaatti ei voinut ottaa sitä vastaan, `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` tarkoittaa, että sinun on valittava toinen piste.

## SEUR-paketti viivästynyt, kadonnut tai vaurioitunut

SEUR antaa saman vastauksen "ei löydy" liian uudelle lähetykselle, joka ei vielä näy järjestelmässä, kuin tuntemattomalle numerolle, joten anna uudelle lähetykselle hieman aikaa. Jos numeroa ei edelleenkään löydy, kysy lähettäjältä, onko paketti luovutettu eteenpäin. Odotettu päivä mennyt ohi? Katso [seuranta joka ei päivity](guide:tracking-not-updating).

Kuka toimii: jos ostit verkosta, aloita kaupasta. EU-sääntöjen mukaan myyjä vastaa tavaroidesi vahingoittumisesta siihen asti, kunnes vastaanotat ne.

Merkitty toimitetuksi, mutta ei ole sinulla? Jos seuranta sanoo `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, kysy ensin naapureiltasi; katso [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

## SEUR-asiakaspalvelu

SEUR:n asiakaspalveluun pääset miSEUR:n tukiosion kautta osoitteessa seur.com.

> Helmikuussa 2021 Espanjan kansallinen kyberturvallisuusinstituutti INCIBE varoitti SEUR:n nimissä lähetetyistä huijaustekstiviesteistä: linkki vei SEUR:n sivuston kopiolle, jossa pyydettiin pientä maksua korttitietojen varastamiseksi. Sen neuvo: älä avaa linkkiä, kirjoita SEUR:n osoite itse selaimeen paketin tarkistamiseksi ja ota mahdollisimman pian yhteyttä pankkiisi, jos olet syöttänyt korttitietosi. SEUR vahvisti 11. joulukuuta 2026, että joku oli päässyt luvatta käsiksi henkilötietoihin: asia voi koskea nimiä, postiosoitteita, puhelinnumeroita ja sähköpostiosoitteita ([SEUR:n tiedote, espanjaksi](https://www.seur.com/es/informacion-servicios/)). Rahaa tai tietoja pyytävä huijausviesti voi siksi näyttää tavallista uskottavammalta.

## SEUR-pakettien seuranta Peekillä

[Peek](/) kysyy 21-numeroisista numeroista suoraan SEUR:lta. 14-numeroisista numeroista se kysyy todennäköisimmiltä kuljetusyhtiöiltä samanaikaisesti, Espanjassa ja Portugalissa oleville lukijoille myös SEUR:lta. Näet "Checking tracking services…" ja sitten "SEUR has this parcel.", kun vain SEUR tuntee sen; muussa tapauksessa paina "Change" ja valitse SEUR. Tee samoin 7-numeroiselle numerolle: SEUR käyttää niitä uudelleen, joten Peek ei kysy sellaisesta SEUR:lta automaattisesti. Myös miSEUR- tai reaaliaikainen seurantalinkki, jossa on `tracking=`, toimii, eikä postinumeroa tarvita. 21-numeroinen tunnus, jonka 13.–15. numerot ovat `000` ja jonka viimeinen numero käy myös Australia Postin tarkistusnumeroksi, tulkitaan [Australia Postin](carrier:australia-post) numeroksi: valitse SEUR painikkeella "Change".

Peek näyttää tilan, historian ja painon. SEUR ei anna skannauksilleen sijaintia, joten kartalla ei näy mitään. SEUR:n skannausajoissa ei ole luotettavaa aikavyöhykettä, joten Peek lukee ne Madridin ajassa ja näyttää SEUR:n oman historian. Monipakettilähetyksiä seurataan vain muiden seurantapalveluiden kautta. Voit saada ilmoituksen, kun tila muuttuu.

SEUR:lle merkitty paketti näyttää ennen ensimmäistä skannausta "Waiting for SEUR". Jos SEUR ei tunne numeroa kahden päivän kuluttuakaan eikä mikään muu ole vastannut siitä, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata.

## Kysymyksiä SEUR-seurannasta

### Miksi SEUR-seuranta ei toimi?

Lähetys voi olla liian uusi: SEUR antaa saman vastauksen "ei löydy" tuoreelle lähetykselle kuin numerolle, jota se ei tunne. Jos tilanne jatkuu, kysy lähettäjältä, onko paketti luovutettu.

### Mitä SEUR:n viivästysviesti tarkoittaa?

SEUR on merkinnyt viivästyksen, ja toimitus voi tulla suunniteltua myöhemmin; syytä tai kestoa ei kerrota. Peek pitää paketin samassa vaiheessa kuin ennen viestiä. Odota seuraavaa skannausta ja ota yhteyttä SEUR:iin tai kauppaan, jos odotettu päivä menee ohi.

### Onko SEUR sama kuin DPD?

Ei aivan: SEUR on yksi Geopost-konsernin toimitusbrändeistä DPD:n rinnalla.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR yhtenä konsernin toimitusbrändeistä DPD:n rinnalla
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – pikakuljetukset Espanjassa, Pickup-myymälät ja pakettiautomaatit
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – myyjä vastaa vahingoista, kunnes vastaanotat tavarat
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (espanjaksi)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – helmikuun 2021 varoitus: huijaustekstiviesti, pieni maksu, korttitiedot, kirjoita osoite itse, ota yhteyttä pankkiin
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – haku ilman tiliä, seuranta espanjaksi ja englanniksi, numeromuodot, tilat ja vaiheet, vastaus "ei löydy", tukisivu, mitä Peek lukee
:::
