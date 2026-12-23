---
title: PostNL seuranta: numerot, tilat ja toimitus ulkomaille
description: PostNL seuranta Alankomaiden ulkopuolella: mitä NL- ja 3S-numerot tarkoittavat, mitä postnl.postin tilat sanovat, kuka toimittaa ja keneltä kysyä.
slug: postnl-paketin-seuranta
published: 2026-12-03
updated: 2026-12-24
---

PostNL on Alankomaiden posti. Se lähettää alankomaalaisten kauppojen paketteja ja kirjeitä ulkomaille, ja kansainvälisen yksikkönsä Spring GDS:n kautta se kuljettaa verkkokauppiaiden paketteja ympäri maailmaa. Molempia seurataan PostNL:n kansainvälisellä sivustolla [postnl.post](https://postnl.post/) tai yllä olevassa kentässä. Omassa maassasi paketin toimittaa paikallinen kuljetusyhtiö, usein kansallinen posti. Numero on kaupan toimitusvahvistussähköpostissa tai tilaussivullasi.

## PostNL-seurantanumero: miltä se näyttää

PostNL käyttää kehittäjädokumentaationsa mukaan kahdenlaisia viivakoodeja. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `CW000000005NL` | Kaksi kirjainta, 9 numeroa ja sitten NL: PostNL:n kansainvälinen postilähetysnumero. C-alkuinen on paketti EU:n ulkopuoliseen maahan, kuten Isoon-Britanniaan, Yhdysvaltoihin, Kanadaan tai Australiaan. |
| `LA000000005NL` | L: pikkupaketti tai kirje seurannalla. `LW` on sama palvelu. |
| `RI000000005NL` | R: kirjattu kirje. `RF` on sama palvelu. |
| `UL000000005NL` | U: seuraamaton lähetys. Älä laske sen varaan, että maassasi tulee skannauksia. |
| `3SABCD000000000` | 3S, kirjaimista koostuva asiakaskoodi ja sitten numeroita, yhteensä 15 merkkiä: PostNL:n pakettiviivakoodi. |
| `3SABCD0000000` | Sama viivakoodi 13-merkkisessä muodossaan. PostNL käyttää sitä Parcel EU -palvelussaan, joka kuljettaa paketteja Alankomaista muihin EU-maihin, kuten Irlantiin. |

NL-numeron yhdeksästä numerosta viimeinen on tarkistusnumero, joten yksi väärä numero tekee numerosta yleensä virheellisen.

postnl.post hyväksyy kerralla jopa 150 numeroa. Se vastaa NL-numeroihin ja 15-merkkisiin 3S-viivakoodeihin, mutta hylkää 13-merkkiset viestillä "The shipment barcode was incorrect.". Niiden kohdalla – esimerkiksi Irlantiin lähtevässä Parcel EU -viivakoodissa – kysy kaupalta kumppanin numeroa. Kun kauppa tilaa Parcel EU -etiketin, PostNL antaa sille sen ulkomaisen kumppanin viivakoodin, joka toimittaa paketin, ja tätä viivakoodia voi seurata kumppanilla. Se voi vielä muuttua paketin ollessa Alankomaissa.

## PostNL-seurantatilojen selitykset

postnl.post näyttää etenemispalkin `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered` ja sen alla skannaukset englanniksi. Useimmat skannaukset mainitsevat maan, jossa ne tapahtuivat. Rivit, joihin törmäät, suunnilleen järjestyksessä:

| postnl.post sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Pre-advised`, `Preparing` | Lähettäjä on tilannut kuljetuksen ja lähettänyt tiedot PostNL:lle. Paketti ei välttämättä ole vielä PostNL:llä. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL on ottanut vastaan lähettäjän erän; oman lähetyksesi erillinen skannaus voi vielä olla tulossa. |
| `The item is received by PostNL` | PostNL on skannannut lähetyksesi. Tämä voi tulla päiviä vastaanottokeskuksen rivin jälkeen. |
| `Departed`, `Transit` | Matkalla maiden välillä, usein lentoteitse. |
| `Arrived` | Saapunut reittinsä varrella olevaan maahan, yleensä sinun maahasi. |
| `Customs` | Tullissa kohdemaassa. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Lajiteltavana skannauksen vieressä näkyvässä maassa. |
| `The item is at the local delivery office` | Toimipaikassa, joka toimittaa sen. |
| `The item is out for delivery` | Matkalla luoksesi. |
| `Driver is en route to the pickup location` | Matkalla noutopisteeseen, ei ovellesi. |
| `Pick-up point` | Odottaa sinua noutopisteessä. |
| `Unsuccesfull`, `Undelivered` | Toimitusyritys epäonnistui. Kirjoitusasu on PostNL:n oma. |
| `Undeliverable item, has been returned to shipper` | Se palaa takaisin lähettäjälle. |
| `The item has been returned and arrived at PostNL` | Palautus on saapunut PostNL:lle. |
| `Delivered` | Toimitettu. |

`The shipment barcode was not found.` tarkoittaa, ettei postnl.postilla ole vielä mitään sillä numerolla tai jokin merkki on väärin. "Destination: unknown" tulossivulla tarkoittaa, ettei yksikään skannaus ole vielä nimennyt kohdemaata. Jos annat Peekille toimituspostinumeron 3S-viivakoodille tai S10-numerolle (kuten NL-numerolle), se lukee myös PostNL:n omaa seurantaa, jonka rivit poikkeavat: PostNL:n ulkomaille toimittamalle paketille `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (jakelussa) ja `We missed you; we’ll try again` (epäonnistunut toimitus).

## Kuka toimittaa PostNL-paketit sinun maassasi

PostNL tai Spring GDS kuljettaa paketin maahasi. Spring GDS sanoo, että se "hallinnoi kansainvälistä osuutta, kun taas paikallinen kumppani huolehtii lopullisesta toimituksesta", ja että paketin saavuttua maahasi "se luovutetaan usein paikalliselle postipalvelullesi (esim. USPS, Royal Mail, Correos)".

- **Yhdysvallat**: [USPS](carrier:usps). Ulkomailta tulevaa lähetystä koskeva tiedustelu kulkee lähettäjän kautta, joka asioi oman postinsa kanssa. Yhdysvaltain mantereelle ja Puerto Ricoon meneville yrityspaketeille kauppa allekirjoittaa lisäsopimuksen, jonka avulla PostNL voi tullata lähetyksen ja maksaa tuontitullit etukäteen sen puolesta.
- **Iso-Britannia**: [Royal Mail](carrier:royal-mail), yksi paikallisista posteista, jotka Spring GDS mainitsee.
- **Irlanti**: [An Post](carrier:an-post) postilähetyksille. Parcel EU -viivakoodi menee sen sijaan PostNL:n kumppanille Irlannissa, jota PostNL ei nimeä.
- **Kanada**: [Canada Post](carrier:canada-post). Jos sen Track-työkalu ei näytä mitään, Canada Post pyytää sinua pyytämään lähettäjää selvittämään asian oman maansa postin kanssa.
- **Australia**: [Australia Post](carrier:australia-post).

NL-numero noudattaa UPU:n S10-standardia, numerointia jonka postit jakavat vaihtamilleen lähetyksille, joten voit kokeilla sitä oman postisi sivulla paketin saavuttua. Seuraamaton `UL`-lähetys ei välttämättä näytä siellä mitään.

Toimitusyritykset, saapumisilmoitukset ja säilytysaika noudattavat paikallisen kuljetusyhtiösi sääntöjä; katso [epäonnistunut toimitus](guide:missed-delivery) ja [noutamatta jääneet paketit](guide:uncollected-parcel). Tullit ja maksut löytyvät oppaasta [tulliin jääneet paketit](guide:customs).

## PostNL-paketti ei päivity, kadonnut tai palautettu

**Ei skannauksia vielä.** `Pre-advised` tai `Preparing` tarkoittaa, että myyjä on tilannut kuljetuksen mutta ei ehkä vielä luovuttanut pakettia. Spring GDS neuvoo odottamaan 24–48 tuntia numeron saamisesta ensimmäiseen skannaukseen.

**Jumiutunut matkalle.** Tilan `Departed` tai `Transit` jälkeen lento- tai merikuljetuksessa oleva paketti ei saa skannauksia ennen saapumistaan, ja tulli pitää paketteja usein useita päiviä. Kokeile sitten samaa numeroa kansallisessa postissasi. Kun neljään päivään ei ole tullut uutta skannausta tilassa "Label created", "Received by carrier" tai "In transit", Peek näyttää listassasi viimeisimmän skannauksen päivän ("No tracking update since Mon 12 Oct") ja pakettisivulla tekstin: "Parcels often go quiet on long flights, at customs or over a weekend.", mukana "Get help from PostNL" -linkki PostNL:n asiakaspalveluun. Kolmen skannauksettoman viikon jälkeen sivulla lukee sen sijaan: "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Lisää oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating). Paketti, jolla on vain `Pre-advised` tai `Preparing`, ei saa kumpaakaan huomautusta: seuraavasta päivästä alkaen Peek näyttää "The sender hasn’t handed it to PostNL yet."

**Toimitettu, mutta ei perillä.** Spring GDS suosittelee tarkistamaan naapureilta, turvallisista paikoista kuten kuistilta tai autotallista sekä mahdollisesta vastaanotosta. Se toteaa myös, että kuljetusyhtiöt merkitsevät lähetyksen joskus toimitetuksi jopa 24 tuntia ennen todellista saapumista. Ota sen jälkeen yhteyttä myyjään. Katso [merkitty toimitetuksi, mutta ei vastaanotettu](guide:delivered-not-received).

**Kadonnut tai vahingoittunut.** Kerro myyjälle heti ja valokuvaa vaurioitunut pakkaus: myyjä tarvitsee kuvat tehdäkseen korvausvaatimuksen Spring GDS:lle. Katso [kadonnut paketti](guide:lost-parcel).

**Palautettu.** Pyydä myyjää lähettämään tilaus uudelleen tai hyvittämään se. Spring GDS mainitsee yleisiksi syiksi "Incorrect Address" ja "Unclaimed" säilytysajan jälkeen ja toteaa, ettei palautusta voi pysäyttää sen alettua. Katso [palautettu lähettäjälle](guide:returned-to-sender).

## PostNL yhteystiedot ja asiakaspalvelu

Tiedot luettu 22. lokakuuta 2026:

- **postnl.post**: "Questions about your delivery outside The Netherlands? Please contact your webshop." Alankomaiden sisäisissä toimituksissa sivu ohjaa PostNL:n asiakaspalveluun.
- **Spring GDS**: ei voi keskustella lähetyksistä kuluttajien kanssa tietosuojan ja myyjien kanssa tehtyjen sopimusten vuoksi. Tili kuuluu myyjälle, ja myyjä käynnistää selvitykset Spring GDS:n kanssa.
- **Paikallinen kuljetusyhtiösi**: epäonnistuneessa toimituksessa tai uuden toimituspäivän sopimisessa ota yhteyttä suoraan siihen; Spring GDS ei voi järjestää paikallisia uudelleentoimituksia.

Kaikessa muussa nopein reitti on kauppa tai kauppapaikka, josta ostit.

## Seuraa PostNL-pakettia Peekillä

[Peek](/) tunnistaa voimassa olevalla tarkistusnumerolla varustetut NL-numerot ja nelikirjaimisen asiakaskoodin sisältävät 3S-viivakoodit heti. Kolmikirjaiminen 3S-viivakoodi menee [DHL eCommerce Netherlandsille](carrier:dhl-ecommerce-nl), vaikka PostNL:n omatkin ohjeet näyttävät kolmikirjaimisia koodeja. Lyhyemmällä asiakaskoodilla Peek ei voi tunnistaa yhtiötä pelkän muodon perusteella (kahdella kirjaimella se kysyy myös DHL eCommerce Netherlandsilta): liitä se silti, Peek seuraa yli 5 500 kuljetusyhtiötä. Tarkistuksen aikana se näyttää "Checking tracking services…"; jos esiin tulee väärä yhtiö, valitse PostNL kohdasta "Change". Linkit osoitteista postnl.post (`/track?barcodes=`) ja mailingtechnology.com, Spring GDS:n seurannasta (`/tracking?tn=`), luetaan PostNL:ksi. 3S-viivakoodille tai S10-numerolle lomake tarjoaa myös valinnaisen kentän "Delivery postcode": "PostNL shows a parcel sent within the Netherlands only with the delivery postcode." Sen ja Alankomaiden ulkopuolisen postinumeron maan avulla Peek kysyy ensin PostNL:n omalta seurannalta; ilman sitä kysytään muista lähteistä.

Peek lukee postnl.postia sekä PostNL:n omaa seurantaa, kun annoit postinumeron. Se näyttää tilan, historian jokaisen skannauksen maan kera, toimitusajan ja kohdemaan. Skannausajat näytetään laitteesi aikavyöhykkeessä (osoitteessa peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja aikavyöhykkeen nimeen); usean aikavyöhykkeen maissa, kuten Yhdysvalloissa, Kanadassa ja Australiassa, Peekin on oletettava yksi aikavyöhyke, joten skannaus voi heittää muutamalla tunnilla. PostNL ei kerro lähettäjää. Arvioidun toimituspäivän tai aikaikkunan antaa vain PostNL:n oma seuranta, kun postinumero on annettu. NL-numerolle Peek kysyy heti PostNL:n nimettyä kohdemaan saman numeron kyseisen maan kansalliselta postilta, kuten Royal Maililta tai USPS:ltä, ja vaihtaa siihen, kun sieltä tulee tuoreempaa edistymistä. postnl.post kutsuu 13-merkkisiä 3S-viivakoodeja virheellisiksi, joten niille ilman postinumeroa Peek etsii pakettia [yleisten seurantapalveluiden](guide:universal-tracker) kautta.

Kun paketti on sinulla auki tai toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa PostNL:n enintään 30 minuutin välein, myös jakelussa; muutoin sekä kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä tilaa "Label created" tai "Received by carrier") se tarkistaa tunnin välein, ja seitsemän uutisettoman päivän jälkeen tilassa "Label created" 6 tunnin välein. Käsin päivittäminen odottaa samat 30 minuuttia. Kun toinen kuljetusyhtiö ottaa toimituksen haltuunsa, Peek noudattaa toimittavan yhtiön tahtia. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Peek voi ilmoittaa sinulle jokaisesta skannauksesta, tärkeistä vaiheista tai vain toimituspäivänä. Se ei voi ottaa yhteyttä PostNL:ään tai kauppaan puolestasi.

