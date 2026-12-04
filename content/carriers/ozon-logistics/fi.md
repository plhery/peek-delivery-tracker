---
title: Ozon-seuranta: tilausnumerot ja tilat suomeksi
description: Seuraa Ozon (Ozon Rocket) -tilaustasi: viivalliset tilausnumerot, venäjänkieliset toimitus- ja tullitilat suomeksi, noutopisteet ja tracking.ozon.ru.
slug: ozon-logistics-paketin-seuranta
published: 2026-11-29
updated: 2026-11-29
---

Seuraa Ozon (Ozon Rocket / Ozon Доставка) -tilausta Venäjällä, Valko-Venäjällä tai Kazakstanissa liittämällä tilausnumerosi **väliviivoineen** (kolme numeroryhmää, kuten 8-4-1 tai 10-4-1, tai `PL-`-koodi) yllä olevaan kenttään tai osoitteeseen `tracking.ozon.ru`. Peek lukee Ozonin seurantaa suoraan ilman tiliä ja näyttää englanninkieliset tilamerkinnät Ozonin venäjänkielisten vaiheiden rinnalla; alla olevat taulukot selittävät Ozonin toimitus-, noutopiste- (`Заказ в пункте выдачи`) ja tullivaiheet.

## Ozon-seurantanumero: miltä se näyttää

Peek tunnistaa kaksi muotoa Ozonille, ja molemmat kirjoitetaan väliviivoilla. Väliviivoilla on merkitystä: ilman niitä numerot näyttävät muiden kuljetusyritysten numeroilta. Keksityillä numeroilla:

| Numero (keksitty) | Mikä se on |
| --- | --- |
| `48291057-0362-1` | 8 numeroa, 4 numeroa ja 1 numero väliviivoilla yhdistettynä. Peek tunnistaa tämän muodon heti Ozoniksi. |
| `4829105736-2841-2` | Sama, mutta alussa 10 numeroa. Peek tunnistaa tämänkin Ozoniksi. |
| `4829105703621` | Ensimmäinen numero ilman väliviivoja tai välilyönneillä väliviivojen sijaan. DPD Francella, Ukrposhtalla ja muilla kuljetusyrityksillä on 13-numeroisia koodeja, joten pelkät numerot eivät kerro Peekille, että kyse on Ozonista. Venäjältä, Valko-Venäjältä tai Kazakstanista lisättynä Peek kysyy ensin Ozonilta, tunteeko se numeron; muualta se kysyy Ozonilta viimeisenä, kun muut kuljetusyritykset ja seurantapalvelut eivät ole löytäneet sitä. Kirjoita väliviivat takaisin tai valitse Ozon itse (alla). Sama koskee 15 numeroa, pituutta jota FedEx ja muut käyttävät. |
| `PL-482910-57362` | `PL`, 6 numeroa ja sen jälkeen lisää kirjaimia tai numeroita väliviivoilla. Peek tunnistaa tämän Ozoniksi. |
| `PL-482910-5736` | `PL` ja tasan 10 numeroa on myös Amazonin numeroiden muoto. Peek tulkitsee sen [Amazon](carrier:amazon-logistics)-numeroksi eikä anna valita sille Ozonia, joten se ei voi seurata sitä Ozonin kautta. |

Pienillä kirjaimilla ei ole väliä: `pl-` toimii samoin kuin `PL-`. Etkö löydä numeroasi? Katso [kuinka löydät seurantanumerosi](guide:find-tracking-number) (englanniksi) ja [seurantanumeroiden muodot](guide:tracking-number-formats) (englanniksi).

## Ozon-seurannan tilat selitettynä

Peekin koodi listaa vaiheet, jotka Ozonin seuranta näyttää venäjäksi. Peek lukee kyseistä seurantaa ja näyttää nämä vaiheet samoilla venäjänkielisillä sanoilla, lukuun ottamatta merkintöjä `Заказ в работе`, `Заказ на пути к границе страны назначения` ja `Заказ прибывает на приграничный пункт`, jotka se jättää pois (katso "Seuraa Ozon-tilausta Peekillä").

