---
title: ECMS Express sekimas: numeriai, skenavimai ir pristatymas
description: Sekite ECMS Express (易客满) siuntą: kaip atrodo 16 simbolių numeriai, ką reiškia nuskaitymai, kas pristato ir kaip susisiekti su ECMS.
slug: ecms-express-siuntos-sekimas
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, taip pat ECMS Global) yra tarptautinė skubiųjų siuntų įmonė, gabenanti siuntas internetinių parduotuvių užsakymu. Jei parduotuvė išsiuntė jūsų užsakymą per ECMS, numerį sudaro 16 simbolių ir jis prasideda EC, ES, AP arba AX: įklijuokite jį į laukelį viršuje. ECMS perveža siuntą per sieną ir muitinę, o tada ją pristato vietinis vežėjas.

## ECMS Express sekimo numeris: kaip jis atrodo

ECMS numeriai turi 16 simbolių: EC, ES, AP arba AX, tada nuo trijų iki penkių raidžių, o likusią dalį sudaro skaitmenys. Su išgalvotais simboliais:

| Numeris | Kas tai |
| --- | --- |
| `ECLAX48291057364` | EC, trys raidės ir vienuolika skaitmenų: ECMS numeris. |
| `ECSZXA4829105736` | EC, keturios raidės ir dešimt skaitmenų: taip pat ECMS. |
| `ECSZXAB482910573` | EC, penkios raidės ir devyni skaitmenys: taip pat ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Tos pačios struktūros, prasidedančios ES, AP arba AX. |
| `ECLAX4829105736` | Tik 15 simbolių: neatitinka ECMS struktūros. Patikrinkite, ar netrūksta skaitmens. |

Joks kitas vežėjas Peek kataloge nenaudoja šių struktūrų. Tarpai ir mažosios raidės Peek programėlėje neturi reikšmės.

**Kur jį rasti.** ECMS atspausdina numerį ant važtaraščio siuntos etiketėje, o parduotuvė jį perduoda išsiuntimo el. laiške arba jūsų užsakymo puslapyje. Jei nerandate, žr. [kaip rasti savo sekimo numerį](guide:find-tracking-number).

**Sekimo nuoroda.** Nuoroda į ECMS sekimo puslapį, besibaigianti `?number=` ir numeriu, įrašo tą numerį ir atidaro paveikslėlio patikrą. Kitos ECMS nuorodos pateikia numerį po `orderNumber=` arba `trackingno=`. Galite įklijuoti bet kurią iš jų į Peek: jis pats randa ECMS numerį nuorodoje.

## ECMS Express sekimo būsenų paaiškinimas

ECMS sekimo įrankis pirmiausia paprašo atlikti paveikslėlio patikrą („Security verification“). Tada jis apibendrina siuntą viena iš aštuonių žymų, nuo Shipment Information Received iki Delivered arba Exception, ir išvardija nuskaitymus, naujausius viršuje, su data, laiku ir vieta. Peek rodo kiekvieną nuskaitymą paties ECMS įrašo žodžiais. Eilės tvarka, kuria siunta juos gauna:

| ECMS rašo | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Parduotuvė išsiuntė ECMS siuntos duomenis. Pačios siuntos ECMS dar neturi. | „Label created“ |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS gavo muitinei reikalingus dokumentus arba patikrino gavėjo asmens dokumentą. Tai vis dar nėra pačios siuntos nuskaitymas. | „Label created“ |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | ECMS sandėlis kelionės pradžioje gavo siuntą: pirmasis tikras nuskaitymas. | „Received by carrier“ |
| `Parcel has arrived at export distribution warehouse` | ECMS eksporto skirstymo sandėlyje, tą pačią dieną kaip pirmasis nuskaitymas. | „In transit“ |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Siunta išvyko iš to sandėlio. | „In transit“ |
| `Flight departure`, `Flight arrival` | Skrydis pakilo, o paskui nusileido. | „In transit“ |
| `Arriving notification received from terminal` | Oro uosto krovinių terminalas praneša, kad skrydžio krovinys atvyko. | „In transit“ |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | ECMS sandėlis atvykimo oro uoste: siunta patenka ten prieš importo muitinę ir išvyksta jai pasibaigus. | „In transit“ |
| `Shipment started customs clearance process.` | Paskirties šalies muitinė atlieka įforminimą. | „At customs“ |
| `Shipment completed customs clearance process.` | Importo muitinė ją praleido. | „In transit“ |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | Paskirties šalies centre, kur siunta pasveriama ir laukia vietinio vežėjo. | „In transit“ |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS perduoda siuntą vietiniam vežėjui, kuris ją pristatys. Nuo šiol gali būti rodomas jo numeris. | „In transit“ |
| `Return to origin` | Problema paskirties centre, nebūtinai grąžinimas: Peek kode saugomoje istorijoje vietinis vežėjas kitą dieną paėmė siuntą ir pristatymas tęsėsi. | „Needs attention“ |
| `Local carrier has accepted package for final delivery` | Vietinis vežėjas priėmė siuntą. | „In transit“ |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Juda vietinio vežėjo tinkle, kaip perduoda ECMS. Antroji eilutė gali pasikartoti vėlesnėmis dienomis. | „In transit“ |
| `Shipment is out for delivery.` | Pristatymo maršrute. | „Out for delivery“ |
| `Available for pickup` | Vietinis vežėjas laiko siuntą paruoštą atsiimti. | „Ready for pickup“ |
| `Shipment delivered to customer` | Pristatyta. | „Delivered“ |

