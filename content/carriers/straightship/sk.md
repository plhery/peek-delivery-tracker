---
title: Sledovanie Straightship: čísla STRTD, stavy a doručenie
description: Sledujte balík Straightship v Kanade (STRTD, STRCA, STSH): čo znamenajú ReadyForShipping a „delivered before 9:00pm“, clo a podpora.
slug: straightship-sledovanie-zasielok
published: 2026-10-23
updated: 2026-11-27
---

Sledujte balík Straightship v Kanade vložením svojho sledovacieho čísla `STRTD`, `STRCA` alebo `STSH` do poľa vyššie alebo na [straightship.com](https://www.straightship.com/new/). Spoločnosť sídli v Burnaby v Britskej Kolumbii, spolupracuje okrem iného so SHEIN a doručuje vlastnými vodičmi (uvádza, že jej viac ako 85 doručovacích centier pokrýva 95% obyvateľov Kanady); ignorujte meškajúci súhrn `ReadyForShipping` a sledujte najnovší riadok histórie (všetky časové značky sú v UTC), alebo sa po neúspešnom pokuse ozvite na +1 (800) 452-3304 / SS@straightship.com.

## Sledovacie číslo Straightship: ako vyzerá

Straightship nezverejňuje žiadny formát čísel. Čísla, ktoré Peek pozná, vyzerajú takto (s vymyslenými číslicami):

| Číslo | Čo to je |
| --- | --- |
| `STRTD482910573` | STRTD a 9 číslic. |
| `STRTD4829105736491827` | STRTD a 16 číslic (vyskytuje sa aj 17). |
| `STRCA4829105736498` | STRCA a 13 číslic. |
| `STSHYW48291057364` | STSH, dve písmená a 11 číslic. |

Na malých písmenách a medzerách v Peeku nezáleží. Sledovanie Straightship na číslo, ktoré neeviduje, odpovie `No results found!`: skontrolujte číslo podľa e-mailu z obchodu. Neviete číslo vôbec nájsť? Pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number), a pri objednávke zo SHEIN [sledovanie objednávok SHEIN](guide:shein-orders).

## Vysvetlenie stavov sledovania Straightship

Sledovanie Straightship je v angličtine. Nad históriou s časom, stavom a mestom každého skenu zobrazuje súhrn s poľom „Package Status“. Riadky, ktoré ľudia vídavajú, približne v poradí, v akom nimi balík prechádza:

| Straightship uvádza | Čo to znamená pre vás |
| --- | --- |
| `Package information is created in the system` | Obchod vytvoril štítok. Straightship balík ešte nemá: stále je u predajcu alebo na ceste z Ázie. |
| `Package Received with Origin Scan warehouse` | Prvý sken Straightship v Kanade s mestom a provinciou. |
| `Package is received at a Straightship station` | Dorazilo do jedného z diep Straightship. Staršie stránky uvádzajú `Arrived at Facility`. |
| `Package arrived at transit station` | V tranzitnom depe na ceste do vášho miestneho depa. |
| `Package is in transit to a Straightship station` | Na ceste medzi depami, pred tým, ktoré zásielku doručí. |
| `Loading` | Nakladá sa v depe pred rozvozovou trasou. Môže sa objaviť dvakrát s odstupom niekoľkých sekúnd. |
| `Package will be delivered before 9:00pm` | Dnes na doručení. V ten istý deň nasleduje doručenie alebo pokus o doručenie. |
| `Attempted Delivery` | Vodič sa pokúsil doručiť, ale nemohol. |
| `Shipment delayed` | Meškanie. Straightship vo sledovaní neuvádza dôvod. |
| `Delivered` | Doručené, s mestom a provinciou. |
| `Package is being returned to shipper` | Na ceste späť k predajcovi. |

