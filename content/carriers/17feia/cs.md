---
title: Sledování 17FEIA: čísla FEI…YQ, stavy a doručení
description: Sledujte balík 17FEIA (一起飞) z Číny: 17znakový formát FEI…YQ, stavy "Awaiting carrie scan" a celnice, předání DPD/DHL/FedEx a kontakt na podporu.
slug: 17feia-sledovani-zasilky
published: 2026-12-05
updated: 2026-12-25
---

Sledujte balík 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) z Číny vložením jeho 17znakového čísla `FEI…YQ` (`FEI`, dvě písmena jako `SZ`, deset číslic a `YQ`) do pole výše nebo na www.17feia.com. 17FEIA odesílá balíky ze svých skladů v Šen-čenu nebo Šanghaji, vyřizuje dovozní celní řízení a předává doručení místnímu partnerovi — když její záznam uvede DPD Germany, DHL nebo FedEx s číslem partnera, Peek předání sleduje automaticky.

## Sledovací číslo 17FEIA: jak vypadá

Peek zná čísla 17FEIA jako FEI, dvě písmena, deset číslic a YQ: celkem 17 znaků. Při odletu ze Šen-čenu jsou dvě písmena za FEI vždy SZ. Každý příklad níže je smyšlený:

| Číslo | Co to je |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, dvě písmena, deset číslic a YQ: číslo 17FEIA. Peek určí 17FEIA podle samotného čísla. |
| `FEISZ482910573YQ` | Pouze devět číslic: není to tvar 17FEIA. Zkontrolujte, zda nechybí číslice. |
| `FEISZ4829105736AB` | Dvě jiná písmena než YQ na konci. Peek neurčí 17FEIA ze samotného čísla, ale zeptá se sledování 17FEIA, zda balík má. |
| `HHWKG4829105736YQ` | YQ, ale HHW na začátku: číslo [HuaHan Logistics](carrier:huahan). |

V Peeku na malých písmenech, mezerách a pomlčkách nezáleží.

**Kde ho najít.** V e-mailu o odeslání, na stránce objednávky nebo na vašem účtu u přeposílací služby, pokud jste ji použili. Jinak se podívejte, [jak najít sledovací číslo](guide:find-tracking-number). Později může záznam 17FEIA Peeku poskytnout také vlastní číslo doručujícího dopravce.

## Vysvětlení stavů sledování 17FEIA

Záznam 17FEIA dává většině řádků krátký čínský štítek a řádek textu, nejnovější jako první. Peek zobrazuje anglický text a čte fázi ze štítku. Vlastní řádky 17FEIA v pořadí, v jakém je balík obvykle prochází:

