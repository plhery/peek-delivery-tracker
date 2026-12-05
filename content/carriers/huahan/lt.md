---
title: HuaHan Logistics sekimas: HHW…YQ numeriai ir kas pristato
description: Sek HuaHan Logistics (华翰物流) siuntą iš Kinijos: kaip atrodo HHW…YQ numeris, ką reiškia skenavimai ir kaip sužinoti, kas ją pristato tavo šalyje.
slug: huahan-siuntos-sekimas
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, taip pat HuaHan Express arba 华翰速递) yra Kinijos vežėjas, skraidinantis siuntas iš Kinijos ir perduodantis jas paskirties šalies vietiniam vežėjui, kuris jas pristato. Jei parduotuvė išsiuntė tavo užsakymą per HuaHan, ieškok numerio, prasidedančio HHW ir besibaigiančio YQ, ir įklijuok jį aukščiau esančiame laukelyje. Paties HuaHan sekiklis veikia jos svetainėje hh-exp.cn ir gali įvardyti netoli tavęs pristatantį vežėją kartu su to vežėjo numeriu tavo siuntai.

## HuaHan sekimo numeris: kaip jis atrodo

Peek pažįsta HuaHan važtaraščius kaip HHW, dvi raides, dešimt skaitmenų ir YQ — iš viso 17 simbolių. Su išgalvotais skaitmenimis:

| Numeris | Kas tai |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, dvi raidės, dešimt skaitmenų ir YQ: HuaHan važtaraštis. |
| `HHWCN482910573YQ` | Tik devyni skaitmenys: ne HuaHan išdėstymas. Patikrink, ar netrūksta skaitmens. |
| `WNBAA4829105736YQ` | Taip pat baigiasi YQ, bet prasideda WNB: [WanbExpress](carrier:wanbexpress) numeris. |
| `JXCAA4829105736YQ` | JXC priekyje: [Juxi Express](carrier:juxi-express) numeris. |

Daugelis Kinijos ekspeditorių užbaigia savo važtaraščius raidėmis YQ, kiekvienas su savo raidėmis priekyje: būtent HHW žymi HuaHan, ir joks kitas vežėjas Peek kataloge jo nenaudoja. Tarpai, brūkšniai ir mažosios raidės nesvarbūs įklijuojant numerį į Peek.

**Kur jį rasti.** Parduotuvė pateikia numerį išsiuntimo el. laiške arba tavo užsakymo puslapyje. Jei nerandi, žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

**Antras numeris.** HuaHan sekiklis gali parodyti ir paties vietinio vežėjo numerį siuntai. HuaHan kartais prideda priesagą po pabraukimo brūkšnio, kurios vežėjo numeryje nėra: jos neįvesk, kai tikrini numerį to vežėjo svetainėje.

## HuaHan sekimo statusų paaiškinimas

HuaHan sekiklis pateikia kiekvieną skenavimą su laiku, tekstu ir vieta, naujausius pirmiausia. Jos pačios skenavimai yra anglų kalba, kai kurie su kinų tekstu priekyje. Štai jie tokia tvarka, kokia juos rikiuoja Peek kodas:

| Ką rašo HuaHan | Ką tai reiškia tau | Peek rodo |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Parduotuvė atsiuntė HuaHan siuntos duomenis. HuaHan siuntos dar neturi. | „Label created“ |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHan centras Kinijoje turi siuntą: Peek kodo istorijose — Šendžene. | „Received by carrier“ |
| `快件操作完成 Shipment departed from facility` | Apdorota ir išvyksta iš to centro. | „In transit“ |
| `Transfer to Origin airport` | Pakeliui į oro uostą. | „In transit“ |
| `Export customs clearance completed` | Eksporto muitinė išvykstant baigta. Tai ne tavo šalies muitinė. | „In transit“ |
| `Departed from airport of Origin` | Lėktuvas išskrido. | „In transit“ |
| `Import Customs clearance started` | Ją turi paskirties šalies muitinė. | „At customs“ |
| `Arrived at destination airport` | Lėktuvas nusileido paskirties šalyje. | „In transit“ |
| `Import Customs clearance completed` | Importo muitinė ją praleido. | „In transit“ |
| `Has been given to local carrier` | HuaHan perdavė ją pristatančiam vežėjui. Toliau eina to vežėjo eilutės. | „In transit“ |

