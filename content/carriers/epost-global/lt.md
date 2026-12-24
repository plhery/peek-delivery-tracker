---
title: ePost Global sekimas: EPG numeriai ir kas pristato
description: Sekite ePost Global (PPX Track / RRD) siuntą: 10–15 skaitmenų EPG formatas, "Data Received" ir "In transit to" perdavimai, ES muitinė ir pristatymas.
slug: epost-global-siuntos-sekimas
published: 2026-12-04
updated: 2026-12-25
---

Sekite ePost Global (taip pat žinomo kaip PPX Track, RR Donnelley ar RRD International Logistics) siuntą įklijuodami jos `EPG` numerį (`EPG` ir 10–15 skaitmenų) aukščiau esančiame laukelyje arba svetainėje epgtrack.com. Istorijose, kurias turi Peek kodas, vienas jos JAV apdorojimo centrų nuskaito siuntą, o tada ePost Global perduoda ją vietiniam pašto ar kurjerių partneriui, nurodytam eilutėje `In transit to … tracking #: …` — kai Peek žino tą partnerį, perdavimą seka automatiškai.

## ePost Global sekimo numeris: kaip jis atrodo

Peek žino vieną ePost Global formatą: EPG ir 10–15 skaitmenų. Su išgalvotais skaitmenimis:

| Numeris (išgalvotas) | Kas tai |
| --- | --- |
| `EPG482910573649182` | EPG ir 15 skaitmenų: ePost Global numeris. |
| `EPG4829105736` | EPG ir 10 skaitmenų: taip pat ePost Global, trumpiausias, kurį priima Peek. |
| `EPG482910573` | Tik devyni skaitmenys: ne ePost Global formatas. Trys raidės ir devyni skaitmenys tinka [Purolator](carrier:purolator) ir kitiems vežėjams, tarp jų TNT Australia, todėl Peek klausia Purolator ir TNT Australia, kuris žino šį numerį. Jei jam pasirinksite ePost Global, Peek pasakys, kad jis "doesn’t issue numbers like this one". Patikrinkite, ar netrūksta skaitmens. |
| `EPG4829105736491827` | 16 skaitmenų, vienu per daug: Peek neatpažįsta jokio vežėjo. Patikrinkite, ar nėra papildomo skaitmens. |
| `LZ482910576US` | Dvi raidės, devyni skaitmenys ir US: JAV pašto numeris. Peek nurodo [USPS](carrier:usps) daugumai prasidedančių C, E, L arba R. Norėdami matyti ir pačios ePost Global eilutes, pridėkite EPG numerį. |

Tarpai, brūkšneliai ir mažosios raidės įklijuojant numerį į Peek neturi reikšmės.

**Kur jį rasti.** Parduotuvės siuntimo el. laiške arba savo užsakymo puslapyje. Jei jo nerandate, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number) ir [sekimo numerių formatus](guide:tracking-number-formats).

## ePost Global sekimo būsenų paaiškinimas

ePost Global sekiklis kiekvieną eilutę pateikia su laiku, formuluote ir dažniausiai vieta. Jo paties eilutės tokia tvarka, kokia su jomis susiduria siunta:

| ePost Global nurodo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Data Received` | Parduotuvė išsiuntė ePost Global siuntos duomenis. ePost Global dar neturi siuntos. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Pridedama praėjus minutei po duomenų kaskart: etiketės dalis, o ne ženklas, kad siunta juda. | "Label created" |
| `Parcel Received and Processing` | Siuntą gavo vienas iš ePost Global apdorojimo centrų. Eilutėje nurodomas centro miestas ir valstija. | "Received by carrier" |
| `Parcel Shipped` | Siunta paliko apdorojimo centrą. | "In transit" |
| `In transit to … tracking #: …` | Perduota partneriui, kuris gabena ją toliau, praėjus minutei po išsiuntimo. Eilutėje įvardijama partnerio paslauga ir nurodomas paties partnerio numeris šiai siuntai. Taip pat gali būti rašoma `In transit via …` arba `tracking#:`. | "In transit" |
| `In transit` | Tas pats perdavimas be paslaugos ar numerio. | "In transit" |

**Partnerio eilutės.** Po perdavimo ePost Global sekiklis perduoda toliau paties partnerio eilutes. Tos, kurias žino Peek kodas:

| Po perdavimo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partneris OSM Worldwide turi siuntos duomenis. | jokių pokyčių |
| `Arrived at OSM facility`, `Departed OSM facility` | OSM Worldwide objekte, tada išvyksta iš ten. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Siuntą turi paties OSM Worldwide pristatymo partneris. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partneris [ECMS Express](carrier:ecms-express) turi siuntą savo eksporto sandėlyje. | "In transit" |
| `Customer Information Manifested` | DAI Post, Naujosios Zelandijos partneris, turi siuntos duomenis. | jokių pokyčių |
| `Checked in at origin hub` | DAI Post centre Jungtinėse Valstijose. | "In transit" |
| `Airline Delay` | Skrydis vėluoja: vėlavimas, o ne problema su siunta. | "In transit" |
| `Collected from the airline for processing` | Paimta iš skrydžio paskirties šalyje. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL per Spring turi siuntą ir įtraukė ją į gabenimo sąrašą. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL per Spring pridėjo ją prie oro siuntos. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Poste pranešimai siuntai, kurią PostNL gabena į Prancūziją: ji dar pakeliui ten. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Europos GLS tinklas: siunta išvyko iš savo centro, tada pasiekė siuntų centrą jūsų šalyje. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Europos GLS tinklas: siunta šiandien pas vairuotoją pristatymui. | "Out for delivery" |
| `The parcel has been delivered.` | Europos GLS tinklas: pristatyta. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Siuntai, kurią pristato [Royal Mail](carrier:royal-mail), jos partneris JK: pakeliui į JK, sandėlyje prieš muitinę ir po jos, tada į pristatymo skyrių. | "In transit" |
| `Arrived in customs` | Tas pats partneris: JK muitinėje tą pačią minutę, kai sandėlis nuskaito siuntą. | "At customs" |
| `Ready for Collection` | Tas pats partneris: siunta jūsų laukia atsiėmimo punkte. | "Ready for pickup" |

Partnerio gavimas po `Parcel Shipped` skaičiuojamas kaip gabenimas, o ne nauja pradžia. Kitas partnerio eilutes, pavyzdžiui pristatymą, Peek skaito pagal jų formuluotę taisyklių, taikomų visiems vežėjams, pagrindu. Nežinoma eilutė rodoma tokia, kokia parašyta, ir laikoma "In transit", nebent siunta jau išvežta pristatyti ar peržengė tą etapą: tada būsena lieka tokia pati.

## Kas pristato ePost Global siuntas

ePost Global teigia, kad jos ryšiai su paštais ir paskutinės mylios vežėjais apima šešis žemynus. Istorijose, kurias turi Peek kodas, tarp partnerių yra OSM Worldwide, DAI Post Naujajai Zelandijai, ECMS Express, Europos GLS tinklas, Royal Mail JK ir [PostNL](carrier:postnl) per Spring, o Prancūzijoje po PostNL perima [La Poste](carrier:la-poste). Kai ePost Global nenurodo partnerio, bet pateikia pašto numerį (dvi raidės, devyni skaitmenys, dvi raidės), Peek klausia paskirties šalies pašto, pavyzdžiui, [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) arba [Australia Post](carrier:australia-post): žr. žemiau.

**Pristatymo bandymai ir atsiėmimas.** Bandymų skaičius ir vieta, kur laukia neįteikta siunta, priklauso nuo partnerio taisyklių: klauskite partnerio su jo numeriu. Žr. [nepavykęs pristatymas](guide:missed-delivery) ir [neatsiimtos siuntos](guide:uncollected-parcel).

**Muitinė ES.** Internetu iš už ES ribų įsigytoms prekėms nuo 2026 m. liepos 1 d. taikomas €3 muitas už prekę siuntoms iki €150 vertės, o nuo 2026 m. lapkričio 1 d. — ir €2 Sąjungos tvarkymo mokestis už prekę nepriklausomai nuo vertės. Preke laikomos prekės su ta pačia tarifine klasifikacija, aprašymu ir, kur reikalaujama, kilme. ES PVM zonoje taip pat mokamas importo PVM, nebent jis buvo priskaičiuotas perkant per IOSS. ePost Global nurodo, kad muitą ir mokestį privaloma mokėti tiek DDP, tiek DDU siuntoms: esant DDP siuntėjas mokesčius sumoka prieš atvykstant siuntai, todėl pristatymo metu nemokate nieko; esant DDU juos mokate pristatant. Vokietija nebepriima DDU siuntų, o ePost spalio 26 d. išjungė DDU nukreipimą ten. Kitur mokėtina suma priklauso nuo jūsų šalies. Žr. [muitinėje sulaikytos siuntos](guide:customs).

