---
title: GEODIS Poland sekimas: PL numeris, būsenos ir pristatymas
description: Sekite GEODIS Poland (buvusio PEKAES) siuntą sistemoje Strefa Klienta: PL + 16 skaitmenų, būsenos, palečių pristatymas, pretenzijos ir +48 22 460 26 26.
slug: geodis-poland-siuntos-sekimas
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network, įsikūrusi Błonie mieste, anksčiau vadinta PEKAES, kol GEODIS ją įsigijo 2021 metais) yra SNCF priklausančios GEODIS grupės Lenkijos palečių ir siuntų tinklas, standartiniu terminu Lenkijoje nurodantis 24–48 valandas (paletės privatiems adresams pristatomos nuo pirmadienio iki penktadienio, 8:00–16:00). Ką daryti toliau, priklauso nuo to, ką Jums pateikė siuntėjas:

- **Numeris iš PL ir 16 skaitmenų arba nuoroda į Strefa Klienta:** tai GEODIS Poland siunta, paketas arba paletė. Įklijuokite numerį ar nuorodą į laukelį viršuje arba ieškokite numerio GEODIS Poland sekimo svetainėje [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Kitas GEODIS numeris:** Peek skaito dar vieną GEODIS sekimo sistemą — GEODIS France, kurios numeriai prasideda 1G (žemiau). Paieška geodis.com randa oro, jūrų ir paskutinės mylios siuntas, o kelių transporto siuntas nukreipia į Strefa Klienta.
- **Neturite numerio:** jį pateikia parduotuvė arba siuntėjas, dažniausiai užsakymo patvirtinime arba išsiuntimo el. laiške.

## GEODIS Poland sekimo numeris: formatas ir kur jį rasti

GEODIS dirba tik verslo klientams, todėl numerį turi tas, kas išsiuntė prekes per GEODIS — paprastai parduotuvė arba gamintojas: jei jo neturite, kreipkitės į siuntėją. Vis tiek nerandate? Žiūrėkite, [kaip rasti sekimo numerį](guide:find-tracking-number).

| Numeris (išgalvotas) | Kas tai yra |
| --- | --- |
| `PL4829105736491827` | PL ir 16 skaitmenų: GEODIS Poland siuntos numeris, kurį jos sekimo sistema vadina „Shipment No.“. |
| `1G0000000000` | 1G ir 10 didžiųjų raidžių arba skaitmenų: [GEODIS](carrier:geodis) Prancūzijoje numeris, sekamas GEODIS Prancūzijos gavėjų portale, o ne Strefa Klienta. |

Strefa Klienta sistemoje įveskite numerį į laukelį „Enter Shipment No.“ ir paspauskite „Search“. Jei sistema atsako `Shipment with such number does not exist`, ji šio numerio nežino: susisiekite su parduotuve arba siuntėju, kaip pataria GEODIS, kai numeris neveikia. Atsakymas lenkų kalba `Proszę wprowadzić właściwy numer przesyłki.` prašo galiojančio siuntos numerio: patikrinkite, ar nepadarėte rašybos klaidos.

## Ką reiškia GEODIS Poland sekimo būsenos

Strefa Klienta veikia lenkų ir anglų kalbomis. Paieška pirmiausia parodo santrauką: būseną, pristatymo šalį, terminalus, datas, vienetų skaičių bei pristatymo pašto kodą ir miestą. Nuoroda „Details“ atveria skenavimus su kiekvieno jų laiku ir terminalo vieta. Angliškos formuluotės tokia tvarka, kokia siunta jas paprastai praeina:

| Ką rašo GEODIS | Ką tai reiškia Jums |
| --- | --- |
| `Received from the sender` | GEODIS paėmė siuntą iš siuntėjo. |
| `Inbound Scan From Driver to Terminal` | Vairuotojas atvežė siuntą į terminalą: surinkimo terminalą po paėmimo arba, po `Outbound for Delivery`, pristatymo terminalą maršruto pabaigoje. Jei prieš tai nėra `Consignee Absent` ar `Failed delivery (SMS)`, tame maršrute pristatymo bandymas nebuvo atliktas: siunta laukia kito reiso. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Išvyko iš to terminalo sunkvežimiu link Jūsų adresą aptarnaujančio terminalo. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Pasiekė terminalą, iš kurio bus pristatyta. |
| `Awaiting Delivery` | Laukia šiame terminale pristatymo maršruto. |
| `Outbound for Delivery` | Yra pristatymo automobilyje. |
| `Consignee Absent` | Vairuotojas nerado Jūsų vietoje. |
| `Failed delivery (SMS)` | Pristatymo bandymas nepavyko, patvirtinta SMS žinute. |
| `Awaiting designation of new delivery date` | GEODIS laukia, kol bus paskirta nauja pristatymo data. |
| `Awaiting Decision` | GEODIS laukia siuntėjo nurodymų. |
| `Delivery Refusal` | Gavėjas atsisakė priimti siuntą. |
| `Request for Return` | GEODIS gavo nurodymą grąžinti siuntą: ji jau pakeliui atgal pas siuntėją, bet dar ten neatvyko. |
| `Delivered` | Pristatyta. `Delivered (SMS)` reiškia tą patį, patvirtinta SMS žinute. |
| `Claim Received` | Pateikta pretenzija. Tai tik įrašas; siunta nejuda. |

Keli skenavimai žymi sustabdymą: `Stopped at Hub` ir `Stopped at Collection Terminal` (siunta sulaikyta rūšiavimo centre arba pradiniame terminale), `Not Dispatched` (praleido suplanuotą sunkvežimį ar maršrutą, bet vis dar yra tinkle) ir `Failure`. Eilutė, prasidedanti `Pseudoscan`, panaikina ankstesnius pristatymo, grąžinimo ir pretenzijos skenavimus. Lenkiškas puslapis rodo tuos pačius etapus lenkų kalba, pavyzdžiui, `wydanie do dostawy` reiškia išduota pristatymui, o `doręczone` — pristatyta. Daugiau apie etapus skaitykite vadove [sekimo būsenos](guide:tracking-statuses).

## GEODIS pristatymas Lenkijoje: pristatymas į namus, pranešimai ir atsiėmimas

GEODIS bendrosios sąlygos, galiojančios nuo 2024 m. lapkričio 4 d., nustato pristatymo tvarką. Jos saisto užsakovą — pervežimą užsakiusią įmonę (dažniausiai parduotuvę) — ir daugumą pristatymo taisyklių taiko palečių (dalinių krovinių) siuntoms:

- **Nepavykęs pristatymas.** Jei Jūsų nėra namuose, vairuotojas palieka pranešimą apie bandymą. Po antrojo nesėkmingo bandymo siunta grąžinama siuntėjui; ji taip pat grąžinama, jei jos atsisakote arba siuntėjas nurodė neteisingą adresą. Žiūrėkite [nepavykęs pristatymas](guide:missed-delivery) ir [grąžinta siuntėjui](guide:returned-to-sender).
- **Paletės privačiu adresu.** GEODIS jas pristato tik darbo dienomis, nuo pirmadienio iki penktadienio, 8:00–16:00. Užsakovas privalo pateikti Jūsų mobiliojo telefono numerį: GEODIS juo siunčia pristatymo pranešimus ir iš anksto suderina pristatymą telefonu, SMS arba el. paštu, paskambindama vėliausiai tą dieną, kurią gali pristatyti. Jei nepavyksta su Jumis susisiekti per dvi darbo dienas, ji susisiekia su užsakovu ir grąžina siuntą siuntėjui.
- **Iškrovimas.** Vairuotojas paletę privačiu adresu iškrauna žemės lygyje arba artimiausioje saugioje, kietos dangos vietoje, jei sunkvežimis negali ten saugiai sustoti. Įnešimas į vidų („wniesienie“), nustatyta valanda ir pristatymas iki 10:00 arba 12:00 (tik kai kuriuose pašto koduose) yra atskiros paslaugos, kurias gali užsakyti užsakovas.
- **Atsiėmimas terminale.** Kai užsakovas paprašo, kad siuntą atsiimtumėte GEODIS terminale, ji laukia 48 valandas, skaičiuojamas darbo dienomis nuo to nurodymo. Atsiimti galima nuo pirmadienio iki penktadienio, 11:00–16:00; vėliau ji grąžinama siuntėjui.
- **Apmokėjimas pristatymo metu.** Galite mokėti grynaisiais arba kortele, per BLIK ar kitu negrynuoju būdu, kurį priima GEODIS, iki 10 000 PLN.
- **Parašas.** Pasirašote vairuotojo įrenginyje arba pristatymo dokumentuose. GEODIS sąlygos numato, kad prieš pasirašydami negalite tikrinti turinio, todėl apžiūrėkite pakuotę ir visus pažeidimus ar trūkumus iškart pažymėkite dokumentuose.

## GEODIS Poland siunta vėluoja, apgadinta arba nepristatyta

**Nesinaujina.** Jei skenavimai sustoja kelioms dienoms, žiūrėkite [kodėl sekimas nesinaujina](guide:tracking-not-updating) ir paklauskite parduotuvės.

**Vėluoja.** Lenkijos vartotojų teisių institucija UOKiK nurodo, kad pardavėjas privalo pristatyti prekes nedelsdamas ir ne vėliau kaip per 30 dienų nuo pirkimo, jei nesutarėte kitaip. Po to galite suteikti pardavėjui papildomą terminą, o jei prekės vis tiek neatvyksta — nutraukti sutartį.

**Apgadintos ar trūkstamos prekės.** Pristatymo metu su vairuotoju surašykite žalos aktą („protokół szkody“) GEODIS blanke, kurį pasirašote abu. Apie paslėptus pažeidimus ar trūkumą praneškite GEODIS per 7 dienas nuo gavimo; pretenzijos teikėjas turi įrodyti, kad tai įvyko prieš pristatymą. Išsaugokite prekes GEODIS apžiūrai ir padarykite nuotraukų, kuriose matytųsi data ir laikas. GEODIS pretenzijos forma įspėja, kad vien žalos aktas nėra pretenzija. Žiūrėkite [apgadinta siunta](guide:damaged-parcel).

**Kas teikia pretenziją.** Pagal GEODIS sąlygas pretenziją teikia užsakovas arba jo raštu įgaliotas asmuo. Ji siunčiama raštu pretenzijų skyriui Błonie mieste be delsimo: per 14 dienų nuo gavimo dėl žalos ar trūkumo ir per 21 dieną nuo planuotos pristatymo dienos dėl vėlavimo ar praradimo. Kaip pirkėjas kreipiatės į parduotuvę: UOKiK pabrėžia, kad pardavėjas atsako už siuntą, kol ją gaunate, net kai žalą sukėlė vežėjas, todėl skundžiatės pardavėjui, kuris pateikia pretenziją vežėjui.

## GEODIS Poland kontaktai ir klientų aptarnavimas

GEODIS kontaktiniai kanalai Lenkijoje, patikrinti 2026 m. lapkričio 14 d.:

- **Klientų aptarnavimas (Dział Obsługi Klienta):** +48 22 460 26 26, kaip nurodyta lenkiškame Strefa Klienta puslapyje. Darbo valandos nenurodytos.
- **Pretenzijos paštu:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Pretenzijos ir žalos akto blankai yra Strefa Klienta sistemoje.
- **Padaliniai:** [GEODIS Lenkijos kontaktų puslapis](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) pateikia 42 vietas Lenkijoje su adresais, tarp jų ir GEODIS Road Network padalinius.
- **Internetinė forma:** forma svetainėje geodis.com skirta kainų pasiūlymams ir reikalauja įmonės pavadinimo — ji skirta verslui.

## GEODIS Poland siuntos sekimas su Peek

PL ir 16 skaitmenų nėra tik GEODIS priklausantis formatas (PL žymi Lenkiją), todėl Peek negali atpažinti GEODIS Poland vien pagal numerį. Vis tiek jį įklijuokite: Peek seka daugiau nei 4 500 vežėjų. Programa paklausia GEODIS Poland, ar ši žino numerį, ir parodo „GEODIS Poland has this parcel.“, kai numeris randamas. Jei GEODIS jo dar nepateikia, prie siuntos rodoma „Probably GEODIS Poland“ ir „Waiting for GEODIS Poland’s first scan“, kol Peek toliau tikrina; jei GEODIS numerio nerodo ir po savaitės, Peek pasiūlo pasitikslinti numerį pas siuntėją arba pasirinkti kitą vežėją. Norėdami nustatyti vežėją patys, vežėjo eilutėje paspauskite „Change“ ir pasirinkite „GEODIS Poland“ skiltyje „Fits this number“ arba jo paieškokite — įvedus Pekaes jį taip pat rasite. Vien „GEODIS“ reiškia GEODIS France. Jau pridėtai siuntai naudokite „Change carrier“. Nuorodai į Strefa Klienta su numeriu nieko iš to nereikia: Peek iškart ją atpažįsta kaip GEODIS Poland.

Peek skaito Strefa Klienta anglų kalba ir rodo būseną, kiekvieną skenavimą angliška GEODIS formuluote su terminalo vieta, pristatymo laiką ir paskirties šalį. Skenavimai Lenkijos terminaluose skaitomi Varšuvos laiku; terminalas užsienyje išlaiko savo laiką. Peek kiekvieną laiką rodo Jūsų įrenginio laiko juostoje; svetainėje peektracker.com bei iPhone ir Android programėlėse istorija baigiasi eilute „Times are in your time zone:“ ir jos pavadinimu. Kai eilutė `Pseudoscan` atšaukia ankstesnius skenavimus, Peek juos taip pat pašalina, o `Claim Received` palieka ankstesnę būseną nepakeistą. GEODIS sekimo sistema nepateikia numatomos pristatymo datos, svorio, paslaugos pavadinimo, gavėjo vardo ar pristatymo patvirtinimo. Peek praleidžia pristatymo pašto kodą, vienetų skaičių, terminalų kodus ir pastabas, kuriose gali būti pasirašiusio asmens vardas. Kol siunta pakeliui, maršrutas Jūsų žemėlapyje gali baigtis pristatymo mieste; bendrinamose nuorodose jis nerodomas.

Kol siuntą laikote atidarytą arba pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių, o nuo 6:00 vietos laiku tą dieną, kai GEODIS nuskaito siuntą kaip išduotą pristatymui — iki kas 2 minutes, kol atsako pati GEODIS sekimo sistema (tik per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu kas valandą. Po dviejų dienų be naujienų (po 12 valandų, kol siunta vis dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie kiekvieną skenavimą, svarbius etapus arba tik pristatymo dieną. Jis negali paskirti pristatymo datos, sutarti atsiėmimo ar pateikti pretenzijos: skambinkite GEODIS arba klauskite parduotuvės.

## Klausimai apie GEODIS Poland sekimą

### Ar GEODIS Poland yra tas pats, kas PEKAES?

Taip. GEODIS įsigijo PEKAES 2021 metais, ir dabar šį tinklą valdo GEODIS Road Network. Jo sekimo sistema tebeveikia adresu strefaklienta.pekaes.geodis.pl.

### Kiek laiko GEODIS užtrunka pristatyti siuntas ir paletes Lenkijoje?

GEODIS Lenkijoje nurodo 24–48 valandas standartiniu būdu arba kitą dieną iki vidurdienio skubiu pristatymu. Jos sąlygos siuntoms iki 30 kg numato 48 valandas nuo paėmimo (neskaičiuojant savaitgalių ir švenčių), o paletėms — 2 darbo dienas, abiem atvejais „paprastai“.

### Ar GEODIS pristato šeštadieniais Lenkijoje ir ar vairuotojas įneš užsakymą į vidų?

GEODIS sąlygose šeštadienio pristatymai neminimi: paletės privačiais adresais pristatomos nuo pirmadienio iki penktadienio, 8:00–16:00 žemės lygyje. Įnešimas („wniesienie“) siūlomas tik paletinėms siuntoms, kai jį užsako siuntėjas (iki 300 kg, iki 150 m nuo iškrovimo vietos, iki antrojo aukšto be lifto).

### Kiek pristatymo bandymų atlieka GEODIS Poland ir kiek laiko laukiama atsiėmimo terminale?

Po antrojo nesėkmingo bandymo siunta grąžinama siuntėjui. Kai siuntėjas paprašo atsiėmimo terminale, siunta laukia 48 valandas (darbo dienomis) ir gali būti atsiimta nuo pirmadienio iki penktadienio, 11:00–16:00.

### Koks yra GEODIS Poland klientų aptarnavimo telefono numeris ir kaip pranešti apie žalą?

Skambinkite Dział Obsługi Klienta numeriu +48 22 460 26 26. Esant matomiems pažeidimams su vairuotoju pasirašykite žalos aktą („protokół szkody“); apie paslėptus pažeidimus praneškite per 7 dienas nuo gavimo, o dėl internetinių užsakymų kreipkitės į parduotuvę (užsakovas rašytines pretenzijas teikia per 14 dienų nuo gavimo dėl žalos arba per 21 dieną nuo planuotos pristatymo dienos dėl vėlavimo ar praradimo).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – paieškos laukas ir mygtukas (skaityta 2026 m. lapkričio 14 d.), atsakymas neradus numerio, pretenzijos ir žalos akto blankai
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – klientų aptarnavimo numeris, bendrosios sąlygos
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – užsakovas, bandymai, paletės privačiais adresais, pranešimai, iškrovimas, įnešimas, atsiėmimas terminale, apmokėjimas pristatymo metu, parašas, pristatymo laikai, pretenzijos
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – pretenzijų adresas, žalos aktas nėra pretenzija
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – kur rasti numerį, oro, jūrų ir paskutinės mylios siuntos geodis.com, kelių transportas savo sistemoje, neveikiantis numeris
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta kaip GEODIS sekimo sistema
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – tik įmonėms, tranzito laikai
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktų forma, 42 vietos
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – PEKAES įsigijimas 2021 m., SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – pardavėjo atsakomybė iki pristatymo
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dienų, papildomas terminas, sutarties nutraukimas
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numerio formatas, nuorodos į Strefa Klienta, būsenų formuluotės, pristatymo reiso grįžimas į terminalą, GEODIS France numeriai, ką skaito Peek
:::
