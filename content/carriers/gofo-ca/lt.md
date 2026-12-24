---
title: GOFO Canada sekimas: GFCA numeriai, būsenos ir vėlavimai
description: Sekite GOFO siuntą Kanadoje: kaip atrodo GFCA numeris, ką reiškia GOFO nuskaitymai Peek ir ką daryti vėluojant, nepavykus pristatyti ar dingus siuntai.
slug: gofo-canada-siuntos-sekimas
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada yra kelių šalių tinklus turinčio siuntų vežėjo GOFO tinklas Kanadoje, naudojantis tą pačią sekimo sistemą kaip ir GOFO Jungtinėse Valstijose. GOFO teigia, kad jos Kanados tinklas veikia Toronte ir Vankuveryje, o aprėptis plečiama. Jos numeriai prasideda `GFCA`: sekite numerį Kanados GOFO sekimo puslapyje adresu gofo.com arba įklijuokite jį aukščiau esančiame laukelyje. Dar neturite numerio? Žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

## GOFO Canada sekimo numeris: kaip jis atrodo

Peek priskiria numerį GOFO Canada, kai jis atitinka šią formą, didžiosiomis ar mažosiomis raidėmis, su tarpais ar be jų:

| Forma (išgalvota) | Kas tai yra |
| --- | --- |
| `GFCA48291736405829` | GFCA ir 14 skaitmenų – GOFO Canada važtaraščio numeris. Raidę O, įvestą iškart po GFCA, Peek skaito kaip nulį |

GOFO kiekvienai siuntai taip pat suteikia sekimo numerį, kuris arba kartoja `GFCA` važtaraštį, arba yra paties pardavėjo nuorodos numeris. Peek seka tik `GFCA` važtaraštį, todėl įklijuokite būtent šį numerį.

**Panašiai atrodantys numeriai.** Kiti GOFO tinklai turi savo formas. `GFUS` ir 14 skaitmenų, `GF` ir 13, `CR` ir 12 arba `MGP` ir 13 priklauso [GOFO Express](carrier:gofo) JAV; `GFFR` ir `CIFR` numeriai – [GOFO France](carrier:gofo-fr); `GFIT` ir `CIIT` numeriai – [GOFO Italy](carrier:gofo-it); `GFNL` ir `GFES` numeriai – GOFO Nyderlandų ir Ispanijos tinklams. Nė vienas iš jų nėra GOFO Canada numeris. Daugiau apie formų atskyrimą: [sekimo numerių formatai](guide:tracking-number-formats).

## GOFO Canada sekimo būsenų paaiškinimas

GOFO Canada naudoja GOFO US nuskaitymo kodus, o Peek juos skaito pagal tą patį žemėlapį. Kanados siunta paprastai pereina šiuos nuskaitymus tokia tvarka:

| GOFO nuskaitymas | Peek etapas | Ką tai reiškia jums |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Parduotuvė sukūrė etiketę. GOFO siuntos dar neturi. |
| `Arrived at GOFO Regional Hub` | In transit | Ji pasiekė vieną iš GOFO regioninių centrų. |
| `Loaded on Vehicle` | In transit | Pakrauta kelionei tarp GOFO padalinių, pakeliui į pristatymo stotį. |
| `Arrived at GOFO Delivery Station` | In transit | GOFO stotyje, kuri ją pristato. GOFO nurodo, kad pristatymas paprastai įvyksta per 1–2 kalendorines dienas. |
| `Out for Delivery` | Out for delivery | Pas vairuotoją. |
| `Delivered` | Delivered | Pristatyta. |

Kadangi kodai bendri, eilutė, matoma JAV GOFO siuntose, lygiai taip pat pasirodo ir Kanados siuntoje. `Delivery Exception, Business Closed` yra nepavykęs bandymas, rodomas kaip „Delivery attempted“; priežastis po kablelio kinta. `Label Cancelled` reiškia, kad etiketė buvo atšaukta po sukūrimo ir jokia siunta šiuo numeriu nekeliauja; Peek tai rodo kaip „Needs attention“.

GOFO prie kai kurių nuskaitymo eilučių prideda savo pagalbos telefoną ir el. paštą; Peek tą eilutę pašalina, kaip ir pats GOFO sekimo puslapis. Pristatymo nuskaitymas rodomas taip, kaip jį rašo GOFO: `Delivered` kartu su viskuo, ką GOFO prideda po kablelio.

## GOFO Canada siunta vėluoja, praleista arba dingo

