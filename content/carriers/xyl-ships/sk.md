---
title: XYL-Ships sledovanie: čísla NUDE a XLWL a stavy
description: Sledujte zásielku XYL-Ships (FXYL) z Číny: tvary čísel NUDE a XLWL, význam prepravných a doručovacích stavov, tiché pauzy a na koho sa obrátiť.
slug: xyl-ships-sledovanie-zasielok
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, uvádzaný aj ako FXYL) je čínsky poskytovateľ cezhraničnej logistiky s kvalifikáciou predajného agenta leteckej prepravy uznanou Úradom civilného letectva Číny (CAAC) a IATA. Popri komerčnej leteckej, námornej, železničnej a cestnej preprave zabezpečuje cezhraničnú prepravu jednotlivých malých e-commerce balíkov z Číny do medzinárodných destinácií a odovzdáva ich miestnym poštovým alebo kuriérskym partnerom na konečné doručenie. Zásielku si môžete vyhľadať cez možnosť „Track Order“ na [xylships.com](https://xylships.com/), alebo vložením sledovacieho čísla do poľa vyššie.

## Sledovacie čísla XYL-Ships: formáty NUDE a XLWL

Sledovacie číslo si skontrolujte v e-maile internetového obchodu o odoslaní alebo na stránke histórie objednávok. Malé balíky XYL-Ships zvyčajne nesú 16- alebo 17-znakový alfanumerický kód začínajúci na `NUDE`, `XLWL` alebo `FXLP` a končiaci na `EX`, `EXP` alebo `DH`:

| Formát (vymyslený) | Čo to je |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 číslic a `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 číslic a `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 číslic a `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 číslic a `DH`. |

Keďže sú tieto kódy príznačné pre XYL-Ships, nekolidujú s národnými poštovými čiarovými kódmi. Ak vám obchod namiesto toho dal medzinárodné poštové sledovacie číslo S10 (dve písmená, deväť číslic a dve písmená krajiny, napríklad `CN`) alebo kód konkrétneho kuriéra, pozrite si [formáty sledovacích čísel](guide:tracking-number-formats), aby ste zistili, ktorému dopravcovi patrí.

## Čo znamenajú sledovacie stavy XYL-Ships

XYL-Ships zverejňuje svoje sledovacie míľniky v angličtine a sleduje balík od počiatočného triedenia v Číne cez hlavnú linkovú prepravu až k miestnemu distribučnému partnerovi v cieľovej krajine:

| XYL-Ships uvádza | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships prijal a naskenoval balík vo svojom východiskovom triediacom centre. | „In transit“ |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Pohyb cez východiskové triediace sklady pred odovzdaním na hlavnú prepravu. | „In transit“ |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Odovzdané medzinárodnému dopravcovi hlavnej linky, odoslané z Číny a doručené do prijímacieho centra cieľovej krajiny. | „In transit“ |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Let s balíkom odletel a potom pristál, ešte pred colnicou. | „In transit“ |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Na hraničnej colnici cieľovej krajiny; prebieha dovozné colné konanie. | „At customs“ |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Colnica balík zadržiava alebo kontroluje a zatiaľ ho neuvoľnila (prvé hlásenie sa opakuje každý deň, kým zostáva zadržaný). | „At customs“ |
| `Customs clearance delayed: … in duties pending payment` | Colnica balík zadržiava, kým nebudú uhradené clá uvedené v hlásení (suma a jej mena). | „At customs“ |
| `Arriving at the local sorting warehouse` | V triediacom sklade cieľovej krajiny, po dovoznom colnom konaní. | „In transit“ |
| `Released and the package is being transferred`, `Package is being transferred locally` | Prepustené do cieľovej krajiny a presúva sa do miestnej vnútroštátnej prepravy. | „In transit“ |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Odovzdané spracovateľskému oddeleniu miestneho doručovacieho partnera a odoslané do jeho tranzitného uzla. | „In transit“ |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Roztriedené v regionálnom tranzitnom uzle a prepravené do vášho cieľového mesta na miestne odovzdanie. | „In transit“ |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Miestny doručovací kuriér už balík má, hoci rozvozová trasa sa ešte nezačala. | „In transit“ |
| `Parcel currently being delivered` | Dnes na rozvozovej trase miestneho kuriéra. | „Out for delivery“ |
| `Delivered` | Zaznamenané ako doručené na vašu cieľovú adresu. | „Delivered“ |

Všimnite si dva ľahko zameniteľné riadky ku koncu cesty. `Arriving at the destination city, about to distribute to the post office` znamená, že balík sa odovzdáva do miestnej poštovej alebo partnerskej siete, nie že na vás čaká na vyzdvihnutie pri priehradke na pošte. Podobne `The courier has received this parcel for delivery and will set a delivery time shortly` stále ostáva v stave „In transit“, pretože žiadna rozvozová trasa ešte nezačala — počkajte na `Parcel currently being delivered`, aby ste v daný deň očakávali doručenie.

## Ako funguje cezhraničné doručovanie XYL-Ships

Na [xylships.com](https://xylships.com/) XYL-Ships predstavuje komerčnú leteckú prepravu (vrátane vnútroštátnej 6-hodinovej a 12-hodinovej prémiovej leteckej prepravy a FBA konsolidácie od dverí k dverám), námornú kontajnerovú konsolidáciu, železničnú a cestnú prepravu a cezhraničné spracovanie jednotlivých malých e-commerce balíkov — s uvedením zákazníckeho prípadu pri jednotlivých malých balíkoch s 99% dokončením do 20 dní.

**Miestne doručenie na poslednej míli.** Ako ukazujú vlastné sledovacie riadky XYL-Ships, len čo balík dorazí do cieľovej krajiny, odovzdá sa miestnemu prepravnému partnerovi alebo pošte na konečné doručenie.

**Pravidlá doručovania a chýbajúce podrobnosti.** `xylships.com` nezverejňuje počet pokusov o doručenie príjemcovi, pravidlá balíkoboxov, úložné lehoty, záruky prepravného času ani lehoty na reklamácie. Keď balík vstúpi do vašej krajiny, skutočné postupy pri doručení (zanechanie u suseda, na bezpečnom mieste alebo počet dní uloženia na oznámení o uložení) závisia od toho, ktorý miestny poštový alebo kuriérsky partner doručenie dokončí.

**Dovozné clá a colnica.** Keďže zásielky XYL-Ships pochádzajú z Číny, balíky vstupujúce do EÚ, Spojeného kráľovstva, USA alebo iných regiónov podliehajú pravidlám dovoznej DPH a ciel vašej krajiny. Pri zásielkach vstupujúcich do EÚ pamätajte, že pri balíkoch do €150 platí clo €3 za každý druh tovaru a ďalej manipulačný poplatok EÚ €2 za každý druh tovaru bez ohľadu na hodnotu. Pozrite si [balíky zadržané na colnici](guide:customs), ako colné kontroly v cieľovej krajine ovplyvňujú doručenie.

## Balík XYL-Ships uviazol, neaktualizuje sa alebo nedorazil

Ak ste kúpili tovar z internetového obchodu odoslaný cez XYL-Ships, vaším zmluvným partnerom a hlavným kontaktom pri meškaniach, vrátení peňazí alebo náhradných objednávkach je predávajúci.

**Dlhé ticho počas prepravy.** Viacdňové prestávky medzi `Departed from origin transportation center` a `Arrived at destination transportation center` sú bežné, kým balíky čakajú na lety, colné odbavenie a vstupné skeny v cieľovej krajine. Pozrite si [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating).

**Žiadne miestne sledovacie číslo v Peeku.** Peek sleduje balík cez miestneho partnera pod vaším číslom `NUDE` alebo `XLWL` a nezobrazuje žiadne samostatné miestne číslo. Ak doručenie zlyhá a potrebujete názov alebo číslo miestneho partnera, opýtajte sa predávajúceho.

**Označené `Delivered`, ale nikde sa nenachádza.** Najprv skontrolujte poštovú schránku, verandu, recepciu budovy a susedov. Ak sa stále neobjaví, okamžite to oznámte predávajúcemu a požiadajte o potvrdenie o doručení. Pozrite si [doručené, ale nedorazilo](guide:delivered-not-received).

**Poškodené, stratené alebo vrátené.** Odložte si fotografie poškodeného obalu a hneď kontaktujte obchod, alebo otvorte spor v rámci ochrany kupujúcich u platobnej služby či trhoviska skôr, než vyprší lehota vašej objednávky. Pozrite si [poškodený balík](guide:damaged-parcel), [stratený balík](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontaktovanie XYL-Ships (a prečo sa najprv opýtať predávajúceho)

`xylships.com` je firemný špedičný web s minimálnymi údajmi pre spotrebiteľskú podporu:

- **E-mail:** `fzxyl9527@163.com` (jediný kontakt uvedený v päte [xylships.com](https://xylships.com/)).
- **Telefón, adresa a reklamačný portál:** nezverejnené na `xylships.com`.

Keďže XYL-Ships spolupracuje s firemnými odosielateľmi, a nie s jednotlivými maloobchodnými príjemcami, pri chýbajúcich balíkoch, chybách v adrese alebo vrátení peňazí kontaktujte najprv e-shop alebo trhovisko — obchodník má priamy prístup k svojmu prepravnému účtu a procesom ochrany kupujúcich.

> K nečakaným SMS alebo e-mailom, ktoré od vás žiadajú kliknutie na platobný odkaz na „odblokovanie“ alebo „preplánovanie“ balíka XYL-Ships, pristupujte s podozrením. Akúkoľvek skutočnú colnú platbu si overte priamo v poštovej službe alebo na colnom úrade vašej krajiny, nikdy nie cez neoverenú textovú správu. Pozrite si [podvodné SMS o doručení](guide:delivery-scam-texts).

## Sledovanie balíka XYL-Ships cez Peek

[Peek](/) automaticky a s vysokou istotou rozpozná sledovacie čísla `NUDE` (`NUDE` + 10 číslic + `EX`), `XLWL` (`XLWL` + 10 číslic + `EX` alebo `EXP`) a `FXLP` (`FXLP` + 10 číslic + `DH`) ako XYL-Ships. Keďže XYL-Ships nepoužíva v Peeku špecifické sledovacie URL dopravcu, vložte namiesto odkazu samotné sledovacie číslo; ak budete niekedy potrebovať vybrať dopravcu ručne, klepnite pri pridávaní na „Change“ alebo na obrazovke balíka na „Change carrier“ a zvoľte XYL-Ships (vyhľadanie „FXYL“ ho tiež nájde).

Peek číta sledovací JSON zdroj XYL-Ships priamo a zobrazuje fázu („In transit“, „At customs“, „Out for delivery“ alebo „Delivered“), anglické opisy skenov XYL-Ships, miesto skenu, ak ho zdroj obsahuje, a časové pečiatky s explicitnými posunmi časových pásiem (zobrazené v časovom pásme vášho zariadenia). Peek vynecháva adresné polia odosielateľa aj interné zákaznícke referencie. Nezobrazuje očakávaný dátum, hmotnosť, číslo miestneho dopravcu ani fotografiu doručenia. Kým je balík na ceste, trasa na vašej vlastnej mape môže končiť v meste príjemcu; zdieľané odkazy toto mesto nezobrazujú.

Keď máte balík v Peeku otvorený, alebo v deň jeho doručenia so zapnutými upozorneniami, Peek kontroluje aktualizácie až každých 10 minút; v deň, keď XYL-Ships zobrazuje `Parcel currently being delivered`, každé 2 minúty od 6:00 podľa hodín najnovšieho skenu XYL-Ships, kým odpovedá vlastný sledovací systém XYL-Ships. Inak Peek kontroluje každú hodinu. Po 12 hodinách iba so stavom „Label created“ alebo „Received by carrier“, alebo po dvoch dňoch bez správ, kontroluje každú hodinu bez ohľadu na to, ako ho sledujete, a po siedmich dňoch v stave „Label created“ každých 6 hodín. Keď sledovací systém XYL-Ships neodpovedá a Peek sleduje balík len cez sledovacie služby, kontroluje každú hodinu, každé 3 hodiny po tichom dni a až každých 15 minút v deň výjazdu na doručenie, kým ho máte otvorený alebo máte zapnuté upozornenia. Keď má balík vypnuté oznámenia a nikto za poslednú hodinu neotvoril Peek ani odkaz balíka, Peek ho kontroluje každých 6 hodín, aj keď je balík v rozvoze.

Keď je najnovší sken štyri dni starý a balík je stále v stave „Label created“, „Received by carrier“ alebo „In transit“, Peek ho označí dňom toho skenu, napríklad „No tracking update since Mon 12 Oct“. Na stránke balíka potom stojí „Parcels often go quiet on long flights, at customs or over a weekend.“. Po troch týždňoch bez nového skenu uvádza „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“. Balík, ktorý je stále v stave „Label created“, nedostane ani jednu z týchto poznámok: Peek napíše „The sender hasn’t handed it to XYL-Ships yet.“

Môžete si zvoliť predvoľby upozornení pre „Every scan“, „Important steps“ alebo „Delivery only“. Peek len monitoruje sledovanie a nedokáže uviesť miestneho dopravcu ani za vás kontaktovať XYL-Ships.

## Otázky o sledovaní XYL-Ships

### Čo je XYL-Ships (FXYL)?

XYL-Ships International Logistics je čínsky špeditér a cezhraničný e-commerce prepravca s kvalifikáciami leteckého agenta CAAC a IATA. Obchodníci ho využívajú na presun malých balíkov z Číny pred odovzdaním miestnym dopravcom vo vašej krajine.

### Čo znamenajú sledovacie čísla `NUDE...EX` a `XLWL...EX`?

Obe predpony sú sledovacie formáty XYL-Ships: `NUDE` alebo `XLWL` nasledované 10 číslicami a `EX` (alebo `EXP` na niektorých balíkoch `XLWL`). Vložte celý kód do Peeku alebo do poľa Track Order na [xylships.com](https://xylships.com/).

### Prečo moje sledovanie XYL-Ships uvádza `about to distribute to the post office`?

Znamená to, že balík dorazil do vášho cieľového mesta a odovzdáva sa miestnemu poštovému alebo doručovaciemu partnerovi na doručenie na poslednej míli. Skôr než budete v ten deň očakávať doručenie, počkajte na `Parcel currently being delivered`.

### Kto doručuje balíky XYL-Ships v mojej krajine?

XYL-Ships po príjme v cieľovej krajine odovzdáva balíky miestnemu prepravnému partnerovi alebo poštovej službe a jeho sledovacie riadky tohto miestneho dopravcu neuvádzajú; Peek nezobrazuje žiadne druhé sledovacie číslo. Ak doručenie zlyhá, požiadajte predávajúceho o údaje miestneho dopravcu.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – kvalifikácie predajného agenta leteckej prepravy CAAC a IATA, letecká, námorná, železničná, cestná preprava a cezhraničné služby pre jednotlivé malé balíky, vyhľadanie Track Order a kontaktný e-mail `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – rozpoznávanie formátov `NUDE`, `XLWL` a `FXLP`, alias FXYL, integrácia JSON sledovania, mapovanie živých anglických stavov, vynechané polia a frekvencia obnovy
:::
