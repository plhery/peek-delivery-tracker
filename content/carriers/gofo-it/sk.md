---
title: Sledovanie GOFO Italy: čísla GFIT, stavy a sťažnosti
description: Sledujte balík GOFO Italy (CIRRO Parcel Italy): čísla GFIT a CIIT, preklady talianskych stavov, zmeškané doručenia, 30-dňové pravidlo EÚ a sťažnosti AGCOM.
slug: gofo-italy-sledovanie-zasielok
published: 2026-12-03
updated: 2026-12-03
---

GOFO Italy (uvádzané aj ako CIRRO Parcel Italy, prevádzkované spoločnosťou GOFO Italia s.r.l.) je vnútroštátna doručovacia sieť GOFO po celom Taliansku. Sledujte balík `GFIT` alebo `CIIT` v talianskom sledovaní GOFO Express na gofo.com, alebo vložte sledovacie číslo do poľa vyššie. Ak číslo ešte nemáte, pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number).

## Sledovacie číslo GOFO: ako vyzerá

Toto sú tvary, ktoré Peek zaraďuje pod GOFO Italy, veľkými aj malými písmenami:

| Tvar | Vymyslený príklad |
| --- | --- |
| GFIT a 13 číslic | `GFIT4829105736284` |
| GFIT a 14 číslic | `GFIT48291057362848` |
| CIIT a 13 číslic | `CIIT4829105736284` |
| CIIT a 14 číslic | `CIIT48291057362841` |

Ďalšie siete GOFO používajú rovnaký vzor s vlastným kódom krajiny po `GF` alebo `CI`. Čísla `GFFR` a `CIFR` patria [GOFO France](carrier:gofo-fr), `GFNL` patrí GOFO Netherlands a `GFES` patrí GOFO Spain. `GFUS` so 14 číslicami, `GF` len s 13 alebo `CR` s 12 patria [GOFO Express](carrier:gofo) v Spojených štátoch, samostatnej sieti, a `GFCA` so 14 číslicami patrí [GOFO Canada](carrier:gofo-ca). Číslo začínajúce na `GFIT`, ktoré má 12 alebo 15 číslic, Peek pod GOFO Italy nezaraďuje: skontrolujte ho, či neobsahuje preklep. Viac o rozlišovaní tvarov: [formáty sledovacích čísel](guide:tracking-number-formats).

## Stavy sledovania GOFO: čo znamenajú talianske výrazy

Peek číta talianske sledovanie GOFO, takže skeny sa zobrazujú v talianskych slovách GOFO bez ohľadu na váš jazyk. Obvyklé stavy v poradí, v akom sa pri balíku objavujú:

| Slová GOFO | Čo to znamená pre vás |
| --- | --- |
| `Il pacco è in fase di preparazione da parte del mittente e ci sarà presto consegnato` | Odosielateľ balík pripravuje a čoskoro ho odovzdá GOFO. |
| `Registrato presso il centro di trasferimento` | Naskenované v prekladacom centre GOFO. |
| `Il pacco ha lasciato il centro di smistamento` | Balík opustil triediace centrum GOFO. |
| `Arrivato alla struttura di destinazione regionale GOFO` | Dorazil do regionálneho strediska GOFO pre vašu oblasť. |
| `Preparazione alla consegna` | Pripravuje sa na depe pred odchodom kuriéra. |
| `Il corriere è fuori per la consegna` | Na rozvoze s kuriérom. |
| `Consegna fallita, tipo:Destinatario assente` | Nedoručené: nikto nebol doma. |
| `Consegna fallita, tipo:L'indirizzo è errato` | Nedoručené: adresa je nesprávna. |
| `Il pacco è stato restituito al centro di smistamento` | Späť v triediacom centre GOFO po doručení, ktoré nevyšlo. |
| `Consegnato` | Doručené. |

Dva riadky ľudí často mätú. Kým po prvom riadku nenasleduje ďalší sken, GOFO balík nemá a Peek ho zobrazuje ako „Label created“. A `Il pacco è stato restituito al centro di smistamento` neznamená, že sa balík vracia do obchodu: je späť v triediacom centre GOFO a Peek ho zobrazuje ako „Needs attention“. Doručenie sa v každom jazyku zobrazuje samotné ako `Consegnato`: vlastný doručovací riadok GOFO môže obsahovať viac informácií vrátane údajov o príjemcovi, ktoré Peek vynecháva.

Sledovanie GOFO tiež radí balíky do širších kategórií. `Avviso` je problém označený GOFO, ktorý Peek zobrazuje ako „Needs attention“; samo o sebe to neznamená, že prebehol pokus o doručenie. `Restituito` označuje balík vracajúci sa odosielateľovi, zobrazený ako „Returned to sender“.

Ak váš balík odovzdal GOFO Italy dopravca [YunExpress](carrier:yunexpress), vlastné sledovanie YunExpress môže preposielať skeny GOFO v angličtine: `Preparing for delivery` na depe pred odchodom kuriéra a `Package departed from sorting center` popri talianskom `Il pacco ha lasciato il centro di smistamento`.

