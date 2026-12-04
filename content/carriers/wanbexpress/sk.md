---
title: Sledovanie WanbExpress: WNB…YQ čísla, skeny a doručenie
description: Sledujte balík WanbExpress (Wanb Express / WANB) z Číny: čísla WNB…YQ, význam skenov, dopravcovia poslednej míle (iMile, InPost, Poste Italiane) a clo.
slug: wanbexpress-sledovanie-zasielok
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express alebo WANB) je čínsky cezhraničný dopravca, ktorého skeny sledujú balíky z Číny, cez let a colnicu, predtým než ich odovzdá miestnym dopravcom, ako sú iMile (Nemecko), InPost (Spojené kráľovstvo) alebo Poste Italiane (Taliansko). Vložte svoj 17-znakový prepravný list `WNB…YQ` do poľa vyššie alebo skontrolujte `tracking.wanbexpress.com` (chránené reCAPTCHA), kde uvidíte skeny a sledovacie číslo doručujúceho dopravcu.

## Sledovacie číslo WanbExpress: ako vyzerá

Prepravné listy WanbExpress tvoria WNB, dve písmená, desať číslic a YQ, spolu 17 znakov. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, dve písmená, desať číslic a YQ: prepravný list WanbExpress. |
| `WNBKG482910573YQ` | Iba deväť číslic: nezodpovedá tvaru WanbExpress. Skontrolujte, či nechýba číslica. |
| `JSEKG4829105736YQ` | Tiež končí na YQ, ale začína na JSE: číslo [JS Express](carrier:js-express). |
| `JXCKG4829105736YQ` | JXC na začiatku: číslo [Juxi Express](carrier:juxi-express). |

Viacerí čínski špeditéri končia svoje prepravné listy na YQ, každý s vlastnými písmenami na začiatku: práve WNB označuje WanbExpress. Na medzerách, pomlčkách a malých písmenách pri vkladaní čísla do Peeku nezáleží.

**Kde ho nájsť.** Obchod uvedie číslo v e-maile o odoslaní alebo na stránke vašej objednávky. Ak ho neviete nájsť, pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Sledovací odkaz.** Odkaz na sledovanie WanbExpress, ktorý končí na `?trackingNumbers=` a číslom, otvorí práve ten jeden balík. Číslo WNB je časť za znamienkom rovnosti: skopírujte ju odtiaľ do Peeku.

**Druhé číslo.** Sledovanie WanbExpress môže tiež zobraziť číslo, ktoré pre balík používa doručujúci dopravca. Toto číslo patrí inému dopravcovi: vyhľadajte ho v jeho sledovaní alebo ho vložte do Peeku ako samostatný balík.

## Vysvetlenie stavov sledovania WanbExpress

Skeny WanbExpress sú v angličtine, každý s časom a niekedy aj s miestom. Tu sú v poradí, v akom ich uvádza kód Peeku:

| WanbExpress uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Obchod objednal zásielku a poslal údaje. WanbExpress balík ešte nemá. | „Label created“ |
| `Parcel received at Shenzhen Sorting Centre.` | Triediace centrum v Šen-čene v Číne má balík: prvý sken samotného balíka. | „Received by carrier“ |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Vytriedené a potom na ceste z tohto centra. | „In transit“ |
| `Customs declaration completed` | Colné vyhlásenie pre balík je hotové. Formulácia neuvádza colnicu ktorej krajiny a nejde ešte o preclenie: to je `Custom clearance completed`. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Opustilo tranzitné stredisko. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Odlieta letom do cieľovej krajiny. | „In transit“ |
| `Parcel arrives at Airport, Parcel Arrival` | Pristálo vo vašej krajine alebo blízko nej. Nasleduje colnica. | „In transit“ |
| `Custom clearance completed` | Dovozná colnica balík prepustila. | „In transit“ |
| `Parcel received by in JFK01.` | WanbExpress to eviduje ako prijatie pre posledný úsek. Formulácia vynecháva, kto balík prijal. | „In transit“ |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Oznámenie partnera jeho vlastnými slovami, odovzdané bez kódu WanbExpress: balík mu ešte nebol odovzdaný. | „Label created“, alebo neskoršia fáza, ak balík už posunul iný sken |
| `In transit along Poste Italiane’s logistic network` | Na ceste k vám logistickou sieťou doručujúceho dopravcu, tu [Poste Italiane](carrier:poste-italiane). | „In transit“ |
| `Parcel is out for delivery.` | Na rozvozovej trase. | „Out for delivery“ |
| `Consignee absent, Consignee could not be found.` | Pri pokuse doručujúceho partnera nikoho nezastihli. | „Delivery attempted“ |
| `Placed in Parcelshop/Parcel locker` | Po neúspešnom pokuse nechal partner balík na výdajnom mieste alebo v boxe na vyzdvihnutie. | „Ready for pickup“ |
| `Parcel has been delivered.(Front door)` | Doručené. `(Front door)` uvádza, kde bol balík zanechaný. | „Delivered“ |

