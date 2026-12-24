---
title: ECMS Express sledování: čísla, skeny a kdo doručuje
description: Sledujte zásilku ECMS Express (易客满): jak vypadají 16znaková čísla, co znamenají skeny, kdo balík doručuje a jak se obrátit na ECMS.
slug: ecms-express-sledovani-zasilek
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, také ECMS Global) je mezinárodní expresní společnost, která přepravuje zásilky pro internetové obchody. Pokud obchod odeslal vaši objednávku přes ECMS, má číslo 16 znaků a začíná písmeny EC, ES, AP nebo AX: vložte ho do pole výše. ECMS přepraví balík přes hranice a celnicí, poté ho doručí místní dopravce.

## Sledovací číslo ECMS Express: jak vypadá

Čísla ECMS mají 16 znaků: EC, ES, AP nebo AX, poté tři až pět písmen a zbytek tvoří číslice. S vymyšlenými znaky:

| Číslo | Co to je |
| --- | --- |
| `ECLAX48291057364` | EC, tři písmena a jedenáct číslic: číslo ECMS. |
| `ECSZXA4829105736` | EC, čtyři písmena a deset číslic: také ECMS. |
| `ECSZXAB482910573` | EC, pět písmen a devět číslic: také ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Stejná uspořádání začínající na ES, AP nebo AX. |
| `ECLAX4829105736` | Jen 15 znaků: neodpovídá formátu ECMS. Zkontrolujte, zda nechybí číslice. |

Žádný jiný dopravce v katalogu Peek tato uspořádání nepoužívá. Na mezerách ani velikosti písmen v Peeku nezáleží.

