---
title: ECMS Express sledenje: številke, skeniranja in dostava
description: Sledite paketu ECMS Express (易客满): kako so videti 16-znakovne številke, kaj pomeni vsako skeniranje, kdo dostavlja in stik z ECMS.
slug: ecms-express-sledenje-posiljki
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, tudi ECMS Global) je mednarodno ekspresno podjetje, ki prevaža pakete za spletne trgovine. Če je trgovina vaše naročilo poslala z ECMS, ima vaša številka 16 znakov in se začne z EC, ES, AP ali AX: prilepite jo v zgornje polje. ECMS paket prepelje v tujino in skozi carino, nato pa ga dostavi lokalni prevoznik.

## Številka za sledenje ECMS Express: kako je videti

Številke ECMS imajo 16 znakov: EC, ES, AP ali AX, nato tri do pet črk, preostanek pa so števke. Z izmišljenimi znaki:

| Številka | Kaj je |
| --- | --- |
| `ECLAX48291057364` | EC, tri črke in enajst števk: številka ECMS. |
| `ECSZXA4829105736` | EC, štiri črke in deset števk: prav tako ECMS. |
| `ECSZXAB482910573` | EC, pet črk in devet števk: prav tako ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Enake postavitve, ki se začnejo z ES, AP ali AX. |
| `ECLAX4829105736` | Samo 15 znakov: ni postavitev ECMS. Preverite, ali manjka števka. |

Noben drug prevoznik v katalogu aplikacije Peek ne uporablja teh postavitev. Presledki in male črke v Peeku niso pomembni.

**Kje jo najdete.** ECMS natisne številko na tovorni list na nalepki paketa, trgovina pa vam jo posreduje v e-pošti o odpremi ali na strani vašega naročila. Če je ne najdete, si oglejte, [kako najti številko za sledenje](guide:find-tracking-number).

**Povezava za sledenje.** Povezava do sledenja ECMS, ki se konča z `?number=` in številko, vpiše to številko in odpre slikovno preverjanje. Druge povezave ECMS nosijo številko za `orderNumber=` ali `trackingno=`. Katero koli od njih lahko prilepite v Peek: v povezavi sam poišče številko ECMS.

## Pojasnilo statusov sledenja ECMS Express

Sledenje ECMS vas najprej prosi, da opravite slikovno preverjanje (»Security verification«). Nato paket povzame z eno od osmih oznak, od Shipment Information Received do Delivered ali Exception, in prikaže skeniranja, najnovejša najprej, z datumom, uro in krajem. Peek prikaže vsako skeniranje z besedilom iz zapisa ECMS. V vrstnem redu, v katerem jih paket prejme:

| ECMS navaja | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Trgovina je ECMS-u poslala podatke o paketu. ECMS samega paketa še nima. | »Label created« |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS je prejel dokumente za carinjenje ali preveril osebni dokument prejemnika. Še vedno ne gre za skeniranje samega paketa. | »Label created« |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Skladišče ECMS na začetku poti je prejelo paket: prvo resnično skeniranje. | »Received by carrier« |
| `Parcel has arrived at export distribution warehouse` | V izvoznem distribucijskem skladišču ECMS, isti dan kot prvo skeniranje. | »In transit« |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Paket je zapustil to skladišče. | »In transit« |
| `Flight departure`, `Flight arrival` | Letalo je vzletelo in nato pristalo. | »In transit« |
| `Arriving notification received from terminal` | Tovorni terminal letališča sporoča, da je tovor leta prispel. | »In transit« |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Skladišče ECMS na ciljnem letališču: paket prispe pred uvozno carino in odide po končanem postopku. | »In transit« |
| `Shipment started customs clearance process.` | Carina v namembni državi izvaja carinjenje. | »At customs« |
| `Shipment completed customs clearance process.` | Uvozna carina ga je sprostila. | »In transit« |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | V objektu v namembni državi, kjer ga stehtajo in čaka na lokalnega prevoznika. | »In transit« |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS predaja paket lokalnemu prevozniku, ki ga bo dostavil. Od zdaj naprej se lahko prikaže njegova številka. | »In transit« |
| `Return to origin` | Težava v ciljnem središču, ne vedno vračilo: v zgodovini v kodi aplikacije Peek je lokalni prevoznik naslednji dan prevzel paket in dostava se je nadaljevala. | »Needs attention« |
| `Local carrier has accepted package for final delivery` | Lokalni prevoznik je prevzel paket. | »In transit« |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Premik po omrežju lokalnega prevoznika, kot ga posreduje ECMS. Druga vrstica se lahko ponovi v naslednjih dneh. | »In transit« |
| `Shipment is out for delivery.` | Na dostavni poti. | »Out for delivery« |
| `Available for pickup` | Lokalni prevoznik hrani paket za vaš prevzem. | »Ready for pickup« |
| `Shipment delivered to customer` | Dostavljeno. | »Delivered« |

