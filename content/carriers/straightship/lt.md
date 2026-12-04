---
title: Straightship siuntų sekimas: STRTD numeriai ir pristatymas
description: Sekite Straightship siuntą Kanadoje (STRTD, STRCA, STSH): ką reiškia ReadyForShipping ir „delivered before 9:00pm“, muitinė ir pagalba.
slug: straightship-siuntu-sekimas
published: 2026-10-23
updated: 2026-11-27
---

Sekite „Straightship“ siuntą Kanadoje įklijuodami savo `STRTD`, `STRCA` arba `STSH` sekimo numerį į laukelį viršuje arba svetainėje [straightship.com](https://www.straightship.com/new/). Bernabyje (Britų Kolumbijoje) įsikūrusi ir su tokiais partneriais kaip „SHEIN“ dirbanti „Straightship“ pristato savo vairuotojais (bendrovė teigia, kad jos daugiau nei 85 pristatymo centrai apima 95% Kanados gyventojų); nekreipkite dėmesio į vėluojančią santrauką `ReadyForShipping` ir sekite naujausią istorijos eilutę (visos laiko žymos yra UTC), o po nepavykusio bandymo kreipkitės tel. +1 (800) 452-3304 / SS@straightship.com.

## „Straightship“ sekimo numeris: kaip jis atrodo

„Straightship“ neskelbia numerių formato. „Peek“ žinomi numeriai atrodo taip (su išgalvotais skaitmenimis):

| Numeris | Kas tai yra |
| --- | --- |
| `STRTD482910573` | STRTD ir 9 skaitmenys. |
| `STRTD4829105736491827` | STRTD ir 16 skaitmenų (pasitaiko ir 17). |
| `STRCA4829105736498` | STRCA ir 13 skaitmenų. |
| `STSHYW48291057364` | STSH, dvi raidės ir 11 skaitmenų. |

Mažosios raidės ir tarpai „Peek“ programėlėje nesvarbūs. Į numerį, kurio neturi, „Straightship“ sekiklis atsako `No results found!`: sutikrinkite numerį su parduotuvės el. laišku. Visai nerandate numerio? Žr., [kaip rasti sekimo numerį](guide:find-tracking-number), o dėl „SHEIN“ užsakymo — [„SHEIN“ užsakymų sekimas](guide:shein-orders).

## „Straightship“ sekimo būsenų paaiškinimas

„Straightship“ sekiklis veikia anglų kalba. Virš istorijos su kiekvieno nuskaitymo laiku, būsena ir miestu jis rodo santrauką su „Package Status“. Eilutės, kurias gavėjai paprastai mato, apytiksle tvarka:

| „Straightship“ rašo | Ką tai reiškia jums |
| --- | --- |
| `Package information is created in the system` | Parduotuvė sukūrė etiketę. „Straightship“ dar neturi siuntos: ji tebėra pas pardavėją arba pakeliui iš Azijos. |
| `Package Received with Origin Scan warehouse` | Pirmasis „Straightship“ nuskaitymas Kanadoje su miestu ir provincija. |
| `Package is received at a Straightship station` | Pasiekė vieną iš „Straightship“ depų. Senesniuose puslapiuose rašoma `Arrived at Facility`. |
| `Package arrived at transit station` | Tranzitiniame depe, pakeliui į jūsų vietinį depą. |
| `Package is in transit to a Straightship station` | Kelyje tarp depų, prieš tą, kuris pristatys siuntą. |
| `Loading` | Kraunama depe prieš pristatymo maršrutą. Gali pasirodyti du kartus kelių sekundžių intervalu. |
| `Package will be delivered before 9:00pm` | Šiandien išvežta pristatyti. Pristatymas arba bandymas pristatyti įvyks tą pačią dieną. |
| `Attempted Delivery` | Vairuotojas bandė, bet negalėjo pristatyti. |
| `Shipment delayed` | Vėluoja. „Straightship“ sekiklyje priežasties nenurodo. |
| `Delivered` | Pristatyta, nurodant miestą ir provinciją. |
| `Package is being returned to shipper` | Grįžta atgal pardavėjui. |

Dvi nepavykusio bandymo eilutės nurodo, ką daryti. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` reiškia, kad adresas buvo uždarytas; ta pati eilutė su `unable to leave package at safe location` vietoj `consignee closed` reiškia, kad vairuotojas nerado saugios vietos palikti siuntai. Abi prašo parašyti el. laišką „Straightship“ ir susitarti dėl kito pristatymo.

Trys dalykai dažnai klaidina:

- **Santrauka vėluoja.** „Package Status“ gali likti `ReadyForShipping` (arba `Ready For Shipping`), kol siunta keliauja tarp depų. Skaitykite istoriją: svarbi naujausia jos eilutė. Vėlesnės reikšmės yra `Shipped`, `Delivered` ir `ReturnedToSender`.
- **„In progress“ nereiškia, kad siunta išvežta pristatyti.** `Delivery is in progress` ir `Your order is in Progress` pasirodo po neįvykusio pristatymo, kartais po kelių dienų ir prieš grąžinimą. Jei jas matote, parašykite „Straightship“.
- **Laikas nurodomas UTC.** Sekiklis po istorija nurodo, kad kiekvienas laikas yra pasaulinis koordinuotasis laikas (Coordinated Universal Time). Vakarinis nuskaitymas Kanadoje rodo kitos dienos datą.

Grąžinama siunta vis dar gali būti nuskaityta depe ir vėl išsiųsta pristatyti: `Package is being returned to shipper` ne visada yra paskutinė eilutė.

## „Straightship“ pristatymas Kanadoje: kas atveža siuntą

„Straightship“ sekiklis skirtas Kanadai: jo antraštė yra „Canada B2C Shipment Tracking“. „Straightship“ teigia, kad jos nuosavas pristatymo tinklas apima 95% Kanados gyventojų su daugiau nei 85 pristatymo centrais, o išvežimo pristatyti eilutė žada pristatymą iki 21 val. Ji taip pat pristato Kinijos logistikos bendrovės [JS Express](carrier:js-express) siuntas: „JS Express“ sekimas rodo „Straightship“ nuskaitymus Kanadoje, o kai „JS Express“ įraše yra `STRTD` arba `STRCA` numeris, „Peek“ pasitikrina ir „Straightship“.

Siuntoms, kurias įveža į Kanadą iš JAV, „Straightship“ siūlo įvairius paskutinės mylios vežėjų variantus: savo tinklą, [Canada Post](carrier:canada-post) arba [UPS](carrier:ups), taip pat [Purolator](carrier:purolator) anglų kalbos puslapyje, bet „FedEx“ kinų kalbos puslapyje. Kuris pristatys, priklauso nuo siuntos. „Straightship“ teigia, kad ši paslauga pristato per 6–10 dienų ir sutvarko muitinę per 24 valandas. Jos sekiklis rodo tik „Straightship“ depus ir nenurodo kito vežėjo ar antro numerio.

„Straightship“ neskelbia taisyklių, kiek bandymų daro, ar palieka pranešimo kortelę ir kiek laiko laiko nepristatytą siuntą depe. Ką ji nurodo:

- **Po nepavykusio bandymo** parašykite el. laišką SS@straightship.com su sekimo numeriu, kaip prašo sekiklio eilutė.
- **Norėdami pakeisti adresą ar telefono numerį**, naudokite kontaktų formą ir pasirinkite „Address and/or contact details update“.
- **Pristatymo įrodymas**: sekiklis rodo naujausią būseną ir pristatymo nuotrauką, kai ji yra („and POD image (Where available)“).

## Muitinė „Straightship“ siuntai iš Azijos

„Straightship“ atlieka muitinės procedūras įmonėms, kurioms gabena, o jos kinų kalbos paslaugų puslapyje teigiama, kad ji gali surinkti mokesčius Kanadoje (`DDU`). Jei jūsų prašoma sumokėti už „Straightship“ siuntą, pirmiausia pasitikslinkite su pardavėju. „SHEIN“ teigia, kad visi jos užsakymai į Kanadą pristatomi su sumokėtais muitais, be muitinės mokesčių jums. Kiti sekikliai gali rodyti `Customs Released` prieš pirmąjį nuskaitymą Kanadoje; paties „Straightship“ sekiklis to nerodo. Prieš tą pirmąjį nuskaitymą istorijoje taip pat gali pasirodyti `Customs Held For Examination`, kol muitinė tikrina siuntą, arba `Customs Rejected`, kas ne visada yra pabaiga: vienos „Peek“ sektos siuntos atveju muitinė ją patikrino ir po dviejų dienų paleido. „Peek“ abi eilutes rodo kaip „At customs“; jei kuri nors išlieka kelias dienas, paklauskite pardavėjo.

Ką reikės sumokėti, priklauso nuo vertės ir prekių kilmės. Kurjeriu nieko nemokama iki 20 CAD iš Kinijos ar bet kurios kitos šalies nei JAV ir Meksika, o virš šios sumos taikomi muitai ir mokesčiai. Iš JAV arba Meksikos nieko nemokama iki 40 CAD, tik mokesčiai iki 150 CAD, o virš — muitai ir mokesčiai.

Kurjeriu atkeliaujančiai siuntai Kanados pasienio tarnybų agentūra (CBSA) leidžia kurjeriui atsiskaityti už muitus ir mokesčius jūsų vardu. CBSA nurodo, kad kurjeris susisieks su jumis dėl muitų ir mokesčių apmokėjimo prieš pristatymą ir sulaikys siuntą, kol sumokėsite, o kurjerio išmuitinimo mokesčiai yra atskiri nuo muitų ir mokesčių bei nekontroliuojami CBSA. CBSA niekada nesusisiekia su jumis telefonu, SMS žinute ar el. paštu prašydama jūsų „Social Insurance Number“ ar kortelės numerio: tokia žinutė yra sukčiavimas. Ką gali tekti mokėti, lengvatas ir grąžinimus rasite vadove [siuntos, sulaikytos muitinėje](guide:customs).

## „Straightship“ siunta neatvyksta, dingo arba grąžinta

**Kas imasi veiksmų.** „Straightship“ klientai yra pardavėjai ir platformos, siunčiantys per ją, ir ji gavėjams pretenzijų tvarkos neskelbia. Dėl pinigų grąžinimo ar naujos siuntos kreipkitės į parduotuvę; dėl „SHEIN“ žr. [„SHEIN“ užsakymų sekimas](guide:shein-orders).

**Užstrigo prieš Kanadą.** `Package information is created in the system` be jokių vėlesnių įrašų reiškia, kad siunta dar nepasiekė „Straightship“ Kanadoje. Ji gali būti pakeliui iš Azijos. Paklauskite pardavėjo, kada išsiuntė; žr. [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Nėra atnaujinimų Kanadoje.** Jei po nuskaitymo depe kelias dienas niekas nevyksta arba rodoma `Shipment delayed`, naudokite „Straightship“ kontaktų formą pasirinkę „Delivery Status Enquiry“. Daugiau žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Pažymėta kaip pristatyta, bet jos nėra.** Ieškokite pristatymo nuotraukos „Straightship“ sekiklyje (ji būna ne visada), tada patikrinkite pas kaimynus, pastato pašto patalpoje ir saugiose vietose prie durų. „SHEIN“ priduria, kad retais atvejais siunta parodoma kaip pristatyta likus iki 48 valandų iki atvykimo. Tada formoje pasirinkite „Delivered Order Not Received“ ir praneškite pardavėjui; „SHEIN“ užsakyme ieškokite mygtuko „Parcel Delivered, Not Received“ skiltyje „Mano užsakymai“, kuris pradeda pinigų grąžinimo užklausą. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Grąžinta.** `Package is being returned to shipper` reiškia, kad ji grįžta pas pardavėją. Paprašykite pardavėjo grąžinti pinigus arba išsiųsti dar kartą; žr. [grąžinta siuntėjui](guide:returned-to-sender).

## „Straightship“ kontaktinis numeris ir klientų aptarnavimas

2026 m. lapkričio 14 d. duomenimis, „Straightship“ nurodo:

- **Telefonas**: +1 (800) 452-3304, pirmadieniais–penktadieniais 08:00–21:00 ir šeštadieniais 08:00–16:00, Eastern time.
- **El. paštas**: SS@straightship.com — adresas, pateikiamas nepavykusių bandymų eilutėse.
- **Kontaktų forma**: [kontaktų puslapyje](https://www.straightship.com/new/contact.html), sekimo numeris privalomas. „Straightship“ prašo skirti 2 darbo dienas atsakymui.

Dėl paties užsakymo, pinigų grąžinimo ar prekių grąžinimo kreipkitės į pardavėją.

## „Straightship“ siuntos sekimas su „Peek“

[Peek](/) iš karto atpažįsta „Straightship“ pagal aukščiau pateiktų formų `STRTD` arba `STRCA` numerį, kurio neturi joks kitas vežėjas jos kataloge. Pagal `STSH` numerį iš karto negali, nes kai kurie atitinka ir „Colis Privé“ numerius: „Peek“ paklausia „Straightship“, ar ji turi siuntą, ir pasirenka ją, kai ši patvirtina. Jei „Straightship“ nepasirodo, bakstelėkite „Change“ ir pasirinkite ją skiltyje „Fits this number“. Taip pat galima įklijuoti straightship.com sekimo nuorodą (`/track-your-shipment/tracking-id/` ir numerį). „Peek“ su „Straightship“ seka tik šias formas: jei per „Change“ pasirinksite „Straightship“ kitokiam numeriui, „Peek“ praneš, kad ji „doesn’t issue numbers like this one“. Kitokios formos „Straightship“ numeriui naudokite paties „Straightship“ sekiklį.

„Peek“ skaito paties „Straightship“ sekiklį ir rodo būseną, istoriją su kiekvieno nuskaitymo miestu bei provincija ir pristatymo laiką. Sekiklio laikus ji skaito kaip UTC, kaip nurodo sekiklis, ir rodo jūsų įrenginio laiko juostoje; svetainėje peektracker.com bei „iPhone“ ir „Android“ programėlėse istorija baigiasi tekstu „Times are in your time zone:“ ir jos pavadinimu. `Package will be delivered before 9:00pm` skaičiuojama kaip išvežta pristatyti, bandymų eilutės — kaip nepavykę bandymai, o `Delivery is in progress` — kaip kelyje. „Peek“ nerodo numatomos pristatymo datos ir praleidžia kliento nuorodą bei pristatymo nuotrauką: peržiūrėkite jas „Straightship“ sekiklyje. Kadangi „Straightship“ nenurodo kito vežėjo, „Peek“ seka „Straightship“ numerį iki galo.

Kol siuntą laikote atidarytą arba jos pristatymo dieną su įjungtais pranešimais, „Peek“ tikrina iki kas 10 minučių arba kas 2 minutes nuo 6:00 Ramiojo vandenyno laiku tą dieną, kai „Straightship“ nuskaito siuntą kaip išvežtą pristatyti, įskaitant vakarinius pristatymus, kol atsako paties „Straightship“ sekiklis (tik per sekimo tarnybas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu atveju — kas valandą. Po dviejų dienų be naujienų (po 12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) „Peek“ tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Ji gali pranešti pasirinkus „Every scan“, „Important steps“ arba „Delivery only“. Ji negali už jus susisiekti su „Straightship“ ar pardavėju.

## Klausimai apie „Straightship“ sekimą

### Kodėl „Straightship“ vis dar rodo ReadyForShipping?

„Straightship“ santrauka „Package Status“ gali likti ties `ReadyForShipping` (arba `Ready For Shipping`) net tada, kai siunta keliauja per depus Kanadoje. Visada skaitykite naujausią nuskaitymą su laiko žyma žemiau esančioje istorijoje (laikas yra UTC).

### Ką reiškia „Package will be delivered before 9:00pm“?

Jūsų siuntą šiandien pristatinėja „Straightship“ vairuotojas, o pristatymas arba bandymas pristatyti įvyks tą pačią dieną. Po nepavykusio bandymo (`consignee closed` arba `unable to leave package at safe location`) parašykite el. laišką SS@straightship.com su sekimo numeriu dėl pakartotinio pristatymo.

### Ar „Straightship“ yra patikima?

Taip. „Straightship Solutions Limited“ įsikūrusi Bernabyje (Britų Kolumbijoje), nurodo daugiau nei 85 pristatymo centrus, apimančius 95% Kanados gyventojų, bendradarbiauja su „SHEIN“, „Canada Post“, „FedEx“, „COSCO“ ir „YTO“ bei teikia pagalbą tel. +1 (800) 452-3304 (I–V 08:00–21:00, VI 08:00–16:00 ET).

### Kiek laiko trunka „Straightship“ pristatymas?

„Straightship“ nurodo 6–10 dienų (su išmuitinimu per 24 valandas) paslaugai iš JAV į Kanadą ir neskelbia fiksuoto pristatymo termino iš Azijos — sekite parduotuvės užsakymo prognozę, kol pasirodys `Package will be delivered before 9:00pm`.

### Kas pristato „Straightship“ siuntas?

Paties „Straightship“ vairuotojai visoje Kanadoje, kaip rodo jos sekiklis; siuntoms iš JAV į Kanadą „Straightship“ taip pat nurodo „Canada Post“, „UPS“ ir „Purolator“ (arba „FedEx“ savo kinų kalbos paslaugų puslapyje) kaip paskutinės mylios variantus.

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – iš Azijos į Šiaurės Ameriką, nuosavas parkas, sekimo laukelis, POD nuotrauka, partneriai, telefonas, el. paštas, darbo laikas (skaityta 2026 m. lapkričio 14 d.)
- [Straightship: About](https://www.straightship.com/new/about.html) – nuo durų iki durų iš Azijos į Šiaurės Ameriką
- [Straightship: Services](https://www.straightship.com/new/services.html) – nuosavas tinklas, apimantis 95% Kanados gyventojų; paslauga JAV–Kanada per 6–10 dienų, muitinė per 24 valandas, paskutinės mylios parinktys: nuosavas tinklas, Canada Post, Purolator arba UPS; išmuitinimas
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – ta pati paslauga JAV–Kanada su nuosavu tinklu, Canada Post, FedEx arba UPS paskutinei myliai
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – daugiau nei 85 pristatymo centrai, daugiau nei 500 000 „Amazon“ siuntų per dieną, „Walmart“ ir „Costco“ (skaityta 2026 m. lapkričio 14 d.)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – kreipimosi priežastys, sekimo numeris privalomas, 2 darbo dienos (skaityta 2026 m. lapkričio 14 d.)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Bernabis
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kurjeriai atsiskaito už muitus ir mokesčius, išmuitinimo mokesčiai nepriklauso nuo CBSA
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kurjeris organizuoja apmokėjimą prieš pristatymą ir sulaiko siuntą, jokių SIN ar kortelės prašymų
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – kurjeriu: 20 CAD iš kitų šalių, 40 CAD ir 150 CAD iš JAV ir Meksikos
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – užsakymai į Kanadą pristatomi su sumokėtais muitais
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – pažymėta kaip pristatyta iki 48 val. anksčiau, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ką rodo „Peek“, numerių formos, nuskaitymų formuluotės, UTC pastaba, santraukos reikšmės, `Customs Released` kituose sekikliuose, po dviejų dienų paleisti muitinės sulaikymai, perdavimas iš „JS Express“
:::
