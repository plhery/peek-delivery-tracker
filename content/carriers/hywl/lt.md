---
title: HYWL sekimas: Huiyi Logistics TRK numeriai ir skenavimai
description: Sekite HYWL (Huiyi Logistics, 汇一物流) siuntą iš Kinijos: kaip atrodo TRK numeriai, ką reiškia anglų ir kinų kalbų skenavimai bei į ką kreiptis.
slug: hywl-siuntos-sekimas
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) – tai 深圳市汇一物流有限公司, logistikos bendrovė Šendžene, Kinijoje, siunčianti siuntas į užsienį internetiniams pardavėjams. Jei parduotuvė išsiuntė Jūsų užsakymą per HYWL, Jūsų numeris susideda iš TRK ir dar dvylikos simbolių arba iš keturių raidžių, dviejų skaitmenų, D, keturių skaitmenų ir keturių raidžių: įklijuokite jį į laukelį viršuje. Pati HYWL sekimo sistema veikia jos svetainėje kinų kalba, o jos žingsniai pateikiami anglų, kinų arba abiem kalbomis. HYWL nenurodo bendrovės, kuri pristato siuntą Jūsų šalyje.

## HYWL sekimo numeris: kaip jis atrodo

HYWL numeriai būna dviejų formatų, abu – po 15 simbolių. Pavyzdžiai su sugalvotais simboliais:

| Numeris | Kas tai |
| --- | --- |
| `TRK000000000000` | TRK ir dvylika simbolių – kiekvienas yra skaitmuo arba raidė nuo A iki F: formatas, kurį HYWL svetainė pateikia kaip pavyzdį. |
| `AAAA00D0000AAAA` | Keturios raidės, du skaitmenys, D, keturi skaitmenys ir keturios raidės: kitas HYWL formatas. |
| `TRK00000000000` | Tik vienuolika simbolių po TRK: tai ne HYWL formatas. Patikrinkite, ar netrūksta simbolio. |

Joks kitas vežėjas Peek kataloge nenaudoja nė vieno iš šių formatų, tačiau abu yra tik silpni atitikmenys, todėl Peek pasitikrina HYWL sekimo sistemoje prieš priskirdamas numerį HYWL (plačiau žemiau). Tarpai, brūkšniai ir mažosios raidės Peek programėlėje neturi reikšmės. Pati HYWL sekimo sistema nuskaito numerį tiksliai taip, kaip jis įvestas, todėl ten rašykite didžiosiomis raidėmis.

**Kur jį rasti.** Pardavėjas užregistruoja siuntą per HYWL ir perduoda numerį Jums – išsiuntimo el. laiške arba Jūsų užsakymo puslapyje. Jei negalite jo rasti, žr. [kaip rasti siuntos sekimo numerį](guide:find-tracking-number).

**Sekimo nuoroda.** Nuoroda į HYWL sekimo sistemą, besibaigianti `?number=` arba `?trackingNumber=` ir numeriu, atidaro būtent tą vieną siuntą. Įklijuokite visą nuorodą į Peek: jis nuskaito numerį ir iš karto priskiria siuntą Huiyi Logistics.

## HYWL sekimo būsenų paaiškinimas

HYWL įrašas kiekvienam žingsniui priskiria būseną ir formuluotę. Jos sekimo sistema viršuje rodo siuntos būseną, o žemiau – kiekvieno žingsnio laiką, formuluotę ir vietą, pradedant nuo seniausio. Būsenos:

| HYWL būsena | Ką tai reiškia Jums | Peek rodo |
| --- | --- | --- |
| `Picked Up` | Siunta yra pas HYWL. | „Received by carrier“ |
| `In Transit` | Viskas nuo išvykimo iš HYWL surinkimo punkto Kinijoje iki kelionės Jūsų šalies viduje. | „In transit“ |
| `Customs` | Muitinės žingsnis. Tie, kurie yra Peek kode, reiškia, kad Kinijos eksporto muitinės procedūros baigtos. | „In transit“ tiems, „At customs“ bet kuriam kitam |
| `Out for Delivery` | Perduota pristatymui. | „Out for delivery“ |
| `Delivered` | Pristatyta. | „Delivered“ |

Formuluotės pasako daugiau. Eilės tvarka, kuria siunta jas gauna:

| HYWL rašo | Ką tai reiškia Jums | Peek rodo |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) priėmė siuntą. Tai pirmasis žingsnis su miesto pavadinimu ir skyriaus kodu. | „Received by carrier“ |
| `Departed Pickup Point`, `离开收寄点` | Siunta išvyko iš punkto, kuriame HYWL ją priėmė. | „In transit“ |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Rūšiavimo centre Kinijoje, vėliau – išvykimas iš jo. | „In transit“ |
| `邮件到达处理中心`, `邮件离开处理中心` | Atvyko į rūšiavimo centrą, vėliau iš jo išvyko. | „In transit“ |
| `Received by Carrier`, `承运商接收` | Vežėjas HYWL maršrute perėmė siuntą iš HYWL. Tai nėra nauja siunta. | „In transit“ |
| `Departure from`, `启运` | Išvyko iš skliaustuose nurodytos vietos. | „In transit“ |
| `In Transit`, `快件在该国内转运中, 干线中转` | Pakeliui. Kiniškas įrašas reiškia, kad siunta juda Kinijos viduje, pagrindiniu maršrutu. | „In transit“ |
| `Customs Clearance Completed`, `出口清关完成` | Kinijos eksporto muitinės procedūros baigtos. Tai dar ne Jūsų šalies muitinė. | „In transit“ |
| `Departure from International Hub`, `Arrival at Transit Hub` | Išvyko iš tarptautinio skirstymo mazgo, vėliau pasiekė tranzitinį mazgą pakeliui. | „In transit“ |
| `Arrival at` | Atvyko į paskirties šalį, nurodytą jos kodu skliaustuose. | „In transit“ |
| `邮件在该国内转运中` | Juda paskirties šalies viduje. | „In transit“ |
| `Arrival at Processing Center`, `Departure from Processing Center` | Rūšiavimo centre Jūsų šalyje, vėliau – išvykimas iš jo, skliaustuose nurodant Jūsų miestą. | „In transit“ |
| `Dispatching`, `出门投递` | Perduota pristatymui. | „Out for delivery“ |
| `Delivered`, `已妥投` | Pristatyta. | „Delivered“ |

**Vietos.** HYWL žingsniuose Jūsų šalyje nurodomas Jūsų miestas ir pašto kodas, o pirmajame žingsnyje – miestas ir skyriaus kodas. Kaip kiekvieno žingsnio vietą Peek nurodo tik miestą, tačiau žingsnio formuluotėje lieka pašto kodas ir bet koks vardas po „signed by“ arba 签收人, kaip juos rašo HYWL. Bendrinamoje nuorodoje pristatymas rodomas kaip „Delivered“, o kiti žingsniai, kuriuose nurodytas Jūsų miestas ir pašto kodas, nerodomi.

**Žingsniai dviem kalbomis.** Kai HYWL įrašo žingsnį anglų, o paskui kinų kalba su ta pačia vieta (pavyzdžiui, `Dispatching`, o paskui `出门投递`), Peek palieka tik anglišką dalį su vieta laužtiniuose skliaustuose.

**Laikai.** HYWL sekimo sistema rodo kiekvieną laiką be laiko juostos. Žingsniai, kurių vieta parašyta kiniškai arba yra Šendžene, Guangdžou, Dongguane, Huidžou ar Honkonge, nurodomi Pekino laiku: žiemą 20:00 ten atitinka 12:00 Londone ir 7:00 Niujorke.

**Žingsniai su ateities data.** HYWL sekimo puslapyje teigiama, kad jos darbuotojai kuria užsakymus ir prižiūri jų sekimą vidinėje sistemoje. Įraše gali būti žingsnių, datuotų vėliau nei akimirka, kai žiūrite, ir HYWL sekimo sistema vis tiek juos rodo po būsena, kuri taip pat gali skubėti į priekį. Peek sulaiko kiekvieną tokį žingsnį iš HYWL sekimo sistemos, kol jo laikas dar neatėjo: žingsniams Kinijoje – pagal Pekino laiką, visiems kitiems – skaitant jų laiką kaip UTC. Peek vadovaujasi žingsniais, kuriuos pasilieka, o ne HYWL rodoma būsena. Žingsnis su ateities data dar neįvyko, net jei tai `Delivered`.

## Kas pristato HYWL siuntas

HYWL svetainėje rašoma, kad bendrovė siūlo maršrutus su pristatymu į užsienį, tačiau nenurodoma jokia juos pristatanti įmonė, o HYWL sekimo sistema nepateikia nei vežėjo, nei jo numerio siuntai. Peek kodas taip pat nenurodo nė vieno – jokiai šaliai. Todėl Peek nežino, kas pristato HYWL siuntas JAV, Jungtinėje Karalystėje, Airijoje, Kanadoje ar Australijoje, ir negali perduoti siuntos sekimo toms bendrovėms.

Patys HYWL žingsniai tęsiasi iki pat pristatymo: `Dispatching`, tada `Delivered`. Peek nerado jokių HYWL pristatymo terminų nei taisyklių dėl pristatymo bandymų, pranešimo lapelių, atsiėmimo punktų ar siuntos saugojimo trukmės: tai nustato pristatanti bendrovė. Jei pristatymas nepavyksta, paklauskite pardavėjo, kuri įmonė pristato Jūsų užsakymą ir koks jos sekimo numeris, tada žr. [praleistas pristatymas](guide:missed-delivery).