**Skeny doručujúceho dopravcu.** Po lete odovzdáva sledovanie WanbExpress vlastné skeny doručujúceho dopravcu jeho slovami, zväčša bez kódu WanbExpress. Pri balíku do Nemecka ukazuje história WanbExpress doručovanie cez [iMile](carrier:imile), pričom každý riadok iMile nasleduje za názvom centra či stanice v 【zátvorkách】:

| iMile uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Received.` | Centrum iMile v cieľovej krajine má balík. | „In transit“ |
| `Arrived.` | Na doručovacej stanici, v depe doručujúcom vašu oblasť. | „In transit“ |
| `Dispatch task assigned to DA.` | Na trasu bol priradený vodič (DA, delivery associate), čo môže byť aj hodiny pred jej začiatkom. | „In transit“ |
| `Shipment out for delivery.` | Na rozvozovej trase. | „Out for delivery“ |
| `<Route not completed>` | Trasa sa skončila skôr, ako vodič prišiel k balíku: pri žiadnych dverách sa to neskúšalo, ide teda o zdržanie, nie o pokus. Balík sa vracia na doručovaciu stanicu (DS). | „In transit“ |
| `Back To DS.` | Späť na doručovacej stanici (DS). | „Delivery attempted“ hneď po trase (`Shipment out for delivery.`); po už ohlásenom pokuse oznámenie, ktoré nič nemení; po `<Route not completed>` „In transit“ |
| `Scheduled to <2026-11-02> .` | Deň naplánovaný na ďalší pokus po tom, ako sa balík vrátil na stanicu. | Ponechá si stav, ktorý mal |

Pohyby ďalších partnerov prichádzajú rovnakým spôsobom. Pri balíkoch do Spojených štátov znamená `Parcel received by Transit Facility.` prijatie partnerom poslednej míle v tranzitnom stredisku, `In Processing at Transit Facility.` triedenie po prevzatí balíka, `In Transit to Next Facility.` presun smerom k doručovaciemu stredisku a `Parcel received by local Facility.` prijatie tohto strediska pred rozvozovou trasou. `It is currently in transit to the next facility` a `The package is being transferred to the next facility` sú presuny partnera medzi jeho strediskami po lete a `Shipment arrived to sorting centre / Shipment in the sorting centre` je prijatie v triediacom centre partnera pred trasou. Peek zobrazuje všetkých sedem ako „In transit“. Pri balíku do Spojeného kráľovstva môžu riadky [InPost](carrier:inpost) prísť ešte predtým, než triediace centrum WanbExpress balík naskenuje: `Your parcel is on its way to InPost. Please check back for updates`, čo Peek zobrazuje ako „Label created“, a potom `We have your parcel. Please check back for updates`, „Received by carrier“. `We'll apply your My Account preferences to this parcel delivery` je poznámka InPostu o použití nastavení účtu príjemcu, nie sken: Peek ju ponechá v histórii, ale fázu nemení. Rovnako nič nemení `Consignee Contacted` — hovor kuriéra partnera zaznamenaný v tej istej minúte ako pokus o doručenie, pri ktorom nikoho nenašiel.

**Časy.** Čas každého skenu prichádza s posunom voči UTC. Peek ich takto číta a zobrazuje všetky v časovom pásme vášho zariadenia, najnovšie navrchu. O prestávkach a odovzdaniach, ktorými balíky z Číny prechádzajú, pozrite [sledovanie balíka z Číny](guide:tracking-from-china).

## Kto doručuje balíky WanbExpress

Skeny WanbExpress sledujú balík z Číny, cez colnicu a k miestnemu dopravcovi, ktorý ho doručí. Sledovanie WanbExpress môže tohto dopravcu menovať, uviesť jeho číslo pre balík a ukázať fotografiu doručenia. Peek fotografiu doručenia vynecháva. Keď dokáže rozpoznať, komu patrí číslo doručujúceho dopravcu, zobrazí „Delivery with …“ a sleduje tohto dopravcu; inak sa pozrite na sledovanie WanbExpress alebo sa opýtajte predajcu.

