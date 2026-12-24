---
title: Sledovanie J&T Express Australia: čísla JTAU a stavy
description: Sledujte balík J&T Express Australia: ako vyzerá číslo JTAU, čo znamenajú jednotlivé stavy a čo robiť pri meškaní, strate či nedoručení.
slug: jt-express-australia-sledovanie-zasielky
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) je austrálska vetva skupiny J&T Express, balíkového dopravcu známeho v juhovýchodnej Ázii a Číne. V Austrálii doručuje balíky pre e-commerce platformy, značky a obchodníkov vrátane objednávok zo zahraničia po preclení. Ak obchod poslal vašu objednávku cez J&T, sledovacie číslo sa začína znakmi `JTAU`: vložte ho do poľa vyššie alebo si ho overte vo [vlastnom sledovaní J&T](https://www.jtexpress.au/tracking). Číslo má obchod, ktorý objednávku odoslal, v e-maile o odoslaní alebo na stránke objednávky.

## Sledovacie číslo J&T Express Australia: ako vyzerá

J&T ho nazýva tracking number alebo waybill number. Austrálske číslo nákladného listu J&T tvorí `JTAU` a 12 číslic, spolu 16 znakov, a Peek preň nepozná žiadny iný tvar. S vymyslenými číslicami:

| Číslo (vymyslené) | Čo to je |
| --- | --- |
| `JTAU482910573649` | `JTAU` a 12 číslic: balík J&T Express Australia. Peek hneď rozpozná J&T Express Australia. |
| `JTAU48291057364` | O jednu číslicu kratšie. Nezodpovedá tvaru J&T Express Australia a Peek nerozpozná žiadneho dopravcu: skontrolujte, či nechýba číslica. Ak naň žiadny dopravca neodpovie, peektracker.com zobrazí "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` a 12 číslic: [J&T Express UK](carrier:j-and-t-uk), nie austrálska sieť. |
| `JTDE482910573649` | `JTDE` a 12 číslic: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` a 12 číslic: [J&T Express Middle East](carrier:j-and-t-middle-east) v Saudskej Arábii, SAE a Kuvajte. |
| `JT4829105736491` | `JT` a 13 číslic: siete J&T v juhovýchodnej Ázii a v Číne ([J&T Express China](carrier:j-and-t-cn)). |

Siete J&T v iných krajinách majú vlastné sledovanie a vlastné čísla: iba `JTAU` patrí austrálskej sieti. Na medzerách, pomlčkách ani malých písmenách v Peeku nezáleží: `jtau 4829 1057 3649` funguje rovnako ako prvý riadok. Katalóg Peeku pozná dopravcu aj ako J&T Express (AU), J&T Express AU, J&T Australia a JT Express Australia.

**Kde ho nájsť.** V e-maile o odoslaní z obchodu, na stránke objednávky v obchode či na trhovisku alebo v správe o doručení. J&T získava vaše meno, adresu a kontaktné údaje od odosielateľa alebo z trhoviska, kde ste nakúpili, takže ak číslo neviete nájsť, opýtajte sa obchodu alebo si pozrite, [ako nájsť sledovacie číslo](guide:find-tracking-number).

**Vyhľadávanie.** Sledovanie J&T uvádza `No tracking records yet` pri čísle, ktoré nepozná. Ak Peek stále zobrazuje "Waiting for J&T Express Australia", skontrolujte všetkých 16 znakov podľa e-mailu z obchodu a potom sa opýtajte obchodu.

## Vysvetlenie stavov sledovania J&T Express Australia

Sledovanie J&T pri každom skene udáva čas a jednu vetu bez depa či mesta. Peek si pýta vety v angličtine. Toto sú riadky, ktoré kód Peeku videl na reálnych balíkoch J&T Express Australia, v poradí, v akom nimi balík prechádza:

| Stav J&T | Čo to pre vás znamená | Peek zobrazí |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Balík zo zahraničia prešiel colnicou a J&T ho prevzalo od colného deklaranta. Prvý sken J&T pri dovezenom balíku. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T balík prevzalo a pripravuje ho na prepravu. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Dorazil do strediska J&T a čaká na ďalší úsek prepravy. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Odišiel zo strediska J&T k ďalšej zastávke. | "In transit" |
| `Your parcel is out for delivery.` | Je na ceste k vám na doručenie. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kuriér našiel budovu zatvorenú a J&T to skúsi znova. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Doručenie zlyhalo, pretože adresa vyzerá nesprávne, a J&T žiada o jej opravu. | "Delivery attempted" |
| `Your parcel has been delivered.` | Doručené. | "Delivered" |

`The parcel has been picked up from customs clearance.` znie ako zadržanie na colnici, ale znamená opak: colné konanie sa skončilo a balík má J&T. Viac o zásielkach zo zahraničia v sprievodcovi [colné konanie](guide:customs).

Veta mimo tejto tabuľky sa riadi pravidlami Peeku platnými pre každého dopravcu; ak ju Peek nerozpozná, zobrazí ju tak, ako ju napísalo J&T, a zaradí ju ako "In transit", pokiaľ už balík nie je v rozvoze alebo ďalej – vtedy zostane pôvodný stav.

V sledovaní J&T sa niektoré vety končia číslom zákazníckej podpory J&T alebo výzvou na zavolanie. Peek túto časť vynecháva. Odstraňuje aj text v hranatých zátvorkách, telefónne čísla a mená kuriérov, vodičov a odosielateľov. Ten, kto balík pridal, vidí, kto ho podpísal, prevzal alebo vyzdvihol; zdieľaný odkaz ukazuje doručenie ako "Delivered" bez mena. Keďže skeny neuvádzajú miesto, sledovanie J&T ani Peek vám nevedia povedať, v ktorom štáte ani depe sa balík nachádza.

## Doručenie a potvrdenie o doručení u J&T Express Australia

J&T v celej Austrálii získava doručovacích partnerov, teda firmy zabezpečujúce doručenie na poslednej míli a zvoz. Na reálnych balíkoch v kóde Peeku vezme balík do rozvozu kuriér J&T a potom ho buď doručí, alebo nahlási príčinu neúspešného doručenia. Kód Peeku neukazuje odovzdanie inému dopravcovi: sledovanie J&T sleduje balík až k vašim dverám.

**Balíky zo zahraničných liniek.** Zahraničné prepravné linky môžu balíky v Austrálii odovzdávať J&T. Čínska logistická spoločnosť [Yanwen](carrier:yanwen) odovzdáva balíky v dávkach v prístave príchodu a vlastné sledovanie Yanwen potom prenáša vety J&T, niektoré s číslom zákazníckej podpory J&T na konci. Ak vaša objednávka prišla s číslom Yanwen, sledujte ho ďalej: Peek zobrazí skeny J&T v jeho histórii bez toho telefónneho čísla a vyzdvihnutie J&T označí ako "In transit", keďže Yanwen mal balík už dávno predtým.

**V rozvoze.** `Your parcel is out for delivery.` znamená, že balík je na doručovacej trase. Sledovanie J&T neuvádza časové okno ani očakávaný deň doručenia, takže ich nemôže zobraziť ani Peek.

**Zatvorená budova.** `The building was closed when we arrived. We'll try again.` znamená, že J&T balík prinesie inokedy. Na reálnom balíku, kde to kód Peeku zachytil, prišiel tento sken hneď po výjazde do rozvozu a balík potom znova odišiel z triediaceho centra. Ak býva budova cez deň často zatvorená, opýtajte sa obchodu, či môžete použiť inú doručovaciu adresu.

**Problém s adresou.** Po hlásení `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` skontrolujte adresu v objednávke. Ak niečo chýba, napríklad číslo bytu alebo PSČ, hneď to oznámte obchodu: ten prepravu objednal s adresou, ktorú ste mu dali. Pozrite si [ako zmeniť doručovaciu adresu](guide:change-delivery-address) a [zmeškané doručenie](guide:missed-delivery).

**Pokusy, bezpečné miesta a výdajné miesta.** J&T na svojom webe neuvádza, koľkokrát doručenie skúša, či necháva balíky na bezpečnom mieste ani ako dlho drží nedoručený balík. Žiadny z riadkov J&T Express Australia známych kódu Peeku neposiela balík na výdajné miesto ani do boxu. Opýtajte sa obchodu alebo si pozrite správy o doručení.

**Potvrdenie o doručení.** Zásady ochrany osobných údajov J&T opisujú, čo sa deje pri vašich dverách:

- Vodič zaznamená každé doručenie alebo pokus o doručenie v aplikácii J&T. Záznam môže obsahovať fotografie balíka na mieste zanechania, dátum a čas, polohu zariadenia vodiča, podpis tam, kde je potrebný, a poznámky k doručeniu.
- J&T vedie vodičov k tomu, aby balík odfotili na mieste, kde ho nechali, a pokiaľ možno mimo záberu udržali ľudí, evidenčné čísla vozidiel a interiéry domov.
- Potvrdenie o doručení dostanete ako odkaz v SMS alebo v inom elektronickom oznámení. Odkaz môže otvoriť každý, kto ho má, a neuvádza meno vodiča.
- Ak si neželáte fotenie, J&T uvádza, aby ste odovzdali pokyny k doručeniu cez jeho kontakt pre ochranu údajov na adrese dataprotection@jtexpress.au.

## Balík J&T sa nehýbe, stratil sa alebo je doručený, ale nedostaný

J&T vybral obchod, takže pri online objednávke je vaším prvým kontaktom obchod.

**Žiadne nové skeny.** Balík v stave "Received by carrier" alebo "In transit", ktorý štyri dni nemá nový riadok, dostane v Peeku označenie s dátumom posledného riadku ("No tracking update since Mon 12 Oct") a odkaz "Get help from J&T Express Australia". Ak sa ani potom nič nehýbe, obráťte sa so sledovacím číslom na obchod alebo zákaznícku podporu J&T (nižšie). Viac v sprievodcovi [sledovanie sa neaktualizuje](guide:tracking-not-updating).

**Zatiaľ bez sledovania.** Číslo, ktoré sledovanie J&T ešte nepozná, sa zobrazuje ako "Waiting for J&T Express Australia". Obchody číslo často vytvoria skôr, než balík odovzdajú. Ak J&T číslo nepozná ani o dva dni a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz. Overte číslo u obchodu a opýtajte sa, či bol balík naozaj odoslaný.

**Doručené, ale balík tu nie je.** Otvorte odkaz na potvrdenie o doručení v SMS od J&T a pozrite miesto na fotografii, potom okolie dverí, opýtajte sa členov domácnosti a susedov. Stále chýba? Napíšte so sledovacím číslom obchodu aj J&T: zásady ochrany údajov J&T uvádzajú, že tieto záznamy používa na prešetrenie stratených, poškodených a nesprávne doručených balíkov. Požiadajte obchod o vrátenie peňazí alebo nový balík. Pozrite aj [doručené, ale nedostané](guide:delivered-not-received).

**Stratený alebo poškodený.** Web J&T nestanovuje žiadny reklamačný postup pre príjemcov. Potvrdenie o doručení dostáva aj obchod alebo trhovisko, preto ho so sledovacím číslom požiadajte o vrátenie peňazí alebo náhradu. Pozrite [stratené balíky](guide:lost-parcel) a [poškodené balíky](guide:damaged-parcel).

## Zákaznícka podpora a kontakt J&T Express Australia

Podľa [kontaktnej stránky J&T](https://www.jtexpress.au/contact):

- **Telefón:** 13 18 18, prevádzkový čas 08:00 až 20:00. Stránka neuvádza dni.
- **E-mail:** service@jtexpress.au.

Ďalšia adresa na stránke je pre firmy (business@jtexpress.au). Zásady ochrany údajov J&T uvádzajú, že jeho call centrum a poskytovatelia zákazníckej podpory sú v Malajzii a na Filipínach.

Pri online objednávke informujte aj obchod: ten doručenie u J&T objednal. Pri objednávke z trhoviska použite pomoc na stránke objednávky. Pri balíku, ktorý sa prestal hýbať, otvorí odkaz "Get help from J&T Express Australia" v Peeku kontaktnú stránku J&T.

J&T vám môže po doručení poslať SMS s odkazom na potvrdenie o doručení, takže správa o balíku J&T nemusí byť falošná. Ak však žiada platbu alebo vaše údaje, skontrolujte ju podľa sprievodcu [podvodné SMS o doručení](guide:delivery-scam-texts), než na čokoľvek ťuknete.

## Sledovanie balíkov J&T Express Australia v Peeku

[Peek](/) hneď určí J&T Express Australia z čísla `JTAU` ("Detected carrier"), či ho zadáte s medzerami alebo bez nich, veľkými alebo malými písmenami, a opýta sa vlastného sledovania J&T iba s číslom: bez PSČ a bez účtu. Funguje aj odkaz www.jtexpress.au/tracking s `?q=` a číslom; pri inom type čísla v ňom Peek prečíta toto číslo tak, akoby ste ho vložili samostatne. Ak to, čo máte, nie je číslo `JTAU`, vložte ho aj tak: Peek sleduje viac ako 5 500 dopravcov. Číslo `JT` s 13 číslicami patrí sieťam J&T v juhovýchodnej Ázii a Číne: Peek sa opýta J&T Express China a sledovacích služieb ("Checking tracking services…"). Výber J&T Express Australia cez "Change" pri inom tvare nepomôže: Peek oznámi, že "doesn’t issue numbers like this one".

Peek zobrazuje stav, každý sken s presným časom a čas doručenia. J&T dáva každému skenu presný okamih, takže ho Peek zobrazuje v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android sa história končí textom "Times are in your time zone:" a jeho názvom. Skeny chodia v angličtine J&T. J&T neposkytuje miesto, očakávaný deň doručenia ani hmotnosť, takže Peek nezobrazuje mapu. Peek nezobrazuje ani potvrdenie o doručení od J&T: fotografiu nájdete cez odkaz v SMS od J&T. Sledovanie J&T môže zobrazovať aj kontakty pobočky; Peek ich vynecháva. Pri veľmi dlhej histórii uchováva najnovších 100 skenov. Odkaz "Open the J&T Express Australia website" na stránke balíka otvorí vaše číslo v sledovaní J&T.

Kým J&T balík nenaskenuje, Peek sa naďalej pýta a zobrazuje "Waiting for J&T Express Australia" (alebo o dva dni výzvu na kontrolu, ak J&T číslo stále nepozná). Keď je sledovanie J&T nedostupné alebo číslo nepozná, Peek sa opýta sledovacích služieb a ukáže ich históriu ich vlastnými slovami.

Keď je balík otvorený alebo v deň doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút a každé 2 minúty od 6:00 miestneho času v deň, keď ho J&T naskenuje do rozvozu, kým J&T odpovedá (iba cez sledovacie služby každú hodinu, po tichom dni každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Po dvoch tichých dňoch (12 hodinách v stave "Received by carrier") každú hodinu a každých 6 hodín po siedmich dňoch v stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Upozornenia: "Every scan", "Important steps" alebo "Delivery only". Peek nemôže kontaktovať J&T ani obchod, zmeniť adresu ani preobjednať doručenie.

## Otázky o sledovaní J&T Express Australia

### Je J&T Express Australia dôveryhodný dopravca?

Áno. Australian Business Register uvádza J&T EXPRESS AUSTRALIA PTY LTD ako austrálsku súkromnú spoločnosť s aktívnym ABN (18 698 743 609) od 4. júna 2026 a hlavným miestom podnikania v Novom Južnom Walese; jej zásady ochrany údajov uvádzajú registrované sídlo vo Villawoode v NSW. Patrí do balíkovej skupiny J&T Express kótovanej v Hongkongu (01519.HK), ktorá začala v Indonézii v roku 2015. Jej sledovacie čísla sa začínajú na `JTAU` a každá veta v tabuľke stavov vyššie bola prečítaná na reálnych balíkoch J&T Express Australia.

### Čo znamená "picked up from customs clearance" v sledovaní J&T?

Colné konanie sa skončilo. Balík prišiel zo zahraničia, prešiel colnicou a J&T ho prevzalo od colného deklaranta na doručenie. Je to prvý sken J&T pri dovezenom balíku a Peek ho zobrazuje ako "Received by carrier", nie ako zadržanie na colnici.

### Prečo sa moje sledovacie číslo J&T nenašlo?

Skontrolujte, či sa začína znakmi `JTAU` a má za nimi 12 číslic: čísla iných sietí J&T, ako napríklad `JTUK` v Spojenom kráľovstve, nie sú austrálske. Ak je číslo správne, J&T balík možno ešte nemá: jeho sledovanie hlási `No tracking records yet` a Peek zobrazuje "Waiting for J&T Express Australia". Ak J&T číslo nepozná ani o dva dni a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa balík zo zahraničia môže objaviť až po niekoľkých dňoch. Ak J&T nemá záznam ani po niekoľkých dňoch, opýtajte sa obchodu.

### Ako kontaktovať J&T Express Australia?

Zavolajte na 13 18 18 (prevádzkový čas 08:00 až 20:00) alebo napíšte na service@jtexpress.au podľa kontaktnej stránky. Pri online objednávke informujte aj obchod: ten doručenie objednal.

### Fotí J&T Express Australia balík pri doručení?

Áno. Zásady ochrany údajov uvádzajú, že vodiči fotia balík aj miesto, kde ho nechali, a potvrdenie o doručení dostanete ako odkaz v SMS alebo inom elektronickom oznámení.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – sledovanie, tracking alebo waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefón 13 18 18, prevádzkový čas, servisný a firemný e-mail; e-commerce platformy, značky a obchodníci
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – doručovací partneri po celej Austrálii na doručenie na poslednej míli a zvoz
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – skupina J&T Express, 01519.HK, založené v Indonézii v roku 2015, juhovýchodná Ázia a Čína
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – názov spoločnosti a registrované sídlo; údaje príjemcu od odosielateľov a trhovísk; potvrdenie o doručení, fotografie a SMS odkaz; pokyny proti foteniu a kontakt na ochranu údajov; prešetrovania; potvrdenie o doručení odosielateľom; poskytovatelia podpory v Malajzii a na Filipínach
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – názvy, tvar JTAU, sledovacie odkazy, vety zo sledovania prečítané na reálnych balíkoch a ich fázy, prevzatie po colnici, neúspešné doručenia, anglické vety, presné časy skenov, bez miesta, očakávaného dňa, hmotnosti či potvrdenia o doručení, vynechané riadky podpory, text v hranatých zátvorkách, mená za rolou a telefónne čísla, ponechaný podpisujúci, kontakty pobočky, najnovších 100 skenov, stránka pomoci
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary ďalších sietí J&T, bez odovzdania inému dopravcovi, sledovacie služby ako záloha, dávkové odovzdanie od Yanwen k J&T a prenášané skeny J&T
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktívne ABN od 4. júna 2026, austrálska súkromná spoločnosť, hlavné miesto podnikania v NSW
:::
