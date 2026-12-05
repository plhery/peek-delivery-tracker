---
title: Paack sledování zásilky: číslo objednávky, PSČ a časy
description: Sledujte balík Paack podle čísla objednávky a PSČ: časová okna doručení, významy stavů, PaackGo Points, čísla Evri PK a spojení se společností Colis Privé.
slug: paack-sledovani-zasilky
published: 2026-12-04
updated: 2026-12-04
---

Paack je dopravce poslední míle pro e-shopy. Společně se společností Colis Privé, která od ledna 2027 postupně přebírá značku Paack, působí ve Španělsku, Portugalsku, Francii, Belgii a Lucembursku. Sledujte svůj balík a zjistěte předpokládaný den i časové okno doručení zadáním čísla objednávky (nebo čárového kódu na štítku) spolu s doručovacím PSČ na sledovací stránce Paack, nebo vložte číslo do pole výše a vyberte Paack.

## Sledovací číslo Paack: kde ho najít

Sledovací stránka Paack vyžaduje číslo objednávky, nebo číslo čárového kódu na štítku balíku, spolu s doručovacím PSČ. Většina čísel Paack jsou vlastní čísla objednávek obchodu nebo čárové kódy štítků, takže nemají pevný tvar: hledejte v e-mailech obchodu o objednávce a odeslání, případně na štítku. Nemáte číslo? Zeptejte se obchodu nebo se podívejte, [jak najít sledovací číslo](guide:find-tracking-number).

Bez pevného tvaru může číslo objednávky vypadat jako číslo jiného dopravce (vymyšlené příklady):

| Číslo objednávky | Čemu se podobá |
| --- | --- |
| `123456789AB` | Písmena a číslice: žádný konkrétní dopravce. |
| `12345678` | 8 číslic: také tvar Mondial Relay, [Colisweb](carrier:colisweb) a Heppner. |
| `123456789012` | 12 číslic: také [FedEx](carrier:fedex), MRW, BRT a další. |

Pokud obchod uvádí, že objednávku doručuje Paack, patří číslo Paacku bez ohledu na jeho tvar.

Chybné číslo nebo PSČ vrátí hlášení `Order not found. Incorrect order number or postal code.`

## Co znamenají sledovací stavy Paack

Stránka Paack shrnuje cestu do čtyř kroků (údaje o objednávce přijaty, v distribučním centru Paack, v doručování, doručeno) a historie přidává mezikroky. Peek zobrazuje každý krok vlastními slovy:

| V Peeku | Co to znamená pro vás |
| --- | --- |
| `Shipment information received` | Obchod poslal Paacku údaje o vaší objednávce. Paack balík zatím nemá. |
| `Shipment collected` | První sken balíku u Paacku, v distribučním centru. |
| `In transit` | Paack ho má; ještě není v rozvozu. |
| `Courier assigned` | K doručení byl přidělen kurýr. Zpráva se objevuje znovu před každým novým pokusem. |
| `Out for delivery` | U kurýra, v zobrazeném časovém okně. |
| `Delivery attempt failed`, `Delivery issue` | Tentokrát nedoručeno: kurýr nemohl doručit, nebo byl váš PaackGo Point zavřený, plný či balík odmítl. |
| `New delivery attempt scheduled` | Paack to zkusí znovu v novém zobrazeném časovém okně. Pokud ho Paack naplánuje v přesný okamžik neúspěšného pokusu, je součástí toho kroku a Peek ho nezobrazí zvlášť. |
| `Ready for pickup` | Čeká na výdejním místě PaackGo Point; stránka Paack uvádí poslední den k vyzvednutí. |
| `Delivered` | Doručeno, nebo vyzvednuto v PaackGo Point. |
| `Returning to sender`, `Returned to sender` | Vrací se do obchodu, nebo je už zpět: například nevyzvednuto včas, odmítnuto nebo nezaplaceno v PaackGo Point. |
| `Shipment exception` | Problém s balíkem, například poškození nebo ztráta v PaackGo Point: kontaktujte obchod. |

## Časová okna doručení Paack a PaackGo Points

**Časové okno.** Stránka Paack uvádí předpokládaný den a časové okno doručení v místním čase doručovací adresy. Po neúspěšném pokusu platí zobrazené okno pro nový pokus.

**PaackGo Points** jsou výdejní místa Paack. Jakmile tam balík dorazí, stránka Paack zobrazí název a adresu místa, poslední den k vyzvednutí, vyzvedávací kód a QR kód. Pokud ho včas nevyzvednete, vrátí se zpět do obchodu.

## Balík Paack má zpoždění, nebyl doručen nebo je poškozený

Nakupovali jste v obchodě, nikoli u Paacku, takže vrácení peněz, reklamace i zrušení vyřizuje obchod:

- **Zpožděný nebo stojí na místě:** podívejte se, [proč se sledování přestane aktualizovat](guide:tracking-not-updating), a pak se zeptejte obchodu.
- **Vráceno do obchodu nebo nemáte sledovací číslo:** zeptejte se obchodu.
- **Ztracený nebo poškozený:** kontaktujte obchod.
- **Doručeno, ale balík tu není:** zeptejte se členů domácnosti a sousedů, potom obchodu. Více v průvodci [doručeno, ale neobdrženo](guide:delivered-not-received).

## Sledování balíku Paack s Peekem

