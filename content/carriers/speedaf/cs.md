---
title: Sledování Speedaf Express: čísla, stavy a kontakty
description: Sledujte balík Speedaf Express (速达非) z Číny do Nigérie, Keni, Ghany, Pákistánu nebo SAE: čísla NG/KE/PK, stav pending Tax, 3 pokusy a linky.
slug: speedaf-sledovani-zasilky
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, založená v roce 2019 se ZTO mezi původními akcionáři) přepravuje letecky e-commerce balíky z Číny do Afriky, na Blízký východ, do Pákistánu a částí Evropy a doručuje je vlastními kurýry (orientační doba u eParcel 5–10 pracovních dnů). Sledujte svůj nákladní list s kódem země (`NG…`, `KE…`, `PK…`, `AE…`) velkými písmeny na [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), v aplikaci Speedaf nebo v poli výše.

## Sledovací číslo Speedaf: jak vypadá

Číslo Speedaf začíná kódem cílové země: NG pro Nigérii, KE pro Keňu a podobně. Dva formáty s vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `NG482910573R` | Kód země, 9 číslic a písmeno, obvykle R, někdy E. |
| `KE482910573649` | Kód země a 12 číslic. |
| `PK482910573649T` | Totéž s písmenem T na konci. |
| `LP48291057364918` | Nejde o Speedaf: reference [Cainiao](carrier:cainiao) z AliExpressu. |

Sledování Speedaf přijímá až 20 čísel najednou, jedno na řádek. Pište je velkými písmeny: malá písmena bere jako neznámá. Nemáte žádné číslo? Viz [jak najít sledovací číslo](guide:find-tracking-number) nebo [objednávky AliExpress](guide:aliexpress-orders).

## Co znamenají stavy sledování Speedaf

Speedaf píše skeny anglicky, jinak čínsky a někdy v jazyce vaší země. Pobočky se v řádku uvádějí v závorkách, například 【this】. V pořadí, v jakém jimi prochází balík z Číny:

| Speedaf uvádí | Peek zobrazí | Co to pro vás znamená |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Sklad Speedaf v Číně, uvedený před textem, převzal balík. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Zařazeno do dávky a poté odesláno ze skladu. |
| `clearance in progress` | In transit | Vývozní celní prohlášení v Číně. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Na letiště, na nákladní let a poté přistálo ve vaší zemi. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Předáno z letiště na celnici ve vaší zemi. |
| `pending Tax` | At customs | Před propuštěním z celnice je třeba uhradit clo (viz níže). |
| `Customs clearance tax paid` | At customs | Clo je zaplaceno; celní řízení pokračuje. |
| `Customs Clearance Completed` | In transit | Celnice balík propustila. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | Ve skladu nebo distribučním centru Speedaf ve vaší zemi. |
| `Received in` | In transit | Převzala ho první pobočka Speedaf ve vaší zemi. Nejde o nové vyzvednutí. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Přesun mezi centry Speedaf a pobočkou, která doručuje vám. |
| `scanned for delivery` | Out for delivery | Balík má u sebe kurýr na rozvoz. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Doručení bylo přesunuto na jiný den, uvedený v závorkách za textem. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Balík byl odmítnut. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kurýr se vrátil, protože nebylo uhrazeno clo. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | Čeká na pobočce Speedaf uvedené před textem. Vyzvedněte ho s kódem. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Doručeno nebo vyzvednuto. Řádek může uvést výdejní místo. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Vrací se do skladu Speedaf. |
| `Warehouse received` | Returned to sender | Vrácený balík je zpět ve skladu Speedaf. |

