---
title: Meiteshun sledování: čísla AMTS, skeny a kontakty
description: Sledujte balík Meiteshun Logistics (MTSCN / 美特顺) ze Šen-čenu: čísla AMTS…FS, předem zapsané kroky, místní doručení a na koho se obrátit.
slug: meiteshun-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) je přeshraniční speditér v čínském Šen-čenu, jehož nákladní listy mají tvar `AMTS`, devět číslic a `FS`. Vložte své číslo `AMTS…FS` do pole výše, abyste mohli sledovat objednávku a odfiltrovat předem zapsané kroky: sledování Meiteshun zapisuje celou časovou osu balíku — včetně `Delivered` — už při vytvoření objednávky, takže řádek `Delivered` na jeho stránce sám o sobě nedokazuje, že váš balík dorazil.

## Sledovací číslo Meiteshun: jak vypadá

Nákladní listy Meiteshun mají tvar AMTS, devět číslic a FS. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `AMTS000000017FS` | AMTS, devět číslic a FS: nákladní list Meiteshun. |
| `AMTS00000001FS` | Jen osm číslic: neodpovídá formátu Meiteshun. Zkontrolujte, zda nechybí číslice. |
| `RR482910576CN` | Dvě písmena, devět číslic a CN: číslo [China Post](carrier:china-post), nikoli Meiteshun. |

Na malých písmenech a mezerách při vložení do Peeku nezáleží.

**Kde ho najít.** Prodejce balík u Meiteshun objedná a číslo vám předá. Pokud ho nemůžete najít, podívejte se na [jak najít své sledovací číslo](guide:find-tracking-number).

**Reference z obchodu.** Sledování Meiteshun najde objednávku také podle vlastní reference prodejce, zadané přesně tak, jak byla uvedena včetně pomlček, a poté ukáže číslo AMTS.

**Odkaz s čísly místo názvu.** Sledování Meiteshun běží na samotné číselné adrese serveru přes prosté HTTP, nikoli na webové doméně. Odkaz na něj má tuto číselnou adresu tam, kde bývá název webu, a obsahuje `trackIndex.htm`, `documentCode=` a vaše číslo nebo referenci: můžete ho do Peeku vložit tak, jak je.

## Vysvětlení stavů sledování Meiteshun

Každá objednávka Meiteshun postupuje podle stejného scénáře a většina jejích kroků je zapsána předem (viz níže). Formulace v pořadí, v jakém scénář běží, spolu s tím, co Peek ukazuje, když je každá z nich nejnovější:

| Meiteshun říká | Co to znamená pro vás | Peek ukazuje |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | První krok: převzetí Meiteshun v Šen-čenu. | „Received by carrier“ |
| `item inbound in sorting center` | V třídicím centru s místem `ShenZhen`. | „In transit“ |
| `item outbound in sorting center` | Opouští toto třídicí centrum. | „In transit“ |
| `Arriving at the terminal` | Na letištním terminálu s místem `Hong Kong`. | „In transit“ |
| `Leaving the terminal, the airline will take off` | Let odlétá z Hongkongu. | „In transit“ |
| `Arriving at the destination country` | Přistálo ve vaší zemi, uvedené dvoupísmenným kódem (`US` pro Spojené státy). | „In transit“ |
| `Customs clearanceisin progress` | Dovozní celní řízení ve vaší zemi. Chybějící mezery pocházejí od Meiteshun. | „At customs“ |
| `Customs clearance completed` | Přes celnici a znovu na cestě. | „In transit“ |
| `Arriving at the mail processing center` | Ve zpracovatelském centru ve vaší zemi. | „In transit“ |
| `Arrive at the sorting and distribution center` | V třídicím centru poblíž vás s vaším městem nebo regionem. | „In transit“ |
| `package is on the way` | Krok před doručením. Neznamená, že je balík na rozvozu. | „In transit“ |
| `Delivered` | Poslední krok scénáře (viz níže). | „Delivered“, pokud Peek krok nezadrží (viz níže) |

