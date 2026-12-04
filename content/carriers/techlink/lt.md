---
title: Techlink sekimas: ZHPHD numeriai, būsenos ir pagalba
description: Sekite Techlink (智禾) siuntą iš Kinijos: kaip atrodo ZHPHD numeris, ką reiškia nuskaitymai, kas pristato ir ką daryti sekimui sustojus.
slug: techlink-siuntos-sekimas
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) yra Šendžene įsikūrusi logistikos įmonė, gabenanti siuntas iš Kinijos į Europą ir Ameriką internetinių pardavėjų užsakymu. Jos numeriai prasideda ZHPHD ir baigiasi ML: įveskite savąjį Techlink sekimo puslapyje www.techlinksz.cn/trajectory arba laukelyje viršuje. Parduotuvė, išsiuntusi jūsų užsakymą, pateikia numerį kartu su siuntimo duomenimis.

## Techlink sekimo numeris: kaip jis atrodo

Techlink neskelbia numerio formato. Jos važtaraščiai turi 19 simbolių: ZHPHD, šešis skaitmenis, skaitomus kaip data (metai, mėnuo, diena), dar šešis skaitmenis ir ML. Su išgalvotais skaitmenimis:

| Numeris | Kas tai |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, data, šeši skaitmenys, ML: Techlink važtaraštis. |
| `ZHPHD261301000000ML` | 13 mėnuo nėra data: neatitinka Techlink pavidalo. Patikrinkite, ar nėra klaidos. |
| `RR482910576CN` | Dvi raidės, devyni skaitmenys ir CN: [China Post](carrier:china-post) numeris, ne Techlink. |

Mažosios raidės ir tarpai neturi reikšmės įklijuojant numerį į Peek. Jei turite kito pavidalo numerį, žr. [sekimo numerių formatai](guide:tracking-number-formats).

**Kur jį rasti.** Techlink klientai yra pardavėjai. Pagrindiniame puslapyje rašoma, kad jos smulkiųjų siuntų linijos į Europą ir Ameriką aptarnauja pardavėjus Amazon, Walmart ir „TK“ platformose bei savarankiškose internetinėse parduotuvėse. AliExpress, Temu ar Shein jame neminimi. Pardavėjas užsako siuntą ir perduoda numerį jums, paprastai išsiuntimo el. laiške arba jūsų užsakymo puslapyje. Jei nerandate, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number).

## Techlink sekimo būsenų paaiškinimas

Techlink sekimo puslapis vienu metu priima iki 40 numerių, po vieną eilutėje arba atskirtus kableliais. Puslapis lieka kinų kalba, net jei meniu perjungiate į anglų kalbą. Kiekvienam numeriui jis rodo paskutinį nuskaitymą, nuskaitymų skaičių (`条轨迹`, „nuskaitymai“) ir išsiuntimo bei paskirties šalis kinų kalba. Spustelėkite jo eilutę arba `展开全部` („išskleisti viską“), kad matytumėte kiekvieną nuskaitymą su laiku ir vieta.

Spalvotas ženklas prieš kiekvieną numerį apibendrina paskutinį nuskaitymą: ▤ Techlink sandėlyje, ➤ kelyje arba pristatoma, žalias ✓ pristatyta, raudonas ! problema, pavyzdžiui, nepavykęs pristatymas, o ? nieko nerasta.

Techlink neskelbia savo nuskaitymų sąrašo. Kiekvieną jų įrašo anglų ir kinų kalbomis su laiku ir daugeliu atvejų su šalimi. Iki šiol jos sekime matytos eilutės:

| Techlink rašo | Ką tai reiškia jums |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Pardavėjas išsiuntė Techlink užsakymo duomenis. Pačios siuntos Techlink dar neturi. |
| `Parcel has been received and processed at original facility` (仓库入库) | Siunta priimta ir apdorota Techlink sandėlyje Kinijoje. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Supakuota tarptautinei linijai ir netrukus išvyks iš Kinijos. |
| `Departed from the original facility` | Išvyko iš Techlink sandėlio Kinijoje. |
| `Export customs declaration completed` | Žemyninės Kinijos eksporto deklaracija, įrašyta siuntai išvykus iš sandėlio. Siunta nėra sulaikyta muitinėje. |
| `Parcel is in transit to origin airport` | Kelyje Kinijoje, iš sandėlio į išvykimo oro uostą. |
| `Depart from the original airport` | Skrydis išvyko iš oro uosto Kinijoje. |
| `Arrive at the destination airport` | Skrydis nusileido paskirties šalyje. Toliau eina importo muitinės įforminimas. |
| `Shipment Received at Facility` | Po skrydžio pasiekė centrą paskirties šalyje. |
| `Your shipment has arrived at sorting center` | Po skrydžio yra skirstymo centre paskirties šalyje. |
| `Your shipment has been processed at sorting center and ready for shipping` | Tas skirstymo centras ją išrūšiavo kitai atkarpai. |
| `Your shipment has departed from the transit origin` | Išvyko iš to skirstymo centro į kitą atkarpą. |
| `In transit, it is currently in transit to the next facility` | Kelyje tarp dviejų punktų paskirties šalyje. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Siuntai į Australiją: po skrydžio ją iš Techlink perėmė J&T Express Australia. Toliau gali būti pateiktas J&T klientų aptarnavimo numeris. |
| `The parcel is dispatched from the transit center to the next destination` | J&T Express Australia nuskaitymas: išvyko iš tranzito centro į kitą atkarpą. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | J&T Express Australia nuskaitymas: yra paskirstymo centre ir ruošiama kitai atkarpai. |

Peek programėlėje siuntos būsena yra „Label created“ po pirmosios eilutės, „Received by carrier“ po antrosios ir „In transit“ po bet kurios kitos.

Nežinomam numeriui puslapis rodo `查询不到轨迹` („sekimo nerasta“), `未知 → 未知` (nežinomos šalys) ir `暂无最新轨迹` („kol kas nėra paskutinio nuskaitymo“).

## Kas pristato Techlink siuntas

Techlink to nenurodo. Jos pagrindinis puslapis aprašo linijas nuo durų iki durų: oro krovinius iš Kinijos, muitinės įforminimą per 2023 m. įsteigtą savą įmonę užsienyje ir pristatymą per savas paskyras pas vežėjus paskirties šalyje. Ji neįvardija nė vieno iš tų vežėjų savo svetainėje, o sekime vežėjo pavadinimo nėra. Vis dėlto Italijoje Peek perskaitytose istorijose matyti siuntos, keliaujančios per [iMile](carrier:imile): Techlink sekimas persiunčia iMile eilutes, kurios prasideda centro pavadinimu skliaustuose, pavyzdžiui, `【Milan center】Parcel shipped to【VEN 07】.` Australijoje po skrydžio siuntas iš Techlink perima [J&T Express Australia](carrier:j-and-t-au): jos nuskaitymai Techlink istorijoje matomi nuo `The parcel has been successfully picked up and is being prepared for transportation.` (žr. lentelę viršuje). Jungtinėse Valstijose Techlink persiunčia dalį siuntų ten pristatančios [YWE](carrier:ywe) nuskaitymus, tokius kaip `Parcel departed from Facility.` ir `Parcel received by local Facility.` (jos pristatymo stotis), iki pat `Parcel is out for delivery.` arba nepavykusio pristatymo.

Jos sekimo įrašuose gali būti pristatančio vežėjo numeris, bet be vežėjo pavadinimo, o Techlink puslapyje jam nėra jokio laukelio. Kai sužinosite, kuris vežėjas pristato, likusią kelionės dalį matysite jo sekime ir galios jo taisyklės dėl pristatymo bandymų, pranešimų kortelių, atsiėmimo punktų ir saugojimo trukmės. Techlink nė vienos jų neskelbia.

Techlink skubiosios siuntos nuo durų iki durų teikiamos su sumokėtais muitais (DDP) arba nesumokėtais muitais (DDU). Nuo to, kurią paslaugą pasirinko pardavėjas, priklauso, ar importo mokesčiai gali tekti jums: žr. [muitinėje sulaikytos siuntos](guide:customs).

