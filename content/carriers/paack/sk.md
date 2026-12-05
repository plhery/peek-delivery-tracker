---
title: Paack sledovanie zásielky: číslo objednávky, PSČ a časy
description: Sledujte balík Paack podľa čísla objednávky a PSČ: časové okná doručenia, významy stavov, PaackGo Points, čísla Evri PK a spojenie so spoločnosťou Colis Privé.
slug: paack-sledovanie-zasielky
published: 2026-12-04
updated: 2026-12-04
---

Paack je dopravca poslednej míle pre internetové obchody. Spolu so spoločnosťou Colis Privé, ktorá od januára 2027 postupne preberá značku Paack, pôsobí v Španielsku, Portugalsku, Francúzsku, Belgicku a Luxembursku. Sledujte svoj balík a zistite očakávaný deň aj časové okno doručenia zadaním čísla objednávky (alebo čiarového kódu zo štítka) spolu s doručovacím PSČ na sledovacej stránke Paack, alebo vložte číslo do poľa vyššie a vyberte Paack.

## Sledovacie číslo Paack: kde ho nájsť

Sledovacia stránka Paack vyžaduje číslo objednávky, alebo číslo čiarového kódu na štítku balíka, spolu s doručovacím PSČ. Väčšina čísel Paack sú vlastné čísla objednávok obchodu alebo čiarové kódy štítkov, takže nemajú pevný tvar: pozrite sa do správ obchodu o objednávke a odoslaní alebo na štítok. Nemáte číslo? Opýtajte sa obchodu alebo si pozrite, [ako nájsť svoje sledovacie číslo](guide:find-tracking-number).

Bez pevného tvaru môže číslo objednávky pripomínať číslo iného dopravcu (vymyslené príklady):

| Číslo objednávky | Čomu sa podobá |
| --- | --- |
| `123456789AB` | Písmená a číslice: žiadny konkrétny dopravca. |
| `12345678` | 8 číslic: aj tvar Mondial Relay, [Colisweb](carrier:colisweb) a Heppner. |
| `123456789012` | 12 číslic: aj [FedEx](carrier:fedex), MRW, BRT a ďalší. |

Ak obchod tvrdí, že vašu objednávku doručuje Paack, číslo patrí Paacku bez ohľadu na jeho tvar.

Nesprávne číslo alebo PSČ zobrazí hlásenie `Order not found. Incorrect order number or postal code.`

## Čo znamenajú sledovacie stavy Paack

Stránka Paack zhŕňa cestu do štyroch krokov (údaje objednávky prijaté, v distribučnom centre Paack, v doručovaní, doručené) a história dopĺňa medzikroky. Peek zobrazuje každý krok vlastnými slovami:

| V Peeku | Čo to znamená pre vás |
| --- | --- |
| `Shipment information received` | Obchod odoslal Paacku údaje vašej objednávky. Paack balík ešte nemá. |
| `Shipment collected` | Prvý sken balíka v distribučnom centre Paacku. |
| `In transit` | Paack ho má; ešte nie je v rozvoze. |
| `Courier assigned` | Na doručenie bol pridelený kuriér. Objaví sa znova pred každým novým pokusom. |
| `Out for delivery` | U kuriéra, v zobrazenom časovom okne. |
| `Delivery attempt failed`, `Delivery issue` | Tentoraz nedoručené: kuriér nemohol doručiť, alebo bol váš PaackGo Point zatvorený, plný či balík odmietol. |
| `New delivery attempt scheduled` | Paack to skúsi znova v novom zobrazenom časovom okne. Ak ho Paack naplánuje presne v okamihu neúspešného pokusu, je súčasťou toho kroku a Peek ho nezobrazí osobitne. |
| `Ready for pickup` | Čaká v PaackGo Point; stránka Paack uvádza váš posledný deň na vyzdvihnutie. |
| `Delivered` | Doručené, alebo vyzdvihnuté v PaackGo Point. |
| `Returning to sender`, `Returned to sender` | Vracia sa do obchodu alebo tam už je: napríklad nevyzdvihnuté včas, odmietnuté alebo nezaplatené v PaackGo Point. |
| `Shipment exception` | Problém s balíkom, napríklad poškodenie alebo strata v PaackGo Point: kontaktujte obchod. |

