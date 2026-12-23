---
title: TopYou sledování: čísla TYZR, skeny a kdo doručuje
description: Sledujte balík TopYou (通邮 / SZTY56) z Číny: čísla TYZR…YQ, význam skenů, doručující dopravci (USPS, GOFO, iMile, DPD) a kontakt v Šen-čenu.
slug: topyou-sledovani-zasilek
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 nebo SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, společnost, která uvádí založení v Šen-čenu v roce 2016) je přeshraniční speditér provozující mezinárodní linky z Číny. Vložte své 17znakové číslo nákladního listu `TYZR…YQ` do pole výše (nebo velkými písmeny na `track.szty56.com`) a sledujte ho ze Šen-čenu přes vývoz, let, celnici a předání na poslední míli, například USPS v USA, GOFO ve Francii a Itálii, iMile v Německu nebo DPD v Rakousku.

## Sledovací číslo TopYou: jak vypadá

Čísla nákladních listů TopYou tvoří TYZR, jedno písmeno, deset číslic a YQ, celkem 17 znaků; některá mají na místě R jiné písmeno. Se smyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, písmeno, deset číslic a YQ: nákladní list TopYou. |
| `TYZRA000000017YQ` | Jen devět číslic: neodpovídá tvaru TopYou. Zkontrolujte chybějící číslici. |
| `JXCAB0000000017YQ` | Také končí na YQ, stejně jako nákladní listy jiných čínských speditérů, ale začíná na JXC: číslo [Juxi Express](carrier:juxi-express). |