| 17FEIA uvádí | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Item information received.` | 17FEIA má údaje balíku, ale ne samotný balík. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Na cestě do skladu 17FEIA, který ho ještě nemá. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | Sklad 17FEIA v Šen-čenu nebo Šanghaji má balík. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Sklad čeká, až zákazník 17FEIA, který zásilku objednal, potvrdí objednávku. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Objednávka je potvrzena. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Balík opustil sklad. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Balík prochází vývozním celním prohlášením v Číně, což je běžný krok před letem. Celnice ho nezadržuje a nejde o celnici vaší země. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Let opustil Čínu. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Mezipřistání po cestě, poté další let. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Přistálo tam, kde balík prochází dovozním celním řízením. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Celní deklarant převzal zásilku do svého skladu k odbavení. Nejde o doručení vám. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Dovozní celnice zásilku kontroluje. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Po přistání letu v přístavu celního odbavení dovozní celnice zásilku kontroluje a ještě ji neuvolnila. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Dovozní celnice balík propustila. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Předáno v depu doručujícího dopravce. Následovat bude jeho první sken ("carrie" je pravopis samotného sledování). | "In transit" |

**Dva řádky, které nic nemění.** `Estimated departure date:` s datem je plán zapsaný před letem, nikoli sken: Peek ho vynechává. `Flight delayed.` (`航班延误`) znamená zpoždění letu: Peek ponechá stav předchozího řádku.

**Ukazatel průběhu.** Sledovací stránka 17FEIA zobrazuje také ukazatel od 仓库收货 (příjem na sklad) přes 飞机起飞 (letadlo vzlétlo) a 飞机落地 (letadlo přistálo) až po 成功签收 (podepsáno). Peek ukazatel nekopíruje, ale řádek označený 成功签收 zobrazuje jako "Delivered".

**Řádky doručujícího dopravce.** Po předání může sledování 17FEIA předávat skeny doručujícího dopravce označené 运输途中 (na cestě), jeho slovy a s jeho místem, například `The international shipment has been processed in the export parcel center` od DHL. Peek je čte podle textu: příjem zůstává "In transit", zatímco výjezd k doručení nebo doručení posune stav dál.

**Proč časy vypadají zpřeházeně.** Skladové kroky v Číně jsou v pekingském čase (UTC+8), v zimě o 8 hodin před Londýnem a o 13 hodin před New Yorkem. Skeny doručujícího dopravce jsou v místním čase. Řádky letu a celnice neuvádějí místo a časové pásmo, které jim 17FEIA přiřazuje, není vždy jejich skutečné. Řiďte se pořadím řádků.

## Kdo doručuje balíky 17FEIA

Po dovozním celním řízení předá 17FEIA balík dopravci, který ho doveze až k vám. Na webu [17feia.com](https://www.17feia.com/) inzeruje 17FEIA doručení už od 7 dnů v Evropě, 6 dnů ve Velké Británii a 12 dnů v USA.

**Co ukazuje kód Peeku.** Peek zná tři názvy, které 17FEIA dává svým partnerům: DPD-DE pro [DPD Germany](carrier:dpd-de), DE-DHL pro [DHL](carrier:dhl) v Německu a FEDEX-GROUND pro [FedEx](carrier:fedex). Ze záznamu 17FEIA čte pět destinací: Německo, Francii, Nizozemsko, Polsko a Spojené státy. Jedna historie v kódu Peeku ukazuje, jak DHL v Německu přebírá balík směřující do Francie, aby ho předalo společnosti, která tam doručuje.

**Nezdařené doručení.** Pokusy a vyzvednutí se řídí pravidly doručujícího dopravce: zeptejte se ho s jeho vlastním číslem. Viz [nezdařené doručení](guide:missed-delivery).

**Clo v EU.** Zboží zakoupené online mimo EU podléhá od 1. července 2026 clu €3 za položku u balíků v hodnotě do €150 a od 1. listopadu 2026 unijnímu manipulačnímu poplatku €2 za položku bez ohledu na hodnotu. Položkou je zboží se stejným sazebním zařazením, popisem a tam, kde je vyžadován, původem. Peek nemohl ověřit, jak se tyto poplatky účtují u balíku 17FEIA: zeptejte se prodejce nebo své přeposílací služby, zda je vaše cena zahrnovala. Jinde záleží na vaší zemi. Dokud dovozní celnice zásilku kontroluje a neuvolnila ji, záznam 17FEIA uvádí `Customs inspection in Progress, Release Pending.` Viz [balíky zadržené na celnici](guide:customs) a před platbou po SMS nebo e-mailu [podvodné SMS o doručení](guide:delivery-scam-texts).

## Balík 17FEIA se neaktualizuje, ztratil se nebo se vrátil

17FEIA pracuje pro toho, kdo zásilku objednal: prodejce nebo přeposílací službu, kterou jste použili. U zpožděného, ztraceného, poškozeného nebo vráceného balíku kontaktujte nejprve je.

**Číslo nenalezeno.** U čísla, které nezná, sledování 17FEIA neukazuje žádný průběh. Balík ukazuje "Waiting for 17FEIA" a Peek pokračuje v kontrole. Pokud 17FEIA číslo stále nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. Zkontrolujte číslo podle zprávy o odeslání: FEI, dvě písmena, deset číslic, YQ.

**Zaseknuto na `The order has information pending customer confirmation.`** Pokud jste použili přeposílací službu, zkontrolujte tam svůj účet nebo zprávy. Jinak se zeptejte prodejce.

**Klid po odletu.** Po `Flight has departed.` nemusí být několik dní nic nového. Po čtyřech dnech bez nového řádku Peek balík označí dnem tohoto řádku ("No tracking update since Mon 12 Oct"). Viz [proč se sledování přestává aktualizovat](guide:tracking-not-updating) a [sledování balíků z Číny](guide:tracking-from-china).

**Doručeno, ale nic nepřišlo.** Podívejte se kolem domu a zeptejte se sousedů, pak doručujícího dopravce a prodejce. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno nebo vráceno.** Požádejte prodejce nebo přeposílací službu o vrácení peněz nebo nový balík. Viz [ztracené balíky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Kontakt a zákaznická podpora 17FEIA

Na webu [17feia.com](https://www.17feia.com/) uvádí 17FEIA (k 23. prosinci 2026) telefon `400-880-9976`, čínské servisní číslo, e-mail `info@17feia.com` a adresu kanceláře v Šanghaji: `上海市闵行区中春路7001号明谷科技园G栋7层`. Ohledně objednávky se obraťte na prodejce nebo přeposílací službu, která zásilku objednala: oni jsou zákazníky 17FEIA. Ohledně doručení se obraťte na doručujícího dopravce.

## Sledujte balík 17FEIA s Peekem

[Peek](/) okamžitě určí 17FEIA podle čísla FEI…YQ ("Detected carrier"): žádný jiný dopravce, kterého Peek sleduje, tento tvar nepoužívá. Funguje také odkaz na sledovací stránku 17FEIA s číslem za `orderNumber=`. Není potřeba PSČ ani účet.

Jakékoli jiné číslo, například od doručujícího dopravce, přesto vložte: Peek sleduje více než 5 500 dopravců. Když tvar odpovídá několika dopravcům, ale žádnému s jistotou, Peek zobrazí "Checking tracking services…", zatímco se dotazuje kolem; když neodpovídá žádnému, Peek ho dohledá, jakmile ho přidáte. Chcete-li dopravce nastavit sami, klepněte na "Change" a vyhledejte 17FEIA, Feia nebo 一起飞, případně použijte "Change carrier" u balíku, který jste již přidali. Peek se 17FEIA ptá pouze na čísla složená z FEI, dvou písmen, deseti číslic a dvou písmen: u jiného čísla řádek uvádí, že 17FEIA "doesn’t issue numbers like this one".

Peek zobrazuje stav, každý řádek v angličtině 17FEIA s místem, kde je uvedeno, a cílovou zemi. Skladové kroky čte v pekingském čase a skeny doručujícího dopravce v místním čase jejich místa a zobrazuje časy v časovém pásmu vašeho zařízení. Řádky letu a celnice neuvádějí místo, takže Peek přebírá hodiny okolních řádků: pekingský čas, dokud řádek neuvede, že let přistál, poté hodiny doručujícího dopravce, pokud 17FEIA předává jeho skeny, jinak hodiny vaší země. Tyto časy mohou být o několik hodin posunuté. Peek vynechává ukazatel průběhu, zemi odeslání, PSČ a hmotnost. 17FEIA neposkytuje očekávané datum doručení, název služby, údaje odesílatele či příjemce ani doklad o doručení.

Když 17FEIA uvede DPD Germany, DHL nebo FedEx s číslem tvaru tohoto dopravce, karta balíku to oznámí (například "Delivery with DPD Germany") a vypíše toto číslo za číslem 17FEIA. Dokud má tento dopravce pouze oznámení o balíku bez vlastního skenu, karta místo toho zobrazuje "Announced to …, not received yet". Jakmile tento dopravce ukáže sken alespoň tak čerstvý jako nejnovější od 17FEIA, Peek balík sleduje tam a zachová historii 17FEIA. Když sledování 17FEIA není dostupné, Peek se místo toho ptá sledovacích služeb a zobrazuje jejich historii jejich slovy.

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a až každé 2 minuty od 6:00 místního času v den, kdy balík jde do rozvozu, dokud odpovídá vlastní sledování 17FEIA (pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Po dvou dnech bez novinek (12 hodin, dokud balík stále ukazuje "Label created" nebo "Received by carrier") Peek kontroluje každou hodinu a každých 6 hodin po sedmi dnech bez novinek u "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat pro "Every scan", "Important steps" nebo "Delivery only"; "Important steps" zahrnuje celnici v přístavu odbavení, nikoli vývozní celní prohlášení v Číně. Peek nemůže za vás kontaktovat 17FEIA, prodejce ani vaši přeposílací službu.

## Otázky ke sledování 17FEIA

### Co je 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) je čínská přeshraniční logistická společnost, která přijímá balíky ve svých skladech v Šen-čenu nebo Šanghaji, je posílá do zahraničí letecky nebo kamionem a po dovozním celním řízení je předává místnímu dopravci. Její nákladní listy mají 17 znaků: `FEI`, dvě písmena, deset číslic a `YQ`.

### Kde mohu sledovat číslo FEI…YQ?

Vložte celé 17znakové číslo `FEI…YQ` (nebo odkaz na `17feia.com` s `orderNumber=`) do pole výše v Peeku, který 17FEIA okamžitě rozpozná, nebo ho vyhledejte přímo na www.17feia.com.

### Co znamená "Arrived at delivery hub，Awaiting carrie scan." při sledování 17FEIA?

Dovozní celní řízení je hotovo a 17FEIA předala balík do depa místního doručujícího dopravce ("carrie" je pravopis 17FEIA), kde čeká na první sken tohoto dopravce. Jakmile ho místní dopravce naskenuje, jeho sledování se může aktualizovat dříve než u 17FEIA.

### Kdo doručuje balíky 17FEIA po celnici?

Místní dopravce, kterému 17FEIA předá balík po dovozním odbavení. Kód Peeku rozpozná předání dopravcům DPD Germany (`DPD-DE`), DHL v Německu (`DE-DHL`) a FedEx (`FEDEX-GROUND`), pokud záznam 17FEIA obsahuje tohoto dopravce a číslo; jinak se zeptejte prodejce nebo přeposílací služby.

### Koho kontaktovat, pokud můj balík 17FEIA uvízl nebo se ztratil?

Kontaktujte prodejce nebo přeposílací službu, která zásilku objednala: oni jsou zákazníkem 17FEIA (na svém webu uvádí telefon `400-880-9976` a e-mail `info@17feia.com`). Jakmile balík naskenoval místní dopravce, obraťte se ohledně doručení na něj.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za položku do €150 od 1. července 2026, unijní manipulační poplatek €2 od 1. listopadu 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za položku bez ohledu na hodnotu, co je položka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvar čísla a odlety ze Šen-čenu, sledování a odkaz, štítky, řádky a fáze (včetně celní kontroly), ukazatel průběhu, sklady, hodiny, partneři, destinace, co Peek čte, předání
:::