**Nejuda.** Jei rodoma tik `Shipping Label Created`, GOFO siuntos dar neturi: parduotuvė vis dar turi ją perduoti, o nuo kitos dienos Peek rašo „The sender hasn’t handed it to GOFO Canada yet.“ Peek toliau teiraujasi GOFO, o jei praeina keturios dienos be naujo nuskaitymo po to, kai GOFO jau turi siuntą, dar prieš išvežant pristatyti, siuntos puslapis Peek apie tai praneša. Daugiau apie [sekimą, kuris neatsinaujina](guide:tracking-not-updating).

**Praleistas pristatymas.** Nepavykęs bandymas rodomas kaip „Delivery attempted“ su GOFO priežastimi nuskaitymo eilutėje. GOFO teigia, kad siuntai, kuri jau buvo išvežta pristatyti, naujas bandymas paprastai atliekamas per 24 valandas; esant adreso problemai, pavyzdžiui, trūkstant buto numerio, ji gali grįžti į vietinį sandėlį, kol tikrinamas adresas. Kas vyksta toliau, priklauso nuo GOFO ir parduotuvės: žr. [praleisti pristatymai](guide:missed-delivery), ką patikrinti. Jei SMS prašo sumokėti už pakartotinį GOFO siuntos pristatymą, prieš ką nors spausdami perskaitykite [sukčių pristatymo SMS](guide:delivery-scam-texts).

**Pristatyta, bet negauta.** Peek parodo, kada GOFO nuskaitė siuntą kaip pristatytą, kartu su detalėmis, kurias GOFO prideda prie pristatymo eilutės, bet ne GOFO pristatymo nuotrauką. Pats GOFO sekimo puslapis adresu gofo.com/ca/track rodo pristatymo įrodymą, daugeliu atvejų – nuotrauką, kur siunta buvo palikta; jame prašoma užsakyme nurodyto gavėjo vardo. Pirmiausia apsižvalgykite aplink namus: prie pašto dėžutės ar bendros pašto dėžučių zonos, ir pasiteiraukite kaimyno, kartu gyvenančių asmenų arba pastato konsjeržo ar apsaugos darbuotojų. Jei jos vis tiek nėra, praneškite GOFO (žr. kontaktus žemiau), jei įmanoma, su savo namo ar pastato išorės nuotrauka, ir susisiekite su parduotuve nurodydami užsakymo numerį bei `GFCA` numerį. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Vėluoja arba dingo.** Klauskite ją išsiuntusios parduotuvės: ji turi jūsų užsakymą ir siuntimo duomenis, o GOFO nurodo, kad siuntėjas gali pateikti užklausą GOFO jūsų vardu. Ką klausti, žr. [dingusios siuntos](guide:lost-parcel). Jei siunta grįžta į parduotuvę, žr. [grąžinta siuntėjui](guide:returned-to-sender): GOFO teigia, kad grąžinamos siuntos negalima sulaikyti, todėl paprašykite parduotuvės pakeitimo arba naujos siuntos.

Užsisakėte iš Temu arba Shein? Žr. [Temu užsakymai](guide:temu-orders) ir [Shein užsakymai](guide:shein-orders). Apie importo mokesčius žr. [muitinė](guide:customs).

## GOFO Canada klientų aptarnavimas

Dėl vėluojančio, dingusio ar apgadinto užsakymo pradėkite nuo jį išsiuntusios parduotuvės ir po ranka turėkite `GFCA` numerį bei užsakymo numerį. Pačios GOFO Kanados puslapiai yra adresu gofo.com.

