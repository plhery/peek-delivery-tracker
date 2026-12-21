---
title: GOFO Italy -seuranta: GFIT-numerot, tilat ja valitukset
description: Seuraa GOFO Italy (CIRRO Parcel Italy) -pakettia: GFIT- ja CIIT-numerot, italian tilakäännökset, epäonnistuneet toimitukset, EU:n 30 päivän sääntö ja AGCOM.
slug: gofo-italy-paketin-seuranta
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (esiintyy myös nimellä CIRRO Parcel Italy, operaattorina GOFO Italia s.r.l.) on GOFO:n kotimaan jakeluverkosto koko Italiassa. Seuraa `GFIT`- tai `CIIT`-pakettia GOFO Expressin italiankielisessä seurannassa osoitteessa gofo.com tai liitä seurantanumero yllä olevaan kenttään. Jos sinulla ei vielä ole numeroa, katso [miten löydät seurantanumeron](guide:find-tracking-number).

## GOFO-seurantanumero: miltä se näyttää

Nämä ovat muodot, jotka Peek luokittelee GOFO Italyn alle, isoilla tai pienillä kirjaimilla:

| Muoto | Keksitty esimerkki |
| --- | --- |
| GFIT ja 13 numeroa | `GFIT4829105736284` |
| GFIT ja 14 numeroa | `GFIT48291057362848` |
| CIIT ja 13 numeroa | `CIIT4829105736284` |
| CIIT ja 14 numeroa | `CIIT48291057362841` |

GOFO:n muut verkostot noudattavat samaa kaavaa omalla maakoodillaan kirjainyhdistelmän `GF` tai `CI` jälkeen. `GFFR`- ja `CIFR`-numerot kuuluvat palvelulle [GOFO France](carrier:gofo-fr), `GFNL` palvelulle GOFO Netherlands ja `GFES` palvelulle GOFO Spain. `GFUS` ja 14 numeroa, `GF` ja vain 13 numeroa tai `CR` ja 12 numeroa kuuluvat Yhdysvaltojen erilliselle [GOFO Express](carrier:gofo) -verkostolle, ja `GFCA` sekä 14 numeroa kuuluvat palvelulle [GOFO Canada](carrier:gofo-ca). Numeroa, joka alkaa `GFIT`, mutta jossa on 12 tai 15 numeroa, Peek ei luokittele GOFO Italyn alle: tarkista se kirjoitusvirheen varalta. Lisää muotojen erottamisesta: [seurantanumeroiden muodot](guide:tracking-number-formats).

## GOFO-seurantatilat: mitä italiankieliset ilmaukset tarkoittavat

Peek lukee GOFO:n italiankielistä seurantaa, joten skannaukset näkyvät GOFO:n italiankielisinä sanoina kielestäsi riippumatta. Tavallisimmat niistä siinä järjestyksessä kuin paketti ne kohtaa:

| GOFO:n sanat | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Lähettäjä valmistelee pakettia ja luovuttaa sen pian GOFO:lle. |
| `Registrato presso il centro di trasferimento` | Skannattu sisään GOFO:n siirtokeskuksessa. |
| `Il pacco ha lasciato il centro di smistamento` | Paketti on lähtenyt GOFO:n lajittelukeskuksesta. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Saapunut alueesi GOFO:n alueelliseen keskukseen. |
| `Preparazione alla consegna` | Valmistellaan terminaalissa ennen kuriirin lähtöä. |
| `Il corriere è fuori per la consegna` | Jakelussa kuriirin mukana. |
| `Consegna fallita, tipo:Destinatario assente` | Ei toimitettu: kukaan ei ollut kotona. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Ei toimitettu: osoite on väärä. |
| `Il pacco è stato restituito al centro di smistamento` | Palautunut GOFO:n lajittelukeskukseen epäonnistuneen toimituksen jälkeen. |
| `Consegnato` | Toimitettu. |

