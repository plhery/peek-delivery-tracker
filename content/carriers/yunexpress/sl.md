---
title: Sledenje YunExpress: YT številke, statusi in kdo dostavlja
description: Sledite paketu YunExpress (YT / YT2) na yuntrack.com: kateri prevoznik uporablja YT številke, pomen statusov, kdo dostavlja v Združenem kraljestvu in ZDA.
slug: yunexpress-sledenje-posiljke
published: 2026-10-10
updated: 2026-11-27
---

YunExpress (zapisan tudi kot Yun Express) je logistični prevoznik iz Šendžena, ki stoji za številkami za sledenje z začetkom `YT` — vključno z `YT2` in `YT22` — ki jim sledi 16 števk (skupaj 18 znakov), uporabljajo pa ga prodajalci na Amazonu, Temuju, SHEIN-u in AliExpressu. Pošiljki `YT` sledite na [yuntrack.com](https://www.yuntrack.com/), lastni platformi za sledenje YunExpressa, ali pa številko prilepite v zgornje polje. YunExpress ne omenja SMS-ov ali e-pošte za prejemnike, zato preverite e-pošto trgovine o odpremi ali stran svojega naročila.

## Številka za sledenje YunExpress: YT in 16 števk

Yuntrack zahteva »your YunExpress tracking number (starting with YT)« in ne navaja dolžine. Izmišljeni primeri skupaj s [podobnimi oblikami drugih prevoznikov](guide:tracking-number-formats):

| Številka | Kako jo bere Peek |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT in 16 števk). |
| `YT1234567890123` | [YTO Express](carrier:yto), drug prevoznik (YT in 13 števk). |
| `YT123456789012345` | Ni YunExpress (YT in 15 števk): preverite, ali manjka števka. |
| `LP12345678901234` | Logistična referenca AliExpressa (LP in 14 števk), glejte [Cainiao](carrier:cainiao). |

Se začne z YT2 ali YT22? Še vedno gre za številko YunExpress: YT, nato 16 števk, ne glede na to, s čim se začnejo. YunExpress ne pove, kaj števke pomenijo, zato jih raje preštejte, kot da bi iz njih kar koli sklepali.

Je ne najdete v sporočilih trgovine? Oglejte si, [kako najti svojo številko za sledenje](guide:find-tracking-number).

Yuntrack sprejme do 100 številk na iskanje, ločenih z vejicami, presledki ali prelomi vrstic. Ko lokalni prevoznik prevzame paket, lahko stran s podrobnostmi paketa pod »Additional Notes« prikaže lastno številko tega prevoznika. YunExpress ne navaja, kdaj se pojavi nova številka; če yuntrack odgovori `Not Found`, preverite YT in vseh 16 števk ter prosite trgovino, naj jo potrdi.

## Kaj pomenijo statusi sledenja YunExpress

