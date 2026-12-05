---
title: Paack siuntos sekimas: užsakymo numeris, pašto kodas, laikai
description: Sekite Paack siuntą su užsakymo numeriu ir pašto kodu: pristatymo langai, būsenų reikšmės, PaackGo Points, Evri PK numeriai ir susijungimas su Colis Privé.
slug: paack-siuntos-sekimas
published: 2026-12-04
updated: 2026-12-04
---

Paack yra paskutinės mylios pristatymo vežėjas internetinėms parduotuvėms. Kartu su Colis Privé, kuri nuo 2027 m. sausio pamažu perima Paack prekės ženklą, jis veikia Ispanijoje, Portugalijoje, Prancūzijoje, Belgijoje ir Liuksemburge. Sekite savo siuntą ir patikrinkite numatomą pristatymo dieną bei laiko langą įvedę tiek užsakymo numerį (arba etiketės brūkšninį kodą), tiek pristatymo pašto kodą Paack sekimo puslapyje, arba įklijuokite numerį aukščiau esančiame laukelyje ir pasirinkite Paack.

## Paack sekimo numeris: kur jį rasti

Paack sekimo puslapis prašo užsakymo numerio arba brūkšninio kodo numerio ant siuntos etiketės kartu su pristatymo pašto kodu. Dauguma Paack numerių yra pačios parduotuvės užsakymo numeriai arba etiketės brūkšniniai kodai, todėl jie neturi fiksuotos formos: ieškokite parduotuvės užsakymo ir siuntimo laiškuose arba ant etiketės. Neturite numerio? Klauskite parduotuvės arba žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number).

Neturėdamas fiksuotos formos, užsakymo numeris gali atrodyti kaip kito vežėjo numeris (išgalvoti pavyzdžiai):

| Užsakymo numeris | Į ką panašus |
| --- | --- |
| `123456789AB` | Raidės ir skaitmenys: joks konkretus vežėjas. |
| `12345678` | 8 skaitmenys: taip pat Mondial Relay, [Colisweb](carrier:colisweb) ir Heppner formatas. |
| `123456789012` | 12 skaitmenų: taip pat [FedEx](carrier:fedex), MRW, BRT ir kitų formatas. |

Jei parduotuvė sako, kad užsakymą pristato Paack, numeris priklauso Paack, kad ir kokia būtų jo forma.

Neteisingas numeris arba pašto kodas parodo `Order not found. Incorrect order number or postal code.`

## Ką reiškia Paack sekimo būsenos

Paack puslapis apibendrina kelionę keturiais žingsniais (užsakymo duomenys gauti, Paack skirstymo centre, išvežta pristatyti, pristatyta), o istorija prideda tarpinius žingsnius. Peek kiekvieną žingsnį rodo savais žodžiais:

| Peek | Ką tai reiškia jums |
| --- | --- |
| `Shipment information received` | Parduotuvė išsiuntė Paack jūsų užsakymo duomenis. Paack dar neturi siuntos. |
| `Shipment collected` | Pirmasis Paack siuntos nuskaitymas jos skirstymo centre. |
| `In transit` | Siunta yra pas Paack; ji dar neišvežta pristatyti. |
| `Courier assigned` | Pristatymui priskirtas kurjeris. Šis įrašas grįžta prieš kiekvieną naują bandymą. |
| `Out for delivery` | Pas kurjerį, rodomame laiko lange. |
| `Delivery attempt failed`, `Delivery issue` | Šį kartą nepristatyta: kurjeris negalėjo pristatyti, arba jūsų PaackGo Point buvo uždarytas, pilnas ar atsisakė priimti siuntą. |
| `New delivery attempt scheduled` | Paack bandys dar kartą naujame rodomame laiko lange. Kai Paack jį suplanuoja tą pačią akimirką kaip ir nepavykusį bandymą, jis įeina į tą žingsnį ir Peek jo atskirai nerodo. |
| `Ready for pickup` | Laukia PaackGo Point punkte; Paack puslapyje nurodyta paskutinė atsiėmimo diena. |
| `Delivered` | Pristatyta arba atsiimta PaackGo Point punkte. |
| `Returning to sender`, `Returned to sender` | Grįžta į parduotuvę arba jau grįžo ten: pavyzdžiui, neatsiimta laiku, atsisakyta arba neapmokėta PaackGo Point punkte. |
| `Shipment exception` | Problema su siunta, pavyzdžiui, pažeidimas ar dingimas PaackGo Point punkte: susisiekite su parduotuve. |