**Vietinio vežėjo eilutės.** Po perdavimo HuaHan sekiklis persiunčia vietinio vežėjo skenavimus. Peek skaito juos pagal HuaHan žingsnio kodą, jei toks yra, arba pagal formuluotę. Formuluotės, kurias Peek kodas sutiko ir priskiria tam vežėjui:

| Po perdavimo | Ką tai reiškia tau | Peek rodo |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Vietinis vežėjas turi siuntą. | „In transit“ |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | Vietinio vežėjo sandėlyje arba rūšiavimo centre, arba vis dar ten. | „In transit“ |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | Vietinio vežėjo mazge Vengrijoje, tada judant tarp jo mazgų. | „In transit“ |
| `In Transit, Picked Up` (po kurio eina DPD vokiškas `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | DPD pristatymo depe: jos atvykimo skenavimas ten, ne paėmimas iš tavęs, tada po skenavimą už kiekvieną ten lauktą dieną. | „In transit“ |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Pristatymo maršrute. | „Out for delivery“ |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Pristatymo maršrute, Rumunijos ir Bulgarijos kurjerio [Sameday](carrier:sameday) žodžiais. | „Out for delivery“ |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD bandė ją pristatyti ir negalėjo. Su ilgesne eilute siunta keliauja į atsiėmimo punktą. | „Delivery attempted“ |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Po to bandymo DPD paliko siuntą atsiėmimo punkte, kad ją atsiimtum. | „Ready for pickup“ |
| `The parcel has been successfully delivered.` | Pristatyta. | „Delivered“ |

HuaHan priskiria vietinio vežėjo išvežimo pristatymui, atsiėmimo punkto ir pristatymo skenavimus savo kodams, ir Peek rodo juos kaip „Out for delivery“, „Ready for pickup“ arba „Delivered“, nebent žodžiai įvardija kitą žingsnį: HuaHan savo išvežimo pristatymui kodui priskiria ir USPS išvykimą iš skirstymo centro.

**Dvi žmones klaidinančios eilutės.** `We will pick up your parcel from the sender soon.` gali pasirodyti pradžioje, dar prieš HuaHan gaunant siuntą Kinijoje: tai vietinio vežėjo pranešimas, kad jam buvo pranešta apie siuntą, o ne paėmimas iš tavęs. Peek rodo „Label created“. `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` yra to vežėjo pastaba apie tavo prašytą nukreipimą, taip pat įrašyta siuntai dar esant Kinijoje. Ji nieko nepajudina ir Peek nesuteikia jai atskiro statuso.

**Duomenys, ne skenavimai.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, kartais be taško, yra DHL įrašas apie siuntos duomenis paskutinei atkarpai, perduotas prieš HuaHan gaunant siuntą Kinijoje arba jai išvykus iš ten. `货物电子信息已经收到` (gauti elektroniniai prekių duomenys) kinų kalba yra užsakymo duomenys ir gali ateiti jau HuaHan turint siuntą. Nė vienas jų nėra judėjimas: Peek rodo „Label created“ arba palieka statusą, kurį siunta jau turėjo.

**Vienas skenavimas, dvi eilutės.** HuaHan sekiklis gali pateikti vieną vietinio vežėjo skenavimą du kartus tuo pačiu metu: to vežėjo žodžiais su vieta ir be vietos bendrais HuaHan žodžiais, pavyzdžiui, `Delivered, Parcel was delivered successfully`. Peek palieka eilutę su vieta.

**Paštu.** HuaHan taip pat gali išsiųsti siuntą per China Post. Tada jos sekiklis persiunčia China Post skenavimus kinų kalba su skyriumi 【】 skliaustuose, o vėliau paskirties pašto skenavimus taip, kaip juos nukopijuoja China Post. Peek rodo juos kinų kalba, kaip perduoda HuaHan:

| HuaHan perduoda | Ką tai reiškia tau | Peek rodo |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post gavo siuntą iš HuaHan: nuo čia ji keliauja paštu. | „In transit“ |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Išrūšiuota, atvyko arba išvyko iš China Post skyriaus Kinijoje, įvardyto 【】. | „In transit“ |
| `送交出口海关` | Perduota eksporto muitinei Kinijoje. Tai ne tavo šalies muitinė. | „At customs“ |
| `出口海关/放行` | Eksporto muitinė ją išleido. | „In transit“ |
| `已交承运商运输` | Perduota oro linijoms, kurios skraidina į užsienį. | „In transit“ |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Atvyko į paskirties šalį, jos pašto apdorojimo centrą arba pakeliui esantį tranzito skyrių. | „In transit“ |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Sulaikyta tavo šalies importo muitinei; skliaustuose rašoma, kad laukia pateikimo pasienio ar saugumo institucijoms. | „At customs“ |
| `境外进口互换局留存`, `送交境外进口海关` | Laikoma paskirties pašto mainų skyriuje, tada perduota importo muitinei. | „At customs“ |
| `寄达地海关允许进口（无需缴税）` | Importo muitinė leido įvežti be mokėtino muito. | „In transit“ |
| `离开【…】处理中心`, `已到达【…】投递局` | Išvyko iš apdorojimo centro šalyje, nurodytoje 【】, tada atvyko į pristatymo skyrių. | „In transit“ |

**Per Landmark Global.** Kai kurioms siuntoms HuaHan sekiklis persiunčia [Landmark Global](carrier:landmark-global) eilutes anglų kalba. Pirmosios dvi ateina prieš HuaHan gaunant siuntą Kinijoje; kitos seka po Landmark Global perdavimo [bpost](carrier:bpost) tinklui, kuris pristato:

| HuaHan persiunčia | Ką tai reiškia tau | Peek rodo |
| --- | --- | --- |
| `Shipment Data Uploaded` | Landmark Global įrašas apie siuntėjo duomenis. Ne judėjimas. | „Label created“ |
| `Processed` | Landmark Global apdorojimas tą pačią minutę kaip tas įrašas. Ne siuntos gavimas: pranešimas, ir Peek palieka ankstesnį etapą. | Ankstesnis etapas |
| `Incoming scan at facility` | Depas turi siuntą po perdavimo bpost tinklui. | „In transit“ |
| `Outgoing scan at facility` | Ji išvyko iš to depo. Iki pristatymo maršruto dar gali likti kelios dienos. | „In transit“ |
| `Out for delivery (On the way)` | Pristatymo maršrute. | „Out for delivery“ |
| `Delivery attempt (Delivery not possible)` | Pristatymo maršrutas, kuris jos nepristatė. | „Delivery attempted“ |

HuaHan priskiria `Outgoing scan at facility` savo išvežimo pristatymui kodui, bet žodžiai reiškia išvykimą iš depo, tad Peek rodo „In transit“.

## Kas pristato HuaHan siuntas

Po `Has been given to local carrier` siuntą pristato vežėjas paskirties šalyje, o HuaHan sekiklis gali jį įvardyti ir pateikti jo numerį.

**Ką rodo Peek kodas.** Viena HuaHan istorija rodo Sameday pristatymą: jos išvežimo pristatymui eilutė nurodo SAMEDAY programėlę. Peek kodas taip pat tikisi [USPS](carrier:usps) numerių iš HuaHan: kai HuaHan pateikia ilgą USPS etiketės brūkšninį kodą, Peek iš jo palieka paties USPS sekimo numerį. [DHL](carrier:dhl) užsakyta kai kurių siuntų paskutinei atkarpai: aukščiau cituota duomenų eilutė yra jos įrašas apie siuntėjo duomenis. DPD pristato dalį: jos depo skenavimai, tokie kaip `In Transit, Scanned By DPD At parcel delivery centre.`, yra lentelėje aukščiau. [CTT Express](carrier:ctt-express) pranešama kitų paskutinei atkarpai: HuaHan sekiklis persiunčia jos pranešimą `Pendiente de recepción en CTT Express` („laukiama gavimo CTT Express“) praėjus kelioms minutėms po HuaHan atvykimo skenavimo Kinijoje, Madrido laiku, ir Peek rodo „Label created“. Kitos keliauja per [Landmark Global](carrier:landmark-global): HuaHan sekiklis persiunčia jos eilutes nuo siuntėjo duomenų įrašo iki pristatymo maršruto, o po Landmark Global perdavimo pristato bpost tinklas (žr. „Per Landmark Global“ aukščiau). Be šių, kodas nesieja jokio vežėjo su jokia šalimi: Peek remiasi tuo, kurį HuaHan nurodo tavo siuntai.

**Pristatymo bandymai ir atsiėmimas.** Bandymai, pranešimų lapeliai bei kur ir kiek laiko laukia praleista siunta priklauso nuo vietinio vežėjo taisyklių: kreipkis į tą vežėją su jo numeriu dėl pristatymo perkėlimo. Žr. [nepavykęs pristatymas](guide:missed-delivery) ir [neatsiimtos siuntos](guide:uncollected-parcel).

**Muitinė ES.** Prekėms, pirktoms internetu ne iš ES, taikomas €3 muitas už prekę siuntoms iki €150 vertės nuo 2026 m. liepos 1 d. ir €2 Sąjungos tvarkymo mokestis už prekę nepriklausomai nuo vertės nuo 2026 m. lapkričio 1 d. Prekė — tai tos pačios tarifinės klasifikacijos, aprašymo ir, kur būtina, kilmės prekės. Peek negalėjo patikrinti, ar HuaHan juos iš anksto nuskaičiuoja iš pardavėjo: paklausk parduotuvės, ar tavo kaina juos apėmė. Kitur mokėtina suma priklauso nuo tavo šalies. Žr. [muitinėje sulaikytos siuntos](guide:customs).

## HuaHan siunta neatvyksta arba sekimas užstrigo

**Numeris nerastas.** Kai HuaHan neturi įrašo apie numerį, jos sekiklis atsako 没有找到记录 („įrašas nerastas“), o Peek rodo „Waiting for HuaHan Logistics“ ir toliau tikrina. Jei po dviejų dienų HuaHan vis dar nežino numerio ir niekas kitas į jį neatsakė, Peek rodo „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“. Patikrink numerį pagal pardavėjo žinutę simbolis po simbolio: HHW, dvi raidės, dešimt skaitmenų, YQ. Jei po kelių dienų nieko neatsiranda, paklausk pardavėjo, ar siunta tikrai buvo išsiųsta.

**Užstrigo ties `Shipment information received`.** Parduotuvė užsakė siuntimą, bet HuaHan siuntos dar nenuskenavo. Paklausk parduotuvės, kada ji perdavė siuntą.

**Užstrigo ties `Import Customs clearance started`.** Siuntą turi tavo šalies muitinė. Jei prašoma sumokėti importo mokesčius, žr. [muitinėje sulaikytos siuntos](guide:customs); jei ten užsibūna ilgai, pasakyk pardavėjui.

**Nieko po `Has been given to local carrier`.** Siuntą turi vietinis vežėjas, ir jo sekimas gali lenkti HuaHan. Rask jo pavadinimą ir numerį HuaHan sekiklyje arba Peek siuntos kortelėje, kai Peek tą vežėją žino, arba paklausk pardavėjo, kuris vežėjas pristato.

**Jokio atnaujinimo dienomis.** Kai vis dar keliaujanti siunta keturias dienas neturi naujo skenavimo, Peek ją pažymi paskutinio skenavimo diena („No tracking update since Mon 12 Oct“) ir nurodo, kad siuntos dažnai nutyla ilgų skrydžių metu, muitinėje ar savaitgalį; po trijų savaičių be naujienų pataria kreiptis į pardavėją. Žr. [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating) ir [siuntų iš Kinijos sekimas](guide:tracking-from-china).

**Pristatyta, bet nieko negavai.** Patikrink, kur ji buvo palikta, ir paklausk kaimynų, tada vietinio vežėjo ir pardavėjo. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba grąžinta.** Siuntą per HuaHan užsakė pardavėjas, tad dėl pinigų grąžinimo ar naujos siuntos kreipkis į pardavėją arba prekyvietę. Žr. [dingusios siuntos](guide:lost-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## HuaHan kontaktinis numeris ir klientų aptarnavimas

Savo svetainėje ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) HuaHan nurodo karštąją liniją **Kinijoje**, `400-015-6080`, be skelbiamo darbo laiko, ir centrinį biurą Šendžene; ji nenurodo pagalbos el. pašto gavėjams. Siuntą per HuaHan užsakė pardavėjas, tad dėl užsakymo klausk jo, o jei jis neatsako — prekyvietės. Dėl paties pristatymo klausk vietinio vežėjo.

## Sek HuaHan siuntą su Peek

[Peek](/) iš karto atpažįsta HuaHan Logistics pagal HHW…YQ numerį („Detected carrier“) ir klausia HuaHan sekiklio tik pagal tą visą numerį: paskyros, pašto kodo ar telefono numerio nereikia. Jei turi užsakymo numerį, paprašyk pardavėjo HHW…YQ važtaraščio. Jei turi tik vietinio vežėjo numerį, įklijuok jį vietoj to: Peek seka daugiau nei 5 500 vežėjų.

Peek rodo statusą, kiekvieną skenavimą su jo vieta ir paskirties šalį iš HuaHan įrašo. HuaHan sekiklis spausdina laikus be laiko juostos. Peek skaito pačios HuaHan skenavimus pagal jų vietos ar atkarpos laikrodį: Pekino laiku Kinijoje. Vietinio vežėjo skenavimai po `Has been given to local carrier` skaitomi pagal tavo šalies laikrodį, kai ji turi vieną laiko juostą. Kiekvienas laikas rodomas tavo įrenginio laiko juostoje. HuaHan nepateikia numatomos pristatymo datos ar svorio, todėl Peek nerodo nė vieno.

Kai HuaHan įvardija Peek žinomą vietinį vežėją su to vežėjo formos numeriu, siuntos kortelėje tai nurodoma (pavyzdžiui, „Delivery with USPS“ arba „Announced to USPS, not received yet“, kol tas vežėjas turi tik siuntos pranešimą be savo skenavimo) ir pateikiamas to vežėjo numeris po HuaHan numerio. Tada Peek užklausia ir to vežėjo. Jei HuaHan pateikia pašto siuntos numerį (dvi raidės, devyni skaitmenys, dvi raidės) ir jokio Peek žinomo vežėjo, Peek klausia paskirties šalies pašto; kitam numeriui — vienintelio vežėjo, kurį rodo jo forma. Kai tik tas vežėjas parodo bent tokį pat naują skenavimą kaip naujausias HuaHan, Peek seka siuntą ten ir išsaugo HuaHan istoriją. Jei HuaHan nepateikia vietinio vežėjo numerio, Peek lieka prie HuaHan sekiklio, kuris toliau perduoda to vežėjo skenavimus.

Kai HuaHan sekiklis nepasiekiamas, Peek vietoj jo klausia sekimo paslaugų ir rodo jų turimą istoriją jų žodžiais.

Kol laikai siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes nuo 6:00 vietos laiku tą dieną, kai siunta iškeliauja į pristatymą (kas 5, kai patikra atidaro naršyklę), kol atsako paties HuaHan sekiklis; kitu atveju kas valandą. Per sekimo paslaugas tikrinama kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių pristatymo dieną esant tai pačiai sąlygai. Kai pristatymą perima kitas vežėjas, Peek laikosi to vežėjo tempo. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Ji gali pranešti apie „Every scan“, „Important steps“ arba „Delivery only“. „Important steps“ apima `Import Customs clearance started`, China Post muitinės skenavimus, kuriuos HuaHan perduoda kinų kalba paštu siunčiamai siuntai (tokius kaip `送交出口海关` ir `送交境外进口海关`), pristatymo maršrutą, atsiėmimo punktą ir pristatymą, bet ne skrydžius ar pačios HuaHan eksporto muitinės skenavimus: eksporto muitinis įforminimas pakeliui į oro uostą, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, yra įprastas žingsnis prieš skrydį, ir Peek jį rodo kaip „In transit“. Peek negali susisiekti su HuaHan ar pardavėju už tave.

## Klausimai apie HuaHan sekimą

### Kas yra HuaHan Logistics (华翰物流)?

Kinijos vežėjas, dar vadinamas HuaHan Express arba 华翰速递, siunčiantis siuntas į užsienį. Peek kodo saugomose istorijose jo skenavimai prasideda jo centre Šendžene, seka skrydį ir muitinę bei baigiasi paskirties šalyje pristatančio vietinio vežėjo skenavimais.

### Kur galiu sekti HuaHan siuntą?

Aukščiau esančiame laukelyje arba paties HuaHan sekiklyje svetainėje hh-exp.cn. Tas sekiklis pirmiausia prašo pereiti patikrą: paspausti eilės tvarka arba išspręsti paprastą sumą. Naudok visą HHW…YQ numerį.

### Ką reiškia „Has been given to local carrier“ HuaHan sekime?

Importo muitinė praleido siuntą, ir HuaHan perdavė ją tavo šalyje pristatančiam vežėjui. To vežėjo skenavimai eina toliau HuaHan istorijoje.

### Kas pristato HuaHan siuntas mano šalyje?

Vietinis vežėjas, kurį HuaHan sekiklis gali įvardyti su jo numeriu siuntai. Peek kodas vienoje istorijoje rodo Sameday ir DPD depo skenavimus, skaito USPS numerius, turi DHL duomenis ir CTT Express pranešimą kai kurių siuntų paskutinei atkarpai, o kitoms skaito Landmark Global eilutes, po kurių perdavimo pristato bpost tinklas: patikrink HuaHan sekiklį arba paklausk pardavėjo.

### Su kuo susisiekti dėl dingusios HuaHan siuntos?

Su pardavėju, iš kurio užsakei: jis užsakė siuntą per HuaHan. Pačios HuaHan karštoji linija yra Kinijoje (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas už prekę iki €150 nuo 2026 m. liepos 1 d., €2 Sąjungos tvarkymo mokestis nuo 2026 m. lapkričio 1 d.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 už prekę nepriklausomai nuo vertės, kas yra prekė
- [HuaHan Express: 联系我们 (kontaktai, kinų kalba)](https://www.hh-exp.com/lxwm) – centrinis biuras Šendžene ir oficiali karštoji linija 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – pavadinimai, HHW numerio forma, sekiklis ir jo sumos patikra, skenavimų formuluotės, kodai ir jų etapai, persiųsti vietinio vežėjo skenavimai ir pasikartojančios eilutės, Sameday formuluotė, DPD depo skenavimai, bandymai ir atsiėmimo punktas, CTT Express pranešimas, China Post ir paskirties pašto skenavimai kinų kalba pašto linijoje ir jų etapai, persiųstos Landmark Global eilutės, perdavimas bpost tinklui ir jų etapai, vietinio vežėjo pavadinimas ir numeris su pabraukimo priesaga bei USPS brūkšniniai kodai, laikrodžiai, paskirties šalis, nėra pristatymo datos ar svorio, perdavimas
:::
