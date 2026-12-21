---
title: GOFO Express sekimas: būsenos, nuotraukos ir pagalba
description: Sekite GOFO Express siuntą JAV: kaip atrodo sekimo numeris, ką reiškia būsenos, nepavykę pristatymai, pristatymo nuotraukos ir pagalbos kontaktai.
slug: gofo-express-siuntos-sekimas
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express yra JAV siuntų vežėjas: jis paima siuntas iš siuntėjo sandėlio ir per savo mazgus perkelia jas į jūsų vietovę aptarnaujančią pristatymo stotį. Įklijuokite numerį į aukščiau esantį laukelį, kad sektumėte savo siuntą; GOFO svetainė taip pat turi sekimo įrankį. Numerį pateikia parduotuvė, išsiuntusi jūsų užsakymą, dažniausiai išsiuntimo el. laiške arba užsakymo puslapyje. Ten jo nėra? Žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

## GOFO sekimo numeris: kaip jis atrodo

GOFO JAV numeriai būna keturių formų. Tie, kuriuos Peek susieja su GOFO, su išgalvotais skaitmenimis:

| Forma (išgalvota) | Kas tai |
| --- | --- |
| `GFUS12345678901234` | GFUS ir 14 skaitmenų: GOFO JAV važtaraščio numeris. Raidę O, įvestą iškart po GFUS, Peek skaito kaip nulį |
| `GF1234567890123` | GF ir 13 skaitmenų: senesnė serija, kurią GOFO vis dar seka |
| `CR123456789012` | CR ir 12 skaitmenų: kita senesnė serija |
| `MGP1234567890123` | MGP ir 13 skaitmenų: sekimo numeris, kurį kai kurios siuntos turi šalia savo GFUS važtaraščio |

Kai kurios siuntos turi ir GFUS važtaraščio numerį, ir CR sekimo numerį, arba MGP sekimo numerį (MGP ir 13 skaitmenų), ir bet kuris iš jų randa tą pačią siuntą. DHgate siuntoms, kurias GOFO pristato [DHLink](carrier:dhlink) užsakymu, sekimo numeris yra pačios DHLink numeris — `FC` ir 13 skaitmenų, ir GOFO sekimo sistema randa siuntą pagal jį taip pat.

**Panašiai atrodantys numeriai.** GOFO valdo tinklus ir kitose šalyse, kiekvienas turi savus numerius: `GFCA` numeris su 14 skaitmenų priklauso [GOFO Canada](carrier:gofo-ca), `GFFR` ir `CIFR` numeriai — [GOFO France](carrier:gofo-fr), `GFIT` ir `CIIT` numeriai — [GOFO Italy](carrier:gofo-it), `GFES` ir `CIES` numeriai — GOFO Spain, o `GFNL` ir `CINL` numeriai — GOFO Netherlands. Peek juos atpažįsta iškart ir seka tos šalies tinkle. `YT` numeris priklauso [YunExpress](carrier:yunexpress), net kai galutinį pristatymą atlieka GOFO: GOFO JAV sekimo įrankis priima tą patį numerį, o YunExpress sekimas taip pat rodo GOFO skenavimus.

## GOFO sekimo būsenų paaiškinimas

GOFO skenavimai pateikiami anglų kalba. Toliau nurodyti tie, su kuriais siunta gali susidurti, apytiksliai iš eilės; ne kiekviena siunta pereina visus:

| GOFO būsena | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Shipping Label Created` | Siuntėjas sukūrė etiketę. GOFO dar neturi siuntos. | „Label created“ |
| `Pick Up Start` | GOFO išvyko paimti siuntos iš siuntėjo; jos dar neturi. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO dar negavo siuntos iš siuntėjo sandėlio. | „Label created“ |
| `Pick Up Success` | GOFO paėmė siuntą iš siuntėjo. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | Pasiekė pirmąjį GOFO mazgą. | „Received by carrier“ |
| `Arrived at Sorting Center` | Pasiekė rūšiavimo centrą prieš regioninį mazgą. | „In transit“ |
| `Arrived at GOFO Regional Hub` | Pasiekė mazgą pakeliui pas jus. | „In transit“ |
| `Processing at GOFO Facility` | Rūšiuojama GOFO padalinyje. | „In transit“ |
| `Departed GOFO Regional Hub` | Išvyko iš to mazgo. | „In transit“ |
| `Loaded on Vehicle` | Pakrauta į transporto priemonę kitai atkarpai. | „In transit“ |
| `In Transit to Next Facility` | Keliauja tarp GOFO padalinių. | „In transit“ |
| `Arrived at GOFO Delivery Station` | Vietinėje stotyje, aptarnaujančioje jūsų vietovę. GOFO nurodo, kad pristatymas paprastai įvyksta per 1–2 kalendorines dienas. | „In transit“ |
| `Departed GOFO Delivery Station` | Išvyko iš stoties. | „In transit“ |
| `Out for Delivery` | Šiandien pas vairuotoją. | „Out for delivery“ |
| `Delivered` | Vairuotojas pristatė siuntą. | „Delivered“ |
| `Delivery Exception, Business Closed` | Vairuotojas negalėjo pristatyti, nes įmonė buvo uždaryta. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adresas neteisingas arba neišsamus, kartais pažymimas kitą dieną po nepavykusio pristatymo: siunta laukia, kol kas nors pridės trūkstamus duomenis. | „Needs attention“ |
| `Label Cancelled` | Etiketė atšaukta: šiuo numeriu jokia siunta nekeliauja. | „Needs attention“ |

GOFO pristatymo skenavimas po kablelio gali pridėti detalę, o jos sekimo puslapis taip pat rodo numatomą pristatymo datą.

## GOFO pristatymas: nuotraukos ir nepavykę pristatymai

**Pristatymo nuotraukos.** Įvedus užsakyme nurodytą gavėjo vardą, GOFO sekimo puslapis parodo pristatymo įrodymą, daugeliu atvejų su nuotrauka, kur siunta buvo palikta. Peek nuotraukas praleidžia.

**Nepavykęs pristatymas.** `Delivery Exception` reiškia, kad vairuotojas bandė pristatyti, bet negalėjo. Priežastis nurodoma po kablelio ir skiriasi; `Business Closed` yra viena iš jų. Peek tada rodo siuntą kaip „Delivery attempted“ ir cituoja GOFO eilutę skiltyje „What GOFO Express says“. GOFO nurodo, kad paprastai bando dar kartą per 24 valandas. Adreso problema, pavyzdžiui, trūkstamas buto numeris, kurią GOFO sekimas gali rodyti kaip `Incorrect/Insufficient Address…` (žr. lentelę aukščiau), gali grąžinti siuntą į vietinį sandėlį: praneškite parduotuvei, kuri ją išsiuntė. Siuntos iš GOFO patys atsiimti negalite.

## GOFO siunta vėluoja, negauta arba neužsakyta

**Nejuda.** Jei rodoma tik `Shipping Label Created`, `Pick Up Start` arba `Pickup Exception…`, GOFO dar neturi siuntos: paklauskite parduotuvės, ar ji išsiuntė. Po vienos tokios dienos Peek praneša, kad siuntėjas dar neperdavė siuntos. Jei prieš siuntai išvykstant pristatyti praeina keturios dienos be naujo skenavimo, Peek parodo pastabą su nuoroda „Get help from GOFO Express“ į GOFO klientų aptarnavimo puslapį. Daugiau apie [neatsinaujinantį sekimą](guide:tracking-not-updating).

**Jūsų teisės vėluojant užsakymui.** Pagal FTC taisyklę Mail, Internet, or Telephone Order Merchandise Rule pardavėjas turi išsiųsti prekę per nurodytą terminą arba per 30 dienų nuo užsakymo, jei terminas nenurodytas. Jei išsiuntimas vėluoja, pardavėjas privalo jums pranešti ir leisti pasirinkti: sutikti su vėlavimu arba atšaukti užsakymą ir gauti visų pinigų grąžinimą. Jei neišsiunčia, jis skolingas visą pinigų grąžinimą, ne vien dovanų kortelę ar parduotuvės kreditą. Pirmasis FTC žingsnis: susisiekite su pardavėju.

**Pristatyta, bet negauta.** Patikrinkite pristatymo nuotrauką GOFO sekimo puslapyje, apsidairykite prie pašto dėžutės, paklauskite kaimynų arba pastato konsjeržo. Tada praneškite GOFO, informuokite parduotuvę ir žr. [pristatyta, bet negauta](guide:delivered-not-received). Jei užsakymo taip ir negavote, o įmonė negrąžina mokesčio, FTC nurodo jį užginčyti per savo kortelės išdavėją. Mokant kreditine kortele, ginčas turi būti pateiktas raštu per 60 dienų nuo pirmosios sąskaitos išrašo su tuo mokesčiu išsiuntimo jums.

**Jums atsiųsta siunta, kurios neužsakėte.** Pagal JAV įstatymus neprivalote mokėti už prekes, kurių neužsakėte, nei jų siųsti atgal: FTC nurodo, kad galite jas pasilikti kaip nemokamą dovaną.

**Dingusi.** Susisiekite su parduotuve: GOFO nurodo, kad siuntėjas gali pateikti užklausą GOFO jūsų vardu. Taip pat paprašykite parduotuvės pinigų grąžinimo arba naujos siuntos; daugiau skiltyje [dingusi siunta](guide:lost-parcel).

**Grąžinta.** GOFO grąžina siuntą, pažeistą gabenant, arba siuntą su neteisingu ar neišsamiu adresu, arba adresu, kurio negali aptarnauti, pavyzdžiui, kariniu adresu. Kai ji jau keliauja atgal, sustabdyti jos nebegalima: paprašykite parduotuvės naujos siuntos. Daugiau skiltyje [grąžinta siuntėjui](guide:returned-to-sender).

## GOFO Express klientų aptarnavimas

Dėl visko, kas susiję su pačiu užsakymu, pradėkite nuo parduotuvės, kuri jį išsiuntė. Dėl paties pristatymo GOFO klientų aptarnavimo puslapis — tas pats, kurį atveria Peek nuoroda „Get help from GOFO Express“ — 2026 m. lapkričio 4 d. nurodė šiuos kontaktus (laikas — JAV Rytų laiku, Eastern):

- **Telefonas, gavėjų linija:** +1 (949) 688-6032, nuo 9:00 iki 21:00 pirmadieniais–penktadieniais, nuo 11:00 iki 19:00 šeštadieniais ir sekmadieniais.
- **WhatsApp:** +1 (787) 469-5811, nuo 9:00 iki 21:00 pirmadieniais–penktadieniais, nuo 11:00 iki 20:00 šeštadieniais ir sekmadieniais.
- **El. paštas:** cs@mail.gofo.com, arba užklausos forma ir pokalbių langas tame pačiame puslapyje. Formoje prašoma važtaraščio numerio, tad turėkite savo GOFO numerį po ranka.

## GOFO Express siuntų sekimas su Peek

[Peek](/) iškart įvardija GOFO Express pagal `GFUS` numerį („Detected carrier“). Pagal `GF`, `CR` arba `MGP` numerį jis paklausia GOFO, ar ši turi siuntą, ir įvardija GOFO Express, kai turi. Tarpai numeryje neturi reikšmės. Kol GOFO numerio nežino, Peek toliau tikrina; siunta, priskirta GOFO Express (`GFUS` numeris arba siunta, kuriai pasirinkote GOFO), tuo metu rodo „Waiting for GOFO Express“. Jei po dviejų dienų GOFO vis dar nežino tokios siuntos numerio ir niekas kitas dėl jos neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Peek paskyroje numeris paskui vėl tikrinamas tik praėjus 3 ir 7 dienoms nuo pridėjimo, o po 14 dienų nebetikrinamas, nebent siunta atnaujinama rankiniu būdu arba atidaroma jos nuoroda. AliExpress / Cainiao dalį AliExpress siuntų seka pagal GOFO `GFUS` numerį: kai GOFO dvi dienas rodo tik etiketę, Peek taip pat paklausia Cainiao apie kelionę prieš GOFO. Taip pat galite pasirinkti GOFO Express paspaudę „Change“ arba įklijuoti GOFO JAV sekimo nuorodą su `searchID=` ir numeriu joje.

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek nuskaito GOFO JAV sekimą iki kas 30 minučių, taip pat ir tada, kai siunta išvežta pristatyti; kitu metu – kas valandą. Po nepavykusio patikrinimo jis palaukia valandą, o rankinis atnaujinimas laukia tiek pat. Po dviejų dienų be naujienų (po 12 valandų, kol siunta vis dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis rodo būseną, kiekvieną skenavimą su GOFO nurodytu miestu ir valstija, tas vietas žemėlapyje, tikslų kiekvieno skenavimo laiką, pristatymo laiką ir paskirties vietą. Peek iš kiekvieno skenavimo pašalina eilutę su GOFO pagalbos kontaktais ir kiekvieną skenavimą rodo taip, kaip jį rašo GOFO, įskaitant pristatymo detalę po kablelio. Peek rodo GOFO numatomą pristatymo dieną, kol siunta dar neišvyko pristatyti, nėra pristatyta ar grąžinta, ir praleidžia pristatymo nuotraukas, koordinates bei svorį, todėl nuotraukoms atidarykite GOFO puslapį. Peek gali pranešti apie kiekvieną skenavimą, tik svarbius žingsnius arba tik pristatymo dieną. Susisiekti su GOFO ar parduotuve už jus jis negali.

## Klausimai apie GOFO sekimą

### Ar GOFO Express yra patikimas?

Taip. GOFO Express yra JAV siuntų vežėjas su savo sekimo sistema, sekančia siuntas nuo siuntėjo sandėlio per GOFO mazgus iki pristatymo stočių. GOFO nurodo, kad jos JAV tinklas apima daugiau nei 12 000 pašto kodų (ZIP codes) ir pasiekia 75 % gyventojų. GOFO taip pat valdo tinklus Kanadoje, Prancūzijoje, Italijoje, Ispanijoje ir Nyderlanduose, kiekvieną su savais numeriais.

### Ką GOFO sistemoje reiškia Shipping Label Created?

Siuntėjas sukūrė siuntimo etiketę, o GOFO dar neturi siuntos. Tada seka `Pick Up Start`, kai GOFO išvyksta jos paimti, ir `Pick Up Success`, kai jau ją turi.

### Kodėl neveikia mano GOFO sekimo numeris?

Patikrinkite, ar tai JAV GOFO numeris: GFUS, GF, CR arba MGP. `GFCA`, `GFFR`, `GFIT`, `GFES` ir `GFNL` numeriai priklauso GOFO tinklams kitose šalyse, o `YT` numeriai — YunExpress. DHgate siuntą, kurią pristato GOFO, GOFO sekimo sistemoje galima patikrinti ir pagal DHLink `FC` numerį. Jei parduotuvė numerį jums pateikė ką tik, GOFO jo dar gali nežinoti: Peek toliau tikrina. Jei po dviejų dienų GOFO jo vis dar nežino, o siunta priskirta GOFO Express, Peek paprašo numerį patikrinti, pasirinkti kitą vežėją arba siuntą ištrinti. Jei rodoma `Label Cancelled`, šiuo numeriu niekas nekeliauja, tad paprašykite parduotuvės teisingo numerio.

### Kodėl mano AliExpress užsakymas turi GOFO numerį?

Cainiao, sekanti AliExpress užsakymus, dalį jų seka pagal GOFO GFUS numerį, kai JAV juos pristato GOFO. Pagal GFUS numerį Peek klausia GOFO, o kol GOFO rodo tik etiketę — ir Cainiao. Daugiau skiltyje [AliExpress užsakymai](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefonas, WhatsApp, el. paštas ir darbo valandos, forma ir pokalbių langas, jokio savarankiško atsiėmimo; DUK: pristatymo įrodymas, pakartotinis pristatymas, adreso problemos, 1–2 dienos nuo stoties, siuntėjo užklausa, grąžinimai
- [GOFO: Home](https://www.gofo.com/us/) – daugiau nei 12 000 pašto kodų (ZIP codes), 75 % gyventojų
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – išsiuntimo terminai, vėlavimai ir pinigų grąžinimas, kortelių ginčai, neužsakytos prekės
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – GOFO numerių formos ir tinklai kitose šalyse, GFUS, CR ir MGP numeriai, DHLink FC numeriai, YunExpress numeriai, GOFO sekimo ir pagalbos puslapiai, skenavimų formuluotės, jų reikšmės ir ką už kiekvieną rodo Peek, ką rodo GOFO puslapis ir ką nuskaito Peek, Cainiao
:::