Mezery a malá písmena nevadí, když číslo vložíte do Peeku. Vlastní sledování TopYou, [track.szty56.com](https://track.szty56.com/), rozlišuje velká a malá písmena, proto tam číslo pište velkými písmeny. Pokud ho v údajích objednávky nemůžete najít, viz [jak najít sledovací číslo](guide:find-tracking-number).

**Druhé číslo.** Záznam TopYou může obsahovat i vlastní číslo doručujícího dopravce, které sledování TopYou zobrazuje.

**Zkopírujte číslo, ne odkaz.** Peek nečte žádný odkaz ze sledování TopYou: vložte samotné číslo.

## Vysvětlení sledovacích stavů TopYou

TopYou píše své skeny anglicky. V pořadí, v jakém je balík dostává:

| TopYou uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Parcel Data Received` | Obchod poslal TopYou údaje o balíku, ale TopYou balík ještě nemá. | „Label created“ |
| `Arrived at the first mile sorting center` | Sklad TopYou v Číně má balík: první sken v rukou TopYou. | „Received by carrier“ |
| `Departed from the first mile sorting center` | Opustil ten sklad. | „In transit“ |
| `Arrived at airport of the original country` | Na letišti, ze kterého odlétá, před letem. | „In transit“ |
| `Departed from Airport to destination country` | Let do vaší země odletěl. | „In transit“ |
| `Arrived at destination airport` | Přistál ve vaší zemi. | „In transit“ |
| `Departed from customs of` | Celnice vaší země ho propustila. TopYou nechává zemi za „of“ prázdnou a Peek slovo „of“ vypouští. | „In transit“ |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | V USA: USPS převzala balík od TopYou po letu. Nejde o novou zásilku. | „In transit“ |

**Novější nákladní listy.** TopYou formuluje část stejných kroků na novějších nákladních listech jinak:

| TopYou uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou má balík v Číně: jeho první sken. | „Received by carrier“ |
| `Shipment arrived at a carrier facility` | Posouvá se dál z prvního skladu TopYou. Balík se znovu nepřijímá. | „In transit“ |
| `Shipment started the customs clearance process at origin` | Čínské vývozní celní řízení, běžný krok před letem. Celnice ho nezadržuje a nejde o dovozní celnici vaší země. | „In transit“ |
| `Shipment arrived in the destination country` | Dorazil do vaší země. | „In transit“ |
| `Shipment started the customs clearance process at destination` | Má ho dovozní celnice vaší země. | „At customs“ |
| `Shipment completed the customs clearance process at destination` | Procleno a na cestě k doručujícímu dopravci. | „In transit“ |
| `Shipment is out for delivery` | Zatím ještě nejde na rozvoz, bez ohledu na formulaci: ve Francii a Itálii označuje předání GOFO v jeho prvním třídicím centru, dny předtím, než vyjede řidič GOFO. | „In transit“ |

**Linky doručované poštou.** Na lince, kterou doručuje pošta vaší země, formuluje TopYou své skeny až k celnici vaší země ještě jinak:

| TopYou uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Accepted by carrier` | TopYou má balík v Číně: jeho první sken. | „Received by carrier“ |
| `Inbound in sorting center` | Zapsáno o pár minut později v prvním skladu TopYou. Ještě se nepohybuje. | „Received by carrier“ |
| `Outbound in sorting center` | Opustil ten sklad. TopYou přidává `, Lastmile Number:` a číslo, pod kterým ho doručuje pošta; Peek tuto koncovku z řádku odstraňuje. | „In transit“ |
| `Received by line-haul`, `Hand over to airline` | Převzato k přepravě, poté předáno letecké společnosti. | „In transit“ |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Mezipřistání na cestě do vaší země. | „In transit“ |
| `Airline arrived at destination country`, `Arrive at destination country` | Dorazil do vaší země. | „In transit“ |
| `Export clearance success` | Čínská vývozní celnice ho propustila. Není zadržován. | „In transit“ |
| `Import clearance success` | Celnice vaší země ho propustila pro poštu. Pošta může stále zobrazovat své vlastní celní skeny. | „In transit“ |
| `Customs Clearance Completed Successfully` | Celnice vaší země ho propustila několik minut po předání doručujícímu dopravci, který balík nyní má. | „In transit“ |

**Skeny doručujícího dopravce.** Po předání může sledování TopYou pokračovat vlastními skeny doručujícího dopravce: skeny USPS u balíku do Spojených států, skeny GOFO ve Francii a Itálii, jako `Arrived at sorting center`, `The package left sorting center` a `Package departed from sorting center` (v některém třídicím centru GOFO nebo při odjezdu z něj: „In transit“), `Arrived at GOFO Regional Destination Facility` (v regionálním depu GOFO: „In transit“) a `The driver is out for delivery` (veze ho řidič GOFO: „Out for delivery“).

V Německu přicházejí skeny iMile jako označení kroku od iMile, čárka a věta od iMile: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (odesláno z centra iMile: „In transit“), `Delivery, Your order has arrived at 【Dortmund01】` (na stanici iMile, odkud se doručuje: „In transit“), `Delivery, Your order has assigned delivery drvier.` (řidič je přidělen, ale ještě nevyjel; překlep pochází od iMile: „In transit“) a `Delivery, Our delivery associate is out for delivery.` (veze ho řidič iMile: „Out for delivery“). Řádek začínající `Delivery` tedy neznamená, že řidič vyjel. Řádek iMile, který balíkem nepohne, například inventura, nechává stav beze změny. Oznámení výdejního místa začínající `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.` znamená, že balík tam čeká na vyzvednutí pomocí vašeho kódu: „Ready for pickup“.

V Rakousku přicházejí skeny DPD v angličtině DPD: `In parcel delivery center` (v doručovacím depu DPD: „In transit“), `In delivery` (veze ho řidič DPD: „Out for delivery“), `Unfortunately, consignee not present. Notification was left.` (nikdo nebyl přítomen a DPD nechalo oznámení: „Delivery attempted“), `Parcel was handed over to Pickup parcel shop` a `Takeover by Pickup parcel shop` (čeká na vás ve výdejním místě DPD Pickup: „Ready for pickup“) a `Parcel was not picked up` (nebyl včas vyzvednut, takže ho DPD posílá zpět odesílateli: „Needs attention“).

Když uplynou dva dny bez nového skenu, zapíše TopYou vlastní řádek `Parcel in transit` („In transit“): je to oznámení od TopYou, ne nový sken, a zatím to neznamená, že vám balík už veze řidič.

## Kdo doručuje balíky TopYou

**Spojené státy.** USPS přebírá balík z linky TopYou po letu a sledování TopYou může pokračovat jeho skeny. Druhé číslo v záznamu TopYou je pak číslo, pod kterým ho sleduje [USPS](carrier:usps).

**Francie a Itálie.** Doručovat může GOFO: [GOFO France](carrier:gofo-fr) nebo [GOFO Italy](carrier:gofo-it). Sledování TopYou zobrazuje předání jako `Shipment is out for delivery` a potom skeny GOFO.

**Německo.** Doručovat může [iMile](carrier:imile) a sledování TopYou pak pokračuje skeny iMile.

**Rakousko.** Doručovat může [DPD Austria](carrier:dpd-at) a sledování TopYou pak pokračuje skeny DPD.

**Jinde.** Záznam TopYou může uvést číslo doručujícího dopravce, ale ne jeho název, a název linky TopYou, po které balík jede, vám to také neřekne: linka může nést název jiného dopravce. Na lince doručované poštou končí číslem pošty také řádek `Outbound in sorting center`, za textem `Lastmile Number:`. Zeptejte se proto prodejce, která společnost vaši objednávku doručuje.

## Balík TopYou nedorazil nebo sledování stojí

**Uvízl na `Shipment started the customs clearance process at destination`.** Balík má celnice vaší země. Pokud po vás požadují dovozní poplatky, které v EU nyní zahrnují manipulační poplatek 2 € za druh zboží (platný od 1. listopadu 2026), viz [balíky zdržené na celnici](guide:customs); pokud tam zůstává celé dny, napište prodejci. Více v [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Nic po `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` nebo `Import clearance success`.** Balík by měl mít doručující dopravce. Podívejte se po jeho čísle ve sledování TopYou nebo se zeptejte prodejce, který dopravce doručuje a pod jakým číslem. Souvislosti v [sledování balíku z Číny](guide:tracking-from-china).

**Nenalezeno nebo zatím žádné skeny.** Sledování TopYou odpovídá 查询不到 (nenalezeno) u čísla, které nezná, a před prvním skenem může odpovídat 暂无轨迹信息 (zatím žádné sledovací údaje). Peek tehdy zobrazí „Waiting for TopYou“ a pokračuje v kontrole; pokud TopYou číslo nezná ani o dva dny později a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. Peek pozná z odpovědi TopYou, kdy TopYou zásilku eviduje, ale ještě ji nenaskenovalo. TopYou tehdy číslo zná: Peek dál kontroluje a zobrazuje „Waiting for TopYou“ bez výzvy ke kontrole čísla. Pokud TopYou jeden den nebo déle zobrazuje pouze `Parcel Data Received`, Peek napíše „The sender hasn’t handed it to TopYou yet.“ Zeptejte se obchodu, kdy ho odešle. Zkontrolujte číslo znak po znaku podle zprávy od prodejce; pokud po několika dnech nic nepřijde, zeptejte se prodejce, zda byl balík skutečně odeslán.

**Doručeno, ale nic nepřišlo.** U amerického balíku doručovaného USPS: zeptejte se na své poště a poté napište prodejci. Více v [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno nebo vráceno.** Balík u TopYou objednal prodejce, takže o vrácení peněz nebo nový balík žádejte prodejce nebo tržiště. Viz [ztracené balíky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Kontaktní číslo TopYou a zákaznický servis

K 23. prosinci 2026 uvádí web TopYou, [szty56.com](https://www.szty56.com/), telefonní číslo v Šen-čenu, +86 755 8181 9898 (0755-81819898 v rámci Číny), infolinku +86 180 2584 4454, e-mail `2543370662@qq.com` a provozní dobu od 9:00 do 18:00 v pracovní dny bez časového pásma. Neuvádí žádnou službu pro příjemce: jeho zákazníky jsou obchody, které s ním posílají. Prodejce balík u TopYou objednal a je tím, na koho se s objednávkou obrátit; pokud prodejce neodpovídá, obraťte se na tržiště.

## Sledování balíku TopYou v Peeku

[Peek](/) rozpozná číslo TopYou podle jeho tvaru: TYZR, písmeno, deset číslic a YQ, který žádný jiný dopravce v jeho katalogu nepoužívá. S jiným písmenem na místě R jde jen o slabou shodu: Peek zobrazí „Checking tracking services…“ a zeptá se sledování TopYou, zda číslo zná. Peek se sledování TopYou ptá jen na čísla těchto dvou tvarů. Pokud máte jen číslo doručujícího dopravce, vložte místo toho to: Peek sleduje více než 5 500 dopravců.

Peek čte vlastní sledování TopYou a zobrazuje stav, každý sken slovy TopYou nebo dopravce, kterého přeposílá, cílovou zemi a hmotnost ze záznamu TopYou. Místo, které tvoří jen název země, se u vlastních skenů TopYou vynechává, aby letištní sken v Číně nevypadal, že se odehrál ve vaší zemi. Když záznam TopYou označí balík jako doručený nebo vrácený, Peek zobrazí „Delivered“ nebo „Returned to sender“, i když to slova posledního skenu neříkají. Vlastní skeny TopYou používají pekingský čas. U přeposílaných skenů doručujícího dopravce neuvádí sledování TopYou vždy správné časové pásmo, takže Peek jejich čas určí; všechny pak zobrazuje v časovém pásmu vašeho zařízení. Očekávané datum doručení chybí: TopYou žádné nedává.

Když záznam TopYou obsahuje číslo doručujícího dopravce, Peek ho vyzkouší u pošty vaší země, pokud jde o platné mezinárodní poštovní podací číslo (dvě písmena, devět číslic se správnou kontrolní číslicí, dvě písmena), nebo jinak u jediného dopravce, kterému daný tvar určitě patří, pokud Peek čte vlastní sledování toho dopravce. Jakmile ten dopravce ukáže sken alespoň tak čerstvý jako nejnovější sken TopYou, Peek sleduje balík tam a zobrazuje obě čísla, přičemž skeny TopYou zůstávají v historii. Číslo, které Peek nemůže přiřadit jedinému dopravci, například samotných 20 číslic používaných USPS a dalšími, se nezkouší: Peek zůstává u sledování TopYou, které může zobrazovat i skeny doručujícího dopravce.

Peek kontroluje až každých 10 minut, dokud máte balík otevřený, nebo v den doručení se zapnutými oznámeními (jinak každou hodinu), a každou hodinu, jakmile se TopYou odmlčí: po 12 hodinách bez nového skenu, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“, nebo po dvou dnech v kterémkoli jiném kroku a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Jakmile je balík na rozvozu, kontroluje až každé 2 minuty: v ten den od 6:00 místního času, dokud odpovídá vlastní sledování TopYou. Přes sledovací služby kontroluje každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den, kdy je balík na rozvozu, dokud máte balík otevřený nebo zapnutá oznámení. Když doručení převezme jiný dopravce, Peek sleduje tempo dopravce, který balík doručuje. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, jen důležité kroky nebo „Delivery only“. „Important steps“ (doručení, výdej, celnice, neúspěšné pokusy a vratky) vás upozorní na celnici vaší země (`Shipment started the customs clearance process at destination`), na řádek GOFO `The driver is out for delivery` a řádek iMile `Delivery, Our delivery associate is out for delivery.` a na doručení, ale ne na vývozní proclení v Číně, let, propuštění z celnice ani na `Shipment is out for delivery`. Peek nemůže za vás kontaktovat TopYou ani prodejce.

## Otázky ke sledování TopYou

### Co je TopYou (通邮 / SZTY56)?

Je to 深圳市通邮物流科技（集团）股份有限公司, zvaná také 通邮集团, Tongyou nebo SZTY56, přeshraniční speditér v čínském Šen-čenu. Uvádí, že byla založena v roce 2016, má pobočky a třídicí centra v Šen-čenu, Kantonu, Šanghaji a dalších čínských městech a odbaví přes 800 000 objednávek denně.

### Jak vypadá sledovací číslo TopYou a proč nebylo nalezeno?

Nákladní listy TopYou mají 17 znaků: `TYZR` (nebo `TYZ` a další písmeno), jedno písmeno, deset číslic a `YQ`. Sledování TopYou na track.szty56.com rozlišuje velikost písmen a odpovídá 查询不到 u neznámého čísla nebo 暂无轨迹信息 před prvním skenem.

### Proč TopYou zobrazuje mou zemi dřív, než balík opustí Čínu?

Protože sledování TopYou připisuje cílovou zemi ke svým vlastním skenům už na odletovém letišti. Řiďte se textem: `Arrived at airport of the original country` znamená, že balík stále čeká na let.

### Kdo doručuje balíky TopYou v USA, Evropě a jinde?

Ve Spojených státech balík po letu přebírá USPS. Ve Francii a Itálii to může být GOFO, v Německu iMile a v Rakousku DPD. Jinde může záznam TopYou zobrazit druhé sledovací číslo bez názvu dopravce: zeptejte se prodejce, která společnost doručuje.

### Jak kontaktovat TopYou kvůli opožděnému nebo ztracenému balíku?

Zeptejte se nejprve prodejce nebo tržiště, protože zásilku u TopYou objednal obchod. Web TopYou szty56.com uvádí telefonní číslo v Šen-čenu (+86 755 8181 9898, pracovní dny 9:00–18:00), ale žádnou podporu pro příjemce.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefon, provozní doba
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – založeno 2016, pobočky, objednávky denně, služby
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – sledování TopYou
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – unijní manipulační poplatek 2 € od 1. listopadu 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh zboží prodaného na dálku, bez ohledu na hodnotu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – název společnosti a další názvy, tvar čísla TYZR, velká písmena ve sledování TopYou, žádné odkazy čtené Peekem, formulace skenů a jejich fáze, cílová země vedle vlastních skenů TopYou, pekingský čas a časová pásma přeposílaných skenů, převzetí USPS v USA, GOFO ve Francii a Itálii, iMile v Německu a DPD v Rakousku, přeposílané skeny doručujícího dopravce a oznámení výdejního místa, druhé číslo, číslo Lastmile na poštovní lince a název linky, neznámá čísla a čísla bez skenů, údaje o balíku předtím, než ho TopYou má, co Peek zobrazuje a jak balík předává
:::
