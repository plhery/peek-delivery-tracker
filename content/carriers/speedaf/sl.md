---
title: Sledenje Speedaf Express: številke, statusi in kontakti
description: Sledi paketu Speedaf Express (速达非) iz Kitajske v Nigerijo, Kenijo, Gano, Pakistan ali ZAE: številke NG/KE/PK, pending Tax, 3 poskusi in podpora.
slug: speedaf-sledenje-posiljki
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, ustanovljen leta 2019 z ZTO med prvotnimi delničarji) po zraku prevaža pakete spletne trgovine iz Kitajske v Afriko, na Bližnji vzhod, v Pakistan in dele Evrope ter jih dostavlja z lastnimi kurirji (5–10 delovnih dni okvirni čas pri eParcel). Sledi svojemu tovornemu listu s kodo države (`NG…`, `KE…`, `PK…`, `AE…`) z velikimi črkami na [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), v aplikaciji Speedaf ali v zgornjem polju.

## Sledilna številka Speedaf: kako je videti

Številka Speedaf se začne s kodo ciljne države: NG za Nigerijo, KE za Kenijo in tako naprej. Dve postavitvi, z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `NG482910573R` | Koda države, 9 števk in črka, običajno R, včasih E. |
| `KE482910573649` | Koda države in 12 števk. |
| `PK482910573649T` | Enako s T na koncu. |
| `LP48291057364918` | Ni Speedaf: referenca [Cainiao](carrier:cainiao) z AliExpressa. |

Sledilnik Speedaf sprejme do 20 številk hkrati, po eno na vrstico. Vpiši jih z velikimi črkami: male črke bere kot neznane. Nimaš nobene številke? Glej [kako najti sledilno številko](guide:find-tracking-number) ali [naročila AliExpress](guide:aliexpress-orders).

## Kaj pomenijo statusi sledenja Speedaf

Speedaf piše skene v angleščini, sicer v kitajščini in včasih v jeziku tvoje države. Enote so navedene v oklepajih, kot 【this】, znotraj vrstice. Po vrstnem redu, kot jih sreča paket iz Kitajske:

| Speedaf zapiše | Peek prikaže | Kaj pomeni zate |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Skladišče Speedaf na Kitajskem, navedeno spredaj, ima paket. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Združeno v pošiljko in nato odposlano iz skladišča. |
| `clearance in progress` | In transit | Izvozna deklaracija na Kitajskem. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Do letališča, na let in pristalo v tvoji državi. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Prepeljano z letališča na carino v tvoji državi. |
| `pending Tax` | At customs | Preden ga carina sprosti, je treba plačati carino (glej spodaj). |
| `Customs clearance tax paid` | At customs | Carina je plačana; carinjenje se nadaljuje. |
| `Customs Clearance Completed` | In transit | Carina ga je sprostila. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | V skladišču ali distribucijskem centru Speedaf v tvoji državi. |
| `Received in` | In transit | Prva enota Speedaf v tvoji državi ga ima. To ni nov prevzem. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Premika se med centri Speedaf in enoto, ki dostavlja tebi. |
| `scanned for delivery` | Out for delivery | Kurir ga ima v dostavi. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Dostava je prestavljena na drug dan, naveden v oklepajih za tem. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Paket je bil zavrnjen. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kurir se je vrnil, ker carina ni bila plačana. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | Čaka v enoti Speedaf, navedeni spredaj. Prevzemi ga s prevzemno kodo. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Dostavljeno ali prevzeto. Vrstica lahko imenuje prevzemno mesto. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Vrača se v skladišče Speedaf. |
| `Warehouse received` | Returned to sender | Vrnjeni paket je nazaj v skladišču Speedaf. |

