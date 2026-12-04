---
title: Sledovanie Vinted Go: stavy, boxy a podpora
description: Sledujte balík Vinted Go (VGS alebo 16 číslic): vyzdvihnutie v boxe a výdajni (7 kalendárnych dní), anglické stavy, pravidlo 25 dní a podpora pri boxe.
slug: vinted-go-sledovanie-zasielok
published: 2026-10-11
updated: 2026-11-27
---

Balík Vinted Go môžete sledovať ťuknutím na tlačidlo sledovania v konverzácii vašej objednávky na Vinted alebo vložením kódu `VGS` či 16-ciferného sledovacieho čísla na [vintedgo.com/en/tracking](https://vintedgo.com/en/tracking) alebo do poľa vyššie. Vinted Go (vlastná balíková sieť Vinted vo Francúzsku, Belgicku, Holandsku, Španielsku, Portugalsku a Fínsku) doručuje do výdajných boxov, výdajných miest a susedských bodov — kde balíky po pripravení čakajú 7 kalendárnych dní — zatiaľ čo všetky reklamácie stratených balíkov (po 25 pracovných dňoch) aj vrátenie peňazí rieši podpora Vinted.

## Kde nájsť sledovacie číslo Vinted Go

V konverzácii pri vašej objednávke na Vinted môžete prejsť na odkaz na sledovaciu stránku dopravcu alebo skopírovať sledovacie číslo. Po odoslaní predajcom môže trvať až 48 hodín, kým sa sledovanie na Vinted zobrazí.

Vinted Go nezverejňuje formát svojich čísel. Toto sú tvary, ktoré pozná zoznam dopravcov v Peeku:

| Číslo (vymyslené) | Čo to je |
| --- | --- |
| `1700000000000001` | Tvar čísla Vinted Go: 16 číslic začínajúcich na 17 alebo 18. [DHL eCommerce](carrier:dhl-ecommerce), TNT a [Evri](carrier:evri) tiež používajú 16-ciferné čísla, Evri však len vtedy, keď posledná číslica prejde aj jeho vlastnou kontrolou. |
| `1700000000000002` | 16 číslic, ktorých posledná číslica neprejde kontrolou, takže nemá tvar Vinted Go. |
| `VGS00000000000000` | `VGS` a 13 alebo 14 číslic: číslo, na ktoré odpovedá sledovanie Vinted Go, a iba Vinted Go. |
| `ABC0UW0000000000` | 16 znakov: 3 písmená, číslica, `UW`, číslica a potom 9 písmen alebo číslic. Sledovanie Vinted Go odpovedá aj na tieto kódy. |

Dve veci sa ľahko pletú:

- **Odkaz na sledovanie.** Tlačidlo sledovania vedie na stránku ako `vintedgo.com/en/tracking/1700000000000001`. Tento odkaz je najistejším znamením, že balík patrí Vinted Go.
- **Kód na vyzdvihnutie.** Nie je to sledovacie číslo: príde e-mailom (a prípadne SMS), keď je balík pripravený, a vždy sa začína veľkým písmenom.

Neviete číslo vôbec nájsť? Pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number). Poslané iným dopravcom? [Sledovanie Vinted](guide:vinted-orders) pokrýva každého dopravcu, ktorého Vinted používa.

## Vysvetlenie stavov sledovania Vinted Go

Anglická sledovacia stránka Vinted Go zobrazuje najnovšiu fázu v nadpise s jej časom nad časovou osou všetkých fází; „Show details“ otvára skeny pod každou z nich. V poradí, v akom nimi balík prechádza:

| Vinted Go uvádza | Čo to znamená pre vás |
| --- | --- |
| `Shipment created` | Predajca vytvoril štítok. Vinted Go balík ešte nemá. |
| `Parcel was dropped off at the locker` | Predajca ho vložil do boxu (alebo `Parcel was dropped off at the parcel shop`). |
| `Shipped` | Fáza zodpovedajúca podaniu: balík je teraz u Vinted Go. |
| `In transit` | Cestuje cez triediace centrá k vášmu výdajnému miestu. |
| `Parcel is on the way to <country>` | Opustil sieť Vinted Go a pokračuje inou sieťou, napríklad Poste Italiane pre Taliansko. |
| `Ready to collect at the locker` | Čaká na vás (alebo `Ready to collect at the parcel shop`). Váš kód na vyzdvihnutie je na ceste. |
| `Ready to collect` | Názov fázy pre tento krok. Začala sa 7-dňová lehota na vyzdvihnutie. |
| `Parcel was collected by the recipient` | Vy alebo niekto s vaším kódom ho vyzdvihol. |
| `Delivered` | Vyzdvihnuté: hotovo. |
| `Missing from locker` | Balík nie je vo svojej priehradke. Nahláste to na Vinted. |
| `Returning to sender` | Vracia sa predajcovi, napríklad preto, že ho nikto nevyzdvihol do 7 dní. |