**Kinų kalba.** Kai kuriose istorijose šie žingsniai pateikiami kinų kalba, ir Peek priskiria jiems tą patį etapą kaip jų angliškiems atitikmenims: `发货预报已收到，正在等待货物到达我们的始发站仓库` (duomenys gauti, laukiama siuntos), `干线航班起飞` ir `干线航班已到达` (skrydis išvyko, nusileido), `货物已进入清关流程` (muitinėje), `货物已清关放行` (įforminta muitinėje), `货物已到达目的站仓库` (paskirties sandėlyje) ir `货物出库前往配送中心安排最终派送` (pakeliui pas vietinį vežėją).

**Laikai.** Savo nuskaitymams ECMS priskiria juos atlikusios stoties laikrodį ir UTC poslinkį, ir Peek juos taip skaito. Vietinio vežėjo nuskaitymai, kuriuos persiunčia ECMS, turi nulinį poslinkį: Peek skaito juos kaip UTC, nebent to srauto nuskaitymas tuomet patektų daugiau nei dešimt minučių po to, kai ECMS jį užfiksavo; tada Peek skaito to srauto laikus kaip vietos laiką, datuotą pagal vietą. Skrydžio eilutė (`Flight departure`, `Flight arrival`), pažymėta lygiai vidurnakčiu, nurodo tik skrydžio dieną ir Peek rodoma kaip ta diena be laiko. Taip pat žr. [siuntos iš Kinijos sekimas](guide:tracking-from-china).

## Kas pristato ECMS Express siuntas

Paskutinei atkarpai ECMS teigia bendradarbiaujanti „su patikimais vietiniais vežėjais“. Jos sekimo puslapis gali nurodyti tą vežėją langelyje „Last Mile Delivery“ ties „LM Provider“, su paties vežėjo numeriu ties „LM Tracking No.“ ir nuoroda „Track with …“. Peek kode saugomose istorijose vietinis vežėjas Jungtinėse Valstijose yra [SpeedX](carrier:speedx), kurio nuskaitymus ECMS persiunčia kaip `Parcel in transit during last mile delivery`.

**Kiek tai užtrunka.** ECMS nurodo, kad tai priklauso nuo išsiuntimo vietos, paskirties ir paslaugos. Iš Jungtinių Valstijų jos paslaugų puslapis pateikia 3–6 darbo dienas į Jungtinę Karalystę, 3–11 į Kanadą, 3–8 į Australiją ir 4–8 į Europos Sąjungą.

**Pristatymo bandymai ir atsiėmimas** priklauso nuo vietinio vežėjo taisyklių, todėl klauskite jo: ECMS gavėjams jokių taisyklių neskelbia. Žr. [praleistas pristatymas](guide:missed-delivery).

## ECMS Express siunta neatvyksta arba sekimas sustojo

**„We could not find a shipment for this tracking number.“** ECMS sekimo įrankis nežino šio numerio: tai rašybos klaida arba parduotuvė dar neperdavė duomenų ECMS. Peek rodo „Waiting for ECMS Express“ ir toliau tikrina. Patikrinkite numerį; jei po kelių dienų nieko neatsiranda, paklauskite pardavėjo, ar siunta tikrai buvo išsiųsta. Jei po dviejų dienų ECMS vis dar nežino numerio ir nė viena sekimo tarnyba jo neranda, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų.

**Užstrigo ties `Virtual Manifest has been received`.** ECMS turi duomenis, bet ne pačią siuntą. Paklauskite parduotuvės, kada ji perdavė siuntą.

