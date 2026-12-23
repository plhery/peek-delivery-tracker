---
title: PostNL sekimas: numeriai, būsenos ir pristatymas užsienyje
description: PostNL sekimas už Nyderlandų ribų: ką reiškia NL ir 3S numeriai, ką rodo postnl.post būsenos, kas pristato Jūsų šalyje ir ko klausti sustojus.
slug: postnl-siuntos-sekimas
published: 2026-12-03
updated: 2026-12-24
---

PostNL yra Nyderlandų paštas. Jis siunčia Nyderlandų parduotuvių siuntinius ir laiškus į užsienį, o per savo tarptautinį padalinį Spring GDS gabena siuntas interneto pardavėjams visame pasaulyje. Abiejų tipų siuntas galima sekti tarptautinėje PostNL svetainėje [postnl.post](https://postnl.post/) arba viršuje esančiame laukelyje. Jūsų šalyje siuntą pristato vietinis vežėjas, dažniausiai nacionalinis paštas. Numerį rasite parduotuvės išsiuntimo el. laiške arba savo užsakymo puslapyje.

## PostNL sekimo numeris: kaip jis atrodo

Pagal kūrėjams skirtą dokumentaciją PostNL naudoja dviejų rūšių brūkšninius kodus. Su išgalvotais skaitmenimis:

| Numeris | Kas tai yra |
| --- | --- |
| `CW000000005NL` | Dvi raidės, 9 skaitmenys, tada NL: tarptautinis PostNL pašto numeris. Pradžia raide C reiškia siuntinį į šalį už ES ribų, pavyzdžiui, Jungtinę Karalystę, JAV, Kanadą ar Australiją. |
| `LA000000005NL` | L: smulkusis paketas arba laiškas su sekimu. `LW` yra ta pati paslauga. |
| `RI000000005NL` | R: registruotas laiškas. `RF` yra ta pati paslauga. |
| `UL000000005NL` | U: nesekama siunta. Nesitikėkite skenavimų savo šalyje. |
| `3SABCD000000000` | 3S, raidžių kliento kodas, tada skaitmenys, iš viso 15 simbolių: PostNL siuntinio brūkšninis kodas. |
| `3SABCD0000000` | Tas pats brūkšninis kodas 13 simbolių pavidalu. PostNL jį naudoja paslaugai Parcel EU – siuntinių gabenimui iš Nyderlandų į kitas ES šalis, pavyzdžiui, Airiją. |

Paskutinis iš devynių skaitmenų NL numeryje yra kontrolinis skaitmuo, todėl vienas neteisingas skaitmuo numerį paprastai padaro negaliojantį.

postnl.post vienu metu priima iki 150 numerių. Svetainė atsako į NL numerius ir 15 simbolių 3S brūkšninius kodus, tačiau 13 simbolių kodus atmeta žinute „The shipment barcode was incorrect.“. Tokiu atveju, pavyzdžiui, gavus Parcel EU brūkšninį kodą į Airiją, paprašykite parduotuvės partnerio numerio. Kai parduotuvė užsako Parcel EU etiketę, PostNL pateikia jai užsienio partnerio, kuris pristatys siuntą, brūkšninį kodą, ir tą kodą galima sekti pas partnerį. Jis dar gali pasikeisti, kol siunta yra Nyderlanduose.

## PostNL sekimo būsenų paaiškinimas

postnl.post rodo eigos juostą `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, o po ja – skenavimus anglų kalba. Daugumoje skenavimų nurodoma šalis, kurioje jie įvyko. Eilutės, kurias matysite, apytiksliai eilės tvarka:

| postnl.post rodo | Ką tai reiškia Jums |
| --- | --- |
| `Pre-advised`, `Preparing` | Siuntėjas užsakė siuntimą ir perdavė duomenis PostNL. PostNL siuntos dar gali neturėti. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL priėmė siuntėjo bendrąją siuntą; atskiras Jūsų siuntos skenavimas dar gali pasirodyti vėliau. |
| `The item is received by PostNL` | PostNL nuskenavo Jūsų siuntą. Tai gali pasirodyti praėjus kelioms dienoms po priėmimo centro įrašo. |
| `Departed`, `Transit` | Pakeliui tarp šalių, dažnai oro transportu. |
| `Arrived` | Pasiekė šalį savo maršrute, paprastai Jūsų. |
| `Customs` | Muitinėje paskirties šalyje. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Rūšiuojama šalyje, nurodytoje šalia skenavimo. |
| `The item is at the local delivery office` | Vietiniame pristatymo skyriuje, kuris ją pristatys. |
| `The item is out for delivery` | Pakeliui pas Jus. |
| `Driver is en route to the pickup location` | Pakeliui į atsiėmimo punktą, ne prie Jūsų durų. |
| `Pick-up point` | Laukia Jūsų atsiėmimo punkte. |
| `Unsuccesfull`, `Undelivered` | Pristatymo bandymas nepavyko. Rašyba yra paties PostNL. |
| `Undeliverable item, has been returned to shipper` | Grąžinama atgal siuntėjui. |
| `The item has been returned and arrived at PostNL` | Grąžinta siunta pasiekė PostNL. |
| `Delivered` | Pristatyta. |

`The shipment barcode was not found.` reiškia, kad postnl.post dar neturi jokių duomenų pagal šį numerį arba kažkuris simbolis yra klaidingas. „Destination: unknown“ rezultatų puslapyje reiškia, kad dar nė viename skenavime nenurodyta paskirties šalis. Jei Peek pateiksite 3S brūkšninio kodo arba S10 numerio (pavyzdžiui, NL numerio) pristatymo pašto kodą, jis skaitys ir paties PostNL sekimo sistemą, kurios eilutės skiriasi: užsienyje PostNL pristatomai siuntai tai būna `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (pristatoma) ir `We missed you; we’ll try again` (nepavykęs pristatymas).

## Kas pristato PostNL siuntas Jūsų šalyje

PostNL arba Spring GDS atgabena siuntą iki Jūsų šalies. Spring GDS nurodo, kad „valdo tarptautinį etapą, o galutiniu pristatymu rūpinasi vietinis partneris“, ir kad siuntai pasiekus Jūsų šalį „ji dažnai perduodama Jūsų vietinei pašto tarnybai (pvz., USPS, Royal Mail, Correos)“.

- **Jungtinės Amerikos Valstijos**: [USPS](carrier:usps). Užklausa dėl siuntos iš užsienio pateikiama per siuntėją, kuris kreipiasi į savo paštą. Verslo siuntoms į žemyninę JAV dalį ir Puerto Riką parduotuvė pasirašo priedą, leidžiantį PostNL atlikti muitinės procedūras ir iš anksto sumokėti importo muitus už ją.
- **Jungtinė Karalystė**: [Royal Mail](carrier:royal-mail), vienas iš vietinių paštų, kuriuos įvardija Spring GDS.
- **Airija**: [An Post](carrier:an-post) pašto siuntoms. Parcel EU brūkšninis kodas vietoj to patenka PostNL partneriui Airijoje, kurio PostNL neįvardija.
- **Kanada**: [Canada Post](carrier:canada-post). Jei jo įrankis Track nieko nerodo, Canada Post prašo kreiptis į siuntėją, kad šis pradėtų tyrimą per savo šalies paštą.
- **Australija**: [Australia Post](carrier:australia-post).

NL numeris atitinka Pasaulinės pašto sąjungos (UPU) S10 standartą – numeraciją, kuria paštai dalijasi tarpusavyje keisdamiesi siuntomis, todėl siuntai atvykus galite jį patikrinti savo pašto svetainėje. Nesekamas `UL` paketas ten gali nieko nerodyti.

Pristatymo bandymai, pranešimų lapeliai ir saugojimo trukmė priklauso nuo Jūsų vietinio vežėjo taisyklių; žr. [praleistas pristatymas](guide:missed-delivery) ir [neatsiimtos siuntos](guide:uncollected-parcel). Apie muitus ir mokesčius skaitykite [siuntos, sulaikytos muitinėje](guide:customs).

## PostNL siunta neatnaujinama, dingo arba grąžinta

**Dar nėra skenavimų.** `Pre-advised` arba `Preparing` reiškia, kad pardavėjas užsakė siuntimą, bet dar galėjo neperduoti siuntos. Spring GDS pataria gavus numerį palaukti 24–48 valandas iki pirmojo skenavimo.

**Užstrigo kelyje.** Po `Departed` arba `Transit` oru ar jūra keliaujanti siunta negauna skenavimų, kol neatvyksta, o muitinė dažnai laiko siuntas kelias dienas. Tada išbandykite tą patį numerį nacionaliniame pašte. Po keturių dienų be naujo skenavimo esant būsenai „Label created“, „Received by carrier“ arba „In transit“, Peek Jūsų sąraše rodo paskutinio skenavimo dieną („No tracking update since Mon 12 Oct“), o siuntos puslapyje – „Parcels often go quiet on long flights, at customs or over a weekend.“ su nuoroda „Get help from PostNL“ į PostNL klientų aptarnavimą. Po trijų savaičių be skenavimo puslapyje vietoj to rašoma: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Plačiau – [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating). Siunta, turinti tik `Pre-advised` arba `Preparing`, negauna nė vienos iš šių pastabų: nuo kitos dienos Peek rašo „The sender hasn’t handed it to PostNL yet.“

**Pristatyta, bet jos nėra.** Spring GDS siūlo pasitikrinti pas kaimynus, saugiose vietose, pavyzdžiui, verandoje ar garaže, ir registratūroje, jei tokia yra. Taip pat pažymi, kad vežėjai kartais pažymi siuntą kaip pristatytą iki 24 valandų anksčiau, nei ji iš tiesų atvyksta. Po to susisiekite su pardavėju. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba pažeista.** Iš karto praneškite pardavėjui ir nufotografuokite pažeistą pakuotę: nuotraukos reikalingos pardavėjui pretenzijai Spring GDS pateikti. Žr. [dingusi siunta](guide:lost-parcel).

**Grąžinta.** Paprašykite pardavėjo išsiųsti užsakymą dar kartą arba grąžinti pinigus. Spring GDS dažnomis priežastimis įvardija „Incorrect Address“ ir „Unclaimed“ pasibaigus saugojimo laikotarpiui bei pabrėžia, kad prasidėjusio grąžinimo nebegalima atšaukti. Žr. [grąžinta siuntėjui](guide:returned-to-sender).

## PostNL kontaktai ir klientų aptarnavimas

Pagal 2026 m. spalio 22 d. duomenis:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.“ Siuntoms Nyderlandų viduje svetainė nukreipia į PostNL klientų aptarnavimą.
- **Spring GDS**: dėl duomenų privatumo ir sutarčių su pardavėjais negali aptarinėti siuntų su vartotojais. Paskyrą turi pardavėjas ir jis pradeda tyrimus su Spring GDS.
- **Jūsų vietinis vežėjas**: dėl praleisto pristatymo ar naujos pristatymo datos susisiekite tiesiogiai su juo; Spring GDS negali organizuoti pakartotinio pristatymo vietoje.

Visais kitais atvejais greičiausias kelias yra parduotuvė ar prekyvietė, kurioje pirkote.

## Sekite PostNL siuntą su Peek

[Peek](/) iškart atpažįsta NL numerius su galiojančiu kontroliniu skaitmeniu ir 3S brūkšninius kodus su keturių raidžių kliento kodu. 3S brūkšninis kodas su trimis raidėmis priskiriamas [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), nors paties PostNL gairėse taip pat rodomi trijų raidžių kodai. Esant trumpesniam kliento kodui Peek negali nustatyti vežėjo pagal formatą (su dviem raidėmis jis tikrina ir DHL eCommerce Netherlands): vis tiek jį įklijuokite – Peek seka daugiau nei 5 500 vežėjų. Tikrindamas jis rodo „Checking tracking services…“; jei atsiranda neteisingas vežėjas, pasirinkite PostNL per „Change“. Nuorodos iš postnl.post (`/track?barcodes=`) ir mailingtechnology.com – Spring GDS sekimo sistemos (`/tracking?tn=`) – suprantamos kaip PostNL. 3S brūkšniniam kodui arba S10 numeriui forma taip pat siūlo neprivalomą lauką „Delivery postcode“: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.“ Su juo ir šalimi, jei pašto kodas yra už Nyderlandų ribų, Peek pirmiausia tikrina paties PostNL sekimo sistemą; be jo kreipiamasi į kitus šaltinius.

Peek skaito postnl.post, o pateikus pašto kodą – ir paties PostNL sekimo sistemą. Jis rodo būseną, istoriją su kiekvieno skenavimo šalimi, pristatymo laiką ir paskirties šalį. Skenavimo laikai rodomi Jūsų įrenginio laiko juostoje (svetainėje peektracker.com bei iPhone ir Android programėlėse istorija baigiasi eilute „Times are in your time zone:“ ir jos pavadinimu); šalyse su keliomis laiko juostomis, tokiose kaip JAV, Kanada ir Australija, Peek turi pasirinkti vieną, todėl skenavimo laikas gali skirtis keliomis valandomis. PostNL nenurodo siuntėjo. Numatomą pristatymo datą arba laiko intervalą nurodo tik paties PostNL sekimo sistema, kai pateikiate pašto kodą. Gavęs paskirties šalį NL numeriui, Peek tuo pačiu numeriu patikrina tos šalies nacionalinį paštą, pavyzdžiui, Royal Mail arba USPS, ir persijungia prie jo, kai tik šis parodo naujesnę eigą. postnl.post 13 simbolių 3S brūkšninius kodus laiko klaidingais, todėl jiems be pašto kodo Peek ieško siuntos per [universalias sekimo tarnybas](guide:universal-tracker).

Kol siunta atverta arba jos pristatymo dieną įjungus pranešimus, Peek tikrina PostNL iki kas 30 minučių, taip pat ir pristatymo dieną; kitu atveju, taip pat po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“), jis tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Rankinis atnaujinimas laukia tų pačių 30 minučių. Kai pristatymą perima kitas vežėjas, Peek laikosi siuntą pristatančio vežėjo ritmo. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Peek gali pranešti Jums apie kiekvieną skenavimą, svarbius žingsnius arba tik pristatymo dieną. Jis negali susisiekti su PostNL ar parduotuve už Jus.