## Paack pristatymo langai ir PaackGo Points

**Laiko langas.** Paack puslapis nurodo numatomą pristatymo dieną ir laiko langą pristatymo adreso vietos laiku. Po nepavykusio bandymo rodomas naujojo bandymo langas.

**PaackGo Points** yra Paack atsiėmimo punktai. Kai siunta atvyksta ten, Paack puslapis rodo punkto pavadinimą ir adresą, paskutinę atsiėmimo dieną, atsiėmimo kodą ir QR kodą. Jei neatsiimate laiku, ji grįžta į parduotuvę.

## Paack siunta vėluoja, nepristatyta arba pažeista

Pirkote iš parduotuvės, o ne iš Paack, todėl pinigų grąžinimai, prekių grąžinimai ir atšaukimai vyksta per parduotuvę:

- **Vėluoja arba įstrigo:** žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating), tada klauskite parduotuvės.
- **Grąžinta į parduotuvę arba nėra sekimo numerio:** klauskite parduotuvės.
- **Dingusi arba pažeista:** susisiekite su parduotuve.
- **Pristatyta, bet jos nėra:** paklauskite namiškių ir kaimynų, tada parduotuvės. Daugiau skaitykite [pristatyta, bet negauta](guide:delivered-not-received).

## Paack siuntos sekimas su Peek

[Peek](/) iš karto nurodo Paack numeriams iš `PK` ir 18 skaitmenų — numeriams ant siuntų, kurias Paack pristato Evri International užsakymu — ir seka juos be pašto kodo. Iš karto nurodo Paack ir etiketės numeriui iš `5340` ir dar 14 skaitmenų arba iš `94501369` ir dar 15 skaitmenų, kuris pasitaiko ant Paack siuntų. SHEIN siuntos numeriui (`C` arba `E`, šešių skaitmenų data — metai, mėnuo, diena — ir dar 8 skaitmenys) "Change" nurodo Paack skiltyje "Fits this number". Kiti Paack numeriai neturi savito formato ir Peek negali paklausti Paack, ar ji kurį nors žino. Bet kuris kitas numeris su raidėmis paprastai lieka be vežėjo ("Peek looks it up when you track"); sudarytas tik iš skaitmenų gali būti pasiūlytas kitam tokį formatą naudojančiam vežėjui. Paspauskite "Change" ir pasirinkite Paack arba įklijuokite nuorodą į Paack sekimo puslapį su `tracking_number=` iš mydeliveries.paack.app ar paack.co/shipments/tracking.

Tada užpildykite "Delivery postcode". Laukas pažymėtas kaip neprivalomas, nes `PK` numeriui jo nereikia, tačiau kitus užsakymus Paack rodo tik su juo, o nuorodoje esantis pašto kodas nenaudojamas. `PK` numeris be pašto kodo sekamas per Evri International; su pašto kodu Peek pirmiausia klausia pačios Paack puslapio ir grįžta prie Evri International, jei Paack neranda poros arba neatsako. Jei anksčiau jau nurodėte pašto kodą, Peek jį pasiūlo po laukeliu ("Use …") pridedant siuntą ir skiltyje "Change carrier". Paack atsako tik tada, kai sutampa abu, tad neteisinga pora atrodo kaip nežinomas numeris. Pašto kodas perduodamas Paack ir, kai reikia, sekimo paslaugoms. Peek pakeičia numerį didžiosiomis raidėmis ir pašalina tarpus, taškus bei brūkšnelius: jei nieko neatsiranda, išbandykite ir Paack puslapį su tiksliai taip parašytu numeriu.