Yuntrack je samo v angleščini. Vsak paket uvrsti pod zavihek (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` ali `Returned`) in navede njegova skeniranja. Običajna, v približnem vrstnem redu:

| YunExpress zapiše | Kaj to pomeni za vas |
| --- | --- |
| `Shipment information received` | Prodajalec je poslal podatke; YunExpress morda še nima paketa. |
| `Shipment picked up` | YunExpress ga je prevzel pri prodajalcu. |
| `The country of origin commences customs declaration.` | Izvozna carinska deklaracija v državi pošiljanja, ne pri vas. |
| `International flight has departed`, `Departed from AIRPORT` | Na mednarodnem letu. |
| `Start Customs Clearence` | Začel se je uvozni carinski postopek (zapis YunExpressa). |
| `Customs inspection - Import` | Izbran za carinski pregled. |
| `Clearance processing completed - Import` | Carinjenje zaključeno. |
| `Delivered to local carrier` | Predano prevozniku, ki paket dostavi, ne vam. |
| `Item accepted` | Posredovano od tega prevoznika: prevzel je paket od YunExpressa. Primopredaja, ne dostava vam. |
| `Arrived at GOFO Regional Destination Facility` | Prispelo v GOFO, dostavljavca za zadnji kilometer, navedenega v skeniranju. |
| `The driver is out for delivery` | Na dostavi z voznikom. |
| `Your parcel is out for delivery.` | Posredovano od J&T Express Australia za paket v Avstralijo: na dostavi z voznikom. Lahko se konča s številko za pomoč strankam J&T. |
| `Item is out for delivery` | Posredovano od prevoznika iz `Item accepted`: na dostavi z voznikom. |
| `Delivered by Mailbox` | V vašem poštnem nabiralniku. |

`Transit` pomeni na poti; zadnje skeniranje pove korak. YunExpress ne pojasni zavihka `Alert` za pakete s težavo: preberite vrstico pod njim in se obrnite na trgovino, če se nič ne spremeni.

Po `Delivered to local carrier` sledijo lastne vrstice lokalnega prevoznika, prav tako v angleščini ([kaj pomenijo](guide:tracking-statuses)). Vrstica DPD `Sender goods issue` je podatkovni zapis, oddan, ko je paket še na Kitajskem, ne težava z vašim blagom. Če paket v Nemčiji prevzame DHL, YunExpress prenaša njegove vrstice: `The instruction data for this shipment have been provided by the sender to DHL electronically` je podatkovni zapis DHL, »Label created« v Peeku; `Pick-up was successful.` je prevzem DHL po predaji, ne prvi prevzem. Nato sledijo `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (med paketnimi centri, ne dostavna pot) in `The shipment has been processed in the destination parcel center`, center blizu vas, ter `Movement / tour vehicle arrived`, v dostavnem skladišču pred nalaganjem za razvoz: vse »In transit« v Peeku. `Not delivered-Consignee could not be reached` je dostava, ko nikogar niso našli: »Delivery attempted«. Koda strani Yuntrack vsebuje tudi vrstico napredka (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); njen `Pickup` pomeni prevzem pri prodajalcu, ne prevzemna točka. Pri nekaterih paketih yuntrack prikazuje tudi `Estimated delivery time`.

## Kdo dostavlja pakete YunExpress v Združenem kraljestvu in ZDA

YunExpress pakete z letalom pošlje iz Kitajske, uredi carinjenje in jih nato preda lokalnemu prevozniku — [običajna pot paketov iz Kitajske](guide:tracking-from-china). Vrstice po `Delivered to local carrier` včasih navedejo prevoznika, ki ima vaš paket.

**Združeno kraljestvo in Irska.** YunExpress je leta 2016 uvedel posebno linijo za Združeno kraljestvo, vendar njegove strani ne navajajo dostavnega partnerja v Združenem kraljestvu ali na Irskem, niti pisarne ali telefonske številke za tamkajšnje prejemnike: glede dostave se obrnite na prevoznika, navedenega v sledenju. Ena od njegovih linij dostavlja po celotnem Združenem kraljestvu, vključno z otoki znotraj njega, ne pa na zunanje otoke, kot sta Jersey in Guernsey. Njegove strani kupcem v Združenem kraljestvu ne povedo ničesar o DDV ali carini; glejte [kaj boste morda plačali](guide:customs).

**ZDA.** Kitajska spletna stran YunExpressa prodajalcem ponuja storitev zadnjega kilometra CIRRO-E-COMMERCE, ne da bi navedla, katere pakete prevaža. YunExpress je leta 2020 uvedel tudi linijo »US Standard Postal Service«, vendar ne pove, kateri lokalni prevoznik dostavi posamezen paket v ZDA. Nekatere zgodovine sledenja v ZDA kažejo, da dostavlja [GOFO](carrier:gofo): njihova skeniranja so posredovana od GOFO, dostavljavca za zadnji kilometer, navedenega v njih, in lastno sledenje GOFO pozna te pakete pod isto številko YT.

YunExpress prejemnikom ničesar ne pove o poskusih dostave, obvestilih, rokih hrambe ali prestavitvi termina; za to preverite lokalnega prevoznika, navedenega v sledenju.

Nedatiran članek YunExpressa v kitajščini opisuje linije za prevzemne točke v Evropi: YunExpress izbere najbližjo točko ali paketomat v radiju 3 km ali pa jo izberete sami. Navaja v povprečju 6 do 10 koledarskih dni od sprejema do prevzemne točke in dodaja, da sledenje prikaže naslov točke.

## Sledenje YunExpress se ne posodablja, zamuja ali je paket izgubljen

YunExpress prejemnikom ne daje korakov, obrazca za reklamacijo ali roka za ustavljen, zamujajoč, izgubljen ali poškodovan paket. Njegova stranka je imetnik računa, ki podpiše pogodbo, zato vsako reklamacijo vlaga prodajalec ali trgovina: obrnite se na trgovino ali tržnico s številko naročila in številko YT. Pri dolgih presledkih med skeniranji si oglejte, [zakaj se sledenje neha posodabljati](guide:tracking-not-updating).

Ustavljeno pri `Customs inspection - Import`? Blog YunExpressa za prodajalce navaja, da izbor za pregled sam po sebi ne pomeni dolgega zadržanja; odloča raven pregleda. Pregled dokumentov običajno doda nekaj delovnih dni do približno enega tedna; skeniranje ali fizični pregled pogosto enega do dva tedna, včasih s stroški skladiščenja ali pregleda; pregled organov pa tedne do več kot mesec dni. Kaj boste morda dolgovali, je v vodniku [paket zadržan na carini](guide:customs).

Označeno kot dostavljeno, a ga ni tam? Stran za sledenje lahko ponudi potrdilo o dostavi; nato povprašajte lokalnega prevoznika in trgovino ter preverite, [kaj še pregledati](guide:delivered-not-received). `Returned` pomeni, da se paket vrača; YunExpress ne objavlja pravil vračanja za prejemnike, zato vprašajte trgovino.

## Kontakt in podpora strankam YunExpress

Oktobra 2026 YunExpress ni navajal telefonske številke, obrazca ali pisarne za prejemnike v Združenem kraljestvu, na Irskem ali v ZDA. Navajal pa je:

- **E-pošta** info@yunexpress.com, kot »Customer Service« v nogi yunexpress.com, od 8:00 do 23:00 brez navedenega časovnega pasu. Ne navaja, ali pomaga prejemnikom; njegova domača stran ponuja »Human experts with rapid responses (EN/CN)«.
- **Telefon** 400-8575-500 na yunexpress.cn, številka v celinski Kitajski; ne navaja, ali deluje iz tujine.
- **Regionalni kontakti** samo za Azijo in Avstralijo.

Polje Feedback na Yuntracku je namenjeno spletnemu mestu. Začnite pri trgovini, ki ima sklenjeno pogodbo, nato pri lokalnem prevozniku, navedenem v sledenju. Če je to v ZDA GOFO, je njegova podpora strankam na njegovi ameriški strani gofo.com.

## Sledenje paketu YunExpress s Peekom

[Peek](/) prepozna YT in 16 števk kot YunExpress ter sprejema povezave yuntrack.com. Medtem ko imate paket odprt, ali na dan njegove dostave z vklopljenimi obvestili, preverja do vsakih 10 minut (vsakih 5 minut od 6. ure zjutraj po lokalnem času na dan, ko je paket skeniran za dostavo, dokler odgovarja lastni sledilnik YunExpressa); sicer vsako uro. Prek sledilnih storitev preverja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan dostave pod istim pogojem. Vsako skeniranje postavi na zemljevid in vas lahko obvesti, ko se status spremeni. Po dveh dneh brez novic (12 urah, medtem ko paket še vedno prikazuje »Label created« ali »Received by carrier«) Peek preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Prikazuje status, zgodovino, kraj vsakega skeniranja in čas dostave. Skeniranja na Kitajskem bere po kitajski uri; pristanek leta in vrstice, ki se končajo na `- Import`, kadar ne navajajo mesta, po uri letališča prihoda, ki ga navede YunExpress; skeniranja J&T Express Australia pri paketu v Avstralijo po času v Sydneyju, ne glede na to, v kateri zvezni državi je skladišče; večino drugih pa po uri njihovega kraja ali, kadar ga ne navajajo, skeniranj pred njimi ali za njimi. Vsak čas prikaže v časovnem pasu vaše naprave.

Kadar YunExpress navede lokalnega prevoznika in njegovo številko, lahko Peek paketu sledi do tega prevoznika, čeprav ne pri vsakem paketu. Za pakete YunExpress ne prikazuje predvidenega datuma dostave ali prevzemne točke, izpušča reference naročil in ne more namesto vas stopiti v stik z YunExpressom ali vložiti reklamacije.

## Vprašanja o sledenju YunExpress

### Kateri prevoznik uporablja številki za sledenje YT in YT2?

YunExpress, kadar za `YT` sledi 16 števk (skupaj 18 znakov), vključno s številkami, ki se začnejo z `YT2` ali `YT22`. Tako spletna stran YunExpressa kot yuntrack zahtevata številko »starting with YT«. `YT` in 13 števk je [YTO Express](carrier:yto), drug kitajski prevoznik. Številki YunExpress sledite na yuntrack.com ali jo prilepite v zgornje polje; ko lokalni prevoznik prevzame paket, lahko sledenje prikaže tudi njegovo številko.

### Kaj je yuntrack.com in v kateri panogi deluje?

`yuntrack.com` je lastna platforma Track & Trace družbe YunExpress. YunExpress je čezmejni logistični in paketni prevoznik, ustanovljen v Šendženu leta 2014. YunExpress nanj povezuje z oznako »Tracking« s strani yunexpress.com, polje za sledenje na yunexpress.com pa vaše rezultate odpre tam. Je v angleščini, sprejme do 100 številk YT na iskanje in ne zahteva računa.

### Je YunExpress zanesljiv?

Da, gre za pravo logistično podjetje: Shenzhen Qianhai YunExpress Logistics Co., Ltd., ustanovljeno v Šendženu leta 2014. Po lastnih navedbah je leta 2017 postalo priporočeni logistični partner Amazona, aprila 2025 pa uradni partner AliExpressa.

### Kje se nahaja YunExpress?

V okrožju Longgang v Šendženu na Kitajskem. Ne navaja pisarne za prejemnike v Združenem kraljestvu, na Irskem ali v ZDA; njegova politika zasebnosti iz leta 2024 kot upravljavca podatkov zunaj celinske Kitajske imenuje Hongkong YunExpress Logistics Limited.

### Kako dolgo traja dostava YunExpress?

Po lastnih ocenah YunExpressa za prodajalce traja Standard Express 3 do 5 delovnih dni v Združeno kraljestvo, 5 do 8 v ZDA, 8 do 10 v Kanado in 4 do 7 v Avstralijo. Priority Express, uveden leta 2024 za Združeno kraljestvo in ZDA, navaja istih 3 do 5 dni v Združeno kraljestvo, razen oddaljenih poštnih številk, in 5 do 8 v ZDA. Kitajska stran izdelka za drugo linijo navaja 5 do 8 delovnih dni v Združeno kraljestvo, 6 do 10 na Irsko in 8 do 15 v ZDA. Običajno ne morete vedeti, katero linijo je izbral prodajalec, carinski pregledi pa dodajo čas.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – spletna stran za sledenje YunExpressa, številke YT, samo angleščina, Feedback
- [YunExpress: Yuntrack page code](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – »starting with YT«, ločila, zavihki, Alert, vrstica napredka, Additional Notes, potrdilo o dostavi, predvideni čas dostave
- [YunExpress: Yuntrack results page code](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – zavihki, Not Found, Last Mile Tracking, 100 številk na iskanje, brez računa
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – podjetje, naslov, e-pošta, delovni čas, »starting with YT«, polje za sledenje in povezava »Tracking« na yuntrack
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, linija za Združeno kraljestvo 2016, poštna linija za ZDA 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – imetnik pogodbe kot stranka, hongkonško podjetje
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – spletne tržnice
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standardni časi
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – liniji za Združeno kraljestvo in ZDA, časi, oddaljene poštne številke
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – časi druge linije, pokritost Združenega kraljestva brez Jerseyja in Guernseyja
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – linije za prevzemne točke
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – partner AliExpressa
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – carinski pregledi
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – majhni paketi, kitajska številka, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionalni kontakti
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kaj bere in prikazuje Peek, skeniranja GOFO v zgodovinah YunExpressa, časovni pasovi skeniranj
:::
