---
title: Sledovanie YunExpress: YT čísla, stavy a kto doručuje
description: Sledujte balík YunExpress (YT / YT2) na yuntrack.com: ktorý dopravca používa YT čísla, význam stavov, kto doručuje v UK či USA a dodacie lehoty.
slug: yunexpress-sledovanie-zasielok
published: 2026-10-10
updated: 2026-11-27
---

YunExpress (písaný aj ako Yun Express) je logistický dopravca zo Šen-čenu, ktorý stojí za sledovacími číslami začínajúcimi na `YT` — vrátane `YT2` a `YT22` — nasledovanými 16 číslicami (spolu 18 znakov), a využívajú ho predajcovia na Amazone, Temu, SHEIN a AliExpresse. Zásielku `YT` môžete sledovať na [yuntrack.com](https://www.yuntrack.com/), vlastnej sledovacej platforme YunExpressu, alebo vložiť číslo do poľa vyššie. YunExpress nespomína SMS ani e-maily príjemcom, preto sa pozrite do e-mailu o odoslaní z obchodu alebo na stránku vašej objednávky.

## Sledovacie číslo YunExpress: YT a 16 číslic

Yuntrack žiada „your YunExpress tracking number (starting with YT)“ a dĺžku neuvádza. Vymyslené príklady spolu s [podobnými formátmi iných dopravcov](guide:tracking-number-formats):

| Číslo | Ako ho číta Peek |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT a 16 číslic). |
| `YT1234567890123` | [YTO Express](carrier:yto), iný dopravca (YT a 13 číslic). |
| `YT123456789012345` | Nie je YunExpress (YT a 15 číslic): skontrolujte, či nechýba číslica. |
| `LP12345678901234` | Logistická referencia AliExpressu (LP a 14 číslic), pozrite [Cainiao](carrier:cainiao). |

Začína sa na YT2 alebo YT22? Stále ide o číslo YunExpress: YT a potom 16 číslic, bez ohľadu na to, čím sa začínajú. YunExpress neuvádza, čo číslice znamenajú, preto ich radšej spočítajte, než by ste z nich niečo odvodzovali.

Neviete ho nájsť v správach z obchodu? Pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number).

Yuntrack prijíma až 100 čísel na jedno vyhľadávanie, oddelených čiarkami, medzerami alebo zalomením riadku. Keď zásielku prevezme miestny dopravca, na stránke s podrobnosťami o balíku sa môže pod „Additional Notes“ zobraziť vlastné číslo tohto dopravcu. YunExpress neuvádza lehotu, za akú sa nové číslo objaví; ak yuntrack odpovie `Not Found`, skontrolujte YT a všetkých 16 číslic a potom požiadajte obchod o jeho potvrdenie.

## Čo znamenajú stavy sledovania YunExpress

