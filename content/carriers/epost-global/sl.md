---
title: ePost Global sledenje: številke EPG in kdo dostavlja
description: Sledite paketu ePost Global (PPX Track / RRD): oblika EPG z 10–15 števkami, predaje "Data Received" in "In transit to", carina EU in kdo dostavlja.
slug: epost-global-sledenje-posiljki
published: 2026-12-04
updated: 2026-12-25
---

Sledite paketu ePost Global (znanega tudi kot PPX Track, RR Donnelley ali RRD International Logistics) tako, da prilepite njegovo številko `EPG` (`EPG` in 10 do 15 števk) v zgornje polje ali na epgtrack.com. V zgodovinah, ki jih vsebuje Peekova koda, paket poskenira eden njegovih ameriških obdelovalnih centrov, nato pa ga ePost Global preda lokalnemu poštnemu ali kurirskemu partnerju, navedenemu v vrstici `In transit to … tracking #: …` — kadar Peek pozna tega partnerja, predaji sledi samodejno.

## Številka za sledenje ePost Global: kako je videti

Peek pozna eno obliko za ePost Global: EPG in 10 do 15 števk. Z izmišljenimi števkami:

| Številka (izmišljena) | Kaj je to |
| --- | --- |
| `EPG482910573649182` | EPG in 15 števk: številka ePost Global. |
| `EPG4829105736` | EPG in 10 števk: prav tako ePost Global, najkrajša, ki jo Peek sprejme. |
| `EPG482910573` | Samo devet števk: ni oblika ePost Global. Tri črke in devet števk ustrezajo [Purolatorju](carrier:purolator) in drugim prevoznikom, med njimi TNT Australia, zato Peek vpraša Purolator in TNT Australia, kateri pozna številko. Če zanjo izberete ePost Global, Peek pove, da "doesn’t issue numbers like this one". Preverite, ali manjka števka. |
| `EPG4829105736491827` | 16 števk, ena preveč: Peek ne prepozna nobenega prevoznika. Preverite, ali je katera števka odveč. |
| `LZ482910576US` | Dve črki, devet števk in US: ameriška številka poštne pošiljke. Peek imenuje [USPS](carrier:usps) za večino tistih, ki se začnejo s C, E, L ali R. Če želite videti tudi lastne vrstice ePost Global, dodajte številko EPG. |

Presledki, vezaji in male črke pri lepljenju številke v Peek ne igrajo vloge.

**Kje jo najdete.** V sporočilu trgovine o odpremi ali na strani vašega naročila. Če je ne najdete, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number) in [oblike številk za sledenje](guide:tracking-number-formats).

## Razlaga statusov sledenja ePost Global

Sledilnik ePost Global vsako vrstico prikaže s časom, besedilom in večinoma krajem. Njegove lastne vrstice v vrstnem redu, v katerem jih paket sreča:

| ePost Global pravi | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Data Received` | Trgovina je ePost Globalu poslala podatke o paketu. ePost Global paketa še nima. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Dodana minuto po podatkih vsakič: del nalepke, ne znak, da se paket premika. | "Label created" |
| `Parcel Received and Processing` | Paket ima eden od obdelovalnih centrov ePost Global. Vrstica navede mesto in zvezno državo centra. | "Received by carrier" |
| `Parcel Shipped` | Paket je zapustil obdelovalni center. | "In transit" |
| `In transit to … tracking #: …` | Predano partnerju, ki ga pelje naprej, minuto po odpremi. Vrstica imenuje partnerjevo storitev in poda partnerjevo lastno številko za paket. Lahko piše tudi `In transit via …` ali `tracking#:`. | "In transit" |
| `In transit` | Ista predaja brez storitve ali številke. | "In transit" |

**Partnerjeve vrstice.** Po predaji sledilnik ePost Global posreduje partnerjeve lastne vrstice. Tiste, ki jih pozna Peekova koda:

| Po predaji | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partner OSM Worldwide ima podatke o paketu. | brez spremembe |
| `Arrived at OSM facility`, `Departed OSM facility` | V objektu OSM Worldwide, nato na poti ven. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Paket ima lastni dostavni partner podjetja OSM Worldwide. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partner [ECMS Express](carrier:ecms-express) ima paket v svojem izvoznem skladišču. | "In transit" |
| `Customer Information Manifested` | DAI Post, partner za Novo Zelandijo, ima podatke o paketu. | brez spremembe |
| `Checked in at origin hub` | V vozlišču DAI Post v Združenih državah. | "In transit" |
| `Airline Delay` | Let zamuja: zamuda, ne težava s paketom. | "In transit" |
| `Collected from the airline for processing` | Prevzeto z leta v ciljni državi. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL prek Springa ima paket in ga je uvrstil na seznam za prevoz. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL prek Springa ga je dodal v letalsko pošiljko. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | Obvestili La Poste za paket, ki ga PostNL pripelje v Francijo: še je na poti tja. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Evropsko omrežje GLS: paket je zapustil svoje vozlišče, nato prispel v paketni center v vaši državi. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Evropsko omrežje GLS: paket je danes na dostavi z voznikom. | "Out for delivery" |
| `The parcel has been delivered.` | Evropsko omrežje GLS: dostavljeno. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Za paket, ki ga dostavlja [Royal Mail](carrier:royal-mail), njegov partner v Združenem kraljestvu: na poti v Združeno kraljestvo, v depojih pred in po carini, nato naprej v dostavno pošto. | "In transit" |
| `Arrived in customs` | Isti partner: na britanski carini, v isti minuti, ko depo paket skenira. | "At customs" |
| `Ready for Collection` | Isti partner: paket vas čaka na prevzemnem mestu. | "Ready for pickup" |

Partnerjev prejem po `Parcel Shipped` šteje kot na poti, ne kot nov začetek. Druge partnerjeve vrstice, na primer dostavo, Peek bere po njihovem besedilu s pravili, ki jih uporablja za vsakega prevoznika. Vrstico, ki je ne pozna, prikaže, kot je napisana, in jo šteje kot "In transit", razen če je paket že na dostavi ali čez to točko: takrat status ostane tak, kot je bil.

## Kdo dostavlja pakete ePost Global

ePost Global navaja, da njegovi odnosi s poštami in dostavljavci zadnjega kilometra segajo na šest celin. V zgodovinah, ki jih vsebuje Peekova koda, so med partnerji OSM Worldwide, DAI Post za Novo Zelandijo, ECMS Express, evropsko omrežje GLS, Royal Mail v Združenem kraljestvu in [PostNL](carrier:postnl) prek Springa, pri čemer v Franciji po PostNL prevzame [La Poste](carrier:la-poste). Kadar ePost Global ne imenuje partnerja, vendar poda številko poštne pošiljke (dve črki, devet števk, dve črki), Peek vpraša pošto ciljne države, na primer [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) ali [Australia Post](carrier:australia-post): glejte spodaj.

**Poskusi dostave in prevzem.** Število poskusov in to, kje čaka neprevzet paket, sledita pravilom partnerja: vprašajte partnerja z njegovo številko. Glejte [neuspešna dostava](guide:missed-delivery) in [neprevzeti paketi](guide:uncollected-parcel).

**Carina v EU.** Za blago, kupljeno prek spleta zunaj EU, od 1. julija 2026 velja €3 carine na postavko za pakete v vrednosti do €150, od 1. novembra 2026 pa še €2 pristojbine Unije za obdelavo na postavko ne glede na vrednost. Postavka je blago z enako tarifno uvrstitvijo, opisom in, kjer je zahtevano, poreklom. Na območju DDV EU se plača tudi uvozni DDV, razen če je bil zaračunan ob nakupu prek IOSS. ePost Global navaja, da za pošiljke DDP in DDU enako veljata carina in pristojbina: pri DDP stroške poravna pošiljatelj pred prihodom paketa, tako da ob dostavi ne plačate nič; pri DDU jih plačate ob dostavi. Nemčija ne sprejema več pošiljk DDU in ePost je 26. oktobra izklopil usmerjanje DDU tja. Drugje je to, kar dolgujete, odvisno od vaše države. Glejte [paketi, zadržani na carini](guide:customs).

