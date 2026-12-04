---
title: Sledování Cainiao: čísla, stavy a kontakty
description: Sledujte balík Cainiao z AliExpressu: která čísla patří Cainiao, co znamená každý stav, kde čeká nevyzvednutý balík a koho kontaktovat při potížích.
slug: cainiao-sledovani-zasilek
published: 2026-10-11
updated: 2026-11-17
---

Cainiao je logistická skupina Alibaby: posílá balíky do zahraničí pro prodejce na platformách jako AliExpress a její sledovací web [global.cainiao.com](https://global.cainiao.com/) sleduje pouze balíky Cainiao a AliExpress. Zadejte číslo tam nebo do pole výše. Na AliExpressu je číslo pod My Orders: najděte objednávku a klikněte na Tracking.

## Sledovací číslo Cainiao: jak vypadá

Žádná stránka Cainiao neuvádí tvary LP, CNG, DOFR nebo CNFR. Její web přijímá pouze písmena a číslice a vlastním příkladem je poštovní sledovací číslo: dvě písmena, devět číslic a pak HK. Tvary s vymyšlenými číslicemi:

| Číslo | Komu patří |
| --- | --- |
| `LP12345678901234` | LP a 14 číslic: pravděpodobně Cainiao, i když ne jistě. |
| `CNG12345678900000` | CNG a 14 číslic: Cainiao. |
| `DOFR1234567890123HD` | DOFR nebo CNFR, 13 číslic a pak HD: Cainiao. |
| `RR000000005CN` | [Poštovní sledovací číslo](guide:tracking-number-formats): web Cainiao tento tvar sleduje, ale pošta také, zde [China Post](carrier:china-post). |
| `YT1234567890123456` | Ne Cainiao, nýbrž [YunExpress](carrier:yunexpress). |

Sledování Cainiao odpovídá i na jiné tvary, například AP a 14 číslic. Žádná stránka Cainiao neuvádí, kde se číslo objevuje mimo AliExpress, a žádná nezmiňuje SMS příjemcům: podívejte se, [jak najít sledovací číslo](guide:find-tracking-number). Pokud web neukazuje žádné sledování, Cainiao vás žádá ověřit, že jde skutečně o číslo Cainiao nebo AliExpress.

## Stavy sledování Cainiao: co znamenají

Hlavní řádky v pořadí, v jakém jimi balík prochází:

| Cainiao uvádí | Co to znamená pro vás |
| --- | --- |
| `Shipment information received by warehouse electronically` | Sklad prodejce obdržel data objednávky. |
| `Warehouse packaging complete` | Sklad prodejce objednávku zabalil; žádný dopravce ji ještě nemá. |
| `Received by logistics company` | První sken dopravce. |
| `Export customs clearance complete` | Vývozní celní odbavení je hotovo; balík je v přepravě. |
| `Departed from departure country/region` | Opouští zemi odeslání. |
| `Import customs clearance started` | Na celnici ve vaší zemi ([co se tam děje](guide:customs)). |
| `Received by local delivery company` | Předáno dopravci, který jej doručí, nikoli vám. |
| `Out for delivery` | Na cestě k doručení: poslední úsek. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Pokus selhal; důvod následuje po první větě. |
| `Arrived at pick-up point. Package available for collection.` | Čeká na vás na výdejním místě. |
| `Package delivered` | Doručeno vám nebo jste si jej vyzvedli. |

`Carrier update` je hlášení Cainiao: balík je v přepravě. `Accepted for transportation by postal service` znamená, že jej po předání přebírá poštovní partner, nikoli první sken; `Delivery Carrier Accepted` znamená, že jej má místní dopravce. Řádek výdejního místa podepisuje výdejní místo, ne vy; `Package delivered` následuje po vašem vyzvednutí. `Processing delay at sorting center` je zdržení, nikoli závada. `Delivery failed` uzavírá doručení po jeho pokusech. `Shipment cancelled` znamená, že objednávka svozu od prodejce byla uzavřena ještě před jakýmkoli vyzvednutím: zásilka je zrušena a nebude doručena a Peek ukazuje „Needs attention“. Vlastní stavy místního dopravce najdete v článku [co znamenají stavy sledování](guide:tracking-statuses).

## Neúspěšný pokus o doručení Cainiao, výdejní místa a boxy

Cainiao uvádí, že lokálně doručuje v devíti zemích a regionech, aniž by je jmenovalo, a jinde jmenuje Španělsko, Francii a Polsko, kde má vlastní boxy. Pro Spojené království, Irsko a USA žádná stránka Cainiao neuvádí místního dopravce ani pravidla pro pokusy o doručení. Po předání zobrazuje tlačítko „View Contact Information“ na sledovací stránce údaje místního dopravce, pokud je Cainiao má.

Hlášení `Tracking notice` od Cainiao říká, že ekonomická přeprava „nezahrnuje sledování poté, co je balík předán dopravci v cílové zemi či regionu.“ Na název tohoto dopravce se zeptejte prodejce, nebo se podívejte, [kdo obvykle doručuje balíky z Číny](guide:tracking-from-china) ve vaší zemi.

Stav `Undelivered` u Cainiao zahrnuje nepřítomnost doma, adresu, kterou řidič nenašel, nebo doručení přeložené či odložené na vaši žádost; doporučuje požádat dopravce o nové doručení nebo balík vyzvednout. `Awaiting Collection` a `First Notification to recipient` rovněž znamenají, že na vás čeká. Vyzvedněte jej hned, radí Cainiao, „jinak může být vrácen odesílateli.“

Ve Španělsku, kde má Cainiao vlastní síť a uvádí kontakty [Ecoscooting](carrier:ecoscooting) jako své vlastní, uvádí FAQ Ecoscooting, že se o doručení pokusí znovu do 3 pracovních dnů po neúspěšném pokusu a uchovává balíky na svých výdejních místech nebo v boxech 14 dnů, přičemž PIN posílá e-mailem nebo SMS.

## Sledování Cainiao se neaktualizuje nebo balík chybí

**Zatím žádné sledování.** FAQ Cainiao uvádí, že sledování se obvykle objeví do 11 dnů od odeslání; pokud se ani po 12 dnech nic nezměnilo, můžete kontaktovat prodejce. `Not Found` může také znamenat chybné číslo nebo to, že dopravce balík ještě nezadal.

**Zaseklý po příchodu do vaší země.** FAQ Cainiao uvádí, že cílová země obvykle neodeslala aktualizace, a navrhuje zeptat se na místní poště. Zdržet jej může i špatná adresa nebo telefonní číslo; na celnici Cainiao příjemcům radí kontaktovat celní úřad. Při dlouhých pauzách viz [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Velké zpoždění nebo ztráta.** Cainiao vás žádá vyčkat do nejzazšího slíbeného data doručení. Poté u objednávky z AliExpressu přejděte na Customer Service (pod Help) nebo Disputes&Reports na AliExpressu. Žádný reklamační formulář Cainiao pro příjemce nebyl nalezen: vrácení peněz jde přes AliExpress nebo prodejce.

**Doručeno, ale nikde není.** Cainiao doporučuje kontaktovat odesílatele nebo dopravce. U balíků z AliExpressu se jeho stránka může zeptat „Did you receive it?“ a odkázat na Help Center. Více v [doručeno, ale neobdrženo](guide:delivered-not-received).

**Vráceno.** `Unclaimed` a `Storage term expired` znamenají, že jej nikdo včas nevyzvedl, `Unsuccessful delivery` nejasnou adresu nebo telefonní číslo. Zeptejte se prodejce, co bude dál.

## Zákaznická podpora a telefonní číslo Cainiao

Podle stavu z 9. října 2026 neuvádí anglická kontaktní stránka Cainiao žádné telefonní číslo. Uvádí:

- **E-mail**: cainiaoglobalcs@service.cainiao.com, jako „Customer Service“, aniž by upřesnila, komu slouží.
- **Objednávky AliExpress**: odkaz na zákaznickou podporu AliExpressu, jejíž Help Center nabízí „Online Service“ označenou 24/7.

Čísla na čínském webu slouží Číně a obchodníkům. Začněte u prodejce nebo AliExpressu, pak u dopravce uvedeného ve sledování.

Ve Španělsku uvádí FAQ Ecoscooting číslo +34 912 15 93 69, bezplatnou linku +34 800 00 03 69 a customersupport@ecoscooting.com (všední dny 9:00–18:00, víkendy 9:00–13:00); obchodní web Cainiao España uvádí první číslo, e-mail a stejné hodiny. V Portugalsku uvádí Ecoscooting +351 300 609 006.

## Sledujte balík Cainiao pomocí Peeka

[Peek](/) zobrazuje tyto balíky jako „AliExpress / Cainiao“. Čísla DOFR, CNFR, CNG a AP rozpozná okamžitě; u čísel LP a dalších referencí Cainiao, jako jsou CNUSUP, CNBR nebo CNMEX, se ptá Cainiao mezi pravděpodobnými dopravci. Samotná zadaná poštovní sledovací čísla jdou na poštu, kromě těch končících na TY, MI, XX nebo GO, u kterých se ptá i Cainiao. U jiných poštovních sledovacích čísel vložte odkaz z global.cainiao.com s parametrem `mailNoList=`, který dosáhne na Cainiao bez ohledu na číslo. Odkazy z track.cainiao.com ani objednávek na AliExpressu nerozpoznává.

AliExpress vám někdy dá vlastní číslo doručujícího dopravce, například číslo SDA pro balík do Itálie, zatímco balík má stále Cainiao. U části těchto tvarů se Peek ptá Cainiao vedle daného dopravce. Pokud jej znají oba, balík zůstane pod AliExpress / Cainiao a skeny doručujícího dopravce se připojí k historii, jakmile balík nahlásí.

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, kontroluje až každých 30 minut, i když je balík na výjezdu na doručení (hodinu po neúspěšné kontrole); jinak každou hodinu. Ruční obnovení čeká stejně dlouho. Umisťuje každý sken na mapu a může vás upozornit na každý sken, jen na důležité kroky nebo jen na „Delivery only“. Když doručení převezme jiný dopravce, řídí se Peek tempem dopravce, který balík doručuje. Po dvou dnech bez zpráv (12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez zpráv ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Zobrazuje stav, historii, místo skenu, když jej Cainiao uvede, očekávané doručení jako rozmezí dnů, když je dáno, čas doručení a číslo místního dopravce, když jej Cainiao zveřejní. Nemůže za vás kontaktovat Cainiao ani podat reklamaci.

## Otázky ke sledování Cainiao

### Kde je můj balík Cainiao?

Nejnovější řádek sledování ukazuje jeho fázi a město jen tehdy, když je sken jmenuje. Po `Received by local delivery company` jej má dopravce ve vaší zemi; pokud se ekonomické sledování zastaví tam, zeptejte se prodejce, který to je.

### Je Cainiao důvěryhodný?

Cainiao je logistická skupina Alibaby založená v roce 2013 se sídlem v Chang-čou v Číně. AliExpress posílá své kupující na sledovací web Cainiao.

### Jak dlouho trvá doručení přes Cainiao?

Záleží na zvolené přepravě. Sliby Cainiao prodejcům, nikoli datum pro vaši objednávku: Premium trvá 5 až 10 kalendářních dnů do zemí s vysokou poptávkou, jako jsou Španělsko, Nizozemsko, Spojené království a Belgie; Standard 10 až 18 dnů do klíčových zemí (nejrychleji 7 po svozu do Spojeného království, Francie nebo Německa); Economy 20 až 45.

### Jak dlouho Cainiao skladuje balíky?

Cainiao neuvádí počet dnů a radí balík hned vyzvednout. Ve Španělsku uvádí FAQ Ecoscooting 14 dnů na svých výdejních místech a v boxech.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – pouze Cainiao a AliExpress, vzorové číslo
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – písmena a číslice
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – stavy, lhůta k vyzvednutí
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – zpoždění, celnice, vratky, spory
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – upozornění k ekonomické přepravě, tlačítko kontaktu
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, devět zemí
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Španělsko, Francie, Polsko, boxy
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – dodací lhůty
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-mail, odkaz na AliExpress
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – čínská čísla
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – vlastní síť ve Španělsku, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – španělské a portugalské linky, 3 dny, 14 dnů
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek zobrazuje, `Shipment cancelled` pro uzavřenou objednávku svozu
:::
