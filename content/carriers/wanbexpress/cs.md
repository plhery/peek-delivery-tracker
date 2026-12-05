---
title: Sledování WanbExpress: WNB…YQ čísla, skeny a kdo doručuje
description: Sledujte balík WanbExpress (Wanb Express / WANB) z Číny: čísla WNB…YQ, význam skenů, dopravci poslední míle (iMile, InPost, Poste Italiane) a clo.
slug: wanbexpress-sledovani-zasilek
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express nebo WANB) je čínský přeshraniční dopravce, jehož skeny sledují balíky z Číny, během letu i přes celnici, než je předá místním dopravcům, jako jsou iMile (Německo), InPost (Spojené království) nebo Poste Italiane (Itálie). Vložte svůj 17znakový přepravní list `WNB…YQ` do pole výše nebo zkontrolujte `tracking.wanbexpress.com` (chráněno reCAPTCHA), kde uvidíte skeny a sledovací číslo doručujícího dopravce.

## Sledovací číslo WanbExpress: jak vypadá

Přepravní listy WanbExpress tvoří WNB, dvě písmena, deset číslic a YQ, celkem 17 znaků. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, dvě písmena, deset číslic a YQ: přepravní list WanbExpress. |
| `WNBKG482910573YQ` | Jen devět číslic: neodpovídá tvaru WanbExpress. Zkontrolujte, zda nechybí číslice. |
| `JSEKG4829105736YQ` | Také končí na YQ, ale začíná na JSE: číslo [JS Express](carrier:js-express). |
| `JXCKG4829105736YQ` | JXC na začátku: číslo [Juxi Express](carrier:juxi-express). |

Několik čínských speditérů končí své přepravní listy na YQ, každý s vlastními písmeny na začátku: právě WNB označuje WanbExpress. Na mezerách, pomlčkách a malých písmenech při vkládání čísla do Peeku nezáleží.

**Kde ho najít.** Obchod uvede číslo v e-mailu o odeslání nebo na stránce vaší objednávky. Pokud ho nemůžete najít, podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledování WanbExpress, který končí na `?trackingNumbers=` a číslem, otevře právě ten jeden balík. Číslo WNB je část za rovnítkem: zkopírujte ji odtud do Peeku.

**Druhé číslo.** Sledování WanbExpress může také zobrazit číslo, které pro balík používá doručující dopravce. Toto číslo patří jinému dopravci: vyhledejte ho v jeho sledování nebo ho vložte do Peeku jako samostatný balík.

## Vysvětlení stavů sledování WanbExpress

Skeny WanbExpress jsou v angličtině, každý s časem a někdy i místem. Zde jsou v pořadí, v jakém je uvádí kód Peeku:

| WanbExpress uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Obchod objednal přepravu a poslal údaje. WanbExpress balík ještě nemá. | „Label created“ |
| `Parcel received at Shenzhen Sorting Centre.` | Třídicí centrum v Šen-čenu v Číně převzalo balík: první sken samotného balíku. | „Received by carrier“ |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Vytříděno a poté na cestě z tohoto centra. | „In transit“ |
| `Customs declaration completed` | Celní prohlášení pro balík je hotové. Formulace neuvádí celnici které země a ještě nejde o proclení: to je `Custom clearance completed`. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Opustilo tranzitní středisko. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Odlétá letem do cílové země. | „In transit“ |
| `Parcel arrives at Airport, Parcel Arrival` | Přistálo ve vaší zemi nebo poblíž ní. Následuje celnice. | „In transit“ |
| `Custom clearance completed` | Dovozní celnice balík propustila. | „In transit“ |
| `Parcel received by in JFK01.` | WanbExpress to vede jako příjem pro poslední úsek. Formulace vynechává, kdo balík převzal. | „In transit“ |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Oznámení partnera jeho vlastními slovy, předané bez kódu WanbExpress: balík mu ještě nebyl předán. | „Label created“, nebo pozdější fáze, pokud balík už posunul jiný sken |
| `In transit along Poste Italiane’s logistic network` | Na cestě k vám logistickou sítí doručujícího dopravce, zde [Poste Italiane](carrier:poste-italiane). | „In transit“ |
| `Parcel is out for delivery.` | Na rozvozové trase. | „Out for delivery“ |
| `Consignee absent, Consignee could not be found.` | Při pokusu doručujícího partnera nebyl nikdo zastižen. | „Delivery attempted“ |
| `Placed in Parcelshop/Parcel locker` | Po neúspěšném pokusu nechal partner balík na výdejním místě nebo v boxu k vyzvednutí. | „Ready for pickup“ |
| `Parcel has been delivered.(Front door)` | Doručeno. `(Front door)` uvádí, kde byl balík zanechán. | „Delivered“ |

