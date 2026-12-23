---
title: Huaya Express sledovanie: čísla HYYT a kde sa zastavujú
description: Sledujte balík Huaya Express (华亚运通) z Kuang-čou: formát HYYT…GZ, význam skenov, prečo sa aktualizácie zastavia pri odovzdaní a kontakty.
slug: huaya-express-sledovanie-zasielok
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) je špeditér z Kuang-čou, ktorý posiela internetové objednávky do zahraničia z Číny. Huaya nezverejňuje žiadny formát čísel; nákladné listy, ktoré Peek pozná, sú `HYYT`, dvanásť číslic a `GZ`: vložte svoj do poľa vyššie alebo kliknite na odkaz 物流跟踪 (sledovanie logistiky) v hornej ponuke hyytgz.com. Sledovanie Huaya sa končí riadkom `It has been handed over to the service provider.` alebo po niekoľkých skenoch miestneho dopravcu (v USA niekedy až po `Delivered`) a nikdy tohto dopravcu ani jeho číslo nemenuje, okrem linky cez DHL v Nemecku a linky do Mexika, kde kopíruje skeny DHL a J&T Express, a švédskej linky, ktorá menuje Early Bird.

## Sledovacie číslo Huaya Express: ako vyzerá

Huaya nezverejňuje formát čísel. Usporiadanie, ktoré Peek pozná, je HYYT, dvanásť číslic a GZ. Príklady čísel, všetky vymyslené:

| Číslo | Čo to je |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, dvanásť číslic, GZ: tvar nákladného listu Huaya Express. |
| `HYYT00000000017GZ` | Jedenásť číslic: jedna sa stratila pri kopírovaní. Skopírujte ho znova zo správy predajcu. |
| `RR482910576CN` | Poštové sledovacie číslo končiace na CN: sleduje ho [China Post](carrier:china-post), nie Huaya. |

Peek číta číslo s medzerami aj bez nich, veľkými aj malými písmenami.

**Ako získať číslo.** Huaya pracuje pre obchody: jej domovská stránka menuje obchody Shopify, Vova, DHgate (敦煌) a predajcov na Facebooku. Číslo teda pochádza z obchodu, v ktorom ste objednávali; ak ste ho nedostali, pozrite si [ako nájsť svoje sledovacie číslo](guide:find-tracking-number). Sledovanie Huaya prijíma aj referenciu objednávky z obchodu, napísanú presne tak, ako ju napísal obchod, vrátane pomlčiek.

**Sledovací odkaz s IP adresou.** Sledovanie Huaya nie je na hyytgz.com, ale na číselnej adrese cez obyčajné HTTP. Odkaz naň, s `trackIndex.htm`, `documentCode=` a vaším číslom, vložte priamo do Peeku. Odkaz 物流跟踪 v päte stránky namiesto toho otvára sledovaciu službu 17TRACK.

## Vysvetlenie sledovacích stavov Huaya Express

Sledovanie Huaya má čínsku a anglickú verziu. Riadky skenov, ktoré z neho Peek pozná, sú v angličtine, okrem príjmu v sklade a niektorých neskorších riadkov o letisku, lete, colnici a odovzdaní, ktoré môžu prísť v čínštine, a jedného riadku zo Švédska vo švédčine. V poradí, v akom ich balík dostáva:

| Huaya uvádza | Čo to znamená pre vás |
| --- | --- |
| `Shipping Label Created` | Štítok dopravcu, ktorý ho doručí vo vašej krajine, existuje: len údaje objednávky, Huaya balík ešte nemá. |
| `Shipment not yet received or processed` | Taktiež riadok doručujúceho dopravcu, preposlaný predtým, než balík dorazí do zberného miesta Huaya: ten dopravca má len údaje objednávky a ani Huaya balík ešte nemá. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya má balík vo svojom sklade v Kuang-čou: prvý sken v jej rukách. Čínsky riadok hovorí, že dorazil do príjmového miesta. |
| `Package departed from the warehouse` | Opustil tento sklad. |
| `Customs export clearance completed` | Pevninská Čína ho prepustila na vývoz. Dovozná kontrola vašej krajiny príde neskôr. |
| `Package handed over to airline` | Odovzdané leteckej spoločnosti na medzinárodný úsek. |
| `Shipment Announced` | Huaya informovala dopravcu, ktorý ho doručí vo vašej krajine. Tento dopravca ho ešte neprijal. |
| `Package in transit to destination country` | Na ceste do vašej krajiny. |
| `Package arrived at destination country` | Dorazil do vašej krajiny. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Colnica vašej krajiny ho prepustila; miestny dopravca si ho ešte musí vyzdvihnúť. |
| `It has been handed over to the service provider.` | Miestny dopravca si ho vyzdvihol. Huaya neuvádza ani tohto dopravcu, ani jeho číslo, a riadky, ktoré Peek pozná po tomto kroku, sú skeny amerického dopravcu: `Arrived at Origin Hub` v jeho prvom uzle pri chicagskom letisku O'Hare, potom `Departed Origin Hub`, `Arrived at Destination Hub` (jeho uzol najbližšie k vám), `Departed Destination Hub`, `Arrived At Warehouse`, jeho sklad pred rozvozom, `Out for Delivery`, samotný rozvoz („Out for delivery“ v Peeku), a `Delivered` vo vašom meste („Delivered“ v Peeku). |
| `Din leverans ?r bokad med Early Bird.` | Švédsky „Vaše doručenie je rezervované cez Early Bird“: vo Švédsku balík doručí [Early Bird](carrier:early-bird). Sledovanie Huaya píše `ä` v slove `är` ako `?`. |

Časy Huaya prichádzajú bez časového pásma: ide o pekinský čas, okrem skenov DHL, ktoré kopíruje, a skenov amerického dopravcu v americkom meste, ktoré si zachovávajú čas miesta skenu, a okrem skenov J&T Express, ktoré kopíruje na linke do Mexika a ktoré sú v čase Ciudad de México. Ak sledovanie pre číslo nič nemá, jeho stĺpec 参考号 (referencia) zopakuje číslo a zvyšok riadku ostane prázdny.

## Kto doručuje balíky Huaya Express

Záznam sledovania Huaya neuvádza žiadnu doručovaciu spoločnosť ani druhé číslo, okrem DHL v skenoch DHL, ktoré kopíruje na linke cez Nemecko, J&T Express v skenoch kopírovaných na linke do Mexika a Early Bird vo švédskom riadku. Jej web to tiež nevyrieši: stránky pre predajcov si protirečia. Stránka britskej linky sa končí pri USPS a stránka austrálskej linky necháva balík letieť do USA pre USPS. Dopravcom, ktorý doručuje váš balík, je ten, ktorého pomenuje predajca, preto sa opýtajte predajcu na tohto dopravcu a jeho sledovacie číslo. Dovozné poplatky rozoberá článok [balíky zadržané na colnici](guide:customs).

## Balík Huaya Express neprichádza alebo sledovanie stojí

**Posledný riadok `It has been handed over to the service provider.`** Sledovanie Huaya za ním nemusí pridať nič ďalšie: dosiaľ videné neskoršie riadky sú skeny amerického dopravcu od `Arrived at Origin Hub` až po `Delivered`. Balík teraz cestuje pod vlastným číslom miestneho dopravcu: opýtajte sa predajcu na dopravcu a toto číslo a sledujte ho tam. Súvislosti nájdete v článku [sledovanie balíka z Číny](guide:tracking-from-china).

