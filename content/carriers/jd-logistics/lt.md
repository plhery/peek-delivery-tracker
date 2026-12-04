---
title: JD Logistics sekimas: JD numeriai, būsenos ir kontaktai
description: Sekite JD Logistics (京东物流) siuntą: kaip atrodo JD ir VG numeriai, ką reiškia JD etapai, kas pristato JAV ir kaip susisiekti su JD.
slug: jd-logistics-siuntos-sekimas
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) yra JD.com logistikos verslas, pats įtrauktas į Honkongo vertybinių popierių biržos sąrašą. Užsienyje jis veikia su prekių ženklais JoyLogistics ir JoyExpress: siunčia pardavėjų prekes iš savo sandėlių JAV, Jungtinėje Karalystėje, Australijoje ir kitose šalyse bei gabena internetinių pardavėjų siuntas iš Kinijos. Sekite siuntą [tarptautiniame JD sekiklyje](https://www.jingdonglogistics.com/Tracking) anglų kalba arba įklijuokite numerį į aukščiau esantį laukelį. Numerį suteikia parduotuvė, išsiuntusi jūsų užsakymą.

## JD Logistics sekimo numeris: kaip jis atrodo

Formatai, kuriuos Peek atpažįsta kaip JD Logistics, ir vienas, kuris toks nėra, su išgalvotais skaitmenimis:

| Numeris | Kas tai |
| --- | --- |
| `JD4829105736491` | JD ir 13 skaitmenų: JD Logistics važtaraštis. |
| `JDA482910573649` | JD, raidė ir 12 skaitmenų: taip pat JD Logistics. |
| `JDAP48291057364` | JD, dvi raidės ir 11 skaitmenų: taip pat JD Logistics. |
| `VG48291057364` | VG ir 11 skaitmenų: taip pat JD Logistics, tačiau tokį formatą gali turėti ir La Poste numeriai, todėl Peek neįvardija JD iš karto (žemiau). |
| `JD482910573649182736` | JD ir 18 skaitmenų: ne JD Logistics. Šį formatą naudoja [DHL Paket](carrier:dhl). |

Mažosios raidės, tarpai ir brūkšniai Peek sistemoje nesvarbūs. Tarptautinis JD sekiklis vienu metu priima iki 100 numerių, atskirtų tarpais: paspauskite Enter arba „Track“.

**Kur jį rasti.** Jį pateikia parduotuvė, užsakiusi JD, savo išsiuntimo el. laiške arba jūsų užsakymo puslapyje. Jei negalite jo rasti, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number).

**Siunta Kinijos viduje.** Siunta, keliaujanti Kinijos viduje, pavyzdžiui, į ekspeditoriaus sandėlį, sekama kiniškoje JD svetainėje [jdl.com](https://www.jdl.com/orderSearch). Įveskite važtaraščio arba pakuotės numerį skiltyje `运单查询` (važtaraščio paieška) ir paspauskite `立即查询` (ieškoti dabar). Ji priima kelis numerius, atskirtus kableliais, tarpais arba naujomis eilutėmis.

## JD Logistics sekimo būsenų paaiškinimas

Tarptautinis JD sekimas pateikia kiekvieną etapą anglų kalba su vieta, kur jis įvyko. Tai etapai, kuriuos Peek matė pačios JD žodžiais tokia tvarka, kokia juos pereina siunta iš vieno iš užsienyje esančių JD sandėlių:

| JD nurodo | Peek būsena | Ką tai reiškia jums |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier“ | Jūsų užsakymas buvo surinktas JD sandėlyje, kuriame jau buvo laikomos pardavėjo prekės. |
| `Weighed at Warehouse.` | „Received by carrier“ | Pasverta tame pačiame sandėlyje prieš išvykstant. |
| `Departed from Warehouse.` | „In transit“ | Išvyko iš JD sandėlio. |
| `Handed over to Carrier` | „In transit“ | JD perdavė ją vežėjui, pristatančiam netoli jūsų. |
| `Shipping Label Created` | be pakeitimų | To vežėjo etiketė, perduota per JD. Siuntos būsena lieka tokia pati. |
| `Arrived at GOFO Regional Hub` | „In transit“ | JAV: GOFO Express, vežėjas, kurį JD istorija rodo ten pristatant, nuskenavo ją savo centre. |

**Siunta iš Kinijos** pereina kitus etapus šia tvarka. Pirmiausia `Shipment Picked up` (paimta iš parduotuvės), paskui `Arrived at Warehouse`, `Weighed at Warehouse` ir `Consolidation Completed` JD sandėlyje Kinijoje, kuriame ji laikoma iki išvykimo: visi rodomi kaip „Received by carrier“. Konsoliduota reiškia supakuota su kitomis siuntomis skrydžiui, o ne pristatyta. Tada visi kaip „In transit“: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (eksporto muitinės formalumai baigti), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD rašyba: muitinės tarpininkavimo agentūra atsiėmė išmuitintą siuntą, ne jūs) ir `Handover to local carrier`. JAV pagal JD kodus seka GOFO etapai: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (pakrauta GOFO centre) ir `Arrived at GOFO Delivery Station` („In transit“), tada `Out for Delivery` („Out for delivery“).

