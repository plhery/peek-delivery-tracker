---
title: Huaya Express sledenje: številke HYYT in kje se ustavijo
description: Sledite paketu Huaya Express (华亚运通) iz Guangdžova: oblika HYYT…GZ, pomen skeniranj, zakaj se posodobitve ustavijo ob predaji in stiki.
slug: huaya-express-sledenje-posiljki
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) je špediter iz Guangdžova, ki pošilja spletna naročila s Kitajske v tujino. Huaya ne objavlja oblike številk; tovorni listi, ki jih Peek pozna, so `HYYT`, dvanajst števk in `GZ`: prilepite svojega v zgornje polje ali sledite povezavi 物流跟踪 (sledenje logistike) v zgornjem meniju hyytgz.com. Sledenje Huaya se konča pri `It has been handed over to the service provider.` ali po nekaj skeniranjih lokalnega prevoznika (v ZDA včasih vse do `Delivered`) in nikoli ne imenuje tega prevoznika ali njegove številke, razen na liniji prek DHL v Nemčiji in na liniji v Mehiko, kjer kopira skeniranja DHL in J&T Express, ter na švedski liniji, ki imenuje Early Bird.

## Številka za sledenje Huaya Express: kako je videti

Huaya ne objavlja oblike številk. Zgradba, ki jo Peek pozna, je HYYT, dvanajst števk in GZ. Primeri številk, vse izmišljene:

| Številka | Kaj je |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, dvanajst števk, GZ: oblika tovornega lista Huaya Express. |
| `HYYT00000000017GZ` | Enajst števk: ena se je izgubila pri kopiranju. Ponovno jo kopirajte iz sporočila prodajalca. |
| `RR482910576CN` | Številka poštne pošiljke, ki se konča s CN: sledi ji [China Post](carrier:china-post), ne Huaya. |

Peek prebere številko s presledki ali brez njih, z velikimi ali malimi črkami.

**Kje dobiti številko.** Huaya dela za trgovine: njena domača stran navaja trgovine Shopify, Vova, DHgate (敦煌) in prodajalce na Facebooku. Številka torej pride od trgovine, pri kateri ste naročili; če je še niste prejeli, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number). Sledilnik Huaya sprejme tudi referenco naročila iz trgovine, vneseno natančno tako, kot jo je zapisala trgovina, vključno z vezaji.

**Povezava za sledenje z naslovom IP.** Sledilnik Huaya ni na hyytgz.com, temveč na številčnem naslovu prek navadnega protokola HTTP. Povezavo do njega z `trackIndex.htm`, `documentCode=` in vašo številko prilepite naravnost v Peek. Povezava 物流跟踪 v nogi strani namesto tega odpre 17TRACK, storitev sledenja.

## Razlaga statusov sledenja Huaya Express

Sledilnik Huaya ima kitajsko in angleško različico. Vrstice skeniranj, ki jih Peek pozna z njega, so v angleščini, razen sprejema v skladišče in nekaj poznejših vrstic o letališču, letu, carini in predaji, ki lahko pridejo v kitajščini, ter ene vrstice s Švedske v švedščini. V vrstnem redu, kot jih paket prejme:

| Huaya navaja | Kaj pomeni za vas |
| --- | --- |
| `Shipping Label Created` | Nalepka prevoznika, ki bo dostavil v vaši državi, obstaja: samo podatki o naročilu, Huaya paketa še nima. |
| `Shipment not yet received or processed` | Prav tako vrstica dostavnega prevoznika, posredovana preden paket doseže zbirno točko Huaya: ta prevoznik ima samo podatke o naročilu in tudi Huaya paketa še nima. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya ima paket v svojem skladišču v Guangdžovu: prvo skeniranje v njenih rokah. Kitajska vrstica sporoča, da je prispel na sprejemno točko. |
| `Package departed from the warehouse` | Zapustil je to skladišče. |
| `Customs export clearance completed` | Celinska Kitajska ga je sprostila za izvoz. Uvozni pregled v vaši državi pride pozneje. |
| `Package handed over to airline` | Predano letalskemu prevozniku za mednarodni del poti. |
| `Shipment Announced` | Huaya je obvestila prevoznika, ki bo dostavil v vaši državi. Ta prevoznik ga še ni prejel. |
| `Package in transit to destination country` | Na poti v vašo državo. |
| `Package arrived at destination country` | Prispel je v vašo državo. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Carina vaše države ga je spustila skozi; lokalni prevoznik ga mora še prevzeti. |
| `It has been handed over to the service provider.` | Lokalni prevoznik ga je prevzel. Huaya ne imenuje niti tega prevoznika niti njegove številke, vrstice, ki jih Peek pozna po tem, pa so skeniranja ameriškega prevoznika: `Arrived at Origin Hub` v njegovem prvem vozlišču pri letališču O'Hare v Chicagu, nato `Departed Origin Hub`, `Arrived at Destination Hub` (njegovo vam najbližje vozlišče), `Departed Destination Hub`, `Arrived At Warehouse`, njegovo skladišče pred dostavno vožnjo, `Out for Delivery`, sama vožnja (»Out for delivery« v Peeku), in `Delivered` v vašem kraju (»Delivered« v Peeku). |
| `Din leverans ?r bokad med Early Bird.` | Švedsko »Vaša dostava je rezervirana pri Early Bird«: na Švedskem bo paket dostavil [Early Bird](carrier:early-bird). Sledilnik Huaya zapiše črko `ä` v `är` kot `?`. |