## Paket ePost Global se ne posodablja, je izgubljen ali vrnjen

**Še nič.** Kadar sledilnik ePost Global za številko nima nobene posodobitve, Peek prikaže "Waiting for ePost Global" in še naprej preverja. Preverite številko: EPG in 10 do 15 števk. Če ePost Global po dveh dneh številke še vedno ne pozna in je ne najde niti nobena sledilna storitev, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. Če po nekaj dneh ni ničesar, vprašajte trgovino, ali je bil paket res poslan.

**Nič novega po predaji.** Paket ima partner in njegovo lastno sledenje je lahko pred ePost Globalom. Peek paketu sledi tam, kadar lahko (glejte spodaj). Sicer poiščite ime in številko partnerja v vrstici o predaji.

**Dnevi brez posodobitve.** Po štirih dneh brez nove vrstice Peek označi paket z dnem zadnje vrstice ("No tracking update since Mon 12 Oct"), pripomni, da paketi na dolgih letih, na carini ali čez vikend pogosto utihnejo (po treh tednih brez novosti namesto tega svetuje, da vprašate prodajalca), in doda povezavo "Get help from ePost Global" — ali partnerjevo lastno, ko Peek paketu sledi pri partnerju, katerega stran za pomoč pozna. Pošiljka, ki je še vedno na "Label created", ne dobi ne opombe ne povezave: Peek napiše "The sender hasn’t handed it to ePost Global yet." Glejte [zakaj sledenje preneha s posodobitvami](guide:tracking-not-updating).

**Dostavljeno, a ni prišlo nič.** Vprašajte partnerja, nato trgovino. Glejte [dostavljeno, a ni prejeto](guide:delivered-not-received).

**Izgubljeno ali vrnjeno.** Prosite trgovino ali tržnico za vračilo denarja ali nov paket. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Podpora strankam in stik z ePost Global

Na epostglobalshipping.com ePost Global navaja brezplačno številko +1 866-784-8444 in lokalno +1 310-784-8485, brez delovnega časa in brez e-pošte podpore. Njegov spletni pomočnik ePost Assist je na epostassist.epgtrack.com, na strani za stik s podporo pa je obrazec za podporo. Za paket, ki se je nehal premikati, Peek doda povezavo na stran za stik s podporo ePost Global kot "Get help from ePost Global".

Za naročilo iz trgovine najprej vprašajte trgovino: ona je naročila dostavo. Ko paket prevzame partner, glede same dostave vprašajte partnerja.

## Sledite paketu ePost Global s Peekom

[Peek](/) takoj prepozna ePost Global iz EPG in 10 do 15 števk ("Detected carrier") in vpraša sledilnik ePost Global samo s to številko: poštna številka ali račun nista potrebna. Deluje tudi sledilna povezava iz sledilnika ePost Global ali iz PPX Track: Peek iz nje vzame številko, prvo, če jih povezava vsebuje več. Če imate samo številko partnerja, jo vseeno prilepite: Peek spremlja več kot 5500 prevoznikov.

Peek prikaže status, vsako vrstico z njenim krajem, ciljno državo ter partnerja z njegovo številko, kadar ju ePost Global poda. Izpusti vrstico napredka sledilnika, poštne številke in številke letalskih tovornih listov. Sledilnik ePost Global ne poda predvidenega datuma dostave, teže ali dokazila o dostavi, zato jih ne prikaže niti Peek. Povezava na strani paketa, "Open the ePost Global website", odpre številko v sledilniku ePost Global.

Sledilnik izpisuje čase brez časovnega pasu. Peek bere `Parcel Received and Processing` in `Parcel Shipped` po uri zvezne države obdelovalnega centra, kadar celotna zvezna država uporablja en čas, vrstice GLS po srednjeevropskem času in Royal Mail po britanskem času, druge vrstice pa po uri njihovega kraja ali odseka, na katerem je bil paket. Vsak čas je prikazan v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z "Times are in your time zone:" in njegovim imenom.

