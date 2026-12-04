---
title: Sledování China Post: číslo, stavy a kdo doručuje
description: Sledujte balík China Post nebo EMS končící na CN: typy čísel UPU S10 (L, R, C, E, U), překlad čínských skenů, předání poště a linky 11183/11185.
slug: china-post-sledovani-zasilek
published: 2026-11-29
updated: 2026-11-29
---

Sledujte balík China Post nebo EMS končící na `CN` (dvě písmena, devět číslic a `CN`, mezinárodní poštovní formát UPU S10) na ems.com.cn nebo v poli výše. Protože UPU povoluje pouze jedno číslo S10 na zásilku, po opuštění Číny ji pod stejným číslem doručí vaše národní pošta — USPS v USA, Royal Mail nebo Parcelforce ve Spojeném království, An Post v Irsku, Canada Post v Kanadě nebo Australia Post v Austrálii; pro formální reklamaci vyžaduje China Post, aby odesílatel požádal svou místní poštu (linky China Post: 8610 11183 pro EMS, 8610 11185 pro Postal Business).

## Sledovací číslo China Post: jak vypadá

Číslo China Post tvoří dvě písmena, devět číslic a `CN`: mezinárodní poštovní formát stanovený Světovou poštovní unií (UPU). První písmeno určuje druh zásilky. Se smyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `LT000000005CN` | L: sledovaný malý balíček (listovní pošta). |
| `RR000000005CN` | R: doporučená listovní zásilka. |
| `CP000000005CN` | C: balík. |
| `EA000000005CN` | E: EMS, expresní služba China Post. |
| `UA000000005CN` | U: malý balíček se zbožím „without customer-oriented tracking“, slovy UPU. Nepočítejte se skeny ve vaší zemi. |
| `ZS12345678501` | ZS, ZC nebo ZA a 11 číslic: na tato čísla také odpovídá sledování China Post. |
| `LP12345678901234` | Nejde o China Post: logistické referenční číslo [Cainiao](carrier:cainiao) (AliExpress). |
| `YT1234567890123456` | Nejde o China Post, ale o [YunExpress](carrier:yunexpress). |

Poslední z devíti číslic je kontrolní číslice, takže překlep téměř vždy učiní číslo neplatným. UPU povoluje pouze jedno takové číslo na zásilku, a proto stejné číslo funguje na webu vaší pošty, jakmile balík dorazí do vaší země.

U některých zásilek žádá sledování China Post poslední čtyři číslice kontaktního telefonního čísla uvedeného na zásilce.

## Vysvětlení sledovacích stavů China Post

China Post píše své skeny v čínštině. Názvy míst jsou v závorkách, zde zobrazených jako `【…】`: čínská třídírna nebo v zahraničí název země v čínštině, například `【英国】` pro Spojené království nebo `【美国】` pro USA. V pořadí, v jakém jimi balík prochází:

| China Post uvádí | Co to znamená pro vás |
| --- | --- |
| `已揽收` | Přijato: balík má China Post. |
| `邮件到达【…】` | Dorazil do provozovny nebo třídicího centra China Post. |
| `邮件离开【…】，正在发往下一站` | Opustil tuto provozovnu směrem k další zastávce. |
| `【…】退回，备注:安检退回` | Třídicí centrum ho vrátilo při bezpečnostní kontrole a řeší ho před dalším odesláním; nevrací se zpět odesílateli. Peek zobrazuje „Needs attention“. |
| `送交出口海关` | Předloženo čínské vývozní celnici. |
| `出口海关/留存待验` | Zadrženo vývozní celnicí ke kontrole. |
| `出口海关/放行` | Vývozní celnice ho propustila. |
| `【…】已出口直封` | Uzavřeno do vývozního závěru na jedné z čínských mezinárodních vyměňovacích pošt. |
| `已交承运商运输` | Předáno dopravci k přepravě. |
| `航空公司接收`, `航空公司启运` | Převzala ho letecká společnost a poté s ním odletěla. |
| `飞机进港` | Letadlo přistálo. |
| `到达寄达地处理中心` | Dorazil do zpracovatelského centra ve vaší zemi. |
| `送交境外进口海关` | Předloženo celnici ve vaší zemi. |
| `境外进口海关留存待验` | Tamní celnice ho drží ke kontrole. |
| `寄达地海关允许进口` | Celnice ho pustila dál. |
| `离开【…】处理中心` | Opustil to centrum. |
| `已到达【…】投递局` | Dorazil na vaši dodací poštu. |
| `【…】安排投递`, `邮件正在派送中` | Na rozvozu. |
| `已试投/投递失败` | Vaše pošta se pokusila ho doručit a neuspěla. |
| `【…】已妥投`, `已签收` | Doručeno. |
| `已退回` | Vráceno odesílateli. |

Poslední skeny pocházejí od pošty vaší země a přeposílá je China Post, někdy až po doručení. Vlastní sledování vaší pošty pod stejným číslem má poslední úsek z první ruky.

## Kdo doručuje balíky China Post ve vaší zemi

China Post balík letecky odešle; ve vaší zemi ho přes celnici až k vašim dveřím přebírá národní pošta:

- **Spojené státy**: [USPS](carrier:usps).
- **Spojené království**: [Royal Mail](carrier:royal-mail). Provede balík britskou celnicí a oznámí vám, zda je splatná DPH nebo clo. Čísla EMS (začínající na E) přecházejí místo toho k [Parcelforce](carrier:parcelforce), britskému provozovateli EMS.
- **Irsko**: [An Post](carrier:an-post). Od 1. listopadu 2026 EU přidává manipulační poplatek 2 € za druh zboží; pokud ho obchod nenaúčtoval při placení objednávky, An Post si o něj řekne spolu se clem a případnou DPH před doručením.
- **Kanada**: [Canada Post](carrier:canada-post). Vyhledejte číslo v jejím nástroji Track; pokud se nic nezobrazí, Canada Post vás žádá, aby odesílatel zahájil šetření u pošty ve své zemi.
- **Austrálie**: [Australia Post](carrier:australia-post). Uvádí, že sledování zásilek ze zahraničí závisí na službě použité v zemi odeslání a že celní řízení může trvat až 15 dnů.

Pokusy o doručení, oznámení o uložení a úložní doba na poště se řídí pravidly vaší pošty; viz její stránku a [zmeškané doručení](guide:missed-delivery). Balík ponechaný [nevyzvednutý](guide:uncollected-parcel) se vrací odesílateli. Cla, daně a manipulační poplatky u balíků ze zahraničí najdete v průvodci [balíky zdržené na celnici](guide:customs).

## Sledování China Post se neaktualizuje, balík ztracen nebo vrácen

**Zatím žádné skeny.** China Post nezobrazí nic, dokud balík nenaskenuje; předtím obchod jen vytvořil štítek. Zeptejte se obchodu, kdy balík předal. Peek mezitím ukazuje „Waiting for China Post“. Pokud China Post pro číslo ani o dva dny později nic neukazuje a nic jiného na něj neodpovědělo, Peek zobrazí „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Ticho po odchodu z Číny.** Mezi letem a prvním skenem vaší pošty mohou uplynout dny bez novinek. Zkontrolujte sledování své pošty se stejným číslem. Číslo začínající na U nemusí ve vaší zemi nikdy dostat skeny. Více v průvodcích [proč se sledování přestane aktualizovat](guide:tracking-not-updating) a [sledování balíku z Číny](guide:tracking-from-china).

**Doručeno, ale balík tu není.** Doručení provedla vaše pošta, takže začněte jejím sledováním a dokladem o doručení, potom obchodem. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztraceno nebo poškozeno.** China Post uvádí, že „for formal inquiry of all international items, the sender shall go to local post office“. USPS, Canada Post i Australia Post také odkazují příjemce na odesílatele, který se obrací na poštu v zemi odeslání. Informujte tedy obchod nebo tržiště a žádejte vrácení peněz nebo nový balík; viz [ztracené balíky](guide:lost-parcel).

**Vráceno.** `已退回` znamená, že balík míří zpět k odesílateli. Zeptejte se obchodu, jak bude postupovat; viz [vráceno odesílateli](guide:returned-to-sender).

## Kontaktní číslo China Post a zákaznický servis

Podle údajů na anglickém webu China Post ze dne 10. listopadu 2026 jsou k dispozici tyto linky:

- **Logistics and EMS**: 8610 11183.
- **Postal Business**: 8610 11185.

China Post neuvádí, jakými jazyky se na linkách mluví. Formální reklamaci musí podat odesílatel, takže obchod je rychlejší. Ohledně doručení, opakovaného doručení nebo celnice kontaktujte svou poštu.

## Sledování balíku China Post v Peeku

[Peek](/) rozpozná dvě písmena, devět číslic a `CN` jako China Post ihned, pokud je kontrolní číslice správná, ledaže číslo začíná na YY: to jsou čísla YYpost. Při chybné kontrolní číslici ho Peek za China Post nepovažuje, a pokud vyberete China Post, napíše, že China Post „doesn’t issue numbers like this one“: zkontrolujte číslo v e-mailu obchodu. Číslo ZS, ZC nebo ZA s 11 číslicemi se také rozpozná jako China Post okamžitě. Jakékoli jiné číslo přesto vložte: Peek sleduje více než 4 500 dopravců. Pokud zvolí špatného dopravce, vyberte China Post tlačítkem „Change“.

Peek čte vlastní sledování China Post. Když China Post požaduje číslice telefonního čísla, Peek místo toho zkusí veřejný náhled na ems.com.cn; Peek je po vás nikdy nechce. Pokud i náhled odmítne a žádná sledovací služba balík nemá, Peek oznámí, že je potřeba více údajů: vyhledejte číslo na webu China Post s těmi čtyřmi číslicemi. China Post dává návštěvníkům jen tři nejnovější skeny, takže Peek přidá datum přijetí, pokud ho China Post uvede, a převezme úplnější historii ze sledovacích služeb, když ji některá má.