Yuntrack je iba v angličtine. Každý balík zaraďuje pod kartu (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` alebo `Returned`) a vypisuje jeho skeny. Tie najbežnejšie v približnom poradí:

| YunExpress uvádza | Čo to znamená pre vás |
| --- | --- |
| `Shipment information received` | Predajca odoslal údaje; YunExpress ešte nemusí mať balík u seba. |
| `Shipment picked up` | YunExpress ho vyzdvihol od predajcu. |
| `The country of origin commences customs declaration.` | Vývozné colné konanie v krajine odoslania, nie u vás. |
| `International flight has departed`, `Departed from AIRPORT` | Na medzinárodnom lete. |
| `Start Customs Clearence` | Začalo sa dovozné colné konanie (pravopis YunExpressu). |
| `Customs inspection - Import` | Vybrané na colnú kontrolu. |
| `Clearance processing completed - Import` | Colné konanie dokončené. |
| `Delivered to local carrier` | Odovzdané dopravcovi, ktorý zásielku doručí, nie vám. |
| `Item accepted` | Prevzaté z hlásení tohto dopravcu: prijal balík od YunExpressu. Ide o odovzdanie, nie o doručenie vám. |
| `Arrived at GOFO Regional Destination Facility` | Dorazilo do GOFO, dopravcu poslednej míle uvedeného v skene. |
| `The driver is out for delivery` | Na ceste s kuriérom. |
| `Your parcel is out for delivery.` | Prevzaté z J&T Express Australia pri balíku do Austrálie: na ceste s kuriérom. Môže končiť číslom zákazníckej linky J&T. |
| `Item is out for delivery` | Prevzaté od dopravcu zo skenu `Item accepted`: na ceste s kuriérom. |
| `Delivered by Mailbox` | Vo vašej poštovej schránke. |

`Transit` znamená na ceste; najnovší sken udáva konkrétny krok. YunExpress nevysvetľuje `Alert`, svoju kartu pre balíky s problémom: prečítajte si riadok pod ňou a ak sa nič nemení, obráťte sa na obchod.

Po `Delivered to local carrier` nasledujú vlastné riadky miestneho dopravcu, takisto v angličtine ([čo znamenajú](guide:tracking-statuses)). Riadok DPD `Sender goods issue` je dátový záznam odoslaný ešte v čase, keď je balík v Číne, nie problém s vaším tovarom. Ak zásielku prevezme DHL v Nemecku, YunExpress preberá jeho riadky: `The instruction data for this shipment have been provided by the sender to DHL electronically` je dátový záznam DHL, v Peeku „Label created“; `Pick-up was successful.` je vyzdvihnutie zo strany DHL po odovzdaní, nie prvé vyzdvihnutie. Potom nasledujú `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (medzi balíkovými centrami, nie rozvozová trasa) a `The shipment has been processed in the destination parcel center`, teda v centre najbližšie k vám, a `Movement / tour vehicle arrived` v depe, ktoré doručuje, pred naložením na rozvoz: všetko „In transit“ v Peeku. `Not delivered-Consignee could not be reached` je pokus o doručenie, pri ktorom nikoho nezastihli: „Delivery attempted“. Kód stránky Yuntrack obsahuje aj stavovú lištu (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); `Pickup` znamená vyzdvihnutie u predajcu, nie výdajné miesto. Pri niektorých balíkoch yuntrack zobrazuje aj `Estimated delivery time`.

## Kto doručuje balíky YunExpress v Spojenom kráľovstve a USA

YunExpress letecky prepravuje balíky z Číny, zabezpečí ich preclenie a potom ich odovzdá miestnemu dopravcovi, čo je [bežná trasa balíkov z Číny](guide:tracking-from-china). Riadky po `Delivered to local carrier` niekedy uvádzajú meno dopravcu, ktorý má vašu zásielku.

**Spojené kráľovstvo a Írsko.** YunExpress spustil špecializovanú linku do Spojeného kráľovstva v roku 2016, ale jeho stránky neuvádzajú žiadneho doručovacieho partnera v Spojenom kráľovstve ani v Írsku, ani pobočku či telefónnu linku pre tamojších príjemcov: ohľadom doručenia sa obráťte na dopravcu uvedeného vo vašom sledovaní. Jedna z jeho liniek doručuje po celom Spojenom kráľovstve vrátane ostrovov na jeho území, nie však na ostrovy mimo neho, ako sú Jersey a Guernsey. Jeho stránky kupujúcim v Spojenom kráľovstve nehovoria nič o DPH ani cle; pozrite si, [čo môžete platiť](guide:customs).

**USA.** Čínska stránka YunExpressu ponúka predajcom službu poslednej míle CIRRO-E-COMMERCE bez uvedenia toho, ktoré balíky prepravuje. V roku 2020 YunExpress spustil aj linku „US Standard Postal Service“, no neuvádza, ktorý miestny dopravca doručí konkrétny balík v USA. Niektoré americké histórie sledovania ukazujú ako doručovateľa [GOFO](carrier:gofo): ich skeny sú preberané od GOFO, dopravcu poslednej míle uvedeného v nich, a vlastné sledovanie GOFO pozná tieto balíky pod rovnakým číslom YT.

YunExpress príjemcom nič nehovorí o pokusoch o doručenie, oznámeniach, úložných lehotách ani o zmene termínu; pre tieto informácie si overte miestneho dopravcu uvedeného v sledovaní.

Nedatovaný článok YunExpressu v čínštine opisuje linky na výdajné miesta v Európe: YunExpress vyberie najbližšie výdajné miesto alebo box do 3 km, alebo si ho zvolíte sami. Uvádza v priemere 6 až 10 kalendárnych dní od odovzdania po výdajné miesto a dodáva, že sledovanie zobrazuje adresu výdajného miesta.

## Sledovanie YunExpress sa neaktualizuje, mešká alebo sa balík stratil

YunExpress príjemcom neposkytuje žiadny postup, reklamačný formulár ani lehotu pre zaseknutý, meškajúci, stratený alebo poškodený balík. Jeho zákazníkom je majiteľ účtu, ktorý podpisuje zmluvu, takže akúkoľvek reklamáciu podáva predajca alebo obchod: obráťte sa na obchod alebo trhovisko s číslom objednávky a číslom YT. Pri dlhých prestávkach medzi skenmi si pozrite, [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating).

Zaseknuté na `Customs inspection - Import`? Blog YunExpressu pre predajcov uvádza, že výber na kontrolu sám osebe neznamená dlhé zdržanie; rozhoduje úroveň kontroly. Kontrola dokladov zvyčajne pridá niekoľko pracovných dní až približne týždeň; skenovanie alebo fyzická kontrola často jeden až dva týždne, niekedy s poplatkami za uskladnenie alebo kontrolu; preskúmanie úradmi týždne až viac ako mesiac. Čo môžete dlhovať, nájdete v časti [balík zadržaný na colnici](guide:customs).

Označené ako doručené, ale balík nikde? Stránka sledovania môže ponúkať potvrdenie o doručení; potom sa opýtajte miestneho dopravcu a obchodu a pozrite si, [čo ešte skontrolovať](guide:delivered-not-received). `Returned` znamená, že sa zásielka vracia späť; YunExpress nezverejňuje pravidlá vrátenia pre príjemcov, preto kontaktujte obchod.

## Kontakt a zákaznícky servis YunExpress

V októbri 2026 YunExpress neuvádzal žiadne telefónne číslo, formulár ani pobočku pre príjemcov v Spojenom kráľovstve, Írsku ani v USA. Uvádzal však:

- **E-mail** info@yunexpress.com ako „Customer Service“ v pätičke yunexpress.com, od 8:00 do 23:00 bez uvedeného časového pásma. Nehovorí, či obsluhuje príjemcov; domovská stránka ponúka „Human experts with rapid responses (EN/CN)“.
- **Telefón** 400-8575-500 na yunexpress.cn, číslo v pevninskej Číne; neuvádza, či funguje zo zahraničia.
- **Regionálne kontakty** len pre Áziu a Austráliu.

Pole Feedback na Yuntracku slúži pre webovú stránku. Začnite obchodom, ktorý má uzavretú zmluvu, potom miestnym dopravcom uvedeným v sledovaní. Ak je to v USA GOFO, jeho zákaznícky servis je na americkom webe gofo.com.

## Sledovanie balíka YunExpress cez Peek

[Peek](/) rozpozná YT a 16 číslic ako YunExpress a prijíma odkazy na yuntrack.com. Kým máte balík otvorený, alebo v deň jeho doručenia so zapnutými upozorneniami, kontroluje až každých 10 minút (každých 5 minút od 6:00 miestneho času v deň, keď je balík naskenovaný na doručenie, kým odpovedá vlastné sledovanie YunExpressu); inak každú hodinu. Cez sledovacie služby je to každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň doručenia za rovnakých podmienok. Každý sken zobrazí na mape a môže vás upozorniť, keď sa zmení stav. Po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Zobrazuje stav, históriu, miesto každého skenu a čas doručenia. Skeny v Číne číta podľa čínskeho času; pristátie letu a riadky končiace na `- Import`, keď neuvádzajú mesto, podľa času príletového letiska, ktoré YunExpress uvádza; skeny J&T Express Australia pri balíku do Austrálie podľa času v Sydney bez ohľadu na to, v ktorom štáte je depo; a väčšinu ostatných podľa času ich miesta alebo, ak žiadne neuvádzajú, podľa skenov pred nimi či po nich. Každý čas zobrazuje v časovom pásme vášho zariadenia.

Keď YunExpress uvedie miestneho dopravcu a jeho číslo, Peek dokáže sledovať balík až k tomuto dopravcovi, aj keď nie pri každom balíku. Pre balíky YunExpress nezobrazuje očakávaný dátum doručenia ani výdajné miesto, vynecháva referencie objednávok a nemôže za vás kontaktovať YunExpress ani podať reklamáciu.

## Otázky o sledovaní YunExpress

### Ktorý dopravca používa sledovacie čísla YT a YT2?

YunExpress, keď po `YT` nasleduje 16 číslic (spolu 18 znakov), vrátane čísel začínajúcich na `YT2` alebo `YT22`. Stránka YunExpressu aj yuntrack žiadajú číslo „starting with YT“. `YT` a 13 číslic patrí [YTO Express](carrier:yto), inému čínskemu dopravcovi. Číslo YunExpress sledujte na yuntrack.com alebo ho vložte do poľa vyššie; po prevzatí miestnym dopravcom môže sledovanie zobrazovať aj číslo tohto dopravcu.

### Čo je yuntrack.com a v akom odvetví pôsobí?

`yuntrack.com` je vlastná platforma Track & Trace spoločnosti YunExpress. YunExpress je cezhraničný balíkový logistický a prepravný dopravca založený v Šen-čene v roku 2014. YunExpress naň odkazuje ako na „Tracking“ z yunexpress.com a sledovacie pole na yunexpress.com tam otvára vaše výsledky. Je v angličtine, prijíma až 100 čísel YT na jedno vyhľadávanie a nevyžaduje účet.

### Je YunExpress dôveryhodný?

Áno, ide o skutočnú logistickú spoločnosť: Shenzhen Qianhai YunExpress Logistics Co., Ltd., založenú v Šen-čene v roku 2014. Podľa vlastných údajov sa v roku 2017 stala odporúčaným logistickým partnerom Amazonu a v apríli 2025 oficiálnym partnerom AliExpressu.

### Kde sídli YunExpress?

V obvode Longgang v Šen-čene v Číne. Neuvádza žiadnu pobočku pre príjemcov v Spojenom kráľovstve, Írsku ani v USA; jeho zásady ochrany osobných údajov z roku 2024 uvádzajú ako prevádzkovateľa údajov mimo pevninskej Číny spoločnosť Hongkong YunExpress Logistics Limited.

### Ako dlho trvá doručenie YunExpress?

Podľa vlastných odhadov YunExpressu pre predajcov trvá Standard Express 3 až 5 pracovných dní do Spojeného kráľovstva, 5 až 8 do USA, 8 až 10 do Kanady a 4 až 7 do Austrálie. Priority Express, spustený v roku 2024 a pokrývajúci Spojené kráľovstvo a USA, uvádza rovnaké 3 až 5 dní do Spojeného kráľovstva okrem vzdialených PSČ a 5 až 8 do USA. Produktová stránka v čínštine pre inú linku uvádza 5 až 8 pracovných dní do Spojeného kráľovstva, 6 až 10 do Írska a 8 až 15 do USA. Zvyčajne neviete zistiť, ktorú linku predajca zvolil, a colné kontroly pridávajú ďalší čas.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – sledovacia stránka YunExpressu, čísla YT, iba angličtina, Feedback
- [YunExpress: Yuntrack page code](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – „starting with YT“, oddeľovače, karty, Alert, stavová lišta, Additional Notes, potvrdenie o doručení, odhadovaný čas doručenia
- [YunExpress: Yuntrack results page code](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – karty, Not Found, Last Mile Tracking, 100 čísel na vyhľadávanie, bez účtu
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – spoločnosť, adresa, e-mail, otváracie hodiny, „starting with YT“, sledovacie pole a odkaz „Tracking“ na yuntrack
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, linka do UK 2016, poštová linka do USA 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – majiteľ zmluvy ako zákazník, hongkonská spoločnosť
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – trhoviská
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – štandardné časy
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – linky do UK a USA, časy, vzdialené PSČ
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – časy inej linky, pokrytie UK bez Jersey a Guernsey
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – linky na výdajné miesta
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – partner AliExpressu
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – colné kontroly
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – malé balíky, čínske číslo, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionálne kontakty
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek číta a zobrazuje, skeny GOFO v históriách YunExpressu, časové zóny skenov
:::
