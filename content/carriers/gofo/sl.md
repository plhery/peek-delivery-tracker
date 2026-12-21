---
title: GOFO Express sledenje: statusi, fotografije in podpora
description: Sledite paketu GOFO Express v ZDA: kako je videti sledilna številka, kaj pomenijo statusi, neuspele dostave, fotografije dostave in stik s podporo.
slug: gofo-express-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express je ameriški dostavljalec paketov: pakete prevzame iz skladišča pošiljatelja in jih prek svojih vozlišč premakne do dostavne postaje, ki pokriva vaše območje. Za sledenje svojega paketa prilepite številko v polje zgoraj; tudi spletna stran GOFO ima lasten sledilnik. Številko dobite od trgovine, ki je poslala vaše naročilo, običajno v njenem e-sporočilu o odpremi ali na strani naročila. Ničesar tam? Glejte [kako najti sledilno številko](guide:find-tracking-number).

## Sledilna številka GOFO: kako je videti

Ameriške številke GOFO imajo štiri oblike. Tiste, ki jih Peek poveže z GOFO, z izmišljenimi števkami:

| Oblika (izmišljena) | Kaj je to |
| --- | --- |
| `GFUS12345678901234` | GFUS, ki mu sledi 14 števk: ameriška številka tovornega lista GOFO. Peek črko O, vtipkano takoj za GFUS, prebere kot ničlo |
| `GF1234567890123` | GF, ki mu sledi 13 števk: starejša serija, ki ji GOFO še sledi |
| `CR123456789012` | CR, ki mu sledi 12 števk: še ena starejša serija |
| `MGP1234567890123` | MGP, ki mu sledi 13 števk: sledilna številka, ki jo nekateri paketi nosijo poleg svojega tovornega lista GFUS |

Nekateri paketi imajo hkrati številko tovornega lista GFUS in sledilno številko CR, ali sledilno številko MGP (MGP in 13 števk), in katerakoli od njiju najde isti paket. Pri paketih z DHgate, ki jih GOFO dostavlja za [DHLink](carrier:dhlink), je sledilna številka lastna številka DHLink, `FC` in 13 števk, in sledilnik GOFO najde paket tudi po njej.

**Številke, ki so videti podobno.** GOFO vodi omrežja tudi v drugih državah, vsako s svojimi številkami: številka `GFCA` s 14 števkami pripada [GOFO Canada](carrier:gofo-ca), številki `GFFR` in `CIFR` pripadata [GOFO France](carrier:gofo-fr), številki `GFIT` in `CIIT` pripadata [GOFO Italy](carrier:gofo-it), številki `GFES` in `CIES` pripadata GOFO Spain, številki `GFNL` in `CINL` pa GOFO Netherlands. Peek jih takoj prepozna in jim sledi v omrežju tiste države. Številka `YT` pripada [YunExpress](carrier:yunexpress), tudi kadar končno dostavo opravi GOFO: ameriški sledilnik GOFO sprejme isto številko, sledenje YunExpress pa prikazuje tudi skene GOFO.

## Razlaga statusov sledenja GOFO

Skeni GOFO so v angleščini. To so tisti, ki jih paket lahko sreča, približno po vrsti; ne sreča vsak paket vseh:

| Status GOFO | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipping Label Created` | Pošiljatelj je izdelal nalepko. GOFO paketa še nima. | »Label created« |
| `Pick Up Start` | GOFO se je odpravil po paket k pošiljatelju; še ga nima pri sebi. | »Label created« |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO paketa iz skladišča pošiljatelja še ni prejel. | »Label created« |
| `Pick Up Success` | GOFO je paket prevzel pri pošiljatelju. | »Received by carrier« |
| `Arrived at GOFO Regional Origin Hub` | Prispel je v prvo vozlišče GOFO. | »Received by carrier« |
| `Arrived at Sorting Center` | Prispel je v sortirni center pred regionalnim vozliščem. | »In transit« |
| `Arrived at GOFO Regional Hub` | Prispel je v vozlišče na poti k vam. | »In transit« |
| `Processing at GOFO Facility` | Razvrščajo ga v obratu GOFO. | »In transit« |
| `Departed GOFO Regional Hub` | Zapustil je to vozlišče. | »In transit« |
| `Loaded on Vehicle` | Naložen je na vozilo za naslednji del poti. | »In transit« |
| `In Transit to Next Facility` | Premika se med obrati GOFO. | »In transit« |
| `Arrived at GOFO Delivery Station` | Je na lokalni postaji, ki dostavlja na vašem območju. GOFO navaja, da dostava običajno sledi v 1–2 koledarskih dneh. | »In transit« |
| `Departed GOFO Delivery Station` | Zapustil je to postajo. | »In transit« |
| `Out for Delivery` | Danes je pri vozniku. | »Out for delivery« |
| `Delivered` | Voznik je dostavil paket. | »Delivered« |
| `Delivery Exception, Business Closed` | Voznik ni mogel dostaviti, ker je bil poslovni prostor zaprt. | »Delivery attempted« |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Naslov je napačen ali nepopoln, včasih zabeležen dan po neuspeli dostavi: paket čaka, dokler nekdo ne doda manjkajočih podatkov. | »Needs attention« |
| `Label Cancelled` | Nalepka je bila preklicana: pod to številko ne prihaja noben paket. | »Needs attention« |

Sken dostave GOFO lahko za vejico doda podrobnost, njegova stran za sledenje pa prikazuje tudi ocenjeni datum dostave.

## Dostava GOFO: fotografije in neuspele dostave

**Fotografije dostave.** Ko vnesete ime prejemnika, uporabljeno pri naročilu, stran za sledenje GOFO prikaže dokazilo o dostavi, v večini primerov s fotografijo mesta, kamor je bil paket odložen. Peek fotografije izpusti.

**Neuspela dostava.** `Delivery Exception` pomeni, da je voznik poskusil in ni mogel dostaviti. Razlog sledi za vejico in se razlikuje; `Business Closed` je eden od njih. Peek paket tedaj prikaže kot »Delivery attempted« in navede vrstico GOFO pod »What GOFO Express says«. GOFO navaja, da običajno poskusi znova v 24 urah. Težava z naslovom, na primer manjkajoča številka stanovanja, ki jo sledenje GOFO lahko prikaže kot `Incorrect/Insufficient Address…` (glejte zgornjo tabelo), lahko paket pošlje nazaj v lokalno skladišče: povejte trgovini, ki ga je poslala. Paketa pri GOFO ne morete prevzeti sami.

## Paket GOFO zamuja, ni prejet ali ni naročen

**Ne premika se.** Če se prikazujejo le `Shipping Label Created`, `Pick Up Start` ali `Pickup Exception…`, GOFO paketa še nima: vprašajte trgovino, ali ga je že poslala. Po enem dnevu takega stanja Peek pove, da pošiljatelj paketa še ni predal. Če minijo štirje dnevi brez novega skena, preden gre paket v dostavo, Peek prikaže opombo s povezavo »Get help from GOFO Express« na stran za podporo strankam GOFO. Več o [sledenju, ki se ne posodablja](guide:tracking-not-updating).

**Vaše pravice, ko naročilo zamuja.** Po pravilu FTC Mail, Internet, or Telephone Order Merchandise Rule mora prodajalec blago poslati v roku, ki ga navede, ali v 30 dneh od vašega naročila, če roka ne navede. Če odprema zamuja, vas mora prodajalec obvestiti in vam dati na izbiro, ali se z zamudo strinjate ali naročilo prekličete s celotnim vračilom kupnine. Če ne pošlje, vam dolguje celotno vračilo kupnine, ne le darilnega bona ali dobropisa v trgovini. Prvi korak po FTC: stopite v stik s prodajalcem.

**Dostavljeno, a ne prejeto.** Preverite fotografijo dostave na strani za sledenje GOFO, poglejte okoli poštnega nabiralnika ter vprašajte sosede ali vratarja v stavbi. Nato to prijavite GOFO, povejte trgovini in si oglejte [dostavljeno, a ne prejeto](guide:delivered-not-received). Če naročila niste nikoli dobili in podjetje noče stornirati bremenitve, FTC svetuje, da jo izpodbijate pri izdajatelju kartice. Pri kreditni kartici mora biti ugovor v pisni obliki, v 60 dneh po tem, ko vam je bil poslan prvi izpisek s to bremenitvijo.

**Paket, poslan vam, ki ga niste naročili.** Po ameriškem zakonu vam za blago, ki ga niste naročili, ni treba plačati niti ga poslati nazaj: FTC navaja, da ga lahko obdržite kot brezplačno darilo.

**Izgubljeno.** Stopite v stik s trgovino: GOFO navaja, da lahko pošiljatelj pri GOFO za vas odpre poizvedbo. Od trgovine zahtevajte tudi vračilo kupnine ali novo pošiljko; več v [izgubljeni paket](guide:lost-parcel).

**Vrnjeno.** GOFO vrne paket, poškodovan med prevozom, ali paket z napačnim oziroma nepopolnim naslovom ali naslovom, ki ga ne pokriva, kot je vojaški naslov. Ko je enkrat na poti nazaj, ga ni mogoče ustaviti: prosite trgovino za novo pošiljko. Več v [vrnjeno pošiljatelju](guide:returned-to-sender).

## Podpora strankam GOFO Express

Za vse glede samega naročila začnite pri trgovini, ki ga je poslala. Za samo dostavo je stran za podporo strankam GOFO, tista, ki jo odpre Peekova povezava »Get help from GOFO Express«, 4. novembra 2026 navajala naslednje kontakte (ure so po vzhodnoameriškem času, Eastern):

- **Telefon, linija za prejemnike:** +1 (949) 688-6032, od 9. do 21. ure od ponedeljka do petka, od 11. do 19. ure v soboto in nedeljo.
- **WhatsApp:** +1 (787) 469-5811, od 9. do 21. ure od ponedeljka do petka, od 11. do 20. ure v soboto in nedeljo.
- **E-pošta:** cs@mail.gofo.com, ali obrazec za povpraševanje in klepet na isti strani. Obrazec zahteva številko tovornega lista, zato imejte svojo številko GOFO pri roki.

## Sledenje paketom GOFO Express s Peekom

[Peek](/) takoj imenuje GOFO Express za številko `GFUS` (»Detected carrier«). Za številko `GF`, `CR` ali `MGP` vpraša GOFO, ali ima paket, in imenuje GOFO Express, ko ga ima. Presledki v številki niso pomembni. Dokler GOFO številke ne pozna, Peek še naprej preverja; paket, zaveden pod GOFO Express (številka `GFUS` ali paket, za katerega ste izbrali GOFO), medtem prikazuje »Waiting for GOFO Express«. Če GOFO tudi dva dni pozneje ne pozna številke takega paketa in zanj ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava. AliExpress / Cainiao sledi nekaterim naročilom z AliExpressa pod številko `GFUS` GOFO: ko GOFO dva dni prikazuje samo nalepko, Peek za pot pred GOFO vpraša tudi Cainiao. GOFO Express lahko izberete tudi z gumbom »Change« ali prilepite ameriško povezavo za sledenje GOFO, ki vsebuje `searchID=` in številko.

Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, Peek bere ameriško sledenje GOFO do vsakih 30 minut, tudi ko je paket v dostavi; sicer vsako uro. Po neuspelem preverjanju počaka eno uro, ročna osvežitev pa čaka enako dolgo. Po dveh dneh brez novic (po 12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novic pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Prikazuje status, vsak sken z mestom in zvezno državo, ki ju GOFO navede zanj, te kraje na zemljevidu, točen čas vsakega skena, čas dostave in cilj. Peek iz vsakega skena odstrani vrstico s kontakti podpore GOFO in vsak sken prikaže tako, kot ga napiše GOFO, pri dostavi skupaj s podrobnostjo za vejico. Peek prikazuje pričakovani dan dostave GOFO, dokler paket ne gre v dostavo, ni dostavljen ali vrnjen, ter izpusti fotografije dostave, koordinate in težo, zato za fotografije odprite stran GOFO. Peek vas lahko obvešča o vsakem skenu, samo pomembnih korakih ali samo na dan dostave. Namesto vas ne more stopiti v stik z GOFO ali trgovino.

## Vprašanja o sledenju GOFO

### Je GOFO Express zanesljiv?

Da. GOFO Express je ameriški dostavljalec paketov z lastnim sledenjem, ki spremlja pakete od skladišča pošiljatelja prek vozlišč GOFO do njegovih dostavnih postaj. GOFO navaja, da njegovo ameriško omrežje pokriva več kot 12.000 poštnih številk (ZIP codes) in dosega 75 % prebivalstva. GOFO vodi tudi omrežja v Kanadi, Franciji, Italiji, Španiji in na Nizozemskem, vsako s svojimi številkami.

### Kaj pri GOFO pomeni Shipping Label Created?

Pošiljatelj je izdelal odpremno nalepko, GOFO pa paketa še nima. Nato sledita `Pick Up Start`, ko se GOFO odpravi po paket, in `Pick Up Success`, ko ga ima pri sebi.

### Zakaj moja sledilna številka GOFO ne deluje?

Preverite, ali gre za ameriško številko GOFO: GFUS, GF, CR ali MGP. Številke `GFCA`, `GFFR`, `GFIT`, `GFES` in `GFNL` pripadajo omrežjem GOFO v drugih državah, številke `YT` pa YunExpressu. Paket z DHgate, ki ga dostavlja GOFO, lahko v sledilniku GOFO poiščete tudi s številko `FC` DHLinka. Če vam je trgovina številko dala šele pred kratkim, je GOFO morda še ne pozna: Peek še naprej preverja. Če je GOFO ne pozna niti dva dni pozneje in je paket zaveden pod GOFO Express, vas Peek prosi, da jo preverite, izberete drugega prevoznika ali paket izbrišete. Če prikazuje `Label Cancelled`, pod to številko nič ne prihaja, zato vprašajte trgovino za pravo.

### Zakaj ima moje naročilo z AliExpressa številko GOFO?

Cainiao, ki sledi naročilom z AliExpressa, nekaterim sledi pod številko GFUS GOFO, kadar jih v ZDA dostavlja GOFO. Za številko GFUS Peek vpraša GOFO, in tudi Cainiao, dokler GOFO prikazuje samo nalepko. Več v [naročilih z AliExpressa](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-pošta in delovni čas, obrazec in klepet, brez osebnega prevzema; Pogosta vprašanja: dokazilo o dostavi, ponovna dostava, težave z naslovom, 1–2 dni od postaje, poizvedba pošiljatelja, vračila
- [GOFO: Home](https://www.gofo.com/us/) – več kot 12.000 poštnih številk (ZIP codes), 75 % prebivalstva
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – roki pošiljanja, zamude in vračila kupnine, izpodbijanje kartičnih bremenitev, nenaročeno blago
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk GOFO in njegova omrežja v drugih državah, številke GFUS, CR in MGP, številke FC DHLinka, številke YunExpressa, sledilnik in stran za pomoč GOFO, besedila skenov, njihov pomen in kaj Peek prikaže za vsakega, kaj prikazuje stran GOFO in kaj bere Peek, Cainiao
:::
