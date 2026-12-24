---
title: Sledování CNE Express: čísla 3A5V, stavy a kontakt
description: Sledujte zásilku CNE Express (递一物流) z Číny: formát 3A5V…, stavy Arrived at destination a celnice, místní partneři, doba doručení a kontakt.
slug: cne-express-sledovani-zasilky
published: 2026-12-05
updated: 2026-12-25
---

Sledujte zásilku CNE Express (递一物流, CNE EXPRESS CO LTD, společnost založená v Šanghaji v roce 2003) z Číny vložením jejího čísla ve tvaru `3A5V` + 9 číslic do pole výše nebo do [anglického sledování CNE](https://www.cne.com/en/track). CNE posílá přeshraniční objednávky pro prodejce na eBay, Walmart, TikTok, Temu a SHEIN a závěrečné doručení předává místním partnerům, jako jsou USPS, Royal Mail, DHL, La Poste, Evri, GLS nebo DPD — podívejte se na `Last mile number` v části `Shipment Information` na webu CNE, nebo nechte Peek rozpoznaná předání sledovat automaticky.

## Sledovací číslo CNE Express: jak vypadá

CNE nezveřejňuje oficiální formát čísel. Tvar, který Peek rozpozná jako CNE, s vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `3A5V482910573` | 3A5V a 9 číslic: číslo CNE Express. |
| `3A5V48291057` | Jen 8 číslic: neodpovídá tvaru CNE. Peek CNE neuvádí a tvar nesedí na žádného dopravce, takže po přidání Peek číslo vyhledá přes sledovací služby. Zkontrolujte, zda nechybí číslice. |

Malá písmena, mezery ani pomlčky v Peeku nevadí. Sledování CNE přijme několik čísel najednou, oddělených mezerami nebo čárkami.

**Kde ho najdete.** V e-mailu o odeslání od prodejce nebo na stránce objednávky. Pokud ho nemůžete najít, podívejte se na [jak najít sledovací číslo](guide:find-tracking-number), případně na návody pro [objednávky Temu](guide:temu-orders) a [objednávky SHEIN](guide:shein-orders).

**Další čísla.** V sekci `Shipment Information` může sledování CNE zobrazit i `Order number` prodejce a `Last mile number`: číslo doručujícího dopravce pro vaši zásilku spolu s jeho webem a telefonem.

**Poštovní zásilky CNE.** CNE prodává také vlastní služby China Post, například International E-packet a China Post Packet. U čísla ve tvaru China Post viz [China Post](carrier:china-post).

## Vysvětlení stavů sledování CNE Express

Sledování CNE zobrazuje nad řádky každé zásilky souhrnný stav. V angličtině, jak je CNE označuje:

| Stav CNE | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Shipping` | Na cestě. | stav nejnovějšího řádku |
| `Customs inspection` | Zadrženo celnicí (扣关 na čínské stránce CNE). | "At customs" |
| `Delivered` | Doručeno. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Chybná adresa, ztracená či zničená zásilka nebo jiný problém. | "Needs attention" |
| `Returned` | Odesláno zpět prodejci. | "Returned to sender" |
| `Not delivered` | Čínská stránka CNE uvádí 未发送, „neodesláno“: zásilka ještě nevyrazila. | stav nejnovějšího řádku |

Objevit se může také `Time out` a `Unknown`: u nich se Peek řídí řádky historie. Každý řádek uvádí čas, text CNE a místo. Řádky, které lidé vidí, v pořadí, v jakém jimi zásilka obvykle prochází:

| CNE uvádí | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Parcel Infomation Received` | Prodejce poslal CNE údaje o zásilce (překlep je ze strany CNE). CNE zásilku ještě nemá. | "Label created" |
| `Picked Up by Courier` | CNE převzala zásilku od prodejce v Číně. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | V provozovně CNE: naskenováno, vytříděno, naloženo. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Opustilo provozovnu. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Na letišti v Číně, pak přes vývozní celnici pevninské Číny. Nejde o celnici vaší země. | "In transit" |
| `Shipment Departed From Original Country` | Let opustil Čínu. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Mezipřistání po cestě. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Zásilka přistála ve vaší zemi. Třídění a celnice teprve přijdou: není na vašem místním doručovacím depu. | "In transit" |
| `The shipment is picked up by customs broker` | Celní zástupce zásilku převzal k dovoznímu odbavení. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Prošla dovozní celnicí a poté byla vyzvednuta z letiště. | "In transit" |
| `Handled by local carrier` | CNE zásilku předala dopravci, který doručuje ve vaší zemi. Dále následuje vlastní příjem tohoto dopravce. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | U doručujícího dopravce nebo v třídicím centru před ním. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Vytříděno ve vaší zemi a odesláno na místní stanici doručujícího dopravce, kam dorazí před rozvozem. Tento „transit“ je poslední úsek, nikoli zastávka v zahraničí. | "In transit" |
| `On Board with Courier` | V dodávce kurýra: na cestě k doručení. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kurýr nikoho nezastihl doma. Doručení se zkusí znovu. | "Delivery attempted", nebo "Needs attention", dokud stav CNE říká `Exception` |
| `Sorting failed []` | Při třídění došlo k chybě. Prázdné závorky pocházejí od CNE. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE zásilku poslala zpět prodejci, svému zákazníkovi. | "Returned to sender" |

Po předání se v historii CNE objevují vlastní řádky doručujícího dopravce, často jako krátký štítek s následným vysvětlením. Peek čte štítek a u formulací, které nezná, stav přidělený CNE tomuto řádku. Sledování CNE vypisuje časy bez časového pásma a ne všechny jsou v jednom čase (viz otázky níže).

## Kdo doručuje zásilky CNE Express

CNE provozuje vlastní linky do Evropy, USA, Kanady, Austrálie, Brazílie a dalších zemí a pro doručení v zahraničí vybírá místní partnery. Její stránka partnerů řadí mezi globální logistické partnery USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD a POST Luxembourg.

Peek čte tři kódy, které CNE dává dodavatelům poslední míle: DHL v Německu ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) ve Spojeném království a [USPS](carrier:usps) v USA. Když CNE jednoho z nich uvede a přidá jeho vlastní číslo zásilky, karta zásilky v Peeku to oznámí (například "Delivery with USPS") a zobrazí číslo. Dokud má daný dopravce jen avízo bez vlastního skenu, karta místo toho uvádí "Announced to …, not received yet". Bez tohoto čísla Peek doručujícího dopravce neuvádí: dopravce sleduje zásilku pod vlastním číslem, nikoli pod číslem CNE. Jiné kódy, například US SPX, v Peeku dopravce nepřiřadí.