## Časové okná doručenia Paack a PaackGo Points

**Časové okno.** Stránka Paack uvádza očakávaný deň a časové okno doručenia v miestnom čase doručovacej adresy. Po neúspešnom pokuse sa zobrazuje okno nového pokusu.

**PaackGo Points** sú výdajné miesta Paack. Keď je balík tam, stránka Paack zobrazí názov a adresu miesta, posledný deň na vyzdvihnutie, kód na vyzdvihnutie a QR kód. Ak si ho nevyzdvihnete včas, vráti sa do obchodu.

## Balík Paack mešká, nebol doručený alebo je poškodený

Nakupovali ste v obchode, nie u Paacku, takže vrátenie peňazí, vrátenie tovaru aj zrušenie idú cez obchod:

- **Mešká alebo stojí na mieste:** pozrite si, [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating), potom sa opýtajte obchodu.
- **Vrátené do obchodu alebo žiadne sledovacie číslo:** opýtajte sa obchodu.
- **Stratený alebo poškodený:** kontaktujte obchod.
- **Doručené, ale balík tu nie je:** opýtajte sa domácnosti a susedov, potom obchodu. Viac v sprievodcovi [doručené, ale nedostané](guide:delivered-not-received).

## Sledovanie balíka Paack s Peekom

[Peek](/) označí Paack okamžite pri `PK` a 18 čísliciach — ide o číslo na balíkoch, ktoré Paack doručuje pre Evri International — a sleduje ich bez PSČ. Okamžite označí Paack aj pri čísle štítka s `5340` a ďalšími 14 číslicami alebo s `94501369` a ďalšími 15 číslicami, ktoré sa na balíkoch Paack vyskytuje. Pri čísle balíka SHEIN — `C` alebo `E`, šesťmiestny dátum (rok, mesiac, deň) a ďalších 8 číslic — zobrazí "Change" dopravcu Paack pod "Fits this number". Ostatné čísla Paack nemajú vlastný tvar a Peek sa nemôže Paacku spýtať, či niektoré pozná. Akékoľvek iné číslo s písmenami zvyčajne nedostane dopravcu ("Peek looks it up when you track"); číslo tvorené iba číslicami môže byť ponúknuté inému dopravcovi s týmto tvarom. Ťuknite na "Change" a vyberte Paack, alebo vložte odkaz na sledovaciu stránku Paack s `tracking_number=` z mydeliveries.paack.app alebo paack.co/shipments/tracking.

Potom vyplňte "Delivery postcode". Pole je označené ako voliteľné, lebo číslo `PK` žiadne nepotrebuje, no ostatné objednávky Paack zobrazí len s ním a PSČ v odkaze sa nepoužije. Číslo `PK` bez PSČ sa sleduje cez Evri International; s PSČ sa Peek najskôr opýta vlastnej stránky Paack a prejde na Evri International, ak Paack dvojicu nenájde alebo neodpovie. Ak ste už PSČ zadali skôr, Peek ho ponúkne pod poľom ("Use …") pri pridaní balíka aj v "Change carrier". Paack odpovedá iba vtedy, keď obe hodnoty sedia, takže chybná dvojica vyzerá ako neznáme číslo. PSČ sa posiela Paacku a v prípade potreby sledovacím službám. Peek prepíše číslo na veľké písmená a odstráni medzery, bodky a pomlčky: ak sa nič neobjaví, vyskúšajte aj stránku Paack s číslom presne tak, ako je napísané.

