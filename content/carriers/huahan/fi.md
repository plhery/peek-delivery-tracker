---
title: HuaHan Logistics seuranta: HHW…YQ-numerot ja toimitus
description: Seuraa HuaHan Logistics (华翰物流) -pakettia Kiinasta: miltä HHW…YQ-numero näyttää, mitä skannaukset tarkoittavat ja kuka toimittaa sen maassasi.
slug: huahan-paketin-seuranta
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, myös HuaHan Express tai 华翰速递) on kiinalainen kuljetusyhtiö, joka lennättää paketit ulos Kiinasta ja luovuttaa ne kohdemaassa paikalliselle kuljetusyhtiölle, joka toimittaa ne perille. Jos kauppa lähetti tilauksesi HuaHanilla, etsi numero, joka alkaa kirjaimilla HHW ja päättyy kirjaimiin YQ, ja liitä se yllä olevaan kenttään. HuaHanin oma seuranta on sen verkkosivulla hh-exp.cn, ja se voi nimetä lähialueellasi toimittavan kuljetusyhtiön sekä sen numeron paketillesi.

## HuaHan-seurantanumero: miltä se näyttää

Peek tuntee HuaHanin rahtikirjat muodossa HHW, kaksi kirjainta, kymmenen numeroa ja YQ — yhteensä 17 merkkiä. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, kaksi kirjainta, kymmenen numeroa ja YQ: HuaHanin rahtikirja. |
| `HHWCN482910573YQ` | Vain yhdeksän numeroa: ei HuaHanin muotoa. Tarkista, puuttuuko numero. |
| `WNBAA4829105736YQ` | Päättyy myös YQ:hun, mutta alkaa WNB:llä: [WanbExpressin](carrier:wanbexpress) numero. |
| `JXCAA4829105736YQ` | JXC alussa: [Juxi Expressin](carrier:juxi-express) numero. |

Monet kiinalaiset huolitsijat päättävät rahtikirjansa kirjaimiin YQ, jokaisella omat alkukirjaimensa: HHW erottaa HuaHanin, eikä mikään muu kuljetusyhtiö Peekin luettelossa käytä sitä. Välilyönneillä, väliviivoilla ja pienillä kirjaimilla ei ole väliä, kun liität numeron Peekiin.

**Mistä sen löytää.** Kauppa antaa numeron lähetyssähköpostissaan tai tilaussivullasi. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Toinen numero.** HuaHanin seuranta voi näyttää myös paikallisen kuljetusyhtiön oman numeron paketille. HuaHan lisää joskus alaviivan jälkeen päätteen, jota kuljetusyhtiön numerossa ei ole: jätä se pois, kun haet numeroa kyseisen kuljetusyhtiön sivulta.

## HuaHanin seurantatilojen selitykset

HuaHanin seuranta listaa kunkin skannauksen ajan, sanamuodon ja paikan kanssa uusin ensin. Sen omat skannaukset ovat englanniksi, joissakin kiina ensin. Tässä ne ovat järjestyksessä, jossa Peekin koodi ne luettelee:

| HuaHan sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Kauppa on lähettänyt HuaHanille paketin tiedot. HuaHanilla ei ole pakettia vielä. | "Label created" |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHanin keskuksella Kiinassa on paketti: Peekin koodin historioissa Shenzhenissä. | "Received by carrier" |
| `快件操作完成 Shipment departed from facility` | Käsitelty ja matkalla ulos kyseisestä keskuksesta. | "In transit" |
| `Transfer to Origin airport` | Matkalla lentokentälle. | "In transit" |
| `Export customs clearance completed` | Lähtömaan vientitullaus on valmis. Ei oman maasi tulli. | "In transit" |
| `Departed from airport of Origin` | Lento on lähtenyt. | "In transit" |
| `Import Customs clearance started` | Kohdemaan tullilla on se. | "At customs" |
| `Arrived at destination airport` | Lento on laskeutunut kohdemaahan. | "In transit" |
| `Import Customs clearance completed` | Tuontitulli on vapauttanut sen. | "In transit" |
| `Has been given to local carrier` | HuaHan on luovuttanut sen toimittavalle kuljetusyhtiölle. Seuraavaksi tulevat tuon yhtiön omat rivit. | "In transit" |

