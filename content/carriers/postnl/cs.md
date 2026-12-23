---
title: PostNL sledování: čísla, stavy a doručení do zahraničí
description: Sledování PostNL mimo Nizozemsko: co znamenají čísla NL a 3S, co říkají stavy na postnl.post, kdo doručuje ve Vaší zemi a koho se ptát.
slug: postnl-sledovani-zasilek
published: 2026-12-03
updated: 2026-12-24
---

PostNL je nizozemská pošta. Posílá balíky a dopisy z nizozemských obchodů do zahraničí a prostřednictvím své mezinárodní divize Spring GDS přepravuje zásilky pro internetové prodejce po celém světě. Obojí lze sledovat na mezinárodním webu PostNL, [postnl.post](https://postnl.post/), nebo v poli výše. Ve Vaší zemi zásilku doručuje místní dopravce, často národní pošta. Číslo najdete v e-mailu o odeslání z obchodu nebo na stránce Vaší objednávky.

## Sledovací číslo PostNL: jak vypadá

Podle vývojářské dokumentace používá PostNL dva druhy čárových kódů. Se smyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `CW000000005NL` | Dvě písmena, 9 číslic a pak NL: mezinárodní poštovní číslo PostNL. Začátek C znamená balík do země mimo EU, například do Spojeného království, USA, Kanady nebo Austrálie. |
| `LA000000005NL` | L: drobná zásilka nebo dopis se sledováním. `LW` je tatáž služba. |
| `RI000000005NL` | R: doporučený dopis. `RF` je tatáž služba. |
| `UL000000005NL` | U: nesledovaná zásilka. Nepočítejte se skeny ve Vaší zemi. |
| `3SABCD000000000` | 3S, zákaznický kód z písmen a pak číslice, celkem 15 znaků: balíkový čárový kód PostNL. |
| `3SABCD0000000` | Tentýž čárový kód ve 13znakovém tvaru. PostNL ho používá pro Parcel EU, svou balíkovou službu z Nizozemska do jiných zemí EU, jako je Irsko. |

Poslední z devíti číslic v čísle NL je kontrolní číslice, takže jedna chybná číslice obvykle způsobí, že číslo není platné.

postnl.post přijímá až 150 čísel najednou. Odpovídá na čísla NL a 15znakové kódy 3S, ale 13znakové odmítá zprávou „The shipment barcode was incorrect.“. U nich — například u čárového kódu Parcel EU do Irska — požádejte obchod o číslo partnera. Když obchod objedná štítek Parcel EU, dá mu PostNL čárový kód zahraničního partnera, který balík doručí, a tento čárový kód lze sledovat u partnera. Dokud je zásilka v Nizozemsku, může se ještě změnit.

## Vysvětlení sledovacích stavů PostNL

postnl.post zobrazuje ukazatel průběhu `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered` a pod ním skeny v angličtině. Většina skenů uvádí zemi, kde k nim došlo. Řádky, se kterými se setkáte, zhruba v pořadí:

| postnl.post uvádí | Co to pro Vás znamená |
| --- | --- |
| `Pre-advised`, `Preparing` | Odesílatel objednal přepravu a poslal PostNL údaje. PostNL zásilku ještě nemusí mít. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL převzalo zásilkovou dávku odesílatele; vlastní sken Vaší zásilky může teprve přijít. |
| `The item is received by PostNL` | PostNL naskenovalo Vaši zásilku. To může přijít až několik dní po řádku o přijímacím centru. |
| `Departed`, `Transit` | Na cestě mezi zeměmi, často letecky. |
| `Arrived` | Zásilka dorazila do země na své trase, obvykle do Vaší. |
| `Customs` | Na celnici v cílové zemi. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Třídí se v zemi zobrazené vedle skenu. |
| `The item is at the local delivery office` | Na poště nebo depu, které ji doručí. |
| `The item is out for delivery` | Na cestě k Vám. |
| `Driver is en route to the pickup location` | Na cestě na výdejní místo, nikoli k Vašim dveřím. |
| `Pick-up point` | Čeká na Vás na výdejním místě. |
| `Unsuccesfull`, `Undelivered` | Pokus o doručení se nezdařil. Pravopis patří přímo PostNL. |
| `Undeliverable item, has been returned to shipper` | Vrací se zpět odesílateli. |
| `The item has been returned and arrived at PostNL` | Vratka dorazila zpět k PostNL. |
| `Delivered` | Doručeno. |

`The shipment barcode was not found.` znamená, že postnl.post zatím pod tímto číslem nic nemá nebo je chybný znak. „Destination: unknown“ na stránce s výsledky znamená, že žádný sken ještě neuvedl cílovou zemi. Pokud dáte aplikaci Peek doručovací PSČ zásilky s čárovým kódem 3S nebo číslem S10, například číslem NL, čte také vlastní sledování PostNL, jehož řádky se liší: u zásilky doručované PostNL do zahraničí jsou to `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (na doručení) a `We missed you; we’ll try again` (neúspěšný pokus o doručení).

## Kdo doručuje zásilky PostNL ve Vaší zemi

PostNL nebo Spring GDS dopraví zásilku do Vaší země. Spring GDS uvádí, že „zajišťuje mezinárodní úsek, zatímco místní partner zajišťuje konečné doručení“, a že jakmile zásilka vstoupí do Vaší země, „je často předána Vaší místní poštovní službě (např. USPS, Royal Mail, Correos)“.

- **Spojené státy**: [USPS](carrier:usps). Dotaz na zásilku ze zahraničí jde přes odesílatele, který jedná se svou poštou. U obchodních balíků na pevninské území USA a do Portorika obchod podepisuje dodatek, který umožňuje PostNL proclít zásilku a předem za něj zaplatit dovozní clo.
- **Spojené království**: [Royal Mail](carrier:royal-mail), jedna z místních pošt, které Spring GDS jmenuje.
- **Irsko**: [An Post](carrier:an-post) pro poštovní zásilky. Čárový kód Parcel EU jde místo toho partnerovi PostNL v Irsku, kterého PostNL nejmenuje.
- **Kanada**: [Canada Post](carrier:canada-post). Pokud její nástroj Track nic nezobrazuje, žádá Canada Post, aby odesílatel nechal zásilku prošetřit přes poštu své země.
- **Austrálie**: [Australia Post](carrier:australia-post).

Číslo NL odpovídá standardu UPU S10, číslování sdílenému poštami pro vyměňované zásilky, takže ho můžete vyzkoušet na webu vlastní pošty, jakmile zásilka dorazí. Nesledovaná zásilka `UL` tam nemusí zobrazit nic.

Počet pokusů, oznámení a úložní doba se řídí pravidly místního dopravce; viz [zmeškané doručení](guide:missed-delivery) a [nevyzvednuté zásilky](guide:uncollected-parcel). Cla a poplatky jsou v průvodci [zásilky zadržené na celnici](guide:customs).

## Zásilka PostNL se neaktualizuje, ztratila se nebo se vrátila

**Zatím žádné skeny.** `Pre-advised` nebo `Preparing` znamená, že prodejce objednal přepravu, ale zásilku ještě nemusel předat. Spring GDS radí vyčkat 24 až 48 hodin po obdržení čísla na první sken.

**Zaseknuto v přepravě.** Po `Departed` nebo `Transit` nedostává zásilka přepravovaná letecky nebo po moři žádné skeny, dokud nedorazí, a celnice často zásilky několik dní zdrží. Zkuste pak totéž číslo u své národní pošty. Po čtyřech dnech bez nového skenu ve stavu „Label created“, „Received by carrier“ nebo „In transit“ zobrazuje Peek ve Vašem seznamu den posledního skenu („No tracking update since Mon 12 Oct“) a na stránce zásilky: „Parcels often go quiet on long flights, at customs or over a weekend.“ s odkazem „Get help from PostNL“ na zákaznickou podporu PostNL. Po třech týdnech bez skenu stránka místo toho uvádí: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Více v článku [proč se sledování přestává aktualizovat](guide:tracking-not-updating). Zásilka jen s `Pre-advised` nebo `Preparing` nedostane ani jednu z těchto poznámek: od následujícího dne Peek píše „The sender hasn’t handed it to PostNL yet.“

**Doručeno, ale zásilka nikde není.** Spring GDS doporučuje zkontrolovat u sousedů, na bezpečných místech jako veranda nebo garáž a na případné recepci. Dodává také, že dopravci občas označí zásilku jako doručenou až 24 hodin před skutečným příjezdem. Poté kontaktujte prodejce. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztracená nebo poškozená.** Ihned informujte prodejce a vyfoťte poškozený obal: prodejce fotografie potřebuje k podání reklamace u Spring GDS. Viz [ztracená zásilka](guide:lost-parcel).

**Vrácena.** Požádejte prodejce o opětovné zaslání objednávky nebo vrácení peněz. Spring GDS uvádí „Incorrect Address“ a „Unclaimed“ po uplynutí úložní doby jako běžné důvody a dodává, že vratku nelze po zahájení zastavit. Viz [vráceno odesílateli](guide:returned-to-sender).

## Kontakt a zákaznický servis PostNL

Stav čtený 22. října 2026:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.“ Pro doručení v rámci Nizozemska odkazuje na zákaznickou podporu PostNL.
- **Spring GDS**: nemůže projednávat zásilky se spotřebiteli kvůli ochraně údajů a smlouvám s prodejci. Účet patří prodejci, který u Spring GDS zakládá šetření.
- **Váš místní dopravce**: kvůli zmeškanému doručení nebo novému termínu doručení ho kontaktujte přímo; Spring GDS nemůže zajišťovat místní opakovaná doručení.

Pro cokoli jiného je nejrychlejší cestou obchod nebo tržiště, kde jste nakoupili.

## Sledování zásilky PostNL s aplikací Peek

[Peek](/) okamžitě rozpozná čísla NL s platnou kontrolní číslicí a čárové kódy 3S se čtyřpísmenným zákaznickým kódem. Čárový kód 3S se třemi písmeny jde k [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), i když vlastní pokyny PostNL ukazují také třípísmenné kódy. U kratšího zákaznického kódu nemůže Peek určit dopravce podle tvaru (u dvou písmen se ptá i DHL eCommerce Netherlands): přesto ho vložte, Peek sleduje přes 5 500 dopravců. Během kontroly zobrazuje „Checking tracking services…“; pokud vybere nesprávného dopravce, zvolte PostNL pomocí „Change“. Odkazy z postnl.post (`/track?barcodes=`) a mailingtechnology.com, sledování Spring GDS (`/tracking?tn=`), se čtou jako PostNL. U čárového kódu 3S nebo čísla S10 nabízí formulář také volitelné pole „Delivery postcode“: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.“ S ním, a se zemí u PSČ mimo Nizozemsko, se Peek nejprve ptá vlastního sledování PostNL; bez něj se ptá jiných zdrojů.

Peek čte postnl.post a při zadání PSČ také vlastní sledování PostNL. Zobrazuje stav, historii se zemí každého skenu, čas doručení a cílovou zemi. Časy skenů se zobrazují v časovém pásmu Vašeho zařízení (na peektracker.com a v aplikacích pro iPhone a Android historie končí textem „Times are in your time zone:“ a jeho názvem); v zemích s více časovými pásmy, jako jsou USA, Kanada a Austrálie, musí Peek jedno předpokládat, takže sken může být o několik hodin posunutý. PostNL neuvádí odesílatele. Očekávané datum nebo časové okno doručení uvádí jen vlastní sledování PostNL, a to při zadání PSČ. U čísla NL se Peek, jakmile PostNL uvede cílovou zemi, zeptá pod stejným číslem národní pošty dané země — například Royal Mail nebo USPS — a přepne na ni, jakmile vykáže novější postup. postnl.post označuje 13znakové čárové kódy 3S jako nesprávné, takže u nich bez PSČ Peek vyhledává zásilku přes [univerzální sledovací služby](guide:universal-tracker).

Dokud máte zásilku otevřenou nebo v den jejího doručení se zapnutými upozorněními, kontroluje Peek PostNL až každých 30 minut, včetně fáze doručování; jinak, a také po dvou dnech bez zpráv (12 hodin, dokud balík stále zobrazuje „Label created“ nebo „Received by carrier“), kontroluje každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Ruční obnovení čeká stejných 30 minut. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Když doručení převezme jiný dopravce, řídí se Peek tempem dopravce, který zásilku doručuje. Peek Vás může upozornit při každém skenu, při důležitých krocích nebo jen v den doručení. Nemůže za Vás kontaktovat PostNL ani obchod.

## Časté dotazy ke sledování PostNL

### Kde je moje zásilka PostNL?

Poslední sken udává její fázi a zemi, ve které se nachází. Jakmile sken ukáže Vaši zemi, vyzkoušejte stejné číslo na webu své národní pošty: obvykle má podrobnější místní skeny.

### Co znamená „The shipment barcode was incorrect“?

postnl.post tento čárový kód nepřijímá. Obvykle jde o 13znakový čárový kód 3S, formát Parcel EU od PostNL. Požádejte obchod o číslo doručujícího partnera a sledujte ho u partnera.

### Kdo doručuje zásilky PostNL v USA nebo ve Spojeném království?

Obvykle národní pošta. Spring GDS, mezinárodní divize PostNL, uvádí, že zásilka vstupující do Vaší země bývá předána místní poštovní službě, jako je USPS nebo Royal Mail. Jakmile sken ukáže Vaši zemi, vyzkoušejte totéž číslo NL na webu této pošty.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 čísel, ukazatel průběhu, formulace skenů, odpovědi „not found“ a „incorrect“, cílová země, kontaktujte svůj e-shop
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13- nebo 15znakové čárové kódy 3S, písmenný kód zákazníka, rozsah S10 NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13znakové 3S a destinace, čárový kód partnera, Parcel Non-EU C a CW, LA/LW, RI/RF, UL, americký dodatek pro celní odbavení a předplacená cla
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – součást skupiny PostNL, přeshraniční e-commerce
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – místní poštovní služba, místní partner, formát čísla, první sken, pauzy v přepravě a na celnici, doručeno ale neobdrženo, reklamace, vratky, opakovaná doručení, žádný kontakt se spotřebiteli
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – dotazy ke sledování patří e-shopu
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – odesílatel zahajuje šetření u své pošty
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – odesílatel mimo USA jedná přes svou poštu
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – číslování sdílené mezi poštami, kontrolní číslice
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek čte a zobrazuje
:::
