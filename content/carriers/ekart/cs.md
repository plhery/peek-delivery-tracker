---
title: Sledování Ekart: ID zásilky, stavy a vysvětlení RTO
description: Sledujte zásilku Ekart Logistics v Indii: formát 14znakového ID, co znamenají InscannedAtDH, undelivered_attempted a RTO, a koho kontaktovat.
slug: ekart-sledovani-zasilky
published: 2026-12-05
updated: 2026-12-26
---

Sledujte zásilku Ekart (eKart Logistics) v Indii vložením jejího 14znakového sledovacího ID (tři písmena, `C`, `P` nebo `R` a deset číslic — například `FMPP…`) do pole výše nebo na ekartlogistics.in. Použijte sledovací ID (nikoli číslo objednávky obchodu) ze zprávy prodejce o odeslání. Pokud sledování zobrazuje `InscannedAtDH`, je váš balík na doručovacím uzlu před výjezdem; `ShipmentRtoConfirmed` nebo `Marked RTO` znamená vrácení prodejci — obraťte se nejprve na obchod nebo tržiště, protože Ekart neuvádí telefonní číslo pro příjemce.

## Sledovací ID Ekart: jak vypadá

Kód Peeku rozpozná sledovací ID Ekart jako tři písmena, poté `C`, `P` nebo `R`, a poté deset číslic: celkem 14 znaků. S vymyšlenými číslicemi:

| Sledovací ID (vymyšlené) | Co to je |
| --- | --- |
| `FMPP4829105736` | Jedna ze skupin písmen, které Peek přiřazuje k Ekartu (uvedeny níže), poté `C`, `P` nebo `R` a deset číslic. Peek určí Ekart jen podle tvaru. |
| `ABCP4829105736` | Jiná písmena na začátku, stejná struktura. Může patřit Ekartu, ale Peek to nepozná jen z tvaru, takže se zeptá Ekartu (viz níže). |

Skupiny písmen, které Peek přiřazuje k Ekartu, jsou `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` a `TEL`. Mezery a malá písmena při vkládání ID do Peeku nevadí. Dvě výjimky: ID začínající na `PB` v tomto rozložení se čte jako ID britského kurýra [Parcelforce](carrier:parcelforce) a ID začínající na `HRBC` se jako Ekart nenabízí, protože odpovídá tvaru AliExpressu. Pokud balík přišel z indického obchodu, stiskněte "Change" a vyberte Ekart.

Použijte sledovací ID, nikoli číslo objednávky obchodu. Nemůžete ho najít? Podívejte se po sledovacím odkazu Ekart ve zprávě obchodu nebo viz [jak najít sledovací číslo](guide:find-tracking-number).

## Vysvětlení stavů sledování Ekart

Sledování Ekart uvádí u každého skenu datum, čas a město. Některé řádky jsou prostou angličtinou, například `Shipment Created`. Jiné tvoří kód následovaný pomlčkou a názvem uzlu, například `InscannedAtDH` a poté uzel. Řádky, které kód Peeku zná ze sledování Ekart, zhruba v pořadí, v jakém je balík dostává:

| Ekart uvádí | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Prodejce objednal Ekart. Ekart balík ještě nemá. | "Label created" |
| `OutForPickupEvent` | Svozová jízda Ekartu míří k prodejci. Balík je stále u prodejce. | "Label created" |
| `NotPickedEvent` | Svoz se nezdařil: balík je stále u prodejce. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart vyzvedl balík od prodejce. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` a další uzel | Pohybuje se sítí Ekartu mezi uzly. | "In transit" |
| `Expected` | Cílový uzel byl informován, že je balík na cestě. | "In transit" |
| `Received`, `Received at` a uzel | Dorazil na uzel Ekartu. | "In transit" |
| `InscannedAtFacility` | Naskenován v provozovně Ekartu. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | Na doručovacím uzlu (DH) pro vaši oblast: následuje doručení. | "In transit" |
| `Out For Delivery` | Dnes na rozvozové trase. | "Out for delivery" |
| `Delivered` | Doručen vám. Po řádku RTO: doručen zpět prodejci (níže). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Proběhl pokus o doručení, ale nepodařil se. Ve stejný okamžik se vedle uzlu může objevit `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Rozvozová trasa skončila bez pokusu o doručení. | "Delivery attempted" |
| `Unsuccessful` a důvod, například `Unsuccessful Unable to attempt delivery due to operational issues` nebo `Unsuccessful Undelivered. (Rescheduled to: …)` | Denní rozvoz skončil bez doručení, slovy. Datum za `Rescheduled to:` je den dalšího pokusu. Řádek `Unsuccessful` týkající se svozu se takto nečte. | "Delivery attempted" |
| `PickupCancel` | Svoz byl zrušen dříve, než balík vstoupil do sítě Ekartu. | "Needs attention" |
| `ShipmentRtoConfirmed` | Vrácení prodejci (RTO) je potvrzeno: balík jede zpět. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Slovy, po rozvozech bez doručení: balík je označen k vrácení prodejci s důvodem za dvojtečkou. Další řádky zachycují cestu zpět. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Na cestě zpět k prodejci. | "Return in progress" |