**Čo ukazuje kód Peeku.** Pri balíku do Nemecka história WanbExpress ukazuje doručovanie cez iMile a jeden sken WanbExpress spomína sieť Poste Italiane. Pri balíku do Spojeného kráľovstva prichádzajú riadky InPostu.

**Pokusy o doručenie a vyzdvihnutie.** Nech doručuje ktokoľvek, platia jeho vlastné pravidlá: koľko pokusov urobí, či necháva oznámenie, kde nedoručený balík čaká a ako dlho. Peek nenašiel žiadne pravidlá WanbExpress pre nič z toho. Keď poznáte dopravcu a jeho číslo, skontrolujte jeho vlastné sledovanie a opýtajte sa ho, ako zmeniť termín doručenia. Pozrite [zmeškané doručenie](guide:missed-delivery).

## Balík WanbExpress neprišiel alebo sledovanie zamrzlo

**Číslo nenájdené.** Ak sledovanie WanbExpress číslo nepozná, Peek zobrazí „Waiting for WanbExpress“ a ďalej kontroluje. Ak WanbExpress číslo nepozná ani o dva dni neskôr a neodpovedal nikto iný, Peek zobrazí „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Skontrolujte číslo podľa správy od predajcu znak po znaku: WNB, dve písmená, desať číslic, YQ. Ak po niekoľkých dňoch nič nepríde, opýtajte sa predajcu, či bol balík naozaj odoslaný.

**Zaseknuté na `Shipping Order Created.` alebo `Parcel Data Received`.** Obchod zásielku objednal, ale WanbExpress balík ešte nenaskenoval. Opýtajte sa obchodu, kedy balík odovzdal.

**Zaseknuté po `Parcel arrives at Airport, Parcel Arrival`.** Balík najpravdepodobnejšie čaká na dovoznú colnicu. Do EÚ (napríklad Nemecka alebo Talianska) podlieha tovar kúpený online clu 3 € za druh tovaru pri balíkoch v hodnote do 150 € a od 1. novembra 2026 aj únijnému manipulačnému poplatku 2 € za druh tovaru bez ohľadu na hodnotu. Ak vás žiadajú o úhradu dovozných poplatkov, pozrite [balíky zadržané na colnici](guide:customs); ak tam leží dlho, dajte vedieť predajcovi. Viac v [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating).

**Nič po `Custom clearance completed`.** Doručujúci dopravca už balík má alebo ho čoskoro dostane a jeho vlastné sledovanie môže byť pred WanbExpress. Nájdite jeho názov a číslo na sledovaní WanbExpress alebo sa opýtajte predajcu, ktorý dopravca doručuje a pod akým číslom.

**Pokus o doručenie.** Po riadku ako `Back To DS.` hneď po trase rozhoduje doručujúci dopravca, kedy to skúsi znova a kde balík čaká. Pýtajte sa jeho, nie WanbExpress.

**Doručené, ale nič neprišlo.** Hľadajte fotografiu doručenia na sledovaní WanbExpress a potom sa obráťte na doručujúceho dopravcu a predajcu. Viac v [doručené, ale nedostané](guide:delivered-not-received).