## Kysymyksiä PostNL-seurannasta

### Missä PostNL-pakettini on?

Viimeisin skannaus kertoo sen vaiheen ja maan, jossa se on. Kun skannaus näyttää oman maasi, kokeile samaa numeroa kansallisen postisi sivulla: siellä on yleensä tarkemmat paikalliset skannaukset.

### Mitä tarkoittaa "The shipment barcode was incorrect"?

postnl.post ei hyväksy kyseistä viivakoodia. Se on yleensä 13-merkkinen 3S-viivakoodi, PostNL:n Parcel EU -muoto. Kysy kaupalta toimittavan kumppanin numeroa ja seuraa sitä kumppanilla.

### Kuka toimittaa PostNL-paketit Yhdysvalloissa tai Isossa-Britanniassa?

Yleensä kansallinen posti. Spring GDS, PostNL:n kansainvälinen yksikkö, kertoo, että maahasi saapuva paketti luovutetaan usein paikalliselle postipalvelulle, kuten USPS:lle tai Royal Mailille. Kun skannaus näyttää oman maasi, kokeile samaa NL-numeroa kyseisen postin sivulla.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 numeroa, etenemispalkki, skannaustekstit, vastaukset "not found" ja "incorrect", kohdemaa, ota yhteyttä verkkokauppaasi
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13- tai 15-merkkiset 3S-viivakoodit, kirjainasiakaskoodi, S10-alue NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13-merkkinen 3S ja kohdemaat, kumppanin viivakoodi, Parcel Non-EU C ja CW, LA/LW, RI/RF, UL, Yhdysvaltain lisäsopimus tullaukselle ja ennakkoon maksetuille tulleille
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – osa PostNL-konsernia, rajat ylittävä verkkokauppa
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – paikallinen postipalvelu, paikallinen kumppani, numeromuoto, ensimmäinen skannaus, kuljetus- ja tullitauot, toimitettu mutta ei vastaanotettu, korvausvaatimukset, palautukset, uudelleentoimitukset, ei kuluttajayhteyttä
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – seurantakysymykset verkkokaupalle
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – lähettäjä selvittää oman postinsa kanssa
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – Yhdysvaltain ulkopuolinen lähettäjä asioi oman postinsa kautta
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – postien yhteinen numerointi, tarkistusnumero
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mitä Peek lukee ja näyttää
:::