**Vietinio vežėjo numeris.** JD sekiklyje siuntos iš Kinijos eilutė `Departed from Warehouse.` baigiasi tekstu „Tracking no“ ir numeriu, kurį siuntai suteikė šalia jūsų pristatantis vežėjas (JAV – GOFO numeris, prasidedantis GFUS). Peek pašalina tą numerį iš eilutės, bet juo užklausia to vežėjo sekiklį, kai numerio forma nurodo vežėją, kaip GFUS ir 14 skaitmenų nurodo GOFO. Kai tik GOFO parodo bent tokį pat naują nuskaitymą kaip naujausias JD, Peek seka siuntą ten, išsaugo JD etapus istorijoje ir prie siuntos rodo „Delivery with GOFO Express“. Numerį, kurio Peek negali susieti su vežėju, patikrinkite vietinio vežėjo svetainėje.

Kitus JD etapus Peek atpažįsta pagal kodą, kurį JD suteikia kiekvienam: užsakymas sukurtas („Label created“); muitinis įforminimas pradėtas („At customs“); muitinis įforminimas baigtas, iškrovimas arba pakrovimas rūšiavimo centre, iškrovimas paskirties padalinyje ir siunta, išsiųsta į užsienio rūšiavimo centrą arba į jį atvykusi („In transit“); JD kurjeris pakeliui pas jus („Out for delivery“); pasirašyta gavus („Delivered“). Kiekvienoje eilutėje išlieka pačios JD žodžiai. JD pristatymo eilutėje nurodomas kurjerio vardas ir telefono numeris: Peek abu praleidžia.

**Eilutės iš kiniško JD sekiklio.** Siuntai Kinijos viduje eilutės pateikiamos kinų kalba. Tarp jų: `京东快件已取件` (paimta iš siuntėjo), `已到达【…】` (atvyko į laužtiniuose skliaustuose nurodytą vietą: rūšiavimo centrą arba pristatymo skyrių prieš kurjerio maršrutą), `正在派送中` (vežama pristatyti) ir `已送达` (pristatyta).

## JD Logistics pristatymas JAV, Jungtinėje Karalystėje, Kanadoje ir Australijoje

**Siuntos iš Kinijos.** JD paslauga Cross-Border Parcels, skirta iš Kinijos siunčiantiems internetiniams pardavėjams, apima JAV, Jungtinę Karalystę, Australiją, Kanadą, Meksiką ir Rusiją. Pardavėjai renkasi standartinį, skubų arba ekonominį siuntimą. JD išskraidina siuntas, tada perduoda jas vietiniams partneriams galutiniam pristatymui, kuris, pasak JD, vidutiniškai trunka 3–6 darbo dienas. Šių partnerių ji neįvardija. JAV JD istorija rodo, kad pristato [GOFO Express](carrier:gofo), o GOFO etapai pasirodo pačiame JD sekime.

