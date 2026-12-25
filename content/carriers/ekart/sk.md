---
title: Sledovanie Ekart: ID zásielky, stavy a vysvetlenie RTO
description: Sledujte zásielku Ekart Logistics v Indii: formát 14-znakového ID, čo znamenajú InscannedAtDH, undelivered_attempted a RTO, a koho kontaktovať.
slug: ekart-sledovanie-zasielky
published: 2026-12-05
updated: 2026-12-26
---

Sledujte zásielku Ekart (eKart Logistics) v Indii vložením jej 14-znakového sledovacieho ID (tri písmená, `C`, `P` alebo `R` a desať číslic — napríklad `FMPP…`) do poľa vyššie alebo na ekartlogistics.in. Použite sledovacie ID (nie číslo objednávky obchodu) zo správy predajcu o odoslaní. Ak sledovanie zobrazuje `InscannedAtDH`, váš balík je na doručovacom uzle pred výjazdom; `ShipmentRtoConfirmed` alebo `Marked RTO` znamená návrat k predajcovi — najprv kontaktujte obchod alebo trhovisko, pretože Ekart neuvádza telefónne číslo pre príjemcov.

## Sledovacie ID Ekart: ako vyzerá

Kód Peeku pozná sledovacie ID Ekart ako tri písmená, potom `C`, `P` alebo `R`, potom desať číslic: spolu 14 znakov. S vymyslenými číslicami:

| Sledovacie ID (vymyslené) | Čo to je |
| --- | --- |
| `FMPP4829105736` | Jedna zo skupín písmen, ktoré Peek spája s Ekartom (uvedené nižšie), potom `C`, `P` alebo `R` a desať číslic. Peek určí Ekart len podľa tvaru. |
| `ABCP4829105736` | Iné písmená na začiatku, rovnaká štruktúra. Môže patriť Ekartu, ale Peek to nevie určiť len z tvaru, takže sa opýta Ekartu (pozrite nižšie). |

Skupiny písmen, ktoré Peek spája s Ekartom, sú `AMI`, `BAL`, `BGS`, `BSI`, `DEL`, `FLO`, `FMP`, `GLA`, `LUA`, `MYE`, `MYN`, `MYS`, `SDL`, `SHO`, `SPO`, `SRT` a `TEL`. Medzery a malé písmená pri vkladaní ID do Peeku neprekážajú. Dve výnimky: ID začínajúce na `PB` v tomto rozložení sa číta ako ID britského kuriéra [Parcelforce](carrier:parcelforce) a ID začínajúce na `HRBC` sa neponúka ako Ekart, lebo zodpovedá tvaru AliExpressu. Ak balík prišiel z indického obchodu, stlačte "Change" a vyberte Ekart.

Použite sledovacie ID, nie číslo objednávky obchodu. Neviete ho nájsť? Pohľadajte sledovací odkaz Ekart v správe obchodu alebo pozrite [ako nájsť sledovacie číslo](guide:find-tracking-number).

## Vysvetlenie stavov sledovania Ekart

Sledovanie Ekart uvádza pri každom skene dátum, čas a mesto. Niektoré riadky sú obyčajnou angličtinou, ako napríklad `Shipment Created`. Iné sú kód nasledovaný pomlčkou a názvom uzla, napríklad `InscannedAtDH` a potom uzol. Riadky, ktoré kód Peeku pozná zo sledovania Ekart, približne v poradí, v akom ich balík dostáva:

| Ekart uvádza | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Pickup Requested`, `Shipment Created` | Predajca objednal Ekart. Ekart balík ešte nemá. | "Label created" |
| `OutForPickupEvent` | Zvozová jazda Ekartu smeruje k predajcovi. Balík je stále u predajcu. | "Label created" |
| `NotPickedEvent` | Zvoz zlyhal: balík je stále u predajcu. | "Label created" |
| `Pickup From Seller`, `PickupReceived` | Ekart vyzdvihol balík u predajcu. | "Received by carrier" |
| `ShipmentGrouped`, `ShipmentInTransit`, `dispatched_to_tc`, `dispatched`, `Dispatched to` a ďalší uzol | Pohybuje sa sieťou Ekartu medzi uzlami. | "In transit" |
| `Expected` | Cieľový uzol dostal správu, že balík smeruje k nemu. | "In transit" |
| `Received`, `Received at` a uzol | Dorazil do uzla Ekartu. | "In transit" |
| `InscannedAtFacility` | Naskenovaný v prevádzke Ekartu. | "In transit" |
| `InscannedAtDH`, `PrimaryDHInscan` | Na doručovacom uzle (DH), ktorý obsluhuje vašu oblasť: nasleduje doručenie. | "In transit" |
| `Out For Delivery` | Dnes na rozvozovej trase. | "Out for delivery" |
| `Delivered` | Doručený vám. Po riadku RTO: doručený späť predajcovi (nižšie). | "Delivered" |
| `undelivered_attempted`, `ShipmentUndeliveredAttempted` | Prebehol pokus o doručenie, no neuspel. V tom istom okamihu sa pri uzle môže objaviť `undelivered_update`. | "Delivery attempted" |
| `undelivered_unattempted` | Rozvozová trasa sa skončila bez pokusu. | "Delivery attempted" |
| `Unsuccessful` a dôvod, ako `Unsuccessful Unable to attempt delivery due to operational issues` alebo `Unsuccessful Undelivered. (Rescheduled to: …)` | Denný rozvoz sa skončil bez doručenia, vyjadrený slovami. Dátum za `Rescheduled to:` je deň ďalšieho pokusu. Riadok `Unsuccessful` týkajúci sa zvozu sa takto nečíta. | "Delivery attempted" |
| `PickupCancel` | Zvoz bol zrušený skôr, než balík vstúpil do siete Ekartu. | "Needs attention" |
| `ShipmentRtoConfirmed` | Návrat k predajcovi (RTO) je potvrdený: balík ide späť. | "Return in progress" |
| `Marked RTO: ORDER_REJECT` | Slovami, po rozvozoch bez doručenia: balík je označený na vrátenie predajcovi s dôvodom za dvojbodkou. Neskoršie riadky opisujú cestu späť. | "Return in progress" |
| `RtoExpected`, `RtoReceived`, `ReturnInscanned` | Na ceste späť k predajcovi. | "Return in progress" |

**RTO.** Peek číta `ShipmentRtoConfirmed`, riadok `Marked RTO` alebo akýkoľvek riadok s kódom začínajúcim na `Rto` či `Return` ako začiatok návratu k predajcovi: tento aj každý neskorší riadok patrí k ceste späť. `InscannedAtDH` vtedy znamená uzol predajcu, nie váš, a neskoršie `Delivered` znamená, že balík dorazil k predajcovi: Peek ho zobrazí ako "Returned to sender", nie "Delivered". Viac v [čo znamenajú stavy sledovania](guide:tracking-statuses).

## Ako Ekart doručuje v Indii

Kód Peeku pozná Ekart iba v Indii. Riadky vyššie zachytávajú trasu: zvoz od predajcu, uzly Ekartu, doručovací uzol blízko vás a potom rozvoz. Peek neodovzdáva balíky Ekart žiadnemu inému dopravcovi.

Podľa FAQ Ekartu pre predajcov závisí dodacia lehota od PSČ (pincode), kde sa balík u predajcu vyzdvihuje, a po neúspešnom doručení to Ekart skúsi ešte trikrát. Predajca môže na žiadosť zákazníka doručenie preplánovať, kým balík nie je označený ako RTO. Ak chcete iný deň, opýtajte sa obchodu, ktorý objednal Ekart. Pozrite [zmeškané doručenie](guide:missed-delivery).

## Sledovanie Ekart sa neaktualizuje, RTO alebo nedoručené

**Zaseknuté na `Shipment Created` alebo `Pickup Requested`.** Predajca objednal Ekart, ale balík ešte neodovzdal. `NotPickedEvent` znamená neúspešný zvoz. Opýtajte sa predajcu, kedy tovar odošle.

**Dni bez nového skenu.** Keď balík, ktorý je objednaný, vyzdvihnutý alebo na ceste, nemá štyri dni žiaden nový sken, Peek ho označí dňom toho skenu: "No tracking update since Mon 12 Oct". Opýtajte sa obchodu, čo ho zdržiava. Pozrite [prečo sa sledovanie prestalo aktualizovať](guide:tracking-not-updating).

**`undelivered_attempted`, `undelivered_unattempted` alebo `Unsuccessful`.** Doručenie neprebehlo; `Rescheduled to:` udáva deň, keď to Ekart plánuje skúsiť znova. Ďalšie riadky sledovania ukážu, či balík znova vyjde alebo sa vracia. Uistite sa, že obchod má vašu správnu adresu a telefónne číslo.

**`ShipmentRtoConfirmed` alebo `Marked RTO: ORDER_REJECT`.** Balík sa vracia predajcovi. Len čo ho sledovanie Ekart tam ukáže ako `Delivered`, Peek zobrazí "Returned to sender". Požiadajte obchod o vrátenie peňazí alebo opätovné odoslanie: pozrite [vrátené odosielateľovi](guide:returned-to-sender).

**`PickupCancel`.** Zvoz od predajcu bol zrušený, takže balík nikdy nevstúpil do siete Ekartu. Opýtajte sa predajcu, či vaša objednávka stále príde.

**Doručené, ale nič neprišlo.** Overte to u členov domácnosti, susedov a na strážnej službe alebo recepcii budovy, potom informujte obchod. Pozrite [doručené, ale nedostané](guide:delivered-not-received).

**Stratené alebo poškodené.** Obráťte sa na predajcu alebo trhovisko, kde ste nakupovali: Ekart objednali oni. Pozrite [stratené zásielky](guide:lost-parcel) a [poškodené zásielky](guide:damaged-parcel).

## Zákaznícka podpora a kontakt Ekart

Web Ekartu neuvádza žiadne telefónne číslo ani e-mail pre príjemcov; jeho FAQ smeruje predajcov na tiket na portáli s odpoveďou do 24 hodín. Pri objednávke sa najskôr obráťte na obchod alebo trhovisko, kde ste nakúpili: Ekart objednali oni a vrátenie peňazí či nový balík riešia oni.

Skôr než zaplatíte čokoľvek, o čo žiada SMS o balíku, prečítajte si [podvodné SMS o doručení](guide:delivery-scam-texts).

## Sledujte zásielku Ekart v Peeku

Vložte sledovacie ID do [Peeku](/). S jednou zo skupín písmen vyššie nasledovanou `C`, `P` alebo `R` určí Peek Ekart ihneď ("Detected carrier"); "Change" vyberie iného dopravcu. S inými písmenami na začiatku Peek zobrazí "Checking tracking services…" a opýta sa sledovania Ekartu, či má toto ID: len čo ukáže sken, Peek oznámi "Ekart has this parcel." a sleduje ho tam. Ak sledovanie Ekartu zatiaľ nič nemá, Peek sa opýta sledovacích služieb; aby ste napriek tomu dostali vlastné riadky Ekartu, stlačte "Change", kde je Ekart pod "Fits this number", a vyberte ho.

Funguje aj vloženie sledovacieho odkazu Ekart (ekartlogistics.com, potom shipmenttrack a ID): Peek si ID vezme a určí Ekart bez ohľadu na písmená. Ak predajca namiesto toho poslal odkaz shiprocket.co, môžete vložiť ten: Peek potom sleduje balík na sledovacej stránke [Shiprocket](carrier:shiprocket), nie Ekartu. Ručný výber Ekartu pre čokoľvek iné ako štyri písmená a desať číslic zobrazí "doesn’t issue numbers like this one".

Balík zaradený pod Ekart ukazuje "Waiting for Ekart" až do prvého skenu Ekartu. Dva dni po tom, čo Ekart prvýkrát oznámi, že číslo nepozná, na to Peek upozorní a dodá, že sa balík zo zahraničia môže objaviť až po niekoľkých dňoch. Balík pridaný bez dopravcu zobrazuje "No tracking history yet". Peek číta vlastné sledovanie Ekartu bez účtu alebo telefónneho čísla: každý riadok slovami Ekartu vrátane kódov, s presným časom a mestom od Ekartu, najnovšie najprv a bez opakovaní. Časy sa zobrazujú v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android sa história končí textom "Times are in your time zone:" a jeho názvom. Ukazuje očakávaný dátum doručenia od Ekartu, kým je balík na ceste k vám, a odstráni ho, keď je doručený alebo sa vracia.

Kým máte balík otvorený, alebo v deň jeho doručenia so zapnutými oznámeniami, kontroluje ho Peek až každých 10 minút, prípadne každé 2 minúty od 6:00 indického času v deň, keď Ekart naskenuje balík na doručenie, kým vlastné sledovanie Ekartu odpovedá (len cez sledovacie služby každú hodinu, každé 3 hodiny po dni bez noviniek a v ten deň až každých 15 minút, kým ho máte otvorený alebo sú zapnuté oznámenia); inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Po dvoch dňoch bez správ (12 hodinách, kým balík stále zobrazuje "Label created" alebo "Received by carrier") kontroluje každú hodinu, a každých 6 hodín po siedmich dňoch bez správ pri "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Upozornenia: "Every scan", "Important steps" alebo "Delivery only". Peek nemôže za vás kontaktovať Ekart ani obchod.

## Otázky k sledovaniu Ekart

### Ako môžem sledovať svoj balík Ekart Logistics?

Vložte 14-znakové sledovacie ID z e-mailu alebo SMS o odoslaní z obchodu do poľa vyššie v Peeku, alebo ho zadajte na ekartlogistics.in (prípadne vložte odkaz `ekartlogistics.com/shipmenttrack/…` priamo do Peeku). Použite sledovacie ID, nie číslo objednávky obchodu.

### Ako vyzerá sledovacie ID Ekart?

Sledovacie ID Ekart má 14 znakov: tri písmená, potom `C`, `P` alebo `R`, potom desať číslic — napríklad `FMPP4829105736` (vymyslené). Peek rozpozná 17 bežných predpôn (vrátane `FMP`, `DEL`, `MYN`, `MYS`, `SHO` a `SRT`) automaticky a pre ostatné štvorpísmenové predpony kontroluje sledovanie Ekartu.

### Čo znamená InscannedAtDH v sledovaní Ekart?

`InscannedAtDH` (a `PrimaryDHInscan`) znamená, že balík bol naskenovaný na doručovacom uzle (DH) Ekartu. Na ceste k vám je to miestny uzol pred `Out For Delivery`; po skene RTO je to uzol predajcu.

### Čo znamenajú undelivered_attempted a RTO v sledovaní Ekart?

`undelivered_attempted` alebo `Unsuccessful` znamená, že rozvoz sa skončil bez doručenia (dátum za `Rescheduled to:` ukazuje ďalší pokus). `ShipmentRtoConfirmed` alebo `Marked RTO: ORDER_REJECT` spúšťa Return to Origin (RTO): balík sa vracia predajcovi a neskorší sken `Delivered` znamená, že ho predajca prijal späť.

### Aké je číslo zákazníckej podpory Ekart pre stratený alebo meškajúci balík?

Web Ekartu nezverejňuje telefónne číslo ani e-mail zákazníckej podpory pre príjemcov (jeho FAQ pokrýva tikety na portáli pre predajcov s odpoveďou do 24 hodín). Pre meškania, vrátenie peňazí pri RTO alebo náhradu kontaktujte obchod alebo trhovisko, kde ste objednali.

:::sources
- [Ekart Logistics: FAQ](https://www.ekartlogistics.in/faq) – tri opakované pokusy o doručenie, preplánovanie pred RTO, podpora pre predajcov cez tiket na portáli, odpoveď do 24 hodín
- [Universal Parcel Scraper: Ekart](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ekart) – názvy, tvary sledovacích ID a ako ich Peek rozpoznáva, sledovacie odkazy, sledovanie Ekartu, znenia a kódy skenov s fázami, RTO, očakávaný dátum doručenia
- [Universal Parcel Scraper: Shiprocket](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/shiprocket) – sledovacie odkazy Shiprocket
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary PB pre Parcelforce a HRBC pre AliExpress, dopravcovia dopytovaní pri rozpoznávaní, odovzdania
:::