**V kitajščini.** Nekatere zgodovine navajajo te korake v kitajščini in Peek jim dodeli enako fazo kot njihovim angleškim ustreznikom: `发货预报已收到，正在等待货物到达我们的始发站仓库` (podatki prejeti, čakanje na paket), `干线航班起飞` in `干线航班已到达` (letalo vzletelo, pristalo), `货物已进入清关流程` (na carini), `货物已清关放行` (ocarinjeno), `货物已到达目的站仓库` (v ciljnem skladišču) in `货物出库前往配送中心安排最终派送` (na poti do lokalnega prevoznika).

**Časi.** Svojim lastnim skeniranjem ECMS doda uro in zamik UTC postaje, ki jih je zabeležila, in Peek jih bere tako. Skeniranja lokalnega prevoznika, kot jih posreduje ECMS, nosijo zamik nič: Peek jih bere kot UTC, razen če bi skeniranje iz tega vira padlo več kot deset minut po času, ko ga je ECMS zabeležil; takrat Peek bere čase tega vira kot lokalni čas z datumom glede na kraj. Vrstica leta (`Flight departure`, `Flight arrival`) s časom točno opolnoči poda samo dan leta in se v Peeku prikaže kot ta dan brez ure. Glejte tudi [sledenje paketu iz Kitajske](guide:tracking-from-china).

## Kdo dostavlja pakete ECMS Express

Za zadnji del poti ECMS pravi, da sodeluje »z zanesljivimi lokalnimi prevozniki«. Njegovo sledenje lahko tega prevoznika navede v polju »Last Mile Delivery« kot »LM Provider«, z njegovo lastno številko pod »LM Tracking No.« in povezavo »Track with …«. V zgodovinah, shranjenih v kodi aplikacije Peek, je lokalni prevoznik v Združenih državah [SpeedX](carrier:speedx), katerega skeniranja ECMS posreduje kot `Parcel in transit during last mile delivery`.

**Koliko časa traja.** ECMS pravi, da je odvisno od izvora, cilja in storitve. Iz Združenih držav njegova stran storitev navaja 3 do 6 delovnih dni v Združeno kraljestvo, 3 do 11 v Kanado, 3 do 8 v Avstralijo in 4 do 8 v Evropsko unijo.

**Poskusi dostave in prevzem** sledijo pravilom lokalnega prevoznika, zato vprašajte tega prevoznika: ECMS ne objavlja pravil za prejemnike. Glejte [zamujena dostava](guide:missed-delivery).

## Paket ECMS Express ne prispe ali sledenje stoji

**»We could not find a shipment for this tracking number.«** Sledenje ECMS te številke ne pozna: zatipk ali trgovina podatkov še ni poslala ECMS-u. Peek prikaže »Waiting for ECMS Express« in preverja naprej. Preverite številko; če po nekaj dneh ni ničesar, vprašajte prodajalca, ali je bil paket res poslan. Če ECMS po dveh dneh še vedno ne pozna številke in je ne najde niti nobena sledilna storitev, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni.

**Obstalo na `Virtual Manifest has been received`.** ECMS ima podatke, ne pa tudi paketa. Vprašajte trgovino, kdaj je predala paket.

