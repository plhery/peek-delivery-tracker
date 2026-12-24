---
title: CNE Express sekimas: 3A5V numeriai, būsenos ir kontaktai
description: Sekite CNE Express (递一物流) siuntą iš Kinijos: 3A5V… formatas, Arrived at destination ir muitinės būsenos, vietiniai partneriai, terminai ir kontaktai.
slug: cne-express-siuntos-sekimas
published: 2026-12-05
updated: 2026-12-25
---

Sekite CNE Express (递一物流, CNE EXPRESS CO LTD, įkurta Šanchajuje 2003 m.) siuntą iš Kinijos įklijuodami jos `3A5V` + 9 skaitmenų numerį į laukelį viršuje arba [CNE sekimo puslapyje anglų kalba](https://www.cne.com/en/track). CNE gabena tarptautinius užsakymus eBay, Walmart, TikTok, Temu ir SHEIN pardavėjų užsakymu, o galutinį pristatymą perduoda vietiniams partneriams, tokiems kaip USPS, Royal Mail, DHL, La Poste, Evri, GLS ar DPD — patikrinkite `Last mile number` skiltyje `Shipment Information` CNE sekimo puslapyje arba leiskite Peek automatiškai sekti atpažintus perdavimus.

## CNE Express sekimo numeris: kaip jis atrodo

CNE neskelbia oficialaus numerių formato. Forma, kurią Peek atpažįsta kaip CNE, su išgalvotais skaitmenimis:

| Numeris | Kas tai |
| --- | --- |
| `3A5V482910573` | 3A5V ir 9 skaitmenys: CNE Express numeris. |
| `3A5V48291057` | Tik 8 skaitmenys: neatitinka CNE formos. Peek nenurodo CNE, o forma netinka jokiam vežėjui, todėl pridėjus siuntą Peek ieško numerio per sekimo paslaugas. Patikrinkite, ar netrūksta skaitmens. |

Mažosios raidės, tarpai ir brūkšneliai Peek sistemoje nesvarbūs. CNE sekimo puslapis priima kelis numerius vienu metu, atskirtus tarpais arba kableliais.

**Kur jį rasti.** Pardavėjo išsiuntimo el. laiške arba savo užsakymo puslapyje. Jei nerandate, žr. [kaip rasti sekimo numerį](guide:find-tracking-number) arba vadovus apie [Temu užsakymus](guide:temu-orders) ir [SHEIN užsakymus](guide:shein-orders).

**Kiti numeriai.** Skiltyje `Shipment Information` CNE sekimo puslapis taip pat gali rodyti pardavėjo `Order number` ir `Last mile number`: pristatančio vežėjo numerį jūsų siuntai kartu su jo svetaine ir telefono numeriu.

**CNE pašto siuntos.** CNE taip pat parduoda China Post paslaugas, tokias kaip International E-packet ir China Post Packet. Dėl China Post formato numerio žr. [China Post](carrier:china-post).

## CNE Express sekimo būsenų paaiškinimas

CNE sekimo puslapis virš kiekvienos siuntos eilučių pateikia bendrą būseną. Anglų kalba, kaip jas žymi CNE:

| CNE būsena | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Shipping` | Pakeliui. | naujausios eilutės būseną |
| `Customs inspection` | Sulaikyta muitinėje (扣关 kiniškame CNE puslapyje). | "At customs" |
| `Delivered` | Pristatyta. | "Delivered" |
| `Invalid address`, `Lost`, `Exception`, `Destroyed` | Neteisingas adresas, dingusi ar sunaikinta siunta arba kita problema. | "Needs attention" |
| `Returned` | Grąžinta pardavėjui. | "Returned to sender" |
| `Not delivered` | Kiniškame CNE puslapyje rašoma 未发送, „neišsiųsta“: siunta dar neišvyko. | naujausios eilutės būseną |

Taip pat gali pasirodyti `Time out` ir `Unknown`: tokiu atveju Peek remiasi įrašų eilutėmis. Kiekvienoje eilutėje pateikiamas laikas, CNE formuluotė ir vieta. Eilutės, kurias mato gavėjai, įprasta siuntos kelionės tvarka:

| CNE nurodo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Parcel Infomation Received` | Pardavėjas perdavė CNE siuntos duomenis (rašybos klaida yra CNE). CNE dar neturi siuntos. | "Label created" |
| `Picked Up by Courier` | CNE paėmė siuntą iš pardavėjo Kinijoje. | "Received by carrier" |
| `Arrived at CNE Facility`, `Inbound scan`, `Shipment Processed`, `Shipment Loaded` | CNE padalinyje: nuskenuota, surūšiuota, pakrauta. | "In transit" |
| `Departed CNE Facility`, `Departure Scan`, `Depart From Local Facility` | Išvyko iš padalinio. | "In transit" |
| `Arrived Export Airport`, `Released From Export Customs` | Kinijos oro uoste, tada perėjo žemyninės Kinijos eksporto muitinę. Ne jūsų šalies muitinė. | "In transit" |
| `Shipment Departed From Original Country` | Skrydis išvyko iš Kinijos. | "In transit" |
| `Arrived At Transit Airport`, `Shipment Depart From Transit Airport` | Tarpinis sustojimas pakeliui. | "In transit" |
| `Arrived at Import Airport`, `Arrived at destination` | Nusileido jūsų šalyje. Rūšiavimas ir muitinė dar laukia: siunta dar nėra jūsų vietiniame pristatymo skyriuje. | "In transit" |
| `The shipment is picked up by customs broker` | Muitinės tarpininkas paėmė siuntą importo įforminimui. | "At customs" |
| `Released From Import Customs`, `Pickup from airport` | Perėjo importo muitinę, tada paimta iš oro uosto. | "In transit" |
| `Handled by local carrier` | CNE perdavė ją vežėjui, pristatančiam jūsų šalyje. Toliau seka to vežėjo priėmimo nuskaitymas. | "In transit" |
| `Arrived At The Delivery Company`, `Your shipment has arrived at sorting center`, `Your shipment is in process at sorting center`, `Parcel Unloaded From Container` | Pas pristatantį vežėją arba rūšiavimo centre prieš jį. | "In transit" |
| `Your shipment has been processed at sorting center and ready for shipping`, `Your shipment has departed from the transit origin`, `Your shipment has arrived at the transit destination` | Surūšiuota jūsų šalyje ir išsiųsta į vietinę pristatančio vežėjo stotį prieš išvežiojimą. Šis „transit“ yra paskutinis etapas, o ne sustojimas užsienyje. | "In transit" |
| `On Board with Courier` | Kurjerio automobilyje: išvežta pristatyti. | "Out for delivery" |
| `Your shipment delivery attempt failed [Recipient not at home]` | Kurjeris nieko nerado namuose. Pristatyti bus bandoma dar kartą. | "Delivery attempted", arba "Needs attention", kol CNE būsena rodo `Exception` |
| `Sorting failed []` | Rūšiuojant įvyko klaida. Tušti laužtiniai skliaustai yra CNE. | "Needs attention" |
| `It was returned to customer's address by CNE` | CNE grąžino siuntą pardavėjui, kuris yra jos klientas. | "Returned to sender" |

Po perdavimo CNE istorijoje atsiranda pristatančio vežėjo eilutės, dažnai kaip trumpa žyma su paaiškinimu. Peek skaito žymą, o nežinomoms formuluotėms naudoja būseną, kurią CNE priskiria tai eilutei. CNE sekimo puslapis rodo laikus be laiko juostos, ir ne visi jie yra pagal tą patį laikrodį (žr. klausimus žemiau).

## Kas pristato CNE Express siuntas

CNE turi savas linijas į Europą, JAV, Kanadą, Australiją, Braziliją ir kitas šalis, o pristatymui užsienyje renkasi vietinius partnerius. Partnerių puslapyje tarp pasaulinių logistikos partnerių minimi USPS, Royal Mail, Austrian Post, Correos, Poste Italiane, GLS, La Poste, DHL, Evri, DPD ir POST Luxembourg.

Peek atpažįsta tris kodus, kuriuos CNE skiria paskutinės mylios tiekėjams: DHL Vokietijoje ([DHL Paket](carrier:dhl)), [Royal Mail](carrier:royal-mail) JK ir [USPS](carrier:usps) JAV. Kai CNE nurodo vieną iš jų ir pateikia to vežėjo numerį siuntai, Peek siuntos kortelėje tai parodoma (pavyzdžiui, "Delivery with USPS") kartu su numeriu. Kol tas vežėjas turi tik pranešimą apie siuntą be savo nuskaitymo, kortelėje vietoj to rašoma "Announced to …, not received yet". Be to numerio Peek nenurodo pristatančio vežėjo: vežėjas seka siuntą pagal savo numerį, ne CNE. Kiti kodai, pavyzdžiui US SPX, Peek sistemoje vežėjo nenurodo.

CNE neskelbia taisyklių dėl pristatymo bandymų, pranešimų ar atsiėmimo punktų: jos priklauso pristatančiam vežėjui. Žr. jo puslapį, pavyzdžiui [Evri](carrier:evri), [La Poste / Colissimo](carrier:la-poste), [Correos](carrier:correos-spain), [Poste Italiane](carrier:poste-italiane), [Austrian Post](carrier:austrian-post) ar [POST Luxembourg](carrier:post-luxembourg), ir [praleistas pristatymas](guide:missed-delivery).

**Muitinė ES.** Prekėms, pirktoms internetu ne ES, nuo 2026 m. liepos 1 d. taikomas 3 € muitas už prekę siuntoms iki 150 € vertės, o nuo 2026 m. lapkričio 1 d. — 2 € Sąjungos tvarkymo mokestis už prekę nepriklausomai nuo vertės. Prekė yra to paties tarifinio klasifikavimo, aprašymo ir, kai reikalaujama, kilmės gaminiai. ES PVM zonoje taip pat taikomas importo PVM, nebent jis buvo sumokėtas perkant per IOSS. 2026 m. spalio 22 d. CNE pranešė pardavėjams, kad ES maršrutais nuo spalio 26 d. iš anksto renka iš jų 2 € mokestį už kiekvieną tarifinį kodą kiekvienoje siuntoje, papildomai prie nuo liepos tuo pačiu būdu taikomo 3 € muito, ir atlieka muitinį įforminimą pagal pardavėjo deklaruotus duomenis. Pranešime nieko nekalbama apie PVM ar galimus mokesčius, kurių jūsų gali paprašyti pristatantis vežėjas. Kitur mokėtinos sumos priklauso nuo jūsų šalies: žr. [muitinėje sulaikytos siuntos](guide:customs).

**Vėlavimai.** Apie maršrutų vėlavimus, pavyzdžiui streikus ar blogą orą užsienyje, CNE praneša savo naujienų puslapyje kinų kalba (新闻公告).

## CNE Express siunta nesinaujina, dingo arba grąžinta

CNE klientai yra siuntimą užsakę pardavėjai: jei siunta vėluoja, dingo, buvo pažeista ar grąžinta, pirmiausia kreipkitės į pardavėją arba prekyvietę.

**Kol kas nieko.** Jei CNE sekimo puslapis nieko neranda, CNE dar neturi įrašo apie numerį: Peek rodo "Waiting for CNE Express" ir toliau tikrina. Jei po dviejų dienų CNE vis dar nežino numerio ir jokia sekimo paslauga jo neranda, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. `Not delivered` reiškia, kad siunta dar neišsiųsta (未发送 kiniškame CNE puslapyje); tuomet Peek rodo naujausios eilutės būseną, pavyzdžiui "Label created" įrašui `Parcel Infomation Received`. Jei po kelių dienų niekas nesikeičia, pasitikrinkite numerį su pardavėju.

**Dienas nėra atnaujinimų.** Kai dar pakeliui esanti siunta keturias dienas negauna naujos eilutės, Peek ją pažymi paskutinės eilutės diena ("No tracking update since Mon 12 Oct") ir primena, kad siuntos dažnai nutyla ilgų skrydžių, muitinės ar savaitgalio metu; po trijų savaičių be naujienų siūlo kreiptis į pardavėją. Kol Peek seka siuntą CNE puslapyje, pranešime pateikiama nuoroda "Get help from CNE Express" į CNE kontaktų puslapį. Siunta, kuri vis dar rodo "Label created", negauna nei šio pranešimo, nei nuorodos: Peek rašo "The sender hasn’t handed it to CNE Express yet." Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntų iš Kinijos sekimas](guide:tracking-from-china).

