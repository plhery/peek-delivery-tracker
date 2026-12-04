---
title: Techlink sledenje: številke ZHPHD, statusi in pomoč
description: Sledite paketu Techlink (智禾) iz Kitajske: kako je videti številka ZHPHD, kaj pomenijo skeniranja, kdo dostavlja in kaj storiti ob zastoju.
slug: techlink-sledenje-posiljki
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) je logistično podjetje iz Šendžena, ki pošilja pakete iz Kitajske v Evropo in Ameriko za spletne prodajalce. Njegove številke se začnejo z ZHPHD in končajo z ML: vnesite svojo na strani za sledenje Techlink, www.techlinksz.cn/trajectory, ali v zgornje polje. Trgovina, ki je poslala vaše naročilo, poda številko skupaj s podatki o odpremi.

## Številka za sledenje Techlink: kako je videti

Techlink ne objavlja oblike številke. Njegovi tovorni listi imajo 19 znakov: ZHPHD, šest števk, ki se berejo kot datum (leto, mesec, dan), še šest števk in ML. Z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, datum, šest števk, ML: tovorni list Techlink. |
| `ZHPHD261301000000ML` | Mesec 13 ni datum: ni oblika Techlink. Preverite, ali gre za zatipk. |
| `RR482910576CN` | Dve črki, devet števk in CN: številka [China Post](carrier:china-post), ne Techlink. |

Male črke in presledki niso pomembni, ko prilepite številko v Peek. Če imate številko drugačne oblike, si oglejte [oblike številk za sledenje](guide:tracking-number-formats).

**Kje jo najdete.** Stranke Techlinka so prodajalci. Njegova domača stran navaja, da njegove linije za majhne pakete v Evropo in Ameriko služijo prodajalcem na Amazonu, Walmartu in »TK« ter samostojnim spletnim trgovinam. Ne omenja AliExpressa, Temuja ali Sheina. Prodajalec naroči pošiljko in posreduje številko, običajno v e-pošti o odpremi ali na strani vašega naročila. Če je ne najdete, si oglejte, [kako najti svojo številko za sledenje](guide:find-tracking-number).

## Pojasnilo statusov sledenja Techlink

Stran za sledenje Techlink sprejme do 40 številk hkrati, eno na vrstico ali ločene z vejicami. Stran ostane v kitajščini, tudi potem ko preklopite meni v angleščino. Za vsako številko prikaže zadnje skeniranje, število skeniranj (`条轨迹`, »skeniranja«) ter državi odpreme in cilja v kitajščini. Kliknite vrstico ali `展开全部` (»razširi vse«), da vidite vsako skeniranje s časom in krajem.

Barvni znak pred vsako številko povzame zadnje skeniranje: ▤ v skladišču Techlink, ➤ na poti ali v dostavi, zelena ✓ dostavljeno, rdeč ! težava, kot je neuspela dostava, in ? nič najdenega.

Techlink ne objavlja seznama svojih skeniranj. Vsako zabeleži v angleščini in kitajščini s časom in večinoma z državo. Vrstice, doslej opažene na njegovem sledenju:

| Techlink navaja | Kaj to pomeni za vas |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Prodajalec je Techlinku poslal podatke o naročilu. Techlink samega paketa še nima. |
| `Parcel has been received and processed at original facility` (仓库入库) | Paket je bil sprejet in obdelan v skladišču Techlink na Kitajskem. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Zapakiran je za mednarodno linijo in bo kmalu zapustil Kitajsko. |
| `Departed from the original facility` | Zapustil je skladišče Techlink na Kitajskem. |
| `Export customs declaration completed` | Izvozna carinska deklaracija celinske Kitajske, zapisana po odhodu paketa iz skladišča. Paket ni zadržan na carini. |
| `Parcel is in transit to origin airport` | Na cesti na Kitajskem, iz skladišča proti odhodnemu letališču. |
| `Depart from the original airport` | Letalo je vzletelo z letališča na Kitajskem. |
| `Arrive at the destination airport` | Letalo je pristalo v namembni državi. Sledi uvozno carinjenje. |
| `Shipment Received at Facility` | Po letu je paket prispel v vozlišče v namembni državi. |
| `Your shipment has arrived at sorting center` | Po letu je v sortirnem centru v namembni državi. |
| `Your shipment has been processed at sorting center and ready for shipping` | Ta sortirni center ga je razvrstil za naslednji del poti. |
| `Your shipment has departed from the transit origin` | Zapustil je ta sortirni center za naslednji del poti. |
| `In transit, it is currently in transit to the next facility` | Na poti je med dvema objektoma v namembni državi. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Za paket v Avstralijo: po letu ga je od Techlinka prevzel J&T Express Australia. Sledi lahko številka podpore J&T. |
| `The parcel is dispatched from the transit center to the next destination` | Skeniranje J&T Express Australia: zapustil je tranzitni center za naslednji del poti. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Skeniranje J&T Express Australia: v distribucijskem centru je in se pripravlja na naslednji del poti. |