Dėl pristatymo problemos ar sekimo klausimo GOFO savo [Kanados klientų aptarnavimo puslapyje](https://www.gofo.com/ca/customer-service) nurodo šiuos kanalus:

- **El. paštas:** tracking@mail.gofo.com siuntų sekimui ir complaints@mail.gofo.com skundams; DUK atsakymuose GOFO nurodo ir cs@mail.gofo.com
- **Telefonas (karštoji linija gavėjams):** +1 (949) 688-6032, nuo pirmadienio iki penktadienio 9:00–21:00, šeštadienį ir sekmadienį 11:00–19:00 (GOFO laiko juostos nenurodo).
- **WhatsApp:** +1 (787) 469-5811, nuo pirmadienio iki penktadienio 9:00–21:00, šeštadienį ir sekmadienį 11:00–20:00 Rytų laiku (Eastern Time).
- **Internete:** užklausos forma, kurioje prašoma važtaraščio numerio, ir pokalbių langas – abu tame pačiame puslapyje.

## Sekite GOFO Canada siuntą su Peek

[Peek](/) atpažįsta GOFO Canada numerį pagal jo formą: `GFCA` ir 14 skaitmenų, didžiosiomis ar mažosiomis raidėmis, su tarpais ar be jų. Taip pat veikia GOFO Canada sekimo nuoroda iš gofo.com su `searchID=` ir numeriu. Peek seka tik `GFCA` važtaraštį, ne parduotuvės nuorodos numerį.

Peek skaito pačios GOFO Canada sekimą: būseną, kiekvieną nuskaitymą su jo laiku ir miestu bei provincija, kuriuos GOFO nurodo, tas vietas žemėlapyje, pristatymo laiką ir paskirties šalį. Nuskaitymai rodomi taip, kaip juos rašo GOFO, be pagalbos eilutės. Peek rodo GOFO numatomą pristatymo datą, kol siunta neišvežta pristatyti, nepristatyta, negrąžinta ar nėra atsiėmimo punkte, ir neįtraukia pristatymo nuotraukų, koordinačių bei svorio.

Kol siuntą laikote atidarytą Peek arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 30 minučių, taip pat ir tada, kai siunta išvežta pristatyti (tik per sekimo tarnybas – kas valandą, o po ramios dienos kas 3 valandas, kol siunta išvežama pristatyti). Kitu metu jis tikrina kas valandą. Po nepavykusio patikrinimo jis palaukia valandą, o rankinis atnaujinimas laukia tiek pat. Po 12 valandų turint tik „Label created“ arba „Received by carrier“, arba po dviejų dienų be naujienų, jis tikrina kas valandą, o po septynių dienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti.

Kai naujausias nuskaitymas yra keturių dienų senumo ir siunta vis dar yra etape „Label created“, „Received by carrier“ arba „In transit“, Peek pažymi ją to nuskaitymo diena, pavyzdžiui, „No tracking update since Mon 12 Oct“. Tada siuntos puslapyje rodoma „Parcels often go quiet on long flights, at customs or over a weekend.“ su nuoroda „Get help from GOFO Canada“ į GOFO Kanados klientų aptarnavimo puslapį. Po trijų savaičių be naujo nuskaitymo rodoma „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Siunta, rodanti tik `Shipping Label Created`, negauna nė vienos iš šių pastabų: Peek rašo „The sender hasn’t handed it to GOFO Canada yet.“

Peek gali pranešti pasirinkus „Every scan“, „Important steps“ arba „Delivery only“. Jis negali užsakyti pakartotinio pristatymo ar susisiekti su GOFO arba parduotuve už jus.

## Klausimai apie GOFO Canada sekimą

### Ar GOFO Canada yra patikima bendrovė?

Corporations Canada nurodo GOFO EXPRESS CANADA INC. kaip veikiančią federalinę korporaciją, numeris 1807362-7, kurios registruota buveinė yra Misisogoje, Ontarijuje. Ji perėjo į Canada Business Corporations Act jurisdikciją 2026 m. liepą, tęsdama veiklą iš Ontarijo. GOFO taip pat turi tinklus JAV, Prancūzijoje, Italijoje, Nyderlanduose ir Ispanijoje, kuriuos Peek seka atskirai.

### Ką reiškia „Loaded on Vehicle“?

GOFO pakrovė siuntą kelionei tarp dviejų savo padalinių, kol ji pasieks pristatymo stotį, kuri ją atveš jums. Kitas nuskaitymas paprastai yra `Arrived at GOFO Delivery Station`, paskui `Out for Delivery`.

### Kodėl mano GOFO sekimo numeris neveikia?

Pirmiausia patikrinkite jo formą: GOFO Canada numeris yra `GFCA` ir 14 skaitmenų. `GFUS`, `GFFR` arba `GFIT` numeris priklauso GOFO JAV, Prancūzijos ar Italijos tinklui, kurį Peek seka jo paties pavadinimu. Jei `GFCA` numeris vis tiek nieko neranda, patikrinkite jį pagal parduotuvės išsiuntimo el. laišką, tada paklauskite parduotuvės.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – veikianti federalinė korporacija 1807362-7, tęsiama iš Ontarijo pagal CBCA 2026-07-08, registruota buveinė Misisogoje
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – numerio forma, nuorodos, nuskaitymų formuluotės ir etapai, bendri su GOFO US, pagalbos eilutė, ką Peek išsaugo ir ko neįtraukia, GOFO US MGP numeriai, GOFO Canada pagalbos nuoroda
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – el. paštas, gavėjų karštoji linija ir darbo laikas, WhatsApp, užklausos forma ir pokalbis; pristatymo įrodymas, kur ieškoti, naujas bandymas per 24 valandas, 1–2 dienos iš pristatymo stoties, vėlavimai ir dingimai per siuntėją, grąžinimų negalima sulaikyti
- [GOFO Canada](https://www.gofo.com/ca) – veikia Toronte ir Vankuveryje, aprėptis plečiama
:::