**RTO.** Peek čte `ShipmentRtoConfirmed`, řádek `Marked RTO` nebo jakýkoli řádek s kódem začínajícím na `Rto` či `Return` jako začátek návratu k prodejci: tento a každý další řádek patří k cestě zpět. `InscannedAtDH` pak znamená uzel prodejce, nikoli váš, a pozdější `Delivered` znamená, že balík dorazil k prodejci: Peek ho zobrazí jako "Returned to sender", nikoli "Delivered". Více v [co znamenají stavy sledování](guide:tracking-statuses).

## Jak Ekart doručuje v Indii

Kód Peeku zná Ekart pouze v Indii. Řádky výše vystihují trasu: svoz od prodejce, uzly Ekartu, doručovací uzel poblíž vás a poté rozvoz. Peek nepředává balíky Ekart žádnému jinému dopravci.

Podle FAQ Ekartu pro prodejce závisí dodací lhůta na PSČ (pincode), kde se balík u prodejce vyzvedává, a po nezdařeném doručení to Ekart zkusí ještě třikrát. Prodejce může na přání zákazníka doručení přeplánovat, dokud balík není označen jako RTO. Chcete-li jiný den, zeptejte se obchodu, který Ekart objednal. Viz [zmeškané doručení](guide:missed-delivery).

## Sledování Ekart se neaktualizuje, RTO nebo nedoručeno

**Zaseknuto na `Shipment Created` nebo `Pickup Requested`.** Prodejce objednal Ekart, ale balík ještě nepředal. `NotPickedEvent` znamená neúspěšný svoz. Zeptejte se prodejce, kdy zboží odešle.