Časi Huaya prihajajo brez časovnega pasu: so po pekinškem času, razen pri kopiranih skeniranjih DHL in skeniranjih ameriškega prevoznika v ameriškem mestu, ki ohranijo čas kraja skeniranja, ter pri kopiranih skeniranjih J&T Express na liniji v Mehiko, ki so po času mesta Ciudad de México. Če sledilnik za številko nima ničesar, njegov stolpec 参考号 (referenčna številka) ponovi številko, preostanek vrstice pa ostane prazen.

## Kdo dostavlja pakete Huaya Express

Zapis sledenja Huaya ne navaja dostavnega podjetja in druge številke, razen DHL v skeniranjih DHL, ki jih kopira na liniji prek Nemčije, J&T Express v skeniranjih, ki jih kopira na liniji v Mehiko, ter Early Bird v švedski vrstici. Tudi njeno spletno mesto tega ne razjasni: strani za prodajalce si med seboj nasprotujejo. Stran za britansko linijo se konča pri USPS, stran za avstralsko linijo pa paket pošlje z letalom v ZDA za USPS. Prevoznik, ki dostavi vaš paket, je tisti, ki ga navede prodajalec, zato prosite prodajalca za tega prevoznika in njegovo številko za sledenje. Uvozne dajatve so obravnavane v članku [paketi, zadržani na carini](guide:customs).

## Paket Huaya Express ne prispe ali sledenje miruje

**Zadnja vrstica `It has been handed over to the service provider.`** Sledilnik Huaya za njo morda ne doda ničesar več: doslej opažene poznejše vrstice so skeniranja ameriškega prevoznika od `Arrived at Origin Hub` vse do `Delivered`. Paket zdaj potuje pod lastno številko lokalnega prevoznika: vprašajte prodajalca za prevoznika in to številko ter mu sledite tam. Več o tem v članku [sledenje paketu s Kitajske](guide:tracking-from-china).