## Klausimai apie PostNL sekimą

### Kur yra mano PostNL siunta?

Paskutinis skenavimas parodo jos etapą ir šalį, kurioje ji yra. Kai tik skenavime pasirodo Jūsų šalis, išbandykite tą patį numerį savo nacionalinio pašto svetainėje: joje paprastai būna išsamesnių vietinių skenavimų.

### Ką reiškia „The shipment barcode was incorrect“?

postnl.post nepriima šio brūkšninio kodo. Tai paprastai 13 simbolių 3S brūkšninis kodas – PostNL Parcel EU formatas. Paprašykite parduotuvės pristatančio partnerio numerio ir sekite jį pas partnerį.

### Kas pristato PostNL siuntas JAV arba Jungtinėje Karalystėje?

Paprastai nacionalinis paštas. Spring GDS, tarptautinis PostNL padalinys, nurodo, kad į Jūsų šalį atvykusi siunta dažnai perduodama vietinei pašto tarnybai, tokiai kaip USPS arba Royal Mail. Kai tik skenavime pasirodo Jūsų šalis, išbandykite tą patį NL numerį to pašto svetainėje.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 numerių, eigos juosta, skenavimų formuluotės, atsakymai „not found“ ir „incorrect“, paskirties šalis, kreipkitės į savo internetinę parduotuvę
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13 arba 15 simbolių 3S brūkšniniai kodai, raidžių kliento kodas, S10 NL intervalas
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13 simbolių 3S ir paskirties šalys, partnerio brūkšninis kodas, Parcel Non-EU C ir CW, LA/LW, RI/RF, UL, JAV priedas muitinės procedūroms ir iš anksto sumokėtiems muitams
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – PostNL grupės dalis, tarpvalstybinė el. prekyba
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – vietinė pašto tarnyba, vietinis partneris, numerio formatas, pirmasis skenavimas, pauzės tranzite ir muitinėje, pristatyta, bet negauta, pretenzijos, grąžinimai, pakartotiniai pristatymai, nėra bendravimo su vartotojais
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – klausimai dėl sekimo nukreipiami į internetinę parduotuvę
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – siuntėjas kreipiasi dėl tyrimo į savo paštą
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – siuntėjas ne iš JAV kreipiasi per savo paštą
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – bendra paštų numeracija, kontrolinis skaitmuo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ką skaito ir rodo Peek
:::