Golo `In Transit` lahko skriva zadržanje: koda Speedaf za njim pomeni paket, zadržan zaradi inventure. `Products not for personal use` in `Clearance Exception` pomenita, da ima carina vprašanje ali težavo; `Long Time Tax No Paid,Email To Sender` pomeni, da carina že dolgo ni plačana in Speedaf piše pošiljatelju. V kitajščini poišči `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") in `包裹【已签收】` ("Delivered").

## Dostava Speedaf: vrata, prevzemna točka in poskusi

Speedaf uporablja lastne kurirje zadnjega kilometra z dostavo od vrat do vrat in plačilom po povzetju (COD). Stran "Look for Service Site" prikazuje njegove enote na zemljevidu.

Pravila dostave izhajajo iz pogojev vsake države, napisanih za pošiljatelja, in se razlikujejo. Pogoji Nigerije in ZAE veljajo za domače dostave Speedaf tam:

- **Združeni arabski emirati:** "Every shipment will have 3 free delivery attempts"; paket, ki ga ni mogoče dostaviti, gre nazaj k pošiljatelju.
- **Kenija, Uganda in Pakistan:** paket gre nazaj k pošiljatelju, če "cannot be delivered successfully upon a third attempt", ali če ga zavrneš ali zavrneš plačilo stroškov pošiljke. Vse tri dodajajo, da Speedaf dostavlja na naslov, "but not necessarily to the named receiver in person".
- **Nigerija in ZAE:** paket šteje za nedostavljivega, če zavrneš njega ali znesek COD, če je naslov napačen ali zunaj območja Speedaf ali če želeni dan dostave "exceeds Speedaf holding time". Nobena ne navaja tega roka hrambe.

Speedaf ne objavlja roka za prevzem v svojih enotah. Si zgrešil kurirja? Glej [zgrešene dostave](guide:missed-delivery).

## Carina pri Speedafu: pending Tax

Če je treba plačati carino, se sledenje ustavi pri `pending Tax`. Za paket v Južno Afriko sledilna stran Speedaf takrat poleg številke tovornega lista prikaže povezavo "I want to pay taxes", po plačilu pa "Taxes paid".

Če SMS ali e-pošta zahteva plačilo, ju najprej primerjaj s sledenjem na speedaf.com: glej [lažni SMS-i o dostavi](guide:delivery-scam-texts) in [paketi na carini](guide:customs).

## Paket Speedaf zamuja, je izgubljen ali dostavljen, a neprejet

**Zastalo.** Če se sledenje dneve ne premakne, glej [sledenje paketu iz Kitajske](guide:tracking-from-china) in [sledenje se ne posodablja](guide:tracking-not-updating).

**Kdo lahko vloži zahtevek.** Pogoji Speedaf za Kenijo, Ugando in Pakistan pravijo "The claim is only between the shipper and SPEEDAF"; pogoji Nigerije in ZAE "Claims will only be settled with the Shipper." Pri spletnem naročilu je pošiljatelj trgovina, zato od trgovine ali tržnice zahtevaj vračilo denarja ali nov paket.

**Hitro sporoči trgovini.** Pogoji Speedaf določajo kratke roke:

- **Poškodba:** pisno v 7 koledarskih dneh od dostave v Keniji in Ugandi, v 72 urah v Nigeriji in ZAE, v 48 urah v Savdski Arabiji.
- **Dostavljeno, a neprejeto:** izpodbijano dokazilo o dostavi v 5 koledarskih dneh v Nigeriji in ZAE, v 5 delovnih dneh v Pakistanu.
- **Izgubljeno:** v Nigeriji in ZAE pritožba glede sledenja v 14 koledarskih dneh od prevzema. Brez skena več kot 24 ur Speedaf išče 7 delovnih dni in nato razglasi paket za izgubljenega, če ga ne najde.

Sledilna stran Speedaf imenuje, kdo je podpisal za paket: najprej preveri to. Več v [dostavljeno, a neprejeto](guide:delivered-not-received) in [izgubljeni paketi](guide:lost-parcel).

## Kontaktna številka in podpora strankam Speedaf

Kot prebrano 28. oktobra 2026 (Egipt in Maroko 8. novembra, Nigerija in Kitajska 14. novembra 2026), vsaka državna stran Speedaf navede svoje kontakte na dnu strani (Irska in Zambija se odpreta prek izbirnika države: izberi državo, nato English):

| Država | Telefon | E-pošta | Delovni čas |
| --- | --- | --- | --- |
| Nigerija | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (tudi WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | Pon–Pet 8:00–17:00, Sob 8:00–14:00 |
| Gana | +233 30 824 9100 | gh.info@speedaf.com | Pon–Sob 8:30–17:30 |
| Kenija | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | Pon–Pet 8:00–18:00, Sob 8:00–14:00 |
| Uganda | +256 709 198 795 | ug.info@speedaf.com | Pon–Pet 9:00–17:00, Sob 9:00–14:00 |
| Zambija | +260 971269390 | zm.info@speedaf.com | Pon–Pet 7:45–17:15, Sob 8:00–13:00 |
| Južna Afrika | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | ni navedeno |
| Pakistan | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | Pon–Ned 9:00–18:00 |
| ZAE | +971 800 178 | ae.info@speedaf.com | Pon–Sob 9:00–18:00 |
| Savdska Arabija | ni naveden | sa.info@speedaf.com | ni navedeno |
| Irska | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | Pon–Pet 8:30–17:30 |
| Egipt | +20 15818, +20 1050383370 | eg.info@speedaf.com | Sob–Čet 9:00–18:00 |
| Maroko | +212 522 100 888 | ma.info@speedaf.com | Pon–Pet 9:00–18:00 |
| Kitajska | +86 400 888 0975 | info@speedaf.com | Pon–Pet 9:30–18:30 |

Center za pomoč Speedaf dodaja telefonsko linijo za preostale države s seznama: Kazahstan +7 778 371 9358, Mauritius 4687316, Maldivi +960 7678788, Švica +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, pon–pet 8:00–18:30), Srbija +41 798559737, Črna gora +382 60021040, Albanija +355 45620111. Vsaka stran ima tudi obrazec "Customer Support".

## Sledi paketu Speedaf s Peekom

[Peek](/) prepozna številko Speedaf po obliki, ko se začne z NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV ali TR, sledi pa 9 števk in R ali E, ali ko po eni od teh kod, CV ali IE sledi 12 števk in T. Z 12 števkami brez T oblika sama ne zadošča: Peek vpraša Speedaf in vidiš "Checking tracking services…", nato "Speedaf has this parcel.", če Speedaf pozna številko. Peek ne pozna oblike številke za Švico, Albanijo, Črno goro ali Srbijo: zanje in za vsako številko, ki ne ustreza nobeni obliki, izberi "Speedaf" prek "Change". Sledilna povezava speedaf.com s `tradeNo=` se bere kot Speedaf ne glede na številko v njej. Peek pošlje številko z velikimi črkami, zato so male črke v redu.

Peek bere lastno sledenje Speedaf: status, zgodovino, ciljno državo in čas dostave. Vsak sken nosi uro svoje enote, kitajsko v skladiščih, nato tvoje države, in Peek ga prikaže v časovnem pasu tvoje naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z "Times are in your time zone:" in imenom pasu. Speedaf navaja enote le znotraj vrstic, zato ni zemljevida; pričakovanega dne dostave Peek običajno ne prikaže: ko Speedaf dostavo prestavi na drug dan, je novi dan v vrstici tega skeniranja. Če Speedaf pozna številko, a ne prikazuje skenov, kot pri nekaterih starejših paketih, Peek prikaže "Waiting for Speedaf" in preverja naprej; za 12-mestno številko, ki ni zavedena pod Speedaf, stran paketa sprašuje "Do you know who delivers it?", dokler je ne prepozna kateri od prevoznikov. Če Speedaf niti čez dva dni ne pozna številke paketa pod Speedaf in zanj ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava.

Ime tistega, ki je podpisal za paket, ostane zate v skenu dostave; deljena povezava ga skrije in ta sken prikaže kot `Delivered`. Peek izpusti tudi dokazilo o dostavi, povezavo za plačilo carine in število škatel ter spremlja samo dodano številko, ne drugih škatel tovornega lista. Speedaf dostavlja sam, zato drugega prevoznika ni.

Dokler imaš paket odprt ali na dan dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti od 6:00 po lokalnem času na dan, ko Speedaf skenira paket v dostavo, dokler odgovarja lastni sledilnik Speedaf (samo prek storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan); sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Po dveh dneh brez novic (12 ur, dokler paket še kaže "Label created" ali "Received by carrier") Peek preverja vsako uro, po sedmih dneh brez novic pri "Label created" pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča te lahko ob vsakem skenu, samo pri pomembnih korakih ali "Delivery only". Ne more plačati carine, prestaviti dostave ali namesto tebe stopiti v stik s Speedafom ali trgovino.

## Vprašanja o sledenju Speedaf

### Ali je Speedaf Express zaupanja vreden?

Da. Speedaf je logistično podjetje, ustanovljeno leta 2019 z ZTO med prvotnimi delničarji, z lastnim sledenjem na speedaf.com in kurirji zadnjega kilometra po Afriki, Bližnjem vzhodu, Pakistanu in izbranih evropskih trgih.

### V katere države dostavlja Speedaf in koliko časa traja?

Poleg Kitajske Speedaf navaja Egipt, Južno Afriko, Maroko, ZAE, Gano, Nigerijo, Kenijo, Ugando, Savdsko Arabijo, Pakistan, Kazahstan, Mauritius, Maldive, Švico, Črno goro, Albanijo, Irsko, Srbijo in Zambijo. Njegova storitev eParcel navaja okvirni tranzitni čas 5–10 delovnih dni iz Kitajske (ni zajamčeno).

### Kaj pomeni "pending Tax" pri sledenju Speedaf?

Preden carina v tvoji državi sprosti paket, je treba plačati carino ali davek (za Južno Afriko speedaf.com doda povezavo "I want to pay taxes"). Po plačilu sledita `Customs clearance tax paid` in `Customs Clearance Completed`.

### Koliko poskusov dostave opravi Speedaf?

V ZAE pogoji Speedaf določajo 3 brezplačne poskuse dostave, v Keniji, Ugandi in Pakistanu pa se paket vrne pošiljatelju, če tretji poskus ne uspe ali če zavrneš dostavo ali plačilo stroškov.

### Kako stopim v stik s podporo Speedaf v Nigeriji, Keniji, Gani, Pakistanu ali ZAE?

Uporabi lokalno telefonsko linijo ali e-pošto svoje države iz zgornje tabele — npr. Nigerija `+234 800 070 7070`, Kenija `+254 741 000 666`, Gana `+233 30 824 9100`, Pakistan `+92 311 118 7654` ali ZAE `+971 800 178`. Zahtevki se urejajo samo s pošiljateljem, zato hitro stopi v stik tudi s trgovino.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – ustanovljen 2019, ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – države; kontakti Irske in Zambije (izberi državo, nato English); kontakti Kitajske (prebrano 14. novembra 2026)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – paketi iz Kitajske za spletne prodajalce, 5-10 delovnih dni
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – lastni kurirji zadnjega kilometra, COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, od vrat do vrat
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – tranzitni čas; sledenje na spletišču ali v aplikaciji za stranke, linije po državah (prebrano 14. novembra 2026)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – do 20 številk; povezava za carino za Južno Afriko
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – zemljevid enot
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – kontaktni obrazec
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – telefoni, e-pošta, delovni čas, WhatsApp (prebrano 14. novembra 2026)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – telefon, e-pošta, delovni čas
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – telefoni, e-pošta, delovni čas, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – telefon, e-pošta, delovni čas
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – telefoni, e-pošta, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – telefon, e-pošta, delovni čas, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – telefon, e-pošta, delovni čas
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – e-pošta
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – telefoni, e-pošta, delovni čas (prebrano 8. novembra 2026)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – telefon, e-pošta, delovni čas (prebrano 8. novembra 2026)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – poskusi, zavrnitev, prejemnik, zahtevki, časi dostave
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – enako za Ugando
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – poskusi, prejemnik, zahtevki, sporna dostava
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – domača dostava: poskusi, nedostavljivi paketi, roki zahtevkov, zahtevki s pošiljateljem
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – domača dostava: nedostavljivi paketi, roki zahtevkov, zahtevki s pošiljateljem
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – poškodba v 48 urah
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – omrežje, oblike številk (RE, RW in TR preverjene 8. novembra 2026), besedila in pomeni skenov, kaj prikazujeta stran Speedaf in Peek
:::
