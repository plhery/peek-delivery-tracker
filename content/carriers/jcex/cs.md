---
title: JCEX sledování zásilek: čísla JCZ, stavy a kdo doručuje
description: Sledujte balík JCEX z Číny: jak vypadá číslo nákladního listu JCZ, co znamená každý stav, kdo doručuje ve vaší zemi a na koho se obrátit.
slug: jcex-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) je logistická společnost v čínském Chang-čou, která posílá zásilky internetových prodejců do zahraničí a na poslední úsek je předává dopravci ve vaší zemi, například [USPS](carrier:usps) ve Spojených státech nebo Colissimu ve Francii. Sledujte číslo na stránce JCEX, [track.jcex.com](https://track.jcex.com/), nebo v poli výše. Obchod ho uvádí v přepravních údajích objednávky.

## Sledovací číslo JCEX: jak vypadá

JCEX žádný formát čísla nezveřejňuje. Čísla jeho nákladních listů začínají JCZ a končí DH nebo IN. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 číslic a DH (nebo IN, jako v `JCZ1234567890IN`): nákladní list JCEX. |
| `JCZ123456789DH` | Jen 9 číslic: překlep, nikoli tvar JCEX. |

Malá písmena a mezery v Peeku nehrají roli. Sledování JCEX přijímá až 100 čísel najednou oddělených čárkami.

**Kde ho najít.** Žádná stránka JCEX neříká, jak se k vám číslo dostane. Prodejce balík objedná a číslo uvede v e-mailu o odeslání nebo na stránce objednávky. Pokud ho nemůžete najít, podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

**Druhé číslo.** Sledování JCEX může vedle nákladního listu zobrazit druhé číslo, `跟踪单号` (sledovací číslo), pokud ho JCEX vyplní. Peek ho nečte: když doručuje USPS nebo Colissimo, objeví se místo toho jejich skeny přímo v historii JCEX.

## Vysvětlení stavů sledování JCEX

Sledování JCEX je pouze v čínštině, ale text každého řádku může být anglicky, čínsky nebo obojím, za posunem UTC, časem a místem. Řádky, které lidé vídají, v pořadí, v jakém jimi balík obvykle prochází, spolu s tím, co ukazuje Peek, dokud je daný řádek nejnovější:

| JCEX uvádí | Co to znamená pro vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipment order info received` | Prodejce poslal objednávku JCEX. JCEX balík ještě nemá. | „Label created“ |
| `Arrive at the delivery point` | Sklad JCEX v Číně převzal balík. Nejde o vaše místní výdejní místo. | „In transit“ |
| `Item outbound in sorting center` | Opustil třídicí centrum JCEX. | „In transit“ |
| `Departed from origin facility to airport` | Na cestě na letiště. | „In transit“ |
| `Flight dispatched（航班已飞）` | Letadlo odletělo. | „In transit“ |
| `Flight arrived（航班已落地）` | Přistálo v cílové zemi. | „In transit“ |
| `Customs held（清关中）` | Dovozní celnice. Čínská část říká „probíhá celní odbavení“: nemusí jít o problém. | „At customs“ |
| `Clearance processing complete（清关完成）` | Prošlo celnicí. | „In transit“ |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Čeká na kamion k doručujícímu dopravci. | „In transit“ |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Předáno depu doručujícího dopravce, ne vám. | „In transit“ |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Doručující dopravce má balík. | „In transit“ |
| `out for delivery` | V doručování. | „Out for delivery“ |
| `Delivered` | Doručeno vám. | „Delivered“ |

`The order information has been sent` a `货物电子信息已经收到` znamenají totéž jako první řádek, `到达收货点(包裹已入库)` znamená, že sběrné místo JCEX zaevidovalo balík. `under clearance` je dovozní celnice a `CUSTOMS CLEARANCE COMPLETE` její konec. `InTransit_Arrival` a `InTransit_Departure` označují uzel v Hongkongu a `turck transferring（卡车运输中）` (překlep JCEX) balík v kamionu. Po předání přicházejí vlastní řádky doručujícího dopravce: USPS anglicky, jako `Departed USPS Regional Facility`, `In Transit to Next Facility` a `ARRIVAL AT POST OFFICE` (vše „In transit“), Colissimo francouzsky. Řádek Colissima `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (v místním rozvozovém středisku, připravuje se na trasu) se ukazuje jako „Out for delivery“ a `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` jako „Delivery attempted“. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` je jen štítek doručujícího dopravce předtím, než balík má: „Label created“.

Nad řádky zařazuje sledování JCEX každý balík pod souhrnný štítek vysvětlený v poznámce: `收到信息` (čeká na vyzvednutí), `运输中` (v přepravě), `到达待取` (čeká na výdejním místě), `派送途中` (v doručování), `投递失败` (neúspěšný pokus o doručení), `可能异常` (možný problém), `运输过久` (dlouho v přepravě bez doručení) nebo `查询不到` (žádné sledování nenalezeno).

Dvě věci lidi matou. JCEX zaeviduje předání depu doručujícího dopravce jako doručené, takže jeho stránka může zásilku označit jako `已签收` (podepsáno), zatímco ji ten dopravce stále má: čtěte nejnovější řádky. A `Arrive at the delivery point` přichází na začátku, v Číně, ne poblíž vás.

## Kdo doručuje balíky JCEX

JCEX ve vaší zemi samo nedoručuje. Jeho stránky uvádějí, že malé balíky (do 2 kg, letecky) doručuje pošta a těžší expresní zásilky pošta nebo komerční kurýr. V historiích přečtených na sledování JCEX doručovalo USPS ve Spojených státech a Colissimo, balíková služba [La Poste](carrier:la-poste), ve Francii.

JCEX nezveřejňuje žádná pravidla pro pokusy o doručení, oznámení, výdejní místa ani dobu uložení: ta patří doručujícímu dopravci a jeho řádky v historii JCEX říkají, co udělal. V jedné francouzské historii Colissimo uvedlo, že balík nemohlo doručit a vyveze ho znovu další den (kromě nedělí a svátků). Peek vlastní číslo toho dopravce nezobrazuje, takže pokud potřebujete doručení přeplánovat, požádejte o něj prodejce.

## Balík JCEX nedorazil nebo sledování stojí

**Kdo jedná.** Zákazníky JCEX jsou prodejci, kteří s ním posílají. JCEX nezveřejňuje žádnou reklamační cestu pro příjemce, takže u opožděného, ztraceného, poškozeného nebo vráceného balíku kontaktujte prodejce nebo tržiště, kde jste nakoupili.

**Zatím žádné sledování.** Sledování JCEX ukazuje `查询不到` bez řádků jak u nového nákladního listu, který ještě nenaskenovalo, tak u čísla, které nezná; Peek mezitím zobrazuje „Waiting for JCEX“. Pokud odpověď JCEX nákladní list uvede, zůstává to do prvního skenu bez žádosti o kontrolu čísla. Pokud JCEX číslo nezná ani po dvou dnech a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz. Ať tak či onak, pokud se nic nemění, ověřte číslo u prodejce. Pokud je `Shipment order info received` jediným řádkem i o den později, Peek poznamená, že prodejce balík ještě JCEX nepředal: zeptejte se prodejce, kdy tak učiní.

**Žádná aktualizace.** JCEX neuvádí, po jak dlouhé době se balík počítá jako `运输过久`. Pokud se nic nepohybuje, obraťte se na prodejce, který zásilku objednal a může se zeptat JCEX. Více v [proč se sledování přestane aktualizovat](guide:tracking-not-updating) a [sledování balíků z Číny](guide:tracking-from-china); ohledně celních zadržení či dovozních poplatků, které v EU nyní zahrnují manipulační poplatek 2 € za každý druh produktu (splatný od 1. listopadu 2026), viz [zásilky zadržené na celnici](guide:customs).

**Doručeno, ale balík tu není.** Zkontrolujte, zda řádek o doručení pochází od doručujícího dopravce, nikoli z předání JCEX. Pokud ano, viz [doručeno, ale neobdrženo](guide:delivered-not-received).

## Telefonní číslo a zákaznický servis JCEX

Ke dni 21. října 2026 uvádí JCEX jedinou sadu kanálů, všechny v Číně:

- **Linka**: 400-887-1083, čínské servisní číslo, 9:00 až 18:00 čínského času, pondělí až pátek. O víkendech a svátcích zavřeno.
- **E-mail**: cs@jcex.com.cn, který patička webu nazývá adresou pro stížnosti.
- **WeChat**: účet zákaznického servisu uvedený v patičce webu se stejnou provozní dobou.
- **Sídlo**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Čína.

Kontaktní stránka uvádí i pobočky po Číně, které slouží prodejcům, a žádný kontakt pro příjemce v zahraničí. Kvůli objednávce se ptejte prodejce; kvůli konečnému doručení doručujícího dopravce.

## Sledujte balík JCEX v Peeku

[Peek](/) okamžitě určí JCEX podle čísla `JCZ…DH` nebo `JCZ…IN`, které nesdílí žádný jiný dopravce v jeho katalogu. Lze vložit i odkaz na track.jcex.com s `?nums=` a číslem. Peek sleduje pouze čísla nákladních listů JCZ od JCEX: u čísla objednávky požádejte prodejce o nákladní list.

Peek čte vlastní sledování JCEX a zobrazuje stav, historii s místem každého skenu na mapě, čas doručení a cílovou zemi. Zobrazuje anglický text řádku tam, kde ho JCEX má, a řádky doručujícího dopravce tak, jak je napsal, kromě přesných shod jako `Delivered`, které se zobrazují vlastními slovy Peeku. `Arrive at the delivery point` a předání depu se počítají jako v přepravě, ne jako připraveno k vyzvednutí nebo doručeno. Čas každého skenu se čte podle času, který mu JCEX přiřadí, čínského nebo vaší země, a zobrazuje se ve vašem časovém pásmu. Řádky s datem po dotazu a časová osa, kterou JCEX někdy dopisuje dopředu až po předání, nejsou skeny: Peek je ze skenů vynechává a řádek, který JCEX opakuje, ukáže jen jednou. Řádek napsaný JCEX dopředu se nikdy nepočítá jako sken: nemění stav ani očekávané datum a neposílá upozornění. Historie pak začíná textem „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ dokud není balík doručen nebo vrácen, a „Show them“ tyto řádky vypíše šedě, každý s „Predicted for“ a jeho dnem, dokud je ten den před námi, a s „Written in advance for“, když už minul. Je-li mezi nimi doručení, jehož čas nastal, a žádný sken neříká, že byl balík doručen nebo vrácen, přidá Peek pod stav „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.“

Protože JCEX neuvádí doručujícího dopravce a Peek nečte druhé číslo, sleduje Peek číslo JCEX až do konce místo přepnutí na USPS nebo Colissimo, jejichž skeny přicházejí historií JCEX. Pro JCEX neukazuje očekávané datum doručení, službu ani potvrzení o doručení.

Dokud máte balík otevřený nebo v den jeho doručení se zapnutými oznámeními, kontroluje až každých 10 minut, nebo každé 2 minuty od 6:00 místního času v den, kdy balík vyjede na doručení, dokud odpovídá vlastní sledování JCEX (pouze přes sledovací služby každou hodinu, po dni klidu každé 3 hodiny a v ten den až každých 15 minut); jinak každou hodinu. Může vás upozorňovat na každý sken, pouze důležité kroky nebo „Delivery only“. Po dvou dnech bez zpráv (po 12 hodinách, dokud balík stále ukazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Nemůže za vás kontaktovat JCEX ani prodejce.

## Otázky o sledování JCEX

### Je JCEX důvěryhodné?

Ano. JCEX je značka společnosti Jiacheng International Logistics, založené v roce 2000 v čínském Chang-čou, ve které má od roku 2021 podíl v Šanghaji kótovaná Huamao Logistics. Uvádí, že je určeným poskytovatelem logistiky pro platformy jako Alibaba.com, Cainiao a DHgate.

### Co znamená „Arrive at the delivery point“ u JCEX?

Znamená to, že sklad JCEX v Číně převzal balík. Objevuje se na začátku historie, před letem, a nemá nic společného s výdejním místem poblíž vás.

### Proč JCEX říká doručeno, když balík nemám?

JCEX eviduje předání depu doručujícího dopravce jako doručené: řádek `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` znamená, že ho teď má místní dopravce. Počkejte na vlastní řádky toho dopravce končící na `Delivered`.

### Kdo doručuje balíky JCEX v USA?

V amerických historiích přečtených na sledování JCEX doručovalo USPS. Jeho řádky, jako `ARRIVAL AT POST OFFICE` a `out for delivery`, se objevují v historii JCEX.

### Jak dlouho trvá doručení přes JCEX?

Na své lince pro malé balíky JCEX prodejcům uvádí 13 až 16 pracovních dnů do Spojených států, 8 až 11 do Spojeného království a 9 až 13 do Evropy. Směrodatný je odhad obchodu pro vaši objednávku.

:::sources
- [JCEX: 全球轨迹查询平台 (sledování)](https://track.jcex.com/) – sledování jen v čínštině, až 100 čísel, souhrnné štítky a poznámky, formulace skenů, zjištění doručující dopravci, prázdné druhé číslo, předání evidované jako doručené
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – linka, e-mail, provozní doba, sídlo, pobočky
- [JCEX: 佳成国际物流 (domovská stránka)](https://www.jcex.com/) – e-mail pro stížnosti, zákaznický servis WeChat, provozní doba, podíl Huamao
- [JCEX: 佳成介绍 (o společnosti)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – založeno 2000, přeshraniční e-commerce prodejci, Huamao 2021
- [JCEX: Anglický web](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, obsluhované platformy, e-mail pro stížnosti
- [JCEX: 国际小包 (malé balíky)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – do 2 kg, letecky, doručováno poštou, dodací lhůty
- [JCEX: 国际快递与快运 (expres a nákladní doprava)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – doručováno poštou nebo komerčními kurýry
- [Evropská komise: Celní reforma EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – unijní manipulační poplatek 2 € od 1. listopadu 2026
- [Evropská komise: Pokyny ke clu 3 EUR a unijnímu manipulačnímu poplatku](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh produktu prodávaného na dálku bez ohledu na hodnotu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – co zobrazuje Peek, tvar čísla, řádky skladu a předání, formulace skenů, přeposílané řádky USPS a Colissima, řádky psané dopředu
:::
