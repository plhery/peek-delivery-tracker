---
title: PostNL sledovanie: čísla, stavy a doručenie do zahraničia
description: Sledovanie PostNL mimo Holandska: čo znamenajú čísla NL a 3S, čo hovoria stavy na postnl.post, kto doručuje vo Vašej krajine a koho sa pýtať.
slug: postnl-sledovanie-zasielok
published: 2026-12-03
updated: 2026-12-24
---

PostNL je holandská pošta. Posiela balíky a listy z holandských obchodov do zahraničia a cez svoju medzinárodnú divíziu Spring GDS prepravuje zásielky pre online predajcov po celom svete. Oboje možno sledovať na medzinárodnom webe PostNL, [postnl.post](https://postnl.post/), alebo v poli vyššie. Vo Vašej krajine zásielku doručuje miestny dopravca, často národná pošta. Číslo nájdete v e-maile o odoslaní z obchodu alebo na stránke Vašej objednávky.

## Sledovacie číslo PostNL: ako vyzerá

Podľa vývojárskej dokumentácie používa PostNL dva druhy čiarových kódov. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `CW000000005NL` | Dve písmená, 9 číslic a potom NL: medzinárodné poštové číslo PostNL. Začiatok C znamená balík do krajiny mimo EÚ, napríklad do Spojeného kráľovstva, USA, Kanady alebo Austrálie. |
| `LA000000005NL` | L: malý balík alebo list so sledovaním. `LW` je tá istá služba. |
| `RI000000005NL` | R: doporučený list. `RF` je tá istá služba. |
| `UL000000005NL` | U: nesledovaná zásielka. Nerátajte so skenmi vo Vašej krajine. |
| `3SABCD000000000` | 3S, zákaznícky kód z písmen a potom číslice, spolu 15 znakov: balíkový čiarový kód PostNL. |
| `3SABCD0000000` | Ten istý čiarový kód v 13-znakovom tvare. PostNL ho používa pre Parcel EU, svoju balíkovú službu z Holandska do iných krajín EÚ, ako je Írsko. |

Posledná z deviatich číslic v čísle NL je kontrolná číslica, takže jedna nesprávna číslica zvyčajne spôsobí, že číslo nie je platné.

postnl.post prijíma až 150 čísel naraz. Odpovedá na čísla NL a 15-znakové kódy 3S, ale 13-znakové odmieta správou „The shipment barcode was incorrect.“. Pri nich — napríklad pri čiarovom kóde Parcel EU do Írska — požiadajte obchod o číslo partnera. Keď obchod objedná štítok Parcel EU, dá mu PostNL čiarový kód zahraničného partnera, ktorý balík doručí, a tento čiarový kód možno sledovať u partnera. Kým je zásielka v Holandsku, môže sa ešte zmeniť.

## Vysvetlenie sledovacích stavov PostNL

postnl.post zobrazuje lištu priebehu `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered` a pod ňou skeny v angličtine. Väčšina skenov uvádza krajinu, v ktorej nastali. Riadky, s ktorými sa stretnete, zhruba v poradí:

| postnl.post uvádza | Čo to pre Vás znamená |
| --- | --- |
| `Pre-advised`, `Preparing` | Odosielateľ objednal prepravu a poslal PostNL údaje. PostNL zásielku ešte nemusí mať. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL prevzalo zásielkovú dávku odosielateľa; vlastný sken Vašej zásielky môže ešte len prísť. |
| `The item is received by PostNL` | PostNL naskenovalo Vašu zásielku. Môže to prísť niekoľko dní po riadku o prijímacom centre. |
| `Departed`, `Transit` | Na ceste medzi krajinami, často letecky. |
| `Arrived` | Zásielka dorazila do krajiny na svojej trase, zvyčajne do Vašej. |
| `Customs` | Na colnici v cieľovej krajine. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Triedi sa v krajine zobrazenej vedľa skenu. |
| `The item is at the local delivery office` | Na pošte alebo v depe, ktoré ju doručí. |
| `The item is out for delivery` | Na ceste k Vám. |
| `Driver is en route to the pickup location` | Na ceste na výdajné miesto, nie k Vašim dverám. |
| `Pick-up point` | Čaká na Vás na výdajnom mieste. |
| `Unsuccesfull`, `Undelivered` | Pokus o doručenie zlyhal. Pravopis patrí priamo PostNL. |
| `Undeliverable item, has been returned to shipper` | Vracia sa späť odosielateľovi. |
| `The item has been returned and arrived at PostNL` | Vratka dorazila späť k PostNL. |
| `Delivered` | Doručené. |

`The shipment barcode was not found.` znamená, že postnl.post zatiaľ pod týmto číslom nič nemá alebo je nesprávny znak. „Destination: unknown“ na stránke s výsledkami znamená, že žiadny sken ešte neuviedol cieľovú krajinu. Ak dáte aplikácii Peek doručovacie PSČ zásielky s čiarovým kódom 3S alebo číslom S10, napríklad číslom NL, číta aj vlastné sledovanie PostNL, ktorého riadky sa líšia: pri zásielke doručovanej PostNL do zahraničia sú to `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (na doručení) a `We missed you; we’ll try again` (neúspešné doručenie).

## Kto doručuje zásielky PostNL vo Vašej krajine

PostNL alebo Spring GDS dopraví zásielku do Vašej krajiny. Spring GDS uvádza, že „zabezpečuje medzinárodný úsek, kým miestny partner zabezpečuje konečné doručenie“, a že len čo zásielka vstúpi do Vašej krajiny, „často sa odovzdá Vašej miestnej poštovej službe (napr. USPS, Royal Mail, Correos)“.

- **Spojené štáty**: [USPS](carrier:usps). Dopyt na zásielku zo zahraničia ide cez odosielateľa, ktorý komunikuje so svojou poštou. Pri firemných balíkoch na pevninské územie USA a do Portorika obchod podpisuje dodatok, ktorý umožňuje PostNL precliť zásielku a vopred zaň zaplatiť dovozné clá.
- **Spojené kráľovstvo**: [Royal Mail](carrier:royal-mail), jedna z miestnych pôšt, ktoré Spring GDS menuje.
- **Írsko**: [An Post](carrier:an-post) pre poštové zásielky. Čiarový kód Parcel EU ide namiesto toho partnerovi PostNL v Írsku, ktorého PostNL nemenuje.
- **Kanada**: [Canada Post](carrier:canada-post). Ak jej nástroj Track nič nezobrazuje, žiada Canada Post, aby odosielateľ dal zásielku prešetriť cez poštu svojej krajiny.
- **Austrália**: [Australia Post](carrier:australia-post).

Číslo NL spĺňa štandard UPU S10, číslovanie zdieľané poštami pre vymieňané zásielky, takže ho môžete vyskúšať na webe svojej pošty hneď po príchode zásielky. Nesledovaná zásielka `UL` tam nemusí zobraziť nič.

Pokusy, oznámenia a úložná lehota sa riadia pravidlami miestneho dopravcu; pozrite [zmeškané doručenie](guide:missed-delivery) a [nevyzdvihnuté zásielky](guide:uncollected-parcel). Clá a poplatky sú v sprievodcovi [zásielky zadržané na colnici](guide:customs).

## Zásielka PostNL sa neaktualizuje, stratila sa alebo sa vrátila

**Zatiaľ žiadne skeny.** `Pre-advised` alebo `Preparing` znamená, že predajca objednal prepravu, ale zásielku ešte nemusel odovzdať. Spring GDS radí vyčkať 24 až 48 hodín po získaní čísla na prvý sken.

**Zaseknuté v preprave.** Po `Departed` alebo `Transit` nedostáva zásielka prepravovaná letecky alebo po mori žiadne skeny, kým nedorazí, a colnica často zásielky niekoľko dní zadrží. Skúste potom rovnaké číslo u svojej národnej pošty. Po štyroch dňoch bez nového skenu v stave „Label created“, „Received by carrier“ alebo „In transit“ zobrazuje Peek vo Vašom zozname deň posledného skenu („No tracking update since Mon 12 Oct“) a na stránke zásielky: „Parcels often go quiet on long flights, at customs or over a weekend.“ s odkazom „Get help from PostNL“ na zákaznícku podporu PostNL. Po troch týždňoch bez skenu stránka namiesto toho uvádza: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Viac v článku [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating). Zásielka len s `Pre-advised` alebo `Preparing` nedostane ani jednu z týchto poznámok: od nasledujúceho dňa Peek píše „The sender hasn’t handed it to PostNL yet.“

**Doručené, ale zásielka nikde nie je.** Spring GDS odporúča skontrolovať u susedov, na bezpečných miestach ako veranda či garáž a na prípadnej recepcii. Dodáva tiež, že dopravcovia občas označia zásielku ako doručenú až 24 hodín pred skutočným príchodom. Potom kontaktujte predajcu. Pozrite [doručené, ale nedostané](guide:delivered-not-received).

**Stratená alebo poškodená.** Hneď informujte predajcu a odfoťte poškodený obal: predajca fotografie potrebuje na podanie reklamácie v Spring GDS. Pozrite [stratená zásielka](guide:lost-parcel).

**Vrátená.** Požiadajte predajcu o opätovné odoslanie objednávky alebo vrátenie peňazí. Spring GDS uvádza „Incorrect Address“ a „Unclaimed“ po uplynutí úložnej lehoty ako časté dôvody a dodáva, že vratku nemožno po spustení zastaviť. Pozrite [vrátené odosielateľovi](guide:returned-to-sender).

## Kontakt a zákaznícky servis PostNL

Stav čítaný 22. októbra 2026:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.“ Pre doručenia v rámci Holandska odkazuje na zákaznícku podporu PostNL.
- **Spring GDS**: nemôže prerokúvať zásielky so spotrebiteľmi kvôli ochrane údajov a zmluvám s predajcami. Účet patrí predajcovi, ktorý v Spring GDS zakladá šetrenia.
- **Váš miestny dopravca**: kvôli zmeškanému doručeniu alebo novému termínu doručenia ho kontaktujte priamo; Spring GDS nemôže zariaďovať miestne opakované doručenia.

Pre čokoľvek iné je najrýchlejšou cestou obchod alebo trhovisko, kde ste nakúpili.

## Sledovanie zásielky PostNL pomocou aplikácie Peek

[Peek](/) okamžite rozpozná čísla NL s platnou kontrolnou číslicou a čiarové kódy 3S so štvorpísmenovým zákazníckym kódom. Čiarový kód 3S s tromi písmenami ide k [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), hoci vlastné pokyny PostNL ukazujú aj trojpísmenové kódy. Pri kratšom zákazníckom kóde nemôže Peek určiť dopravcu podľa tvaru (pri dvoch písmenách sa pýta aj DHL eCommerce Netherlands): aj tak ho vložte, Peek sleduje viac ako 5 500 dopravcov. Počas kontroly zobrazuje „Checking tracking services…“; ak vyberie nesprávneho dopravcu, zvoľte PostNL cez „Change“. Odkazy z postnl.post (`/track?barcodes=`) a mailingtechnology.com, sledovania Spring GDS (`/tracking?tn=`), sa čítajú ako PostNL. Pri čiarovom kóde 3S alebo čísle S10 ponúka formulár aj voliteľné pole „Delivery postcode“: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.“ S ním, a s krajinou pri PSČ mimo Holandska, sa Peek najprv pýta vlastného sledovania PostNL; bez neho sa pýta iných zdrojov.

Peek číta postnl.post a pri zadaní PSČ aj vlastné sledovanie PostNL. Zobrazuje stav, históriu s krajinou každého skenu, čas doručenia a cieľovú krajinu. Časy skenov sa zobrazujú v časovom pásme Vášho zariadenia (na peektracker.com a v aplikáciách pre iPhone a Android história končí textom „Times are in your time zone:“ a jeho názvom); v krajinách s viacerými časovými pásmami, ako sú USA, Kanada a Austrália, musí Peek jedno predpokladať, takže sken môže byť o niekoľko hodín posunutý. PostNL neuvádza odosielateľa. Očakávaný dátum alebo časové okno doručenia uvádza len vlastné sledovanie PostNL, a to pri zadaní PSČ. Pri čísle NL sa Peek, len čo PostNL uvedie cieľovú krajinu, opýta pod rovnakým číslom národnej pošty danej krajiny — napríklad Royal Mail alebo USPS — a prepne na ňu, keď ukáže novší postup. postnl.post označuje 13-znakové čiarové kódy 3S ako nesprávne, takže pri nich bez PSČ Peek hľadá zásielku cez [univerzálne sledovacie služby](guide:universal-tracker).

Kým máte zásielku otvorenú alebo v deň jej doručenia so zapnutými upozorneniami, Peek kontroluje PostNL až každých 30 minút, vrátane fázy doručovania; inak, a tiež po dvoch dňoch bez správ (12 hodín, kým balík stále zobrazuje „Label created“ alebo „Received by carrier“), kontroluje každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Ručné obnovenie čaká rovnakých 30 minút. Keď doručenie prevezme iný dopravca, Peek sa riadi tempom dopravcu, ktorý zásielku doručuje. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Peek Vás môže upozorniť pri každom skene, pri dôležitých krokoch alebo len v deň doručenia. Nemôže za Vás kontaktovať PostNL ani obchod.

## Otázky o sledovaní PostNL

### Kde je moja zásielka PostNL?

Posledný sken udáva jej fázu a krajinu, v ktorej sa nachádza. Len čo sken ukáže Vašu krajinu, skúste rovnaké číslo na webe svojej národnej pošty: zvyčajne má podrobnejšie miestne skeny.

### Čo znamená „The shipment barcode was incorrect“?

postnl.post tento čiarový kód neprijíma. Zvyčajne ide o 13-znakový čiarový kód 3S, formát Parcel EU od PostNL. Požiadajte obchod o číslo doručujúceho partnera a sledujte ho u partnera.

### Kto doručuje zásielky PostNL v USA alebo v Spojenom kráľovstve?

Zvyčajne národná pošta. Spring GDS, medzinárodná divízia PostNL, uvádza, že zásielka vstupujúca do Vašej krajiny býva odovzdaná miestnej poštovej službe, ako je USPS alebo Royal Mail. Len čo sken ukáže Vašu krajinu, skúste rovnaké číslo NL na webe tejto pošty.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 čísel, lišta priebehu, formulácie skenov, odpovede „not found“ a „incorrect“, cieľová krajina, kontaktujte svoj e-shop
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13- alebo 15-znakové čiarové kódy 3S, písmenový kód zákazníka, rozsah S10 NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13-znakové 3S a destinácie, čiarový kód partnera, Parcel Non-EU C a CW, LA/LW, RI/RF, UL, americký dodatok pre colné odbavenie a predplatené clá
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – súčasť skupiny PostNL, cezhraničná e-commerce
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – miestna poštová služba, miestny partner, formát čísla, prvý sken, pauzy v preprave a na colnici, doručené ale nedostané, reklamácie, vratky, opakované doručenia, žiadny kontakt so spotrebiteľmi
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – otázky o sledovaní patria e-shopu
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – odosielateľ začína šetrenie u svojej pošty
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – odosielateľ mimo USA komunikuje cez svoju poštu
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – číslovanie zdieľané medzi poštami, kontrolná číslica
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek číta a zobrazuje
:::
