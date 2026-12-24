---
title: DPD UK sledenje: statusi, Pickup mesta in kontakt
description: Sledite paketu DPD UK s številko paketa ali obvestilom: kaj pomeni posamezen status, 1-urni Predict termini, 6.000+ Pickup mest in 0121 275 0500.
slug: dpd-uk-sledenje-posiljki
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (del Geoposta in skupine La Poste) dostavlja pakete po vsem Združenem kraljestvu za spletne trgovine. Paketu sledite na [sledilni strani DPD](https://track.dpd.co.uk/) s številko paketa (opažene imajo 14 števk, mnoge se začnejo s `1550` ali `1597`) ali številko z obvestila »sorry we missed you« in poštno številko, ali prilepite številko paketa v zgornje polje. Na dan dostave DPD Predict pošlje enourno dostavno okno po SMS in e-pošti ter omogoča preusmeritev k sosedu, na varno mesto ali na eno izmed več kot 6.000 mest DPD Pickup.

## Kje najdem svojo številko za sledenje DPD?

Številko ima trgovina, ki je paket poslala. Lahko tudi tapnete povezavo v e-pošti ali SMS od DPD. Če je voznik pustil obvestilo »sorry we missed you«, je številka ob črtni kodi, sledilna stran DPD pa sprejme tudi številko z obvestila. Ste jo izgubili? Glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

Lastne strani DPD ne opisujejo oblike številke. Številke paketov, opažene pri sledenju DPD UK, imajo 14 števk, mnoge pa se začnejo s `1550` ali `1597`; stran DPD lahko za njimi izpiše kontrolni znak.

| Številka (izmišljena) | Kaj je to |
| --- | --- |
| `15501234567890` | Številka paketa DPD UK: 14 števk, ki se začnejo s `1550` (ali `1597`). |
| `15501234567890Q` | Ista številka s kontrolnim znakom DPD na koncu. |
| `19999999999980` | Katerih koli drugih 14 števk: lahko je DPD UK, druga država DPD ali drug prevoznik. |

Tudi druge države DPD uporabljajo 14 števk, prav tako [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR in BRT, zato števke same ne dokazujejo, kdo ima vaš paket. Sporočila DPD pa: njegovi SMS zdaj prihajajo od »DPD UK« (ali »DPD Local« ali »DPDgroup UK«) z imenom trgovine v besedilu. DPD Local je sestrska znamka DPD. Na Irskem gredo paketi z [DPD Ireland](carrier:dpd-ie), ki ima svoje številke.

## Razlaga statusov sledenja DPD

Sledenje DPD UK je le v angleščini. To so vrstice, ki jih prikaže večina paketov, po vrsti:

| DPD navaja | Kaj to pomeni za vas | Peek prikazuje |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Trgovina je naročila dostavo. DPD paketa še nima. | »Label created« |
| `We've received your order details, and we're expecting your parcel shortly` | Nalepka je naročena in DPD pričakuje, da pošiljatelj odda paket v DPD Pickup Shopu. | »Label created« |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Paket je bil oddan v DPD Pickup Shopu. | »Received by carrier« |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD ga je prevzel in ga pelje v skladišče ali že proti vam. | »In transit«; vrstica za skladišče prikaže »Received by carrier«, kadar pred njo ni bilo oddaje v Pickup Shopu |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | V skladišču DPD, v sortiranju. | »In transit« |
| `Your parcel is at our depot ready for delivery` | V skladišču, pripravljen na dostavno pot. Kasneje ista vrstica glasi `Your parcel is at our depot`. | »In transit« |
| `A notification has been sent to advise you when the delivery will take place` | DPD vam je poslal SMS ali e-pošto z dnevom dostave ali enournim oknom. | Prejšnji status ostane |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Izbrali ste drug dan dostave, včasih z uro. Dan in ura se razlikujeta. | Prejšnji status ostane |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Danes na dostavi, z uro pričakovanega prihoda, kadar jo DPD navede. Ure se razlikujejo. | »Out for delivery« |
| `As requested, your parcel will now be left in your selected safe place` | Vi (ali nastavitve vaše aplikacije DPD) ste izbrali varno mesto in voznik ga bo pustil tam. | Prejšnji status ostane |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Voznik ni mogel dostaviti in se vrne na dan, ki ga navede DPD; dan se razlikuje. Vrstica DPD navaja tudi ime voznika, ki ga Peek izpusti. | »Delivery attempted« |
| `Your parcel has been delivered` | Dostavljeno. Naslov doda čas in dan. | »Delivered« |
| `Your parcel is waiting for you at home (left in safe place)` | Dostavljeno in puščeno na vašem varnem mestu. | »Delivered« |
| `Your delivery has been cancelled` | Pošiljatelj je preklical dostavo. DPD vas prosi, da se obrnete na navedeno trgovino. | »Needs attention« |

`We have X-rayed your parcel as part of our normal security procedures` je rutinski pregled: ni vam treba storiti ničesar (»In transit« v Peeku). Pri paketu, ki ga DPD UK pošlje v tujino, `Your parcel has left our sortation facility and is on it's onwards journey` (zapis DPD) pomeni, da je zapustil Združeno kraljestvo, zgodovina pa nato vsebuje vrstice dostavnega partnerja: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` in `Duties and Taxes paid` (»At customs« v Peeku), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` (»Out for delivery«) in `The parcel has been delivered` (»Delivered«). Vrstice brez koraka v oklepaju se prikažejo kot »In transit«.

## Možnosti dostave DPD, Pickup mesta in zgrešene dostave

**Predict.** DPD pošlje enourno dostavno okno po SMS in e-pošti. Prispe na dan dostave, ko voznik naloži kombi, običajno do 12:00. Zemljevid v živo ga nato zoži na 15-minutni termin. Samega okna ne morete spremeniti.

**Sprememba dostave.** Večer prej in na sam dan vam SMS, e-pošta ali aplikacija DPD omogoča izbiro drugega dneva, soseda, varnega mesta ali DPD Pickup Shopa, ali nadgradnjo na dostavo pred 10:30 ali pred 12:00, popoldne, ali v soboto ali nedeljo. Če je pošiljatelj zahteval podpis, nekatere od teh možnosti niso na voljo. Če ga želite poslati na [drug naslov](guide:change-delivery-address), se obrnite na trgovino.

**Ni vas doma.** DPD samodejno poskusi pri sosedu. Njegovi pogoji opredeljujejo soseda kot nekoga, ki živi ali dela v oddaljenosti do 50 metrov hoje. Vnaprej lahko določite želenega soseda ali varno mesto. Sicer voznik pusti obvestilo, z referenčno in poštno številko pa lahko izberete nov datum, varno mesto, soseda ali Pickup Shop. Strani DPD ne povedo, koliko poskusov opravi. Če ste bili doma in voznik ni prišel, sledilna stran DPD pokaže, kje je voznik pustil obvestilo »sorry we missed you«, in omogoča izbiro ponovne dostave ali prevzema; voznik se isti dan ne more vrniti. Sledenje pravi dostavljeno, pa ga ne najdete? Najprej preverite varno mesto in sosede, saj DPD samodejno poskusi pri sosedu, nato glejte [dostavljeno, a neprejeto](guide:delivered-not-received).

**Pickup mesta.** DPD ima več kot 6.000 mest Pickup, vključno s poslovalnicami Sainsbury's, Post Office, Co-op, Morrisons, Argos in Matalan. Paket, ki ga preusmerite tja, je običajno pripravljen naslednji dan. Prinesite dva osebna dokumenta: dokument s fotografijo in nekaj z vašim naslovom, na primer račun za komunalne storitve. Sledilna stran DPD prikaže datum, do katerega ga morate prevzeti; DPD ne objavlja fiksnega števila dni. Aplikacija DPD ponuja tudi dostavo v paketomat.

## Paket DPD ni dostavljen, zamuja ali je poškodovan

**Zamude.** Časi dostave DPD so ocene. Ko je na vašem območju zamuda, jo sledilna stran lahko prikaže z novim ocenjenim datumom, [stran Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) DPD pa preveri vašo poštno številko. Če se več dni nič ne premakne, preberite [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in vprašajte trgovino.

**Izgubljen ali poškodovan.** Pogodbo z DPD ima trgovina, zato zahtevek vloži ona. Po pogojih DPD mora pošiljatelj prijaviti izgubo ali poškodbo v 14 dneh od odpreme in vložiti zahtevek v enem letu. Shranite embalažo in naredite fotografije. Pri izgubljenem paketu vas DPD lahko prosi za podpis pisma, ki potrjuje, da nikoli ni prispel.

**Nedostavljen.** DPD lahko paket, ki ga ne more dostaviti, vrne po najmanj 5 koledarskih dneh.

**Uvozne dajatve.** Paketi iz držav zunaj Združenega kraljestva imajo lahko DDV ali carino, ki ju zaračuna dostavno podjetje. GOV.UK navaja, da to podjetje paket običajno hrani približno 3 tedne in ga nato vrne pošiljatelju, če ostane neplačan.

> DPD vas nikoli ne prosi, da plačate »redelivery fee« prek povezave v e-pošti, SMS ali iMessage. Sporočilo z e-poštnega naslova ali naključne številke namesto »DPD« je prevara. Sumljive SMS posredujte na 7726. DPD navaja, da zdaj svoja obvestila pošilja prek WhatsAppa ali, če WhatsAppa ne uporabljate, prek SMS, nikoli prek iMessage, njegove povezave pa uporabljajo samo njegove lastne strani dpd.co.uk, dpdlocal.co.uk in dpdgroup.co.uk: podobni zapisi so prevare. Sumljiva e-poštna sporočila prijavite na report@phishing.gov.uk.

## Kontaktna številka in podpora strankam DPD UK

Kot je navedeno na dpd.co.uk dne 14. novembra 2026:

- **Telefon:** 0121 275 0500, ponedeljek do petek 8:00 do 18:30, sobota 8:00 do 16:00, nedelja 9:00 do 15:00, razen praznikov. DPD navaja 5 do 10 minut čakanja. Pripravite številko paketa in poštno številko.
- **Klepet:** na [strani za stik](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), ki navaja, da deluje 24/7; za začetek vnesite referenčno številko in poštno številko dostave.
- **Aplikacija DPD:** klepet ali klic prek gumbov pod sledilnim zemljevidom; DPD pravi, da gre klic iz aplikacije na začetek čakalne vrste.
- **Pošta:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Sledenje paketom DPD UK s Peek

[Peek](/) prepozna 14-števčno številko DPD, vendar je ta oblika skupna več prevoznikom, zato Peek vpraša prevoznike, ki jo uporabljajo, ali številko poznajo: najprej DPD UK, kadar se številka začne s `1550` ali `1597`, sicer najprej prevoznike, ki pokrivajo vašo državo. Ko jo DPD UK pozna, vrstica prevoznika pravi DPD UK »has this parcel« in Peek ji sledi tam. Če vrstica pravi »not found yet · Peek keeps checking« ali navaja drugega prevoznika, pritisnite »Change« in izberite »DPD UK«. Povezava na track.dpd.co.uk ali tracking.dpd.co.uk z `reference=` ali `parcelNumber=` takoj določi DPD UK. Reference naročil in prevzemov, ki zahtevajo poštno številko, se ne sledijo.

Odčitki DPD UK nimajo časovnega pasu: Peek jih bere po britanskem času, prikazuje v vašem časovnem pasu in navaja lastno zgodovino DPD. Na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in njegovim imenom. Statusi ohranjajo angleško besedilo DPD, preklicana dostava pa se prikaže kot »Needs attention«. Peek vas lahko obvesti, ko se status spremeni.

DPD pri svojih odčitkih ne navaja kraja, Peek pa ne bere pričakovanega dneva ali okna Predict od DPD. Izpusti vaše podatke, reference in fotografije dostave. Peek prikaže trgovino, ki je naročila dostavo, kot »From …«, kot jo poimenuje stran DPD, razen pri paketu, ki ga je pošiljatelj oddal v Pickup Shopu: račun, ki je naročil to nalepko, ga ni poslal (na povratni nalepki je to trgovina, kamor se paket vrača). DPD številke po nekaj mesecih ponovno uporabi, zato lahko stara številka prikaže novejši paket.

Dokler imate paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut ali do vsaki 2 minuti (vsakih 5, kadar preverjanje odpre sledilnik DPD UK v brskalniku) od 6:00 po britanskem času na dan, ko DPD navaja, da je paket na dostavi, dokler se odziva lastni sledilnik DPD UK; sicer vsako uro. Prek storitev za sledenje preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan, ko je paket na dostavi, pod enakim pogojem. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Po dveh dneh brez novosti (12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Njegova obvestila lahko zajemajo vsak odčitek, le pomembne korake (dostava, prevzem, carina, neuspeli poskusi in vračila) ali le dan dostave. Dostave ne more spremeniti namesto vas: uporabite sledilno stran ali aplikacijo DPD.

## Vprašanja o sledenju DPD UK

### Koliko časa traja dostava z DPD UK?

Odvisno je od storitve, ki jo je izbrala trgovina. DPD Next Day cilja na naslednji delovni dan; Kanalski otoki, otok Man in otočje Scilly standardno trajajo dva dni.

### Kako lahko v živo spremljam svojega voznika DPD UK?

Na dan dostave Predict SMS ali e-pošta DPD pošlje vaše enourno okno, ime voznika, vaše mesto v njegovi vrsti in zemljevid v živo, ki oceno zoži na 15-minutni termin.

### Kako dolgo DPD hrani paket na Pickup mestu ali v skladišču?

DPD UK ne objavlja fiksnega obdobja hrambe za Pickup mesta: sledilna stran prikaže datum, do katerega morate paket prevzeti. Če DPD paketa ne more dostaviti, ga lahko vrne pošiljatelju po najmanj 5 koledarskih dneh.

### Katera je telefonska številka podpore strankam DPD UK?

Pokličite 0121 275 0500 (ponedeljek do petek 8:00 do 18:30, sobota 8:00 do 16:00, nedelja 9:00 do 15:00, razen praznikov), uporabite klepet 24/7 na strani za stik DPD z referenčno in poštno številko ali pokličite iz aplikacije DPD, da pridete na začetek vrste.

### Ali je DPD del Royal Mail?

Ne. DPD UK upravlja DPDgroup UK Ltd in pripada Geopostu, ki je del francoske skupine [La Poste](carrier:la-poste).

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – številka paketa, obvestilo, enourno okno, sosed, varno mesto, Pickup mesta, osebni dokumenti, zgrešena dostava, kje je voznik pustil obvestilo, sprememba naslova, podjetje (prebrano 8. novembra 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, delovni čas in pričakovano čakanje, klepet, klepet v aplikaciji in klici iz aplikacije prvi v vrsti (prebrano 14. novembra 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – enourno okno, 15-minutni termin, ime voznika, možnosti dostave, nadgradnje pred 10:30 ali 12:00, popoldne, sobota ali nedelja (prebrano 14. novembra 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – polja sledenja, datum prevzema, zamude, uvozne dajatve, besedila statusov
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – imena pošiljateljev SMS, opozorilo o prevarah, 7726, obvestila prek WhatsAppa ali SMS, strani v povezavah, report@phishing.gov.uk (prebrano 3. decembra 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – preusmeritev med prevozom na Pickup mesto
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – možnosti dostave v aplikaciji, paketomat
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – paketi DPD UK in DPD Local, klic in klepet v aplikaciji
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – stranka in prejemnik, sosed, ocene, roki za reklamacije (prebrano 8. novembra 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – roki za pritožbe, ure klepeta, poštni naslov
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – vračilo po 5 koledarskih dneh (prebrano 8. novembra 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 in 12:00, dostavni časi na otoke
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – preverjanje poštne številke za prizadeta območja
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – račun dostavnega podjetja, hramba približno 3 tedne (prebrano 8. novembra 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – del La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj bere Peek: številke s 1550 ali 1597, prepoznavanje, besedila statusov in njihovi koraki, obvestila, ime trgovine (prebrano 8. novembra 2026)
:::
