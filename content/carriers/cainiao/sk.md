---
title: Sledovanie Cainiao: čísla, stavy a kontakty
description: Sledujte balík Cainiao z AliExpressu: ktoré čísla patria Cainiao, čo znamená každý stav, kde čaká nevyzdvihnutý balík a koho kontaktovať pri ťažkostiach.
slug: cainiao-sledovanie-zasielok
published: 2026-10-11
updated: 2026-11-17
---

Cainiao je logistická skupina Alibaby: posiela balíky do zahraničia pre predajcov na platformách ako AliExpress a jej sledovací web [global.cainiao.com](https://global.cainiao.com/) sleduje iba balíky Cainiao a AliExpress. Zadajte číslo tam alebo do poľa vyššie. Na AliExpresse je číslo pod My Orders: nájdite objednávku a kliknite na Tracking.

## Sledovacie číslo Cainiao: ako vyzerá

Žiadna stránka Cainiao neuvádza tvary LP, CNG, DOFR ani CNFR. Jej web prijíma len písmená a číslice a vlastným príkladom je poštové sledovacie číslo: dve písmená, deväť číslic a potom HK. Tvary s vymyslenými číslicami:

| Číslo | Komu patrí |
| --- | --- |
| `LP12345678901234` | LP a 14 číslic: pravdepodobne Cainiao, hoci nie s istotou. |
| `CNG12345678900000` | CNG a 14 číslic: Cainiao. |
| `DOFR1234567890123HD` | DOFR alebo CNFR, 13 číslic a potom HD: Cainiao. |
| `RR000000005CN` | [Poštové sledovacie číslo](guide:tracking-number-formats): web Cainiao tento tvar sleduje, ale pošta tiež, tu [China Post](carrier:china-post). |
| `YT1234567890123456` | Nie Cainiao, ale [YunExpress](carrier:yunexpress). |

Sledovanie Cainiao odpovedá aj na iné tvary, napríklad AP a 14 číslic. Žiadna stránka Cainiao neuvádza, kde sa číslo objavuje mimo AliExpressu, a žiadna nespomína SMS príjemcom: pozrite si, [ako nájsť svoje sledovacie číslo](guide:find-tracking-number). Ak web neukazuje žiadne sledovanie, Cainiao vás žiada overiť, či ide naozaj o číslo Cainiao alebo AliExpress.

## Stavy sledovania Cainiao: čo znamenajú

Hlavné riadky v poradí, v akom nimi balík prechádza:

| Cainiao uvádza | Čo to znamená pre vás |
| --- | --- |
| `Shipment information received by warehouse electronically` | Sklad predajcu dostal dáta objednávky. |
| `Warehouse packaging complete` | Sklad predajcu objednávku zabalil; žiaden dopravca ju ešte nemá. |
| `Received by logistics company` | Prvý sken dopravcu. |
| `Export customs clearance complete` | Vývozné colné odbavenie je hotové; balík je v preprave. |
| `Departed from departure country/region` | Opúšťa krajinu odoslania. |
| `Import customs clearance started` | Na colnici vo vašej krajine ([čo sa tam deje](guide:customs)). |
| `Received by local delivery company` | Odovzdané dopravcovi, ktorý ho doručí, nie vám. |
| `Out for delivery` | Na ceste na doručenie: posledný úsek. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | Pokus zlyhal; dôvod nasleduje za prvou vetou. |
| `Arrived at pick-up point. Package available for collection.` | Čaká na vás na výdajnom mieste. |
| `Package delivered` | Doručené vám alebo ste si ho vyzdvihli. |

`Carrier update` je hlásenie Cainiao: balík je v preprave. `Accepted for transportation by postal service` znamená, že ho po odovzdaní preberá poštový partner, nie prvý sken; `Delivery Carrier Accepted` znamená, že ho má miestny dopravca. Riadok výdajného miesta podpisuje výdajné miesto, nie vy; `Package delivered` nasleduje po vašom vyzdvihnutí. `Processing delay at sorting center` je zdržanie, nie porucha. `Delivery failed` uzatvára doručenie po jeho pokusoch. `Shipment cancelled` znamená, že objednávka zvozu od predajcu bola uzavretá ešte pred akýmkoľvek vyzdvihnutím: zásielka je zrušená a nebude doručená a Peek ukazuje „Needs attention“. Vlastné stavy miestneho dopravcu nájdete v článku [čo znamenajú stavy sledovania](guide:tracking-statuses).

## Neúspešný pokus o doručenie Cainiao, výdajné miesta a boxy

Cainiao uvádza, že lokálne doručuje v deviatich krajinách a regiónoch bez toho, aby ich vymenovalo, a inde menuje Španielsko, Francúzsko a Poľsko, kde má vlastné boxy. Pre Spojené kráľovstvo, Írsko a USA žiadna stránka Cainiao neuvádza miestneho dopravcu ani pravidlá pre pokusy o doručenie. Po odovzdaní zobrazuje tlačidlo „View Contact Information“ na sledovacej stránke údaje miestneho dopravcu, ak ich Cainiao má.

Hlásenie `Tracking notice` od Cainiao hovorí, že ekonomická preprava „nezahŕňa sledovanie po tom, čo je balík odovzdaný dopravcovi cieľovej krajiny či regiónu.“ Na názov tohto dopravcu sa opýtajte predajcu, alebo si pozrite, [kto zvyčajne doručuje balíky z Číny](guide:tracking-from-china) vo vašej krajine.

Stav `Undelivered` pri Cainiao zahŕňa neprítomnosť doma, adresu, ktorú vodič nenašiel, alebo doručenie preložené či odložené na vašu žiadosť; odporúča požiadať dopravcu o nové doručenie alebo balík vyzdvihnúť. `Awaiting Collection` a `First Notification to recipient` taktiež znamenajú, že na vás čaká. Vyzdvihnite ho hneď, radí Cainiao, „inak môže byť vrátený odosielateľovi.“

V Španielsku, kde má Cainiao vlastnú sieť a uvádza kontakty [Ecoscooting](carrier:ecoscooting) ako svoje vlastné, uvádza FAQ Ecoscooting, že sa o doručenie pokúsi znova do 3 pracovných dní po neúspešnom pokuse a uschováva balíky na svojich výdajných miestach alebo v boxoch 14 dní, pričom PIN posiela e-mailom alebo SMS.

## Sledovanie Cainiao sa neaktualizuje alebo balík chýba

**Zatiaľ žiadne sledovanie.** FAQ Cainiao uvádza, že sledovanie sa zvyčajne objaví do 11 dní od odoslania; ak sa ani po 12 dňoch nič nezmenilo, môžete kontaktovať predajcu. `Not Found` môže znamenať aj chybné číslo alebo to, že dopravca balík ešte nezadal.

**Zaseknutý po príchode do vašej krajiny.** FAQ Cainiao uvádza, že cieľová krajina zvyčajne neodoslala aktualizácie, a navrhuje opýtať sa na miestnej pošte. Zdržať ho môže aj zlá adresa alebo telefónne číslo; na colnici Cainiao príjemcom radí kontaktovať colný úrad. Pri dlhých prestávkach pozrite [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Veľké meškanie alebo strata.** Cainiao vás žiada počkať do najneskoršieho sľúbeného dátumu doručenia. Potom pri objednávke z AliExpressu prejdite na Customer Service (pod Help) alebo Disputes&Reports na AliExpresse. Žiaden reklamačný formulár Cainiao pre príjemcov sa nenašiel: vrátenie peňazí ide cez AliExpress alebo predajcu.

**Doručené, ale nikde nie je.** Cainiao odporúča kontaktovať odosielateľa alebo dopravcu. Pri balíkoch z AliExpressu sa jeho stránka môže opýtať „Did you receive it?“ a odkázať na Help Center. Viac v [doručené, ale nedostané](guide:delivered-not-received).

**Vrátené.** `Unclaimed` a `Storage term expired` znamenajú, že ho nikto včas nevyzdvihol, `Unsuccessful delivery` nejasnú adresu alebo telefónne číslo. Opýtajte sa predajcu, čo bude ďalej.

## Zákaznícka podpora a telefónne číslo Cainiao

Podľa stavu z 9. októbra 2026 neuvádza anglická kontaktná stránka Cainiao žiadne telefónne číslo. Uvádza:

- **E-mail**: cainiaoglobalcs@service.cainiao.com, ako „Customer Service“, bez upresnenia, komu slúži.
- **Objednávky AliExpress**: odkaz na zákaznícku podporu AliExpressu, ktorej Help Center ponúka „Online Service“ označenú 24/7.

Čísla na čínskom webe slúžia Číne a obchodníkom. Začnite u predajcu alebo AliExpressu, potom u dopravcu uvedeného v sledovaní.

V Španielsku uvádza FAQ Ecoscooting číslo +34 912 15 93 69, bezplatnú linku +34 800 00 03 69 a customersupport@ecoscooting.com (pracovné dni 9:00 – 18:00, víkendy 9:00 – 13:00); obchodný web Cainiao España uvádza prvé číslo, e-mail a rovnaké hodiny. V Portugalsku uvádza Ecoscooting +351 300 609 006.

## Sledujte balík Cainiao cez Peek

[Peek](/) zobrazuje tieto balíky ako „AliExpress / Cainiao“. Čísla DOFR, CNFR, CNG a AP rozpozná okamžite; pri číslach LP a ďalších referenciách Cainiao, ako sú CNUSUP, CNBR alebo CNMEX, sa pýta Cainiao medzi pravdepodobnými dopravcami. Samotné zadané poštové sledovacie čísla idú na poštu, okrem tých končiacich na TY, MI, XX alebo GO, pri ktorých sa pýta aj Cainiao. Pri iných poštových sledovacích číslach vložte odkaz z global.cainiao.com s parametrom `mailNoList=`, ktorý sa dostane k Cainiao bez ohľadu na číslo. Odkazy z track.cainiao.com ani objednávok na AliExpresse nerozpoznáva.

AliExpress vám niekedy dá vlastné číslo doručujúceho dopravcu, napríklad číslo SDA pre balík do Talianska, zatiaľ čo balík má stále Cainiao. Pri časti týchto tvarov sa Peek pýta Cainiao popri danom dopravcovi. Ak ho poznajú obaja, balík zostane pod AliExpress / Cainiao a skeny doručujúceho dopravcu sa pripoja k histórii, len čo balík nahlási.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, kontroluje až každých 30 minút, aj keď je balík na výjazde na doručenie (hodinu po neúspešnej kontrole); inak každú hodinu. Ručné obnovenie čaká rovnako dlho. Umiestňuje každý sken na mapu a môže vás upozorniť na každý sken, len na dôležité kroky alebo len na „Delivery only“. Keď doručenie prevezme iný dopravca, riadi sa Peek tempom dopravcu, ktorý balík doručuje. Po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Zobrazuje stav, históriu, miesto skenu, keď ho Cainiao uvedie, očakávané doručenie ako rozpätie dní, keď je dané, čas doručenia a číslo miestneho dopravcu, keď ho Cainiao zverejní. Nemôže za vás kontaktovať Cainiao ani podať reklamáciu.

## Otázky o sledovaní Cainiao

### Kde je môj balík Cainiao?

Najnovší riadok sledovania ukazuje jeho fázu a mesto len vtedy, keď ho sken menuje. Po `Received by local delivery company` ho má dopravca vo vašej krajine; ak sa ekonomické sledovanie zastaví tam, opýtajte sa predajcu, ktorý to je.

### Je Cainiao seriózny?

Cainiao je logistická skupina Alibaby založená v roku 2013 so sídlom v Chang-čou v Číne. AliExpress posiela svojich kupujúcich na sledovací web Cainiao.

### Ako dlho trvá doručenie cez Cainiao?

Závisí od zvolenej prepravy. Sľuby Cainiao predajcom, nie dátum pre vašu objednávku: Premium trvá 5 až 10 kalendárnych dní do krajín s vysokým dopytom, ako sú Španielsko, Holandsko, Spojené kráľovstvo a Belgicko; Standard 10 až 18 dní do kľúčových krajín (najrýchlejšie 7 po zvoze do Spojeného kráľovstva, Francúzska alebo Nemecka); Economy 20 až 45.

### Ako dlho Cainiao skladuje balíky?

Cainiao neuvádza počet dní a radí balík hneď vyzdvihnúť. V Španielsku uvádza FAQ Ecoscooting 14 dní na svojich výdajných miestach a v boxoch.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – iba Cainiao a AliExpress, vzorové číslo
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – písmená a číslice
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – stavy, lehota na vyzdvihnutie
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – meškania, colnica, vratky, spory
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – upozornenie k ekonomickej preprave, tlačidlo kontaktu
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, deväť krajín
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Španielsko, Francúzsko, Poľsko, boxy
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – dodacie lehoty
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-mail, odkaz na AliExpress
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – čínske čísla
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – vlastná sieť v Španielsku, kontakt
- [Ecoscooting: Delivery](https://ecoscooting.com/) – španielske a portugalské linky, 3 dni, 14 dní
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – My Orders, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek zobrazuje, `Shipment cancelled` pre uzavretú objednávku zvozu
:::
