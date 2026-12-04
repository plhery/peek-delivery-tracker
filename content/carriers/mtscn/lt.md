---
title: Meiteshun sekimas: AMTS numeriai, skenai ir pagalba
description: Sekite Meiteshun Logistics (MTSCN / 美特顺) siuntą iš Šendženo: AMTS…FS numeriai, iš anksto įrašyti žingsniai, vietinis pristatymas ir kontaktai.
slug: meiteshun-siuntos-sekimas
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) yra tarptautinis ekspeditorius Šendžene, Kinijoje, kurio važtaraščių numeriai sudaryti iš `AMTS`, devynių skaitmenų ir `FS`. Įklijuokite savo `AMTS…FS` numerį į laukelį viršuje, kad galėtumėte sekti užsakymą ir atfiltruoti iš anksto įrašytus žingsnius: Meiteshun sekimo sistema įrašo visą siuntos eigą — įskaitant `Delivered` — dar kuriant užsakymą, todėl vien `Delivered` eilutė jos puslapyje neįrodo, kad jūsų siunta atvyko.

## Meiteshun sekimo numeris: kaip jis atrodo

Meiteshun važtaraščiai sudaryti iš AMTS, devynių skaitmenų ir FS. Su išgalvotais skaitmenimis:

| Numeris | Kas tai yra |
| --- | --- |
| `AMTS000000017FS` | AMTS, devyni skaitmenys ir FS: Meiteshun važtaraštis. |
| `AMTS00000001FS` | Tik aštuoni skaitmenys: neatitinka Meiteshun formato. Patikrinkite, ar nepraleistas skaitmuo. |
| `RR482910576CN` | Dvi raidės, devyni skaitmenys ir CN: [China Post](carrier:china-post) numeris, ne Meiteshun. |

Mažosios raidės ir tarpai neturi reikšmės įklijuojant numerį į Peek.

**Kur jį rasti.** Pardavėjas užsako siuntą per Meiteshun ir perduoda numerį jums. Jei jo nerandate, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number).

**Parduotuvės nuoroda.** Meiteshun sekimo sistema taip pat randa užsakymą pagal paties pardavėjo nuorodą, įvestą tiksliai taip, kaip pateikta su visais brūkšneliais, ir tada parodo AMTS numerį.

**Nuoroda su skaičiais vietoj pavadinimo.** Meiteshun sekimo sistema veikia grynu serverio skaitiniu adresu per paprastą HTTP, o ne žiniatinklio domenu. Nuorodoje į ją vietoje svetainės pavadinimo yra tas skaitinis adresas, taip pat `trackIndex.htm`, `documentCode=` ir jūsų numeris ar nuoroda: galite įklijuoti ją į Peek tokią, kokia yra.

## Meiteshun sekimo būsenų paaiškinimas

Kiekvienas Meiteshun užsakymas vyksta pagal tą patį scenarijų, o dauguma jo žingsnių įrašomi iš anksto (žr. žemiau). Formuluotės tokia tvarka, kokia eina scenarijus, ir ką rodo Peek, kol kiekviena jų yra naujausia:

| Meiteshun sako | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Pirmasis žingsnis: Meiteshun paėmimas Šendžene. | „Received by carrier“ |
| `item inbound in sorting center` | Rūšiavimo centre, nurodyta vieta `ShenZhen`. | „In transit“ |
| `item outbound in sorting center` | Išvyksta iš to rūšiavimo centro. | „In transit“ |
| `Arriving at the terminal` | Oro uosto terminale, nurodyta vieta `Hong Kong`. | „In transit“ |
| `Leaving the terminal, the airline will take off` | Skrydis išvyksta iš Honkongo. | „In transit“ |
| `Arriving at the destination country` | Nusileido jūsų šalyje, rodomoje dviem raidėmis (`US` Jungtinėms Valstijoms). | „In transit“ |
| `Customs clearanceisin progress` | Importo muitinė jūsų šalyje. Trūkstami tarpai yra pačios Meiteshun. | „At customs“ |
| `Customs clearance completed` | Perėjo muitinę ir vėl keliauja toliau. | „In transit“ |
| `Arriving at the mail processing center` | Apdorojimo centre jūsų šalyje. | „In transit“ |
| `Arrive at the sorting and distribution center` | Rūšiavimo centre netoli jūsų, su jūsų miestu ar regionu. | „In transit“ |
| `package is on the way` | Žingsnis prieš pristatymą. Tai nereiškia, kad siunta jau išvežta pristatyti. | „In transit“ |
| `Delivered` | Paskutinis scenarijaus žingsnis (žr. žemiau). | „Delivered“, nebent Peek sulaiko šį žingsnį (žr. žemiau) |