V Peeku je status paketa »Label created« po prvi vrstici, »Received by carrier« po drugi in »In transit« po kateri koli od preostalih.

Za številko, ki je ne pozna, stran prikaže `查询不到轨迹` (»sledenje ni najdeno«), `未知 → 未知` (neznani državi) in `暂无最新轨迹` (»še brez zadnjega skeniranja«).

## Kdo dostavlja pakete Techlink

Techlink tega ne pove. Njegova domača stran opisuje linije od vrat do vrat: letalski tovor iz Kitajske, carinjenje prek lastnega podjetja v tujini, ustanovljenega leta 2023, in dostavo prek lastnih računov pri prevoznikih v namembni državi. Nobenega od teh prevoznikov ne imenuje na svoji strani, niti sledenje ne navaja imena prevoznika. V Italiji pa zgodovine, ki jih je prebral Peek, kažejo pakete, ki gredo k [iMile](carrier:imile): sledenje Techlink posreduje vrstice iMile, ki se začnejo z imenom centra v oklepajih, kot v `【Milan center】Parcel shipped to【VEN 07】.` V Avstraliji po letu pakete od Techlinka prevzame [J&T Express Australia](carrier:j-and-t-au): njegova skeniranja se v zgodovini Techlink pokažejo od `The parcel has been successfully picked up and is being prepared for transportation.` (glejte zgornjo tabelo). V Združenih državah Techlink posreduje skeniranja prevoznika [YWE](carrier:ywe), ki tam dostavlja del paketov, na primer `Parcel departed from Facility.` in `Parcel received by local Facility.` (njegova dostavna postaja), vse do `Parcel is out for delivery.` ali neuspele dostave.

Zapisi sledenja lahko vsebujejo lastno številko dostavnega prevoznika, vendar brez imena prevoznika, in stran Techlink nima polja zanjo. Ko veste, kateri prevoznik dostavlja, ima njegovo sledenje preostanek in veljajo njegova pravila za poskuse dostave, obvestila, prevzemna mesta in rok hrambe. Techlink nobenega od teh ne objavlja.

Ekspresna storitev Techlink od vrat do vrat je na voljo s plačanimi carinskimi dajatvami (DDP) ali brez plačanih dajatev (DDU). Katero možnost je naročil prodajalec, določa, ali lahko uvozne dajatve padejo na vas: oglejte si [pakete, zadržane na carini](guide:customs).

## Paket Techlink ne prispe ali sledenje stoji

**Samo `Parcel electronic information received`.** Prodajalec je najavil paket, vendar še ni prispel v skladišče Techlink. Če več dni ne sledi nič, vprašajte prodajalca, ali je bil poslan.

**Obstalo po `Arrive at the destination airport`.** Letalo je pristalo v vaši državi. Sledita uvozno carinjenje in predaja lokalnemu prevozniku, kar lahko prinese dni brez skeniranja. Po tej vrstici je sledenje Techlink doslej prikazalo le korake znotraj namembne države: vozlišče, sortirni center in pot naprej od tam — pet vrstic z začetkom `Shipment Received at Facility` v zgornji tabeli — ter pri nekaterih paketih lastna skeniranja dostavnega prevoznika z njegovimi besedami, vse do `Parcel is out for delivery.`, dostave ali neuspele dostave. Če ostaja tiho, vprašajte prodajalca, kateri prevoznik dostavlja v vaši državi, in prosite za njegovo številko. Več o tem v člankih [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje paketu iz Kitajske](guide:tracking-from-china).

**Nič ni najdeno.** Preverite številko pri prodajalcu: številka ZHPHD ima natanko 19 znakov. Paket, ki ga je prodajalec šele najavil, morda prav tako še ne kaže ničesar.

**Izgubljeno, poškodovano ali dostavljeno, vendar ga ni.** Techlink ne objavlja reklamacijskega postopka za prejemnike. Pogodbo s Techlinkom ima prodajalec, zato prodajalca ali platformo prosite za vračilo kupnine ali nov paket. Glejte [izgubljeni paketi](guide:lost-parcel) in [dostavljeno, a neprejeto](guide:delivered-not-received); za naročilo na Amazonu [sledenje naročilom Amazon](guide:amazon-orders).

## Kontaktna številka in podpora strankam Techlink

Spletna stran Techlinka, www.techlinksz.cn, ne navaja telefonske številke, e-poštnega naslova ali naslova pisarne. Povezava 联系我们 (stopite v stik z nami) ne vodi nikamor, stran pa nima klepeta ali kontaktnega obrazca.

Za vse v zvezi z naročilom se obrnite na prodajalca. Ob težavi z dostavo v vaši državi vprašajte lokalnega prevoznika, ko veste, kateri je.

## Sledenje paketu Techlink z aplikacijo Peek

[Peek](/) za številko ZHPHD takoj navede Techlink: noben drug prevoznik v njegovem katalogu ne uporablja te oblike. Povezave Techlink ni mogoče prilepiti, saj njegova stran za sledenje ne vstavi številke v naslov.

