---
title: Sledovanie GOFO France: čísla GFFR, stavy a pomoc
description: Sledujte balík GOFO vo Francúzsku: ako vyzerajú čísla GFFR a CIFR, čo znamenajú francúzske stavy GOFO a koho sa pýtať pri meškaní či strate.
slug: gofo-france-sledovanie-zasielok
published: 2026-10-11
updated: 2026-11-20
---

GOFO France je francúzska sieť spoločnosti GOFO, balíkového dopravcu so sieťami vo viacerých krajinách, a doručuje balíky v rámci Francúzska. Zoznam dopravcov v Peeku ju pozná aj ako CIRRO Parcel France. Jej sledovacie čísla sa začínajú na `GFFR` alebo `CIFR`: sledujte ich na francúzskej sledovacej stránke GOFO, na gofo.com alebo číslo vložte do poľa vyššie. Ešte nemáte číslo? Pozrite si, [ako nájsť sledovacie číslo](guide:find-tracking-number).

## Sledovacie číslo GOFO: ako vyzerá

Toto sú tvary, ktoré Peek zaraďuje pod GOFO France, veľkými aj malými písmenami:

| Tvar | Vymyslený príklad |
| --- | --- |
| GFFR a 13 číslic | `GFFR1234567890123` |
| GFFR a 14 číslic | `GFFR48291736058418` |
| CIFR a 13 číslic | `CIFR1234567890123` |
| CIFR a 14 číslic | `CIFR12345678901234` |

Vlastná referencia obchodu môže zastúpiť číslo: `PK` a 20 číslic, niekedy písané so spojovníkmi, napríklad `PK-1234567890123456789-0` (vymyslený príklad). Sledovanie GOFO France odpovedá aj na tieto referencie a GOFO ich uchováva popri vlastnom nákladnom liste `GFFR` alebo `CIFR`.

Ďalšie siete GOFO nasledujú rovnaký vzor s vlastným kódom krajiny za `GF` alebo `CI`. Čísla `GFIT` alebo `CIIT` patria k [GOFO Italy](carrier:gofo-it), `GFNL` alebo `CINL` k GOFO Netherlands a `GFES` alebo `CIES` k GOFO Spain. `GFUS` so 14 číslicami, `GF` len s 13 číslicami alebo `CR` s 12 číslicami patria k [GOFO Express](carrier:gofo) v Spojených štátoch, samostatnej sieti, a `GFCA` so 14 číslicami ku [GOFO Canada](carrier:gofo-ca). Žiadne z nich nie je číslom GOFO France. Viac o rozlišovaní tvarov: [formáty sledovacích čísel](guide:tracking-number-formats).

## Stavy sledovania GOFO: čo znamenajú francúzske slová

Peek číta francúzske sledovanie GOFO, takže skeny sa zobrazujú vo francúzskom znení GOFO bez ohľadu na váš jazyk. Obvyklé stavy v poradí, v akom nimi balík prechádza:

| GOFO uvádza | Čo to znamená pre vás |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | Obchod pripravuje balík; GOFO ho ešte nemá. |
| `Expédition en transit vers GOFO` | Na ceste do GOFO, ktoré ho ešte neprijalo. |
| `Arrivé au site de prise en charge` | Na príjmovom mieste GOFO: prvý vlastný sken GOFO. |
| `Votre colis a été pris en charge au centre de tri` | Naskenovaný v triediacom centre GOFO. |
| `Colis en cours d'acheminement` | Na ceste medzi prevádzkami GOFO. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | V regionálnej pobočke GOFO pre vašu oblasť, ktorá ho doručí. |
| `Le chauffeur est en route pour la livraison` | Na ceste s vodičom. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Nedoručené: nikto nebol doma. |
| `Livré` | Doručené. |

Prvé dva riadky ľudí často mätú: kým sa neobjaví `Arrivé au site de prise en charge` alebo sken triediaceho centra, GOFO balík nemá a Peek ho zobrazuje ako „Label created“. Doručenie sa v každom jazyku zobrazuje len ako `Livré`: vlastný riadok doručenia GOFO môže obsahovať viac údajov vrátane informácií o príjemcovi, ktoré Peek vynecháva.

Sledovanie GOFO tiež triedi balíky do širších kategórií. `Alerte` je problém označený GOFO, ktorý Peek zobrazuje ako „Needs attention“; samo osebe to neznamená, že prebehol pokus o doručenie. `Retourné` je balík vracajúci sa odosielateľovi, zobrazený ako „Returned to sender“.

## Balík GOFO mešká, nezastihol vás, stratil sa alebo je poškodený

