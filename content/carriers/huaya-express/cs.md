---
title: Huaya Express sledování: čísla HYYT a kde se zastavují
description: Sledujte balík Huaya Express (华亚运通) z Kuang-čou: formát HYYT…GZ, význam skenů, proč aktualizace končí při předání místnímu dopravci a kontakty.
slug: huaya-express-sledovani-zasilek
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) je speditér z Kuang-čou, který z Číny odesílá internetové objednávky do zahraničí. Huaya nezveřejňuje žádný formát čísel; přepravní listy, které Peek zná, mají podobu `HYYT`, dvanáct číslic a `GZ`: vložte svůj do pole výše nebo použijte odkaz 物流跟踪 (sledování logistiky) v horní nabídce na hyytgz.com. Sledování Huaya končí řádkem `It has been handed over to the service provider.` nebo po několika skenech místního dopravce (v USA někdy až po `Delivered`) a nikdy nejmenuje tohoto dopravce ani jeho číslo, kromě linky přes DHL v Německu a linky do Mexika, kde kopíruje skeny DHL a J&T Express, a švédské linky, která jmenuje Early Bird.

## Sledovací číslo Huaya Express: jak vypadá

Huaya nezveřejňuje formát čísel. Uspořádání, které Peek zná, je HYYT, dvanáct číslic a GZ. Příklady čísel, všechna vymyšlená:

| Číslo | Co to je |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, dvanáct číslic, GZ: tvar přepravního listu Huaya Express. |
| `HYYT00000000017GZ` | Jedenáct číslic: jedna se při kopírování ztratila. Zkopírujte číslo znovu ze zprávy prodejce. |
| `RR482910576CN` | Poštovní sledovací číslo končící na CN: sleduje ho [China Post](carrier:china-post), nikoli Huaya. |

Peek číslo přečte s mezerami i bez nich, velkými i malými písmeny.

**Jak číslo získat.** Huaya pracuje pro obchody: její domovská stránka jmenuje obchody na Shopify, Vova, DHgate (敦煌) a prodejce na Facebooku. Číslo tedy pochází z obchodu, u kterého jste objednali; pokud jste ho nedostali, podívejte se na [jak najít své sledovací číslo](guide:find-tracking-number). Sledování Huaya přijímá i referenci objednávky z obchodu, zadanou přesně tak, jak ji obchod napsal, včetně pomlček.

**Sledovací odkaz s IP adresou.** Sledování Huaya neběží na hyytgz.com, ale na číselné adrese přes prosté HTTP. Odkaz na něj, který obsahuje `trackIndex.htm`, `documentCode=` a vaše číslo, vložte přímo do Peeku. Odkaz 物流跟踪 v patičce webu místo toho otevírá sledovací službu 17TRACK.

## Vysvětlení sledovacích stavů Huaya Express

Sledování Huaya má čínskou a anglickou verzi. Řádky skenů, které z něj Peek zná, jsou v angličtině, kromě příjmu ve skladu a několika pozdějších řádků o letišti, letu, celnici a předání, které mohou přijít čínsky, a jednoho řádku ze Švédska ve švédštině. V pořadí, v jakém je zásilka dostává:

| Huaya uvádí | Co to pro vás znamená |
| --- | --- |
| `Shipping Label Created` | Štítek dopravce, který jej doručí ve vaší zemi, existuje: jen údaje objednávky, Huaya balík ještě nemá. |
| `Shipment not yet received or processed` | Také řádek doručujícího dopravce, přeposlaný dříve, než balík dorazí do sběrného místa Huaya: tento dopravce má jen údaje objednávky a ani Huaya balík ještě nemá. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya má balík ve svém skladu v Kuang-čou: první sken v jejích rukou. Čínský řádek uvádí, že dorazil na příjmové místo. |
| `Package departed from the warehouse` | Opustil tento sklad. |
| `Customs export clearance completed` | Pevninská Čína jej uvolnila k vývozu. Dovozní kontrola ve vaší zemi přijde později. |
| `Package handed over to airline` | Předáno letecké společnosti pro mezinárodní úsek. |
| `Shipment Announced` | Huaya informovala dopravce, který jej doručí ve vaší zemi. Tento dopravce jej ještě nepřevzal. |
| `Package in transit to destination country` | Na cestě do vaší země. |
| `Package arrived at destination country` | Dorazil do vaší země. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Celnice vaší země jej propustila; místní dopravce si jej ještě musí vyzvednout. |
| `It has been handed over to the service provider.` | Místní dopravce jej vyzvedl. Huaya nejmenuje ani tohoto dopravce, ani jeho číslo, a řádky, které Peek zná za tímto krokem, jsou skeny amerického dopravce: `Arrived at Origin Hub` v jeho prvním uzlu u chicagského letiště O'Hare, pak `Departed Origin Hub`, `Arrived at Destination Hub` (jeho uzel nejblíže k vám), `Departed Destination Hub`, `Arrived At Warehouse`, jeho sklad před rozvozem, `Out for Delivery`, samotný rozvoz („Out for delivery“ v Peeku), a `Delivered` ve vašem městě („Delivered“ v Peeku). |
| `Din leverans ?r bokad med Early Bird.` | Švédsky „Vaše doručení je rezervováno u Early Bird“: ve Švédsku zásilku doručí [Early Bird](carrier:early-bird). Sledování Huaya píše `ä` ve slově `är` jako `?`. |

Časy Huaya chodí bez časového pásma: jde o pekingský čas, kromě skenů DHL, které kopíruje, a skenů amerického dopravce v americkém městě, které zachovávají čas místa skenu, a kromě skenů J&T Express, které kopíruje na lince do Mexika a které jsou v čase Ciudad de México. Pokud sledování pro číslo nic nemá, jeho sloupec 参考号 (reference) zopakuje číslo a zbytek řádku zůstane prázdný.

## Kdo doručuje zásilky Huaya Express

Záznam sledování Huaya neuvádí žádnou doručovací společnost ani druhé číslo, kromě DHL ve skenech DHL, které kopíruje na lince přes Německo, J&T Express ve skenech kopírovaných na lince do Mexika a Early Bird ve švédském řádku. Ani web to neobjasňuje: jeho stránky pro prodejce si protiřečí. Stránka britské linky končí u USPS a stránka australské linky nechává balík letět do USA pro USPS. Dopravcem, který váš balík doručuje, je ten, kterého uvede prodejce, takže se prodejce zeptejte na tohoto dopravce a jeho sledovací číslo. Dovozní poplatky pokrývá článek [zásilky zadržené na celnici](guide:customs).

## Balík Huaya Express nedorazil nebo sledování stojí

**Poslední řádek `It has been handed over to the service provider.`** Sledování Huaya za ním nemusí nic dalšího přidat: dosud zaznamenané pozdější řádky jsou skeny amerického dopravce od `Arrived at Origin Hub` až po `Delivered`. Balík nyní putuje pod vlastním číslem místního dopravce: zeptejte se prodejce na dopravce a toto číslo a sledujte jej tam. Souvislosti najdete v článku [sledování zásilky z Číny](guide:tracking-from-china).