**Skeny doručujícího dopravce.** Po letu předává sledování WanbExpress vlastní skeny doručujícího dopravce jeho slovy, většinou bez kódu WanbExpress. U balíku do Německa ukazuje historie WanbExpress doručování přes [iMile](carrier:imile), přičemž každý řádek iMile následuje za názvem centra či stanice v 【závorkách】:

| iMile uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Received.` | Centrum iMile v cílové zemi má balík. | „In transit“ |
| `Arrived.` | Na doručovací stanici, v depu doručujícím vaši oblast. | „In transit“ |
| `Dispatch task assigned to DA.` | Na trasu byl přiřazen řidič (DA, delivery associate), což může být i hodiny před jejím začátkem. | „In transit“ |
| `Shipment out for delivery.` | Na rozvozové trase. | „Out for delivery“ |
| `<Route not completed>` | Trasa skončila dřív, než řidič k balíku dojel: u žádných dveří se nezkoušelo, jde tedy o zpoždění, ne o pokus. Balík se vrací na doručovací stanici (DS). | „In transit“ |
| `Back To DS.` | Zpět na doručovací stanici (DS). | „Delivery attempted“ hned po trase (`Shipment out for delivery.`); po již ohlášeném pokusu jen oznámení, které nic nemění; po `<Route not completed>` „In transit“ |
| `Scheduled to <2026-11-02> .` | Den naplánovaný pro další pokus poté, co se balík vrátil na stanici. | Ponechá stav, který měl |

Pohyby dalších partnerů procházejí stejným způsobem. U balíků do Spojených států znamená `Parcel received by Transit Facility.` příjem partnerem poslední míle v tranzitním středisku, `In Processing at Transit Facility.` třídění poté, co balík převzal, `In Transit to Next Facility.` přesun směrem k doručovacímu středisku a `Parcel received by local Facility.` příjem tohoto střediska před rozvozovou trasou. `It is currently in transit to the next facility` a `The package is being transferred to the next facility` jsou přesuny partnera mezi jeho středisky po letu a `Shipment arrived to sorting centre / Shipment in the sorting centre` je příjem v třídicím centru partnera před trasou. Peek zobrazuje všech sedm jako „In transit“. U balíku do Spojeného království se mohou řádky [InPost](carrier:inpost) objevit ještě předtím, než třídicí centrum WanbExpress balík naskenuje: `Your parcel is on its way to InPost. Please check back for updates`, což Peek zobrazuje jako „Label created“, a poté `We have your parcel. Please check back for updates`, „Received by carrier“. `We'll apply your My Account preferences to this parcel delivery` je poznámka InPostu o použití nastavení účtu příjemce, nikoli sken: Peek ji uchovává v historii, ale fázi nemění. Stejně tak nic nemění `Consignee Contacted` — hovor kurýra partnera zaznamenaný ve stejné minutě jako pokus o doručení, při němž nikoho nenašel.

**Časy.** Čas každého skenu přichází s posunem vůči UTC. Peek je takto čte a zobrazuje všechny v časovém pásmu vašeho zařízení, nejnovější nahoře. O přestávkách a předáních, kterými balíky z Číny procházejí, viz [sledování balíku z Číny](guide:tracking-from-china).

## Kdo doručuje balíky WanbExpress

Skeny WanbExpress sledují balík z Číny, přes celnici a k místnímu dopravci, který ho doručí. Sledování WanbExpress může tohoto dopravce pojmenovat, uvést jeho číslo pro balík a ukázat fotografii doručení. Peek fotografii doručení vynechává. Když dokáže rozpoznat, čí je číslo doručujícího dopravce, zobrazí „Delivery with …“ a sleduje tohoto dopravce; jinak se podívejte na sledování WanbExpress nebo se zeptejte prodejce.

