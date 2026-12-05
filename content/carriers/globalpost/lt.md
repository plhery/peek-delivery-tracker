---
title: GlobalPost sekimas: GP numeriai ir kas pristato
description: Sekite GlobalPost (GP…US/GB arba SDC) siuntą: kodėl Economy sustoja po muitinės, vietiniai partneriai, pristatymo laikas, dingusios siuntos ir pagalba.
slug: globalpost-siuntos-sekimas
published: 2026-12-05
updated: 2026-12-05
---

Sekite GlobalPost siuntą (Auctane dalis, kurią naudoja ShipStation ir Stamps.com pardavėjai) įklijuodami jos `GP` numerį (`GP`, keturios paslaugos raidės, dešimt skaitmenų ir `US` arba `GB` — arba senesnę etiketę `SDC` + 15 skaitmenų) į laukelį viršuje arba svetainėje goglobalpost.com/tracking. GlobalPost apdoroja siuntas savo siuntimo centruose ir galutinį pristatymą perduoda vietiniam paštui arba kurjeriui (rodomam sekime po "Final Mile Tracking By"); naudojant GlobalPost Economy, sekimas paprastai baigiasi po importo muitinės. Jei siunta neatvyko per 30 dienų nuo išsiuntimo, pirmiausia susisiekite su pardavėju.

## GlobalPost sekimo numeris: kaip jis atrodo

Peek atpažįsta dabartinius GlobalPost numerius pagal jų formą: GP, keturios raidės paslaugai, dešimt skaitmenų, tada US arba GB pagal šalį, iš kurios siunta išsiųsta. Su išgalvotomis raidėmis ir skaitmenimis:

| Numeris (išgalvotas) | Kas tai yra |
| --- | --- |
| `GPECON4829105736US` | GP, keturios raidės, dešimt skaitmenų ir US: GlobalPost siunta, išsiųsta iš Jungtinių Valstijų. |
| `GPSTND4829105736GB` | Tas pats, baigiasi GB: išsiųsta iš Jungtinės Karalystės. |
| `SDC482910573649182` | SDC ir 15 skaitmenų: senesnė GlobalPost etiketė. Peek neįvardija vežėjo vien pagal numerį: pasirinkite GlobalPost paspaudę "Change". |
| `GPECON482910573US` | Tik devyni skaitmenys: Peek neatpažįsta jokio vežėjo. Patikrinkite, ar netrūksta skaitmens. |
| `LZ482910576US` | JAV pašto siuntos numeris, ne GlobalPost forma: Peek įvardija [USPS](carrier:usps). Jei jam pasirinksite GlobalPost, Peek nurodys, kad jis "doesn’t issue numbers like this one". |

Peek nepaiso tarpų, brūkšnelių ir mažųjų raidžių.

**Kur jį rasti.** Pardavėjo išsiuntimo el. laiške arba jūsų užsakymo puslapyje. Jei negalite jo rasti, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number) ir [sekimo numerių formatai](guide:tracking-number-formats).

**Antras numeris.** Skiltyje "Final Mile Tracking By" GlobalPost sekimo sistema gali pateikti pristatančios įmonės nuosavą numerį šiai siuntai ir taip pat atidaryti siuntą pagal tą numerį.

## GlobalPost sekimo būsenų paaiškinimas

GlobalPost sekimo sistema pateikia nuskaitymus nuo naujausio, kiekvieną su laiku, tekstu ir dažniausiai vieta, ir savo partnerių nuskaitymus perteikia savo žodžiais. Tokia tvarka, kokia siunta juos praeina:

| GlobalPost rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Label Created` | Pardavėjas sukūrė etiketę. Kol kas niekas nepajudėjo. | "Label created" |
| `Data Received` | GlobalPost gavo siuntos duomenis iš pardavėjo, bet pačios siuntos dar neturi. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partneris ją nuskaitė: USPS pakeliui į GlobalPost arba jūsų šalies paštas. | "In transit" |
| `Arrived at GlobalPost Facility` | Siuntą gavo GlobalPost siuntimo centras. USPS nuskaitymai pakeliui ten gali pasirodyti anksčiau. | "Received by carrier" arba "In transit" po ankstesnio nuskaitymo kelyje |
| `Departed GlobalPost Facility` | Ji išvyko iš to centro. | "In transit" |
| `Departed from Origin Country` | Ji išvyko iš Jungtinių Valstijų arba Jungtinės Karalystės. | "In transit" |
| `In Transit`, `In-Transit` | Kelyje. | "In transit" |
| `Arrived in Destination Country` | Ji pasiekė jūsų šalį. | "In transit" |
| `In Customs` | Ją turi jūsų šalies muitinė. | "At customs" |
| `Cleared Customs` | Muitinė ją praleido toliau. | "In transit" |
| `Out for Delivery` | Šiandienos pristatymo maršrute. | "Out for delivery" |
| `Attempted Delivery` | Pristatanti įmonė bandė pristatyti; niekas negalėjo jos priimti. | "Delivery attempted" |
| `Exception, No Action Required` | Pristatymo problema jūsų šalyje, dėl kurios jums nereikia nieko daryti. | "Needs attention" |
| `Delayed, No Action Required` | Vėluoja; iš jūsų pusės nieko nereikia daryti. | "Needs attention" |
| `Delivered` | Pristatyta. | "Delivered" |

Eilutė gali baigtis GlobalPost pastaba, kad sekimo atnaujinimai gali užtrukti: tekstas prieš ją yra būsena. Bet kurią kitą eilutę Peek skaito pagal jos tekstą pagal taisykles, taikomas kiekvienam vežėjui; nežinoma eilutė rodoma taip, kaip parašyta.

**Grąžinimai.** GlobalPost sekimo sistema grąžinimą rodo kaip pristatymą: atgal išsiųsta siunta taip pat baigiasi `Delivered` siuntėjo mieste. Kai tas miestas yra kitoje šalyje nei jūsų, Peek rodo "Returned to sender".

## Kas pristato GlobalPost siuntas jūsų šalyje

Economy ir Standard siuntas GlobalPost perduoda pašto vežėjui, pavyzdžiui, USPS, kelionei į užsienį. GlobalPost puslapiuose nenurodomas pristatymo partneris pagal šalį, tačiau sekimo sistema gali jį parodyti kartu su partnerio numeriu.

**Ką rodo sekimas, priklauso nuo paslaugos**, kurią pasirinko pardavėjas:

| Paslauga | Sekimas | Muitai ir mokesčiai | Laikas, kurį GlobalPost nurodo pardavėjui |
| --- | --- | --- | --- |
| Economy | į jūsų šalį, kol praeina muitinę | mokate jūs | 10–14 darbo dienų |
| Standard | iki jūsų durų | mokate jūs | 6–10 darbo dienų |
| Plus, Plus – Duties & Taxes Included | iki jūsų durų | moka pardavėjas | 5–8 darbo dienos |
| Flat Rate (anksčiau Go) | iki jūsų durų | įskaičiuota į pardavėjo kainą | 6–10 darbo dienų |

Iš Jungtinių Valstijų Plus pasiekia daugiau nei 30 šalių, tarp jų Jungtinę Karalystę, Airiją, Kanadą ir Australiją; Flat Rate apima Kanadą, Australiją, Naująją Zelandiją, Honkongą ir Meksiką. Nesate tikri, kuri tai? Paklauskite pardavėjo.

**Nepavykęs pristatymas ir atsiėmimas.** Jūsų šalyje pristatanti įmonė atlieka bandymus ir saugo neįteiktą siuntą: klauskite jos su jos numeriu. Žr. [nepavykęs pristatymas](guide:missed-delivery), [neatsiimtos siuntos](guide:uncollected-parcel) ir paštų puslapius: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Muitinė.** Naudojant Economy ir Standard, muitus ir mokesčius mokate jūs ("Delivered Duties Unpaid"). Airijoje ir likusioje ES dalyje už internetu už ES ribų pirktas prekes nuo 2026 m. liepos 1 d. taikomas €3 muitas už produkto rūšį siuntoms, kurių vertė iki €150, o nuo 2026 m. lapkričio 1 d. — €2 Sąjungos tvarkymo mokestis už produkto rūšį nepriklausomai nuo vertės. ES PVM zonoje taip pat mokamas importo PVM, nebent jis buvo priskaičiuotas perkant per IOSS. Šiaurės Airija prekių muitų ir PVM atžvilgiu laikoma ES teritorija, teigia Europos Komisija. GlobalPost paslaugų puslapiuose nenurodoma, kaip imamas €2 mokestis: paklauskite pardavėjo, ar jūsų kaina jį apėmė. Kitur žr. [muitinėje sulaikytos siuntos](guide:customs).

## GlobalPost siunta neatnaujinama, dingo arba grąžinta

**Kol kas nieko.** Kol GlobalPost sekimo sistema neturi eilutės šiam numeriui, Peek rodo "Waiting for GlobalPost" ir toliau tikrina. Jei po dviejų dienų GlobalPost vis dar nežino numerio ir jo neranda nė viena sekimo paslauga, Peek sako: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Esant tik `Label Created`, siunta galbūt dar nepasiekė GlobalPost. Jei po kelių dienų nieko neatsiranda, paklauskite pardavėjo, ar ji buvo išsiųsta.

**Dienų dienas nėra atnaujinimo.** GlobalPost nurodo, kad tarptautinių siuntų atnaujinimai gali užtrukti, o orai, šventės, streikai ir muitinė gali juos sulėtinti. Naudojant Economy, sekimas baigiasi po muitinės jūsų šalyje. Kai vis dar kelyje esanti siunta keturias dienas neturi naujo nuskaitymo, Peek pažymi ją paskutinio nuskaitymo diena ("No tracking update since Mon 12 Oct") ir pastaba, kad siuntos dažnai nutyla ilgų skrydžių metu, muitinėje ar savaitgalį; po trijų savaičių be naujienų pastaba pataria vietoj to paklausti pardavėjo. Pastaboje pateikiama nuoroda į GlobalPost pagalbos puslapį ("Get help from GlobalPost") arba į pristatančios įmonės pagalbos puslapį, kai tik Peek seka siuntą ten ir tą puslapį žino. Siunta, kuri vis dar rodo "Label created", negauna nei pastabos, nei nuorodos: Peek rašo "The sender hasn’t handed it to GlobalPost yet." Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Nepristatyta po 30 dienų.** GlobalPost prašo susisiekti su pardavėju, jei siunta neatvyko per 30 dienų nuo išsiuntimo datos: pardavėjas gali tai patikrinti ir pateikti pretenziją GlobalPost per 90 dienų nuo išsiuntimo. Pretenzijos nagrinėjimas trunka iki trijų savaičių. Žr. [dingusios siuntos](guide:lost-parcel).

**Pristatyta, bet nieko negavote.** Paklauskite sekime įvardytos pristatančios įmonės, tada pardavėjo. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Nepristatoma arba grąžinta.** GlobalPost nurodo įprastas priežastis: neteisingas arba neišsamus adresas, nesumokėti muitai ar mokesčiai, praleisti muitinės pranešimai, draudžiamos prekės arba siunta, kurios negalima išmuitinti šalyje. Tada ją tvarko paskirties šalies paštas: daugeliu atvejų ji grįžta pardavėjui arba laukia vietiniame pašte. GlobalPost negali nurodyti grąžinimo datos ir iš pašto negauna jam naujo sekimo numerio. Jo sąlygos neįtraukia nepristatomų siuntų į pretenzijas, todėl paprašykite pardavėjo pinigų grąžinimo arba naujos siuntos. Žr. [grąžinta siuntėjui](guide:returned-to-sender).

## GlobalPost klientų aptarnavimas ir kontaktai

GlobalPost klientų aptarnavimas atsako adresu info@goglobalpost.com ir telefonu (888) 899-1255, nuo pirmadienio iki penktadienio nuo 6:00 iki 18:00 Ramiojo vandenyno laiku (Pacific time). Jo [kontaktinė forma](https://www.goglobalpost.com/contact-support/) priima ir gavėjus: pasirinkite "Recipient" ir nurodykite sekimo numerį. GlobalPost teigia, kad jo pagalbos komanda mato tą pačią informaciją kaip sekimo puslapyje.

Dėl neatvykusios siuntos GlobalPost pirmiausia nukreipia pas pardavėją: pardavėjas užsakė pristatymą ir teikia bet kokią pretenziją. Siunta iš Kinijos, išsiųsta per China Post, nėra GlobalPost siunta, teigia GlobalPost: klauskite siuntėjo.

## Sekite GlobalPost siuntą su Peek

[Peek](/) iškart įvardija GlobalPost iš GP numerio ("Detected carrier") ir klausia GlobalPost sekimo sistemos vien pagal tą numerį: nereikia pašto kodo nei paskyros. Nuoroda iš GlobalPost sekimo sistemos taip pat veikia. Senesniam SDC numeriui pasirinkite GlobalPost paspaudę "Change". Jei turite tik pristatančios įmonės numerį, vis tiek jį įklijuokite: Peek seka daugiau nei 4 500 vežėjų.

Peek rodo būseną, kiekvieną nuskaitymą su jo vieta, paskirties šalį ir pristatančią įmonę su jos numeriu, kai GlobalPost juos nurodo. Jis praleidžia eigos juostą, siuntėjo ir jūsų miestus bei pašto kodus. GlobalPost nepateikia numatomos pristatymo datos, svorio ar pristatymo įrodymo, todėl Peek jų nerodo. "Open the GlobalPost website" atidaro numerį GlobalPost sekimo sistemoje.

GlobalPost laikai neturi laiko juostos: Peek kiekvieną nuskaitymą skaito pagal jo vietos arba tos atkarpos, kurioje buvo siunta, laikrodį ir rodo jūsų įrenginio laiko juostoje; svetainėje peektracker.com ir iPhone bei Android programėlėse istorija baigiasi tekstu "Times are in your time zone:" ir jos pavadinimu.

Kai GlobalPost įvardija pristatančią įmonę, kurią Peek žino tuo pavadinimu, siuntos kortelėje rodoma "Delivery with" su ta įmone ir po GP numerio pateikiamas jos numeris, o Peek klausia ir tos įmonės. Kol ta įmonė turi tik išankstinį pranešimą apie siuntą be savo nuskaitymo, kortelėje vietoj to rodoma "Announced to …, not received yet". Turėdamas numerį, bet be Peek žinomos įmonės, Peek klausia jūsų šalies pašto dėl pašto siuntos numerio arba to vieno vežėjo, į kurį rodo numerio forma. Kai tik ta įmonė turi nuskaitymą, ne senesnį nei naujausias GlobalPost, Peek seka siuntą ten ir išsaugo GlobalPost istoriją.

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes (kas 5, kai GlobalPost sekimo sistemą tenka atidaryti naršyklėje) nuo 6:00 vietos laiku tą dieną, kai siunta išvežama pristatyti, kol atsako pačios GlobalPost sekimo sistema (vien per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu, ir po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo "Label created" arba "Received by carrier"), tikrina kas valandą, o kas 6 valandas po septynių dienų be naujienų esant "Label created". Kai Peek seka siuntą pas pristatančią įmonę, laikosi tos įmonės tempo. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti jums pasirinkus "Every scan", "Important steps" arba "Delivery only". Peek negali susisiekti su GlobalPost ar pardavėju už jus.

## Klausimai apie GlobalPost sekimą

### Ar GlobalPost patikimas ir kaip atrodo GP sekimo numeris?

Taip: GlobalPost priklauso Auctane, siunčia į daugiau nei 220 šalių per tokias platformas kaip ShipStation ir Stamps.com ir teigia pristačiusi daugiau nei 60 milijonų siuntų. Dabartiniai numeriai turi 18 simbolių — `GP`, keturios raidės paslaugai, dešimt skaitmenų ir `US` arba `GB` — o senesnės etiketės prasideda `SDC` ir 15 skaitmenų.

### Kodėl mano GlobalPost Economy sekimas sustojo po muitinės?

Naudojant GlobalPost Economy, sekimas baigiasi, kai tik siunta atvyksta į jūsų šalį ir praeina muitinę, todėl siunta vis tiek gali atvykti be tolimesnių atnaujinimų. Standard, Plus ir Flat Rate apima sekimą iki durų; patikrinkite "Final Mile Tracking By" GlobalPost sekimo sistemoje dėl vietinio vežėjo numerio.

### Kas pristato GlobalPost siuntas mano šalyje?

Vietinis pašto arba komercinis vežėjas jūsų paskirties šalyje. GlobalPost sekimo sistema gali parodyti vežėją ir jo nuosavą sekimo numerį po "Final Mile Tracking By", o Peek klausia ir to vežėjo, kai jį žino, arba jūsų šalies pašto dėl pašto siuntos numerio.

### Kiek laiko užtrunka pristatymas su GlobalPost?

GlobalPost nurodo 5–6 dienas į artimas šalis ir iki 20 dienų toliau; pardavėjams nurodo 10–14 darbo dienų Economy, 6–10 Standard ir Flat Rate bei 5–8 Plus (muitai ir mokesčiai įskaičiuoti) nuo tada, kai siuntimo centras apdoroja siuntą.

### Kaip susisiekti su GlobalPost arba pranešti apie dingusią siuntą?

Rašykite `info@goglobalpost.com`, skambinkite `(888) 899-1255` (pirmadieniais–penktadieniais, 6:00–18:00 Pacific time) arba naudokite parinktį "Recipient" puslapyje [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Jei siunta neatvyko per 30 dienų nuo išsiuntimo, GlobalPost nurodo gavėjams pirmiausia susisiekti su pardavėju, nes pretenziją per 90 dienų pateikia pardavėjas.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, kaip veikia, sekimas, vėlavimai, pristatymo laikai, grąžinimai, pretenzijos, jokios pretenzijos dėl nepristatomų siuntų
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – paslaugų palyginimas: sekimas, muitai, pristatymo laikai
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – el. paštas, telefonas, darbo laikas, forma, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – šalys, pristatytos siuntos
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – sekimo sistema
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – siuntimo centrai, pristatymo laikas kaip įvertis
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas už produkto rūšį iki €150, €2 Sąjungos tvarkymo mokestis, datos
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 už produkto rūšį nepriklausomai nuo vertės
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – numerių formos, formuluotės, pristatymo partneris, grąžinimai, laikrodžiai
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – USPS numerio forma, perdavimas pristatančiai įmonei
:::
