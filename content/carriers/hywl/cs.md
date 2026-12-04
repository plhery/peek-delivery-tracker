---
title: Sledování HYWL: TRK čísla a skeny Huiyi Logistics
description: Sledujte balík HYWL (Huiyi Logistics, 汇一物流) z Číny: jak vypadají čísla TRK, co znamenají anglické i čínské skeny a na koho se obrátit.
slug: hywl-sledovani-zasilek
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) je 深圳市汇一物流有限公司, logistická společnost v Šen-čenu v Číně, která posílá balíky do zahraničí pro internetové prodejce. Pokud obchod odeslal vaši objednávku přes HYWL, vaše číslo tvoří TRK a dvanáct dalších znaků, nebo čtyři písmena, dvě číslice, D, čtyři číslice a čtyři písmena: vložte ho do pole výše. Vlastní sledování HYWL je na jejím webu v čínštině a jednotlivé kroky se zobrazují v angličtině, čínštině nebo obojím. HYWL neuvádí společnost, která doručuje ve vaší zemi.

## Sledovací číslo HYWL: jak vypadá

Čísla HYWL mají dva tvary, oba o délce 15 znaků. Se smyšlenými znaky:

| Číslo | Co to je |
| --- | --- |
| `TRK000000000000` | TRK a dvanáct znaků, vždy číslice nebo písmeno od A do F: tvar, který web HYWL uvádí jako příklad. |
| `AAAA00D0000AAAA` | Čtyři písmena, dvě číslice, D, čtyři číslice a čtyři písmena: druhý tvar HYWL. |
| `TRK00000000000` | Pouze jedenáct znaků za TRK: není to formát HYWL. Zkontrolujte, zda nechybí znak. |

Žádný jiný dopravce v katalogu Peeku ani jeden z těchto tvarů nepoužívá, ale oba jsou jen slabou shodou, takže Peek nejprve zkontroluje číslo na sledování HYWL, než ho zařadí pod HYWL (více níže). Mezery, pomlčky a malá písmena v Peeku nehrají roli. Vlastní sledování HYWL čte číslo přesně tak, jak ho napíšete, takže ho tam zadávejte velkými písmeny.

**Kde ho najít.** Prodejce objedná přepravu balíku u HYWL a číslo předá v e-mailu o odeslání nebo na stránce vaší objednávky. Nemůžete ho najít? Podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledování HYWL končící na `?number=` nebo `?trackingNumber=` a číslem otevírá tento konkrétní balík. Vložte celý odkaz do Peeku: přečte číslo a rovnou zařadí balík pod Huiyi Logistics.

## Vysvětlení stavů sledování HYWL

Záznam HYWL dává každému kroku stav i text. Její sledování zobrazuje nahoře stav balíku a poté čas, text a místo každého kroku, od nejstaršího. Stavy:

| Stav HYWL | Co to znamená pro vás | Peek zobrazí |
| --- | --- | --- |
| `Picked Up` | Balík má HYWL. | „Received by carrier“ |
| `In Transit` | Cokoli od odjezdu z místa převzetí HYWL v Číně až po cestu uvnitř vaší země. | „In transit“ |
| `Customs` | Celní krok. Ty obsažené v kódu Peeku oznamují dokončení čínského vývozního celního řízení. | „In transit“ pro tyto, „At customs“ pro všechny ostatní |
| `Out for Delivery` | Na cestě k doručení. | „Out for delivery“ |
| `Delivered` | Doručeno. | „Delivered“ |

Texty říkají více. V pořadí, v jakém je balík dostává:

| Co píše HYWL | Co to znamená pro vás | Peek zobrazí |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) převzala balík. Je to první krok, s městem a kódem pobočky. | „Received by carrier“ |
| `Departed Pickup Point`, `离开收寄点` | Opustil místo, kde jej HYWL převzala. | „In transit“ |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Ve zpracovatelském centru v Číně a poté jeho opuštění. | „In transit“ |
| `邮件到达处理中心`, `邮件离开处理中心` | Přijel do zpracovatelského centra a poté z něj odjel. | „In transit“ |
| `Received by Carrier`, `承运商接收` | Dopravce na lince HYWL převzal balík od HYWL. Nejde o novou zásilku. | „In transit“ |
| `Departure from`, `启运` | Odjel z místa uvedeného v závorce. | „In transit“ |
| `In Transit`, `快件在该国内转运中, 干线中转` | Na cestě. Čínština říká, že se pohybuje uvnitř Číny po hlavní lince. | „In transit“ |
| `Customs Clearance Completed`, `出口清关完成` | Čínské vývozní celní řízení je hotovo. Není to celnice vaší země. | „In transit“ |
| `Departure from International Hub`, `Arrival at Transit Hub` | Opustil mezinárodní uzel a poté dorazil do tranzitního uzlu cestou. | „In transit“ |
| `Arrival at` | Dorazil do cílové země, uvedené kódem v závorce. | „In transit“ |
| `邮件在该国内转运中` | Pohybuje se uvnitř cílové země. | „In transit“ |
| `Arrival at Processing Center`, `Departure from Processing Center` | Ve zpracovatelském centru ve vaší zemi a poté odjezd z něj, s vaším městem v závorce. | „In transit“ |
| `Dispatching`, `出门投递` | Na cestě k doručení. | „Out for delivery“ |
| `Delivered`, `已妥投` | Doručeno. | „Delivered“ |

**Místa.** Kroky HYWL ve vaší zemi uvádějí vaše město a PSČ, a první krok město a kód pobočky. Jako místo každého kroku uvádí Peek jen město, text kroku si ale ponechává PSČ i jméno za „signed by“ nebo 签收人 tak, jak je píše HYWL. Sdílený odkaz ukáže doručení jako „Delivered“ a vynechá ostatní kroky, které uvádějí vaše město a PSČ.

**Kroky ve dvou jazycích.** Když HYWL zapíše krok anglicky a poté čínsky se stejným místem (například `Dispatching`, pak `出门投递`), Peek ponechá jen anglickou polovinu s místem v hranatých závorkách.

**Časy.** Sledování HYWL vypisuje každý čas bez časového pásma. Kroky, jejichž místo je napsáno čínsky nebo leží v Šen-čenu, Kantonu, Tung-kuanu, Chuej-čou či Hongkongu, jsou v pekingském čase: v zimě je 20:00 tam poledne v Londýně a 7:00 ráno v New Yorku.

**Kroky datované dopředu.** Sledovací stránka HYWL uvádí, že její pracovníci zakládají objednávky a udržují sledování v interním systému. Záznam může obsahovat kroky s datem pozdějším než okamžik, kdy se díváte, a sledování HYWL je přesto zobrazuje, a to pod stavem, který může být také napřed. Peek každý takový krok ze sledování HYWL zadrží, dokud jeho čas neuplyne: krok v Číně podle pekingského času, jakýkoli jiný čtený jako UTC. Peek se řídí kroky, které ponechá, nikoli stavem HYWL. Krok datovaný dopředu se ještě nestal, ani `Delivered`.

## Kdo doručuje balíky HYWL

Web HYWL uvádí, že nabízí linky s doručením do zahraničí, ale nejmenuje žádnou společnost, která je doručuje, a sledování HYWL nedává ani název společnosti, ani její číslo pro balík. Kód Peeku rovněž žádnou neuvádí pro žádnou zemi. Peek proto neví, kdo doručuje balíky HYWL v USA, Velké Británii, Irsku, Kanadě ani Austrálii, a nemůže jim balík předat.

Vlastní kroky HYWL vedou až k doručení: `Dispatching`, pak `Delivered`. Peek nenašel žádné dodací lhůty HYWL ani pravidla pro pokusy o doručení, oznámení, výdejní místa či úložní dobu: ta patří doručující společnosti. Pokud se doručení pokazí, zeptejte se prodejce, která společnost vaši objednávku doručuje a jaké je její sledovací číslo, a pak se podívejte na [nezastižený příjemce](guide:missed-delivery).