## Techlink siunta neatvyksta arba sekimas sustojo

**Tik `Parcel electronic information received`.** Pardavėjas užregistravo siuntą, bet ji dar nepasiekė Techlink sandėlio. Jei kelias dienas nieko neatsiranda, paklauskite pardavėjo, ar ji buvo išsiųsta.

**Užstrigo po `Arrive at the destination airport`.** Skrydis nusileido jūsų šalyje. Toliau vyksta importo muitinės įforminimas ir perdavimas vietiniam vežėjui, todėl kelias dienas nuskaitymų gali nebūti. Po šios eilutės Techlink sekimas iki šiol rodė tik žingsnius paskirties šalies viduje: centrą, skirstymo centrą ir kelią toliau iš jo — penkias eilutes lentelėje viršuje, prasidedančias `Shipment Received at Facility` — o kai kurioms siuntoms ir paties pristatančio vežėjo nuskaitymus jo žodžiais iki `Parcel is out for delivery.`, pristatymo arba nepavykusio pristatymo. Jei naujienų nėra, paklauskite pardavėjo, kuris vežėjas pristato jūsų šalyje, ir paprašykite jo numerio. Daugiau straipsniuose [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Nieko nerasta.** Patikrinkite numerį su pardavėju: ZHPHD numeris turi lygiai 19 simbolių. Siunta, kurią pardavėjas tik ką užregistravo, taip pat gali dar nieko nerodyti.

**Dingusi, pažeista arba pristatyta, bet jos nėra.** Techlink neskelbia jokios pretenzijų teikimo tvarkos gavėjams. Sutartį su Techlink turi pardavėjas, todėl kreipkitės į pardavėją arba prekybos platformą dėl pinigų grąžinimo ar naujos siuntos. Žr. [dingusios siuntos](guide:lost-parcel) ir [pristatyta, bet negauta](guide:delivered-not-received); Amazon užsakymui — [Amazon užsakymų sekimas](guide:amazon-orders).

## Techlink kontaktinis numeris ir klientų aptarnavimas

Techlink svetainėje www.techlinksz.cn nenurodytas nei telefono numeris, nei el. pašto adresas, nei biuro adresas. Nuoroda 联系我们 (susisiekite su mumis) niekur neveda, o svetainėje nėra pokalbių lango ar kontaktinės formos.

Dėl visko, kas susiję su jūsų užsakymu, kreipkitės į pardavėją. Kilus pristatymo problemai jūsų šalyje, kreipkitės į vietinį vežėją, kai sužinosite, kuris tai.

## Techlink siuntos sekimas naudojant Peek

[Peek](/) iškart atpažįsta Techlink pagal ZHPHD numerį: joks kitas vežėjas jo kataloge nenaudoja tokio pavidalo. Nėra Techlink nuorodos, kurią būtų galima įklijuoti, nes jos sekimo puslapis neįrašo numerio į adresą.

Peek skaito paties Techlink sekimą — tą patį, kurį naudoja jos sekimo puslapis — ir rodo būseną, kiekvieną nuskaitymą su jo šalimi bei paskirties šalį. Techlink angliškos eilutės rodomos taip, kaip ji jas parašo. Jos pačios nuskaitymai Kinijoje ir bet koks nuskaitymas užsienyje, prasidedantis centro pavadinimu skliaustuose (`【…】`), skaitomi Kinijos laiku; J&T Express Australia nuskaitymai siuntai į Australiją — Sidnėjaus laiku, kad ir kurioje valstijoje būtų sandėlis; bet koks kitas nuskaitymas — savo šalies laiku. Peek kiekvieną parodo jūsų įrenginio laiko juostoje. Techlink nepateikia numatomos pristatymo datos, svorio ar paslaugos pavadinimo, todėl Peek jų nerodo.

Kai Techlink įraše yra pristatančio vežėjo numeris, Peek įvertina jo pavidalą. Tarptautinis pašto siuntos numeris (dvi raidės, devyni skaitmenys, dvi raidės) nurodo paskirties šalies paštą; numeris, kurį Peek kataloge naudoja tik vienas vežėjas, nurodo tą vežėją. Kai Peek skaito to vežėjo sekimą, užklausia jį ir persijungia prie jo, kai tik jis parodo bent tokį pat naują progresą kaip Techlink. Siunta išlaiko savo ZHPHD numerį ir šalia rodo kitą numerį. Priešingu atveju Peek lieka prie Techlink sekimo, kurio iki šiol matytos eilutės baigiasi ties `Arrive at the destination airport` arba keliais žingsniais vėliau paskirties šalyje: tikėkitės, kad istorija ten ir baigsis.

Kol siuntą laikote atidarytą, arba jos pristatymo dieną įjungus pranešimus, Peek tikrina iki kas 10 minučių, o tą dieną, kai ji išvežama pristatyti, nuo 6 val. ryto vietos laiku — iki kas 2 minutes, kol atsako pats Techlink sekimas (tik per sekimo tarnybas – kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu atveju kas valandą. Po dviejų dienų be naujienų (po 12 valandų, kol siunta vis dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Pranešimams pasirinkite „Every scan“, „Important steps“ arba „Delivery only“. Jis negali susisiekti su Techlink ar pardavėju už jus.

## Klausimai apie Techlink sekimą

### Kas yra Techlink?

Techlink yra 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen) — įmonė, gabenanti siuntas iš Kinijos internetinių pardavėjų užsakymu, turinti smulkiųjų siuntų linijas į Europą ir Ameriką. Jos svetainė yra www.techlinksz.cn.

### Kas yra ZHPHD sekimo numeris?

Techlink važtaraštis: ZHPHD, šeši skaitmenys, skaitomi kaip data, dar šeši skaitmenys ir ML. Sekite jį Techlink sekimo puslapyje arba Peek, kuris jį atpažįsta iškart.

### Kas pristato Techlink siuntas?

Vežėjas jūsų šalyje, kurio Techlink neįvardija; Italijoje jos sekimas persiuntė iMile nuskaitymus, Jungtinėse Valstijose — YWE, o Australijoje — J&T Express Australia, kuri perima siuntas po skrydžio. Jos sekime gali būti to vežėjo numeris be pavadinimo, todėl paklauskite pardavėjo, kuris tai vežėjas, arba leiskite Peek sekti numerį, kai jo pavidalas atskleidžia vežėją.

### Kodėl mano Techlink sekimas sustojo?

Iki šiol Techlink sekime matyti nuskaitymai baigiasi skrydžiui nusileidus jūsų šalyje (`Arrive at the destination airport`) arba keliais žingsniais vėliau, tenykščiame centre ar skirstymo centre arba kelyje tarp dviejų punktų (`In transit, it is currently in transit to the next facility`); kai kurioms siuntoms Techlink taip pat persiunčia pristatančio vežėjo nuskaitymus iki pat `Parcel is out for delivery.`, pristatymo arba nepavykusio pristatymo. Kas vyksta po perdavimo, matyti vietinio vežėjo sekime, todėl paprašykite pardavėjo to vežėjo pavadinimo bei numerio ir susisiekite su pardavėju, jei siunta vėluoja.

:::sources
- [Techlink: 智禾官网 (pagrindinis)](http://www.techlinksz.cn/) – įmonės pavadinimas, smulkiųjų siuntų linijos į Europą ir Ameriką, Amazon, Walmart, TK ir savarankiškos parduotuvės, DDU ir DDP nuo durų iki durų, muitinės įforminimas užsienyje ir 2023 m. įmonė, pristatymo paskyros paskirties šalyje, kontaktų nuoroda be paskirties
- [Techlink: 轨迹跟踪 (sekimas)](http://www.techlinksz.cn/trajectory) – iki 40 numerių, puslapis kinų kalba, šalys, būsenos ženklai, atsakymas nežinomam numeriui
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ZHPHD numerio pavidalas, nuskaitymų tekstai anglų ir kinų kalbomis, iMile eilutės Italijoje, J&T Express Australia perėmimas Australijoje, YWE nuskaitymai Jungtinėse Valstijose, sekimo atsakymai ir pristatančio vežėjo numeris, ką rodo Peek
:::