Kadar ePost Global imenuje partnerja, ki ga Peek pozna, to pove kartica paketa (na primer "Delivery with PostNL" ali "Announced to PostNL, not received yet", dokler ima ta partner samo najavo paketa brez lastnega skeniranja) in za številko EPG navede partnerjevo številko, če jo ePost Global poda. Peek nato vpraša tudi tega partnerja: pod njegovo številko, ali pod številko EPG, če ePost Global ne poda druge. Brez navedenega partnerja Peek za številko poštne pošiljke vpraša pošto ciljne države, kot zgoraj, za drugo številko pa tistega enega prevoznika, na katerega kaže njena oblika. Peek vpraša le prevoznike, katerih lastno sledenje bere. Ko ta prevoznik prikaže skeniranje vsaj tako sveže kot najnovejše od ePost Global, mu Peek sledi tam in ohrani zgodovino ePost Global. Sicer Peek ostane pri sledilniku ePost Global in njegovih kopijah partnerjevih vrstic. To velja tudi za paket, ki ga dostavlja evropsko omrežje GLS: ePost Global ne pove, katero nacionalno podjetje GLS ga dostavlja.

Dokler imate paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti od 6.00 po lokalnem času na dan, ko gre paket na dostavo, dokler odgovarja lastni sledilnik ePost Global (samo prek sledilnih storitev vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan); sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Ko dostavo prevzame drug prevoznik, Peek sledi tempu tega prevoznika. Po dveh dneh brez novic (12 ur, dokler paket še prikazuje "Label created" ali "Received by carrier") Peek preverja vsako uro, po sedmih dneh brez novic na "Label created" pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za "Every scan", "Important steps" ali "Delivery only". Peek namesto vas ne more stopiti v stik z ePost Globalom ali trgovino.

## Vprašanja o sledenju ePost Global

### Kaj je PPX Track (RRD) in kako je videti številka EPG?

PPX Track (in RR Donnelley / RRD International Logistics) sta drugi imeni, ki ju Peekov katalog povezuje z ePost Global. Njegove sledilne številke so `EPG` in 10 do 15 števk, Peek pa sprejme tudi sledilne povezave z epgtrack.com ali PPX Track.

### Kaj pomeni "In transit to" pri sledenju ePost Global?

`In transit to … tracking #: …` (ali `In transit via …`) se prikaže takoj po `Parcel Shipped` in označuje predajo iz ameriškega obdelovalnega centra ePost Global partnerju, ki vaš paket pelje naprej, skupaj s partnerjevo lastno številko za sledenje.

### Zakaj je moje sledenje ePost Global obtičalo na "Data Received"?

`Data Received` (in `Shipment in Transit to the ePost Global Processing Center` minuto pozneje) pomeni le, da je trgovina posredovala podatke naročila. ePost Global fizično nima paketa do `Parcel Received and Processing` — vprašajte trgovino, kdaj je pošiljko odpremila.

### Kdo dostavlja pakete ePost Global v moji državi?

Lokalni partner, naveden v vrstici o predaji pri ePost Global: v zgodovinah, ki jih vsebuje Peekova koda, so med partnerji OSM Worldwide, DAI Post (Nova Zelandija), ECMS Express, evropsko omrežje GLS, Royal Mail (Združeno kraljestvo), PostNL prek Springa in La Poste (Francija), poleg nacionalnih pošt ciljnih držav za mednarodne številke poštnih pošiljk.

### Kako stopim v stik z ePost Globalom?

Najprej vprašajte trgovino: ona je naročila dostavo. ePost Global navaja dve telefonski številki, +1 866-784-8444 in +1 310-784-8485, vendar nima e-pošte podpore, pri paketu, ki se je nehal premikati, pa povezava "Get help from ePost Global" v Peeku odpre stran za stik s podporo ePost Global.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 carine na postavko do €150 od 1. julija 2026, €2 pristojbine Unije za obdelavo od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 na postavko ne glede na vrednost, kaj je postavka
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – imena, oblika EPG, sledilne povezave, sledilnik, besedila in faze, vrstice partnerjev, ure, partner in njegova številka, ciljna država, kaj se izpusti, stran za pomoč
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk Purolator in USPS, predaja partnerju ali pošti v vaši državi
:::
