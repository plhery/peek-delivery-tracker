---
title: XYL-Ships sledování: čísla NUDE a XLWL a stavy
description: Sledujte zásilku XYL-Ships (FXYL) z Číny: tvary čísel NUDE a XLWL, význam přepravních a doručovacích stavů, tiché pauzy a na koho se obrátit.
slug: xyl-ships-sledovani-zasilek
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, uváděný také jako FXYL) je čínský poskytovatel přeshraniční logistiky s oprávněním prodejního agenta letecké přepravy uznaným Úřadem civilního letectví Číny (CAAC) a IATA. Vedle komerční letecké, námořní, železniční a silniční přepravy přesouvá přeshraniční jednotlivé malé e-commerce zásilky z Číny do mezinárodních destinací a předává je místním poštovním nebo kurýrním partnerům ke konečnému doručení. Zásilku můžete vyhledat přes volbu „Track Order“ na [xylships.com](https://xylships.com/), nebo vložit sledovací číslo do pole výše.

## Sledovací čísla XYL-Ships: formáty NUDE a XLWL

Sledovací číslo vyhledejte v e-mailu e-shopu o odeslání nebo na stránce historie objednávek. Malé balíky XYL-Ships obvykle nesou 16- nebo 17znakový alfanumerický kód začínající na `NUDE`, `XLWL` nebo `FXLP` a končící na `EX`, `EXP` nebo `DH`:

| Formát (vymyšlený) | Co to je |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 číslic a `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 číslic a `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 číslic a `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 číslic a `DH`. |

Protože jsou tyto kódy pro XYL-Ships typické, nekolidují s národními poštovními čárovými kódy. Pokud vám obchod místo toho dal mezinárodní poštovní sledovací číslo S10 (dvě písmena, devět číslic a dvě písmena země, například `CN`) nebo kód jiného kurýra, podívejte se na [formáty sledovacích čísel](guide:tracking-number-formats), abyste zjistili, kterému dopravci patří.

## Co znamenají sledovací stavy XYL-Ships

XYL-Ships zveřejňuje své sledovací milníky v angličtině a sleduje zásilku od výchozího třídění v Číně přes hlavní přepravu až k místnímu distribučnímu partnerovi v cílové zemi:

| XYL-Ships uvádí | Co to pro vás znamená | Peek zobrazuje |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships zásilku přijal a naskenoval ve svém výchozím třídicím centru. | „In transit“ |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Pohyb přes výchozí třídicí sklady před předáním na hlavní přepravu. | „In transit“ |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Předáno mezinárodnímu dopravci hlavní linky, odesláno z Číny a dorazilo do přijímacího centra cílové země. | „In transit“ |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Let s balíkem odletěl a poté přistál, ještě před celnicí. | „In transit“ |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Na hraniční celnici cílové země; probíhá dovozní celní odbavení. | „At customs“ |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Celnice balík zadržuje nebo kontroluje a zatím ho neuvolnila (první hlášení se opakuje každý den, kdy zůstává zadržen). | „At customs“ |
| `Customs clearance delayed: … in duties pending payment` | Celnice balík zadržuje, dokud nebudou uhrazena cla uvedená v hlášení (částka a její měna). | „At customs“ |
| `Arriving at the local sorting warehouse` | V třídicím skladu cílové země, po dovozním celním odbavení. | „In transit“ |
| `Released and the package is being transferred`, `Package is being transferred locally` | Propuštěno do cílové země a přechází do místní vnitrostátní přepravy. | „In transit“ |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Předáno zpracovatelskému oddělení místního doručovacího partnera a odesláno do jeho tranzitního uzlu. | „In transit“ |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Roztříděno v regionálním tranzitním uzlu a převezeno do cílového města k místnímu předání. | „In transit“ |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Místní doručovací kurýr balík má, ale rozvozová trasa ještě nezačala. | „In transit“ |
| `Parcel currently being delivered` | Dnes na rozvozové trase místního kurýra. | „Out for delivery“ |
| `Delivered` | Zaznamenáno jako doručené na vaší cílové adrese. | „Delivered“ |

Všimněte si dvou snadno zaměnitelných řádků ke konci cesty. `Arriving at the destination city, about to distribute to the post office` znamená, že zásilka je předávána do místní poštovní nebo partnerské sítě, nikoli že na vás čeká k vyzvednutí u přepážky na poště. Podobně `The courier has received this parcel for delivery and will set a delivery time shortly` stále zůstává ve stavu „In transit“, protože žádná rozvozová trasa dosud nezačala — pro očekávání doručení v daný den vyčkejte na `Parcel currently being delivered`.

## Jak funguje přeshraniční doručování XYL-Ships

Na [xylships.com](https://xylships.com/) XYL-Ships představuje komerční leteckou přepravu (včetně vnitrostátní 6hodinové a 12hodinové prémiové letecké přepravy a FBA konsolidace ode dveří ke dveřím), námořní kontejnerovou konsolidaci, železniční a silniční přepravu a přeshraniční zpracování jednotlivých malých e-commerce balíků — přičemž uvádí klientský případ u jednotlivých malých balíků s 99% dokončením do 20 dnů.

**Místní doručení na poslední míli.** Jak ukazují vlastní sledovací řádky XYL-Ships, jakmile zásilka dorazí do cílové země, je předána místnímu přepravnímu partnerovi nebo poště ke konečnému doručení.

**Pravidla doručování a chybějící podrobnosti.** `xylships.com` nezveřejňuje počet pokusů o doručení příjemci, pravidla výdejních boxů, úložní lhůty, záruky přepravní doby ani lhůty pro reklamace. Jakmile zásilka vstoupí do vaší země, skutečné postupy při doručení (uložení u souseda, bezpečné místo nebo počet dnů uložení na oznámení o vyzvednutí) závisí na tom, který místní poštovní či kurýrní partner doručení dokončí.

**Dovozní cla a celnice.** Protože zásilky XYL-Ships pocházejí z Číny, balíky vstupující do EU, Spojeného království, USA nebo jiných regionů podléhají pravidlům dovozní DPH a cel ve vaší zemi. U zásilek vstupujících do EU pamatujte, že u balíků do €150 platí clo €3 za každý druh zboží a dále manipulační poplatek EU ve výši €2 za každý druh zboží bez ohledu na hodnotu. Viz [zásilky zadržené na celnici](guide:customs), jak celní kontroly v cílové zemi ovlivňují doručení.

## Zásilka XYL-Ships se zasekla, neaktualizuje se nebo nedorazila

Když jste zboží zakoupili v e-shopu s doručením přes XYL-Ships, je vaším smluvním partnerem a hlavním kontaktem pro zpoždění, vrácení peněz nebo náhradní objednávky prodejce.

**Dlouhé ticho během přepravy.** Vícedenní mezery mezi `Departed from origin transportation center` a `Arrived at destination transportation center` jsou běžné, zatímco zásilky čekají na lety, celní odbavení a vstupní skeny v cílové zemi. Viz [proč se sledování přestane aktualizovat](guide:tracking-not-updating).

**Žádné místní sledovací číslo v Peeku.** Peek sleduje zásilku přes místního partnera pod vaším číslem `NUDE` nebo `XLWL` a nezobrazuje žádné samostatné místní číslo. Pokud doručení selže a potřebujete název nebo číslo místního partnera, zeptejte se prodejce.

**Označeno `Delivered`, ale nikde k nalezení.** Nejprve zkontrolujte poštovní schránku, verandu, recepci domu a sousedy. Pokud se balík stále neobjeví, okamžitě to nahlaste prodejci a požádejte o potvrzení o doručení. Viz [doručeno, ale nedorazilo](guide:delivered-not-received).

**Poškozeno, ztraceno nebo vráceno.** Uschovejte fotografie poškozeného obalu a okamžitě kontaktujte obchod, nebo otevřete spor v rámci ochrany kupujících u platební služby či tržiště před vypršením lhůty objednávky. Viz [poškozená zásilka](guide:damaged-parcel), [ztracená zásilka](guide:lost-parcel) a [vráceno odesílateli](guide:returned-to-sender).

## Kontaktování XYL-Ships (a proč se nejprve obrátit na prodejce)

`xylships.com` je firemní spediční web s minimálními kontaktními údaji pro spotřebitele:

- **E-mail:** `fzxyl9527@163.com` (jediný kontakt uvedený v patičce [xylships.com](https://xylships.com/)).
- **Telefon, poštovní adresa a reklamační portál:** nejsou na `xylships.com` zveřejněny.

Protože XYL-Ships spolupracuje s firemními odesílateli, a nikoli s jednotlivými maloobchodními příjemci, kontaktujte v případě chybějících zásilek, chyb v adrese nebo vrácení peněz nejprve e-shop či tržiště — obchodník má přímý přístup ke svému přepravnímu účtu i k procesům ochrany kupujících.

> K neočekávaným SMS nebo e-mailům, které po vás chtějí kliknout na platební odkaz pro „odblokování“ nebo „přeplánování“ zásilky XYL-Ships, přistupujte s podezřením. Jakoukoli skutečnou celní platbu ověřujte přímo u poštovní služby nebo celního úřadu vaší země, nikdy prostřednictvím neověřené textové zprávy. Viz [podvodné SMS o doručení](guide:delivery-scam-texts).

## Sledování zásilky XYL-Ships pomocí Peeku

[Peek](/) automaticky a s vysokou spolehlivostí rozpozná sledovací čísla `NUDE` (`NUDE` + 10 číslic + `EX`), `XLWL` (`XLWL` + 10 číslic + `EX` nebo `EXP`) a `FXLP` (`FXLP` + 10 číslic + `DH`) jako XYL-Ships. Protože XYL-Ships nepoužívá v Peeku vlastní sledovací URL dopravce, vložte místo odkazu samotné sledovací číslo; pokud někdy potřebujete zvolit dopravce ručně, klepněte při přidávání na „Change“ nebo na obrazovce zásilky na „Change carrier“ a vyberte XYL-Ships (vyhledání „FXYL“ ho také najde).

Peek čte sledovací JSON zdroj XYL-Ships přímo a zobrazuje fázi („In transit“, „At customs“, „Out for delivery“ nebo „Delivered“), anglické popisy skenů XYL-Ships, místo skenu, když ho zdroj obsahuje, a časová razítka s explicitními posuny časových pásem (zobrazovaná v časovém pásmu vašeho zařízení). Peek vynechává adresní pole odesílatele i interní zákaznické reference. Nezobrazuje očekávané datum, hmotnost, číslo místního dopravce ani fotografii doručení. Dokud je zásilka na cestě, může trasa na vaší vlastní mapě končit ve městě příjemce; sdílené odkazy toto město nezobrazují.

Když máte zásilku v Peeku otevřenou, nebo v den jejího doručení se zapnutými oznámeními, kontroluje Peek aktualizace až každých 10 minut; v den, kdy XYL-Ships zobrazuje `Parcel currently being delivered`, každé 2 minuty od 6:00 podle hodin nejnovějšího skenu XYL-Ships, dokud vlastní sledovací systém XYL-Ships odpovídá. Jinak Peek kontroluje každou hodinu. Po 12 hodinách pouze se stavem „Label created“ nebo „Received by carrier“, nebo po dvou dnech bez zpráv, kontroluje každou hodinu, a po sedmi dnech ve stavu „Label created“ každých 6 hodin. Když vlastní sledování XYL-Ships neodpovídá a Peek sleduje zásilku pouze přes sledovací služby, kontroluje každou hodinu, každé 3 hodiny po klidném dni a až každých 15 minut v den výjezdu na doručení, zatímco ji máte otevřenou nebo máte zapnutá oznámení. Když má balík vypnutá oznámení a nikdo za poslední hodinu neotevřel Peek ani odkaz balíku, Peek ho kontroluje každých 6 hodin, i když je balík v rozvozu.

Když je nejnovější sken čtyři dny starý a zásilka je stále ve stavu „Label created“, „Received by carrier“ nebo „In transit“, Peek ji označí dnem tohoto skenu, například „No tracking update since Mon 12 Oct“. Na stránce zásilky pak stojí „Parcels often go quiet on long flights, at customs or over a weekend.“. Po třech týdnech bez nového skenu uvádí „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“. Zásilka, která je stále ve stavu „Label created“, nedostane ani jednu z těchto poznámek: Peek napíše „The sender hasn’t handed it to XYL-Ships yet.“

Můžete si zvolit předvolby upozornění pro „Every scan“, „Important steps“ nebo „Delivery only“. Peek pouze sleduje trasu zásilky a nemůže pojmenovat místního dopravce ani za vás kontaktovat XYL-Ships.

## Otázky o sledování XYL-Ships

### Co je XYL-Ships (FXYL)?

XYL-Ships International Logistics je čínský zasílatel a přeshraniční e-commerce přepravce s oprávněními leteckého agenta CAAC a IATA. Obchodníci ho využívají k přepravě malých balíků z Číny před předáním místním dopravcům ve vaší zemi.

### Co znamenají sledovací čísla `NUDE...EX` a `XLWL...EX`?

Obě předpony jsou sledovací formáty XYL-Ships: `NUDE` nebo `XLWL` následované 10 číslicemi a `EX` (nebo `EXP` u některých balíků `XLWL`). Vložte celý kód do Peeku nebo do pole Track Order na [xylships.com](https://xylships.com/).

### Proč moje sledování XYL-Ships hlásí `about to distribute to the post office`?

Znamená to, že balík dorazil do vašeho cílového města a předává se místnímu poštovnímu nebo doručovacímu partnerovi k doručení na poslední míli. Než budete doručení ten den očekávat, vyčkejte na `Parcel currently being delivered`.

### Kdo doručuje zásilky XYL-Ships v mé zemi?

XYL-Ships po příjmu v cílové zemi předává zásilky místnímu přepravnímu partnerovi nebo poštovní službě a jeho sledovací řádky tohoto místního dopravce nejmenují; Peek nezobrazuje žádné druhé sledovací číslo. Pokud doručení selže, požádejte prodejce o údaje místního dopravce.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – oprávnění prodejního agenta letecké přepravy CAAC a IATA, letecká, námořní, železniční, silniční přeprava a přeshraniční služby pro jednotlivé malé balíky, vyhledání Track Order a kontaktní e-mail `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – rozpoznávání formátů `NUDE`, `XLWL` a `FXLP`, alias FXYL, integrace JSON sledování, mapování živých anglických stavů, vynechaná pole a frekvence obnovy
:::
