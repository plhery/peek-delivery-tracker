---
title: SPX Express Brasilia seuranta: Shopee-tilaukset ja tilat
description: Seuraa SPX Express (Shopee Xpress) -pakettia Brasiliassa: BR-numerot, portugalinkieliset tilat, 3 toimitusyritystä, Agência Shopee ja hyvitykset.
slug: spx-express-brazil-paketin-seuranta
published: 2026-12-04
updated: 2026-12-25
---

SPX Express (Shopee Xpress) on Shopeen oma logistiikkaverkosto Brasiliassa, joka toimittaa Entrega Padrão -tilaukset ovellesi (enintään 3 yritystä) tai Agência Shopee -noutopisteeseen (säilytys 7 arkipäivää). Seuraa `BR`-seurantanumeroasi Shopee-sovelluksessa ("Eu" > "Minhas Compras" > "Status de Envio"), osoitteessa spx.com.br tai liittämällä se yllä olevaan kenttään.

## SPX Express -seurantanumero: mistä sen löytää

Avaa Shopee-sovelluksessa "Eu" (Minä) > "Minhas Compras" (Ostokseni), valitse tilaus kohdasta "A Caminho" (Matkalla; joissakin Shopee-artikkeleissa nimi on "A Receber", Vastaanotettavat) ja napauta sitten "Status de Envio" (lähetyksen tila) nähdäksesi jokaisen päivityksen. Shopee lisää seurantanumeron sinne automaattisesti heti kun se on olemassa, yhdessä arvioidun toimituspäivän kanssa.

Nämä ovat Peekin tunnistamat muodot (numerot keksittyjä):

| Muoto | Mikä se on |
| --- | --- |
| `BR4829105736491` | SPX Express: `BR`, 12 numeroa ja lopussa yksi numero. |
| `BR482910573649X` | SPX Express: `BR`, 12 numeroa ja lopussa yksi kirjain. |
| `BR482910573649XSPXLM48291057` | SPX Express: tällainen numero, jonka perässä on `SPXLM` ja 8 numeroa, kuten markkinapaikan etiketissä. |
| `EA482910576BR` | Kaksi kirjainta, yhdeksän numeroa ja `BR`: [Correios](carrier:correios-br)-koodi, ei SPX:n. |

Tilausnumero ("ID do pedido") ei ole seurantanumero, mutta Shopee voi kysyä sitä, kun otat yhteyttä asiakaspalveluun.

Kaikki Shopee-tilaukset eivät kulje SPX:llä. Shopee mainitsee palvelut Entrega Padrão (Shopee Xpress), Entrega Correios, jonka koodi toimii myös Correiosin sivustolla, sekä Entrega do Vendedor, jossa myyjä toimittaa itse ja päivittää tilan. Ulkomailta tuleville tilauksille Shopee nimeää Correiosin (paikallisella seurantanumerolla sovelluksessa) tai kumppaninsa Anjun Courierin. Silti SPX:n omassa seurannassa on rivejä myös joillekin ulkomailta tuleville paketeille (alla).

## Mitä SPX:n seurantatilat tarkoittavat

SPX kirjoittaa seurantansa portugaliksi; osa riveistä päättyy paikkakuntaan kaksoispisteen jälkeen.

