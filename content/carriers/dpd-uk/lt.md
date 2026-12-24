---
title: DPD UK sekimas: būsenos, Pickup punktai ir kontaktai
description: Sekite DPD UK siuntą pagal siuntos numerį arba pranešimo kortelę: būsenų reikšmės, 1 val. Predict langai, 6 000+ Pickup punktų ir 0121 275 0500.
slug: dpd-uk-siuntos-sekimas
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (Geopost ir La Poste grupės dalis) pristato internetinių parduotuvių siuntas visoje Jungtinėje Karalystėje. Sekite siuntą [DPD sekimo puslapyje](https://track.dpd.co.uk/) pagal jos siuntos numerį (pastebėti numeriai turi 14 skaitmenų, daugelis prasideda `1550` arba `1597`) arba kortelės „sorry we missed you“ numerį ir pašto kodą, arba įklijuokite siuntos numerį į laukelį viršuje. Pristatymo dieną DPD Predict atsiunčia vienos valandos pristatymo langą SMS žinute ir el. paštu bei leidžia nukreipti siuntą kaimynui, į saugią vietą arba į vieną iš daugiau nei 6 000 DPD Pickup punktų.

## Kur rasti mano DPD sekimo numerį?

Numerį turi siuntą išsiuntusi parduotuvė. Taip pat galite paspausti nuorodą DPD el. laiške arba SMS žinutėje. Jei vairuotojas paliko kortelę „sorry we missed you“, numeris yra šalia brūkšninio kodo, o DPD sekimo puslapis priima ir šios kortelės numerį. Pametėte? Žr. [kaip rasti siuntos sekimo numerį](guide:find-tracking-number).

Pačios DPD puslapiuose numerio formatas neaprašytas. DPD UK sekime matomi siuntų numeriai turi 14 skaitmenų, o daugelis prasideda `1550` arba `1597`; DPD puslapis po jų gali atspausdinti kontrolinį simbolį.

| Numeris (sugalvotas) | Kas tai |
| --- | --- |
| `15501234567890` | DPD UK siuntos numeris: 14 skaitmenų, prasidedančių `1550` (arba `1597`). |
| `15501234567890Q` | Tas pats numeris su DPD kontroliniu simboliu pabaigoje. |
| `19999999999980` | Bet kurie kiti 14 skaitmenų: gali būti DPD UK, kita DPD šalis arba kitas vežėjas. |

Kitos DPD šalys taip pat naudoja 14 skaitmenų, kaip ir [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR bei BRT, todėl vien skaitmenys neįrodo, pas ką yra Jūsų siunta. DPD žinutės tai įrodo: jos SMS dabar ateina iš „DPD UK“ (arba „DPD Local“ ar „DPDgroup UK“), o tekste nurodytas parduotuvės pavadinimas. DPD Local yra seserinis DPD prekės ženklas. Airijoje siuntos keliauja per [DPD Ireland](carrier:dpd-ie), kuri turi savus numerius.

## DPD sekimo būsenų paaiškinimas

DPD UK sekimas yra tik anglų kalba. Štai eilutės, kurias rodo dauguma siuntų, eilės tvarka:

| DPD rašo | Ką tai reiškia Jums | Peek rodo |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Parduotuvė užsakė pristatymą. DPD siuntos dar neturi. | „Label created“ |
| `We've received your order details, and we're expecting your parcel shortly` | Etiketė užsakyta, o DPD tikisi, kad siuntėjas perduos siuntą DPD Pickup Shop punkte. | „Label created“ |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Siunta buvo perduota DPD Pickup Shop punkte. | „Received by carrier“ |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD ją paėmė ir veža į depą arba jau pas Jus. | „In transit“; depo eilutė rodo „Received by carrier“, kai prieš ją nebuvo perdavimo Pickup Shop punkte |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | DPD depe, rūšiuojama. | „In transit“ |
| `Your parcel is at our depot ready for delivery` | Depe, paruošta pristatymo maršrutui. Vėliau ta pati eilutė skamba `Your parcel is at our depot`. | „In transit“ |
| `A notification has been sent to advise you when the delivery will take place` | DPD išsiuntė Jums SMS arba el. laišką su pristatymo diena ar vienos valandos langu. | Išlieka ankstesnė būsena |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Pasirinkote kitą pristatymo dieną, kartais su valanda. Diena ir valanda skiriasi. | Išlieka ankstesnė būsena |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Šiandien perduota pristatymui, nurodant numatomą valandą, kai DPD ją pateikia. Valandos skiriasi. | „Out for delivery“ |
| `As requested, your parcel will now be left in your selected safe place` | Jūs (arba Jūsų DPD programėlės nustatymai) pasirinkote saugią vietą, ir vairuotojas paliks siuntą ten. | Išlieka ankstesnė būsena |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Vairuotojas negalėjo pristatyti ir grįš DPD nurodytą dieną; diena skiriasi. DPD eilutėje taip pat nurodytas vairuotojo vardas, kurį Peek praleidžia. | „Delivery attempted“ |
| `Your parcel has been delivered` | Pristatyta. Antraštė prideda laiką ir dieną. | „Delivered“ |
| `Your parcel is waiting for you at home (left in safe place)` | Pristatyta ir palikta Jūsų saugioje vietoje. | „Delivered“ |
| `Your delivery has been cancelled` | Siuntėjas atšaukė pristatymą. DPD prašo susisiekti su nurodyta parduotuve. | „Needs attention“ |

`We have X-rayed your parcel as part of our normal security procedures` yra įprastas patikrinimas: nieko daryti nereikia („In transit“ programėlėje Peek). Siuntai, kurią DPD UK siunčia į užsienį, eilutė `Your parcel has left our sortation facility and is on it's onwards journey` (DPD rašyba) reiškia, kad ji išvyko iš Jungtinės Karalystės, o istorijoje toliau pateikiamos pristatančio partnerio eilutės: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` ir `Duties and Taxes paid` („At customs“ programėlėje Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` („Out for delivery“) ir `The parcel has been delivered` („Delivered“). Eilutės be etapo skliaustuose rodomos kaip „In transit“.

## DPD pristatymo galimybės, Pickup punktai ir praleisti pristatymai

**Predict.** DPD atsiunčia vienos valandos pristatymo langą SMS žinute ir el. paštu. Jis ateina pristatymo dieną, kai vairuotojas pakrauna furgoną, paprastai iki 12:00. Tiesioginis žemėlapis vėliau jį susiaurina iki 15 minučių tarpo. Paties lango pakeisti negalima.

**Pristatymo keitimas.** Išvakarėse ir pristatymo dieną SMS, el. laiškas arba DPD programėlė leidžia pasirinkti kitą dieną, kaimyną, saugią vietą arba DPD Pickup Shop, arba užsisakyti pristatymą iki 10:30 ar iki 12:00, popietę, šeštadienį ar sekmadienį. Jei siuntėjas paprašė parašo, dalis šių galimybių nesiūloma. Norėdami siųsti [kitu adresu](guide:change-delivery-address), susisiekite su parduotuve.

**Nebuvote namuose.** DPD automatiškai pabando pas kaimyną. Jos sąlygos apibrėžia kaimyną kaip asmenį, gyvenantį ar dirbantį ne toliau kaip už 50 metrų pėsčiomis. Galite iš anksto nurodyti pageidaujamą kaimyną arba saugią vietą. Priešingu atveju vairuotojas palieka kortelę, ir pagal nuorodos numerį bei pašto kodą galite pasirinkti naują datą, saugią vietą, kaimyną ar Pickup Shop. DPD puslapiuose nenurodyta, kiek bandymų ji atlieka. Jei buvote namuose, o vairuotojas neatvyko, DPD sekimo puslapis rodo, kur vairuotojas paliko kortelę „sorry we missed you“, ir leidžia pasirinkti pakartotinį pristatymą arba atsiėmimą; tą pačią dieną vairuotojas grįžti negali. Sekimas rodo pristatyta, bet negalite rasti? Pirmiausia patikrinkite saugią vietą ir pas kaimynus, nes DPD automatiškai bando pas kaimyną, tada žr. [pažymėta kaip pristatyta, bet negauta](guide:delivered-not-received).

**Pickup punktai.** DPD turi daugiau nei 6 000 Pickup punktų, įskaitant Sainsbury's, Post Office, Co-op, Morrisons, Argos ir Matalan skyrius. Ten nukreipta siunta paprastai būna paruošta kitą dieną. Atsineškite du asmens dokumentus: dokumentą su nuotrauka ir dokumentą su Jūsų adresu, pavyzdžiui, sąskaitą už komunalines paslaugas. DPD sekimo puslapis rodo datą, iki kurios turite ją atsiimti; fiksuoto dienų skaičiaus DPD neskelbia. DPD programėlė taip pat siūlo pristatymą į paštomatą.

## DPD siunta nepristatyta, vėluoja arba pažeista

**Vėlavimai.** DPD pristatymo laikai yra apytiksliai. Kai Jūsų vietovėje yra vėlavimas, sekimo puslapis gali jį parodyti su nauja numatoma data, o DPD [Service Disruption puslapis](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) tikrina Jūsų pašto kodą. Jei kelias dienas niekas nejuda, perskaitykite [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir paklauskite parduotuvės.

**Dingusi arba pažeista.** Sutartį su DPD turi parduotuvė, todėl pretenziją teikia ji. Pagal DPD sąlygas siuntėjas privalo pranešti apie praradimą ar pažeidimą per 14 dienų nuo išsiuntimo ir pateikti pretenziją per vienus metus. Išsaugokite pakuotę ir nufotografuokite. Dėl dingusios siuntos DPD gali paprašyti Jūsų pasirašyti laišką, patvirtinantį, kad ji niekada neatvyko.

**Nepristatyta.** Siuntą, kurios negali pristatyti, DPD gali grąžinti praėjus mažiausiai 5 kalendorinėms dienoms.

**Importo mokesčiai.** Siuntoms iš už Jungtinės Karalystės ribų gali būti taikomas PVM arba muitas, už kuriuos sąskaitą išrašo pristatymo bendrovė. GOV.UK nurodo, kad ši bendrovė paprastai laiko siuntą apie 3 savaites, o nesumokėjus grąžina ją siuntėjui.

> DPD niekada neprašo sumokėti „redelivery fee“ per nuorodą el. laiške, SMS ar iMessage žinutėje. Žinutė iš el. pašto adreso ar atsitiktinio numerio vietoj „DPD“ yra sukčiavimas. Įtartinas SMS žinutes persiųskite numeriu 7726. DPD teigia, kad dabar savo pranešimus siunčia per WhatsApp arba, jei nenaudojate WhatsApp, SMS žinutėmis, niekada per iMessage, o jos nuorodos naudoja tik jos pačios svetaines dpd.co.uk, dpdlocal.co.uk ir dpdgroup.co.uk: panašūs užrašymai yra sukčiavimas. Apie įtartinus el. laiškus praneškite adresu report@phishing.gov.uk.

## DPD UK kontaktinis numeris ir klientų aptarnavimas

Pagal 2026 m. lapkričio 14 d. svetainėje dpd.co.uk pateiktus duomenis:

- **Telefonas:** 0121 275 0500, nuo pirmadienio iki penktadienio 8:00–18:30, šeštadienį 8:00–16:00, sekmadienį 9:00–15:00, išskyrus valstybines šventes. DPD prognozuoja 5–10 minučių laukimą. Pasiruoškite siuntos numerį ir pašto kodą.
- **Pokalbiai:** [kontaktų puslapyje](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), kuriame nurodoma, kad jie veikia 24/7; norėdami pradėti, įveskite nuorodos numerį ir pristatymo pašto kodą.
- **DPD programėlė:** pokalbiai arba skambutis mygtukais po sekimo žemėlapiu; DPD teigia, kad skambutis iš programėlės patenka į eilės priekį.
- **Paštas:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## DPD UK siuntų sekimas su Peek

[Peek](/) atpažįsta 14 skaitmenų DPD numerį, tačiau šiuo formatu naudojasi keli vežėjai, todėl Peek klausia jį naudojančių vežėjų, ar jie žino numerį: pirmiausia DPD UK, kai numeris prasideda `1550` arba `1597`, kitu atveju – pirmiausia Jūsų šalyje veikiančių vežėjų. Kai DPD UK jį žino, vežėjo eilutė rodo DPD UK „has this parcel“ ir Peek seka siuntą ten. Jei eilutė rodo „not found yet · Peek keeps checking“ arba nurodo kitą vežėją, paspauskite „Change“ ir pasirinkite „DPD UK“. Nuoroda į track.dpd.co.uk arba tracking.dpd.co.uk su `reference=` arba `parcelNumber=` iš karto nurodo DPD UK. Užsakymų ir paėmimo nuorodos, kurioms reikia pašto kodo, nesekamos.

DPD UK skenavimuose nėra laiko juostos: Peek juos skaito Jungtinės Karalystės laiku, rodo Jūsų laiko juostoje ir pateikia pačios DPD istoriją. Svetainėje peektracker.com bei iPhone ir Android programėlėse istorija baigiasi eilute „Times are in your time zone:“ ir jos pavadinimu. Būsenos išlaiko anglišką DPD formuluotę, o atšauktas pristatymas rodomas kaip „Needs attention“. Peek gali pranešti Jums pasikeitus būsenai.

DPD nenurodo savo skenavimų vietos, o Peek nenuskaito DPD numatomos dienos ar Predict lango. Jis pašalina Jūsų duomenis, nuorodas ir pristatymo nuotraukas. Peek rodo pristatymą užsakiusią parduotuvę kaip „From …“, kaip ją pavadina DPD puslapis, išskyrus siuntą, kurią siuntėjas perdavė Pickup Shop punkte: tą etiketę užsakiusi paskyra jos nesiuntė (grąžinimo etiketėje tai parduotuvė, į kurią siunta grįžta). Po kelių mėnesių DPD pakartotinai naudoja numerius, todėl senas numeris gali rodyti naujesnę siuntą.

Kol siuntą laikote atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių arba iki kas 2 minutes (kas 5 minutes, kai tikrinimas atidaro DPD UK sekimo puslapį naršyklėje) nuo 6:00 Jungtinės Karalystės laiku tą dieną, kai DPD praneša, kad siunta perduota pristatymui, kol atsako pati DPD UK sekimo sistema; kitu atveju kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Per sekimo tarnybas Peek tikrina kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną, kai siunta perduota pristatymui, tomis pačiomis sąlygomis. Po dviejų dienų be naujienų (po 12 valandų, kol siunta vis dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jo pranešimai gali apimti kiekvieną skenavimą, tik svarbius žingsnius (pristatymą, atsiėmimą, muitinę, nepavykusius bandymus ir grąžinimus) arba tik pristatymo dieną. Jis negali pakeisti pristatymo už Jus: naudokite DPD sekimo puslapį arba programėlę.

## Klausimai apie DPD UK sekimą

### Kiek laiko DPD UK pristato siuntą?

Tai priklauso nuo parduotuvės pasirinktos paslaugos. DPD Next Day siekia pristatyti kitą darbo dieną; į Normandijos salas, Meno salą ir Silio salas standartinis pristatymas trunka dvi dienas.

### Kaip stebėti savo DPD UK vairuotoją tiesiogiai?

Pristatymo dieną DPD Predict SMS žinutė arba el. laiškas atsiunčia Jūsų vienos valandos langą, vairuotojo vardą, Jūsų vietą jo eilėje ir tiesioginį žemėlapį, kuris susiaurina prognozę iki 15 minučių tarpo.

### Kiek laiko DPD laiko siuntą Pickup punkte ar depe?

DPD UK neskelbia fiksuoto saugojimo termino Pickup punktams: sekimo puslapyje nurodyta data, iki kurios privalote atsiimti siuntą. Jei DPD negali pristatyti siuntos, ji gali grąžinti ją siuntėjui praėjus mažiausiai 5 kalendorinėms dienoms.

### Koks yra DPD UK klientų aptarnavimo telefono numeris?

Skambinkite 0121 275 0500 (nuo pirmadienio iki penktadienio 8:00–18:30, šeštadienį 8:00–16:00, sekmadienį 9:00–15:00, išskyrus valstybines šventes), naudokite 24/7 pokalbius DPD kontaktų puslapyje su savo nuorodos numeriu ir pašto kodu arba skambinkite iš DPD programėlės, kad patektumėte į eilės priekį.

### Ar DPD priklauso Royal Mail?

Ne. DPD UK valdo bendrovė DPDgroup UK Ltd, priklausanti Geopost, kuri yra Prancūzijos [La Poste](carrier:la-poste) grupės dalis.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – siuntos numeris, pranešimo kortelė, vienos valandos langas, kaimynas, saugi vieta, Pickup punktai, asmens dokumentai, praleistas pristatymas, kur vairuotojas paliko kortelę, adreso keitimas, įmonė (skaityta 2026 m. lapkričio 8 d.)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefonas, darbo laikas ir numatomas laukimas, pokalbiai, pokalbiai programėlėje ir skambučiai iš programėlės eilės priekyje (skaityta 2026 m. lapkričio 14 d.)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – vienos valandos langas, 15 minučių tarpas, vairuotojo vardas, pristatymo galimybės, pristatymas iki 10:30 ar 12:00, popietę, šeštadienį ar sekmadienį (skaityta 2026 m. lapkričio 14 d.)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – sekimo laukai, atsiėmimo terminas, vėlavimai, importo mokesčiai, būsenų formuluotės
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – SMS siuntėjų pavadinimai, įspėjimas apie sukčiavimą, 7726, pranešimai per WhatsApp arba SMS žinute, nuorodose naudojamos svetainės, report@phishing.gov.uk (skaityta 2026 m. gruodžio 3 d.)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – nukreipimas kelyje į Pickup punktą
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – programėlės pristatymo galimybės, paštomatas
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – DPD UK ir DPD Local siuntos, skambutis ir pokalbiai programėlėje
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – klientas ir gavėjas, kaimynas, prognozės, pretenzijų terminai (skaityta 2026 m. lapkričio 8 d.)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – skundų nagrinėjimo terminai, pokalbių valandos, pašto adresas
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – grąžinimas po 5 kalendorinių dienų (skaityta 2026 m. lapkričio 8 d.)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 ir 12:00, pristatymo į salas laikai
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – pašto kodo tikrinimas paveiktose vietovėse
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – sąskaita iš pristatymo bendrovės, laikoma apie 3 savaites (skaityta 2026 m. lapkričio 8 d.)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – La Poste Groupe dalis
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ką nuskaito Peek: numeriai, prasidedantys 1550 arba 1597, atpažinimas, būsenų formuluotės ir jų etapai, pranešimai, parduotuvės pavadinimas (skaityta 2026 m. lapkričio 8 d.)
:::
