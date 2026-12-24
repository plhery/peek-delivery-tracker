---
title: Sledování J&T Express Australia: čísla JTAU a stavy
description: Sledujte balík J&T Express Australia: jak vypadá číslo JTAU, co znamenají jednotlivé stavy a co dělat při zpoždění, ztrátě nebo nedoručení.
slug: jt-express-australia-sledovani-zasilky
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) je australská pobočka skupiny J&T Express, balíkového přepravce známého v jihovýchodní Asii a Číně. Doručuje v Austrálii balíky pro e-commerce platformy, značky a obchodníky, včetně objednávek ze zahraničí po proclení. Pokud obchod poslal vaši objednávku přes J&T, sledovací číslo začíná znaky `JTAU`: vložte ho do pole výše nebo ho zadejte do [vlastního sledování J&T](https://www.jtexpress.au/tracking). Číslo má obchod, který objednávku odeslal, v e-mailu o odeslání nebo na stránce objednávky.

## Sledovací číslo J&T Express Australia: jak vypadá

J&T mu říká tracking number nebo waybill number. Australské číslo nákladního listu J&T tvoří `JTAU` a 12 číslic, celkem 16 znaků, a Peek pro něj žádný jiný formát nezná. S vymyšlenými číslicemi:

| Číslo (vymyšlené) | Co to je |
| --- | --- |
| `JTAU482910573649` | `JTAU` a 12 číslic: balík J&T Express Australia. Peek okamžitě určí J&T Express Australia. |
| `JTAU48291057364` | O jednu číslici kratší. Neodpovídá formátu J&T Express Australia a Peek nerozpozná žádného dopravce: zkontrolujte, zda nechybí číslice. Pokud na něj žádný dopravce neodpoví, peektracker.com zobrazí "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` a 12 číslic: [J&T Express UK](carrier:j-and-t-uk), nikoli australská síť. |
| `JTDE482910573649` | `JTDE` a 12 číslic: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` a 12 číslic: [J&T Express Middle East](carrier:j-and-t-middle-east) v Saúdské Arábii, SAE a Kuvajtu. |
| `JT4829105736491` | `JT` a 13 číslic: sítě J&T v jihovýchodní Asii a v Číně ([J&T Express China](carrier:j-and-t-cn)). |

Sítě J&T v jiných zemích mají vlastní sledování i vlastní čísla: pouze `JTAU` patří australské síti. Na mezerách, pomlčkách ani malých písmenech v Peeku nezáleží: `jtau 4829 1057 3649` funguje stejně jako první řádek. Katalog Peeku zná dopravce také jako J&T Express (AU), J&T Express AU, J&T Australia a JT Express Australia.

**Kde ho najít.** V e-mailu o odeslání z obchodu, na stránce objednávky v obchodě či na tržišti nebo ve zprávě o doručení. J&T získává vaše jméno, adresu a kontaktní údaje od odesílatele nebo z tržiště, kde jste nakoupili, takže pokud číslo nemůžete najít, zeptejte se obchodu nebo se podívejte, [jak najít sledovací číslo](guide:find-tracking-number).

**Vyhledávání.** Sledování J&T hlásí `No tracking records yet` u čísla, které nezná. Pokud Peek stále zobrazuje "Waiting for J&T Express Australia", zkontrolujte všech 16 znaků podle e-mailu z obchodu a pak se zeptejte obchodu.

## Vysvětlení stavů sledování J&T Express Australia

Sledování J&T u každého skenu uvádí čas a jednu větu bez depa či města. Peek si vyžádá věty v angličtině. Toto jsou řádky, které kód Peeku viděl u skutečných balíků J&T Express Australia, v pořadí, v jakém jimi balík prochází:

| Stav J&T | Co to pro vás znamená | Peek zobrazí |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Balík ze zahraničí prošel celnicí a J&T ho převzalo od celního deklaranta. První sken J&T u dovezeného balíku. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T balík převzalo a připravuje ho k přepravě. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Dorazil do střediska J&T a čeká na další úsek přepravy. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Opustil středisko J&T směrem k další zastávce. | "In transit" |
| `Your parcel is out for delivery.` | Je na cestě k vám na doručení. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kurýr zastihl budovu zavřenou a J&T to zkusí znovu. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Doručení se nezdařilo, protože adresa vypadá nesprávně, a J&T žádá o její opravu. | "Delivery attempted" |
| `Your parcel has been delivered.` | Doručeno. | "Delivered" |

`The parcel has been picked up from customs clearance.` zní jako zadržení na celnici, ale znamená opak: celní řízení skončilo a balík má J&T. Více o zásilkách ze zahraničí v průvodci [celní řízení](guide:customs).

Věta mimo tuto tabulku se řídí pravidly Peeku platnými pro každého dopravce; pokud ji Peek nerozpozná, zobrazí ji tak, jak ji napsalo J&T, a zařadí ji jako "In transit", ledaže je balík už v rozvozu nebo dál – pak původní stav zůstane.

Ve sledování J&T některé věty končí číslem zákaznické podpory J&T nebo výzvou k zavolání. Peek tuto část vynechává. Odstraňuje také text v hranatých závorkách, telefonní čísla a jména kurýrů, řidičů a odesílatelů. Kdo balík přidal, uvidí, kdo ho podepsal, převzal nebo vyzvedl; sdílený odkaz ukazuje doručení jako "Delivered" bez jména. Protože skeny neuvádějí místo, sledování J&T ani Peek vám nemohou říct, ve kterém státě nebo depu balík je.

## Doručení a potvrzení o doručení u J&T Express Australia

J&T v celé Austrálii spolupracuje s doručovacími partnery, tedy firmami zajišťujícími doručení na poslední míli a svoz. U skutečných balíků v kódu Peeku vezme balík do rozvozu kurýr J&T a poté ho buď doručí, nebo nahlásí důvod neúspěšného doručení. Kód Peeku neukazuje předání jinému dopravci: sledování J&T sleduje balík až k vašim dveřím.

**Balíky ze zahraničních linek.** Zahraniční přepravní linky mohou balíky v Austrálii předávat J&T. Čínská logistická společnost [Yanwen](carrier:yanwen) předává balíky po dávkách v přístavu příjezdu a vlastní sledování Yanwen pak přenáší věty J&T, některé s číslem zákaznické podpory J&T na konci. Pokud vaše objednávka přišla s číslem Yanwen, sledujte ho dál: Peek ukáže skeny J&T v jeho historii bez toho telefonního čísla a převzetí J&T označí jako "In transit", protože Yanwen měl balík už dávno předtím.

**V rozvozu.** `Your parcel is out for delivery.` znamená, že balík je na doručovací trase. Sledování J&T neuvádí časové okno ani očekávaný den doručení, takže je nemůže zobrazit ani Peek.

**Zavřená budova.** `The building was closed when we arrived. We'll try again.` znamená, že J&T balík přiveze jindy. U skutečného balíku, kde to kód Peeku zaznamenal, přišel tento sken hned po vyjetí do rozvozu a balík pak znovu opustil třídicí centrum. Pokud bývá budova přes den často zavřená, zeptejte se obchodu, zda můžete použít jinou doručovací adresu.

**Problém s adresou.** Po hlášení `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` zkontrolujte adresu v objednávce. Pokud něco chybí, například číslo bytu nebo PSČ, hned to oznamte obchodu: ten přepravu objednal s adresou, kterou jste mu zadali. Viz [jak změnit doručovací adresu](guide:change-delivery-address) a [nezdařené doručení](guide:missed-delivery).

**Pokusy, bezpečná místa a výdejní místa.** J&T na svém webu neuvádí, kolikrát doručení zkouší, zda nechává balíky na bezpečném místě ani jak dlouho skladuje nedoručený balík. Žádný z řádků J&T Express Australia známých kódu Peeku neposílá balík na výdejní místo nebo do boxu. Zeptejte se obchodu nebo se podívejte do zpráv o doručení.

**Potvrzení o doručení.** Zásady ochrany osobních údajů J&T popisují, co se děje u vašich dveří:

- Řidič zaznamená každé doručení nebo pokus o doručení v aplikaci J&T. Záznam může obsahovat fotografie balíku na místě ponechání, datum a čas, polohu zařízení řidiče, případný podpis a poznámky k doručení.
- J&T řidičům ukládá, aby balík vyfotili na místě, kde ho nechali, a pokud možno mimo záběr drželi osoby, poznávací značky a interiéry domů.
- Potvrzení o doručení dostanete jako odkaz v SMS nebo jiném elektronickém oznámení. Odkaz může otevřít kdokoli, kdo ho má, a neuvádí jméno řidiče.
- Pokud si nepřejete fotografování, J&T uvádí, abyste předali pokyny k doručení přes jeho kontakt pro ochranu údajů na adrese dataprotection@jtexpress.au.

## Balík J&T se nehýbe, ztratil se nebo je doručený, ale nedorazil

J&T vybral obchod, takže u online objednávky je vaším prvním kontaktem právě obchod.

**Žádné nové skeny.** Balík ve stavu "Received by carrier" nebo "In transit", který nemá čtyři dny žádný nový řádek, dostane v Peeku upozornění s datem posledního řádku ("No tracking update since Mon 12 Oct") a odkaz "Get help from J&T Express Australia". Pokud se ani poté nic nehýbe, obraťte se se sledovacím číslem na obchod nebo na zákaznickou podporu J&T (níže). Více v průvodci [sledování se neaktualizuje](guide:tracking-not-updating).

**Zatím bez sledování.** Číslo, které sledování J&T ještě nezná, se zobrazuje jako "Waiting for J&T Express Australia". Obchody číslo často vytvoří dříve, než balík předají. Pokud J&T číslo nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz. Ověřte číslo u obchodu a zeptejte se, zda byl balík skutečně odeslán.

**Doručeno, ale balík tu není.** Otevřete odkaz na potvrzení o doručení v SMS od J&T a prohlédněte místo na fotce, potom okolí dveří, zeptejte se členů domácnosti a sousedů. Pořád chybí? Napište se sledovacím číslem obchodu i J&T: zásady ochrany údajů J&T uvádějí, že tyto záznamy používá k prošetření ztracených, poškozených a chybně doručených balíků. Požádejte obchod o vrácení peněz nebo nový balík. Viz také [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztracený nebo poškozený.** Web J&T neuvádí žádný reklamační postup pro příjemce. Potvrzení o doručení dostává i obchod nebo tržiště, proto ho se sledovacím číslem požádejte o vrácení peněz nebo náhradu. Viz [ztracené balíky](guide:lost-parcel) a [poškozené balíky](guide:damaged-parcel).

## Zákaznická podpora a kontakt J&T Express Australia

Podle [kontaktní stránky J&T](https://www.jtexpress.au/contact):

- **Telefon:** 13 18 18, provozní doba 08:00 až 20:00. Stránka neuvádí dny v týdnu.
- **E-mail:** service@jtexpress.au.

Další adresa na stránce je určena pro firmy (business@jtexpress.au). Zásady ochrany údajů J&T uvádějí, že jeho call centrum a poskytovatelé zákaznické podpory působí v Malajsii a na Filipínách.

U online objednávky informujte i obchod: ten doručení u J&T objednal. U objednávky z tržiště použijte nápovědu na stránce objednávky. U balíku, který se přestal pohybovat, otevře odkaz "Get help from J&T Express Australia" v Peeku kontaktní stránku J&T.

J&T vám může po doručení poslat SMS s odkazem na potvrzení o doručení, takže zpráva o balíku J&T nemusí být podvod. Pokud po vás ale zpráva chce platbu nebo vaše údaje, ověřte ji v průvodci [podvodné SMS o doručení](guide:delivery-scam-texts), než na cokoli klepnete.

## Sledování balíků J&T Express Australia v Peeku

[Peek](/) okamžitě určí J&T Express Australia podle čísla `JTAU` ("Detected carrier"), ať ho napíšete s mezerami nebo bez nich, velkými nebo malými písmeny, a dotáže se vlastního sledování J&T jen pomocí čísla: bez PSČ a bez účtu. Funguje i odkaz www.jtexpress.au/tracking s `?q=` a číslem; pokud obsahuje jiný typ čísla, Peek ho přečte stejně, jako kdybyste vložili samotné číslo. Pokud to, co máte, není číslo `JTAU`, vložte ho stejně: Peek sleduje více než 5 500 dopravců. Číslo `JT` se 13 číslicemi patří sítím J&T v jihovýchodní Asii a Číně: Peek se zeptá J&T Express China a sledovacích služeb ("Checking tracking services…"). Ruční výběr J&T Express Australia přes "Change" u jiného formátu nepomůže: Peek oznámí, že "doesn’t issue numbers like this one".

Peek zobrazuje stav, každý sken s přesným časem a čas doručení. J&T uvádí u každého skenu přesný okamžik, takže ho Peek zobrazí v časovém pásmu vašeho zařízení; na peektracker.com i v aplikacích pro iPhone a Android končí historie textem "Times are in your time zone:" a jeho názvem. Skeny přicházejí v angličtině J&T. J&T neuvádí místo, předpokládaný den doručení ani hmotnost, takže Peek nezobrazuje mapu. Peek nezobrazuje ani potvrzení o doručení od J&T: fotografii zobrazíte přes odkaz v SMS od J&T. Sledování J&T může zobrazovat také kontaktní údaje pobočky; Peek je vynechává. U velmi dlouhé historie ponechává nejnovějších 100 skenů. Odkaz "Open the J&T Express Australia website" na stránce balíku otevře vaše číslo přímo ve sledování J&T.

Dokud J&T balík nenaskenuje, Peek se dál ptá a zobrazuje "Waiting for J&T Express Australia" (nebo po dvou dnech výzvu ke kontrole, pokud J&T číslo stále nezná). Když je sledování J&T nedostupné nebo číslo nezná, Peek se zeptá sledovacích služeb a ukáže jejich historii jejich vlastními slovy.

Když je balík otevřený nebo v den doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a každé 2 minuty od 6:00 místního času v den, kdy ho J&T naskenuje do rozvozu, dokud J&T odpovídá (jen přes sledovací služby každou hodinu, po klidném dni každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Po dvou klidných dnech (12 hodinách ve stavu "Received by carrier") každou hodinu a každých 6 hodin po sedmi dnech ve stavu "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Upozornění: "Every scan", "Important steps" nebo "Delivery only". Peek nemůže kontaktovat J&T ani obchod, změnit adresu ani přeobjednat doručení.

## Otázky ke sledování J&T Express Australia

### Je J&T Express Australia důvěryhodný přepravce?

Ano. Australian Business Register vede J&T EXPRESS AUSTRALIA PTY LTD jako australskou soukromou společnost s aktivním číslem ABN (18 698 743 609) od 4. června 2026 a hlavním místem podnikání v Novém Jižním Walesu; její zásady ochrany údajů uvádějí sídlo ve Villawoodu v NSW. Patří do balíkové skupiny J&T Express kótované v Hongkongu (01519.HK), která vznikla v Indonésii v roce 2015. Její sledovací čísla začínají na `JTAU` a každá věta v tabulce stavů výše byla načtena ze skutečných balíků J&T Express Australia.

### Co znamená "picked up from customs clearance" ve sledování J&T?

Celní řízení skončilo. Balík přišel ze zahraničí, prošel celnicí a J&T ho převzalo od celního deklaranta k doručení. Je to první sken J&T u dovezeného balíku a Peek ho zobrazuje jako "Received by carrier", nikoli jako zadržení na celnici.

### Proč nebylo moje sledovací číslo J&T nalezeno?

Zkontrolujte, že začíná znaky `JTAU` a má za nimi 12 číslic: čísla jiných sítí J&T, například `JTUK` ve Spojeném království, nejsou australská. Pokud je číslo správné, J&T balík možná ještě nemá: jeho sledování hlásí `No tracking records yet` a Peek zobrazuje "Waiting for J&T Express Australia". Pokud J&T číslo nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se balík ze zahraničí může objevit až po několika dnech. Pokud J&T nemá záznam ani po několika dnech, zeptejte se obchodu.

### Jak kontaktovat J&T Express Australia?

Zavolejte na číslo 13 18 18 (provozní doba 08:00 až 20:00) nebo napište na service@jtexpress.au podle kontaktní stránky. U online objednávky informujte i obchod: ten doručení objednal.

### Fotí J&T Express Australia balík při doručení?

Ano. Zásady ochrany údajů uvádějí, že řidiči fotí balík i místo, kde ho zanechali, a potvrzení o doručení dostanete jako odkaz v SMS nebo jiném elektronickém oznámení.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – sledování, tracking nebo waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefon 13 18 18, provozní doba, servisní a firemní e-mail; e-commerce platformy, značky a obchodníci
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – doručovací partneři po celé Austrálii pro doručení na poslední míli a svoz
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – skupina J&T Express, 01519.HK, založeno v Indonésii v roce 2015, jihovýchodní Asie a Čína
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – název společnosti a sídlo; údaje příjemce od odesílatelů a tržišť; potvrzení o doručení, fotky a SMS odkaz; pokyny proti focení a kontakt na ochranu údajů; šetření; potvrzení o doručení odesílatelům; poskytovatelé podpory v Malajsii a na Filipínách
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – názvy, formát JTAU, sledovací odkazy, věty ze sledování načtené na skutečných balících a jejich fáze, převzetí po celnici, neúspěšná doručení, anglické věty, přesné časy skenů, bez místa, předpokládaného dne, hmotnosti či potvrzení o doručení, vynechané řádky podpory, text v hranatých závorkách, jména za rolí a telefonní čísla, ponechaný podepisující, kontakty pobočky, nejnovějších 100 skenů, stránka nápovědy
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formáty dalších sítí J&T, bez předání jinému dopravci, sledovací služby jako záloha, dávkové předání od Yanwen k J&T a přenášené skeny J&T
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktivní ABN od 4. června 2026, australská soukromá společnost, hlavní místo podnikání v NSW
:::