**Siuntos iš JD sandėlio netoli jūsų.** JD taip pat valdo sandėlius užsienyje: be kita ko, JAV (Niu Džersyje, Los Andžele ir Atlantoje), Anglijoje ir Sidnėjuje. Ten atsargas laikantis pardavėjas gali išsiųsti jūsų užsakymą iš jūsų šalies vidaus: tuomet istorijoje pirmiausia rodomi `Picking Completed.` ir `Weighed at Warehouse.`. Siunta iš Kinijos vietoj to prasideda nuo `Shipment Picked up`.

JD puslapiuose nenurodoma, kiek pristatymo bandymų atlieka vietinis vežėjas ir kur laukia nepristatyta siunta: tai priklauso nuo vežėjo jūsų šalyje. Žr. [praleistas pristatymas](guide:missed-delivery).

**Muitinė.** Siunta iš Kinijos praeina muitinę jūsų šalyje. JD tarptautinio skubaus siuntimo iš Kinijos taisyklėse teigiama, kad muitinimo metu gali atsirasti muitai ir mokesčiai, kuriuos sumoka siuntėjas arba gavėjas, ir kad siuntimo mokestis jų neapima. Paklauskite parduotuvės, ar jūsų kaina juos apėmė. Daugiau žr. [muitinėje sulaikytos siuntos](guide:customs).

## JD Logistics siunta neatsinaujina, dingo arba buvo grąžinta

**Kol kas nieko.** Jei JD sekiklis pagal numerį nieko neranda, patikrinkite jį su pardavėju. Peek rodo „Waiting for JD Logistics“ ir toliau tikrina.

**Dienomis jokio atnaujinimo.** Kai siunta, esanti būsenoje „Label created“, „Received by carrier“ arba „In transit“, 4 dienas neturėjo naujo nuskaitymo, Peek pažymi, kad siuntos dažnai nutyla ilgų skrydžių metu, muitinėje ar per savaitgalį (po trijų savaičių be nuskaitymo vietoj to pataria kreiptis į pardavėją), ir prideda nuorodą „Get help from JD Logistics“ į JD kontaktų puslapį (kai perima GOFO – „Get help from GOFO Express“ ir GOFO klientų aptarnavimo puslapį). Siunta, kuri vis dar yra būsenoje „Label created“, negauna nė vienos iš šių pastabų: Peek rašo „The sender hasn’t handed it to JD Logistics yet.“. Daugiau žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntų iš Kinijos sekimas](guide:tracking-from-china).

**Vėluoja arba dingo.** JD užsakė pardavėjas, todėl pirmiausia klauskite pardavėjo. Tarptautinio skubaus siuntimo iš Kinijos taisyklėse JD važtaraštyje nurodytą numatomą pristatymo laiką vadina tik orientaciniu: vėluojant JD negrąžina siuntimo mokesčio ir nemoka kompensacijos. Žr. [dingusios siuntos](guide:lost-parcel).

**Grąžinta.** JD tarptautinio skubaus siuntimo iš Kinijos taisyklės nesiūlo grąžinimo paslaugos siuntai palikus žemyninę Kiniją. Norėdami grąžinti užsakymą, paklauskite parduotuvės, kaip tai padaryti. Žr. [grąžinta siuntėjui](guide:returned-to-sender).

**Pristatyta, bet jos nėra.** Paklauskite parduotuvės, patikrinkite pas kaimynus ir pastato registratūroje bei žr. [pristatyta, bet negauta](guide:delivered-not-received).

## JD Logistics klientų aptarnavimas ir kontaktai