**Čakanie po riadku dovoznej colnice.** Colnica je hotová a balík čaká, kým si ho vyzdvihne miestny dopravca. Ak prejde niekoľko dní bez riadku o odovzdaní, povedzte to predajcovi. Pozrite si [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Žiadny výsledok.** Peek vníma odpoveď Huaya na neznáme číslo (vyššie) tak, že Huaya zásielku eviduje zatiaľ bez skenu: pokračuje v kontrole a zobrazuje „Waiting for Huaya Express“ bez výzvy na kontrolu čísla. Skontrolujte si preto sami, čo ste napísali, podľa správy predajcu: HYYT, dvanásť číslic, GZ. Ak je správne a Huaya stále nič nemá, požiadajte predajcu, aby potvrdil, že balík objednal u Huaya.

**Mešká, stratil sa alebo sa vrátil.** Reklamačné podmienky Huaya sú napísané pre obchody, ktoré si u nej objednávajú, nie pre vás. Požiadajte predajcu o nový balík alebo vrátenie peňazí, a ak predajca prestane odpovedať, otvorte spor na trhovisku, kde ste nakúpili. Pozrite si [stratené balíky](guide:lost-parcel), [vrátené odosielateľovi](guide:returned-to-sender) a [doručené, ale nedostané](guide:delivered-not-received).

## Kontaktné číslo a zákaznícky servis Huaya Express

Čo uvádza hyytgz.com, všetko v čínštine:

- **Telefón**: 18039073131, ktorý stránka nazýva firemnou servisnou linkou (公司服务热线), 19927659392 a na kontaktnej stránke 15659593733 (aj WeChat). Sú to čínske mobilné čísla: pri volaní spoza pevninskej Číny pridajte +86. Hodiny ani jazyky nie sú uvedené.
- **E-mail**: 2065332407@qq.com, adresa QQ Mail označená ako firemný e-mail (公司邮箱).
- **Formulár**: stránka 投诉建议 (sťažnosti a návrhy) pýta vaše meno, mobilné číslo, e-mailovú adresu a správu.
- **Poloha**: obvod Paj-jün v Kuang-čou (广州市白云区), ako uvádza päta stránok.

Stránky 关于我们 (o nás) a 服务网点 (pobočky) neobsahujú nič okrem nadpisu a žiadna stránka nie je napísaná pre príjemcov. S čímkoľvek okolo vašej objednávky začnite v obchode.

## Sledovanie balíka Huaya Express cez Peek

Vložte číslo HYYT…GZ alebo odkaz na sledovanie Huaya s ním za `documentCode=` a [Peek](/) ho ihneď zaradí pod Huaya Express: v katalógu Peeku patrí toto rozloženie jedine Huaya. Referencia objednávky obchodu nevyzerá nijako zvláštne, ale Peek sleduje viac než 5 500 dopravcov: zadajte referenciu a potom vyberte Huaya Express pod „Change“ (nájde ho aj 华亚运通 alebo GZHY). Pri už pridanom balíku použite „Change carrier“. Peek potom zobrazí aj číslo, pod ktorým Huaya objednávku sleduje. Peek však vypúšťa pomlčky, preto referenciu s pomlčkami vyhľadajte na vlastnom sledovaní Huaya.

Peek získava aktualizácie z vlastného sledovania Huaya: každý riadok vlastnými slovami Huaya s miestom, keď ho má, plus cieľovú krajinu. Riadok štítku a `Shipment not yet received or processed` sa zobrazujú ako „Label created“, sken zo skladu ako „Received by carrier“, neskoršie riadky vyššie ako „In transit“ a riadky amerického dopravcu `Out for Delivery` a `Delivered` ako „Out for delivery“ a „Delivered“. Časy sa prevádzajú z pekinského času do časového pásma vášho zariadenia (kopírované skeny DHL a skeny amerického dopravcu v americkom meste z času miesta skenovania, kopírované skeny J&T Express z času Ciudad de México); na peektracker.com aj v aplikáciách pre iPhone a Android sa história končí textom „Times are in your time zone:“ a jeho názvom. Ak sledovanie Huaya zobrazí riadok, ktorého čas v Pekingu ešte nenastal, Peek ho dovtedy zo skenov vynechá. Peek tiež zadrží riadok, pri ktorom záznam ukazuje, že bol zapísaný viac ako dvanásť hodín pred časom, ktorý nesie, alebo viac ako šesť hodín pred ním v tej istej sekunde ako takýto riadok: ide o predpoveď, nie sken. História sa vtedy otvára textom „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ až do doručenia alebo vrátenia balíka a „Show them“ zobrazí tieto riadky sivou, každý s „Predicted for“ a príslušným dňom, kým ten deň nenastal, alebo s „Written in advance for“, keď už uplynul; nikdy sa nerátajú ako sken, nemenia stav ani neposielajú upozornenie. Ak je niektorý z týchto riadkov doručenie, ktorého čas už nastal, a žiadny sken neuvádza, že balík bol doručený alebo vrátený, Peek pridá pod stav: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.“ Huaya neuvádza dátum doručenia, takže Peek žiadny nezobrazuje.

Záznam Huaya nedáva Peeku žiadnu doručovaciu spoločnosť ani číslo na sledovanie, takže Peek ostáva pri sledovaní Huaya, ktorého história sa končí riadkom o odovzdaní alebo skenmi amerického dopravcu za ním, niekedy až do doručenia; len na linke cez DHL v Nemecku alebo na linke do Mexika pokračuje ďalej so skenmi DHL alebo J&T Express, ktoré Huaya kopíruje. Ak chcete sledovať zvyšok, pridajte číslo miestneho dopravcu od predajcu ako druhý balík.

Peek počíta oba colné riadky ako v preprave, keďže hlásia preclenie a nie zadržanie, ale čínsky `航班落地，清关中` (pristálo, prebieha preclenie) ako „At customs“. Z vlastných riadkov Huaya vás teda „Important steps“ (doručenie, vyzdvihnutie, colnica, zmeškané pokusy a vratky) upozorní len na tento jeden a „Delivery only“ zostáva ticho. Kopírované skeny DHL a J&T Express a skeny amerického dopravcu vás upozorňujú ako u každého iného dopravcu: na rozvoz a doručenie aj pri „Delivery only“.

## Otázky o sledovaní Huaya Express

### Čo je Huaya Express (华亚运通)?

Je to 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), špeditér z Kuang-čou, ktorý posiela pre obchody Shopify, Vova, DHgate a predajcov na Facebooku. Na svojom webe uvádza, že využíva najmä China Post, vlastné linky so zahrnutým clom do USA a Európy, linky pre citlivý tovar a veľkú štvorku expresných spoločností.

