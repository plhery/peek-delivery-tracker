---
title: XYL-Ships sledenje: NUDE in XLWL številke in statusi
description: Sledite paketu XYL-Ships (FXYL) iz Kitajske: oblike številk NUDE in XLWL, pomen statusov v tranzitu in pri dostavi, premori brez novic in stiki.
slug: xyl-ships-sledenje-posiljki
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, znan tudi kot FXYL) je kitajski ponudnik čezmejne logistike s kvalifikacijami prodajnega agenta za letalski prevoz, ki jih priznavata Uprava za civilno letalstvo Kitajske (CAAC) in IATA. Poleg komercialnega letalskega, pomorskega, železniškega in cestnega tovornega prometa prevaža čezmejne posamične majhne spletne pakete iz Kitajske do mednarodnih ciljev ter jih predaja lokalnim poštnim ali kurirskim partnerjem za končno dostavo. Paket lahko preverite prek možnosti »Track Order« na [xylships.com](https://xylships.com/), ali tako, da svojo številko za sledenje prilepite v zgornje polje.

## Številke za sledenje XYL-Ships: oblike NUDE in XLWL

Številko za sledenje poiščite v e-poštnem sporočilu spletne trgovine o odpremi ali na strani zgodovine naročil. Majhni paketi XYL-Ships imajo običajno 16- ali 17-mestno alfanumerično kodo, ki se začne z `NUDE`, `XLWL` ali `FXLP` in konča z `EX`, `EXP` ali `DH`:

| Oblika (izmišljena) | Kaj je |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 števk in `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 števk in `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 števk in `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 števk in `DH`. |

Ker so te kode značilne za XYL-Ships, se ne prekrivajo z nacionalnimi poštnimi črtnimi kodami. Če vam je trgovina namesto tega dala mednarodno poštno kodo S10 (dve črki, devet števk in dve črki države, na primer `CN`) ali kodo posameznega kurirja, preverite [oblike številk za sledenje](guide:tracking-number-formats), da vidite, kateremu prevozniku pripada.

## Kaj pomenijo statusi sledenja XYL-Ships

XYL-Ships objavlja mejnike sledenja v angleščini in spremlja paket od začetnega sortiranja na Kitajskem prek glavnega prevoza do lokalnega distribucijskega partnerja v ciljni državi:

| XYL-Ships navaja | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships je prejel in skeniral paket v svojem izhodnem sortirnem centru. | »In transit« |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Pomika se skozi izhodna sortirna skladišča pred predajo na glavni prevoz. | »In transit« |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Predano mednarodnemu glavnemu prevozniku, zapustilo Kitajsko in prispelo v sprejemni center ciljne države. | »In transit« |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Let s paketom je vzletel in nato pristal, še pred carino. | »In transit« |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Na mejni carini ciljne države; uvozno carinjenje poteka. | »At customs« |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Carina paket zadržuje ali pregleduje in ga še ni sprostila (prva vrstica se ponavlja vsak dan, ko paket ostaja zadržan). | »At customs« |
| `Customs clearance delayed: … in duties pending payment` | Carina zadržuje paket, dokler niso plačane dajatve, navedene v vrstici (znesek in valuta). | »At customs« |
| `Arriving at the local sorting warehouse` | V sortirnem skladišču ciljne države, po uvoznem carinjenju. | »In transit« |
| `Released and the package is being transferred`, `Package is being transferred locally` | Sproščeno v ciljno državo in prehaja v lokalni domači prenos. | »In transit« |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Preneseno v oddelek za obdelavo lokalnega dostavnega partnerja in odposlano proti njegovemu tranzitnemu vozlišču. | »In transit« |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Razvrščeno v regionalnem tranzitnem vozlišču in prepeljano v vaše ciljno mesto za lokalno predajo. | »In transit« |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Lokalni kurir za dostavo ima paket, vendar se dostavna vožnja še ni začela. | »In transit« |
| `Parcel currently being delivered` | Danes na dostavni vožnji lokalnega kurirja. | »Out for delivery« |
| `Delivered` | Zabeleženo kot dostavljeno na vašem cilju. | »Delivered« |

Bodite pozorni na dve vrstici proti koncu poti, ki ju je lahko narobe razumeti. `Arriving at the destination city, about to distribute to the post office` pomeni, da se paket predaja lokalnemu poštnemu ali partnerskemu omrežju, ne pa da že čaka na vas pri okencu na pošti. Podobno `The courier has received this parcel for delivery and will set a delivery time shortly` še naprej ostaja v statusu »In transit«, ker se dostavna vožnja še ni začela — počakajte na `Parcel currently being delivered`, da pričakujete prihod tistega dne.

## Kako deluje čezmejna dostava XYL-Ships

Na [xylships.com](https://xylships.com/) XYL-Ships predstavlja komercialni letalski tovorni prevoz (vključno z domačim 6-urnim in 12-urnim premijskim letalskim prevozom ter FBA konsolidacijo od vrat do vrat), konsolidacijo ladijskih zabojnikov, železniški in cestni prevoz ter čezmejno obdelavo posamičnih majhnih paketov spletne trgovine — pri čemer navaja primer stranke pri posamičnih majhnih paketih z 99% dokončanjem v 20 dneh.

**Lokalna končna dostava.** Kot kažejo lastne vrstice sledenja XYL-Ships, je paket, takoj ko doseže ciljno državo, predan lokalnemu prevoznemu partnerju ali pošti za končno dostavo.

**Pravila dostave in manjkajoče podrobnosti.** `xylships.com` ne objavlja števila poskusov dostave prejemniku, pravil paketomatov, rokov hrambe, jamstev za čas tranzita ali rokov za reklamacije. Ko paket vstopi v vašo državo, dejanski postopki na vratih (puščanje pri sosedu, na varnem mestu ali število dni hrambe po obvestilu o prevzemu) so odvisni od lokalnega poštnega ali kurirskega partnerja, ki dokonča dostavo.

**Uvozne dajatve in carina.** Ker pošiljke XYL-Ships izvirajo s Kitajske, za pakete, ki vstopajo v EU, Združeno kraljestvo, ZDA ali druge regije, veljajo pravila vaše države glede uvoznega DDV in carin. Pri pošiljkah, ki vstopajo v EU, upoštevajte, da za pakete do €150 velja carina €3 na vrsto blaga ter manipulativna pristojbina EU €2 na vrsto blaga ne glede na vrednost. Glejte [paketi, zadržani na carini](guide:customs), kako ciljni carinski pregledi vplivajo na dostavo.

## Paket XYL-Ships je obtičal, brez posodobitev ali ni prispel

Kadar ste izdelek kupili v spletni trgovini s pošiljanjem prek XYL-Ships, je prodajalec vaš pogodbeni partner in glavni stik za zamude, vračila kupnine ali nadomestna naročila.

**Dolga tišina med tranzitom.** Večdnevni premori so običajni med `Departed from origin transportation center` in `Arrived at destination transportation center`, medtem ko paketi čakajo na lete, carinjenje in vhodna skeniranja v ciljni državi. Glejte [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Brez lokalne številke za sledenje v Peeku.** Peek spremlja paket pri lokalnem partnerju pod vašo številko `NUDE` ali `XLWL` in ne prikazuje ločene lokalne reference. Če dostava spodleti in potrebujete ime ali številko lokalnega partnerja, vprašajte prodajalca.

**Označeno `Delivered`, vendar ga ni nikjer.** Najprej preverite poštni nabiralnik, vhod, recepcijo stavbe in sosede. Če se še vedno ne pojavi, to nemudoma sporočite prodajalcu in zahtevajte dokazilo o dostavi. Glejte [dostavljeno, vendar ne prejeto](guide:delivered-not-received).

**Poškodovano, izgubljeno ali vrnjeno.** Shranite fotografije poškodovane embalaže in takoj stopite v stik s trgovino ali odprite spor v okviru zaščite kupcev pri plačilni storitvi ali tržnici, preden poteče rok vašega naročila. Glejte [poškodovan paket](guide:damaged-parcel), [izgubljen paket](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Stik z XYL-Ships (in zakaj najprej vprašati prodajalca)

`xylships.com` je poslovno špeditersko spletno mesto z minimalnimi podatki za podporo potrošnikom:

- **E-pošta:** `fzxyl9527@163.com` (edini stik, naveden v nogi strani [xylships.com](https://xylships.com/)).
- **Telefon, ulični naslov in portal za reklamacije:** niso objavljeni na `xylships.com`.

Ker XYL-Ships sodeluje s poslovnimi pošiljatelji in ne s posameznimi maloprodajnimi prejemniki, se pri pogrešanih paketih, napakah v naslovu ali vračilih kupnine najprej obrnite na spletno trgovino ali tržnico — trgovec ima neposreden dostop do svojega tovornega računa in postopkov zaščite kupcev.

> Z nezaupanjem obravnavajte nepričakovana sporočila SMS ali e-pošto, ki od vas zahtevajo klik na plačilno povezavo za »odklep« ali »prestavitev« paketa XYL-Ships. Vsako pristno carinsko plačilo potrdite neposredno pri poštni službi ali carinskem organu svoje države, nikoli prek nepreverjenega besedilnega sporočila. Glejte [lažna SMS sporočila o dostavi](guide:delivery-scam-texts).

## Sledite paketu XYL-Ships s Peekom

[Peek](/) samodejno in z visoko zanesljivostjo prepozna številke za sledenje `NUDE` (`NUDE` + 10 števk + `EX`), `XLWL` (`XLWL` + 10 števk + `EX` ali `EXP`) in `FXLP` (`FXLP` + 10 števk + `DH`) kot XYL-Ships. Ker XYL-Ships v Peeku ne uporablja URL-jev za sledenje, značilnih za prevoznika, namesto povezave prilepite samo številko za sledenje; če morate prevoznika kdaj izbrati ročno, pri dodajanju tapnite »Change« ali na zaslonu paketa »Change carrier« in izberite XYL-Ships (tudi iskanje »FXYL« ga najde).

Peek neposredno bere vir sledenja JSON podjetja XYL-Ships in prikazuje fazo (»In transit«, »At customs«, »Out for delivery« ali »Delivered«), angleške opise skeniranj XYL-Ships, lokacijo skeniranja, kadar jo vir vključuje, ter časovne žige z izrecnimi odmiki časovnih pasov (prikazane v časovnem pasu vaše naprave). Peek izpusti naslov pošiljatelja in notranje reference strank. Ne prikazuje pričakovanega datuma, teže, številke lokalnega prevoznika ali fotografije dostave. Dokler je paket na poti, se lahko pot na vašem zemljevidu konča v kraju prejemnika; povezave, ki jih delite, tega ne prikazujejo.

Dokler imate paket odprt v Peeku ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja na največ 10 minut; na dan, ko XYL-Ships prikazuje `Parcel currently being delivered`, na vsaki 2 minuti od 6.00 po uri najnovejšega skeniranja XYL-Ships, dokler lastni sledilnik XYL-Ships odgovarja. Sicer Peek preverja vsako uro. Po 12 urah le s statusom »Label created« ali »Received by carrier« ali po dveh dneh brez novic preverja vsako uro, po sedmih dneh pri »Label created« pa vsakih 6 ur. Kadar sledilnik XYL-Ships ne odgovarja in Peek sledi paketu le prek storitev sledenja, preverja vsako uro, vsake 3 ure po tihem dnevu in na največ 15 minut na dan, ko je paket na dostavi, dokler ga imate odprtega ali so obvestila vklopljena. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi.

Ko je najnovejše skeniranje staro štiri dni in je paket še vedno v statusu »Label created«, »Received by carrier« ali »In transit«, ga Peek označi z dnevom tega skeniranja, na primer »No tracking update since Mon 12 Oct«. Na strani paketa takrat piše »Parcels often go quiet on long flights, at customs or over a weekend.«. Po treh tednih brez novega skeniranja piše »Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.«. Paket, ki je še vedno v statusu »Label created«, ne dobi nobene od teh dveh opomb: Peek napiše »The sender hasn’t handed it to XYL-Ships yet.«.

Izberete lahko nastavitve obvestil za »Every scan«, »Important steps« ali »Delivery only«. Peek spremlja samo sledenje in ne more navesti lokalnega prevoznika ali namesto vas stopiti v stik z XYL-Ships.

## Vprašanja o sledenju XYL-Ships

### Kaj je XYL-Ships (FXYL)?

XYL-Ships International Logistics je kitajski špediter in čezmejni prevoznik za spletno trgovino s kvalifikacijami letalskega agenta pri CAAC in IATA. Trgovci ga uporabljajo za pošiljanje majhnih paketov iz Kitajske, preden se predajo lokalnim prevoznikom v vaši državi.

### Kaj pomenita številki za sledenje `NUDE...EX` in `XLWL...EX`?

Obe predponi sta obliki sledenja XYL-Ships: `NUDE` ali `XLWL`, ki ji sledi 10 števk in `EX` (ali `EXP` pri nekaterih paketih `XLWL`). Celotno kodo prilepite v Peek ali v polje Track Order na [xylships.com](https://xylships.com/).

### Zakaj moje sledenje XYL-Ships pravi `about to distribute to the post office`?

Pomeni, da je paket prispel v vaše ciljno mesto in se predaja lokalnemu poštnemu ali dostavnemu partnerju za končno dostavo. Preden tistega dne pričakujete dostavo, počakajte na `Parcel currently being delivered`.

### Kdo dostavlja pakete XYL-Ships v moji državi?

XYL-Ships po sprejemu v ciljni državi prenese pakete lokalnemu prevoznemu partnerju ali poštni službi, njegove vrstice sledenja pa tega lokalnega prevoznika ne imenujejo; Peek ne prikazuje druge številke za sledenje. Če dostava ne uspe, vprašajte prodajalca za podatke lokalnega prevoznika.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – kvalifikacije prodajnega agenta za letalski prevoz CAAC in IATA, letalske, pomorske, železniške, cestne in čezmejne storitve posamičnih majhnih paketov, vnos Track Order in kontaktni e-naslov `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – prepoznavanje oblik `NUDE`, `XLWL` in `FXLP`, vzdevek FXYL, integracija sledenja JSON, preslikava angleških statusov, izpuščena polja in ritem osveževanja
:::
