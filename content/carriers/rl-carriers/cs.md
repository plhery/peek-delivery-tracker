---
title: R+L Carriers sledování: PRO čísla, stavy a reklamace
description: Sledujte nákladní zásilku R+L Carriers podle PRO čísla: formát a kontrolní číslice, Shipment Delayed a Not Found, 800-543-5589 a reklamace.
slug: rl-carriers-sledovani-zasilek
published: 2026-12-04
updated: 2026-12-04
---

Sledujte nákladní zásilku R+L Carriers (R&L Carriers) v USA pomocí jejího PRO čísla: devět číslic nebo dvě písmena a sedm číslic končících kontrolní číslicí (někdy zapsané s pomlčkou nebo úvodním `I`). Vložte PRO do pole výše nebo zadejte až 25 PRO čísel či ID požadavků na vyzvednutí na stránce sledování zásilek na rlcarriers.com. Pokud má náklad zpoždění, chybí nebo je poškozen, začněte u obchodu nebo odesílatele, který přepravu objednal, nebo zavolejte R+L Carriers na 800-543-5589.

## Sledovací číslo R+L Carriers: PRO číslo

Vyhledávač R+L dohledává náklad podle jeho PRO čísla. Peek pro něj zná tyto tvary. S vymyšlenými číslicemi:

| Číslo (vymyšlené) | Co to je |
| --- | --- |
| `48291057-3` | Devět číslic, poslední je kontrolní číslice, zde zapsaná za pomlčkou. |
| `482910573` | Totéž PRO bez pomlčky. |
| `RL482910-5` | Dvě písmena a sedm číslic, poslední je kontrolní číslice. Lze jej napsat i bez pomlčky. |
| `I482910573` | PRO tak, jak jej zapisuje vyhledávač R+L, s `I` na začátku. `I` není součástí čísla: Peek přijímá PRO s ním i bez něj. |

Vyhledávač R+L kontroluje poslední číslici, takže překlep v číslici lze zachytit (viz níže). Peek odstraní mezery a pomlčky dříve, než se zeptá R+L. Jeho katalog zná R+L Carriers také jako R&L Carriers, R and L Carriers a RL Carriers.

**Kde ho najít.** V e-mailu obchodu o odeslání nebo na stránce vaší objednávky; u nákladu mezi firmami se zeptejte firmy, která jej odeslala. Viz [jak najít sledovací číslo](guide:find-tracking-number).

**Další dopravci se stejným tvarem.** Samotných devět číslic odpovídá také dopravcům [TNT](carrier:tnt), TForce Freight a XPO, a `I` následované devíti číslicemi odpovídá [Australia Post](carrier:australia-post). Pokud váš e-mail uvádí některého z nich, sledujte tam. Více ve [formátech sledovacích čísel](guide:tracking-number-formats).

## Co znamenají stavy sledování R+L Carriers

Vyhledávač R+L shrnuje zásilku nad její historií a poté uvádí každý řádek s datem a časem. Terminály uvádí podle města a státu. Jeho řádky nenesou žádný kód: Peek čte jejich znění. V pořadí, v jakém se s nimi zásilka setkává, přičemž tečky zastupují město a stát nebo terminál:

| R+L uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Picked Up in …` | R+L vyzvedlo náklad u odesílatele, ve městě odesílatele. Peek zobrazí celé znění, ale město nepřebírá jako místo řádku. | „Received by carrier“ |
| `Arrived at origin terminal` | Dorazilo na terminál R+L na straně odesílatele. | „In transit“ |
| `Departed … in route to …` | Odjelo z jednoho terminálu do dalšího nebo do cílového terminálu. | „In transit“ |
| `Arrived at …` | Dorazilo na terminál na cestě, označený podle svého města. | „In transit“ |
| `Arrived at destination terminal` | Je na terminálu na vaší straně, poslední zastávce před doručením. | „In transit“ |
| `Shipment Delayed` | Něco jej zdrželo. Shrnutí R+L pak zásilku označí jako zpožděnou a ponechá očekávaný den doručení. | „In transit“ |
| `Delivered` | Doručeno. | „Delivered“ |

**Shrnutí.** Nad řádky vyhledávač R+L označuje zásilku jako na cestě, zpožděnou nebo doručenou. Když je toto shrnutí dál než řádky, řídí se Peek shrnutím: zásilka shrnutá jako doručená zobrazí „Delivered“, i když nejnovější řádek to neříká. Když má vyhledávač shrnutí, ale zatím žádné řádky, zobrazí Peek pouze stav.

Kód Peeku nezná žádné znění R+L pro rozvoz, nezastižené doručení, problém nebo vrácení. Ostatní řádky se řídí pravidly, která Peek používá pro každého dopravce. Řádek, který žádné z nich nepřečte, se stále zobrazuje tak, jak je napsán, a počítá se jako zpráva, že se náklad pohybuje („In transit“); po doručení nic nemění. Více ve [vysvětlení stavů sledování](guide:tracking-statuses).

## Jak R+L Carriers doručuje

Dokud se náklad pohybuje, udává vyhledávač R+L očekávaný den doručení a Peek jej zobrazuje, dokud není zásilka doručena. Vyhledávač R+L neuvádí pro doručení žádného jiného dopravce a kód Peeku zásilku nikomu nepředává.

Tato stránka neuvádí doručovací časy, domlouvání doručení, pokusy ani pravidla pro vyzvednutí nákladu na terminálu. Zeptejte se obchodu nebo firmy, která přepravu objednala, jak a kdy dorazí k vašim dveřím: objednávku u R+L drží oni.

## Zásilka R+L Carriers nenalezena, zpožděná, poškozená nebo ztracená

**Nenalezeno.** Pro PRO, které nezná, odpoví vyhledávač R+L `No records found for Number:` a za ním PRO s `I` na začátku. Peek pak u PRO vedeného pod R+L Carriers zobrazí „Waiting for R+L Carriers“ a zeptá se znovu později. Zkontrolujte každou číslici proti e-mailu z obchodu. Pokud je číslo správné, zeptejte se odesílatele, zda R+L náklad vyzvedlo.

**Jedna číslice je špatně.** Pro PRO, u něhož nesouhlasí kontrolní číslice, odpoví vyhledávač R+L číslem PRO a za ním `Pro number failed check digit validation.` Peek pak zobrazí „Check the tracking number“. Porovnejte číslo číslici po číslici s e-mailem obchodu nebo přepravními doklady.

**Zpožděno nebo se neaktualizuje.** Po `Shipment Delayed` drží Peek zásilku ve stavu „In transit“ s očekávaným dnem od R+L. Po čtyřech dnech bez nového řádku dostane zásilka ve stavu „Received by carrier“ nebo „In transit“ označení se dnem svého posledního řádku („No tracking update since Mon 12 Oct“). Zeptejte se obchodu nebo odesílatele. Viz [sledování, které se neaktualizuje](guide:tracking-not-updating).

**Poškozeno, neúplné nebo ztraceno.** Řekněte to nejprve obchodu nebo odesílateli: oni přepravu objednali. Pro náklad přepravovaný autodopravcem mezi státy USA stanoví federální zákon tato pravidla:

- Dopravce odpovídá za skutečnou ztrátu nebo poškození nákladu osobě, kterou stvrzenka nebo nákladní list (bill of lading) opravňuje k náhradě. Jeho odpovědnost může být omezena na hodnotu, kterou odesílatel deklaroval nebo písemně dohodl s dopravcem.
- Dopravce nesmí poskytnout méně než 9 měsíců na podání reklamace ani méně než 2 roky na podání žaloby, počítáno ode dne, kdy písemně zamítne jakoukoli část reklamace. Skutečnou lhůtu určuje nákladní list nebo smlouva.
- Reklamace je písemná žádost podaná dopravci v těchto lhůtách, která identifikuje zásilku, činí dopravce odpovědným a požaduje určitou nebo určitelnou peněžní částku. Poznámka o poškození nebo manku na dodacím listu se sama o sobě jako reklamace nepočítá.
- Když je dopravce potřebuje, přikládá se k reklamaci nákladní list, doklad o přepravném a faktura. U celého kusu nebo zásilky, která nikdy nedorazila, dostane dopravce, pokud nemůže ztrátu potvrdit jinak, ověřené písemné prohlášení příjemce (consignee), že náklad nedorazil z žádného jiného zdroje.
- Dopravce písemně potvrdí reklamaci do 30 dnů. Do 120 dnů zaplatí, zamítne nebo předloží pevnou písemnou nabídku; pokud nemůže, napíše o stavu reklamace tehdy a poté každých 60 dnů.

Pokud sledování říká `Delivered` a nic nepřišlo, viz [doručeno, ale nedorazilo](guide:delivered-not-received). Více v [poškozených balících](guide:damaged-parcel) a [ztracených balících](guide:lost-parcel).

## Zákaznická podpora a kontakt R+L Carriers

Jak bylo přečteno na webu R+L Carriers dne 17. listopadu 2026:

- **Telefon:** 800-543-5589, číslo, které R+L uvádí v horní části svých stránek.
- **R+L Cares:** formulář na webu R+L pro nevyřešený problém, dotaz nebo zpětnou vazbu; R+L uvádí, že jde přímo k nejvyššímu vedení.
- **Reklamace:** web R+L odkazuje na Cargo Claims, své pokyny pro podání nákladní reklamace.

R+L přepravuje náklad pro toho, kdo jej objednal, proto se zeptejte nejprve jich: obchodu u online objednávky, odesílající firmy u nákladu mezi firmami. Drží objednávku a mohou věc řešit s R+L.

## Sledujte zásilku R+L Carriers s Peekem

Tvar devítimístného PRO Peeku neřekne, že patří R+L: devět číslic sedí i jiným dopravcům. Přesto jej vložte: Peek sleduje více než 4 500 dopravců. Pro dvě písmena a sedm číslic se Peek zeptá R+L ihned a zobrazí „R+L Carriers has this parcel.“, když R+L PRO zná. Pro devět číslic napsaných s pomlčkou před kontrolní číslicí zařadí Peek R+L mezi vhodné dopravce a zeptá se ho spolu s TNT, TForce Freight a XPO. Peek při přidání čísla pomlčku odstraní a pro devět číslic bez pomlčky se ptá TNT, TForce Freight a XPO, když číslo projde jejich kontrolou, ale ne R+L: stiskněte „Change“ a vyhledejte R+L Carriers podle názvu. U zásilky, kterou jste již přidali, použijte „Change carrier“. Pokud pak sledovací služba ukáže pohyb nákladu a uvede R+L Carriers, zařadí Peek zásilku pod R+L a při dalších kontrolách se ptá vyhledávače R+L.

S `I` na začátku číslo sedí k R+L Carriers a Australia Post: Peek se zeptá R+L, ne Australia Post, a zařadí zásilku pod R+L, když R+L PRO zná. Funguje i odkaz na stránku sledování zásilek R+L s PRO v něm (`pro=`): Peek ihned určí R+L („Detected carrier“).

Peek se ptá vyhledávače R+L jen podle PRO: bez účtu nebo PSČ. Ukazuje stav, každý řádek (s městem a státem terminálu, když je řádek uvádí), očekávaný den doručení a hmotnost ve vašich jednotkách (R+L udává libry). Ukazuje vám jméno příjemce a, dokud je zásilka na cestě, město příjemce na mapě (sdílený odkaz vynechává obojí). Vynechává počet kusů, reference, odesílatele, zbytek adresy příjemce, číslo nákladního listu a dokumenty. Vyhledávač R+L nedává Peeku žádný doklad o doručení. „Open the R+L Carriers website“ na stránce zásilky otevře PRO ve vyhledávači R+L.

Když vyhledávač R+L není dostupný nebo nemůže zásilku přečíst, ptá se Peek [sledovacích služeb](guide:universal-tracker) a zobrazuje jejich historii jejich vlastními slovy.

Řádky R+L mají datum a čas, ale žádné časové pásmo. Peek čte každý podle hodin města terminálu, jinak státu terminálu (hlavního, pokud má stát více než jedno), jinak řádku před nebo po něm, jinak podle východního času (Eastern time), a zobrazuje každý čas v časovém pásmu vašeho zařízení.

Peek kontroluje až každých 10 minut, dokud máte zásilku otevřenou nebo v den jejího doručení se zapnutými oznámeními, dokud odpovídá vlastní sledování R+L (pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den doručení); jinak, a jakmile zásilka dva dny neměla žádný nový řádek (12 hodin, dokud stále ukazuje „Label created“ nebo „Received by carrier“), kontroluje každou hodinu, a každých 6 hodin po sedmi dnech bez zpráv u „Label created“. Když má zásilka vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz zásilky, Peek ji kontroluje každých 6 hodin, i když je zásilka v rozvozu. Může vás upozorňovat na „Every scan“, „Important steps“ nebo „Delivery only“. Peek za vás nemůže kontaktovat R+L, obchod ani odesílatele, objednat doručení ani podat reklamaci.

## Otázky ke sledování R+L Carriers

### Co je PRO číslo R+L Carriers a kde ho najdu?

PRO číslo je sledovací číslo nákladu R+L Carriers: devět číslic nebo dvě písmena a sedm číslic, kde poslední číslice je kontrolní číslice (někdy zobrazená za pomlčkou nebo s úvodním `I` ve vyhledávači R+L). Získáte jej z e-mailu obchodu o odeslání nebo od firmy, která přepravu objednala.

### Proč R+L Carriers hlásí „No records found for Number“ nebo chybu kontrolní číslice?

`Pro number failed check digit validation.` znamená, že alespoň jedna číslice byla opsána špatně: porovnejte každou číslici s e-mailem o odeslání. `No records found for Number:` znamená, že vyhledávač R+L zatím nemá žádný záznam — ověřte, že e-mail uvádí R+L Carriers, a zeptejte se odesílatele, zda R+L náklad vyzvedlo.

### Co znamená „Shipment Delayed“ ve sledování R+L Carriers?

Něco náklad cestou zdrželo a řádek neuvádí důvod. Shrnutí R+L označuje zásilku jako zpožděnou při zachování očekávaného dne doručení a Peek ji ponechává ve stavu „In transit“ — požádejte obchod nebo odesílatele o aktuální stav.

### Jaké je telefonní číslo zákaznické podpory R+L Carriers?

Zavolejte 800-543-5589 (uvedeno v horní části webu R+L Carriers), nebo odešlete formulář R+L Cares na rlcarriers.com u nevyřešených potíží. U online objednávky nejprve kontaktujte obchod nebo odesílatele, protože přepravu objednali oni.

### Jak dlouho mám na podání nákladní reklamace u R+L Carriers?

Pro mezistátní náklad v USA federální zákon (49 U.S.C. 14706 a 49 CFR Part 370) nedovoluje dopravci dát méně než 9 měsíců na podání písemné reklamace ani méně než 2 roky na žalobu poté, co jakoukoli její část písemně zamítne, a skutečný limit určuje nákladní list nebo smlouva; dopravci musí reklamaci potvrdit do 30 dnů a vyřídit či aktualizovat do 120 dnů. Začněte u toho, kdo přepravu objednal, a podívejte se na stránku Cargo Claims společnosti R+L.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – názvy, tvary PRO a `I` na začátku, sledovací odkazy, znění vyhledávače a jejich fáze, shrnutí, odpovědi nenalezeno a kontrolní číslice, očekávaný den doručení, hmotnost, časová pásma, co Peek vynechává
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – dopravci sdílející tvary, žádné předání, sledovací služby jako záloha
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO číslo nebo ID požadavku na vyzvednutí, až 25 čísel, další reference s MyRLC (čteno 17. listopadu 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – formulář pro potíže, dotazy a zpětnou vazbu, posílaný nejvyššímu vedení R+L; 800-543-5589 v horní části stránky; odkaz Cargo Claims na pokyny k podání nákladní reklamace (čteno 17. listopadu 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – odpovědnost vůči osobě oprávněné podle nákladního listu, omezená hodnota, 9 měsíců na reklamaci a 2 roky na žalobu
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – co reklamace obsahuje, poznámky na dodacích listech, podpůrné doklady, 30, 120 a 60 dnů
:::
