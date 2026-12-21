---
title: GOFO Express sledování: stavy, fotky a zákaznická podpora
description: Sledujte balík GOFO Express v USA: jak vypadá sledovací číslo, co znamenají stavy, zmeškané doručení, fotky z doručení a kontakt na podporu.
slug: gofo-express-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express je americký balíkový dopravce: vyzvedává balíky ze skladu odesílatele a přepravuje je přes své uzly na rozvozovou stanici obsluhující vaši oblast. Vložte číslo do pole výše a sledujte svůj balík; vlastní sledování má i web GOFO. Číslo pochází z obchodu, který vaši objednávku odeslal, obvykle v e-mailu o odeslání nebo na stránce objednávky. Nic tam není? Viz [jak najít sledovací číslo](guide:find-tracking-number).

## Sledovací číslo GOFO: jak vypadá

Americká čísla GOFO mají čtyři tvary. Ty, které Peek přiřazuje ke GOFO, s vymyšlenými číslicemi:

| Tvar (vymyšlený) | Co to je |
| --- | --- |
| `GFUS12345678901234` | GFUS následované 14 číslicemi: americké číslo nákladního listu GOFO. Písmeno O zadané hned za GFUS čte Peek jako nulu |
| `GF1234567890123` | GF následované 13 číslicemi: starší řada, kterou GOFO stále sleduje |
| `CR123456789012` | CR následované 12 číslicemi: další starší řada |
| `MGP1234567890123` | MGP následované 13 číslicemi: sledovací číslo, které některé balíky nesou vedle svého nákladního listu GFUS |

Některé balíky mají jak číslo nákladního listu GFUS, tak sledovací číslo CR nebo sledovací číslo MGP (MGP a 13 číslic), přičemž každé z nich najde stejný balík. U balíků z DHgate, které GOFO doručuje pro [DHLink](carrier:dhlink), je sledovacím číslem vlastní číslo DHLink, `FC` a 13 číslic, a sledování GOFO najde balík i podle něj.

**Podobná čísla.** GOFO provozuje sítě i v dalších zemích, každou s vlastními čísly: číslo `GFCA` se 14 číslicemi patří [GOFO Canada](carrier:gofo-ca), čísla `GFFR` a `CIFR` patří [GOFO France](carrier:gofo-fr), čísla `GFIT` a `CIIT` patří [GOFO Italy](carrier:gofo-it), čísla `GFES` a `CIES` patří GOFO Spain a čísla `GFNL` a `CINL` patří GOFO Netherlands. Peek je rozpozná ihned a sleduje je v síti příslušné země. Číslo `YT` patří [YunExpress](carrier:yunexpress), i když konečné doručení provádí GOFO: americké sledování GOFO přijímá totéž číslo a sledování YunExpress ukazuje i skeny GOFO.

## Vysvětlení stavů sledování GOFO

Skeny GOFO jsou v angličtině. Toto jsou stavy, se kterými se balík může setkat, zhruba v pořadí; ne každý balík projde všemi:

| Stav GOFO | Co to znamená pro vás | Peek ukazuje |
| --- | --- | --- |
| `Shipping Label Created` | Odesílatel vytvořil štítek. GOFO balík ještě nemá. | „Label created“ |
| `Pick Up Start` | GOFO vyrazilo vyzvednout balík u odesílatele; ještě ho nemá. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO ještě nedostalo balík ze skladu odesílatele. | „Label created“ |
| `Pick Up Success` | GOFO vyzvedlo balík u odesílatele. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | Dorazil do prvního uzlu GOFO. | „Received by carrier“ |
| `Arrived at Sorting Center` | Dorazil do třídicího centra před regionálním uzlem. | „In transit“ |
| `Arrived at GOFO Regional Hub` | Dorazil do uzlu na cestě k vám. | „In transit“ |
| `Processing at GOFO Facility` | Třídí se v provozovně GOFO. | „In transit“ |
| `Departed GOFO Regional Hub` | Opustil tento uzel. | „In transit“ |
| `Loaded on Vehicle` | Naloženo do vozidla pro další úsek. | „In transit“ |
| `In Transit to Next Facility` | Na cestě mezi provozovnami GOFO. | „In transit“ |
| `Arrived at GOFO Delivery Station` | Na místní stanici, která doručuje ve vaší oblasti. GOFO uvádí, že doručení obvykle následuje do 1–2 kalendářních dnů. | „In transit“ |
| `Departed GOFO Delivery Station` | Opustil stanici. | „In transit“ |
| `Out for Delivery` | Dnes na rozvozu s řidičem. | „Out for delivery“ |
| `Delivered` | Řidič balík doručil. | „Delivered“ |
| `Delivery Exception, Business Closed` | Řidič nemohl doručit, protože firma měla zavřeno. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adresa je chybná nebo neúplná, někdy zapsáno den po zmeškaném doručení: balík čeká, až někdo doplní chybějící údaje. | „Needs attention“ |
| `Label Cancelled` | Štítek byl zrušen: pod tímto číslem žádný balík nepřijde. | „Needs attention“ |

