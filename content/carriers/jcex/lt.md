---
title: JCEX siuntos sekimas: JCZ numeriai, būsenos ir pristatymas
description: Sek JCEX siuntą iš Kinijos: kaip atrodo JCZ važtaraščio numeris, ką reiškia kiekviena būsena, kas pristato tavo šalyje ir kur kreiptis sustojus.
slug: jcex-siuntos-sekimas
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) yra logistikos įmonė Hangdžou, Kinijoje, kuri siunčia internetinių pardavėjų siuntas į užsienį ir paskutinei atkarpai perduoda jas tavo šalies vežėjui, pavyzdžiui, [USPS](carrier:usps) Jungtinėse Valstijose arba Colissimo Prancūzijoje. Sek numerį JCEX sekiklyje [track.jcex.com](https://track.jcex.com/) arba viršuje esančiame laukelyje. Parduotuvė jį pateikia kartu su užsakymo pristatymo informacija.

## JCEX sekimo numeris: kaip jis atrodo

JCEX neskelbia numerių formato. Jos važtaraščių numeriai prasideda `JCZ` ir baigiasi `DH` arba `IN`. Su išgalvotais skaitmenimis:

| Numeris | Kas tai yra |
| --- | --- |
| `JCZ1234567890DH` | `JCZ`, 10 skaitmenų ir `DH` (arba `IN`, kaip `JCZ1234567890IN`): JCEX važtaraštis. |
| `JCZ123456789DH` | Tik 9 skaitmenys: klaidingai įvestas numeris, ne JCEX forma. |

Mažosios raidės ir tarpai Peek nesvarbūs. JCEX sekiklis vienu metu priima iki 100 numerių, atskirtų kableliais.

**Kur jį rasti.** Nė viename JCEX puslapyje nenurodyta, kaip numeris pasiekia gavėją. Pardavėjas užsako siuntą ir pateikia numerį išsiuntimo el. laiške arba užsakymo puslapyje. Jei negali jo rasti, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number) (anglų kalba).

**Antras numeris.** JCEX sekiklis šalia važtaraščio gali parodyti antrą numerį — `跟踪单号` (sekimo numeris), kai JCEX jį užpildo. Peek jo neskaito: kai pristatymą atlieka USPS arba Colissimo, jų skenavimai vietoj to atsiranda JCEX istorijoje.

## JCEX sekimo būsenų paaiškinimas

JCEX sekiklis yra tik kinų kalba, tačiau kiekvienos eilutės tekstas gali būti angliškas, kiniškas arba abiem kalbomis — po UTC poslinkio, laiko ir vietos. Eilutės, kurias mato gavėjai, tvarka, kuria siunta jas paprastai gauna, ir ką rodo Peek, kol kiekviena jų yra naujausia:

| Ką rašo JCEX | Ką tai reiškia tau | Ką rodo Peek |
| --- | --- | --- |
| `Shipment order info received` | Pardavėjas perdavė užsakymą JCEX. JCEX siuntos dar neturi. | „Label created“ |
| `Arrive at the delivery point` | JCEX sandėlis Kinijoje gavo siuntą. Tai ne tavo vietinis atsiėmimo punktas. | „In transit“ |
| `Item outbound in sorting center` | Išvyko iš JCEX rūšiavimo centro. | „In transit“ |
| `Departed from origin facility to airport` | Pakeliui į oro uostą. | „In transit“ |
| `Flight dispatched（航班已飞）` | Lėktuvas išskrido. | „In transit“ |
| `Flight arrived（航班已落地）` | Nusileido paskirties šalyje. | „In transit“ |
| `Customs held（清关中）` | Importo muitinė. Kiniška dalis reiškia „vyksta muitinis įforminimas“: nebūtinai problema. | „At customs“ |
| `Clearance processing complete（清关完成）` | Muitinė praeita. | „In transit“ |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Laukia sunkvežimio pas pristatantį vežėją. | „In transit“ |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Perduota pristatančio vežėjo depui, ne tau. | „In transit“ |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Pristatantis vežėjas turi siuntą. | „In transit“ |
| `out for delivery` | Išvežta pristatyti. | „Out for delivery“ |
| `Delivered` | Pristatyta tau. | „Delivered“ |