U objednávky bez jakýchkoli kroků napíše platforma samotné `货物电子信息已经收到`: „elektronické informace o zboží byly přijaty“. Prodejce objednávku vytvořil, ale nikdo balík nenaskenoval; Peek řádek zobrazí v čínštině pod „Label created“.

Místo kroku stojí před čárkou na jeho začátku a kroky ve vaší zemi za text přidávají vaše město nebo region a PSČ. Každý čas se řídí pekingským časem, a to i u kroků ve vaší zemi: krok ve 21:00 na sledování Meiteshun je odpoledne v Londýně a ráno v New Yorku.

**Kroky zapsané předem.** Meiteshun provozuje své sledování na vlastním sledovacím systému platformy Hualei (华磊), kterou používají i další čínští speditéři jako [Pengyou](carrier:pengyou). U Meiteshun se všechny kroky objednávky zapíší už při jejím vytvoření, každý s plánovaným časem, od vyzvednutí až po `Delivered`. Jde o předpověď, nikoli skeny vašeho balíku: ukazují, kde měl balík k určitému datu být podle plánu. Sledovací služby, které přebírají záznam Meiteshun, zobrazují stejné kroky.

## Kdo doručuje balíky Meiteshun

Kroky Meiteshun ve vaší zemi neuvádějí společnost, která v ní doručuje. Název služby v záznamech je MTS全球小包, tedy globální malý balík MTS. Na sledovací stránce Meiteshun může číslo pod 渠道转单号 (předávací číslo) nebo pod 跟踪号码 (sledovací číslo), pokud to není vaše číslo AMTS, patřit doručující společnosti: přidejte si ho do Peeku jako samostatný balík.

Peek nenašel od Meiteshun žádné dodací lhůty ani pravidla pro pokusy o doručení, výdejní místa či dobu uložení. Zeptejte se prodejce, která společnost vaši objednávku doručuje, a požádejte o její číslo: rozhodující je sledování a pravidla této společnosti. Pokud po vás žádají dovozní poplatky, které v EU nyní zahrnují manipulační poplatek €2 za každý druh zboží bez ohledu na hodnotu balíku (platný od 1. listopadu 2026), podívejte se na [balíky zadržené na celnici](guide:customs).

## Balík Meiteshun nepřichází nebo sledování stojí

**„Delivered“, ale nic nepřišlo.** Tento krok může být předpovědí ze scénáře, nikoli skenem. Oznamte prodejci, že balík nedorazil, a požádejte o číslo doručující společnosti. Více v [doručeno, ale nedorazilo](guide:delivered-not-received).

**Každý krok včas, ale žádný balík.** Kroky byly zapsány při vytvoření objednávky, takže ukazují plán, ne skutečnou polohu balíku. Řiďte se odhadem doručení od obchodu a zeptejte se prodejce, jakmile uplyne.

**V Peeku zaseknuto v Šen-čenu.** Pokud Peek ukazuje jen první kroky v Šen-čenu, zatímco sledovací odkaz od prodejce ukazuje další, byly chybějící kroky zapsány předem nebo jsou datovány po kontrole Peeku (viz níže). Předem zapsaný krok se nikdy nepočítá jako sken: nemění stav ani očekávané datum a neposílá upozornění. Dokud není balík doručen nebo vrácen, otevírá Peek historii sledování textem „Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ a zadržené kroky vypisuje zašedle pod „Show them“, každý s „Predicted for“ a jeho dnem, dokud je ten den před námi, a s „Written in advance for“, když už minul. Je-li mezi nimi doručení, jehož čas nastal, a žádný sken neříká, že byl balík doručen nebo vrácen, přidá Peek pod stav „Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Podívejte se na sledovací stránku Meiteshun, zda neuvádí místní doručovací společnost a její číslo; pokud ne, zeptejte se prodejce. Více v [proč se sledování přestane aktualizovat](guide:tracking-not-updating) a [sledování balíku z Číny](guide:tracking-from-china).