## Balík HYWL nedorazil nebo sledování stojí

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。“** Sledování HYWL to píše, když nemůže číslo najít nebo neodpovídá: „momentálně nelze získat sledování, zkontrolujte, zda je číslo správné, nebo to zkuste později“. Zkontrolujte číslo znak po znaku velkými písmeny. Pokud se ani po několika dnech nic neobjeví, zeptejte se prodejce, zda byl balík opravdu odeslán.

**„已查到单号，暂无更多轨迹节点。“** „Číslo nalezeno, zatím žádné další kroky sledování“: objednávka existuje, ale HYWL k ní ještě nepřidala žádné kroky. Zeptejte se prodejce, kdy byl balík předán.

**Sledování HYWL ukazuje více než Peek.** Peek zadržuje kroky ze sledování HYWL datované po okamžiku kontroly, takže stránka HYWL může ukazovat kroky, které Peek neukazuje. Zkontrolujte jejich časy: krok datovaný dopředu se ještě nestal. Řiďte se odhadem doručení z obchodu a kontaktujte prodejce, jakmile lhůta uplyne. Více v průvodcích [proč se sledování přestane aktualizovat](guide:tracking-not-updating) a [sledování balíku z Číny](guide:tracking-from-china).

**Nic po `Arrival at`.** Balík dorazil do vaší země. V Irsku a zbytku EU podléhá online objednávka ze zemí mimo EU clu €3 za druh produktu při hodnotě €150 nebo méně (od 1. července 2026) a od 1. listopadu 2026 také unijnímu manipulačnímu poplatku €2 za druh produktu bez ohledu na hodnotu. HYWL neuvádí, kdo je platí. Pokud jste vyzváni k úhradě dovozních poplatků, podívejte se na [balíky zadržené na celnici](guide:customs). Pokud stojí celé dny, zeptejte se prodejce, která společnost ho doručuje a pod jakým číslem.