Kaksi riviä johtaa usein harhaan. Kunnes ensimmäistä riviä seuraa uusi skannaus, paketti ei ole GOFO:lla, ja Peek näyttää sen tilana "Label created". Ja `Il pacco è stato restituito al centro di smistamento` ei tarkoita, että paketti olisi palaamassa kauppaan: se on palannut GOFO:n lajittelukeskukseen, ja Peek näyttää sen tilana "Needs attention". Toimitus näkyy jokaisella kielellä yksinomaan muodossa `Consegnato`: GOFO:n oma toimitusmerkintä voi sisältää enemmän tietoa, kuten vastaanottajan tietoja, jotka Peek jättää pois.

GOFO:n seuranta jakaa paketit myös laajoihin luokkiin. `Avviso` on GOFO:n merkitsemä ongelma, jonka Peek näyttää tilana "Needs attention"; yksinään se ei tarkoita, että toimitusyritystä olisi tehty. `Restituito` on lähettäjälle palaava paketti, joka näkyy tilana "Returned to sender".

Jos [YunExpress](carrier:yunexpress) luovutti pakettisi GOFO Italylle, YunExpressin oma seuranta voi välittää GOFO:n skannauksia englanniksi: `Preparing for delivery` terminaalissa ennen kuriirin lähtöä ja `Package departed from sorting center` italiankielisen `Il pacco ha lasciato il centro di smistamento` -merkinnän rinnalla.

## GOFO-paketti myöhässä, toimitus epäonnistui, kadonnut tai vaurioitunut