Užsakymui, kuris dar neturi žingsnių, platforma pati viena parašo `货物电子信息已经收到`: „elektroninė informacija apie prekes gauta“. Pardavėjas sukūrė užsakymą, bet siuntos dar niekas nenuskanavo; Peek rodo šią eilutę kinų kalba prie „Label created“.

Žingsnio vieta nurodoma pradžioje prieš kablelį, o žingsniai jūsų šalyje po teksto prideda jūsų miestą ar regioną ir pašto kodą. Kiekvienas laikas rodomas Pekino laiku, net ir žingsniams jūsų šalyje: 21:00 Meiteshun sekimo sistemoje yra popietė Londone ir rytas Niujorke.

**Iš anksto įrašyti žingsniai.** Meiteshun vykdo sekimą savo sekimo sistemoje Hualei (华磊) ekspeditorių platformoje, kurią naudoja ir kiti Kinijos ekspeditoriai, pavyzdžiui, [Pengyou](carrier:pengyou). Pas Meiteshun visi užsakymo žingsniai įrašomi kuriant užsakymą, kiekvienas su jam suplanuotu laiku — nuo paėmimo iki `Delivered`. Tai prognozė, o ne jūsų siuntos skenavimai: jie rodo, kur siunta buvo suplanuota būti tam tikrą dieną. Sekimo tarnybos, kopijuojančios Meiteshun įrašą, rodo tuos pačius žingsnius.

## Kas pristato Meiteshun siuntas

Meiteshun žingsniai jūsų šalyje neįvardija joje pristatančios bendrovės. Paslaugos pavadinimas įrašuose yra MTS全球小包, MTS global small parcel. Meiteshun sekimo puslapyje numeris skiltyje 渠道转单号 (perdavimo numeris) arba 跟踪号码 (sekimo numeris), kai tai nėra jūsų AMTS numeris, gali būti pristatančios bendrovės numeris: pridėkite jį prie Peek kaip atskirą siuntą.

Peek nerado jokių Meiteshun pristatymo terminų nei taisyklių dėl pristatymo bandymų, atsiėmimo punktų ar saugojimo laiko. Paklauskite pardavėjo, kuri bendrovė pristato jūsų užsakymą, ir paprašykite jos numerio: lemiami yra tos bendrovės sekimas ir taisyklės. Jei prašoma sumokėti importo mokesčius, į kuriuos ES dabar įeina €2 tvarkymo mokestis už kiekvieną produkto rūšį nepriklausomai nuo siuntos vertės (taikomas nuo 2026 m. lapkričio 1 d.), žr. [muitinėje sulaikytos siuntos](guide:customs).

## Meiteshun siunta neatvyksta arba sekimas sustojo

**„Delivered“, bet nieko negavote.** Šis žingsnis gali būti scenarijaus prognozė, o ne skenavimas. Praneškite pardavėjui, kad siunta neatvyko, ir paprašykite pristatančios bendrovės numerio. Daugiau skaitykite [pristatyta, bet negauta](guide:delivered-not-received).

**Visi žingsniai laiku, bet siuntos nėra.** Žingsniai buvo įrašyti sukūrus užsakymą, todėl rodo planą, o ne tai, kur siunta yra. Vadovaukitės parduotuvės pateikta pristatymo prognoze ir klauskite pardavėjo jai praėjus.

**Užstrigo Šendžene Peek sistemoje.** Jei Peek rodo tik pirmuosius žingsnius Šendžene, o pardavėjo atsiųsta sekimo nuoroda rodo daugiau, Peek skenavimuose trūkstami žingsniai buvo įrašyti iš anksto arba datuoti vėliau nei Peek patikra (žr. žemiau). Iš anksto įrašytas žingsnis niekada nesiskaito kaip skenavimas: jis nekeičia būsenos ar numatomos datos ir nesiunčia pranešimo. Kol siunta nepristatyta ar negrąžinta, Peek pradeda sekimo istoriją sakiniu „Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ ir sulaikytus žingsnius pateikia pilkai po „Show them“, kiekvieną su „Predicted for“ ir jo diena, kol ta diena dar neatėjo, o jai praėjus su „Written in advance for“. Jei vienas iš jų yra pristatymas, kurio laikas jau atėjo, o joks skenavimas nerodo, kad siunta pristatyta ar grąžinta, Peek po būsena prideda: „Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Meiteshun sekimo puslapyje ieškokite jūsų šalyje pristatančios bendrovės ir jos sekimo numerio; jei jų nėra, klauskite pardavėjo. Daugiau žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Nieko nerasta.** Nežinomam numeriui Meiteshun sekimo sistema parodo tą numerį kaip nuorodą, o visi kiti laukai lieka tušti. Peek tokį atsakymą laiko nerastu: rodo „Waiting for Meiteshun Logistics“, o po dviejų dienų — „Check the tracking number“. Patikrinkite numerį su pardavėju.