**Nic nenalezeno.** U čísla, které nezná, zobrazí sledování Meiteshun toto číslo jako referenci a všechna ostatní pole ponechá prázdná. Peek bere takovou odpověď jako nenalezeno: zobrazí „Waiting for Meiteshun Logistics“ a po dvou dnech „Check the tracking number“. Zkontrolujte číslo s prodejcem.

**Ztracený, poškozený nebo vrácený balík.** Balík u Meiteshun objednal prodejce, takže požádejte o vrácení peněz nebo nový balík prodejce či tržiště. Viz [ztracené balíky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Kontaktní číslo a zákaznický servis Meiteshun

Se vším ohledně vaší objednávky se nejprve obraťte na prodejce, protože balík u Meiteshun objednal on. Pokud prodejce neodpovídá, obraťte se na tržiště. Nepomůže-li ani jeden z nich, stránka 17TRACK o Meiteshun uvádí e-mailovou adresu szmeiteshun@163.com, web mtswl.com.cn a kancelář v šen-čenském obvodu Longgang, ale žádné telefonní číslo (podle zjištění z 10. listopadu 2026): do zprávy uveďte své číslo AMTS a jméno prodejce.

## Sledování balíku Meiteshun v Peeku

[Peek](/) rozpozná číslo Meiteshun podle tvaru: AMTS, devět číslic a FS, který nepoužívá žádný jiný dopravce v jeho katalogu. Lze vložit i odkaz na sledování Meiteshun obsahující `documentCode=` a číslo nebo referenci prodejce. U 22znakové reference začínající na `N20` (datum, čas a sedm číslic) se Peek zeptá přímo Meiteshun a vybere ho, jakmile ji Meiteshun zná. Žádnou jinou referenci prodejce Peek podle tvaru nepozná: vložte ji i tak, protože Peek sleduje více než 5 500 dopravců, pak stiskněte „Change“ a vyberte Meiteshun Logistics (najde ho i zadání 美特顺 nebo MTSCN), případně použijte „Change carrier“ u balíku, který jste už přidali. Peek pak zobrazí i číslo AMTS objednávky. Peek však odstraňuje pomlčky, ať už zadané ručně nebo v odkazu, takže referenci s pomlčkami vyhledejte na vlastním sledování Meiteshun.

Peek čte vlastní sledování Meiteshun a ukazuje stav, každý sken s místem a cílovou zemi. Skeny se zobrazují tak, jak je Meiteshun píše: `Customs clearanceisin progress` se počítá jako celnice a `package is on the way` jako v přepravě, nikoli na rozvozu. Z kroků ve vaší zemi Peek ponechává vaše město a vynechává PSČ. Časy skenů se čtou v pekingském čase a zobrazují v časovém pásmu vašeho zařízení. Peek vynechává jména, adresu, hmotnost, poplatky, podpis i potvrzení o doručení, které může záznam Meiteshun obsahovat, a neukazuje žádné očekávané datum doručení, protože Meiteshun žádné neuvádí.

Peek zadrží každý krok zapsaný více než dvanáct hodin před časem, který nese, a každý krok datovaný po okamžiku kontroly v pekingském čase. Řídí se kroky, které si ponechá, nikoli souhrnným stavem záznamu. Když byl celý scénář objednávky zapsán při jejím vytvoření, Peek si ponechá pouze kroky datované před tímto okamžikem nebo nejvýše šest hodin po něm, takže tehdy zapsané `Delivered` zůstane zadržené. Když musí Peek číst stránku `trackIndex.htm`, protože dotaz do sledování nevrací pro číslo žádné kroky, zadrží tam každé `Delivered`: tato stránka neukazuje, kdy byl krok zapsán. Objednávka, jejíž všechny kroky jsou zadrženy, nemá zatím v Peeku žádnou historii sledování a ukazuje „Waiting for Meiteshun Logistics“ bez výzvy ke kontrole čísla: Peek bere předem zapsané kroky tak, že Meiteshun objednávku eviduje, stejně jako u zásilky uvedené bez skenu, a pokračuje v dotazech na sledování Meiteshun. Ať Peek zadrží některé kroky nebo všechny, dá stranou také kopie těchto kroků ze sledovacích služeb.

Peek sleduje balík na sledování Meiteshun. Záznamy Meiteshun nikdy neuvádějí dopravce doručujícího v zahraničí, takže Peek nepřebírá žádné předání: číslo doručujícího dopravce od prodejce přidejte jako samostatný balík.

Když máte balík otevřený nebo v den doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a až každé 2 minuty v den, kdy balík přejde na rozvoz (od 6:00 místního času nebo, pokud dopravce uvede časové okno, půl hodiny před jeho začátkem), dokud odpovídá vlastní sledování Meiteshun — i když žádný známý krok Meiteshun tento stav nedává. Jinak kontroluje každou hodinu. Přes sledovací služby kontroluje každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den doručení za stejné podmínky. Po dvou dnech bez novinek (nebo po 12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje každou hodinu, čehož objednávka se scénářem zapsaným při vytvoření brzy dosáhne, a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, jen důležité kroky nebo „Delivery only“ a nemůže za vás kontaktovat Meiteshun ani prodejce.

## Otázky ke sledování Meiteshun

### Co je Meiteshun Logistics (MTSCN / 美特顺)?

Jde o 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), zasílatelskou společnost v čínském Šen-čenu. Její nákladní listy mají tvar `AMTS`, devět číslic a `FS`, a v záznamech uvádí název služby MTS全球小包.

### Patří sledovací číslo AMTS…FS společnosti China Post?

Ne. `AMTS`, devět číslic a `FS` je formát Meiteshun (osm číslic znamená chybějící číslici). Mezinárodní čísla China Post tvoří dvě písmena, devět číslic a `CN`.

### Proč Meiteshun píše „Delivered“, když můj balík nedorazil?

Sledování Hualei společnosti Meiteshun zapíše celou plánovanou časovou osu — včetně doručení — už při vytvoření objednávky. Peek tyto předpovězené kroky zadrží, aby nespouštěly falešná upozornění; oznamte prodejci, že balík nepřišel, a vyžádejte si číslo místního dopravce.

### Kdo v mé zemi doručuje balíky Meiteshun (MTSCN)?

Kroky Meiteshun nikdy neuvádějí místní doručovací společnost. Zkontrolujte na sledovací stránce Meiteshun sloupce 渠道转单号 (předávací číslo) nebo 跟踪号码, zda tam není druhé sledovací číslo, nebo se zeptejte prodejce, kdo doručuje lokálně, a toto číslo přidejte do Peeku.

### Jak kontaktovat Meiteshun Logistics ohledně chybějícího balíku?

Začněte u prodejce (nebo tržiště), protože zásilku objednal prodejce. Pokud nikdo z nich neodpoví, 17TRACK uvádí szmeiteshun@163.com a web mtswl.com.cn (kancelář Šen-čen Longgang, bez telefonního čísla); uveďte své číslo `AMTS` a jméno prodejce.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – e-mailová adresa, web a kancelář v Šen-čenu uvedené pro Meiteshun, bez telefonu
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – unijní manipulační poplatek €2 od 1. listopadu 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za druh zboží prodaného na dálku bez ohledu na hodnotu, počítáno za řádek prohlášení (jeden za druh zboží) stejně jako clo €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – název společnosti, platforma Hualei, tvar čísla AMTS, sledování a jeho odkazy, vyhledávání podle reference, scénář a jeho formulace, místa a pekingský čas, předem zapsané kroky, odpověď pro neznámé číslo, čínský řádek platformy, název služby, žádná doručovací společnost v krocích, sloupce předávacího a sledovacího čísla na stránce sledování, co Peek ukazuje, zadržuje a vynechává
:::
