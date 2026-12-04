---
title: JD Logistics sledovanie: čísla JD, stavy a kontakty
description: Sledujte zásielku JD Logistics (京东物流): ako vyzerajú čísla JD a VG, čo znamenajú kroky JD, kto doručuje v USA a ako kontaktovať JD.
slug: jd-logistics-sledovanie-zasielok
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) je logistická divízia JD.com, sama kótovaná na burze v Hongkongu. V zahraničí pôsobí pod značkami JoyLogistics a JoyExpress: odosiela zásoby predajcov zo svojich skladov v USA, Spojenom kráľovstve, Austrálii a ďalších krajinách a prepravuje balíky z Číny pre internetových predajcov. Zásielku môžete sledovať na [medzinárodnom sledovacom webe JD](https://www.jingdonglogistics.com/Tracking) v angličtine, alebo vložiť číslo do poľa vyššie. Číslo pochádza z obchodu, ktorý vašu objednávku odoslal.

## Sledovacie číslo JD Logistics: ako vyzerá

Tvary, ktoré Peek pozná ako JD Logistics, a jeden, ktorý k nej nepatrí, s vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `JD4829105736491` | JD a 13 číslic: nákladný list JD Logistics. |
| `JDA482910573649` | JD, písmeno a 12 číslic: tiež JD Logistics. |
| `JDAP48291057364` | JD, dve písmená a 11 číslic: tiež JD Logistics. |
| `VG48291057364` | VG a 11 číslic: tiež JD Logistics, ale takýto tvar môžu mať aj čísla La Poste, preto Peek neoznačí JD okamžite (nižšie). |
| `JD482910573649182736` | JD a 18 číslic: nie je to JD Logistics. Tento tvar používa [DHL Paket](carrier:dhl). |

Na malých písmenách, medzerách a pomlčkách v Peeku nezáleží. Medzinárodné sledovanie JD prijíma až 100 čísel naraz, oddelených medzerami: stlačte Enter alebo „Track“.

**Kde ho nájsť.** Poskytuje ho obchod, ktorý JD objednal, vo svojom e-maile o odoslaní alebo na stránke vašej objednávky. Ak ho neviete nájsť, pozrite si [ako nájsť svoje sledovacie číslo](guide:find-tracking-number).

**Balík v rámci Číny.** Balík na ceste v Číne, napríklad do skladu preposielateľa, sa sleduje na čínskom webe JD, [jdl.com](https://www.jdl.com/orderSearch). Zadajte číslo nákladného listu alebo balíka pod `运单查询` (vyhľadanie nákladného listu) a stlačte `立即查询` (hľadať teraz). Prijíma viac čísel oddelených čiarkami, medzerami alebo zalomeniami riadkov.

## Vysvetlenie sledovacích stavov JD Logistics

Medzinárodné sledovanie JD uvádza každý krok v angličtine s miestom, kde k nemu došlo. Toto sú kroky, ktoré Peek videl vlastnými slovami JD, v poradí, v akom sa s nimi stretne balík z niektorého zo zahraničných skladov JD:

| JD uvádza | Stav v Peeku | Čo to znamená pre vás |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier“ | Vaša objednávka bola vychystaná v sklade JD, kde už bol uložený tovar predajcu. |
| `Weighed at Warehouse.` | „Received by carrier“ | Odvážené v tom istom sklade pred odoslaním. |
| `Departed from Warehouse.` | „In transit“ | Balík opustil sklad JD. |
| `Handed over to Carrier` | „In transit“ | JD ho odovzdal dopravcovi, ktorý doručuje vo vašom okolí. |
| `Shipping Label Created` | bez zmeny | Štítok tohto dopravcu, odovzdaný cez JD. Stav balíka zostáva rovnaký. |
| `Arrived at GOFO Regional Hub` | „In transit“ | V USA: GOFO Express, dopravca, ktorého história JD ukazuje pri tamojšom doručovaní, ho naskenoval vo svojom uzle. |

**Balík z Číny** prechádza inými krokmi v tomto poradí. Najprv `Shipment Picked up` (vyzdvihnuté z obchodu), potom `Arrived at Warehouse`, `Weighed at Warehouse` a `Consolidation Completed` v sklade JD v Číne, kde zostáva až do odchodu: všetko so stavom „Received by carrier“. Konsolidácia znamená zabalenie s ďalšími balíkmi na let, nie doručenie. Potom, všetko so stavom „In transit“: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (vývozné colné odbavenie hotové), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (pravopis JD: colná agentúra vyzdvihla preclený balík, nie vy) a `Handover to local carrier`. V USA nasledujú pod kódmi JD kroky GOFO: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (naložené v uzle GOFO) a `Arrived at GOFO Delivery Station` („In transit“), potom `Out for Delivery` („Out for delivery“).

**Číslo miestneho dopravcu.** V sledovaní JD končí riadok `Departed from Warehouse.` pri balíku z Číny textom „Tracking no“ a číslom, ktoré balíku pridelil dopravca doručujúci vo vašej blízkosti (v USA číslo GOFO začínajúce na GFUS). Peek toto číslo z riadku vynecháva, ale pýta sa s ním sledovania daného dopravcu, keď tvar čísla dopravcu pomenuje, tak ako GFUS a 14 číslic určujú GOFO. Len čo GOFO zobrazí sken aspoň taký čerstvý ako najnovší od JD, Peek sleduje balík tam, ponechá kroky JD v histórii a balík zobrazuje „Delivery with GOFO Express“. Pri čísle, ktoré Peek nedokáže priradiť dopravcovi, ho vyhľadajte na webe miestneho dopravcu.

Ďalšie kroky JD číta Peek podľa kódu, ktorý JD každému pridelí: vytvorenie objednávky („Label created“); začatie colného konania („At customs“); ukončenie colného konania, vykládka alebo nakládka v triediacom centre, vykládka na cieľovom mieste a balík poslaný ďalej do zahraničného triediaceho centra alebo prichádzajúci doň („In transit“); kuriér JD na ceste k vám („Out for delivery“); podpísané pri prevzatí („Delivered“). Každý riadok si zachováva vlastné slová JD. Riadok JD o rozvoze uvádza meno kuriéra a jeho telefónne číslo: Peek vynecháva oboje.

**Riadky z čínskeho sledovania JD.** Pri balíku v Číne sú riadky v čínštine. Patria medzi ne `京东快件已取件` (vyzdvihnuté od odosielateľa), `已到达【…】` (dorazilo na miesto uvedené v zátvorkách: triediace centrum alebo doručovacia stanica pred rozvozom kuriéra), `正在派送中` (na doručení) a `已送达` (doručené).

## Doručovanie JD Logistics v USA, Spojenom kráľovstve, Kanade a Austrálii

**Balíky z Číny.** Služba JD Cross-Border Parcels pre internetových predajcov odosielajúcich z Číny uvádza USA, Spojené kráľovstvo, Austráliu, Kanadu, Mexiko a Rusko. Predajcovia si vyberajú štandardnú, expresnú alebo ekonomickú prepravu. JD balíky vypraví letecky a potom ich odovzdá miestnym partnerom na poslednú míľu, čo podľa JD trvá v priemere 3 až 6 pracovných dní. Týchto partnerov neuvádza. V USA história JD ukazuje, že doručuje [GOFO Express](carrier:gofo), a kroky GOFO prichádzajú v samotnom sledovaní JD.

**Balíky zo skladu JD blízko vás.** JD prevádzkuje sklady aj v zahraničí: okrem iného v USA (New Jersey, Los Angeles a Atlanta), v Anglicku a v Sydney. Predajca, ktorý tam má zásoby, môže vašu objednávku odoslať z vašej krajiny: vtedy história zobrazí najskôr `Picking Completed.` a `Weighed at Warehouse.`. Balík z Číny namiesto toho začína krokom `Shipment Picked up`.

Stránky JD neuvádzajú, koľko pokusov o doručenie miestny dopravca vykoná ani kde čaká nedoručený balík: závisí to od dopravcu vo vašej krajine. Pozrite si [zmeškané doručenie](guide:missed-delivery).

**Colnica.** Balík z Číny prechádza vo vašej krajine colnicou. Pravidlá JD pre medzinárodný expres z Číny uvádzajú, že pri preclení môžu vzniknúť clá a dane, že ich platí odosielateľ alebo príjemca a že ich prepravné nezahŕňa. Opýtajte sa obchodu, či ich vaša cena zahŕňala. Viac v [balíky zadržané na colnici](guide:customs).

## Balík JD Logistics sa neaktualizuje, stratil sa alebo vrátil

**Zatiaľ nič.** Ak sledovanie JD pod týmto číslom nič nenájde, skontrolujte ho s predajcom. Peek zobrazuje „Waiting for JD Logistics“ a naďalej kontroluje.

**Dni bez aktualizácie.** Keď balík, ktorý je v stave „Label created“, „Received by carrier“ alebo „In transit“, nemá nový sken 4 dni, Peek poznamená, že balíky často stíchnu pri dlhých letoch, na colnici alebo cez víkend (po troch týždňoch bez skenu namiesto toho odporučí opýtať sa predajcu), a pridá odkaz „Get help from JD Logistics“ na kontaktnú stránku JD (len čo prebral doručenie GOFO, „Get help from GOFO Express“ a stránku zákazníckej podpory GOFO). Balík, ktorý je stále v stave „Label created“, nedostane ani jednu z týchto poznámok: Peek napíše „The sender hasn’t handed it to JD Logistics yet.“ Viac v [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie balíkov z Číny](guide:tracking-from-china).

**Meškajúci alebo stratený.** JD objednal predajca, takže sa najskôr opýtajte predajcu. Pre medzinárodný expres z Číny označujú pravidlá JD odhadovaný čas doručenia na nákladnom liste len za orientačný: pri meškaní JD nevracia poštovné ani nevypláca odškodné. Pozrite si [stratené balíky](guide:lost-parcel).

**Vrátený.** Pravidlá JD pre medzinárodný expres z Číny neponúkajú žiadnu službu vrátenia, akonáhle balík opustí pevninskú Čínu. Ak chcete objednávku vrátiť, opýtajte sa obchodu ako. Pozrite si [vrátené odosielateľovi](guide:returned-to-sender).

**Doručené, ale nie je tam.** Opýtajte sa obchodu, skontrolujte u susedov a na recepcii budovy a pozrite si [doručené, ale nedorazilo](guide:delivered-not-received).

## Zákaznícky servis a kontakty JD Logistics

Medzinárodná [stránka Contact Us spoločnosti JD](https://www.jingdonglogistics.com/contact) uvádza zákaznícky servis podľa krajiny s otváracími hodinami:

- **Spojené štáty**: org.cs.us1@jd.com, pondelok až piatok, 8:00 až 17:00.
- **Spojené kráľovstvo**: org.cs.eu1@jd.com, pondelok až piatok, 9:00 až 18:00, ten istý zákaznícky servis ako pre Nemecko, Holandsko a Francúzsko.
- **Austrália**: +61 (02) 87239755 a org.cs.intl1@jd.com, pondelok až piatok, 9:00 až 18:00.

JD pri týchto hodinách neuvádza časové pásmo, cez štátne sviatky má zatvorené a neuvádza žiadny kontakt pre Kanadu ani Írsko. V Číne je horúca linka JD 950616, na anglickej stránke International Express zapísaná ako 0086 950616; [stránka Contact Us na jdl.com](https://www.jdl.com/en/contactUs) má aj tlačidlo „Online Consultation“. Ohľadom samotnej objednávky sa opýtajte obchodu: JD objednal predajca, nie vy.

## Sledovanie balíka JD Logistics cez Peek

[Peek](/) rozpozná JD Logistics okamžite podľa tvarov JD… z tabuľky vyššie. Číslo VG sedí aj na tvar La Poste: Peek ho overí u La Poste a ďalších sledovacích služieb, a ak ho nenájdu, klepnite na „Change“ a vyberte JD Logistics. Sledovací odkaz na jingdonglogistics.com s `waybillCodes=` zaradí balík pod JD Logistics bez ohľadu na to, aké číslo obsahuje; z odkazu na jdl.com vezme Peek číslo len vtedy, ak má jeden z tvarov JD…. Ak vaše číslo JD vyzerá inak, napriek tomu ho vložte: Peek sleduje viac ako 4 500 dopravcov. Potom klepnite na „Change“ a vyberte JD Logistics pod „All carriers“ (vyhľadanie Jingdong alebo 京东物流 ho tiež nájde), alebo použite „Change carrier“ pri balíku, ktorý ste už pridali.

Peek číta medzinárodné sledovanie JD: stav, každý krok vlastnými slovami JD s mestom a krajinou (v angličtine, aj keď JD zapíše krajinu po čínsky) a čas doručenia. Časy sa čítajú podľa hodín miesta, ktoré sken vykonalo, a zobrazujú sa v časovom pásme vášho zariadenia; na peektracker.com aj v aplikáciách pre iPhone a Android toto pásmo uvádza riadok pod históriou. Peek pri balíkoch JD nezobrazuje očakávaný dátum doručenia. Vynecháva údaje príjemcu a fotografie z doručenia, ktoré môže sledovanie JD obsahovať, meno a telefón kuriéra aj číslo miestneho dopravcu na konci riadku o odchode.

Pri číslach JD pre balíky v rámci Číny (JD a 13 číslic začínajúcich 0; JDJ, JDK, JDV alebo JDX a 12 číslic; JDVA, JDVB, JDVC alebo JDAZ a 11) otvorí Peek čínske sledovanie JD na jdl.com namiesto medzinárodného. Pri JDW a 12 čísliciach, alebo JDAP a 11, číta iba medzinárodné sledovanie; pri ostatných číslach JD najprv medzinárodné a potom čínske, keď prvé nič nemá. Peek zobrazuje čínske riadky po čínsky, bez mena kuriéra, telefónneho čísla či mena toho, kto zásielku podpísal. Čínske sledovanie JD často vyžaduje overenie, ktorým Peek nemôže prejsť: Peek ho potom pre dané číslo na 6 hodín či dlhšie, až na deň, vynechá, takže ak balík v Číne v Peeku nič neukazuje, vyhľadajte ho na jdl.com. Prázdna odpoveď od JD nedokazuje, že je číslo nesprávne: Peek kontroluje ďalej.

Keď máte balík otvorený, alebo v deň jeho doručenia so zapnutými upozorneniami, kontroluje Peek až každých 10 minút a až každé 2 minúty (každých 5, keď musí otvoriť čínske sledovanie JD) od 6:00 miestneho času v deň, keď JD balík naskenuje ako na doručení, kým vlastné sledovanie JD odpovedá; inak každú hodinu. Len cez sledovacie služby je to každú hodinu, každé 3 hodiny po tichom dni a až každých 15 minút v deň výjazdu na doručenie, kým ho máte otvorený alebo máte zapnuté upozornenia. Keď doručenie prevezme iný dopravca, Peek sa riadi tempom dopravcu, ktorý balík doručuje. Po dvoch dňoch bez správ (12 hodinách, kým balík stále zobrazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Môže vás upozorňovať na „Every scan“, „Important steps“ alebo „Delivery only“. Nemôže za vás kontaktovať JD ani obchod.

## Otázky o sledovaní JD Logistics

### Je JD Logistics seriózna spoločnosť?

Áno. JD.com začal budovať svoju celoštátnu logistickú sieť v roku 2007, v roku 2017 vyčlenil JD Logistics ako obchodnú skupinu a v máji 2021 ho uviedol na hongkonskú burzu (burzový kód 2618). Ku dňu 30. júna 2026 podľa vlastných údajov prevádzkoval viac ako 1 600 vlastných skladov plus 2 000 spravovaných tretími stranami na 26 trhoch.

### Ako sledujem balík JD Logistics?

Na jingdonglogistics.com/Tracking, alebo na jdl.com pri balíku v rámci Číny. Alebo vložte číslo do poľa vyššie.

### Kto doručuje balíky JD Logistics v USA?

JD svojich miestnych partnerov nemenuje. V USA história JD ukazuje, že doručuje GOFO Express: po `Handed over to Carrier` alebo `Handover to local carrier` prichádzajú v samotnom sledovaní JD kroky ako `Arrived at GOFO Regional Hub` a `Arrived at GOFO Delivery Station`. Keď riadok odchodu JD uvedie číslo GFUS od GOFO, Peek sleduje balík aj v sledovaní GOFO, len čo ho GOFO naskenuje.

### Prečo sa moje sledovanie JD Logistics neaktualizuje?

JD zatiaľ pod týmto číslom nič nemá, balík je na lete alebo na colnici, alebo miestny dopravca nepodal hlásenie. Po 4 dňoch bez skenu sa opýtajte predajcu alebo zákazníckeho servisu JD pre vašu krajinu. Pri balíku v Číne skontrolujte jdl.com.

### Ako môžem kontaktovať JD Logistics?

Cez stránku Contact Us na jingdonglogistics.com, ktorá uvádza zákaznícky servis a otváracie hodiny pre USA, Spojené kráľovstvo, Austráliu a ďalšie krajiny, nie však Kanadu ani Írsko. V Číne cez stránku Contact Us na jdl.com. Ohľadom svojej objednávky sa najprv opýtajte obchodu.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – anglické sledovanie, až 100 čísel oddelených medzerami, Enter alebo „Track“
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – logistický biznis JD.com, HKEX 2618, JoyLogistics a JoyExpress, sklady a trhy k 30. júnu 2026
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – e-maily zákazníckeho servisu, číslo pre Austráliu, otváracie hodiny a zatvorené dni podľa krajiny, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – obsluhované krajiny, možnosti dopravy, lety, partneri pre poslednú míľu, 3 až 6 pracovných dní
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – sklady v USA
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – sklad v Anglicku
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – sklady v Sydney
- [JDL: 运单查询 (vyhľadanie nákladného listu)](https://www.jdl.com/orderSearch) – čínske sledovanie, číslo nákladného listu alebo balíka, viac čísel
- [JDL: 服务细则 (pravidlá služieb)](https://www.jdl.com/serviceDetails) – medzinárodný expres: clá a dane, odhad iba orientačný, žiadne vrátenie po opustení krajiny
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – expres z Číny pre zahraničných príjemcov, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – horúca linka 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, vstup na hongkonskú burzu v máji 2021
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel a odkazy, znenia a kódy krokov JD, GOFO v histórii JD, čo Peek číta a vynecháva, čínske sledovanie JD a ktoré čísla ho otvárajú, odovzdanie do GOFO
:::