**Paikallisen kuljetusyhtiön rivit.** Luovutuksen jälkeen HuaHanin seuranta välittää paikallisen kuljetusyhtiön skannaukset. Peek lukee ne HuaHanin koodista vaiheelle, kun sellainen on, tai sanamuodosta. Sanamuotoja, joita Peekin koodi on kohdannut ja kohdistaa kyseiselle yhtiölle:

| Luovutuksen jälkeen | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Paikallisella kuljetusyhtiöllä on paketti. | "In transit" |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | Paikallisen kuljetusyhtiön varastossa tai lajittelukeskuksessa, tai yhä siellä. | "In transit" |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | Paikallisen kuljetusyhtiön keskuksessa Unkarissa, sitten liikkumassa sen keskusten välillä. | "In transit" |
| `In Transit, Picked Up` (jota seuraa DPD:n saksankielinen `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | DPD:n jakeluterminaalissa: sen saapumisskannaus siellä, ei nouto sinulta, ja sen jälkeen skannaus jokaiselta päivältä, jonka paketti odottaa siellä. | "In transit" |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Jakelukierroksella. | "Out for delivery" |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Jakelukierroksella, romanialaisen ja bulgarialaisen kuriirin [Samedayn](carrier:sameday) sanoin. | "Out for delivery" |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD yritti toimittaa sen onnistumatta. Pidemmän rivin kanssa paketti jatkaa noutopisteeseen. | "Delivery attempted" |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Tuon yrityksen jälkeen DPD on jättänyt paketin noutopisteeseen noudettavaksesi. | "Ready for pickup" |
| `The parcel has been successfully delivered.` | Toimitettu. | "Delivered" |

HuaHan luokittelee paikallisen kuljetusyhtiön jakelussa-, noutopiste- ja toimitusskannaukset omien koodiensa alle, ja Peek näyttää ne tiloina "Out for delivery", "Ready for pickup" tai "Delivered", elleivät sanat nimeä toista vaihetta: HuaHan laittaa myös USPS:n lähdön jakelukeskuksesta jakelussa-koodinsa alle.

**Kaksi riviä, jotka hämmentävät.** `We will pick up your parcel from the sender soon.` voi ilmestyä lähelle alkua, jo ennen kuin HuaHan on edes vastaanottanut pakettia Kiinassa: se on paikallisen kuljetusyhtiön ilmoitus siitä, että sille on kerrottu paketista, ei nouto sinulta. Peek näyttää "Label created". `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` on kyseisen yhtiön merkintä pyytämästäsi uudelleenohjauksesta, myös kirjattuna paketin ollessa yhä Kiinassa. Se ei liikuta mitään, eikä Peek anna sille omaa tilaa.

**Dataa, ei skannauksia.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, joskus ilman pistettä lopussa, on DHL:n kirjaus paketin tiedoista viimeiselle osuudelle, välitettynä ennen kuin HuaHanilla on paketti Kiinassa tai sen lähdettyä sieltä. `货物电子信息已经收到` (tavaran sähköiset tiedot vastaanotettu) kiinaksi on tilauksen data, ja voi tulla sen jälkeen, kun HuaHanilla on jo paketti. Kumpikaan ei ole liikettä: Peek näyttää "Label created" tai pitää paketin aiemman tilan.

**Yksi skannaus, kaksi riviä.** HuaHanin seuranta voi listata yhden paikallisen kuljetusyhtiön skannauksen kahdesti samaan aikaan: kyseisen yhtiön sanoin ja paikkakuntineen sekä ilman paikkaa HuaHanin yleisin sanoin, kuten `Delivered, Parcel was delivered successfully`. Peek säilyttää rivin, jossa on paikka.

**Postitse.** HuaHan voi myös lähettää paketin China Postin kautta. Sen seuranta välittää tällöin China Postin skannaukset kiinaksi toimipaikka 【】-merkeissä ja myöhemmin kohdepostin skannaukset sellaisina kuin China Post ne kopioi. Peek näyttää ne kiinaksi HuaHanin välittämässä muodossa:

| HuaHan välittää | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post on saanut paketin HuaHanilta: tästä eteenpäin se kulkee postitse. | "In transit" |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Lajiteltu, saapunut tai lähtenyt 【】-merkeissä nimetystä China Postin toimipaikasta Kiinassa. | "In transit" |
| `送交出口海关` | Luovutettu vientitullille Kiinassa. Ei oman maasi tulli. | "At customs" |
| `出口海关/放行` | Vientitulli on vapauttanut sen. | "In transit" |
| `已交承运商运输` | Luovutettu lentoyhtiölle, joka lennättää sen ulkomaille. | "In transit" |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Saapunut kohdemaahan, sen postin käsittelykeskukseen tai matkan varrella olevaan kauttakulkutoimipaikkaan. | "In transit" |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Pidätetty maasi tuontitullissa; suluissa todetaan sen odottavan esittämistä raja- tai turvallisuusviranomaisille. | "At customs" |
| `境外进口互换局留存`, `送交境外进口海关` | Säilytetty kohdepostin vaihtotoimipaikassa, sitten luovutettu tuontitullille. | "At customs" |
| `寄达地海关允许进口（无需缴税）` | Tuontitulli on päästänyt sen maahan ilman maksettavaa tullia. | "In transit" |
| `离开【…】处理中心`, `已到达【…】投递局` | Lähtenyt 【】-merkeissä nimetyn maan käsittelykeskuksesta, sitten saapunut jakelutoimipaikkaan. | "In transit" |

**Landmark Globalin kautta.** Joillekin paketeille HuaHanin seuranta välittää [Landmark Globalin](carrier:landmark-global) rivit englanniksi. Kaksi ensimmäistä tulee ennen kuin HuaHanilla on paketti Kiinassa; loput seuraavat Landmark Globalin luovutusta [bpostin](carrier:bpost) verkostoon, joka toimittaa:

| HuaHan välittää | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Shipment Data Uploaded` | Landmark Globalin kirjaus lähettäjän tiedoista. Ei liikettä. | "Label created" |
| `Processed` | Landmark Globalin käsittely samalla minuutilla kuin tuo kirjaus. Ei paketin vastaanotto: ilmoitus, ja Peek säilyttää edeltävän vaiheen. | Edeltävä vaihe |
| `Incoming scan at facility` | Terminaalilla on paketti bpostin verkostoon luovutuksen jälkeen. | "In transit" |
| `Outgoing scan at facility` | Se on lähtenyt tuosta terminaalista. Jakelukierros voi silti olla päivien päässä. | "In transit" |
| `Out for delivery (On the way)` | Jakelukierroksella. | "Out for delivery" |
| `Delivery attempt (Delivery not possible)` | Jakelukierros, joka ei saanut sitä toimitettua. | "Delivery attempted" |

HuaHan luokittelee rivin `Outgoing scan at facility` jakelussa-koodinsa alle, mutta sanat nimeävät lähdön terminaalista, joten Peek näyttää "In transit".

## Kuka toimittaa HuaHan-paketit

Tilan `Has been given to local carrier` jälkeen kohdemaan kuljetusyhtiö toimittaa paketin, ja HuaHanin seuranta voi nimetä sen ja antaa sen numeron.

**Mitä Peekin koodi näyttää.** Yksi HuaHan-historia näyttää Samedayn toimittajana: sen jakelussa-rivi viittaa SAMEDAY-sovellukseen. Peekin koodi odottaa HuaHanilta myös [USPS](carrier:usps)-numeroita: kun HuaHan antaa USPS:n pitkän tarraviivakoodin, Peek säilyttää siitä USPS:n oman seurantanumeron. [DHL](carrier:dhl) on varattu joidenkin pakettien viimeiselle osuudelle: yllä lainattu datarivi on sen kirjaus lähettäjän tiedoista. DPD toimittaa osan: sen terminaaliskannaukset, kuten `In Transit, Scanned By DPD At parcel delivery centre.`, ovat yllä olevassa taulukossa. [CTT Express](carrier:ctt-express) on ilmoitettu toisten viimeiselle osuudelle: HuaHanin seuranta välittää sen ilmoituksen `Pendiente de recepción en CTT Express` ("odottaa vastaanottoa CTT Expressillä") minuutteja HuaHanin Kiinan saapumisskannauksen jälkeen Madridin ajassa, ja Peek näyttää "Label created". Toiset kulkevat [Landmark Globalin](carrier:landmark-global) kautta: HuaHanin seuranta välittää sen rivit lähettäjän tietojen kirjauksesta jakelukierrokseen asti, ja Landmark Globalin luovutuksen jälkeen bpostin verkosto toimittaa (katso "Landmark Globalin kautta" yllä). Näiden lisäksi koodi ei sido mitään kuljetusyhtiötä mihinkään maahan: Peek noudattaa sitä, jonka HuaHan nimeää paketillesi.

**Jakeluyritykset ja nouto.** Yritykset, saapumisilmoitukset sekä se, missä ja kuinka kauan epäonnistunut toimitus odottaa, noudattavat paikallisen kuljetusyhtiön sääntöjä: pyydä kyseiseltä yhtiöltä sen numerolla toimituksen uudelleenjärjestelyä. Katso [epäonnistunut toimitus](guide:missed-delivery) ja [noutamattomat paketit](guide:uncollected-parcel).

**Tulli EU:ssa.** EU:n ulkopuolelta verkosta ostetuista tavaroista peritään €3 tullimaksu nimikettä kohti enintään €150 arvoisissa paketeissa 1. heinäkuuta 2026 alkaen sekä €2 unionin käsittelymaksu nimikettä kohti arvosta riippumatta 1. marraskuuta 2026 alkaen. Nimike tarkoittaa tavaroita, joilla on sama tullinimike, kuvaus ja tarvittaessa alkuperä. Peek ei voinut tarkistaa, veloittaako HuaHan nämä myyjältä etukäteen: kysy kaupalta, sisältyivätkö ne hintaasi. Muualla maksettava määrä riippuu maastasi. Katso [tulliin jääneet paketit](guide:customs).

## HuaHan-paketti ei saavu tai seuranta on jumissa

**Numeroa ei löydy.** Kun HuaHanilla ei ole merkintää numerosta, sen seuranta vastaa 没有找到记录 ("merkintää ei löytynyt"), ja Peek näyttää "Waiting for HuaHan Logistics" ja jatkaa tarkistamista. Jos HuaHan ei edelleenkään tunne numeroa kahden päivän kuluttua eikä mikään muu ole vastannut siihen, Peek näyttää "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.". Tarkista numero myyjän viestistä merkki merkiltä: HHW, kaksi kirjainta, kymmenen numeroa, YQ. Jos muutaman päivän jälkeen ei näy mitään, kysy myyjältä, lähetettiinkö paketti todella.

**Jumissa tilassa `Shipment information received`.** Kauppa on varannut lähetyksen, mutta HuaHan ei ole vielä skannannut pakettia. Kysy kaupalta, milloin se luovutti paketin.

**Jumissa tilassa `Import Customs clearance started`.** Maasi tullilla on paketti. Jos sinua pyydetään maksamaan tuontimaksuja, katso [tulliin jääneet paketit](guide:customs); jos se viipyy siellä pitkään, kerro myyjälle.

**Ei mitään tilan `Has been given to local carrier` jälkeen.** Paikallisella kuljetusyhtiöllä on paketti, ja sen oma seuranta voi olla HuaHania edellä. Etsi sen nimi ja numero HuaHanin seurannasta tai Peekin pakettikortilta, kun Peek tuntee kyseisen yhtiön, tai kysy myyjältä, mikä yhtiö toimittaa.

**Ei päivitystä päiviin.** Kun yhä matkalla olevalla paketilla ei ole ollut uutta skannausta neljään päivään, Peek merkitsee sen viimeisimmän skannauksen päivällä ("No tracking update since Mon 12 Oct") ja huomauttaa, että paketit hiljenevät usein pitkillä lennoilla, tullissa tai viikonlopun yli; kolmen uutisettoman viikon jälkeen se kehottaa kysymään sen sijaan myyjältä. Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [pakettien seuranta Kiinasta](guide:tracking-from-china).

**Toimitettu, mutta mitään ei tullut.** Tarkista, minne se jätettiin ja kysy naapureilta, sitten paikalliselta kuljetusyhtiöltä ja myyjältä. Katso [toimitettu, mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut tai palautettu.** Myyjä varasi paketin HuaHanilta, joten myyjältä tai kauppapaikalta pyydetään hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

## HuaHanin puhelinnumero ja asiakaspalvelu

Verkkosivullaan ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) HuaHan ilmoittaa puhelinpalvelun **Kiinassa**, `400-015-6080`, ilman julkaistuja aukioloaikoja, sekä pääkonttorinsa Shenzhenissä; vastaanottajien tukisähköpostia ei anneta. Myyjä varasi paketin HuaHanilta ja on taho, jolta kysyä tilauksestasi, ja kauppapaikka, ellei myyjä vastaa. Itse toimituksesta kysy paikalliselta kuljetusyhtiöltä.

## Seuraa HuaHan-pakettia Peekillä

[Peek](/) tunnistaa HuaHan Logisticsin heti HHW…YQ-numerosta ("Detected carrier") ja kysyy HuaHanin seurannalta pelkällä tuolla kokonaisella numerolla: tiliä, postinumeroa tai puhelinnumeroa ei tarvita. Jos sinulla on tilausnumero, pyydä myyjältä HHW…YQ-rahtikirja. Jos sinulla on vain paikallisen kuljetusyhtiön numero, liitä se sen sijaan: Peek seuraa yli 5 500 kuljetusyhtiötä.

Peek näyttää tilan, kunkin skannauksen paikkakuntineen ja kohdemaan HuaHanin tietueesta. HuaHanin seuranta tulostaa kellonajat ilman aikavyöhykettä. Peek lukee HuaHanin omat skannaukset niiden paikan tai paketin kulkuosuuden kellossa: Pekingin ajassa Kiinassa. Paikallisen kuljetusyhtiön skannaukset tilan `Has been given to local carrier` jälkeen luetaan maasi kellossa, kun siinä on yksi aikavyöhyke. Jokainen aika näytetään laitteesi aikavyöhykkeessä. HuaHan ei anna arvioitua toimituspäivää tai painoa, joten Peek ei näytä kumpaakaan.

Kun HuaHan nimeää Peekin tunteman paikallisen kuljetusyhtiön sen muotoisella numerolla, pakettikortti kertoo sen (esimerkiksi "Delivery with USPS", tai "Announced to USPS, not received yet", kun kyseisellä yhtiöllä on vain ennakkoilmoitus paketista ilman omaa skannausta) ja listaa tuon yhtiön numeron HuaHanin numeron jälkeen. Peek kysyy sitten myös kyseiseltä yhtiöltä. Jos HuaHan antaa postin lähetystunnuksen (kaksi kirjainta, yhdeksän numeroa, kaksi kirjainta) eikä mitään Peekin tuntemaa yhtiötä, Peek kysyy kohdemaan postilta; toiselle numerolle siltä yhdeltä yhtiöltä, johon sen muoto viittaa. Heti kun kyseinen yhtiö näyttää skannauksen, joka on vähintään yhtä tuore kuin HuaHanin uusin, Peek seuraa pakettia siellä ja säilyttää HuaHanin historian. Jos HuaHan ei anna paikallisen kuljetusyhtiön numeroa, Peek pysyy HuaHanin seurannassa, joka jatkaa tuon yhtiön skannausten välittämistä.

Kun HuaHanin seurantaa ei tavoiteta, Peek kysyy sen sijaan seurantapalveluilta ja näyttää niiden pitämän historian niiden omin sanoin.

Kun pidät pakettia auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein, ja enintään 2 minuutin välein klo 6.00 paikallista aikaa alkaen sinä päivänä, jona paketti lähtee jakeluun (5 minuutin välein, kun tarkistus avaa selaimen), kun HuaHanin oma seuranta vastaa; muutoin tunnin välein. Seurantapalvelujen kautta tarkistus on tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja enintään 15 minuutin välein toimituspäivänä samalla ehdolla. Kun toinen kuljetusyhtiö ottaa toimituksen hoitaakseen, Peek noudattaa kyseisen yhtiön omaa tahtia. Kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa tiloista "Every scan", "Important steps" tai "Delivery only". "Important steps" kattaa tilan `Import Customs clearance started`, China Postin tulliskannaukset, joita HuaHan välittää kiinaksi postitse lähettämälleen paketille (kuten `送交出口海关` ja `送交境外进口海关`), jakelukierroksen, noutopisteen ja toimituksen, mutta ei lentoja tai HuaHanin omia vientitullausskannauksia: vientitullaus matkalla lentokentälle, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, on rutiinivaihe ennen lentoa, ja Peek näyttää sen tilana "In transit". Peek ei voi ottaa yhteyttä HuaHaniin tai myyjään puolestasi.

## Kysymyksiä HuaHan-seurannasta

### Mikä on HuaHan Logistics (华翰物流)?

Kiinalainen kuljetusyhtiö, jota kutsutaan myös HuaHan Expressiksi tai 华翰速递:ksi ja joka lähettää paketteja ulkomaille. Peekin koodin historioissa sen skannaukset alkavat Shenzhenin keskuksesta, seuraavat lentoa ja tullia ja päättyvät kohdemaassa toimittavan paikallisen kuljetusyhtiön skannauksiin.

### Missä voin seurata HuaHan-pakettia?

Yllä olevassa kentässä tai HuaHanin omassa seurannassa osoitteessa hh-exp.cn. Kyseinen seuranta pyytää ensin läpäisemään tarkistuksen: klikkaamaan järjestyksessä tai laskemaan yksinkertaisen summan. Käytä koko HHW…YQ-numeroa.

### Mitä "Has been given to local carrier" tarkoittaa HuaHan-seurannassa?

Tuontitulli on päästänyt paketin läpi, ja HuaHan on luovuttanut sen maassasi toimittavalle kuljetusyhtiölle. Tuon yhtiön skannaukset seuraavat HuaHanin historiassa.

### Kuka toimittaa HuaHan-paketit maassani?

Paikallinen kuljetusyhtiö, jonka HuaHanin seuranta voi nimetä paketin numeron kanssa. Peekin koodi näyttää Samedayn yhdessä historiassa ja DPD:n terminaaliskannaukset, lukee USPS-numeroita, sisältää DHL:n tiedot ja CTT Expressin ilmoituksen joidenkin pakettien viimeiselle osuudelle sekä lukee Landmark Globalin rivit toisille, jolloin bpostin verkosto toimittaa luovutuksen jälkeen: tarkista HuaHanin seuranta tai kysy myyjältä.

### Keneen otan yhteyttä kadonneesta HuaHan-paketista?

Myyjään, jolta tilasit: se varasi paketin HuaHanilta. HuaHanin oma puhelinpalvelu on Kiinassa (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tullimaksu nimikettä kohti enintään €150 asti 1. heinäkuuta 2026 alkaen, €2 unionin käsittelymaksu 1. marraskuuta 2026 alkaen
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 nimikettä kohti arvosta riippumatta, mikä nimike on
- [HuaHan Express: 联系我们 (yhteystiedot, kiinaksi)](https://www.hh-exp.com/lxwm) – Shenzhenin pääkonttori ja virallinen puhelinpalvelu 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nimet, HHW-numeromuoto, seuranta ja sen summatarkistus, skannaussanamuodot, koodit ja niiden vaiheet, paikallisen kuljetusyhtiön välitetyt skannaukset ja kaksoisrivit, Samedayn sanamuoto, DPD:n terminaaliskannaukset, yritykset ja noutopiste, CTT Expressin ilmoitus, China Postin ja kohdepostin kiinankieliset skannaukset postilinjalla ja niiden vaiheet, Landmark Globalin välitetyt rivit, luovutus bpostin verkostoon ja niiden vaiheet, paikallisen kuljetusyhtiön nimi ja numero alaviivapäätteineen ja USPS-viivakoodit, kellot, kohdemaa, ei toimituspäivää tai painoa, luovutus
:::
