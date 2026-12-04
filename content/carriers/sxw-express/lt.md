---
title: SXW Express sekimas: SXW numeriai, skenai ir pristatymas
description: Sekite SXW Express (Shengxingwang) siuntą iš Šendženo: kaip atrodo SXW numeris, kur yra SXW sekiklis, ką reiškia žingsniai ir ko klausti.
slug: sxw-express-siuntu-sekimas
published: 2026-11-29
updated: 2026-11-29
---

„SXW Express“ yra pavadinimas, kurį Peek naudoja bendrovei „Shenzhen Shengxingwang Supply Chain Management Co., Ltd.“ (深圳胜兴旺供应链管理有限公司) — logistikos bendrovei Šendžene, Kinijoje, gabenančiai prekes į užsienį įmonėms ir internetiniams pardavėjams. Jei Kinijos parduotuvė išsiuntė jūsų užsakymą per SXW, ieškokite numerio iš SXW ir dvylikos skaitmenų — formato, kurį Peek atpažįsta kaip SXW — ir įklijuokite jį į laukelį aukščiau. Taip pat galite pasitikrinti patys paties SXW sekiklyje, kuris atsidaro iš laukelio „Express Tracking“ svetainėje sxwexpress.cn. Peek skaito tą patį sekiklį už jus.

## SXW Express sekimo numeris: kaip jis atrodo

SXW svetainėje numerio formatas nenurodomas. Formatas, kurį Peek pažįsta kaip „SXW Express“, yra SXW ir dvylika skaitmenų — iš viso 15 simbolių. Su išgalvotais skaitmenimis:

| Numeris | Kas tai yra |
| --- | --- |
| `SXW000000000017` | SXW ir dvylika skaitmenų: „SXW Express“ formatas. Peek iš karto atpažįsta „SXW Express“. |
| `SXW00000000017` | Tik vienuolika skaitmenų: ne SXW formatas. Patikrinkite, ar netrūksta skaitmens. |
| `GFUS00000000000017` | GFUS ir keturiolika skaitmenų: [GOFO Express](carrier:gofo) numeris. SXW įrašas gali jį nurodyti siuntai į JAV (žr. žemiau). |

Tarpai, brūkšneliai ir mažosios raidės nesvarbūs įklijuojant numerį į Peek.

**Kur jį rasti.** Pardavėjas užsako siuntą pas SXW ir perduoda numerį. Jei nerandate, skaitykite [kaip rasti sekimo numerį](guide:find-tracking-number).

**Tikrinimas SXW svetainėje.** Svetainės sxwexpress.cn pagrindiniame puslapyje skirtuke „Express Tracking“ yra laukelis su užrašu „Enter your tracking number here!“ ir mygtukas „Track“. Rezultatas atsidaro naujame skirtuke SXW sekiklyje kinų kalba. Tas sekiklis turi ir anglišką puslapį. Šalia laukelio esantis „17TRACK“ logotipas veda į „17TRACK“, atskirą sekimo paslaugą: tai nėra SXW sekiklis.

## SXW Express sekimo būsenų paaiškinimas

Dauguma žingsnių SXW sekiklyje yra anglų kalba; trys — kinų kalba, ir Peek rodo juos angliškai. Štai pagrindiniai:

| SXW sekiklis rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Parcel Data Received` | Pardavėjas išsiuntė siuntos duomenis. Siuntos dar niekas neturi. | „Label created“ |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Reiškia, kad elektroninė krovinio informacija gauta: tas pats, užrašytas SXW sekimo sistemos. | „Label created“ |
| `到达收货点` → `Arrived at the receiving point` | Reiškia, kad siunta atvyko į priėmimo punktą: SXW ją turi. Tai pirmasis nuskaitymas jų rankose. | „Received by carrier“ |
| `Parcel picked up` | Siunta paimta: pirmasis nuskaitymas ją gabenančioje siuntimo linijoje. | „Received by carrier“ |
| `货物离开操作中心` → `Goods leave the operation center` | Reiškia, kad prekės išvyko iš operacijų centro: paties SXW centro. | „In transit“ |
| `Parcel received at Shenzhen Sorting Centre.` | Rūšiavimo centras Šendžene turi siuntą. | „In transit“ |
| `Parcel processed at Shenzhen Sorting Centre.` | Surūšiuota ten. | „In transit“ |
| `Parcel departure in Shenzhen Sorting Centre.` | Pakeliui iš to rūšiavimo centro. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Siunta išvyko iš tranzito centro ir keliauja toliau. | „In transit“ |
| `Customs declaration completed` | Eksporto deklaracija Kinijoje baigta prieš skrydį. Tai Kinijos, o ne jūsų šalies muitinė, ir siunta nėra sulaikyta. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Skrydis išvyksta iš oro uosto Kinijoje po eksporto deklaracijos. | „In transit“ |

**Kiniškos ir angliškos eilutės.** Kiniškos eilutės ateina iš paties SXW sistemos, o dauguma angliškų — iš siuntą gabenančios linijos. Todėl dvi eilutės gali reikšti beveik tą patį: `货物电子信息已经收到` ir `Parcel Data Received` abi reiškia, kad duomenys pateikti, o `到达收货点` ir `Parcel picked up` abi reiškia, kad kažkas dabar turi siuntą.

**Kitos eilutės.** SXW sekiklis gali rodyti eilutes, kurių nėra šioje lentelėje. Peek supranta tokią eilutę pagal jos žodžius, kur įmanoma, ir rodo ją taip, kaip užrašė SXW sekiklis.

**Laikai.** Peek laikus Kinijoje skaito kaip Pekino laiką ir rodo jūsų įrenginio laiko juostoje; nuo pirmosios eilutės, kurios vietovė baigiasi kitos šalies kodu, jis išlaiko tos šalies vietos laiką. Žiemą žingsnis 20:00 Pekine yra 13:00 Paryžiuje ar Berlyne, 12:00 Londone ir 7:00 Niujorke. Žingsnis, Pekino laiku datuotas po momento, kai Peek tikrina, laukia, kol ateis jo laikas.

## Kas pristato SXW Express siuntas

SXW svetainėje rašoma, kad ji siūlo „DDU/DDP door-to-door delivery“ ir „local last-mile delivery“, o jos tinklas apima Europą, Ameriką, Pietryčių Aziją, Artimuosius Rytus ir Afriką. Jos produktų sąraše nurodytos UPS linijos iš Honkongo, „ARAMEX Special Line“, „Middle East and Europe small package“ ir „US Express Mail Small Packet“. Nenurodoma, kuri bendrovė pristato siuntą jūsų šalyje.

**Ką rodo Peek kodas.** Siuntai į JAV SXW įrašas šalia savojo numerio gali nurodyti [GOFO Express](carrier:gofo) numerį (GFUS ir keturiolika skaitmenų). Kai taip nutinka, Peek nurodo „GOFO Express“ kaip pristatančią bendrovę („Delivery with GOFO Express“) ir parodo jos numerį bei nuorodą į GOFO sekimą. Vienintelė išimtis — įrašas, kurio siuntimo kanalas nurodo kitą bendrovę, pavyzdžiui, UPS: tada Peek pristatančios bendrovės nenurodo. Kol GOFO nurodo siuntą, bet jos dar nenuskaitė, eilutėje rašoma „Announced to GOFO Express, not received yet“. Kai tik paties GOFO sekimas parodo bent tokį pat naują nuskaitymą kaip SXW naujausias arba naujesnį, Peek seka siuntą ten. Kai įrašo siuntimo kanalas nurodo [Swiss Post](carrier:swiss-post) su galiojančiu „Swiss Post“ numeriu siuntai į Šveicariją arba Lichtenšteiną, Peek tokiu pat būdu perduoda sekimą „Swiss Post“.

**Pristatymo bandymai ir atsiėmimas.** Jiems taikomos pristatančios bendrovės taisyklės, o SXW svetainė jokių nenurodo. Paklauskite pardavėjo, kuri bendrovė pristato, ir paprašykite jos sekimo numerio, taip pat žr. [praleistas pristatymas](guide:missed-delivery).

**Muitinės mokesčiai ES.** Nuo 2026 m. liepos 1 d. internetu už ES ribų pirktoms prekėms siuntose, kurių vertė iki 150 €, taikomas 3 € muitas už kiekvieną prekės rūšį. Nuo 2026 m. lapkričio 1 d. taip pat mokamas 2 € Sąjungos tvarkymo mokestis už kiekvieną prekės rūšį, nepriklausomai nuo vertės. Viena pozicija čia reiškia siuntos prekes, turinčias tą pačią tarifinę klasifikaciją ir aprašymą bei kilmę, kai ją privaloma deklaruoti, nepriklausomai nuo vienetų skaičiaus. Ką ir kaip mokate JK, Airijoje, JAV, Kanadoje ir Australijoje, žr. [muitinėje sulaikytos siuntos](guide:customs).

## SXW Express siunta neatvyksta arba sekimas užstrigo

**Tik `Parcel Data Received` arba `货物电子信息已经收到`.** Pardavėjas sukūrė siuntą, bet jos niekas nenuskaitė. Jei po kelių dienų nieko nevyksta, paklauskite pardavėjo, ar ji tikrai išsiųsta.

**„Waiting for SXW Express“.** Peek dar neturi nė vieno žingsnio jūsų numeriui: SXW sekiklis jo nežino, neturi jam žingsnių arba laiko tik iš anksto įrašytus žingsnius, o Peek klausiamos sekimo paslaugos taip pat nieko neturi. Peek tikrina toliau. Kai SXW rodo siuntą dar be nuskaitymo arba turi tik iš anksto įrašytus žingsnius, Peek toliau rodo „Waiting for SXW Express“. Kai nei SXW sekiklis, nei sekimo paslaugos nežino numerio, Peek pirmiausia rodo „Waiting for SXW Express“, o po dviejų dienų — „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Palyginkite numerį su pardavėjo žinute: SXW ir dvylika skaitmenų.

**`Customs declaration completed`.** Tai eksporto deklaracija Kinijoje prieš skrydį, o ne jūsų šalies muitinė. Siunta nėra sulaikyta, todėl Peek rodo „In transit“. Jei vėliau jūsų paprašys sumokėti importo mokesčius, žr. [muitinėje sulaikytos siuntos](guide:customs).

**Kelias dienas nėra naujo žingsnio.** Jei Peek rodo „GOFO Express“ numerį, patikrinkite GOFO sekimą. Priešingu atveju vadovaukitės parduotuvės pristatymo terminu ir klauskite pardavėjo, kai jis praeis. Daugiau žr. [kodėl sekimas nebeatsinaujina](guide:tracking-not-updating) ir [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Pristatyta, bet nieko neatėjo.** Klauskite pristatančios bendrovės ir pardavėjo. Daugiau žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba grąžinta.** Pardavėjas užsakė siuntą pas SXW, todėl prašykite pardavėjo arba prekyvietės pinigų grąžinimo ar naujos siuntos. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## SXW Express kontaktinis numeris ir klientų aptarnavimas

SXW svetainėje sxwexpress.cn nenurodytas nei telefono numeris, nei el. paštas, nei gatvės adresas. Jos puslapyje „Contact US“ yra tik antraštė ir nieko daugiau, o skydelis „Online Support“ tuščias. Svetainės nario prisijungimas skirtas SXW paskyroms: siuntai sekti paskyros nereikia.

SXW klientas yra pardavėjas, todėl dėl užsakymo pirmiausia klauskite pardavėjo, o jam neatsakius — prekyvietės. Jei siuntą JAV pristato „GOFO Express“, dėl paties pristatymo klauskite GOFO.

## Sekite SXW Express siuntą su Peek

[Peek](/) iš karto nurodo „SXW Express“ numeriui iš SXW ir dvylikos skaitmenų su žyma „Detected carrier“. Joks kitas vežėjas Peek kataloge nenaudoja tokio formato. Jei pardavėjas davė kito formato numerį, vis tiek jį įklijuokite: Peek seka daugiau nei 4 500 vežėjų. Norėdami priskirti numerį SXW rankiniu būdu, paspauskite „Change“ ir ieškokite „SXW Express“ (ją rasite ir įvedę Shengxingwang arba 胜兴旺), arba naudokite „Change carrier“ jau pridėtoje siuntoje.

Peek klausia paties SXW sekiklio — to, kurį atveria laukelis svetainėje sxwexpress.cn — be paskyros, pašto kodo ar telefono numerio. Jis rodo būseną, kiekvieną žingsnį su jo vieta, kai sekiklis ją pateikia, ir paskirties šalį. Jis praleidžia vardus, adresą, pašto kodus, svorį, pakuočių skaičių, kliento nuorodą, mokėjimo duomenis, parašą ir pristatymo įrodymą, kuriuos įrašas gali turėti. SXW sekiklis nepateikia pristatymo datos, todėl Peek jokios nerodo.

Peek sulaiko kiekvieną žingsnį, datuotą po tikrinimo momento, taip pat kiekvieną žingsnį, įrašytą daugiau nei 12 valandų prieš rodomą laiką arba daugiau nei 6 valandas prieš jį tą pačią sekundę kaip toks žingsnis: iš anksto įrašyti žingsniai yra planai, o ne nuskaitymai. Istorija tada prasideda eilute „SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ kol siunta nepristatyta ar negrąžinta, o „Show them“ išvardija šiuos žingsnius pilkai, prie kiekvieno pridėdamas „Predicted for“ ir jo dieną, kol ta diena dar neatėjo, o jai praėjus „Written in advance for“. Jei vienas iš jų yra pristatymas, kurio laikas jau atėjo, o joks nuskaitymas nerodo, kad siunta pristatyta ar grąžinta, Peek po būsena prideda: „SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Toks žingsnis niekada nelaikomas nuskaitymu: jis nekeičia būsenos ir nesiunčia pranešimo. Kai SXW sekiklis nežino jūsų numerio arba yra nepasiekiamas, Peek klausia sekimo paslaugų ir rodo jų žingsnių kopiją jų pačių žodžiais.

Išskyrus aukščiau minėtus perdavimus „GOFO Express“ ir „Swiss Post“, Peek lieka prie SXW sekiklio. Jei pardavėjas duoda jums pristatančios bendrovės numerį, pridėkite jį prie Peek kaip atskirą siuntą.

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių, ir iki kas 2 minutes nuo 6:00 vietos laiku pristatymo dieną, kol atsako paties SXW Express sekimo sistema (tik per sekimo tarnybas – kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu atveju, ir po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“), kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie kiekvieną nuskaitymą, tik svarbius žingsnius arba tik pristatymą. „Important steps“ apima muitinę, problemas, pristatymo reisą, praleistus pristatymus, atsiėmimą, pristatymą ir grąžinimus, todėl nė vienas iš aukščiau esančios lentelės žingsnių tokio pranešimo nesukelia, įskaitant `Customs declaration completed`. „Delivery only“ apima pristatymo reisą ir pristatymą. Peek negali už jus susisiekti su „SXW Express“ ar pardavėju.

## Klausimai apie SXW Express sekimą

### Kas yra SXW Express?

Pavadinimas, kurį Peek naudoja bendrovei „Shenzhen Shengxingwang Supply Chain Management Co., Ltd.“ (深圳胜兴旺供应链管理有限公司) svetainėje sxwexpress.cn. Svetainė apibūdina ją kaip vieno langelio tarpvalstybinės logistikos teikėją Šendžene: jūrų ir oro krovinių gabenimas, geležinkelis į Europą, tarptautinis ekspresas ir pristatymas nuo durų iki durų eksportuotojams bei internetiniams pardavėjams.

### Kur galiu pats sekti SXW Express siuntą?

Pagrindinio puslapio laukelyje „Express Tracking“ svetainėje sxwexpress.cn: įveskite numerį ir paspauskite „Track“. SXW sekiklis atsidaro kinų kalba, taip pat turi anglišką puslapį. Šalia laukelio esantis „17TRACK“ logotipas veda į atskirą sekimo paslaugą.

### Ką SXW sekime reiškia „Customs declaration completed“?

Kad eksporto deklaracija Kinijoje atlikta prieš skrydį. Peek rodo tai kaip „In transit“: tai Kinijos, ne jūsų šalies muitinė, ir siunta nėra sulaikyta.

### Kas pristato SXW Express siuntas mano šalyje?

SXW svetainėje to nenurodoma. Siuntai į JAV SXW įrašas gali nurodyti „GOFO Express“ numerį: tada Peek įvardija GOFO ir seka siuntą ten, kai tik GOFO ją nuskaito. Priešingu atveju paklauskite pardavėjo, kuri bendrovė pristato, ir paprašykite jos sekimo numerio.

### Su kuo susisiekti dėl dingusios SXW Express siuntos?

Su pardavėju, iš kurio užsakėte: jis užsakė siuntą pas SXW. SXW svetainėje nenurodytas nei telefonas, nei el. paštas. Jei pardavėjas neatsako, atidarykite ginčą prekyvietėje.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (pagrindinis puslapis)](http://www.sxwexpress.cn/) – bendrovės pavadinimas, laukelis „Express Tracking“, atveriantis SXW sekiklį naujame skirtuke, šalia esanti „17TRACK“ logotipo nuoroda, nario prisijungimas, produktai, trumpas aprašymas su „DDU/DDP door-to-door delivery“
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – įsikūrusi Šendžene, tarpvalstybinė logistika, jūra, oras, geležinkelis ir ekspresas, DDP/DDU pristatymas ir „local last-mile delivery“, tinklas Europoje, Amerikoje, Pietryčių Azijoje, Artimuosiuose Rytuose ir Afrikoje
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – produktų sąrašas: UPS linijos iš Honkongo, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktų puslapis be telefono numerio, el. pašto ar adreso, tuščias „Online Support“ skydelis
- [SXW Express: 会员登录 (nario prisijungimas)](http://www.sxwexpress.cn:8082/) – bendrovės pavadinimas kinų kalba SXW sekimo sistemoje
- [SXW Express: trace (sekiklis, angliškas puslapis)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – SXW sekiklis anglų kalba; kiniškas puslapis atsidaro iš pagrindinio puslapio laukelio
- [Europos Komisija: ES muitinės reforma](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas už prekės rūšį siuntoms iki 150 € nuo 2026 m. liepos 1 d., 2 € Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [Europos Komisija: Gairės dėl 3 € muito ir Sąjungos tvarkymo mokesčio (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – tvarkymo mokestis už poziciją nepriklausomai nuo vertės, kas yra pozicija
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – pavadinimai, SXW numerio formatas, Peek skaito paties SXW sekiklį, žingsnių formuluotės ir etapai, Pekino laikrodis, sulaikomi iš anksto datuoti ar įrašyti žingsniai, sekimo paslaugos kaip atsarginis šaltinis, „GOFO Express“ numeris ir perdavimas nebent kanalas nurodo kitą vežėją, ką Peek rodo ir ko nerodo
:::