**Oman maan sisällä.** Suunnilleen siinä järjestyksessä kuin tilaus ne saa:

| Ozon sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Передается в доставку` | Myyjä on pakannut tilauksesi ja on luovuttamassa sen toimitukseen. Ozonilla ei välttämättä ole sitä vielä. |
| `Заказ принят перевозчиком.` | Kuljetusyritys on vastaanottanut tilauksen: se on matkalla. |
| `Заказ отправили на сортировочный терминал`, `Заказ отправлен на сортировочный терминал.` | Lähetetty lajittelukeskukseen. |
| `Заказ покинул сортировочный терминал.` | Lähtenyt lajittelukeskuksesta. |
| `Заказ ожидает отправки в город получателя.` | Odottaa lähettämistä edelleen kaupunkiisi. |
| `Заказ везут в город получателя` | Matkalla kaupunkiisi. |
| `Заказ везут` | Matkalla. |
| `Заказ передали в курьерскую доставку` | Luovutettu kuriiritoimitukseen. Kuriiri soittaa sinulle sopiakseen ajan. |
| `Заказ в пункте выдачи` | On noutopisteessäsi. Mene noutamaan se. |
| `Заказ получен в пункте выдачи.` | Noudit sen noutopisteestä tai postitoimistosta: toimitettu. |
| `Заказ успешно доставлен получателю.` | Toimitettu. Ozonin seuranta näyttää tämän, kun tilaus ei mennyt noutopisteeseen tai postitoimistoon, esimerkiksi kun kuriiri tuo sen. |
| `Заказ отменён` | Tilaus peruutettiin. |
| `Заказ в работе` | Tilaus on työn alla. Ozonin seuranta näyttää tämän paikkamerkkinä, ei matkan vaiheena. |

**Toisesta maasta.** Ulkomailta lähetetty tilaus saa lisäksi tullivaiheita suunnilleen tässä järjestyksessä:

| Ozon sanoo | Mitä se tarkoittaa sinulle |
| --- | --- |
| `Заказ везут на таможню в стране отправления` | Matkalla tulliin maassa, josta se lähetettiin. |
| `Заказ привезли на таможню для экспортного таможенного оформления` | Vientitullissa kyseisessä maassa. |
| `Заказ покинул зону экспортного таможенного оформления` | Lähtenyt vientitullista. |
| `Заказ на пути к границе страны назначения` | Matkalla maasi rajalle. |
| `Заказ прибывает на приграничный пункт` | Saapumassa rajanylityspaikalle. |
| `Заказ привезли в страну назначения` | Saapunut maahasi. |
| `Заказ передан на импортное таможенное оформление.` | Luovutettu maasi tuontitulliin. |
| `Заказ проходит импортное таможенное оформление` | Käsitellään tuontitullissa. |
| `Заказ выпущен импортной таможней.` | Vapautettu tuontitullista: jälleen matkalla. |
| `Импортная таможня задержала заказ` | Tuontitulli pitää tilausta lisätarkastuksessa. |

## Miten Ozon toimittaa: kuriiri vai noutopiste

Vaiheet kertovat, millä tavalla tilauksesi tulee.

**Kotiovelle.** Vaiheen `Заказ передали в курьерскую доставку` jälkeen kuriiri tuo tilauksen ja soittaa sinulle ensin sopiakseen ajan. Viimeinen vaihe on `Заказ успешно доставлен получателю.`

**Noutopisteeseen.** Odota merkintää `Заказ в пункте выдачи` ja mene sitten noutamaan se. Kun olet hakenut sen, Ozonin seuranta näyttää `Заказ получен в пункте выдачи.` Se käyttää samoja sanoja, kun noudat tilauksen postitoimistosta.

Peek ei päässyt lukemaan Ozonin verkkosivustoa, joten tämä sivu ei anna toimitusaikoja, aukioloaikoja, säilytysaikoja eikä toimitusyrityksiä koskevia sääntöjä. Kysy niistä Ozonilta. Katso myös [noutamattomat paketit](guide:uncollected-parcel) (englanniksi) ja [epäonnistuneet toimitukset](guide:missed-delivery) (englanniksi).

**Ulkomailta.** Yllä olevat tullivaiheet näyttävät, missä toisesta maasta tuleva tilaus on. Tämä sivu ei anna tullisääntöjä tai -maksuja: Peek ei pystynyt tarkistamaan niitä viralliselta sivulta. Katso [tulliin jääneet paketit](guide:customs) (englanniksi).

## Ozon-tilaus ei saavu tai seuranta on jumissa

**Ei mitään vielä, tai vain `Передается в доставку`.** Myyjä ei ehkä ole vielä luovuttanut tilausta, tai Ozonin seurannalla ei ole numeroa vielä. Peek jatkaa kysymistä. Jos lisäsit numeron ilman väliviivoja, valitse sille Ozon toiminnolla "Change carrier".

**Peek on Ozonin seurantaa jäljessä.** Kun Ozonin seuranta ei vastaa Peekille, jokin seurantapalvelu paikkaa sitä, ja se voi olla Ozonia jäljessä. Vertaa osoitteeseen `tracking.ozon.ru` ennen kuin huolestut.

**Ei uutta vaihetta päiviin.** Jos uusin vaihe on vähintään neljä päivää vanha, kun Peek näyttää "Label created", "Received by carrier" tai "In transit", Peek merkitsee sen kyseisen vaiheen päivällä: "No tracking update since Mon 12 Oct". Lisää oppaassa [miksi seuranta lakkaa päivittymästä](guide:tracking-not-updating) (englanniksi).

**`Импортная таможня задержала заказ`.** Tulli tarkastaa tilausta. Odota merkintää `Заказ выпущен импортной таможней.` Jos mikään ei muutu pitkään aikaan, kysy asiasta Ozonilta.

**`Заказ отменён`.** Tilaus peruutettiin, joten se ei saavu. Kysy Ozonilta tai kaupalta, josta ostit, hyvityksestä.

**Toimitettu, mutta mitään ei tullut.** Tarkista, noutiko joku muu sen puolestasi, ja ota sitten yhteyttä Ozoniin. Lisää oppaassa [toimitettu mutta ei vastaanotettu](guide:delivered-not-received) (englanniksi).

**Kadonnut.** Ota yhteyttä Ozoniin tai kauppaan, josta ostit tilauksesi. Katso [kadonneet paketit](guide:lost-parcel) (englanniksi).

## Ozonin asiakaspalvelu ja yhteystiedot

Peek ei päässyt lukemaan Ozonin verkkosivustoa, joten tämä sivu ei listaa puhelinnumeroa eikä sähköpostiosoitetta: Peek antaa vain yhteystiedot, jotka on luettu kuljetusyrityksen omilta sivuilta. Ozonin seuranta on `tracking.ozon.ru`.

Ozonista ostamastasi tilauksesta ota yhteyttä Ozoniin. Toisesta kaupasta tehdystä tilauksesta kysy ensin kyseiseltä kaupalta: se varasi toimituksen.

## Seuraa Ozon-tilausta Peekillä

[Peek](/) seuraa Ozon-numeroa pelkällä numerolla: ilman tiliä, ilman puhelinnumeroa ja ilman koodia.

- **Väliviivoineen.** Peek nimeää Ozonin heti ("Detected carrier") ja tallentaa paketin Ozonin alle.
- **Ilman väliviivoja.** Peek ei pysty päättelemään kuljetusyritystä pelkistä numeroista. Liitä se silti: Peek seuraa yli 4 500 kuljetusyritystä. Kun se kysyy kuljetusyrityksiltä, joiden numerot ovat tämän muotoisia, ja seurantapalveluilta, se näyttää "Checking tracking services…". Venäjältä, Valko-Venäjältä tai Kazakstanista lisättynä Ozon on niistä ensimmäinen; muualta Peek kysyy Ozonilta viimeisenä, kun muut kuljetusyritykset ja seurantapalvelut eivät ole löytäneet numeroa. Jos seurantapalvelut nimeävät Ozonin päivätyin vaihein, Peek siirtää paketin Ozonin alle itsestään. Tai paina "Change" ja hae Ozon. Jo lisätyssä paketissa käytä "Change carrier".
- **Linkki.** Liitä `tracking.ozon.ru`-linkki, jossa numero on mukana (`track=`), tai `rocket.ozon.ru`-seurantalinkki (`SearchId=`), niin Peek seuraa kyseistä numeroa Ozonin kautta.

**Mistä vaiheet tulevat.** Peek lukee Ozonin seurantaa ja näyttää jokaisen vaiheen Ozonin venäjänkielisin sanoin, kuten yllä olevissa taulukoissa, kellonaikoineen sekä Ozonin arvioituine toimituspäivineen. Peek säilyttää aikavyöhykkeen, jonka Ozon antaa kellonajan mukana, tulkitsee ilman aikavyöhykettä olevan ajan Moskovan ajaksi ja näyttää ne laitteesi aikavyöhykkeessä; osoitteessa `peektracker.com` sekä iPhone- ja Android-sovelluksissa historia päättyy tekstiin "Times are in your time zone:" ja sen nimeen. Ozon ei anna vaiheelle paikkakuntaa, joten karttaa ei ole. Kunnes Ozonin seuranta tuntee numeron, Peek näyttää "Waiting for Ozon", tai "No tracking history yet" ilman kuljetusyritystä lisätylle numerolle. Kun Ozonin seuranta ei vastaa Peekille, Peek kysyy sen sijaan seurantapalveluilta — ParcelsApp, Ship24 ja 17TRACK järjestyksessä — ja näyttää ensimmäisen paketin tuntevan palvelun historian kyseisen palvelun sanoin, mikä voi olla jäljessä sivusta `tracking.ozon.ru`. Peekin oma Ozon-haku ei ota `PL-`-numeroa: Peek näyttää sille "Check the tracking number", kunnes jokin seurantapalvelu löytää paketin.

**Linkki paketin sivulla.** "Open the Ozon website" avaa numeron Ozonin seurannassa. Jos jokin seurantapalvelu paikkasi sitä, linkki avaa sen sijaan kyseisen palvelun, kuten "Open the ParcelsApp website".

**Toisen kuljetusyrityksen paketti.** Peek tallentaa Ozonin numeron ilman väliviivoja. Ennen kuin Ozonin seuranta on näyttänyt paketin, tarkistus, joka ei saa siltä mitään, kysyy paketin ensimmäisten 30 päivän aikana ja ennen seurantapalveluita myös eräiltä kuljetusyrityksiltä, joiden numeroissa on yhtä monta numeroa, kuten Ukrposhtalta ja Delhiveryltä 13-numeroisille tai Hermes Germanylta ja BRT:ltä 15-numeroisille. Jos joku niistä näyttää paketin liikkuvan, Peek siirtää paketin sinne ja näyttää "Swapped automatically from Ozon".

**Toinen kuljetusyritys toimittaa.** Jos seurantapalvelu nimeää paketillesi toisen kuljetusyrityksen ja sen numeron, ja Peek lukee kyseisen kuljetusyrityksen omaa seurantaa, Peek kysyy myös siltä. Kun se näyttää vähintään yhtä tuoreen skannauksen kuin palvelun uusin, Peek seuraa pakettia siellä.

**Tarkistukset ja ilmoitukset.** Kun pidät paketin auki tai toimituspäivänä ilmoitusten ollessa päällä ja Ozonin seuranta vastaa, Peek tarkistaa jopa 10 minuutin välein; muuten sekä kahden uutisettoman päivän jälkeen (12 tunnin jälkeen, kun paketti näyttää yhä "Label created" tai "Received by carrier") tunnin välein. Kun seurantapalvelu pitää pakettia, Peek tarkistaa sen tunnin välein ja enintään 15 minuutin välein päivänä, jona se on jaossa, kun pidät sen auki tai ilmoitukset ovat päällä. Kun vuorokausi kuluu ilman uutta vaihetta, se tarkistaa 3 tunnin välein. Kummassakin tapauksessa se tarkistaa 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi ilmoittaa sinulle valinnoilla "Every scan", "Important steps" tai "Delivery only". Noutopisteelle valitse "Important steps": "Delivery only" ei kerro, milloin tilaus on noudettavissa. Peek ei voi ottaa yhteyttä Ozoniin tai myyjään puolestasi.

## Kysymyksiä Ozon-seurannasta

### Miltä Ozon-seurantanumero näyttää?

Peek yhdistää Ozoniin kaksi muotoa, molemmat väliviivoilla: numerot kolmessa ryhmässä, 8 tai 10 numeroa, sitten 4, sitten 1, kuten `48291057-0362-1`, sekä numerot, jotka alkavat `PL-`, kuten `PL-482910-57362`. Kirjoita väliviivat: ilman niitä Peek ei pysty näkemään, että numero kuuluu Ozonille.

### Miksi Peek ei tunnista Ozon-numeroani?

Kirjoitit sen luultavasti ilman väliviivoja tai välilyönneillä. Kirjoita se uudelleen muodossa `48291057-0362-1` omilla numeroillasi, tai paina "Change" ja valitse Ozon.

### Mitä "Заказ в пункте выдачи" tarkoittaa Ozon-seurannassa?

Tilauksesi on saapunut noutopisteeseesi ja on valmis noudettavaksi (valitse Peekissä "Important steps" -ilmoitukset, jotta kuulet heti sen saavuttua). Kun olet noutanut sen, Ozon näyttää `Заказ получен в пункте выдачи.`

### Voinko seurata Ozon-tilausta englanniksi tai ymmärtää tilat suomeksi?

Kyllä. Liitä viivallinen tilausnumero Peekiin, niin näet englanninkieliset vaihemerkinnät ("In transit", "At customs", "Ready for pickup", "Delivered") ja arvioidut toimituspäivät Ozonin venäjänkielisen tapahtumahistorian rinnalla, kaikki muunnettuna laitteesi aikavyöhykkeeseen; tämän sivun taulukot suomentavat Ozonin vaiheet.

### Mitä "Импортная таможня задержала заказ" ja "Заказ отменён" tarkoittavat?

`Импортная таможня задержала заказ` tarkoittaa, että tuontitulli pitää rajat ylittävää tilausta lisätarkastuksessa — odota merkintää `Заказ выпущен импортной таможней.` tai ota yhteyttä Ozoniin, jos se jää jumiin. `Заказ отменён` tarkoittaa, että tilaus peruutettiin, joten kysy Ozonilta tai kaupalta hyvityksestä.

:::sources
- [Universal Parcel Scraper: Ozon](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ozon-logistics) – nimet, maat, kaksi numeromuotoa ja niiden väliviivat, tracking.ozon.ru- ja rocket.ozon.ru-linkit, mitä Peek lukee osoitteesta tracking.ozon.ru ja jättää pois, Ozonin seurannan venäjänkieliset vaiheet ja niiden merkitys, kuriirin soitto, nouto noutopisteestä tai postitoimistosta
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kuljetusyritykset, joilla on 13 ja 15 numeroa, Amazonin numerot, seurantapalvelujen järjestys, paketin ensimmäisten 30 päivän aikana kysyttävät kuljetusyritykset, seurantapalvelun nimeämät luovutukset toiselle kuljetusyritykselle
:::
