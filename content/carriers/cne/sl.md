---
title: Sledenje CNE Express: številke 3A5V, statusi in stik
description: Sledite paketu CNE Express (递一物流) iz Kitajske: oblika 3A5V…, statusi Arrived at destination in carina, lokalni partnerji, roki dostave in stik.
slug: cne-express-sledenje-posiljki
published: 2026-12-05
updated: 2026-12-25
---

Sledite paketu CNE Express (递一物流, CNE EXPRESS CO LTD, ustanovljen v Šanghaju leta 2003) iz Kitajske tako, da prilepite njegovo številko `3A5V` + 9 števk v zgornje polje ali v [angleški sledilnik CNE](https://www.cne.com/en/track). CNE pošilja čezmejna naročila za prodajalce na eBay, Walmart, TikTok, Temu in SHEIN ter končno dostavo predaja lokalnim partnerjem, kot so USPS, Royal Mail, DHL, La Poste, Evri, GLS ali DPD — preverite `Last mile number` pod `Shipment Information` na sledilniku CNE ali prepustite Peeku, da samodejno spremlja prepoznane predaje.

## Številka za sledenje CNE Express: kako je videti

CNE ne objavlja uradne oblike številk. Oblika, ki jo Peek prepozna kot CNE, z izmišljenimi števkami:

| Številka | Kaj je to |
| --- | --- |
| `3A5V482910573` | 3A5V in 9 števk: številka CNE Express. |
| `3A5V48291057` | Samo 8 števk: ni oblika CNE. Peek ne imenuje CNE in nobena oblika prevoznika ne ustreza, zato Peek po dodajanju poišče številko prek storitev sledenja. Preverite, ali manjka števka. |

Male črke, presledki in vezaji v Peeku niso pomembni. Sledilnik CNE sprejme več številk hkrati, ločenih s presledki ali vejicami.

**Kje jo najdete.** V e-pošti o odpremi prodajalca ali na strani naročila. Če je ne najdete, glejte [kako najti številko za sledenje](guide:find-tracking-number) ali vodnika za [naročila Temu](guide:temu-orders) in [naročila SHEIN](guide:shein-orders).

**Druge številke.** Pod `Shipment Information` lahko sledilnik CNE prikaže tudi prodajalčev `Order number` in `Last mile number`: številko dostavnega prevoznika za vaš paket skupaj z njegovo spletno stranjo in telefonom.

**Poštni paketi CNE.** CNE prodaja tudi lastne storitve China Post, kot sta International E-packet in China Post Packet. Za številko v obliki China Post glejte [China Post](carrier:china-post).

## Pojasnilo statusov sledenja CNE Express

Sledilnik CNE nad vrsticami vsakega paketa prikaže zbirni status. V angleščini, kot jih označuje CNE:

| Status CNE | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipping` | Na poti. | status najnovejše vrstice |
| `Customs inspection` | Zadržano na carini (扣关 na kitajski strani CNE). | "At customs" |
| `Delivered` | Dostavljeno. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Napačen naslov, izgubljen ali uničen paket ali druga težava. | "Needs attention" |
| `Returned` | Poslano nazaj prodajalcu. | "Returned to sender" |
| `Not delivered` | Kitajska stran CNE navaja 未发送, »ni poslano«: paket še ni odšel. | status najnovejše vrstice |

Pojavita se lahko tudi `Time out` in `Unknown`: takrat se Peek ravna po vrsticah. Vsaka vrstica navaja čas, besedilo CNE in kraj. Vrstice, ki jih ljudje vidijo, po običajnem vrstnem redu:

| CNE navaja | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Parcel Infomation Received` | Prodajalec je CNE poslal podatke o paketu (zatipk je od CNE). CNE paketa še nima. | "Label created" |
| `Picked Up by Courier` | CNE je prevzel paket pri prodajalcu na Kitajskem. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | V obratu CNE: vpisano, sortirano, naloženo. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Zapustilo obrat. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Na letališču na Kitajskem, nato skozi izvozno carino celinske Kitajske. To ni carina vaše države. | "In transit" |
| `Shipment Departed From Original Country` | Letalo je odletelo s Kitajskega. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Vmesni postanek na poti. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Paket je pristal v vaši državi. Sortiranje in carina še sledita: ni še na vaši lokalni dostavni pošti. | "In transit" |
| `The shipment is picked up by customs broker` | Carinski posrednik ga je prevzel za uvozno carinjenje. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Skozi uvozno carino, nato prevzeto z letališča. | "In transit" |
| `Handled by local carrier` | CNE ga je predal prevozniku, ki dostavlja v vaši državi. Nato sledi njegov lastni prevzem. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Pri dostavnem prevozniku ali v sortirnem centru pred njim. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Sortirano v vaši državi in poslano naprej v lokalno postajo dostavnega prevoznika pred dostavno vožnjo. Ta »transit« je zadnji del poti, ne postanek v tujini. | "In transit" |
| `On Board with Courier` | V dostavnem vozilu kurirja: v dostavi. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kurir nikogar ni našel doma. Dostavo bodo poskusili znova. | "Delivery attempted", ali "Needs attention", dokler status CNE kaže `Exception` |
| `Sorting failed []` | Sortiranje ni uspelo. Prazna oglata oklepaja sta od CNE. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE ga je poslal nazaj prodajalcu, svoji stranki. | "Returned to sender" |

Po predaji se v zgodovini CNE pojavijo lastne vrstice dostavnega prevoznika, pogosto kot kratka oznaka, ki ji sledi pojasnilo. Peek prebere oznako, pri besedilih, ki jih ne pozna, pa status, ki ga CNE dodeli tej vrstici. Sledilnik CNE izpisuje čase brez časovnega pasu in niso vsi po isti uri (glejte vprašanja spodaj).

## Kdo dostavlja pakete CNE Express

CNE ima lastne linije v Evropo, ZDA, Kanado, Avstralijo, Brazilijo in druge države ter za dostavo v tujini izbira lokalne partnerje. Na strani partnerjev med globalnimi logističnimi partnerji navaja USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD in POST Luxembourg.

Peek bere tri kode, ki jih CNE dodeli izvajalcem zadnjega kilometra: DHL v Nemčiji ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) v Združenem kraljestvu in [USPS](carrier:usps) v ZDA. Ko CNE navede enega od njih in doda njegovo lastno številko za paket, kartica paketa v Peeku to sporoči (na primer "Delivery with USPS") in prikaže številko. Dokler ima ta prevoznik le napoved paketa brez lastnega skeniranja, kartica namesto tega pokaže "Announced to …, not received yet". Brez te številke Peek ne navede dostavnega prevoznika: ta sledi paketu po svoji številki, ne po številki CNE. Druge kode, na primer US SPX, v Peeku ne določijo prevoznika.