**Co ukazuje kód Peeku.** U balíku do Německa historie WanbExpress ukazuje doručování přes iMile a jeden sken WanbExpress zmiňuje síť Poste Italiane. U balíku do Spojeného království procházejí řádky InPostu.

**Pokusy o doručení a vyzvednutí.** Ať doručuje kdokoli, platí jeho vlastní pravidla: kolik pokusů provede, zda zanechává oznámení, kde nedoručený balík čeká a jak dlouho. Peek nenašel žádná pravidla WanbExpress pro nic z toho. Jakmile znáte dopravce a jeho číslo, zkontrolujte jeho vlastní sledování a zeptejte se ho, jak domluvit nové doručení. Viz [zmeškané doručení](guide:missed-delivery).

## Balík WanbExpress nedorazil nebo sledování zamrzlo

**Číslo nenalezeno.** Pokud sledování WanbExpress číslo nezná, Peek zobrazí „Waiting for WanbExpress“ a dál kontroluje. Pokud WanbExpress číslo nezná ani po dvou dnech a neodpověděl ani nikdo jiný, Peek zobrazí „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Zkontrolujte číslo podle zprávy od prodejce znak po znaku: WNB, dvě písmena, deset číslic, YQ. Pokud se po několika dnech nic neobjeví, zeptejte se prodejce, zda byl balík opravdu odeslán.

**Zaseknuté na `Shipping Order Created.` nebo `Parcel Data Received`.** Obchod zásilku objednal, ale WanbExpress balík ještě nenaskenoval. Zeptejte se obchodu, kdy balík předal.

**Zaseknuté po `Parcel arrives at Airport, Parcel Arrival`.** Balík s největší pravděpodobností čeká na dovozní celnici. Do EU (například Německa nebo Itálie) podléhá zboží koupené online clu 3 € za druh zboží u balíků v hodnotě do 150 € a od 1. listopadu 2026 také unijnímu manipulačnímu poplatku 2 € za druh zboží bez ohledu na hodnotu. Pokud vás někdo žádá o úhradu dovozních poplatků, viz [balíky zadržené na celnici](guide:customs); pokud tam leží dlouho, dejte vědět prodejci. Více v [proč se sledování přestává aktualizovat](guide:tracking-not-updating).

**Nic po `Custom clearance completed`.** Doručující dopravce už balík má nebo jej brzy dostane a jeho vlastní sledování může být před WanbExpress. Najděte jeho název a číslo na sledování WanbExpress, nebo se zeptejte prodejce, který dopravce doručuje a pod jakým číslem.

**Pokus o doručení.** Po řádku jako `Back To DS.` hned po trase rozhoduje doručující dopravce, kdy to zkusí znovu a kde balík čeká. Ptejte se jeho, ne WanbExpress.