## ePost Global siunta neatnaujinama, dingo arba grąžinta

**Dar nieko.** Kai ePost Global sekiklyje nėra atnaujinimo numeriui, Peek rodo "Waiting for ePost Global" ir toliau tikrina. Patikrinkite numerį: EPG ir 10–15 skaitmenų. Jei po dviejų dienų ePost Global vis dar nežino numerio ir jo neranda nė viena sekimo paslauga, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Jei po kelių dienų nieko neatsiranda, pasiteiraukite parduotuvės, ar siunta tikrai buvo išsiųsta.

**Nieko naujo po perdavimo.** Siuntą turi partneris, o jo paties sekimas gali lenkti ePost Global. Peek seka siuntą ten, kai gali (žr. žemiau). Kitu atveju partnerio pavadinimą ir numerį rasite perdavimo eilutėje.

**Dienomis jokių atnaujinimų.** Po keturių dienų be naujos eilutės Peek pažymi siuntą paskutinės eilutės diena ("No tracking update since Mon 12 Oct"), pastebi, kad siuntos dažnai nutyla ilgų skrydžių metu, muitinėje ar savaitgalį (po trijų savaičių be naujienų pataria kreiptis į pardavėją) ir prideda nuorodą "Get help from ePost Global" — arba paties partnerio, kai Peek seka siuntą pas partnerį, kurio pagalbos puslapį žino. Siunta, kurios būsena vis dar "Label created", negauna nei pastabos, nei nuorodos: Peek rašo "The sender hasn’t handed it to ePost Global yet." Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Pristatyta, bet nieko negavote.** Klauskite partnerio, tada parduotuvės. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba grąžinta.** Kreipkitės į parduotuvę ar prekyvietę dėl pinigų grąžinimo arba naujos siuntos. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## ePost Global klientų aptarnavimas ir kontaktai

Svetainėje epostglobalshipping.com ePost Global nurodo nemokamą numerį +1 866-784-8444 ir vietinį numerį +1 310-784-8485, be darbo valandų ir be pagalbos el. pašto. Jos internetinis asistentas ePost Assist yra adresu epostassist.epgtrack.com, o pagalbos kontaktų puslapyje yra pagalbos forma. Sustojusiai siuntai Peek prideda nuorodą į ePost Global pagalbos puslapį kaip "Get help from ePost Global".

Dėl užsakymo iš parduotuvės pirmiausia klauskite parduotuvės: pristatymą užsakė ji. Kai siuntą jau turi partneris, dėl paties pristatymo klauskite partnerio.

## Sekite ePost Global siuntą su Peek

[Peek](/) iš karto atpažįsta ePost Global iš EPG ir 10–15 skaitmenų ("Detected carrier") ir užklausia ePost Global sekiklį vien pagal tą numerį: pašto kodo ar paskyros nereikia. Veikia ir sekimo nuoroda iš ePost Global sekiklio ar PPX Track: Peek paima iš jos numerį — pirmąjį, jei nuorodoje jų keli. Jei turite tik partnerio numerį, vis tiek įklijuokite jį: Peek seka daugiau nei 5500 vežėjų.

Peek rodo būseną, kiekvieną eilutę su jos vieta, paskirties šalį bei partnerį su jo numeriu, kai ePost Global juos pateikia. Jis praleidžia sekiklio eigos juostą, pašto kodus ir oro važtaraščių numerius. ePost Global sekiklis nepateikia numatomos pristatymo datos, svorio ar pristatymo įrodymo, todėl Peek jų taip pat nerodo. Nuoroda siuntos puslapyje, "Open the ePost Global website", atidaro numerį ePost Global sekiklyje.

Sekiklis laikus pateikia be laiko juostos. Peek skaito `Parcel Received and Processing` ir `Parcel Shipped` centro valstijos laiku, kai visa valstija laikosi vieno laiko, GLS eilutes — Vidurio Europos laiku, Royal Mail — JK laiku, o kitas eilutes — jų vietos arba atkarpos, kurioje siunta buvo, laiku. Kiekvienas laikas rodomas jūsų įrenginio laiko juostoje; svetainėje peektracker.com ir iPhone bei Android programėlėse istorija baigiasi "Times are in your time zone:" ir jos pavadinimu.