**Dny bez nového skenu.** Když balík, který je objednaný, vyzvednutý nebo na cestě, nemá čtyři dny žádný nový sken, Peek ho označí dnem toho skenu: "No tracking update since Mon 12 Oct". Zeptejte se obchodu, co ho zdržuje. Viz [proč se sledování přestalo aktualizovat](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` nebo `Unsuccessful`.** Doručení neproběhlo; `Rescheduled to:` uvádí den, kdy to Ekart plánuje zkusit znovu. Další řádky sledování ukážou, zda balík znovu vyjede, nebo se vrací. Ověřte, že má obchod vaši správnou adresu a telefonní číslo.

**`ShipmentRtoConfirmed` nebo `Marked RTO: ORDER_REJECT`.** Balík se vrací prodejci. Jakmile ho sledování Ekart tam ukáže jako `Delivered`, Peek zobrazí "Returned to sender". Požádejte obchod o vrácení peněz nebo nové odeslání: viz [vráceno odesílateli](guide:returned-to-sender).

**`PickupCancel`.** Svoz od prodejce byl zrušen, takže balík nikdy nevstoupil do sítě Ekartu. Zeptejte se prodejce, zda vaše objednávka stále přijde.

**Doručeno, ale nic nepřišlo.** Zkontrolujte to v domácnosti, u sousedů a na ostraze či recepci budovy, pak informujte obchod. Viz [doručeno, ale nedorazilo](guide:delivered-not-received).

**Ztraceno nebo poškozeno.** Obraťte se na prodejce nebo tržiště, kde jste nakupovali: Ekart objednali oni. Viz [ztracené zásilky](guide:lost-parcel) a [poškozené zásilky](guide:damaged-parcel).

## Zákaznická podpora a kontakt Ekart

Web Ekartu neuvádí žádné telefonní číslo ani e-mail pro příjemce; jeho FAQ odkazuje prodejce na tiket na portálu s odpovědí do 24 hodin. Ohledně objednávky se nejprve obraťte na obchod nebo tržiště, kde jste nakoupili: Ekart objednali oni a vrácení peněz či nový balík řeší oni.

Než zaplatíte cokoli, o co vás požádá SMS o balíku, přečtěte si [podvodné SMS o doručení](guide:delivery-scam-texts).

## Sledujte zásilku Ekart v Peeku

Vložte sledovací ID do [Peeku](/). S jednou ze skupin písmen výše následovanou `C`, `P` nebo `R` Peek určí Ekart ihned ("Detected carrier"); "Change" vybere jiného dopravce. S jinými písmeny na začátku zobrazí Peek "Checking tracking services…" a zeptá se sledování Ekartu, zda ID zná: jakmile ukáže sken, Peek oznámí "Ekart has this parcel." a sleduje ho tam. Pokud sledování Ekartu zatím nic nemá, Peek se zeptá sledovacích služeb; chcete-li přesto získat vlastní řádky Ekartu, stiskněte "Change", kde je Ekart pod "Fits this number", a vyberte ho.

Funguje i vložení sledovacího odkazu Ekart (ekartlogistics.com, pak shipmenttrack a ID): Peek si ID vezme a určí Ekart bez ohledu na písmena. Pokud prodejce místo toho poslal odkaz shiprocket.co, můžete vložit ten: Peek pak balík sleduje na sledovací stránce [Shiprocket](carrier:shiprocket), nikoli Ekartu. Ruční volba Ekartu pro cokoli jiného než čtyři písmena a deset číslic zobrazí "doesn’t issue numbers like this one".

Balík zařazený pod Ekart zobrazuje "Waiting for Ekart" až do prvního skenu Ekartu. Dva dny poté, co Ekart poprvé uvede, že číslo nezná, na to Peek upozorní a dodá, že se balík ze zahraničí může objevit až po několika dnech. Balík přidaný bez dopravce ukazuje "No tracking history yet". Peek čte vlastní sledování Ekartu bez účtu a telefonního čísla: každý řádek slovy Ekartu včetně kódů, s přesným časem a městem od Ekartu, nejnovější nahoře a bez opakování. Časy se zobrazují v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie textem "Times are in your time zone:" a jeho názvem. Zobrazuje očekávané datum doručení od Ekartu, dokud je balík na cestě k vám, a odstraní ho po doručení nebo zahájení návratu.

Dokud máte balík otevřený, nebo v den jeho doručení se zapnutými oznámeními, kontroluje ho Peek až každých 10 minut, případně každé 2 minuty od 6:00 indického času v den, kdy Ekart naskenuje balík na doručení, dokud vlastní sledování Ekartu odpovídá (přes samotné sledovací služby každou hodinu, každé 3 hodiny po dni bez změny a v ten den až každých 15 minut, dokud ho máte otevřený nebo jsou zapnutá oznámení); jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Po dvou dnech bez zpráv (12 hodinách, dokud balík stále zobrazuje "Label created" nebo "Received by carrier") kontroluje každou hodinu, a každých 6 hodin po sedmi dnech bez zpráv u "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Upozornění: "Every scan", "Important steps" nebo "Delivery only". Peek nemůže za vás kontaktovat Ekart ani obchod.

## Otázky ke sledování Ekart

### Jak mohu sledovat svůj balík Ekart Logistics?

Vložte 14znakové sledovací ID z e-mailu nebo SMS o odeslání z obchodu do pole výše v Peeku, nebo ho zadejte na ekartlogistics.in (případně vložte odkaz `ekartlogistics.com/shipmenttrack/…` přímo do Peeku). Použijte sledovací ID, nikoli číslo objednávky obchodu.

### Jak vypadá sledovací ID Ekart?

Sledovací ID Ekart má 14 znaků: tři písmena, poté `C`, `P` nebo `R`, poté deset číslic — například `FMPP4829105736` (vymyšlené). Peek rozpozná 17 běžných předpon (včetně `FMP`, `DEL`, `MYN`, `MYS`, `SHO` a `SRT`) automaticky a u ostatních čtyřpísmenných předpon kontroluje sledování Ekartu.

### Co znamená InscannedAtDH ve sledování Ekart?

`InscannedAtDH` (a `PrimaryDHInscan`) znamená, že byl balík naskenován na doručovacím uzlu (DH) Ekartu. Na cestě k vám je to místní uzel před stavem `Out For Delivery`; po skenu RTO je to uzel prodejce.

### Co znamenají undelivered_attempted a RTO ve sledování Ekart?

`undelivered_attempted` nebo `Unsuccessful` znamená, že rozvoz skončil bez doručení (datum za `Rescheduled to:` ukazuje další pokus). `ShipmentRtoConfirmed` nebo `Marked RTO: ORDER_REJECT` zahajuje Return to Origin (RTO): balík se vrací prodejci a pozdější sken `Delivered` znamená, že ho prodejce přijal zpět.

### Jaké je číslo zákaznické podpory Ekart pro ztracený nebo opožděný balík?

Web Ekartu nezveřejňuje telefonní číslo ani e-mail zákaznické podpory pro příjemce (jeho FAQ řeší tikety na portálu pro prodejce s odpovědí do 24 hodin). Kvůli zpožděním, vrácení peněz při RTO nebo náhradě kontaktujte obchod nebo tržiště, kde jste objednali.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – tři opakované pokusy o doručení, přeplánování před RTO, podpora pro prodejce přes tiket na portálu, odpověď do 24 hodin
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – názvy, tvary sledovacích ID a jak je Peek rozpoznává, sledovací odkazy, sledování Ekartu, znění a kódy skenů s fázemi, RTO, očekávané datum doručení
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – sledovací odkazy Shiprocket
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary PB pro Parcelforce a HRBC pro AliExpress, dopravci dotazovaní při rozpoznávání, předání
:::