## Balík GOFO oneskorený, zmeškaný, stratený alebo poškodený

**Nehýbe sa.** Peek sa naďalej pýta GOFO. Ak uplynú štyri dni bez nového skenu predtým, ako je balík na rozvoze, stránka balíka v Peek na to upozorní a odkáže na stránku pomoci GOFO Italy („Get help from GOFO Italy“). Ak sa zobrazuje len riadok o príprave odosielateľom, stránka namiesto toho od nasledujúceho dňa uvádza „The sender hasn’t handed it to GOFO Italy yet.“. Pozrite aj [prečo sa sledovanie prestáva aktualizovať](guide:tracking-not-updating).

**Zmeškané doručenie.** Po `Consegna fallita, tipo:Destinatario assente` alebo `Consegna fallita, tipo:L'indirizzo è errato` zobrazí Peek „Delivery attempted“, rovnako ako po neúspešnom pokuse s akýmkoľvek iným dôvodom za `tipo:`. Čo bude nasledovať, závisí od GOFO: pozrite si [zmeškané doručenia](guide:missed-delivery), čo skontrolovať.

**Oneskorený.** Podľa spotrebiteľských pravidiel EÚ musí obchod dodať tovar do 30 dní, ak ste sa nedohodli na inom termíne. Ak tak neurobí, dajte mu dodatočnú primeranú lehotu; ak uplynie aj tá, môžete objednávku zrušiť a dostať peniaze späť.

**Označené `Consegnato`, ale balík nikde nie je.** Za doručenie objednávky zodpovedá obchod: je na obchode, aby kontaktoval dopravcu a preukázal, že balík bol doručený, a ak to nedokáže, poslal tovar znova alebo vám vrátil peniaze. Čo skontrolovať okolo domu najskôr, pozrite [doručené, ale nedostané](guide:delivered-not-received).

**Poškodený.** Obchod zodpovedá za akékoľvek poškodenie od odoslania až do chvíle, keď balík prevezmete, preto ho podľa možnosti skontrolujte pred kuriérom. Ak je škatuľa viditeľne poškodená, taliansky poštový regulátor AGCOM uvádza, že ju môžete odmietnuť alebo prevziať s výhradou. Viac v [poškodené balíky](guide:damaged-parcel).

## Ako sa sťažovať na doručenie GOFO Italy

Začnite v obchode, ktorý balík poslal, pretože zodpovedá za doručenie. Pre sťažnosť priamo proti dopravcovi stanovuje AGCOM, taliansky komunikačný regulátor, jediný postup pre poštových prevádzkovateľov, pričom balíky do 31,5 kg sa počítajú ako poštové:

1. Pošlite prevádzkovateľovi písomnú sťažnosť na formulári z jeho webu alebo na formulári, ktorý si vyžiadate e-mailom. Musí odpovedať do 45 dní.
2. Ak vás odpoveď neuspokojí alebo žiadna nepríde do 45 dní, požiadajte prevádzkovateľa o zmierovacie konanie (conciliation). To končí do 60 dní.
3. Ak zlyhá aj to, máte 90 dní na to, aby ste požiadali AGCOM o vyriešenie sporu pomocou Formulario CP. AGCOM rozhodne do 150 dní a jeho rozhodnutie je záväzné pre obe strany.

AGCOM môže nariadiť vrátenie peňazí alebo náhrady stanovené pravidlami, nie náhradu škody; o tú, rovnako ako kedykoľvek v priebehu, sa môžete namiesto toho obrátiť na súd. Ak prevádzkovateľ na vašu sťažnosť alebo žiadosť o zmier neodpovie, nahláste to na Portale delle segnalazioni úradu AGCOM. Kontaktné centrum AGCOM odpovedá od pondelka do piatka od 10:00 do 14:00 na čísle 800.185060 z pevnej linky alebo 081.750750 z mobilu či zo zahraničia.

## Zákaznícky servis GOFO Italy

Stránka pomoci GOFO Italy je na jej talianskom webe gofo.com a Peek na ňu odkazuje ako „Get help from GOFO Italy“, keď uplynú štyri dni bez nového skenu po tom, čo GOFO balík dostal, a predtým, ako je na rozvoze. Spoločnosť za ňou stojaca, GOFO Italia s.r.l., má sídlo na adrese Via Juan Manuel Fangio 11, 20045 Lainate (MI). Majte poruke číslo `GFIT` alebo `CIIT` a číslo objednávky.

## Sledovanie balíka GOFO Italy v Peek