Samotné `In Transit` může skrývat zadržení: kód Speedaf pod ním označuje balík pozdržený kvůli inventuře. `Products not for personal use` a `Clearance Exception` znamenají dotaz či problém na celnici; `Long Time Tax No Paid,Email To Sender` značí, že clo dlouho nebylo uhrazeno a Speedaf píše odesílateli. V čínštině sledujte `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") a `包裹【已签收】` ("Delivered").

## Doručení Speedaf: ke dveřím, pobočka a pokusy

Speedaf provozuje vlastní kurýry na poslední míli s doručením ke dveřím a na dobírku (COD). Stránka "Look for Service Site" ukazuje pobočky na mapě.

Pravidla doručení vycházejí z podmínek jednotlivých zemí určených pro odesílatele a liší se. Podmínky Nigérie a SAE platí pro tamní vnitrostátní doručení Speedaf:

- **Spojené arabské emiráty:** "Every shipment will have 3 free delivery attempts"; nedoručitelný balík se vrací odesílateli.
- **Keňa, Uganda a Pákistán:** balík se vrací odesílateli, pokud "cannot be delivered successfully upon a third attempt", nebo pokud ho odmítnete či odmítnete uhradit poplatky. Všechny tři země dodávají, že Speedaf doručuje na adresu, "but not necessarily to the named receiver in person".
- **Nigérie a SAE:** balík se považuje za nedoručitelný, pokud odmítnete zásilku nebo částku dobírky (COD), pokud je adresa nesprávná či mimo oblast Speedaf nebo pokud požadovaný den doručení "exceeds Speedaf holding time". Ani jedna země tuto dobu uložení neuvádí.

Speedaf nezveřejňuje lhůtu pro vyzvednutí na svých pobočkách. Zmeškali jste kurýra? Viz [nezdařené doručení](guide:missed-delivery).

## Celní poplatek Speedaf: stav pending Tax

Pokud je třeba zaplatit clo, sledování se zastaví na `pending Tax`. U balíku do Jihoafrické republiky pak stránka sledování Speedaf vedle čísla nákladního listu zobrazí odkaz "I want to pay taxes" a po úhradě "Taxes paid".

Pokud po vás platbu žádá SMS nebo e-mail, nejprve ji porovnejte se sledováním na speedaf.com: viz [podvodné SMS o doručení](guide:delivery-scam-texts) a [balíky zadržené na celnici](guide:customs).

## Balík Speedaf se zpozdil, ztratil nebo je doručený, ale nedorazil

**Zasekl se.** Pokud se sledování několik dní nepohnulo, viz [sledování balíku z Číny](guide:tracking-from-china) a [sledování, které se neaktualizuje](guide:tracking-not-updating).

**Kdo může reklamovat.** Podmínky Speedaf pro Keňu, Ugandu a Pákistán uvádějí "The claim is only between the shipper and SPEEDAF"; podmínky Nigérie a SAE "Claims will only be settled with the Shipper." U online objednávky je odesílatelem obchod, proto požádejte obchod nebo tržiště o vrácení peněz či nový balík.

**Oznamte to obchodu rychle.** Podmínky Speedaf stanovují krátké lhůty:

- **Poškození:** písemně do 7 kalendářních dnů od doručení v Keni a Ugandě, do 72 hodin v Nigérii a SAE, do 48 hodin v Saúdské Arábii.
- **Doručeno, ale neobdrženo:** zpochybnění potvrzení o doručení do 5 kalendářních dnů v Nigérii a SAE, do 5 pracovních dnů v Pákistánu.
- **Ztráta:** v Nigérii a SAE reklamace sledování do 14 kalendářních dnů od převzetí. Bez skenu déle než 24 hodin Speedaf pátrá 7 pracovních dnů a poté prohlásí balík za ztracený, pokud se nenajde.

Stránka sledování Speedaf uvádí, kdo balík podepsal: zkontrolujte to nejprve. Více v [doručeno, ale neobdrženo](guide:delivered-not-received) a [ztracené balíky](guide:lost-parcel).

## Kontaktní číslo Speedaf a zákaznická podpora

Podle stavu k 28. říjnu 2026 (Egypt a Maroko k 8. listopadu, Nigérie a Čína k 14. listopadu 2026) uvádí každý národní web Speedaf vlastní kontakty v patičce stránky (Irsko a Zambie se otevírají přes volič země: vyberte zemi, poté English):

| Země | Telefon | E-mail | Provozní doba |
| --- | --- | --- | --- |
| Nigérie | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (také WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | Po–Pá 8:00–17:00, So 8:00–14:00 |
| Ghana | +233 30 824 9100 | gh.info@speedaf.com | Po–So 8:30–17:30 |
| Keňa | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | Po–Pá 8:00–18:00, So 8:00–14:00 |
| Uganda | +256 709 198 795 | ug.info@speedaf.com | Po–Pá 9:00–17:00, So 9:00–14:00 |
| Zambie | +260 971269390 | zm.info@speedaf.com | Po–Pá 7:45–17:15, So 8:00–13:00 |
| Jihoafrická republika | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | neuvedeno |
| Pákistán | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | Po–Ne 9:00–18:00 |
| SAE | +971 800 178 | ae.info@speedaf.com | Po–So 9:00–18:00 |
| Saúdská Arábie | neuvedeno | sa.info@speedaf.com | neuvedeno |
| Irsko | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | Po–Pá 8:30–17:30 |
| Egypt | +20 15818, +20 1050383370 | eg.info@speedaf.com | So–Čt 9:00–18:00 |
| Maroko | +212 522 100 888 | ma.info@speedaf.com | Po–Pá 9:00–18:00 |
| Čína | +86 400 888 0975 | info@speedaf.com | Po–Pá 9:30–18:30 |

Centrum nápovědy Speedaf přidává horkou linku pro ostatní země na seznamu: Kazachstán +7 778 371 9358, Mauricius 4687316, Maledivy +960 7678788, Švýcarsko +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, Po–Pá 8:00–18:30), Srbsko +41 798559737, Černá Hora +382 60021040, Albánie +355 45620111. Každý web má také formulář "Customer Support".

## Sledování balíku Speedaf v Peeku

[Peek](/) rozpozná číslo Speedaf podle tvaru, když začíná NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV nebo TR a následuje 9 číslic a R nebo E, nebo když za jedním z těchto kódů, CV nebo IE následuje 12 číslic a T. Pokud je za kódem 12 číslic bez T, samotný tvar nestačí: Peek se zeptá Speedaf a zobrazí se "Checking tracking services…", poté "Speedaf has this parcel.", pokud Speedaf číslo zná. Pro Švýcarsko, Albánii, Černou Horu ani Srbsko Peek tvar čísla nezná: u nich a u čísel neodpovídajících žádnému tvaru vyberte "Speedaf" přes "Change". Sledovací odkaz speedaf.com s `tradeNo=` se načte jako Speedaf bez ohledu na číslo v něm. Peek odesílá číslo velkými písmeny, takže malá písmena nevadí.

Peek čte vlastní sledování Speedaf: stav, historii, cílovou zemi a čas doručení. Každý sken nese čas své pobočky – čínský ve skladech, pak čas vaší země – a Peek ho ukáže v časovém pásmu vašeho zařízení; na peektracker.com a v aplikacích pro iPhone a Android končí historie textem "Times are in your time zone:" a jejím názvem. Speedaf uvádí pobočky jen uvnitř řádků, takže mapa chybí; očekávaný den doručení Peek obvykle neukazuje: když Speedaf přesune doručení na jiný den, nový den je v řádku tohoto skenu. Pokud Speedaf číslo zná, ale neukazuje skeny, jako u některých starších balíků, Peek zobrazí "Waiting for Speedaf" a pokračuje v kontrolách; u 12místného čísla nezařazeného pod Speedaf se stránka balíku ptá "Do you know who delivers it?", dokud ho nějaký dopravce nepozná. Pokud Speedaf ani o dva dny později nezná číslo balíku vedeného pod Speedaf a nic jiného na něj neodpovědělo, Peek na to upozorní a dodá, že se zásilka ze zahraničí může objevit až po několika dnech. V účtu Peek se pak číslo znovu ověří jen 3 a 7 dní po přidání a po 14 dnech už ne, pokud zásilku nikdo neobnoví ani neotevře její odkaz.

Jméno toho, kdo balík podepsal, zůstává pro vás ve skenu doručení; sdílený odkaz ho skryje a ukáže tento sken jako `Delivered`. Peek rovněž vynechává potvrzení o doručení, odkaz k platbě cla a počet krabic a sleduje jen přidané číslo, nikoli další krabice nákladního listu. Speedaf doručuje sám, takže druhý dopravce není.

Když máte balík otevřený nebo v den doručení se zapnutými oznámeními, Peek kontroluje až každých 10 minut a až každé 2 minuty od 6:00 místního času v den, kdy Speedaf naskenuje balík do rozvozu, dokud odpovídá vlastní sledování Speedaf (jen přes sledovací služby každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v ten den); jinak každou hodinu. V den doručení Peek po několika hodinách bez zpráv kontroluje méně často. Po dvou dnech bez zpráv (12 hodin, dokud balík stále ukazuje "Label created" nebo "Received by carrier") Peek kontroluje každou hodinu a každých 6 hodin po sedmi dnech bez zpráv ve stavu "Label created". Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu. Může vás upozorňovat na každý sken, jen důležité kroky nebo "Delivery only". Nemůže za vás zaplatit clo, přeobjednat doručení ani kontaktovat Speedaf či obchod.

## Otázky ke sledování Speedaf

### Je Speedaf Express důvěryhodný?

Ano. Speedaf je logistická společnost založená v roce 2019 se ZTO mezi původními akcionáři, která provozuje vlastní sledování na speedaf.com a kurýry na poslední míli v Africe, na Blízkém východě, v Pákistánu a na vybraných evropských trzích.

### Do kterých zemí Speedaf doručuje a jak dlouho to trvá?

Kromě Číny uvádí Speedaf Egypt, Jihoafrickou republiku, Maroko, SAE, Ghanu, Nigérii, Keňu, Ugandu, Saúdskou Arábii, Pákistán, Kazachstán, Mauricius, Maledivy, Švýcarsko, Černou Horu, Albánii, Irsko, Srbsko a Zambii. Služba eParcel uvádí orientační dobu přepravy z Číny 5–10 pracovních dnů (bez záruky).

### Co znamená "pending Tax" ve sledování Speedaf?

Před propuštěním balíku celnicí ve vaší zemi je třeba zaplatit clo nebo daň (pro Jihoafrickou republiku přidává speedaf.com odkaz "I want to pay taxes"). Po zaplacení následují `Customs clearance tax paid` a `Customs Clearance Completed`.

### Kolik pokusů o doručení Speedaf provádí?

V SAE uvádějí podmínky Speedaf 3 bezplatné pokusy o doručení a v Keni, Ugandě a Pákistánu se balík vrací odesílateli, pokud třetí pokus selže nebo odmítnete převzetí či úhradu poplatků.

### Jak kontaktovat zákaznickou podporu Speedaf v Nigérii, Keni, Ghaně, Pákistánu nebo SAE?

Použijte místní linku nebo e-mail vaší země z tabulky výše — např. Nigérie `+234 800 070 7070`, Keňa `+254 741 000 666`, Ghana `+233 30 824 9100`, Pákistán `+92 311 118 7654` nebo SAE `+971 800 178`. Reklamace se řeší jen s odesílatelem, proto také rychle kontaktujte obchod.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – založeno 2019, ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – země; kontakty Irska a Zambie (vyberte zemi, pak English); kontakty Číny (čteno 14. listopadu 2026)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – balíky z Číny pro online prodejce, 5-10 pracovních dnů
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – vlastní kurýři na poslední míli, dobírka COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, doručení ke dveřím
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – doba přepravy; sledování na webu nebo v aplikaci pro zákazníky, linky podle zemí (čteno 14. listopadu 2026)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – až 20 čísel; odkaz pro platbu cla v Jihoafrické republice
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – mapa poboček
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – kontaktní formulář
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – telefony, e-maily, provozní doba, WhatsApp (čteno 14. listopadu 2026)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – telefon, e-mail, provozní doba
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – telefony, e-mail, provozní doba, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – telefon, e-mail, provozní doba
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – telefony, e-mail, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – telefon, e-mail, provozní doba, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – telefon, e-mail, provozní doba
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – e-mail
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – telefony, e-mail, provozní doba (čteno 8. listopadu 2026)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – telefon, e-mail, provozní doba (čteno 8. listopadu 2026)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – pokusy, odmítnutí, příjemce, reklamace, dodací lhůty
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – totéž pro Ugandu
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – pokusy, příjemce, reklamace, sporné doručení
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – vnitrostátní doručení: pokusy, nedoručitelné balíky, reklamační lhůty, reklamace s odesílatelem
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – vnitrostátní doručení: nedoručitelné balíky, reklamační lhůty, reklamace s odesílatelem
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – poškození do 48 hodin
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – síť, tvary čísel (RE, RW a TR ověřeno 8. listopadu 2026), znění a významy skenů, co zobrazuje stránka Speedaf a Peek
:::
