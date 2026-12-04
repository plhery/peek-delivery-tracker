---
title: DHLink siuntos sekimas: numeriai, būsenos ir pristatymas
description: Sekite DHLink siuntą iš DHgate užsakymo: kokius numerius priima DHLink, ką reiškia angliškos būsenos, kas pristato jūsų šalyje ir kur kreiptis.
slug: dhlink-siuntos-sekimas
published: 2026-10-22
updated: 2026-11-28
---

DHLink (驼飞侠) yra tarpvalstybinė DHgate (敦煌网) logistikos platforma. Įkurta 2014 m., ji siunčia DHgate pardavėjų ir kitų klientų užsakymus iš Kinijos arba savo sandėlių užsienyje ir paskutinei atkarpai perduoda juos jūsų šalies vežėjui. Sekite numerį DHLink [sekimo puslapyje](https://www.dhlink.com/trackQuery?lang=en) arba aukščiau esančiame laukelyje. Numerį raskite savo DHgate užsakyme arba paprašykite jo pardavėjo.

## DHLink sekimo numeris: kaip jis atrodo

DHLink neskelbia oficialaus numerio formato. Jos sekimo sistema vienu metu priima iki 40 numerių ir atpažįsta tai, ką vadina Global Tracking No., Logistics Delivery No. bei DHLink paėmimo numeriu (pickup number). Formos, matomos ant DHLink siuntų, su išgalvotais skaitmenimis:

| Numeris | Kas tai yra |
| --- | --- |
| `FC0000000000000` | FC ir 13 skaitmenų: paties DHLink numeris, „DHLink No.“ Kai kuriose linijose tai kartu yra ir sekimo numeris. |
| `XZG000000000WL` | XZG, 9 skaitmenys, WL: linijos partnerio numeris, kurį DHLink randa kaip sekimo numerį. |
| `YLUS0000000000` | YLUS ir 10 skaitmenų: JAV linija, kurią pristato GOFO. |
| `QH000000000000FS` | QH, 12 skaitmenų, FS: kita JAV linija, kurią pristato GOFO. |
| `EYT0000000000HZ` | EYT, 10 skaitmenų, HZ: JAV linija, kurią pristato SwiftX. |
| `CYS00000000000` | CYS ir 11 skaitmenų: JAV linija, kurią pristato [UniUni](carrier:uniuni). |
| `JXCYI0000000000YQ` | JXC, YI, ZO, US arba ZI, 10 skaitmenų, YQ: [Juxi Express](carrier:juxi-express) važtaraščių forma, į kurią DHLink sekimo sistema taip pat atsako kai kurioms siuntoms JAV linijoje. Peek kiekvieną JXC numerį atpažįsta kaip Juxi Express ir taip pat paklausia DHLink. |
| `RR000000005CN` | Dvi raidės, 9 skaitmenys ir CN: [China Post](carrier:china-post) numeris. Kai kurios DHLink siuntos keliauja per China Post su tokiu numeriu. |
| `GFUS00000000000000` | Ne DHLink: [GOFO Express](carrier:gofo) numeris, kai kurių JAV linijų paskutinė atkarpa. |

Rezultate DHLink nurodo „DHLink No.“ ir „Tracking No.“, o kai pristato kitas vežėjas — „Last Leg No.“ tam vežėjui. Jei sekimo numeris skiriasi nuo DHLink numerio, naudokite sekimo numerį: ieškoma tik pagal DHLink numerį, tokia siunta gali nepasirodyti. Be `lang=en` adrese puslapis atsidaro kinų kalba.

## DHLink sekimo būsenų paaiškinimas

Rezultatas rodo būseną (`In transit`, `Delivered`), kilmės ir paskirties šalių kodus, linijos kodą, eigos juostą su `Original Leaving`, `Destination Arrived`, `Pending delivery` ir `Delivered`, taip pat kiekvieną skenavimą su jo laiku. Pristatyta siunta taip pat rodo „Signed for - Signed for time“. Eilutės ateina iš kelių srautų, todėl tas pats skenavimas dažnai pasirodo daugiau nei kartą. Angliškos DHLink eilutės tokia tvarka, kokia siunta jas praeina:

| DHLink rašo | Ką tai reiškia jums |
| --- | --- |
| `Data Received; Data transferred and received by carrier` | Linijoje į pietryčių Europą: Pactic, platforma Vengrijoje, per kurią eina ši linija, gavo siuntos duomenis. Prieš DHLink sandėlio skenavimą Peek rodo „Label created“; kai eilutė pasirodo vėl po skrydžio, siunta lieka „In transit“. |
| `Arrive at the collection warehouse` | DHLink surinkimo sandėlis Kinijoje gavo siuntą. |
| `The collection warehouse has completed sorting` | Ji ten išrūšiuota. |
| `Package received & scanned at warehouse` | Užregistruota DHLink sandėlyje. |
| `Parcel handed over to carrier,waiting for transportation` | Surinkimo punktas ją turi ir ji laukia transportavimo. |
| `Package departed from the warehouse`, `The package has sent from the warehouse` | Ji išvyko iš sandėlio. |
| `Warehouse scanning bagging`, `Master airway bill number received`, `Leave the warehouse` | Kai kuriose linijose: linijos sandėlis Kinijoje sudėjo siuntą į maišą skrydžiui, gautas skrydžio pagrindinis oro važtaraščio numeris ir siunta išvyko iš sandėlio. Peek rodo „In transit“. |
| `Customs export clearance completed`, `Package handed over to airline` | Kinijos eksporto muitinė ją išleido, tada ją perėmė oro linijos. |
| `Flight departure`, `The flight has taken off` | Išskrido iš Kinijos. |
| `Shipment Departed From Original Country at …` | Tas pats: išvyko iš Kinijos. |
| `Departed from airport of origin` | Skrydis išvyko iš Kinijos („In transit“ programoje Peek). |
| `The flight has arrived and the board is being dismantled` | Nusileido; padėklai išardomi. |
| `Dismantling the board` | Tas pats: padėklas išardomas atvykimo oro uoste („In transit“ programoje Peek). |
| `Shipment has arriveved at destination Country at …` | Jūsų šalyje. Rašybos klaida yra pačios DHLink. |
| `Arrived to … hub`, `Linehaul transit; Parcel has entered the linehaul network.` | Po skrydžio — partnerio mazgas Europoje, žymimas kodu daugtaškio vietoje, tada linijinis pervežimas toliau. Linijoje į pietryčių Europą tai yra Pactic eilutės iš jos mazgo Vengrijoje (kodas HU). Peek rodo „In transit“. |
| `Customs clearance completed`, `Customs import clearance completed, awaiting pickup by local carrier` | Importo muitinė ją išleido; toliau ją paims jūsų šalies vežėjas. |
| `UPS/USPS/Fedex` | Artėja perdavimas JAV vežėjui. |
| `货物已交UPS/USPS/Fedex,The goods have been delivered to UPS/USPS/Fedex` | Perduota JAV vežėjui. Jums dar nepristatyta. |
| `Package picked up by last-mile carrier` | Jūsų šalies vežėjas ją perėmė. |
| `Scheduled for Delivery` | Pristatoma. |
| `Shipment has delivered at …` | Pristatyta. |

JAV linijos prideda mazgų skenavimus, tokius kaip `Arrived at Origin Hub` ir `Departed Destination Hub`; vienoje jų `Shipping Order Created.` yra linijos užsakymas likus valandai iki siuntos gavimo sandėlyje („Label created“ programoje Peek). Paskutinės atkarpos vežėjo padalinys, paėmęs siuntą iš DHLink sandėlio, gali įrašyti `Parcel received by ABC01.`, su savo kodu ABC01 vietoje, o po kelių minučių — `Parcel departed from Facility.`, abu kaip „In transit“. Po perdavimo seka pristatančio vežėjo eilutės, pavyzdžiui, GOFO `Arrived at GOFO Delivery Station` arba USPS `No Access to Delivery Location` (nepavykęs bandymas). UniUni eilutės yra `Parcel received at UniUni sorting hub.`, `Parcel processed.` (tame mazge, likus kelioms minutėms iki pristatymo maršruto) ir `Parcel scanned and in transit.`, kartais po mazgo miesto ir valstijos — visos „In transit“ programoje Peek. China Post linijose pasirodo ir China Post eilutės, dalis tik kinų kalba: `中国邮政 已收取邮件` (China Post priėmė siuntą), `送交出口海关` (pateikta eksporto muitinei), `已妥投` po šalies kodo (pristatyta). Nežinomam numeriui puslapis rodo `There is no track for this waybill number`.

## Kas pristato DHLink siuntas

DHLink svetainė skirta pardavėjams ir nenurodo paskutinės atkarpos partnerių pagal šalis. Jos sekimo sistema parodo, kas pristato. JAV linijose vienas skenavimas nurodo, kad siunta perduota „UPS/USPS/Fedex“, neįvardijant kuriam; tolesnės eilutės priklauso tam vežėjui, pavyzdžiui, [USPS](carrier:usps). Kai kurios JAV linijos baigiasi pas [GOFO Express](carrier:gofo) arba SwiftX, kurių numeris rodomas kaip „Last Leg No.“ (paties GOFO sekimas suranda jo pristatomas DHgate siuntas ir pagal jų DHLink numerį, FC ir 13 skaitmenų); Šveicarijoje tas numeris gali priklausyti [DPD Switzerland](carrier:dpd-ch). China Post gabenamos siuntos iki galo išlaiko savo CN numerį: žr. [China Post](carrier:china-post), kas jas pristato jūsų šalyje.

Kai žinote vežėją ir jo numerį, jo paties sekimas pateikia vietines detales, o pristatymo bandymams, pranešimams ir atsiėmimui taikomos jo taisyklės: žr. [praleistas pristatymas](guide:missed-delivery). Nuo 2026 m. lapkričio 1 d. ES taiko 2 € tvarkymo mokestį už produkto rūšį internetiniams užsakymams iš už ES ribų; jį sumoka pardavėjas arba pristatantis vežėjas ir gali perkelti jums atsiskaitant arba prieš pristatymą. Apie muitus ir kitus mokesčius prekėms iš Kinijos žr. [muitinėje sulaikytos siuntos](guide:customs).

## DHLink siunta neatnaujinama, dingo arba pažymėta kaip pristatyta, bet jos nėra

**Nerasta.** Patikrinkite numerį savo DHgate užsakyme ir bandykite sekimo numerį vietoj DHLink numerio. Paskutinės atkarpos numeris DHLink puslapyje nieko neranda: tikrinkite jį pas tą vežėją. Jei su „Change“ pasirinkote DHLink numeriui, kurio DHLink nežino, Peek rodo „Waiting for DHLink“ ir toliau tikrina. Jei po dviejų dienų DHLink vis dar nežino numerio ir niekas kitas už jį neatsakė, Peek rodo „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“

**Įstrigo po skrydžio ar muitinės.** Ieškokite „Last Leg No.“ ir tikrinkite jį pas tą vežėją, kurio skenavimai gali būti naujesni nei DHLink. Daugiau skyriuose [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Pristatyta, bet jos nėra, dingusi arba vėluoja.** DHLink grąžinimo ir kompensavimo taisyklės probleminėms siuntoms skirtos pardavėjams: pretenziją DHLink pateikia pardavėjas, o jūs bendraujate su pardavėju arba DHgate. Jos neapima to, ką sukėlė pirkėjas: vėluojančio pristatymo, nes siunta nebuvo atsiimta ar pasirašyta, arba nepavykusio muitinės įforminimo, nes pirkėjas laiku nepadėjo. Todėl atsiimkite siuntą, greitai atsakykite į muitinės užklausas ir anksti praneškite pardavėjui: jis gali pateikti pretenziją tik per 90 dienų nuo siuntos užsakymo. Žr. [pristatyta, bet negauta](guide:delivered-not-received) ir [dingusios siuntos](guide:lost-parcel).

## DHLink kontaktai ir klientų aptarnavimas

Pagal 2026 m. lapkričio 4 d. duomenis DHLink kontaktų puslapyje nurodytas vienas klientų aptarnavimo el. pašto adresas dhlinkservice@dhlink.com ir platformos užklausos forma. Svetainėje taip pat yra pokalbių asistentas „AI 小飞“. Kontaktų puslapis yra kinų kalba ir jame nenurodytas telefono numeris. Dėl užsakymo pirmiausia susisiekite su pardavėju per DHgate; dėl pristatymo problemos jūsų šalyje — su pristatančiu vežėju.

## Sekite DHLink siuntą su Peek

[Peek](/) iškart atpažįsta 10 skaitmenų `YLUS` numerį kaip DHLink. DHLink FC, XZG, QH, EYT ir CYS numeriai pagal pačią formą yra tik silpni sutapimai: vis tiek juos įklijuokite — Peek seka daugiau nei 4 500 vežėjų. Jis rodo „Checking tracking services…“, o tada „DHLink has this parcel.“, kai DHLink žino numerį; kitu atveju pasirinkite DHLink per „Change“. Peek iškart atpažįsta `JXC` numerį (JXC, dvi raidės, 10 skaitmenų ir `YQ`) kaip [Juxi Express](carrier:juxi-express), o kadangi DHLink sekimo sistema atsako daliai `JXCYI`, `JXCZO`, `JXCUS` ir `JXCZI` siuntų, Peek pridėjus numerį paklausia DHLink dėl kiekvieno `JXC` numerio: kai DHLink žino numerį, Peek seka jį kaip DHLink; kitu atveju seka kaip Juxi Express. China Post numeris (dvi raidės, 9 skaitmenys, CN) nukreipiamas į China Post.

Peek skaito DHLink sekimo sistemą. Jis rodo būseną, istoriją su kiekvieno skenavimo vieta ir paskirties šalį, o kiekvieną skenavimą pateikia po kartą. Skenavimai Kinijoje skaitomi Pekino laiku, USPS skenavimai — jų JAV valstijos laiku, o Pactic eilutės linijoje per Vengriją — Budapešto laiku; kiti išlaiko DHLink nurodytą laiką. DHLink nepateikia pristatymo laiko, svorio ar paslaugos pavadinimo, o Peek pašalina pašto kodus ir užsakymo nuorodas. Vienintelė jo pristatymo prognozė yra perduotas USPS skenavimas „Out for Delivery, Expected Delivery …“, skaitomas jo JAV valstijos laiku: kol šis skenavimas yra naujausias, Peek rodo tos dienos laiko intervalą, jei skenavimas jį nurodo; skenavimas tik su vėliausiu laiku prognozės neprideda, nes „Out for delivery“ jau reiškia šiandien. Kai „Last Leg No.“ yra GOFO numeris (GFUS ir 14 skaitmenų), SwiftX numeris (SWX ir 18 skaitmenų) arba DPD Switzerland numeris (14 skaitmenų, prasidedančių 060 arba 061), Peek parodo tą vežėją ir jo numerį, jo paklausia ir persijungia prie jo, kai tik šis parodo naujesnę eigą. Kiti paskutinės atkarpos numeriai lieka DHLink istorijoje.

Kol DHLink sekimo sistema atsako, Peek tikrina iki kas 10 minučių, kai siunta yra ekrane arba įjungti įspėjimai, jei pristatymo tikimasi šiandien. Nuo 6 val. ryto pagal vežėjo laikrodį tą dieną, kai siunta išvyksta pristatymui, patikrinimai gali vykti kas 2 minutes, kai siunta ekrane arba įjungti įspėjimai. Jei vežėjas nurodo pristatymo laiko intervalą, dažnesni patikrinimai prasideda ne anksčiau kaip likus pusvalandžiui iki jo pradžios. Kitu atveju patikrinimai vyksta kas valandą. Kai atsako tik sekimo tarnyba, Peek tikrina kas valandą, kas 3 valandas, kai naujausiam skenavimui sukanka para, ir iki kas 15 minučių tą dieną, kai siunta išvyksta pristatymui, kol laikote ją atidarytą arba esate įjungę pranešimus. Kai siuntą seka pas ją pristatantį vežėją, Peek tikrina to vežėjo tempu. Jis gali pranešti apie kiekvieną skenavimą, svarbius etapus arba tik pristatymo dieną. Tikrinant pas patį vežėją, po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“), Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis negali susisiekti su DHLink, DHgate ar pardavėju už jus.

## Klausimai apie DHLink sekimą

### Kas yra DHLink?

Tarpvalstybinė DHgate logistikos platforma, kurią Pekine valdo 驼飞侠科技（北京）有限公司. Įkurta 2014 m., ji siunčia užsakymus iš Kinijos ir užsienio sandėlių per savas linijas bei partnerius vežėjus.

### Kas pristato mano DHLink siuntą?

Vežėjas jūsų šalyje. JAV linijose DHLink perduoda siuntas UPS, USPS arba FedEx, arba GOFO, SwiftX ar UniUni; Šveicarijoje kartais DPD. Ieškokite „Last Leg No.“ DHLink rezultate.

### Ką reiškia „The goods have been delivered to UPS/USPS/Fedex“?

DHLink perdavė siuntą JAV vežėjui. Jums ji dar nepristatyta: toliau bus to vežėjo skenavimai.

:::sources
- [DHLink: Apie mus (关于我们)](https://www.dhlink.com/about/introduce) – įkurta 2014 m., DHgate tarpvalstybinė logistikos platforma, skirta DHgate ir kitiems klientams
- [DHLink: Pagrindinis puslapis (首页)](https://www.dhlink.com/) – tiesioginis siuntimas iš Kinijos, užsienio sandėliai, nuoroda į DHgate užsakymų sekimą
- [DHLink: Sekimas (轨迹查询)](https://www.dhlink.com/trackQuery?lang=en) – 40 numerių, priimami numeriai, rezultato laukai, DHLink No., Tracking No., Last Leg No., eigos juosta, „There is no track for this waybill number“
- [DHLink: Kontaktai (联系我们)](https://www.dhlink.com/about/connect) – klientų aptarnavimo el. paštas, užklausos forma, pokalbiai
- [DHLink: Paslaugų sutartis (服务协议)](https://www.dhlink.com/agreementPage/service) – operatorius 驼飞侠科技（北京）有限公司
- [DHgate Seller Help: DHLink物流异常件赔付规则 (DHLink kompensavimo taisyklės)](https://seller.dhgate.com/help/c7502/516002.html) – kompensacija pardavėjams, logistikos tipai, išimtys dėl pirkėjo kaltės vėluojančio pristatymo ir nepavykusio išmuitinimo, pretenzijos per 90 dienų nuo logistikos užsakymo
- [Revenue: Pranešimas spaudai apie Sąjungos tvarkymo mokestį](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – 2 € už produkto rūšį nuo 2026 m. lapkričio 1 d. už prekes, pirktas už ES ribų, moka pardavėjas arba pristatymo įmonė, kuri gali jį perkelti atsiskaitant arba prieš pristatymą
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numerių formos (YLUS atpažįstamas iškart; CYS UniUni JAV linijoje; JXC atpažįstamas kaip Juxi Express ir paklausiama DHLink), skenavimų formuluotės (Pactic duomenų, mazgo ir linijinio pervežimo eilutės; linijos pakavimo į maišus, oro važtaraščio ir skrydžio eilutės; UniUni mazgo ir tranzito skenavimai; JAV linijos užsakymas; paskutinės atkarpos padalinio gavimas ir išvykimas), paskutinės atkarpos partneriai, GOFO sekimas priima DHLink FC numerius, ką skaito ir rodo Peek
:::