| SPX:n rivi | Mitä se tarkoittaa sinulle | Peek näyttää |
| --- | --- | --- |
| `Pedido em preparação` | "Tilausta valmistellaan": myyjä valmistelee lähetystä. | "Label created" |
| `Pedido postado …` | "Tilaus jätetty kuljetettavaksi": myyjä vei sen jättöpisteeseen (spx.com.br lisää kaupungin); SPX noutaa sen sieltä. | "Received by carrier" |
| `Seu pedido foi coletado` | "Tilauksesi on noudettu": SPX:llä on paketti. | "Received by carrier" |
| `Seu pedido chegou ao centro logístico: …` | Saapui logistiikkakeskukseen. | "In transit" |
| `Seu pedido saiu do centro logístico: …` | Lähti logistiikkakeskuksesta. | "In transit" |
| `O pedido está em separação no centro logístico, novas atualizações em até 1 dia.` | Lajittelussa; SPX kertoo uusien päivitysten tulevan enintään 1 päivän sisällä. | "In transit" |
| `Pedido em trânsito` | Matkalla keskusten välillä. Osavaltioiden tai kaukaisten kaupunkien välillä paketti viettää Shopeen mukaan päiviä kuljetusrekassa, ja seuraava rivi ilmestyy vasta kun se puretaan ja skannataan oman osavaltiosi jakelukeskuksessa. | "In transit" |
| `Pedido em rota de entrega para seu endereço, aguarde pelas próximas horas.` | Jakelussa osoitteeseesi lähituntien aikana. | "Out for delivery" |
| `Houve um imprevisto durante a entrega do seu pedido …`, `Um imprevisto ocorreu …` | Toimitusta ei saatu tehtyä sinä päivänä; SPX kertoo yrittävänsä osoitteeseesi uudelleen heti kun voi. Katso yritykset alla. | "Delivery attempted" |
| `Pedido entregue` | Toimitettu. | "Delivered" |
| `Pedido será devolvido ao vendedor`, `Pedido será devolvido ao vendedor. Por favor, aguarde.` | Palautumassa myyjälle; pidempi rivi lisää vain "ole hyvä ja odota". | Matkalla takaisin lähettäjälle |
| `Pedido devolvido` | Palautettu myyjälle. | "Returned to sender" |
| `Pedido descartado` | Epäonnistuneen toimituksen jälkeen paketti hävitettiin: sitä ei toimitettu eikä palautettu myyjälle. Kysy asiasta Shopeelta. | "Needs attention" |

Jotkin paketit saavat sen sijaan SPX:n oman jakelukaluston rivejä, jotka alkavat `Seu pacote`, kuten `Seu pacote foi recebido pelo centro de triagem` (lajittelukeskuksessa), `Seu pacote foi recebido pelo centro de distribuição` (sinulle jakavassa keskuksessa), `Seu pacote está sendo entregue pelo entregador` (jakelussa keskus ensin; yksinään tilauksen luontipäivänä lähetettynä se tulkitaan matkalla olevaksi) ja `Seu pacote foi entregue` (toimitettu). Peek näyttää niille samat vaiheet, kuten "Out for delivery".

**Paketit ulkomailta.** `[China]`-alkuiset rivit ovat skannauksia Kiinassa, kuten `[China]O pedido foi liberado na alfândega de exportação` (läpäisi vientitullin). Sitten tulevat `Pedido chegou no Brasil` (saapui Brasiliaan), `Pedido está na alfândega de importação` (Brasilian tuontitullissa), `Pedido em inspeção na alfândega de importação` (tarkastuksessa) ja englanninkielinen `Import Customs Cleared`: tulli vapautti sen. Peek näyttää kahdelle tulliriville "At customs" ja `Import Customs Cleared` -rivin jälkeen taas "In transit".

Yksi rivi on huono uutinen: `O pacote não pôde ser importado, será retornado ou confiscado pela alfândega`. Tulli epäsi maahantuonnin, ja paketti palautetaan tai takavarikoidaan; Peek näyttää "Needs attention". Kysy Shopeelta: ulkomaisten tilausten hyvitykset etenevät tavanomaisten vaiheiden mukaan (alla).

## SPX-toimitus: yritykset, avainsana ja Agência Shopee

**Toimitusaika.** Sinä tai myyjä ette voi sopia toimituspäivää tai kellonaikaa. Shopee antaa 1–25 arkipäivää brasilialaisten myyjien tilauksille noudosta lukien ja yleensä 30–50 kalenteripäivää kansainvälisille tilauksille. Tilaussivu näyttää arvioidun päivämäärän.

**Toimitusyritykset.** Shopeen toimituskumppanit tekevät 3 yritystä ennen kuin tilaus palautuu myyjälle, ja epäonnistunut toimitus hyvitetään automaattisesti. Osoitetta voi muuttaa vain kerran ennen maksun vahvistamista. Sen jälkeen Shopeen ohje on antaa yritysten täyttyä ja ottaa hyvitys.

