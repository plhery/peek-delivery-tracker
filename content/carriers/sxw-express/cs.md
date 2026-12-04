---
title: SXW Express sledování: čísla SXW, stavy a kdo doručuje
description: Sledujte zásilku SXW Express (Shengxingwang) ze Šen-čenu: formát čísla SXW, vlastní sledování SXW, význam stavů, celní poplatky a na koho se obrátit.
slug: sxw-express-sledovani-zasilky
published: 2026-11-29
updated: 2026-11-29
---

SXW Express je název, který Peek používá pro Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), logistickou společnost ze Šen-čenu v Číně, která přepravuje zásilky do zahraničí pro firmy a internetové prodejce. Pokud čínský obchod poslal vaši objednávku přes SXW, hledejte číslo tvořené písmeny SXW a dvanácti číslicemi — formát, který Peek zná jako SXW — a vložte jej do pole výše. Můžete jej ověřit i na vlastním sledování SXW, které se otevírá z pole „Express Tracking“ na webu sxwexpress.cn. Peek čte totéž sledování za vás.

## Sledovací číslo SXW Express: jak vypadá

Web SXW žádný formát čísla neuvádí. Tvar, který Peek zná jako SXW Express, je SXW a dvanáct číslic, celkem 15 znaků. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `SXW000000000017` | SXW a dvanáct číslic: formát SXW Express. Peek určí SXW Express okamžitě. |
| `SXW00000000017` | Jen jedenáct číslic: není to formát SXW. Zkontrolujte, zda nechybí číslice. |
| `GFUS00000000000017` | GFUS a čtrnáct číslic: číslo [GOFO Express](carrier:gofo). Záznam SXW jej může uvést u zásilky do USA (viz níže). |

Mezery, pomlčky a malá písmena při vložení čísla do Peeku nevadí.

**Kde jej najít.** Zásilku u SXW objednává prodejce a číslo vám předá. Pokud jej nemůžete najít, podívejte se na [jak najít sledovací číslo](guide:find-tracking-number) (v angličtině).

**Kontrola na webu SXW.** Na domovské stránce sxwexpress.cn má záložka „Express Tracking“ pole s nápisem „Enter your tracking number here!“ a tlačítko „Track“. Výsledek se otevře na nové kartě ve vlastním sledování SXW v čínštině; toto sledování má i anglickou stránku. Vedle pole je logo 17TRACK, které odkazuje na samostatnou službu 17TRACK — nejde o vlastní sledování SXW.

## Význam stavů sledování SXW Express

Většina kroků ve sledování SXW je v angličtině; tři jsou v čínštině a Peek je zobrazuje anglicky. Zde jsou hlavní z nich:

| Sledování SXW uvádí | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Parcel Data Received` | Prodejce odeslal údaje o zásilce. Zásilku zatím nikdo fyzicky nemá. | „Label created“ |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Znamená, že elektronické informace o zboží byly přijaty: totéž zapsané vlastním systémem SXW. | „Label created“ |
| `到达收货点` → `Arrived at the receiving point` | Znamená, že zásilka dorazila na sběrné místo: SXW ji má. Jde o první sken v jejich rukou. | „Received by carrier“ |
| `Parcel picked up` | Zásilka byla převzata: první sken na přepravní lince, která ji veze. | „Received by carrier“ |
| `货物离开操作中心` → `Goods leave the operation center` | Znamená, že zboží opustilo provozní centrum: vlastní centrum SXW. | „In transit“ |
| `Parcel received at Shenzhen Sorting Centre.` | Zásilku převzalo třídicí centrum v Šen-čenu. | „In transit“ |
| `Parcel processed at Shenzhen Sorting Centre.` | Zpracováno v tomto centru. | „In transit“ |
| `Parcel departure in Shenzhen Sorting Centre.` | Na cestě pryč z tohoto třídicího centra. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Zásilka opustila tranzitní středisko a pokračuje dál. | „In transit“ |
| `Customs declaration completed` | Vývozní celní prohlášení v Číně je hotové před odletem. Jde o čínskou celnici, nikoli celnici ve vaší zemi, a zásilka není zadržena. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Letadlo opouští letiště v Číně po vývozním odbavení. | „In transit“ |

**Čínské a anglické řádky.** Čínské řádky pocházejí z vlastního systému SXW a většina anglických z přepravní linky, která zásilku přepravuje. Dva řádky proto mohou říkat téměř totéž: `货物电子信息已经收到` i `Parcel Data Received` znamenají přijetí údajů a `到达收货点` i `Parcel picked up` znamenají, že zásilku už někdo převzal.

**Další řádky.** Sledování SXW může zobrazit i kroky, které v této tabulce nejsou. Peek je podle textu zařadí, kde může, a zobrazí je tak, jak je zapsal systém SXW.

**Časy.** Časy v Číně čte Peek jako pekingský čas a zobrazuje je v časovém pásmu vašeho zařízení; od prvního řádku, jehož místo končí kódem jiné země, ponechává místní čas dané země. V zimě odpovídá 20:00 v Pekingu 13:00 v Paříži nebo Berlíně, 12:00 v Londýně a 7:00 v New Yorku. Krok datovaný po okamžiku kontroly (v pekingském čase) čeká, až jeho čas nastane.

## Kdo doručuje zásilky SXW Express

Web SXW uvádí, že nabízí „DDU/DDP door-to-door delivery“ a „local last-mile delivery“, a že jeho síť pokrývá Evropu, Ameriku, jihovýchodní Asii, Blízký východ a Afriku. Seznam produktů jmenuje linky UPS z Hongkongu, „ARAMEX Special Line“, „Middle East and Europe small package“ a „US Express Mail Small Packet“. Neuvádí však, která společnost zásilku doručí ve vaší zemi.

**Co ukazuje kód Peeku.** U zásilky do USA může záznam SXW vedle vlastního čísla uvést i číslo [GOFO Express](carrier:gofo) (GFUS a čtrnáct číslic). Když se tak stane, Peek uvede GOFO Express jako doručující společnost („Delivery with GOFO Express“) a zobrazí její číslo a odkaz na sledování GOFO. Jedinou výjimkou je záznam, jehož přepravní kanál jmenuje jinou společnost, například UPS: tehdy Peek žádnou doručující společnost neuvádí. Dokud GOFO zásilku eviduje, ale ještě ji neskenovalo, řádek zobrazuje „Announced to GOFO Express, not received yet“. Jakmile vlastní sledování GOFO ukáže sken stejně nový nebo novější než poslední sken SXW, Peek sleduje zásilku tam. Když přepravní kanál záznamu uvádí [Swiss Post](carrier:swiss-post) s platným číslem Swiss Post pro zásilku do Švýcarska nebo Lichtenštejnska, předá Peek sledování švýcarské poště stejným způsobem.

**Pokusy o doručení a vyzvednutí.** Řídí se pravidly doručující společnosti a web SXW žádná neuvádí. Zeptejte se prodejce, která společnost doručuje, a vyžádejte si její sledovací číslo; viz také [nezdařené doručení](guide:missed-delivery) (v angličtině).

**Celní poplatky v EU.** Od 1. července 2026 podléhá zboží zakoupené online mimo EU v zásilkách do 150 € jednotnému clu 3 € za každý druh položky. Od 1. listopadu 2026 se navíc platí unijní manipulační poplatek 2 € za druh položky bez ohledu na hodnotu. Položkou se zde rozumí zboží v zásilce se stejným celním zařazením a popisem (a původem, kde se musí deklarovat) bez ohledu na počet kusů. Co a jak se platí ve Velké Británii, Irsku, USA, Kanadě a Austrálii najdete v průvodci [zásilky zadržené na celnici](guide:customs) (v angličtině).

## Zásilka SXW Express nedorazila nebo se sledování zastavilo

**Pouze `Parcel Data Received` nebo `货物电子信息已经收到`.** Prodejce zásilku vytvořil, ale nikdo ji zatím nenaskenoval. Pokud po několika dnech nepřibude žádný krok, zeptejte se prodejce, zda ji skutečně odeslal.

**„Waiting for SXW Express“.** Peek pro vaše číslo zatím nemá žádný krok: sledování SXW je nezná, nemá k němu žádné kroky nebo obsahuje jen předem zapsané kroky a sledovací služby, kterých se Peek ptá, nemají také nic. Peek dál kontroluje. Když SXW zásilku eviduje bez skenu nebo má jen kroky zapsané dopředu, Peek dál ukazuje „Waiting for SXW Express“. Když číslo nezná ani SXW, ani sledovací služby, Peek nejprve ukazuje „Waiting for SXW Express“ a po dvou dnech „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Porovnejte číslo se zprávou od prodejce: SXW a dvanáct číslic.

**`Customs declaration completed`.** Jde o vývozní celní prohlášení v Číně před odletem, nikoli o celnici ve vaší zemi. Zásilka není zadržena, takže Peek zobrazuje „In transit“. Pokud budete později vyzváni k úhradě dovozních poplatků, viz [zásilky zadržené na celnici](guide:customs) (v angličtině).

**Celé dny žádný nový krok.** Pokud Peek zobrazuje číslo GOFO Express, zkontrolujte sledování GOFO. Jinak se řiďte odhadem doručení z obchodu a po jeho uplynutí kontaktujte prodejce. Více v [proč se sledování neaktualizuje](guide:tracking-not-updating) a [sledování zásilky z Číny](guide:tracking-from-china) (v angličtině).

**Doručeno, ale nic nepřišlo.** Obraťte se na doručující společnost a na prodejce. Více v [doručeno, ale neobdrženo](guide:delivered-not-received) (v angličtině).

**Ztraceno nebo vráceno.** Zásilku u SXW objednal prodejce, proto žádejte vrácení peněz nebo novou zásilku u prodejce či na tržišti. Viz [ztracené zásilky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender) (v angličtině).

## Kontakt a zákaznický servis SXW Express

Web SXW, sxwexpress.cn, neuvádí žádné telefonní číslo, e-mail ani poštovní adresu. Stránka „Contact US“ obsahuje jen nadpis a nic víc a panel „Online Support“ je prázdný. Přihlášení na webu slouží jen zákaznickým účtům u SXW: ke sledování zásilky jej nepotřebujete.

Zákazníkem SXW je prodejce, proto se ohledně objednávky obraťte nejprve na něj a pokud neodpovídá, na tržiště. U zásilky doručované v USA společností GOFO Express se na samotné doručení ptejte přímo u GOFO.

## Sledování zásilky SXW Express v Peeku

[Peek](/) okamžitě určí SXW Express u čísla složeného z SXW a dvanácti číslic s popiskem „Detected carrier“. Žádný jiný dopravce v katalogu Peeku tento formát nepoužívá. Pokud vám prodejce dal číslo jiného tvaru, vložte jej stejně: Peek sleduje přes 4 500 dopravců. Chcete-li číslo přiřadit k SXW ručně, klepněte na „Change“ a vyhledejte SXW Express (najde jej i zadání Shengxingwang nebo 胜兴旺), případně použijte „Change carrier“ u již přidané zásilky.

Peek se ptá přímo vlastního sledování SXW, které otevírá pole na sxwexpress.cn, bez účtu, PSČ i telefonního čísla. Zobrazuje stav, každý krok s místem, pokud jej sledování uvádí, a cílovou zemi. Vynechává jména, adresu, PSČ, hmotnost, počet kusů, referenci zákazníka, platební údaje, podpis a doklad o doručení, které záznam může obsahovat. Sledování SXW neuvádí datum doručení, takže Peek žádné nezobrazuje.

Peek zadrží každý krok datovaný po okamžiku kontroly a každý krok zapsaný více než 12 hodin před časem, který uvádí, nebo více než 6 hodin před ním ve stejnou sekundu jako takový krok: kroky zapsané dopředu jsou plány, nikoli skeny. Historie pak až do doručení nebo vrácení začíná větou „SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ a volba „Show them“ zobrazí tyto kroky šedě, každý s „Predicted for“ a datem, dokud je ten den před námi, a s „Written in advance for“, když už minul. Takový krok se nikdy nepočítá jako sken: nemění stav ani neposílá upozornění. Je-li mezi těmito kroky doručení, jehož čas nastal, a žádný sken neříká, že byl balík doručen nebo vrácen, přidá Peek pod stav „SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Když sledování SXW vaše číslo nezná nebo není dostupné, Peek se zeptá sledovacích služeb a zobrazí jejich kopii kroků jejich vlastními slovy.

Kromě výše uvedených předání na GOFO Express a Swiss Post zůstává Peek u sledování SXW. Pokud vám prodejce sdělí číslo doručující společnosti, přidejte jej do Peeku jako samostatnou zásilku.

Dokud máte zásilku otevřenou nebo v den doručení se zapnutými oznámeními, kontroluje Peek stav až každých 10 minut a až každé 2 minuty od 6:00 místního času v den doručení, dokud odpovídá vlastní sledování SXW Express (pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak a po dvou dnech bez zpráv (12 hodin, dokud zásilka stále zobrazuje „Label created“ nebo „Received by carrier“) každou hodinu, a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, jen důležité kroky nebo jen doručení. „Important steps“ zahrnuje celnici, problémy, doručování, nezdařené pokusy, vyzvednutí, doručení a vrácení, takže žádný z kroků v tabulce výše toto upozornění nespustí, včetně `Customs declaration completed`. „Delivery only“ pokrývá doručování a doručení. Peek nemůže za vás kontaktovat SXW Express ani prodejce.

## Otázky k sledování SXW Express

### Co je SXW Express?

Název, který Peek používá pro Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司) na webu sxwexpress.cn. Jejich stránky firmu popisují jako komplexního poskytovatele přeshraniční logistiky v Šen-čenu: námořní a letecká přeprava, železnice do Evropy, mezinárodní expresní doprava a doručování až ke dveřím pro exportéry a internetové prodejce.

### Kde mohu zásilku SXW Express sledovat sám?

V poli „Express Tracking“ na domovské stránce sxwexpress.cn: zadejte číslo a stiskněte „Track“. Sledování SXW se otevře v čínštině a má také anglickou stránku. Logo 17TRACK vedle pole vede na samostatnou sledovací službu.

### Co znamená „Customs declaration completed“ ve sledování SXW?

Že vývozní celní prohlášení v Číně je před odletem dokončeno. Peek tento krok zobrazuje jako „In transit“: jde o čínskou celnici, nikoli celnici ve vaší zemi, a zásilka není zadržena.

### Kdo doručuje zásilky SXW Express v mé zemi?

Web SXW to neuvádí. U zásilky do USA může záznam SXW uvést číslo GOFO Express: Peek pak uvede GOFO a jakmile GOFO zásilku naskenuje, sleduje ji tam. V ostatních případech se zeptejte prodejce, která společnost doručuje, a vyžádejte si její sledovací číslo.

### Koho kontaktovat kvůli ztracené zásilce SXW Express?

Prodejce, u kterého jste objednali: právě ten zásilku u SXW objednal. Web SXW neuvádí žádný telefon ani e-mail. Pokud prodejce neodpovídá, otevřete spor na tržišti.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (home page)](http://www.sxwexpress.cn/) – název společnosti, pole „Express Tracking“ otevírající vlastní sledování SXW na nové kartě, odkaz loga 17TRACK vedle něj, přihlášení členů, produkty, krátký popis společnosti s „DDU/DDP door-to-door delivery“
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – sídlo v Šen-čenu, přeshraniční logistika, námořní, letecká, železniční a expresní přeprava, doručování DDP/DDU a „local last-mile delivery“, síť v Evropě, Americe, jihovýchodní Asii, na Blízkém východě a v Africe
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – seznam produktů: linky UPS z Hongkongu, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktní stránka bez telefonu, e-mailu a adresy, prázdný panel „Online Support“
- [SXW Express: 会员登录 (member login)](http://www.sxwexpress.cn:8082/) – čínský název společnosti v systému sledování SXW
- [SXW Express: trace (tracker, English page)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – sledování SXW v angličtině; čínská stránka se otevírá z pole na domovské stránce
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo 3 € za druh produktu u zásilek do 150 € od 1. července 2026, unijní manipulační poplatek 2 € od 1. listopadu 2026
- [European Commission: Guidance on the €3 customs duty and the Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – manipulační poplatek za položku bez ohledu na hodnotu, definice položky
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, formát čísla SXW, čtení vlastního sledování SXW, znění kroků a jejich fáze, pekingský čas, zadržování předem datovaných nebo předem zapsaných kroků, sledovací služby jako záloha, číslo GOFO Express a předání (pokud kanál záznamu nejmenuje jiného dopravce), co Peek zobrazuje a vynechává
:::