**Muitinėje.** `Customs inspection` (扣关, sulaikyta muitinėje) arba `The shipment is picked up by customs broker` reiškia, kad siunta yra muitinėje. CNE ją įformina pagal pardavėjo pateiktus duomenis, todėl jei ji ten užstringa, pirmiausia klauskite pardavėjo.

**Dingusi, sunaikinta, neteisingas adresas arba grąžinta.** Esant `Lost`, `Destroyed` ar `Invalid address`, nedelsdami praneškite pardavėjui ir prašykite pinigų grąžinimo arba naujos siuntos: pardavėjas užsakė CNE ir CNE bendrauja su juo. `Returned` arba `It was returned to customer's address by CNE` reiškia, kad siunta grįžo pardavėjui: paprašykite parduotuvės ją išsiųsti dar kartą arba grąžinti pinigus. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

**Pristatyta, bet jos nėra.** CNE sekimo puslapyje eilutėje su `View POD` pateikiamas pristatymo įrodymas, pavyzdžiui nuotrauka: norint jį peržiūrėti, CNE prašo gavėjo vardo arba pašto kodo. Patikrinkite, kur siunta galėjo būti palikta, paklauskite kaimynų, tada informuokite pardavėją. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

## CNE Express klientų aptarnavimas ir kontaktai

