---
title: China Post -seuranta: numerot, tilat ja toimittaja
description: Seuraa CN-päätteistä China Post- tai EMS-pakettia: UPU S10 -numerotyypit (L, R, C, E, U), kiinankieliset skannaukset, paikallinen posti ja 11183/11185.
slug: china-post-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

Seuraa `CN`-päätteistä China Post- tai EMS-pakettia (kaksi kirjainta, yhdeksän numeroa ja `CN`, kansainvälinen UPU S10 -postilähetysmuoto) sivustolla ems.com.cn tai yllä olevassa kentässä. Koska UPU sallii yhden S10-numeron lähetystä kohden, oma kansallinen postisi — USPS Yhdysvalloissa, Royal Mail tai Parcelforce Isossa-Britanniassa, An Post Irlannissa, Canada Post Kanadassa tai Australia Post Australiassa — toimittaa sen samalla numerolla paketin lähdettyä Kiinasta; virallisia tiedusteluja varten China Post edellyttää, että lähettäjä ottaa yhteyttä paikalliseen postitoimistoonsa (China Postin linjat: 8610 11183 EMS-palvelulle, 8610 11185 Postal Business -palvelulle).

## China Post -seurantanumero: miltä se näyttää

China Postin numerossa on kaksi kirjainta, yhdeksän numeroa ja `CN`: Maailman postiliiton (UPU) vahvistama kansainvälinen postilähetysmuoto. Ensimmäinen kirjain kertoo, millainen lähetys on kyseessä. Keksityillä numeroilla:

| Numero | Mikä se on |
| --- | --- |
| `LT000000005CN` | L: seurattava pikkupaketti (kirjeposti). |
| `RR000000005CN` | R: kirjattu kirjeposti. |
| `CP000000005CN` | C: paketti. |
| `EA000000005CN` | E: EMS, China Postin pikapalvelu. |
| `UA000000005CN` | U: tavaraa sisältävä pikkupaketti "without customer-oriented tracking", UPU:n sanoin. Älä luota siihen, että maassasi tulee skannauksia. |
| `ZS12345678501` | ZS, ZC tai ZA ja 11 numeroa: myös China Postin seuranta vastaa näihin. |
| `LP12345678901234` | Ei China Post: [Cainiaon](carrier:cainiao) (AliExpress) logistiikkaviite. |
| `YT1234567890123456` | Ei China Post, vaan [YunExpress](carrier:yunexpress). |

Yhdeksännen numeron paikalla on tarkistusnumero, joten väärin kirjoitettu numero tekee tunnuksesta lähes aina virheellisen. UPU sallii vain yhden tällaisen numeron lähetystä kohden, minkä vuoksi sama numero toimii oman postisi sivustolla heti, kun paketti saapuu maahasi.

Joidenkin lähetysten kohdalla China Postin seuranta pyytää lähetykseen merkityn puhelinnumeron neljä viimeistä numeroa.

## China Post -seurantatilojen selitykset

China Post kirjoittaa skannauksensa kiinaksi. Paikannimet ovat hakasulkeissa, tässä muodossa `【…】`: kiinalainen lajittelukeskus tai ulkomailla maan nimi kiinaksi, kuten `【英国】` Isolle-Britannialle tai `【美国】` Yhdysvalloille. Siinä järjestyksessä kuin paketti ne kohtaa:

