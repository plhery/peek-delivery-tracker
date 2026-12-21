---
title: J&T Express Germany sledování: čísla JTDE a stavy
description: Sledujte balík J&T Express v Německu: jak vypadá číslo JTDE, co znamená každý řádek sledování a co dělat při zpoždění, ztrátě nebo nedoručení.
slug: jt-express-germany-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt nad Mohanem) je německá síť balíkové skupiny J&T Express, která doručuje balíky v Německu. Pokud obchod poslal vaši objednávku přes J&T, sledovací číslo začíná písmeny `JTDE`: vložte ho do pole výše nebo ho vyhledejte na [vlastním sledování J&T na jtexpress.de](https://www.jtexpress.de/tracking). Číslo má obchod, který objednávku odeslal, ve svém e-mailu o odeslání nebo na stránce objednávky.

## Sledovací číslo J&T Express Germany: jak vypadá

Podle často kladených dotazů J&T začínají jeho sledovací čísla písmeny JTDE. Peek pro ně zná jediný tvar: `JTDE` a za ním 12 číslic, celkem 16 znaků. S vymyšlenými číslicemi:

| Číslo (vymyšlené) | Co to je |
| --- | --- |
| `JTDE000000000005` | `JTDE` a 12 číslic: balík J&T Express Germany. Peek okamžitě rozpozná J&T Express Germany. |
| `JTDE00000000000` | O jednu číslici kratší: neodpovídá formátu J&T Express Germany a Peek nerozpozná žádného dopravce. Zkontrolujte, zda nechybí číslice. |

Pokud má číslo za `JTDE` o jednu číslici méně nebo více a žádný dopravce na něj neodpovídá, stránka balíku na peektracker.com to oznámí („This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped.“ nebo „… but has one character too many, so it may be mistyped.“) a požádá vás, abyste ho porovnali se zprávou o odeslání.

**Kde ho najít.** J&T uvádí, že číslo dostanete od odesílatele a že je na stránce objednávky v obchodě, v e-mailu s potvrzením objednávky, v e-mailu nebo SMS o odeslání, v e-mailech oznamujících nebo potvrzujících doručení a na štítku balíku. Pokud ho nemůžete najít, J&T vás odkáže na odesílatele nebo zákaznickou podporu nákupní platformy. Podívejte se také na [jak najít sledovací číslo](guide:find-tracking-number).

Sledování J&T přijímá v jednom vyhledávání až 10 čísel oddělených mezerami nebo čárkami.

**Podobná čísla.** Sítě J&T v jiných zemích mají vlastní sledování a čísla: `JTUK` a 12 číslic je [J&T Express UK](carrier:j-and-t-uk), `JTAU` a 12 číslic [J&T Express Australia](carrier:j-and-t-au), `JTE` a 12 číslic [J&T Express Middle East](carrier:j-and-t-middle-east) a `JT` se 13 číslicemi používá J&T v jihovýchodní Asii a v Číně ([J&T Express China](carrier:j-and-t-cn)). Pouze `JTDE` patří německé síti. Pokud sledování J&T odpoví `Keine Abfrageergebnisse` (anglicky `No tracking records yet`) nebo Peek stále ukazuje „Waiting for J&T Express Germany“, porovnejte číslo s e-mailem z obchodu nebo se zeptejte obchodu.

## Vysvětlení stavů sledování J&T Express Germany

Sledování J&T zobrazuje každý sken jako čas a jednu větu bez místa. Otevírá se v němčině; když v jazykové nabídce webu přepnete na angličtinu nebo čínštinu, znovu načte skeny v daném jazyce. Peek si věty vyžádá v angličtině, takže toto jsou řádky, které Peek ukazuje v pořadí, v jakém jimi balík prochází:

| Stav J&T | Co to znamená pro vás | Peek ukazuje |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T vyzvedlo balík u odesílatele. | „Received by carrier“ |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Dorazil do třídicího centra J&T. | „In transit“ |
| `The shipment is dispatched from the transit center to the next destination` | Opustil toto centrum směrem k další zastávce. | „In transit“ |
| `Your package has been loaded and is on its way to you` | Je v rozvozovém voze na cestě k vám. | „Out for delivery“ |
| `Delivery failed because the address could not be found` | Řidič nemohl najít vaši adresu. | „Delivery attempted“ |
| `Delivery failed, customer refused to accept` | Příjemce odmítl balík převzít. | „Delivery attempted“ |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Řidič zanechal balík na výdejním místě: J&T vám pošle e-mailem údaje pro vyzvednutí. | „Ready for pickup“ |
| `Your package has been successfully delivered.` | Doručeno. J&T přidává způsob doručení (viz níže). | „Delivered“ |
| `Returns have begun` | Po neúspěšném doručení je balík na cestě zpět k odesílateli. | „Returned to sender“ |
| `The shipment has been returned` | Vrácení je dokončeno. | „Returned to sender“ |

Věta, která v této tabulce není, se řídí pravidly, jež Peek používá pro každého dopravce; věta, kterou Peek nerozpozná, se zobrazí tak, jak ji napsalo J&T, a počítá se jako „In transit“, ledaže už je balík na rozvozu nebo za touto fází — tehdy stav zůstává beze změny.

Řádek o naložení se může objevit několikrát: J&T ho zapisuje jednou pro každý rozvoz. Řádek o doručení pokračuje způsobem doručení v závorkách 【】 a končí řádkem zákaznické podpory. Peek tento poslední řádek vynechá a způsob doručení ponechá bez závorek jen tehdy, když jde o jeden z těchto šesti:

- `Left with neighbor`: u souseda;
- `Front Door Porch`: u vchodových dveří;
- `Front Desk Reception`: na recepci;
- `Garden Yard`: na zahradě nebo na dvoře;
- `Mailbox`: v poštovní schránce;
- `Garage`: v garáži.

Balík zanechaný u souseda tedy v Peeku zní `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Který soused?** Na sledování J&T je u tohoto skenu odkaz `Zustelldetails anzeigen` (`Click to view delivery details` na anglickém webu). Klikněte na něj a zadejte PSČ doručovací adresy, abyste viděli jméno a číslo domu souseda; po pěti chybných PSČ musíte před dalším pokusem počkat. Peek se ptá pouze se sledovacím číslem a ukazuje jen to, že balík zůstal u souseda: žádné jméno ani adresu. Vynechává také jakékoli jméno nebo telefonní číslo, které řádek J&T obsahuje.

## Doručení J&T Express Germany: sousedé, bezpečná místa a fotografie

V historiích, které zná kód Peeku, kurýr J&T balík naloží na rozvoz a pak ho doručí, zanechá na výdejním místě nebo nahlásí důvod neúspěšného doručení. Kód Peeku neukazuje žádné předání jinému dopravci: sledování J&T sleduje balík až do doručení. Řidič u vašich dveří může pracovat pro jednoho z franšízových partnerů J&T: web J&T uvádí, že po celém Německu hledá partnery, jejichž týmy doručují balíky.

**Na rozvozu.** `Your package has been loaded and is on its way to you` znamená, že je váš balík na rozvozové trase. V těchto historiích se objevuje ráno několik hodin před doručením téhož dne. Sledování J&T neuvádí časové okno ani očekávaný den doručení, takže je Peek také nemůže ukázat.

**Preference doručení.** E-mail s upozorněním na doručení balíku obsahuje odkaz na [stránku preferencí doručení](https://www.jtexpress.de/delivery-preference) J&T. Potvrďte své PSČ a poté vyberte jeden ze způsobů, které J&T nabízí: převzetí s podpisem vámi, sousedem (uvedete jeho jméno a zda bydlí vedle, nebo na stejném patře) či na recepci, anebo zanechání bez podpisu u vchodových dveří, na zahradě, v poštovní schránce či v garáži. J&T uvádí, že se řidič vaší volbou řídí, čímž se předchází opakovaným rozvozům a chybným doručením, a že zadané údaje slouží jen pro toto jedno doručení. Pokud zvolíte místo bez podpisu, stránka varuje, že po zanechání balíku na tomto místě přechází riziko ztráty na vás. Pokud stav balíku už volbu neumožňuje, stránka to oznámí.

**Fotografie z doručení.** Oznámení o ochraně soukromí pro doklad o doručení J&T uvádí, že řidič balík vyfotí při předání vám nebo při zanechání na dohodnutém místě, přičemž zabírá jen balík a nezbytnou část místa; kdokoli zachycený náhodou je automaticky rozmazán. J&T fotografii zpravidla maže šest měsíců po doručení, může si ji však ponechat do vyřízení reklamace podané v této lhůtě a může ji ukázat odesílateli k vyřešení reklamace.

**Odmítnutý balík nebo nenalezená adresa.** Po stavu `Delivery failed, customer refused to accept` kurýr v historiích známých kódu Peeku naložil balík na další rozvoz následující ráno. Po `Delivery failed because the address could not be found` zkontrolujte adresu na své objednávce. Pokud něco chybí, například číslo bytu nebo jméno na zvonku, řekněte to ihned obchodu: objednal dopravu na adresu, kterou jste mu dali. Také FAQ J&T radí obrátit se rovnou na odesílatele nebo nákupní platformu: jakmile balík odejde, možnost změny adresy závisí na tom, kde se nachází, a na pravidlech odesílatele. Po neúspěšném doručení může následovat `Returns have begun`. Viz [jak změnit doručovací adresu](guide:change-delivery-address) a [zmeškané doručení](guide:missed-delivery).

**Pokusy o doručení a vyzvednutí.** Web J&T neuvádí počet pokusů o doručení, dobu uložení ani časy rozvozu a neuvádí žádná výdejní místa, boxy ani depa, kde byste si balík mohli vyzvednout. Jeden řádek J&T Express Germany, který kód Peeku zná, však říká, že balík byl doručen na výdejní místo a podrobnosti jsou v e-mailu od J&T. Zeptejte se obchodu nebo se podívejte do zpráv o doručení.

## Balík J&T Express má zpoždění, ztratil se nebo se vrací

Obchod si vybral J&T, takže u internetové objednávky je prvním kontaktem obchod. Podle německého práva, když nakupujete od podnikatele jako spotřebitel, nese riziko ztráty nebo poškození při přepravě prodávající, ledaže jste si dopravce objednali sami a prodávající vám ho předem nejmenoval.

**Sledování se nehýbe.** J&T nezveřejňuje dodací lhůty pro příjemce. Balík ve stavu „Received by carrier“ nebo „In transit“ bez nového řádku po dobu čtyř dnů dostane v Peeku upozornění s datem posledního řádku („No tracking update since Mon 12 Oct“) a odkazem „Get help from J&T Express Germany“. Pokud se ani potom nic neděje, zeptejte se obchodu nebo zavolejte se svým číslem na infolinku J&T. Více v průvodci [když se sledování neaktualizuje](guide:tracking-not-updating).

**Zatím žádné sledování.** Číslo, které sledování J&T ještě nezná, se ukazuje jako „Waiting for J&T Express Germany“. Obchody často vytvoří číslo ještě před předáním balíku. Pokud J&T číslo nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz. Zkontrolujte číslo u obchodu a zeptejte se, zda byl balík skutečně odeslán.

**Doručeno, ale balík nepřišel.** Přečtěte si řádek o doručení v Peeku: pokud uvádí místo, jako `Mailbox` nebo `Garage`, podívejte se tam; pokud říká `Left with neighbor`, zeptejte se sousedů nebo si souseda vyhledejte na sledování J&T (viz výše). Také FAQ J&T žádá, abyste ověřili, zda balík nepřevzal člen rodiny, soused nebo personál budovy. Stále chybí? Nahlaste to na infolince J&T a požádejte obchod o vrácení peněz nebo nový balík s uvedením sledovacího čísla. Viz také [doručeno, ale nedorazilo](guide:delivered-not-received).

**Ztracený, poškozený nebo vrácený balík.** Požádejte obchod o vrácení peněz nebo náhradní zásilku a přiložte sledovací číslo. FAQ J&T neuvádí žádný reklamační formulář, lhůtu ani výši náhrady pro příjemce; lhůty stanoví německý zákon. Podle § 438 obchodního zákoníku (HGB) nahlaste zjevné poškození nejpozději při doručení (stačí to říct řidiči) a skryté poškození do sedmi dnů od doručení v textové formě, například e-mailem na J&T; pro dodržení lhůty stačí včasné odeslání. Pokud se s J&T neshodnete na ztraceném nebo poškozeném balíku, můžete se obrátit na poštovní smírčí orgán úřadu Bundesnetzagentur (Schlichtungsstelle Post), který je bezplatný, vyslechne příjemce i odesílatele a žádá podání přes online formulář. Balíky velkých e-shopů však obvykle cestují za zvláštních podmínek, které smírčí řízení vylučují; tehdy se stále můžete obrátit na spotřebitelskou službu úřadu Bundesnetzagentur pro poštovní záležitosti (Verbraucherservice Post). Viz [ztracené balíky](guide:lost-parcel), [poškozené balíky](guide:damaged-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Zákaznická podpora a kontakty J&T Express Germany

Kanály J&T Express Germany podle údajů z [jeho kontaktní stránky](https://www.jtexpress.de/get-help) ze dne 14. listopadu 2026:

- **Telefon:** +49 6931090650 (z Německa 069 31090650), pondělí až pátek 8:00 až 20:00, o svátcích zavřeno.
- **E-mail:** de-jtservice@jtexpress.de.
- **Živý chat:** „Start Chat“ na anglických kontaktních a FAQ stránkách podle zjištění ze 3. listopadu 2026 (14. listopadu mají německé stránky „Chat starten“).
- **Fotografie z doručení a osobní údaje:** de-dpo@jtexpress.de (z oznámení o ochraně soukromí pro doklad o doručení).
- **Kancelář:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Právní oznámení uvádí zapsané sídlo Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

U online objednávky ale i tak začněte u obchodu: dopravu u J&T objednal on. U objednávky z tržiště použijte nápovědu na stránce objednávky. U balíku, který se přestal pohybovat, odkaz „Get help from J&T Express Germany“ v Peeku otevírá kontaktní stránku J&T.

## Sledování balíků J&T Express Germany v Peeku

[Peek](/) okamžitě pojmenuje J&T Express Germany podle čísla `JTDE` („Detected carrier“), ať ho napíšete s mezerami či bez nich, velkými nebo malými písmeny, a ptá se vlastního sledování J&T jen s číslem: bez PSČ nebo účtu. Funguje i odkaz www.jtexpress.de/tracking s `?q=` a číslem; pokud obsahuje jiný typ čísla, Peek ho přečte stejně, jako kdybyste vložili samotné číslo. Jestliže to, co máte, není číslo `JTDE`, vložte ho i tak: Peek sleduje více než 5 500 dopravců. Vybrat J&T Express Germany přes „Change“ pro jiný formát nepomůže: Peek napíše, že „doesn’t issue numbers like this one“.

Peek ukazuje stav, každý sken s jeho přesným časem a čas doručení. J&T uvádí každý sken jako přesný okamžik, takže ho Peek zobrazuje v časovém pásmu vašeho zařízení; na peektracker.com i v aplikacích pro iPhone a Android ho uvádí poslední řádek pod historií („Times are in your time zone: …“). Skeny přicházejí v angličtině J&T, i když je na jtexpress.de čtete v němčině. J&T neuvádí místo, očekávaný den doručení ani hmotnost, takže Peek nezobrazuje mapu. U velmi dlouhé historie ponechává 100 nejnovějších skenů. Odkaz „Open the J&T Express Germany website“ na stránce balíku otevře vaše číslo ve sledování J&T.

Dokud J&T balík nenaskenuje, Peek se ptá dál a ukazuje „Waiting for J&T Express Germany“ (nebo pokud J&T číslo nezná ani po dvou dnech, výzvu k jeho kontrole). U J&T Express Germany se Peek neptá žádných sledovacích služeb: každý sken pochází z vlastního sledování J&T. Pokud sledování J&T později u balíku, který už nějaké skeny má, odpoví bez skenů, Peek nalezené skeny uchová a při delším trvání napíše „The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking.“

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, Peek kontroluje stav až každých 10 minut a až každé 2 minuty od 6:00 místního času v den, kdy J&T naskenuje balík na rozvoz, dokud odpovídá vlastní sledování J&T; jinak každou hodinu. Po dvou dnech bez nového skenu (po 12 hodinách, dokud balík ukazuje „Received by carrier“) kontroluje každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na „Every scan“, „Important steps“ nebo „Delivery only“. Peek za vás nemůže kontaktovat J&T ani obchod, změnit adresu ani objednat nové doručení.

## Otázky ke sledování J&T Express Germany

### Je J&T Express Germany důvěryhodný dopravce?

Ano. J&T Express Germany GmbH se sídlem ve Frankfurtu nad Mohanem je německá společnost balíkové skupiny J&T Express, založené v roce 2015 v Indonésii a kótované v Hongkongu. Německý poštovní regulátor Bundesnetzagentur vede společnost GmbH ve svém registru poskytovatelů poštovních služeb od 1. září 2026. J&T hledá po celém Německu franšízové partnery pro rozvoz a svoz na poslední míli. Každá věta v tabulce stavů výše byla přečtena na skutečných balících J&T Express Germany.

### Který soused má můj balík od J&T?

Řekne vám to sledování J&T: pod skenem o doručení klikněte na `Zustelldetails anzeigen` (anglicky `Click to view delivery details`) a zadejte doručovací PSČ, abyste viděli jméno a číslo domu souseda. Peek ukazuje pouze `Left with neighbor`, bez jména a adresy.

### Má J&T Express v Německu výdejní místa?

Německý web J&T žádná neuvádí, ale jeden řádek J&T Express Germany, který Peek zná, uvádí, že balík byl doručen na výdejní místo a podrobnosti jsou v e-mailu od J&T. Na stránce preferencí doručení si můžete zvolit doručení vám osobně, sousedovi, na recepci nebo na bezpečné místo na vaší adrese.

### Proč nejde najít moje sledovací číslo J&T?

Zkontrolujte, že začíná písmeny `JTDE` a následuje 12 číslic: čísla z jiných sítí J&T, jako je `JTUK` ve Spojeném království, nejsou německá. Pokud je číslo správné, J&T balík možná ještě nemá: jeho sledování odpovídá `Keine Abfrageergebnisse` (`No tracking records yet`) a Peek ukazuje „Waiting for J&T Express Germany“. Pokud J&T číslo nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek vás požádá o jeho kontrolu, výběr jiného dopravce nebo smazání balíku. Pokud J&T nemá záznam ani po několika dnech, zeptejte se obchodu.

### Jak kontaktuji J&T Express v Německu?

Zavolejte na +49 6931090650 (pondělí až pátek, 8:00 až 20:00), použijte živý chat na jtexpress.de nebo napište na de-jtservice@jtexpress.de. U online objednávky se nejprve zeptejte obchodu, protože doručení objednal on.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – sledování, až 10 čísel, jazyky, opětovné načtení skenů, zpráva bez záznamů, údaje o sousedovi za PSČ, pět pokusů
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – čísla JTDE a kde je najít, doručeno ale nedorazilo, chybná adresa, živý chat; bez dodacích lhůt, počtu pokusů a reklamačních pravidel
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – odkaz v oznamovacím e-mailu, kontrola PSČ, způsoby s podpisem a bez podpisu, riziko na zvoleném místě, méně opakovaných a chybných doručení, údaje použity jen pro toto doručení
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefon, provozní doba, chat, e-mail, adresa kanceláře
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt nad Mohanem
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – fotografie z doručení, šest měsíců, reklamace, kontakt na ochranu osobních údajů
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franšízoví partneři po celém Německu pro rozvoz a svoz na poslední míli
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – založeno 2015 v Indonésii, kotace v Hongkongu
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – názvy, tvar JTDE, sledovací odkazy, věty sledování přečtené na živých balících a jejich fáze, rozvozy, způsoby doručení, co se vynechává, stránka nápovědy
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – anglické věty, přesné časy skenů, žádné místo, očekávaný den ani hmotnost, jména a telefonní čísla vynechána, 100 nejnovějších skenů
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel ostatních sítí J&T, žádné předání jinému dopravci, žádné dotazy na sledovací služby
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – riziko prodávajícího během přepravy
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – hlášení poškození při doručení, skryté poškození do sedmi dnů, textová forma, stačí včasné odeslání
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – registr poskytovatelů poštovních služeb: J&T Express Germany GmbH, zapsáno 1. září 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – příjemci mohou žádat, online formulář, bez poplatku, zvláštní podmínky pro balíky z e-shopů, Verbraucherservice Post
:::