Peek bere lastno sledenje Techlinka — isto, ki ga uporablja njegova stran za sledenje — in prikaže status, vsako skeniranje z njegovo državo in namembno državo. Angleške vrstice Techlinka se prikažejo tako, kot jih napiše. Njegova lastna skeniranja na Kitajskem in vsako skeniranje v tujini, ki se začne z imenom centra v oklepajih (`【…】`), se berejo po kitajskem času; skeniranja J&T Express Australia za paket v Avstralijo po času v Sydneyju ne glede na to, v kateri zvezni državi je skladišče; vsako drugo skeniranje pa po času njegove države. Peek vsakega prikaže v časovnem pasu vaše naprave. Techlink ne poda pričakovanega datuma dostave, teže ali imena storitve, zato Peek ne prikaže ničesar od tega.

Ko zapis Techlinka vsebuje številko dostavnega prevoznika, Peek pogleda njeno obliko. Mednarodna številka poštne pošiljke (dve črki, devet števk, dve črki) kaže na pošto namembne države; številka, ki jo v katalogu Peek uporablja samo en prevoznik, kaže na tega prevoznika. Ko Peek bere lastno sledenje tega prevoznika, povpraša tam in preklopi nanj takoj, ko pokaže napredek vsaj tako svež kot Techlink. Paket ohrani svojo številko ZHPHD in poleg nje prikaže še drugo. Sicer Peek ostane na sledenju Techlink, katerega doslej opažene vrstice se končajo pri `Arrive at the destination airport` ali nekaj korakov pozneje v namembni državi: pričakujte, da se zgodovina konča tam.

Dokler imate paket odprt, ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut, in do vsaki 2 minuti od 6. ure zjutraj po lokalnem času na dan, ko gre v dostavo, dokler odgovarja lastno sledenje Techlinka (samo prek storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in na tisti dan do vsakih 15 minut); sicer enkrat na uro. Po dveh dneh brez novosti (po 12 urah, dokler paket še kaže »Label created« ali »Received by carrier«) Peek preverja enkrat na uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Za obvestila izberite »Every scan«, »Important steps« ali »Delivery only«. Namesto vas ne more stopiti v stik s Techlinkom ali prodajalcem.

## Vprašanja o sledenju Techlink

### Kaj je Techlink?

Techlink je 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), podjetje, ki pošilja pakete iz Kitajske za spletne prodajalce z linijami za majhne pakete v Evropo in Ameriko. Njegova spletna stran je www.techlinksz.cn.

### Kaj je številka za sledenje ZHPHD?

Tovorni list Techlinka: ZHPHD, šest števk, ki se berejo kot datum, še šest števk in ML. Sledite ji na strani za sledenje Techlink ali v Peeku, ki jo takoj prepozna.

### Kdo dostavlja pakete Techlink?

Prevoznik v vaši državi, ki ga Techlink ne imenuje; v Italiji je njegovo sledenje posredovalo skeniranja iMile, v ZDA YWE, v Avstraliji pa J&T Express Australia, ki prevzema pakete po letu. Njegovo sledenje lahko vsebuje številko tega prevoznika brez imena, zato vprašajte prodajalca, kateri prevoznik je to, ali pustite Peeku, da sledi številki, ko njena oblika razkrije prevoznika.

### Zakaj se je moje sledenje Techlink ustavilo?

Skeniranja, doslej opažena na sledenju Techlink, se končajo, ko letalo pristane v vaši državi (`Arrive at the destination airport`), ali nekaj korakov pozneje, v tamkajšnjem vozlišču ali sortirnem centru ali na poti med dvema objektoma (`In transit, it is currently in transit to the next facility`); za nekatere pakete Techlink posreduje tudi skeniranja dostavnega prevoznika, vse do `Parcel is out for delivery.`, dostave ali neuspele dostave. Kar se dogaja po predaji, je vidno na sledenju lokalnega prevoznika, zato prosite prodajalca za tega prevoznika in njegovo številko ter stopite v stik s prodajalcem, če paket zamuja.

:::sources
- [Techlink: 智禾官网 (domača stran)](http://www.techlinksz.cn/) – ime podjetja, linije za majhne pakete v Evropo in Ameriko, Amazon, Walmart, TK in samostojne trgovine, DDU in DDP od vrat do vrat, carinjenje v tujini in podjetje iz leta 2023, dostavni računi na cilju, povezava za stik brez cilja
- [Techlink: 轨迹跟踪 (sledenje)](http://www.techlinksz.cn/trajectory) – do 40 številk, kitajska stran, države, statusni znaki, odgovor za neznano številko
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblika številke ZHPHD, besedila skeniranj v angleščini in kitajščini, vrstice iMile v Italiji, prevzem J&T Express Australia v Avstraliji, skeniranja YWE v ZDA, odgovori sledenja in številka dostavnega prevoznika, kaj prikaže Peek
:::
