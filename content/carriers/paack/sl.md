---
title: Paack sledenje: številka naročila, poštna številka, termini
description: Sledite paketu Paack s številko naročila in poštno številko: termini dostave, pomeni statusov, PaackGo Points, številke Evri PK in združitev s Colis Privé.
slug: paack-sledenje-posiljki
published: 2026-12-04
updated: 2026-12-04
---

Paack je dostavna služba zadnjega kilometra za spletne trgovine. Skupaj s Colis Privé, ki od januarja 2027 postopoma prevzema znamko Paack, je prisoten v Španiji, na Portugalskem, v Franciji, Belgiji in Luksemburgu. Sledite svojemu paketu in preverite pričakovani dan ter časovni termin dostave z vnosom številke naročila (ali črtne kode na nalepki) in poštne številke dostave na sledilni strani Paack, ali pa številko prilepite v zgornje polje in izberite Paack.

## Številka za sledenje Paack: kje jo najdete

Sledilna stran Paack zahteva številko naročila ali številko črtne kode na nalepki paketa skupaj s poštno številko dostave. Večina številk Paack so lastne številke naročil trgovine ali črtne kode nalepk, zato nimajo stalne oblike: poglejte v sporočila trgovine o naročilu in odpremi ali na nalepko. Nimate številke? Vprašajte trgovino ali glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

Brez stalne oblike je lahko številka naročila podobna številki drugega prevoznika (izmišljeni primeri):

| Številka naročila | Čemu je podobna |
| --- | --- |
| `123456789AB` | Črke in števke: nobenemu določenemu prevozniku. |
| `12345678` | 8 števk: tudi oblika Mondial Relay, [Colisweb](carrier:colisweb) in Heppner. |
| `123456789012` | 12 števk: tudi [FedEx](carrier:fedex), MRW, BRT in drugi. |

Če trgovina pravi, da naročilo dostavlja Paack, je številka Paackova ne glede na njeno obliko.

Napačna številka ali poštna številka vrne `Order not found. Incorrect order number or postal code.`

## Kaj pomenijo statusi sledenja Paack

Stran Paack povzame pot v štirih korakih (podatki o naročilu prejeti, v distribucijskem centru Paack, na dostavi, dostavljeno), zgodovina pa doda vmesne korake. Peek prikaže vsak korak s svojimi besedami:

| V Peeku | Kaj to pomeni za vas |
| --- | --- |
| `Shipment information received` | Trgovina je Paacku poslala podatke o vašem naročilu. Paack paketa še nima. |
| `Shipment collected` | Prvo skeniranje paketa pri Paacku v njegovem distribucijskem centru. |
| `In transit` | Paack ga ima; še ni na dostavi. |
| `Courier assigned` | Za dostavo je bil dodeljen kurir. Znova se pojavi pred vsakim novim poskusom. |
| `Out for delivery` | Pri kurirju, v prikazanem časovnem terminu. |
| `Delivery attempt failed`, `Delivery issue` | Tokrat ni bilo dostavljeno: kurir ni mogel dostaviti ali pa je bil vaš PaackGo Point zaprt, poln oziroma je paket zavrnil. |
| `New delivery attempt scheduled` | Paack bo poskusil znova v novem prikazanem terminu. Kadar ga Paack razpiše v istem trenutku kot neuspeli poskus, je del tistega koraka in ga Peek ne prikaže posebej. |
| `Ready for pickup` | Čaka na točki PaackGo Point; stran Paack navede zadnji dan za prevzem. |
| `Delivered` | Dostavljeno ali prevzeto na točki PaackGo Point. |
| `Returning to sender`, `Returned to sender` | Vrača se v trgovino ali je že nazaj tam: na primer ni bilo prevzeto pravočasno, je bilo zavrnjeno ali ostalo neplačano na točki PaackGo Point. |
| `Shipment exception` | Težava s paketom, na primer poškodba ali izguba na točki PaackGo Point: obrnite se na trgovino. |

## Časovni termini dostave Paack in točke PaackGo Points

**Časovni termin.** Stran Paack prikaže pričakovani dan in časovni termin dostave po lokalnem času naslova dostave. Po neuspelem poskusu prikazani termin velja za novi poskus.

**PaackGo Points** so prevzemne točke Paack. Ko je paket tam, stran Paack prikaže ime in naslov točke, zadnji dan za prevzem, kodo za prevzem in kodo QR. Če ga ne prevzamete pravočasno, se vrne v trgovino.

## Paket Paack zamuja, ni dostavljen ali je poškodovan

Kupili ste pri trgovini, ne pri Paacku, zato vračila denarja, vračila blaga in preklici potekajo prek trgovine:

- **Zamuja ali stoji na mestu:** glejte [zakaj sledenje preneha s posodobitvami](guide:tracking-not-updating), nato vprašajte trgovino.
- **Vrnjeno v trgovino ali brez številke za sledenje:** vprašajte trgovino.
- **Izgubljen ali poškodovan:** obrnite se na trgovino.
- **Dostavljen, a ga ni:** vprašajte člane gospodinjstva in sosede, nato trgovino. Več v [dostavljeno, a ni prejeto](guide:delivered-not-received).

## Sledenje paketu Paack s Peekom