| China Post sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `已揽收` | Vastaanotettu: paketti on China Postilla. |
| `邮件到达【…】` | Se saapui China Postin toimipisteeseen tai lajittelukeskukseen. |
| `邮件离开【…】，正在发往下一站` | Se lähti tuosta toimipisteestä kohti seuraavaa etappia. |
| `【…】退回，备注:安检退回` | Lajittelukeskus palautti sen turvatarkastuksessa ja käsittelee sen ennen edelleen lähettämistä; se ei ole palaamassa lähettäjälle. Peek näyttää "Needs attention". |
| `送交出口海关` | Esitetty Kiinan vientitullille. |
| `出口海关/留存待验` | Vientitulli pitää sitä tarkastuksessa. |
| `出口海关/放行` | Vientitulli on vapauttanut sen. |
| `【…】已出口直封` | Suljettu vientierään yhdessä Kiinan kansainvälisistä vaihtotoimipaikoista. |
| `已交承运商运输` | Luovutettu kuljetusliikkeelle. |
| `航空公司接收`, `航空公司启运` | Lentoyhtiö otti sen vastaan ja lähti lennolle sen kanssa. |
| `飞机进港` | Lento laskeutui. |
| `到达寄达地处理中心` | Se saapui maasi käsittelykeskukseen. |
| `送交境外进口海关` | Esitetty maasi tullille. |
| `境外进口海关留存待验` | Tulli pitää sitä siellä tarkastuksessa. |
| `寄达地海关允许进口` | Tulli päästi sen läpi. |
| `离开【…】处理中心` | Se lähti tuosta keskuksesta. |
| `已到达【…】投递局` | Se saapui jakelutoimipaikkaasi. |
| `【…】安排投递`, `邮件正在派送中` | Jakelussa. |
| `已试投/投递失败` | Postisi yritti toimittaa sen ja epäonnistui. |
| `【…】已妥投`, `已签收` | Toimitettu. |
| `已退回` | Palautettu lähettäjälle. |

Viimeiset skannaukset tulevat maasi postilta China Postin välittäminä, joskus vasta toimituksen jälkeen. Oman postisi omassa seurannassa samalla numerolla viimeinen etappi näkyy suoraan ensi kädestä.

## Kuka toimittaa China Post -paketit maassasi

China Post lennättää paketin ulos; maassasi kansallinen posti ottaa sen haltuunsa tullin läpi kotiovellesi asti:

- **Yhdysvallat**: [USPS](carrier:usps).
- **Iso-Britannia**: [Royal Mail](carrier:royal-mail). Se hoitaa paketin Ison-Britannian tullin läpi ja ilmoittaa, jos ALV tai tulli on maksettava. EMS-numerot (alkavat kirjaimella E) menevät sen sijaan [Parcelforcelle](carrier:parcelforce), Ison-Britannian EMS-operaattorille.
- **Irlanti**: [An Post](carrier:an-post). 1.11.2026 alkaen EU lisää 2 €:n käsittelymaksun tuotetyyppiä kohti; jos kauppa ei veloittanut sitä kassalla, An Post pyytää sitä tullin ja mahdollisen arvonlisäveron ohella ennen toimitusta.
- **Kanada**: [Canada Post](carrier:canada-post). Hae numero sen Track-työkalussa; jos mitään ei näy, Canada Post pyytää sinua pyytämään lähettäjää tekemään selvityksen oman maansa postin kautta.
- **Australia**: [Australia Post](carrier:australia-post). Se kertoo, että ulkomailta tulevien lähetysten seuranta riippuu lähetysmaassa käytetystä palvelusta ja että tullaus voi kestää enintään 15 päivää.

Toimitusyritykset, noutoilmoitukset ja se, kuinka kauan paketti odottaa postitoimistossa, noudattavat oman postisi sääntöjä; katso sen sivu ja [epäonnistunut toimitus](guide:missed-delivery). [Noutamatta jäänyt paketti](guide:uncollected-parcel) palautuu lähettäjälle. Ulkomailta tulevien pakettien tullit, verot ja käsittelymaksut ovat oppaassa [tulliin pysähtyneet paketit](guide:customs).

## China Post -seuranta ei päivity, paketti kadonnut tai palautettu

**Ei skannauksia vielä.** China Post ei näytä mitään ennen kuin se on skannannut paketin; sitä ennen kauppa on vasta tehnyt osoitekortin. Kysy kaupalta, milloin se luovutti paketin. Peek näyttää sillä välin "Waiting for China Post". Jos China Post ei näytä numerolle vieläkään mitään kahden päivän kuluttua eikä mikään muu ole vastannut siitä, Peek näyttää "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel."

**Hiljaista Kiinasta lähdön jälkeen.** Lennon ja oman postisi ensimmäisen skannauksen välillä voi kulua päiviä ilman uutisia. Tarkista oman postisi seuranta samalla numerolla. U-kirjaimella alkava numero ei välttämättä koskaan saa skannauksia maassasi. Lisää oppaissa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) ja [paketin seuranta Kiinasta](guide:tracking-from-china).

