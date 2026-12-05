---
title: GlobalPost sledenje: številke GP in kdo dostavlja
description: Sledite paketu GlobalPost (GP…US/GB ali SDC): zakaj se Economy ustavi po carini, lokalni partnerji, roki dostave, izgubljeni paketi in podpora.
slug: globalpost-sledenje-posiljki
published: 2026-12-05
updated: 2026-12-05
---

Sledite paketu GlobalPost (del Auctane, ki ga uporabljajo prodajalci na ShipStation in Stamps.com) tako, da prilepite njegovo številko `GP` (`GP`, štiri črke storitve, deset števk in `US` ali `GB` — ali starejšo nalepko `SDC` + 15 števk) v zgornje polje ali na goglobalpost.com/tracking. GlobalPost pakete obdela v svojih odpremnih centrih in končno dostavo preda lokalni pošti ali kurirju (prikazanemu pod "Final Mile Tracking By" v sledilniku); pri GlobalPost Economy se sledenje običajno konča po uvozni carini. Če paket ne prispe v 30 dneh od odpreme, se najprej obrnite na prodajalca.

## Številka za sledenje GlobalPost: kako je videti

Peek prepozna trenutne številke GlobalPost po njihovi obliki: GP, štiri črke za storitev, deset števk, nato US ali GB za državo, iz katere je bil paket poslan. Z izmišljenimi črkami in števkami:

| Številka (izmišljena) | Kaj je to |
| --- | --- |
| `GPECON4829105736US` | GP, štiri črke, deset števk in US: paket GlobalPost, poslan iz Združenih držav. |
| `GPSTND4829105736GB` | Enako, s končnico GB: poslan iz Združenega kraljestva. |
| `SDC482910573649182` | SDC in 15 števk: starejša nalepka GlobalPost. Peek ne imenuje prevoznika samo iz številke: izberite GlobalPost s "Change". |
| `GPECON482910573US` | Samo devet števk: Peek ne prepozna nobenega prevoznika. Preverite, ali manjka števka. |
| `LZ482910576US` | Ameriška številka poštne pošiljke, ne oblika GlobalPost: Peek imenuje [USPS](carrier:usps). Če zanjo izberete GlobalPost, Peek pove, da "doesn’t issue numbers like this one". |

Peek prezre presledke, vezaje in male črke.

**Kje jo najdete.** V sporočilu prodajalca o odpremi ali na strani vašega naročila. Če je ne najdete, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number) in [oblike številk za sledenje](guide:tracking-number-formats).

**Druga številka.** Pod "Final Mile Tracking By" lahko sledilnik GlobalPost poda lastno številko dostavnega podjetja za paket in paket odpre tudi s to številko.

## Razlaga statusov sledenja GlobalPost

Sledilnik GlobalPost skeniranja izpisuje od najnovejšega, vsako s časom, besedilom in večinoma krajem, ter skeniranja svojih partnerjev pove z lastnimi besedami. V vrstnem redu, v katerem jih paket sreča:

| GlobalPost pravi | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Label Created` | Prodajalec je ustvaril nalepko. Nič se še ni premaknilo. | "Label created" |
| `Data Received` | GlobalPost ima podatke o paketu od prodajalca, še ne samega paketa. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partner ga je skeniral: USPS na poti do GlobalPost ali pošta v vaši državi. | "In transit" |
| `Arrived at GlobalPost Facility` | Odpremni center GlobalPost ima paket. Skeniranja USPS na poti tja so lahko prej. | "Received by carrier" ali "In transit" po prejšnjem skeniranju na poti |
| `Departed GlobalPost Facility` | Zapustil je ta center. | "In transit" |
| `Departed from Origin Country` | Zapustil je Združene države ali Združeno kraljestvo. | "In transit" |
| `In Transit`, `In-Transit` | Na poti. | "In transit" |
| `Arrived in Destination Country` | Prispel je v vašo državo. | "In transit" |
| `In Customs` | Na carini v vaši državi je. | "At customs" |
| `Cleared Customs` | Carina ga je spustila naprej. | "In transit" |
| `Out for Delivery` | Na današnji dostavni poti. | "Out for delivery" |
| `Attempted Delivery` | Dostavno podjetje je poskusilo; nihče ga ni mogel prevzeti. | "Delivery attempted" |
| `Exception, No Action Required` | Težava pri dostavi v vaši državi, pri kateri vam ni treba ukrepati. | "Needs attention" |
| `Delayed, No Action Required` | Zamuda; z vaše strani ni treba storiti ničesar. | "Needs attention" |
| `Delivered` | Dostavljeno. | "Delivered" |

Vrstica se lahko konča z opombo GlobalPost, da posodobitve sledenja lahko trajajo nekaj časa: besedilo pred njo je status. Vsako drugo vrstico Peek bere po njenem besedilu s pravili, ki jih uporablja za vsakega prevoznika; vrstica, ki je ne pozna, se prikaže, kot je napisana.

**Vračila.** Sledilnik GlobalPost vračilo prikaže kot dostavo: paket, poslan nazaj, se prav tako konča z `Delivered` v kraju pošiljatelja. Kadar je ta kraj v drugi državi kot vaša, Peek prikaže "Returned to sender".

## Kdo dostavlja pakete GlobalPost v vaši državi

GlobalPost pakete Economy in Standard za pot v tujino preda poštnemu prevozniku, kot je USPS. Njegove strani ne navajajo dostavnega partnerja po državah, vendar to lahko stori sledilnik skupaj s številko partnerja.

**Kaj prikazuje sledenje, je odvisno od storitve**, ki jo je izbral prodajalec:

| Storitev | Sledenje | Carine in davki | Čas, ki ga GlobalPost navede prodajalcu |
| --- | --- | --- | --- |
| Economy | v vašo državo, dokler ne opravi carine | plačate vi | 10 do 14 delovnih dni |
| Standard | do vaših vrat | plačate vi | 6 do 10 delovnih dni |
| Plus, Plus – Duties & Taxes Included | do vaših vrat | plača prodajalec | 5 do 8 delovnih dni |
| Flat Rate (prej Go) | do vaših vrat | v ceni prodajalca | 6 do 10 delovnih dni |

Iz Združenih držav Plus dosega več kot 30 držav, med njimi Združeno kraljestvo, Irsko, Kanado in Avstralijo; Flat Rate pokriva Kanado, Avstralijo, Novo Zelandijo, Hongkong in Mehiko. Niste prepričani, katero imate? Vprašajte prodajalca.

**Neuspešna dostava in prevzem.** Podjetje, ki dostavlja v vaši državi, opravlja poskuse dostave in hrani neprevzet paket: vprašajte ga z njegovo številko. Glejte [neuspešna dostava](guide:missed-delivery), [neprevzeti paketi](guide:uncollected-parcel) in strani pošt: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Carina.** Pri storitvah Economy in Standard carine in davke plačate vi ("Delivered Duties Unpaid"). Na Irskem in v preostalem delu EU za blago, kupljeno prek spleta zunaj EU, od 1. julija 2026 velja €3 carine na vrsto izdelka za pakete v vrednosti do €150, od 1. novembra 2026 pa €2 pristojbine Unije za obdelavo na vrsto izdelka ne glede na vrednost. Na območju DDV EU se plača tudi uvozni DDV, razen če je bil zaračunan ob nakupu prek IOSS. Severna Irska se glede carine in DDV za blago šteje kot ozemlje EU, navaja Evropska komisija. Strani storitev GlobalPost ne navajajo, kako se pristojbina €2 zaračunava: vprašajte prodajalca, ali jo je vaša cena vključevala. Drugje glejte [paketi, zadržani na carini](guide:customs).

## Paket GlobalPost se ne posodablja, je izgubljen ali vrnjen

**Še nič.** Dokler sledilnik GlobalPost nima vrstice za številko, Peek prikaže "Waiting for GlobalPost" in še naprej preverja. Če GlobalPost po dveh dneh številke še vedno ne pozna in je ne najde niti nobena sledilna storitev, Peek zapiše: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Samo pri `Label Created` paket morda še ni prispel do GlobalPost. Če po nekaj dneh ni ničesar, vprašajte prodajalca, ali je bil poslan.

**Dnevi brez posodobitve.** GlobalPost navaja, da lahko posodobitve pri mednarodnih pošiljkah trajajo nekaj časa in da jih lahko upočasnijo vreme, prazniki, stavke in carina. Pri Economy se sledenje konča po carini v vaši državi. Kadar paket, ki je še na poti, štiri dni nima novega skeniranja, ga Peek označi z dnem zadnjega skeniranja ("No tracking update since Mon 12 Oct") in opombo, da paketi na dolgih letih, na carini ali čez vikend pogosto utihnejo; po treh tednih brez novosti opomba svetuje, da namesto tega vprašate prodajalca. Opomba povezuje na stran za podporo GlobalPost ("Get help from GlobalPost") ali na stran za pomoč dostavnega podjetja, ko Peek paketu sledi tam in to stran pozna. Paket, ki še kaže "Label created", ne dobi ne opombe ne povezave: Peek pravi "The sender hasn’t handed it to GlobalPost yet." Glejte [zakaj sledenje preneha s posodobitvami](guide:tracking-not-updating).

**Ni prispel po 30 dneh.** GlobalPost vas prosi, da se obrnete na prodajalca, če paket ne prispe v 30 dneh od datuma odpreme: prodajalec lahko preveri in pri GlobalPost vloži zahtevek v 90 dneh od odpreme. Zahtevek traja do tri tedne. Glejte [izgubljeni paketi](guide:lost-parcel).

**Dostavljeno, a ni prišlo nič.** Vprašajte dostavno podjetje, navedeno v sledenju, nato prodajalca. Glejte [dostavljeno, a ni prejeto](guide:delivered-not-received).

**Nedostavljivo ali vrnjeno.** GlobalPost navaja običajne vzroke: napačen ali nepopoln naslov, neplačane carine ali davki, spregledana carinska obvestila, prepovedani predmeti ali paket, ki ga v državi ni mogoče ocariniti. Takrat ga prevzame pošta ciljne države: v večini primerov se vrne prodajalcu ali čaka na lokalni pošti. GlobalPost ne more podati datuma vračila in zanj od pošte ne dobi nove številke za sledenje. Njegovi pogoji izključujejo nedostavljive pakete iz zahtevkov, zato vprašajte prodajalca za vračilo denarja ali nov paket. Glejte [vrnjeno pošiljatelju](guide:returned-to-sender).

## Podpora strankam in stik z GlobalPost

Podpora strankam GlobalPost odgovarja na info@goglobalpost.com in na (888) 899-1255, od ponedeljka do petka od 6.00 do 18.00 po pacifiškem času (Pacific time). Njegov [kontaktni obrazec](https://www.goglobalpost.com/contact-support/) sprejema tudi prejemnike: izberite "Recipient" in vnesite številko za sledenje. GlobalPost navaja, da njegova podporna ekipa vidi iste podatke kot sledilna stran.

Za paket, ki ni prispel, vas GlobalPost najprej napoti na prodajalca: prodajalec je naročil dostavo in vloži morebitni zahtevek. Paket iz Kitajske, poslan s China Post, ni pošiljka GlobalPost, pravi GlobalPost: vprašajte pošiljatelja.

## Sledite paketu GlobalPost s Peekom

[Peek](/) takoj imenuje GlobalPost po številki GP ("Detected carrier") in vpraša sledilnik GlobalPost samo s to številko: poštna številka ali račun nista potrebna. Deluje tudi povezava iz sledilnika GlobalPost. Za starejšo številko SDC izberite GlobalPost s "Change". Če imate samo številko dostavnega podjetja, jo vseeno prilepite: Peek spremlja več kot 4500 prevoznikov.

Peek prikaže status, vsako skeniranje z njegovim krajem, ciljno državo in dostavno podjetje z njegovo številko, kadar ju GlobalPost navede. Izpusti vrstico napredka, kraj pošiljatelja in vaš kraj ter poštne številke. GlobalPost ne poda predvidenega datuma dostave, teže ali dokazila o dostavi, zato jih ne prikaže niti Peek. "Open the GlobalPost website" odpre številko v sledilniku GlobalPost.

Časi GlobalPost nimajo časovnega pasu: Peek bere vsako skeniranje po uri njegovega kraja ali odseka, na katerem je bil paket, in ga prikaže v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z "Times are in your time zone:" in njegovim imenom.

Kadar GlobalPost imenuje dostavno podjetje, ki ga Peek pozna pod tem imenom, kartica paketa izpiše "Delivery with" s tem podjetjem in za številko GP navede njegovo številko, Peek pa vpraša tudi to podjetje. Dokler ima to podjetje samo najavo paketa brez lastnega skeniranja, kartica namesto tega prikaže "Announced to …, not received yet". S številko, a brez podjetja, ki ga Peek pozna, Peek za številko poštne pošiljke vpraša pošto vaše države ali tistega enega prevoznika, na katerega kaže oblika številke. Ko ima to podjetje skeniranje vsaj tako sveže kot najnovejše od GlobalPost, Peek tam sledi paketu in ohrani zgodovino GlobalPost.

Dokler imate paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti (vsakih 5, ko mora sledilnik GlobalPost odpreti v brskalniku) od 6.00 po lokalnem času na dan, ko gre paket na dostavo, dokler odgovarja lastni sledilnik GlobalPost (samo prek sledilnih storitev vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan); sicer, in po dveh dneh brez novic (12 ur, dokler paket še prikazuje "Label created" ali "Received by carrier"), preverja vsako uro, po sedmih dneh brez novic na "Label created" pa vsakih 6 ur. Ko Peek paketu sledi pri dostavnem podjetju, sledi tempu tega podjetja. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za "Every scan", "Important steps" ali "Delivery only". Peek namesto vas ne more stopiti v stik z GlobalPost ali prodajalcem.

## Vprašanja o sledenju GlobalPost

### Ali je GlobalPost zanesljiv in kako je videti sledilna številka GP?

Da: GlobalPost je del Auctane, pošilja v več kot 220 držav prek platform, kot sta ShipStation in Stamps.com, in navaja, da je dostavil več kot 60 milijonov pošiljk. Trenutne številke imajo 18 znakov — `GP`, štiri črke za storitev, deset števk in `US` ali `GB` — medtem ko se starejše nalepke začnejo s `SDC` in 15 števkami.

### Zakaj se je moje sledenje GlobalPost Economy ustavilo po carini?

Pri GlobalPost Economy se sledenje konča, ko paket prispe v vašo državo in opravi carinjenje, zato lahko paket vseeno prispe brez nadaljnjih posodobitev. Standard, Plus in Flat Rate vključujejo sledenje od vrat do vrat; v sledilniku GlobalPost preverite "Final Mile Tracking By" za morebitno številko lokalnega prevoznika.

### Kdo dostavlja pakete GlobalPost v moji državi?

Lokalni poštni ali komercialni prevoznik v vaši ciljni državi. Sledilnik GlobalPost lahko prikaže prevoznika in njegovo lastno sledilno številko pod "Final Mile Tracking By", Peek pa vpraša tudi tega prevoznika, ko ga pozna, ali pošto vaše države za številko poštne pošiljke.

### Koliko časa traja dostava z GlobalPost?

GlobalPost navaja 5 do 6 dni v bližnje države in do 20 dni dlje; prodajalcem navaja 10 do 14 delovnih dni za Economy, 6 do 10 za Standard in Flat Rate ter 5 do 8 za Plus (vključno s carinami in davki) od trenutka, ko njegov odpremni center obdela paket.

### Kako stopim v stik z GlobalPost ali prijavim manjkajoči paket?

Pišite na `info@goglobalpost.com`, pokličite `(888) 899-1255` (od ponedeljka do petka, 6.00–18.00 Pacific time) ali uporabite možnost "Recipient" na [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Če vaš paket ne prispe v 30 dneh od odpreme, GlobalPost prejemnikom svetuje, da se najprej obrnejo na prodajalca, saj morebitni zahtevek v 90 dneh vloži prodajalec.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, kako deluje, sledenje, zamude, roki dostave, vračila, zahtevki, brez zahtevkov za nedostavljive pakete
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – primerjava storitev: sledenje, carine, tranzitni časi
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-pošta, telefon, delovni čas, obrazec, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – države, dostavljene pošiljke
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – sledilnik
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – odpremni centri, tranzitni čas kot ocena
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 carine na vrsto izdelka do €150, €2 pristojbine Unije za obdelavo, datumi
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 na vrsto izdelka ne glede na vrednost
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – oblike številk, besedila, dostavni partner, vračila, ure
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblika številke USPS, predaja dostavnemu podjetju
:::