### Ako vyzerá sledovacie číslo Huaya Express?

Huaya nezverejňuje formát čísel; nákladné listy, ktoré Peek pozná, majú 18 znakov: `HYYT`, dvanásť číslic a `GZ`. Vložte ho do poľa vyššie v Peeku (ktorý Huaya Express ihneď rozpozná) alebo otvorte sledovanie Huaya cez odkaz 物流跟踪 v hornej ponuke na hyytgz.com.

### Prečo sa moje sledovanie Huaya zastavilo na „It has been handed over to the service provider.“?

Úsek Huaya sa končí, keď miestny dopravca vo vašej krajine vyzdvihne balík po dovoznej colnici. Huaya nemenuje ani tohto dopravcu, ani jeho číslo, dokonca ani keď odovzdáva skeny amerického dopravcu (niekedy až po `Delivered`); len linka cez DHL v Nemecku a linka do Mexika, ktorých skeny DHL a J&T Express kopíruje, a švédska linka menujúca Early Bird hovoria, kto doručuje. Opýtajte sa predajcu na dopravcu a jeho číslo.

### Koho kontaktovať pre stratený alebo meškajúci balík Huaya Express?

Kontaktujte obchod alebo trhovisko, kde ste nakúpili: reklamačné podmienky Huaya sú napísané pre odosielateľov a hyytgz.com uvádza len čínske mobilné čísla (`18039073131`, `19927659392`, `15659593733`), adresu QQ Mail (`2065332407@qq.com`) a formulár sťažností, všetko v čínštine, bez jedinej stránky napísanej pre príjemcov.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (domovská stránka)](http://hyytgz.com/) – názov a logo spoločnosti, obchody, pre ktoré pracuje, hlavné služby, odkazy 物流跟踪 (sledovanie v čínštine a angličtine, 17TRACK), linka, firemný e-mail, adresa Paj-jün
- [Huaya Express: 欧洲双清包税小包 (linky do Európy a Spojeného kráľovstva)](http://hyytgz.com/ywfw.php?id=21) – britské linky s americkým textom končiace pri USPS; reklamačné podmienky pre odosielateľov
- [Huaya Express: 澳大利亚专线小包 (austrálska linka)](http://hyytgz.com/ywfw.php?id=27) – austrálska linka letiaca do USA pre USPS; reklamačné podmienky pre odosielateľov
- [Huaya Express: 投诉建议 (sťažnosti a návrhy)](http://hyytgz.com/message.php) – polia formulára
- [Huaya Express: 关于我们 (o nás)](http://hyytgz.com/about.php) – bez obsahu
- [Huaya Express: 服务网点 (pobočky)](http://hyytgz.com/outlets.php) – bez obsahu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – anglický názov firmy, adresa sledovania a odkazy, tvar HYYT, znenia a významy skenov (amerického dopravcu až po `Delivered`, riadok doručujúceho dopravcu pred zberným miestom), pekinské hodiny (miestne hodiny pre kopírované skeny DHL a skeny amerického dopravcu v americkom meste, čas Ciudad de México pre kopírované skeny J&T Express), riadky datované po kontrole, odpoveď na neznáme číslo, vyhľadávanie podľa referencie, žiadny doručujúci dopravca nemenovaný, čo Peek zobrazuje
:::