Zobrazuje stav, historii s provozovnou každého skenu (provozovna psaná čínsky pojmenovaná podle města, nebo tak, jak je napsaná, kde ji Peek nedokáže zařadit) a cílovou zemi. Skeny se zobrazují anglicky tam, kde Peek zná formulaci China Post, jinak čínsky. China Post časuje své vlastní skeny podle čínského času, včetně příletu do vaší země; pozdější skeny zkopírované od vaší národní pošty si obvykle ponechávají místní čas té pošty. Peek zobrazuje každý sken v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie textem „Times are in your time zone:“ a jeho názvem. China Post neuvádí očekávané datum doručení, hmotnost ani výdejní místo a Peek vynechává název služby, kontakty, údaje odesílatele a příjemce, jména a telefonní čísla kurýrů i souřadnice na mapě.

U čísla končícího na `CN`, jakmile China Post uvede vaši zemi, Peek se stejným číslem osloví i vaši národní poštu (USPS, Royal Mail, An Post, Canada Post nebo Australia Post; Parcelforce u zásilek EMS do Spojeného království) a přepne na ni, jakmile zobrazí nové skeny, přičemž historii China Post zachová. Pokud China Post zemi neuvede, Peek se řídí vaší: v aplikacích pro iPhone a Android regionem nastaveným v telefonu; na peektracker.com zemí, ze které jste balík přidali.

Peek kontroluje China Post každou hodinu, i když je balík na rozvozu, a ruční obnovení čeká stejně dlouho (pouze přes sledovací služby každou hodinu a po dni klidu každé 3 hodiny); po sedmi dnech bez novinek ve stavu „Label created“ kontroluje každých 6 hodin. Jakmile doručení převezme vaše pošta, Peek sleduje tempo dopravce, který balík doručuje. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Peek vás může upozorňovat v režimu „Every scan“, „Important steps“ nebo „Delivery only“. Nemůže za vás kontaktovat China Post, vaši poštu ani obchod.

## Otázky ke sledování China Post

### Kde je můj balík China Post?

Podívejte se na poslední sken: čínská třídírna v závorkách (`【…】`) znamená, že je stále v Číně; jakmile se objeví `到达寄达地处理中心`, dorazil do vaší země a stejné číslo `CN` můžete sledovat na webu vaší národní pošty.

### Proč se sledování mého balíku China Post neaktualizuje?

Sledování se obvykle pozastaví během mezinárodního letu nebo dovozního celního řízení mezi vývozním skenem China Post a prvním skenem vaší národní pošty. Upozorňujeme, že čísla začínající na `U` (`UA…CN`) jsou malé balíčky UPU bez zákaznického sledování a v zahraničí nemusí mít žádné skeny.

### Jak dlouho trvá doručení China Post?

Dodací lhůty závisí na zvolené službě (expresní EMS oproti standardní listovní poště nebo balíku) a cílové zemi, proto se řiďte odhadem uvedeným u objednávky v obchodě nebo na tržišti.

### Co znamená 已妥投 ve sledování China Post?

Znamená doručeno (například `【英国】已妥投` = doručeno ve Spojeném království). Protože konečné doručení provedla vaše místní národní pošta, zkontrolujte nejprve její sledování a doklad o doručení, pokud nic nedorazilo: viz [doručeno, ale neobdrženo](guide:delivered-not-received).

### Kdo doručuje balíky China Post v USA, Spojeném království, Irsku, Kanadě nebo Austrálii?

Vaše národní pošta pod úplně stejným číslem `CN`: USPS v USA, Royal Mail ve Spojeném království (Parcelforce pro zásilky EMS `E…CN`), An Post v Irsku, Canada Post v Kanadě a Australia Post v Austrálii.

:::sources
- [China Post: Introduction to China Post Group](https://english.chinapost.com.cn/en/folder/1408/3969-1.htm) – státní národní pošta
- [China Post: EMS and Logistics](https://english.chinapost.com.cn/en/folder/1408/3923-1.htm) – značka EMS
- [China Post: Contact us](https://english.chinapost.com.cn/en/category/1408/3925-1.htm) – sledovací weby, formální reklamace od odesílatele
- [China Post: Home page (English)](https://english.chinapost.com.cn/) – čísla pro Logistics and EMS a Postal Business
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – formát čísla, písmena služeb, řada U bez sledování, jedno číslo na zásilku
- [GOV.UK: Tax and customs for goods sent from abroad: Overview](https://www.gov.uk/goods-sent-from-abroad) – Royal Mail provádí zboží britskou celnicí a oznamuje splatnou DPH nebo clo
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € za druh zboží od 1. listopadu 2026, placeno v pokladně nebo poštovní službě před doručením
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – balíky mířící do Kanady, šetření zahajuje odesílatel, lhůty
- [Australia Post: International tracking](https://auspost.com.au/help/parcel-tracking/international-parcel/tracking) – sledování závisí na službě země odeslání
- [Australia Post: Customs](https://auspost.com.au/help/parcel-tracking/international-parcel/customs) – až 15 dnů
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – zásilky ze zahraničí: reklamace přes poštu odesílatele
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – formulace skenů China Post, kontrola číslic telefonu, veřejný náhled v prohlížeči a co zobrazuje Peek
:::
