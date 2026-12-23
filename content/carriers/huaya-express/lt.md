---
title: Huaya Express sekimas: HYYT numeriai ir kur jie sustoja
description: Sekite Huaya Express (华亚运通) siuntą iš Guangdžou: HYYT…GZ formatas, nuskaitymų reikšmės, kodėl atnaujinimai sustoja perdavus vietiniam vežėjui ir kontaktai.
slug: huaya-express-siuntos-sekimas
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) yra krovinių ekspeditorius iš Guangdžou, siunčiantis internetinius užsakymus iš Kinijos į užsienį. Huaya neskelbia jokio numerių formato; važtaraščiai, kuriuos Peek atpažįsta, yra `HYYT`, dvylika skaitmenų ir `GZ`: įklijuokite savąjį į aukščiau esantį laukelį arba spustelėkite nuorodą 物流跟踪 (logistikos sekimas) viršutiniame hyytgz.com meniu. Huaya sekimas baigiasi ties `It has been handed over to the service provider.` arba po kelių vietinio vežėjo nuskaitymų (JAV kartais iki pat `Delivered`), ir niekada neįvardija to vežėjo ar jo numerio, išskyrus liniją per DHL Vokietijoje ir liniją į Meksiką, kur kopijuoja DHL ir J&T Express nuskaitymus, bei Švedijos liniją, kuri mini Early Bird.

## Huaya Express sekimo numeris: kaip jis atrodo

Huaya neskelbia numerių formato. Peek žinoma struktūra yra HYYT, dvylika skaitmenų ir GZ. Pavyzdiniai numeriai, visi išgalvoti:

| Numeris | Kas tai |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, dvylika skaitmenų, GZ: Huaya Express važtaraščio forma. |
| `HYYT00000000017GZ` | Vienuolika skaitmenų: vienas pradingo kopijuojant. Nukopijuokite jį iš naujo iš pardavėjo žinutės. |
| `RR482910576CN` | Pašto sekimo numeris, besibaigiantis CN: jį seka [China Post](carrier:china-post), ne Huaya. |

Peek nuskaito numerį su tarpais ar be jų, didžiosiomis ar mažosiomis raidėmis.

**Kaip gauti numerį.** Huaya dirba parduotuvėms: jos pradžios puslapyje minimos Shopify parduotuvės, Vova, DHgate (敦煌) ir Facebook pardavėjai. Taigi numerį suteikia parduotuvė, iš kurios užsakėte; jei jo dar negavote, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number). Huaya sekiklis taip pat priima parduotuvės užsakymo numerį, įvestą tiksliai taip, kaip jį parašė parduotuvė, kartu su brūkšniais.

**Sekimo nuoroda su IP adresu.** Huaya sekiklis yra ne svetainėje hyytgz.com, o skaitiniame adrese per įprastą HTTP. Nuorodą į jį su `trackIndex.htm`, `documentCode=` ir savo numeriu įklijuokite tiesiai į Peek. Nuoroda 物流跟踪 svetainės apačioje vietoj to atidaro sekimo tarnybą 17TRACK.

## Huaya Express sekimo būsenų paaiškinimas

Huaya sekiklis turi kinišką ir anglišką versijas. Nuskaitymų eilutės, kurias Peek žino iš jo, yra anglų kalba, išskyrus priėmimą sandėlyje ir kai kurias vėlesnes eilutes apie oro uostą, skrydį, muitinę ir perdavimą, kurios gali būti kinų kalba, bei vieną eilutę iš Švedijos – švedų kalba. Tvarka, kuria siunta jas gauna:

| Huaya nurodo | Ką tai reiškia jums |
| --- | --- |
| `Shipping Label Created` | Vežėjo, kuris pristatys jūsų šalyje, etiketė egzistuoja: tik užsakymo duomenys, Huaya siuntos dar neturi. |
| `Shipment not yet received or processed` | Taip pat pristatančio vežėjo eilutė, perduota dar prieš siuntai pasiekiant Huaya surinkimo punktą: tas vežėjas turi tik užsakymo duomenis, ir Huaya siuntos dar taip pat neturi. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya turi siuntą savo Guangdžou sandėlyje: pirmasis nuskaitymas jos rankose. Kiniška eilutė sako, kad ji atvyko į priėmimo punktą. |
| `Package departed from the warehouse` | Ji išvyko iš to sandėlio. |
| `Customs export clearance completed` | Žemyninė Kinija ją išleido eksportui. Jūsų šalies importo patikra bus vėliau. |
| `Package handed over to airline` | Perduota oro linijoms tarptautiniam skrydžiui. |
| `Shipment Announced` | Huaya pranešė vežėjui, kuris pristatys jūsų šalyje. Tas vežėjas jos dar negavo. |
| `Package in transit to destination country` | Keliauja į jūsų šalį. |
| `Package arrived at destination country` | Pasiekė jūsų šalį. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Jūsų šalies muitinė ją praleido; vietinis vežėjas dar turi ją paimti. |
| `It has been handed over to the service provider.` | Vietinis vežėjas ją paėmė. Huaya neįvardija nei to vežėjo, nei jo numerio, o eilutės, kurias Peek žino po šios, yra JAV vežėjo nuskaitymai: `Arrived at Origin Hub` jo pirmajame centre prie Čikagos O'Hare oro uosto, tada `Departed Origin Hub`, `Arrived at Destination Hub` (arčiausiai jūsų esantis jo centras), `Departed Destination Hub`, `Arrived At Warehouse`, jo sandėlis prieš pristatymo maršrutą, `Out for Delivery`, pats maršrutas („Out for delivery“ Peek programoje), ir `Delivered` jūsų mieste („Delivered“ Peek programoje). |
| `Din leverans ?r bokad med Early Bird.` | Švediškai „Jūsų pristatymas užsakytas per Early Bird“: Švedijoje siuntą pristatys [Early Bird](carrier:early-bird). Huaya sekiklis žodžio `är` raidę `ä` rašo kaip `?`. |

Huaya laikai pateikiami be laiko juostos: tai Pekino laikas, išskyrus jos kopijuojamus DHL nuskaitymus ir JAV vežėjo nuskaitymus JAV mieste, kurie išlaiko nuskaitymo vietos laiką, bei linijoje į Meksiką kopijuojamus J&T Express nuskaitymus, kurie yra Meksiko laiku. Jei sekiklis neturi jokių duomenų apie numerį, jo stulpelis 参考号 (nuorodos numeris) pakartoja numerį, o likusi eilutės dalis lieka tuščia.

## Kas pristato Huaya Express siuntas

Huaya sekimo įraše nenurodoma jokia pristatymo įmonė ir joks antras numeris, išskyrus DHL – jos kopijuojamuose DHL nuskaitymuose linijoje per Vokietiją, J&T Express – jos kopijuojamuose nuskaitymuose linijoje į Meksiką ir Early Bird – švediškoje eilutėje. Jos svetainė to taip pat nepaaiškina: puslapiai pardavėjams prieštarauja vienas kitam. Jungtinės Karalystės linijos puslapis baigiasi USPS, o Australijos linijos puslapyje siunta skraidinama į JAV perdavimui USPS. Jūsų siuntą pristatantis vežėjas yra tas, kurį įvardija pardavėjas, tad paklauskite pardavėjo apie tą vežėją ir jo sekimo numerį. Importo mokesčiai aptarti puslapyje [muitinėje sulaikytos siuntos](guide:customs).

## Huaya Express siunta neatvyksta arba sekimas užstrigo