**Čakanje po vrstici za uvozno carino.** Carina je končana in paket čaka, da ga prevzame lokalni prevoznik. Če mine več dni brez vrstice o predaji, obvestite prodajalca. Glejte [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Brez rezultata.** Peek razume odgovor Huaya na neznano številko (zgoraj), kot da Huaya pošiljko navaja še brez skeniranja: Peek preverja naprej in prikazuje »Waiting for Huaya Express«, brez poziva k preverjanju številke. Zato sami preverite, kar ste vtipkali, glede na sporočilo prodajalca: HYYT, dvanajst števk, GZ. Če je pravilno in Huaya še vedno nima ničesar, prosite prodajalca za potrditev, da je paket oddal prek Huaya.

**Zamuda, izguba ali vračilo.** Pogoji reklamacij Huaya so napisani za trgovine, ki naročajo pri njej, ne za vas. Prosite prodajalca za nov paket ali vračilo kupnine, in če prodajalec ne odgovarja več, odprite spor na tržnici, kjer ste kupili. Glejte [izgubljeni paketi](guide:lost-parcel), [vrnjeno pošiljatelju](guide:returned-to-sender) in [dostavljeno, vendar ne prejeto](guide:delivered-not-received).

## Kontaktna številka in podpora strankam Huaya Express

Kar navaja hyytgz.com, vse v kitajščini:

- **Telefon**: 18039073131, ki ga spletno mesto imenuje servisna linija podjetja (公司服务热线), 19927659392 in na strani za stik 15659593733 (tudi WeChat). To so kitajske mobilne številke: ob klicu izven celinske Kitajske dodajte +86. Delovni čas ali jeziki niso navedeni.
- **E-pošta**: 2065332407@qq.com, naslov QQ Mail, označen kot e-pošta podjetja (公司邮箱).
- **Obrazec**: stran 投诉建议 (pritožbe in predlogi) zahteva vaše ime, mobilno številko, e-poštni naslov in sporočilo.
- **Lokacija**: okrožje Baiyun v Guangdžovu (广州市白云区), kot navaja noga njenih strani.

Strani 关于我们 (o nas) in 服务网点 (poslovalnice) ne vsebujeta ničesar razen naslova in nobena stran ni napisana za prejemnike. Za vse v zvezi z naročilom začnite pri trgovini.

## Sledite paketu Huaya Express s Peekom

Prilepite številko HYYT…GZ ali povezavo na sledilnik Huaya z njo za `documentCode=` in [Peek](/) jo takoj razvrsti pod Huaya Express: v katalogu Peeka ta zgradba pripada samo Huaya. Referenca naročila trgovine ni videti nič posebnega, vendar Peek spremlja več kot 5.500 prevoznikov: vnesite referenco, nato izberite Huaya Express pod »Change« (najdeta ga tudi 华亚运通 ali GZHY). Pri paketu, ki ste ga že dodali, uporabite »Change carrier«. Peek nato prikaže tudi številko, pod katero Huaya sledi naročilu. Vendar Peek izpusti vezaje, zato referenco z vezaji poiščite na lastnem sledilniku Huaya.

Peek dobiva posodobitve z lastnega sledilnika Huaya: vsako vrstico z lastnimi besedami Huaya s krajem, kadar ga ima, ter ciljno državo. Vrstica nalepke in `Shipment not yet received or processed` se prikažeta kot »Label created«, skeniranje v skladišču kot »Received by carrier«, zgornje poznejše vrstice kot »In transit«, `Out for Delivery` in `Delivered` ameriškega prevoznika pa kot »Out for delivery« in »Delivered«. Časi se pretvorijo iz pekinškega časa v časovni pas vaše naprave (kopirana skeniranja DHL in skeniranja ameriškega prevoznika v ameriškem mestu iz časa kraja skeniranja, kopirana skeniranja J&T Express iz časa mesta Ciudad de México); na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in njegovim imenom. Če sledilnik Huaya prikaže vrstico, katere čas v Pekingu še ni napočil, jo Peek do takrat izpusti iz skeniranj. Peek zadrži tudi vrstico, za katero zapis kaže, da je bila zapisana več kot dvanajst ur pred časom, ki ga nosi, ali več kot šest ur pred njim v isti sekundi kot takšna vrstica: gre za napoved, ne za skeniranje. Zgodovina se takrat začne z »Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.«, dokler paket ni dostavljen ali vrnjen, in »Show them« izpiše te vrstice sivo, vsako z »Predicted for« in njenim dnevom, dokler ta ni napočil, ali z »Written in advance for«, ko je minil; nikoli ne štejejo kot skeniranje, ne spremenijo statusa in ne pošljejo obvestila. Če je katera od teh vrstic dostava, katere čas je že napočil, in nobeno skeniranje ne pravi, da je bil paket dostavljen ali vrnjen, Peek pod statusom doda: »Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.« Huaya ne poda datuma dostave, zato Peek nobenega ne prikaže.

Zapis Huaya Peeka ne oskrbi z nobenim dostavnim podjetjem ali številko za nadaljnje sledenje, zato Peek ostane pri sledilniku Huaya, katerega zgodovina se konča pri vrstici o predaji ali pri skeniranjih ameriškega prevoznika za njo, včasih vse do dostave; le na liniji prek DHL v Nemčiji ali na liniji v Mehiko gre naprej s skeniranji DHL ali J&T Express, ki jih kopira Huaya. Za spremljanje preostanka dodajte številko lokalnega prevoznika, ki jo dobite pri prodajalcu, kot drugi paket.

Peek obe carinski vrstici šteje kot v tranzitu, saj poročata o opravljenem carinjenju in ne o zadržanju, kitajsko vrstico `航班落地，清关中` (pristalo, carinjenje v teku) pa kot »At customs«. Tako vas od lastnih vrstic Huaya nastavitev »Important steps« (dostava, prevzem, carina, neuspeli poskusi in vračila) obvesti samo o tej edini, »Delivery only« pa ostane tiho. Kopirana skeniranja DHL in J&T Express ter skeniranja ameriškega prevoznika vas obveščajo kot pri vsakem drugem prevozniku: dostavna vožnja in dostava tudi pod »Delivery only«.

## Vprašanja o sledenju Huaya Express

### Kaj je Huaya Express (华亚运通)?

Je 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), špediter iz Guangdžova, ki pošilja za trgovine Shopify, Vova, DHgate in prodajalce na Facebooku. Na spletnem mestu navaja, da uporablja predvsem China Post, lastne linije z vključenimi dajatvami v ZDA in Evropo, linije za občutljivo blago ter štiri velika ekspresna podjetja.

