---
title: Yanwen siuntos sekimas: UL…YP formatas ir kas pristato
description: Sek Yanwen siuntą (UL…YP, UK…YP, BYS ar YW numeriai): ką reiškia kiekvienas statusas, koks vietinis kurjeris pristato, terminai ir Yanwen kontaktai.
slug: yanwen-siuntos-sekimas
published: 2026-10-11
updated: 2026-11-27
---

Sekimo numeris iš dviejų raidžių (dažnai `UL` arba `UK`), 9 skaitmenų ir `YP` pabaigoje — arba `BYS` plius 9 skaitmenys — priklauso Yanwen, Kinijos logistikos bendrovei, įkurtai Pekine 1998 m., kuri siunčia internetinius užsakymus į užsienį ir perduoda juos vietiniam vežėjui paskutinei myliai. Savo siuntą gali sekti Yanwen svetainėje [track.yw56.com.cn](https://track.yw56.com.cn/en/index) arba aukščiau esančiame laukelyje; numerį pateikia parduotuvė arba prekyvietė tavo užsakymo pristatymo duomenyse.

## Yanwen sekimo numeris: kaip jis atrodo

Yanwen neskelbia numerio pavyzdžio ir pagalbos puslapio gavėjams. Formatai, kuriuos turi Yanwen siuntos, su išgalvotais skaitmenimis:

| Numeris | Kam priklauso |
| --- | --- |
| `BYS123456789` | BYS ir 9 skaitmenys: Yanwen. |
| `UL000000005YP` | Dvi raidės, 9 skaitmenys, tada YP: Yanwen. UL ir UK yra dažnos pradžios. |
| `YWABC123456789012` | YW, trys raidės ir 12 skaitmenų: JAV pristatomos siuntos paskutinės mylios numeris. |
| `RR000000005CN` | Tokia pati pašto tipo forma su galūne CN: [China Post](carrier:china-post), ne Yanwen. |
| `YT1234567890123456` | Ne Yanwen, o [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Ne Yanwen, o [Cainiao](carrier:cainiao), AliExpress logistikos nuoroda. |

Yanwen pašto tipo numeris visada baigiasi YP; bet kuri kita galūnė priklauso kitam paštui. Yanwen rezultatų puslapyje rodomi du numeriai: „Tracking Number“, kuris yra Yanwen numeris, ir „Last Mile Tracking“, kuris priklauso tavo šalyje pristatančiam vežėjui. Jei parduotuvė davė tą vietinį numerį, Yanwen svetainė atsako ir į jį. Jei nerandi jokio numerio, paprašyk jo parduotuvės.

Yanwen svetainė vienu metu priima iki 100 numerių, tačiau savitarnos sekimas apima tik pastarųjų metų važtaraščius. Ji neseka China Post produktų.

## Yanwen sekimo statusų paaiškinimas

Yanwen sekimo svetainė veikia tik anglų ir kinų kalbomis, o pačios Yanwen skenavimo eilutės abiejose versijose yra anglų kalba. Eilutės, kurias mato gavėjai, tokia tvarka, kokia siunta jas praeina:

| Yanwen rašo | Ką tai reiškia tau |
| --- | --- |
| `Order processed by shipper` | Pardavėjas užregistravo siuntą. Yanwen siuntos dar neturi. |
| `Yanwen Pickup Scan` | Yanwen turi siuntą Kinijoje. |
| `Yanwen facility - Outbound` | Ji išvyko iš Yanwen rūšiavimo centro. |
| `Tendered for Delivery` | Perduota kelionei į užsienį, praėjus kelioms minutėms po išvykimo iš Yanwen rūšiavimo centro ir prieš eksporto muitinę. Nepaisant žodžių, tai ne pristatymo maršrutas. |
| `International shipment release - Export` | Eksporto muitinė Kinijoje baigta. |
| `Port of departure - Departure` | Perduota oro linijoms ir išskridusi. |
| `Port of destination - Arrival` | Atvyko į tavo šalį arba šalia jos. |
| `International shipment release - Import` | Importo muitinė ją išleido. |
| `Batch delivery to carrier` | Perduota vietiniam vežėjui. Toliau eina jo skenavimai. |
| `Parcel is out for delivery.` | Pakeliui pas tave (pačios Yanwen JAV paslauga). |
| `<User not at home>` | Pristatymo bandymas nepavyko, kaip perdavė vietinis vežėjas. |
| `Delivered.` | Pristatyta, vieno vietinio vežėjo žodžiais. |

`Order Submited.` ir `Waybill Generated` reiškia tą patį, ką ir pirmoji eilutė: egzistuoja tik etiketė, o siunta galbūt dar neišvyko iš pardavėjo. `Shipping Order Created.` yra partnerio užsakymo pranešimas: Peek palieka tą etapą, kurį siunta jau turėjo. `Pick up by local carrier at destination port` reiškia tą patį, ką ir `Batch delivery to carrier`. Po to eilutės priklauso pačiam vietiniam vežėjui, kartais su šalies priešdėliu ar sandėlio pavadinimu skliaustuose: pavyzdžiui, USPS `Out for Delivery` arba `Delivered, In/At Mailbox`. Vieno vietinio vežėjo eilutės ateina didžiosiomis raidėmis, be jo pavadinimo: `ARRIVE TRANSITHUB` (jo tranzito centras), `TASK ASSIGNED` (jo pristatymo užduotis) ir `ORDER SORTED` (jo rūšiavimas), Peek sistemoje visos „In transit“. Italijoje `First parcel scan along Poste Italiane’s logistic network` yra pirmasis Poste Italiane skenavimas po Yanwen perdavimo, o ne naujas paėmimas („In transit“). USPS eilutė `Shipping Label Created, USPS Awaiting Item` gali pasirodyti siuntai dar esant Kinijoje: tai tik USPS etiketės įrašas, todėl Peek palieka buvusį siuntos etapą ir nerodo tam vietos. DHL eilutė `The recipient has selected a Packstation as the new delivery address.` taip pat gali pasirodyti siuntai dar esant Kinijoje: ji tik užfiksuoja, kad pristatymui pasirinkai DHL Packstation, ir Peek ją traktuoja taip pat.

Kai kurios siuntos po `Yanwen facility - Outbound` perduodamos China Post. Tada Yanwen persiunčia China Post skenavimus kinų kalba, paaiškintus [China Post](carrier:china-post) puslapyje; `中国邮政已收取邮件` yra pats perdavimas. `【…】退回，备注:安检退回` reiškia, kad rūšiavimo centras grąžino siuntą per saugumo patikrą ir ją sutvarko prieš siųsdamas toliau: tai nėra grąžinimas pardavėjui. Peek tai rodo kaip „Needs attention“.

Virš skenavimų Yanwen kiekvieną siuntą priskiria kategorijai. `Info_Received` yra etiketės etapas. `In_Transportation` apima viską nuo skrydžio iki muitinės ir vietinės atkarpos. `End_of_Tracking` reiškia, kad Yanwen nustojo sekti siuntą: tai nieko nepasako apie tai, kur siunta yra, ir nėra nei pristatymas, nei praradimas. `Not_Found` su eilute `No information was found` reiškia, kad Yanwen nieko neturi pagal tą numerį. Pristatytos siuntos eilutėje nurodoma, kiek dienų truko kelionė, pavyzdžiui, „Delivered（7d）“.

## Yanwen pristatymas, atsiėmimas ir nepavykęs pristatymas

Yanwen Europoje pati nepristato: ji nurodo, kad dirba „su vietiniais vežėjais paskutinės mylios siuntų pristatymui įvykdyti“. Kai ji nurodo tą vežėją, rezultatų puslapyje rodomas pastabų langelis su „Distributor“, „Distributor Website“ ir „Contact Number“. Kai kurioms siuntoms tas langelis yra tuščias.

Kas pristato, priklauso nuo šalies ir parduotuvės pasirinktos paslaugos. Pavyzdžiui, Yanwen paslaugų sąraše minimos JK linijos per [Royal Mail](carrier:royal-mail), Yodel, Hermes ir [Evri](carrier:evri). JAV siuntas, sekamas Yanwen svetainėje, pristatė [USPS](carrier:usps), [UniUni](carrier:uniuni) arba YanwenExpress — JAV paskutinės mylios įmonė, kurios svetainėje nenurodoma, ar ji susijusi su Yanwen (žr. [YWE](carrier:ywe)), o Kanadoje — Emile arba UniUni. Australijoje Yanwen atvykimo uoste partijomis perduoda siuntas [J&T Express Australia](carrier:j-and-t-au); tada J&T skenavimai rodomi Yanwen istorijoje, o Peek rodo J&T paėmimą kaip „In transit“.

Pristatymo bandymai, pranešimų lapeliai, pristatymo perkėlimas ir siuntos laikymo trukmė priklauso nuo vietinio vežėjo taisyklių: Yanwen jų neskelbia. `Available_For_Pick_Up` reiškia, kad siunta laukia atsiėmimo punkte; `Undelivered` reiškia, kad pristatymas nepavyko. Naudok „Last Mile Tracking“ numerį ir kontaktus pastabų langelyje, kad paprašytum to vežėjo naujo pristatymo.

Rezultatų puslapyje kiekvienas skenavimas rodo savo GMT poslinkį.

## Yanwen siunta neatnaujinama, prarasta arba grąžinta

**Dar nėra sekimo.** Kol siunta yra būsenoje `Info_Received`, pardavėjas sukūrė etiketę, bet galbūt dar neperdavė siuntos. Paklausk parduotuvės, kada ji išsiųsta.

**Užstrigo kelioms dienoms.** Kai siunta jau pas vietinį vežėją, patikrink paties vietinio vežėjo sekimą su „Last Mile Tracking“ numeriu. Daugiau — [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Pristatyta, bet jos nėra.** Pristatymą atliko vietinis vežėjas, tad pradėk nuo jo, o tada kreipkis į parduotuvę. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Prarasta, sugadinta arba grąžinta.** Yanwen neskelbia pretenzijų tvarkos, termino ar kompensacijos gavėjams. Jos svetainės skirtos pardavėjams, o sutartį su Yanwen turi parduotuvė ar prekyvietė, todėl prašyk jos grąžinti pinigus arba išsiųsti naują siuntą. `Exception` ir `Returned` yra Yanwen kategorijos šiems atvejams.

**Senesnės siuntos.** Važtaraščiai po metų išnyksta iš savitarnos sekimo; Yanwen pranešime nurodoma, kad karštosios linijos darbuotojas vis dar gali juos patikrinti.

## Yanwen kontaktinis numeris ir klientų aptarnavimas

Yanwen nurodo šiuos kanalus:

- **Karštoji linija**: 400-108-5656, nuo pirmadienio iki šeštadienio, 9:00–18:00, pagal kinų kalbos kontaktų puslapį. 400 numeris yra Kinijos paslaugų numeris; Yanwen nenurodo, ar jis veikia iš užsienio ir kokiomis kalbomis kalbama.
- **El. paštas**: marketing@yw56.com.cn, vienintelis adresas jos angliškoje svetainėje. Yanwen nevadina jo pagalbos adresu.
- **Kiti kanalai**: internetinis pokalbis dešiniajame apatiniame yw56.com.cn kampe, klientų portalas ir WeChat paskyra — visa tai kinų kalba ir skirta pardavėjams.
- **Paskutinė mylia JAV**: YanwenExpress klientų aptarnavimo puslapyje nenurodomas nei telefono numeris, nei el. pašto adresas.

Yanwen neskelbia kontaktų jokiai Europos šaliai. Dėl užsakymo greičiau kreiptis į parduotuvę ar prekyvietę; dėl paties pristatymo naudok pastabų langelyje nurodytą vežėją ir numerį.

## Sek Yanwen siuntą su Peek

[Peek](/) iškart atpažįsta BYS numerius, YP numerius ir JAV YW numerius. YP numeris su klaidingu kontroliniu skaitmeniu neatpažįstamas kaip Yanwen: pasirink Yanwen per „Change“. Nuoroda iš track.yw56.com.cn su `nums=` skaitoma kaip Yanwen, kad ir koks numeris joje būtų, todėl veikia ir vietiniam numeriui.

Ji rodo statusą, istoriją su kiekvieno skenavimo miestu ar regionu žemėlapyje, pristatymo laiką, paskirties šalį ir vietinį vežėją su jo numeriu („Delivery with“ tas vežėjas arba „Announced to …, not received yet“, kol tas vežėjas turi tik siuntos pranešimą be savo skenavimo). Kai Yanwen nurodo vietinį vežėją iš Peek sąrašo ir numeris jam tinka, Peek užklausia to vežėjo ir pereina prie jo, kai tik jis parodo naujesnę pažangą. Yanwen nepateikia numatomos pristatymo datos; Peek nerodo atsiėmimo punkto ir pašalina užsakymo nuorodas, kontaktus bei pašto kodus.

Skenavimo laikai nuskaitomi su Yanwen GMT poslinkiais ir rodomi tavo įrenginio laiko juostoje, o pasikartojantys skenavimai pašalinami. Persiųstas USPS žingsnis `In Transit to Next Facility` su vidurnakčio laiku rodo tik savo dieną, nes USPS tuos žingsnius datuoja tik diena. `Delivered` ir `Out for delivery` rodomi Peek žodžiais; kitos eilutės taip, kaip parašytos, įskaitant `Delivered.`. Kol laikai siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes nuo 6:00 vietos laiku tą dieną, kai siunta iškeliauja į pristatymą, kol atsako pačios Yanwen sekimas; kitu atveju kas valandą. Per sekimo paslaugas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių pristatymo dieną esant tai pačiai sąlygai. Kai pristatymą perima kitas vežėjas, Peek seka to vežėjo tempu. Ji gali pranešti apie kiekvieną skenavimą, tik svarbius žingsnius arba „Delivery only“. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Ji negali susisiekti su Yanwen ar parduotuve už tave.

## Klausimai apie Yanwen sekimą

### Ką reiškia sekimo numeris, kuris baigiasi YP (kaip UL…YP)?

Dvi raidės (dažnai `UL` arba `UK`), 9 skaitmenys ir `YP` yra Yanwen pašto tipo sekimo formatas — `YP` reiškia Yanwen, o ne kokios nors šalies paštą. Yanwen pasirūpina kelione iš Kinijos ir perduoda siuntą vietiniam vežėjui tavo šalyje, kuris gali priskirti antrą paskutinės mylios sekimo numerį.

### Kur yra mano Yanwen siunta?

Naujausias skenavimas rodo jos etapą ir, kai užfiksuota, miestą arba regioną. Kai tik pasirodo `Batch delivery to carrier`, siuntą turi vietinis vežėjas tavo šalyje: patikrink Yanwen rezultatų puslapį arba Peek dėl to vežėjo pavadinimo ir paskutinės mylios sekimo numerio.

### Ką reiškia Yanwen facility - Outbound?

Siunta išvyko iš Yanwen rūšiavimo centro Kinijoje. Toliau eina `Arrived at domestic terminal station`, eksporto muitinė (`International shipment release - Export`) ir tarptautinis skrydis.

### Ar Yanwen patikima?

Taip. Yanwen yra 1998 m. Pekine įkurta logistikos bendrovė, 2015 m. tapusi rekomenduojamu logistikos tiekėju AliExpress ir eBay, siunčianti tarptautines siuntas, kurių paskutinę mylią atlieka vietiniai vežėjai.

### Kiek laiko Yanwen pristato siuntą?

Yanwen neskelbia pristatymo terminų gavėjams, todėl vadovaukis pristatymo prognoze, kurią parduotuvė ar prekyvietė rodo prie tavo užsakymo. Savitarnos sekimas apima pastarųjų metų važtaraščius; apie siuntas iš Kinijos bendrai žr. [siuntos iš Kinijos sekimas](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – sekimo svetainė, kalbos, rezultatų stulpeliai, kategorijos, pastabų langelis, karštoji linija
- [Yanwen: 燕文追踪 (sekimas, kinų k.)](https://track.yw56.com.cn/) – skenavimai anglų kalba, China Post pranešimas
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – bendrovė, 1998 Pekinas, paskutinė mylia su vietiniais vežėjais, karštoji linija, el. paštas
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress ir eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – karštoji linija, el. paštas
- [Yanwen: 联系我们 (kontaktai)](https://www.yw56.com.cn/webfile/联系我们/) – karštosios linijos darbo laikas, paslaugų linijos per Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (oficialūs sekimo kanalai)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 numerių, vienerių metų riba, paieška telefonu, pokalbis, portalas, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – paskutinės mylios pristatymas JAV
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – nėra telefono numerio ar el. pašto adreso
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ką rodo Peek, J&T Express Australia skenavimai po partinio perdavimo, DHL Packstation pranešimas, vietinio vežėjo skenavimai didžiosiomis raidėmis, pirmasis Poste Italiane skenavimas
:::