[Peek](/) označí Paack rovnou u čísel s `PK` a 18 číslicemi — jde o číslo na balících, které Paack doručuje pro Evri International — a sleduje je bez PSČ. Rovnou označí Paack také u čísla štítku s `5340` a dalšími 14 číslicemi nebo s `94501369` a dalšími 15 číslicemi, které se na balících Paack objevuje. U čísla balíku SHEIN — `C` nebo `E`, šestimístné datum (rok, měsíc, den) a dalších 8 číslic — nabídne "Change" dopravce Paack pod "Fits this number". Ostatní čísla Paack nemají vlastní tvar a Peek se nemůže Paacku zeptat, zda nějaké zná. Jakékoli jiné číslo s písmeny obvykle nedostane žádného dopravce ("Peek looks it up when you track"); číslo složené jen z číslic může být nabídnuto jinému dopravci s tímto tvarem. Klepněte na "Change" a vyberte Paack, nebo vložte odkaz na sledovací stránku Paack obsahující `tracking_number=` z mydeliveries.paack.app nebo paack.co/shipments/tracking.

Poté vyplňte "Delivery postcode". Pole je označené jako volitelné, protože číslo `PK` žádné nepotřebuje, ale ostatní objednávky Paack zobrazí jen s ním a PSČ obsažené v odkazu se nepoužívá. Číslo `PK` bez PSČ se sleduje přes Evri International; s PSČ se Peek nejprve zeptá vlastní stránky Paack a přejde na Evri International, pokud Paack dvojici nenajde nebo neodpoví. Pokud jste už PSČ dříve zadali, Peek ho nabídne pod polem ("Use …") při přidání balíku i v "Change carrier". Paack odpoví jen tehdy, když oba údaje souhlasí, takže chybná dvojice vypadá jako neznámé číslo. PSČ se odesílá Paacku a v případě potřeby sledovacím službám. Peek převede číslo na velká písmena a odstraní mezery, tečky a pomlčky: pokud se nic neobjeví, vyzkoušejte i stránku Paack s číslem přesně tak, jak je zapsané.

Uvidíte stav, historii a předpokládaný den i časové okno podle místního času doručovací adresy (čas Kanárských ostrovů u PSČ začínajících 35 nebo 38). Časy v historii se zobrazují ve vašem časovém pásmu: na peektracker.com i v aplikacích pro iPhone a Android toto pásmo uvádí řádek pod historií ("Times are in your time zone: …"). U PaackGo Point by měl Peek zobrazit jeho název a adresu (zatím neověřeno na skutečném balíku), nikdy však vyzvedávací kód, QR kód ani lhůtu: pro ty otevřete stránku Paack. Kroky se zobrazují vlastními slovy Peeku; vyzvednutí v PaackGo Point se ukáže jako "Delivered". Paack u skenů neuvádí místo a nejmenuje jiného dopravce, takže Peek žádného dalšího nesleduje. U čísla `PK` ale historie pochází ze sledování Evri International, v jeho znění a včetně míst. Název obchodu se vynechává a vaše adresa se nezobrazuje; vaše jméno se zobrazí pod "Recipient" na stránce vašeho balíku, nikdy na sdíleném odkazu. Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, kontroly běží až každých 10 minut, nebo každé 2 minuty v den, kdy Paack balík naskenuje do rozvozu, od 6:00 místního času nebo, pokud Paack uvádí časové okno, od půl hodiny před jeho začátkem, dokud odpovídá vlastní sledování Paacku nebo Evri (pouze přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak každou hodinu. Peek vás může upozorňovat na každý sken, důležité kroky nebo jen v den doručení. Po dvou dnech bez novinek (12 hodin, dokud balík stále ukazuje "Label created" nebo "Received by carrier") kontroluje Peek každou hodinu a každých 6 hodin po sedmi dnech bez novinek ve stavu "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu.

## Otázky o sledování Paack

### Jak zjistím své časové okno doručení u Paacku?

Zadejte číslo objednávky a doručovací PSČ na sledovací stránce Paack (nebo přidejte obojí v Peeku): Paack zobrazí předpokládaný den doručení a místní časové okno a při naplánování nového pokusu je aktualizuje.

### Proč Paack žádá moje PSČ a proč hlásí "Order not found"?

Paack bere číslo objednávky a doručovací PSČ jako dvojici — pokud je jedno z nich chybné nebo patří k jiné adrese, Paack vrátí `Order not found`. Bez PSČ lze v Peeku sledovat jen čísla `PK` + 18 číslic (od Evri International).

### Co znamená, když Paack přeplánuje doručení?

Po neúspěšném pokusu o doručení domů (`Delivery attempt failed`) nebo při zavřeném či plném PaackGo Point (`Delivery issue`) naplánuje Paack další pokus o doručení a aktualizuje předpokládané časové okno na své sledovací stránce.

### Jak funguje vyzvednutí v PaackGo Point?

Jakmile balík dosáhne stavu `Ready for pickup`, sledovací stránka Paack zobrazí název a adresu PaackGo Point, poslední den k vyzvednutí, vyzvedávací kód a QR kód. Balíky nevyzvednuté do lhůty se vracejí do obchodu.

### Co je Paack a jak souvisí s Colis Privé?

Paack je e-commerce dopravce poslední míle, který se v létě 2026 spojil se společností Colis Privé, aby působil pod jednotnou značkou Paack zaváděnou postupně od ledna 2027 ve Francii, Belgii, Lucembursku, Španělsku a Portugalsku. Do té doby podle Colis Privé pokračují doručování i sledování jako dosud: sledujte balík u dopravce, kterého uvádí váš obchod.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. října 2026: spolu od léta 2026, jedna značka od ledna 2027, pět zemí, doručování a sledování jako obvykle
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – číslo objednávky nebo čárový kód štítku s PSČ, hlášení nenalezeno, tvary čísel, kroky a formulace, které Peek ukládá, časové okno doručení, PaackGo Points
:::
