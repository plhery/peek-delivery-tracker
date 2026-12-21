---
title: JCEX sledenje pošiljki: JCZ številke, statusi, kdo dostavlja
description: Sledite paketu JCEX iz Kitajske: kako je videti številka tovornega lista JCZ, kaj pomeni vsak status, kdo dostavlja v vaši državi in na koga se obrniti.
slug: jcex-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) je logistično podjetje v Hangzhouju na Kitajskem, ki pošilja pakete v tujino za spletne prodajalce in jih za zadnji del poti preda prevozniku v vaši državi, kot sta [USPS](carrier:usps) v Združenih državah ali Colissimo v Franciji. Številko spremljajte na sledilniku JCEX, [track.jcex.com](https://track.jcex.com/), ali v zgornjem polju. Trgovina jo posreduje v podatkih o odpremi naročila.

## Številka za sledenje JCEX: kako je videti

JCEX ne objavlja formata številke. Številke njegovih tovornih listov se začnejo z JCZ in končajo z DH ali IN. Z izmišljenimi števkami:

| Številka | Kaj je |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 števk in DH (ali IN, kot v `JCZ1234567890IN`): tovorni list JCEX. |
| `JCZ123456789DH` | Samo 9 števk: zatipkana številka, ni oblika JCEX. |

Male črke in presledki v Peeku niso pomembni. Sledilnik JCEX sprejme do 100 številk naenkrat, ločenih z vejicami.

**Kje jo najdete.** Nobena stran JCEX ne pove, kako številka pride do vas. Prodajalec naroči pošiljko in da številko v e-pošti o odpremi ali na strani naročila. Če je ne najdete, glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

**Druga številka.** Sledilnik JCEX lahko ob tovornem listu prikaže drugo številko, `跟踪单号` (številka za sledenje), ko jo JCEX izpolni. Peek je ne bere: ko dostavo opravi USPS ali Colissimo, se njuni skeni namesto tega pojavijo v zgodovini JCEX.

## Razlaga statusov sledenja JCEX

Sledilnik JCEX je samo v kitajščini, besedilo vsake vrstice pa je lahko angleško, kitajsko ali oboje, za zamikom UTC, uro in krajem. Vrstice, ki jih ljudje vidijo, v vrstnem redu, v katerem gre paket običajno skoznje, skupaj s tem, kaj prikazuje Peek, dokler je vsaka najnovejša:

| JCEX zapiše | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipment order info received` | Prodajalec je poslal naročilo JCEX. JCEX paketa še nima. | »Label created« |
| `Arrive at the delivery point` | Skladišče JCEX na Kitajskem je prejelo paket. Ni vaše lokalno dostavno mesto. | »In transit« |
| `Item outbound in sorting center` | Zapustil je sortirni center JCEX. | »In transit« |
| `Departed from origin facility to airport` | Na poti na letališče. | »In transit« |
| `Flight dispatched（航班已飞）` | Letalo je odletelo. | »In transit« |
| `Flight arrived（航班已落地）` | Pristalo je v namembni državi. | »In transit« |
| `Customs held（清关中）` | Uvozna carina. Kitajski del pravi »carinjenje v teku«: ni nujno težava. | »At customs« |
| `Clearance processing complete（清关完成）` | Skozi carino. | »In transit« |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Čaka na tovornjak do dostavnega prevoznika. | »In transit« |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Predano skladišču dostavnega prevoznika, ne vam. | »In transit« |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Dostavni prevoznik ima paket. | »In transit« |
| `out for delivery` | V dostavi. | »Out for delivery« |
| `Delivered` | Dostavljeno vam. | »Delivered« |

`The order information has been sent` in `货物电子信息已经收到` pomenita isto kot prva vrstica, `到达收货点(包裹已入库)` pa, da je zbirno mesto JCEX vknjižilo paket. `under clearance` je uvozna carina in `CUSTOMS CLEARANCE COMPLETE` njen konec. `InTransit_Arrival` in `InTransit_Departure` označujeta vozlišče v Hongkongu, `turck transferring（卡车运输中）` (pravopis JCEX) pa paket na tovornjaku. Po predaji sledijo lastne vrstice dostavnega prevoznika: od USPS v angleščini, kot so `Departed USPS Regional Facility`, `In Transit to Next Facility` in `ARRIVAL AT POST OFFICE` (vse »In transit«), od Colissima v francoščini. Colissimova vrstica `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (v lokalnem dostavnem centru, pripravlja se za pot) se prikaže kot »Out for delivery«, `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` pa kot »Delivery attempted«. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` je le nalepka dostavnega prevoznika, preden ima paket: »Label created«.

Nad vrsticami sledilnik JCEX vsak paket razvrsti pod zbirno oznako, razloženo v opombi: `收到信息` (čaka na prevzem), `运输中` (v tranzitu), `到达待取` (čaka na prevzemnem mestu), `派送途中` (v dostavi), `投递失败` (neuspel poskus dostave), `可能异常` (možna težava), `运输过久` (dolgo v tranzitu brez dostave) ali `查询不到` (sledenja ni mogoče najti).

Dve stvari ljudi zmedeta. JCEX predajo skladišču dostavnega prevoznika zavede kot dostavljeno, zato lahko njegova stran paket označi z `已签收` (podpisano), medtem ko ga ta prevoznik še ima: berite najnovejše vrstice. In `Arrive at the delivery point` pride na začetku, na Kitajskem, ne blizu vas.

## Kdo dostavlja pakete JCEX

JCEX v vaši državi sam ne dostavlja. Njegove strani pravijo, da majhne pakete (do 2 kg, po zraku) dostavlja pošta, težje ekspresne pakete pa pošta ali komercialni kurir. V zgodovinah, prebranih na sledilniku JCEX, je USPS dostavljal v Združenih državah, Colissimo, paketna storitev [La Poste](carrier:la-poste), pa v Franciji.

JCEX ne objavlja pravil za poskuse dostave, obvestila, prevzemna mesta ali rok hrambe paketa: ta pripadajo dostavnemu prevozniku, njegove vrstice v zgodovini JCEX pa povedo, kaj je naredil. V eni francoski zgodovini je Colissimo zapisal, da paketa ni mogel dostaviti in ga bo znova dal v dostavo naslednji dan (razen ob nedeljah in praznikih). Peek lastne številke tega prevoznika ne prikaže, zato za njo prosite prodajalca, če morate preurediti dostavo.

## Paket JCEX ne prispe ali sledenje stoji

**Kdo ukrepa.** Stranke JCEX so prodajalci, ki pošiljajo z njim. JCEX ne objavlja poti za reklamacije prejemnikov, zato se za zapoznel, izgubljen, poškodovan ali vrnjen paket obrnite na prodajalca ali tržnico, kjer ste kupili.

**Sledenja še ni.** Sledilnik JCEX prikaže `查询不到` brez vrstic tako za nov tovorni list, ki ga še ni skeniral, kot za številko, ki je ne pozna; Peek medtem prikazuje »Waiting for JCEX«. Če odgovor JCEX navede tovorni list, to ostane do prvega skena brez poziva k preverjanju številke. Če JCEX številke še dva dni pozneje ne pozna in zanjo ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava. Kakor koli že, če se nič ne spremeni, preverite številko pri prodajalcu. Če je `Shipment order info received` dan pozneje še vedno edina vrstica, Peek opozori, da prodajalec paketa še ni predal JCEX: vprašajte prodajalca, kdaj ga bo.

**Brez posodobitve.** JCEX ne pove, po kolikšnem času se paket šteje kot `运输过久`. Če se nič ne premakne, vprašajte prodajalca, ki je paket naročil in lahko povpraša pri JCEX. Več v [zakaj se sledenje ne posodablja](guide:tracking-not-updating) in [sledenje paketom iz Kitajske](guide:tracking-from-china); za carinske zadržke ali uvozne dajatve, ki v EU zdaj vključujejo pristojbino za obravnavo 2 € na vrsto izdelka (velja od 1. novembra 2026), glejte [paketi, zadržani na carini](guide:customs).

**Dostavljeno, vendar ga ni.** Preverite, ali vrstica o dostavi prihaja od dostavnega prevoznika in ne iz predaje JCEX. Če prihaja, glejte [dostavljeno, a ni prejeto](guide:delivered-not-received).

## Kontaktna številka in podpora strankam JCEX

Po podatkih z dne 21. oktobra 2026 JCEX navaja en sklop kanalov, vse na Kitajskem:

- **Telefonska linija**: 400-887-1083, kitajska storitvena številka, od 9.00 do 18.00 po kitajskem času, od ponedeljka do petka. Zaprto ob koncih tedna in praznikih.
- **E-pošta**: cs@jcex.com.cn, ki jo noga strani imenuje naslov za pritožbe.
- **WeChat**: račun podpore strankam, naveden v nogi strani z enakim delovnim časom.
- **Sedež**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Kitajska.

Kontaktna stran navaja tudi poslovalnice po Kitajskem, ki služijo prodajalcem, in nobenega stika za prejemnike v tujini. Za naročilo vprašajte prodajalca; za končno dostavo dostavnega prevoznika.

## Sledite paketu JCEX s Peek

[Peek](/) takoj prepozna JCEX po številki `JCZ…DH` ali `JCZ…IN`, ki si je ne deli noben drug prevoznik v njegovem katalogu. Prilepite lahko tudi povezavo track.jcex.com z `?nums=` in številko. Peek spremlja samo številke tovornih listov JCZ podjetja JCEX: za številko naročila prosite prodajalca za tovorni list.

Peek bere lastno sledenje JCEX in prikaže status, zgodovino s krajem vsakega skena na zemljevidu, čas dostave in namembno državo. Prikaže angleško besedilo vrstice tam, kjer ga JCEX ima, in vrstice dostavnega prevoznika, kot jih je zapisal, razen natančnih ujemanj, kot je `Delivered`, ki se prikažejo z lastnimi besedami Peeka. `Arrive at the delivery point` in predaja skladišču štejeta kot v tranzitu, ne kot pripravljeno za prevzem ali dostavljeno. Čas vsakega skena se prebere po uri, ki mu jo dodeli JCEX — kitajski ali vaše države — in prikaže v vašem časovnem pasu. Vrstice z datumom po poizvedbi in časovnica, ki jo JCEX včasih zapiše vnaprej do predaje, niso skeni: Peek jih izpusti iz skenov in vrstico, ki jo JCEX ponovi, prikaže enkrat. Vrstica, ki jo je JCEX zapisal vnaprej, nikoli ne šteje za sken: ne spremeni statusa ali predvidenega datuma in ne pošlje obvestila. Zgodovina se takrat začne z »JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.« dokler paket ni dostavljen ali vrnjen, »Show them« pa te vrstice prikaže osivljene, vsako z »Predicted for« in njenim dnem, dokler ta ni napočil, ali z »Written in advance for«, ko je minil. Če je katera od teh vrstic dostava, katere čas je že napočil, in noben sken ne pravi, da je bil paket dostavljen ali vrnjen, Peek pod statusom doda: »JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.«

Ker JCEX ne imenuje dostavnega prevoznika in Peek ne bere druge številke, Peek spremlja številko JCEX do konca, namesto da bi preklopil na USPS ali Colissimo, katerih skeni prihajajo prek zgodovine JCEX. Za JCEX ne prikazuje predvidenega datuma dostave, storitve ali dokazila o dostavi.

Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, preverja do vsakih 10 minut, ali vsaki 2 minuti od 6.00 po lokalnem času na dan, ko gre paket v dostavo, dokler odgovarja lastno sledenje JCEX (samo prek sledilnih storitev vsako uro, vsake 3 ure po mirnem dnevu in na tisti dan do vsakih 15 minut); sicer vsako uro. Lahko vas obvešča ob vsakem skenu, samo ob pomembnih korakih ali »Delivery only«. Po dveh dneh brez novic (12 urah, dokler paket še kaže »Label created« ali »Received by carrier«) Peek preverja enkrat na uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Namesto vas pa ne more stopiti v stik z JCEX ali prodajalcem.

## Vprašanja o sledenju JCEX

### Ali je JCEX zanesljivo podjetje?

Da. JCEX je blagovna znamka podjetja Jiacheng International Logistics, ustanovljenega leta 2000 v Hangzhouju na Kitajskem, v katerem ima od leta 2021 delež na šanghajski borzi uvrščeno podjetje Huamao Logistics. Navaja, da je imenovani logistični ponudnik za platforme, kot so Alibaba.com, Cainiao in DHgate.

### Kaj pri JCEX pomeni »Arrive at the delivery point«?

Pomeni, da je skladišče JCEX na Kitajskem prejelo paket. Pojavi se blizu začetka zgodovine, pred letom, in nima nobene zveze z dostavnim mestom blizu vas.

### Zakaj JCEX pravi dostavljeno, ko paketa nimam?

JCEX svojo predajo skladišču dostavnega prevoznika zavede kot dostavljeno: vrstica `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` pomeni, da ga ima zdaj lokalni prevoznik. Počakajte na lastne vrstice tega prevoznika, ki se končajo z `Delivered`.

### Kdo dostavlja pakete JCEX v ZDA?

V ameriških zgodovinah, prebranih na sledilniku JCEX, je dostavljal USPS. Njegove vrstice, kot sta `ARRIVAL AT POST OFFICE` in `out for delivery`, se pojavijo v zgodovini JCEX.

### Koliko časa traja dostava z JCEX?

Na svoji liniji za majhne pakete JCEX prodajalcem navaja 13 do 16 delovnih dni do Združenih držav, 8 do 11 do Združenega kraljestva in 9 do 13 do Evrope. Merodajna je ocena trgovine za vaše naročilo.

:::sources
- [JCEX: 全球轨迹查询平台 (sledenje)](https://track.jcex.com/) – sledenje samo v kitajščini, do 100 številk, zbirne oznake in opombe, besedila skenov, opaženi dostavni prevozniki, prazna druga številka, predaja zavedena kot dostavljena
- [JCEX: 联系我们 (stik)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – telefonska linija, e-pošta, delovni čas, sedež, poslovalnice
- [JCEX: 佳成国际物流 (domača stran)](https://www.jcex.com/) – e-pošta za pritožbe, podpora strankam WeChat, delovni čas, delež Huamao
- [JCEX: 佳成介绍 (o nas)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – ustanovljeno 2000, čezmejni spletni prodajalci, Huamao 2021
- [JCEX: Angleška stran](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, oskrbovane platforme, e-pošta za pritožbe
- [JCEX: 国际小包 (majhni paketi)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – do 2 kg, po zraku, dostavlja pošta, dobavni roki
- [JCEX: 国际快递与快运 (ekspres in tovor)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – dostavlja pošta ali komercialni kurirji
- [Evropska komisija: Carinska reforma EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – pristojbina Unije za obravnavo 2 € od 1. novembra 2026
- [Evropska komisija: Smernice o carini 3 EUR in pristojbini Unije za obravnavo](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € na vrsto izdelka pri prodaji na daljavo, ne glede na vrednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj prikazuje Peek, oblika številke, vrstice skladišča in predaje, besedila skenov, posredovane vrstice USPS in Colissima, vnaprej zapisane vrstice
:::
