---
title: Huaya Express seuranta: HYYT-numerot ja missä ne loppuvat
description: Seuraa Huaya Express (华亚运通) -pakettia Guangzhousta: HYYT…GZ-muoto, skannausten merkitykset, miksi päivitykset päättyvät luovutukseen ja tuki.
slug: huaya-express-paketin-seuranta
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) on guangzhoulainen huolitsija, joka toimittaa verkkotilauksia Kiinasta ulkomaille. Huaya ei julkaise numeromuotoa; Peekin tuntemat rahtikirjat ovat `HYYT`, kaksitoista numeroa ja `GZ`: liitä omasi yllä olevaan kenttään tai seuraa 物流跟踪 (logistiikkaseuranta) -linkkiä sivuston hyytgz.com ylävalikossa. Huayan seuranta päättyy merkintään `It has been handed over to the service provider.` tai joidenkin paikallisen kuljetusyhtiön skannausten jälkeen (Yhdysvalloissa ajoittain tilaan `Delivered` asti), eikä se koskaan nimeä kyseistä kuljetusyhtiötä tai sen numeroa lukuun ottamatta Saksan DHL-linjaa ja Meksikon linjaa, joilla se kopioi DHL:n ja J&T Expressin skannaukset, sekä ruotsalaista linjaa, joka mainitsee Early Birdin.

## Huaya Express -seurantanumero: miltä se näyttää

Huaya ei julkaise numeromuotoa. Peekin tuntema rakenne on HYYT, kaksitoista numeroa ja GZ. Esimerkkinumerot, kaikki keksittyjä:

| Numero | Mikä se on |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, kaksitoista numeroa, GZ: Huaya Expressin rahtikirjan muoto. |
| `HYYT00000000017GZ` | Yksitoista numeroa: yksi putosi pois kopioidessa. Kopioi se uudelleen myyjän viestistä. |
| `RR482910576CN` | CN-päätteinen postin seurantanumero: sitä seuraa [China Post](carrier:china-post), ei Huaya. |

Peek lukee numeron välilyönneillä tai ilman, isoilla tai pienillä kirjaimilla.

**Numeron saaminen.** Huaya toimii kauppojen puolesta: sen etusivu mainitsee Shopify-kaupat, Vovan, DHgaten (敦煌) ja Facebook-myyjät. Numero tulee siis kaupalta, josta tilasit; jos et ole vielä saanut sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number). Huayan seuranta hyväksyy myös kaupan tilausviitteen täsmälleen siinä muodossa kuin kauppa sen kirjoitti, väliviivoineen kaikkineen.

**Seurantalinkki IP-osoitteella.** Huayan seuranta ei ole osoitteessa hyytgz.com vaan numeerisessa osoitteessa salaamattoman HTTP:n yli. Liitä sinne osoittava linkki, jossa on `trackIndex.htm`, `documentCode=` ja numerosi, suoraan Peekiin. Sivuston alatunnisteen 物流跟踪 -linkki avaa sen sijaan 17TRACK-seurantapalvelun.

## Huaya Express -seurantatilojen selitykset

Huayan seurannasta on kiinan- ja englanninkielinen versio. Peekin tuntemat skannausrivit siitä ovat englanniksi, lukuun ottamatta varastovastaanottoa ja joitakin myöhempiä lentoasemaa, lentoa, tullia ja luovutusta koskevia rivejä, jotka voivat tulla kiinaksi, sekä yhtä Ruotsista tulevaa riviä ruotsiksi. Siinä järjestyksessä kuin paketti saa ne:

| Huaya sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Shipping Label Created` | Maassasi toimittavan kuljetusyhtiön osoitekortti on olemassa: pelkät tilaustiedot, paketti ei ole vielä Huayalla. |
| `Shipment not yet received or processed` | Samoin toimittavan kuljetusyhtiön rivi, välitetty ennen kuin paketti saapuu Huayan vastaanottopisteeseen: sillä kuljetusyhtiöllä on vain tilaustiedot, eikä paketti ole vielä Huayallakaan. |
| `Package received & scanned at warehouse`, `到达收货点` | Paketti on Huayan Guangzhoun varastossa: ensimmäinen skannaus sen hallussa. Kiinankielinen rivi kertoo sen saapuneen vastaanottopisteeseen. |
| `Package departed from the warehouse` | Se on lähtenyt tuosta varastosta. |
| `Customs export clearance completed` | Manner-Kiina on tullannut sen vientiin. Maasi tuontitarkastus tulee myöhemmin. |
| `Package handed over to airline` | Luovutettu lentoyhtiölle kansainvälistä osuutta varten. |
| `Shipment Announced` | Huaya on ilmoittanut maassasi toimittavalle kuljetusyhtiölle. Kyseinen kuljetusyhtiö ei ole vielä vastaanottanut sitä. |
| `Package in transit to destination country` | Matkalla maahasi. |
| `Package arrived at destination country` | Se on saapunut maahasi. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Maasi tulli on päästänyt sen läpi; paikallisen kuljetusyhtiön on vielä noudettava se. |
| `It has been handed over to the service provider.` | Paikallinen kuljetusyhtiö on noutanut sen. Huaya ei mainitse kyseistä kuljetusyhtiötä eikä sen numeroa, ja Peekin tämän jälkeen tuntemat rivit ovat yhdysvaltalaisen kuljetusyhtiön skannauksia: `Arrived at Origin Hub` sen ensimmäisessä keskuksessa Chicagon O'Haren lentoaseman luona, sitten `Departed Origin Hub`, `Arrived at Destination Hub` (sinua lähin keskus), `Departed Destination Hub`, `Arrived At Warehouse`, sen varasto ennen jakelukierrosta, `Out for Delivery`, itse kierros ("Out for delivery" Peekissä), ja `Delivered`, paikkakunnallasi ("Delivered" Peekissä). |
| `Din leverans ?r bokad med Early Bird.` | Ruotsiksi "Toimituksesi on varattu Early Birdille": Ruotsissa paketin toimittaa [Early Bird](carrier:early-bird). Huayan seuranta kirjoittaa sanan `är` kirjaimen `ä` muodossa `?`. |

Huayan ajat tulevat ilman aikavyöhykettä: ne ovat Pekingin aikaa, lukuun ottamatta sen kopioimia DHL-skannauksia ja yhdysvaltalaisen kuljetusyhtiön skannauksia yhdysvaltalaisessa kaupungissa, jotka säilyttävät skannauspaikan kellonajan, sekä Meksikon linjalla kopioituja J&T Express -skannauksia, jotka ovat Méxicon ajassa. Jos seurannalla ei ole mitään numerolle, sen 参考号 (viite) -sarake toistaa numeron ja loppurivi jää tyhjäksi.

## Kuka toimittaa Huaya Express -paketit

Huayan seurantatiedot eivät mainitse toimittavaa yritystä eivätkä toista numeroa lukuun ottamatta DHL:ää Saksan linjan kopioiduissa DHL-skannauksissa, J&T Expressiä Meksikon linjan kopioiduissa skannauksissa sekä Early Birdiä ruotsalaisessa rivissä. Sen verkkosivustokaan ei ratkaise asiaa: myyjille suunnatut sivut ovat ristiriidassa keskenään. Iso-Britannian linjan sivu päättyy USPS:ään, ja Australian linjan sivu lennättää paketin Yhdysvaltoihin USPS:lle. Pakettisi toimittava kuljetusyhtiö on se, jonka myyjä nimeää, joten kysy myyjältä tuo kuljetusyhtiö ja sen seurantanumero. Tuontimaksut käsitellään sivulla [tulliin jääneet paketit](guide:customs).

## Huaya Express -paketti ei saavu tai seuranta on jumissa

**Viimeinen rivi `It has been handed over to the service provider.`** Huayan seuranta ei välttämättä lisää mitään sen jälkeen: tähän mennessä nähdyt myöhemmät rivit ovat yhdysvaltalaisen kuljetusyhtiön skannauksia merkinnästä `Arrived at Origin Hub` merkintään `Delivered` asti. Paketti kulkee nyt paikallisen kuljetusyhtiön omalla numerolla: kysy myyjältä kuljetusyhtiö ja tuo numero ja seuraa sitä siellä. Taustaa sivulla [Kiinasta tulevan paketin seuranta](guide:tracking-from-china).

**Odottaminen tuontitullirivin jälkeen.** Tullaus on tehty ja paketti odottaa paikallisen kuljetusyhtiön noutoa. Jos useita päiviä kuluu ilman luovutusriviä, kerro myyjälle. Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating).

**Ei tulosta.** Peek tulkitsee Huayan vastauksen tuntemattomalle numerolle (yllä) niin, että Huaya listaa lähetyksen, jolla ei vielä ole skannausta: Peek jatkaa tarkistamista ja näyttää "Waiting for Huaya Express" pyytämättä tarkistamaan numeroa. Tarkista siis itse syöttämäsi tunnus myyjän viestistä: HYYT, kaksitoista numeroa, GZ. Jos se on oikein eikä Huayalla vieläkään ole mitään, pyydä myyjää vahvistamaan, että paketti varattiin Huayalta.

**Myöhässä, kadonnut tai palautettu.** Huayan reklamaatioehdot on kirjoitettu sen kanssa varaaville kaupoille, ei sinulle. Pyydä myyjältä uutta pakettia tai hyvitystä, ja jos myyjä lakkaa vastaamasta, avaa riita-asia markkinapaikalla, josta ostit. Katso [kadonneet paketit](guide:lost-parcel), [palautettu lähettäjälle](guide:returned-to-sender) ja [toimitettu mutta ei vastaanotettu](guide:delivered-not-received).

## Huaya Express -yhteysnumero ja asiakaspalvelu

Mitä hyytgz.com listaa, kaikki kiinaksi:

- **Puhelin**: 18039073131, jota sivusto kutsuu yrityksen palvelunumeroksi (公司服务热线), 19927659392 ja yhteystietosivulla 15659593733 (myös WeChatissa). Ne ovat kiinalaisia matkapuhelinnumeroita: lisää +86 soittaessasi Manner-Kiinan ulkopuolelta. Aukioloaikoja tai kieliä ei mainita.
- **Sähköposti**: 2065332407@qq.com, QQ Mail -osoite merkittynä yrityksen sähköpostiksi (公司邮箱).
- **Lomake**: 投诉建议 (valitukset ja ehdotukset) -sivu kysyy nimeäsi, matkapuhelinnumeroasi, sähköpostiosoitettasi ja viestiäsi.
- **Sijainti**: Guangzhoun Baiyunin alue (广州市白云区), kuten sivujen alatunniste ilmoittaa.

Sivut 关于我们 (meistä) ja 服务网点 (toimipisteet) eivät sisällä muuta kuin otsikon, eikä yhtään sivua ole kirjoitettu vastaanottajille. Aloita kaupasta kaikessa tilaustasi koskevassa.

## Seuraa Huaya Express -pakettia Peekillä

Liitä HYYT…GZ-numero tai linkki Huayan seurantaan niin, että numero on kohdan `documentCode=` jälkeen, ja [Peek](/) kirjaa sen heti Huaya Expressin alle: Peekin luettelossa tuo rakenne kuuluu yksin Huayalle. Kaupan tilausviite ei näytä miltään tietyltä, mutta Peek seuraa yli 5 500 kuljetusyhtiötä: syötä viite ja valitse sitten Huaya Express kohdasta "Change" (myös 华亚运通 tai GZHY tuovat sen esiin). Jo lisäämälläsi paketilla käytä valintaa "Change carrier". Peek näyttää silloin myös numeron, jolla Huaya seuraa tilausta. Peek kuitenkin pudottaa väliviivat pois, joten hae väliviivoja sisältävää viitettä Huayan omasta seurannasta.

Peek hakee päivityksensä Huayan omasta seurannasta: jokainen rivi Huayan omin sanoin paikkakuntineen kun sellainen on, sekä kohdemaa. Osoitekorttirivi ja `Shipment not yet received or processed` näkyvät tilana "Label created", varastoskannaus tilana "Received by carrier", yllä mainitut myöhemmät rivit tilana "In transit" ja yhdysvaltalaisen kuljetusyhtiön `Out for Delivery` sekä `Delivered` tiloina "Out for delivery" ja "Delivered". Ajat muunnetaan Pekingin ajasta laitteesi aikavyöhykkeelle (DHL:n kopioidut skannaukset ja yhdysvaltalaisen kuljetusyhtiön skannaukset yhdysvaltalaisessa kaupungissa skannauspaikan ajasta, J&T Expressin kopioidut skannaukset Méxicon ajasta); sivustolla peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja sen nimeen. Jos Huayan seuranta näyttää rivin, jonka kellonaika ei ole vielä koittanut Pekingissä, Peek jättää sen skannauksista pois siihen saakka. Peek pidättää myös rivin, jonka tietue näyttää kirjoitetuksi yli kaksitoista tuntia ennen sen kantamaa aikaa tai yli kuusi tuntia sitä ennen samalla sekunnilla tällaisen rivin kanssa: se on ennuste, ei skannaus. Historia alkaa silloin tekstillä "Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.", kunnes paketti on toimitettu tai palautettu, ja "Show them" listaa nämä rivit harmaina, jokaisen kohdalla "Predicted for" ja sen päivä, kun päivä on vielä edessä, ja "Written in advance for", kun se on ohi; niitä ei koskaan lasketa skannaukseksi, eivätkä ne muuta tilaa tai lähetä ilmoitusta. Jos jokin niistä on toimitus, jonka aika on tullut, eikä mikään skannaus kerro, että paketti on toimitettu tai palautettu, Peek lisää tilan alle: "Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express." Huaya ei anna toimituspäivää, joten Peek ei näytä sellaista.

Huayan tiedot eivät anna Peekille toimittavaa yritystä tai numeroa seurattavaksi, joten Peek pysyy Huayan seurannassa, jonka historia päättyy luovutusriviin tai yhdysvaltalaisen kuljetusyhtiön skannauksiin sen jälkeen, ajoittain toimitukseen asti; vain Saksan DHL-linjalla tai Meksikon linjalla se jatkuu Huayan kopioimilla DHL- tai J&T Express -skannauksilla. Lopun seuraamiseksi lisää myyjältä saamasi paikallisen kuljetusyhtiön numero toiseksi paketiksi.

Peek laskee molemmat tullirivit kuljetuksessa oleviksi, koska ne kertovat tullauksesta eivätkä pidättämisestä, mutta kiinankielisen rivin `航班落地，清关中` (laskeutunut, tullaus käynnissä) tilaksi "At customs". Huayan omista riveistä "Important steps" (toimitus, nouto, tulli, epäonnistuneet yritykset ja palautukset) ilmoittaa siis vain tuosta yhdestä, ja "Delivery only" pysyy hiljaa. DHL:n ja J&T Expressin kopioidut skannaukset sekä yhdysvaltalaisen kuljetusyhtiön skannaukset ilmoittavat kuten minkä tahansa kuljetusyhtiön: jakelukierros ja toimitus myös asetuksella "Delivery only".

## Kysymyksiä Huaya Express -seurannasta

### Mikä on Huaya Express (华亚运通)?

Se on 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), guangzhoulainen huolitsija, joka toimittaa Shopify-kauppojen, Vovan, DHgaten ja Facebook-myyjien lähetyksiä. Sen sivustolla kerrotaan, että se käyttää pääasiassa China Postia, omia tullit sisältäviä linjojaan Yhdysvaltoihin ja Eurooppaan, herkkien tavaroiden linjoja sekä neljää suurta pikakuljetusyhtiötä.

### Miltä Huaya Express -seurantanumero näyttää?

Huaya ei julkaise numeromuotoa; Peekin tuntemat rahtikirjat ovat 18 merkkiä pitkiä: `HYYT`, kaksitoista numeroa ja `GZ`. Liitä se yllä olevaan kenttään Peekissä (joka tunnistaa Huaya Expressin heti) tai avaa Huayan seuranta ylävalikon 物流跟踪 -linkin kautta osoitteessa hyytgz.com.

### Miksi Huaya-seurantani on pysähtynyt kohtaan "It has been handed over to the service provider."?

Huayan osuus päättyy, kun maasi paikallinen kuljetusyhtiö noutaa paketin tuontitullauksen jälkeen. Huaya ei mainitse kyseistä kuljetusyhtiötä eikä sen numeroa edes välittäessään yhdysvaltalaisen kuljetusyhtiön skannauksia (ajoittain tilaan `Delivered` asti); vain Saksan DHL-linja ja Meksikon linja, joiden DHL- ja J&T Express -skannaukset se kopioi, sekä Early Birdin nimeävä ruotsalainen linja kertovat toimittajan. Kysy myyjältä kuljetusyhtiö ja sen numero.

### Kehen otan yhteyttä kadonneesta tai viivästyneestä Huaya Express -paketista?

Ota yhteyttä kauppaan tai markkinapaikkaan, josta ostit: Huayan reklamaatioehdot on kirjoitettu lähettäjille, ja hyytgz.com listaa vain kiinalaiset matkapuhelinnumerot (`18039073131`, `19927659392`, `15659593733`), QQ Mail -osoitteen (`2065332407@qq.com`) ja valituslomakkeen, kaikki kiinaksi, eikä yhtään vastaanottajille kirjoitettua sivua.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (etusivu)](http://hyytgz.com/) – yrityksen nimi ja logo, palvellut kaupat, pääpalvelut, 物流跟踪 -linkit (seuranta kiinaksi ja englanniksi, 17TRACK), palvelunumero, yrityksen sähköposti, Baiyunin osoite
- [Huaya Express: 欧洲双清包税小包 (Euroopan ja Ison-Britannian linjat)](http://hyytgz.com/ywfw.php?id=21) – Ison-Britannian linjat yhdysvaltalaisella tekstillä päättyen USPS:ään; reklamaatioehdot lähettäjille
- [Huaya Express: 澳大利亚专线小包 (Australian linja)](http://hyytgz.com/ywfw.php?id=27) – Australian linja lennettynä Yhdysvaltoihin USPS:lle; reklamaatioehdot lähettäjille
- [Huaya Express: 投诉建议 (valitukset ja ehdotukset)](http://hyytgz.com/message.php) – lomakkeen kentät
- [Huaya Express: 关于我们 (meistä)](http://hyytgz.com/about.php) – ei sisältöä
- [Huaya Express: 服务网点 (toimipisteet)](http://hyytgz.com/outlets.php) – ei sisältöä
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – englanninkielinen yrityksen nimi, seurantaosoite ja linkit, HYYT-muoto, skannaustekstit ja merkitykset (yhdysvaltalaisen kuljetusyhtiön tilaan `Delivered` asti, toimittavan kuljetusyhtiön rivi ennen vastaanottopistettä), Pekingin kello (paikallinen kello DHL:n kopioiduille skannauksille ja yhdysvaltalaisen kuljetusyhtiön skannauksille yhdysvaltalaisessa kaupungissa, Méxicon aika J&T Expressin kopioiduille skannauksille), tarkistuksen jälkeiselle ajalle päivätyt rivit, tuntemattoman numeron vastaus, haku viitteellä, toimittavaa kuljetusyhtiötä ei nimetty, mitä Peek näyttää
:::