**Toimitettu, mutta ei perillä.** Oma postisi teki toimituksen, joten aloita sen seurannasta ja toimitustodisteesta, sitten kaupasta. Katso [toimitettu mutta ei saatu](guide:delivered-not-received).

**Kadonnut tai vahingoittunut.** China Post toteaa, että "for formal inquiry of all international items, the sender shall go to local post office". Myös USPS, Canada Post ja Australia Post ohjaavat vastaanottajat lähettäjän puoleen, joka kysyy lähetysmaan postilta. Kerro siis kaupalle tai kauppapaikalle ja pyydä hyvitystä tai uutta pakettia; katso [kadonneet paketit](guide:lost-parcel).

**Palautettu.** `已退回` tarkoittaa, että paketti on palaamassa lähettäjälle. Kysy kaupalta, mitä se aikoo tehdä; katso [palautettu lähettäjälle](guide:returned-to-sender).

## China Postin puhelinnumero ja asiakaspalvelu

China Postin englanninkieliseltä sivustolta 10.11.2026 luettujen tietojen mukaan käytössä ovat nämä linjat:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

China Post ei ilmoita, mitä kieliä linjoilla puhutaan. Virallisen tiedustelun on tultava lähettäjältä, joten kauppa on nopeampi tie. Toimituksesta, uudelleenjakelusta tai tullauksesta ota yhteyttä omaan postiisi.

## China Post -paketin seuranta Peekillä

[Peek](/) tunnistaa kaksi kirjainta, yhdeksän numeroa ja `CN`-päätteen China Postiksi heti, kun tarkistusnumero on oikein — paitsi jos se alkaa YY: ne ovat YYpostin numeroita. Väärällä tarkistusnumerolla Peek ei tulkitse sitä China Postiksi, ja jos valitset China Postin, se sanoo, että China Post "doesn’t issue numbers like this one": tarkista numero kaupan sähköpostista. Myös 11-numeroinen ZS-, ZC- tai ZA-numero tunnistetaan China Postiksi heti. Liitä mikä tahansa muu numero silti: Peek seuraa yli 4 500 kuljetusyhtiötä. Jos se päätyy väärään yhtiöön, valitse China Post painikkeella "Change".

Peek lukee China Postin omaa seurantaa. Kun China Post pyytää puhelinnumeron numeroita, Peek kokeilee sen sijaan julkista esikatselua sivustolla ems.com.cn; Peek ei koskaan pyydä niitä sinulta. Jos esikatselukin kieltäytyy eikä mikään seurantapalvelu löydä pakettia, Peek ilmoittaa lisätietojen tarpeesta: hae numero China Postin sivustolla neljän numeron avulla. China Post antaa kävijöille vain kolme uusinta skannausta, joten Peek lisää vastaanottopäivän silloin kun China Post antaa sellaisen, ja ottaa täydemmän historian seurantapalveluilta, kun jollakin on se.

Se näyttää tilan, historian jokaisen skannauksen toimipaikkoineen (kiinaksi kirjoitettu toimipaikka paikkakuntansa nimellä, tai sellaisenaan, jos Peek ei pysty sijoittamaan sitä) sekä kohdemaan. Skannaukset näkyvät englanniksi, kun Peek tuntee China Postin sanamuodon, muuten kiinaksi. China Post merkitsee omien skannaustensa ajat Kiinan kellon mukaan, myös saapumisen maahasi; myöhemmät skannaukset, jotka se kopioi kansalliselta postiltasi, säilyttävät yleensä tuon postin paikallisen ajan. Peek näyttää jokaisen skannauksen laitteesi aikavyöhykkeessä; sivustolla peektracker.com sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja aikavyöhykkeen nimeen. China Post ei anna arvioitua toimituspäivää, painoa tai noutopistettä, ja Peek jättää pois palvelun nimen, yhteystiedot, lähettäjän ja vastaanottajan tiedot, kuriirien nimet ja puhelinnumerot sekä karttakoordinaatit.