**Dingusi, pažeista arba grąžinta siunta.** Siuntą per Meiteshun užsakė pardavėjas, todėl pinigų grąžinimo ar naujos siuntos prašykite pardavėjo arba prekyvietės. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## Meiteshun kontaktinis numeris ir klientų aptarnavimas

Dėl visko, kas susiję su užsakymu, pirmiausia kreipkitės į pardavėją: siuntą per Meiteshun užsakė jis. Jei pardavėjas neatsako, kreipkitės į prekyvietę. Jei nepadeda nė vienas, 17TRACK puslapyje apie Meiteshun nurodytas el. pašto adresas szmeiteshun@163.com, svetainė mtswl.com.cn ir biuras Šendženo Longgang rajone, bet jokio telefono numerio (perskaityta 2026 m. lapkričio 10 d.): rašydami nurodykite savo AMTS numerį ir pardavėjo pavadinimą.

## Sekite Meiteshun siuntą per Peek

[Peek](/) atpažįsta Meiteshun numerį iš jo formos: AMTS, devyni skaitmenys ir FS — jos nenaudoja joks kitas katalogo vežėjas. Taip pat galima įklijuoti nuorodą į Meiteshun sekimo sistemą su `documentCode=` ir numeriu arba pardavėjo nuoroda. 22 simbolių nuorodai, prasidedančiai `N20` (data, laikas ir septyni skaitmenys), Peek klausia tiesiogiai Meiteshun ir parenka ją, kai Meiteshun ją žino. Jokių kitų pardavėjo nuorodų Peek negali atpažinti iš formos: vis tiek įklijuokite, nes Peek stebi daugiau nei 4 500 vežėjų, tada spauskite „Change“ ir pasirinkite Meiteshun Logistics (įvedus 美特顺 arba MTSCN taip pat suranda), arba pasinaudokite „Change carrier“ jau pridėtai siuntai. Tuomet Peek parodo ir užsakymo AMTS numerį. Vis dėlto Peek pašalina brūkšnelius — tiek įvestus, tiek nuorodoje — todėl nuorodą su brūkšneliais tikrinkite pačios Meiteshun sekimo sistemoje.

Peek nuskaito pačios Meiteshun sekimo sistemą ir rodo būseną, kiekvieną skenavimą su vieta bei paskirties šalį. Skenavimai rodomi taip, kaip rašo Meiteshun: `Customs clearanceisin progress` skaičiuojamas kaip muitinė, o `package is on the way` — kaip kelyje, ne kaip pristatoma. Peek išsaugo jūsų miestą iš žingsnių jūsų šalyje ir praleidžia pašto kodą. Skenavimo laikai nuskaitomi Pekino laiku ir rodomi jūsų įrenginio laiko juostoje. Peek praleidžia vardus, adresą, svorį, mokesčius, parašą ir pristatymo įrodymą, kuriuos gali turėti Meiteshun įrašas, ir nerodo numatomos pristatymo datos, nes Meiteshun jos nepateikia.

Peek sulaiko kiekvieną žingsnį, įrašytą daugiau nei dvylika valandų anksčiau nei jame nurodytas laikas, ir kiekvieną žingsnį, datuotą vėliau nei tikrinimo akimirka Pekino laiku. Jis remiasi išsaugotais žingsniais, o ne įrašo suvestine būsena. Kai visas užsakymo scenarijus buvo įrašytas sukūrimo metu, Peek išsaugo tik žingsnius, datuotus iki tos akimirkos arba iki šešių valandų po jos, todėl tada įrašytas `Delivered` lieka sulaikytas. Kai Peek tenka skaityti `trackIndex.htm` puslapį, nes sekimo užklausa numeriui nepateikia žingsnių, ten jis sulaiko kiekvieną `Delivered`: tas puslapis nerodo, kada žingsnis įrašytas. Užsakymas, kurio visi žingsniai sulaikyti, Peek sistemoje dar neturi sekimo istorijos ir rodo „Waiting for Meiteshun Logistics“ be prašymo patikrinti numerį: Peek iš anksto įrašytus žingsnius laiko ženklu, kad Meiteshun turi užsakymą, kaip ir siuntą be skenavimų, ir toliau klausia Meiteshun sekimo sistemos. Nesvarbu, ar Peek sulaiko dalį žingsnių, ar visus, jis taip pat atideda į šalį sekimo tarnybų padarytas tų žingsnių kopijas.

