---
title: SpeedX sledování zásilky: stavy, pokusy o doručení, kontakt
description: Sledujte balík SpeedX v USA: jak vypadá sledovací číslo SPX, co znamenají stavy SpeedX, pokusy o doručení, fotografie a jak kontaktovat zákaznickou podporu.
slug: speedx-sledovani-zasilky
published: 2026-12-04
updated: 2026-12-04
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) je doručovací společnost poslední míle, která přiváží online objednávky až ke dveřím ve Spojených státech. Sledujte balík na [tracking.speedx.io](https://tracking.speedx.io/) nebo vložte jeho číslo do pole výše. Číslo pochází z obchodu, ve kterém jste objednali: SpeedX vytvoří štítek pro obchod, takže ho obchod má dříve, než SpeedX dostane samotný balík.

## Sledovací číslo SpeedX: formát a kde ho najít

SpeedX uvádí, že všechna jeho čísla začínají na `SPX`. V praxi je to SPX, tři písmena a pak 12 nebo 18 číslic. Tvary s vymyšlenými znaky:

| Tvar (vymyšlený) | Co to je |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 písmena a 12 číslic (18 znaků) |
| `SPXLGA482910573649182736` | SPX, 3 písmena a 18 číslic (24 znaků) |

Peek ignoruje malá písmena a mezery.

**Kde se nachází.** Hledejte v e-mailu obchodu o odeslání nebo na stránce vaší objednávky. Pokud ho nemůžete najít, SpeedX radí zeptat se prodejce; článek [jak najít sledovací číslo](guide:find-tracking-number) uvádí další místa, kam se podívat. SpeedX vám může posílat také SMS upozornění, když je balík v rozvozu — přihlásíte se k nim na jeho webu.

**Podobná čísla.** `SPX` následované jen číslicemi neodpovídá ani jednomu tvaru. Stejně tak `SPXPH` a číslice: to je SPX Express na Filipínách, jiná společnost. Pokud má číslo `SPX…` o číslici víc nebo míň, porovnejte ho s e-mailem z obchodu. Čísla SpeedX se nikdy nepřekrývají s čísly [UniUni](carrier:uniuni), [GOFO](carrier:gofo) nebo [USPS](carrier:usps). Pokud se číslo stále nenajde, SpeedX doporučuje ověřit ho u obchodníka: váš balík může být u jiné doručovací společnosti poslední míle.

## Co znamenají sledovací stavy SpeedX

Sledovací stránka SpeedX je pouze v angličtině. Toto jsou řádky, se kterými se balík obvykle setká, v pořadí.

| Stav SpeedX | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipping Label Created` | Obchod vytvořil štítek. SpeedX balík zatím nemá. | "Label created" |
| `Pickup Requested` | Obchod objednal u SpeedX vyzvednutí balíku. SpeedX ho zatím nemá. | "Label created" |
| `Parcel Picked Up` | Řidič SpeedX vyzvedl balík v obchodě. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX ho má a třídí v prvním středisku. | "In transit" |
| `In transit to destination facility` | Na cestě mezi středisky SpeedX. | "In transit" |
| `Processing at Transit Facility` | Tříděno v přestupním středisku po cestě. | "In transit" |
| `Arrival at Destination Facility` | Dorazilo do střediska, které obsluhuje vaši oblast. | "In transit" |
| `Processing at Designated Facility` | Tříděno tam na trasu řidiče. | "In transit" |
| `Out for Delivery` | Má ho řidič a dnes je na cestě k vám. | "Out for delivery" |
| `Attempted Delivery: No access` | Řidič se nemohl dostat ke dveřím: brána, bytový dům, stavební práce nebo špatné počasí. | "Delivery attempted" |
| `Delivered` | Doručeno. Stránka doplní, kde byl balík ponechán, například v podatelně, a fotografii. | "Delivered" |
| `Waiting for collection from Parcelshop` | Po rozvozu byl balík uložen v parcelshopu, kde na vás čeká k vyzvednutí. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Balík byl vyzvednut v parcelshopu. | "Delivered" |
| `Parcel Void` | SpeedX označil problém s balíkem. Zeptejte se obchodu. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Balík nebyl nalezen v třídicím středisku. Zeptejte se obchodu. | "Needs attention" |
| `Parcel Disposal` | SpeedX nahlásil problém a nevysvětluje ho. Zeptejte se obchodu, co se bude dít dál. | "Needs attention" |

Dokud sledování ukazuje jen `Shipping Label Created`, SpeedX balík nepřijal: stále ho má obchod nebo jeho sklad.

Pokus o doručení může uvádět i jiné důvody, například `Attempted Delivery:Building Closed/Weekend/Holiday` pro zavřenou firmu; Peek to rovněž zobrazuje jako "Delivery attempted". Pod pokusem SpeedX přidává poznámku o dalším postupu: `The package is undeliverable and schedule to redelivery` znamená, že vyjede znovu, `The package is undeliverable and return to facility` že se vrací do střediska. Peek poznámku zobrazuje za zněním.

Když je poslední událostí problém (`Parcel Void`, `Parcel Disposal`, nenalezený balík), SpeedX ji zařadí do kategorie jako `Last Mile Intercept` nebo `Last Mile Undelivered`. SpeedX je veřejně nevysvětluje: zeptejte se obchodu.

## Doručení SpeedX, pokus o doručení a vyzvednutí

**Balíky ze zahraničí.** SpeedX doručuje i objednávky odeslané ze zahraničí. Jeho přeshraniční služba je dokáže převzít ve velkých letištních uzlech v USA a proclít je přes americkou celnici vlastním celním zastoupením před zatříděním do své doručovací sítě. O clech a kdo je platí čtěte v průvodci [balíky zadržené na celnici](guide:customs).

**Víkendy.** SpeedX doručuje všude, kde působí, v sobotu od 8:00 do 20:00 místního času a v některých oblastech i v neděli ve stejných hodinách. Nenabízí časová okna doručení ani zprávu, když je řidič poblíž.

**Podpis a fotografie.** Většina balíků SpeedX nevyžaduje podpis; zboží s věkovým omezením, jako je alkohol, může vyžadovat dospělého ve věku 21 let nebo více. Pokud není nikdo doma, řidič balík zanechá a vyfotí. Chcete-li fotku vidět, sledujte balík na speedx.io a zadejte své doručovací PSČ (ZIP kód).

**Pokyny a adresa.** SpeedX přijímá pokyny k doručení (kódy bran, kam balík položit, otevírací dobu, telefonní číslo) přes Miles, svého chatbota, se sledovacím číslem. Dostane je i řidič. S řidičem nemůžete mluvit přímo. SpeedX může změnit ulici nebo číslo bytu, pokud se o tom dozví včas; pro jiné město, stát nebo ZIP kód se obraťte na obchodníka.

**Zmeškané doručení.** Pokud byl zaznamenán pokus a myslíte si, že neměl nastat, zkontrolujte adresu na webu obchodu a pošlete opravy nebo pokyny přes chat. SpeedX uvádí, že balík by pak měl být znovu doručen do 1 až 2 pracovních dnů. SpeedX nezveřejňuje, kolik pokusů dělá ani jak dlouho balík uchovává.

**Vyzvednutí.** SpeedX uvádí, že si balík nemůžete vyzvednout v jeho střediscích: musí ho doručit. Některé balíky přesto po rozvozu skončí v parcelshopu: pak historie ukazuje `Waiting for collection from Parcelshop` a balík si vyzvednete tam.

## Balík SpeedX se nehýbe, nebyl doručen nebo se ztratil

**Nehýbe se.** SpeedX vás žádá, abyste kontaktovali prodejce, pokud se stav nezměnil tři pracovní dny. Více o [sledování, které se neaktualizuje](guide:tracking-not-updating).

**Doručeno, ale není tam.** Samotný SpeedX uvádí, že balík bývá občas označen jako doručený dříve, než skutečně dorazí, nebo je ponechán na nečekaném místě kolem nemovitosti. Zkontrolujte fotografii z doručení, potom přední a zadní verandu, podatelnu nebo schránku, garáž, bok domu a krytá místa a zeptejte se ostatních v domácnosti či budově. Napište SpeedX přes Miles a poté kontaktujte obchodníka ohledně dalšího postupu. Viz také [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno, poškozeno nebo chybná adresa.** SpeedX nepřijímá reklamace od příjemců. Obraťte se na obchodníka ohledně reklamace, vrácení peněz nebo náhrady s číslem objednávky, sledovacím číslem a případnými zprávami; při poškození může obchodník požádat o fotky. SpeedX pro to nezveřejňuje žádnou lhůtu.

**Vrácení zboží.** Po doručení jde vrácení zpět přes obchod, u kterého jste nakoupili; SpeedX nesváží balíky z vaší adresy. Pokud ještě nebyl doručen, můžete požádat Miles o zastavení doručení a SpeedX může balík vrátit obchodníkovi.

## Zákaznická linka a chat SpeedX

Kanály SpeedX pro příjemce v USA, jak jsou uvedeny na jeho [stránce podpory](https://speedx.io/customer-service-and-support/):

- **Chat:** Miles, chatbot SpeedX, každý den od 8:00 do 20:00 ET. Otevřete sledování, zadejte své číslo a chat se objeví v dolním rohu obrazovky.
- **Telefon:** 1-949-667-6769, pondělí až pátek od 9:00 do 21:00 EST a o víkendech od 11:00 do 20:00 EST. Tatáž stránka také uvádí, že SpeedX nemá telefonní číslo a odkazuje na Miles, takže počítejte s přesměrováním na chat.
- **E-mail:** speedxops@speedx.io.

## Sledování balíků SpeedX s Peekem

[Peek](/) okamžitě určí SpeedX z čísla SPX kteréhokoli z obou tvarů, nebo z odkazu tracking.speedx.io, který toto číslo obsahuje.

Čte vlastní sledovací stránku SpeedX a zobrazuje stav i každý sken s jeho městem na mapě v čase, kdy ho SpeedX zaznamenal, plus čas doručení a — pokud jej stránka SpeedX uvádí — odhadovaný den doručení. Vynechává doručovací fotografii, takže kvůli fotce se podívejte na stránku SpeedX. Dokud je balík na cestě, může trasa na vaší vlastní mapě končit ve vašem městě; sdílené odkazy ji neukazují. Když SpeedX přidá poznámku, kde byl balík ponechán, řádek doručení ji ponechá tak, jak je zapsána; na sdíleném odkazu se zobrazí jen "Delivered". Ostatní řádky se zobrazují tak, jak je píše SpeedX, včetně `Out for Delivery`. Neexistuje žádné předání jinému dopravci, které by bylo třeba sledovat.

Dokud máte balík otevřený, nebo v den jeho doručení se zapnutými oznámeními, kontroluje Peek až každých 10 minut, nebo až každé 2 minuty od 6:00 místního času v den, kdy SpeedX balík naskenuje do rozvozu, dokud odpovídá vlastní sledování SpeedX (pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak každou hodinu. Může vás upozornit, když se změní stav. Po dvou dnech bez novinek (12 hodin, dokud balík stále ukazuje "Label created" nebo "Received by carrier") kontroluje Peek každou hodinu a každých 6 hodin po sedmi dnech bez novinek ve stavu "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Po čtyřech dnech bez nového skenu, zatímco balík ukazuje "Label created", "Received by carrier" nebo "In transit", Peek uvede, že balík utichl, a odkáže na stránku podpory SpeedX ("Get help from SpeedX"). Balík, který stále ukazuje "Label created", takové upozornění nedostane: Peek uvede "The sender hasn’t handed it to SpeedX yet." Pokud stránka SpeedX neodpovídá, jiné zdroje sledování balíky SpeedX málokdy mají, takže se nic nového nemusí objevit, dokud nezačne odpovídat.

## Otázky o sledování SpeedX

### Je sledování SpeedX důvěryhodné?

Ano. SpeedX je značka společnosti Speed Xpress Inc., doručovací firmy poslední míle založené v roce 2022 v New Yorku, která doručuje pro e-shopy po celých USA. Recenzenti zmiňují mimo jiné balíky z Temu.

### Mohu si svůj balík SpeedX vyzvednout?

Ne u SpeedX: neumožňuje vyzvednutí ve svých střediscích, takže musí balík doručit. Pokud ale sledování zobrazuje `Waiting for collection from Parcelshop`, byl balík po rozvozu ponechán v parcelshopu a vyzvednete si ho tam.

### Jak dlouho trvá doručení se SpeedX?

SpeedX nezveřejňuje dobu doručení pro příjemce. Odesílatelům prodává doručení následující den a do dvou dnů a jakékoli odhadované datum pochází z obchodu, o čemž SpeedX říká, že se nemusí shodovat se skutečným datem.

### Proč moje sledovací číslo SpeedX nefunguje?

Sledovací stránka SpeedX uvádí, že odesílatel možná ještě neposlal údaje o balíku, nebo je číslo chybné. SpeedX doporučuje ověřit číslo u obchodníka, protože balík může být u jiné doručovací společnosti.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – předpona SPX, slovník, SMS, víkendy, podpis, fotky, pokyny, změny adresy, žádné vyzvednutí, zpoždění, balíky označené jako doručené předčasně, reklamace, vrácení, telefon, e-mail, hodiny chatbota
- [SpeedX: Tracking](https://tracking.speedx.io/) – znění stavů, poznámky, kategorie, hlášení neznámého čísla, pouze anglicky
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – poskytovatel poslední míle, štítky vytvářené SpeedX, pokrytí amerických ZIP kódů, služby doručení následující den a do dvou dnů, fotografie jako doklad o doručení
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – balíky ze zahraničí v amerických letištních uzlech, celní zastoupení, třídění do sítě SpeedX
- [SpeedX: About Us](https://speedx.io/about-us/) – založeno v roce 2022 v New Yorku, americká města
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., adresa v New Hyde Park
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – recenzenti zmiňující balíky z Temu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co Peek čte ze SpeedX, co zobrazuje pro každý stav a která čísla rozpoznává
:::