`Shipped` znamená len to, že predajca balík podal. `Delivered` nasleduje až po vyzdvihnutí, nie pri uložení balíka do boxu: ak vám kód nefunguje, FAQ Vinted Go odporúča skontrolovať, či sledovanie už ukazuje `Ready to collect at the locker`.

Stránka Vinted Go obsahuje aj štítky ako `Out for delivery`, `Couldn’t be delivered` a `Parcel lost`, ktoré sa zobrazia len vtedy, ak balík dosiahne túto fázu.

## Výdajné boxy a výdajné miesta Vinted Go: vyzdvihnutie balíka

**Kam smeruje.** Body Vinted Go sú výdajné boxy, výdajné miesta a susedské body. Jeho úvodná stránka uvádza Francúzsko, Belgicko, Holandsko, Španielsko, Portugalsko a Fínsko. Vinted túto možnosť ponúka len vtedy, keď je box Vinted Go blízko kupujúceho aj predajcu. Ak je vami zvolené miesto zatvorené alebo plné, Vinted Go môže odviezť balík na iné nablízku a dá vám vedieť kam, len čo bude pripravený.

**Kedy je na mieste.** Vinted Go vám pošle e-mail, keď je balík pripravený; Vinted aktualizuje objednávku a môžete dostať aj SMS. Jeho podmienky pridávajú pripomienku 3 dni po príchode balíka.

**Vyzdvihnutie.** Pri boxe naskenujte alebo zadajte kód na vyzdvihnutie, čím sa otvorí správna priehradka. Vo výdajnom mieste alebo susedskom bode ukážte obsluhe kód na vyzdvihnutie alebo doklad totožnosti. Otváracie hodiny sú na mape Vinted Go.

**Ako dlho čaká.** Máte 7 kalendárnych dní. Pre balík v boxe alebo balíkovom centre podmienky Vinted Go pridávajú platenú službu Pickup Extension: v posledných 24 hodinách úložnej lehoty si môžete dokúpiť ďalších 24 hodín, aj opakovane, keď Vinted Go ukáže, že je k dispozícii. Len čo je balík na ceste späť, Vinted Go ho nemôže zastaviť. Nevyzdvihnutý balík sa vráti na podacie miesto predajcu; Vinted potom objednávku zruší a vráti vám peniaze.

**Doručenie domov.** Vo Francúzsku ponúkajú niektoré body doručenie kuriérom Uber v čase, ktorý si rezervujete cez odkaz poslaný z Vinted. Tam, kde doručenie domov existuje, povoľujú podmienky Vinted Go jeden pokus s rezervovaným oknom a dva bez neho.

**Ako dlho to trvá.** Podmienky Vinted Go cielia na 3 až 6 pracovných dní od podania po doručenie na výdajné miesto.

## Sledovanie Vinted Go sa neaktualizuje, balík sa stratil alebo je poškodený

Riešite to s Vinted, nie s Vinted Go: zákaznícka podpora Vinted vybavuje stratené aj poškodené balíky a v prípade potreby žiada dopravcu o prešetrenie.