Peek seka siuntą Meiteshun sekimo sistemoje. Meiteshun įrašai niekada neįvardija užsienyje pristatančio vežėjo, todėl Peek neperduoda siuntos kitam vežėjui: pridėkite iš pardavėjo gautą pristatančio vežėjo numerį kaip atskirą siuntą.

Kol turite atidarę siuntą, arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes tą dieną, kai siunta perduodama pristatymui (nuo 6 val. vietos laiku arba, kai vežėjas pateikia laiko langą, pusvalandį prieš jo pradžią), kol atsako pačios Meiteshun sekimo sistema — nors joks žinomas Meiteshun žingsnis tokios būsenos nesuteikia. Kitu atveju tikrinama kas valandą. Per sekimo tarnybas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių pristatymo dieną tomis pačiomis sąlygomis. Po dviejų dienų be naujienų (arba po 12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) tikrinama kas valandą — šią stadiją užsakymas, kurio visas scenarijus įrašytas kuriant, pasiekia greitai, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Galite gauti pranešimus apie kiekvieną skenavimą, tik svarbius žingsnius arba „Delivery only“, o susisiekti su Meiteshun ar pardavėju už jus Peek negali.

## Klausimai apie Meiteshun sekimą

### Kas yra Meiteshun Logistics (MTSCN / 美特顺)?

Tai 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), ekspedijavimo bendrovė Šendžene, Kinijoje. Jos važtaraščių numeriai sudaryti iš `AMTS`, devynių skaitmenų ir `FS`, o įrašuose nurodomas paslaugos pavadinimas MTS全球小包.

### Ar AMTS…FS sekimo numeris priklauso China Post?

Ne. `AMTS`, devyni skaitmenys ir `FS` yra Meiteshun formatas (aštuoni skaitmenys reiškia trūkstamą skaitmenį). Tarptautiniai China Post numeriai sudaryti iš dviejų raidžių, devynių skaitmenų ir `CN`.

### Kodėl Meiteshun rodo „Delivered“, kai mano siunta neatvyko?

Meiteshun Hualei sekimo sistema įrašo visą suplanuotą laiko juostą — įskaitant pristatymą — sukuriant užsakymą. Peek sulaiko tuos prognozuotus žingsnius, kad jie nesukeltų klaidingų pranešimų; praneškite pardavėjui, kad siunta neatvyko, ir paprašykite vietinio vežėjo numerio.

### Kas pristato Meiteshun (MTSCN) siuntas mano šalyje?

Meiteshun žingsniai niekada neįvardija vietinės pristatymo bendrovės. Meiteshun sekimo puslapyje patikrinkite skiltis 渠道转单号 (perdavimo numeris) arba 跟踪号码 dėl antrojo sekimo numerio, arba paklauskite pardavėjo, kuri įmonė pristato vietoje, ir pridėkite tą numerį į Peek.

### Kaip susisiekti su Meiteshun Logistics dėl dingusios siuntos?

Pradėkite nuo pardavėjo (arba prekyvietės), nes siuntą užsakė pardavėjas. Jei nė vienas neatsako, 17TRACK nurodo szmeiteshun@163.com ir svetainę mtswl.com.cn (Šendženo Longgang biuras, be telefono numerio); nurodykite savo `AMTS` numerį ir pardavėjo pavadinimą.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – el. pašto adresas, svetainė ir Šendženo biuras, nurodyti Meiteshun, be telefono
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 už nuotoliniu būdu parduoto produkto rūšį nepriklausomai nuo vertės, skaičiuojama už deklaracijos eilutę (po vieną kiekvienai produkto rūšiai), kaip ir €3 muitas
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – įmonės pavadinimas, Hualei platforma, AMTS numerio forma, sekimo sistema ir jos nuorodos, paieška pagal nuorodą, scenarijus ir jo formuluotės, vietos ir Pekino laikas, iš anksto įrašyti žingsniai, atsakymas nežinomam numeriui, platformos kiniška eilutė, paslaugos pavadinimas, jokios pristatymo įmonės žingsniuose, sekimo puslapio perdavimo ir sekimo numerių stulpeliai, ką Peek rodo, sulaiko ir praleidžia
:::