**Paskutinė eilutė `It has been handed over to the service provider.`** Huaya sekiklis po jos gali nieko daugiau nepridėti: iki šiol matytos vėlesnės eilutės yra JAV vežėjo nuskaitymai nuo `Arrived at Origin Hub` iki `Delivered`. Dabar siunta keliauja su paties vietinio vežėjo numeriu: paklauskite pardavėjo vežėjo pavadinimo ir to numerio ir sekite ją ten. Daugiau informacijos rasite straipsnyje [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Laukimas po importo muitinės eilutės.** Muitinės procedūros baigtos ir siunta laukia, kol ją paims vietinis vežėjas. Jei praeina kelios dienos be perdavimo eilutės, praneškite pardavėjui. Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Nėra rezultatų.** Peek priima Huaya atsakymą nežinomam numeriui (aukščiau) taip, tarsi Huaya būtų įtraukusi siuntą dar be nuskaitymo: Peek tikrina toliau ir rodo „Waiting for Huaya Express“, neprašydama patikrinti numerio. Todėl patys sutikrinkite įvestą kodą su pardavėjo žinute: HYYT, dvylika skaitmenų, GZ. Jei jis teisingas, o Huaya vis tiek nieko neturi, paprašykite pardavėjo patvirtinti, kad siunta užsakyta per Huaya.

**Vėluoja, dingo arba grąžinta.** Huaya pretenzijų sąlygos parašytos jos paslaugas užsakančioms parduotuvėms, o ne jums. Paprašykite pardavėjo naujos siuntos arba pinigų grąžinimo, o jei pardavėjas nustoja atsakinėti, pradėkite ginčą prekyvietėje, kurioje pirkote. Žr. [dingusios siuntos](guide:lost-parcel), [grąžinta siuntėjui](guide:returned-to-sender) ir [pristatyta, bet negauta](guide:delivered-not-received).

## Huaya Express kontaktinis numeris ir klientų aptarnavimas

Ką nurodo hyytgz.com – viskas kinų kalba:

- **Telefonas**: 18039073131, kurį svetainė vadina įmonės aptarnavimo linija (公司服务热线), 19927659392, o kontaktų puslapyje – 15659593733 (taip pat „WeChat“). Tai kiniški mobiliojo telefono numeriai: skambindami iš už žemyninės Kinijos ribų pridėkite +86. Darbo laikas ir kalbos nenurodyti.
- **El. paštas**: 2065332407@qq.com, QQ Mail adresas, pažymėtas kaip įmonės el. paštas (公司邮箱).
- **Forma**: puslapis 投诉建议 (skundai ir pasiūlymai) prašo jūsų vardo, mobiliojo numerio, el. pašto adreso ir žinutės.
- **Vieta**: Guangdžou Baiyun rajonas (广州市白云区), kaip nurodyta jos puslapių apačioje.

Puslapiai 关于我们 (apie mus) ir 服务网点 (padaliniai) neturi nieko, išskyrus pavadinimą, ir nė vienas puslapis nėra skirtas gavėjams. Dėl visko, kas susiję su užsakymu, pradėkite nuo parduotuvės.

## Sekite Huaya Express siuntą su Peek

Įklijuokite HYYT…GZ numerį arba nuorodą į Huaya sekiklį su juo po `documentCode=`, ir [Peek](/) iš karto priskirs jį Huaya Express: Peek kataloge ši struktūra priklauso vien tik Huaya. Parduotuvės užsakymo numeris neturi ypatingos išvaizdos, bet Peek seka daugiau nei 5 500 vežėjų: įveskite užsakymo numerį, tada pasirinkite Huaya Express per „Change“ (jį taip pat galima rasti pagal 华亚运通 arba GZHY). Jau pridėtai siuntai naudokite „Change carrier“. Tuomet Peek parodo ir numerį, kuriuo Huaya seka užsakymą. Tačiau Peek praleidžia brūkšnius, todėl užsakymo numerį su brūkšniais tikrinkite pačiame Huaya sekiklyje.

Peek gauna atnaujinimus iš paties Huaya sekiklio: kiekvieną eilutę pačios Huaya žodžiais su vieta, kai ji nurodyta, bei paskirties šalį. Etiketės eilutė ir `Shipment not yet received or processed` rodomos kaip „Label created“, sandėlio nuskaitymas kaip „Received by carrier“, vėlesnės aukščiau nurodytos eilutės kaip „In transit“, o JAV vežėjo `Out for Delivery` ir `Delivered` kaip „Out for delivery“ ir „Delivered“. Laikai konvertuojami iš Pekino laiko į jūsų įrenginio laiko juostą (kopijuoti DHL nuskaitymai ir JAV vežėjo nuskaitymai JAV mieste – iš nuskaitymo vietos laiko, kopijuoti J&T Express nuskaitymai – iš Meksiko laiko); peektracker.com svetainėje ir iPhone bei Android programėlėse istorija baigiasi tekstu „Times are in your time zone:“ ir jos pavadinimu. Jei Huaya sekiklis rodo eilutę, kurios laikas Pekine dar neatėjo, Peek iki tol jos neįtraukia į nuskaitymus. Peek taip pat sulaiko eilutę, kuri pagal įrašą buvo įrašyta daugiau nei dvylika valandų prieš joje nurodytą laiką arba daugiau nei šešias valandas prieš jį tą pačią sekundę su tokia eilute: tai prognozė, o ne nuskaitymas. Tada istorija prasideda žinute „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“, kol siunta bus pristatyta arba grąžinta, o „Show them“ išvardija šias eilutes pilkai, kiekvieną su „Predicted for“ ir jos diena, kol ta diena dar neatėjo, o jai praėjus su „Written in advance for“; jos niekada nelaikomos nuskaitymu, nekeičia būsenos ir nesiunčia pranešimo. Jei viena iš jų yra pristatymas, kurio laikas jau atėjo, o joks nuskaitymas nerodo, kad siunta pristatyta ar grąžinta, Peek po būsena prideda: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.“ Huaya nenurodo pristatymo datos, todėl Peek jokios nerodo.

Huaya įrašas nesuteikia Peek jokios pristatančios įmonės ar numerio, kurį būtų galima sekti, todėl Peek lieka prie Huaya sekiklio, kurio istorija baigiasi ties perdavimo eilute arba su JAV vežėjo nuskaitymais po jos, kartais iki pat pristatymo; tik linijoje per DHL Vokietijoje arba linijoje į Meksiką ji tęsiasi toliau su DHL arba J&T Express nuskaitymais, kuriuos kopijuoja Huaya. Norėdami sekti likusią dalį, pridėkite iš pardavėjo gautą vietinio vežėjo numerį kaip antrą siuntą.

Peek abi muitinės eilutes priskiria tranzitui, nes jos praneša apie išmuitinimą, o ne sulaikymą, tačiau kinišką `航班落地，清关中` (nusileido, vyksta muitinis įforminimas) – prie „At customs“. Taigi iš pačios Huaya eilučių „Important steps“ (pristatymas, paėmimas, muitinė, nepavykę bandymai ir grąžinimai) praneša tik apie tą vieną, o „Delivery only“ tyli. Kopijuoti DHL ir J&T Express nuskaitymai bei JAV vežėjo nuskaitymai įspėja kaip bet kurio kito vežėjo: apie pristatymo maršrutą ir pristatymą taip pat ir pasirinkus „Delivery only“.

## Klausimai apie Huaya Express sekimą

### Kas yra Huaya Express (华亚运通)?

Tai 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding) – ekspeditorius iš Guangdžou, siunčiantis Shopify parduotuvių, Vova, DHgate ir Facebook pardavėjų siuntas. Jo svetainėje rašoma, kad jis daugiausia naudoja China Post, savas linijas su įskaičiuotais muitais į JAV ir Europą, linijas jautrioms prekėms ir keturias didžiąsias greitųjų siuntų įmones.