CNE [kontaktų puslapyje](https://www.cne.com/en/about/contact):

- **Karštoji linija**: 400-021-5600, Kinijos aptarnavimo numeris, kurį CNE vadina National Service Hotline.
- **Pagrindinis biuras Šanchajuje**: +86 21-5109 6677, 15/F, Block G, Lane 1777, Hualong Road, Qingpu District, Shanghai.
- **Darbo laikas**: nuo 08:30 iki 18:00, nuo pirmadienio iki sekmadienio. CNE nenurodo laiko juostos; jos rūšiavimo centrai veikia visą parą.
- **Internetinė forma**: konsultacijų forma tame pačiame puslapyje. Pasirinkite tipą `Complaint` ir įveskite telefoną, el. paštą, vardą, sekimo numerį bei žinutę.

CNE nenurodo klientų aptarnavimo el. pašto; kiti jos biurai visoje Kinijoje aptarnauja pardavėjus. Dėl savo užsakymo pirmiausia klauskite pardavėjo: CNE užsakė jis, ne jūs.

## Sekite CNE Express siuntą su Peek

[Peek](/) iškart atpažįsta CNE Express pagal 3A5V numerį ("Detected carrier"). cne.com sekimo nuoroda su `?no=` priskiria siuntą CNE Express nepriklausomai nuo numerio formos; jei nuorodoje yra keli numeriai, Peek paima pirmąjį. Įklijuokite ir bet kurį kitą CNE numerį: Peek seka daugiau nei 5 500 vežėjų. Kai numerio forma tinka keliems vežėjams, Peek rodo "Checking tracking services…", kol pasitikrina; kai netinka nė vienam, ieško numerio pridėjus siuntą. Jei Peek nenurodo CNE, bakstelėkite "Change" ir pasirinkite CNE Express skiltyje "All carriers" (paieška CNE arba 递一物流 taip pat ją suras) arba naudokite "Change carrier" jau pridėtai siuntai.

Peek skaito pačios CNE sekimą: būseną, kiekvieną eilutę su jos vieta, paskirties šalį ir pristatantį vežėją, kai CNE nurodo vieną iš trijų aukščiau paminėtų kartu su jo numeriu. `Arrived at destination` ir CNE eilutę apie perdavimą vietiniam vežėjui Peek skaito Pekino laiku, kitų eilučių laikrodį nustato pagal vietą ar gabenimo etapą ir visus laikus rodo jūsų įrenginio laiko juosta. Ji praleidžia pardavėjo užsakymo numerį, pristatančio vežėjo svetainę bei telefoną ir CNE pristatymo įrodymą. CNE nepateikia numatomos pristatymo datos ar svorio.

Kai CNE įvardija pristatantį vežėją ir pateikia jo numerį, Peek pasiklausia ir to vežėjo: vieno iš trijų aukščiau, jūsų šalies pašto turint pašto siuntos numerį (dvi raidės, devyni skaitmenys, dvi raidės) arba to vienintelio vežėjo, kurį rodo to numerio forma. Kai tas vežėjas parodo bent tiek pat naują nuskaitymą kaip naujausias CNE, Peek seka siuntą ten ir išsaugo CNE istoriją.

Kol siuntą laikote atidarytą arba pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes nuo 6:00 pagal naujausio nuskaitymo laikrodį (UTC, kai nuskaitymas nenurodo laiko juostos) tą dieną, kai CNE nuskaito siuntą pristatymui, kol atsako pačios CNE sekimas (tik per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Kai pristatymą perima kitas vežėjas, Peek prisitaiko prie jo tempo. Po dviejų dienų be naujienų (12 valandų, kol siunta vis dar rodo "Label created" arba "Received by carrier") Peek tikrina kas valandą, o po septynių dienų be naujienų būsenoje "Label created" — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Ji gali pranešti apie "Every scan", "Important steps" arba "Delivery only". Ji negali susisiekti su CNE ar pardavėju už jus.

## Klausimai apie CNE Express sekimą

### Ar CNE Express (递一物流) patikima?

Taip. 2003 m. įkurta ir būstinę Šanchajuje turinti CNE EXPRESS CO LTD (递一国际物流有限公司) valdo rūšiavimo centrus Dziasinge ir Dongguane, kurie, jos teigimu, nuo 2020 m. gali apdoroti daugiau nei 2 milijonus siuntų per dieną, ir gabena Amazon, eBay, Walmart, TikTok, Temu bei SHEIN pardavėjų užsakymu.

### Kas pristato CNE Express siuntas ir kur rasti paskutinės mylios numerį?

CNE galutinį pristatymą perduoda vietiniam pašto ar kurjerių partneriui — partnerių puslapyje nurodyti USPS, Royal Mail, DHL, La Poste, Correos, Poste Italiane, Austrian Post, GLS, DPD, Evri ir POST Luxembourg. Ieškokite `Last mile number` skiltyje `Shipment Information` CNE sekimo puslapyje (Peek automatiškai seka perdavimus DHL Vokietija, Royal Mail, USPS ir galiojantiems paskirties šalies paštams).

### Ką reiškia „Arrived at destination“ CNE Express sekime?

Jūsų siunta nusileido jūsų šalyje, dar ne jūsų vietiniame pristatymo skyriuje — prieš perduodant vietiniam vežėjui dar laukia rūšiavimas ir importo muitinė. CNE šį nuskaitymą fiksuoja Pekino laiku, o vietiniai vežėjai gali naudoti vietos laiką, todėl laiko žymos gali atrodyti ne iš eilės.

### Kiek laiko trunka pristatymas per CNE Express?

CNE paslaugų puslapiuose nurodyti orientaciniai terminai: 3–8 darbo dienos CNE Priority Express (į JAV, JK, Prancūziją ir Vokietiją) ir 5–20 darbo dienų CNE Standard Express; vadovaukitės parduotuvės rodomu pristatymo terminu.

### Kaip susisiekti su CNE Express dėl užstrigusios ar dingusios siuntos?

Pirmiausia klauskite pardavėjo, nes sutartį su CNE turi jis. Norėdami susisiekti tiesiogiai su CNE, skambinkite į Kinijos karštąją liniją `400-021-5600` arba Šanchajaus biurą `+86 21-5109 6677` (08:30–18:00, pirmadienį–sekmadienį, laiko juosta nenurodyta) arba užpildykite konsultacijų formą adresu [cne.com/en/about/contact](https://www.cne.com/en/about/contact) pasirinkę `Complaint`.

:::sources
- [CNE: Track your parcel](https://www.cne.com/en/track) – sekimas, būsenų žymos, eilutės, Shipment Information, View POD
- [CNE: 运单追踪 (sekimas, kinų k.)](https://www.cne.com/track) – 未发送 ir 扣关 už angliškų žymų
- [CNE: Home](https://www.cne.com/en) – 2003 m., Šanchajus, vietiniai partneriai užsienyje, kryptys, platformos, karštoji linija
- [CNE: 首页 (pagrindinis, kinų k.)](https://www.cne.com/) – 递一物流, 递一国际物流有限公司
- [CNE: About us](https://www.cne.com/en/about/intro) – rūšiavimo centrai, daugiau nei 2 mln. siuntų per dieną pajėgumas nuo 2020 m., platformos
- [CNE: Partner](https://www.cne.com/en/about/partner) – pasauliniai logistikos partneriai
- [CNE: Contact us](https://www.cne.com/en/about/contact) – karštoji linija, Šanchajaus biuras, darbo laikas, konsultacijų forma
- [CNE: Postal Parcel](https://www.cne.com/en/solutions/economyParcel) – CNE parduodamos China Post paslaugos
- [CNE: CNE Priority Express](https://www.cne.com/en/solutions/product/36024) – 3–8 darbo dienos, maršrutai
- [CNE: CNE Standard Express](https://www.cne.com/en/solutions/product/36025) – 5–20 darbo dienų
- [CNE: 新闻公告 (naujienos ir pranešimai)](https://www.cne.com/news/notice) – pranešimai apie vėlavimus pagal paskirties šalis
- [CNE: 关于欧盟国家2026年11月税改通知 (ES mokesčių pakeitimo pranešimas)](https://www.cne.com/news/article/rDe4ANa6KYOW) – iš anksto nuo spalio 26 d. iš pardavėjų renkamas 2 € mokestis greta 3 € už kiekvieną siuntą ir tarifinį kodą; muitinis įforminimas pagal pardavėjo deklaraciją
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas nuo 2026 m. liepos 1 d., 2 € Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € už prekę nepriklausomai nuo vertės, prekės apibrėžtis
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numerio forma ir nuorodos, formuluotės ir kodai (paskutinės mylios rūšiavimas, vietinė stotis ir nepavykęs pristatymas), paskutinės mylios tiekėjai, laiko juostos, perdavimas, ką skaito Peek
:::