`The order information has been sent` ir `货物电子信息已经收到` reiškia tą patį kaip pirma eilutė, o `到达收货点(包裹已入库)` — kad JCEX priėmimo punktas užregistravo siuntą. `under clearance` yra importo muitinė, o `CUSTOMS CLEARANCE COMPLETE` — jos pabaiga. `InTransit_Arrival` ir `InTransit_Departure` žymi mazgą Honkonge, o `turck transferring（卡车运输中）` (JCEX rašyba) — siuntą sunkvežimyje. Po perdavimo eina paties pristatančio vežėjo eilutės: USPS angliškai, tokios kaip `Departed USPS Regional Facility`, `In Transit to Next Facility` ir `ARRIVAL AT POST OFFICE` (visos „In transit“), Colissimo prancūziškai. Colissimo `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (vietiniame pristatymo skyriuje, ruošiama maršrutui) rodoma kaip „Out for delivery“, o `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` — kaip „Delivery attempted“. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` yra tik pristatančio vežėjo etiketė, dar negavus siuntos: „Label created“.

Virš eilučių JCEX sekiklis priskiria kiekvienai siuntai suvestinę etiketę, paaiškintą pastaboje: `收到信息` (laukiama paėmimo), `运输中` (kelyje), `到达待取` (laukia pristatymo punkte), `派送途中` (išvežta pristatyti), `投递失败` (nepavykęs pristatymo bandymas), `可能异常` (galima problema), `运输过久` (ilgai kelyje be pristatymo) arba `查询不到` (sekimo duomenų nerasta).

Du dalykai klaidina žmones. JCEX perdavimą pristatančio vežėjo depui žymi kaip pristatytą, todėl puslapis gali rodyti `已签收` (pasirašyta gavus), nors siuntą vis dar turi tas vežėjas: skaityk naujausias eilutes. O `Arrive at the delivery point` atsiranda pradžioje, Kinijoje, ne šalia tavęs.

## Kas pristato JCEX siuntas

JCEX pati tavo šalyje nepristato. Jos puslapiuose rašoma, kad smulkias siuntas (iki 2 kg, oru) pristato paštas, o sunkesnes skubias siuntas — paštas arba komercinis kurjeris. JCEX sekiklyje skaitytose istorijose Jungtinėse Valstijose pristatė USPS, o Prancūzijoje — Colissimo, [La Poste](carrier:la-poste) siuntų tarnyba.

JCEX neskelbia taisyklių dėl pristatymo bandymų, pranešimų lapelių, atsiėmimo punktų ar saugojimo trukmės: tai priklauso nuo pristatančio vežėjo, ir jo eilutės JCEX istorijoje parodo, ką jis padarė. Vienoje prancūziškoje istorijoje Colissimo parašė, kad negalėjo pristatyti siuntos ir bandys pristatyti kitą dieną (išskyrus sekmadienius ir švenčių dienas). Peek nerodo to vežėjo nuosavo numerio, todėl, jei reikia pakeisti pristatymą, paprašyk jo iš pardavėjo.

## JCEX siunta neatvyksta arba sekimas sustojo

**Kas veikia.** JCEX klientai yra pardavėjai, kurie su ja siunčia. JCEX neskelbia pretenzijų kelio gavėjams, todėl dėl vėluojančios, dingusios, pažeistos ar grąžintos siuntos kreipkis į pardavėją arba prekyvietę, kurioje pirkai.

**Dar nėra sekimo.** JCEX sekiklis rodo `查询不到` be eilučių tiek naujam važtaraščiui, kurio dar nenuskenavo, tiek nežinomam numeriui; tuo metu Peek rodo „Waiting for JCEX“. Jei JCEX atsakyme nurodomas važtaraštis, taip ir lieka iki pirmojo skenavimo, be prašymo tikrinti numerį. Jei po dviejų dienų JCEX vis dar nežino numerio ir niekas kitas neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Peek paskyroje numeris paskui vėl tikrinamas tik praėjus 3 ir 7 dienoms nuo pridėjimo, o po 14 dienų nebetikrinamas, nebent siunta atnaujinama rankiniu būdu arba atidaroma jos nuoroda. Bet kuriuo atveju, jei niekas nesikeičia, pasitikrink numerį su pardavėju. Jei po dienos `Shipment order info received` vis dar vienintelė eilutė, Peek pažymi, kad pardavėjas dar neperdavė siuntos JCEX: paklausk pardavėjo, kada perduos.

