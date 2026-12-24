---
title: 17FEIA sekimas: FEI…YQ numeriai, būsenos ir pristatymas
description: Sekite 17FEIA (一起飞) siuntą iš Kinijos: 17 simbolių FEI…YQ formatas, "Awaiting carrie scan" ir muitinės būsenos, perdavimas DPD/DHL/FedEx ir pagalba.
slug: 17feia-siuntos-sekimas
published: 2026-12-05
updated: 2026-12-25
---

Sekite 17FEIA (一起飞, Shanghai Hongshan International Logistics / 上海宏杉国际物流) siuntą iš Kinijos įklijuodami jos 17 simbolių numerį `FEI…YQ` (`FEI`, dvi raidės, pavyzdžiui `SZ`, dešimt skaitmenų ir `YQ`) į laukelį viršuje arba svetainėje www.17feia.com. 17FEIA išsiunčia siuntas iš savo sandėlių Šendžene arba Šanchajuje, atlieka importo muitinės procedūras ir perduoda pristatymą vietiniam partneriui — kai jos įraše nurodomas DPD Germany, DHL arba FedEx su partnerio numeriu, Peek perdavimą seka automatiškai.

## 17FEIA sekimo numeris: kaip jis atrodo

Peek atpažįsta 17FEIA numerius kaip FEI, dvi raides, dešimt skaitmenų ir YQ: iš viso 17 simbolių. Siuntoms, išvykstančioms iš Šendženo, dvi raidės po FEI yra SZ. Visi toliau pateikti pavyzdžiai yra išgalvoti:

| Numeris | Kas tai yra |
| --- | --- |
| `FEISZ4829105736YQ` | FEI, dvi raidės, dešimt skaitmenų ir YQ: 17FEIA numeris. Peek įvardija 17FEIA vien pagal numerį. |
| `FEISZ482910573YQ` | Tik devyni skaitmenys: ne 17FEIA forma. Patikrinkite, ar netrūksta skaitmens. |
| `FEISZ4829105736AB` | Pabaigoje dvi kitos raidės, ne YQ. Peek neįvardija 17FEIA vien pagal numerį, bet paklausia 17FEIA sekimo sistemos, ar ji turi siuntą. |
| `HHWKG4829105736YQ` | YQ, bet pradžioje HHW: [HuaHan Logistics](carrier:huahan) numeris. |

Peek programoje mažosios raidės, tarpai ir brūkšneliai neturi reikšmės.

**Kur jį rasti.** Išsiuntimo el. laiške, užsakymo puslapyje arba tarpininko paskyroje, jei juo naudojotės. Kitu atveju žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number). Vėliau 17FEIA įrašas taip pat gali pateikti Peek pristatančio vežėjo nuosavą numerį.

## 17FEIA sekimo būsenų paaiškinimas

17FEIA įrašas daugumai eilučių pateikia trumpą etiketę kinų kalba ir teksto eilutę, naujausias viršuje. Peek rodo anglišką tekstą, o etapą nuskaito iš etiketės. Pačios 17FEIA eilutės tokia tvarka, kokia siunta jas paprastai praeina:

| 17FEIA rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Item information received.` | 17FEIA turi siuntos duomenis, bet pačios siuntos dar neturi. | "Label created" |
| `The package is on the way to the facility.` (`包裹在去设施路上`) | Pakeliui į 17FEIA sandėlį, kuris jos dar neturi. | "Label created" |
| `Warehouse receipt.` (`仓库收货`) | 17FEIA sandėlis Šendžene arba Šanchajuje gavo siuntą. | "Received by carrier" |
| `The order has information pending customer confirmation.` (`订单待客户确认`) | Sandėlis laukia, kol 17FEIA klientas, užsakęs siuntimą, patvirtins užsakymą. | "Received by carrier" |
| `Order Confirmed.` (`订单已确认`) | Užsakymas patvirtintas. | "Received by carrier" |
| `Order dispatched from warehouse.` (`订单已出库`) | Siunta išvyko iš sandėlio. | "In transit" |
| `Export declaration in progress.` (`出口报关中`) | Siunta deklaruojama eksportui Kinijoje — įprastas žingsnis prieš skrydį. Muitinė jos nesulaiko, ir tai nėra jūsų šalies muitinė. | "In transit" |
| `Flight has departed.` (`航班已起飞`) | Skrydis išvyko iš Kinijos. | "In transit" |
| `Flight Arrived at Transit Hub.`, `Flight Departed from Transit Hub.` | Sustojimas pakeliui, po to kitas skrydis. | "In transit" |
| `Flight Arrived at Clearance Port.` (`航班抵达清关港`) | Nusileido ten, kur siunta praeina importo muitinę. | "In transit" |
| `Broker picked up Shipment and delivered to warehouse.` (`清关行提货到仓`) | Muitinės tarpininkas paėmė siuntą į savo sandėlį išmuitinimui. Tai nėra pristatymas jums. | "At customs" |
| `Customs Clearance is in progress.` (`清关中`) | Importo muitinė ją tikrina. | "At customs" |
| `Customs inspection in Progress, Release Pending.` (`海关查验，暂未放行`) | Lėktuvui nusileidus išmuitinimo uoste, importo muitinė tikrina siuntą ir dar jos neišleido. | "At customs" |
| `Customs Clearance Completed.` (`清关完成`) | Importo muitinė praleido siuntą. | "In transit" |
| `Arrived at delivery hub，Awaiting carrie scan.` (`已交仓，等待上网`) | Priduota pristatančio vežėjo depe. Kitas žingsnis — pirmasis to vežėjo nuskaitymas ("carrie" yra pačios sekimo sistemos rašyba). | "In transit" |

**Dvi eilutės, kurios nieko nekeičia.** `Estimated departure date:` su data yra prieš skrydį įrašytas planas, o ne nuskaitymas: Peek jį praleidžia. `Flight delayed.` (`航班延误`) reiškia, kad skrydis vėluoja: Peek išlaiko ankstesnės eilutės būseną.

**Eigos juosta.** 17FEIA sekimo puslapyje taip pat rodoma juosta nuo 仓库收货 (priėmimas sandėlyje) per 飞机起飞 (lėktuvas pakilo) ir 飞机落地 (lėktuvas nusileido) iki 成功签收 (pasirašyta už gavimą). Peek juostos nekopijuoja, bet eilutę su etikete 成功签收 rodo kaip "Delivered".

**Pristatančio vežėjo eilutės.** Po perdavimo 17FEIA sekimo sistema gali persiųsti pristatančio vežėjo nuskaitymus, pažymėtus 运输途中 (kelyje), to vežėjo žodžiais ir su jo nurodyta vieta, pavyzdžiui, DHL `The international shipment has been processed in the export parcel center`. Peek juos skaito pagal tekstą: priėmimas lieka "In transit", o išvežimas pristatyti ar pristatymas pastumia būseną tolyn.

**Kodėl laikai atrodo ne iš eilės.** Sandėlio etapai Kinijoje nurodomi Pekino laiku (UTC+8) — žiemą 8 valandomis priekyje Londono ir 13 valandų priekyje Niujorko. Pristatančio vežėjo nuskaitymai nurodomi vietos laiku. Skrydžio ir muitinės eilutėse vieta nenurodoma, o 17FEIA joms priskirta laiko juosta ne visada yra tikroji. Vadovaukitės eilučių tvarka.

## Kas pristato 17FEIA siuntas

Po importo muitinės 17FEIA perduoda siuntą vežėjui, kuris ją pristato jums. Svetainėje [17feia.com](https://www.17feia.com/) 17FEIA reklamuoja pristatymą nuo 7 dienų Europoje, 6 dienų Jungtinėje Karalystėje ir 12 dienų JAV.

**Ką rodo Peek kodas.** Peek žino tris pavadinimus, kuriuos 17FEIA suteikia savo partneriams: DPD-DE — [DPD Germany](carrier:dpd-de), DE-DHL — [DHL](carrier:dhl) Vokietijoje ir FEDEX-GROUND — [FedEx](carrier:fedex). Iš 17FEIA įrašo jis nuskaito penkias paskirties šalis: Vokietiją, Prancūziją, Nyderlandus, Lenkiją ir Jungtines Valstijas. Viena istorija Peek kode rodo, kaip DHL Vokietijoje priima į Prancūziją keliaujančią siuntą, kad perduotų ją ten pristatančiai įmonei.

**Nepavykęs pristatymas.** Bandymai ir atsiėmimas vyksta pagal pristatančio vežėjo taisykles: klauskite jo su jo nuosavu numeriu. Žr. [nepavykęs pristatymas](guide:missed-delivery).

**Muitinė ES.** Už internetu už ES ribų pirktas prekes nuo 2026 m. liepos 1 d. taikomas €3 muitas už prekių poziciją siuntoms, kurių vertė iki €150, o nuo 2026 m. lapkričio 1 d. — €2 Sąjungos tvarkymo mokestis už prekių poziciją, nepriklausomai nuo vertės. Prekių pozicija yra prekės, turinčios tą patį tarifinį klasifikavimą, aprašymą ir, kai reikalaujama, kilmę. Peek negalėjo patikrinti, kaip jie taikomi 17FEIA siuntai: paklauskite pardavėjo arba savo tarpininko, ar jūsų kaina juos apėmė. Kitur mokėtina suma priklauso nuo jūsų šalies. Kol importo muitinė tikrina siuntą ir jos neišleido, 17FEIA įraše rašoma `Customs inspection in Progress, Release Pending.` Žr. [muitinėje sulaikytos siuntos](guide:customs), o prieš mokėdami gavę SMS ar el. laišką — [sukčiavimo SMS apie pristatymą](guide:delivery-scam-texts).

## 17FEIA siunta neatnaujinama, dingo arba grąžinta

17FEIA dirba tam, kas užsakė siuntimą: pardavėjui arba tarpininkui, kuriuo naudojotės. Dėl vėluojančios, dingusios, sugadintos ar grąžintos siuntos pirmiausia susisiekite su jais.

**Numeris nerastas.** Nežinomam numeriui 17FEIA sekimo sistema nerodo jokios eigos. Siunta rodo "Waiting for 17FEIA", o Peek toliau tikrina. Jei po dviejų dienų 17FEIA vis dar nežino numerio ir niekas kitas dėl jo neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Patikrinkite numerį pagal išsiuntimo pranešimą: FEI, dvi raidės, dešimt skaitmenų, YQ.

**Užstrigo ties `The order has information pending customer confirmation.`** Jei naudojotės tarpininku, patikrinkite savo paskyrą arba žinutes ten. Kitu atveju paklauskite pardavėjo.

**Tyla po skrydžio.** Po `Flight has departed.` dienų dienas gali nebūti nieko naujo. Po keturių dienų be naujos eilutės Peek pažymi siuntą tos eilutės diena ("No tracking update since Mon 12 Oct"). Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntų iš Kinijos sekimas](guide:tracking-from-china).

**Pristatyta, bet nieko negavote.** Apžiūrėkite aplink savo namus ir paklauskite kaimynų, tada pristatančio vežėjo ir pardavėjo. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingo arba grąžinta.** Paprašykite pardavėjo arba tarpininko pinigų grąžinimo arba naujos siuntos. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## 17FEIA kontaktai ir klientų aptarnavimas

Svetainėje [17feia.com](https://www.17feia.com/) 17FEIA nurodo (2026 m. gruodžio 23 d.) telefoną `400-880-9976` – tai Kinijos aptarnavimo numeris, el. paštą `info@17feia.com` ir biuro Šanchajuje adresą: `上海市闵行区中春路7001号明谷科技园G栋7层`. Dėl savo užsakymo klauskite pardavėjo arba tarpininko, užsakiusio siuntimą: jie yra 17FEIA klientai. Dėl pristatymo klauskite pristatančio vežėjo.

## Sekite 17FEIA siuntą su Peek

[Peek](/) iškart įvardija 17FEIA pagal FEI…YQ numerį ("Detected carrier"): joks kitas Peek sekamas vežėjas tokios formos nenaudoja. Taip pat veikia nuoroda į 17FEIA sekimo puslapį su numeriu po `orderNumber=`. Pašto kodo ar paskyros nereikia.

Bet kurį kitą numerį, pavyzdžiui, pristatančio vežėjo, vis tiek įklijuokite: Peek seka daugiau nei 5 500 vežėjų. Kai forma tinka keliems vežėjams, bet nė vienam užtikrintai, Peek rodo "Checking tracking services…", kol pasiteirauja aplink; kai netinka nė vienam, Peek jo ieško, kai pridedate siuntą. Norėdami patys pasirinkti vežėją, palieskite "Change" ir ieškokite 17FEIA, Feia arba 一起飞, arba naudokite "Change carrier" jau pridėtai siuntai. Peek klausia 17FEIA tik apie numerius, sudarytus iš FEI, dviejų raidžių, dešimties skaitmenų ir dviejų raidžių: kitam numeriui eilutė nurodo, kad 17FEIA "doesn’t issue numbers like this one".

Peek rodo būseną, kiekvieną eilutę 17FEIA anglų kalba su jos vieta, kai ji nurodyta, ir paskirties šalį. Sandėlio etapus jis skaito Pekino laiku, o pristatančio vežėjo nuskaitymus — jų vietos laiku, ir rodo laikus jūsų įrenginio laiko juostoje. Skrydžio ir muitinės eilutės vietos nenurodo, todėl Peek ima aplinkinių eilučių laikrodį: Pekino laiką tol, kol eilutė pasako, kad skrydis atvyko, tada pristatančio vežėjo laikrodį, jei 17FEIA persiunčia jo nuskaitymus, kitu atveju jūsų šalies. Šie laikai gali skirtis keliomis valandomis. Peek praleidžia eigos juostą, kilmės šalį, pašto kodus ir svorį. 17FEIA nepateikia numatomos pristatymo datos, paslaugos pavadinimo, siuntėjo ar gavėjo duomenų nei pristatymo įrodymo.

Kai 17FEIA nurodo DPD Germany, DHL arba FedEx su to vežėjo formos numeriu, siuntos kortelė tai parodo (pavyzdžiui, "Delivery with DPD Germany") ir po 17FEIA numerio pateikia tą numerį. Kol tas vežėjas turi tik išankstinį pranešimą apie siuntą be savo nuskaitymo, kortelėje vietoj to rodoma "Announced to …, not received yet". Kai tik tas vežėjas parodo nuskaitymą, ne senesnį nei naujausias 17FEIA, Peek seka siuntą ten ir išsaugo 17FEIA istoriją. Kai 17FEIA sekimo sistema nepasiekiama, Peek vietoj jos klausia sekimo paslaugų ir rodo jų istoriją jų žodžiais.

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes nuo 6:00 vietos laiku tą dieną, kai siunta išvežama pristatyti, kol atsako pačios 17FEIA sekimo sistema (vien per sekimo paslaugas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo "Label created" arba "Received by carrier") Peek tikrina kas valandą, o kas 6 valandas po septynių dienų be naujienų esant "Label created". Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti jums pasirinkus "Every scan", "Important steps" arba "Delivery only"; "Important steps" apima muitinę išmuitinimo uoste, bet ne eksporto deklaraciją Kinijoje. Peek negali susisiekti su 17FEIA, pardavėju ar jūsų tarpininku už jus.

## Klausimai apie 17FEIA sekimą

### Kas yra 17FEIA (一起飞)?

17FEIA (Shanghai Hongshan International Logistics / 上海宏杉国际物流) yra Kinijos tarptautinės logistikos įmonė, priimanti siuntas savo sandėliuose Šendžene arba Šanchajuje, siunčianti jas į užsienį lėktuvu arba sunkvežimiu ir po importo muitinės perduodanti vietiniam vežėjui. Jos važtaraščiai yra 17 simbolių: `FEI`, dvi raidės, dešimt skaitmenų ir `YQ`.

### Kur galiu sekti FEI…YQ numerį?

Įklijuokite visą 17 simbolių `FEI…YQ` numerį (arba `17feia.com` nuorodą su `orderNumber=`) į laukelį viršuje programoje Peek, kuri iškart atpažįsta 17FEIA, arba patikrinkite jį tiesiogiai svetainėje www.17feia.com.

### Ką reiškia "Arrived at delivery hub，Awaiting carrie scan." 17FEIA sekime?

Importo muitinė baigta, ir 17FEIA perdavė siuntą į vietinio pristatančio vežėjo depą ("carrie" yra 17FEIA rašyba), kur ji laukia pirmojo to vežėjo nuskaitymo. Kai tik vietinis vežėjas ją nuskaitys, jo sekimo sistema gali atsinaujinti anksčiau nei 17FEIA.

### Kas pristato 17FEIA siuntas po muitinės?

Vietinis vežėjas, kuriam 17FEIA perduoda siuntą po importo išmuitinimo. Peek kodas atpažįsta perdavimus DPD Germany (`DPD-DE`), DHL Vokietijoje (`DE-DHL`) ir FedEx (`FEDEX-GROUND`), kai 17FEIA įraše nurodytas tas vežėjas ir numeris; kitu atveju klauskite pardavėjo arba tarpininko.

### Su kuo susisiekti, jei mano 17FEIA siunta užstrigo arba dingo?

Susisiekite su pardavėju arba tarpininku, užsakiusiu siuntimą: jie yra 17FEIA klientas (jos svetainėje nurodytas telefonas `400-880-9976` ir el. paštas `info@17feia.com`). Kai vietinis vežėjas nuskaitys siuntą, dėl pristatymo kreipkitės į tą vežėją.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas už prekių poziciją iki €150 nuo 2026 m. liepos 1 d., €2 Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 už prekių poziciją nepriklausomai nuo vertės, kas yra prekių pozicija
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – pavadinimai, numerio forma ir išvykimai iš Šendženo, sekimo sistema ir nuoroda, etiketės, eilutės ir etapai (įskaitant muitinės tikrinimą), eigos juosta, sandėliai, laikrodžiai, partneriai, paskirties šalys, ką skaito Peek, perdavimas
:::
