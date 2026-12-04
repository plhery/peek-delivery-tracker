---
title: YunExpress siuntų sekimas: YT numeriai, būsenos, pristatymas
description: Sekite YunExpress (YT / YT2) siuntą yuntrack.com: kuris vežėjas naudoja YT numerius, ką reiškia būsenos, kas pristato JK ir JAV bei terminai.
slug: yunexpress-siuntu-sekimas
published: 2026-10-10
updated: 2026-11-27
---

„YunExpress“ (dar rašoma „Yun Express“) yra Šendženo logistikos vežėjas, stovintis už sekimo numerių, prasidedančių `YT` — įskaitant `YT2` ir `YT22` — po kurių eina 16 skaitmenų (iš viso 18 simbolių). Juo naudojasi „Amazon“, „Temu“, „SHEIN“ ir „AliExpress“ pardavėjai. Sekite `YT` siuntą svetainėje [yuntrack.com](https://www.yuntrack.com/), paties „YunExpress“ sekimo platformoje, arba įklijuokite numerį į laukelį viršuje. „YunExpress“ nemini SMS ar el. laiškų gavėjams, todėl paieškokite parduotuvės siuntimo el. laiške arba savo užsakymo puslapyje.

## „YunExpress“ sekimo numeris: YT ir 16 skaitmenų

„Yuntrack“ prašo „your YunExpress tracking number (starting with YT)“ ir nenurodo ilgio. Išgalvoti pavyzdžiai kartu su [kitų vežėjų panašiais formatais](guide:tracking-number-formats):

| Numeris | Kaip jį skaito „Peek“ |
| --- | --- |
| `YT1234567890123456` | „YunExpress“ (YT ir 16 skaitmenų). |
| `YT1234567890123` | [YTO Express](carrier:yto), kitas vežėjas (YT ir 13 skaitmenų). |
| `YT123456789012345` | Ne „YunExpress“ (YT ir 15 skaitmenų): patikrinkite, ar netrūksta skaitmens. |
| `LP12345678901234` | „AliExpress“ logistikos nuoroda (LP ir 14 skaitmenų), žr. [Cainiao](carrier:cainiao). |

Prasideda YT2 arba YT22? Tai vis tiek „YunExpress“ numeris: YT, po to 16 skaitmenų, nesvarbu, kuo jie prasideda. „YunExpress“ nepaaiškina, ką reiškia skaitmenys, todėl geriau juos suskaičiuokite, o ne bandykite iš jų ką nors spėti.

Nerandate parduotuvės žinutėse? Žr., [kaip rasti sekimo numerį](guide:find-tracking-number).

„Yuntrack“ priima iki 100 numerių per vieną paiešką, atskirtų kableliais, tarpais arba naujomis eilutėmis. Kai siuntą perima vietinis vežėjas, siuntos informacijos puslapyje skiltyje „Additional Notes“ gali būti rodomas to vežėjo numeris. „YunExpress“ nenurodo, per kiek laiko pasirodo naujas numeris; jei yuntrack atsako `Not Found`, patikrinkite YT ir visus 16 skaitmenų, tada paprašykite parduotuvės jį patvirtinti.

## Ką reiškia „YunExpress“ sekimo būsenos

„Yuntrack“ veikia tik anglų kalba. Kiekvieną siuntą jis priskiria skirtukui (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` arba `Returned`) ir pateikia jos nuskaitymus. Įprasti nuskaitymai, apytikslia tvarka:

| „YunExpress“ rašo | Ką tai reiškia jums |
| --- | --- |
| `Shipment information received` | Pardavėjas atsiuntė duomenis; „YunExpress“ dar gali neturėti siuntos. |
| `Shipment picked up` | „YunExpress“ paėmė ją iš pardavėjo. |
| `The country of origin commences customs declaration.` | Eksporto muitinės deklaravimas išsiuntimo šalyje, ne jūsų. |
| `International flight has departed`, `Departed from AIRPORT` | Tarptautiniame skrydyje. |
| `Start Customs Clearence` | Prasidėjo importo muitinės procedūros („YunExpress“ rašyba). |
| `Customs inspection - Import` | Atrinkta muitinės patikrai. |
| `Clearance processing completed - Import` | Muitinės procedūros baigtos. |
| `Delivered to local carrier` | Perduota pristatančiam vežėjui, ne jums. |
| `Item accepted` | Persiųsta iš to vežėjo: jis priėmė siuntą iš „YunExpress“. Perdavimas, o ne pristatymas jums. |
| `Arrived at GOFO Regional Destination Facility` | Pasiekė „GOFO“ — paskutinės mylios vežėją, įvardytą nuskaityme. |
| `The driver is out for delivery` | Išvežta pristatyti su kurjeriu. |
| `Your parcel is out for delivery.` | Persiųsta iš „J&T Express Australia“ siuntai į Australiją: išvežta pristatyti su kurjeriu. Gali baigtis „J&T“ klientų aptarnavimo numeriu. |
| `Item is out for delivery` | Persiųsta iš vežėjo, nurodyto `Item accepted`: išvežta pristatyti su kurjeriu. |
| `Delivered by Mailbox` | Jūsų pašto dėžutėje. |

`Transit` reiškia, kad siunta kelyje; naujausias nuskaitymas nurodo etapą. „YunExpress“ nepaaiškina skirtuko `Alert`, skirto siuntoms su problema: perskaitykite po juo esančią eilutę ir kreipkitės į parduotuvę, jei niekas nesikeičia.

Po `Delivered to local carrier` seka paties vietinio vežėjo eilutės, taip pat anglų kalba ([ką jos reiškia](guide:tracking-statuses)). DPD eilutė `Sender goods issue` yra duomenų įrašas, pateiktas siuntai dar esant Kinijoje, o ne problema su jūsų prekėmis. Jei Vokietijoje siuntą perima DHL, „YunExpress“ persiunčia jos eilutes: `The instruction data for this shipment have been provided by the sender to DHL electronically` yra DHL duomenų įrašas, „Label created“ programėlėje „Peek“; `Pick-up was successful.` yra DHL paėmimas po perdavimo, o ne pradinis paėmimas. Tuomet seka `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (tarp siuntų centrų, ne pristatymo maršrutas) ir `The shipment has been processed in the destination parcel center` — netoli jūsų esančiame centre — bei `Movement / tour vehicle arrived` pristatančiame depe prieš pakraunant maršrutą: visa tai „In transit“ programėlėje „Peek“. `Not delivered-Consignee could not be reached` yra bandymas pristatyti, kai nieko nerado: „Delivery attempted“. „Yuntrack“ puslapio kode taip pat yra eigos juosta (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); čia `Pickup` reiškia paėmimą iš pardavėjo, o ne atsiėmimo punktą. Kai kurioms siuntoms yuntrack taip pat rodo `Estimated delivery time`.

## Kas pristato „YunExpress“ siuntas Jungtinėje Karalystėje ir JAV

„YunExpress“ lėktuvu išskraidina siuntas iš Kinijos, atlieka jų muitinės procedūras ir tada perduoda jas vietiniam vežėjui — tai [įprastas siuntų iš Kinijos maršrutas](guide:tracking-from-china). Eilutės po `Delivered to local carrier` kartais įvardija vežėją, pas kurį yra jūsų siunta.

**Jungtinė Karalystė ir Airija.** „YunExpress“ 2016 m. pradėjo specialią JK liniją, tačiau jos puslapiuose nenurodytas nė vienas pristatymo partneris JK ar Airijoje, taip pat joks biuras ar telefono linija ten esantiems gavėjams: dėl pristatymo klauskite sekime nurodyto vežėjo. Viena iš jos linijų pristato visoje JK, įskaitant jai priklausančias salas, bet ne į užjūrio salas, tokias kaip Džersis ir Gernsis. Jos puslapiuose JK pirkėjams nieko nesakoma apie PVM ar muitą; žr., [ką gali tekti mokėti](guide:customs).

**JAV.** Kinų kalba veikiančioje „YunExpress“ svetainėje pardavėjams siūloma paskutinės mylios paslauga „CIRRO-E-COMMERCE“, nenurodant, kurias siuntas ji gabena. 2020 m. „YunExpress“ taip pat paleido liniją „US Standard Postal Service“, bet nenurodo, kuris vietinis vežėjas pristato konkrečią JAV siuntą. Kai kuriose JAV istorijose matyti, kad pristato [GOFO](carrier:gofo): jų nuskaitymai persiunčiami iš „GOFO“ — juose įvardyto paskutinės mylios vežėjo — ir paties „GOFO“ sekimas tas siuntas atpažįsta pagal tą patį YT numerį.

„YunExpress“ gavėjams nieko nesako apie pristatymo bandymus, pranešimus, saugojimo terminus ar pristatymo perkėlimą; dėl jų tikrinkite sekime įvardytą vietinį vežėją.

Nedatuotame „YunExpress“ straipsnyje kinų kalba aprašomos atsiėmimo punktų linijos Europoje: „YunExpress“ parenka artimiausią punktą arba paštomatą 3 km spinduliu arba jį pasirenkate patys. Jame nurodomas vidutinis 6–10 kalendorinių dienų terminas nuo priėmimo iki punkto ir teigiama, kad sekime rodomas punkto adresas.

## „YunExpress“ sekimas nesinaujina, vėluoja arba siunta dingo

„YunExpress“ gavėjams nepateikia jokių veiksmų, pretenzijos formos ar termino užstrigusiai, vėluojančiai, dingusiai ar pažeistai siuntai. Jos klientas yra paskyros turėtojas, pasirašantis sutartį, todėl visas pretenzijas teikia pardavėjas arba parduotuvė: susisiekite su parduotuve ar prekyvietės platforma nurodydami užsakymo ir YT numerius. Esant ilgesniems tarpams tarp nuskaitymų žr., [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

Užstrigo ties `Customs inspection - Import`? „YunExpress“ tinklaraštyje pardavėjams rašoma, kad atrinkimas patikrai savaime nereiškia ilgo sulaikymo; viską lemia patikros lygis. Dokumentų patikra paprastai prideda nuo kelių darbo dienų iki maždaug savaitės; skenavimas ar fizinė patikra dažnai vieną–dvi savaites, kartais su sandėliavimo ar patikros mokesčiais; institucijų peržiūra — savaites iki daugiau nei mėnesio. Ką galite būti skolingi, rasite skiltyje [siunta sulaikyta muitinėje](guide:customs).

Pažymėta kaip pristatyta, bet jos nėra? Sekimo puslapis gali pasiūlyti pristatymo įrodymą; tada klauskite vietinio vežėjo ir parduotuvės bei žr., [ką dar patikrinti](guide:delivered-not-received). `Returned` reiškia, kad siunta grąžinama; „YunExpress“ neskelbia grąžinimo taisyklių gavėjams, todėl klauskite parduotuvės.

## „YunExpress“ kontaktai ir klientų aptarnavimas

2026 m. spalį „YunExpress“ nenurodė jokio telefono numerio, formos ar biuro gavėjams JK, Airijoje ar JAV. Tačiau ji nurodė:

- **El. paštą** info@yunexpress.com, pažymėtą kaip „Customer Service“ yunexpress.com poraštėje, nuo 8:00 iki 23:00 be laiko juostos. Nenurodoma, ar aptarnaujami gavėjai; pagrindiniame puslapyje siūloma „Human experts with rapid responses (EN/CN)“.
- **Telefoną** 400-8575-500 svetainėje yunexpress.cn — žemyninės Kinijos numeris; nenurodoma, ar veikia iš užsienio.
- **Regioninius kontaktus** tik Azijai ir Australijai.

„Yuntrack“ laukelis „Feedback“ skirtas pačiai svetainei. Pradėkite nuo parduotuvės, kuri turi sutartį, tada kreipkitės į sekime nurodytą vietinį vežėją. Jei JAV tai „GOFO“, jo klientų aptarnavimas yra JAV svetainėje gofo.com.

## „YunExpress“ siuntos sekimas su „Peek“

[Peek](/) atpažįsta YT ir 16 skaitmenų kaip „YunExpress“ ir priima yuntrack.com nuorodas. Kol siuntą laikote atidarytą arba jos pristatymo dieną su įjungtais pranešimais, ji tikrina iki kas 10 minučių (kas 5 minutes nuo 6:00 vietos laiku tą dieną, kai siunta nuskaitoma kaip išvežta pristatyti, kol atsako paties „YunExpress“ sekiklis); kitu atveju — kas valandą. Per sekimo tarnybas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių pristatymo dieną tomis pačiomis sąlygomis. Ji pažymi kiekvieną nuskaitymą žemėlapyje ir gali pranešti pasikeitus būsenai. Po dviejų dienų be naujienų (po 12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) „Peek“ tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Ji rodo būseną, istoriją, kiekvieno nuskaitymo vietą ir pristatymo laiką. Nuskaitymus Kinijoje ji skaito Kinijos laiku; skrydžio nusileidimą ir eilutes, besibaigiančias `- Import`, kai jos nenurodo miesto — „YunExpress“ nurodyto atvykimo oro uosto laiku; „J&T Express Australia“ nuskaitymus siuntai į Australiją — Sidnėjaus laiku, kad ir kurioje valstijoje būtų depas; o daugumą kitų — jų vietos laiku arba, jei vieta nenurodyta, pagal prieš tai ar po to esančius nuskaitymus. Kiekvieną laiką ji rodo jūsų įrenginio laiko juostoje.

Kai „YunExpress“ nurodo vietinį vežėją ir jo numerį, „Peek“ gali sekti siuntą iki to vežėjo, nors ne kiekvienai siuntai. „YunExpress“ siuntoms ji nerodo numatomos pristatymo datos ar atsiėmimo punkto, praleidžia užsakymų nuorodas ir negali už jus susisiekti su „YunExpress“ ar pateikti pretenzijos.

## Klausimai apie „YunExpress“ sekimą

### Kuris vežėjas naudoja YT ir YT2 sekimo numerius?

„YunExpress“, kai po `YT` eina 16 skaitmenų (iš viso 18 simbolių), įskaitant numerius, prasidedančius `YT2` arba `YT22`. Tiek „YunExpress“ svetainė, tiek yuntrack prašo numerio „starting with YT“. `YT` ir 13 skaitmenų priklauso [YTO Express](carrier:yto), kitam Kinijos vežėjui. Sekite „YunExpress“ numerį svetainėje yuntrack.com arba įklijuokite jį į laukelį viršuje; vietiniam vežėjui perėmus siuntą, sekime gali pasirodyti ir jo numeris.

### Kas yra yuntrack.com ir kokioje srityje veikia?

`yuntrack.com` yra paties „YunExpress“ „Track & Trace“ platforma. „YunExpress“ yra tarpvalstybinis siuntų logistikos ir gabenimo vežėjas, įkurtas Šendžene 2014 m. „YunExpress“ į ją veda nuoroda „Tracking“ iš yunexpress.com, o sekimo laukelis yunexpress.com svetainėje ten atidaro jūsų rezultatus. Ji veikia anglų kalba, priima iki 100 YT numerių vienai paieškai ir nereikalauja paskyros.

### Ar „YunExpress“ yra patikima?

Taip, tai tikra logistikos bendrovė: „Shenzhen Qianhai YunExpress Logistics Co., Ltd.“, įkurta Šendžene 2014 m. Pačios bendrovės duomenimis, 2017 m. ji tapo „Amazon“ rekomenduojama logistikos partnere, o 2025 m. balandį — oficialia „AliExpress“ partnere.

### Kur įsikūrusi „YunExpress“?

Longgango rajone, Šendžene, Kinijoje. Ji nenurodo biuro gavėjams JK, Airijoje ar JAV; 2024 m. privatumo politikoje duomenų valdytoju už žemyninės Kinijos ribų įvardijama „Hongkong YunExpress Logistics Limited“.

### Kiek laiko trunka „YunExpress“ pristatymas?

Pagal paties „YunExpress“ vertinimus pardavėjams, „Standard Express“ trunka 3–5 darbo dienas į JK, 5–8 į JAV, 8–10 į Kanadą ir 4–7 į Australiją. 2024 m. paleistas „Priority Express“, apimantis JK ir JAV, nurodo tas pačias 3–5 dienas į JK, išskyrus atokius pašto kodus, ir 5–8 į JAV. Kitos linijos produkto puslapis kinų kalba nurodo 5–8 darbo dienas į JK, 6–10 į Airiją ir 8–15 į JAV. Paprastai negalite žinoti, kurią liniją pasirinko pardavėjas, o muitinės patikros prideda laiko.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – „YunExpress“ sekimo svetainė, YT numeriai, tik anglų kalba, Feedback
- [YunExpress: Yuntrack page code](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – „starting with YT“, skyrikliai, skirtukai, Alert, eigos juosta, Additional Notes, pristatymo įrodymas, numatomas pristatymo laikas
- [YunExpress: Yuntrack results page code](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – skirtukai, Not Found, Last Mile Tracking, 100 numerių paieškai, paskyra nebūtina
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – bendrovė, adresas, el. paštas, darbo valandos, „starting with YT“, sekimo laukelis ir „Tracking“ nuoroda į yuntrack
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014 m., JK linija 2016 m., JAV pašto linija 2020 m., Priority Express 2024 m., Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – sutarties turėtojas kaip klientas, Honkongo bendrovė
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – prekyvietės
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standartiniai terminai
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – JK ir JAV linijos, terminai, atokūs pašto kodai
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – kitos linijos terminai, JK aprėptis be Džersio ir Gernsio
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – atsiėmimo punktų linijos
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – „AliExpress“ partneris
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – muitinės patikros
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – smulkios siuntos, Kinijos numeris, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regioniniai kontaktai
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ką skaito ir rodo „Peek“, „GOFO“ nuskaitymai „YunExpress“ istorijose, nuskaitymų laikrodžiai
:::