**Ako dlho to trvá?** GOFO uvádza, že balík sa zvyčajne doručí tri až päť pracovných dní po príchode do Francúzska a jeden až dva pracovné dni po tom, čo sledovanie ukáže „En cours de livraison“ (výraz GOFO, nie stav Peeku); presný čas doručenia GOFO nevie uviesť. Balík z krajín mimo EÚ musí najprv prejsť colným konaním: kým nie je zaregistrovaný v sklade GOFO, sledovanie sa nemusí pohnúť. O cle, DPH a manipulačnom poplatku 2 € za druh výrobku platnom od 1. novembra 2026 si pozrite [balíky zadržané na colnici](guide:customs).

**Nehýbe sa.** Peek sa GOFO ďalej pýta. Ak pred výjazdom balíka na doručenie uplynú štyri dni bez nového skenu, stránka balíka v Peeku to uvedie a odkáže na stránku pomoci GOFO France („Get help from GOFO France“). Ak je vidieť iba `Votre colis est en cours de préparation par l'expéditeur` alebo `Expédition en transit vers GOFO`, stránka od nasledujúceho dňa namiesto toho uvedie „The sender hasn’t handed it to GOFO France yet.“ GOFO vás žiada, aby ste ho kontaktovali, ak sa vo Francúzsku alebo v EÚ nič nezmení dlhšie ako päť pracovných dní. Pozrite si aj [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Zmeškané doručenie.** Po `Échec de la livraison, motif : Le destinataire n'est pas chez lui` zobrazí Peek „Delivery attempted“; neúspešný pokus s iným dôvodom za `motif :` sa zobrazí ako „Needs attention“. GOFO robí až tri pokusy o doručenie; ak zlyhajú, uloží balík vo svojom sklade na 14 dní: ozvite sa v tejto lehote, aby ste dohodli nové doručenie, inak sa balík vráti odosielateľovi. GOFO neponúka žiadne výdajné miesto, žiadnu zmenu dátumu doručenia ani vrátenie na požiadanie: ak chcete poslať späť balík, ktorý už nechcete, riešte to cez obchod. Keď nie ste doma, vodič môže balík nechať aj vo vašej poštovej schránke alebo u suseda: povedzte GOFO vopred, ak si to neželáte. Na zmenu adresy použite formulár zaslaný z cs@fr.gofo.com skôr, než bude balík odovzdaný vodičovi; ak ste ho nedostali alebo odkaz vypršal, kontaktujte GOFO rýchlo. Pozrite si [zmeškané doručenie](guide:missed-delivery), čo skontrolovať.

**Meškanie.** Podľa pravidiel EÚ pre spotrebiteľov musí obchod doručiť tovar do 30 dní, pokiaľ ste sa nedohodli na inom termíne. Ak tak neurobí, dajte mu primeranú dodatočnú lehotu; ak uplynie aj tá, môžete objednávku zrušiť a dostať peniaze späť.

**Označené ako `Livré`, ale balík tam nie je.** Najprv sa pozrite na doklad o doručení na sledovacej stránke GOFO: uvádza, kde bol balík zanechaný, niekedy aj s fotografiou (Peek ju nezobrazuje). Skontrolujte poštovú schránku, opýtajte sa susedov alebo správcu domu a potom to rýchlo nahláste GOFO; fotografie zovňajšku a vchodu vášho domu či budovy môžu urýchliť vyšetrovanie, nie sú však povinné. Za doručenie objednávky zodpovedá obchod: je na obchode, aby kontaktoval dopravcu a preukázal doručenie balíka, a ak to nedokáže, poslal tovar znova alebo vám vrátil peniaze. Viac v [doručené, ale nedostané](guide:delivered-not-received).

**Poškodené.** Obchod zodpovedá za akékoľvek poškodenie od odoslania až do chvíle, keď balík prevezmete, aj keď k nemu došlo počas prepravy. Kedykoľvek môžete, skontrolujte balík pred vodičom. Viac v [poškodené balíky](guide:damaged-parcel).

## Zákaznícka podpora GOFO France

Stránka pomoci GOFO France je na jej francúzskom webe gofo.com a Peek na ňu odkazuje ako „Get help from GOFO France“, keď balík, ktorý už má GOFO, pred výjazdom na doručenie zostane štyri dni bez nového skenu. K 10. novembru 2026 uvádzala pre príjemcov tieto kontakty:

- **Telefón:** +33 9 70 70 90 65, pondelok až piatok 9:00 – 18:00 okrem štátnych sviatkov;
- **E-mail:** cs@fr.gofo.com.

Kontaktujte GOFO ohľadom samotného doručenia: dokladu o doručení, nového pokusu, adresy. Pri meškajúcej, stratenej alebo poškodenej objednávke začnite u obchodu, ktorý ju poslal, keďže za doručenie zodpovedá obchod. Majte poruke svoje číslo `GFFR` alebo `CIFR` a číslo objednávky.

## Sledovanie balíka GOFO France cez Peek

[Peek](/) rozpozná čísla `GFFR` a `CIFR` sám. Môžete vložiť aj odkaz z francúzskej sledovacej stránky GOFO (na gofo.com alebo gofoexpress.fr s `id=` a číslom). Funguje aj referencia `PK`: Peek sa na ňu GOFO France opýta a pomenuje dopravcu, len čo GOFO číslo pozná.

Kým máte balík otvorený alebo v deň jeho doručenia so zapnutými oznámeniami, Peek číta francúzske sledovanie GOFO až každých 10 minút a až každé 2 minúty od 6:00 miestneho času v deň, keď GOFO naskenuje balík na výjazd na doručenie, kým odpovedá vlastné sledovanie GOFO (len cez sledovacie služby každú hodinu, po dni ticha každé 3 hodiny a v ten deň až každých 15 minút); inak každú hodinu. Po dvoch dňoch bez správ (12 hodinách, kým balík stále ukazuje „Label created“ alebo „Received by carrier“) kontroluje Peek každú hodinu a po siedmich dňoch bez správ v stave „Label created“ raz za 6 hodín. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze. Zobrazuje stav, históriu s miestom, ktoré GOFO uvádza pri každom skene, čas doručenia a tieto miesta na mape, a môže vás upozorňovať pri každom skene, len pri dôležitých krokoch alebo len v deň doručenia. Tam, kde GOFO uvedie len kód depa alebo krajinu, sken neukazuje žiadne miesto. GOFO uvádza miestny čas každého skenu a Peek ho prevádza do vášho časového pásma; na peektracker.com a v aplikáciách pre iPhone a Android ho uvádza posledný riadok pod históriou („Times are in your time zone: …“). Kým GOFO neuvedie prvý sken, zobrazuje Peek „Waiting for GOFO France“ a ďalej sa pýta namiesto toho, aby číslo hneď označil za neznáme. Ak GOFO ani po dvoch dňoch číslo nepozná a nič iné naň neodpovedalo, Peek na to upozorní a dodá, že sa zásielka zo zahraničia môže objaviť až po niekoľkých dňoch. V účte Peek sa potom číslo znova overí len 3 a 7 dní po pridaní a po 14 dňoch už nie, pokiaľ zásielku nikto neobnoví ani neotvorí jej odkaz. Ak GOFO zásielku eviduje, ale ešte ju nenaskenovalo, číslo pozná: Peek kontroluje ďalej a ukazuje „Waiting for GOFO France“ bez výzvy skontrolovať číslo. Peek zobrazuje očakávaný dátum doručenia GOFO, kým balík nie je na výjazde na doručenie, doručený, vrátený alebo na výdajnom mieste; nezobrazuje hmotnosť a vynecháva fotografie doručenia aj oznámenia GOFO. Nemôže za vás kontaktovať GOFO ani obchod.

## Otázky o sledovaní GOFO

### Čo znamená „Expédition en transit vers GOFO“?

Balík je na ceste do GOFO, ktoré ho ešte neprijalo. Ako ďalší nasleduje vlastný prvý sken GOFO: `Arrivé au site de prise en charge` alebo `Votre colis a été pris en charge au centre de tri`. Dovtedy Peek zobrazuje balík ako „Label created“.

### Je GOFO seriózny?

Áno. GOFO FRANCE je francúzska spoločnosť typu SAS zapísaná v registri Sirene úradu INSEE pod číslom Siren 978 559 839, aktívna od mája 2023 so sídlom v Marly-la-Ville (Val-d'Oise).

### Je GOFO to isté ako CIRRO Parcel?

Vo Francúzsku na účely sledovania áno: zoznam dopravcov v Peeku uvádza pri GOFO France aj názov CIRRO Parcel France. Sledovanie, ktoré uvádza len „Cirro“, môže znamenať francúzsku, taliansku alebo holandskú sieť GOFO, alebo vlastnú cezhraničnú linku Cirro, ktorá odovzdáva balíky národným poštám pod ich číslami.

### Čo môžem robiť, ak sa môj balík GOFO stratil?

Kontaktujte obchod. Podľa pravidiel EÚ zodpovedá za doručenie, kým sa balík nedostane k vám, takže ak nedokáže doručenie preukázať, musí tovar poslať znova alebo vám vrátiť peniaze. Viac v [stratené balíky](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefón, e-mail, pracovný čas; FAQ (vo francúzštine): dodacie lehoty, „En cours de livraison“, žiadny presný čas, colné odbavenie, sledovanie sa nehýbe, pokusy, sklad, schránka alebo sused, žiadne výdajné miesto, zmena dátumu ani vrátenie, formulár pre adresu a vypršaný odkaz, doklad o doručení, fotografie pre vyšetrovanie
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – manipulačný poplatok 2 € od 1. novembra 2026
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, aktívna od 26. mája 2023, sídlo v Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – doručenie do 30 dní, dodatočná lehota, poškodenie do prevzatia
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – obchod preukazuje doručenie, kontrola balíka pri doručení
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tvary čísel, referencie PK, odkazy, francúzske znenia skenov a kategórie, CIRRO Parcel France, čo Peek zobrazuje a vynecháva
:::
