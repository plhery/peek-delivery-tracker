---
title: BRT-paketin seuranta: numerot, tilat ja noutopisteet
description: Seuraa BRT-pakettia Italiassa tai Italiasta: mistä BRTcode tai lähetysnumero löytyy, englanninkieliset tilat, epäonnistuneet toimitukset ja yhteystiedot.
slug: brt-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

BRT on italialainen pikakuljetusyhtiö, joka kuuluu DPD:n tavoin Geopost-konserniin. Seuraa pakettia BRT:n tekstiviestin tai sähköpostin linkistä, kohdasta "Where is my shipment?" osoitteessa [brt.it](https://www.brt.it/en/) tai liittämällä numero yllä olevaan kenttään. BRT lähettää kyseisen numeron, BRTcoden, ottaessaan paketin kuljetettavaksi, jos lähettäjä antoi yhteystietosi.

## BRT-seurantanumero ja mistä sen löytää

BRTcode löytyy BRT:n tekstiviesteistä ja sähköposteista, rahtikirjasta sekä paperisesta ilmoituksesta, joka jätetään epäonnistuneen toimitusyrityksen jälkeen. Eikö viestiä ole tullut? Katso [mistä muualta seurantanumeron löytää](guide:find-tracking-number) (englanniksi).

BRT:n omat sivut ovat eri mieltä pituudesta, joten katso muotoa:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `012345678912` | 12 numeroa: rahtikirjan lähetysnumero. |
| `01234567891234` | 14 numeroa: BRTcode tai lähetysnumero. |
| `012345678912345` | 15 numeroa: pakettitunnus, jonka lähettäjä kiinnittää pakettiin. |
| 19 numeroa | BRTcode BRT:n seurantalomakkeen mukaan. |

BRT:n 3-numeroinen turvakoodi, jolla muutetaan toimitusta, ei ole seurantanumero.

Eikö sivustolla brt.it löydy mitään? Numero voi olla kirjoitettu väärin tai ei ole vielä BRT:n verkostossa. BRT:n [Advanced Search](https://vas.brt.it/vas/sped_numspe_par.htm) kattaa 12 kuukautta tai pakettitunnuksilla 2 kuukautta.

Neljätoista numeroa sopii myös DPD:lle Saksassa, Sveitsissä ja Isossa-Britanniassa, ja kaksitoista Mondial Relaylle, [Colis Privélle](carrier:colis-prive) sekä muille, joten tarkista, minkä kuljetusyhtiön kaupan sähköposti tai tekstiviesti mainitsee. Lisää sivulla [seurantanumeroiden muodot](guide:tracking-number-formats) (englanniksi).

## Mitä BRT:n seurantatilat tarkoittavat

BRT:n seuranta osoitteessa vas.brt.it avautuu italiaksi, ja siitä voi vaihtaa englantiin; alla ovat sen englanninkieliset sanamuodot. Otsikot pysyvät italiaksi: Data (päivä), Ora (aika), Filiale (toimipiste, jolta kysyä), Evento (tapahtuma). myBRT, jonne brt.it:n kenttä johtaa, voi muotoilla ne eri tavoin.

| BRT:n tila | Mitä se tarkoittaa sinulle |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT:llä on lähettäjän tiedot, ei vielä itse pakettia: ["label created" -tila](guide:tracking-statuses) (englanniksi). |
| `COLLECTED` | BRT on noutanut sen lähettäjältä. |
| `DEPARTED` | Lähtenyt BRT:n toimipisteestä tai keskuksesta. |
| `ARRIVED AT DEPOT` | Saapunut Filiale-sarakkeessa mainittuun toimipisteeseen. |
| `FOR DELIVERY` | Kuriirin mukana jakelussa. |
| `NOTICE OF ATTEMPTED DELIVERY` | Ei toimitettu: ketään ei ollut paikalla, joten kuriiri jätti ilmoituksen. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Ei toimitettu: vastaanottajaa tai osoitetta ei löytynyt. |
| `TURMOIL` | Julkinen mielenosoitus viivästyttää sitä toistaiseksi. |
| `PATRONAL HOLIDAY` | Kohdepaikkakunnan suojeluspyhimyksen juhlapäivä pysäyttää sen päiväksi, ennen kuin se ehtii jakelutoimipisteeseen. Toimitusta ei yritetä. |
| `DELIVERED` | Toimitettu. |
| `ARRIVED AT BRT-fermopoint` | Odottaa sinua BRT-fermopoint-noutopisteessä. |
| `COLLECTED AT BRT-fermopoint` | Noudettu fermopoint-pisteestä. |
| `ARRIVED AT BRT LOCKER` | Odottaa BRT-pakettiautomaatissa. |
| `COLLECTED AT BRT LOCKER` | Noudettu automaatista. |
| `To collect at the parcel shop` | Ulkomailla: paketin toimittava kuljetusyhtiö on jättänyt sen omaan noutopisteeseensä. |
| `RETURNED TO SENDER` | Matkalla takaisin lähettäjälle. |

Pelkkä `COLLECTED` tarkoittaa BRT:n noutoa lähettäjältä, ei sinun noutoasi. Tilassa `UNKNOWN/INCOMPLETE CONSIGNEE` vastaanottaja olet sinä; BRT mainitsee tuntemattoman vastaanottajan tai puutteellisen osoitteen yhtenä säilytykseen jäämisen syynä (alla). `DELIVERED` tilan `RETURNED TO SENDER` jälkeen tarkoittaa, että paketti on palannut lähettäjälle.

## BRT-pakettia ei toimitettu: yritykset, fermopoint-pisteet ja automaatit

Jos et ole paikalla, BRT jättää ilmoituksen sähköpostitse, tekstiviestillä tai paperilla, ja uusi yritys tehdään yleensä seuraavana työpäivänä. BRT:n palvelusitoumus lisää toisen yrityksen ja, jos sekin epäonnistuu, toimipisteen soiton.

BRT:n viestissä olevan linkin kautta, myBRT-sovelluksessa tai sivustolla mybrt.it BRTcodella ja postinumerolla tai PIN-koodilla voit mahdollisesti valita toisen päivän tai aikaikkunan, BRT-fermopointin tai toimipisteen, vapauttaa säilytyksessä olevan paketin tai muuttaa osoitetta, jos lähettäjä sallii sen.

**Säilytyksessä ("in giacenza").** Syitä ovat poissa oleva tai tuntematon vastaanottaja, väärä tai puutteellinen osoite sekä vastaanotosta kieltäytyminen; seurantatiedoista näkyy syy. Vapauta paketti BRT:n viestistä tai seurannasta. BRT pyytää lähettäjältä ohjeita; ilman kirjallisia ohjeita sen palvelusitoumus sanoo paketin palautuvan 10 päivän kuluttua siitä, kun lähettäjälle ilmoitettiin, ellei kaupan sopimus määrää muuta aikaa. Kun lähettäjä on antanut ohjeet, seurantatiedoissa näkyy, peritäänkö säilytyskuluja lähettäjältä vai sinulta; BRT ei julkaise summaa.

**Toimipisteestä** voit noutaa sen itse tai lähettää toisen henkilön, jolla on oma henkilöllisyystodistus, kopio sinun henkilöllisyystodistuksestasi ja BRT:n valtakirjalomake.

**BRT-fermopoint**-liikkeet (lehtikioskit, tupakkakaupat, paperikaupat ja muut, osa auki viikonloppuisin) lähettävät sinulle viestin paketin saavuttua ja säilyttävät sitä 10 päivää.

**BRT-pakettiautomaatit** (kaupoissa, ostoskeskuksissa ja huoltoasemilla; ulkoautomaatit auki 24 tuntia) ottavat enintään 20 kg:n yksittäisiä paketteja: skannaa QR-koodi BRT:n viestistä tai syötä 8-numeroinen PIN-koodi. Viallisesta näytöstä tai tyhjästä lokerosta ilmoitetaan BRT:n noutosähköpostin alaosan lomakkeella.

## BRT-paketti myöhässä, kadonnut tai vahingoittunut

BRT kutsuu toimitusaikojaan ohjeellisiksi. Jos seuranta ei liiku, kysy kaupalta, jolla on sopimus BRT:n kanssa, tai seurannassa mainitulta toimipisteeltä, tai valitse "The delivery is delayed" BRT:n [Support](https://services.brt.it/en/support)-sivulta; katso [seuranta, joka ei päivity](guide:tracking-not-updating) (englanniksi).

Katoamisesta tai vahingosta: jos maksoit kuljetuskulut, käytä BRT:n vahinkolomaketta kuvien kanssa; muuten ilmoita lähettäjälle. Ovella merkitse näkyvä vahinko rahtikirjaan yksilöidysti (BRT:n mukaan yleiset merkinnät eivät päde) ja ilmoita piilevästä vahingosta kirjallisesti 8 kalenteripäivän kuluessa vastaanotosta Italian sisäisillä paketeilla.

Myös vastaanottajat voivat valittaa: liitä BRT:n valituslomake, PDF sen [Carta dei servizi -sivulla](https://www.brt.it/it/carta-dei-servizi/), lomakkeeseen osoitteessa services.brt.it/it/form-agcom. BRT vastaa 45 päivän kuluessa. Jos vastaus ei tyydytä, seuraa sovittelu osoitteessa conciliazioni@brt.it Casa del Consumatore -järjestön kautta, johon on liityttävä (€50 vuodessa, €25 enintään €50:n riidoissa), ja sitten sääntelyviranomainen AGCOM. Jos paketti on [merkitty toimitetuksi mutta ei vastaanotettu](guide:delivered-not-received) (englanniksi), tarkista ensin naapureilta ja perheeltä ja käytä sitten vastaavaa ilmoitusta BRT:n Support-sivulla; valitusreitti tulee sen jälkeen.

## BRT-puhelinnumero ja asiakaspalvelu

BRT:n kanavat vastaanottajille, luettu 5. marraskuuta 2026:

- **Lomakkeet** BRT:n [Support](https://services.brt.it/en/support)-sivulla, joka korvasi Contact us -sivun: valitse tapauksesi (myöhässä, vahingoittunut, toimitettu mutta ei saapunut jne.) päästäksesi ilmoituslomakkeeseen. Sivulla ei näy puhelinnumeroa.
- **Maksuton numero** 800 278 708, maanantaista perjantaihin klo 8.30–18.30, BRT:n italialaisen palvelusitoumuksen mukaan. BRT ei kerro, toimiiko se ulkomailta.
- **Sähköposti** assistenzaclienti@brt.it, samoin palvelusitoumuksen mukaan; liitä etunimesi, sukunimesi, nouto- ja toimituspostinumerot sekä BRTcode, tai BRT ei vastaa.
- **Chat** sivustolla brt.it tai oma **toimipisteesi** [toimipistehaun](https://services.brt.it/en/customer-service/search-for-a-branch) kautta.

BRT:n asiakirjoissa oleva Bolognan numero on sen toimisto, ei asiakaspalvelu.

> 16. huhtikuuta 2026 BRT varoitti nimissään lähetetyistä väärennetyistä tekstiviesteistä ja sähköposteista, esimerkiksi epäonnistuneista toimituksista. Tarkista lähettäjä äläkä epävarmassa tilanteessa napsauta linkkejä tai avaa liitteitä.

## BRT-pakettien seuranta Peekissä

[Peek](/) tunnistaa BRT:n 12-, 14- ja 15-numeroiset numerot sekä `EOB`-alkuiset pakettitunnukset. `EOB`-tunnukselle ja useimmille 15-numeroisille numeroille BRT on ainoa yhtiö, jolta se kysyy maastasi riippumatta; 12-numeroisille se kysyy BRT:ltä muiden samaa muotoa käyttävien yhtiöiden rinnalla. 14-numeroisille se kysyy BRT:ltä heti DPD-verkostojen rinnalla, jos maasi on Italia (iPhone- ja Android-sovelluksissa puhelimen alueasetus; selaimessa maa, josta lisäät paketin); muualla se kysyy yleensä ensin DPD-verkostoilta ja muilta yhtiöiltä ja BRT:ltä vasta, jos kukaan niistä ei tunne numeroa. Myös vas.brt.it-linkit parametrilla `brtCode=` toimivat; 19-numeroiset BRTcodet ja mybrt.it-linkit eivät.

Peek näyttää BRT:n englanninkieliset tilat, paitsi että automaatti- tai fermopoint-nouto näkyy tilana "Delivered". Kun Peekin kieleksi on asetettu italia, näet sen sijaan BRT:n italialaiset sanamuodot ja toimituksesta tekstin "Consegnata"; paketti, jossa on Peekin vain englanniksi tuntema skannaus kuten automaattiskannaus, pysyy englanniksi. Peek näyttää jokaisen skannauksen paikan kartalla, kertoo painon ja voi ilmoittaa tilan muuttuessa. Se jättää pois lähettäjän, vastaanottajan, kaupan viitteen, pakettien määrän ja tilavuuden. Se ei näytä noutopisteen tietoja. BRT ei anna arvioitua päivää, mutta 14-numeroiselle numerolle Peek voi näyttää toimitusarvion DPD:n seurannasta, joka myös lukee BRT:n numeroita, tai Chronopostin seurannasta, jos Chronopost toi paketin Italiaan. Arvio katoaa, kun sen päivä on mennyt, tai aiemmin, jos BRT toimittaa tai palauttaa paketin, jättää sen noutopisteeseen, tekee epäonnistuneen toimitusyrityksen tai ilmoittaa ongelmasta. BRT:n skannausajoissa ei ole aikavyöhykettä: Peek lukee ne Italian ajassa tai ulkomailla toimipisteen paikallisessa ajassa ja luettelee BRT:n oman historian BRT:n järjestyksessä.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa jopa 10 minuutin välein, ja jopa 2 minuutin välein sinä päivänä, jona paketti lähtee jakeluun, klo 6.00 paikallista aikaa alkaen — tai kun DPD:n tai Chronopostin arvio antaa aikaikkunan, puoli tuntia ennen sen alkua — niin kauan kuin BRT:n tai DPD:n oma seurantapalvelu vastaa (5 minuutin välein, kun DPD:n seuranta vaatii selaimen; pelkkien seurantapalveluiden kautta tunnin välein, hiljaisen vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kahden päivän jälkeen ilman uutisia (12 tunnin jälkeen, jos paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän päivän jälkeen ilman uutisia tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa.

## Usein kysyttyä BRT-seurannasta

### Missä BRT-lähetykseni on?

BRT:n viimeisin seurantarivi kertoo sen: `ARRIVED AT DEPOT` nimeää sitä pitävän toimipisteen, `FOR DELIVERY` tarkoittaa, että se on kuriirilla. Eikö vielä mitään? Se ei ehkä ole vielä saapunut BRT:lle.

### Onko BRT sama kuin DPD?

Ei täysin: molemmat ovat Geopost-konsernin brändejä. Italiasta DPD:n verkostossa lähtevän paketin BRT-seurantatiedoissa on linkki DPD:n seurantaan.

### Kuinka kauan BRT:n toimitus kestää?

BRT:n mukaan yleensä 24–48 tuntia Italiassa, plus 12–24 tuntia Calabriaan, Sisiliaan, Sardiniaan ja yli 800 km:n päähän; 48–72 tuntia useimpiin Euroopan maihin.

### Missä on lähin BRT-noutopiste?

BRT:n [fermopoint-haku](https://www.brt.it/en/brt-fermopoint/) löytää sinua lähimmät BRT-fermopoint-liikkeet. Yli 20 kg:n paketteja ei voi ohjata niihin.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, toimitukset, säilytykset, ajat, vahingot
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – mistä BRTcode löytyy
- [BRT: Home](https://www.brt.it/en/) – "Where is my shipment?"
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – pituudet, hakuikkunat
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – säilytykset, kulut, toimipisteet, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopoint-haku
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – liikkeet, viikonloput, 10 päivää
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR-koodi, PIN, rajoitukset
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – valtuutetut noutajat
- [BRT: Support](https://services.brt.it/en/support) – ilmoituslomakkeet, viivästykset, toimitettu mutta ei saapunut
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – yritykset, säilytykset, vahingot, yhteystiedot, 45 päivää
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – valitukset, sovittelu, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – vastaanottajat voivat jättää valituksen
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – jäsenmaksu
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – sovitut säilytyspäivät
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – väärennetyt viestit
- [DPD: Home](https://www.dpd.com/en/) – Geopostin brändit
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek lukee, DPD:n ja Chronopostin aikaikkunat
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – kuinka usein Peek tarkistaa: jopa 10 minuutin välein paketin ollessa auki tai sen toimituspäivänä ilmoitusten ollessa päällä, 2 tai 5 minuutin välein jakelussa, puoli tuntia ennen aikaikkunaa, tunnin välein seurantapalveluiden kautta (jopa 15 minuutin välein jakelussa), muulloin tunnin välein
:::