Dva riadky o pokuse o doručenie vám povedia, čo robiť. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` znamená, že na adrese bolo zatvorené; ten istý riadok s `unable to leave package at safe location` namiesto `consignee closed` znamená, že vodič nenašiel bezpečné miesto, kde balík nechať. Oba vás žiadajú poslať e-mail Straightship a dohodnúť ďalšie doručenie.

Tri veci ľudí mätú:

- **Súhrn sa oneskoruje.** Pole „Package Status“ môže zostávať na `ReadyForShipping` (alebo `Ready For Shipping`), kým sa balík presúva medzi depami. Čítajte históriu: rozhoduje jej najnovší riadok. Neskoršie hodnoty sú `Shipped`, `Delivered` a `ReturnedToSender`.
- **„In progress“ neznamená na doručení.** `Delivery is in progress` a `Your order is in Progress` sa objavujú po doručení, ktoré neprebehlo, niekedy o niekoľko dní neskôr a pred vrátením. Ak ich uvidíte, napíšte Straightship e-mail.
- **Časy sú v UTC.** Sledovanie pod históriou uvádza, že všetky časy sú v Coordinated Universal Time. Večerný sken v Kanade preto ukazuje dátum nasledujúceho dňa.

Balík vracajúci sa odosielateľovi môže byť ešte naskenovaný v depe a znova vyslaný na doručenie: `Package is being returned to shipper` nie je vždy posledný riadok.

## Doručovanie Straightship v Kanade: kto balík prinesie

Sledovanie Straightship je určené pre Kanadu: jeho nadpis znie „Canada B2C Shipment Tracking“. Straightship uvádza, že jeho vlastná doručovacia sieť pokrýva 95% obyvateľov Kanady s viac ako 85 doručovacími centrami, a riadok o rozvoze sľubuje doručenie pred 21:00. Doručuje aj pre [JS Express](carrier:js-express), čínsku logistickú spoločnosť: sledovanie JS Express zobrazuje skeny Straightship v Kanade, a keď záznam JS Express obsahuje číslo `STRTD` alebo `STRCA`, pýta sa Peek aj Straightship.

Pre balíky, ktoré dováža do Kanady z USA, ponúka Straightship rôzne možnosti dopravcov poslednej míle: vlastnú sieť, [Canada Post](carrier:canada-post) alebo [UPS](carrier:ups), a navyše [Purolator](carrier:purolator) na svojej anglickej stránke, ale FedEx na čínskej. Ktorý z nich to bude, závisí od zásielky. Straightship uvádza, že táto služba doručuje za 6 až 10 dní a preclieva do 24 hodín. Jeho sledovanie zobrazuje iba vlastné depá Straightship a neuvádza žiadneho iného dopravcu ani druhé číslo.

Straightship nezverejňuje pravidlá o tom, koľko pokusov robí, či necháva oznámenie alebo ako dlho drží nedoručený balík v depe. Uvádza však toto:

- **Po neúspešnom pokuse** napíšte na SS@straightship.com, ako žiada riadok sledovania, a uveďte sledovacie číslo.
- **Na zmenu adresy alebo telefónneho čísla** použite kontaktný formulár a vyberte „Address and/or contact details update“.
- **Potvrdenie o doručení**: sledovanie ukazuje najnovší stav a fotografiu z doručenia, ak je dostupná („and POD image (Where available)“).

## Clo pri balíku Straightship z Ázie

Straightship preclieva zásielky pre firmy, pre ktoré prepravuje, a jeho čínska stránka služieb uvádza, že môže v Kanade vyberať dane (`DDU`). Ak vás niekto požiada o platbu za balík Straightship, najprv si to overte u predajcu. SHEIN uvádza, že všetky jeho objednávky do Kanady sú doručované so zaplateným clom, bez colných poplatkov pre vás. Iné sledovacie služby môžu pred prvým skenom v Kanade zobrazovať `Customs Released`; vlastné sledovanie Straightship nie. Pred týmto prvým skenom sa v histórii môže zobraziť aj `Customs Held For Examination`, kým colnica balík kontroluje, alebo `Customs Rejected`, čo nie je vždy koniec: pri jednom balíku, ktorý Peek sledoval, ho colnica skontrolovala a o dva dni neskôr uvoľnila. Peek zobrazuje oba riadky ako „At customs“; ak niektorý zostáva celé dni, opýtajte sa predajcu.

Výška platieb závisí od hodnoty a pôvodu tovaru. Kuriérom sa neplatí nič do 20 CAD z Číny alebo akejkoľvek krajiny okrem USA a Mexika a nad túto sumu clo a dane. Z USA alebo Mexika sa neplatí nič do 40 CAD, len dane do 150 CAD a nad túto hranicu clo a dane.

Pri balíku prepravovanom kuriérom umožňuje Canada Border Services Agency (CBSA) kuriérovi zúčtovať clo a dane vo vašom mene. CBSA uvádza, že sa s vami kuriér spojí ohľadom úhrady cla a daní pred doručením a balík podrží, kým nezaplatíte, a že poplatky kuriéra za preclenie sú oddelené od cla a daní a mimo kontroly CBSA. CBSA vás nikdy nekontaktuje telefonicky, SMS ani e-mailom so žiadosťou o vaše číslo Social Insurance Number alebo číslo karty: takáto správa je podvod. Čo môžete dlhovať, výnimky a vrátenia nájdete v sprievodcovi [balíky zadržané na colnici](guide:customs).

## Balík Straightship neprišiel, stratil sa alebo sa vrátil

**Kto koná.** Zákazníkmi Straightship sú predajcovia a platformy, ktoré s ním posielajú, a nezverejňuje žiadnu reklamačnú cestu pre príjemcov. Pre vrátenie peňazí alebo nový balík sa obráťte na obchod; pri SHEIN pozrite [sledovanie objednávok SHEIN](guide:shein-orders).

**Zaseknuté pred Kanadou.** `Package information is created in the system` bez ďalších záznamov znamená, že balík ešte nedorazil do Straightship v Kanade. Môže byť stále na ceste z Ázie. Opýtajte sa predajcu, kedy bol odoslaný; pozrite [sledovanie balíka z Číny](guide:tracking-from-china).

**Bez aktualizácie v Kanade.** Ak sa po skene v depe niekoľko dní nič nepohne alebo sa zobrazí `Shipment delayed`, použite kontaktný formulár Straightship s voľbou „Delivery Status Enquiry“. Viac v [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating).

**Označené ako doručené, ale balík nikde.** Pozrite sa po fotografii doručenia v sledovaní Straightship (nie je tam vždy), potom skontrolujte u susedov, v podateľni budovy a na bezpečných miestach pri dverách. SHEIN dodáva, že vo výnimočných prípadoch sa balík zobrazí ako doručený až 48 hodín predtým, než príde. Potom vo formulári použite „Delivered Order Not Received“ a oznámte to predajcovi; pri objednávke SHEIN hľadajte tlačidlo „Parcel Delivered, Not Received“ v Moje objednávky, ktoré spustí žiadosť o vrátenie peňazí. Pozrite [doručené, ale nedostané](guide:delivered-not-received).

**Vrátené.** `Package is being returned to shipper` znamená, že balík ide späť k predajcovi. Požiadajte predajcu o vrátenie peňazí alebo nové odoslanie; pozrite [vrátené odosielateľovi](guide:returned-to-sender).

## Kontakt a zákaznícky servis Straightship

Podľa stavu zo 14. novembra 2026 Straightship uvádza:

- **Telefón**: +1 (800) 452-3304, pondelok až piatok 08:00 až 21:00 a sobota 08:00 až 16:00, Eastern time.
- **E-mail**: SS@straightship.com, adresa uvádzaná v riadkoch o neúspešných pokusoch o doručenie.
- **Kontaktný formulár**: na [kontaktnej stránke](https://www.straightship.com/new/contact.html), sledovacie číslo je povinné. Straightship žiada počítať s 2 pracovnými dňami na odpoveď.

Ohľadom samotnej objednávky, vrátenia peňazí alebo tovaru kontaktujte predajcu.

## Sledovanie balíka Straightship cez Peek

[Peek](/) okamžite rozpozná Straightship z čísla `STRTD` alebo `STRCA` v uvedených tvaroch, ktoré nezdieľa žiadny iný dopravca v jeho katalógu. Z čísla `STSH` to nedokáže hneď, pretože niektoré zodpovedajú aj číslam Colis Privé: Peek sa opýta Straightship, či balík má, a vyberie ho, ak áno. Ak sa Straightship neobjaví, ťuknite na „Change“ a vyberte ho pod „Fits this number“. Vložiť možno aj sledovací odkaz straightship.com (`/track-your-shipment/tracking-id/` a číslo). Peek pri Straightship sleduje iba tieto tvary: ak cez „Change“ vyberiete Straightship pre iné číslo, Peek napíše, že „doesn’t issue numbers like this one“. Pre číslo Straightship iného tvaru použite vlastné sledovanie Straightship.

Peek číta vlastné sledovanie Straightship a zobrazuje stav, históriu s mestom a provinciou každého skenu a čas doručenia. Časy zo sledovania číta ako UTC, ako uvádza sledovanie, a zobrazuje ich v časovom pásme vášho zariadenia; na peektracker.com a v aplikáciách pre iPhone a Android končí história riadkom „Times are in your time zone:“ a jeho názvom. `Package will be delivered before 9:00pm` sa počíta ako na doručení, riadky o pokusoch ako neúspešné pokusy a `Delivery is in progress` ako na ceste. Peek nezobrazuje očakávaný dátum doručenia a vynecháva referenciu zákazníka a fotografiu doručenia: tie si pozrite na sledovaní Straightship. Keďže Straightship neuvádza žiadneho iného dopravcu, Peek sleduje číslo Straightship až do konca.

Kým máte balík otvorený, alebo v deň jeho doručenia so zapnutými upozorneniami, kontroluje Peek až každých 10 minút, alebo každé 2 minúty od 6:00 pacifického času v deň, keď Straightship naskenuje balík na doručenie, vrátane večerných doručení, kým vlastné sledovanie Straightship odpovedá (len cez sledovacie služby každú hodinu, po dni ticha každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. Po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať cez „Every scan“, „Important steps“ alebo „Delivery only“. Nemôže za vás kontaktovať Straightship ani predajcu.

## Otázky o sledovaní Straightship

### Prečo Straightship stále ukazuje ReadyForShipping?

Súhrn „Package Status“ u Straightship môže zostávať na `ReadyForShipping` (alebo `Ready For Shipping`), aj keď sa balík pohybuje medzi depami v Kanade. Vždy čítajte najnovší sken s časovou značkou v histórii pod ním (časy sú v UTC).

### Čo znamená „Package will be delivered before 9:00pm“?

Váš balík je dnes na rozvoze s vodičom Straightship a v ten istý deň nasleduje doručenie alebo pokus o doručenie. Po neúspešnom pokuse (`consignee closed` alebo `unable to leave package at safe location`) napíšte na SS@straightship.com so svojím sledovacím číslom a dohodnite opätovné doručenie.

### Je Straightship dôveryhodný?

Áno. Straightship Solutions Limited sídli v Burnaby v Britskej Kolumbii, uvádza viac ako 85 doručovacích centier pokrývajúcich 95% obyvateľov Kanady, spolupracuje so SHEIN, Canada Post, FedEx, COSCO a YTO a ponúka podporu na čísle +1 (800) 452-3304 (po–pi 08:00–21:00, so 08:00–16:00 ET).

### Ako dlho trvá doručenie so Straightship?

Straightship uvádza 6 až 10 dní (s preclením do 24 hodín) pre svoju službu z USA do Kanady a nezverejňuje pevnú dobu prepravy z Ázie — riaďte sa odhadom objednávky z obchodu, kým sa neobjaví `Package will be delivered before 9:00pm`.

### Kto doručuje balíky Straightship?

Vlastní vodiči Straightship po celej Kanade, ako ukazuje jeho sledovanie; pre zásielky z USA do Kanady uvádza Straightship ako možnosti poslednej míle aj Canada Post, UPS a Purolator (alebo FedEx na svojej čínskej stránke služieb).

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Ázia do Severnej Ameriky, vlastný vozový park, sledovacie pole, foto POD, partneri, telefón, e-mail, otváracie hodiny (overené 14. novembra 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – od dverí k dverám z Ázie do Severnej Ameriky
- [Straightship: Services](https://www.straightship.com/new/services.html) – vlastná sieť pokrývajúca 95% obyvateľov Kanady; služba USA–Kanada za 6 až 10 dní, clo do 24 hodín, možnosti poslednej míle vlastná sieť, Canada Post, Purolator alebo UPS; colné odbavenie
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – rovnaká služba USA–Kanada s vlastnou sieťou, Canada Post, FedEx alebo UPS pre poslednú míľu
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – vyše 85 doručovacích centier, vyše 500 000 balíkov Amazon denne, Walmart a Costco (overené 14. novembra 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – dôvody kontaktu, sledovacie číslo povinné, 2 pracovné dni (overené 14. novembra 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kuriéri zúčtovávajú clo a dane, poplatky za preclenie mimo kontroly CBSA
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kuriér dohodne platbu pred doručením a balík podrží, žiadne žiadosti o SIN ani kartu
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – kuriérom: 20 CAD z ostatných krajín, 40 CAD a 150 CAD z USA a Mexika
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – objednávky do Kanady doručované so zaplateným clom
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – označené ako doručené až 48 hodín vopred, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek zobrazuje, tvary čísel, znenie skenov, poznámka o UTC, hodnoty súhrnu, `Customs Released` v iných sledovaniach, colné zadržania uvoľnené o dva dni neskôr, odovzdanie od JS Express
:::