CNE ne objavlja pravil o poskusih dostave, obvestilih ali prevzemnih mestih: veljajo pravila dostavnega prevoznika. Glejte njegovo stran, kot so [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) ali [POST Luxembourg](carrier:post-luxembourg), ter [zgrešena dostava](guide:missed-delivery).

**Carina v EU.** Za blago, kupljeno prek spleta zunaj EU, od 1. julija 2026 velja 3 € carine na postavko pri paketih v vrednosti do 150 €, od 1. novembra 2026 pa še 2 € pristojbine Unije za obdelavo na postavko ne glede na vrednost. Postavka je blago z enako tarifno uvrstitvijo, opisom in, kadar se zahteva, poreklom. Na območju DDV EU je treba plačati tudi uvozni DDV, razen če je bil obračunan ob nakupu prek IOSS. CNE je 22. oktobra 2026 prodajalce obvestil, da na svojih poteh v EU od 26. oktobra od njih vnaprej pobira 2 € pristojbine za obdelavo za vsako tarifno kodo v vsakem paketu poleg 3 € carine, ki jo na enak način zaračunava od julija, ter carini na podlagi podatkov, ki jih prijavi prodajalec. Obvestilo ne omenja DDV niti morebitnih stroškov, ki jih lahko od vas zahteva dostavni prevoznik. Drugod so dajatve odvisne od vaše države: glejte [paketi na carini](guide:customs).

**Zamude.** Obvestila o zamudah na poteh, kot so stavke ali slabo vreme v tujini, CNE objavlja na svoji kitajski strani z novicami (新闻公告).

## Paket CNE Express se ne posodablja, je izgubljen ali vrnjen

Stranke CNE so prodajalci, ki naročijo prevoz: pri zamudi, izgubi, poškodbi ali vračilu najprej stopite v stik s prodajalcem ali spletnim tržiščem.

**Še nič.** Če sledilnik CNE ne najde ničesar, CNE še nima zapisa za to številko: Peek pokaže "Waiting for CNE Express" in nadaljuje preverjanje. Če CNE številke ne pozna niti po dveh dneh in je ne najde nobena storitev sledenja, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. `Not delivered` pomeni, da paket še ni bil poslan (未发送 na kitajski strani CNE); Peek takrat prikaže status najnovejše vrstice, na primer "Label created" za `Parcel Infomation Received`. Če se po nekaj dneh nič ne spremeni, preverite številko pri prodajalcu.

