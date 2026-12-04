---
title: YunExpress sledování zásilek: YT čísla, stavy, kdo doručuje
description: Sledujte balík YunExpress (YT / YT2) na yuntrack.com: který dopravce používá YT čísla, co znamenají stavy, kdo doručuje a dodací lhůty.
slug: yunexpress-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

YunExpress (psáno také Yun Express) je logistický dopravce ze Šen-čenu stojící za sledovacími čísly začínajícími na `YT` — včetně `YT2` a `YT22` — po nichž následuje 16 číslic (celkem 18 znaků). Používají ho prodejci na Amazonu, Temu, SHEINu a AliExpressu. Zásilku `YT` sledujte na [yuntrack.com](https://www.yuntrack.com/), vlastní sledovací platformě YunExpress, nebo vložte číslo do pole výše. YunExpress nezmiňuje SMS ani e-maily příjemcům, takže hledejte v e-mailu o odeslání z obchodu nebo na stránce objednávky.

## Sledovací číslo YunExpress: YT a 16 číslic

Yuntrack žádá „your YunExpress tracking number (starting with YT)“ a délku neuvádí. Vymyšlené příklady spolu s [podobnými čísly jiných dopravců](guide:tracking-number-formats):

| Číslo | Peek ho přečte jako |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT a 16 číslic). |
| `YT1234567890123` | [YTO Express](carrier:yto), jiný dopravce (YT a 13 číslic). |
| `YT123456789012345` | Ne YunExpress (YT a 15 číslic): zkontrolujte chybějící číslici. |
| `LP12345678901234` | Logistická reference AliExpress (LP a 14 číslic), viz [Cainiao](carrier:cainiao). |

Začíná na YT2 nebo YT22? Stále jde o číslo YunExpress: YT a pak 16 číslic, ať začínají jakkoli. YunExpress neříká, co číslice znamenají, takže je raději spočítejte, než abyste z nich cokoli vyvozovali.

Nemůžete ho najít ve zprávách z obchodu? Viz [jak najít sledovací číslo](guide:find-tracking-number).

Yuntrack přijímá až 100 čísel na jedno vyhledávání, oddělených čárkami, mezerami nebo novými řádky. Jakmile zásilku převezme místní dopravce, stránka s detailem balíku může zobrazit vlastní číslo tohoto dopravce pod „Additional Notes“. YunExpress neuvádí dobu, za jakou se nové číslo objeví; pokud yuntrack odpoví `Not Found`, zkontrolujte YT a všech 16 číslic a pak požádejte obchod o potvrzení.

## Co znamenají stavy sledování YunExpress

