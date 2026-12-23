---
title: PostNL sledenje: številke, statusi in dostava v tujini
description: PostNL sledenje zunaj Nizozemske: kaj pomenijo številke NL in 3S, kaj sporočajo statusi na postnl.post, kdo dostavlja pri vas in koga vprašati.
slug: postnl-sledenje-posiljki
published: 2026-12-03
updated: 2026-12-24
---

PostNL je nizozemska pošta. Pošilja pakete in pisma nizozemskih trgovin v tujino, prek svoje mednarodne enote Spring GDS pa prevaža pakete za spletne prodajalce po vsem svetu. Oboje lahko spremljate na mednarodni strani PostNL, [postnl.post](https://postnl.post/), ali v polju zgoraj. V vaši državi paket dostavi lokalni prevoznik, pogosto nacionalna pošta. Številka je v potrditvenem e-poštnem sporočilu trgovine o odpremi ali na strani vašega naročila.

## Številka za sledenje PostNL: kako je videti

PostNL uporablja dve vrsti črtnih kod, glede na svojo dokumentacijo za razvijalce. Z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `CW000000005NL` | Dve črki, 9 števk, nato NL: mednarodna številka poštne pošiljke PostNL. Začetek s C pomeni paket v državo zunaj EU, na primer v Združeno kraljestvo, ZDA, Kanado ali Avstralijo. |
| `LA000000005NL` | L: manjši paket ali pismo s sledenjem. `LW` je ista storitev. |
| `RI000000005NL` | R: priporočeno pismo. `RF` je ista storitev. |
| `UL000000005NL` | U: pošiljka brez sledenja. Ne računajte na skeniranja v vaši državi. |
| `3SABCD000000000` | 3S, črkovna koda stranke, nato števke, skupaj 15 znakov: paketna črtna koda PostNL. |
| `3SABCD0000000` | Ista črtna koda v 13-znakovni obliki. PostNL jo uporablja za Parcel EU, svojo paketno storitev iz Nizozemske v druge države EU, na primer na Irsko. |

Zadnja od devetih števk v številki NL je kontrolna števka, zato ena napačna števka številko običajno naredi neveljavno.

postnl.post sprejme do 150 številk naenkrat. Odgovarja na številke NL in 15-znakovne črtne kode 3S, zavrne pa 13-znakovne z »The shipment barcode was incorrect.«. Za te, na primer črtno kodo Parcel EU za Irsko, pri trgovini vprašajte za številko partnerja. Ko trgovina naroči nalepko Parcel EU, ji PostNL dodeli črtno kodo partnerja v tujini, ki bo dostavil paket, in tej črtni kodi lahko sledite pri partnerju. Še vedno se lahko spremeni, dokler je paket na Nizozemskem.

## Razlaga statusov sledenja PostNL

postnl.post prikazuje vrstico napredka, `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, pod njo pa skeniranja v angleščini. Večina skeniranj navede državo, v kateri so nastala. Vrstice, ki jih boste srečali, približno po vrstnem redu:

| postnl.post sporoča | Kaj pomeni za vas |
| --- | --- |
| `Pre-advised`, `Preparing` | Pošiljatelj je naročil pošiljko in poslal podatke PostNL. PostNL paketa morda še nima. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL je prevzel zbirno pošiljko pošiljatelja; posamično skeniranje vašega paketa morda šele sledi. |
| `The item is received by PostNL` | PostNL je skeniral vaš paket. To se lahko pojavi dneve po vrstici o sprejemnem centru. |
| `Departed`, `Transit` | Na poti med državami, pogosto z letalom. |
| `Arrived` | Prispel je v državo na svoji poti, običajno v vašo. |
| `Customs` | Na carini v ciljni državi. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Razvršča se v državi, prikazani ob skeniranju. |
| `The item is at the local delivery office` | Na lokalni pošti, ki ga bo dostavila. |
| `The item is out for delivery` | Na poti je k vam. |
| `Driver is en route to the pickup location` | Na poti je na prevzemno mesto, ne na vaš naslov. |
| `Pick-up point` | Čaka vas na prevzemnem mestu. |
| `Unsuccesfull`, `Undelivered` | Poskus dostave ni uspel. Zapis je lasten zapis PostNL. |
| `Undeliverable item, has been returned to shipper` | Vrača se k pošiljatelju. |
| `The item has been returned and arrived at PostNL` | Vrnjeni paket je prispel k PostNL. |
| `Delivered` | Dostavljeno. |

`The shipment barcode was not found.` pomeni, da postnl.post pod to številko še nima ničesar ali pa je kateri znak napačen. »Destination: unknown« na strani z rezultati pomeni, da še nobeno skeniranje ni navedlo ciljne države. Če Peeku vnesete poštno številko dostave za črtno kodo 3S ali številko S10, na primer številko NL, prebere tudi lastno sledenje PostNL, kjer so vrstice drugačne: za paket, ki ga PostNL dostavlja v tujini, `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (v dostavi) in `We missed you; we’ll try again` (neuspešen poskus dostave).

## Kdo dostavlja pakete PostNL v vaši državi

PostNL ali Spring GDS prepelje paket do vaše države. Spring GDS navaja, da »upravlja mednarodni del poti, medtem ko lokalni partner upravlja končno dostavo«, in da je paket ob vstopu v vašo državo »pogosto predan vaši lokalni poštni službi (npr. USPS, Royal Mail, Correos)«.

- **Združene države Amerike**: [USPS](carrier:usps). Poizvedba za pošiljko iz tujine gre prek pošiljatelja, ki se obrne na svojo pošto. Za poslovne pakete v celinski del ZDA in Portoriko trgovina podpiše dodatek, ki PostNL omogoča carinjenje in vnaprejšnje plačilo uvoznih dajatev v njenem imenu.
- **Združeno kraljestvo**: [Royal Mail](carrier:royal-mail), ena od lokalnih pošt, ki jih navaja Spring GDS.
- **Irska**: [An Post](carrier:an-post) za poštne pošiljke. Črtna koda Parcel EU gre namesto tega k partnerju PostNL na Irskem, ki ga PostNL ne imenuje.
- **Kanada**: [Canada Post](carrier:canada-post). Če njeno orodje Track ne pokaže ničesar, Canada Post prosi, da pošiljatelj sproži poizvedbo pri pošti v svoji državi.
- **Avstralija**: [Australia Post](carrier:australia-post).

Številka NL sledi standardu S10 Svetovne poštne zveze (UPU), oštevilčenju, ki si ga pošte delijo za pošiljke v mednarodni izmenjavi, zato jo lahko poskusite na strani svoje pošte, ko paket prispe. Nesledena pošiljka `UL` tam morda ne bo pokazala ničesar.

Poskusi dostave, obvestila in rok hrambe sledijo pravilom vašega lokalnega prevoznika; glejte [zgrešena dostava](guide:missed-delivery) in [neprevzeti paketi](guide:uncollected-parcel). Carine in dajatve so opisane v [paketi, zadržani na carini](guide:customs).

## Paket PostNL brez posodobitev, izgubljen ali vrnjen

**Še brez skeniranj.** `Pre-advised` ali `Preparing` pomeni, da je prodajalec naročil pošiljko, vendar je morda še ni oddal. Spring GDS svetuje, da za prvo skeniranje počakate 24 do 48 ur po prejemu številke.

**Zastoj med prevozom.** Po `Departed` ali `Transit` paket, ki potuje po zraku ali morju, do prihoda ne dobi skeniranj, carina pa pakete pogosto zadrži več dni. Nato poskusite isto številko pri svoji nacionalni pošti. Po štirih dneh brez novega skeniranja pri »Label created«, »Received by carrier« ali »In transit« Peek na vašem seznamu prikaže dan zadnjega skeniranja (»No tracking update since Mon 12 Oct«), na strani paketa pa: »Parcels often go quiet on long flights, at customs or over a weekend.«, s povezavo »Get help from PostNL« do podpore strankam PostNL. Po treh tednih brez skeniranja stran namesto tega napiše: »Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.« Več v [zakaj se sledenje neha posodabljati](guide:tracking-not-updating). Paket, ki ima le `Pre-advised` ali `Preparing`, ne dobi nobene od teh dveh opomb: od naslednjega dne Peek zapiše »The sender hasn’t handed it to PostNL yet.«

**Dostavljeno, a ga ni tam.** Spring GDS predlaga, da preverite pri sosedih, na varnih mestih, kot sta veranda ali garaža, ter na morebitni recepciji. Dodaja tudi, da prevozniki včasih označijo pošiljko kot dostavljeno do 24 ur, preden dejansko prispe. Nato se obrnite na prodajalca. Glejte [dostavljeno, a neprejeto](guide:delivered-not-received).

**Izgubljeno ali poškodovano.** Takoj obvestite prodajalca in fotografirajte poškodovano embalažo: prodajalec potrebuje fotografije za vložitev reklamacije pri Spring GDS. Glejte [izgubljen paket](guide:lost-parcel).

**Vrnjeno.** Prosite prodajalca, da naročilo ponovno pošlje ali vam povrne kupnino. Spring GDS kot pogosta razloga navaja »Incorrect Address« in »Unclaimed« po izteku roka hrambe ter opozarja, da vračila ni mogoče ustaviti, ko se enkrat začne. Glejte [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontakt in podpora strankam PostNL

Prebrano 22. oktobra 2026:

- **postnl.post**: »Questions about your delivery outside The Netherlands? Please contact your webshop.« Za dostave znotraj Nizozemske usmerja na podporo strankam PostNL.
- **Spring GDS**: s potrošniki ne more obravnavati pošiljk zaradi varstva podatkov in pogodb s prodajalci. Račun ima prodajalec, ki tudi odpira poizvedbe pri Spring GDS.
- **Vaš lokalni prevoznik**: za zgrešeno dostavo ali nov datum dostave se obrnite neposredno nanj; Spring GDS ne more urejati lokalnih ponovnih dostav.

Za vse drugo je trgovina ali spletna tržnica, kjer ste kupili, najhitrejša pot.

## Sledite paketu PostNL s Peekom

[Peek](/) takoj prepozna številke NL z veljavno kontrolno števko in črtne kode 3S s štiričrkovno kodo stranke. Črtna koda 3S s tremi črkami gre k [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), čeprav tudi lastna navodila PostNL prikazujejo tričrkovne kode. Pri krajši kodi stranke Peek po obliki ne more določiti prevoznika (pri dveh črkah vpraša tudi DHL eCommerce Netherlands): vseeno jo prilepite, saj Peek spremlja več kot 5.500 prevoznikov. Med preverjanjem prikaže »Checking tracking services…«; če se prikaže napačen prevoznik, izberite PostNL z »Change«. Povezave s postnl.post (`/track?barcodes=`) in mailingtechnology.com, sledenja Spring GDS (`/tracking?tn=`), se preberejo kot PostNL. Za črtno kodo 3S ali številko S10 obrazec ponudi tudi neobvezno polje »Delivery postcode«: »PostNL shows a parcel sent within the Netherlands only with the delivery postcode.« Z njim in državo za poštno številko zunaj Nizozemske Peek najprej vpraša lastno sledenje PostNL; brez njega vpraša druge vire.

Peek bere postnl.post ter lastno sledenje PostNL, ko vnesete poštno številko. Prikazuje status, zgodovino z državo vsakega skeniranja, čas dostave in ciljno državo. Časi skeniranj so prikazani v časovnem pasu vaše naprave (na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in njegovim imenom); v državah z več časovnimi pasovi, kot so ZDA, Kanada in Avstralija, mora Peek predpostaviti enega, zato lahko skeniranje odstopa za nekaj ur. PostNL ne podaja pošiljatelja. Pričakovani datum ali časovno okno dostave poda le lastno sledenje PostNL, ko vnesete poštno številko. Za številko NL Peek takoj, ko PostNL navede cilj, pod isto številko vpraša nacionalno pošto te države, kot sta Royal Mail ali USPS, in preklopi nanjo, ko pokaže novejši napredek. postnl.post označuje 13-znakovne črtne kode 3S kot napačne, zato za te brez poštne številke Peek išče paket prek [univerzalnih storitev za sledenje](guide:universal-tracker).

Dokler imate paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja PostNL do vsakih 30 minut, tudi med dostavo; sicer ter po dveh dneh brez novosti (12 ur, dokler paket še vedno kaže »Label created« ali »Received by carrier«) preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ročna osvežitev počaka istih 30 minut. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Ko dostavo prevzame drug prevoznik, Peek sledi tempu prevoznika, ki dostavlja paket. Peek vas lahko obvešča ob vsakem skeniranju, ob pomembnih korakih ali samo na dan dostave. V vašem imenu ne more stopiti v stik s PostNL ali s trgovino.

## Vprašanja o sledenju PostNL

### Kje je moj paket PostNL?

Zadnje skeniranje pove fazo in državo, v kateri je. Ko skeniranje pokaže vašo državo, poskusite isto številko na strani svoje nacionalne pošte: ta ima običajno podrobnejša lokalna skeniranja.

### Kaj pomeni »The shipment barcode was incorrect«?

postnl.post te črtne kode ne sprejme. Običajno gre za 13-znakovno črtno kodo 3S, format Parcel EU družbe PostNL. Vprašajte trgovino za številko dostavnega partnerja in ji sledite pri partnerju.

### Kdo dostavlja pakete PostNL v ZDA ali Združenem kraljestvu?

Običajno nacionalna pošta. Spring GDS, mednarodna enota PostNL, navaja, da se paket ob vstopu v vašo državo pogosto preda lokalni poštni službi, kot sta USPS ali Royal Mail. Ko skeniranje pokaže vašo državo, poskusite isto številko NL na strani te pošte.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 številk, vrstica napredka, besedila skeniranj, odgovora »not found« in »incorrect«, cilj, obrnite se na spletno trgovino
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13- ali 15-znakovne črtne kode 3S, črkovna koda stranke, območje S10 NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – 13-znakovni 3S Parcel EU in ciljne države, črtna koda partnerja, Parcel Non-EU C in CW, LA/LW, RI/RF, UL, dodatek za ZDA za carinjenje in vnaprej plačane dajatve
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – del skupine PostNL, čezmejna spletna trgovina
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – lokalna poštna služba, lokalni partner, oblika številke, prvo skeniranje, zastoji v prevozu in na carini, dostavljeno, a neprejeto, reklamacije, vračila, ponovne dostave, brez stika s potrošniki
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – vprašanja glede sledenja gredo spletni trgovini
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – pošiljatelj sproži poizvedbo pri svoji pošti
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – pošiljatelj zunaj ZDA gre prek svoje pošte
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – oštevilčenje, ki si ga pošte delijo, kontrolna števka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj Peek bere in prikazuje
:::
