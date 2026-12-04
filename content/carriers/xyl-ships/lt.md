---
title: XYL-Ships siuntos sekimas: NUDE, XLWL numeriai ir būsenos
description: Sekite XYL-Ships (FXYL) siuntą iš Kinijos: NUDE ir XLWL numerių formatai, ką reiškia tranzito ir pristatymo būsenos, tylios pauzės ir į ką kreiptis.
slug: xyl-ships-siuntos-sekimas
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, dar sutinkamas kaip FXYL) yra Kinijos tarptautinės logistikos teikėjas, turintis Kinijos civilinės aviacijos administracijos (CAAC) ir IATA pripažintas oro krovinių pardavimo agento kvalifikacijas. Be komercinių krovinių gabenimo oru, jūra, geležinkeliais ir keliais, bendrovė gabena tarptautines vienetines smulkias e. prekybos siuntas iš Kinijos į tarptautines kryptis ir perduoda jas vietos pašto ar kurjerių partneriams galutiniam pristatymui. Siuntą galite patikrinti naudodami parinktį „Track Order“ svetainėje [xylships.com](https://xylships.com/) arba įklijavę sekimo numerį į aukščiau esantį laukelį.

## XYL-Ships sekimo numeriai: NUDE ir XLWL formatai

Sekimo numerio ieškokite internetinės parduotuvės išsiuntimo laiške arba užsakymų istorijos puslapyje. Smulkios XYL-Ships siuntos paprastai turi 16 arba 17 simbolių raidžių ir skaitmenų kodą, prasidedantį `NUDE`, `XLWL` arba `FXLP` ir besibaigiantį `EX`, `EXP` arba `DH`:

| Formatas (išgalvotas) | Kas tai |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 skaitmenų ir `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 skaitmenų ir `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 skaitmenų ir `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 skaitmenų ir `DH`. |

Kadangi šie kodai yra išskirtiniai XYL-Ships, jie nesikerta su nacionaliniais pašto brūkšniniais kodais. Jei parduotuvė vietoj to davė tarptautinį S10 pašto siuntos numerį (dvi raidės, devyni skaitmenys ir dvi šalies raidės, pavyzdžiui, `CN`) arba konkretaus kurjerio kodą, patikrinkite [sekimo numerių formatus](guide:tracking-number-formats), kad sužinotumėte, kuriam vežėjui jis priklauso.

## Ką reiškia XYL-Ships sekimo būsenos

XYL-Ships savo sekimo įvykius skelbia anglų kalba, sekdama siuntą nuo pradinio rūšiavimo Kinijoje per tarptautinį gabenimą iki paskirties šalies vietinio paskirstymo partnerio:

| XYL-Ships nurodo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships gavo ir nuskenavo siuntą savo išvykimo rūšiavimo centre. | „In transit“ |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Juda per kilmės šalies rūšiavimo sandėlius prieš perduodant tarptautiniam vežėjui. | „In transit“ |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Perduota tarptautiniam linijiniam vežėjui, išvyko iš Kinijos ir pasiekė paskirties šalies priėmimo centrą. | „In transit“ |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Lėktuvas su siunta pakilo, o vėliau nusileido, dar prieš muitinę. | „In transit“ |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Paskirties šalies pasienio muitinėje; vyksta importo muitinis įforminimas. | „At customs“ |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Muitinė sulaikė arba tikrina siuntą ir dar jos neišleido (pirmoji eilutė kartojasi kiekvieną dieną, kol siunta lieka sulaikyta). | „At customs“ |
| `Customs clearance delayed: … in duties pending payment` | Muitinė laiko siuntą, kol bus sumokėti eilutėje nurodyti muitai (suma ir jos valiuta). | „At customs“ |
| `Arriving at the local sorting warehouse` | Paskirties šalies rūšiavimo sandėlyje, po importo muitinio įforminimo. | „In transit“ |
| `Released and the package is being transferred`, `Package is being transferred locally` | Išleista į paskirties šalį ir perkeliama į vietinį vidaus gabenimą. | „In transit“ |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Perduota vietinio pristatymo partnerio apdorojimo padaliniui ir išsiųsta į jo tranzito mazgą. | „In transit“ |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Išrūšiuota regioniniame tranzito mazge ir gabenama į jūsų paskirties miestą vietiniam perdavimui. | „In transit“ |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Vietinis pristatymo kurjeris jau turi siuntą, tačiau pristatymo maršrutas dar neprasidėjo. | „In transit“ |
| `Parcel currently being delivered` | Šiandien vežama vietinio kurjerio pristatymo maršrute. | „Out for delivery“ |
| `Delivered` | Užfiksuota kaip pristatyta jūsų paskirties vietoje. | „Delivered“ |

Atkreipkite dėmesį į dvi lengvai klaidingai suprantamas eilutes kelionės pabaigoje. `Arriving at the destination city, about to distribute to the post office` reiškia, kad siunta perduodama vietiniam pašto ar partnerio tinklui, o ne tai, kad ji jau laukia jūsų pašto skyriuje prie langelio. Panašiai ir `The courier has received this parcel for delivery and will set a delivery time shortly` vis dar lieka būsenoje „In transit“, nes pristatymo maršrutas dar neprasidėjo — norėdami tikėtis pristatymo tą dieną, palaukite `Parcel currently being delivered`.

## Kaip veikia tarptautinis XYL-Ships pristatymas

Svetainėje [xylships.com](https://xylships.com/) XYL-Ships pristato komercinius oro krovinius (įskaitant vidaus 6 valandų ir 12 valandų skubius oro krovinius bei FBA konsolidavimą nuo durų iki durų), jūrinių konteinerių konsolidavimą, geležinkelių ir kelių transportą bei tarptautinį vienetinių e. prekybos smulkių siuntų tvarkymą — nurodydama vienetinių smulkių siuntų kliento atvejį su 99% įvykdymu per 20 dienų.

**Vietinis galutinis pristatymas.** Kaip rodo pačios XYL-Ships sekimo eilutės, siuntai pasiekus paskirties šalį ji perduodama vietiniam transporto partneriui arba pašto tarnybai galutiniam pristatymui.

**Pristatymo taisyklės ir trūkstami duomenys.** `xylships.com` neskelbia pristatymo bandymų skaičiaus gavėjui, paštomatų taisyklių, saugojimo terminų, tranzito trukmės garantijų ar pretenzijų pateikimo terminų. Siuntai patekus į jūsų šalį, tikroji įteikimo tvarka prie durų (palikimas kaimynui, saugioje vietoje arba saugojimo dienos pagal atsiėmimo pranešimą) priklauso nuo to, kuris vietinis pašto ar kurjerių partneris užbaigia pristatymą.

**Importo muitai ir muitinė.** Kadangi XYL-Ships siuntos siunčiamos iš Kinijos, į ES, Jungtinę Karalystę, JAV ar kitus regionus patenkančioms siuntoms taikomos jūsų šalies importo PVM ir muitinės taisyklės. Siuntoms, patenkančioms į ES, atminkite, kad iki €150 vertės siuntoms taikomas €3 muitas už kiekvieną prekių rūšį ir €2 ES tvarkymo mokestis už kiekvieną prekių rūšį nepaisant vertės. Žr. [muitinėje sulaikytos siuntos](guide:customs), kaip paskirties šalies muitinės patikros veikia pristatymą.

## XYL-Ships siunta užstrigo, neatsinaujina arba nebuvo gauta

Jei prekę pirkote internetinėje parduotuvėje ir ji buvo išsiųsta per XYL-Ships, pardavėjas yra jūsų sutarties šalis ir pagrindinis kontaktas dėl vėlavimų, pinigų grąžinimo ar pakaitinių užsakymų.

**Ilga tyla tranzito metu.** Kelių dienų tarpai tarp `Departed from origin transportation center` ir `Arrived at destination transportation center` yra įprasti, kol siuntos laukia skrydžių, muitinės įforminimo ir atvykimo nuskaitymų paskirties šalyje. Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Nėra vietinio sekimo numerio Peek sistemoje.** Peek seka siuntą per vietinį partnerį pagal jūsų `NUDE` arba `XLWL` numerį ir nerodo atskiros vietinės nuorodos. Jei pristatymas nepavyksta ir jums reikia vietinio partnerio pavadinimo ar numerio, kreipkitės į pardavėją.

**Pažymėta `Delivered`, bet niekur nerandate.** Pirmiausia patikrinkite pašto dėžutę, prieangį, pastato registratūrą ir paklauskite kaimynų. Jei siunta vis tiek neatsiranda, nedelsdami praneškite pardavėjui ir paprašykite pristatymo įrodymo. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Apgadinta, dingusi arba grąžinta.** Išsaugokite pažeistos pakuotės nuotraukas ir nedelsdami susisiekite su parduotuve arba pradėkite mokėjimo tarnybos ar prekyvietės pirkėjo apsaugos ginčą nepasibaigus užsakymo terminui. Žr. [apgadinta siunta](guide:damaged-parcel), [dingusi siunta](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## Susisiekimas su XYL-Ships (ir kodėl pirmiausia klausti pardavėjo)

`xylships.com` yra verslo krovinių ekspedijavimo svetainė, kurioje pateikiama minimali pagalbos vartotojams informacija:

- **El. paštas:** `fzxyl9527@163.com` (vienintelis kontaktas, nurodytas [xylships.com](https://xylships.com/) puslapio apačioje).
- **Telefonas, gatvės adresas ir pretenzijų portalas:** neskelbiami `xylships.com`.

Kadangi XYL-Ships dirba su verslo siuntėjais, o ne su pavieniais mažmeniniais gavėjais, dėl dingusių siuntų, adreso klaidų ar pinigų grąžinimo pirmiausia kreipkitės į internetinę parduotuvę ar prekyvietę — prekybininkas turi tiesioginę prieigą prie savo krovinių paskyros ir pirkėjo apsaugos procesų.

> Įtariai vertinkite netikėtas SMS žinutes ar el. laiškus, raginančius spustelėti mokėjimo nuorodą, kad „atrakintumėte“ arba „perplanuotumėte“ XYL-Ships siuntą. Bet kokį tikrą muitinės mokėjimą patikrinkite tiesiogiai savo šalies pašto tarnyboje arba muitinės įstaigoje, niekada per nepatikrintą tekstinę žinutę. Žr. [sukčiavimo SMS dėl pristatymo](guide:delivery-scam-texts).

## Sekite XYL-Ships siuntą su Peek

[Peek](/) automatiškai ir labai tiksliai atpažįsta `NUDE` (`NUDE` + 10 skaitmenų + `EX`), `XLWL` (`XLWL` + 10 skaitmenų + `EX` arba `EXP`) ir `FXLP` (`FXLP` + 10 skaitmenų + `DH`) sekimo numerius kaip XYL-Ships. Kadangi XYL-Ships nenaudoja konkrečiam vežėjui skirtų sekimo URL adresų Peek sistemoje, įklijuokite patį sekimo numerį, o ne nuorodą; jei kada nors prireiktų pasirinkti vežėją rankiniu būdu, pridėdami bakstelėkite „Change“ arba siuntos ekrane „Change carrier“ ir pasirinkite XYL-Ships (paieška „FXYL“ jį taip pat randa).

Peek tiesiogiai skaito XYL-Ships JSON sekimo srautą ir rodo etapą („In transit“, „At customs“, „Out for delivery“ arba „Delivered“), angliškus XYL-Ships nuskaitymų aprašymus, nuskaitymo vietą, kai ji pateikiama sraute, bei laiko žymes su aiškiais laiko juostų poslinkiais (rodomas jūsų įrenginio laiko juostoje). Peek pašalina siuntėjo adresą ir vidines klientų nuorodas. Ji nerodo numatomos datos, svorio, vietinio vežėjo numerio ar pristatymo nuotraukos. Kol siunta pakeliui, maršrutas jūsų žemėlapyje gali baigtis gavėjo mieste; bendrinamose nuorodose jis nerodomas.

Kol siunta atidaryta Peek programoje arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių; dieną, kai XYL-Ships rodo `Parcel currently being delivered`, kas 2 minutes nuo 6:00 pagal naujausio XYL-Ships nuskaitymo laikrodį, kol atsako pats XYL-Ships sekiklis. Kitu atveju Peek tikrina kas valandą. Po 12 valandų esant tik „Label created“ arba „Received by carrier“, arba po dviejų dienų be naujienų, ji tikrina kas valandą nepaisant to, kaip sekate siuntą, o po septynių dienų ties „Label created“ – kas 6 valandas. Kai XYL-Ships sekiklis neatsako ir Peek seka siuntą tik per sekimo tarnybas, ji tikrina kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną, kai siunta išvežta pristatymui, kol ji atidaryta arba įjungti pranešimai. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti.

Kai naujausias nuskaitymas yra keturių dienų senumo, o siunta vis dar yra būsenoje „Label created“, „Received by carrier“ arba „In transit“, Peek pažymi ją to nuskaitymo diena, pavyzdžiui, „No tracking update since Mon 12 Oct“. Siuntos puslapyje tada rašoma „Parcels often go quiet on long flights, at customs or over a weekend.“. Po trijų savaičių be naujo nuskaitymo rašoma „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“. Siuntai, kuri vis dar yra būsenoje „Label created“, nerodoma nė viena iš šių dviejų pastabų: Peek rašo „The sender hasn’t handed it to XYL-Ships yet.“.

Galite pasirinkti pranešimų nustatymus „Every scan“, „Important steps“ arba „Delivery only“. Peek tik stebi sekimą ir negali įvardyti vietinio vežėjo ar susisiekti su XYL-Ships už jus.

## Klausimai apie XYL-Ships sekimą

### Kas yra XYL-Ships (FXYL)?

XYL-Ships International Logistics yra Kinijos krovinių ekspeditorius ir tarptautinis e. prekybos vežėjas, turintis CAAC ir IATA oro agento kvalifikacijas. Prekybininkai juo naudojasi smulkioms siuntoms gabenti iš Kinijos prieš perduodant jas vietiniams vežėjams jūsų šalyje.

### Ką reiškia `NUDE...EX` ir `XLWL...EX` sekimo numeriai?

Abu prefiksai yra XYL-Ships sekimo formatai: `NUDE` arba `XLWL`, po kurių eina 10 skaitmenų ir `EX` (arba `EXP` kai kuriose `XLWL` siuntose). Įklijuokite visą kodą į Peek arba į laukelį Track Order svetainėje [xylships.com](https://xylships.com/).

### Kodėl mano XYL-Ships sekimas rodo `about to distribute to the post office`?

Tai reiškia, kad siunta atvyko į jūsų paskirties miestą ir yra perduodama vietiniam pašto ar pristatymo partneriui galutiniam pristatymui. Prieš tikėdamiesi pristatymo tą dieną, palaukite `Parcel currently being delivered`.

### Kas pristato XYL-Ships siuntas mano šalyje?

Po priėmimo paskirties šalyje XYL-Ships perduoda siuntas vietiniam transporto partneriui arba pašto tarnybai, o jo sekimo eilutėse šis vietinis vežėjas neįvardijamas; Peek nerodo antrojo sekimo numerio. Jei pristatymas nepavyksta, paprašykite pardavėjo vietinio vežėjo duomenų.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC ir IATA oro krovinių pardavimo agento kvalifikacijos, oro, jūrų, geležinkelių, kelių ir tarptautinės vienetinių smulkių siuntų paslaugos, Track Order paieška ir kontaktinis el. paštas `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – `NUDE`, `XLWL` ir `FXLP` formatų atpažinimas, FXYL slapyvardis, JSON sekiklio integracija, tiesioginis angliškų būsenų susiejimas, praleidžiami laukai ir atnaujinimo dažnis
:::