**Nėra atnaujinimų.** JCEX nenurodo, po kiek laiko siunta laikoma `运输过久`. Jei niekas nejuda, paklausk pardavėjo, kuris užsakė siuntą ir gali pasiteirauti JCEX. Daugiau rasite [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) (anglų kalba) ir [siuntų iš Kinijos sekimas](guide:tracking-from-china) (anglų kalba); apie muitinės sustabdymus ar importo mokesčius, kurie ES dabar apima ir €2 tvarkymo mokestį už kiekvieną prekių rūšį (taikomą nuo 2026 m. lapkričio 1 d.), žr. [muitinėje sulaikytos siuntos](guide:customs) (anglų kalba).

**Pristatyta, bet siuntos nėra.** Patikrink, ar pristatymo eilutė atėjo iš pristatančio vežėjo, o ne iš JCEX perdavimo. Jei taip, žr. [pristatyta, bet negauta](guide:delivered-not-received) (anglų kalba).

## JCEX kontaktinis numeris ir klientų aptarnavimas

Kaip perskaityta 2026 m. spalio 21 d., JCEX pateikia vieną kanalų rinkinį — visi jie Kinijoje:

- **Karštoji linija**: `400-887-1083`, kiniškas aptarnavimo numeris, 9:00–18:00 Kinijos laiku, nuo pirmadienio iki penktadienio. Savaitgaliais ir švenčių dienomis nedirba.
- **El. paštas**: `cs@jcex.com.cn`, kurį svetainės poraštė vadina skundų adresu.
- **WeChat**: klientų aptarnavimo paskyra, nurodyta svetainės poraštėje tuo pačiu darbo laiku.
- **Centrinė būstinė**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, China.

Kontaktų puslapyje taip pat išvardyti filialai visoje Kinijoje, aptarnaujantys pardavėjus, ir nėra jokio kontakto gavėjams užsienyje. Dėl užsakymo klausk pardavėjo; dėl galutinio pristatymo — pristatančio vežėjo.

## Sek JCEX siuntą su Peek

[Peek](/) iškart atpažįsta JCEX pagal `JCZ…DH` arba `JCZ…IN` numerį, kurio nenaudoja joks kitas vežėjas jo kataloge. Taip pat galima įklijuoti `track.jcex.com` nuorodą su `?nums=` ir numeriu. Peek seka tik JCEX `JCZ` važtaraščių numerius: turint užsakymo numerį, paprašyk pardavėjo važtaraščio numerio.

Peek skaito paties JCEX sekimą ir rodo būseną, istoriją su kiekvieno skenavimo vieta žemėlapyje, pristatymo laiką ir paskirties šalį. Jis rodo eilutės anglišką tekstą, kai JCEX tokį turi, ir pristatančio vežėjo eilutes taip, kaip šis jas parašė, išskyrus tikslius atitikmenis, pavyzdžiui, `Delivered`, kurie rodomi paties Peek žodžiais. `Arrive at the delivery point` ir perdavimas depui skaičiuojami kaip kelyje, o ne kaip paruošta atsiimti ar pristatyta. Kiekvieno skenavimo laikas skaitomas pagal laikrodį, kurį jam priskiria JCEX — Kinijos arba tavo šalies — ir rodomas tavo laiko juostoje. Eilutės su data po patikrinimo ir laiko juosta, kurią JCEX kartais surašo į priekį iki perdavimo, nėra skenavimai: Peek jas išima iš skenavimų, o pasikartojančią JCEX eilutę parodo vieną kartą. Eilutė, kurią JCEX parašė į priekį, niekada neskaičiuojama kaip skenavimas: ji nekeičia būsenos nei numatomos datos ir nesiunčia įspėjimo. Istorija tada prasideda eilute „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ iki siuntos pristatymo ar grąžinimo, o „Show them“ išvardija šias eilutes pilkai, kiekvieną su „Predicted for“ ir jos diena, kol ta diena dar neatėjo, o jai praėjus su „Written in advance for“. Jei viena iš jų yra pristatymas, kurio laikas jau atėjo, o joks skenavimas nerodo, kad siunta pristatyta ar grąžinta, Peek po būsena prideda: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.“