Matote būseną, istoriją bei numatomą dieną ir laiko langą pristatymo adreso vietos laiku (Kanarų salų laiku pašto kodams, prasidedantiems 35 arba 38). Istorijos laikai rodomi jūsų laiko juostoje: svetainėje peektracker.com ir iPhone bei Android programėlėse eilutė po ja nurodo juostą ("Times are in your time zone: …"). PaackGo Point punkte Peek turėtų rodyti jo pavadinimą ir adresą (dar nematyta tikroje siuntoje), bet niekada nerodo atsiėmimo kodo, QR kodo ar termino: dėl jų atidarykite Paack puslapį. Žingsniai rodomi paties Peek žodžiais; atsiėmimas PaackGo Point punkte rodomas kaip "Delivered". Paack nenurodo savo nuskaitymų vietos ir nemini kito vežėjo, todėl Peek kito neseka. Tačiau `PK` numeriui istorija ateina iš Evri International sekiklio su jo formuluotėmis ir vietomis. Parduotuvės pavadinimas praleidžiamas, o jūsų adresas nerodomas; jūsų vardas rodomas skiltyje "Recipient" jūsų siuntos puslapyje, niekada bendrinamoje nuorodoje. Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, patikros vyksta iki kas 10 minučių arba kas 2 minutes tą dieną, kai Paack nuskaito siuntą kaip išvežtą pristatyti, nuo 6:00 vietos laiku arba, kai Paack pateikia laiko langą, pusvalandį prieš jam prasidedant, kol atsako pačios Paack ar Evri sekiklis (tik per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu — kas valandą. Peek gali jums pranešti apie kiekvieną nuskaitymą, svarbius žingsnius arba tik pristatymo dieną. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo "Label created" arba "Received by carrier"), Peek tikrina kas valandą, o po septynių dienų be naujienų ties "Label created" — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti.

## Klausimai apie Paack sekimą

### Kaip patikrinti savo Paack pristatymo laiko langą?

Įveskite užsakymo numerį ir pristatymo pašto kodą Paack sekimo puslapyje (arba pridėkite abu į Peek): Paack parodo numatomą pristatymo dieną bei vietinį laiko langą ir jį atnaujina suplanavus naują bandymą.

### Kodėl Paack prašo mano pašto kodo ir kodėl rodo "Order not found"?

Paack traktuoja užsakymo numerį ir pristatymo pašto kodą kaip porą — jei kuris nors neteisingas arba priklauso kitam adresui, Paack grąžina `Order not found`. Be pašto kodo Peek seka tik `PK` + 18 skaitmenų numerius (iš Evri International).

### Ką reiškia, kai Paack perkelia pristatymą į kitą laiką?

Po nepavykusio bandymo pristatyti į namus (`Delivery attempt failed`) arba dėl uždaryto ar pilno PaackGo Point (`Delivery issue`) Paack suplanuoja kitą pristatymo bandymą ir atnaujina numatomą laiko langą savo sekimo puslapyje.

### Kaip veikia atsiėmimas PaackGo Point punkte?

Kai siunta pasiekia `Ready for pickup`, Paack sekimo puslapyje nurodomas PaackGo Point pavadinimas ir adresas, paskutinė atsiėmimo diena, atsiėmimo kodas ir QR kodas. Po termino paliktos siuntos grąžinamos parduotuvei.

### Kas yra Paack ir kaip jis susijęs su Colis Privé?

Paack yra el. prekybos paskutinės mylios vežėjas, kuris 2026 m. vasarą susijungė su Colis Privé, kad veiktų su vienu Paack prekės ženklu, nuo 2027 m. sausio pamažu diegiamu Prancūzijoje, Belgijoje, Liuksemburge, Ispanijoje ir Portugalijoje. Iki tol, pasak Colis Privé, pristatymas ir sekimas tęsiasi kaip įprasta: sekite siuntą pas vežėją, kurį nurodo jūsų parduotuvė.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 2026 m. spalio 16 d.: kartu nuo 2026 m. vasaros, vienas prekės ženklas nuo 2027 m. sausio, penkios šalys, pristatymas ir sekimas kaip įprasta
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – užsakymo numeris arba etiketės brūkšninis kodas su pašto kodu, pranešimas „nerasta“, numerių formatai, žingsniai ir Peek saugomos formuluotės, pristatymo langas, PaackGo Points
:::
