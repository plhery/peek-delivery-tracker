---
title: GOFO Canada sledovanie: čísla GFCA, stavy a meškania
description: Sledujte balík GOFO v Kanade: ako vyzerá číslo GFCA, čo znamenajú stavy GOFO v Peeku a čo robiť pri meškaní, zmeškanom doručení či strate balíka.
slug: gofo-canada-sledovanie-zasielok
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada je kanadská sieť spoločnosti GOFO, balíkového prepravcu so sieťami vo viacerých krajinách, a využíva rovnaký sledovací systém ako GOFO v Spojených štátoch. GOFO uvádza, že jeho kanadská sieť funguje v Toronte a Vancouveri a ďalšie pokrytie je na ceste. Jeho čísla sa začínajú na `GFCA`: sledujte ich na kanadskej sledovacej stránke GOFO na gofo.com alebo číslo vložte do poľa vyššie. Ešte nemáte číslo? Pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number).

## Sledovacie číslo GOFO Canada: ako vyzerá

Peek zaradí číslo pod GOFO Canada, keď má tento tvar, veľkými alebo malými písmenami, s medzerami alebo bez nich:

| Tvar (vymyslený) | Čo to je |
| --- | --- |
| `GFCA48291736405829` | GFCA a 14 číslic, číslo nákladného listu GOFO Canada. Písmeno O zadané hneď za GFCA číta Peek ako nulu |

GOFO prideľuje každému balíku aj sledovacie číslo, ktoré buď opakuje nákladný list `GFCA`, alebo je vlastnou referenciou obchodu. Peek sleduje iba nákladný list `GFCA`, takže vložte práve toto číslo.

**Podobné čísla.** Ostatné siete GOFO majú vlastné tvary. `GFUS` a 14 číslic, `GF` a 13, `CR` a 12 alebo `MGP` a 13 patria [GOFO Express](carrier:gofo) v USA; čísla `GFFR` a `CIFR` patria [GOFO France](carrier:gofo-fr); čísla `GFIT` a `CIIT` patria [GOFO Italy](carrier:gofo-it); čísla `GFNL` a `GFES` patria holandskej a španielskej sieti GOFO. Žiadne z nich nie je číslo GOFO Canada. Viac o rozlišovaní tvarov: [formáty sledovacích čísel](guide:tracking-number-formats).

## Vysvetlenie stavov sledovania GOFO Canada

GOFO Canada používa kódy skenov GOFO US a Peek ich číta podľa rovnakého mapovania. Kanadský balík zvyčajne prejde týmito skenmi v poradí:

| Sken GOFO | Krok v Peeku | Čo to znamená pre vás |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Obchod vytvoril štítok. GOFO ešte balík nemá. |
| `Arrived at GOFO Regional Hub` | In transit | Dorazil do jedného z regionálnych uzlov GOFO. |
| `Loaded on Vehicle` | In transit | Naložený na prepravu medzi strediskami GOFO, na ceste na doručovaciu stanicu. |
| `Arrived at GOFO Delivery Station` | In transit | Na stanici GOFO, ktorá ho doručuje. GOFO uvádza, že doručenie zvyčajne nasleduje do 1–2 kalendárnych dní. |
| `Out for Delivery` | Out for delivery | U vodiča. |
| `Delivered` | Delivered | Doručené. |

Keďže kódy sú spoločné, riadok videný na amerických balíkoch GOFO sa zobrazí rovnako, ak sa objaví pri kanadskom. `Delivery Exception, Business Closed` je neúspešný pokus zobrazený ako „Delivery attempted“; dôvod za čiarkou sa mení. `Label Cancelled` znamená, že štítok bol po vytvorení zrušený a pod týmto číslom žiadny balík nepríde; Peek ho zobrazí ako „Needs attention“.

GOFO pridáva telefón a e-mail svojej podpory do niektorých riadkov skenov; Peek tento riadok vynecháva, rovnako ako vlastná sledovacia stránka GOFO. Sken doručenia sa zobrazuje tak, ako ho GOFO píše: `Delivered` vrátane všetkého, čo GOFO pridáva za čiarkou.

## Balík GOFO Canada mešká, nezastihol vás alebo sa stratil