Sken o doručení u GOFO může přidat detail za čárkou a sledovací stránka zobrazuje také odhadované datum doručení.

## Doručení GOFO: fotografie a zmeškané doručení

**Fotografie z doručení.** Jakmile zadáte jméno příjemce použité v objednávce, sledovací stránka GOFO zobrazí doklad o doručení, ve většině případů i s fotkou místa, kde byl balík zanechán. Peek fotografie vynechává.

**Zmeškané doručení.** `Delivery Exception` znamená, že se řidič pokusil doručit, ale nepodařilo se mu to. Důvod následuje za čárkou a liší se; `Business Closed` je jedním z nich. Peek pak balík zobrazuje jako „Delivery attempted“ a cituje řádek GOFO pod „What GOFO Express says“. GOFO uvádí, že se obvykle pokusí znovu do 24 hodin. Problém s adresou, například chybějící číslo bytu — který sledování GOFO může ukázat jako `Incorrect/Insufficient Address…` (viz tabulka výše) — může poslat balík zpět na místní sklad: oznamte to obchodu, který ho odeslal. Balík si u GOFO sami vyzvednout nemůžete.

## Balík GOFO je zpožděný, nedoručený nebo neobjednaný

**Nehýbe se.** Pokud se zobrazuje jen `Shipping Label Created`, `Pick Up Start` nebo `Pickup Exception…`, GOFO balík ještě nemá: zeptejte se obchodu, zda byl odeslán. Po jednom dni v tomto stavu Peek hlásí, že odesílatel balík ještě nepředal. Pokud před výjezdem na rozvoz uplynou čtyři dny bez nového skenu, Peek zobrazí poznámku s odkazem „Get help from GOFO Express“ na stránku zákaznické podpory GOFO. Více o [sledování, které se neaktualizuje](guide:tracking-not-updating).

**Vaše práva při zpoždění objednávky.** Podle pravidla FTC (Mail, Internet, or Telephone Order Merchandise Rule) musí prodejce zboží odeslat v uvedené lhůtě, nebo do 30 dnů od objednávky, pokud žádnou neuvede. Při zpoždění odeslání vás prodejce musí informovat a dát vám na výběr mezi souhlasem se zpožděním a zrušením s vrácením plné částky. Pokud neodešle, dluží vám plné vrácení peněz, ne jen dárkovou kartu nebo kredit v obchodě. První krok podle FTC: kontaktujte prodejce.

**Doručeno, ale balík nepřišel.** Podívejte se na fotografii z doručení na sledovací stránce GOFO, prohlédněte okolí poštovní schránky a zeptejte se sousedů nebo recepce budovy. Pak to nahlaste GOFO, informujte obchod a podívejte se na [doručeno, ale nedorazilo](guide:delivered-not-received). Pokud jste objednávku nikdy nedostali a firma platbu nevrátí, FTC doporučuje transakci reklamovat u vydavatele vaší karty. U kreditní karty musí být reklamace podána písemně do 60 dnů poté, co vám byl zaslán první výpis s touto platbou.

**Balík zaslaný vám, který jste si neobjednali.** Podle amerického práva nemusíte za neobjednané zboží platit ani ho vracet: FTC uvádí, že si ho můžete nechat jako bezplatný dar.

**Ztracený balík.** Kontaktujte obchod: GOFO uvádí, že odesílatel může pro vás u GOFO otevřít šetření. Požádejte obchod také o vrácení peněz nebo novou zásilku; více v [ztracený balík](guide:lost-parcel).

**Vrácený balík.** GOFO vrátí balík poškozený při přepravě nebo balík se špatnou či neúplnou adresou nebo adresou, kterou neumí obsloužit, například vojenskou adresou. Jakmile je na cestě zpět, nelze ho zastavit: požádejte obchod o novou zásilku. Více v [vráceno odesílateli](guide:returned-to-sender).

## Zákaznická podpora GOFO Express

S čímkoli ohledně samotné objednávky začněte u obchodu, který ji poslal. Pro samotné doručení uváděla stránka zákaznické podpory GOFO — ta, kterou otevírá odkaz Peeku „Get help from GOFO Express“ — k 4. listopadu 2026 tyto kontakty (časy v americkém východním čase, Eastern Time):

- **Telefon, linka pro příjemce:** +1 (949) 688-6032, 9:00 až 21:00 pondělí až pátek, 11:00 až 19:00 sobota a neděle.
- **WhatsApp:** +1 (787) 469-5811, 9:00 až 21:00 pondělí až pátek, 11:00 až 20:00 sobota a neděle.
- **E-mail:** cs@mail.gofo.com, případně kontaktní formulář a chat na téže stránce. Formulář vyžaduje číslo nákladního listu, mějte proto své číslo GOFO po ruce.