**Čekání po řádku dovozní celnice.** Celnice je hotová a balík čeká, až si jej vyzvedne místní dopravce. Pokud uplyne několik dní bez řádku o předání, řekněte to prodejci. Viz [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Žádný výsledek.** Peek bere odpověď Huaya na neznámé číslo (výše) tak, že Huaya zásilku eviduje zatím bez skenu: pokračuje v kontrole a zobrazuje „Waiting for Huaya Express“ bez výzvy ke kontrole čísla. Zkontrolujte si proto sami, co jste zadali, podle zprávy od prodejce: HYYT, dvanáct číslic, GZ. Pokud je správně a Huaya stále nic nemá, požádejte prodejce o potvrzení, že zásilku u Huaya objednal.

**Zpožděno, ztraceno nebo vráceno.** Reklamační podmínky Huaya jsou napsány pro obchody, které u ní objednávají, ne pro vás. Požádejte prodejce o nový balík nebo vrácení peněz, a pokud přestane odpovídat, otevřete spor na tržišti, kde jste nakoupili. Viz [ztracené zásilky](guide:lost-parcel), [vráceno odesílateli](guide:returned-to-sender) a [doručeno, ale neobdrženo](guide:delivered-not-received).

## Kontaktní číslo a zákaznický servis Huaya Express

Co uvádí hyytgz.com, vše v čínštině:

- **Telefon**: 18039073131, který web nazývá firemní servisní linkou (公司服务热线), 19927659392 a na kontaktní stránce 15659593733 (také WeChat). Jsou to čínská mobilní čísla: při volání mimo pevninskou Čínu přidejte +86. Provozní doba ani jazyky nejsou uvedeny.
- **E-mail**: 2065332407@qq.com, adresa QQ Mail označená jako firemní e-mail (公司邮箱).
- **Formulář**: stránka 投诉建议 (stížnosti a návrhy) požaduje vaše jméno, mobilní číslo, e-mailovou adresu a zprávu.
- **Sídlo**: obvod Paj-jün v Kuang-čou (广州市白云区), jak uvádí patička jejích stránek.

Stránky 关于我们 (o nás) a 服务网点 (pobočky) neobsahují nic jiného než nadpis a žádná stránka není napsána pro příjemce. S čímkoli kolem vaší objednávky začněte u obchodu.

## Sledování balíku Huaya Express pomocí Peeku

Vložte číslo HYYT…GZ nebo odkaz na sledování Huaya s ním za `documentCode=` a [Peek](/) jej ihned zařadí pod Huaya Express: v katalogu Peeku patří tato struktura jedině Huaya. Reference objednávky z obchodu nevypadá nijak specificky, ale Peek sleduje přes 5 500 dopravců: zadejte referenci a poté vyberte Huaya Express pod „Change“ (najde ho také 华亚运通 nebo GZHY). U již přidané zásilky použijte „Change carrier“. Peek pak zobrazí i číslo, pod kterým Huaya objednávku sleduje. Peek však vypouští pomlčky, takže referenci s pomlčkami vyhledejte na vlastním sledování Huaya.

Peek získává aktualizace z vlastního sledování Huaya: každý řádek vlastními slovy Huaya s místem, když jej obsahuje, plus cílovou zemi. Řádek štítku a `Shipment not yet received or processed` se zobrazují jako „Label created“, sken ze skladu jako „Received by carrier“, pozdější řádky výše jako „In transit“ a řádky amerického dopravce `Out for Delivery` a `Delivered` jako „Out for delivery“ a „Delivered“. Časy se převádějí z pekingského času do časového pásma vašeho zařízení (kopírované skeny DHL a skeny amerického dopravce v americkém městě z času místa skenování, kopírované skeny J&T Express z času Ciudad de México); na peektracker.com i v aplikacích pro iPhone a Android končí historie řádkem „Times are in your time zone:“ a jeho názvem. Pokud sledování Huaya ukáže řádek, jehož čas v Pekingu ještě nenastal, Peek jej do té doby ze skenů vynechá. Peek rovněž zdrží řádek, u něhož záznam ukazuje, že byl zapsán více než dvanáct hodin před časem, který nese, nebo více než šest hodin před ním ve stejné sekundě jako takový řádek: jde o předpověď, nikoli sken. Historie pak začíná textem „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ až do doručení nebo vrácení balíku a „Show them“ zobrazí tyto řádky šedě, každý s „Predicted for“ a příslušným dnem, dokud je ten den před námi, a s „Written in advance for“, když už minul; nikdy se nepočítají jako sken, nemění stav ani neposílají upozornění. Je-li mezi nimi doručení, jehož čas nastal, a žádný sken neříká, že byl balík doručen nebo vrácen, přidá Peek pod stav „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.“ Huaya neuvádí datum doručení, takže Peek žádné nezobrazuje.

Záznam Huaya nedává Peeku žádnou doručovací společnost ani číslo k dalšímu sledování, takže Peek zůstává u sledování Huaya, jehož historie končí řádkem o předání nebo skeny amerického dopravce za ním, někdy až do doručení; pouze na lince přes DHL v Německu nebo na lince do Mexika pokračuje dál se skeny DHL nebo J&T Express, které Huaya kopíruje. Chcete-li sledovat zbytek, přidejte číslo místního dopravce od prodejce jako druhou zásilku.

Peek počítá oba celní řádky jako v přepravě, protože hlásí proclení a ne zadržení, ale čínský řádek `航班落地，清关中` (přistálo, probíhá celní odbavení) jako „At customs“. Z vlastních řádků Huaya vás tedy „Important steps“ (doručení, vyzvednutí, celnice, zmeškané pokusy a vratky) upozorní jen na tento jediný a „Delivery only“ zůstává zticha. Kopírované skeny DHL a J&T Express a skeny amerického dopravce vás upozorňují jako u každého jiného dopravce: na rozvoz a doručení i při „Delivery only“.

## Otázky o sledování Huaya Express

### Co je Huaya Express (华亚运通)?

Je to 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), speditér z Kuang-čou, který přepravuje pro obchody Shopify, Vova, DHgate a prodejce na Facebooku. Na svém webu uvádí, že využívá hlavně China Post, vlastní linky se zahrnutým clem do USA a Evropy, linky pro citlivé zboží a velkou čtyřku expresních společností.

