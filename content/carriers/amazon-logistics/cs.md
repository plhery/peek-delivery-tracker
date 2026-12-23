---
title: Sledování Amazon Logistics: kde hledat a co dělat
description: Sledujte objednávku Amazon Logistics v Your Orders: čísla TBA a UK/DE/FR, Amazon Map Tracking, Amazon Lockers (3 dny) a Counters, A-to-z a kontakt.
slug: amazon-logistics-sledovani-zasilek
published: 2026-10-11
updated: 2026-12-23
---

Amazon Logistics je vlastní doručovací síť Amazonu pro poslední míli, která pomocí Delivery Service Partners a řidičů Amazon Flex doručuje objednávky z Amazonu až k vašim dveřím. Svou objednávku sledujte v sekci Your Orders (přes Returns & Orders na webu nebo přes ikonu osoby v aplikaci Amazon) a zvolte Track Package — kde se navíc spustí Amazon Map Tracking, jakmile je řidič 10 zastávek od vás.

## Sledovací číslo Amazon Logistics

Na Amazon.co.uk klikněte vpravo nahoře na Returns & Orders. V aplikaci Amazon klepněte dole na ikonu osoby: Your Orders zobrazí minulé i nadcházející dodávky. V prohlížeči v telefonu klepněte vpravo nahoře na ikonu osoby a poté na Track & Manage Your Orders. Vyberte objednávku a zvolte Track Package.

Jakmile je váš balík 10 zastávek daleko, pošle Amazon push oznámení, pokud jste si zapnuli upozornění na doručení. Klepněte na něj nebo zvolte Track Package, abyste balík sledovali v reálném čase na Amazon Map Tracking a viděli, kdy se řidič blíží.

Toto jsou tvary, které Peek rozpoznává jako Amazon Logistics:

| Tvar (vymyšlený) | Co to je |
| --- | --- |
| `TBA000000000000` | `TBA` a 12 číslic. |
| `TBC000000000000` | `TBC` a 12 číslic. |
| `TBM000000000000` | `TBM` a 12 číslic. |
| `TBAU000000000` | `TBAU` a 9 číslic: číslo od Amazonu v Austrálii. |
| `TBR482917364` | `TBR` a 9 číslic: číslo od Amazonu v Brazílii. |
| `UK0000000000` | Evropský kód země a 10 číslic (`UK`, `IE`, `FR`, `DE` a další). |

Dva zaměnitelné tvary. Číslo objednávky, jako je `000-0000000-0000000`, není sledovací číslo. A dvě jiná písmena následovaná 10 číslicemi, například `US0000000000`, nejsou tvar Amazon Logistics. Nemáte vůbec žádné číslo? Podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

## Co znamenají stavy Amazon Logistics

Stav u Amazonu je většinou prostě den. Toto jsou slova ze stránky, kterou otevře odkaz sdílený z aplikace Amazon, a to, co Peek ukáže, když ten odkaz přidáte:

| Amazon píše | Co to znamená pro vás | Peek ukazuje |
| --- | --- | --- |
| `Arriving tomorrow`, `Arriving Monday` | Balík je na cestě nebo se brzy vypraví. Den je odhad a může se změnit. | „In transit“, před odesláním „Label created“ |
| `Arriving today` | Má dorazit dnes. Teprve když Peek ukáže „Out for delivery“, Amazon ohlásil, že ho má řidič. | „In transit“, potom „Out for delivery“ |
| `Delivered today` | Podle Amazonu je balík doručen. Není tu? Viz [doručeno, ale neobdrženo](guide:delivered-not-received). | „Delivered“ |
| `Delivered` u balíku do Lockeru nebo na výdejní místo | Dorazil tam a čeká na vás. Vyzvedněte ho, než vyprší lhůta. | „Ready for pickup“ |
| `Likely delivered` a den | Amazon už balík nedokáže sledovat a jen předpokládá, že dorazil. Pokud ho nemáte, obraťte se na Amazon. | Poslední známý stav |
| `Delivery date currently unavailable` | Balík má zpoždění a Amazon neuvádí nový termín. Nečekejte a obraťte se na Amazon. | „Needs attention“ |
| `Cancelled` | Balík se vrací Amazonu, například proto, že byl u dveří odmítnut. | „Needs attention“ |

Amazon obvykle píše v jazyce svého webu: na amazon.de znamená `Ankunft heute` totéž co `Arriving today`. Sdílený odkaz neukazuje skeny ani místa, nanejvýš časové okno, a pár týdnů po doručení přestane fungovat.

## Doručení Amazon Logistics do Lockerů a Counterů

Ve Spojeném království si můžete objednávku z Amazonu nechat poslat do Amazon Lockeru nebo na Amazon Counter místo domů.

