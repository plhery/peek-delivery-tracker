---
title: J&T Express Germany sledovanie: čísla JTDE a stavy
description: Sledujte balík J&T Express v Nemecku: ako vyzerá číslo JTDE, čo znamená každý riadok sledovania a čo robiť pri meškaní, strate či nedoručení.
slug: jt-express-germany-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt nad Mohanom) je nemecká sieť balíkovej skupiny J&T Express, ktorá doručuje balíky v Nemecku. Ak obchod odoslal vašu objednávku cez J&T, sledovacie číslo začína písmenami `JTDE`: vložte ho do poľa vyššie alebo ho vyhľadajte na [vlastnom sledovaní J&T na jtexpress.de](https://www.jtexpress.de/tracking). Číslo má obchod, ktorý objednávku poslal, v e-maile o odoslaní alebo na stránke vašej objednávky.

## Sledovacie číslo J&T Express Germany: ako vyzerá

Podľa FAQ J&T sa jeho sledovacie čísla začínajú písmenami JTDE. Peek pre ne pozná len jeden tvar: `JTDE` a za ním 12 číslic, spolu 16 znakov. S vymyslenými číslicami:

| Číslo (vymyslené) | Čo to je |
| --- | --- |
| `JTDE000000000005` | `JTDE` a 12 číslic: balík J&T Express Germany. Peek okamžite určí J&T Express Germany. |
| `JTDE00000000000` | O jednu číslicu kratšie: nie je to tvar J&T Express Germany a Peek nerozpozná žiadneho dopravcu. Skontrolujte, či nechýba číslica. |

Ak má číslo za `JTDE` o jednu číslicu menej alebo viac a žiadny dopravca naň neodpovedá, stránka balíka na peektracker.com to oznámi („This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped.“ alebo „… but has one character too many, so it may be mistyped.“) a požiada vás porovnať ho so správou o odoslaní.

**Kde ho nájsť.** J&T uvádza, že číslo vám dá odosielateľ a že je na stránke objednávky v obchode, v potvrdzovacom e-maile objednávky, v e-maile alebo SMS o odoslaní, v e-mailoch oznamujúcich alebo potvrdzujúcich doručenie a na štítku balíka. Ak ho neviete nájsť, J&T vás odkáže na odosielateľa alebo zákaznícky servis nákupnej platformy. Pozrite si aj [ako nájsť sledovacie číslo](guide:find-tracking-number).

Sledovanie J&T prijíma v jednom hľadaní až 10 čísel oddelených medzerami alebo čiarkami.

**Podobné čísla.** Siete J&T v iných krajinách majú vlastné sledovanie a čísla: `JTUK` a 12 číslic patrí [J&T Express UK](carrier:j-and-t-uk), `JTAU` a 12 číslic [J&T Express Australia](carrier:j-and-t-au), `JTE` a 12 číslic [J&T Express Middle East](carrier:j-and-t-middle-east) a `JT` s 13 číslicami používa J&T v juhovýchodnej Ázii a v Číne ([J&T Express China](carrier:j-and-t-cn)). Iba `JTDE` patrí nemeckej sieti. Ak sledovanie J&T odpovie `Keine Abfrageergebnisse` (po anglicky `No tracking records yet`) alebo Peek stále zobrazuje „Waiting for J&T Express Germany“, porovnajte číslo s e-mailom z obchodu alebo sa spýtajte obchodu.

## Vysvetlenie stavov sledovania J&T Express Germany

Sledovanie J&T zobrazuje každý sken ako čas a jednu vetu bez miesta. Otvára sa v nemčine; keď v jazykovej ponuke stránky prepnete na angličtinu alebo čínštinu, znovu načíta skeny v tom jazyku. Peek si pýta vety po anglicky, takže toto sú riadky, ktoré Peek ukazuje v poradí, v akom nimi balík prechádza:

| Stav J&T | Čo to pre vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T vyzdvihlo balík u odosielateľa. | „Received by carrier“ |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Dorazil do triediaceho centra J&T. | „In transit“ |
| `The shipment is dispatched from the transit center to the next destination` | Opustil to centrum smerom k ďalšej zastávke. | „In transit“ |
| `Your package has been loaded and is on its way to you` | Je v rozvozovom aute na ceste k vám. | „Out for delivery“ |
| `Delivery failed because the address could not be found` | Vodič nevedel nájsť vašu adresu. | „Delivery attempted“ |
| `Delivery failed, customer refused to accept` | Príjemca odmietol balík prevziať. | „Delivery attempted“ |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Vodič nechal balík na výdajnom mieste: J&T vám pošle e-mailom údaje na vyzdvihnutie. | „Ready for pickup“ |
| `Your package has been successfully delivered.` | Doručené. J&T pridá spôsob doručenia (pozri nižšie). | „Delivered“ |
| `Returns have begun` | Po neúspešnom doručení je balík na ceste späť k odosielateľovi. | „Returned to sender“ |
| `The shipment has been returned` | Vrátenie je dokončené. | „Returned to sender“ |

Veta, ktorá v tejto tabuľke nie je, sa riadi pravidlami, ktoré Peek používa pre každého dopravcu; veta, ktorú Peek nerozpozná, sa zobrazí tak, ako ju zapísalo J&T, a počíta sa ako „In transit“, okrem prípadu, keď už je balík na rozvoze alebo za týmto bodom — vtedy stav zostáva nezmenený.

Riadok o naložení sa môže objaviť viackrát: J&T ho zapisuje raz pre každý rozvoz. Riadok o doručení pokračuje spôsobom doručenia v zátvorkách 【】 a končí riadkom zákazníckeho servisu. Peek ten posledný riadok vynechá a spôsob doručenia ponechá bez zátvoriek iba vtedy, keď ide o jeden z týchto šiestich:

- `Left with neighbor`: u suseda;
- `Front Door Porch`: pri vchodových dverách;
- `Front Desk Reception`: na recepcii;
- `Garden Yard`: v záhrade alebo na dvore;
- `Mailbox`: v poštovej schránke;
- `Garage`: v garáži.

Balík zanechaný u suseda teda v Peeku znie `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Ktorý sused?** Na sledovaní J&T má ten sken odkaz `Zustelldetails anzeigen` (`Click to view delivery details` na anglickej stránke). Kliknite naň a zadajte PSČ doručovacej adresy, aby ste videli meno a číslo domu suseda; po piatich chybných PSČ musíte pred ďalším pokusom počkať. Peek sa pýta iba so sledovacím číslom a zobrazuje len to, že balík zostal u suseda: bez mena a adresy. Vynecháva aj každé meno alebo telefónne číslo, ktoré riadok J&T obsahuje.

## Doručenie J&T Express Germany: susedia, bezpečné miesta a fotografie

V históriách, ktoré uchováva kód Peeku, kuriér J&T naloží balík na rozvoz a potom ho doručí, zanechá na výdajnom mieste alebo nahlási, prečo doručenie zlyhalo. Kód Peeku neukazuje žiadne odovzdanie inému dopravcovi: sledovanie J&T sleduje balík až do doručenia. Vodič pri vašich dverách môže pracovať pre niektorého z franšízových partnerov J&T: web J&T uvádza, že po celom Nemecku hľadá partnerov, ktorých tímy doručujú balíky.

**Na rozvoze.** `Your package has been loaded and is on its way to you` znamená, že váš balík je na rozvoze. V týchto históriách sa objavuje ráno niekoľko hodín pred doručením v ten istý deň. Sledovanie J&T neudáva časové okno ani očakávaný deň doručenia, takže ich Peek tiež nevie zobraziť.

**Preferencie doručenia.** E-mail s oznámením o doručení vášho balíka obsahuje odkaz na [stránku preferencií doručenia](https://www.jtexpress.de/delivery-preference) J&T. Potvrďte svoje PSČ a potom si vyberte jednu z metód, ktoré J&T ponúka: prevzatie s podpisom vami, susedom (uvediete jeho meno a či býva vedľa, alebo na vašom poschodí) či na recepcii, alebo zanechanie bez podpisu pri vchodových dverách, v záhrade, v poštovej schránke či v garáži. J&T uvádza, že vodič sa riadi vašou voľbou, čím sa predchádza opakovaným doručeniam a chybným doručeniam, a že zadané údaje sa použijú iba pre toto doručenie. Ak vyberiete miesto bez podpisu, stránka upozorní, že riziko straty prechádza na vás, len čo je balík na mieste zanechaný. Ak stav balíka voľbu už neumožňuje, stránka to oznámi.

**Fotografia z doručenia.** Oznámenie o ochrane súkromia pre doklad o doručení J&T uvádza, že vodič balík odfotí pri odovzdaní vám alebo pri zanechaní na dohodnutom mieste, pričom zaberie len balík a potrebnú časť miesta; každý, kto sa v zábere ocitne náhodou, je automaticky rozmazaný. J&T fotografiu spravidla maže šesť mesiacov po doručení, môže si ju nechať do uzavretia reklamácie podanej v tomto období a môže ju ukázať odosielateľovi na vyriešenie reklamácie.

**Odmietnutý balík alebo nenájdená adresa.** Po `Delivery failed, customer refused to accept` kuriér v históriách známych kódu Peeku naložil balík na ďalší rozvoz na druhé ráno. Po `Delivery failed because the address could not be found` skontrolujte adresu v objednávke. Ak niečo chýba, napríklad číslo bytu alebo meno na zvončeku, ihneď to oznámte obchodu: objednal prepravu na adresu, ktorú ste mu dali. Aj FAQ J&T radí okamžite kontaktovať odosielateľa alebo nákupnú platformu: keď je balík už odoslaný, možnosť zmeny adresy závisí od toho, kde sa nachádza, a od pravidiel odosielateľa. Po neúspešnom doručení môže nasledovať `Returns have begun`. Pozrite si [ako zmeniť doručovaciu adresu](guide:change-delivery-address) a [zmeškané doručenie](guide:missed-delivery).

**Pokusy o doručenie a vyzdvihnutie.** Web J&T neuvádza počet pokusov o doručenie, dobu uloženia ani hodiny rozvozu a neuvádza žiadne výdajné miesta, boxy ani depá, kde by ste si mohli balík vyzdvihnúť. Jeden riadok J&T Express Germany, ktorý kód Peeku pozná, však uvádza, že balík bol doručený na výdajné miesto s podrobnosťami v e-maile od J&T. Spýtajte sa obchodu alebo si pozrite správy o doručení.

## Balík J&T Express mešká, chýba alebo sa vracia

Obchod si vybral J&T, takže pri online objednávke je obchod váš prvý kontakt. Podľa nemeckého práva, keď nakupujete od podnikateľa ako spotrebiteľ, riziko straty alebo poškodenia pri preprave nesie predávajúci, okrem prípadu, keď ste si dopravcu najali sami a predávajúci vám ho vopred nemenoval.

**Sledovanie sa nehýbe.** J&T nezverejňuje dodacie lehoty pre príjemcov. Balík so stavom „Received by carrier“ alebo „In transit“ bez nového riadku štyri dni dostane v Peeku upozornenie s dátumom posledného riadku („No tracking update since Mon 12 Oct“) a odkaz „Get help from J&T Express Germany“. Ak sa ani potom nič nepohne, spýtajte sa obchodu alebo zavolajte so svojím číslom na infolinku J&T. Viac v sprievodcovi [keď sa sledovanie neaktualizuje](guide:tracking-not-updating).

**Zatiaľ žiadne sledovanie.** Číslo, ktoré sledovanie J&T ešte nepozná, sa zobrazuje ako „Waiting for J&T Express Germany“. Obchody často vytvoria číslo skôr, než balík odovzdajú. Ak J&T číslo nepozná ani po dvoch dňoch a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz. Overte číslo u obchodu a spýtajte sa, či bol balík skutočne odoslaný.

**Doručené, ale balík neprišiel.** Prečítajte si riadok o doručení v Peeku: ak uvádza miesto, ako `Mailbox` alebo `Garage`, pozrite sa tam; ak uvádza `Left with neighbor`, spýtajte sa susedov alebo si suseda vyhľadajte na sledovaní J&T (pozri vyššie). Aj FAQ J&T žiada overiť, či balík neprevzal člen rodiny, sused alebo personál budovy. Stále chýba? Nahláste to na infolinke J&T a požiadajte obchod o vrátenie peňazí alebo nový balík s uvedením sledovacieho čísla. Pozrite si aj [doručené, ale nedorazilo](guide:delivered-not-received).

**Stratený, poškodený alebo vrátený balík.** Požiadajte obchod o vrátenie peňazí alebo náhradu s vaším sledovacím číslom. FAQ J&T neuvádza reklamačný formulár, lehotu ani odškodnenie pre príjemcov; lehoty určuje nemecký zákon. Podľa § 438 Obchodného zákonníka (HGB) nahláste viditeľné poškodenie najneskôr pri doručení (stačí to povedať vodičovi) a skryté poškodenie do siedmich dní od doručenia v textovej forme, napríklad e-mailom pre J&T; na dodržanie lehoty stačí včasné odoslanie. Ak sa s J&T nedohodnete pri stratenom alebo poškodenom balíku, môžete sa obrátiť na poštovú zmierovaciu komisiu úradu Bundesnetzagentur (Schlichtungsstelle Post), ktorá je bezplatná, vypočuje príjemcov aj odosielateľov a žiada podať žiadosť cez jej online formulár. Balíky z veľkých e-shopov však zvyčajne cestujú za osobitných podmienok, ktoré zmierovacie konanie vylučujú; vtedy sa stále môžete obrátiť na spotrebiteľskú službu úradu Bundesnetzagentur pre poštové veci (Verbraucherservice Post). Pozrite si [stratené balíky](guide:lost-parcel), [poškodené balíky](guide:damaged-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Zákaznícky servis a kontakt J&T Express Germany

Kanály J&T Express Germany podľa [jeho kontaktnej stránky](https://www.jtexpress.de/get-help) zo 14. novembra 2026:

- **Telefón:** +49 6931090650 (z Nemecka 069 31090650), pondelok až piatok 8:00 až 20:00, cez sviatky zatvorené.
- **E-mail:** de-jtservice@jtexpress.de.
- **Živý chat:** „Start Chat“ na anglickej kontaktnej a FAQ stránke k 3. novembru 2026 (14. novembra majú nemecké stránky „Chat starten“).
- **Fotografie z doručenia a osobné údaje:** de-dpo@jtexpress.de (z oznámenia o ochrane súkromia pre doklad o doručení).
- **Kancelária:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Právne oznámenie uvádza registrované sídlo Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Pri online objednávke začnite aj tak u obchodu: doručenie u J&T objednal on. Pri objednávke z trhoviska použite pomoc na stránke objednávky. Pri balíku, ktorý sa prestal hýbať, odkaz „Get help from J&T Express Germany“ v Peeku otvára kontaktnú stránku J&T.

## Sledovanie balíkov J&T Express Germany s Peekom

[Peek](/) hneď označí J&T Express Germany z čísla `JTDE` („Detected carrier“), napísaného s medzerami či bez nich, veľkými alebo malými písmenami, a pýta sa vlastného sledovania J&T iba s číslom: bez PSČ a bez účtu. Funguje aj odkaz www.jtexpress.de/tracking s `?q=` a číslom; ak obsahuje iný druh čísla, Peek ho prečíta tak, ako keby ste vložili samotné číslo. Ak to, čo máte, nie je číslo `JTDE`, vložte ho aj tak: Peek sleduje viac než 5 500 dopravcov. Vybrať J&T Express Germany cez „Change“ pre iný formát nepomôže: Peek oznámi, že „doesn’t issue numbers like this one“.

Peek zobrazuje stav, každý sken s jeho presným časom a čas doručenia. J&T dáva každý sken ako presný okamih, takže ho Peek zobrazuje v časovom pásme vášho zariadenia; na peektracker.com aj v aplikáciách pre iPhone a Android ho uvádza posledný riadok pod históriou („Times are in your time zone: …“). Skeny prichádzajú v angličtine J&T, aj keď ich na jtexpress.de čítate po nemecky. J&T neuvádza miesto, očakávaný deň doručenia ani hmotnosť, takže Peek neukazuje mapu. Pri veľmi dlhej histórii uchováva 100 najnovších skenov. Odkaz „Open the J&T Express Germany website“ na stránke balíka otvorí vaše číslo na sledovaní J&T.

Kým J&T balík nenaskenuje, Peek sa pýta ďalej a ukazuje „Waiting for J&T Express Germany“ (alebo ak J&T číslo nepozná ani po dvoch dňoch, žiadosť o jeho kontrolu). Pri J&T Express Germany sa Peek nepýta žiadnych sledovacích služieb: každý sken pochádza z vlastného sledovania J&T. Ak sledovanie J&T neskôr odpovie bez skenu pri balíku, ktorý už nejaké má, Peek ponechá už nájdené skeny a ak to trvá, napíše „The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking.“

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď J&T naskenuje balík na rozvoz, kým odpovedá vlastné sledovanie J&T; inak každú hodinu. Po dvoch dňoch bez nového skenu (po 12 hodinách, kým ukazuje „Received by carrier“) kontroluje každú hodinu a po siedmich dňoch bez noviniek v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na „Every scan“, „Important steps“ alebo „Delivery only“. Peek za vás nemôže kontaktovať J&T ani obchod, zmeniť adresu ani objednať nové doručenie.

## Otázky k sledovaniu J&T Express Germany

### Je J&T Express Germany spoľahlivý?

Áno. J&T Express Germany GmbH so sídlom vo Frankfurte nad Mohanom je nemecká spoločnosť balíkovej skupiny J&T Express, založenej v roku 2015 v Indonézii a kótovanej v Hongkongu. Nemecký poštový regulátor Bundesnetzagentur vedie túto GmbH vo svojom registri poskytovateľov poštových služieb od 1. septembra 2026. J&T hľadá po celom Nemecku franšízových partnerov na doručovanie a zvoz na poslednej míli. Každá veta v tabuľke stavov vyššie bola prečítaná na živých balíkoch J&T Express Germany.

### Ktorý sused má môj balík J&T?

Povie vám to sledovanie J&T: pod skenom o doručení kliknite na `Zustelldetails anzeigen` (po anglicky `Click to view delivery details`) a zadajte doručovacie PSČ, aby ste videli meno a číslo domu suseda. Peek ukazuje len `Left with neighbor`, bez mena a adresy.

### Má J&T Express v Nemecku výdajné miesta?

Nemecký web J&T žiadne neuvádza, ale jeden riadok J&T Express Germany, ktorý Peek pozná, hovorí, že balík bol doručený na výdajné miesto s podrobnosťami v e-maile od J&T. Na stránke preferencií doručenia si môžete vyžiadať doručenie vám, susedovi, na recepciu alebo na bezpečné miesto na vašej adrese.

### Prečo sa moje sledovacie číslo J&T nenašlo?

Skontrolujte, či začína písmenami `JTDE` a má za nimi 12 číslic: čísla z iných sietí J&T, napríklad `JTUK` v Spojenom kráľovstve, nie sú nemecké. Ak je číslo správne, J&T balík možno ešte nemá: jeho sledovanie odpovie `Keine Abfrageergebnisse` (`No tracking records yet`) a Peek ukáže „Waiting for J&T Express Germany“. Ak J&T číslo nepozná ani po dvoch dňoch a nič iné naň neodpovedalo, Peek vás požiada skontrolovať ho, vybrať iného dopravcu alebo balík zmazať. Ak J&T nemá záznam ani po niekoľkých dňoch, spýtajte sa obchodu.

### Ako kontaktujem J&T Express v Nemecku?

Zavolajte na +49 6931090650 (pondelok až piatok, 8:00 až 20:00), použite živý chat na jtexpress.de alebo napíšte na de-jtservice@jtexpress.de. Pri online objednávke sa najprv spýtajte obchodu, pretože doručenie objednal on.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – sledovanie, až 10 čísel, jazyky, opätovné načítanie skenov, hlásenie bez záznamov, údaje o susedovi za PSČ, päť pokusov
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – čísla JTDE a kde ich nájsť, doručené ale nedorazilo, nesprávna adresa, živý chat; bez dodacích lehôt, počtu pokusov a reklamačných pravidiel
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – odkaz v oznamovacom e-maile, kontrola PSČ, spôsoby s podpisom aj bez podpisu, riziko na zvolenom mieste, menej opakovaných a chybných doručení, údaje použité iba pre toto doručenie
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefón, prevádzková doba, chat, e-mail, adresa kancelárie
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt nad Mohanom
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – fotografie z doručenia, šesť mesiacov, reklamácie, kontakt na ochranu údajov
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franšízoví partneri po celom Nemecku na doručovanie a zvoz na poslednej míli
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – založené 2015 v Indonézii, kótovanie v Hongkongu
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – názvy, tvar JTDE, sledovacie odkazy, vety sledovania prečítané na živých balíkoch a ich fázy, rozvozy, spôsoby doručenia, čo sa vynecháva, stránka pomoci
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – anglické vety, presné časy skenov, žiadne miesto, očakávaný deň ani hmotnosť, mená a telefónne čísla vynechané, 100 najnovších skenov
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel iných sietí J&T, žiadne odovzdanie inému dopravcovi, žiadne dopyty na sledovacie služby
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – riziko predávajúceho pri preprave
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – nahlásenie poškodenia pri doručení, skryté poškodenie do siedmich dní, textová forma, včasné odoslanie stačí
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – register poskytovateľov poštových služieb: J&T Express Germany GmbH, zapísané 1. septembra 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – príjemcovia môžu žiadať, online formulár, bez poplatku, osobitné podmienky pre balíky z e-shopov, Verbraucherservice Post
:::