**Avainsana (palavra-chave).** Joihinkin tilauksiin tulee satunnainen salasana, jonka kerrot kuljettajalle ovella; vain sen tietävä henkilö voi ottaa paketin vastaan. Se löytyy tilaussivulta sekä Shopeen sähköpostista ja ilmoituksesta. Jos et ole kotona, anna se luotetulle henkilölle, kuten naapurille tai rakennuksen porteiro-ovimiehelle. Älä koskaan kerro sitä ennen kuin paketti on käsissäsi, ja kieltäydy toiselle nimelle tai osoitteeseen osoitetusta toimituksesta.

**Nouto Agência Shopee -pisteestä ("Retire Fácil").** Missä vaihtoehto on tarjolla, valitse se kassalla kohdasta "Opção de Envio" (toimitustapa) > "Ver mais" (näytä lisää) > "Retire Fácil" (helppo nouto); kotiinkuljetukseen ei voi vaihtaa myöhemmin. Paketin saapuessa Shopee lähettää PIN-koodin WhatsAppilla, sähköpostilla tai sovelluksessa, jossa tilaussivu näyttää myös viimeisen noutopäivän. Näytä PIN-koodi ja seurantanumero tiskillä; kuka tahansa, jolla on molemmat, voi noutaa puolestasi. Sinulla on 7 arkipäivää aikaa, minkä jälkeen SPX ottaa paketin takaisin. Jos toimipiste ei ole tilapäisesti käytettävissä, Shopee voi toimittaa oletusosoitteeseesi. [SPX:n kartta](https://spx.com.br/service-point) etsii toimipisteet: valitse "Retirar um pacote" (nouda paketti).

## Paketit ulkomailta: Remessa Conforme ja verot

Receita Federal listaa Shopeen Remessa Conforme -ohjelmassa (PRC) sertifioitujen kauppojen joukkoon. Sertifioidussa kaupassa tuontitulli ja ICMS maksetaan kassalla. Tarkista, että verot näkyvät kassanäytöllä: jos eivät, Receita sanoo niiden veloitettavan paketin saapuessa ja menetät alennetun tullin.

Verokannat Receitan sivulla (päivitetty 12. kesäkuuta 2026):

- **Tuontitulli** sertifioidussa kaupassa yksityishenkilön paketille 12. toukokuuta 2026 alkaen rekisteröidyissä ilmoituksissa: 0 % enintään US$50 tullausarvosta (tavarat, rahti ja vakuutus); yli US$50 arvolta 60 %, josta vähennetään US$30 vastaava määrä tullista.
- **ICMS**, osavaltiokohtainen vero: tällä hetkellä 17–20 % osavaltiosta riippuen, riippumatta kaupan sertifioinnista.

Shopee kertoo, että epäselvä CPF (veronumero) voi estää kansainvälisen oston eikä tuontiveroja hyvitetä. Jos tulli pysäyttää Anjun Courierin toimittaman tilauksen, Shopee pyytää maksu- ja hintatodistuksen, kopion henkilöllisyystodistuksesta sekä Receitan arvolomakkeen (RCV). Correios-paketin kohdalla tarkista odottavat toimenpiteet Correiosin seurannasta; katso [Correios Brazil](carrier:correios-br). Receita ei lähetä maksulappuja (boletos), soita eikä lähetä sähköpostia näiden verojen perimiseksi.

## SPX-paketti ei päivity, on myöhässä tai ei saapunut

**Ei päivitystä päiviin.** Shopeen mukaan tämä on tavallista: seuranta muuttuu vasta kun paketti skannataan uudessa keskuksessa, joten pitkät matkat osavaltioiden välillä, viikonloput ja keskusten jonot pitävät tilan paikoillaan. Reitti, joka näyttää kulkevan sinusta poispäin, kuuluu myös suunnitelmaan. Yleensä useampi vaihe ilmestyy kerralla, kun paketti lähtee jakeluun. Katso [seuranta ei päivity](guide:tracking-not-updating).

**Numero ei toimi.** Pakettia ei ehkä ole vielä noudettu, tai numero voi olla väärä tai puuttua vielä järjestelmästä. Kysy myyjältä Shopee-chatissa; Shopee kertoo, ettei se tarkoita paketin katoamista.

**Myöhässä.** Odota, kunnes arvioitu päivämäärä on mennyt ohi. Sen jälkeen voit pyytää hyvitystä: "Eu" > "A Caminho" > tilaus > "Pedido de Reembolso" (hyvityspyyntö), syy "Não recebi o pedido" (En saanut tilausta). Myyjällä on 2 päivää aikaa vastata, tai hyvitys menee läpi automaattisesti. Shopeen mukaan useimmat myöhästyneet tilaukset saapuvat 5 päivän kuluessa arvioidusta päivästä.

**Toimitettu, mutta ei vastaanotettu.** Tarkista naapureilta, perheeltä ja talon vastaanotosta tai porteiro-ovimieheltä, ja pyydä sitten hyvitystä sovelluksessa: Entrega Padrão -lähetyksissä 7 päivän kuluessa toimituksesta. Shopee voi pyytää kuljetusyhtiötä tutkimaan asiaa ("acareação"): sinuun voidaan ottaa yhteyttä WhatsAppilla tai sähköpostilla, tai kuljettaja voi tulla takaisin. Lisää oppaassa [toimitettu, mutta ei saatu](guide:delivered-not-received).

**Palautettu.** Rivin `Pedido será devolvido ao vendedor` jälkeen paketti on matkalla takaisin. Shopee hyvittää epäonnistuneen toimituksen automaattisesti; katso [palautettu lähettäjälle](guide:returned-to-sender).

## SPX Express -yhteystiedot: ota yhteys Shopeen kautta

Shopeen mukaan et voi ottaa suoraan yhteyttä kuljetusyhtiöön seurannasta tai toimituksesta: Shopee hoitaa sen Garantia Shopee (Shopee-takuu) -suojan puitteissa. Näin tavoitat Shopeen:

- **Chat Shopee**: sovelluksessa "Eu" > "Central de Ajuda" (Ohjekeskus), vieritä kohtaan "Atendimento ao Cliente" (Asiakaspalvelu) ja valitse "Chat Shopee". Maanantaista perjantaihin 8:00–22:00, viikonloppuisin 8:00–20:00 Brasílian aikaa.
- **Pyyntölomake**: milloin tahansa [asiakaspalvelun aukioloajat -sivulta](https://help.shopee.com.br/portal/4/article/141507). Pidä tilausnumero esillä.
- **Epäasiallisesti toiminut kuljettaja**, esimerkiksi lisämaksun pyytäminen: ilmoita asiasta Chat Shopeessa.
- **Edelleen ratkaisematta?** Shopee Brasil on mukana hallituksen valituspalvelussa [consumidor.gov.br](https://www.consumidor.gov.br). Yritykset sitoutuvat vastaamaan siellä 10 päivän kuluessa. Tarvitset hopea- tai kultatason gov.br-tilin.

> Shopee ottaa sinuun yhteyttä vain virallisten kanavien, kuten sovelluksen, vahvistettujen some-tilien tai shopee.com-päätteisten sähköpostien kautta. Rahti maksetaan aina sovelluksessa: viesti, jossa pyydetään maksamaan toimitus muualla, on huijaus. Katso [toimitushuijausviestit](guide:delivery-scam-texts).

## Seuraa SPX Express -pakettia Peekillä

[Peek](/) tunnistaa SPX Express Brazilin heti `BR`-numerosta, jossa on 12 numeroa ja lopussa numero tai kirjain. Myös spx.com.br-seurantalinkistä (`/track?` tai `/detail/` numeron kanssa) Peek tunnistaa SPX:n, vaikka tekstiviestissä linkki olisi ilman `https://`-alkua. Peekin SPX-haku hyväksyy vain `BR`-numerot, ei Shopee-tilausnumeroita.

Peek lukee samaa seurantaa kuin spx.com.br ja näyttää tilan, SPX:n omat rivit (portugaliksi, muutamat englanniksi), paikkakunnan, jonka SPX antaa keskusten, hubien ja satamien skannauksille sekä toimitusajan. Se näyttää myös joitakin rivejä, jotka SPX:n sivu piilottaa, kuten `Seu pedido chegou ao último centro logístico` (saapui viimeiseen logistiikkakeskukseen) tai epäonnistuneen noudon myyjältä ("Label created"). Kun epäonnistunut nouto tulee rivin `Pedido postado …` jälkeen, se tapahtui jättöpisteessä: paketti jää sinne ja Peek näyttää "Received by carrier", ellei SPX ilmoita, ettei myyjä ollut valmistellut tilausta ("Label created"). Arvioitua toimituspäivää, painoa, noutopistettä tai jakelukumppania ei näy. Jaetulla linkillä toimitusrivi näyttää vain "Delivered" ilman vastaanottajan nimeä. Tilaus, avainsana, Agência-PIN ja hyvitykset pysyvät Shopee-sovelluksessa.

Niin kauan kuin SPX ei vielä tunne numeroa, Peek näyttää "Waiting for SPX Express Brazil" ja jatkaa tarkistamista. Jos SPX ei vieläkään tunne sitä kahden päivän kuluttua eikä mikään muu palvelu ole vastannut sille, Peek kertoo siitä ja lisää, että voi kestää päiviä, ennen kuin ulkomailta tuleva paketti näkyy seurannassa. Peek-tilillä numero tarkistetaan sen jälkeen uudelleen vain 3 ja 7 päivän kuluttua lisäämisestä eikä enää 14 päivän jälkeen, ellei pakettia päivitetä manuaalisesti tai sen linkkiä avata. Jos paketti on yhä matkalla ja 4 päivää kuluu ilman uutta skannausta, Peek näyttää "Get help from SPX Express Brazil", joka avaa Shopeen asiakaspalvelun aukioloajat -sivun.

Kun pidät paketin auki tai sen toimituspäivänä ilmoitusten ollessa päällä, Peek tarkistaa enintään 10 minuutin välein tai 2 minuutin välein klo 6:00 paikallista aikaa alkaen sinä päivänä, kun SPX skannaa paketin jakeluun, niin kauan kuin SPX:n oma seuranta vastaa; muulloin tunnin välein. Kun toimituspäivänä on kulunut muutama tunti ilman uutisia, Peek tarkistaa harvemmin. Pelkkien seurantapalvelujen kautta tunnin välein, 3 tunnin välein hiljaisen päivän jälkeen ja samana päivänä enintään 15 minuutin välein, kun pidät sen auki tai ilmoitukset ovat päällä. Kahden uutisettoman päivän jälkeen (12 tuntia, kun paketti näyttää yhä "Label created" tai "Received by carrier") Peek tarkistaa tunnin välein, ja 6 tunnin välein seitsemän uutisettoman päivän jälkeen tilassa "Label created". Kun paketin ilmoitukset ovat pois päältä eikä kukaan ole avannut Peekiä tai paketin linkkiä viimeisen tunnin aikana, Peek tarkistaa sen 6 tunnin välein, myös silloin kun paketti on jakelussa. Se voi lähettää ilmoituksia asetuksilla "Every scan", "Important steps" tai "Delivery only". Se ei voi ottaa yhteyttä SPX:ään tai Shopeen puolestasi.

## Kysymyksiä SPX Express Brazil -seurannasta

### Onko SPX Express sama asia kuin Shopee Brasiliassa?

Kyllä, se on Shopeen oma virallinen logistiikkaverkosto Brasiliassa, jota SPX Express Brasil Ltda. operoi yli 100 logistiikkahubin ja 11 jakelukeskuksen kautta.

### Miten seuraan SPX Expressin BR-pakettinumeroa?

Avaa Shopee-sovellus ("Eu" > "Minhas Compras" > tilauksesi > "Status de Envio"), syötä `BR`-seurantanumero osoitteessa spx.com.br tai liitä se Peekiin yllä.

### Mitä "Pedido em rota de entrega para seu endereço" tarkoittaa?

Paketti on jakelussa osoitteeseesi, ja SPX kehottaa odottamaan sitä lähituntien aikana. Jos tilaukseen kuuluu toimitusavainsana (palavra-chave), pidä se valmiina kuljettajaa varten.

### Kauanko SPX Expressin toimitus kestää ja monta yritystä se tekee?

Shopee antaa 1–25 arkipäivää noudosta Brasilian sisäisille tilauksille ja yleensä 30–50 kalenteripäivää kansainvälisille tilauksille. Kumppanit tekevät 3 toimitusyritystä ennen paketin palauttamista automaattista hyvitystä varten; Agência Shopee -noutopisteet säilyttävät paketteja 7 arkipäivää.

### Voinko ottaa suoraan yhteyttä SPX Express Braziliin?

Shopeen mukaan et: se hoitaa kaiken seurannan, toimitusongelmat ja hyvitykset Chat Shopeen (maanantaista perjantaihin 8:00–22:00, viikonloppuisin 8:00–20:00 Brasílian aikaa) tai asiakaspalvelun pyyntölomakkeen kautta.

:::sources
- [SPX Express: Home](https://spx.com.br/br) – Shopeen integroitu logistiikka Brasiliassa, hubit ja jakelukeskukset, seurantakenttä, Agência Shopee -haku, SPX Express Brasil Ltda.
- [SPX Express: Sobre Nós](https://spx.com.br/br/help-center/about-us.html) – seuranta Shopee-sovelluksessa
- [SPX Express: Encontre uma Agência Shopee](https://spx.com.br/service-point) – toimipistekartta, "Retirar um pacote"
- [Shopee: O que é a SPX Express?](https://help.shopee.com.br/portal/4/article/197188) – Shopeen oma virallinen logistiikka Brasiliassa
- [Shopee: O que é Shopee Xpress (SPX)?](https://help.shopee.com.br/portal/4/article/76163) – nimi, nouto, jakelukeskus, kumppanit
- [Shopee: Posso entrar em contato com os parceiros logísticos da Shopee?](https://help.shopee.com.br/portal/4/article/76264) – toimitustavat, seuranta sovelluksessa, ei suoraa yhteyttä kuljetusyhtiöön, 3 yritystä
- [Shopee: Como faço para verificar o status do meu pedido?](https://help.shopee.com.br/portal/4/article/76323) – Correios-koodit
- [Shopee: Quais são as opções de envio disponíveis na Shopee?](https://help.shopee.com.br/portal/4/article/76335) – seurantanumero jaetaan automaattisesti
- [Shopee: Como eu acho a data prevista de entrega para o meu pedido?](https://help.shopee.com.br/portal/4/article/81887) – arvioitu päivä, Status de Envio
- [Shopee: Como encontro o ID do pedido da minha compra?](https://help.shopee.com.br/portal/4/article/76194) – tilausnumero
- [Shopee: O que é logística do vendedor?](https://help.shopee.com.br/portal/4/article/132039) – myyjän toimitus ja seurantalinkki
- [Shopee: Como minha encomenda do exterior será entregue quando chegar ao Brasil?](https://help.shopee.com.br/portal/4/article/76363) – Correios ulkomaisille tilauksille
- [Shopee: Por que meu pedido está parado na alfândega do Brasil?](https://help.shopee.com.br/portal/4/article/153683) – Correios tai Anjun Courier, asiakirjat, RCV
- [Shopee: Quando receberei meu pedido?](https://help.shopee.com.br/portal/4/article/76349) – 1–25 arkipäivää, 30–50 päivää
- [Shopee: Posso agendar a data e hora de entrega do meu pedido?](https://help.shopee.com.br/portal/4/article/76333) – ei ajanvarausta, yritykset, automaattinen hyvitys
- [Shopee: Posso alterar meu endereço de entrega depois que meu pedido for feito?](https://help.shopee.com.br/portal/4/article/76279) – osoitteenmuutokset
- [Shopee: O que é a palavra-chave no meu pedido?](https://help.shopee.com.br/portal/4/article/127204) – avainsana, 3 yritystä, hyvitys
- [Shopee: O que fazer quando não estiver em casa para informar a palavra-chave?](https://help.shopee.com.br/portal/4/article/127206) – luotettu henkilö
- [Shopee: O que fazer se minha palavra-chave não funcionar corretamente?](https://help.shopee.com.br/portal/4/article/127205) – väärästä toimituksesta kieltäytyminen
- [Shopee: Retirada de pacotes na Agência Shopee](https://help.shopee.com.br/portal/4/article/164642) – Retire Fácil, ilmoitukset, PIN, määräaika
- [Shopee: Sobre a Agência Shopee](https://help.shopee.com.br/portal/4/article/164639) – PIN ja seurantanumero, 7 arkipäivää, SPX ottaa takaisin, ei vaihtoa, uudelleenohjaus
- [Shopee: Meu pedido está sem atualização no rastreamento](https://help.shopee.com.br/portal/4/article/223973) – ei päivittäisiä päivityksiä, päiviä rekassa osavaltioiden välillä, 5 päivää arvioidun päivän jälkeen
- [Shopee: Por que meu pedido está parado ou mudou de rota?](https://help.shopee.com.br/portal/4/article/159363) – reittimuutokset
- [Shopee: Por que meu código de rastreio não está funcionando?](https://help.shopee.com.br/portal/4/article/76369) – syyt, kysy myyjältä
- [Shopee: O que devo fazer se não receber meu pedido até a data prevista de entrega?](https://help.shopee.com.br/portal/4/article/76321) – hyvitysvaiheet, 2 päivää myyjälle
- [Shopee: O que devo fazer se não receber um pedido, mas o status está como Entregue?](https://help.shopee.com.br/portal/4/article/76207) – tarkistukset, acareação
- [Shopee: Como faço para solicitar devolução/reembolso?](https://help.shopee.com.br/portal/4/article/76204) – 7 päivää toimituksesta
- [Shopee: Como entro em contato com o Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/78354) – Chat Shopee, aukioloajat
- [Shopee: Qual horário do Atendimento ao Cliente da Shopee?](https://help.shopee.com.br/portal/4/article/141507) – aukioloajat, pyyntölomake
- [Shopee: O entregador do meu pedido teve uma má conduta](https://help.shopee.com.br/portal/4/article/224511) – kuljettajasta ilmoittaminen
- [Shopee: Como faço para detectar um golpe?](https://help.shopee.com.br/portal/4/article/76330) – viralliset kanavat, rahti maksetaan sovelluksessa
- [Shopee: Por que não consigo concluir minha compra internacional?](https://help.shopee.com.br/portal/4/article/141561) – epäselvä CPF
- [Shopee: Como solicitar devolução/reembolso ou realizar o cancelamento da minha compra internacional?](https://help.shopee.com.br/portal/4/article/134867) – samat hyvitysvaiheet, tuontiveroja ei hyvitetä
- [Receita Federal: Tributação](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao) – verokannat 12. toukokuuta 2026 alkaen, ICMS, maksaminen, huijaukset
- [Receita Federal: Em que momento vou pagar os impostos?](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/preciso-pagar-impostos-nas-compras-internacionais/em-que-momento-pagarei-o-imposto) – verot kassalla
- [Receita Federal: Empresas certificadas no Programa Remessa Conforme](https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/empresas-certificadas-no-programa-remessa-conforme-prc) – Shopee sertifioitu
- [Consumidor.gov.br: Início](https://www.consumidor.gov.br/pages/principal/) – 10 päivää, gov.br-tilin taso
- [Consumidor.gov.br: Empresas participantes](https://www.consumidor.gov.br/pages/principal/empresas-participantes) – Shopee Brasil
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – SPX:n tilarivit, numeromuodot, linkit, mitä Peek näyttää
:::
