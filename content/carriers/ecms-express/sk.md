---
title: ECMS Express sledovanie: čísla, skeny a kto doručuje
description: Sledujte zásielku ECMS Express (易客满): ako vyzerajú 16-znakové čísla, čo znamenajú skeny, kto balík doručuje a ako kontaktovať ECMS.
slug: ecms-express-sledovanie-zasielok
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, aj ECMS Global) je medzinárodná expresná spoločnosť, ktorá prepravuje zásielky pre internetové obchody. Ak obchod odoslal vašu objednávku cez ECMS, vaše číslo má 16 znakov a začína sa na EC, ES, AP alebo AX: vložte ho do poľa vyššie. ECMS prepraví balík do zahraničia a cez colnicu, potom ho doručí miestny dopravca.

## Sledovacie číslo ECMS Express: ako vyzerá

Čísla ECMS majú 16 znakov: EC, ES, AP alebo AX, potom tri až päť písmen a zvyšok tvoria číslice. S vymyslenými znakmi:

| Číslo | Čo to je |
| --- | --- |
| `ECLAX48291057364` | EC, tri písmená a jedenásť číslic: číslo ECMS. |
| `ECSZXA4829105736` | EC, štyri písmená a desať číslic: tiež ECMS. |
| `ECSZXAB482910573` | EC, päť písmen a deväť číslic: tiež ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Rovnaké usporiadania začínajúce sa na ES, AP alebo AX. |
| `ECLAX4829105736` | Len 15 znakov: nezodpovedá formátu ECMS. Skontrolujte, či nechýba číslica. |

Žiadny iný dopravca v katalógu Peek tieto usporiadania nepoužíva. Na medzerách a malých písmenách v Peeku nezáleží.

**Kde ho nájsť.** ECMS tlačí číslo na prepravný list na štítku balíka a obchod vám ho odovzdá v e-maile o odoslaní alebo na stránke objednávky. Ak ho neviete nájsť, pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledovanie ECMS končiaci na `?number=` a číslo toto číslo predvyplní a otvorí obrázkové overenie. Iné odkazy ECMS obsahujú číslo za `orderNumber=` alebo `trackingno=`. Do Peeku môžete vložiť ktorýkoľvek z nich: číslo ECMS v odkaze sám nájde.

## Vysvetlenie stavov sledovania ECMS Express

Sledovanie ECMS vás najprv požiada o absolvovanie obrázkového overenia („Security verification“). Potom zásielku zhrnie jedným z ôsmich označení, od Shipment Information Received po Delivered alebo Exception, a vypíše skeny od najnovšieho s dátumom, časom a miestom. Peek ukazuje každý sken slovami zo záznamu ECMS. V poradí, v akom ich zásielka dostáva:

| ECMS uvádza | Čo to znamená pre vás | Peek zobrazí |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Obchod poslal ECMS údaje o zásielke. Samotný balík ešte ECMS nemá. | „Label created“ |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS dostalo doklady potrebné pre colnicu alebo overilo totožnosť príjemcu. Stále to nie je sken samotného balíka. | „Label created“ |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Balík je v sklade ECMS na začiatku cesty: jeho prvý skutočný sken. | „Received by carrier“ |
| `Parcel has arrived at export distribution warehouse` | V exportnom distribučnom sklade ECMS, v ten istý deň ako prvý sken. | „In transit“ |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Balík tento sklad opustil. | „In transit“ |
| `Flight departure`, `Flight arrival` | Let odletel a potom pristál. | „In transit“ |
| `Arriving notification received from terminal` | Nákladný terminál letiska hlási, že náklad z letu dorazil. | „In transit“ |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Sklad ECMS na príletovom letisku: balík tam dorazí pred dovozným colným konaním a odíde po jeho dokončení. | „In transit“ |
| `Shipment started customs clearance process.` | Colnica v cieľovej krajine zásielku preclieva. | „At customs“ |
| `Shipment completed customs clearance process.` | Dovozná colnica zásielku prepustila. | „In transit“ |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | V stredisku v cieľovej krajine, kde balík odvážia a kde čaká na miestneho dopravcu. | „In transit“ |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS odovzdáva balík miestnemu dopravcovi, ktorý ho doručí. Odteraz sa môže zobraziť jeho číslo. | „In transit“ |
| `Return to origin` | Problém v cieľovom stredisku, nie vždy vrátenie: v histórii uloženej v kóde Peek miestny dopravca balík nasledujúci deň prevzal a doručenie pokračovalo. | „Needs attention“ |
| `Local carrier has accepted package for final delivery` | Miestny dopravca balík prevzal. | „In transit“ |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Pohyb sieťou miestneho dopravcu v podaní ECMS. Druhý riadok sa môže v ďalších dňoch vrátiť. | „In transit“ |
| `Shipment is out for delivery.` | Na rozvozovej trase. | „Out for delivery“ |
| `Available for pickup` | Miestny dopravca drží zásielku pripravenú na vyzdvihnutie. | „Ready for pickup“ |
| `Shipment delivered to customer` | Doručené. | „Delivered“ |