### Kaip atrodo Huaya Express sekimo numeris?

Huaya neskelbia numerių formato; Peek žinomi važtaraščiai turi 18 simbolių: `HYYT`, dvylika skaitmenų ir `GZ`. Įklijuokite jį į aukščiau esantį laukelį Peek programoje (kuri iš karto atpažįsta Huaya Express) arba atidarykite Huaya sekiklį per viršutinio meniu nuorodą 物流跟踪 svetainėje hyytgz.com.

### Kodėl mano Huaya sekimas sustojo ties „It has been handed over to the service provider.“?

Huaya atkarpa baigiasi, kai vietinis vežėjas jūsų šalyje paima siuntą po importo muitinės. Huaya neįvardija nei to vežėjo, nei jo numerio, net tada, kai perduoda JAV vežėjo nuskaitymus (kartais iki pat `Delivered`); tik linija per DHL Vokietijoje ir linija į Meksiką, kurių DHL ir J&T Express nuskaitymus ji kopijuoja, bei švediška linija, mininti Early Bird, nurodo, kas pristato. Paklauskite pardavėjo vežėjo ir jo numerio.

### Su kuo susisiekti dėl dingusios ar vėluojančios Huaya Express siuntos?

Susisiekite su parduotuve ar prekyviete, kurioje pirkote: Huaya pretenzijų sąlygos parašytos siuntėjams, o hyytgz.com nurodo tik kiniškus mobiliojo telefono numerius (`18039073131`, `19927659392`, `15659593733`), QQ Mail adresą (`2065332407@qq.com`) ir skundų formą – visa tai kinų kalba, be jokio puslapio gavėjams.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (pradžios puslapis)](http://hyytgz.com/) – įmonės pavadinimas ir logotipas, aptarnaujamos parduotuvės, pagrindinės paslaugos, 物流跟踪 nuorodos (sekiklis kinų ir anglų kalbomis, 17TRACK), aptarnavimo linija, įmonės el. paštas, Baiyun adresas
- [Huaya Express: 欧洲双清包税小包 (Europos ir JK linijos)](http://hyytgz.com/ywfw.php?id=21) – JK linijos su JAV tekstu, besibaigiančios USPS; pretenzijų sąlygos siuntėjams
- [Huaya Express: 澳大利亚专线小包 (Australijos linija)](http://hyytgz.com/ywfw.php?id=27) – Australijos linija, skraidinama į JAV perdavimui USPS; pretenzijų sąlygos siuntėjams
- [Huaya Express: 投诉建议 (skundai ir pasiūlymai)](http://hyytgz.com/message.php) – formos laukai
- [Huaya Express: 关于我们 (apie mus)](http://hyytgz.com/about.php) – jokio turinio
- [Huaya Express: 服务网点 (padaliniai)](http://hyytgz.com/outlets.php) – jokio turinio
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – angliškas įmonės pavadinimas, sekiklio adresas ir nuorodos, HYYT forma, nuskaitymų tekstai ir reikšmės (JAV vežėjo iki `Delivered`, pristatančio vežėjo eilutė prieš surinkimo punktą), Pekino laikrodis (vietinis laikrodis kopijuotiems DHL nuskaitymams ir JAV vežėjo nuskaitymams JAV mieste, Meksiko laikas kopijuotiems J&T Express nuskaitymams), eilutės su data po patikros, nežinomo numerio atsakymas, paieška pagal užsakymo numerį, pristatantis vežėjas neįvardytas, ką rodo Peek
:::