[Peek](/) rozpozná čísla `GFIT` a `CIIT` sám. Môžete tiež vložiť odkaz z talianskej sledovacej stránky GOFO (na gofo.com alebo gofoexpress.it s `id=` a číslom).

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, číta Peek talianske sledovanie GOFO až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď GOFO naskenuje balík do rozvozu, kým odpovedá vlastné sledovanie GOFO (len cez sledovacie služby každú hodinu, po dni bez správ každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. Po dvoch dňoch bez správ (12 hodín, kým balík stále zobrazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ každých 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík na rozvoze. Zobrazuje stav, históriu s miestom, ktoré GOFO uvádza pri každom skene, čas doručenia a tieto miesta na mape, a môže vás upozorňovať na každý sken, len na dôležité kroky alebo len v deň doručenia. Tam, kde GOFO uvedie len kód depa alebo krajinu, sken žiadne miesto neukazuje. Kým GOFO neuvedie prvý sken, zobrazuje Peek „Waiting for GOFO Italy“ a ďalej sa pýta, namiesto toho, aby číslo hneď označil za neznáme. Ak GOFO číslo nepozná ani o dva dni neskôr a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz. Ak GOFO zásielku uvádza, ale ešte ju nenaskenovala, číslo pozná: Peek kontroluje ďalej a zobrazuje „Waiting for GOFO Italy“ bez výzvy na kontrolu čísla. Peek zobrazuje očakávaný dátum doručenia GOFO, kým balík nie je na rozvoze, doručený, vrátený alebo na výdajnom mieste; neukazuje hmotnosť a vynecháva fotografie z doručenia aj oznámenia GOFO. Nemôže za vás kontaktovať GOFO ani obchod.

## Otázky k sledovaniu GOFO

### Ako sledovať balík GOFO Italy pomocou čísla GFIT alebo CIIT?

Vložte svoje číslo `GFIT` alebo `CIIT` (13 alebo 14 číslic) do poľa vyššie alebo ho zadajte na gofo.com. Peek zobrazuje fázu doručenia a zároveň zachováva talianske skenovacie riadky GOFO — napríklad `Il corriere è fuori per la consegna` znamená na rozvoze s kuriérom.

### Je GOFO Express Italy to isté ako CIRRO Parcel Italy?

Áno, pre sledovanie v Taliansku: zoznam dopravcov Peek indexuje GOFO Italy pod alternatívnym názvom CIRRO Parcel Italy. Štítok spomínajúci len „Cirro“ môže patriť aj francúzskej alebo holandskej sieti GOFO.

### Čo znamená „Il pacco è stato restituito al centro di smistamento“?

Znamená to, že sa balík vrátil do triediaceho centra GOFO po neúspešnom pokuse o doručenie (napríklad `Destinatario assente`), nie že sa už vracia do obchodu. Peek ho označuje ako „Needs attention“, zatiaľ čo `Restituito` znamená návrat odosielateľovi.

### Je GOFO Italy seriózny dopravca?

Talianska spoločnosť GOFO je GOFO Italia s.r.l., registrovaná v Lainate (Miláno). V rozhodnutí Determina n. 12/26/DSP (2. septembra 2026) poštový regulátor AGCOM zaznamenal tri údajné porušenia oznámené 17. júna 2026; GOFO uznala a zaplatila znížené pokuty za obvinenia týkajúce sa charty služieb a postupu riešenia sporov, zatiaľ čo obvinenie týkajúce sa oprávnenia napadla.

### Čo môžem robiť, ak môj balík GOFO Italy mešká, je poškodený alebo sa stratil?

Začnite v obchode: podľa pravidiel EÚ musí doručiť do 30 dní, ak nie je dohodnuté inak, a preukázať doručenie, ak balík označený `Consegnato` nikdy nedorazil. Proti samotnému dopravcovi (pri balíkoch do 31,5 kg) pošlite písomnú sťažnosť (45-dňová lehota na odpoveď), potom zmierovacie konanie (60 dní) a Formulario CP úradu AGCOM (90 dní), alebo zavolajte na AGCOM na číslo 800.185060 / 081.750750. Viac v [stratené balíky](guide:lost-parcel).

:::sources
- [AGCOM: Determina n. 12/26/DSP](https://www.agcom.it/sites/default/files/provvedimenti/determina/2026/Determina%20arch%20parziale%2012_26_DSP%20-%20Gofo%20pdf.pdf) – GOFO Italia s.r.l., sídlo v Lainate, konanie AGCOM z roku 2026 a pokuta zaplatená v zníženej výške (2. septembra 2026)
- [AGCOM: FAQ contenzioso tra utenti e operatori postali](https://www.agcom.it/faq-contenzioso-tra-utenti-e-operatori-postali) – sťažnosť do 45 dní, zmier do 60, Formulario CP do 90, balíky do 31,5 kg, poškodené balíky, kontaktné centrum
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – doručenie do 30 dní, dodatočná lehota, poškodenie do prevzatia
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – obchod preukazuje doručenie, kontrola balíka pri prevzatí
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel, odkazy, talianske texty a kategórie skenov, anglické prenosy YunExpress, CIRRO Parcel Italy, čo Peek zobrazuje a vynecháva
:::