**`Delivered`, ale nic nedorazilo.** Nejprve zkontrolujte čas kroku: pokud je ještě v budoucnu, krok se nestal. Pokud již uplynul, ozvěte se prodejci a zeptejte se, která společnost doručovala. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno nebo vráceno.** Balík u HYWL objednal prodejce, takže právě prodejce nebo tržiště žádejte o vrácení peněz či nový balík. Viz [ztracené balíky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Kontaktní číslo a zákaznický servis HYWL

Podle stavu z 30. října 2026 je web HYWL v čínštině a určen pro prodejce objednávající zásilky. Uvádí adresu ve čtvrti Yantian v Šen-čenu a nápis 待补充 („bude doplněno“) tam, kde má být telefonní číslo a e-mail.

Balík u HYWL objednal prodejce, a ten je tedy správným kontaktem k vaší objednávce; pokud neodpovídá, obraťte se na tržiště.

## Sledování balíku HYWL přes Peek

[Peek](/) si nemůže být číslem HYWL jistý jen podle jeho tvaru. Přesto ho vložte: Peek sleduje více než 4 500 dopravců. Při přidávání se Peek zeptá sledování HYWL („Checking tracking services…“) a zobrazí „Huiyi Logistics has this parcel.“, když sledování číslo zná. Jinak stiskněte „Change“ a vyberte Huiyi Logistics v sekci „Fits this number“ (najde ho i zadání HYWL nebo 汇一物流), případně u již přidaného balíku použijte „Change carrier“.

Pokud přidáte číslo TRK bez výběru dopravce a HYWL ho ještě neeviduje, Peek zobrazí „Probably Huiyi Logistics“ a „Waiting for Huiyi Logistics’s first scan“ a nadále se dotazuje. Po týdnu vás požádá o kontrolu čísla nebo výběr jiného dopravce.

Peek ukazuje stav, každý krok s jeho místem a cílovou zemi, pokud ji záznam HYWL obsahuje. Kroky v Číně čte v pekingském čase, u ostatních určí čas podle místa nebo úseku cesty a každý čas zobrazuje v časovém pásmu vašeho zařízení, od nejnovějších; na peektracker.com a v aplikacích pro iPhone a Android končí historie řádkem „Times are in your time zone:“ a názvem pásma. Vynechává zemi původu. Dokud je balík na cestě, může trasa na vaší vlastní mapě končit ve vašem městě; sdílené odkazy ji neukazují. HYWL neposkytuje očekávané datum doručení, hmotnost, doručující společnost ani její číslo, jméno odesílatele či příjemce ani potvrzení o doručení, takže Peek nic z toho neukazuje.

Když není sledování HYWL dostupné, zeptá se Peek místo toho sledovacích služeb a zobrazí historii, kterou mají uloženou, jejich slovy. Jejich kopie mohou obsahovat kroky datované dopředu, ale krok datovaný více než hodinu po kontrole Peeku se nikdy nestane stavem balíku. Zkontrolujte proto čas každého kroku.

Peek zůstává u sledování HYWL: pokud vám prodejce dá číslo doručující společnosti, přidejte ho jako samostatný balík. Dokud máte balík otevřený nebo v den doručení se zapnutými oznámeními, kontroluje Peek až každých 10 minut. Se záznamem `Dispatching` nebo `出门投递` ukazuje balík „Out for delivery“ a za stejných podmínek kontroluje Peek až každé 2 minuty, ale jen dokud odpovídá vlastní sledování HYWL, v den tohoto kroku a od 6:00 místního času; dokud odpovídají sledovací služby, je to každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut jen tehdy, když máte balík otevřený nebo zapnutá oznámení. Jinak, a po dvou dnech bez novinek (po 12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“), kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může upozorňovat na každý sken, jen na důležité kroky nebo jen na doručení: „Important steps“ zahrnuje `Dispatching` a `Delivered`, nikoli vývozní celní řízení či třídění HYWL. Peek nemůže za vás kontaktovat HYWL ani prodejce.

## Otázky ke sledování HYWL

### Co je HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), logistická společnost v Šen-čenu v Číně. Uvádí, že byla založena v roce 2013 a posílá balíky do zahraničí pro přeshraniční online prodejce a obchodní firmy. Její čísla začínají na TRK nebo mají D mezi číslicemi.

### Kde mohu sledovat balík HYWL?

V poli výše, nebo na sledování HYWL na szhywl.it.com v čínštině: zadejte číslo velkými písmeny a stiskněte 官网查询. Druhé tlačítko, 17TRACK 查询, otevře stejné číslo ve sledovací službě 17TRACK.

### Co znamenají 出门投递 a 已妥投 ve sledování HYWL?

出门投递 znamená na cestě k doručení, v anglickém znění HYWL `Dispatching`. 已妥投 znamená doručeno: `Delivered`. Zkontrolujte čas kroku: sledování HYWL zobrazuje i kroky datované dopředu, a ty se ještě nestaly.

### Kdo doručuje balíky HYWL v mé zemi?

HYWL to neuvádí a její sledování neposkytuje žádnou doručující společnost ani číslo; kód Peeku také žádnou neuvádí. Zeptejte se prodejce, která společnost doručuje vaši objednávku.

### Koho kontaktovat kvůli chybějícímu balíku HYWL?

Prodejce, u kterého jste objednali: ten balík u HYWL objednal. Web HYWL neuvádí telefonní číslo ani e-mail, pouze 待补充 („bude doplněno“).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – název společnosti, Šen-čen, 2013, zákazníci a služby, doručování do zahraničí, dvě tlačítka sledování, adresa v Yantianu, telefon a e-mail „bude doplněno“
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – veřejné sledování, objednávky a sledování vedené v back office, jeho zprávy, časy vypisované jak byly uloženy, odkaz otevírající jeden balík
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za druh produktu do €150 od 1. července 2026, manipulační poplatek €2 od 1. listopadu 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvary čísel a jejich slabá shoda, odkazy, kódy, formulace a fáze, anglická část dvojjazyčných kroků, místa a PSČ, pekingský čas, zadržování kroků datovaných dopředu, žádná doručující společnost, co Peek zobrazuje a vynechává
:::