**Doručeno, ale nic nepřišlo.** Hledejte fotografii doručení na sledování WanbExpress a pak se obraťte na doručujícího dopravce a prodejce. Více v [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno nebo vráceno.** Balík u WanbExpress objednal prodejce, takže o vrácení peněz nebo nový balík žádejte prodejce nebo tržiště. Viz [ztracené balíky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Kontakt a zákaznická podpora WanbExpress

Peek nemohl zkontrolovat web WanbExpress, takže tato stránka neuvádí žádné kontaktní údaje WanbExpress. Balík u WanbExpress objednal prodejce, proto se ohledně objednávky obraťte na něj, a pokud neodpovídá, na tržiště. Ohledně samotného doručení kontaktujte doručujícího dopravce.

## Sledování balíku WanbExpress pomocí Peeku

[Peek](/) rozpozná číslo WanbExpress podle jeho tvaru: WNB, dvě písmena, deset číslic a YQ, který žádný jiný dopravce v jeho katalogu nepoužívá, a dotazuje se sledování WanbExpress pouze tímto číslem. Není potřeba žádný účet, PSČ ani telefonní číslo.

Sledování WanbExpress neodpoví, dokud Google reCAPTCHA neověří, že se ptá člověk, takže se jej Peek dotazuje z prohlížeče. Když sledování přesto neodpoví, obrátí se Peek na sledovací služby a zobrazí jejich historii jejich slovy. Tato historie se může za vlastní historií WanbExpress opožďovat.

Ze sledování WanbExpress Peek zobrazuje stav, každý sken s jeho místem a zemi původu i cíle ze záznamu WanbExpress. Když tento záznam označí balík jako na cestě, v doručování nebo doručený, řídí se Peek podle něj, i když slova posledního skenu říkají méně. Očekávané datum doručení Peek nezobrazuje.

Peek vynechává fotografie doručení a adresu příjemce, které může sledování WanbExpress ukazovat. Když sledování WanbExpress uvede číslo doručujícího dopravce a Peek rozpozná, čí je, může zobrazit „Delivery with …“ a sledovat balík v jeho sledování; jinak přidejte do Peeku také jeho číslo pro jeho vlastní skeny. Peek sleduje více než 5 500 dopravců.

Zatímco máte balík otevřený, nebo v den jeho doručení se zapnutými upozorněními a sledování WanbExpress odpovídá, kontroluje Peek až každých 10 minut a až každé 2 minuty od 6:00 podle času WanbExpress v den, kdy balík vyrazí na doručení (každých 5 minut, když kontrola otevře prohlížeč); jinak každou hodinu. Když místo toho odpovídají sledovací služby, kontroluje každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den, dokud máte balík otevřený nebo zapnutá upozornění. Po dvou dnech bez zpráv (12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, jen na důležité kroky nebo volbou „Delivery only“. „Important steps“ (doručení, vyzvednutí, celnice, zmeškané pokusy a vratky) pokrývá rozvozovou trasu, zmeškaný pokus a doručení, ale ne celní řádky WanbExpress, které Peek počítá jako „In transit“. Peek nemůže za vás kontaktovat WanbExpress ani prodejce.

## Otázky ke sledování WanbExpress

### Co je WanbExpress (Wanb Express / WANB)?

Čínský přeshraniční dopravce, označovaný také jako Wanb Express, WanBang Express nebo WANB. V kódu Peeku začínají jeho skeny v třídicím centru v Šen-čenu, pokrývají let i celnici a pokračují skeny místního dopravce ve vaší zemi.

### Kde mohu sledovat balík WanbExpress WNB…YQ?

Vložte celé 17znakové číslo `WNB…YQ` (`WNB`, dvě písmena, deset číslic, `YQ`) do pole výše nebo na tracking.wanbexpress.com, který používá Google reCAPTCHA a může také ukázat název a číslo doručujícího dopravce.

### Co znamená „Customs declaration completed“ u WanbExpress?

Že celní prohlášení pro váš balík je hotové — ještě to není dovozní proclení, které se zobrazuje jako `Custom clearance completed`. Peek zobrazuje oba řádky jako „In transit“.

### Kdo doručuje balíky WanbExpress v Německu, Spojeném království, Itálii nebo USA?

Místní dopravce, kterého může sledování WanbExpress jmenovat spolu s druhým sledovacím číslem. Kód Peeku ukazuje iMile v Německu, řádky InPost ve Spojeném království, síť Poste Italiane v Itálii a místní tranzitní/doručovací střediska v USA; zkontrolujte sledování WanbExpress nebo se zeptejte prodejce.

### Koho kontaktovat kvůli zaseknutému nebo ztracenému balíku WanbExpress?

Nejprve kontaktujte prodejce nebo tržiště, protože zásilku u WanbExpress objednal obchod; při problémech s doručením na poslední míli kontaktujte místního dopravce, jakmile máte jeho sledovací číslo.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvar čísla WNB, sledování, jeho kontrola reCAPTCHA a odkaz otevírající jeden balík, znění skenů a jejich fáze, přenášené skeny iMile u balíku do Německa a řádek další trasy, přenášené pohyby amerického partnera poslední míle a dalších partnerů, přenášené řádky InPost u balíku do Spojeného království a poznámka o nastavení účtu, která nic neposouvá, sken jmenující síť Poste Italiane, časy s posuny UTC, co sledování zobrazuje (doručující dopravce, jeho číslo, fotografie doručení, adresa příjemce), co Peek ponechává a vynechává, a sledovací služby, na které se obrací
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo 3 € za druh zboží do 150 € od 1. července 2026, unijní manipulační poplatek 2 € od 1. listopadu 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh zboží stejně jako clo 3 €, bez ohledu na hodnotu
:::