**Amazon Locker.** Vyberte Locker při placení: vyhledávejte podle PSČ, adresy nebo orientačního bodu, nebo si jeden přidejte v Your Addresses. Amazon pak pošle e-mailem potvrzení o doručení s pokyny. K otevření schránky můžete potřebovat šestimístný kód, čárový kód nebo aplikaci Amazon Shopping, takže si vezměte telefon. Pokud chcete, aby balík vyzvedl někdo jiný, přepošlete mu e-mail. Ne každou položku lze poslat do Lockeru: mimo jiné musí vážit méně než 4,5 kg a měřit méně než 42 × 35 × 32 cm a nelze tam posílat věkově omezené zboží. Na vyzvednutí máte tři kalendářní dny. Poté Amazon balík vrátí a automaticky vám vrátí peníze.

**Amazon Counter.** Countery jsou obsluhovaná výdejní místa v partnerských obchodech. Při placení zvolte „Find a collect location nearby“, abyste viděli Countery a Lockery s jejich časy vyzvednutí. Amazon vám pošle e-mail, až balík dorazí. Podle obchodu můžete potřebovat kód pro vyzvednutí, průkaz totožnosti a/nebo podpis; kód je také ve sledovacích údajích vaší objednávky. Pokud balík včas nevyzvednete, Amazon vám vrátí peníze a balík automaticky vrátí.

## Balík Amazon Logistics nedorazil nebo má zpoždění

**Zpožděný nebo chybějící.** Jakmile byla objednávka odeslána, nemůžete ji zrušit, ale můžete balík odmítnout při doručení nebo jej po doručení vrátit. Co dělat dál: [sledování, které se neaktualizuje](guide:tracking-not-updating), [zmeškaná doručení](guide:missed-delivery), [doručeno, ale neobdrženo](guide:delivered-not-received) a [vráceno odesílateli](guide:returned-to-sender).

**Prodejci na tržišti.** Prodejce, který objednávku posílá sám, řeší její zákaznickou podporu; pokud byla nabídka způsobilá pro Prime, Amazon uvádí, abyste místo toho kontaktovali zákaznickou podporu Amazonu. Prodejce kontaktujete tak, že u objednávky v Your Orders vyberete View Your Item a poté Contact Seller. Prodejci by měli odpovědět do dvou pracovních dnů a jejich zprávy se objeví ve vašem Message Centre. Chcete-li vrácení peněz a prodejce neodpověděl do 48 hodin, vztahuje se na většinu objednávek z tržiště záruka A-to-z Guarantee, která kryje včasné doručení a stav položky: nárok uplatňujete přímo u Amazonu. Kdo odesílá jednotlivé typy objednávek: [sledování objednávky z Amazonu](guide:amazon-orders).

## Telefonní číslo a zákaznická podpora Amazon Logistics

Otázky k vašim objednávkám řeší zákaznická podpora Amazonu. Na Amazon.co.uk:

- **Stránky nápovědy.** Stránka Customer Service odpovídá na časté otázky, od sledování objednávky po výměnu poškozené položky.
- **Živý chat.** Na stránce Customer Service zvolte Something else a poté Contact Us (v aplikaci: I need more help). Napište „Chat with an associate now“.
- **Telefon.** Ve stejném chatu napište „Request a phone call“, zadejte své číslo a zvolte „Call me now“: Amazon vám zavolá. Operátoři přijímají hovory každý den od 6:00 do půlnoci.
- **Sociální sítě.** @AmazonHelp odpovídá na Facebooku, X a Instagramu 24/7.
- **U Lockeru.** Přímé číslo zákaznické podpory je vytištěno na každém Amazon Lockeru.

> Pokud zpráva zmiňuje nákup, který jste neprovedli, Amazon doporučuje neodpovídat ani neklikat na žádný odkaz: místo toho zkontrolujte objednávky ve svém účtu nebo v aplikaci. Amazon nežádá o platbu po telefonu ani e-mailem a nikdy vás nežádá o nákup dárkové karty. Nevolejte na čísla poslaná SMS či e-mailem nebo nalezená ve výsledcích vyhledávání. Vaše Message Centre uchovává záznam o každém kontaktu, který s vámi Amazon měl, a samoobslužný nástroj Amazonu vám umožní nahlásit cokoli podezřelého. Více v [podvodné SMS o doručení](guide:delivery-scam-texts).

## Sledování Amazon Logistics v Peeku

[Peek](/) nemůže sledovat balík Amazon Logistics podle jeho čísla: Amazon zobrazuje jeho historii a fotografii pouze ve vašem účtu a odkaz sdílený z aplikace Amazon uvádí jen stav a očekávaný den. Vložte některé z těchto čísel nebo odkaz track.amazon a Peek nejprve zkontroluje veřejné sledování Amazon Shipping od Amazonu. Pokud Amazon odpoví, jde o balík [Amazon Shipping](carrier:amazon-shipping), případně prodej uskutečněný mimo Amazon, který Amazon přepravuje pro prodejce, a Peek jej sleduje: „Public tracking is available with Amazon Shipping. Peek will keep this delivery up to date.“ Pokud Amazon už neposkytuje jeho historii, může zůstat jako reference.