**Več dni brez posodobitve.** Ko paket, ki je še na poti, štiri dni nima nove vrstice, ga Peek označi z dnem zadnje vrstice ("No tracking update since Mon 12 Oct") in opomni, da so paketi pogosto brez novih zapisov med dolgimi leti, na carini ali čez vikend; po treh tednih brez novosti predlaga, da vprašate prodajalca. Dokler Peek paket spremlja na sledilniku CNE, opomba doda povezavo "Get help from CNE Express" na kontaktno stran CNE. Paket, ki še kaže "Label created", ne dobi ne opombe ne povezave: Peek pravi "The sender hasn’t handed it to CNE Express yet." Glejte [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje paketom iz Kitajske](guide:tracking-from-china).

**Na carini.** `Customs inspection` (扣关, zadržano na carini) ali `The shipment is picked up by customs broker` pomeni, da je paket na carini. CNE ga carini na podlagi podatkov, ki jih prijavi prodajalec, zato najprej vprašajte prodajalca, če ostane tam.

**Izgubljeno, uničeno, napačen naslov ali vrnjeno.** Pri `Lost`, `Destroyed` ali `Invalid address` takoj obvestite prodajalca in zahtevajte vračilo kupnine ali nov paket: prodajalec je naročil CNE in CNE posluje z njim. `Returned` ali `It was returned to customer's address by CNE` pomeni, da se je paket vrnil k prodajalcu: prosite trgovino za ponovno pošiljanje ali vračilo denarja. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

**Dostavljeno, vendar paketa ni.** Na sledilniku CNE vrstica z `View POD` vsebuje dokazilo o dostavi, na primer fotografijo: za prikaz CNE zahteva ime ali poštno številko prejemnika. Preverite, kje bi ga lahko pustili, vprašajte sosede in nato obvestite prodajalca. Glejte [dostavljeno, a ne prejeto](guide:delivered-not-received).

## Podpora strankam in stik za CNE Express