## HYWL siunta neatvyksta arba sekimas sustojo

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。“** HYWL sekimo sistema rodo šį pranešimą, kai neranda numerio arba negali atsakyti: „šiuo metu nepavyksta gauti sekimo duomenų, patikrinkite, ar numeris teisingas, arba pabandykite vėliau“. Patikrinkite numerį po vieną simbolį, didžiosiomis raidėmis. Jei po kelių dienų niekas neatsiranda, paklauskite pardavėjo, ar siunta tikrai išsiųsta.

**„已查到单号，暂无更多轨迹节点。“** „Numeris rastas, daugiau sekimo žingsnių kol kas nėra“: užsakymas egzistuoja, bet HYWL dar neįrašė jokių žingsnių. Paklauskite pardavėjo, kada siunta buvo perduota.

**HYWL sekimo sistema rodo daugiau nei Peek.** Peek sulaiko HYWL sekimo sistemos žingsnius, kurių data vėlesnė nei tikrinimo akimirka, todėl HYWL puslapyje gali matytis žingsniai, kurių Peek nerodo. Patikrinkite jų laikus: žingsnis su ateities data dar neįvyko. Vadovaukitės parduotuvės pateiktu numatomu pristatymo terminu ir kreipkitės į pardavėją, kai jis praeis. Daugiau rasite vadovuose [kodėl sekimas nebeatsinaujina](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Nieko po `Arrival at`.** Siunta pasiekė Jūsų šalį. Airijoje ir likusioje ES dalyje už internetinį užsakymą iš už ES ribų mokamas 3 € muitas už kiekvieną prekių rūšį, kai jo vertė neviršija 150 € (nuo 2026 m. liepos 1 d.), o nuo 2026 m. lapkričio 1 d. – ir 2 € ES tvarkymo mokestis už kiekvieną prekių rūšį nepriklausomai nuo vertės. HYWL nenurodo, kas juos sumoka. Jei Jūsų prašo sumokėti importo mokesčius, žr. [muitinėje sulaikytos siuntos](guide:customs). Jei siunta kelias dienas nejuda, paklauskite pardavėjo, kuri bendrovė ją pristato ir kokiu numeriu.

**`Delivered`, bet niekas neatvyko.** Pirmiausia patikrinkite žingsnio laiką: jei jis dar ateityje, žingsnis dar neįvyko. Jei laikas jau praėjo, praneškite pardavėjui ir paklauskite, kuri bendrovė pristatė siuntą. Žr. [pažymėta kaip pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba grąžinta siunta.** Siuntą per HYWL užsakė pardavėjas, todėl būtent pardavėjo arba prekyvietės reikia prašyti grąžinti pinigus arba išsiųsti naują siuntą. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## HYWL kontaktinis numeris ir klientų aptarnavimas

2026 m. spalio 30 d. duomenimis, HYWL svetainė yra kinų kalba ir skirta pardavėjams, užsakantiems siuntimus. Joje nurodytas adresas Jantiano rajone Šendžene, o telefono numerio ir el. pašto vietose įrašyta 待补充 („bus pridėta“).

Siuntą per HYWL užsakė pardavėjas, todėl dėl savo užsakymo kreipkitės į jį, o jei pardavėjas neatsako – į prekyvietę.

## Sekite HYWL siuntą su Peek

[Peek](/) negali būti tikras dėl HYWL numerio vien pagal jo formą. Vis tiek įklijuokite jį: Peek palaiko daugiau nei 4 500 vežėjų. Kol pridedate numerį, Peek pasitikrina HYWL sekimo sistemoje („Checking tracking services…“) ir parodo „Huiyi Logistics has this parcel.“, kai sistema atpažįsta numerį. Priešingu atveju paspauskite „Change“ ir pasirinkite Huiyi Logistics skiltyje „Fits this number“ (įvedus HYWL arba 汇一物流 taip pat jį rasite) arba jau pridėtoje siuntoje naudokite „Change carrier“.

Jei pridedate TRK numerį nepasirinkę vežėjo, o HYWL jo dar nerodo, Peek parodo „Probably Huiyi Logistics“ ir „Waiting for Huiyi Logistics’s first scan“ bei toliau tikrina. Po savaitės jis paprašo patikrinti numerį arba pasirinkti kitą vežėją.

Peek rodo būseną, kiekvieną žingsnį su jo vieta ir paskirties šalį, kai HYWL įrašas ją pateikia. Žingsnius Kinijoje jis skaito Pekino laiku, kitų laikrodį nustato pagal jų vietą arba maršruto etapą ir visus laikus rodo Jūsų įrenginio laiko juostoje, pradedant nuo naujausio; svetainėje peektracker.com bei iPhone ir Android programėlėse istorija baigiasi eilute „Times are in your time zone:“ ir jos pavadinimu. Jis praleidžia išsiuntimo šalį. Kol siunta pakeliui, maršrutas Jūsų žemėlapyje gali baigtis Jūsų mieste; bendrinamose nuorodose jis nerodomas. HYWL nepateikia numatomos pristatymo datos, svorio, pristatančios bendrovės ar jos numerio, siuntėjo ar gavėjo vardo bei pristatymo patvirtinimo, todėl Peek nė vieno iš jų nerodo.

Kai HYWL sekimo sistema nepasiekiama, Peek vietoj jos tikrina sekimo tarnybose ir rodo jų turimą istoriją jų pačių žodžiais. Jų kopijose gali būti žingsnių su ateities data, tačiau žingsnis, datuotas daugiau nei valanda vėliau už Peek patikrinimą, niekada netampa siuntos būsena. Todėl patikrinkite kiekvieno žingsnio laiką.

Peek lieka prie HYWL sekimo sistemos: jei pardavėjas duoda Jums pristatančios bendrovės numerį, pridėkite jį kaip atskirą siuntą. Kol siuntą laikote atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių. Gavus `Dispatching` arba `出门投递`, siunta rodo „Out for delivery“, ir tomis pačiomis sąlygomis Peek tikrina iki kas 2 minutes, bet tik kol atsako pati HYWL sekimo sistema, tą žingsnio dieną ir nuo 6:00 vietos laiku; kol atsako sekimo tarnybos – kas valandą, po ramios dienos kas 3 valandas ir iki kas 15 minučių tą dieną, tik kol siuntą laikote atidarytą arba įjungti pranešimai. Kitais atvejais ir po dviejų dienų be naujienų (po 12 valandų, kol siunta vis dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie kiekvieną skenavimą, tik svarbius žingsnius arba tik apie pristatymą: „Important steps“ apima `Dispatching` ir `Delivered`, bet ne HYWL eksporto muitinę ar rūšiavimą. Peek negali už Jus susisiekti su HYWL ar pardavėju.

## Klausimai apie HYWL sekimą

### Kas yra HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics) – logistikos bendrovė Šendžene, Kinijoje. Ji nurodo, kad buvo įkurta 2013 m. ir siunčia siuntas į užsienį tarptautiniams internetiniams pardavėjams bei prekybos įmonėms. Jos numeriai prasideda TRK arba turi raidę D tarp skaitmenų.

### Kur galiu sekti HYWL siuntą?

Laukelyje viršuje arba HYWL sekimo sistemoje adresu szhywl.it.com kinų kalba: įveskite numerį didžiosiomis raidėmis ir paspauskite 官网查询. Kitas jos mygtukas, 17TRACK 查询, atidaro tą patį numerį sekimo tarnyboje 17TRACK.

### Ką HYWL sekime reiškia 出门投递 ir 已妥投?

出门投递 reiškia perduota pristatymui – HYWL angliškoje formuluotėje `Dispatching`. 已妥投 reiškia pristatyta: `Delivered`. Patikrinkite žingsnio laiką: HYWL sekimo sistema rodo ir žingsnius su ateities data, o jie dar neįvyko.

### Kas pristato HYWL siuntas mano šalyje?

HYWL to nenurodo, o jos sekimo sistema nepateikia nei pristatančios įmonės, nei jos numerio; Peek kodas taip pat nenurodo nė vienos. Paklauskite pardavėjo, kuri įmonė pristato Jūsų užsakymą.

### Į ką kreiptis dėl dingusios HYWL siuntos?

Į pardavėją, iš kurio užsakėte: būtent jis užregistravo siuntą per HYWL. HYWL svetainėje nėra jokio telefono numerio ar el. pašto – tik 待补充 („bus pridėta“).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (pagrindinis puslapis)](https://www.szhywl.it.com/) – įmonės pavadinimas, Šendženas, 2013 m., klientai ir paslaugos, pristatymas į užsienį, du sekimo sistemos mygtukai, adresas Jantiane, telefonas ir el. paštas „bus pridėta“
- [Huiyi Logistics: 物流轨迹查询 (sekimas)](https://www.szhywl.it.com/track.html) – vieša sekimo sistema, užsakymai ir sekimas tvarkomi vidinėje sistemoje, jos pranešimai, laikai spausdinami taip, kaip išsaugoti, vieną siuntą atidaranti nuoroda
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas už kiekvieną prekių rūšį iki 150 € nuo 2026 m. liepos 1 d., 2 € tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – pavadinimai, numerių formatai ir silpnas jų atitikimas, nuorodos, kodai, formuluotės ir jų etapai, dvikalbių žingsnių angliška dalis, vietos ir pašto kodai, Pekino laikas, sulaikomi žingsniai su ateities data, nėra pristatančios bendrovės, ką Peek rodo ir ką praleidžia
:::