## Sledování balíků GOFO Express v Peeku

[Peek](/) okamžitě pojmenuje GOFO Express pro číslo `GFUS` („Detected carrier“). Pro číslo `GF`, `CR` nebo `MGP` se zeptá GOFO, zda balík má, a uvede GOFO Express, jakmile ho potvrdí. Na mezerách v čísle nezáleží. Dokud GOFO číslo nezná, Peek dál kontroluje; balík vedený pod GOFO Express (číslo `GFUS` nebo ten, u kterého jste GOFO vybrali) zatím ukazuje „Waiting for GOFO Express“. Pokud GOFO ani po dvou dnech číslo takového balíku nezná a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz. AliExpress / Cainiao sleduje některé balíky AliExpress pod číslem `GFUS` od GOFO: když GOFO dva dny ukazuje jen štítek, Peek se zeptá také Cainiao na cestu před GOFO. GOFO Express můžete vybrat také přes „Change“, nebo vložit americký sledovací odkaz GOFO s `searchID=` a číslem.

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek čte americké sledování GOFO až každých 30 minut, i když je balík na rozvozu; jinak každou hodinu. Po neúspěšné kontrole čeká hodinu a ruční obnovení čeká stejně dlouho. Po dvou dnech bez novinek (12 hodin, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) Peek kontroluje každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Zobrazuje stav, každý sken s městem a státem od GOFO, tato místa na mapě, přesný čas každého skenu, čas doručení a cílové místo. Peek z každého skenu odstraňuje řádek podpory GOFO a každý sken zobrazuje tak, jak ho GOFO píše, u doručení včetně detailu za čárkou. Peek ukazuje očekávaný den doručení od GOFO, dokud balík nejde na rozvoz, není doručen nebo vrácen, a vynechává fotografie z doručení, souřadnice a hmotnost, takže pro fotky otevřete stránku GOFO. Peek vás může upozorňovat na každý sken, jen na důležité kroky nebo pouze na samotný den dodání. Nemůže za vás kontaktovat GOFO ani obchod.

## Otázky ke sledování GOFO

### Je GOFO Express důvěryhodný dopravce?

Ano. GOFO Express je americký balíkový dopravce s vlastním sledováním, které vede balíky ze skladu odesílatele přes uzly GOFO až na jeho rozvozové stanice. GOFO uvádí, že jeho americká síť pokrývá přes 12 000 poštovních oblastí ZIP a dosahuje 75% populace. GOFO provozuje sítě také v Kanadě, Francii, Itálii, Španělsku a Nizozemsku, každou s vlastními čísly.

### Co znamená Shipping Label Created u GOFO?

Odesílatel vytvořil přepravní štítek a GOFO balík ještě nemá. Pak následují `Pick Up Start`, kdy GOFO vyrazí balík vyzvednout, a `Pick Up Success`, jakmile ho převezme.

### Proč nefunguje moje sledovací číslo GOFO?

Zkontrolujte, zda jde o americké číslo GOFO: GFUS, GF, CR nebo MGP. Čísla `GFCA`, `GFFR`, `GFIT`, `GFES` a `GFNL` patří sítím GOFO v jiných zemích a čísla `YT` patří YunExpress. Balík z DHgate, který doručuje GOFO, lze na sledování GOFO vyhledat také podle čísla `FC` od DHLink. Pokud vám obchod číslo právě předal, GOFO ho možná ještě nezná: Peek kontroluje dál. Pokud ho GOFO nezná ani po dvou dnech a balík je veden pod GOFO Express, Peek vás požádá o kontrolu, výběr jiného dopravce nebo smazání balíku. Pokud ukazuje `Label Cancelled`, pod tímto číslem nic nepřijde, proto požádejte obchod o správné číslo.

### Proč má moje objednávka z AliExpress číslo GOFO?

Cainiao, které sleduje objednávky AliExpress, sleduje některé z nich pod číslem GFUS od GOFO, když je GOFO doručuje v USA. U čísla GFUS se Peek ptá GOFO a dokud GOFO ukazuje jen štítek, také Cainiao. Více v [objednávky z AliExpress](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-mail a provozní doba, formulář a chat, žádné osobní vyzvednutí; FAQ: doklad o doručení, opakované doručení, problémy s adresou, 1–2 dny ze stanice, šetření odesílatele, vratky
- [GOFO: Home](https://www.gofo.com/us/) – více než 12 000 kódů ZIP, 75% populace
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – lhůty odeslání, zpoždění a vrácení peněz, reklamace plateb kartou, neobjednané zboží
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel GOFO a jeho sítě v jiných zemích, čísla GFUS, CR a MGP, čísla FC od DHLink, čísla YunExpress, sledování a stránka nápovědy GOFO, formulace skenů, jejich význam a co pro každý ukazuje Peek, co ukazuje stránka GOFO a co čte Peek, Cainiao
:::