**Obstalo na carini.** Po `Shipment started customs clearance process.` paket čaka na carino vaše države. Pogosta vprašanja ECMS pravijo, da bo pri pošiljkah DDU ali DAP prejemnik morda moral plačati carino in davke pred dostavo; pri pošiljkah DDP jih običajno vnaprej plača pošiljatelj. Britanska stran za podporo ECMS dodaja, da ECMS paketa ne dostavi, dokler carina in davki niso plačani, in ga začne vračati, če plačila ne prejme v 30 dneh. Če vas prosijo za plačilo, si oglejte [pakete, zadržane na carini](guide:customs).

**Nič po `Shipment is tendering to third party carrier for final delivery.`** Lokalni prevoznik že ima paket ali ga bo kmalu prejel, njegovo lastno sledenje pa je lahko pred ECMS-ovim. Poiščite njegovo ime in številko v polju »Last Mile Delivery« pri ECMS in, če Peek paketu tam še ne sledi, dodajte tudi to številko v Peek. Več o tem v članku [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Dostavljeno, vendar ni prišlo nič.** Vprašajte lokalnega prevoznika, kje je pustil paket, nato obvestite prodajalca. Glejte [dostavljeno, a neprejeto](guide:delivered-not-received).

**Izgubljeno, poškodovano ali napačni izdelki.** Pogosta vprašanja ECMS vas za zamenjavo ali vračilo kupnine napotijo k trgovcu ali prodajalcu. Zahtevek pri ECMS lahko vloži samo pošiljatelj, pisno v 30 dneh od sprejema paketa pri ECMS, zato hitro obvestite trgovino. Glejte [izgubljeni paketi](guide:lost-parcel).

**Vrnjeno.** Razlogi, ki jih navaja ECMS, vključujejo prepovedane ali omejene izdelke, napačne ali nepopolne podatke za pošiljanje, carinske težave, neplačane carine in davke ter prejemnika, ki ne more opraviti carinskih korakov. Sama vrstica `Return to origin` ni dokaz vračila: če v nekaj dneh ne sledijo skeniranja lokalnega prevoznika, vprašajte prodajalca. Glejte [vrnjeno pošiljatelju](guide:returned-to-sender).

**Preklic ali sprememba naročila.** ECMS tega ne more storiti: je le prevoznik. Vprašajte prodajalca.

## Kontaktna številka in podpora strankam ECMS Express

Stran Contact Us podjetja ECMS navaja te številke za angleško govoreče države, brez časovnega pasu za delovni čas. Kanada in Irska nimata lastnega vnosa.

- **Združene države**: +1 626 956 5388, customerserviceus@ecmsglobal.com, od ponedeljka do petka, 09:00 do 18:00.
- **Združeno kraljestvo**: 01753 528888, cs.uk@ecmsglobal.com, od ponedeljka do petka, 08:30 do 17:00.
- **Avstralija**: +61 2 8317 6262, cs.au@ecmsglobal.com, od ponedeljka do petka 11:00 do 20:00, sobota 11:00 do 15:00.
- **Obrazec za sporočila**: »Shipment Support« kot vrsta poizvedbe, s poljem za številko za sledenje. Vsaka regija ima tudi e-poštni naslov.

## Sledenje paketu ECMS Express z aplikacijo Peek

[Peek](/) prepozna številko ECMS po njeni obliki in z njo povpraša sledenje ECMS. Račun, poštna številka ali telefonska številka niso potrebni.

Slikovno preverjanje ECMS je seštevanje ali odštevanje enomestnih števil. Peek ga prebere sam in ob neuspehu poskusi še enkrat z novo sliko. Če ECMS kljub temu ne odgovori, Peek vmes povpraša sledilne storitve in prikaže zgodovino, ki jo hranijo, z njihovimi besedami.

Peek prikaže status, vsako skeniranje z mestom, regijo in državo ter namembno državo, najnovejša najprej, z vsemi časi v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z vrstico »Times are in your time zone:« in njegovim imenom. Izpusti referenco trgovine in morebitne plačilne povezave v zapisu ECMS ter ne prikazuje teže ali pričakovanega datuma dostave.

Ko zapis ECMS imenuje lokalnega prevoznika, ki ga Peek pozna, Peek prikaže »Delivery with« tega prevoznika, z njegovo številko, kadar jo podajo skeniranja ECMS. Dokler ima ta prevoznik le najavo paketa brez lastnega skeniranja, namesto tega prikaže »Announced to …, not received yet«. Če Peek bere lastno sledenje tega prevoznika, povpraša tudi njega, in takoj ko ta pokaže skeniranje, ki je vsaj tako sveže kot zadnje od ECMS, Peek sledi paketu tam in obdrži skeniranja ECMS. Sicer dodajte »LM Tracking No.« kot ločen paket: Peek sledi več kot 5.500 prevoznikom.

Dokler imate paket odprt, ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut, in do vsaki 2 minuti od 6. ure zjutraj po lokalnem času na dan, ko gre paket v dostavo, dokler odgovarja lastno sledenje ECMS; sicer enkrat na uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Prek samih sledilnih storitev poteka preverjanje enkrat na uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan predaje v dostavo, dokler ga imate odprtega ali so vklopljena obvestila. Ko Peek paketu sledi pri lokalnem prevozniku, sledi ritmu tega prevoznika. Po dveh dneh brez novosti (po 12 urah, dokler paket še kaže »Label created« ali »Received by carrier«) Peek preverja enkrat na uro, po sedmih dneh brez novic pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za »Every scan«, »Important steps« ali »Delivery only«. »Important steps« zajema carinski korak ECMS, `Return to origin`, dostavno pot, `Available for pickup` in dostavo, ne pa letov ali skladiščnih skeniranj. Peek ne more namesto vas stopiti v stik z ECMS ali prodajalcem.

## Vprašanja o sledenju ECMS Express

### Kaj je ECMS Express (易客满)?

Mednarodno ekspresno in logistično podjetje, ustanovljeno leta 2013, z lastnimi podružnicami na celinski Kitajski, v Hongkongu, Singapurju, ZDA, Združenem kraljestvu, Evropi, Južni Koreji in na Japonskem. Njegova kitajska stran navaja ime podjetja kot 天津易客满国际物流有限公司.

### Kje lahko sledim paketu ECMS Express?

V zgornjem polju ali na strani ECMS »Track Your Shipment« na ecmsglobal.com, ko opravite slikovno preverjanje.

### Kdo dostavlja pakete ECMS Express v moji državi?

Lokalni prevoznik, s katerim ECMS sodeluje in ki ga sledenje ECMS lahko navede pod »LM Provider«. V zgodovinah v kodi aplikacije Peek je to SpeedX v ZDA; za druge države preverite to polje ali vprašajte prodajalca.

### Kaj pomeni »Shipment is tendering to third party carrier for final delivery«?

ECMS predaja vaš paket lokalnemu prevozniku, ki ga bo dostavil; njegova številka se nato lahko prikaže pod »LM Tracking No.« na sledenju ECMS. Peek prikaže »In transit«.

### Na koga se obrnem glede pogrešanega paketa ECMS Express?

Najprej na prodajalca: pogosta vprašanja ECMS napotujejo prejemnike k trgovcu za vračila in zamenjave, zahtevek pri ECMS pa lahko vloži samo pošiljatelj. Glede same dostave vprašajte lokalnega prevoznika; ECMS navaja telefonske številke v ZDA, Združenem kraljestvu in Avstraliji.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – ekspres za spletne trgovine
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – ustanovljeno leta 2013
- [易客满: 关于我们 (o nas)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, lastne podružnice, ime podjetja
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – lokalni prevozniki za zadnji del, tranzitni časi iz Združenih držav
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – slikovno preverjanje, povzetki, skeniranja, polje »Last Mile Delivery«, sporočilo, da ni najdeno, povezava
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – tovorni list, carine in davki, vračila, preklic, izgubljeni paketi, zahtevki pošiljatelja v 30 dneh
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionalne telefonske številke in delovni čas, obrazec za sporočila
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – dostava šele po plačilu carine in davkov, vračilo po 30 dneh brez plačila
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – imena, oblike številk, povezave, slikovno preverjanje in ponovni poskus, besedila skeniranj v angleščini in kitajščini ter njihove faze, ure, kraji, lokalni prevoznik in njegova številka, kaj Peek izpusti, sledilne storitve
:::