**Stratené alebo vrátené.** Balík u WanbExpress objednal predajca, takže o vrátenie peňazí alebo nový balík žiadajte predajcu alebo trhovisko. Pozrite [stratené balíky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontakt a zákaznícky servis WanbExpress

Peek nemohol skontrolovať web WanbExpress, takže táto stránka neuvádza žiadne kontaktné údaje WanbExpress. Balík u WanbExpress objednal predajca, preto sa ohľadom objednávky obráťte na neho, a ak neodpovedá, na trhovisko. Ohľadom samotného doručenia kontaktujte doručujúceho dopravcu.

## Sledovanie balíka WanbExpress cez Peek

[Peek](/) rozpozná číslo WanbExpress podľa jeho tvaru: WNB, dve písmená, desať číslic a YQ, ktorý nepoužíva žiadny iný dopravca v jeho katalógu, a dopytuje sledovanie WanbExpress len týmto číslom. Nie je potrebný žiadny účet, PSČ ani telefónne číslo.

Sledovanie WanbExpress neodpovie, kým Google reCAPTCHA neoverí, že sa pýta človek, takže sa ho Peek pýta z prehliadača. Keď sledovanie napriek tomu neodpovie, Peek sa obráti na sledovacie služby a zobrazí ich históriu ich slovami. Táto história sa môže za vlastnou históriou WanbExpress oneskorovať.

Zo sledovania WanbExpress Peek zobrazuje stav, každý sken s jeho miestom a krajinu pôvodu aj cieľa zo záznamu WanbExpress. Keď tento záznam označí balík ako na ceste, na doručení alebo doručený, riadi sa Peek podľa neho, aj keď slová posledného skenu hovoria menej. Očakávaný dátum doručenia Peek nezobrazuje.

Peek vynecháva fotografie doručenia a adresu príjemcu, ktoré môže sledovanie WanbExpress ukazovať. Keď sledovanie WanbExpress uvedie číslo doručujúceho dopravcu a Peek rozpozná, komu patrí, môže zobraziť „Delivery with …“ a sledovať balík v jeho sledovaní; inak pridajte do Peeku aj jeho číslo pre jeho vlastné skeny. Peek sleduje viac ako 4 500 dopravcov.

Kým máte balík otvorený, alebo v deň jeho doručenia so zapnutými upozorneniami a sledovanie WanbExpress odpovedá, kontroluje Peek až každých 10 minút a až každé 2 minúty od 6:00 podľa času WanbExpress v deň, keď balík vyrazí na doručenie (každých 5 minút, keď kontrola otvorí prehliadač); inak každú hodinu. Keď namiesto toho odpovedajú sledovacie služby, kontroluje každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň, kým máte balík otvorený alebo zapnuté upozornenia. Po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na každý sken, len na dôležité kroky alebo voľbou „Delivery only“. „Important steps“ (doručenie, vyzdvihnutie, colnica, zmeškané pokusy a vratky) pokrýva rozvozovú trasu, zmeškaný pokus a doručenie, nie však colné riadky WanbExpress, ktoré Peek počíta ako „In transit“. Peek nemôže za vás kontaktovať WanbExpress ani predajcu.

## Otázky o sledovaní WanbExpress

### Čo je WanbExpress (Wanb Express / WANB)?

Čínsky cezhraničný dopravca, nazývaný aj Wanb Express, WanBang Express alebo WANB. V kóde Peeku sa jeho skeny začínajú v triediacom centre v Šen-čene, pokrývajú let a colnicu a pokračujú skenmi miestneho dopravcu vo vašej krajine.

### Kde môžem sledovať balík WanbExpress WNB…YQ?

Vložte celé 17-znakové číslo `WNB…YQ` (`WNB`, dve písmená, desať číslic, `YQ`) do poľa vyššie alebo na tracking.wanbexpress.com, ktorý používa Google reCAPTCHA a môže zobraziť aj názov a číslo doručujúceho dopravcu.

### Čo znamená „Customs declaration completed“ u WanbExpress?

Že colné vyhlásenie pre váš balík je hotové — ešte to nie je dovozné preclenie, ktoré sa zobrazuje ako `Custom clearance completed`. Peek zobrazuje oba riadky ako „In transit“.

### Kto doručuje balíky WanbExpress v Nemecku, Spojenom kráľovstve, Taliansku alebo USA?

Miestny dopravca, ktorého môže sledovanie WanbExpress menovať spolu s druhým sledovacím číslom. Kód Peeku ukazuje iMile v Nemecku, riadky InPost v Spojenom kráľovstve, sieť Poste Italiane v Taliansku a miestne tranzitné/doručovacie strediská v USA; skontrolujte sledovanie WanbExpress alebo sa opýtajte predajcu.

### Koho kontaktovať kvôli zaseknutému alebo stratenému balíku WanbExpress?

Najprv kontaktujte predajcu alebo trhovisko, keďže zásielku u WanbExpress objednal obchod; pri problémoch s doručením na poslednej míli kontaktujte miestneho dopravcu, len čo máte jeho sledovacie číslo.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názvy, tvar čísla WNB, sledovanie, jeho kontrola reCAPTCHA a odkaz otvárajúci jeden balík, znenie skenov a ich fázy, prenášané skeny iMile pri balíku do Nemecka a riadok ďalšej trasy, prenášané pohyby amerického partnera poslednej míle a ďalších partnerov, prenášané riadky InPost pri balíku do Spojeného kráľovstva a poznámka o nastaveniach účtu, ktorá nič neposúva, sken menujúci sieť Poste Italiane, časy s posunmi UTC, čo sledovanie zobrazuje (doručujúci dopravca, jeho číslo, fotografie doručenia, adresa príjemcu), čo Peek ponecháva a vynecháva, a sledovacie služby, na ktoré sa obracia
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – clo 3 € za druh tovaru do 150 € od 1. júla 2026, únijný manipulačný poplatok 2 € od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € za druh tovaru rovnako ako clo 3 €, bez ohľadu na hodnotu
:::