Yuntrack je pouze v angličtině. Každou zásilku řadí pod záložku (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` nebo `Returned`) a vypisuje její skeny. Obvyklé v přibližném pořadí:

| YunExpress uvádí | Co to znamená pro vás |
| --- | --- |
| `Shipment information received` | Prodejce poslal údaje; YunExpress balík možná ještě nemá. |
| `Shipment picked up` | YunExpress ho vyzvedlo u prodejce. |
| `The country of origin commences customs declaration.` | Vývozní celnice v zemi odeslání, ne vaše. |
| `International flight has departed`, `Departed from AIRPORT` | Na mezinárodním letu. |
| `Start Customs Clearence` | Dovozní celní řízení začalo (pravopis YunExpress). |
| `Customs inspection - Import` | Vybráno k celní kontrole. |
| `Clearance processing completed - Import` | Prošlo celnicí. |
| `Delivered to local carrier` | Předáno dopravci, který doručuje, ne vám. |
| `Item accepted` | Přeposláno od tohoto dopravce: převzal balík od YunExpress. Předání, nikoli doručení vám. |
| `Arrived at GOFO Regional Destination Facility` | Dorazilo do GOFO, dopravce poslední míle uvedeného ve skenu. |
| `The driver is out for delivery` | Na cestě s řidičem. |
| `Your parcel is out for delivery.` | Přeposláno od J&T Express Australia pro balík do Austrálie: na cestě s řidičem. Může končit číslem zákaznického servisu J&T. |
| `Item is out for delivery` | Přeposláno od dopravce z řádku `Item accepted`: na cestě s řidičem. |
| `Delivered by Mailbox` | Ve vaší poštovní schránce. |

`Transit` znamená na cestě; nejnovější sken uvádí krok. YunExpress nevysvětluje `Alert`, svou záložku pro balíky s problémem: přečtěte si řádek pod ní a zeptejte se obchodu, pokud se nic nemění.

Po `Delivered to local carrier` následují vlastní řádky místního dopravce, rovněž anglicky ([co znamenají](guide:tracking-statuses)). `Sender goods issue` od DPD je datový záznam zadaný ještě když je balík v Číně, nikoli problém se zbožím. Pokud převezme balík německé DHL, YunExpress přeposílá jeho řádky: `The instruction data for this shipment have been provided by the sender to DHL electronically` je datový záznam DHL, „Label created“ v Peeku; `Pick-up was successful.` je vyzvednutí DHL po předání, ne první vyzvednutí. Pak přicházejí `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (mezi balíkovými centry, ne rozvozová trasa) a `The shipment has been processed in the destination parcel center`, to poblíž vás, a `Movement / tour vehicle arrived`, v rozvozovém depu před nakládkou trasy: vše „In transit“ v Peeku. `Not delivered-Consignee could not be reached` je pokus, který nikoho nezastihl: „Delivery attempted“. Kód stránky Yuntrack obsahuje také průběhovou lištu (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); její `Pickup` je vyzvednutí u prodejce, ne výdejní místo. U některých balíků zobrazuje yuntrack také `Estimated delivery time`.

## Kdo doručuje balíky YunExpress ve Spojeném království a USA

YunExpress letecky přepraví balíky z Číny, nechá je proclít a poté je předá místnímu dopravci, což je [obvyklá cesta zásilek z Číny](guide:tracking-from-china). Řádky po `Delivered to local carrier` někdy jmenují dopravce, který má váš balík.

**Spojené království a Irsko.** YunExpress spustilo v roce 2016 vyhrazenou linku do Spojeného království, ale jeho stránky nejmenují žádného doručovacího partnera ve Spojeném království ani v Irsku a žádnou kancelář ani telefonní linku pro tamní příjemce: ohledně doručení se ptejte dopravce uvedeného ve vašem sledování. Jedna z jeho linek doručuje po celém Spojeném království včetně ostrovů na jeho území, ale ne na ostrovy mimo něj, jako jsou Jersey a Guernsey. Stránky britským kupujícím nic neříkají o DPH ani clu; viz [co můžete platit](guide:customs).

**USA.** Čínský web YunExpress nabízí prodejcům službu poslední míle CIRRO-E-COMMERCE, aniž by uvedl, které balíky přepravuje. V roce 2020 také spustilo linku „US Standard Postal Service“, ale neříká, který místní dopravce doručí konkrétní americký balík. Některé americké historie ukazují, že doručuje [GOFO](carrier:gofo): jejich skeny jsou přeposílány z GOFO, dopravce poslední míle v nich uvedeného, a vlastní sledování GOFO tyto balíky zná pod stejným YT číslem.

YunExpress příjemcům nic neříká o pokusech o doručení, oznámeních, lhůtách uložení ani přeplánování; kvůli těm zkontrolujte místního dopravce uvedeného ve sledování.

Nedatovaný čínský článek YunExpress popisuje linky na výdejní místa v Evropě: YunExpress vybere nejbližší výdejní místo nebo box do 3 km, nebo si vyberete sami. Uvádí průměrně 6 až 10 kalendářních dnů od příjmu na místo a dodává, že sledování zobrazuje adresu místa.

## Sledování YunExpress se neaktualizuje, je zpožděné nebo ztracené

YunExpress příjemcům neposkytuje žádné kroky, reklamační formulář ani lhůtu pro zaseknutý, opožděný, ztracený nebo poškozený balík. Jeho zákazníkem je majitel účtu, který podepsal smlouvu, takže právo na reklamaci drží prodejce nebo obchod: kontaktujte obchod nebo tržiště s čísly objednávky a YT. Pro dlouhé mezery mezi skeny viz [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

Zaseknuto na `Customs inspection - Import`? Blog YunExpress pro prodejce říká, že výběr ke kontrole sám o sobě neznamená dlouhé zdržení; rozhoduje úroveň kontroly. Kontrola dokumentů obvykle přidá několik pracovních dnů až zhruba týden; sken nebo fyzická kontrola často jeden až dva týdny, někdy s poplatky za uskladnění nebo kontrolu; prověření úřady týdny až přes měsíc. Co můžete dlužit, je v průvodci [balík zadržený na celnici](guide:customs).

Označeno jako doručeno, ale balík tu není? Sledovací stránka může nabídnout potvrzení o doručení; pak se ptejte místního dopravce a obchodu a podívejte se, [co dalšího zkontrolovat](guide:delivered-not-received). `Returned` znamená, že jde zpět; YunExpress nezveřejňuje žádná pravidla vrácení pro příjemce, takže se zeptejte obchodu.

## Telefonní číslo a zákaznický servis YunExpress

V říjnu 2026 neuvádělo YunExpress žádné telefonní číslo, formulář ani kancelář pro příjemce ve Spojeném království, Irsku ani USA. Uvádělo:

- **E-mail** info@yunexpress.com jako „Customer Service“ v patičce yunexpress.com, 8:00 až 23:00 bez časového pásma. Neuvádí, že obsluhuje příjemce; domovská stránka nabízí „Human experts with rapid responses (EN/CN)“.
- **Telefon** 400-8575-500 na yunexpress.cn, číslo v pevninské Číně; neuvádí, zda funguje ze zahraničí.
- **Regionální kontakty** pouze pro Asii a Austrálii.

Okno Feedback na Yuntracku slouží pro webové stránky. Začněte u obchodu, který má smlouvu, pak u místního dopravce uvedeného ve sledování. Pokud je to GOFO v USA, jeho zákaznický servis je na americkém webu gofo.com.

## Sledování balíku YunExpress v Peeku

[Peek](/) rozpozná YT a 16 číslic jako YunExpress a přijímá odkazy na yuntrack.com. Zatímco máte balík otevřený, nebo v den jeho doručení se zapnutými upozorněními, kontroluje až každých 10 minut (každých 5 minut od 6:00 místního času v den, kdy je balík naskenován jako v doručování, dokud odpovídá vlastní sledování YunExpress); jinak každou hodinu. Přes sledovací služby je to každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den doručení za stejné podmínky. Každý sken umístí na mapu a může vás upozornit při změně stavu. Po dvou dnech bez zpráv (po 12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Zobrazuje stav, historii, místo každého skenu a čas doručení. Skeny v Číně čte podle čínského času; přistání letu a řádky končící na `- Import`, když nejmenují město, podle času příletového letiště uvedeného YunExpress; skeny J&T Express Australia u balíku do Austrálie podle času v Sydney bez ohledu na stát depa; a většinu ostatních podle času jejich místa, nebo pokud žádné nejmenují, podle skenů před nimi či po nich. Každý čas zobrazuje v časovém pásmu vašeho zařízení.

Když YunExpress uvede místního dopravce a jeho číslo, Peek může sledovat balík k tomuto dopravci, i když ne u každého balíku. Pro balíky YunExpress nezobrazuje očekávané datum doručení ani výdejní místo, vynechává reference objednávek a nemůže za vás kontaktovat YunExpress ani podat reklamaci.

## Otázky o sledování YunExpress

### Který dopravce používá sledovací čísla YT a YT2?

YunExpress, když po `YT` následuje 16 číslic (celkem 18 znaků), včetně čísel začínajících `YT2` nebo `YT22`. Jak web YunExpress, tak yuntrack vyžadují číslo „starting with YT“. `YT` a 13 číslic je [YTO Express](carrier:yto), jiný čínský dopravce. Sledujte číslo YunExpress na yuntrack.com nebo ho vložte do pole výše; jakmile převezme balík místní dopravce, sledování může ukázat i číslo toho dopravce.

### Co je yuntrack.com a v jakém odvětví působí?

`yuntrack.com` je vlastní Track & Trace Platform společnosti YunExpress. YunExpress je přeshraniční balíkový logistický a přepravní dopravce založený v Šen-čenu v roce 2014. YunExpress na něj odkazuje jako „Tracking“ z yunexpress.com a sledovací pole na yunexpress.com tam otevírá vaše výsledky. Je v angličtině, přijímá až 100 YT čísel na vyhledávání a nevyžaduje účet.

### Je YunExpress důvěryhodné?

Ano, je to skutečná logistická společnost: Shenzhen Qianhai YunExpress Logistics Co., Ltd., založená v Šen-čenu v roce 2014. Podle vlastních údajů se v roce 2017 stala doporučeným logistickým partnerem Amazonu a v dubnu 2025 oficiálním partnerem AliExpressu.

### Kde sídlí YunExpress?

V okrese Longgang v Šen-čenu v Číně. Neuvádí žádnou kancelář pro příjemce ve Spojeném království, Irsku ani USA; jeho zásady ochrany soukromí z roku 2024 jmenují Hongkong YunExpress Logistics Limited jako správce údajů mimo pevninskou Čínu.

### Jak dlouho trvá doručení přes YunExpress?

Podle vlastních odhadů YunExpress pro prodejce trvá Standard Express 3 až 5 pracovních dnů do Spojeného království, 5 až 8 do USA, 8 až 10 do Kanady a 4 až 7 do Austrálie. Priority Express, spuštěný v roce 2024 pro Spojené království a USA, udává stejné 3 až 5 dnů do Spojeného království mimo odlehlá PSČ a 5 až 8 do USA. Čínská produktová stránka pro jinou linku uvádí 5 až 8 pracovních dnů do Spojeného království, 6 až 10 do Irska a 8 až 15 do USA. Obvykle nepoznáte, kterou linku prodejce vybral, a celní kontroly přidávají čas.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – sledovací web YunExpress, čísla YT, pouze anglicky, Feedback
- [YunExpress: kód stránky Yuntrack](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – „starting with YT“, oddělovače, záložky, Alert, průběhová lišta, Additional Notes, potvrzení o doručení, odhadovaný čas doručení
- [YunExpress: kód stránky výsledků Yuntrack](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – záložky, Not Found, Last Mile Tracking, 100 čísel na vyhledávání, bez nutnosti účtu
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – společnost, adresa, e-mail, hodiny, „starting with YT“, sledovací pole a odkaz „Tracking“ na yuntrack
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, linka do UK 2016, americká poštovní linka 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – držitel smlouvy jako zákazník, hongkongská společnost
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – tržiště
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standardní lhůty
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – linky do UK a USA, lhůty, odlehlá PSČ
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – lhůty jiné linky, pokrytí UK bez Jersey a Guernsey
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – linky na výdejní místa
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – partner AliExpressu
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – celní kontroly
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – malé balíky, čínské číslo, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionální kontakty
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek čte a zobrazuje, skeny GOFO v historiích YunExpress, časy skenů
:::