**Nehýbe sa.** Ak sa zobrazuje iba `Shipping Label Created`, GOFO ešte balík nemá: obchod ho ešte musí odovzdať a od nasledujúceho dňa Peek hovorí „The sender hasn’t handed it to GOFO Canada yet.“ Peek sa GOFO ďalej pýta a ak uplynú štyri dni bez nového skenu po tom, čo GOFO balík má, ešte pred rozvozom, stránka balíka v Peeku to oznámi. Viac o [sledovaní, ktoré sa neaktualizuje](guide:tracking-not-updating).

**Neúspešné doručenie.** Neúspešný pokus sa zobrazí ako „Delivery attempted“ s dôvodom GOFO v riadku skenu. GOFO uvádza, že balík, ktorý bol v rozvoze, zvyčajne dostane nový pokus do 24 hodín; pri probléme s adresou, napríklad chýbajúcom čísle bytu, sa môže vrátiť do miestneho skladu, kým sa adresa overí. Čo bude ďalej, závisí od GOFO a obchodu: čo skontrolovať nájdete v [neúspešných doručeniach](guide:missed-delivery). Ak vás SMS žiada o platbu za opätovné doručenie balíka GOFO, prečítajte si pred kliknutím [podvodné SMS o doručení](guide:delivery-scam-texts).

**Doručené, ale nedostané.** Peek ukazuje, kedy GOFO naskenovalo balík ako doručený, aj s podrobnosťami, ktoré GOFO pridáva do riadku doručenia, ale nie fotografiu doručenia od GOFO. Vlastná sledovacia stránka GOFO na gofo.com/ca/track zobrazuje doklad o doručení, vo väčšine prípadov fotku miesta, kde bol balík zanechaný; pýta si meno príjemcu použité pri objednávke. Najprv sa pozrite okolo svojho domova: pri schránke alebo v spoločnom priestore schránok a opýtajte sa suseda, niekoho, s kým bývate, alebo recepcie či strážnej služby budovy. Ak stále chýba, nahláste to GOFO (pozrite kontakty nižšie), podľa možnosti s fotkou exteriéru vášho domu alebo budovy, a kontaktujte obchod s číslom objednávky a číslom `GFCA`. Pozrite si [doručené, ale nedostané](guide:delivered-not-received).

**Meškajúci alebo stratený.** Opýtajte sa obchodu, ktorý ho poslal: má vašu objednávku a prepravné údaje a GOFO uvádza, že odosielateľ môže za vás podať dopyt v GOFO. Na čo sa opýtať nájdete v [stratených balíkoch](guide:lost-parcel). Ak sa balík vracia do obchodu, pozrite si [vrátené odosielateľovi](guide:returned-to-sender): GOFO uvádza, že vrátený balík nemožno zadržať, preto požiadajte obchod o náhradu alebo novú zásielku.

Objednali ste z Temu alebo Sheinu? Pozrite si [objednávky Temu](guide:temu-orders) a [objednávky Shein](guide:shein-orders). O dovozných poplatkoch pozrite [clo](guide:customs).

## Zákaznícka podpora GOFO Canada

Pri meškajúcej, chýbajúcej alebo poškodenej objednávke začnite u obchodu, ktorý ju poslal, a majte poruke číslo `GFCA` a číslo objednávky. Vlastné kanadské stránky GOFO sú na gofo.com.

