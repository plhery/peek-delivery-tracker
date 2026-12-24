---
title: GOFO Canada sledování: čísla GFCA, stavy a zpoždění
description: Sledujte balík GOFO v Kanadě: jak vypadá číslo GFCA, co znamenají stavy GOFO v Peeku a co dělat při zpoždění, zmeškaném doručení či ztrátě balíku.
slug: gofo-canada-sledovani-zasilek
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada je kanadská síť společnosti GOFO, balíkového dopravce se sítěmi v několika zemích, a běží na stejném sledovacím systému jako GOFO ve Spojených státech. GOFO uvádí, že jeho kanadská síť funguje v Torontu a Vancouveru a další pokrytí je na cestě. Jeho čísla začínají `GFCA`: sledujte je na kanadské sledovací stránce GOFO na gofo.com, nebo číslo vložte do pole výše. Ještě číslo nemáte? Viz [jak najít sledovací číslo](guide:find-tracking-number).

## Sledovací číslo GOFO Canada: jak vypadá

Peek přiřadí číslo ke GOFO Canada, když má tento tvar, velkými nebo malými písmeny, s mezerami nebo bez nich:

| Tvar (vymyšlený) | Co to je |
| --- | --- |
| `GFCA48291736405829` | GFCA a 14 číslic, číslo přepravního listu GOFO Canada. Písmeno O zadané hned za GFCA čte Peek jako nulu |

GOFO dává každému balíku také sledovací číslo, které buď opakuje přepravní list `GFCA`, nebo je vlastní referencí obchodu. Peek sleduje pouze přepravní list `GFCA`, takže vložte právě toto číslo.

**Podobná čísla.** Ostatní sítě GOFO mají vlastní tvary. `GFUS` a 14 číslic, `GF` a 13, `CR` a 12 nebo `MGP` a 13 patří [GOFO Express](carrier:gofo) v USA; čísla `GFFR` a `CIFR` patří [GOFO France](carrier:gofo-fr); čísla `GFIT` a `CIIT` patří [GOFO Italy](carrier:gofo-it); čísla `GFNL` a `GFES` patří nizozemské a španělské síti GOFO. Žádné z nich není číslo GOFO Canada. Více o rozlišování tvarů: [formáty sledovacích čísel](guide:tracking-number-formats).

## Vysvětlení stavů sledování GOFO Canada

GOFO Canada používá kódy skenů GOFO US a Peek je čte podle stejného mapování. Kanadský balík obvykle projde těmito skeny v pořadí:

| Sken GOFO | Krok v Peeku | Co to znamená pro vás |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Obchod vytvořil štítek. GOFO balík ještě nemá. |
| `Arrived at GOFO Regional Hub` | In transit | Dorazil do jednoho z regionálních uzlů GOFO. |
| `Loaded on Vehicle` | In transit | Naložen pro přepravu mezi středisky GOFO, na cestě na doručovací stanici. |
| `Arrived at GOFO Delivery Station` | In transit | Na stanici GOFO, která jej doručuje. GOFO uvádí, že doručení obvykle následuje do 1–2 kalendářních dnů. |
| `Out for Delivery` | Out for delivery | U řidiče. |
| `Delivered` | Delivered | Doručeno. |

Protože jsou kódy společné, řádek známý z amerických balíků GOFO se zobrazí stejně, pokud se objeví u kanadského. `Delivery Exception, Business Closed` je neúspěšný pokus zobrazený jako „Delivery attempted“; důvod za čárkou se liší. `Label Cancelled` znamená, že štítek byl po vytvoření zrušen a pod tímto číslem žádný balík nedorazí; Peek to zobrazí jako „Needs attention“.

GOFO k některým řádkům skenů přidává telefon a e-mail své podpory; Peek tento řádek vynechává, stejně jako vlastní sledovací stránka GOFO. Sken doručení se zobrazuje tak, jak ho GOFO píše: `Delivered` včetně všeho, co GOFO přidává za čárkou.

## Balík GOFO Canada má zpoždění, nezastihl vás nebo se ztratil