**Kde ho najít.** ECMS tiskne číslo na přepravní list na štítku balíku a obchod vám ho předá v e-mailu o odeslání nebo na stránce objednávky. Pokud ho nemůžete najít, podívejte se, [jak najít sledovací číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledování ECMS končící na `?number=` a číslo toto číslo předvyplní a otevře obrázkové ověření. Jiné odkazy ECMS nesou číslo za `orderNumber=` nebo `trackingno=`. Do Peeku můžete vložit kterýkoli z nich: číslo ECMS v odkazu sám najde.

## Vysvětlení stavů sledování ECMS Express

Sledování ECMS vás nejprve požádá o splnění obrázkového ověření („Security verification“). Poté zásilku shrne jedním z osmi označení, od Shipment Information Received po Delivered nebo Exception, a zobrazí skeny od nejnovějšího s datem, časem a místem. Peek ukazuje každý sken slovy ze záznamu ECMS. V pořadí, v jakém je zásilka dostává:

| ECMS uvádí | Co to znamená pro vás | Peek zobrazí |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Obchod poslal ECMS údaje o zásilce. Samotný balík ještě ECMS nemá. | „Label created“ |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS obdrželo dokumenty potřebné pro celnici nebo ověřilo totožnost příjemce. Stále nejde o sken samotného balíku. | „Label created“ |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Balík je ve skladu ECMS na začátku cesty: jeho první skutečný sken. | „Received by carrier“ |
| `Parcel has arrived at export distribution warehouse` | V exportním distribučním skladu ECMS, tentýž den jako první sken. | „In transit“ |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Balík tento sklad opustil. | „In transit“ |
| `Flight departure`, `Flight arrival` | Let odstartoval a poté přistál. | „In transit“ |
| `Arriving notification received from terminal` | Nákladní terminál letiště hlásí, že náklad z letu dorazil. | „In transit“ |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Sklad ECMS na cílovém letišti: balík tam dorazí před dovozním celním řízením a po jeho skončení odjíždí. | „In transit“ |
| `Shipment started customs clearance process.` | Celnice v cílové zemi zásilku proclívá. | „At customs“ |
| `Shipment completed customs clearance process.` | Dovozní celnice zásilku propustila. | „In transit“ |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | Na pracovišti v cílové zemi, kde je balík zvážen a čeká na místního dopravce. | „In transit“ |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS předává balík místnímu dopravci, který ho doručí. Od této chvíle se může zobrazit jeho číslo. | „In transit“ |
| `Return to origin` | Problém v cílovém středisku, ne vždy vrácení: v historii uložené v kódu Peek místní dopravce zásilku následující den převzal a doručení pokračovalo. | „Needs attention“ |
| `Local carrier has accepted package for final delivery` | Místní dopravce balík převzal. | „In transit“ |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Pohyb sítí místního dopravce v podání ECMS. Druhý řádek se může v dalších dnech opakovat. | „In transit“ |
| `Shipment is out for delivery.` | Na rozvozové trase. | „Out for delivery“ |
| `Available for pickup` | Místní dopravce drží zásilku připravenou k vyzvednutí. | „Ready for pickup“ |
| `Shipment delivered to customer` | Doručeno. | „Delivered“ |

**V čínštině.** Některé historie uvádějí tyto kroky v čínštině a Peek jim přiřazuje stejnou fázi jako jejich anglickým protějškům: `发货预报已收到，正在等待货物到达我们的始发站仓库` (údaje přijaty, čeká se na balík), `干线航班起飞` a `干线航班已到达` (let odletěl, přistál), `货物已进入清关流程` (na celnici), `货物已清关放行` (procleno), `货物已到达目的站仓库` (v cílovém skladu) a `货物出库前往配送中心安排最终派送` (na cestě k místnímu dopravci).

**Časy.** Svým vlastním skenům ECMS přiděluje čas a posun UTC stanice, která je pořídila, a Peek je tak i čte. Skeny místního dopravce předávané přes ECMS nesou nulový posun: Peek je čte jako UTC, ledaže by sken z tohoto zdroje připadl o více než deset minut po čase, kdy ho ECMS zaznamenalo; tehdy Peek čte časy tohoto zdroje jako místní čas s datem podle místa. Řádek letu (`Flight departure`, `Flight arrival`) s časem přesně o půlnoci udává pouze den letu a v Peeku se zobrazuje jako tento den bez času. Viz také [sledování zásilky z Číny](guide:tracking-from-china).

## Kdo doručuje zásilky ECMS Express

Pro poslední úsek ECMS uvádí, že spolupracuje „se spolehlivými místními dopravci“. Jeho sledování může tohoto dopravce uvést v poli „Last Mile Delivery“ jako „LM Provider“, s jeho vlastním číslem pod „LM Tracking No.“ a odkazem „Track with …“. V historiích obsažených v kódu Peek je místním dopravcem v USA [SpeedX](carrier:speedx), jehož skeny ECMS přeposílá jako `Parcel in transit during last mile delivery`.

**Jak dlouho to trvá.** ECMS uvádí, že záleží na zemi původu, cíli a službě. Ze Spojených států jeho stránka služeb udává 3 až 6 pracovních dnů do Spojeného království, 3 až 11 do Kanady, 3 až 8 do Austrálie a 4 až 8 do Evropské unie.

**Pokusy o doručení a vyzvednutí** se řídí pravidly místního dopravce, proto se zeptejte jeho: ECMS žádná pravidla pro příjemce nezveřejňuje. Viz [zmeškané doručení](guide:missed-delivery).

## Zásilka ECMS Express nedorazila nebo sledování stojí

**„We could not find a shipment for this tracking number.“** Sledování ECMS toto číslo nezná: překlep, nebo obchod ještě ECMS neposlal údaje. Peek zobrazuje „Waiting for ECMS Express“ a dál kontroluje. Zkontrolujte číslo; pokud po několika dnech nic nepřijde, zeptejte se prodejce, zda byla zásilka skutečně odeslána. Pokud ECMS číslo ani po dvou dnech nezná a nenajde ho ani žádná sledovací služba, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech.

**Zaseknuto na `Virtual Manifest has been received`.** ECMS má údaje, ale ne samotný balík. Zeptejte se obchodu, kdy zásilku předal.

**Zaseknuto na celnici.** Po `Shipment started customs clearance process.` zásilka čeká na celnici ve vaší zemi. Časté dotazy ECMS uvádějí, že u zásilek DDU nebo DAP může příjemce muset před doručením zaplatit clo a daně; u zásilek DDP je obvykle hradí odesílatel předem. Britská stránka podpory ECMS dodává, že ECMS zásilku nedoručí, dokud nejsou clo a daně zaplaceny, a pokud platba nepřijde do 30 dnů, začne ji vracet. Pokud jste vyzváni k platbě, viz [zásilky zadržené na celnici](guide:customs).

**Nic po `Shipment is tendering to third party carrier for final delivery.`** Místní dopravce balík už má nebo ho brzy převezme a jeho vlastní sledování může být před ECMS napřed. Najděte jeho název a číslo v poli „Last Mile Delivery“ na webu ECMS a pokud tam Peek zásilku ještě nesleduje, přidejte do Peeku i toto číslo. Více v článku [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Doručeno, ale nic nepřišlo.** Zeptejte se místního dopravce, kde balík nechal, a pak to oznamte prodejci. Viz [doručeno, ale neobdrženo](guide:delivered-not-received).

**Ztráta, poškození nebo nesprávné zboží.** Časté dotazy ECMS vás odkazují na obchod či prodejce ohledně výměny nebo vrácení peněz. Reklamaci u ECMS může podat jen odesílatel, a to písemně do 30 dnů od převzetí balíku společností ECMS, proto obchod kontaktujte rychle. Viz [ztracené zásilky](guide:lost-parcel).

**Vráceno.** Mezi důvody ECMS uvádí zakázané či omezené položky, nesprávné nebo neúplné údaje o zásilce, celní potíže, nezaplacená cla a daně a příjemce, který nemůže dokončit celní kroky. Samotný řádek `Return to origin` není důkazem vrácení: pokud se během několika dnů neobjeví skeny místního dopravce, zeptejte se prodejce. Viz [vráceno odesílateli](guide:returned-to-sender).

**Zrušení nebo změna objednávky.** ECMS to neumí: je pouze dopravcem. Obraťte se na prodejce.

## Kontaktní číslo a zákaznický servis ECMS Express

Stránka Contact Us společnosti ECMS uvádí tato čísla pro anglicky mluvící země, bez časového pásma u provozní doby. Kanada a Irsko vlastní položku nemají.

- **Spojené státy**: +1 626 956 5388, customerserviceus@ecmsglobal.com, pondělí až pátek, 09:00 až 18:00.
- **Spojené království**: 01753 528888, cs.uk@ecmsglobal.com, pondělí až pátek, 08:30 až 17:00.
- **Austrálie**: +61 2 8317 6262, cs.au@ecmsglobal.com, pondělí až pátek 11:00 až 20:00, sobota 11:00 až 15:00.
- **Kontaktní formulář**: typ dotazu „Shipment Support“ s polem pro sledovací číslo. Každý region má také e-mailovou adresu.

## Sledování zásilky ECMS Express v aplikaci Peek

[Peek](/) pozná číslo ECMS podle jeho tvaru a ptá se jím sledování ECMS. Nepotřebujete účet, poštovní směrovací číslo ani telefonní číslo.

Obrázkové ověření ECMS je příklad na sčítání nebo odčítání jednociferných čísel. Peek ho přečte sám a při nezdaru to zkusí ještě jednou s novým obrázkem. Když ECMS přesto neodpoví, Peek se mezitím ptá sledovacích služeb a zobrazí historii, kterou mají, v jejich vlastním znění.

Peek ukazuje stav, každý sken s městem, regionem a zemí i cílovou zemi, nejnovější nahoře, se všemi časy v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android historie končí řádkem „Times are in your time zone:“ a jeho názvem. Vynechává referenční číslo obchodu i případné platební odkazy ze záznamu ECMS a nezobrazuje hmotnost ani očekávané datum doručení.

Když záznam ECMS uvádí místního dopravce, kterého Peek zná, zobrazí Peek „Delivery with“ a tohoto dopravce, včetně jeho čísla, pokud ho skeny ECMS obsahují. Dokud má tento dopravce jen avízo o zásilce bez vlastního skenu, ukazuje místo toho „Announced to …, not received yet“. Pokud Peek čte vlastní sledování tohoto dopravce, ptá se i jeho, a jakmile ten ukáže sken alespoň tak čerstvý jako poslední sken ECMS, Peek zásilku sleduje tam a skeny ECMS si ponechá. Jinak přidejte „LM Tracking No.“ jako samostatnou zásilku: Peek sleduje více než 5 500 dopravců.

Dokud máte zásilku otevřenou, nebo v den jejího doručení se zapnutými oznámeními, kontroluje Peek stav až každých 10 minut, a v den výjezdu zásilky na rozvoz od 6:00 místního času až každé 2 minuty, dokud odpovídá vlastní sledování ECMS; jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Přes samotné sledovací služby jde o kontrolu každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den výjezdu na rozvoz, dokud ji máte otevřenou nebo jsou zapnutá oznámení. Jakmile Peek sleduje zásilku u místního dopravce, přebírá jeho tempo. Po dvou dnech bez novinek (po 12 hodinách, dokud zásilka stále zobrazuje „Label created“ nebo „Received by carrier“) kontroluje Peek každou hodinu a po sedmi dnech bez novinek ve stavu „Label created“ každých 6 hodin. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Umí vás upozorňovat na „Every scan“, „Important steps“ nebo „Delivery only“. „Important steps“ zahrnují celní krok ECMS, `Return to origin`, rozvozovou trasu, `Available for pickup` a doručení, nikoli lety ani skladové skeny. Peek za vás nemůže kontaktovat ECMS ani prodejce.

## Otázky ke sledování ECMS Express

### Co je ECMS Express (易客满)?

Mezinárodní expresní a logistická společnost založená v roce 2013 s vlastními pobočkami v pevninské Číně, Hongkongu, Singapuru, USA, Spojeném království, Evropě, Jižní Koreji a Japonsku. Její čínský web uvádí název společnosti jako 天津易客满国际物流有限公司.

### Kde mohu sledovat zásilku ECMS Express?

V poli výše nebo na stránce ECMS „Track Your Shipment“ na ecmsglobal.com po projití obrázkového ověření.

### Kdo doručuje zásilky ECMS Express v mé zemi?

Místní dopravce, se kterým ECMS spolupracuje a kterého sledování ECMS může uvést pod „LM Provider“. V historiích obsažených v kódu Peek je to v USA SpeedX; pro jiné země zkontrolujte toto pole nebo se zeptejte prodejce.

### Co znamená „Shipment is tendering to third party carrier for final delivery“?

ECMS předává vaši zásilku místnímu dopravci, který ji doručí; jeho číslo se pak může objevit pod „LM Tracking No.“ ve sledování ECMS. Peek zobrazuje „In transit“.

### Koho kontaktovat kvůli ztracené zásilce ECMS Express?

Nejprve prodejce: časté dotazy ECMS odkazují příjemce na obchod kvůli vrácení peněz a náhradě a reklamovat u ECMS může pouze odesílatel. Ohledně samotného doručení se ptejte místního dopravce; ECMS uvádí telefonní čísla v USA, Spojeném království a Austrálii.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – expresní doprava pro e-shopy
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – založeno v roce 2013
- [易客满: 关于我们 (o nás)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, vlastní pobočky, název společnosti
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – místní dopravci pro poslední úsek, doby přepravy ze Spojených států
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – obrázkové ověření, souhrnné stavy, skeny, pole „Last Mile Delivery“, hlášení o nenalezení, odkaz
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – přepravní list, cla a daně, vratky, zrušení, ztracené zásilky, reklamace odesílatele do 30 dnů
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionální telefonní čísla a provozní doba, kontaktní formulář
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – doručení až po zaplacení cla a daní, vrácení po 30 dnech bez platby
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvary čísel, odkazy, obrázkové ověření a opakování, znění skenů v angličtině a čínštině a jejich fáze, časy, místa, místní dopravce a jeho číslo, co Peek vynechává, sledovací služby
:::