CNE nezveřejňuje pravidla pro pokusy o doručení, oznámení ani výdejní místa: ta stanovuje doručující dopravce. Podívejte se na jeho stránku, například [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) nebo [POST Luxembourg](carrier:post-luxembourg), a na [zmeškané doručení](guide:missed-delivery).

**Celnice v EU.** Na zboží koupené online mimo EU se od 1. července 2026 vztahuje clo 3 € za položku u zásilek do hodnoty 150 € a od 1. listopadu 2026 unijní manipulační poplatek 2 € za položku bez ohledu na hodnotu. Položkou je zboží se stejným sazebním zařazením, popisem a případně původem. V oblasti DPH EU se platí také dovozní DPH, pokud nebyla vybrána při nákupu přes IOSS. CNE 22. října 2026 oznámila prodejcům, že na trasách do EU od 26. října vybírá poplatek 2 € od nich předem za každý celní kód v každé zásilce nad rámec cla 3 €, které stejným způsobem účtuje od července, a celní řízení vyřizuje podle údajů deklarovaných prodejcem. V oznámení se nic nepíše o DPH ani o částkách, které po vás může požadovat doručující dopravce. Jinde poplatky závisí na vaší zemi: viz [zásilky na celnici](guide:customs).

**Zpoždění.** Oznámení o zpožděních na trasách, například kvůli stávkám nebo nepříznivému počasí v zahraničí, CNE zveřejňuje na své čínské stránce novinek (新闻公告).

## Zásilka CNE Express se neaktualizuje, je ztracená nebo vrácená

Zákazníky CNE jsou prodejci, kteří přepravu objednali: u opožděné, ztracené, poškozené nebo vrácené zásilky kontaktujte nejprve prodejce nebo tržiště.

**Zatím nic.** Pokud sledování CNE nic nenajde, CNE zatím nemá o čísle žádný záznam: Peek zobrazí "Waiting for CNE Express" a dál kontroluje. Pokud CNE číslo nezná ani po dvou dnech a nenajde ho žádná sledovací služba, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. `Not delivered` znamená, že zásilka ještě nebyla odeslána (未发送 na čínské stránce CNE); Peek pak ukazuje stav nejnovějšího řádku, například "Label created" pro `Parcel Infomation Received`. Pokud se za pár dní nic nezmění, ověřte číslo u prodejce.