Vidíte stav, históriu aj očakávaný deň a časové okno podľa miestneho času doručovacej adresy (čas Kanárskych ostrovov pre PSČ začínajúce 35 alebo 38). Časy v histórii sa zobrazujú vo vašom časovom pásme: na peektracker.com aj v aplikáciách pre iPhone a Android toto pásmo uvádza riadok pod históriou ("Times are in your time zone: …"). Pri PaackGo Point by mal Peek zobraziť jeho názov a adresu (zatiaľ nevidené na skutočnom balíku), nikdy však kód na vyzdvihnutie, QR kód ani lehotu: kvôli nim otvorte stránku Paack. Kroky sa zobrazujú vlastnými slovami Peeku; vyzdvihnutie v PaackGo Point sa zobrazí ako "Delivered". Paack neuvádza miesto svojich skenov a nemenuje žiadneho iného dopravcu, takže Peek žiadneho ďalšieho nesleduje. Pri čísle `PK` však história pochádza zo sledovania Evri International, s jeho znením a miestami. Názov obchodu sa vynecháva a vaša adresa sa nezobrazuje; vaše meno sa zobrazí pod "Recipient" na stránke vášho balíka, nikdy na zdieľanom odkaze. Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, kontroly prebiehajú až každých 10 minút, alebo každé 2 minúty v deň, keď Paack naskenuje balík do rozvozu, od 6:00 miestneho času alebo, ak Paack uvádza časové okno, od pol hodiny pred jeho otvorením, kým odpovedá vlastné sledovanie Paacku alebo Evri (iba cez sledovacie služby každú hodinu, každé 3 hodiny po pokojnom dni a až každých 15 minút v ten deň); inak každú hodinu. Peek vás môže upozorňovať na každý sken, dôležité kroky alebo iba v deň doručenia. Po dvoch dňoch bez noviniek (12 hodín, kým balík stále ukazuje "Label created" alebo "Received by carrier") Peek kontroluje každú hodinu a každých 6 hodín po siedmich dňoch bez noviniek pri stave "Label created". Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze.

## Otázky o sledovaní Paack

### Ako skontrolujem svoje časové okno doručenia Paack?

Zadajte číslo objednávky a doručovacie PSČ na sledovacej stránke Paack (alebo pridajte obe v Peeku): Paack zobrazí očakávaný deň doručenia a miestne časové okno a aktualizuje ho pri naplánovaní nového pokusu.

### Prečo Paack žiada moje PSČ a prečo zobrazuje "Order not found"?

Paack vníma číslo objednávky a doručovacie PSČ ako dvojicu — ak je ktorékoľvek nesprávne alebo patrí k inej adrese, Paack vráti `Order not found`. Bez PSČ možno v Peeku sledovať len čísla `PK` + 18 číslic (od Evri International).

### Čo znamená, keď Paack preplánuje doručenie?

Po neúspešnom pokuse o doručenie domov (`Delivery attempt failed`) alebo pri zatvorenom či plnom PaackGo Point (`Delivery issue`) Paack naplánuje ďalší pokus o doručenie a aktualizuje očakávané časové okno na svojej sledovacej stránke.

### Ako funguje vyzdvihnutie v PaackGo Point?

Keď balík dosiahne stav `Ready for pickup`, sledovacia stránka Paack zobrazí názov a adresu PaackGo Point, váš posledný deň na vyzdvihnutie, kód na vyzdvihnutie a QR kód. Balíky ponechané po lehote sa vracajú do obchodu.

### Čo je Paack a ako súvisí s Colis Privé?

Paack je e-commerce dopravca poslednej míle, ktorý sa v lete 2026 spojil so spoločnosťou Colis Privé, aby pôsobil pod jednotnou značkou Paack zavádzanou postupne od januára 2027 vo Francúzsku, Belgicku, Luxembursku, Španielsku a Portugalsku. Dovtedy podľa Colis Privé doručovanie aj sledovanie pokračujú ako zvyčajne: sledujte svoj balík u dopravcu, ktorého uvádza váš obchod.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. októbra 2026: spolu od leta 2026, jedna značka od januára 2027, päť krajín, doručovanie a sledovanie ako zvyčajne
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – číslo objednávky alebo čiarový kód štítka s PSČ, hlásenie nenájdené, tvary čísel, kroky a formulácie, ktoré Peek ukladá, časové okno doručenia, PaackGo Points
:::