Jinak Peek napíše „Peek can’t follow this number: Amazon shows its tracking only in your Amazon account.“ a „In Amazon’s app, open the parcel’s tracking, tap Share tracking and pick Peek, or paste the link into Peek.“ a nabídne „Open my Amazon orders“, což otevře historii objednávek na webu, na který číslo ukazuje: amazon.co.uk pro `UK`, amazon.ie pro `IE`, amazon.com pro `TBA`, amazon.ca pro `TBC`, amazon.com.mx pro `TBM`, amazon.com.au pro `TBAU` a amazon.com.br pro `TBR`. Pokud kontrola nemůže proběhnout, klepněte na „Check again“. Číslo objednávky zobrazí „That looks like an Amazon order number“.

## Otázky k Amazon Logistics

### Jak sledovat objednávku Amazon Logistics s číslem TBA nebo UK?

Otevřete Your Orders na webu nebo v aplikaci Amazon, kde jste objednávali, a vyberte Track Package. Amazon Logistics sleduje číslo jen ve vašem účtu (nebo přes odkaz sdílený z aplikace Amazon, který Peek dokáže sledovat); pokud číslo `TBA` nebo s kódem země odpovídá na veřejném sledování Amazonu, jde o balík Amazon Shipping z jiného obchodu a Peek jej sleduje přímo.

### Co je Amazon Logistics a je to totéž co Amazon?

Amazon Logistics je vlastní doručovací síť Amazonu pro poslední míli provozovaná prostřednictvím Delivery Service Partners a řidičů Amazon Flex. U objednávek odeslaných Amazonem jednáte přímo se zákaznickou podporou Amazonu, zatímco prodejci třetích stran, kteří zboží posílají sami, zajišťují vlastní podporu.

### Jak dlouho drží balík Amazon Lockers a Counters?

Amazon Lockers drží balík tři kalendářní dny, než jej Amazon automaticky vrátí a vrátí vám peníze. Také Amazon Counters po uplynutí lhůty pro vyzvednutí nevyzvednuté balíky automaticky vracejí a proplácejí.

### Jak dlouho trvá doručení Amazon Logistics a mohu vidět živou mapu?

Your Orders ukazuje den doručení, a jakmile je řidič 10 zastávek od vás, pošle Amazon push upozornění (pokud je zapnuté), abyste mohli balík sledovat živě na Amazon Map Tracking.

### Jak kontaktuji podporu Amazon Logistics nebo nahlásím podvodnou SMS?

Použijte stránku Customer Service Amazonu pro živý chat („Chat with an associate now“) nebo zpětné zavolání („Request a phone call“, denně 6:00 až půlnoc), případně napište @AmazonHelp 24/7. Nikdy neklikejte na odkazy v nečekaných SMS o nákupech — Amazon nikdy nežádá o platbu po telefonu ani e-mailem ani o dárkové karty.

:::sources
- [About Amazon UK: Who delivers my Amazon package in the UK?](https://www.aboutamazon.co.uk/news/operations/how-your-package-gets-from-amazons-warehouse-to-your-front-door) – Delivery Service Partners, Amazon Flex, jiní kurýři
- [About Amazon EU: Delivery and Logistics](https://www.aboutamazon.eu/what-we-do/delivery-and-logistics) – poslední míle z doručovacích stanic
- [About Amazon UK: How to track an Amazon package](https://www.aboutamazon.co.uk/news/retail/how-to-track-an-amazon-package) – Your Orders, Track Package, sledování na mapě
- [About Amazon UK: How to use Amazon Locker](https://www.aboutamazon.co.uk/news/operations/how-to-use-amazon-locker) – výběr Lockeru, kód, podmínky, tři dny, vrácení peněz, telefonní číslo na Lockerech
- [About Amazon UK: What is an Amazon Counter and how does it work?](https://www.aboutamazon.co.uk/news/retail/how-to-use-amazon-counter) – Countery, kód pro vyzvednutí, průkaz totožnosti, věkově omezené položky
- [About Amazon UK: How to cancel an order on Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-cancel-an-amazon-order) – odeslané objednávky, odmítnutí doručení
- [About Amazon UK: How to contact a third-party seller on Amazon](https://www.aboutamazon.co.uk/news/small-businesses/how-to-contact-amazon-seller) – nabídky Prime, dva pracovní dny, 48 hodin, A-to-z Guarantee
- [About Amazon UK: How to contact Amazon UK Customer Service](https://www.aboutamazon.co.uk/news/retail/how-to-contact-amazon-uk-customer-service) – stránky nápovědy, chat, zpětné volání, telefonní hodiny, @AmazonHelp
- [About Amazon UK: 7 tips to avoid scams impersonating Amazon](https://www.aboutamazon.co.uk/news/retail/how-to-avoid-scams-impersonating-amazon-this-holiday-season) – falešné zprávy, Message Centre, hlášení
- [About Amazon EU: Amazon's €25 billion commitment to Ireland](https://www.aboutamazon.eu/news/job-creation-and-investment/amazons-25-billion-commitment-to-ireland-creating-jobs-driving-growth-and-building-infrastructure) – irské doručovací stanice, sedm dní v týdnu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek rozpoznává a kontroluje
:::