### Jak vypadá sledovací číslo Huaya Express?

Huaya nezveřejňuje formát čísel; přepravní listy, které Peek zná, mají 18 znaků: `HYYT`, dvanáct číslic a `GZ`. Vložte jej do pole výše v Peeku (který Huaya Express ihned rozpozná) nebo otevřete sledování Huaya přes odkaz 物流跟踪 v horní nabídce na hyytgz.com.

### Proč se moje sledování Huaya zastavilo na „It has been handed over to the service provider.“?

Úsek Huaya končí, jakmile místní dopravce ve vaší zemi vyzvedne balík po dovozní celnici. Huaya nejmenuje ani tohoto dopravce, ani jeho číslo, dokonce ani když předává skeny amerického dopravce (někdy až po `Delivered`); pouze linka přes DHL v Německu a linka do Mexika, jejichž skeny DHL a J&T Express kopíruje, a švédská linka jmenující Early Bird říkají, kdo doručuje. Zeptejte se prodejce na dopravce a jeho číslo.

### Koho kontaktovat kvůli ztracené nebo zpožděné zásilce Huaya Express?

Kontaktujte obchod nebo tržiště, kde jste nakoupili: reklamační podmínky Huaya jsou napsány pro odesílatele a hyytgz.com uvádí pouze čínská mobilní čísla (`18039073131`, `19927659392`, `15659593733`), adresu QQ Mail (`2065332407@qq.com`) a formulář pro stížnosti, vše v čínštině, bez jakékoli stránky pro příjemce.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (domovská stránka)](http://hyytgz.com/) – název a logo společnosti, obchody, pro které pracuje, hlavní služby, odkazy 物流跟踪 (sledování v čínštině a angličtině, 17TRACK), linka, firemní e-mail, adresa Paj-jün
- [Huaya Express: 欧洲双清包税小包 (linky do Evropy a Spojeného království)](http://hyytgz.com/ywfw.php?id=21) – britské linky s americkým textem končící u USPS; reklamační podmínky pro odesílatele
- [Huaya Express: 澳大利亚专线小包 (australská linka)](http://hyytgz.com/ywfw.php?id=27) – australská linka letící do USA pro USPS; reklamační podmínky pro odesílatele
- [Huaya Express: 投诉建议 (stížnosti a návrhy)](http://hyytgz.com/message.php) – pole formuláře
- [Huaya Express: 关于我们 (o nás)](http://hyytgz.com/about.php) – bez obsahu
- [Huaya Express: 服务网点 (pobočky)](http://hyytgz.com/outlets.php) – bez obsahu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – anglický název firmy, adresa sledování a odkazy, tvar HYYT, znění a významy skenů (amerického dopravce až po `Delivered`, řádek doručujícího dopravce před sběrným místem), pekingské hodiny (místní hodiny pro kopírované skeny DHL a skeny amerického dopravce v americkém městě, čas Ciudad de México pro kopírované skeny J&T Express), řádky datované po kontrole, odpověď na neznámé číslo, vyhledávání podle reference, žádný doručující dopravce nejmenován, co Peek zobrazuje
:::
