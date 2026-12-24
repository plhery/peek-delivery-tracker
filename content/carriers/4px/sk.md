---
title: Sledovanie 4PX: čísla, statusy a na koho sa obrátiť
description: Sledujte balík 4PX z Číny: ako vyzerá číslo 4PX, čo znamená každý status, kto doručuje poslednú míľu a koho sa pýtať, keď sledovanie stojí.
slug: 4px-sledovanie-zasielok
published: 2026-12-02
updated: 2026-12-25
---

4PX (递四方速递, 4PX Express Co., Ltd.) je cezhraničná logistická spoločnosť so sídlom v Šen-čene v Číne, ktorá odosiela balíky do zahraničia pre internetových predajcov a odovzdáva ich dopravcovi vo vašej krajine na doručenie na poslednej míli. Číslo sledujte na vlastnej stránke 4PX, [track.4px.com](https://track.4px.com/), alebo v poli vyššie. Číslo pochádza z obchodu alebo trhoviska, kde ste nakúpili, v údajoch o doprave vašej objednávky.

## Sledovacie číslo 4PX: ako vyzerá

4PX nezverejňuje vzorové číslo; jeho stránka prijíma 5 až 50 písmen a číslic. Bežné tvary s vymyslenými číslicami:

| Číslo | Komu patrí |
| --- | --- |
| `4PX1234567890128CN` | 4PX, potom 13 číslic a CN: vlastné číslo 4PX. |
| `LP1234567890123CN` | LP, 13 číslic a CN: pravdepodobne 4PX. |
| `LP12345678901234` | LP a 14 číslic bez CN: [Cainiao](carrier:cainiao), logistická referencia AliExpressu. |
| `RR000000005GB` | [Poštové sledovacie číslo](guide:tracking-number-formats) končiace kódom krajiny: pošta danej krajiny, tu Royal Mail. |
| `YT1234567890123456` | Nie 4PX, ale [YunExpress](carrier:yunexpress). |

Peek prijíma aj malé písmená a medzery. Stránka s výsledkami 4PX môže zobrazovať dve čísla: „4PX Order No.“ a „Tracking No.“, ktoré patrí dopravcovi doručujúcemu vo vašej krajine. Obchod vám môže poslať toto miestne číslo namiesto čísla 4PX; stránka 4PX odpovedá aj na časť z nich.

## Vysvetlenie statusov sledovania 4PX

Riadky skenovania 4PX bývajú v angličtine a stránka ich vie preložiť do zjednodušenej čínštiny alebo zobraziť pôvodný text. Riadky, ktoré príjemcovia najčastejšie vidia, v poradí, v akom nimi balík prechádza:

| Čo píše 4PX | Čo to znamená pre vás |
| --- | --- |
| `Parcel information received` | Predajca vytvoril zásielku. 4PX balík ešte nemá. |
| `4px received shipment.` | 4PX má balík vo svojom sklade. |
| `Shipment arrived at facility and measured.` | Zmerané v prevádzke 4PX. |
| `Hand over to airline.` | Odovzdané leteckej spoločnosti na let do zahraničia. |
| `Arrival to the destination airport` | Pristálo vo vašej krajine. |
| `Customs clearance agent received the shipment in destnation country.` | Na colnici vo vašej krajine (preklep je priamo od 4PX). |
| `Released from customs: customs cleared.` | Colné konanie je hotové; zásielka pokračuje ďalej. |
| `In transit, it's progressing through post network` | Má ju miestny dopravca. |
| `Out for delivery` | U vodiča, na ceste k vám. |
| `Delivery attempt unsuccessful` | Vodič nemohol zásielku doručiť. |
| `Delivered, in/at mailbox` | Doručené do vašej poštovej schránky. |

`Shipping information received`, `Waybill generated`, `Shipping label created` a `Advance notice - package information received.` znamenajú to isté ako prvý riadok. `Shipping label created, usps awaiting item` znamená, že existuje štítok USPS a USPS balík ešte nenaskenovala; dodatok „usps awaiting item“ môže nasledovať aj za neskoršími riadkami.

Okrem samotných skenov zaraďuje 4PX každý balík pod jeden súhrnný štítok. `receive forecast` je predbežné avízo: 4PX má objednávku, ale nie balík. `In Transit` zahŕňa všetko od skladu až po poslednú míľu. `Arrived for Pickup` znamená, že balík čaká na výdajnom mieste. `Exception` pokrýva nezastihnutého príjemcu, chybnú adresu, odmietnutie, poškodenie, stratu, nevyzdvihnutie včas, meškanie, neúspešný prvý pokus alebo colné problémy. `Suspected return` znamená, že doručujúci dopravca ho môže poslať späť. `Trajectory stalled` znamená 15 dní bez aktualizácie a `No Data Found` znamená, že 4PX pod týmto číslom nič nenašla: môže obsahovať preklep alebo zatiaľ nemá žiadne záznamy.

## Doručenie 4PX, vyzdvihnutie a neúspešný pokus

4PX nedoručuje až k vašim dverám sama. Jej stránka uvádza, že zásielka „sa odovzdáva doručovacej spoločnosti v cieľovej krajine“, napríklad [Royal Mail](carrier:royal-mail) vo Veľkej Británii alebo [USPS](carrier:usps) v USA. Len čo k tomu dôjde, pole „Terminal Service Provider“ na stránke výsledkov zobrazí kontakty a web tejto spoločnosti.

Počet pokusov, oznámenia o uložení, zmena termínu aj úložná lehota sa riadia pravidlami tohto dopravcu, nie 4PX: 4PX žiadne takéto pravidlá nezverejňuje. Jej poznámka pri `Arrived for Pickup` vás žiada, aby ste si balík vyzdvihli „čo najskôr, aby ho poskytovateľ služieb nevrátil späť“. Po stave `Delivery attempt unsuccessful` použite „Tracking No.“ a kontakt v tomto poli a dohodnite s miestnym dopravcom nové doručenie alebo vyzdvihnutie.

## Balík 4PX sa neaktualizuje, je stratený alebo vrátený

**Zatiaľ žiadne sledovanie.** Stránka 4PX hlási: „O vašom balíku momentálne neexistuje žiadny záznam. Prosím počkajte, alebo kontaktujte obchodníka na zistenie stavu doručenia.“ `No Data Found` môže znamenať aj preklep v čísle.

**Zaseknuté celé dni.** Po 15 dňoch bez skenu zaradí 4PX balík pod `Trajectory stalled` a uvádza, že môže byť stratený či oneskorený, alebo že dopravca nezadal svoje skeny. Najprv skontrolujte sledovanie miestneho dopravcu pomocou „Tracking No.“. Viac v sprievodcovi [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Doručené, ale nikde nie je.** Poznámka 4PX pod `Successful delivery` vyzýva na kontaktovanie zákazníckeho servisu kvôli overeniu. Začnite u miestneho dopravcu, ktorý doručenie vykonal: pozrite si [doručené, ale nedostané](guide:delivered-not-received).

**Vrátené alebo stratené.** 4PX nezverejňuje žiadny reklamačný postup ani lehotu pre príjemcov a na svojich weboch opisuje vratky a reklamácie ako služby pre predajcov. Zmluvu so 4PX má obchod alebo trhovisko, preto žiadajte vrátenie peňazí či nový balík tam, a u miestneho dopravcu riešte všetko, čo sa stalo pri doručovaní.

## Zákaznícky servis a kontaktné číslo 4PX

Podľa stavu z 11. októbra 2026 uvádza sledovacia stránka 4PX v sekcii Help, Contact Us jeden kontakt pre všetkých:

- **Telefón**: 0755-23508000, číslo v Šen-čene v Číne (+86 755 2350 8000 zo zahraničia). Otváracie hodiny ani jazyky nie sú uvedené.
- **E-mail**: track@4px.com.
- **Adresa**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX neuvádza žiadny kontakt pre príjemcov vo Veľkej Británii, Írsku, USA ani v inej krajine. Pre všetko okolo objednávky je rýchlejší obchod; pre konečné doručenie využite miestneho dopravcu z poľa „Terminal Service Provider“.

## Sledovanie balíka 4PX cez Peek

[Peek](/) rozpozná číslo v tvare `4PX…CN` okamžite. Pri čísle LP končiacom na CN aplikácia zobrazí „Checking tracking services…“ a potom „4PX has this parcel.“, len čo ho 4PX pozná; ak nie, vyberte dopravcu tlačidlom „Change“. Odkaz z track.4px.com s `#/result/0/` a číslom sa číta ako 4PX bez ohľadu na to, aké číslo obsahuje, takže funguje aj pre miestne „Tracking No.“. Objednávky s viacerými balíkmi idú cez univerzálne sledovacie služby.

Peek číta 4PX v angličtine a zobrazuje stav, históriu s miestom každého skenu na mape, čas doručenia, cieľovú krajinu aj miestneho dopravcu s jeho číslom, keď je tento dopravca v zozname Peeku (napríklad USPS). Balík potom možno sledovať tam, len čo ukáže novší posun. 4PX neposkytuje očakávaný dátum doručenia ani hmotnosť.

Časy skenov sa čítajú v časových pásmach 4PX — sken bez pásma podľa hodín daného miesta — a zobrazujú sa v časovom pásme vášho zariadenia. Kým máte balík otvorený, alebo v deň doručenia so zapnutými notifikáciami, kontroluje Peek až každých 10 minút, a v deň, keď balík vyrazí na doručenie, od 6:00 miestneho času až každé 2 minúty, kým vlastný systém 4PX odpovedá; inak každú hodinu. Cez sledovacie služby je to každú hodinu, po dni ticha každé 3 hodiny a v deň doručenia za rovnakej podmienky až každých 15 minút. V deň doručenia Peek po niekoľkých hodinách bez správ kontroluje menej často. Keď doručenie prevezme iný dopravca, Peek pokračuje tempom doručujúceho dopravcu. Môže upozorňovať na každý sken, len na dôležité kroky alebo voľbou „Delivery only“. Po dvoch dňoch bez správ (po 12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Nemôže za vás kontaktovať 4PX ani obchod.

## Otázky o sledovaní 4PX

### Kde sídli 4PX?

V Šen-čene v Číne: jej sledovacia stránka uvádza 4PX Express Co., Ltd. v BaoAn District, ShenZhen. 4PX uvádza, že vznikla v roku 2004.

### Je 4PX dôveryhodná?

Áno, 4PX je zavedená čínska logistická spoločnosť, ktorá prevádzkuje vlastný globálny sledovací web a spolu s Cainiao logistický park v Tung-kuane. Ak stránka zobrazí `No Data Found`, 4PX uvádza, že číslo môže byť chybné alebo zatiaľ neaktualizované: skontrolujte ho a potom sa spýtajte v obchode.

### Čo znamená „Parcel information received“ pri balíku 4PX?

Predajca vytvoril zásielku a odoslal jej údaje, ale 4PX balík ešte nedostala. Ďalší krok, napríklad `4px received shipment.`, sa objaví, len čo balík dorazí do skladu 4PX.

### Ako dlho trvá doručenie so 4PX?

4PX nezverejňuje dodacie lehoty pre príjemcov, takže smerodajný je odhad, ktorý pri objednávke uvádza obchod alebo trhovisko. Predajcom 4PX pri malých balíkoch uvádza 3–10, 7–10 alebo 15–28 pracovných dní podľa služby. Ak sa 15 dní nič nepohne, považuje 4PX zásielku za zaseknutú.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – pravidlá čísel, súhrnné štítky, preklad, pole Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – popisky štítkov, odovzdanie miestnemu dopravcovi, správa bez záznamu
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefón, e-mail, adresa
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamácie
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – spoločnosť a služby pre predajcov
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – vratky ako služba pre predajcov
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – založené 2004
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – logistický park Cainiao a 4PX
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek zobrazuje
:::