**Nehýbe se.** Pokud se zobrazuje jen `Shipping Label Created`, GOFO balík ještě nemá: obchod jej teprve musí předat a od následujícího dne Peek píše „The sender hasn’t handed it to GOFO Canada yet.“ Peek se GOFO dál dotazuje a pokud uplynou čtyři dny bez nového skenu poté, co GOFO balík má, ještě před rozvozem, stránka balíku v Peeku na to upozorní. Více o tom, [když se sledování neaktualizuje](guide:tracking-not-updating).

**Nezastižené doručení.** Neúspěšný pokus se zobrazuje jako „Delivery attempted“ s důvodem GOFO v řádku skenu. GOFO uvádí, že balík, který byl v rozvozu, obvykle dostane nový pokus do 24 hodin; při potížích s adresou, jako je chybějící číslo bytu, se může vrátit do místního skladu, než se adresa ověří. Co se stane dál, záleží na GOFO a obchodě: co zkontrolovat najdete v [nezastiženém doručení](guide:missed-delivery). Pokud vás SMS žádá o platbu za opakované doručení balíku GOFO, přečtěte si před jakýmkoli kliknutím [podvodné SMS o doručení](guide:delivery-scam-texts).

**Doručeno, ale nedorazilo.** Peek ukazuje, kdy GOFO naskenovalo balík jako doručený, i s podrobnostmi, které GOFO přidává k řádku doručení, ale ne fotku doručení od GOFO. Vlastní sledovací stránka GOFO na gofo.com/ca/track zobrazuje doklad o doručení, ve většině případů fotku místa, kde byl balík zanechán; vyžaduje jméno příjemce uvedené v objednávce. Nejprve se rozhlédněte kolem domova: u schránky nebo u společných schránek a zeptejte se souseda, spolubydlících nebo recepce či ostrahy budovy. Pokud stále chybí, nahlaste to GOFO (viz kontakty níže), pokud možno s fotkou vnější strany vašeho domu nebo budovy, a kontaktujte obchod s číslem objednávky a číslem `GFCA`. Viz [doručeno, ale nedorazilo](guide:delivered-not-received).

**Zpožděno nebo ztraceno.** Zeptejte se obchodu, který balík odeslal: má vaši objednávku i přepravní údaje a GOFO uvádí, že odesílatel může za vás podat dotaz u GOFO. Na co se ptát najdete v [ztracených balících](guide:lost-parcel). Pokud se balík vrací do obchodu, viz [vráceno odesílateli](guide:returned-to-sender): GOFO uvádí, že vrácený balík nelze zadržet, takže požádejte obchod o náhradu nebo nové odeslání.

Objednávali jste z Temu nebo Sheinu? Viz [objednávky Temu](guide:temu-orders) a [objednávky Shein](guide:shein-orders). O dovozních poplatcích viz [clo](guide:customs).

## Zákaznická podpora GOFO Canada

U opožděné, chybějící nebo poškozené objednávky začněte u obchodu, který ji poslal, a mějte po ruce číslo `GFCA` a číslo objednávky. Vlastní kanadské stránky GOFO jsou na gofo.com.

