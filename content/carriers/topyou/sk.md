---
title: TopYou sledovanie: čísla TYZR, skeny a kto doručuje
description: Sledujte balík TopYou (通邮 / SZTY56) z Číny: čísla TYZR…YQ, význam skenov, doručujúci dopravcovia (USPS, GOFO, iMile, DPD) a kontakt v Šen-čene.
slug: topyou-sledovanie-zasielok
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 alebo SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, spoločnosť, ktorá uvádza založenie v Šen-čene v roku 2016) je cezhraničný špeditér prevádzkujúci medzinárodné linky z Číny. Vložte svoje 17-znakové číslo nákladného listu `TYZR…YQ` do poľa vyššie (alebo veľkými písmenami na `track.szty56.com`) a sledujte ho zo Šen-čenu cez vývoz, let, colnicu a odovzdanie na poslednú míľu, napríklad USPS v USA, GOFO vo Francúzsku a Taliansku, iMile v Nemecku alebo DPD v Rakúsku.

## Sledovacie číslo TopYou: ako vyzerá

Čísla nákladných listov TopYou tvoria TYZR, jedno písmeno, desať číslic a YQ, spolu 17 znakov; niektoré majú na mieste R iné písmeno. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, písmeno, desať číslic a YQ: nákladný list TopYou. |
| `TYZRA000000017YQ` | Len deväť číslic: nezodpovedá tvaru TopYou. Skontrolujte chýbajúcu číslicu. |
| `JXCAB0000000017YQ` | Tiež končí na YQ, ako nákladné listy iných čínskych špeditérov, no začína na JXC: číslo [Juxi Express](carrier:juxi-express). |

