---
title: GOFO Express sledovanie: stavy, fotky a podpora
description: Sledujte balík GOFO Express v USA: ako vyzerá sledovacie číslo, čo znamenajú stavy, zmeškané doručenie, fotky z doručenia a kontakt na podporu.
slug: gofo-express-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express je americký balíkový dopravca: vyzdvihuje balíky zo skladu odosielateľa a prepravuje ich cez svoje uzly na rozvozovú stanicu obsluhujúcu vašu oblasť. Vložte číslo do poľa vyššie a sledujte svoj balík; vlastné sledovanie má aj web GOFO. Číslo pochádza z obchodu, ktorý vašu objednávku odoslal, zvyčajne v e-maile o odoslaní alebo na stránke objednávky. Nič tam nie je? Pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number).

## Sledovacie číslo GOFO: ako vyzerá

Americké čísla GOFO majú štyri tvary. Tie, ktoré Peek priraďuje ku GOFO, s vymyslenými číslicami:

| Tvar (vymyslený) | Čo to je |
| --- | --- |
| `GFUS12345678901234` | GFUS a 14 číslic: americké číslo nákladného listu GOFO. Písmeno O zadané hneď za GFUS číta Peek ako nulu |
| `GF1234567890123` | GF a 13 číslic: staršia séria, ktorú GOFO stále sleduje |
| `CR123456789012` | CR a 12 číslic: ďalšia staršia séria |
| `MGP1234567890123` | MGP a 13 číslic: sledovacie číslo, ktoré niektoré balíky nesú popri svojom nákladnom liste GFUS |

Niektoré balíky majú aj číslo nákladného listu GFUS, aj sledovacie číslo CR alebo MGP (MGP a 13 číslic), pričom každé z nich nájde ten istý balík. Pri balíkoch z DHgate, ktoré GOFO doručuje pre [DHLink](carrier:dhlink), je sledovacím číslom vlastné číslo DHLink, `FC` a 13 číslic, a sledovanie GOFO nájde balík aj podľa neho.

**Podobné čísla.** GOFO prevádzkuje siete aj v iných krajinách, každú s vlastnými číslami: číslo `GFCA` so 14 číslicami patrí [GOFO Canada](carrier:gofo-ca), čísla `GFFR` a `CIFR` patria [GOFO France](carrier:gofo-fr), čísla `GFIT` a `CIIT` patria [GOFO Italy](carrier:gofo-it), čísla `GFES` a `CIES` patria GOFO Spain a čísla `GFNL` a `CINL` patria GOFO Netherlands. Peek ich rozpozná ihneď a sleduje ich v sieti danej krajiny. Číslo `YT` patrí [YunExpress](carrier:yunexpress), aj keď konečné doručenie vykonáva GOFO: americké sledovanie GOFO prijíma to isté číslo a sledovanie YunExpress ukazuje aj skeny GOFO.

## Vysvetlenie stavov sledovania GOFO

Skeny GOFO sú v angličtine. Toto sú stavy, s ktorými sa balík môže stretnúť, zhruba v poradí; nie každý balík prejde všetkými:

| Stav GOFO | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Shipping Label Created` | Odosielateľ vytvoril štítok. GOFO balík ešte nemá. | „Label created“ |
| `Pick Up Start` | GOFO vyrazilo vyzdvihnúť balík u odosielateľa; ešte ho nemá. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO ešte nedostalo balík zo skladu odosielateľa. | „Label created“ |
| `Pick Up Success` | GOFO vyzdvihlo balík u odosielateľa. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | Dorazil do prvého uzla GOFO. | „Received by carrier“ |
| `Arrived at Sorting Center` | Dorazil do triediaceho centra pred regionálnym uzlom. | „In transit“ |
| `Arrived at GOFO Regional Hub` | Dorazil do uzla na ceste k vám. | „In transit“ |
| `Processing at GOFO Facility` | Triedi sa v prevádzke GOFO. | „In transit“ |
| `Departed GOFO Regional Hub` | Opustil tento uzol. | „In transit“ |
| `Loaded on Vehicle` | Naložené do vozidla pre ďalší úsek. | „In transit“ |
| `In Transit to Next Facility` | Na ceste medzi prevádzkami GOFO. | „In transit“ |
| `Arrived at GOFO Delivery Station` | Na miestnej stanici, ktorá doručuje vo vašej oblasti. GOFO uvádza, že doručenie zvyčajne nasleduje do 1–2 kalendárnych dní. | „In transit“ |
| `Departed GOFO Delivery Station` | Opustil stanicu. | „In transit“ |
| `Out for Delivery` | Dnes na rozvoze s vodičom. | „Out for delivery“ |
| `Delivered` | Vodič balík doručil. | „Delivered“ |
| `Delivery Exception, Business Closed` | Vodič nemohol doručiť, pretože firma bola zatvorená. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adresa je nesprávna alebo neúplná, niekedy zaznamenané deň po zmeškanom doručení: balík čaká, kým niekto doplní chýbajúce údaje. | „Needs attention“ |
| `Label Cancelled` | Štítok bol zrušený: pod týmto číslom žiaden balík nepríde. | „Needs attention“ |

Sken o doručení u GOFO môže pridať detail za čiarkou a sledovacia stránka zobrazuje aj odhadovaný dátum doručenia.

## Doručenie GOFO: fotografie a zmeškané doručenie

**Fotografie z doručenia.** Len čo zadáte meno príjemcu použité v objednávke, sledovacia stránka GOFO zobrazí doklad o doručení, vo väčšine prípadov aj s fotkou miesta, kde bol balík zanechaný. Peek fotografie vynecháva.

**Zmeškané doručenie.** `Delivery Exception` znamená, že vodič sa pokúsil doručiť, ale nepodarilo sa mu to. Dôvod nasleduje za čiarkou a líši sa; `Business Closed` je jedným z nich. Peek potom balík zobrazuje ako „Delivery attempted“ a cituje riadok GOFO pod „What GOFO Express says“. GOFO uvádza, že sa zvyčajne pokúsi znova do 24 hodín. Problém s adresou, napríklad chýbajúce číslo bytu — ktorý sledovanie GOFO môže ukázať ako `Incorrect/Insufficient Address…` (pozri tabuľku vyššie) — môže poslať balík späť na miestny sklad: oznámte to obchodu, ktorý ho odoslal. Balík si v GOFO sami vyzdvihnúť nemôžete.

## Balík GOFO mešká, neprišiel alebo nebol objednaný

**Nehýbe sa.** Ak sa zobrazuje len `Shipping Label Created`, `Pick Up Start` alebo `Pickup Exception…`, GOFO balík ešte nemá: spýtajte sa obchodu, či bol odoslaný. Po jednom dni v tomto stave Peek hlási, že odosielateľ balík ešte neodovzdal. Ak pred výjazdom na rozvoz uplynú štyri dni bez nového skenu, Peek zobrazí poznámku s odkazom „Get help from GOFO Express“ na stránku zákazníckej podpory GOFO. Viac o [sledovaní, ktoré sa neaktualizuje](guide:tracking-not-updating).

**Vaše práva pri meškaní objednávky.** Podľa pravidla FTC (Mail, Internet, or Telephone Order Merchandise Rule) musí predajca tovar odoslať v uvedenej lehote, alebo do 30 dní od objednávky, ak žiadnu neuvedie. Pri meškaní odoslania vás predajca musí informovať a dať vám na výber medzi súhlasom s meškaním a zrušením s vrátením plnej sumy. Ak neodošle, dlží vám plné vrátenie peňazí, nie len darčekovú kartu alebo kredit v obchode. Prvý krok podľa FTC: kontaktujte predajcu.

**Doručené, ale balík neprišiel.** Pozrite si fotografiu z doručenia na sledovacej stránke GOFO, skontrolujte okolie poštovej schránky a spýtajte sa susedov alebo recepcie budovy. Potom to nahláste GOFO, informujte obchod a pozrite si [doručené, ale nedorazilo](guide:delivered-not-received). Ak ste objednávku nikdy nedostali a firma platbu nevráti, FTC odporúča transakciu reklamovať u vydavateľa vašej karty. Pri kreditnej karte musí byť reklamácia podaná písomne do 60 dní po tom, čo vám bol zaslaný prvý výpis s touto platbou.

**Balík zaslaný vám, ktorý ste si neobjednali.** Podľa amerického práva nemusíte za neobjednaný tovar platiť ani ho vracať: FTC uvádza, že si ho môžete nechať ako bezplatný dar.

**Stratený balík.** Kontaktujte obchod: GOFO uvádza, že odosielateľ môže pre vás v GOFO otvoriť šetrenie. Požiadajte obchod aj o vrátenie peňazí alebo novú zásielku; viac v [stratený balík](guide:lost-parcel).

**Vrátený balík.** GOFO vráti balík poškodený pri preprave alebo balík so zlou či neúplnou adresou alebo adresou, ktorú nevie obslúžiť, napríklad vojenskou adresou. Keď je už na ceste späť, nedá sa zastaviť: požiadajte obchod o novú zásielku. Viac v [vrátené odosielateľovi](guide:returned-to-sender).

## Zákaznícka podpora GOFO Express

S čímkoľvek ohľadom samotnej objednávky začnite v obchode, ktorý ju poslal. Pre samotné doručenie uvádzala stránka zákazníckej podpory GOFO — tá, ktorú otvára odkaz Peeku „Get help from GOFO Express“ — k 4. novembru 2026 tieto kontakty (časy v americkom východnom čase, Eastern Time):

- **Telefón, linka pre príjemcov:** +1 (949) 688-6032, 9:00 až 21:00 pondelok až piatok, 11:00 až 19:00 sobota a nedeľa.
- **WhatsApp:** +1 (787) 469-5811, 9:00 až 21:00 pondelok až piatok, 11:00 až 20:00 sobota a nedeľa.
- **E-mail:** cs@mail.gofo.com, prípadne kontaktný formulár a chat na tej istej stránke. Formulár vyžaduje číslo nákladného listu, majte preto svoje číslo GOFO poruke.

## Sledovanie balíkov GOFO Express s Peekom

[Peek](/) okamžite pomenuje GOFO Express pre číslo `GFUS` („Detected carrier“). Pre číslo `GF`, `CR` alebo `MGP` sa opýta GOFO, či balík má, a uvedie GOFO Express, len čo ho potvrdí. Na medzerách v čísle nezáleží. Kým GOFO číslo nepozná, Peek ďalej kontroluje; balík vedený pod GOFO Express (číslo `GFUS` alebo ten, pri ktorom ste GOFO vybrali) zatiaľ ukazuje „Waiting for GOFO Express“. Ak GOFO ani po dvoch dňoch číslo takého balíka nepozná a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz. AliExpress / Cainiao sleduje niektoré balíky AliExpress pod číslom `GFUS` od GOFO: keď GOFO dva dni ukazuje len štítok, Peek sa opýta aj Cainiao na cestu pred GOFO. GOFO Express môžete vybrať aj cez „Change“, alebo vložiť americký sledovací odkaz GOFO s `searchID=` a číslom.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek číta americké sledovanie GOFO až každých 30 minút, aj keď je balík na rozvoze; inak každú hodinu. Po neúspešnej kontrole čaká hodinu a ručné obnovenie čaká rovnako dlho. Po dvoch dňoch bez noviniek (12 hodín, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) Peek kontroluje každú hodinu a po siedmich dňoch bez noviniek v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Zobrazuje stav, každý sken s mestom a štátom od GOFO, tieto miesta na mape, presný čas každého skenu, čas doručenia a cieľové miesto. Peek z každého skenu odstraňuje riadok podpory GOFO a každý sken zobrazuje tak, ako ho GOFO píše, pri doručení vrátane detailu za čiarkou. Peek ukazuje očakávaný deň doručenia od GOFO, kým balík nejde na rozvoz, nie je doručený alebo vrátený, a vynecháva fotografie z doručenia, súradnice a hmotnosť, takže pre fotky otvorte stránku GOFO. Peek vás môže upozorňovať na každý sken, len na dôležité kroky alebo len v deň doručenia. Nemôže za vás kontaktovať GOFO ani obchod.

## Otázky k sledovaniu GOFO

### Je GOFO Express dôveryhodný dopravca?

Áno. GOFO Express je americký balíkový dopravca s vlastným sledovaním, ktoré vedie balíky zo skladu odosielateľa cez uzly GOFO až na jeho rozvozové stanice. GOFO uvádza, že jeho americká sieť pokrýva vyše 12 000 poštových oblastí ZIP a dosahuje 75% populácie. GOFO prevádzkuje siete aj v Kanade, Francúzsku, Taliansku, Španielsku a Holandsku, každú s vlastnými číslami.

### Čo znamená Shipping Label Created u GOFO?

Odosielateľ vytvoril prepravný štítok a GOFO balík ešte nemá. Potom nasledujú `Pick Up Start`, keď GOFO vyrazí balík vyzdvihnúť, a `Pick Up Success`, len čo ho prevezme.

### Prečo nefunguje moje sledovacie číslo GOFO?

Skontrolujte, či ide o americké číslo GOFO: GFUS, GF, CR alebo MGP. Čísla `GFCA`, `GFFR`, `GFIT`, `GFES` a `GFNL` patria sieťam GOFO v iných krajinách a čísla `YT` patria YunExpress. Balík z DHgate, ktorý doručuje GOFO, možno na sledovaní GOFO vyhľadať aj podľa čísla `FC` od DHLink. Ak vám obchod číslo práve poslal, GOFO ho možno ešte nepozná: Peek kontroluje ďalej. Ak ho GOFO nepozná ani po dvoch dňoch a balík je vedený pod GOFO Express, Peek vás požiada o kontrolu, výber iného dopravcu alebo zmazanie balíka. Ak ukazuje `Label Cancelled`, pod týmto číslom nič nepríde, preto požiadajte obchod o správne číslo.

### Prečo má moja objednávka z AliExpress číslo GOFO?

Cainiao, ktoré sleduje objednávky AliExpress, sleduje niektoré z nich pod číslom GFUS od GOFO, keď ich GOFO doručuje v USA. Pri čísle GFUS sa Peek pýta GOFO a kým GOFO ukazuje len štítok, aj Cainiao. Viac v [objednávky z AliExpress](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefón, WhatsApp, e-mail a prevádzková doba, formulár a chat, žiadne osobné vyzdvihnutie; FAQ: doklad o doručení, opakované doručenie, problémy s adresou, 1–2 dni zo stanice, šetrenie odosielateľa, vratky
- [GOFO: Home](https://www.gofo.com/us/) – viac než 12 000 kódov ZIP, 75% populácie
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – lehoty odoslania, meškania a vrátenie peňazí, reklamácie platieb kartou, neobjednaný tovar
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel GOFO a jeho siete v iných krajinách, čísla GFUS, CR a MGP, čísla FC od DHLink, čísla YunExpress, sledovanie a stránka pomoci GOFO, formulácie skenov, ich význam a čo pre každý zobrazuje Peek, čo zobrazuje stránka GOFO a čo číta Peek, Cainiao
:::
