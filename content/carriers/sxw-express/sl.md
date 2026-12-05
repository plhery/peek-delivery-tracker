---
title: SXW Express sledenje: SXW številke, skeni in kdo dostavlja
description: Sledite paketu SXW Express (Shengxingwang) iz Shenzhena: kako je videti številka SXW, kje je sledenje SXW, kaj koraki pomenijo in koga vprašati.
slug: sxw-express-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

SXW Express je ime, ki ga Peek uporablja za Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), logistično podjetje v Shenzhenu na Kitajskem, ki pošilja blago v tujino za podjetja in spletne prodajalce. Če je kitajska trgovina vaše naročilo poslala z SXW, poiščite številko iz SXW in dvanajstih števk — obliko, ki jo Peek pozna kot SXW-jevo — in jo prilepite v zgornje polje. Lahko jo preverite tudi sami na lastnem sledilniku SXW, ki se odpre iz polja »Express Tracking« na sxwexpress.cn. Peek bere isti sledilnik za vas.

## Številka za sledenje SXW Express: kako je videti

Spletna stran SXW ne navaja formata številke. Oblika, ki jo Peek pozna kot obliko SXW Express, je SXW in dvanajst števk, skupaj 15 znakov. Z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `SXW000000000017` | SXW in dvanajst števk: oblika SXW Express. Peek takoj prepozna SXW Express. |
| `SXW00000000017` | Samo enajst števk: ni oblika SXW. Preverite, ali manjka števka. |
| `GFUS00000000000017` | GFUS in štirinajst števk: številka [GOFO Express](carrier:gofo). Zapis SXW lahko poda takšno za paket v ZDA (glejte spodaj). |

Presledki, vezaji in male črke niso pomembni, ko številko prilepite v Peek.

**Kje jo najdete.** Prodajalec naroči pošiljko pri SXW in posreduje številko. Če je ne najdete, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

**Preverjanje na strani SXW.** Na domači strani sxwexpress.cn ima zavihek »Express Tracking« polje z napisom »Enter your tracking number here!« in gumb »Track«. Rezultat se odpre v novem zavihku na sledilniku SXW v kitajščini. Ta sledilnik ima tudi angleško stran. Poleg polja logotip 17TRACK vodi na 17TRACK, ločeno sledilno storitev: to ni sledilnik SXW.

## Razlaga statusov sledenja SXW Express

Večina korakov na sledilniku SXW je v angleščini; trije so v kitajščini in Peek jih prikaže v angleščini. Tukaj so glavni:

| Sledilnik SXW zapiše | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Parcel Data Received` | Prodajalec je poslal podatke paketa. Nihče še nima paketa. | »Label created« |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Pomeni, da so bili elektronski podatki o tovoru prejeti: isto, le da to zapiše sledilni sistem SXW. | »Label created« |
| `到达收货点` → `Arrived at the receiving point` | Pomeni, da je paket prispel na sprejemno točko: SXW ga ima. To je prvi sken v njihovih rokah. | »Received by carrier« |
| `Parcel picked up` | Paket je bil prevzet: prvi sken na odpremni liniji, ki ga prevaža. | »Received by carrier« |
| `货物离开操作中心` → `Goods leave the operation center` | Pomeni, da je blago zapustilo operativni center: lastni center SXW. | »In transit« |
| `Parcel received at Shenzhen Sorting Centre.` | Sortirni center v Shenzhenu ima paket. | »In transit« |
| `Parcel processed at Shenzhen Sorting Centre.` | Razvrščeno tam. | »In transit« |
| `Parcel departure in Shenzhen Sorting Centre.` | Na poti iz tega sortirnega centra. | »In transit« |
| `Parcel departure in Transit Facility, Parcel Departure` | Paket je zapustil tranzitni objekt in je na poti. | »In transit« |
| `Customs declaration completed` | Izvozna deklaracija na Kitajskem je končana pred letom. To je carina na Kitajskem, ne v vaši državi, in paket ni zadržan. | »In transit« |
| `Parcel is leaving Airport, Parcel Leaving Port` | Let zapušča letališče na Kitajskem po izvozni deklaraciji. | »In transit« |

**Kitajske in angleške vrstice.** Kitajske vrstice prihajajo iz lastnega sistema SXW, večina angleških pa z odpremne linije, ki paket prevaža. Zato lahko dve vrstici povesta skoraj isto: `货物电子信息已经收到` in `Parcel Data Received` obe pomenita, da so podatki prispeli, `到达收货点` in `Parcel picked up` pa obe pomenita, da paket zdaj nekdo ima.

**Druge vrstice.** Sledilnik SXW lahko prikaže vrstice, ki jih ni v tej tabeli. Peek takšno vrstico prebere po besedah, kjer lahko, in jo prikaže tako, kot jo je zapisal sledilnik SXW.

**Časi.** Peek čase na Kitajskem bere kot pekinški čas in jih prikazuje v časovnem pasu vaše naprave; od prve vrstice, katere kraj se konča s kodo druge države, obdrži lokalni čas te države. Pozimi je korak ob 20.00 v Pekingu ob 13.00 v Parizu ali Berlinu, 12.00 v Londonu in 7.00 v New Yorku. Korak z datumom po trenutku, ko Peek preverja, po pekinškem času, počaka, dokler ne pride njegov čas.

## Kdo dostavlja pakete SXW Express

Stran SXW pravi, da ponuja »DDU/DDP door-to-door delivery« in »local last-mile delivery« ter da njegova mreža pokriva Evropo, Ameriko, jugovzhodno Azijo, Bližnji vzhod in Afriko. Seznam izdelkov navaja linije UPS iz Hongkonga, »ARAMEX Special Line«, »Middle East and Europe small package« in »US Express Mail Small Packet«. Ne pove, katero podjetje paket dostavi v vaši državi.

**Kaj kaže koda Peeka.** Za paket v ZDA lahko zapis SXW poda številko [GOFO Express](carrier:gofo) (GFUS in štirinajst števk) poleg lastne številke SXW. Ko to stori, Peek imenuje GOFO Express kot dostavno podjetje (»Delivery with GOFO Express«) ter prikaže njegovo številko in povezavo na sledenje GOFO. Edina izjema je zapis, katerega odpremni kanal imenuje drugo podjetje, na primer UPS: takrat Peek ne imenuje nobenega dostavnega podjetja. Dokler GOFO navaja paket, vendar ga še ni skeniral, vrstica pravi »Announced to GOFO Express, not received yet«. Ko lastno sledenje GOFO prikaže sken, ki je vsaj tako svež kot najnovejši pri SXW ali novejši, Peek spremlja paket tam. Ko odpremni kanal zapisa imenuje [Swiss Post](carrier:swiss-post), z veljavno številko Swiss Post, za paket v Švico ali Lihtenštajn, Peek na enak način preda sledenje Swiss Post.

**Poskusi dostave in prevzem.** Ti sledijo pravilom dostavnega podjetja, stran SXW pa ne navaja nobenih. Vprašajte prodajalca, katero podjetje dostavlja, in prosite za njegovo številko za sledenje, ter glejte [zamujena dostava](guide:missed-delivery).

**Carinske pristojbine v EU.** Od 1. julija 2026 blago, kupljeno prek spleta zunaj EU v paketih v vrednosti do 150 €, plača 3 € carine na vrsto izdelka. Od 1. novembra 2026 velja tudi pristojbina Unije za obravnavo v višini 2 € na vrsto izdelka ne glede na vrednost. Postavka tukaj pomeni blago v paketu z enako tarifno uvrstitvijo in opisom ter poreklom, kadar ga je treba prijaviti, ne glede na število kosov. Kaj in kako plačate v Združenem kraljestvu, na Irskem, v ZDA, Kanadi in Avstraliji, glejte [paketi, zadržani na carini](guide:customs).

## Paket SXW Express ne prispe ali sledenje stoji

**Samo `Parcel Data Received` ali `货物电子信息已经收到`.** Prodajalec je ustvaril pošiljko, vendar paketa še nihče ni skeniral. Če po nekaj dneh ne sledi nič, vprašajte prodajalca, ali je bil zares poslan.

**»Waiting for SXW Express«.** Peek še nima koraka za vašo številko: sledilnik SXW je ne pozna, nima korakov zanjo ali vsebuje le vnaprej zapisane korake, in tudi sledilne storitve, ki jih vpraša Peek, nimajo ničesar. Peek preverja naprej. Ko SXW navaja pošiljko še brez skena ali vsebuje le vnaprej zapisane korake, Peek še naprej prikazuje »Waiting for SXW Express«. Ko številke ne poznata niti sledilnik SXW niti sledilne storitve, Peek najprej prikaže »Waiting for SXW Express«, po dveh dneh pa »After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.« Primerjajte številko s sporočilom prodajalca: SXW in dvanajst števk.

**`Customs declaration completed`.** To je izvozna deklaracija na Kitajskem pred letom, ne carina v vaši državi. Paket ni zadržan, zato Peek prikaže »In transit«. Če vas pozneje zaprosijo za plačilo uvoznih dajatev, glejte [paketi, zadržani na carini](guide:customs).

**Več dni brez novega koraka.** Če Peek prikaže številko GOFO Express, preverite sledenje GOFO. Sicer se ravnajte po oceni dostave trgovine in vprašajte prodajalca, ko ta mine. Več v [zakaj se sledenje ne posodablja](guide:tracking-not-updating) in [sledenje paketu iz Kitajske](guide:tracking-from-china).

**Dostavljeno, vendar nič ni prišlo.** Vprašajte dostavno podjetje in prodajalca. Več v [dostavljeno, a ni prejeto](guide:delivered-not-received).

**Izgubljen ali vrnjen.** Prodajalec je paket naročil pri SXW, zato prodajalca ali tržnico prosite za vračilo kupnine ali nov paket. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka in podpora strankam SXW Express

Spletna stran SXW, sxwexpress.cn, ne navaja telefonske številke, e-pošte ali naslova. Njena stran »Contact US« ima naslov in nič drugega, plošča »Online Support« pa je prazna. Prijava članov na strani je za račune pri SXW: za sledenje paketu je ne potrebujete.

Stranka SXW je prodajalec, zato za svoje naročilo najprej vprašajte prodajalca, če ta ne odgovori pa tržnico. Za paket, ki ga GOFO Express dostavlja v ZDA, glede same dostave vprašajte GOFO.

## Sledite paketu SXW Express s Peek

[Peek](/) takoj imenuje SXW Express pri številki iz SXW in dvanajstih števk z oznako »Detected carrier«. Noben drug prevoznik v katalogu Peek ne uporablja te oblike. Če vam je prodajalec dal številko druge oblike, jo vseeno prilepite: Peek spremlja več kot 5.500 prevoznikov. Da številko ročno uvrstite pod SXW, pritisnite »Change« in poiščite SXW Express (vnos Shengxingwang ali 胜兴旺 ga prav tako najde), ali na že dodanem paketu uporabite »Change carrier«.

Peek vpraša lastni sledilnik SXW — tistega, ki ga odpre polje na sxwexpress.cn — brez računa, poštne številke ali telefonske številke. Prikaže status, vsak korak z njegovim krajem, kadar ga sledilnik poda, in namembno državo. Izpusti imena, naslov, poštne številke, težo, število kosov, referenco stranke, podatke o plačilu, podpis in dokazilo o dostavi, ki jih zapis lahko vsebuje. Sledilnik SXW ne da datuma dostave, zato Peek ne prikaže nobenega.

Peek zadrži vsak korak, datiran po trenutku preverjanja, in vsak korak, zapisan več kot 12 ur pred časom, ki ga kaže, ali več kot 6 ur pred njim v isti sekundi s takšnim korakom: vnaprej zapisani koraki so načrti, ne skeni. Zgodovina se takrat začne z »SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.« dokler paket ni dostavljen ali vrnjen, »Show them« pa prikaže te korake osivljene, vsakega s »Predicted for« in njegovim dnem, dokler ta ni napočil, ali z »Written in advance for«, ko je minil. Takšen korak nikoli ne šteje za sken: ne spremeni statusa in ne pošlje obvestila. Če je kateri od teh korakov dostava, katere čas je že napočil, in noben sken ne pravi, da je bil paket dostavljen ali vrnjen, Peek pod statusom doda: »SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.« Ko sledilnik SXW vaše številke ne pozna ali ni dosegljiv, Peek namesto tega vpraša sledilne storitve in prikaže njihovo kopijo korakov z njihovimi besedami.

Razen zgoraj omenjenih predaj GOFO Express in Swiss Post ostane Peek pri sledilniku SXW. Če vam prodajalec da številko dostavnega podjetja, jo dodajte v Peek kot ločen paket.

Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut, in do vsaki 2 minuti od 6:00 po lokalnem času na dan dostave, dokler lastno sledenje SXW Express odgovarja (samo prek storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in na tisti dan do vsakih 15 minut); sicer, in po dveh dneh brez novosti (12 ur, dokler paket še vedno kaže »Label created« ali »Received by carrier«), enkrat na uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko o vsakem skenu, samo pomembnih korakih ali samo dostavi. »Important steps« zajema carino, težave, dostavno vožnjo, zamujene dostave, prevzem, dostavo in vračila, zato noben korak v zgornji tabeli ne sproži tega obvestila, vključno s `Customs declaration completed`. »Delivery only« zajema dostavno vožnjo in dostavo. Peek namesto vas ne more stopiti v stik z SXW Express ali prodajalcem.

## Vprašanja o sledenju SXW Express

### Kaj je SXW Express?

Ime, ki ga Peek uporablja za Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司) na sxwexpress.cn. Spletna stran ga opisuje kot celovitega ponudnika čezmejne logistike v Shenzhenu: pomorski in letalski prevoz, železnica v Evropo, mednarodni ekspres in dostava od vrat do vrat za izvoznike in spletne prodajalce.

### Kje lahko sam sledim paketu SXW Express?

V polju »Express Tracking« na domači strani sxwexpress.cn: vpišite številko in pritisnite »Track«. Sledilnik SXW se odpre v kitajščini, ima pa tudi angleško stran. Logotip 17TRACK poleg polja vodi na ločeno sledilno storitev.

### Kaj pri sledenju SXW pomeni »Customs declaration completed«?

Da je izvozna deklaracija na Kitajskem končana pred letom. Peek to prikaže kot »In transit«: to je carina na Kitajskem, ne v vaši državi, in paket ni zadržan.

### Kdo dostavlja pakete SXW Express v moji državi?

Stran SXW tega ne pove. Za paket v ZDA lahko zapis SXW poda številko GOFO Express: Peek takrat imenuje GOFO in spremlja paket tam, ko ga GOFO skenira. Sicer vprašajte prodajalca, katero podjetje dostavlja, in prosite za njegovo številko za sledenje.

### Na koga naj se obrnem zaradi izginulega paketa SXW Express?

Na prodajalca, pri katerem ste naročili: on je naročil paket pri SXW. Spletna stran SXW ne navaja telefonske številke ali e-pošte. Če prodajalec ne odgovori, odprite spor na tržnici.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (domača stran)](http://www.sxwexpress.cn/) – ime podjetja, polje »Express Tracking«, ki odpre sledilnik SXW v novem zavihku, povezava logotipa 17TRACK poleg, prijava članov, izdelki, kratek opis podjetja z »DDU/DDP door-to-door delivery«
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – sedež v Shenzhenu, čezmejna logistika, pomorski, letalski, železniški in ekspresni prevoz, dostava DDP/DDU in »local last-mile delivery«, mreža v Evropi, Ameriki, jugovzhodni Aziji, na Bližnjem vzhodu in v Afriki
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – seznam izdelkov: linije UPS iz Hongkonga, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktna stran brez telefonske številke, e-pošte ali naslova, prazna plošča »Online Support«
- [SXW Express: 会员登录 (prijava članov)](http://www.sxwexpress.cn:8082/) – ime podjetja v kitajščini v sledilnem sistemu SXW
- [SXW Express: trace (sledilnik, angleška stran)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – sledilnik SXW v angleščini; kitajska stran se odpre iz polja na domači strani
- [Evropska komisija: Carinska reforma EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € carine na vrsto izdelka za pakete do 150 € od 1. julija 2026, 2 € pristojbina Unije za obravnavo od 1. novembra 2026
- [Evropska komisija: Smernice o 3 € carine in pristojbini Unije za obravnavo (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – pristojbina za obravnavo na postavko ne glede na vrednost, kaj je postavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – imena, oblika številke SXW, Peek bere lastni sledilnik SXW, besedila in faze korakov, pekinška ura, zadrževanje vnaprej datiranih ali zapisanih korakov, sledilne storitve kot rezerva, številka GOFO Express in predaja razen če kanal zapisa imenuje drugega prevoznika, kaj Peek prikaže in kaj izpusti
:::