**V čínštine.** Niektoré histórie uvádzajú tieto kroky po čínsky a Peek im priraďuje rovnakú fázu ako ich anglickým náprotivkom: `发货预报已收到，正在等待货物到达我们的始发站仓库` (údaje prijaté, čaká sa na balík), `干线航班起飞` a `干线航班已到达` (let odletel, pristál), `货物已进入清关流程` (na colnici), `货物已清关放行` (preclené), `货物已到达目的站仓库` (v cieľovom sklade) a `货物出库前往配送中心安排最终派送` (na ceste k miestnemu dopravcovi).

**Časy.** Svojim vlastným skenom ECMS prideľuje čas a posun UTC stanice, ktorá ich vytvorila, a Peek ich tak aj číta. Skeny miestneho dopravcu odovzdávané cez ECMS nesú nulový posun: Peek ich číta ako UTC, pokiaľ by sken z tohto zdroja nepripadol o viac než desať minút po čase, keď ho ECMS zaznamenalo; vtedy Peek číta časy tohto zdroja ako miestny čas s dátumom podľa miesta. Riadok letu (`Flight departure`, `Flight arrival`) s časom presne o polnoci udáva len deň letu a v Peeku sa zobrazuje ako tento deň bez času. Pozrite si aj [sledovanie zásielky z Číny](guide:tracking-from-china).

## Kto doručuje zásielky ECMS Express

Pre posledný úsek ECMS uvádza, že spolupracuje „so spoľahlivými miestnymi dopravcami“. Jeho sledovanie môže tohto dopravcu uviesť v poli „Last Mile Delivery“ ako „LM Provider“, s jeho vlastným číslom pod „LM Tracking No.“ a odkazom „Track with …“. V históriách uložených v kóde Peek je miestnym dopravcom v USA [SpeedX](carrier:speedx), ktorého skeny ECMS preposiela ako `Parcel in transit during last mile delivery`.

**Ako dlho to trvá.** ECMS uvádza, že to závisí od krajiny pôvodu, cieľa a služby. Zo Spojených štátov jeho stránka služieb uvádza 3 až 6 pracovných dní do Spojeného kráľovstva, 3 až 11 do Kanady, 3 až 8 do Austrálie a 4 až 8 do Európskej únie.

**Pokusy o doručenie a vyzdvihnutie** sa riadia pravidlami miestneho dopravcu, preto sa opýtajte jeho: ECMS žiadne pravidlá pre príjemcov nezverejňuje. Pozrite [zmeškané doručenie](guide:missed-delivery).

## Zásielka ECMS Express neprichádza alebo sledovanie stojí

**„We could not find a shipment for this tracking number.“** Sledovanie ECMS toto číslo nepozná: preklep, alebo obchod ešte neposlal údaje do ECMS. Peek zobrazuje „Waiting for ECMS Express“ a ďalej kontroluje. Skontrolujte číslo; ak po niekoľkých dňoch nič nepríde, opýtajte sa predajcu, či bol balík skutočne odoslaný. Ak ECMS číslo ani po dvoch dňoch nepozná a nenájde ho ani žiadna sledovacia služba, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch.

**Zaseknuté na `Virtual Manifest has been received`.** ECMS má údaje, ale nie samotný balík. Opýtajte sa obchodu, kedy balík odovzdal.