Tarptautinis JD [puslapis Contact Us](https://www.jingdonglogistics.com/contact) pateikia klientų aptarnavimą pagal šalį su darbo valandomis:

- **Jungtinės Valstijos**: org.cs.us1@jd.com, pirmadieniais–penktadieniais, 8:00–17:00.
- **Jungtinė Karalystė**: org.cs.eu1@jd.com, pirmadieniais–penktadieniais, 9:00–18:00, tas pats klientų aptarnavimas kaip Vokietijai, Nyderlandams ir Prancūzijai.
- **Australija**: +61 (02) 87239755 ir org.cs.intl1@jd.com, pirmadieniais–penktadieniais, 9:00–18:00.

JD nenurodo šių valandų laiko juostos, nedirba per valstybines šventes ir nenurodo kontaktų Kanadai ar Airijai. Kinijoje JD karštoji linija yra 950616, JD angliškame puslapyje International Express užrašyta 0086 950616; [jdl.com puslapyje Contact Us](https://www.jdl.com/en/contactUs) taip pat yra mygtukas „Online Consultation“. Dėl paties užsakymo klauskite parduotuvės: JD užsakė pardavėjas, ne jūs.

## Sekite JD Logistics siuntą su Peek

[Peek](/) iš karto atpažįsta JD Logistics iš aukščiau esančios lentelės JD… formų. VG numeris taip pat atitinka La Poste formą: Peek patikrina jį La Poste ir kitose sekimo tarnybose, o jei jos neranda, bakstelėkite „Change“ ir pasirinkite JD Logistics. jingdonglogistics.com sekimo nuoroda su `waybillCodes=` priskiria siuntą JD Logistics, kad ir kokį numerį ji turėtų; iš jdl.com nuorodos Peek paima numerį tik tada, kai jis atitinka vieną iš JD… formų. Jei jūsų JD numeris atrodo kitaip, vis tiek jį įklijuokite: Peek seka daugiau nei 4 500 vežėjų. Tada bakstelėkite „Change“ ir pasirinkite JD Logistics skiltyje „All carriers“ (paieška pagal Jingdong arba 京东物流 jį taip pat randa) arba naudokite „Change carrier“ jau pridėtai siuntai.

Peek skaito tarptautinį JD sekimą: būseną, kiekvieną etapą JD žodžiais su miestu ir šalimi (anglų kalba, net kai JD šalį rašo kiniškai) bei pristatymo laiką. Laikai nuskaitomi pagal nuskaitymą atlikusios vietos laikrodį ir rodomi jūsų įrenginio laiko juosta; peektracker.com svetainėje bei iPhone ir Android programėlėse eilutė po istorija įvardija tą juostą. Peek nerodo numatomos pristatymo datos JD siuntoms. Ji praleidžia gavėjo duomenis ir pristatymo nuotraukas, kurių gali būti JD sekime, kurjerio vardą ir telefono numerį bei vietinio vežėjo numerį išvykimo eilutės pabaigoje.

Kinijos viduje esančių siuntų JD numeriams (JD ir 13 skaitmenų, prasidedančių 0; JDJ, JDK, JDV arba JDX ir 12 skaitmenų; JDVA, JDVB, JDVC arba JDAZ ir 11) Peek vietoj tarptautinio atidaro kinišką JD sekiklį svetainėje jdl.com. JDW ir 12 skaitmenų arba JDAP ir 11 atveju skaito tik tarptautinį sekiklį; kitiems JD numeriams – pirmiausia tarptautinį, o tada kinišką, kai pirmasis nieko neturi. Peek rodo kiniškas eilutes kinų kalba, be kurjerio vardo, telefono numerio ar pasirašiusiojo vardo. Kiniškas JD sekiklis dažnai prašo patikros, kurios Peek negali praeiti: tuomet Peek tam numeriui jį palieka ramybėje 6 valandoms ar ilgiau, iki paros, tad jei siunta Kinijos viduje Peek sistemoje nieko nerodo, patikrinkite ją jdl.com. Tuščias JD atsakymas neįrodo, kad numeris klaidingas: Peek tikrina toliau.

Kol siunta atidaryta arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes (kas 5, kai reikia atidaryti kinišką JD sekiklį) nuo 6:00 vietos laiku dieną, kai JD nuskenuoja siuntą kaip išvežtą pristatymui, kol atsako pats JD sekiklis; kitu atveju kas valandą. Vien per sekimo tarnybas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną, kai siunta išvežta pristatymui, kol ji atidaryta arba įjungti pranešimai. Kai pristatymą perima kitas vežėjas, Peek laikosi siuntą pristatančio vežėjo ritmo. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Ji gali pranešti apie „Every scan“, „Important steps“ arba „Delivery only“. Ji negali susisiekti su JD ar parduotuve už jus.

## Klausimai apie JD Logistics sekimą

### Ar JD Logistics patikima?

Taip. JD.com pradėjo kurti savo nacionalinį logistikos tinklą 2007 m., įsteigė JD Logistics kaip verslo grupę 2017 m. ir 2021 m. gegužę įtraukė ją į Honkongo vertybinių popierių biržą (akcijų kodas 2618). 2026 m. birželio 30 d. jos teigimu ji turėjo daugiau nei 1 600 nuosavų sandėlių ir dar 2 000 valdomų trečiųjų šalių 26 rinkose.

### Kaip sekti JD Logistics siuntą?

Svetainėje jingdonglogistics.com/Tracking arba jdl.com siuntai Kinijos viduje. Arba įklijuokite numerį į aukščiau esantį laukelį.

### Kas pristato JD Logistics siuntas JAV?

JD neįvardija savo vietinių partnerių. JAV JD istorija rodo, kad pristato GOFO Express: po `Handed over to Carrier` arba `Handover to local carrier` pačiame JD sekime seka tokie etapai kaip `Arrived at GOFO Regional Hub` ir `Arrived at GOFO Delivery Station`. Kai JD išvykimo eilutėje nurodomas GOFO GFUS numeris, Peek seka siuntą ir GOFO sekiklyje, kai tik GOFO ją nuskenuoja.

### Kodėl neatsinaujina mano JD Logistics sekimas?

JD dar neturi duomenų pagal šį numerį, siunta skrenda arba yra muitinėje, arba vietinis vežėjas dar nepranešė. Po 4 dienų be nuskaitymo klauskite pardavėjo arba savo šalies JD klientų aptarnavimo. Siuntai Kinijos viduje patikrinkite jdl.com.

### Kaip susisiekti su JD Logistics?

Per puslapį Contact Us svetainėje jingdonglogistics.com, kuriame nurodytas klientų aptarnavimas ir valandos JAV, Jungtinei Karalystei, Australijai ir kitoms šalims, bet ne Kanadai ar Airijai. Kinijoje – per jdl.com puslapį Contact Us. Dėl savo užsakymo pirmiausia klauskite parduotuvės.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – angliškas sekiklis, iki 100 numerių, atskirtų tarpais, Enter arba „Track“
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – JD.com logistikos verslas, HKEX 2618, JoyLogistics ir JoyExpress, sandėliai ir rinkos 2026 m. birželio 30 d.
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – klientų aptarnavimo el. paštai, Australijos numeris, darbo valandos ir nedarbo dienos pagal šalis, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – aptarnaujamos šalys, siuntimo parinktys, skrydžiai, galutinio pristatymo partneriai, 3–6 darbo dienos
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – sandėliai JAV
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – sandėlis Anglijoje
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – sandėliai Sidnėjuje
- [JDL: 运单查询 (važtaraščio paieška)](https://www.jdl.com/orderSearch) – kiniškas sekiklis, važtaraščio arba pakuotės numeris, keli numeriai
- [JDL: 服务细则 (paslaugų taisyklės)](https://www.jdl.com/serviceDetails) – tarptautinis skubus siuntimas: muitai ir mokesčiai, terminas tik orientacinis, nėra grąžinimo išvykus į užsienį
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – skubus siuntimas iš Kinijos gavėjams užsienyje, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – karštoji linija 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, įtraukimas į Honkongo biržą 2021 m. gegužę
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numerių formos ir nuorodos, JD etapų formuluotės ir kodai, GOFO JD istorijoje, ką Peek skaito ir ko nerodo, kiniškas JD sekiklis ir kurie numeriai jį atidaro, perdavimas GOFO
:::
