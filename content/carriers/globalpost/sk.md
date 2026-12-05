---
title: Sledovanie GlobalPost: čísla GP a kto doručuje
description: Sledujte balík GlobalPost (GP…US/GB alebo SDC): prečo Economy končí po colnici, miestni partneri, dodacie lehoty, stratené balíky a podpora.
slug: globalpost-sledovanie-zasielky
published: 2026-12-05
updated: 2026-12-05
---

Sledujte balík GlobalPost (súčasť Auctane, používaná predajcami cez ShipStation a Stamps.com) vložením jeho čísla `GP` (`GP`, štyri písmená služby, desať číslic a `US` alebo `GB` — alebo staršieho štítku `SDC` + 15 číslic) do poľa vyššie alebo na goglobalpost.com/tracking. GlobalPost spracúva balíky vo svojich odosielacích centrách a odovzdáva konečné doručenie miestnej pošte alebo kuriérovi (uvedenému v sledovaní pod "Final Mile Tracking By"); pri službe GlobalPost Economy sledovanie zvyčajne končí po dovoznom colnom konaní. Ak balík nedorazil do 30 dní od odoslania, kontaktujte najprv predajcu.

## Sledovacie číslo GlobalPost: ako vyzerá

Peek rozpozná súčasné čísla GlobalPost podľa ich tvaru: GP, štyri písmená pre službu, desať číslic, potom US alebo GB pre krajinu, z ktorej bol balík odoslaný. S vymyslenými písmenami a číslicami:

| Číslo (vymyslené) | Čo to je |
| --- | --- |
| `GPECON4829105736US` | GP, štyri písmená, desať číslic a US: balík GlobalPost odoslaný zo Spojených štátov. |
| `GPSTND4829105736GB` | To isté, končiace na GB: odoslaný zo Spojeného kráľovstva. |
| `SDC482910573649182` | SDC a 15 číslic: starší štítok GlobalPost. Peek neurčí dopravcu zo samotného čísla: vyberte GlobalPost pomocou "Change". |
| `GPECON482910573US` | Len deväť číslic: Peek nerozpozná žiadneho dopravcu. Skontrolujte, či nechýba číslica. |
| `LZ482910576US` | Americké poštové číslo zásielky, nie tvar GlobalPost: Peek určí [USPS](carrier:usps). Ak preň zvolíte GlobalPost, Peek povie, že "doesn’t issue numbers like this one". |

Peek ignoruje medzery, pomlčky a malé písmená.

**Kde ho nájsť.** V e-maile predajcu o odoslaní alebo na stránke vašej objednávky. Ak ho neviete nájsť, pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number) a [formáty sledovacích čísel](guide:tracking-number-formats).

**Druhé číslo.** Pod "Final Mile Tracking By" môže sledovanie GlobalPost uviesť vlastné číslo doručujúcej spoločnosti pre balík a dokáže balík otvoriť aj podľa tohto čísla.

## Vysvetlenie stavov sledovania GlobalPost

Sledovanie GlobalPost uvádza skeny od najnovšieho, každý s časom, textom a zväčša aj miestom, a skeny svojich partnerov podáva vlastnými slovami. V poradí, v akom ich balík stretáva:

| GlobalPost uvádza | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Label Created` | Predajca vytvoril štítok. Zatiaľ sa nič nepohlo. | "Label created" |
| `Data Received` | GlobalPost má údaje balíka od predajcu, ešte nie samotný balík. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partner ho naskenoval: USPS cestou do GlobalPost alebo pošta vo vašej krajine. | "In transit" |
| `Arrived at GlobalPost Facility` | Odosielacie centrum GlobalPost má balík. Skeny USPS cestou tam môžu prísť skôr. | "Received by carrier" alebo "In transit" po skoršom skene na ceste |
| `Departed GlobalPost Facility` | Opustil toto centrum. | "In transit" |
| `Departed from Origin Country` | Opustil Spojené štáty alebo Spojené kráľovstvo. | "In transit" |
| `In Transit`, `In-Transit` | Na ceste. | "In transit" |
| `Arrived in Destination Country` | Dorazil do vašej krajiny. | "In transit" |
| `In Customs` | Má ho colnica vo vašej krajine. | "At customs" |
| `Cleared Customs` | Colnica ho pustila ďalej. | "In transit" |
| `Out for Delivery` | Na dnešnej doručovacej trase. | "Out for delivery" |
| `Attempted Delivery` | Doručujúca spoločnosť sa pokúsila doručiť; nikto ho nemohol prevziať. | "Delivery attempted" |
| `Exception, No Action Required` | Problém pri doručení vo vašej krajine, pri ktorom nemusíte nič robiť. | "Needs attention" |
| `Delayed, No Action Required` | Meškanie; z vašej strany netreba nič robiť. | "Needs attention" |
| `Delivered` | Doručené. | "Delivered" |

Riadok sa môže končiť poznámkou GlobalPost, že aktualizácie sledovania môžu chvíľu trvať: text pred ňou je stav. Akýkoľvek iný riadok číta Peek podľa jeho textu s pravidlami, ktoré používa pre každého dopravcu; riadok, ktorý nepozná, sa zobrazí tak, ako je napísaný.

**Vrátenia.** Sledovanie GlobalPost zobrazuje vrátenie ako doručenie: balík poslaný späť sa tiež končí stavom `Delivered` v meste odosielateľa. Keď je toto mesto v inej krajine ako vaša, Peek zobrazí "Returned to sender".

## Kto doručuje balíky GlobalPost vo vašej krajine

Balíky Economy a Standard odovzdáva GlobalPost poštovému dopravcovi, napríklad USPS, na cestu do zahraničia. Jeho stránky neuvádzajú doručovacích partnerov podľa krajín, ale jeho sledovanie to dokáže spolu s číslom partnera.

**Čo sledovanie ukazuje, závisí od služby**, ktorú zvolil predajca:

| Služba | Sledovanie | Clá a dane | Čas, ktorý GlobalPost uvádza predajcovi |
| --- | --- | --- | --- |
| Economy | do vašej krajiny, kým neprejde colnicou | platíte vy | 10 až 14 pracovných dní |
| Standard | až k vašim dverám | platíte vy | 6 až 10 pracovných dní |
| Plus, Plus – Duties & Taxes Included | až k vašim dverám | platí predajca | 5 až 8 pracovných dní |
| Flat Rate (predtým Go) | až k vašim dverám | v cene predajcu | 6 až 10 pracovných dní |

Zo Spojených štátov dosahuje Plus do viac ako 30 krajín, okrem iných do Spojeného kráľovstva, Írska, Kanady a Austrálie; Flat Rate pokrýva Kanadu, Austráliu, Nový Zéland, Hongkong a Mexiko. Nie ste si istí, ktorú máte? Spýtajte sa predajcu.

**Neúspešné doručenie a vyzdvihnutie.** Spoločnosť, ktorá doručuje vo vašej krajine, vykonáva pokusy o doručenie a uchováva nedoručený balík: spýtajte sa jej s jej číslom. Pozrite si [neúspešné doručenie](guide:missed-delivery), [nevyzdvihnuté balíky](guide:uncollected-parcel) a stránky pôšt: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Clo.** Pri službách Economy a Standard platíte clá a dane vy ("Delivered Duties Unpaid"). V Írsku a zvyšku EÚ podlieha tovar kúpený online mimo EÚ od 1. júla 2026 clu €3 za druh výrobku pri balíkoch v hodnote do €150 a od 1. novembra 2026 únijnému manipulačnému poplatku €2 za druh výrobku bez ohľadu na hodnotu. V oblasti DPH EÚ sa platí aj dovozná DPH, pokiaľ nebola vybraná pri nákupe cez IOSS. Severné Írsko sa na účely cla a DPH na tovar počíta ako územie EÚ, uvádza Európska komisia. Stránky služieb GlobalPost neuvádzajú, ako sa poplatok €2 účtuje: spýtajte sa predajcu, či ho vaša cena zahŕňala. Inde si pozrite [balíky zadržané na colnici](guide:customs).

## Balík GlobalPost sa neaktualizuje, stratil sa alebo sa vrátil

**Zatiaľ nič.** Kým sledovanie GlobalPost nemá pre číslo riadok, Peek zobrazuje "Waiting for GlobalPost" a pokračuje v kontrole. Ak GlobalPost číslo stále nepozná po dvoch dňoch a nenájde ho ani žiadna sledovacia služba, Peek povie: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Pri samotnom `Label Created` balík možno ešte nedorazil do GlobalPost. Ak po niekoľkých dňoch nič nepríde, spýtajte sa predajcu, či bol odoslaný.

**Žiadna aktualizácia celé dni.** GlobalPost uvádza, že aktualizácie môžu pri medzinárodných zásielkach trvať a že počasie, sviatky, štrajky a colnica ich môžu zdržať. Pri Economy sledovanie končí po colnici vo vašej krajine. Keď balík stále na ceste nemá štyri dni žiadny nový sken, Peek ho označí dňom posledného skenu ("No tracking update since Mon 12 Oct") a poznámkou, že balíky bývajú často ticho na dlhých letoch, na colnici alebo cez víkend; po troch týždňoch bez noviniek poznámka radí spýtať sa namiesto toho predajcu. Poznámka odkazuje na stránku podpory GlobalPost ("Get help from GlobalPost") alebo na stránku pomoci doručujúcej spoločnosti, len čo Peek sleduje balík u nej a túto stránku pozná. Balík, ktorý stále ukazuje "Label created", nedostane poznámku ani odkaz: Peek povie "The sender hasn’t handed it to GlobalPost yet." Pozrite si [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating).

**Neprišiel po 30 dňoch.** GlobalPost vás žiada kontaktovať predajcu, ak balík nedorazil do 30 dní od dátumu odoslania: predajca to môže preveriť a podať reklamáciu v GlobalPost do 90 dní od odoslania. Reklamácia trvá až tri týždne. Pozrite si [stratené balíky](guide:lost-parcel).

**Doručené, ale nič neprišlo.** Spýtajte sa doručujúcej spoločnosti uvedenej v sledovaní, potom predajcu. Pozrite si [doručené, ale nedostané](guide:delivered-not-received).

**Nedoručiteľné alebo vrátené.** GlobalPost uvádza obvyklé príčiny: nesprávna alebo neúplná adresa, nezaplatené clá či dane, zmeškané colné oznámenia, zakázané položky alebo balík, ktorý nemožno precliť do krajiny. Potom sa oň stará pošta cieľovej krajiny: vo väčšine prípadov ide späť predajcovi alebo čaká na miestnej pošte. GlobalPost nemôže uviesť dátum vrátenia a nedostane preň od pošty nové sledovacie číslo. Jeho podmienky vylučujú nedoručiteľné balíky z reklamácií, takže sa spýtajte predajcu na vrátenie peňazí alebo nový balík. Pozrite si [vrátené odosielateľovi](guide:returned-to-sender).

## Zákaznícka podpora a kontakt GlobalPost

Zákaznícka podpora GlobalPost odpovedá na info@goglobalpost.com a na (888) 899-1255, od pondelka do piatka od 6:00 do 18:00 tichomorského času (Pacific time). Jeho [kontaktný formulár](https://www.goglobalpost.com/contact-support/) prijíma aj príjemcov: vyberte "Recipient" a zadajte sledovacie číslo. GlobalPost uvádza, že jeho tím podpory vidí rovnaké informácie ako jeho sledovacia stránka.

Pri balíku, ktorý neprišiel, vás GlobalPost najprv posiela k predajcovi: predajca objednal doručenie a podáva prípadnú reklamáciu. Balík z Číny poslaný cez China Post nie je zásielkou GlobalPost, uvádza GlobalPost: spýtajte sa odosielateľa.

## Sledujte balík GlobalPost s Peekom

[Peek](/) okamžite určí GlobalPost z čísla GP ("Detected carrier") a spýta sa sledovania GlobalPost iba podľa tohto čísla: netreba PSČ ani účet. Funguje aj odkaz zo sledovania GlobalPost. Pri staršom čísle SDC zvoľte GlobalPost cez "Change". Ak máte iba číslo doručujúcej spoločnosti, vložte ho aj tak: Peek sleduje viac ako 5 500 dopravcov.

Peek zobrazuje stav, každý sken s jeho miestom, cieľovú krajinu a doručujúcu spoločnosť s jej číslom, keď ich GlobalPost uvedie. Vynecháva ukazovateľ priebehu, mestá odosielateľa aj vaše a PSČ. GlobalPost neposkytuje očakávaný dátum doručenia, hmotnosť ani doklad o doručení, takže Peek nezobrazuje nič z toho. "Open the GlobalPost website" otvorí číslo v sledovaní GlobalPost.

Časy GlobalPost nenesú časové pásmo: Peek číta každý sken podľa hodín jeho miesta alebo úseku, na ktorom balík bol, a zobrazí ho v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android sa história končí textom "Times are in your time zone:" a jeho názvom.

Keď GlobalPost uvedie doručujúcu spoločnosť, ktorú Peek pod týmto názvom pozná, karta balíka zobrazí "Delivery with" s touto spoločnosťou a uvedie jej číslo za číslom GP, a Peek sa spýta aj tejto spoločnosti. Kým má táto spoločnosť iba ohlásenie balíka bez vlastného skenu, karta namiesto toho zobrazuje "Announced to …, not received yet". S číslom, ale bez spoločnosti, ktorú Peek pozná, sa Peek spýta pošty vašej krajiny pre poštové číslo zásielky, alebo toho jedného dopravcu, na ktorého ukazuje tvar čísla. Len čo má táto spoločnosť sken aspoň taký čerstvý ako najnovší od GlobalPost, Peek balík sleduje tam a zachová históriu GlobalPost.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a až každé 2 minúty (každých 5, keď musí otvoriť sledovanie GlobalPost v prehliadači) od 6:00 miestneho času v deň, keď balík ide do rozvozu, kým odpovedá vlastné sledovanie GlobalPost (len cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň); inak, a po dvoch dňoch bez noviniek (12 hodín, kým balík stále ukazuje "Label created" alebo "Received by carrier"), kontroluje každú hodinu a každých 6 hodín po siedmich dňoch bez noviniek pri "Label created". Keď Peek sleduje balík u doručujúcej spoločnosti, riadi sa tempom tejto spoločnosti. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať pri "Every scan", "Important steps" alebo "Delivery only". Peek nemôže za vás kontaktovať GlobalPost ani predajcu.

## Otázky k sledovaniu GlobalPost

### Je GlobalPost dôveryhodný a ako vyzerá sledovacie číslo GP?

Áno: GlobalPost je súčasťou Auctane, posiela do viac ako 220 krajín cez platformy ako ShipStation a Stamps.com a uvádza, že doručil viac ako 60 miliónov zásielok. Súčasné čísla majú 18 znakov — `GP`, štyri písmená pre službu, desať číslic a `US` alebo `GB` — zatiaľ čo staršie štítky sa začínajú na `SDC` plus 15 číslic.

### Prečo sa moje sledovanie GlobalPost Economy zastavilo po colnici?

Pri GlobalPost Economy sa sledovanie končí, len čo balík dorazí do vašej krajiny a prejde colnicou, takže balík môže stále prísť bez ďalších aktualizácií. Standard, Plus a Flat Rate zahŕňajú sledovanie od dverí k dverám; skontrolujte v sledovaní GlobalPost časť "Final Mile Tracking By", či tam nie je číslo miestneho dopravcu.

### Kto doručuje balíky GlobalPost v mojej krajine?

Miestny poštový alebo komerčný dopravca vo vašej cieľovej krajine. Sledovanie GlobalPost môže ukázať dopravcu a jeho vlastné sledovacie číslo pod "Final Mile Tracking By" a Peek sa spýta aj tohto dopravcu, keď ho pozná, alebo pošty vašej krajiny pre poštové číslo zásielky.

### Ako dlho trvá doručenie s GlobalPost?

GlobalPost uvádza 5 až 6 dní do blízkych krajín a až 20 dní ďalej; predajcom uvádza 10 až 14 pracovných dní pre Economy, 6 až 10 pre Standard a Flat Rate a 5 až 8 pre Plus (vrátane ciel a daní) od momentu, keď odosielacie centrum balík spracuje.

### Ako kontaktujem GlobalPost alebo nahlásim stratený balík?

Napíšte na `info@goglobalpost.com`, zavolajte na `(888) 899-1255` (pondelok až piatok, 6:00 až 18:00 Pacific time) alebo použite možnosť "Recipient" na [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Ak váš balík nedorazil do 30 dní od odoslania, GlobalPost radí príjemcom kontaktovať najprv predajcu, keďže prípadnú reklamáciu do 90 dní podáva predajca.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, ako to funguje, sledovanie, meškania, dodacie lehoty, vrátenia, reklamácie, bez reklamácií pri nedoručiteľných balíkoch
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – porovnanie služieb: sledovanie, clá, prepravné časy
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-mail, telefón, otváracie hodiny, formulár, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – krajiny, doručené zásielky
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – sledovanie
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – odosielacie centrá, prepravný čas ako odhad
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo €3 za druh výrobku do €150, únijný manipulačný poplatok €2, dátumy
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 za druh výrobku bez ohľadu na hodnotu
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – tvary čísel, formulácie, doručovací partner, vrátenia, hodiny
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvar čísla USPS, odovzdanie doručujúcej spoločnosti
:::