**Zaseknuté na colnici.** Po `Shipment started customs clearance process.` zásielka čaká na colnicu vo vašej krajine. Časté otázky ECMS uvádzajú, že pri zásielkach DDU alebo DAP môže príjemca musieť zaplatiť clo a dane pred doručením; pri zásielkach DDP ich zvyčajne platí odosielateľ vopred. Britská stránka podpory ECMS dodáva, že ECMS zásielku nedoručí, kým nie sú clo a dane zaplatené, a ak platba nepríde do 30 dní, začne ju vracať. Ak vás vyzvú na platbu, pozrite [zásielky zadržané na colnici](guide:customs).

**Nič po `Shipment is tendering to third party carrier for final delivery.`** Miestny dopravca balík už má alebo ho čoskoro dostane a jeho vlastné sledovanie môže byť pred ECMS popredu. Nájdite jeho názov a číslo v poli „Last Mile Delivery“ na webe ECMS a ak tam Peek zásielku ešte nesleduje, pridajte do Peeku aj toto číslo. Viac nájdete v článku [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Doručené, ale nič neprišlo.** Opýtajte sa miestneho dopravcu, kde balík nechal, a potom to oznámte predajcovi. Pozrite [doručené, ale nedostané](guide:delivered-not-received).

**Strata, poškodenie alebo nesprávny tovar.** Časté otázky ECMS vás odkazujú na obchod alebo predajcu kvôli výmene či vráteniu peňazí. Reklamáciu u ECMS môže podať len odosielateľ, a to písomne do 30 dní od prevzatia balíka spoločnosťou ECMS, preto obchod kontaktujte rýchlo. Pozrite [stratené zásielky](guide:lost-parcel).

**Vrátené.** Medzi dôvodmi ECMS uvádza zakázané alebo obmedzené položky, nesprávne či neúplné údaje o zásielke, colné problémy, nezaplatené clá a dane a príjemcu, ktorý nedokáže dokončiť colné kroky. Samotný riadok `Return to origin` nie je dôkazom vrátenia: ak do niekoľkých dní nenasledujú skeny miestneho dopravcu, opýtajte sa predajcu. Pozrite [vrátené odosielateľovi](guide:returned-to-sender).

**Zrušenie alebo zmena objednávky.** ECMS to nevie: je iba dopravcom. Obráťte sa na predajcu.

## Kontaktné číslo a zákaznícky servis ECMS Express

Stránka Contact Us spoločnosti ECMS uvádza tieto čísla pre anglicky hovoriace krajiny, bez časového pásma pri prevádzkových hodinách. Kanada a Írsko vlastnú položku nemajú.

- **Spojené štáty**: +1 626 956 5388, customerserviceus@ecmsglobal.com, pondelok až piatok, 09:00 až 18:00.
- **Spojené kráľovstvo**: 01753 528888, cs.uk@ecmsglobal.com, pondelok až piatok, 08:30 až 17:00.
- **Austrália**: +61 2 8317 6262, cs.au@ecmsglobal.com, pondelok až piatok 11:00 až 20:00, sobota 11:00 až 15:00.
- **Kontaktný formulár**: typ požiadavky „Shipment Support“ s poľom pre sledovacie číslo. Každý región má aj e-mailovú adresu.

## Sledovanie zásielky ECMS Express cez Peek

[Peek](/) rozpozná číslo ECMS podľa jeho tvaru a pýta sa ním sledovania ECMS. Nepotrebujete účet, poštové smerovacie číslo ani telefónne číslo.

Obrázkové overenie ECMS je príklad na sčítanie alebo odčítanie jednociferných čísel. Peek ho prečíta sám a pri neúspechu to skúsi ešte raz s novým obrázkom. Keď ECMS napriek tomu neodpovedá, Peek sa medzitým pýta sledovacích služieb a zobrazí históriu, ktorú majú, ich vlastnými slovami.

Peek zobrazuje stav, každý sken s mestom, regiónom a krajinou aj cieľovú krajinu, najnovšie navrchu, so všetkými časmi v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android história končí riadkom „Times are in your time zone:“ a jeho názvom. Vynecháva referenčné číslo obchodu aj prípadné platobné odkazy zo záznamu ECMS a nezobrazuje hmotnosť ani očakávaný dátum doručenia.

Keď záznam ECMS uvádza miestneho dopravcu, ktorého Peek pozná, zobrazí Peek „Delivery with“ a tohto dopravcu, s jeho číslom, ak ho skeny ECMS poskytujú. Kým má tento dopravca len avízo o zásielke bez vlastného skenu, zobrazuje sa namiesto toho „Announced to …, not received yet“. Ak Peek číta vlastné sledovanie tohto dopravcu, pýta sa aj jeho, a len čo ten ukáže sken aspoň taký čerstvý ako posledný sken ECMS, Peek zásielku sleduje tam a skeny ECMS zachová. Inak pridajte „LM Tracking No.“ ako samostatnú zásielku: Peek sleduje viac než 5 500 dopravcov.

Kým máte zásielku otvorenú, alebo v deň jej doručenia so zapnutými upozorneniami, kontroluje Peek stav až každých 10 minút, a v deň výjazdu zásielky na rozvoz od 6:00 miestneho času až každé 2 minúty, kým odpovedá vlastné sledovanie ECMS; inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Cez samotné sledovacie služby je to každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v deň výjazdu na rozvoz, kým ju máte otvorenú alebo sú zapnuté upozornenia. Len čo Peek sleduje zásielku u miestneho dopravcu, preberá jeho tempo. Po dvoch dňoch bez správ (po 12 hodinách, kým zásielka stále zobrazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na „Every scan“, „Important steps“ alebo „Delivery only“. „Important steps“ zahŕňajú colný krok ECMS, `Return to origin`, rozvozovú trasu, `Available for pickup` a doručenie, nie lety ani skladové skeny. Peek za vás nemôže kontaktovať ECMS ani predajcu.

## Otázky o sledovaní ECMS Express

### Čo je ECMS Express (易客满)?

Medzinárodná expresná a logistická spoločnosť založená v roku 2013 s vlastnými pobočkami v pevninskej Číne, Hongkongu, Singapure, USA, Spojenom kráľovstve, Európe, Južnej Kórei a Japonsku. Jej čínsky web uvádza názov spoločnosti ako 天津易客满国际物流有限公司.

### Kde môžem sledovať zásielku ECMS Express?

V poli vyššie alebo na stránke ECMS „Track Your Shipment“ na ecmsglobal.com po prejdení obrázkovým overením.

### Kto doručuje zásielky ECMS Express v mojej krajine?

Miestny dopravca, s ktorým ECMS spolupracuje a ktorého sledovanie ECMS môže uviesť pod „LM Provider“. V históriách uložených v kóde Peek je to v USA SpeedX; pre iné krajiny skontrolujte toto pole alebo sa opýtajte predajcu.

### Čo znamená „Shipment is tendering to third party carrier for final delivery“?

ECMS odovzdáva vašu zásielku miestnemu dopravcovi, ktorý ju doručí; jeho číslo sa potom môže zobraziť pod „LM Tracking No.“ v sledovaní ECMS. Peek zobrazuje „In transit“.

### Koho kontaktovať kvôli stratenej zásielke ECMS Express?

Najprv predajcu: časté otázky ECMS odkazujú príjemcov na obchod kvôli vráteniu peňazí a náhrade a reklamovať u ECMS môže iba odosielateľ. Ohľadom samotného doručenia sa opýtajte miestneho dopravcu; ECMS uvádza telefónne čísla v USA, Spojenom kráľovstve a Austrálii.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – expresná doprava pre e-shopy
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – založené v roku 2013
- [易客满: 关于我们 (o nás)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, vlastné pobočky, názov spoločnosti
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – miestni dopravcovia pre posledný úsek, časy prepravy zo Spojených štátov
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – obrázkové overenie, súhrnné stavy, skeny, pole „Last Mile Delivery“, hlásenie o nenájdení, odkaz
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – prepravný list, clá a dane, vratky, zrušenie, stratené zásielky, reklamácie odosielateľa do 30 dní
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionálne telefónne čísla a prevádzkové hodiny, kontaktný formulár
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – doručenie až po zaplatení cla a daní, vrátenie po 30 dňoch bez platby
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvary čísel, odkazy, obrázkové overenie a opakovanie, znenia skenov v angličtine a čínštine a ich fázy, časy, miesta, miestny dopravca a jeho číslo, čo Peek vynecháva, sledovacie služby
:::