Medzery a malé písmená neprekážajú, keď číslo vložíte do Peeku. Vlastné sledovanie TopYou, [track.szty56.com](https://track.szty56.com/), rozlišuje veľké a malé písmená, preto tam číslo zadávajte veľkými písmenami. Ak ho v údajoch objednávky neviete nájsť, pozri [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Druhé číslo.** Záznam TopYou môže obsahovať aj vlastné číslo doručujúceho dopravcu, ktoré sledovanie TopYou zobrazuje.

**Skopírujte číslo, nie odkaz.** Peek nečíta žiadny odkaz zo sledovania TopYou: vložte samotné číslo.

## Vysvetlenie sledovacích stavov TopYou

TopYou píše svoje skeny po anglicky. V poradí, v akom ich balík dostáva:

| TopYou uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Parcel Data Received` | Obchod poslal TopYou údaje o balíku, ale TopYou balík ešte nemá. | „Label created“ |
| `Arrived at the first mile sorting center` | Sklad TopYou v Číne má balík: prvý sken v rukách TopYou. | „Received by carrier“ |
| `Departed from the first mile sorting center` | Opustil ten sklad. | „In transit“ |
| `Arrived at airport of the original country` | Na letisku, z ktorého odlieta, pred letom. | „In transit“ |
| `Departed from Airport to destination country` | Let do vašej krajiny odletel. | „In transit“ |
| `Arrived at destination airport` | Pristál vo vašej krajine. | „In transit“ |
| `Departed from customs of` | Colnica vašej krajiny ho prepustila. TopYou necháva krajinu za „of“ prázdnu a Peek slovo „of“ vynecháva. | „In transit“ |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | V USA: USPS prevzala balík od TopYou po lete. Nejde o novú zásielku. | „In transit“ |

**Novšie nákladné listy.** TopYou formuluje časť rovnakých krokov na novších nákladných listoch inak:

| TopYou uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou má balík v Číne: jeho prvý sken. | „Received by carrier“ |
| `Shipment arrived at a carrier facility` | Posúva sa ďalej z prvého skladu TopYou. Balík sa znova neprijíma. | „In transit“ |
| `Shipment started the customs clearance process at origin` | Čínske vývozné colné konanie, bežný krok pred letom. Colnica ho nezadržiava a nejde o dovoznú colnicu vašej krajiny. | „In transit“ |
| `Shipment arrived in the destination country` | Dorazil do vašej krajiny. | „In transit“ |
| `Shipment started the customs clearance process at destination` | Má ho dovozná colnica vašej krajiny. | „At customs“ |
| `Shipment completed the customs clearance process at destination` | Preclené a na ceste k doručujúcemu dopravcovi. | „In transit“ |
| `Shipment is out for delivery` | Zatiaľ ešte nejde na rozvoz, bez ohľadu na znenie: vo Francúzsku a Taliansku označuje odovzdanie GOFO v jeho prvom triediacom centre, dni predtým, než vyrazí vodič GOFO. | „In transit“ |

**Linky doručované poštou.** Na linke, ktorú doručuje pošta vašej krajiny, formuluje TopYou svoje skeny až po colnicu vašej krajiny ešte inak:

| TopYou uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Accepted by carrier` | TopYou má balík v Číne: jeho prvý sken. | „Received by carrier“ |
| `Inbound in sorting center` | Zapísané o pár minút neskôr v prvom sklade TopYou. Ešte sa nepohybuje. | „Received by carrier“ |
| `Outbound in sorting center` | Opustil ten sklad. TopYou pridáva `, Lastmile Number:` a číslo, pod ktorým ho doručuje pošta; Peek túto koncovku z riadku odstraňuje. | „In transit“ |
| `Received by line-haul`, `Hand over to airline` | Prevzaté na prepravu, potom odovzdané leteckej spoločnosti. | „In transit“ |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Medzipristátie na ceste do vašej krajiny. | „In transit“ |
| `Airline arrived at destination country`, `Arrive at destination country` | Dorazil do vašej krajiny. | „In transit“ |
| `Export clearance success` | Čínska vývozná colnica ho prepustila. Nie je zadržiavaný. | „In transit“ |
| `Import clearance success` | Colnica vašej krajiny ho prepustila pre poštu. Pošta môže stále zobrazovať svoje vlastné colné skeny. | „In transit“ |
| `Customs Clearance Completed Successfully` | Colnica vašej krajiny ho prepustila niekoľko minút po odovzdaní doručujúcemu dopravcovi, ktorý balík teraz má. | „In transit“ |

**Skeny doručujúceho dopravcu.** Po odovzdaní môže sledovanie TopYou pokračovať vlastnými skenmi doručujúceho dopravcu: skenmi USPS pri balíku do Spojených štátov, skenmi GOFO vo Francúzsku a Taliansku, ako `Arrived at sorting center`, `The package left sorting center` a `Package departed from sorting center` (v niektorom triediacom centre GOFO alebo pri odchode z neho: „In transit“), `Arrived at GOFO Regional Destination Facility` (v regionálnom depe GOFO: „In transit“) a `The driver is out for delivery` (vezie ho vodič GOFO: „Out for delivery“).

V Nemecku prichádzajú skeny iMile ako označenie kroku od iMile, čiarka a veta od iMile: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (odoslané z centra iMile: „In transit“), `Delivery, Your order has arrived at 【Dortmund01】` (na stanici iMile, odkiaľ sa doručuje: „In transit“), `Delivery, Your order has assigned delivery drvier.` (vodič je pridelený, ale ešte nevyrazil; preklep pochádza od iMile: „In transit“) a `Delivery, Our delivery associate is out for delivery.` (vezie ho vodič iMile: „Out for delivery“). Riadok začínajúci na `Delivery` teda neznamená, že vodič vyrazil. Riadok iMile, ktorý balíkom nepohne, napríklad inventúra, necháva stav bez zmeny. Oznámenie výdajného miesta začínajúce `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.` znamená, že balík tam čaká na vyzdvihnutie pomocou vášho kódu: „Ready for pickup“.

V Rakúsku prichádzajú skeny DPD v angličtine DPD: `In parcel delivery center` (v doručovacom depe DPD: „In transit“), `In delivery` (vezie ho vodič DPD: „Out for delivery“), `Unfortunately, consignee not present. Notification was left.` (nikto nebol prítomný a DPD nechalo oznámenie: „Delivery attempted“), `Parcel was handed over to Pickup parcel shop` a `Takeover by Pickup parcel shop` (čaká na vás vo výdajnom mieste DPD Pickup: „Ready for pickup“) a `Parcel was not picked up` (nebol včas vyzdvihnutý, takže ho DPD posiela späť odosielateľovi: „Needs attention“).

Keď uplynú dva dni bez nového skenu, zapíše TopYou vlastný riadok `Parcel in transit` („In transit“): je to oznámenie od TopYou, nie nový sken, a zatiaľ to neznamená, že vám balík už vezie vodič.

## Kto doručuje balíky TopYou

**Spojené štáty.** USPS preberá balík z linky TopYou po lete a sledovanie TopYou môže pokračovať jeho skenmi. Druhé číslo v zázname TopYou je potom číslo, pod ktorým ho sleduje [USPS](carrier:usps).

**Francúzsko a Taliansko.** Doručovať môže GOFO: [GOFO France](carrier:gofo-fr) alebo [GOFO Italy](carrier:gofo-it). Sledovanie TopYou zobrazuje odovzdanie ako `Shipment is out for delivery` a potom skeny GOFO.

**Nemecko.** Doručovať môže [iMile](carrier:imile) a sledovanie TopYou potom pokračuje skenmi iMile.

**Rakúsko.** Doručovať môže [DPD Austria](carrier:dpd-at) a sledovanie TopYou potom pokračuje skenmi DPD.

**Inde.** Záznam TopYou môže uviesť číslo doručujúceho dopravcu, ale nie jeho názov, a názov linky TopYou, po ktorej balík ide, vám to tiež nepovie: linka môže niesť názov iného dopravcu. Na linke doručovanej poštou končí číslom pošty aj riadok `Outbound in sorting center`, za textom `Lastmile Number:`. Opýtajte sa preto predajcu, ktorá spoločnosť vašu objednávku doručuje.

## Balík TopYou nedorazil alebo sledovanie stojí

**Uviazol na `Shipment started the customs clearance process at destination`.** Balík má colnica vašej krajiny. Ak od vás žiadajú dovozné poplatky, ktoré v EÚ teraz zahŕňajú manipulačný poplatok 2 € za druh tovaru (platný od 1. novembra 2026), pozri [balíky zdržané na colnici](guide:customs); ak tam zostáva celé dni, povedzte to predajcovi. Viac v [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Nič po `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` alebo `Import clearance success`.** Balík by mal mať doručujúci dopravca. Pozrite sa po jeho čísle v sledovaní TopYou alebo sa opýtajte predajcu, ktorý dopravca doručuje a pod akým číslom. Súvislosti v [sledovaní balíka z Číny](guide:tracking-from-china).

**Nenájdené alebo zatiaľ žiadne skeny.** Sledovanie TopYou odpovedá 查询不到 (nenájdené) pri čísle, ktoré nepozná, a pred prvým skenom môže odpovedať 暂无轨迹信息 (zatiaľ žiadne sledovacie údaje). Peek vtedy zobrazí „Waiting for TopYou“ a pokračuje v kontrole; ak TopYou číslo nepozná ani o dva dni neskôr a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. Peek z odpovede TopYou spozná, kedy TopYou zásielku eviduje, no ešte ju nenaskenovalo. TopYou vtedy číslo pozná: Peek ďalej kontroluje a zobrazuje „Waiting for TopYou“ bez výzvy na kontrolu čísla. Ak TopYou jeden deň alebo dlhšie zobrazuje iba `Parcel Data Received`, Peek napíše „The sender hasn’t handed it to TopYou yet.“ Opýtajte sa obchodu, kedy ho odošle. Skontrolujte číslo znak po znaku podľa správy od predajcu; ak po niekoľkých dňoch nič nepríde, opýtajte sa predajcu, či bol balík skutočne odoslaný.

**Doručené, ale nič neprišlo.** Pri americkom balíku doručovanom USPS: opýtajte sa na svojej pošte a potom to oznámte predajcovi. Viac v [doručené, ale nedostané](guide:delivered-not-received).

**Stratené alebo vrátené.** Balík u TopYou objednal predajca, takže o vrátenie peňazí alebo nový balík žiadajte predajcu alebo trhovisko. Pozri [stratené balíky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontaktné číslo TopYou a zákaznícky servis

K 23. decembru 2026 uvádza web TopYou, [szty56.com](https://www.szty56.com/), telefónne číslo v Šen-čene, +86 755 8181 9898 (0755-81819898 v rámci Číny), infolinku +86 180 2584 4454, e-mail `2543370662@qq.com` a prevádzkový čas od 9:00 do 18:00 v pracovné dni bez časového pásma. Neuvádza žiadnu službu pre príjemcov: jeho zákazníkmi sú obchody, ktoré s ním posielajú. Predajca balík u TopYou objednal a je tým, na koho sa s objednávkou obrátiť; ak predajca neodpovedá, obráťte sa na trhovisko.

## Sledovanie balíka TopYou s Peekom

[Peek](/) rozpozná číslo TopYou podľa jeho tvaru: TYZR, písmeno, desať číslic a YQ, ktorý žiaden iný dopravca v jeho katalógu nepoužíva. S iným písmenom na mieste R ide len o slabú zhodu: Peek zobrazí „Checking tracking services…“ a opýta sa sledovania TopYou, či číslo pozná. Peek sa sledovania TopYou pýta len na čísla týchto dvoch tvarov. Ak máte len číslo doručujúceho dopravcu, vložte namiesto toho to: Peek sleduje viac než 5 500 dopravcov.

Peek číta vlastné sledovanie TopYou a zobrazuje stav, každý sken slovami TopYou alebo dopravcu, ktorého preposiela, cieľovú krajinu a hmotnosť zo záznamu TopYou. Miesto, ktoré tvorí len názov krajiny, sa pri vlastných skenoch TopYou vynecháva, aby letiskový sken v Číne nevyzeral, že sa stal vo vašej krajine. Keď záznam TopYou označí balík ako doručený alebo vrátený, Peek zobrazí „Delivered“ alebo „Returned to sender“, aj keď to slová posledného skenu nehovoria. Vlastné skeny TopYou používajú pekingský čas. Pri preposielaných skenoch doručujúceho dopravcu neuvádza sledovanie TopYou vždy správne časové pásmo, takže Peek ich čas určí; všetky potom zobrazuje v časovom pásme vášho zariadenia. Očakávaný dátum doručenia chýba: TopYou žiaden nedáva.

Keď záznam TopYou obsahuje číslo doručujúceho dopravcu, Peek ho vyskúša na pošte vašej krajiny, ak ide o platné medzinárodné poštové podacie číslo (dve písmená, deväť číslic so správnou kontrolnou číslicou, dve písmená), alebo inak u jediného dopravcu, ktorému daný tvar určite patrí, pokiaľ Peek číta vlastné sledovanie toho dopravcu. Len čo ten dopravca ukáže sken aspoň taký čerstvý ako najnovší sken TopYou, Peek sleduje balík tam a zobrazuje obe čísla, pričom skeny TopYou zostávajú v histórii. Číslo, ktoré Peek nemôže priradiť jedinému dopravcovi, napríklad samotných 20 číslic používaných USPS a ďalšími, sa neskúša: Peek zostáva pri sledovaní TopYou, ktoré môže zobrazovať aj skeny doručujúceho dopravcu.

Peek kontroluje až každých 10 minút, kým máte balík otvorený, alebo v deň doručenia so zapnutými upozorneniami (inak každú hodinu), a každú hodinu, keď sa TopYou odmlčí: po 12 hodinách bez nového skenu, kým balík stále ukazuje „Label created“ alebo „Received by carrier“, alebo po dvoch dňoch v ktoromkoľvek inom kroku a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Len čo je balík na rozvoze, kontroluje až každé 2 minúty: v ten deň od 6:00 miestneho času, pokiaľ odpovedá vlastné sledovanie TopYou. Cez sledovacie služby kontroluje každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň, keď je balík na rozvoze, kým máte balík otvorený alebo zapnuté upozornenia. Keď doručenie prevezme iný dopravca, Peek sleduje tempo dopravcu, ktorý balík doručuje. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na každý sken, len dôležité kroky alebo „Delivery only“. „Important steps“ (doručenie, výdaj, colnica, neúspešné pokusy a vratky) vás upozorní na colnicu vašej krajiny (`Shipment started the customs clearance process at destination`), na riadok GOFO `The driver is out for delivery` a riadok iMile `Delivery, Our delivery associate is out for delivery.` a na doručenie, no nie na vývozné preclenie v Číne, let, prepustenie z colnice ani na `Shipment is out for delivery`. Peek nemôže za vás kontaktovať TopYou ani predajcu.

## Otázky k sledovaniu TopYou

### Čo je TopYou (通邮 / SZTY56)?

Je to 深圳市通邮物流科技（集团）股份有限公司, nazývaná aj 通邮集团, Tongyou alebo SZTY56, cezhraničný špeditér v čínskom Šen-čene. Uvádza, že bola založená v roku 2016, má pobočky a triediace centrá v Šen-čene, Kantone, Šanghaji a ďalších čínskych mestách a vybaví vyše 800 000 objednávok denne.

### Ako vyzerá sledovacie číslo TopYou a prečo sa nenašlo?

Nákladné listy TopYou majú 17 znakov: `TYZR` (alebo `TYZ` a ďalšie písmeno), jedno písmeno, desať číslic a `YQ`. Sledovanie TopYou na track.szty56.com rozlišuje veľkosť písmen a odpovedá 查询不到 pri neznámom čísle alebo 暂无轨迹信息 pred prvým skenom.

### Prečo TopYou zobrazuje moju krajinu skôr, než balík opustí Čínu?

Pretože sledovanie TopYou pripisuje cieľovú krajinu k svojim vlastným skenom už na odletovom letisku. Riaďte sa znením: `Arrived at airport of the original country` znamená, že balík stále čaká na let.

### Kto doručuje balíky TopYou v USA, Európe a inde?

V Spojených štátoch balík po lete preberá USPS. Vo Francúzsku a Taliansku to môže byť GOFO, v Nemecku iMile a v Rakúsku DPD. Inde môže záznam TopYou zobraziť druhé sledovacie číslo bez názvu dopravcu: opýtajte sa predajcu, ktorá spoločnosť doručuje.

### Ako kontaktovať TopYou kvôli oneskorenému alebo stratenému balíku?

Opýtajte sa najprv predajcu alebo trhoviska, pretože zásielku u TopYou objednal obchod. Web TopYou szty56.com uvádza telefónne číslo v Šen-čene (+86 755 8181 9898, pracovné dni 9:00–18:00), no žiadnu podporu pre príjemcov.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefón, prevádzkový čas
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – založené 2016, pobočky, objednávky denne, služby
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – sledovanie TopYou
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – únijný manipulačný poplatok 2 € od 1. novembra 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh tovaru predaného na diaľku, bez ohľadu na hodnotu
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názov spoločnosti a ďalšie názvy, tvar čísla TYZR, veľké písmená v sledovaní TopYou, žiadne odkazy čítané Peekom, formulácie skenov a ich fázy, cieľová krajina vedľa vlastných skenov TopYou, pekingský čas a časové pásma preposielaných skenov, prevzatie USPS v USA, GOFO vo Francúzsku a Taliansku, iMile v Nemecku a DPD v Rakúsku, preposielané skeny doručujúceho dopravcu a oznámenie výdajného miesta, druhé číslo, číslo Lastmile na poštovej linke a názov linky, neznáme čísla a čísla bez skenov, údaje o balíku predtým, než ho TopYou má, čo Peek zobrazuje a ako balík odovzdáva
:::
