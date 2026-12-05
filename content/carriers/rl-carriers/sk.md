---
title: R+L Carriers sledovanie: PRO čísla, stavy a reklamácie
description: Sledujte nákladnú zásielku R+L Carriers podľa PRO čísla: formát a kontrolná číslica, Shipment Delayed a Not Found, 800-543-5589 a reklamácie.
slug: rl-carriers-sledovanie-zasielok
published: 2026-12-04
updated: 2026-12-04
---

Sledujte nákladnú zásielku R+L Carriers (R&L Carriers) v USA podľa jej PRO čísla: deväť číslic alebo dve písmená a sedem číslic končiacich kontrolnou číslicou (niekedy zapísané s pomlčkou alebo úvodným `I`). Vložte PRO do poľa vyššie alebo zadajte až 25 PRO čísel či ID požiadaviek na vyzdvihnutie na stránke sledovania zásielok na rlcarriers.com. Ak náklad mešká, chýba alebo je poškodený, začnite u obchodu alebo odosielateľa, ktorý prepravu objednal, alebo zavolajte R+L Carriers na 800-543-5589.

## Sledovacie číslo R+L Carriers: PRO číslo

Vyhľadávač R+L dohľadáva náklad podľa jeho PRO čísla. Peek preň pozná tieto tvary. S vymyslenými číslicami:

| Číslo (vymyslené) | Čo to je |
| --- | --- |
| `48291057-3` | Deväť číslic, posledná je kontrolná číslica, tu zapísaná za pomlčkou. |
| `482910573` | To isté PRO bez pomlčky. |
| `RL482910-5` | Dve písmená a sedem číslic, posledná je kontrolná číslica. Dá sa zapísať aj bez pomlčky. |
| `I482910573` | PRO tak, ako ho zapisuje vyhľadávač R+L, s `I` vpredu. `I` nie je súčasťou čísla: Peek prijíma PRO s ním aj bez neho. |

Vyhľadávač R+L kontroluje poslednú číslicu, takže preklep v číslici možno zachytiť (pozri nižšie). Peek odstráni medzery a pomlčky predtým, než sa opýta R+L. Jeho katalóg pozná R+L Carriers aj ako R&L Carriers, R and L Carriers a RL Carriers.

**Kde ho nájsť.** V e-maile obchodu o odoslaní alebo na stránke vašej objednávky; pri náklade medzi firmami sa opýtajte firmy, ktorá ho poslala. Pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Iní prepravcovia s rovnakým tvarom.** Samotných deväť číslic sedí aj k [TNT](carrier:tnt), TForce Freight a XPO, a `I` nasledované deviatimi číslicami sedí k [Australia Post](carrier:australia-post). Ak váš e-mail menuje niektorého z nich, sledujte tam. Viac vo [formátoch sledovacích čísel](guide:tracking-number-formats).

## Čo znamenajú stavy sledovania R+L Carriers

Vyhľadávač R+L sumarizuje zásielku nad jej históriou a potom uvádza každý riadok s dátumom a časom. Terminály uvádza podľa mesta a štátu. Jeho riadky nenesú žiadny kód: Peek číta ich znenie. V poradí, v akom ich zásielka stretáva, pričom bodky zastupujú mesto a štát alebo terminál:

| R+L uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Picked Up in …` | R+L vyzdvihlo náklad od odosielateľa, v meste odosielateľa. Peek zobrazí celé znenie, ale mesto nepreberá ako miesto riadku. | „Received by carrier“ |
| `Arrived at origin terminal` | Dorazilo na terminál R+L na strane odosielateľa. | „In transit“ |
| `Departed … in route to …` | Odišlo z jedného terminálu do ďalšieho alebo do cieľového terminálu. | „In transit“ |
| `Arrived at …` | Dorazilo na terminál po ceste, pomenovaný podľa svojho mesta. | „In transit“ |
| `Arrived at destination terminal` | Je na termináli na vašej strane, poslednej zastávke pred doručením. | „In transit“ |
| `Shipment Delayed` | Niečo ho zdržalo. Súhrn R+L potom zásielku označí ako oneskorenú a zachová očakávaný deň doručenia. | „In transit“ |
| `Delivered` | Doručené. | „Delivered“ |

**Súhrn.** Nad riadkami vyhľadávač R+L označuje zásielku ako na ceste, oneskorenú alebo doručenú. Keď je tento súhrn ďalej než riadky, Peek sa riadi súhrnom: zásielka zhrnutá ako doručená zobrazí „Delivered“, aj keď najnovší riadok to nehovorí. Keď má vyhľadávač súhrn, ale zatiaľ žiadne riadky, Peek zobrazí iba stav.

Kód Peeku nepozná žiadne znenie R+L pre rozvoz, neúspešné doručenie, problém alebo vrátenie. Ostatné riadky sa riadia pravidlami, ktoré Peek používa pre každého prepravcu. Riadok, ktorý žiadne z nich neprečíta, sa stále zobrazuje tak, ako je napísaný, a ráta sa ako správa, že sa náklad hýbe („In transit“); po doručení nič nemení. Viac vo [vysvetlení stavov sledovania](guide:tracking-statuses).

## Ako R+L Carriers doručuje

Kým sa náklad hýbe, vyhľadávač R+L udáva očakávaný deň doručenia a Peek ho zobrazuje, kým zásielka nie je doručená. Vyhľadávač R+L neuvádza na doručenie žiadneho iného prepravcu a kód Peeku zásielku nikomu neodovzdáva.

Táto stránka neposkytuje doručovacie časy, dohadovanie doručenia, pokusy ani pravidlá pre vyzdvihnutie nákladu na termináli. Opýtajte sa obchodu alebo firmy, ktorá prepravu objednala, ako a kedy príde k vašim dverám: objednávku v R+L držia oni.

## Zásielka R+L Carriers nenájdená, meškajúca, poškodená alebo stratená

**Nenájdené.** Pre PRO, ktoré nepozná, odpovedá vyhľadávač R+L `No records found for Number:` a za ním PRO s `I` vpredu. Peek potom pre PRO vedené pod R+L Carriers zobrazí „Waiting for R+L Carriers“ a opýta sa znova neskôr. Skontrolujte každú číslicu podľa e-mailu z obchodu. Ak je číslo správne, opýtajte sa odosielateľa, či R+L náklad vyzdvihlo.

**Jedna číslica je zle.** Pre PRO, pri ktorom nesedí kontrolná číslica, odpovedá vyhľadávač R+L číslom PRO a za ním `Pro number failed check digit validation.` Peek potom zobrazí „Check the tracking number“. Porovnajte číslo číslicu po číslici s e-mailom obchodu alebo prepravnými dokladmi.

**Meškajúca alebo sa neaktualizuje.** Po `Shipment Delayed` drží Peek zásielku v stave „In transit“ s očakávaným dňom od R+L. Po štyroch dňoch bez nového riadku dostane zásielka zobrazujúca „Received by carrier“ alebo „In transit“ označenie s dňom svojho posledného riadku („No tracking update since Mon 12 Oct“). Opýtajte sa obchodu alebo odosielateľa. Pozrite si [sledovanie, ktoré sa neaktualizuje](guide:tracking-not-updating).

**Poškodené, neúplné alebo stratené.** Povedzte to najprv obchodu alebo odosielateľovi: oni prepravu objednali. Pre náklad prepravovaný autodopravcom medzi štátmi USA stanovuje federálny zákon tieto pravidlá:

- Prepravca zodpovedá za skutočnú stratu alebo poškodenie nákladu osobe, ktorú potvrdenie alebo nákladný list (bill of lading) oprávňuje na náhradu. Jeho zodpovednosť môže byť obmedzená na hodnotu, ktorú odosielateľ deklaroval alebo písomne dohodol s prepravcom.
- Prepravca nemôže dať menej než 9 mesiacov na podanie reklamácie ani menej než 2 roky na podanie žaloby, počítané odo dňa, keď písomne zamietne akúkoľvek časť reklamácie. Skutočnú lehotu určuje nákladný list alebo zmluva.
- Reklamácia je písomná žiadosť podaná prepravcovi v týchto lehotách, ktorá identifikuje zásielku, robí prepravcu zodpovedným a žiada určitú alebo určiteľnú peňažnú sumu. Poznámka o poškodení alebo manku na dodacom liste sa sama osebe ako reklamácia neráta.
- Keď ich prepravca potrebuje, prikladá sa k reklamácii nákladný list, doklad o prepravnom a faktúra. Pri celom kuse alebo zásielke, ktorá nikdy neprišla, dostane prepravca, ak stratu nevie potvrdiť inak, overené písomné vyhlásenie príjemcu (consignee), že náklad nedorazil zo žiadneho iného zdroja.
- Prepravca písomne potvrdí reklamáciu do 30 dní. Do 120 dní zaplatí, zamietne alebo urobí pevnú písomnú ponuku; ak nemôže, napíše o stave reklamácie vtedy a potom každých 60 dní.

Ak sledovanie hovorí `Delivered` a nič neprišlo, pozrite si [doručené, ale nedostané](guide:delivered-not-received). Viac v [poškodených balíkoch](guide:damaged-parcel) a [stratených balíkoch](guide:lost-parcel).

## Zákaznícka podpora a kontakt R+L Carriers

Ako bolo prečítané na webe R+L Carriers dňa 17. novembra 2026:

- **Telefón:** 800-543-5589, číslo, ktoré R+L uvádza v hornej časti svojich stránok.
- **R+L Cares:** formulár na webe R+L pre nevyriešený problém, otázku alebo spätnú väzbu; R+L uvádza, že ide priamo najvyššiemu vedeniu.
- **Reklamácie:** web R+L odkazuje na Cargo Claims, jeho pokyny na podanie nákladnej reklamácie.

R+L prepravuje náklad pre toho, kto ho objednal, preto sa opýtajte najskôr ich: obchodu pri online objednávke, odosielajúcej firmy pri náklade medzi firmami. Držia objednávku a môžu to riešiť s R+L.

## Sledujte zásielku R+L Carriers s Peekom

Tvar deväťmiestneho PRO Peeku nepovie, že patrí R+L: deväť číslic sedí aj iným prepravcom. Napriek tomu ho vložte: Peek sleduje viac než 5 500 prepravcov. Pre dve písmená a sedem číslic sa Peek opýta R+L hneď a zobrazí „R+L Carriers has this parcel.“, keď R+L PRO pozná. Pre deväť číslic zadaných s pomlčkou pred kontrolnou číslicou zaradí Peek R+L medzi vhodných prepravcov a opýta sa ho spolu s TNT, TForce Freight a XPO. Peek pri pridaní čísla pomlčku odstráni a pre deväť číslic bez pomlčky sa pýta TNT, TForce Freight a XPO, keď číslo prejde ich kontrolou, ale nie R+L: stlačte „Change“ a vyhľadajte R+L Carriers podľa názvu. Pri zásielke, ktorú ste už pridali, použite „Change carrier“. Ak potom sledovacia služba ukáže pohyb nákladu a uvedie R+L Carriers, zaradí Peek zásielku pod R+L a pri neskorších kontrolách sa pýta vyhľadávača R+L.

S `I` vpredu číslo sedí k R+L Carriers a Australia Post: Peek sa opýta R+L, nie Australia Post, a zaradí zásielku pod R+L, keď R+L PRO pozná. Funguje aj odkaz na stránku sledovania zásielok R+L s PRO v ňom (`pro=`): Peek okamžite určí R+L („Detected carrier“).

Peek sa pýta vyhľadávača R+L len podľa PRO: bez účtu alebo PSČ. Zobrazuje stav, každý riadok (s mestom a štátom terminálu, keď ich riadok uvádza), očakávaný deň doručenia a hmotnosť vo vašich jednotkách (R+L udáva libry). Ukazuje vám meno príjemcu a, kým je zásielka na ceste, mesto príjemcu na mape (zdieľaný odkaz vynecháva oboje). Vynecháva počet kusov, referencie, odosielateľa, zvyšok adresy príjemcu, číslo nákladného listu a dokumenty. Vyhľadávač R+L nedáva Peeku žiadny doklad o doručení. „Open the R+L Carriers website“ na stránke zásielky otvorí PRO vo vyhľadávači R+L.

Keď vyhľadávač R+L nie je dostupný alebo nemôže zásielku prečítať, Peek sa pýta [sledovacích služieb](guide:universal-tracker) a zobrazuje ich históriu ich vlastnými slovami.

Riadky R+L majú dátum a čas, ale žiadne časové pásmo. Peek číta každý podľa hodín mesta terminálu, inak štátu terminálu (hlavného, keď má štát viac než jedno), inak riadku pred ním alebo po ňom, inak podľa východného času (Eastern time), a zobrazuje každý čas v časovom pásme vášho zariadenia.

Peek kontroluje až každých 10 minút, kým máte zásielku otvorenú alebo v deň jej doručenia so zapnutými oznámeniami, kým odpovedá vlastné sledovanie R+L (iba cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň doručenia); inak, a hneď ako zásielka dva dni nemala žiaden nový riadok (12 hodín, kým stále zobrazuje „Label created“ alebo „Received by carrier“), kontroluje každú hodinu, a každých 6 hodín po siedmich dňoch bez správ pri „Label created“. Keď má zásielka vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz zásielky, Peek ju kontroluje každých 6 hodín, aj keď je zásielka v rozvoze. Môže vás upozorňovať na „Every scan“, „Important steps“ alebo „Delivery only“. Peek nemôže za vás kontaktovať R+L, obchod ani odosielateľa, objednať doručenie ani podať reklamáciu.

## Otázky k sledovaniu R+L Carriers

### Čo je PRO číslo R+L Carriers a kde ho nájdem?

PRO číslo je sledovacie číslo nákladu R+L Carriers: deväť číslic alebo dve písmená a sedem číslic, kde posledná číslica je kontrolná číslica (niekedy zobrazená za pomlčkou alebo s úvodným `I` vo vyhľadávači R+L). Získate ho z e-mailu obchodu o odoslaní alebo od firmy, ktorá prepravu objednala.

### Prečo R+L Carriers hlási „No records found for Number“ alebo chybu kontrolnej číslice?

`Pro number failed check digit validation.` znamená, že aspoň jedna číslica bola prepísaná zle: porovnajte každú číslicu s e-mailom o odoslaní. `No records found for Number:` znamená, že vyhľadávač R+L zatiaľ nemá žiadny záznam — overte, že e-mail uvádza R+L Carriers, a opýtajte sa odosielateľa, či R+L náklad vyzdvihlo.

### Čo znamená „Shipment Delayed“ pri sledovaní R+L Carriers?

Niečo náklad cestou zdržalo a riadok neuvádza dôvod. Súhrn R+L označuje zásielku ako oneskorenú pri zachovaní očakávaného dňa doručenia a Peek ju drží v stave „In transit“ — požiadajte obchod alebo odosielateľa o aktualizáciu.

### Aké je telefónne číslo zákazníckej podpory R+L Carriers?

Zavolajte 800-543-5589 (uvedené v hornej časti webu R+L Carriers), alebo odošlite formulár R+L Cares na rlcarriers.com pre nevyriešené problémy. Pri online objednávke najprv kontaktujte obchod alebo odosielateľa, keďže objednávku prepravy držia oni.

### Ako dlho mám na podanie nákladnej reklamácie u R+L Carriers?

Pre medzištátny náklad v USA federálny zákon (49 U.S.C. 14706 a 49 CFR Part 370) nedovoľuje prepravcovi dať menej než 9 mesiacov na podanie písomnej reklamácie ani menej než 2 roky na žalobu po tom, čo akúkoľvek jej časť písomne zamietne, a skutočnú lehotu určuje nákladný list alebo zmluva; prepravcovia musia reklamáciu potvrdiť do 30 dní a vyriešiť alebo aktualizovať do 120 dní. Začnite u toho, kto prepravu objednal, a pozrite si stránku Cargo Claims spoločnosti R+L.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – názvy, tvary PRO a `I` vpredu, sledovacie odkazy, znenia vyhľadávača a ich fázy, súhrn, odpovede nenájdené a kontrolná číslica, očakávaný deň doručenia, hmotnosť, časové pásma, čo Peek vynecháva
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – prepravcovia zdieľajúci tvary, žiadne odovzdanie, sledovacie služby ako záloha
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – PRO číslo alebo ID požiadavky na vyzdvihnutie, až 25 čísel, ďalšie referencie s MyRLC (čítané 17. novembra 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – formulár pre problémy, otázky a spätnú väzbu, posielaný najvyššiemu vedeniu R+L; 800-543-5589 v hornej časti stránky; odkaz Cargo Claims na pokyny k podaniu nákladnej reklamácie (čítané 17. novembra 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – zodpovednosť voči osobe oprávnenej podľa nákladného listu, obmedzená hodnota, 9 mesiacov na reklamáciu a 2 roky na žalobu
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – čo reklamácia obsahuje, poznámky na dodacích listoch, podporné doklady, 30, 120 a 60 dní
:::
