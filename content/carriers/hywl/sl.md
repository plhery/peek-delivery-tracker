---
title: HYWL sledenje: številke TRK in skeniranja Huiyi Logistics
description: Sledite paketu HYWL (Huiyi Logistics, 汇一物流) iz Kitajske: kako so videti številke TRK, kaj pomenijo angleška in kitajska skeniranja ter koga vprašati.
slug: hywl-sledenje-posiljki
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) je 深圳市汇一物流有限公司, logistična družba v Šenženu na Kitajskem, ki pošilja pakete v tujino za spletne prodajalce. Če je trgovina vaše naročilo poslala s HYWL, vašo številko sestavljajo TRK in še dvanajst znakov, ali štiri črke, dve števki, D, štiri števke in štiri črke: prilepite jo v zgornje polje. Lastni sledilnik HYWL je na njegovi spletni strani v kitajščini, koraki pa se prikažejo v angleščini, kitajščini ali obeh jezikih. HYWL ne navaja podjetja, ki dostavlja v vaši državi.

## Številka za sledenje HYWL: kako je videti

Številke HYWL se pojavljajo v dveh oblikah, obe sta dolgi 15 znakov. Z izmišljenimi znaki:

| Številka | Kaj je to |
| --- | --- |
| `TRK000000000000` | TRK in dvanajst znakov, vsak je števka ali črka od A do F: oblika, ki jo spletna stran HYWL navaja kot primer. |
| `AAAA00D0000AAAA` | Štiri črke, dve števki, D, štiri števke in štiri črke: druga oblika HYWL. |
| `TRK00000000000` | Samo enajst znakov po TRK: ni oblika HYWL. Preverite, ali manjka kakšen znak. |

Noben drug prevoznik v katalogu Peeka ne uporablja nobene od teh oblik, vendar sta obe le šibko ujemanje, zato Peek pred pripisom številke HYWL najprej preveri v sledilniku HYWL (več spodaj). Presledki, vezaji in male črke v Peeku niso pomembni. Lastni sledilnik HYWL bere številko natanko tako, kot je vtipkana, zato jo tam vpišite z velikimi črkami.

**Kje jo najdete.** Prodajalec naroči pošiljanje paketa pri HYWL in številko posreduje v e-pošti o odpremi ali na strani vašega naročila. Če je ne najdete, si oglejte [kako najti številko za sledenje](guide:find-tracking-number).

**Povezava za sledenje.** Povezava na sledilnik HYWL, ki se konča z `?number=` ali `?trackingNumber=` in številko, odpre natanko ta paket. Prilepite celotno povezavo v Peek: prebral bo številko in paket takoj uvrstil pod Huiyi Logistics.

## Razlaga statusov sledenja HYWL

Zapis HYWL daje vsakemu koraku status in besedilo. Njegov sledilnik prikaže status paketa na vrhu, nato pa čas, besedilo in kraj vsakega koraka, od najstarejšega. Statusi:

| Status HYWL | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Picked Up` | HYWL ima paket. | »Received by carrier« |
| `In Transit` | Vse od odhoda s prevzemnega mesta HYWL na Kitajskem do poti znotraj vaše države. | »In transit« |
| `Customs` | Carinski korak. Tisti v kodi Peeka pomenijo, da je kitajsko izvozno carinjenje zaključeno. | »In transit« za te, »At customs« za kateri koli drug |
| `Out for Delivery` | V dostavi. | »Out for delivery« |
| `Delivered` | Dostavljeno. | »Delivered« |

Besedila povedo več. V vrstnem redu, v katerem jih paket prejme:

| HYWL zapiše | Kaj to pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) je prevzel paket. To je prvi korak, z mestom in kodo poslovalnice. | »Received by carrier« |
| `Departed Pickup Point`, `离开收寄点` | Zapustil je mesto, kjer ga je HYWL prevzel. | »In transit« |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | V obdelovalnem centru na Kitajskem, nato odhod iz njega. | »In transit« |
| `邮件到达处理中心`, `邮件离开处理中心` | Prispel v obdelovalni center, nato odšel iz njega. | »In transit« |
| `Received by Carrier`, `承运商接收` | Prevoznik na liniji HYWL je prevzel paket od HYWL. Ne gre za novo pošiljko. | »In transit« |
| `Departure from`, `启运` | Zapustil kraj, naveden v oklepaju. | »In transit« |
| `In Transit`, `快件在该国内转运中, 干线中转` | Na poti. Kitajščina pravi, da potuje po Kitajski na glavni liniji. | »In transit« |
| `Customs Clearance Completed`, `出口清关完成` | Kitajsko izvozno carinjenje je končano. Ne gre za carino vaše države. | »In transit« |
| `Departure from International Hub`, `Arrival at Transit Hub` | Zapustil mednarodno vozlišče, nato na poti prispel v tranzitno vozlišče. | »In transit« |
| `Arrival at` | Prispel v ciljno državo, navedeno z njeno kodo v oklepaju. | »In transit« |
| `邮件在该国内转运中` | Potuje znotraj ciljne države. | »In transit« |
| `Arrival at Processing Center`, `Departure from Processing Center` | V obdelovalnem centru v vaši državi, nato odhod iz njega, z vašim mestom v oklepaju. | »In transit« |
| `Dispatching`, `出门投递` | V dostavi. | »Out for delivery« |
| `Delivered`, `已妥投` | Dostavljeno. | »Delivered« |

**Kraji.** Koraki HYWL v vaši državi navajajo vaše mesto in poštno številko, prvi korak pa mesto in kodo poslovalnice. Kot kraj vsakega koraka Peek navede samo mesto, besedilo koraka pa ohrani poštno številko in vsako ime za »signed by« ali 签收人, tako kot ju zapiše HYWL. Povezava, ki jo delite, prikaže dostavo kot »Delivered« in izpusti druge korake, ki navajajo vaše mesto in poštno številko.

**Koraki v dveh jezikih.** Kadar HYWL zapiše korak v angleščini in nato v kitajščini z istim krajem (na primer `Dispatching`, nato `出门投递`), Peek ohrani samo angleško polovico s krajem v oglatih oklepajih.

**Časi.** Sledilnik HYWL izpiše vsak čas brez časovnega pasu. Koraki, katerih kraj je zapisan v kitajščini ali leži v Šenženu, Guangdžovu, Dongguanu, Huidžovu ali Hongkongu, so po pekinškem času: pozimi je 20:00 tam opoldne v Londonu in 7 zjutraj v New Yorku.

**Koraki, datirani vnaprej.** Sledilna stran HYWL navaja, da njegovo osebje ustvarja naročila in vzdržuje sledenje v notranjem zalednem sistemu. Zapis lahko vsebuje korake, datirane pozneje od trenutka, ko gledate, in sledilnik HYWL jih vseeno prikaže pod statusom, ki je lahko prav tako vnaprej. Peek zadrži vsak tak korak s sledilnika HYWL, dokler njegov čas ne mine: korak na Kitajskem po pekinškem času, vsak drug bran kot UTC. Peek se ravna po korakih, ki jih ohrani, ne po statusu HYWL. Korak, datiran vnaprej, se še ni zgodil, niti `Delivered`.

## Kdo dostavlja pakete HYWL

Spletna stran HYWL navaja, da ponuja linije z dostavo v tujino, vendar ne imenuje nobenega podjetja, ki jih dostavlja, sledilnik HYWL pa ne navede niti podjetja niti njegove številke za paket. Tudi koda Peeka ne imenuje nobenega za nobeno državo. Tako Peek ne ve, kdo dostavlja pakete HYWL v ZDA, Združenem kraljestvu, na Irskem, v Kanadi ali Avstraliji, in jim paketa ne more predati.

Lastni koraki HYWL segajo do dostave: `Dispatching`, nato `Delivered`. Peek ni našel nobenih dostavnih časov HYWL in nobenih pravil o poskusih dostave, obvestilih, prevzemnih mestih ali roku hrambe: ta določa dostavno podjetje. Če gre pri dostavi kaj narobe, vprašajte prodajalca, katero podjetje dostavlja vaše naročilo in kakšna je njegova številka za sledenje, nato pa si oglejte [neuspešna dostava](guide:missed-delivery).

## Paket HYWL ne prispe ali sledenje stoji

**»暂时无法获取轨迹，请确认单号是否正确或稍后再试。«** Sledilnik HYWL to zapiše, kadar številke ne najde ali ne more odgovoriti: »trenutno ni mogoče pridobiti sledenja, preverite, ali je številka pravilna, ali poskusite znova pozneje«. Preverite številko znak za znakom, z velikimi črkami. Če po nekaj dneh ni ničesar, vprašajte prodajalca, ali je bil paket res odposlan.

**»已查到单号，暂无更多轨迹节点。«** »Številka najdena, za zdaj ni več korakov sledenja«: naročilo obstaja, vendar HYWL še ni dodal nobenih korakov. Vprašajte prodajalca, kdaj je bil paket predan.

**Sledilnik HYWL prikazuje več kot Peek.** Peek zadržuje korake na sledilniku HYWL, datirane po trenutku preverjanja, zato lahko stran HYWL prikaže korake, ki jih Peek ne prikaže. Preverite njihove čase: korak, datiran vnaprej, se še ni zgodil. Ravnajte se po oceni dostave, ki jo je navedla trgovina, in se obrnite na prodajalca, ko ta rok mine. Več v vodnikih [zakaj se sledenje neha posodabljati](guide:tracking-not-updating) in [sledenje paketu iz Kitajske](guide:tracking-from-china).

**Nič po `Arrival at`.** Paket je prispel v vašo državo. Na Irskem in v preostalem delu EU spletno naročilo zunaj EU plača carino €3 na vrsto izdelka pri vrednosti €150 ali manj (od 1. julija 2026) ter od 1. novembra 2026 še manipulativno pristojbino EU v višini €2 na vrsto izdelka ne glede na vrednost. HYWL ne pove, kdo ju plača. Če vas pozovejo k plačilu uvoznih dajatev, glejte [paketi, zadržani na carini](guide:customs). Če stoji več dni, vprašajte prodajalca, katero podjetje ga dostavlja in pod katero številko.

**`Delivered`, a nič ni prišlo.** Najprej preverite čas koraka: če je še v prihodnosti, se korak ni zgodil. Če je že minil, sporočite prodajalcu in vprašajte, katero podjetje je dostavilo. Glejte [dostavljeno, vendar neprejeto](guide:delivered-not-received).

**Izgubljeno ali vrnjeno.** Prodajalec je naročil pošiljko pri HYWL, zato pri prodajalcu ali tržnici zaprosite za vračilo kupnine ali nov paket. Glejte [izgubljeni paketi](guide:lost-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Kontaktna številka in podpora strankam HYWL

Prebrano 30. oktobra 2026: spletna stran HYWL je v kitajščini in namenjena prodajalcem, ki naročajo pošiljke. Navaja naslov v okrožju Yantian v Šenženu in 待补充 (»bo dodano«) tam, kjer bi morala biti telefonska številka in e-pošta.

Prodajalec je naročil pošiljko pri HYWL in je pravi naslov za vprašanja o vašem naročilu, ali pa tržnica, če prodajalec ne odgovori.

## Sledite paketu HYWL s Peek

[Peek](/) ne more biti prepričan o številki HYWL zgolj na podlagi njene oblike. Vseeno jo prilepite: Peek spremlja več kot 4.500 prevoznikov. Med dodajanjem Peek vpraša sledilnik HYWL (»Checking tracking services…«) in prikaže »Huiyi Logistics has this parcel.«, ko sledilnik številko pozna. Sicer pritisnite »Change« in izberite Huiyi Logistics pod »Fits this number« (najde ga tudi vnos HYWL ali 汇一物流), ali pa uporabite »Change carrier« pri paketu, ki ste ga že dodali.

Če dodate številko TRK brez izbire prevoznika in je HYWL še ne navaja, Peek prikaže »Probably Huiyi Logistics« in »Waiting for Huiyi Logistics’s first scan« ter nadaljuje preverjanje. Po enem tednu vas zaprosi, da preverite številko ali izberete drugega prevoznika.

Peek prikaže status, vsak korak z njegovim krajem in ciljno državo, kadar jo zapis HYWL navaja. Korake na Kitajskem bere po pekinškem času, za druge ugotovi lokalni čas iz kraja ali etape poti ter vsak čas prikaže v časovnem pasu vaše naprave, najnovejšega najprej; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina konča z »Times are in your time zone:« in njegovim imenom. Izpusti državo izvora. Dokler je paket na poti, se lahko pot na vašem zemljevidu konča v vašem mestu; povezave, ki jih delite, tega ne prikazujejo. HYWL ne navaja pričakovanega datuma dostave, teže, dostavnega podjetja ali njegove številke, imena pošiljatelja ali prejemnika niti dokazila o dostavi, zato Peek ne prikaže ničesar od tega.

Kadar sledilnik HYWL ni dosegljiv, Peek namesto tega vpraša sledilne storitve in prikaže zgodovino, ki jo hranijo, z njihovimi besedami. Njihove kopije lahko vsebujejo korake, datirane vnaprej, toda korak, datiran več kot uro po preverjanju Peeka, nikoli ne postane status paketa. Zato preverite čas vsakega koraka.

Peek ostane pri sledilniku HYWL: če vam prodajalec da številko dostavnega podjetja, jo dodajte kot ločen paket. Dokler imate paket odprt ali na dan dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut. Z zapisom `Dispatching` ali `出门投递` paket prikaže »Out for delivery«, in pod istimi pogoji Peek preverja do vsaki 2 minuti, vendar samo dokler se odziva lastni sledilnik HYWL, na dan tega koraka in od 6:00 po lokalnem času; dokler se odzivajo sledilne storitve, preverja vsako uro, po mirnem dnevu vsake 3 ure, na tisti dan pa do vsakih 15 minut samo, dokler imate paket odprt ali vklopljena obvestila. Sicer in po dveh dneh brez novosti (po 12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko o vsakem skeniranju, le o pomembnih korakih ali le o dostavi: »Important steps« zajema `Dispatching` in `Delivered`, ne pa izvoznega carinjenja ali sortiranja HYWL. Peek namesto vas ne more kontaktirati HYWL ali prodajalca.

## Vprašanja o sledenju HYWL

### Kaj je HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), logistična družba v Šenženu na Kitajskem. Navaja, da je bila ustanovljena leta 2013 in pošilja pakete v tujino za čezmejne spletne prodajalce in trgovska podjetja. Njene številke se začnejo s TRK ali imajo črko D med števkami.

### Kje lahko sledim paketu HYWL?

V zgornjem polju ali na sledilniku HYWL na naslovu szhywl.it.com v kitajščini: vpišite številko z velikimi črkami in pritisnite 官网查询. Drugi gumb, 17TRACK 查询, odpre isto številko v sledilni storitvi 17TRACK.

### Kaj pomenita 出门投递 in 已妥投 pri sledenju HYWL?

出门投递 pomeni v dostavi, `Dispatching` v angleškem besedilu HYWL. 已妥投 pomeni dostavljeno: `Delivered`. Preverite čas koraka: sledilnik HYWL prikazuje tudi korake, datirane vnaprej, in ti se še niso zgodili.

### Kdo dostavlja pakete HYWL v moji državi?

HYWL tega ne pove, njegov sledilnik pa ne navede dostavnega podjetja ali številke; tudi koda Peeka ne imenuje nobenega. Vprašajte prodajalca, katero podjetje dostavlja vaše naročilo.

### Koga naj kontaktiram zaradi pogrešanega paketa HYWL?

Prodajalca, pri katerem ste naročili: on je naročil pošiljko pri HYWL. Spletna stran HYWL ne navaja telefonske številke ali e-pošte, le 待补充 (»bo dodano«).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – ime družbe, Šenžen, 2013, stranke in storitve, dostava v tujino, dva gumba sledilnika, naslov v Yantianu, telefon in e-pošta »bo dodano«
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – javno sledenje, naročila in sledenje v zalednem sistemu, njegova sporočila, časi izpisani kot shranjeni, povezava, ki odpre en paket
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 na vrsto izdelka do €150 od 1. julija 2026, manipulativna pristojbina €2 od 1. novembra 2026
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – imena, oblike številk in njihovo šibko ujemanje, povezave, kode, besedila in faze, angleška polovica dvojezičnih korakov, kraji in poštne številke, pekinška ura, zadržani vnaprej datirani koraki, nobenega dostavnega podjetja, kaj Peek prikaže in kaj izpusti
:::