### Kako je videti številka za sledenje Huaya Express?

Huaya ne objavlja oblike številk; tovorni listi, ki jih Peek pozna, imajo 18 znakov: `HYYT`, dvanajst števk in `GZ`. Prilepite jo v zgornje polje v Peeku (ki takoj prepozna Huaya Express) ali odprite sledilnik Huaya prek povezave 物流跟踪 v zgornjem meniju na hyytgz.com.

### Zakaj se je moje sledenje Huaya ustavilo pri »It has been handed over to the service provider.«?

Del poti Huaya se konča, ko lokalni prevoznik v vaši državi po uvozni carini prevzame paket. Huaya ne imenuje niti tega prevoznika niti njegove številke, niti kadar posreduje skeniranja ameriškega prevoznika (včasih vse do `Delivered`); le linija prek DHL v Nemčiji in linija v Mehiko, katerih skeniranja DHL in J&T Express kopira, ter švedska linija, ki imenuje Early Bird, povedo, kdo dostavlja. Vprašajte prodajalca za prevoznika in njegovo številko.

### Na koga se obrnem glede izgubljenega ali zakasnelega paketa Huaya Express?

Obrnite se na trgovino ali tržnico, kjer ste kupili: pogoji reklamacij Huaya so napisani za pošiljatelje, hyytgz.com pa navaja le kitajske mobilne številke (`18039073131`, `19927659392`, `15659593733`), naslov QQ Mail (`2065332407@qq.com`) in obrazec za pritožbe, vse v kitajščini, brez ene same strani za prejemnike.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (domača stran)](http://hyytgz.com/) – ime in logotip podjetja, trgovine, za katere dela, glavne storitve, povezave 物流跟踪 (sledilnik v kitajščini in angleščini, 17TRACK), servisna linija, e-pošta podjetja, naslov Baiyun
- [Huaya Express: 欧洲双清包税小包 (liniji za Evropo in Združeno kraljestvo)](http://hyytgz.com/ywfw.php?id=21) – britanske linije z ameriškim besedilom, ki se končajo pri USPS; pogoji reklamacij za pošiljatelje
- [Huaya Express: 澳大利亚专线小包 (avstralska linija)](http://hyytgz.com/ywfw.php?id=27) – avstralska linija z letom v ZDA za USPS; pogoji reklamacij za pošiljatelje
- [Huaya Express: 投诉建议 (pritožbe in predlogi)](http://hyytgz.com/message.php) – polja obrazca
- [Huaya Express: 关于我们 (o nas)](http://hyytgz.com/about.php) – brez vsebine
- [Huaya Express: 服务网点 (poslovalnice)](http://hyytgz.com/outlets.php) – brez vsebine
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – angleško ime podjetja, naslov sledilnika in povezave, oblika HYYT, besedila in pomeni skeniranj (ameriškega prevoznika vse do `Delivered`, vrstica dostavnega prevoznika pred zbirno točko), pekinška ura (lokalna ura za kopirana skeniranja DHL in skeniranja ameriškega prevoznika v ameriškem mestu, čas mesta Ciudad de México za kopirana skeniranja J&T Express), vrstice z datumom po preverjanju, odgovor na neznano številko, iskanje po referenci, noben dostavni prevoznik ni imenovan, kaj Peek prikazuje
:::