**Dny bez aktualizace.** Když zásilka stále na cestě nemá čtyři dny žádný nový řádek, Peek ji označí dnem posledního řádku ("No tracking update since Mon 12 Oct") a připomene, že zásilky bývají tiché při dlouhých letech, na celnici nebo o víkendu; po třech týdnech bez novinek doporučí obrátit se na prodejce. Dokud Peek sleduje zásilku na webu CNE, poznámka obsahuje odkaz "Get help from CNE Express" na kontaktní stránku CNE. Zásilka, která stále ukazuje "Label created", nedostane poznámku ani odkaz: Peek uvede "The sender hasn’t handed it to CNE Express yet." Viz [proč se sledování přestalo aktualizovat](guide:tracking-not-updating) a [sledování zásilek z Číny](guide:tracking-from-china).

**Na celnici.** `Customs inspection` (扣关, zadrženo celnicí) nebo `The shipment is picked up by customs broker` znamená, že zásilku má celnice. CNE ji proclívá na základě údajů od prodejce, proto se při zdržení nejprve obraťte na prodejce.

**Ztracená, zničená, chybná adresa nebo vrácená.** Při `Lost`, `Destroyed` nebo `Invalid address` napište ihned prodejci a požádejte o vrácení peněz nebo novou zásilku: prodejce si CNE objednal a CNE jedná s ním. `Returned` nebo `It was returned to customer's address by CNE` znamená, že se zásilka vrátila prodejci: požádejte obchod o opětovné zaslání nebo refundaci. Viz [ztracené zásilky](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

**Doručeno, ale zásilka chybí.** Na sledování CNE řádek s `View POD` obsahuje doklad o doručení, například fotografii: pro zobrazení CNE vyžaduje jméno příjemce nebo PSČ. Zkontrolujte místa, kde mohla být zanechána, zeptejte se sousedů a pak informujte prodejce. Viz [doručeno, ale nedorazilo](guide:delivered-not-received).

## Zákaznický servis a kontakt CNE Express

Na [kontaktní stránce CNE](https://www.cne.com/en/about/contact):

- **Infolinka**: 400-021-5600, čínské servisní číslo, které CNE nazývá National Service Hotline.
- **Hlavní kancelář v Šanghaji**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Provozní doba**: 08:30 až 18:00, pondělí až neděle. CNE neuvádí časové pásmo; její třídicí centra pracují nepřetržitě.
- **Online formulář**: konzultační formulář na téže stránce. Jako typ vyberte `Complaint` a zadejte telefon, e-mail, jméno, sledovací číslo a zprávu.

CNE neuvádí e-mail zákaznické podpory; její další pobočky po Číně slouží prodejcům. Ohledně objednávky kontaktujte nejprve prodejce: CNE si objednal on, nikoli vy.

## Sledujte zásilku CNE Express v Peeku

[Peek](/) rozpozná CNE Express hned podle čísla 3A5V ("Detected carrier"). Sledovací odkaz cne.com s `?no=` zařadí zásilku pod CNE Express bez ohledu na tvar čísla; pokud odkaz obsahuje více čísel, Peek vezme první. Vložte i jakékoli jiné číslo CNE: Peek sleduje přes 5 500 dopravců. Když tvar čísla odpovídá několika dopravcům, Peek zobrazí "Checking tracking services…", zatímco se ptá; když neodpovídá žádnému, vyhledá ho po přidání. Pokud Peek CNE neuvede, klepněte na "Change" a vyberte CNE Express v sekci "All carriers" (hledání CNE nebo 递一物流 ho najde také), případně použijte "Change carrier" u už přidané zásilky.

Peek čte vlastní sledování CNE: stav, každý řádek s místem, cílovou zemi i doručujícího dopravce, když CNE uvede jednoho ze tří výše s jeho číslem. Řádek `Arrived at destination` a řádek CNE o předání místnímu dopravci čte v pekingském čase, u ostatních řádků určí čas podle místa nebo úseku přepravy a všechny časy zobrazí v časovém pásmu vašeho zařízení. Číslo objednávky prodejce, web a telefon doručujícího dopravce ani doklad o doručení od CNE neuvádí. CNE neposkytuje předpokládané datum doručení ani hmotnost.

Když CNE jmenuje doručujícího dopravce a uvede jeho číslo, Peek se zeptá i toho dopravce: jednoho ze tří výše, pošty vaší země v případě poštovního čísla zásilky (dvě písmena, devět číslic, dvě písmena), nebo jediného dopravce, na kterého tvar daného čísla ukazuje. Jakmile tento dopravce zobrazí sken alespoň tak čerstvý jako nejnovější od CNE, Peek sleduje zásilku u něj a historii CNE zachová.

Dokud máte zásilku otevřenou, nebo v den doručení se zapnutými oznámeními, kontroluje ji Peek až každých 10 minut a od 6:00 podle hodin nejnovějšího skenu (UTC, pokud sken neuvádí časové pásmo) v den, kdy CNE zásilku naskenuje jako předanou k doručení, až každé 2 minuty, pokud vlastní sledování CNE odpovídá (přes samotné sledovací služby každou hodinu, každé 3 hodiny po dni beze změny a v ten den až každých 15 minut); jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Když doručení převezme jiný dopravce, Peek se řídí jeho tempem. Po dvou dnech bez zpráv (12 hodinách, dokud zásilka stále ukazuje "Label created" nebo "Received by carrier") kontroluje Peek každou hodinu a každých 6 hodin po sedmi dnech bez zpráv ve stavu "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na "Every scan", "Important steps" nebo "Delivery only". Nemůže za vás kontaktovat CNE ani prodejce.

## Otázky ke sledování CNE Express

### Je CNE Express (递一物流) spolehlivá?

Ano. CNE EXPRESS CO LTD (递一国际物流有限公司), založená v roce 2003 se sídlem v Šanghaji, provozuje třídicí centra v Ťia-singu a Tung-kuanu, která podle jejích slov od roku 2020 zvládají přes 2 miliony zásilek denně, a posílá zásilky pro prodejce na Amazon, eBay, Walmart, TikTok, Temu a SHEIN.

### Kdo doručuje zásilky CNE Express a kde najdu číslo poslední míle?

CNE předává konečné doručení místnímu poštovnímu nebo kurýrnímu partnerovi — její stránka partnerů uvádí USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri a POST Luxembourg. Podívejte se v sekci `Shipment Information` na sledování CNE na `Last mile number` (Peek automaticky sleduje předání dopravcům DHL Německo, Royal Mail, USPS a platné cílové poště).

### Co znamená „Arrived at destination“ ve sledování CNE Express?

Vaše zásilka přistála ve vaší zemi, nikoli na místním doručovacím depu — před předáním místnímu dopravci ještě čeká třídění a dovozní celnice. CNE tento sken zapisuje v pekingském čase, zatímco místní dopravce může používat místní čas, takže časová razítka mohou vypadat zpřeházeně.

### Jak dlouho trvá doručení s CNE Express?

Stránky služeb CNE uvádějí orientační doby 3 až 8 pracovních dnů pro CNE Priority Express (do USA, Spojeného království, Francie a Německa) a 5 až 20 pracovních dnů pro CNE Standard Express; řiďte se odhadem doručení uvedeným obchodem.

### Jak kontaktovat CNE Express kvůli zaseknuté nebo ztracené zásilce?

Zeptejte se nejprve prodejce, protože smlouvu s CNE má on. Chcete-li kontaktovat přímo CNE, zavolejte na čínskou infolinku `400-021-5600` nebo do šanghajské kanceláře `+86 21-5109 6677` (08:30 až 18:00, pondělí až neděle, bez uvedeného časového pásma), případně odešlete konzultační formulář na [cne.com/en/about/contact](https://www.cne.com/en/about/contact) pod typem `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – sledování, štítky stavů, řádky, Shipment Information, View POD
- [CNE: 运单追踪 (sledování, čínsky)](https://www.cne.com/track) – 未发送 a 扣关 za anglickými štítky
- [CNE: Home](https://www.cne.com/en) – 2003, Šanghaj, místní partneři v zahraničí, destinace, platformy, infolinka
- [CNE: 首页 (domovská stránka, čínsky)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – třídicí centra, kapacita přes 2 miliony zásilek denně od roku 2020, platformy
- [CNE: Partner](https://www.cne.com/en/about/partner) – globální logističtí partneři
- [CNE: Contact us](https://www.cne.com/en/about/contact) – infolinka, kancelář v Šanghaji, provozní doba, konzultační formulář
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – služby China Post prodávané přes CNE
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 až 8 pracovních dnů, trasy
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 až 20 pracovních dnů
- [CNE: 新闻公告 (novinky a oznámení)](https://www.cne.com/news/notice) – oznámení o zpožděních podle destinací
- [CNE: 关于欧盟国家2026年11月税改通知 (oznámení o daňové změně EU)](https://www.cne.com/news/article/rDe4ANa6KYOW) – 2 € vybírané od prodejců předem od 26. října nad rámec 3 €, za zásilku a celní kód; proclení podle deklarace prodejce
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo 3 € od 1. července 2026, unijní manipulační poplatek 2 € od 1. listopadu 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za položku bez ohledu na hodnotu, definice položky
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla a odkazy, znění a kódy (třídění poslední míle, místní stanice a neúspěšné doručení), dodavatelé poslední míle, časová pásma, předání, co Peek čte
:::