**Dni bez aktualizácie.** Vinted Go uvádza, že je bežné, keď časová os počas prepravy niekoľko dní neukáže žiadnu zmenu. Viac v [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Nedorazil.** Vinted Go vás žiada vyčkať 25 pracovných dní. Ak stále nedorazil alebo v konverzácii k objednávke stojí, že je pravdepodobne stratený, nahláste problém priamo z tejto konverzácie.

**Poškodený, nesprávny tovar alebo prázdna priehradka.** Na nahlásenie na Vinted máte 2 dni od vyzdvihnutia; pomocník Vinted dáva 14 dní pre objednávky od Pro predajcov. Ak je balík v boxe poškodený, vyberte ho a hneď odfoťte: box sa znova neotvorí.

**Označené ako doručené, ale nedostané.** Nahláste to na Vinted do 2 dní od označenia ako doručené. Pozrite si aj [doručené, ale nedostané](guide:delivered-not-received).

## Telefónne číslo a zákaznícka podpora Vinted Go

K 25. októbru 2026 neposkytuje Vinted Go kupujúcim žiaden e-mail ani formulár a jeho telefónna linka slúži len na pomoc pri boxe.

- **Problémy s objednávkou** (meškanie, strata, poškodenie, nesprávny tovar): podpora Vinted priamo z objednávky vo vašom účte Vinted.
- **Ťažkosti pri boxe** vo Francúzsku, Belgicku, Holandsku alebo Španielsku: stlačte tlačidlo „?“ na domovskej obrazovke boxu, aby ste videli číslo podpory Vinted Go a prevádzkový čas. Pre Holandsko a Belgicko uvádza FAQ Vinted Go aj číslo: +31 20 793 2587 v angličtine (a pre Belgicko aj vo francúzštine).
- **Ťažkosti pri boxe v Portugalsku:** stlačte na boxe „Obter ajuda“ a naskenujte QR kód telefónom. Otvorí sa živý chat s podporou Vinted Go každý deň od 7:00 do 22:00 miestneho času.

Vinted varuje, že phishing prichádza aj cez SMS; jeho francúzsky pomocník vás žiada preposielať phishingové e-maily na phishing@vinted.com.

## Sledovanie balíka Vinted Go cez Peek

[Peek](/) číta vlastné sledovanie Vinted Go bez účtu aj bez PSČ: každý sken s jeho časom v znení Vinted Go, napríklad `Ready to collect at the locker`, mesto každého triediaceho centra a vlastný nadpis („Ready for pickup“, „Delivered“). Uvádza názov boxu alebo výdajného miesta, kde balík čaká, a potom kedy a kde ste ho vyzdvihli, nie však susedské body. Adresa, otváracie hodiny a lehota na vyzdvihnutie zostávajú na stránke Vinted Go a neexistuje predpokladaný deň doručenia. Balík na ceste späť k predajcovi ukazuje „Returned to sender“.

Peek pomenuje Vinted Go okamžite pri čísle začínajúcom na `VGS`. Ak zadáte samotné 16-ciferné číslo, opýta sa Peek Vinted Go a DHL eCommerce (pri niektorých číslach aj ďalších dopravcov), či ho poznajú, uvedie Vinted Go, keď ho pozná, a na TNT sa opýta až vtedy, keď ho nepozná žiaden z nich; pri kóde `UW` sa pýta Vinted Go. Inak stlačte „Change“ a vyberte „Vinted Go“, alebo vložte sledovací odkaz z vintedgo.com, ktorý Vinted Go označí hneď.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek kontroluje až každých 10 minút; inak, a len čo uplynie 48 hodín bez nového skenu (12 hodín, kým balík stále ukazuje „Label created“ alebo „Received by carrier“), každú hodinu a každých 6 hodín po siedmich dňoch bez správ v stave „Label created“. Môže vás upozorniť na zmeny. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Ak Vinted Go odovzdá balík inej sieti pod novým sledovacím kódom, dokáže ho Peek sledovať tam, ak tú sieť číta priamo. Keď posledných 13 znakov 16-znakového kódu `UW` tvorí balíkový kód [Poste Italiane](carrier:poste-italiane), opýta sa Peek na ne sledovania Poste Italiane a sleduje balík tam, len čo má Poste najnovší sken. Nemôže za vás kontaktovať Vinted ani Vinted Go, ani nahlásiť problém.

## Otázky o sledovaní Vinted Go

### Ako dlho podrží box alebo výdajné miesto Vinted Go môj balík?

7 kalendárnych dní od príchodu (`Ready to collect`). Nevyzdvihnuté balíky sa vrátia na podacie miesto predajcu a Vinted objednávku zruší a vráti vám peniaze.

### Je Vinted Go seriózny?

Áno. Vinted Go je vlastná prepravná sieť Vinted, ktorú prevádzkuje spoločnosť Vinted Go, UAB vo Vilniuse v Litve vo Francúzsku, Belgicku, Holandsku, Španielsku, Portugalsku a Fínsku.

### Ako dlho trvá doručenie cez Vinted Go?

Podmienky Vinted Go cielia na 3 až 6 pracovných dní od podania po doručenie na vaše výdajné miesto. Kupujúci sú žiadaní počkať až 25 pracovných dní, kým nahlásia balík na Vinted ako stratený; len čo je označený ako doručený alebo vyzdvihnutý, máte 2 dni na nahlásenie problému v konverzácii objednávky.

### Má Vinted Go telefónne číslo na zákaznícku podporu?

Len pre pomoc pri boxe: +31 20 793 2587 v Holandsku a Belgicku, tlačidlo „?“ na obrazovkách boxov vo Francúzsku, Belgicku, Holandsku a Španielsku, alebo živý chat cez QR kód „Obter ajuda“ (7:00 – 22:00) v Portugalsku. Všetky problémy s objednávkou sa riešia cez podporu Vinted.

### Prečo mi nefunguje sledovanie Vinted Go?

Po podaní môže trvať až 48 hodín, kým sa sledovanie zobrazí; skontrolujte, či ste zadali sledovacie číslo, a nie kód na vyzdvihnutie (ktorý sa začína veľkým písmenom), a majte na pamäti, že Vinted Go prestáva zobrazovať sledovanie šesť mesiacov po vytvorení štítku.

:::sources
- [Vinted Go: Frequently Asked Questions](https://vintedgo.com/en/faq?country=fr&region=europe) – kód na vyzdvihnutie, 7 dní, iné miesto nablízku, 25 pracovných dní, 2-dňové nahlásenie, medzery v časovej osi, telefón pri boxe
- [Vinted Go: Frequently Asked Questions (Netherlands)](https://vintedgo.com/en/faq?country=nl&region=europe) – telefónna linka pri boxe pre Holandsko a Belgicko
- [Vinted Go: Terms and Conditions for Delivery Services](https://vintedgo.com/en/terms-and-conditions?country=fr&region=europe) – spoločnosť, typy miest, pokusy o doručenie domov, 3 až 6 pracovných dní, pripomienka, platené Pickup Extension, poškodenie v boxe, reklamácie cez Vinted
- [Vinted Go: Shipping service, trusted by millions of Vinted users](https://vintedgo.com/en?country=fr&region=europe) – krajiny, štart v roku 2022
- [Vinted Go: Track your parcel](https://vintedgo.com/en/tracking) – sledovací formulár, jazyky webu, stavy, hlásenie pri nenájdení
- [Vinted: Comment suivre un colis ?](https://www.vinted.fr/help/100) – číslo v konverzácii, 48 hodín, 25 pracovných dní, doručené ale nedostané
- [Vinted: Envoi avec Vinted Go](https://www.vinted.fr/help/1110) – trasy, doručenie domov Uber Direct, dostupnosť
- [Vinted: Récupérer un colis](https://www.vinted.fr/help/1601) – nevyzdvihnutý balík, zrušenie objednávky a vrátenie peňazí
- [Vinted: Comment utiliser les consignes Vinted Go ?](https://www.vinted.fr/help/1109) – telefonická podpora pri boxe, 2 a 14 dní
- [Vinted: Hulp met een Vinted Go locker](https://www.vinted.nl/help/1109) – tlačidlo „?“ v Holandsku
- [Vinted: Ayuda en las taquillas de Vinted Go](https://www.vinted.es/help/1109) – telefonická podpora pri boxe v Španielsku
- [Vinted: Envio Vinted Go](https://www.vinted.pt/help/1110) – živý chat pri boxe v Portugalsku, 7:00 – 22:00
- [Vinted: Le colis n'est pas arrivé](https://www.vinted.fr/help/657) – balík nie je na mieste, Vinted osloví dopravcu
- [Vinted: Comment repérer et signaler les tentatives d'hameçonnage et d'escroquerie ?](https://www.vinted.fr/help/628) – phishing cez SMS, phishing@vinted.com
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – čo Peek číta z Vinted Go, šesťmesačný limit
:::