`CN`-päätteisessä numerossa heti kun China Post nimeää maasi, Peek kysyy samalla numerolla myös kansalliselta postiltasi (USPS, Royal Mail, An Post, Canada Post tai Australia Post; Parcelforce Isoon-Britanniaan meneville EMS-numeroille) ja vaihtaa siihen heti kun se näyttää uusia skannauksia, säilyttäen China Postin historian. Jos China Post ei nimeä maata, Peek käyttää omaasi: iPhone- ja Android-sovelluksissa puhelimeesi asetettua aluetta; sivustolla peektracker.com maata, josta lisäsit paketin.

Peek tarkistaa China Postin tunnin välein, myös jakelun aikana, ja manuaalinen päivitys odottaa saman ajan (pelkkien seurantapalveluiden kautta tunnin välein ja hiljaisen vuorokauden jälkeen 3 tunnin välein); seitsemän uutisettoman päivän jälkeen tilassa "Label created" Peek tarkistaa 6 tunnin välein. Kun oma postisi ottaa toimituksen haltuunsa, Peek noudattaa paketin toimittavan kuljetusyhtiön tahtia. Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Peek voi ilmoittaa sinulle vaihtoehdoilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä China Postiin, postiisi tai kauppaan puolestasi.

## Kysymyksiä China Post -seurannasta

### Missä China Post -pakettini on?

Tarkista viimeisin skannaus: hakasulkeissa oleva kiinalainen lajittelukeskus (`【…】`) tarkoittaa, että paketti on yhä Kiinassa; kun `到达寄达地处理中心` ilmestyy, se on saapunut maahasi ja voit seurata samaa `CN`-numeroa oman kansallisen postisi sivustolla.

### Miksi China Post -seuranta ei päivity?

Seuranta pysähtyy tyypillisesti kansainvälisen lennon tai tuontitullauksen ajaksi China Postin vientiskannauksen ja oman postisi ensimmäisen skannauksen välillä. Huomaa, että `U`-kirjaimella alkavat numerot (`UA…CN`) ovat UPU:n pikkupaketteja ilman asiakasseurantaa eivätkä välttämättä näytä skannauksia ulkomailla.

### Kuinka kauan China Postin toimitus kestää?

Toimitusajat riippuvat valitusta palvelusta (EMS-pikapostista verrattuna tavalliseen kirjepostiin tai pakettiin) sekä kohdemaasta, joten seuraa kaupan tai kauppapaikan tilauksella näkyvää arviota.

### Mitä 已妥投 tarkoittaa China Postin seurannassa?

Se tarkoittaa, että paketti on toimitettu (esimerkiksi `【英国】已妥投` = toimitettu Isossa-Britanniassa). Koska lopullisen toimituksen hoiti paikallinen kansallinen postisi, tarkista ensin sen seuranta ja toimitustodiste, ellei mitään ole tullut perille: katso [toimitettu mutta ei saatu](guide:delivered-not-received).

### Kuka toimittaa China Post -paketit Yhdysvalloissa, Isossa-Britanniassa, Irlannissa, Kanadassa tai Australiassa?

Kansallinen postisi täsmälleen samalla `CN`-numerolla: USPS Yhdysvalloissa, Royal Mail Isossa-Britanniassa (Parcelforce `E…CN` EMS-lähetyksille), An Post Irlannissa, Canada Post Kanadassa ja Australia Post Australiassa.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – valtion omistama kansallinen posti
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – EMS-brändi
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – seurantasivustot, lähettäjän viralliset tiedustelut
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – Logistics and EMS- ja Postal Business -numerot
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – numeromuoto, palvelukirjaimet, U-sarja ilman seurantaa, yksi numero lähetystä kohden
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – Royal Mail vie tavarat Ison-Britannian tullin läpi ja ilmoittaa, jos ALV tai tulli on maksettava
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € tuotetyyppiä kohti 1.11.2026 alkaen, maksetaan kassalla tai postipalvelulle ennen toimitusta
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – Kanadaan saapuvat paketit, lähettäjä selvittää, aikarajat
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – seuranta riippuu lähetysmaan palvelusta
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – enintään 15 päivää
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – ulkomailta tulevat lähetykset: tiedustelu lähettäjän postin kautta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – China Postin skannausten sanamuodot, puhelinnumerotarkistus, julkinen esikatselu selaimessa ja mitä Peek näyttää
:::