Kai ePost Global nurodo partnerį, kurį Peek žino, siuntos kortelėje tai parašoma (pavyzdžiui, "Delivery with PostNL" arba "Announced to PostNL, not received yet", kol tas partneris turi tik pranešimą apie siuntą be savo nuskaitymo) ir po EPG numerio pateikiamas partnerio numeris, jei ePost Global jį nurodo. Tada Peek klausia ir to partnerio: pagal jo numerį arba pagal EPG numerį, jei ePost Global kito nenurodo. Nenurodžius partnerio, Peek klausia paskirties šalies pašto dėl pašto numerio, kaip minėta aukščiau, o kitam numeriui — to vieno vežėjo, į kurį rodo jo formatas. Peek klausia tik tų vežėjų, kurių sekimą pats skaito. Kai tas vežėjas parodo bent tokį pat naują nuskaitymą kaip naujausias ePost Global, Peek seka siuntą ten ir išsaugo ePost Global istoriją. Kitu metu Peek lieka prie ePost Global sekiklio ir jo partnerio eilučių kopijų. Tas pats galioja siuntai, kurią pristato Europos GLS tinklas: ePost Global nenurodo, kuri nacionalinė GLS įmonė ją pristato.

Kol siunta atidaryta arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes nuo 6:00 vietos laiku tą dieną, kai siunta išvežama pristatyti, kol atsako paties ePost Global sekiklis (tik per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu — kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Kai pristatymą perima kitas vežėjas, Peek laikosi to vežėjo tempo. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo "Label created" arba "Received by carrier") Peek tikrina kas valandą, o po septynių dienų be naujienų ties "Label created" — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie "Every scan", "Important steps" arba "Delivery only". Peek negali už jus susisiekti su ePost Global ar parduotuve.

## Klausimai apie ePost Global sekimą

### Kas yra PPX Track (RRD) ir kaip atrodo EPG numeris?

PPX Track (ir RR Donnelley / RRD International Logistics) yra kiti pavadinimai, kuriuos Peek katalogas sieja su ePost Global. Jo sekimo numeriai yra `EPG` ir 10–15 skaitmenų, o Peek taip pat priima sekimo nuorodas iš epgtrack.com arba PPX Track.

### Ką ePost Global sekime reiškia "In transit to"?

`In transit to … tracking #: …` (arba `In transit via …`) pasirodo iškart po `Parcel Shipped` ir žymi perdavimą iš ePost Global JAV apdorojimo centro partneriui, kuris gabena jūsų siuntą toliau, kartu su to partnerio sekimo numeriu.

### Kodėl mano ePost Global sekimas įstrigo ties "Data Received"?

`Data Received` (ir `Shipment in Transit to the ePost Global Processing Center` po minutės) reiškia tik tai, kad parduotuvė perdavė užsakymo duomenis. Fiziškai ePost Global siuntos neturi iki `Parcel Received and Processing` — pasiteiraukite parduotuvės, kada ji išsiuntė siuntą.

### Kas pristato ePost Global siuntas mano šalyje?

Vietinis partneris, nurodytas ePost Global perdavimo eilutėje: istorijose, kurias turi Peek kodas, tarp partnerių yra OSM Worldwide, DAI Post (Naujoji Zelandija), ECMS Express, Europos GLS tinklas, Royal Mail (JK), PostNL per Spring ir La Poste (Prancūzija) bei paskirties nacionaliniai paštai tarptautiniams pašto numeriams.

### Kaip susisiekti su ePost Global?

Pirmiausia klauskite parduotuvės: pristatymą užsakė ji. ePost Global nurodo du telefono numerius, +1 866-784-8444 ir +1 310-784-8485, bet jokio pagalbos el. pašto, o sustojusiai siuntai Peek nuoroda "Get help from ePost Global" atidaro ePost Global pagalbos puslapį.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas už prekę iki €150 nuo 2026 m. liepos 1 d., €2 Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 už prekę nepriklausomai nuo vertės, kas yra prekė
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – pavadinimai, EPG formatas, sekimo nuorodos, sekiklis, formuluotės ir etapai, partnerių eilutės, laiko juostos, partneris ir jo numeris, paskirties šalis, kas praleidžiama, pagalbos puslapis
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Purolator ir USPS numerių formatai, perdavimas partneriui arba paštui jūsų šalyje
:::
