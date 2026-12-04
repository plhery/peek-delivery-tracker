---
title: Yanwen sledenje pošiljki: format UL…YP in kdo dostavlja
description: Sledi paketu Yanwen (UL…YP, UK…YP, BYS ali YW): kaj pomeni vsak status, kateri lokalni dostavljavec dostavlja, roki dostave in kontakti Yanwen.
slug: yanwen-sledenje-posiljki
published: 2026-10-11
updated: 2026-11-27
---

Številka za sledenje z dvema črkama (pogosto `UL` ali `UK`), 9 števkami in `YP` na koncu — ali `BYS` ter 9 števkami — pripada Yanwenu, kitajskemu logističnemu podjetju, ustanovljenemu v Pekingu leta 1998, ki pošilja spletna naročila v tujino in jih za zadnjo miljo preda lokalnemu prevozniku. Svojemu paketu slediš na spletni strani Yanwen, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), ali v zgornjem polju; številko prejmeš od trgovine ali tržnice v podatkih o pošiljanju tvojega naročila.

## Številka za sledenje Yanwen: kako je videti

Yanwen ne objavlja vzorčne številke niti strani za pomoč prejemnikom. Oblike, ki jih imajo paketi Yanwen, z izmišljenimi števkami:

| Številka | Čigava je |
| --- | --- |
| `BYS123456789` | BYS in 9 števk: Yanwen. |
| `UL000000005YP` | Dve črki, 9 števk, nato YP: Yanwen. UL in UK sta pogosta začetka. |
| `YWABC123456789012` | YW, tri črke in 12 števk: številka za zadnjo miljo paketa, dostavljenega v ZDA. |
| `RR000000005CN` | Ista oblika poštnega tipa s končnico CN: [China Post](carrier:china-post), ne Yanwen. |
| `YT1234567890123456` | Ne Yanwen, temveč [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Ne Yanwen, temveč [Cainiao](carrier:cainiao), logistična referenca AliExpressa. |

Yanwenova številka poštnega tipa se vedno konča z YP; vsaka druga končnica pripada drugi pošti. Stran z rezultati Yanwen prikazuje dve številki: »Tracking Number«, ki pripada Yanwenu, in »Last Mile Tracking«, ki pripada prevozniku za dostavo v tvoji državi. Če ti je trgovina dala to lokalno številko, stran Yanwen odgovori tudi nanjo. Če ne najdeš nobene številke, jo zahtevaj od trgovine.

Stran Yanwen sprejme do 100 številk hkrati, vendar samopostrežno sledenje zajema le tovorne liste iz preteklega leta. Izdelkov China Post ne sledi.

## Pojasnilo statusov sledenja Yanwen

Spletna stran za sledenje Yanwen je na voljo le v angleščini in kitajščini, lastne vrstice skeniranj Yanwen pa so v obeh različicah v angleščini. Vrstice, ki jih ljudje vidijo, v vrstnem redu, kot jih paket sreča:

| Yanwen zapiše | Kaj to pomeni zate |
| --- | --- |
| `Order processed by shipper` | Prodajalec je najavil pošiljko. Yanwen paketa še nima. |
| `Yanwen Pickup Scan` | Yanwen ima paket na Kitajskem. |
| `Yanwen facility - Outbound` | Zapustil je Yanwenov sortirni center. |
| `Tendered for Delivery` | Predan za pot v tujino, nekaj minut po odhodu iz Yanwenovega sortirnega centra in pred izvozno carino. Kljub besedam to ni dostavni krog. |
| `International shipment release - Export` | Izvozna carina na Kitajskem je zaključena. |
| `Port of departure - Departure` | Predan letalskemu prevozniku in poslan z letalom. |
| `Port of destination - Arrival` | Prispel v tvojo državo ali blizu nje. |
| `International shipment release - Import` | Uvozna carina ga je sprostila. |
| `Batch delivery to carrier` | Predan lokalnemu prevozniku. Sledijo njegova skeniranja. |
| `Parcel is out for delivery.` | Na poti k tebi (lastna storitev Yanwen v ZDA). |
| `<User not at home>` | Poskus dostave ni uspel, kot je posredoval lokalni prevoznik. |
| `Delivered.` | Dostavljeno, z besedami enega lokalnega prevoznika. |

`Order Submited.` in `Waybill Generated` pomenita isto kot prva vrstica: obstaja samo nalepka in paket morda še ni zapustil prodajalca. `Shipping Order Created.` je obvestilo partnerja o naročilu: Peek ohrani fazo, ki jo je paket že imel. `Pick up by local carrier at destination port` pomeni isto kot `Batch delivery to carrier`. Nato so vrstice lastne vrstice lokalnega prevoznika, včasih s predpono države ali imenom depoja v oklepaju: na primer USPS-ova `Out for Delivery` ali `Delivered, In/At Mailbox`. Vrstice enega lokalnega prevoznika pridejo z velikimi črkami, brez njegovega imena: `ARRIVE TRANSITHUB` (njegovo tranzitno vozlišče), `TASK ASSIGNED` (njegova dostavna naloga) in `ORDER SORTED` (njegovo sortiranje), vse »In transit« v Peeku. V Italiji je `First parcel scan along Poste Italiane’s logistic network` prvo skeniranje Poste Italiane po predaji Yanwena, ne nov prevzem (»In transit«). USPS-ov `Shipping Label Created, USPS Awaiting Item` se lahko pojavi, ko je paket še na Kitajskem: gre le za USPS-ov zapis nalepke, zato Peek ohrani prejšnjo fazo paketa in zanj ne prikaže lokacije. DHL-ov `The recipient has selected a Packstation as the new delivery address.` lahko prav tako prispe, ko je paket še na Kitajskem: beleži le, da si za dostavo izbral DHL Packstation, in Peek ga obravnava enako.

Nekatere pakete po `Yanwen facility - Outbound` predajo China Postu. Yanwen nato posreduje skeniranja China Posta v kitajščini, razložena na strani [China Post](carrier:china-post); `中国邮政已收取邮件` je ta predaja. `【…】退回，备注:安检退回` pomeni, da je sortirni center paket vrnil pri varnostnem pregledu in ga obdela, preden ga pošlje naprej: to ni vračilo prodajalcu. Peek ga prikaže kot »Needs attention«.

Nad skeniranji Yanwen vsak paket razvrsti v kategorijo. `Info_Received` je faza nalepke. `In_Transportation` zajema vse od leta do carine in lokalnega dela poti. `End_of_Tracking` pomeni, da je Yanwen prenehal slediti paketu: ne pove ničesar o tem, kje je paket, in ni niti dostava niti izguba. `Not_Found` z vrstico `No information was found` pomeni, da Yanwen pod to številko nima ničesar. Vrstica dostavljenega paketa prikaže število dni, ki jih je potreboval, na primer »Delivered（7d）«.

## Yanwen dostava, prevzem in neuspela dostava

Yanwen v Evropi ne dostavlja sam: navaja, da sodeluje »z lokalnimi prevozniki za izvedbo dostave paketa v zadnji milji«. Kadar tega prevoznika poimenuje, stran z rezultati prikaže polje z opombami s podatki »Distributor«, »Distributor Website« in »Contact Number«. Pri nekaterih paketih je polje prazno.

Kdo dostavlja, je odvisno od države in izbire storitve trgovine. Yanwenov seznam storitev na primer navaja linije za Združeno kraljestvo prek [Royal Mail](carrier:royal-mail), Yodel, Hermes in [Evri](carrier:evri). V ZDA so pakete, ki se sledijo na strani Yanwen, dostavljali [USPS](carrier:usps), [UniUni](carrier:uniuni) ali YanwenExpress, ameriško podjetje za zadnjo miljo, katerega stran ne navaja, ali je povezano z Yanwenom (glej [YWE](carrier:ywe)), v Kanadi pa Emile ali UniUni. V Avstraliji Yanwen svoje pakete v serijah preda [J&T Express Australia](carrier:j-and-t-au) v pristanišču prihoda; skeniranja J&T se nato prikažejo v zgodovini Yanwen, Peek pa prevzem J&T prikaže kot »In transit«.

Poskusi dostave, obvestila, prestavljanje termina in rok hrambe paketa so pravila lokalnega prevoznika: Yanwen ne objavlja nobenih. `Available_For_Pick_Up` pomeni, da paket čaka na prevzemnem mestu; `Undelivered` pomeni, da dostava ni uspela. Uporabi številko »Last Mile Tracking« in kontakt v polju z opombami, da tega prevoznika zaprosiš za novo dostavo.

Na strani z rezultati vsako skeniranje prikazuje svoj časovni zamik GMT.

## Paket Yanwen se ne posodablja, je izgubljen ali vrnjen

**Še brez sledenja.** Dokler je paket na `Info_Received`, je prodajalec ustvaril nalepko, vendar ga morda še ni predal. Vprašaj trgovino, kdaj je bil poslan.

**Zastoj že več dni.** Ko je paket pri lokalnem prevozniku, preveri lastno sledenje lokalnega prevoznika s številko »Last Mile Tracking«. Več v vodniku [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

**Dostavljeno, vendar ga ni.** Dostavo je opravil lokalni prevoznik, zato začni pri njem, nato pa se obrni na trgovino. Glej [dostavljeno, a neprejeto](guide:delivered-not-received).

**Izgubljeno, poškodovano ali vrnjeno.** Yanwen ne objavlja reklamacijskega postopka, roka ali odškodnine za prejemnike. Njegove strani so namenjene prodajalcem, pogodbo z Yanwenom pa ima trgovina ali tržnica, zato jo prosi za vračilo kupnine ali nov paket. `Exception` in `Returned` sta kategoriji Yanwen za te primere.

**Starejši paketi.** Tovarni listi po enem letu izpadejo iz samopostrežnega sledenja; v obvestilu Yanwen piše, da jih operater na njihovi telefonski liniji še vedno lahko poišče.

## Kontaktna številka in podpora strankam Yanwen

Yanwen navaja te kanale:

- **Telefonska linija**: 400-108-5656, od ponedeljka do sobote, od 9.00 do 18.00, po navedbah njegove kitajske kontaktne strani. Številka 400 je kitajska servisna številka; Yanwen ne navaja, ali deluje iz tujine in kateri jeziki se govorijo.
- **E-pošta**: marketing@yw56.com.cn, edini naslov na njegovi angleški strani. Yanwen ga ne imenuje naslov za podporo.
- **Drugi kanali**: spletni klepet spodaj desno na yw56.com.cn, portal za stranke in račun WeChat, vse v kitajščini in namenjeno prodajalcem.
- **Zadnja milja v ZDA**: stran za podporo strankam YanwenExpress ne prikazuje telefonske številke niti e-poštnega naslova.

Yanwen ne objavlja kontakta za nobeno evropsko državo. Za naročilo je trgovina ali tržnica hitrejša; za samo dostavo uporabi prevoznika in številko iz polja z opombami.

## Sledi paketu Yanwen s Peek

[Peek](/) takoj prepozna številke BYS, številke YP in ameriške številke YW. Številke YP z napačno kontrolno števko ne prepozna kot Yanwen: izberi Yanwen z »Change«. Povezavo s track.yw56.com.cn z `nums=` prebere kot Yanwen ne glede na to, katero številko vsebuje, zato deluje tudi za lokalno številko.

Prikazuje status, zgodovino z mestom ali regijo vsakega skeniranja na zemljevidu, čas dostave, ciljno državo in lokalnega prevoznika z njegovo številko (»Delivery with« ta prevoznik ali »Announced to …, not received yet«, dokler ima ta prevoznik le najavo paketa brez lastnega skeniranja). Ko Yanwen navede lokalnega prevoznika na Peekovem seznamu in mu številka ustreza, Peek povpraša tega prevoznika in preklopi nanj, takoj ko prikaže novejši napredek. Yanwen ne poda pričakovanega datuma dostave; Peek ne prikazuje prevzemnega mesta in odstrani reference naročila, kontakte ter poštne številke.

Časi skeniranj se preberejo z Yanwenovimi zamiki GMT in prikažejo v časovnem pasu tvoje naprave, ponovljena skeniranja pa se odstranijo. Posredovani korak USPS `In Transit to Next Facility` z uro opolnoči prikaže samo svoj dan, saj USPS te korake datira le na dan. `Delivered` in `Out for delivery` se prikažeta s Peekovimi besedami; druge vrstice tako, kot so zapisane, vključno z `Delivered.`. Medtem ko imaš paket odprt ali na dan njegove dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut, in do vsaki 2 minuti od 6.00 po lokalnem času na dan, ko paket odide v dostavo, dokler se odziva lastno sledenje Yanwen; sicer vsako uro. Prek storitev sledenja preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan dostave pod istim pogojem. Ko dostavo prevzame drug prevoznik, Peek sledi tempu tega prevoznika. Obvešča te lahko o vsakem skeniranju, samo o pomembnih korakih ali »Delivery only«. Po dveh dneh brez novosti (12 urah, dokler paket še prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Namesto tebe ne more stopiti v stik z Yanwenom ali trgovino.

## Vprašanja o sledenju Yanwen

### Kaj pomeni številka za sledenje, ki se konča z YP (kot UL…YP)?

Dve črki (pogosto `UL` ali `UK`), 9 števk in `YP` je Yanwenova oblika sledenja poštnega tipa — `YP` pomeni Yanwen in ne pošte neke države. Yanwen izvede pot iz Kitajske in paket preda lokalnemu prevozniku v tvoji državi, ki lahko dodeli drugo številko za sledenje za zadnjo miljo.

### Kje je moj paket Yanwen?

Zadnje skeniranje pokaže njegovo fazo in, kadar je zabeleženo, mesto ali regijo. Ko se pojavi `Batch delivery to carrier`, ima paket lokalni prevoznik v tvoji državi: preveri stran z rezultati Yanwen ali Peek za ime tega prevoznika in številko za sledenje za zadnjo miljo.

### Kaj pomeni Yanwen facility - Outbound?

Paket je zapustil Yanwenov sortirni center na Kitajskem. Sledijo `Arrived at domestic terminal station`, izvozna carina (`International shipment release - Export`) in mednarodni let.

### Ali je Yanwen zanesljiv?

Da. Yanwen je logistično podjetje, ustanovljeno v Pekingu leta 1998, ki je leta 2015 postalo priporočeni logistični ponudnik za AliExpress in eBay ter pošilja čezmejne pakete, medtem ko zadnjo miljo opravijo lokalni prevozniki.

### Kako dolgo traja dostava z Yanwenom?

Yanwen ne objavlja rokov dostave za prejemnike, zato se ravnaj po oceni dostave, ki jo trgovina ali tržnica prikazuje pri tvojem naročilu. Samopostrežno sledenje zajema tovorne liste iz preteklega leta; za pakete s Kitajske na splošno glej [sledenje paketu s Kitajske](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – stran za sledenje, jeziki, stolpci rezultatov, kategorije, polje z opombami, telefonska linija
- [Yanwen: 燕文追踪 (sledenje, kitajščina)](https://track.yw56.com.cn/) – skeniranja v angleščini, opomba o China Post
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – podjetje, Peking 1998, zadnja milja prek lokalnih prevoznikov, telefonska linija, e-pošta
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress in eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – telefonska linija, e-pošta
- [Yanwen: 联系我们 (kontakt)](https://www.yw56.com.cn/webfile/联系我们/) – delovni čas telefonske linije, linije izdelkov prek Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (uradni kanali sledenja)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 številk, enoletna omejitev, telefonski vpogled, klepet, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – dostava zadnje milje v ZDA
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – brez telefonske številke ali e-poštnega naslova
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj prikazuje Peek, skeniranja J&T Express Australia po serijski predaji, DHL-ovo obvestilo Packstation, skeniranja lokalnega prevoznika z velikimi črkami, prvo skeniranje Poste Italiane
:::
