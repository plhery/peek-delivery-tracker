---
title: Jifan-seuranta: JFGJ-numerot, skannaukset ja Pekingin aika
description: Seuraa Jifan-pakettia (吉凡国际物流) Kiinasta Yhdysvaltoihin: JFGJ…CN-muoto, tilaselitykset, UPS-toimitus, Pekingin aika ja yhteys myyjään.
slug: jifan-paketin-seuranta
published: 2026-12-05
updated: 2026-12-05
---

Jifan — Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司, tai 吉凡国际物流) — on vuonna 2017 perustettu shenzheniläinen logistiikkayhtiö, joka kuljettaa paketteja Kiinasta Yhdysvaltoihin lento- ja merirahtina; yhtiön mukaan UPS toimittaa sen enintään 68 kg painavat paketit Yhdysvalloissa. Sen seurantanumerot noudattavat muotoa `JFGJ` + yhdeksän numeroa + `CN`. Liitä omasi yllä olevaan kenttään tai hae sitä isoilla kirjaimilla [Jifanin seurannasta](https://www.szjf56.cn/index/tracknumber/track).

## Jifan-seurantanumero: miltä se näyttää

Jifanin sivusto ei kuvaa numeroitaan, mutta niillä on yksi kiinteä muoto. JFGJ muodostuu yhtiön nimikirjaimista: 吉凡国际, Jifan Guoji, "Jifan International". Kaikki alla olevat esimerkit ovat keksittyjä:

| Numero | Mikä se on |
| --- | --- |
| `JFGJ482910573CN` | JFGJ, yhdeksän numeroa ja CN: Jifanin numero. |
| `JFGJ48291057CN` | Vain kahdeksan numeroa: ei Jifanin muotoa, eikä Peek tunnista Jifania. Tarkista puuttuva numero. |
| `RR482910576CN` | Kaksi kirjainta, yhdeksän numeroa ja CN: [China Postin](carrier:china-post) numero, ei Jifanin, samasta CN-päätteestä huolimatta. |

Sivustolla peektracker.com yhtä numeroa liian lyhyt JFGJ…CN-numero saa huomautuksen: "This starts like a Jifan tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." Peekissä pienillä kirjaimilla, välilyönneillä ja viivoilla ei ole merkitystä. Jifanin seurannassa kirjoita numero isoilla kirjaimilla ilman välilyöntejä.

**Mistä sen löytää.** Myyjän lähetysviestistä tai tilaussivultasi. Jos et löydä sitä, katso [miten löydät seurantanumerosi](guide:find-tracking-number).

**Jifanin sivustolla.** Seurannassa, 快件跟踪 (pakettiseuranta), on painike 跟踪(Track). Siihen voi syöttää enintään 20 numeroa kerrallaan, ja se löytää vain viimeisten kahden kuukauden paketit.

## Jifanin seurantatilojen merkitykset

Jifanin seuranta on kiinaksi, mutta seurantarivit (轨迹) ovat englanniksi uusin ylimpänä, jokaisessa kellonaika (时间). Niiden yläpuolella yhteenvetorivi kertoo määränpään (目的地), tilan (状态) ja uusimman rivin. Kaksi tilaa, jotka siellä voivat näkyä:

| Seuranta sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `运输途中` | Kiinaksi "matkalla". Lue alla olevat rivit nähdäksesi, missä paketti oikeasti on. |
| `查询不到` | Kiinaksi "ei löydy". Seurannassa ei ole tällä numerolla pakettia, eikä rivejä näy. |

Sitten tulevat Jifanin omat vaiheet Kiinassa tilaustiedoista ulkomaanlentoon asti. Yksikään niistä ei kerro paikkaa. Siinä järjestyksessä, jossa paketti ne yleensä kohtaa:

| Jifan sanoo | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Order information received` | Myyjä lähetti paketin tiedot Jifanille. Paketti ei ole vielä Jifanilla. | "Label created" |
| `Arrive at the cross border receiving point` | Paketti on nyt Jifanilla siinä vastaanottopisteessä Kiinassa, johon ulkomaille lähtevät paketit otetaan vastaan. | "Received by carrier" |
| `Goods leave the operation center` | Paketti lähti Jifanin toimintakeskuksesta Kiinassa. | "In transit" |
| `Arrival at domestic internationality airport` | Lentokentällä Kiinassa ennen lentoa. `internationality` on seurannan oma kirjoitusasu. | "In transit" |

Lennon jälkeen rivit tulevat Jifanin edustajalta Yhdysvalloissa ja toimittavalta yhtiöltä: laskeutuminen, tuontitulli ja sitten lajittelukeskukset. Yhdysvalloissa osa näistä riveistä alkaa kaupungilla, osavaltiolla ja ZIP-postinumerolla. Jifanin seuranta toimii samalla järjestelmällä kuin [CTTYEXin](carrier:cttyex) seuranta ja kirjoittaa rivinsä samalla tavoin, joten CTTYEXin sivulla on luettelo mahdollisista sanamuodoista.

Peek tulkitsee tuontitullauksesta kertovan rivin tilaksi "At customs". Toimittavan yhtiön ensimmäinen rivi alueellasi pysyy tilassa "In transit", ei uutena alkuna: paketti on ollut Jifanilla jo Kiinasta lähtien. Rivi, joka kertoo paketin toimitetuksi, näkyy tilassa "Delivered".

**Kaikki ajat ovat Pekingin aikaa.** Jifanin seuranta tulostaa ajat ilman aikavyöhykettä. Jokainen niistä on Pekingin aikaa (UTC+8), jopa Yhdysvalloista tulevilla riveillä. Päivämäärä vaihtuu Pekingissä klo 16:00 UTC. Siksi New Yorkissa talvella klo 11:00 jälkeen (kesällä keskipäivän jälkeen) tai Los Angelesissa talvella klo 08:00 jälkeen (kesällä klo 09:00 jälkeen) tehty skannaus näkyy seuraavan päivän päivämäärällä.

## Kuka toimittaa Jifan-paketit

Jifanin sivusto luettelee neljä linjaa, kaikki Yhdysvaltoihin:

- **US economy small parcel** (美国经济小包-轻小件) kevyille, litteille tuotteille: alle 360 g ja alle 1,8 cm paksuja, suorilla rahtilennoilla, UPS toimittaa kaikkialle Yhdysvaltoihin mukaan lukien merentakaiset saaret ja sotilasosoitteet. Jifanin mukaan seuranta toimii koko matkan. Noin 10–12 kalenteripäivää.
- **US air small parcel** (美国空运小包标快): 0–4,5 kg, suorilla rahtilennoilla, UPS toimittaa ("UPS MI", Jifan kirjoittaa) kaikkialle Yhdysvaltoihin mukaan lukien merentakaiset saaret ja sotilasosoitteet. Noin 8–10 kalenteripäivää yhtiön mukaan.
- **Matson sea parcels** (美森正班（限时达）海运大/小包): enintään 4,5 kg:n pikkupaketit toimitetaan samalla tavoin kuin lentolinja. Suuret, 4,5–68 kg, kulkevat UPS Groundilla vain Manner-Yhdysvaltoihin. Noin 20–25 kalenteripäivää.
- **Oversize by sea** (美国海运超大件专线): 100–2 000 kg kappaleelta, Matsonin ja COSCOn aluksilla ja sitten kuorma-autolla ovelle, vain Manner-Yhdysvallat. Noin 25–40 kalenteripäivää.

Economy-paketeistaan sekä enintään 4,5 kg:n lento- ja meripikkupaketeistaan Jifan kertoo, että yksi rahtikirja kattaa koko matkan (一单到底). Sen seuranta ei nimeä toimittavaa yhtiötä eikä anna toista numeroa. Jos myyjä antoi sinulle myös UPS-numeron, voit seurata sitä [UPS:n](carrier:ups) kautta.

Jifan ei julkaise vastaanottajille sääntöjä toimitusyrityksistä, noutoilmoituksista tai noutopisteistä: ne kuuluvat toimittavalle yhtiölle. Katso [epäonnistunut toimitus](guide:missed-delivery).

**Tulli.** Jifanin sivusto ei kerro vastaanottajille tullimaksuista tai veroista. Mahdolliset maksut riippuvat maastasi: katso [tullissa olevat paketit](guide:customs).

## Jifan-paketti ei päivity, kadonnut tai palautettu

Jifanin asiakkaita ovat yritykset, jotka lähettävät paketteja sen kautta, et sinä. Myöhästyneen, kadonneen, vahingoittuneen tai palautetun paketin kohdalla ota ensin yhteyttä myyjään tai kauppapaikkaan.

**`查询不到` (ei löydy).** Tarkista numero kirjoitusvirheiden varalta, kirjoita se isoilla kirjaimilla ja kysy myyjältä, jos haku ei silti onnistu. Paketti näyttää "Waiting for Jifan" ja Peek jatkaa tarkistamista. Jos Jifan ei edelleenkään tunne numeroa kahden päivän kuluttua eikä mikään muu palvelu ole vastannut sille, Peek näyttää: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Vain `Order information received`.** Jifanilla on tilauksen tiedot, ei pakettia. Jos useaan päivään ei tule uutta, kysy myyjältä, onko paketti luovutettu kuljetukseen.

**Hiljaista lentokentän jälkeen.** Merkinnän `Arrival at domestic internationality airport` jälkeen ei välttämättä näy uutta ennen kuin paketti laskeutuu tai saapuu tulliin Yhdysvalloissa. Meripaketit kestävät viikkoja, joten pitkät tauot ovat niille normaaleja. Kun matkalla olevalla paketilla ei ole uutta riviä neljään päivään, Peek merkitsee sen uusimman rivin päivällä ("No tracking update since Mon 12 Oct") ja huomauttaa, että paketit hiljenevät usein pitkillä lennoilla, tullissa tai viikonloppuna; kolmen viikon jälkeen ilman uutta se kehottaa kysymään myyjältä. Katso [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [Kiinasta tulevien pakettien seuranta](guide:tracking-from-china).

**Tullissa.** Jifanin seuranta ei näytä maksettavia tulleja tai kuluja. Se ei siis voi vahvistaa tekstiviestiä tai sähköpostia, jossa sinua pyydetään maksamaan Jifan-paketista. Lue [toimitukseen liittyvät huijaustekstiviestit](guide:delivery-scam-texts) ennen kuin maksat mitään.

**Kadonnut, vahingoittunut tai palautettu.** Jifanin sivustolla ei ole vastaanottajille tietoja reklamaatioista tai palautuksista. Se kertoo asiakkailleen, lähettäjille, maksavansa viivästyksistä korvausta ja kadonneesta paketista palauttavansa rahtimaksun sekä maksavansa saman verran lisää. Se on Jifanin ja myyjän välinen asia: pyydä myyjältä hyvitystä tai uutta pakettia. Katso [kadonneet paketit](guide:lost-parcel), [vahingoittuneet paketit](guide:damaged-parcel) ja [palautettu lähettäjälle](guide:returned-to-sender).

**Toimitettu mutta ei perillä.** Tarkista kotisi ympäristö ja kysy naapureilta, sitten kerro myyjälle: katso [merkitty toimitetuksi, mutta ei saapunut](guide:delivered-not-received).

## Jifanin yhteystiedot

Jifanin [etusivulla](https://www.szjf56.cn/), osiossa 联系我们 (ota yhteyttä):

- **Puhelinpalvelu**: 400-186-0001, tiedusteluille (咨询电话), kiinalainen palvelunumero. Jifan ei kerro aukioloaikoja eikä sitä, vastataanko ulkomailta tuleviin puheluihin tai englanniksi.
- **Sähköposti**: 925930140@qq.com, QQ Mail -osoite. Jifan ei kerro, kuka sitä lukee tai millä kielellä.
- **Toimisto**: Nanwan, Longgang District, Shenzhen.

Sivu on vain kiinaksi, eikä siellä ole yhteydenottolomaketta, chattia tai tukea vastaanottajille. Tilaukseesi liittyvissä asioissa ota ensin yhteyttä myyjään.

## Seuraa Jifan-pakettia Peekillä

[Peek](/) tunnistaa Jifanin heti JFGJ…CN-numerosta ("Detected carrier"): mikään muu Peekin seuraama kuljetusyhtiö ei käytä tätä muotoa. Myös linkki Jifanin seurantaan, jossa on JFGJ-numero kohdan `nos=` jälkeen, toimii; jos linkissä on useita numeroita, Peek ottaa ensimmäisen.

Jos myyjä antoi minkä tahansa muun numeron, liitä se silti: Peek seuraa yli 5 500 kuljetusyhtiötä. Jos numeron muoto ei kerro yhtiötä, Peek kysyy seurantapalveluilta lisätessäsi sen tai heti sen jälkeen. Jos nekään eivät nimeä yhtiötä, napauta "Change" ja valitse myyjän mainitsema yhtiö, tai käytä "Change carrier" -valintaa jo lisätyssä paketissa. Peek lukee Jifanin seurantaa vain JFGJ-numeroille: jos valitset Jifanin muulle numerolle, kuljetusyhtiörivillä lukee, että Jifan "doesn’t issue numbers like this one".

Peek lukee paketin tiedot Jifanin seurannasta: tilan, jokaisen rivin seurannan englanniksi ja kohdemaan. Kun rivi Yhdysvalloissa alkaa kaupungilla ja osavaltiolla, Peek merkitsee ne skannauksen paikaksi ja jättää ZIP-postinumeron pois. Jokainen kellonaika luetaan Pekingin aikana ja näytetään laitteesi aikavyöhykkeessä; sivustolla peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja sen nimeen.

Peekin tila seuraa uusinta riviä, jonka se ymmärtää, ja yhteenvetotilaa (`运输途中`) vain silloin, kun se ei ymmärrä yhtään riviä. Rivi, jota Peek ei tunne, luetaan sen sanojen perusteella.

Jifanin seuranta ei näytä toimituspäivää, painoa, palvelun nimeä, toimittavaa yhtiötä tai toista numeroa, joten Peekilläkään ei ole niitä. Se jatkaa JFGJ-numeron seuraamista Jifanin seurannassa loppuun asti.

Kun Jifanin seuranta vastaa, Peek tarkistaa jopa 10 minuutin välein paketin ollessa näytöllä, tai ilmoitusten ollessa päällä, jos toimitusta odotetaan tänään. Kun paketti ei ole näytöllä ja ilmoitukset ovat pois päältä, tarkistukset tehdään normaalisti kerran tunnissa. Kun vain seurantapalvelu vastaa, Peek tarkistaa tunnin välein, 3 tunnin välein uusimman skannauksen ollessa vuorokauden vanha ja jopa 15 minuutin välein päivänä, jona paketti menee jakeluun — vain kun pidät sen auki tai ilmoitukset ovat päällä. Suorissa tarkistuksissa itse kuljetusyhtiöltä Peek tarkistaa kahden päivän uutisettoman jakson jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") tunnin välein; sekä kuljetusyhtiön että seurantapalvelun kautta se tarkistaa 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä Jifaniin tai myyjään puolestasi.

## Kysymyksiä Jifan-seurannasta

### Mikä on Jifan International Logistics (吉凡国际物流)?

Shenzhen Jifan International Logistics (深圳市吉凡国际物流有限公司), vuonna 2017 perustettu shenzheniläinen yhtiö omien sanojensa mukaan. Se kuljettaa yritysten puolesta paketteja Kiinasta ostajille Yhdysvaltoihin lento- ja merirahtina. Sen numerot alkavat kirjaimilla `JFGJ` ja päättyvät kirjaimiin `CN`.

### Miten seuraan JFGJ…CN-numeroa?

Liitä se yllä olevaan kenttään tai kirjoita se isoilla kirjaimilla ilman välilyöntejä Jifanin seurantaan, [快件跟踪 osoitteessa szjf56.cn](https://www.szjf56.cn/index/tracknumber/track) (joka ottaa vastaan enintään 20 numeroa kerrallaan ja löytää vain viimeisten kahden kuukauden paketit).

### Kuka toimittaa Jifan-paketit Yhdysvalloissa ja kuinka kauan se kestää?

Jifanin sivuston mukaan UPS toimittaa sen Yhdysvaltojen lento-, economy- ja Matson-meripikkupaketit (UPS Ground 4,5–68 kg:n meripaketeille; kuorma-auto ovelle 100–2 000 kg:n ylisuurille rahdeille). Ilmoitetut ajat ovat noin 8–10 kalenteripäivää Yhdysvaltojen lentorahdille, 10–12 economy-pikkupaketeille, 20–25 Matson-meripaketeille ja 25–40 ylisuurelle rahdille — luota myyjän arvioon oman tilauksesi osalta.

### Miksi Jifanin seuranta-ajat näyttävät olevan päivän edellä?

Ne eivät ole väärässä: Jifanin seuranta tulostaa jokaisen skannauksen Pekingin ajassa (UTC+8), myös Yhdysvaltojen sisällä tehdyt skannaukset. Peking on talvella 13 tuntia New Yorkia ja 16 tuntia Los Angelesia edellä, joten skannaus klo 11:00 jälkeen New Yorkissa tai klo 08:00 jälkeen Los Angelesissa näkyy seuraavan päivän päivämäärällä. Peek näyttää jokaisen ajan laitteesi aikavyöhykkeessä.

### Mitä 查询不到 tarkoittaa Jifanin seurannassa?

Se tarkoittaa kiinaksi "ei löydy": mikään paketti Jifanin seurannassa ei vastaa kirjoittamaasi numeroa. Tarkista kirjoitusvirheet, kirjoita numero isoilla kirjaimilla ja kysy myyjältä, jos haku ei edelleenkään onnistu. Yli kaksi kuukautta vanhoja paketteja ei enää ole seurannassa.

:::sources
- [Jifan: 深圳市吉凡国际物流有限公司 (etusivu)](https://www.szjf56.cn/) – yhtiön nimi, perustettu 2017, vain linjat Yhdysvaltoihin, painot ja mitat, UPS- ja UPS Ground -toimitus, Matson ja COSCO, toimitusalueet, kalenteripäivät, yksi rahtikirja, korvauslupaus asiakkaille, puhelinpalvelu, sähköposti, toimiston alue
- [Jifan: 快件跟踪 (seuranta)](https://www.szjf56.cn/index/tracknumber/track) – kiinankielinen seuranta alustalla 吉凡物流, Track-painike, tulossarakkeet, viimeisten kahden kuukauden paketit, 20 numeroa kerrallaan
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – JFGJ-numeron muoto ja nimikirjaimet, seurantalinkki, CTTYEXin järjestelmä, yhteenvetotilat ja englanninkieliset rivit, Jifanin vaiheet Kiinassa, edustaja ja toimittava yhtiö ulkomailla, Pekingin aika, kaupungit, osavaltiot ja ZIP-postinumerot, mitä Peek näyttää ja jättää pois
:::