Kadangi JCEX neįvardija pristatančio vežėjo, o Peek neskaito antrojo numerio, Peek seka JCEX numerį iki galo, užuot persijungęs prie USPS ar Colissimo, kurių skenavimai atkeliauja per JCEX istoriją. JCEX siuntoms jis nerodo numatomos pristatymo datos, paslaugos ar pristatymo įrodymo.

Kol laikai siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, jis tikrina iki kas 10 minučių arba kas 2 minutes nuo 6:00 vietos laiku dieną, kai siunta išvežama pristatyti, kol atsako paties JCEX sekiklis (tik per sekimo tarnybas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu — kas valandą. Jis gali pranešti apie kiekvieną skenavimą, tik svarbius žingsnius arba „Delivery only“. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis negali susisiekti su JCEX ar pardavėju už tave.

## Klausimai apie JCEX sekimą

### Ar JCEX yra patikima?

Taip. JCEX yra Jiacheng International Logistics prekės ženklas — bendrovė įkurta 2000 m. Hangdžou, Kinijoje, o Šanchajaus biržoje listinguojama Huamao Logistics joje turi dalį nuo 2021 m. Ji nurodo esanti paskirta logistikos teikėja tokioms platformoms kaip Alibaba.com, Cainiao ir DHgate.

### Ką JCEX sekime reiškia „Arrive at the delivery point“?

Tai reiškia, kad JCEX sandėlis Kinijoje gavo siuntą. Ši eilutė pasirodo istorijos pradžioje, prieš skrydį, ir neturi nieko bendro su pristatymo punktu šalia tavęs.

### Kodėl JCEX rašo pristatyta, nors siuntos neturiu?

JCEX perdavimą pristatančio vežėjo depui žymi kaip pristatytą: eilutė `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` reiškia, kad siuntą dabar turi vietinis vežėjas. Lauk paties to vežėjo eilučių, besibaigiančių `Delivered`.

### Kas pristato JCEX siuntas JAV?

JCEX sekiklyje skaitytose JAV istorijose pristatė USPS. Jos eilutės, tokios kaip `ARRIVAL AT POST OFFICE` ir `out for delivery`, atsiranda JCEX istorijoje.

### Kiek laiko užtrunka JCEX pristatymas?

Smulkių siuntų linijoje JCEX pardavėjams nurodo 13–16 darbo dienų į Jungtines Valstijas, 8–11 į JK ir 9–13 į Europą. Orientuokis į parduotuvės nurodytą terminą tavo užsakymui.

:::sources
- [JCEX: 全球轨迹查询平台 (sekimas)](https://track.jcex.com/) – tik kiniškas sekiklis, iki 100 numerių, suvestinės etiketės ir pastabos, skenavimų formuluotės, matyti pristatantys vežėjai, tuščias antras numeris, perdavimas pažymėtas kaip pristatymas
- [JCEX: 联系我们 (kontaktai)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – karštoji linija, el. paštas, darbo laikas, centrinė būstinė, filialai
- [JCEX: 佳成国际物流 (pagrindinis puslapis)](https://www.jcex.com/) – skundų el. paštas, WeChat klientų aptarnavimas, darbo laikas, Huamao dalis
- [JCEX: 佳成介绍 (apie mus)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – įkurta 2000 m., tarptautinės el. prekybos pardavėjai, Huamao 2021 m.
- [JCEX: English site](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, aptarnaujamos platformos, skundų el. paštas
- [JCEX: 国际小包 (smulkios siuntos)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – iki 2 kg, oru, pristato paštas, pristatymo terminai
- [JCEX: 国际快递与快运 (skubios ir krovinių siuntos)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – pristato paštas arba komerciniai kurjeriai
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 už nuotoliniu būdu parduotą prekių rūšį, nepriklausomai nuo jos vertės
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ką rodo Peek, numerio forma, sandėlio ir perdavimo eilutės, skenavimų formuluotės, USPS ir Colissimo persiųstos eilutės, į priekį parašytos eilutės
:::