Na [kontaktni strani CNE](https://www.cne.com/en/about/contact):

- **Dežurna linija**: 400-021-5600, kitajska servisna številka, ki jo CNE imenuje National Service Hotline.
- **Glavna pisarna v Šanghaju**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Delovni čas**: od 08:30 do 18:00, od ponedeljka do nedelje. CNE ne navaja časovnega pasu; sortirni centri delujejo neprekinjeno.
- **Spletni obrazec**: svetovalni obrazec na isti strani. Kot vrsto izberite `Complaint` ter vnesite telefon, e-pošto, ime, številko za sledenje in sporočilo.

CNE ne navaja e-pošte za podporo strankam; druge pisarne po Kitajskem so namenjene prodajalcem. Glede svojega naročila najprej vprašajte prodajalca: on je naročil CNE, ne vi.

## Sledite paketu CNE Express s Peekom

[Peek](/) takoj prepozna CNE Express po številki 3A5V ("Detected carrier"). Sledilna povezava cne.com z `?no=` uvrsti paket pod CNE Express ne glede na obliko številke; če povezava vsebuje več številk, Peek vzame prvo. Prilepite tudi vsako drugo številko CNE: Peek sledi več kot 5.500 prevoznikom. Kadar oblika številke ustreza več prevoznikom, Peek med poizvedovanjem prikaže "Checking tracking services…"; kadar ne ustreza nobenemu, številko poišče po dodajanju. Če Peek ne navede CNE, tapnite "Change" in pod "All carriers" izberite CNE Express (najde ga tudi iskanje CNE ali 递一物流) ali uporabite "Change carrier" pri že dodanem paketu.

Peek bere lastno sledenje CNE: status, vsako vrstico z njenim krajem, ciljno državo in dostavnega prevoznika, ko CNE navede enega od zgornjih treh z njegovo številko. Vrstico `Arrived at destination` in vrstico CNE o predaji lokalnemu prevozniku bere po pekinškem času, za druge vrstice ugotovi časovni pas glede na kraj ali del poti ter vse čase prikaže v časovnem pasu vaše naprave. Izpusti številko naročila prodajalca, spletno stran in telefon dostavnega prevoznika ter dokazilo o dostavi CNE. CNE ne daje pričakovanega datuma dostave ali teže.

Ko CNE imenuje dostavnega prevoznika in poda njegovo številko, Peek vpraša tudi tega prevoznika: enega od zgornjih treh, pošto vaše države pri številki poštne pošiljke (dve črki, devet števk, dve črki) ali edinega prevoznika, na katerega kaže oblika te številke. Ko ta prevoznik pokaže skeniranje, vsaj tako sveže kot najnovejše pri CNE, Peek sledi paketu tam in ohrani zgodovino CNE.

Dokler imate paket odprt ali na dan dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut, in do vsaki 2 minuti od 6.00 po uri najnovejšega skeniranja (UTC, ko skeniranje ne navaja časovnega pasu) na dan, ko CNE skenira paket za dostavo, dokler odgovarja lastno sledenje CNE (samo prek storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut tisti dan); sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Ko dostavo prevzame drug prevoznik, Peek sledi njegovemu ritmu. Po dveh dneh brez novosti (12 urah, dokler paket še kaže "Label created" ali "Received by carrier") Peek preverja vsako uro, po sedmih dneh brez novosti pri "Label created" pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za "Every scan", "Important steps" ali "Delivery only". Ne more pa v vašem imenu stopiti v stik s CNE ali prodajalcem.

## Vprašanja o sledenju CNE Express

### Ali je CNE Express (递一物流) zanesljiv?

Da. CNE EXPRESS CO LTD (递一国际物流有限公司), ustanovljen leta 2003 s sedežem v Šanghaju, upravlja sortirne centre v Jiaxingu in Dongguanu, ki po navedbah podjetja od leta 2020 zmorejo več kot 2 milijona pošiljk na dan, in pošilja za prodajalce na Amazon, eBay, Walmart, TikTok, Temu in SHEIN.

### Kdo dostavlja pakete CNE Express in kje je številka za zadnji kilometer?

CNE končno dostavo preda lokalnemu poštnemu ali kurirskemu partnerju — na strani partnerjev so navedeni USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri in POST Luxembourg. Pod `Shipment Information` na sledilniku CNE poiščite `Last mile number` (Peek samodejno sledi predajam DHL Nemčija, Royal Mail, USPS in veljavni ciljni pošti).

### Kaj pomeni »Arrived at destination« pri sledenju CNE Express?

Vaš paket je pristal v vaši državi, ne na vaši lokalni dostavni pošti — pred predajo lokalnemu prevozniku še sledita sortiranje in uvozno carinjenje. CNE to skeniranje beleži po pekinškem času, medtem ko lahko lokalni prevozniki uporabljajo lokalni čas, zato se časovni žigi lahko zdijo pomešani.

### Kako dolgo traja dostava s CNE Express?

Strani storitev CNE navajajo okvirne čase od 3 do 8 delovnih dni za CNE Priority Express (v ZDA, Združeno kraljestvo, Francijo in Nemčijo) in od 5 do 20 delovnih dni za CNE Standard Express; ravnajte se po oceni dostave, ki jo prikaže trgovina.

### Kako stopim v stik s CNE Express zaradi zataknjenega ali manjkajočega paketa?

Najprej vprašajte prodajalca, saj ima pogodbo s CNE on. Za neposreden stik s CNE pokličite kitajsko dežurno linijo `400-021-5600` ali pisarno v Šanghaju `+86 21-5109 6677` (08:30 do 18:00, od ponedeljka do nedelje, brez navedenega časovnega pasu) ali pošljite svetovalni obrazec na [cne.com/en/about/contact](https://www.cne.com/en/about/contact) pod `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – sledilnik, oznake statusov, vrstice, Shipment Information, View POD
- [CNE: 运单追踪 (sledenje, kitajščina)](https://www.cne.com/track) – 未发送 in 扣关 za angleškimi oznakami
- [CNE: Home](https://www.cne.com/en) – 2003, Šanghaj, lokalni partnerji v tujini, ciljne države, platforme, dežurna linija
- [CNE: 首页 (domača stran, kitajščina)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – sortirni centri, zmogljivost več kot 2 milijona pošiljk dnevno od leta 2020, platforme
- [CNE: Partner](https://www.cne.com/en/about/partner) – globalni logistični partnerji
- [CNE: Contact us](https://www.cne.com/en/about/contact) – dežurna linija, pisarna v Šanghaju, delovni čas, svetovalni obrazec
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – storitve China Post, ki jih prodaja CNE
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3 do 8 delovnih dni, poti
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5 do 20 delovnih dni
- [CNE: 新闻公告 (novice in obvestila)](https://www.cne.com/news/notice) – obvestila o zamudah po destinacijah
- [CNE: 关于欧盟国家2026年11月税改通知 (obvestilo o davčni spremembi v EU)](https://www.cne.com/news/article/rDe4ANa6KYOW) – 2 € vnaprej pobrana od prodajalcev od 26. oktobra poleg 3 €, na paket in tarifno kodo; carinjenje po deklaraciji prodajalca
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € carine od 1. julija 2026, 2 € pristojbine Unije za obdelavo od 1. novembra 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € na postavko ne glede na vrednost, kaj je postavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblika številke in povezave, besedila in kode (sortiranje zadnjega kilometra, lokalna postaja in neuspešna dostava), izvajalci zadnjega kilometra, časovni pasovi, predaja, kaj Peek bere
:::