**Užstrigo muitinėje.** Po `Shipment started customs clearance process.` siunta laukia jūsų šalies muitinės. ECMS DUK nurodo, kad DDU arba DAP siuntoms gavėjui gali tekti sumokėti muitus ir mokesčius prieš pristatymą; DDP siuntoms juos paprastai iš anksto sumoka siuntėjas. Britų ECMS pagalbos puslapyje priduriama, kad ECMS siuntos nepristato, kol nesumokėti muitai ir mokesčiai, o negavusi mokėjimo per 30 dienų pradeda ją grąžinti. Jei prašoma susimokėti, žr. [muitinėje sulaikytos siuntos](guide:customs).

**Nieko po `Shipment is tendering to third party carrier for final delivery.`** Vietinis vežėjas jau turi siuntą arba greitai ją gaus, o jo paties sekimas gali lenkti ECMS. Raskite jo pavadinimą ir numerį ECMS langelyje „Last Mile Delivery“ ir, jei Peek dar neseka siuntos ten, pridėkite tą numerį ir į Peek. Daugiau straipsnyje [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

**Pristatyta, bet nieko negauta.** Paklauskite vietinio vežėjo, kur jis paliko siuntą, tada praneškite pardavėjui. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi, pažeista arba ne tos prekės.** ECMS DUK nukreipia jus į parduotuvę arba pas pardavėją dėl pakeitimo ar pinigų grąžinimo. Pretenziją ECMS gali pateikti tik siuntėjas raštu per 30 dienų nuo tada, kai ECMS priėmė siuntą, todėl greitai praneškite parduotuvei. Žr. [dingusios siuntos](guide:lost-parcel).

**Grąžinta.** Tarp ECMS nurodomų priežasčių yra draudžiamos ar ribojamos prekės, klaidingi arba neišsamūs siuntimo duomenys, muitinės problemos, nesumokėti muitai ir mokesčiai bei gavėjas, negalintis užbaigti muitinės veiksmų. Viena pati eilutė `Return to origin` nėra grąžinimo įrodymas: jei per kelias dienas nepasirodo vietinio vežėjo nuskaitymai, paklauskite pardavėjo. Žr. [grąžinta siuntėjui](guide:returned-to-sender).

**Užsakymo atšaukimas arba keitimas.** ECMS to negali padaryti: ji yra tik vežėjas. Kreipkitės į pardavėją.

## ECMS Express kontaktinis numeris ir klientų aptarnavimas

ECMS puslapyje Contact Us pateikti šie numeriai angliškai kalbančioms šalims, o darbo valandos nurodytos be laiko juostos. Kanada ir Airija savo įrašo neturi.

- **Jungtinės Valstijos**: +1 626 956 5388, customerserviceus@ecmsglobal.com, pirmadieniais–penktadieniais, 09:00–18:00.
- **Jungtinė Karalystė**: 01753 528888, cs.uk@ecmsglobal.com, pirmadieniais–penktadieniais, 08:30–17:00.
- **Australija**: +61 2 8317 6262, cs.au@ecmsglobal.com, pirmadieniais–penktadieniais 11:00–20:00, šeštadieniais 11:00–15:00.
- **Žinutės forma**: užklausos tipas „Shipment Support“ su laukeliu sekimo numeriui. Kiekvienas regionas taip pat turi el. pašto adresą.

## ECMS Express siuntos sekimas naudojant Peek

[Peek](/) atpažįsta ECMS numerį pagal jo pavidalą ir pagal jį užklausia ECMS sekimo įrankį. Paskyros, pašto kodo ar telefono numerio nereikia.

ECMS paveikslėlio patikra yra vienaženklių skaičių sudėties arba atimties užduotis. Peek ją perskaito pats ir, jei nepavyksta, pabando dar kartą su nauju paveikslėliu. Kai ECMS vis tiek neatsako, Peek tuo tarpu užklausia sekimo tarnybas ir parodo jų turimą istoriją jų pačių žodžiais.

Peek rodo būseną, kiekvieną nuskaitymą su miestu, regionu ir šalimi bei paskirties šalį, naujausius viršuje, su visais laikais jūsų įrenginio laiko juostoje; svetainėje peektracker.com ir iPhone bei Android programėlėse istorija baigiasi užrašu „Times are in your time zone:“ ir jos pavadinimu. Jis praleidžia parduotuvės užsakymo numerį ir visas mokėjimo nuorodas iš ECMS įrašo bei nerodo svorio ar numatomos pristatymo datos.

Kai ECMS įrašas nurodo vietinį vežėją, kurį Peek pažįsta, Peek rodo „Delivery with“ tą vežėją su jo numeriu, kai ECMS nuskaitymai tokį pateikia. Kol tas vežėjas turi tik pranešimą apie siuntą be savo nuskaitymo, vietoj to rodoma „Announced to …, not received yet“. Jei Peek skaito to vežėjo sekimą, užklausia ir jį, o kai tik tas vežėjas parodo nuskaitymą, bent jau tokį pat naują kaip paskutinis ECMS, Peek seka siuntą ten ir išsaugo ECMS nuskaitymus. Priešingu atveju pridėkite „LM Tracking No.“ kaip atskirą siuntą: Peek seka daugiau nei 5 500 vežėjų.

Kol siuntą laikote atidarytą, arba jos pristatymo dieną įjungus pranešimus, Peek tikrina iki kas 10 minučių, o tą dieną, kai siunta išvežama pristatyti, nuo 6 val. ryto vietos laiku — iki kas 2 minutes, kol atsako pats ECMS sekimas; kitu atveju kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Vien per sekimo tarnybas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną, kai siunta išvežta pristatyti, kol ją laikote atidarytą arba įjungti pranešimai. Kai Peek pradeda sekti siuntą pas vietinį vežėją, laikosi to vežėjo tempo. Po dviejų dienų be naujienų (po 12 valandų, kol siunta vis dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o jei siunta septynias dienas be naujienų lieka būsenos „Label created“, kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti pasirinkus „Every scan“, „Important steps“ arba „Delivery only“. „Important steps“ apima ECMS muitinės žingsnį, `Return to origin`, pristatymo maršrutą, `Available for pickup` ir pristatymą, bet ne skrydžius ar sandėlio nuskaitymus. Peek negali susisiekti su ECMS ar pardavėju už jus.

## Klausimai apie ECMS Express sekimą

### Kas yra ECMS Express (易客满)?

Tarptautinė skubiųjų siuntų ir logistikos įmonė, įkurta 2013 m., turinti savus padalinius žemyninėje Kinijoje, Honkonge, Singapūre, JAV, JK, Europoje, Pietų Korėjoje ir Japonijoje. Kinų kalbos svetainėje įmonės pavadinimas nurodomas kaip 天津易客满国际物流有限公司.

### Kur galiu sekti ECMS Express siuntą?

Laukelyje viršuje arba ECMS puslapyje „Track Your Shipment“ adresu ecmsglobal.com, atlikus paveikslėlio patikrą.

### Kas pristato ECMS Express siuntas mano šalyje?

Vietinis vežėjas, su kuriuo dirba ECMS ir kurį ECMS sekimas gali nurodyti ties „LM Provider“. Peek kode saugomose istorijose JAV tai yra SpeedX; kitose šalyse patikrinkite tą langelį arba paklauskite pardavėjo.

### Ką reiškia „Shipment is tendering to third party carrier for final delivery“?

ECMS perduoda jūsų siuntą vietiniam vežėjui, kuris ją pristatys, o jo numeris vėliau gali atsirasti ties „LM Tracking No.“ ECMS sekime. Peek rodo „In transit“.

### Su kuo susisiekti dėl dingusios ECMS Express siuntos?

Pirmiausia su pardavėju: ECMS DUK nukreipia gavėjus į parduotuvę dėl pinigų grąžinimo ir pakeitimo, o pretenziją ECMS gali pateikti tik siuntėjas. Dėl paties pristatymo klauskite vietinio vežėjo; ECMS nurodo telefono numerius JAV, JK ir Australijoje.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – skubios siuntos internetinėms parduotuvėms
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – įkurta 2013 m.
- [易客满: 关于我们 (apie mus)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, savi padaliniai, įmonės pavadinimas
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – vietiniai vežėjai paskutinei atkarpai, pristatymo laikai iš Jungtinių Valstijų
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – paveikslėlio patikra, suvestinės žymos, nuskaitymai, langelis „Last Mile Delivery“, nerastos siuntos pranešimas, nuoroda
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – važtaraštis, muitai ir mokesčiai, grąžinimai, atšaukimas, dingusios siuntos, siuntėjo pretenzijos per 30 dienų
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regioniniai telefono numeriai ir darbo laikas, žinutės forma
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – pristatoma tik sumokėjus muitus ir mokesčius, grąžinama po 30 dienų be mokėjimo
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – pavadinimai, numerių pavidalai, nuorodos, paveikslėlio patikra ir pakartotinis bandymas, nuskaitymų tekstai anglų ir kinų kalbomis bei jų etapai, laikai, vietos, vietinis vežėjas ir jo numeris, ką Peek praleidžia, sekimo tarnybos
:::