**Ei etene.** Peek jatkaa GOFO:lta kysymistä. Jos kuluu neljä päivää ilman uutta skannausta ennen kuin paketti on jakelussa, Peekin pakettisivu kertoo siitä ja linkittää GOFO Italyn ohjesivulle ("Get help from GOFO Italy"). Jos näkyvissä on vain lähettäjän valmistelurivi, sivu sanoo sen sijaan seuraavasta päivästä alkaen "The sender hasn’t handed it to GOFO Italy yet." Katso myös [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Epäonnistunut toimitus.** Merkintöjen `Consegna fallita, tipo:Destinatario assente` tai `Consegna fallita, tipo:L'indirizzo è errato` jälkeen Peek näyttää "Delivery attempted", ja samoin käy, kun epäonnistuneen yrityksen perässä on mikä tahansa muu syy kohdan `tipo:` jälkeen. Jatkotoimet riippuvat GOFO:sta: katso [epäonnistuneet toimitukset](guide:missed-delivery), mitä tarkistaa.

**Myöhässä.** EU:n kuluttajasääntöjen mukaan kaupan on toimitettava tilaus 30 päivän kuluessa, ellet ole sopinut muusta ajasta. Jos se ei tee niin, anna sille kohtuullinen lisäaika; jos sekin umpeutuu, voit peruuttaa tilauksen ja saada rahasi takaisin.

**Merkitty `Consegnato`, mutta pakettia ei näy.** Kauppa on vastuussa tilauksesi toimituksesta: kaupan tehtävä on ottaa yhteyttä kuljetusyhtiöön ja todistaa, että paketti toimitettiin, ja ellei se pysty siihen, lähettää tuote uudelleen tai hyvittää maksusi. Katso ensin, mitä tarkistaa kotisi ympäristöstä: [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received).

**Vaurioitunut.** Kauppa on vastuussa mahdollisista vaurioista lähettämisestä siihen asti, kun saat paketin, joten tarkista se kuriirin läsnä ollessa aina kun voit. Jos laatikko on näkyvästi vaurioitunut, Italian postivalvontaviranomainen AGCOM toteaa, että voit kieltäytyä siitä tai ottaa sen vastaan varaumin. Lisää kohdassa [vaurioituneet paketit](guide:damaged-parcel).

## Miten valittaa GOFO Italyn toimituksesta

Aloita paketin lähettäneestä kaupasta, sillä se vastaa toimituksesta. Itse kuljetusyhtiötä koskevaa valitusta varten Italian viestintäviranomainen AGCOM määrittelee postioperaattoreille yhden menettelyn, ja enintään 31,5 kg:n paketit lasketaan postilähetyksiksi:

1. Lähetä operaattorille kirjallinen valitus sen verkkosivuston lomakkeella tai sähköpostitse pyytämälläsi lomakkeella. Sen on vastattava 45 päivän kuluessa.
2. Jos vastaus ei tyydytä sinua tai vastausta ei tule 45 päivässä, pyydä operaattorilta sovittelua (conciliation). Se päättyy 60 päivän kuluessa.
3. Jos sekään ei tuota tulosta, sinulla on 90 päivää aikaa pyytää AGCOM:ia ratkaisemaan riita sen Formulario CP -lomakkeella. AGCOM tekee päätöksen 150 päivän kuluessa, ja päätös sitoo molempia osapuolia.

AGCOM voi määrätä sääntöjen mukaisia hyvityksiä tai korvauksia, mutta ei vahingonkorvauksia; niitä varten ja missä tahansa vaiheessa voit sen sijaan viedä asian tuomioistuimeen. Jos operaattori ei vastaa valitukseesi tai sovittelupyyntöösi, ilmoita siitä AGCOM:in Portale delle segnalazioni -portaalissa. AGCOM:in asiakaspalvelu vastaa maanantaista perjantaihin klo 10:00–14:00 numerossa 800.185060 lankapuhelimesta tai 081.750750 matkapuhelimesta tai ulkomailta.

## GOFO Italyn asiakaspalvelu

GOFO Italyn ohjesivu on sen italiankielisellä sivustolla gofo.com, ja Peek linkittää siihen tekstillä "Get help from GOFO Italy", kun neljä päivää kuluu ilman uutta skannausta sen jälkeen kun GOFO on saanut paketin ja ennen kuin se on jakelussa. Taustalla olevan yhtiön GOFO Italia s.r.l.:n rekisteröity kotipaikka on Via Juan Manuel Fangio 11, 20045 Lainate (MI). Pidä `GFIT`- tai `CIIT`-numerosi ja tilausnumerosi valmiina.

## GOFO Italy -paketin seuranta Peekillä

[Peek](/) tunnistaa `GFIT`- ja `CIIT`-numerot itsestään. Voit myös liittää linkin GOFO:n italiankieliseltä seurantasivulta (osoitteesta gofo.com tai gofoexpress.it, jossa on `id=` ja numero).

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek lukee GOFO:n italiankielistä seurantaa enintään 10 minuutin välein ja enintään 2 minuutin välein klo 6:00 paikallista aikaa alkaen sinä päivänä, kun GOFO skannaa paketin jakeluun, niin kauan kuin GOFO:n oma seuranta vastaa (pelkkien seurantapalveluiden kautta tunnin välein, uutisettoman vuorokauden jälkeen 3 tunnin välein ja sinä päivänä jopa 15 minuutin välein); muulloin tunnin välein. Kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä tilaa "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se näyttää tilan, historian ja GOFO:n kunkin skannauksen kohdalla ilmoittaman paikan, toimitusajan sekä nämä paikat kartalla, ja se voi ilmoittaa jokaisesta skannauksesta, vain tärkeistä vaiheista tai vain toimituspäivänä. Kun GOFO antaa vain terminaalikoodin tai maan, skannaus ei näytä paikkaa. Kunnes GOFO ilmoittaa ensimmäisen skannauksen, Peek näyttää "Waiting for GOFO Italy" ja jatkaa kysymistä sen sijaan, että väittäisi numeroa heti tuntemattomaksi. Jos GOFO ei tunne numeroa vieläkään kahden päivän kuluttua eikä mikään muu ole vastannut sille, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata. Jos GOFO listaa lähetyksen mutta ei ole vielä skannannut sitä, se tuntee numeron: Peek jatkaa tarkistamista ja näyttää "Waiting for GOFO Italy" ilman kehotusta tarkistaa numero. Peek näyttää GOFO:n arvioidun toimituspäivän, kunnes paketti on jakelussa, toimitettu, palautettu tai noutopisteessä; se ei näytä painoa ja jättää pois toimituskuvat sekä GOFO:n ilmoitukset. Se ei voi ottaa yhteyttä GOFO:on tai kauppaan puolestasi.

## Kysymyksiä GOFO-seurannasta

### Miten seuraan GOFO Italy -pakettia GFIT- tai CIIT-numerolla?

Liitä `GFIT`- tai `CIIT`-numerosi (13 tai 14 numeroa) yllä olevaan kenttään tai syötä se osoitteessa gofo.com. Peek näyttää toimitusvaiheen säilyttäen GOFO:n italiankieliset skannausrivit — esimerkiksi `Il corriere è fuori per la consegna` tarkoittaa, että paketti on jakelussa kuriirin mukana.

### Onko GOFO Express Italy sama kuin CIRRO Parcel Italy?

Kyllä, Italian seurannan osalta: Peekin kuljetusyhtiöluettelo indeksoi GOFO Italyn vaihtoehtoisella nimellä CIRRO Parcel Italy. Tarra, jossa mainitaan vain "Cirro", voi kuulua myös GOFO:n Ranskan tai Alankomaiden verkostoon.

### Mitä "Il pacco è stato restituito al centro di smistamento" tarkoittaa?

Se tarkoittaa, että paketti palasi GOFO:n lajittelukeskukseen epäonnistuneen toimitusyrityksen (kuten `Destinatario assente`) jälkeen, ei sitä, että se olisi jo palaamassa kauppaan. Peek merkitsee sen tilaan "Needs attention", kun taas `Restituito` tarkoittaa palautumista lähettäjälle.

### Onko GOFO Italy luotettava yhtiö?

GOFO:n italialainen yhtiö on GOFO Italia s.r.l., joka on rekisteröity Lainatessa (Milano). Päätöksessä Determina n. 12/26/DSP (2. syyskuuta 2026) postivalvontaviranomainen AGCOM kirjasi kolme 17. kesäkuuta 2026 tiedoksiannettua väitettyä rikkomusta; GOFO myönsi palvelusitoumusta ja riidanratkaisumenettelyä koskevat syytteet ja maksoi alennetut seuraamusmaksut, mutta kiisti toimilupaa koskevan syytteen.

### Mitä voin tehdä, jos GOFO Italy -pakettini on myöhässä, vaurioitunut tai kadonnut?

Aloita kaupasta: EU-sääntöjen mukaan sen on toimitettava tilaus 30 päivässä, ellei muuta sovittu, ja todistettava toimitus, jos tilaan `Consegnato` merkitty paketti ei koskaan saapunut. Itse kuljetusyhtiötä vastaan (enintään 31,5 kg:n paketeille) lähetä kirjallinen valitus (45 päivän vastausaika), sen jälkeen sovittelupyyntö (60 päivää) ja AGCOM:in Formulario CP (90 päivää) tai soita AGCOM:iin numeroon 800.185060 / 081.750750. Lisää kohdassa [kadonneet paketit](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., kotipaikka Lainatessa, AGCOM:in vuoden 2026 menettely ja alennettuna maksettu seuraamusmaksu (2. syyskuuta 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – valitus 45 päivässä, sovittelu 60 päivässä, Formulario CP 90 päivässä, paketit enintään 31,5 kg, vaurioituneet paketit, asiakaspalvelu
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – toimitus 30 päivässä, lisäaika, vauriot vastaanottoon asti
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – kauppa todistaa toimituksen, paketin tarkistaminen toimitushetkellä
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numeromuodot, linkit, italiankieliset skannaustekstit ja luokat, YunExpressin englanninkieliset välitykset, CIRRO Parcel Italy, mitä Peek näyttää ja jättää pois
:::