Pri probléme s doručením alebo otázke k sledovaniu uvádza GOFO na svojej [kanadskej stránke zákazníckej podpory](https://www.gofo.com/ca/customer-service) tieto kanály:

- **E-mail:** tracking@mail.gofo.com pre sledovanie a complaints@mail.gofo.com pre sťažnosti; v odpovediach na otázky GOFO uvádza aj cs@mail.gofo.com
- **Telefón (linka pre príjemcov):** +1 (949) 688-6032, pondelok až piatok 9:00 až 21:00, sobota a nedeľa 11:00 až 19:00 (GOFO neuvádza časové pásmo).
- **WhatsApp:** +1 (787) 469-5811, pondelok až piatok 9:00 až 21:00, sobota a nedeľa 11:00 až 20:00 východného času.
- **Online:** formulár na dopyty, ktorý vyžaduje číslo nákladného listu, a chat, oboje na tej istej stránke.

## Sledujte balík GOFO Canada s Peekom

[Peek](/) rozpozná číslo GOFO Canada podľa jeho tvaru: `GFCA` a 14 číslic, veľkými alebo malými písmenami, s medzerami alebo bez nich. Funguje aj sledovací odkaz GOFO Canada z gofo.com s `searchID=` a číslom. Peek sleduje iba nákladný list `GFCA`, nie referenciu obchodu.

Peek číta vlastné sledovanie GOFO Canada: stav, každý sken s jeho časom a mestom i provinciou, ktoré GOFO udáva, tieto miesta na mape, čas doručenia a cieľovú krajinu. Skeny sa zobrazujú tak, ako ich GOFO píše, bez riadku podpory. Peek zobrazuje očakávaný dátum doručenia GOFO, kým balík nie je v rozvoze, doručený, vrátený alebo na výdajnom mieste, a vynecháva fotky doručenia, súradnice a hmotnosť.

Kým máte balík otvorený v Peeku alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 30 minút, aj keď je balík v rozvoze (iba cez sledovacie služby každú hodinu a každé 3 hodiny po pokojnom dni, kým balík nejde do rozvozu). Inak kontroluje každú hodinu. Po neúspešnej kontrole čaká hodinu a ručné obnovenie čaká rovnako dlho. Po 12 hodinách iba so stavom „Label created“ alebo „Received by carrier“, alebo po dvoch dňoch bez správ, kontroluje každú hodinu, a každých 6 hodín po siedmich dňoch pri „Label created“. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze.

Keď je najnovší sken štyri dni starý a balík je stále v stave „Label created“, „Received by carrier“ alebo „In transit“, Peek ho označí dňom tohto skenu, napríklad „No tracking update since Mon 12 Oct“. Stránka balíka potom uvádza „Parcels often go quiet on long flights, at customs or over a weekend.“ s odkazom „Get help from GOFO Canada“ na kanadskú stránku zákazníckej podpory GOFO. Po troch týždňoch bez nového skenu píše „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Balík ukazujúci iba `Shipping Label Created` nedostane ani jednu z týchto poznámok: Peek hovorí „The sender hasn’t handed it to GOFO Canada yet.“

Peek vás môže upozorňovať na „Every scan“, „Important steps“ alebo „Delivery only“. Nemôže za vás objednať nové doručenie ani kontaktovať GOFO či obchod.

## Otázky k sledovaniu GOFO Canada

### Je GOFO Canada seriózne?

Corporations Canada uvádza GOFO EXPRESS CANADA INC. ako aktívnu federálnu spoločnosť číslo 1807362-7 so sídlom v Mississauge v Ontáriu. Pod Canada Business Corporations Act prešla v júli 2026 pokračovaním z Ontária. GOFO má aj siete v USA, Francúzsku, Taliansku, Holandsku a Španielsku, ktoré Peek sleduje samostatne.

### Čo znamená „Loaded on Vehicle“?

GOFO naložilo balík na cestu medzi dvoma svojimi strediskami predtým, než dorazí na doručovaciu stanicu, ktorá vám ho dovezie. Ďalší sken býva zvyčajne `Arrived at GOFO Delivery Station`, potom `Out for Delivery`.

### Prečo moje sledovacie číslo GOFO nefunguje?

Najprv skontrolujte jeho tvar: číslo GOFO Canada je `GFCA` a 14 číslic. Číslo `GFUS`, `GFFR` alebo `GFIT` patrí americkej, francúzskej alebo talianskej sieti GOFO, ktorú Peek sleduje pod jej vlastným názvom. Ak číslo `GFCA` stále nič nenájde, skontrolujte ho podľa e-mailu obchodu o odoslaní a potom sa opýtajte obchodu.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktívna federálna spoločnosť 1807362-7, pokračujúca z Ontária podľa CBCA dňa 2026-07-08, sídlo v Mississauge
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – tvar čísla, odkazy, znenia skenov a kroky zdieľané s GOFO US, riadok podpory, čo Peek zachováva a vynecháva, čísla MGP pri GOFO US, odkaz podpory GOFO Canada
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-mail, linka a hodiny pre príjemcov, WhatsApp, formulár a chat; doklad o doručení, kde hľadať, nový pokus do 24 hodín, 1–2 dni z doručovacej stanice, meškania a straty cez odosielateľa, vrátené balíky nemožno zadržať
- [GOFO Canada](https://www.gofo.com/ca) – funguje v Toronte a Vancouveri, ďalšie pokrytie je na ceste
:::
