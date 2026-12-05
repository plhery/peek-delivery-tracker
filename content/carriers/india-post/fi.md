---
title: India Post -seuranta: Speed Post -numerot ja tilat
description: Seuraa India Post- tai Speed Post -pakettia: 13 merkin IN-viivakoodinumerot, tilojen merkitykset, Speed Post -ajat, ulkomaan seuranta ja 1800 266 6868.
slug: india-post-paketin-seuranta
published: 2026-12-04
updated: 2026-12-04
---

India Post (Department of Posts, jolla on 164 999 postitoimipaikkaa) hoitaa kotimaan Speed Postin, kirjatun postin ja India Post Parcelin sekä kansainvälisen EMS:n, seurattavat pikkupaketit ja lentopaketit. Seuraa 13 merkin `IN`-loppuista viivakoodinumeroasi sivulla [indiapost.gov.in](https://www.indiapost.gov.in/) tai liitä se yllä olevaan kenttään; alla ovat tilojen merkitykset, Speed Postin toimitusajat, luovutus ulkomailla ja maksuton asiakaspalvelu (1800 266 6868).

## India Post -seurantanumero: miltä se näyttää

India Postin numerossa on 13 merkkiä [kansainvälisessä postimuodossa](guide:tracking-number-formats): kaksi kirjainta, yhdeksän numeroa ja `IN`. Yhdeksästä numerosta viimeinen on tarkistusnumero. Keksityillä numeroilla:

| Muoto (keksitty) | Mikä se on |
| --- | --- |
| `EE482910576IN` | India Postin numeroima lähetys Intiassa tai ulkomaille. Kaksi ensimmäistä kirjainta vaihtelevat; lopun `IN` ratkaisee. |
| `EE482910576US` | Päättyy muihin kirjaimiin, tässä `US`: toisen maan posti on numeroinut sen. Ulkomailta Intiaan tulevalla paketilla on yleensä tällainen numero. |

India Postin seuranta seuraa Speed Postia, kirjattuja ja vakuutettuja lähetyksiä, Business- ja Express-paketteja, sähköisiä postiosoituksia sekä International EMS -lähetyksiä. Etkö löydä omaasi? Katso [miten seurantanumero löytyy](guide:find-tracking-number).

## India Post -seurantatilojen selitykset

India Postin UKK tiivistää vaiheet: kirjattu, vastaanotettu, säkitetty, lähetetty, jakelussa ja toimitettu. Rivit, jotka Peek tuntee India Postilta, suunnilleen järjestyksessä:

| India Post ilmoittaa | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Item Booked` | Lähettäjä jätti sen postiin tai kirjasi verkossa, ja India Post vastaanotti sen. |
| `Bag Received for Forwarding` | Lähetyksen sisältävä säkki saapui toimipaikkaan edelleen lähetettäväksi. |
| `Assigned to load plan` | Se on suunniteltu seuraavaan kuljetukseen. |
| `Transport Leg Completed` | Yksi kuljetusosuus matkasta on päättynyt. |
| `Transfer to OOE (Otb)` | Matkalla vaihtotoimipaikkaan, joka lähettää postia ulkomaille. |
| `Aircraft Departure` | Sitä kuljettava lento on lähtenyt. India Post käyttää joskus muotoa `UPLIFT`. |
| `Bag unloaded at destination Airport` | Säkki on purettu lentokoneesta kohdemaassa. |
| `Send item to domestic location (Inb)` | Kohdemaan vaihtotoimipaikka on lähettänyt sen eteenpäin maan omaan verkostoon. |
| `Item Delivered` | Toimitettu. |

`(Otb)` merkitsee lähettävän postin skannausta, `(Inb)` kohdemaan postin skannausta, jonka India Post välittää. Peekin lukemassa kopiossa India Post antaa nykyään usein koodeja kuten `BAG_DISPATCH`; Peek kirjoittaa tuntemansa auki, kuten "Bag Dispatched" tai "Item Presented to Customs", ja näyttää muut koodit sanoina. Lisää oppaassa [mitä seurantatilat tarkoittavat](guide:tracking-statuses).

## India Post -lähetyksen vastaanottaminen Intiassa

**Toimitusajat.** India Postin Speed Post -standardit kirjauksesta toimitukseen: 1–2 päivää paikallisesti, 1–3 suurkaupunkien välillä, 1–4 osavaltioiden pääkaupunkien välillä tai osavaltion sisällä ja 4–5 muualle maahan, plus yksi päivä sivutoimipaikan jakaessa. 24 Speed Post toimittaa seuraavana päivänä kuudessa suurkaupungissa (New Delhi, Mumbai, Bengaluru, Chennai, Kolkata ja Hyderabad) seitsemänä päivänä viikossa; jos se myöhästyy, lähettäjä voi hakea postimaksun takaisin verkossa 7 päivän kuluessa.

**SMS ja OTP.** Speed Post -paketissa rekisteröityyn matkapuhelinnumeroon tulee tekstiviesti, kun se saapuu jakelupostitoimipaikkaan, ja toinen toimitettaessa. Osa Speed Post -lähetyksistä luovutetaan vain kertakäyttökoodia (OTP) vastaan: se sisältyy 24 Speed Postiin ja on maksullinen lisäpalvelu muussa Speed Postissa.

**Epäonnistunut toimitus.** India Postin seuranta näyttää, kun Delivery Intimation Notice on annettu, mikä kertoo lähetyksen olevan valmis toimitettavaksi. Katso [epäonnistunut toimitus](guide:missed-delivery) ja [noutamattomat paketit](guide:uncollected-parcel).

**Osoitteen muuttaminen.** Verkossa India Post -tilillä lähetyksen kirjannut lähettäjä voi kutsua sen takaisin tai ohjata uudelleen, kunnes se on toimitettu tai annettu postinjakajalle jakeluun.

## India Post -paketit ulkomaille: jakelija ja tulli

India Post lähettää EMS-lähetyksiä (International Speed Post, enintään 35 kg), International Tracked Packet -lähetyksiä verkkomyyjille (enintään 5 kg) ja International Air Parcel -paketteja (enintään 20 kg), kaikki seurannalla. Kun paketti laskeutuu, `(Inb)`-merkityt skannaukset tulevat oman maasi postilta: seuraa sitä siellä samalla `IN`-numerolla, esimerkiksi palveluissa [USPS](carrier:usps), [Royal Mail](carrier:royal-mail) ([Parcelforce](carrier:parcelforce) EMS:lle), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) tai [Australia Post](carrier:australia-post).

**EU-tullaus.** Intia on EU:n ulkopuolella, joten paketti kulkee tullin kautta omassa maassasi. 1. heinäkuuta 2026 alkaen EU:n ulkopuolelta verkosta ostetuista tavaroista enintään €150 tilauksissa kannetaan €3 EU-tulli nimikkeeltä. 1. marraskuuta 2026 alkaen peritään lisäksi €2 unionin käsittelymaksu nimikkeeltä arvosta riippumatta. Nimike tarkoittaa paketin tavaroita, joilla on sama tulliluokitus, kuvaus ja tarvittaessa alkuperä. India Post mainitsee Delivery Duty Paid (DDP) -vaihtoehdon viejien lisäpalveluissa: kysy myyjältä, käytettiinkö sitä. Muualla pätevät oman maasi säännöt: katso [tulliin pysähtyneet paketit](guide:customs).

**Palvelukatkot.** India Post julkaisee ilmoituksen keskeyttäessään tai aloittaessaan uudelleen liikenteen johonkin maahan, kuten Kanadan keskeytys lokakuussa 2025 tai Irakin, Kuwaitin ja Libanonin uudelleenavaus elokuussa 2026, sivulla [News and Updates](https://www.indiapost.gov.in/media/newsandupdates).

**Saapuminen Intiaan.** Ulkomailta sinulle lähetetyssä paketissa on lähettävän postin numero. Seuraa sitä ensin siellä; India Postin UKK varoittaa, että tiedot ulkomaisilta postihallinnoilta voivat saapua viiveellä.

## India Post -seuranta ei päivity, paketti katosi tai palautui

**Ei skannausta vähään aikaan.** India Post sanoo, ettei puuttuva skannaus tarkoita lähetyksen jääneen lähettämättä: skannauksen näkyminen verkossa voi kestää, useimmiten maaseudulla tai kun se tulee ulkomaiselta postilta. Kun ulkomaille lähtevä paketti näyttää `Aircraft Departure`, tarkista oman postisi seuranta samalla numerolla. Katso [miksi seuranta ei päivity](guide:tracking-not-updating).

**Kadonnut, myöhästynyt tai vahingoittunut.** Tee valitus palvelustandardin umpeuduttua ja 60 päivän kuluessa tapahtumasta ilmoittaen lähetysnumeron; India Postin vakiokäsittelyaika valitukselle on 90 päivää. Kotimaan Speed Post palauttaa maksut viivästyksestä ja maksaa kaksinkertaisen maksun tai ₹1 000, kumpi on pienempi, katoamisesta, anastuksesta tai vahingoittumisesta. EMS-tavarat korvataan niiden arvoon tai 130 SDR:ään saakka, kumpi on pienempi, plus postimaksu, ja yli 5 päivän viivästys julkaistusta normista tuo 5% postimaksusta. International Tracked Packet korvataan arvoon tai ₹1 000:een saakka, kumpi on pienempi. Ostettu verkosta? Ilmoita myös kaupalle: katso [kadonneet paketit](guide:lost-parcel) ja [vahingoittuneet paketit](guide:damaged-parcel).

**Merkitty toimitetuksi, mutta pakettia ei löydy.** Valita alla olevin tavoin tai jokaisessa postitoimipaikassa olevaan valituskirjaan: katso [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received).

**Palautettu.** Verkossa kirjatessaan lähettäjä voi antaa muun palautusosoitteen kuin omansa. Kun India Post näyttää rivin `Item Returned to Sender`, Peek näyttää tilana "Needs attention" lähetyksen paluumatkan ajan ja "Returned to sender", kun lähettäjä on saanut sen takaisin: katso [palautettu lähettäjälle](guide:returned-to-sender).

## India Postin asiakaspalvelunumero ja valitukset

India Postin kanavat, luettu 31. lokakuuta 2026:

- **Asiakaspalvelu (maksuton):** 1800 266 6868. Asiakaspalvelijat vastaavat klo 8–20 Intian aikaa; automaattilinja toimii 24/7 myös sunnuntaisin, pois lukien viralliset pyhäpäivät.
- **Valitukset:** verkossa India Postin sivulla [File a Complaint](https://www.indiapost.gov.in/grievance-redressal/file-a-complaint), jossa voit seurata tilaa, postitoimipaikassa (postinhoitajalle tai Superintendent of Post Offices -virkamiehelle) tai puhelinpalvelussa. Tiliä ei tarvita.
- **Eskalointi:** jos India Post ei ole ratkaissut asiaa kohtuullisessa ajassa, hallituksen Directorate of Public Grievances (dpg.gov.in).

India Post varoittaa sitä jäljittelevistä huijauslinkeistä: käytä vain osoitetta www.indiapost.gov.in äläkä koskaan jaa OTP-koodia tai pankki-, kortti- tai UPI-tietoja linkin kautta. Katso [toimitushuijausviestit](guide:delivery-scam-texts).

## India Post -paketin seuranta Peekillä

[Peek](/) tunnistaa kaksi kirjainta, yhdeksän numeroa ja `IN`-päätteen India Postiksi, kun tarkistusnumero täsmää, ja näyttää "Detected carrier"; "Change"-toiminnolla valitset toisen. Väärällä tarkistusnumerolla se ilmoittaa "This number’s check digit doesn’t add up.": tarkista saamasi numero tai valitse "Track it as typed". India Postin alle merkitty paketti näyttää "Waiting for India Post" ensimmäiseen skannaukseen asti.

Peek ei lue India Postin omaa sivustoa: se lukee India Postin skannaukset MySpeedPostin kautta, joka on India Postin verkkotunnuksen ulkopuolinen seurantasivusto ja hakee ne India Postilta (tai track91:n kautta, joka on MySpeedPostin ylläpitäjän seuranta, kun MySpeedPost ohjaa haun sinne). Kun kopio on yli 30 minuuttia vanha, Peek pyytää MySpeedPostia päivittämään sen ja säilyttää vanhemman kopion, jos päivitys ei onnistu, joten skannaus voi tulla Peekiin viiveellä.

Peek näyttää jokaisen rivin India Postin sanamuodolla toimipaikan ja Intiassa sen PIN-koodin kanssa (track91 ei anna sitä) ja merkitsee toimipaikan kartalle, kun paikka on vahvistettu. Lähtö näkyy muodossa "Aircraft Departure", tai lennon numerolla ja molemmilla lentoasemilla, kun India Post mainitsee reitin. Se luokittelee rivit omiin vaiheisiinsa: epäonnistunut yritys näkyy tilana "Delivery attempted", ja kieltäydytty, vahingoittunut tai kadonnut lähetys tai puutteellinen osoite tilana "Needs attention". Track91:n kautta rivit ovat lyhyempiä: `Dispatched` (vaihtotoimipaikan ulkomaille lähettämä) ja `Aircraft arrival in Transit country` (laskeutunut kauttakulkukeskukseen matkalla) näkyvät tilana "In transit", ja `Delivered` tilana "Delivered". Se jättää pois vastaanottajan nimen, osoitteen ja allekirjoituksen eikä näytä arvioitua toimituspäivää. Peek lukee India Postin skannaukset Intian ajassa ja ulkomaan skannaukset kohdemaan kellossa laskeutumisesta tai ensimmäisestä `(Inb)`-skannauksesta alkaen sekä MySpeedPostin että track91:n kautta, ja näyttää kaikki ajat laitteesi aikavyöhykkeessä; peektracker.com-sivustolla sekä iPhone- ja Android-sovelluksissa historian alla oleva rivi kertoo kyseisen aikavyöhykkeen.

Kun India Post mainitsee kohdemaan tai ei mainitse mitään ja seuraat Intian ulkopuolelta, Peek kysyy samalla `IN`-numerolla myös tuntemaltaan kuljetusyhtiöltä kyseisessä maassa, kuten USPS, Royal Mail, Canada Post, Australia Post, [DHL](carrier:dhl) Saksassa tai [La Poste](carrier:la-poste) Ranskassa. Se siirtyy kyseiseen kuljetusyhtiöön heti, kun sillä on tuoreita skannauksia, ja säilyttää India Postin historian. Peek tuntee kumppanin suurimmassa osassa Eurooppaa ja eräissä muissa maissa, mukaan lukien NZ Post Uudessa-Seelannissa ja Qatar Post Qatarissa, mutta ei Arabiemiraateissa, Kuwaitissa, Omanissa, Singaporessa, Malesiassa tai Sri Lankassa. Se ei kysy India Postilta toisen postin antamaa numeroa: India Postin valinta sille näyttää "doesn’t issue numbers like this one".

Kun pidät paketin auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa jopa 10 minuutin välein ja jopa 2 minuutin välein jakelussa ollessa; muulloin tunnin välein, ja tunnin välein kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier"), sekä 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kahden minuutin tarkistukset käyvät klo 6:00 paikallista aikaa alkaen päivänä, jona paketti menee jakeluun, kun MySpeedPost tai oman postisi seuranta vastaa; luovutuksen jälkeen Peek noudattaa postisi rytmiä. Pelkkien muiden seurantapalvelujen kautta tarkistus tehdään tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja samana päivänä jopa 15 minuutin välein, kun paketti on auki tai ilmoitukset ovat päällä. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Ilmoitukset: "Every scan", "Important steps" tai "Delivery only". Jos paketti pysähtyy India Postilla ollessaan, "Get help from India Post" avaa India Postin Contact Us -sivun. Peek ei voi ottaa puolestasi yhteyttä India Postiin, omaan postiisi tai kauppaan.

## Kysymyksiä India Postin seurannasta

### Miten seuraan India Post Speed Postia tai EMS:ää?

Syötä 13 merkin `IN`-loppuinen viivakoodinumero osoitteessa indiapost.gov.in tai liitä se yllä olevaan kenttään seurataksesi sitä sekä Intiassa että ulkomaisen luovutuksen jälkeen.

### Miksi India Post -seuranta ei päivity?

Skannausten ilmestyminen voi viedä aikaa erityisesti maaseututoimipaikoista tai ulkomaisilta posteilta. Kun ulkomaille lähtevä paketti näyttää `Aircraft Departure`, tarkista kohdemaan kansallinen posti samalla `IN`-numerolla.

### Kauanko India Post Speed Post kestää?

India Postin standardi on 1–2 päivää paikallisesti, 1–3 päivää suurkaupunkien välillä ja 4–5 päivää muualle Intiaan (plus yksi päivä sivutoimipaikalle); 24 Speed Post toimittaa seuraavana päivänä kuudessa suurkaupungissa.

### Miten seuraan ulkomaille lähetettyä India Post -pakettia?

Käytä samaa 13 merkin `IN`-numeroa kohdepostin seurannassa — kuten [USPS](carrier:usps), [Royal Mail](carrier:royal-mail) ([Parcelforce](carrier:parcelforce) EMS:lle), [Canada Post](carrier:canada-post) tai [Australia Post](carrier:australia-post) — tai anna Peekin vaihtaa kyseiseen postiin tuoreiden skannausten tullessa maissa, joissa Peek tuntee sellaisen (ei vielä Arabiemiraateissa, Kuwaitissa, Omanissa, Singaporessa, Malesiassa tai Sri Lankassa).

### Mikä on India Postin asiakaspalvelunumero ja valitusaika?

Soita maksuttomaan numeroon 1800 266 6868 (asiakaspalvelijat 8–20 Intian aikaa; automaatti 24/7 pois lukien viralliset pyhäpäivät) tai tee verkkovalitus osoitteessa indiapost.gov.in 60 päivän kuluessa tapahtumasta palvelustandardin umpeuduttua.

:::sources
- [India Post: Home](https://www.indiapost.gov.in/) – seuranta, tukilinja, huijausvaroitus
- [India Post: Contact Us](https://www.indiapost.gov.in/help&Support/contactus) – maksuton numero, aukioloajat, valitukset postitoimipaikassa
- [India Post: Help and FAQs](https://www.indiapost.gov.in/grievance-redressal/help-faq) – lähetyksen viivakoodi, seurattavat lähetykset, tilat, viivästykset, valitukset, takaisinkutsu ja uudelleenohjaus, palautusosoite
- [India Post: About Us](https://www.indiapost.gov.in/ministry/aboutus) – Department of Posts, postitoimipaikat
- [India Post: Speed Post](https://www.indiapost.gov.in/mail&Parcel/mailproducts/premiumservices/speedpost) – OTP, palvelustandardit, Speed Post Parcel -tekstiviesti, korvaus
- [India Post: 24/48 Speed Post FAQs](https://www.indiapost.gov.in/speedpost/faqs) – seuraavan päivän suurkaupungit, OTP, palautukset
- [India Post: India Post Parcel](https://www.indiapost.gov.in/mail&Parcel/mailproducts/domesticservices/indiapostparcel) – India Post Parcel
- [India Post: International Mail](https://www.indiapost.gov.in/mail&Parcel/mailproducts/internationalservices) – palvelut ulkomaille, DDP viejille
- [India Post: International services](https://www.indiapost.gov.in/mail&Parcel/mailproducts/internationalservices) – EMS, seurattavat pikkupaketit, lentopaketit, korvaus
- [India Post: News and Updates](https://www.indiapost.gov.in/media/newsandupdates) – maakohtaiset ilmoitukset
- [India Post: File a Complaint](https://www.indiapost.gov.in/grievance-redressal/file-a-complaint) – valitukset, eskalointi
- [India Post: Guidelines on Complaint Registration](https://www.indiapost.gov.in/grievance-redressal/guidelines) – milloin ja missä valittaa
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 tulli, €2 käsittelymaksu
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – nimikkeeltä, mikä nimike on
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – skannaussanamuodot (track91 mukaan lukien), mitä Peek lukee ja missä ajassa, miltä postilta se kysyy seuraavaksi
:::