Pro potíže s doručením nebo dotazy ke sledování uvádí GOFO na své [kanadské stránce zákaznické podpory](https://www.gofo.com/ca/customer-service) tyto kanály:

- **E-mail:** tracking@mail.gofo.com pro sledování a complaints@mail.gofo.com pro stížnosti; v odpovědích na dotazy GOFO uvádí i cs@mail.gofo.com
- **Telefon (linka pro příjemce):** +1 (949) 688-6032, pondělí až pátek 9:00 až 21:00, sobota a neděle 11:00 až 19:00 (GOFO neuvádí časové pásmo).
- **WhatsApp:** +1 (787) 469-5811, pondělí až pátek 9:00 až 21:00, sobota a neděle 11:00 až 20:00 východního času.
- **Online:** formulář pro dotazy, který vyžaduje číslo přepravního listu, a chat, obojí na téže stránce.

## Sledujte balík GOFO Canada s Peekem

[Peek](/) rozpozná číslo GOFO Canada podle jeho tvaru: `GFCA` a 14 číslic, velkými nebo malými písmeny, s mezerami nebo bez nich. Funguje i sledovací odkaz GOFO Canada z gofo.com obsahující `searchID=` a číslo. Peek sleduje pouze přepravní list `GFCA`, ne referenci obchodu.

Peek čte vlastní sledování GOFO Canada: stav, každý sken s časem a městem i provincií, které GOFO uvádí, tato místa na mapě, čas doručení a cílovou zemi. Skeny se zobrazují tak, jak je GOFO píše, bez řádku podpory. Peek zobrazuje očekávané datum doručení od GOFO, dokud balík není v rozvozu, doručený, vrácený nebo na výdejním místě, a vynechává fotky doručení, souřadnice a hmotnost.

Když máte balík v Peeku otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek kontroluje až každých 30 minut, i když je balík v rozvozu (jen přes sledovací služby každou hodinu a každé 3 hodiny po klidném dni, dokud balík nejde do rozvozu). Jinak kontroluje každou hodinu. Po neúspěšné kontrole čeká hodinu a ruční obnovení čeká stejně dlouho. Po 12 hodinách pouze se stavem „Label created“ nebo „Received by carrier“, nebo po dvou dnech bez zpráv, kontroluje každou hodinu, a každých 6 hodin po sedmi dnech u „Label created“. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu.

Když je nejnovější sken čtyři dny starý a balík je stále ve stavu „Label created“, „Received by carrier“ nebo „In transit“, Peek jej označí dnem tohoto skenu, například „No tracking update since Mon 12 Oct“. Stránka balíku pak uvádí „Parcels often go quiet on long flights, at customs or over a weekend.“ s odkazem „Get help from GOFO Canada“ na kanadskou stránku zákaznické podpory GOFO. Po třech týdnech bez nového skenu píše „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Balík ukazující pouze `Shipping Label Created` nedostane ani jednu z těchto poznámek: Peek uvádí „The sender hasn’t handed it to GOFO Canada yet.“

Peek vás může upozorňovat na „Every scan“, „Important steps“ nebo „Delivery only“. Nemůže za vás objednat nové doručení ani kontaktovat GOFO či obchod.

## Otázky ke sledování GOFO Canada

### Je GOFO Canada seriózní?

Corporations Canada uvádí GOFO EXPRESS CANADA INC. jako aktivní federální společnost číslo 1807362-7 se sídlem v Mississauze v Ontariu. Pod Canada Business Corporations Act přešla v červenci 2026 pokračováním z Ontaria. GOFO má také sítě v USA, Francii, Itálii, Nizozemsku a Španělsku, které Peek sleduje samostatně.

### Co znamená „Loaded on Vehicle“?

GOFO naložilo balík na přepravu mezi dvěma svými středisky, než dorazí na doručovací stanici, která vám jej přiveze. Další sken bývá obvykle `Arrived at GOFO Delivery Station` a poté `Out for Delivery`.

### Proč moje sledovací číslo GOFO nefunguje?

Nejprve zkontrolujte jeho tvar: číslo GOFO Canada je `GFCA` a 14 číslic. Číslo `GFUS`, `GFFR` nebo `GFIT` patří americké, francouzské nebo italské síti GOFO, kterou Peek sleduje pod jejím vlastním názvem. Pokud číslo `GFCA` stále nic nenachází, porovnejte jej s e-mailem obchodu o odeslání a pak se zeptejte obchodu.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktivní federální společnost 1807362-7, pokračující z Ontaria podle CBCA dne 2026-07-08, sídlo v Mississauze
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – tvar čísla, odkazy, znění skenů a kroky sdílené s GOFO US, řádek podpory, co Peek uchovává a vynechává, čísla MGP u GOFO US, odkaz podpory GOFO Canada
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-mail, linka a hodiny pro příjemce, WhatsApp, formulář a chat; doklad o doručení, kde hledat, nový pokus do 24 hodin, 1–2 dny z doručovací stanice, zpoždění a ztráty přes odesílatele, vrácené balíky nelze zadržet
- [GOFO Canada](https://www.gofo.com/ca) – funguje v Torontu a Vancouveru, další pokrytí je na cestě
:::