[Peek](/) takoj imenuje Paack za `PK` in 18 števk — številko na paketih, ki jih Paack dostavlja za Evri International — in jim sledi brez poštne številke. Takoj imenuje Paack tudi pri številki nalepke iz `5340` in še 14 števk ali iz `94501369` in še 15 števk, ki se pojavlja na paketih Paack. Pri številki paketa SHEIN — `C` ali `E`, šestmestni datum (leto, mesec, dan) in še 8 števk — "Change" navede Paack pod "Fits this number". Druge številke Paack nimajo lastne oblike in Peek ne more vprašati Paacka, ali katero pozna. Katera koli druga številka s črkami običajno ne dobi prevoznika ("Peek looks it up when you track"); številka samo iz števk se lahko ponudi drugemu prevozniku s to obliko. Tapnite "Change" in izberite Paack ali prilepite povezavo na sledilno stran Paack z `tracking_number=` z mydeliveries.paack.app ali paack.co/shipments/tracking.

Nato izpolnite "Delivery postcode". Polje je označeno kot neobvezno, ker številka `PK` poštne številke ne potrebuje, vendar Paack druga naročila pokaže le z njo, poštna številka v povezavi pa se ne uporabi. Številka `PK` brez poštne številke se sledi prek Evri International; s poštno številko Peek najprej vpraša lastno stran Paack in preide na Evri International, če Paack para ne najde ali ne odgovori. Če ste poštno številko že vnesli prej, jo Peek predlaga pod poljem ("Use …") pri dodajanju paketa in v "Change carrier". Paack odgovori le, ko se oba podatka ujemata, zato je napačen par videti kot neznana številka. Poštna številka se pošlje Paacku in po potrebi sledilnim storitvam. Peek zapiše številko z velikimi črkami ter odstrani presledke, pike in vezaje: če se nič ne prikaže, poskusite tudi stran Paack s številko natanko tako, kot je napisana.

Vidite status, zgodovino ter pričakovani dan in termin po uri naslova dostave (čas Kanarskih otokov za poštne številke, ki se začnejo s 35 ali 38). Časi v zgodovini so prikazani v vašem časovnem pasu: na peektracker.com ter v aplikacijah za iPhone in Android vrstica pod njo navede ta pas ("Times are in your time zone: …"). Pri PaackGo Pointu bi moral Peek prikazati njegovo ime in naslov (na pravem paketu še ni bilo opaženo), nikoli pa kode za prevzem, kode QR ali roka: za te odprite stran Paack. Koraki se prikažejo s Peekovimi besedami; prevzem na točki PaackGo Point se prikaže kot "Delivered". Paack ne posreduje kraja za svoja skeniranja in ne imenuje drugega prevoznika, zato Peek ne sledi nobenemu drugemu. Pri številki `PK` pa zgodovina prihaja iz sledilnika Evri International, z njegovimi besedili in kraji. Ime trgovine se izpusti, vaš naslov pa se ne prikaže; vaše ime se prikaže pod "Recipient" na strani vašega paketa, nikoli na deljeni povezavi. Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, preverjanja tečejo do vsakih 10 minut ali vsaki 2 minuti na dan, ko Paack paket skenira kot na dostavi, od 6.00 po lokalnem času oziroma, kadar Paack navede termin, pol ure pred njegovim začetkom, dokler odgovarja lastni sledilnik Paacka ali Evrija (samo prek sledilnih storitev vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan); sicer vsako uro. Peek vas lahko obvešča o vsakem skeniranju, pomembnih korakih ali samo na dan dostave. Po dveh dneh brez novic (12 ur, dokler paket še prikazuje "Label created" ali "Received by carrier") Peek preverja vsako uro, po sedmih dneh brez novic na "Label created" pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi.

## Vprašanja o sledenju Paack

### Kako preverim svoj časovni termin dostave Paack?

Vnesite številko naročila in poštno številko dostave na sledilni strani Paack (ali dodajte oboje v Peek): Paack prikaže pričakovani dan dostave in lokalni časovni termin ter ga posodobi ob načrtovanju novega poskusa.

### Zakaj Paack zahteva mojo poštno številko in zakaj piše "Order not found"?

Paack obravnava številko naročila in poštno številko dostave kot par — če je katera od njiju napačna ali pripada drugemu naslovu, Paack vrne `Order not found`. Samo številke `PK` + 18 števk (od Evri International) se v Peeku sledijo brez poštne številke.

### Kaj pomeni, ko Paack prestavi dostavo?

Po neuspelem poskusu dostave na dom (`Delivery attempt failed`) ali pri zaprti oziroma polni točki PaackGo Point (`Delivery issue`) Paack načrtuje nov poskus dostave in posodobi pričakovani termin na svoji sledilni strani.

### Kako deluje prevzem na točki PaackGo Point?

Ko paket doseže `Ready for pickup`, sledilna stran Paack navede ime in naslov točke PaackGo Point, zadnji dan prevzema, kodo za prevzem in kodo QR. Paketi, ki ostanejo po roku, se vrnejo v trgovino.

### Kaj je Paack in kako je povezan s Colis Privé?

Paack je dostavna služba zadnjega kilometra za spletno trgovino, ki se je poleti 2026 združila s Colis Privé za delovanje pod enotno znamko Paack, ki se postopoma uvaja od januarja 2027 v Franciji, Belgiji, Luksemburgu, Španiji in na Portugalskem. Do takrat po besedah Colis Privé dostava in sledenje potekata kot običajno: paketu sledite pri prevozniku, ki ga navede vaša trgovina.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. oktober 2026: skupaj od poletja 2026, ena znamka od januarja 2027, pet držav, dostava in sledenje kot običajno
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – številka naročila ali črtna koda nalepke s poštno številko, sporočilo ni najdeno, oblike številk, koraki in besedila, ki jih shranjuje Peek, termin dostave, PaackGo Points
:::
