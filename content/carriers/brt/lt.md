---
title: BRT sekimas: numeriai, būsenos ir praleisti pristatymai
description: Sekite BRT siuntą Italijoje ar iš jos: kur rasti BRTcode arba siuntos numerį, angliškos BRT būsenos, praleisti pristatymai, paštomatai ir kontaktai.
slug: brt-siuntos-sekimas
published: 2026-10-10
updated: 2026-11-20
---

BRT yra Italijos greitojo pristatymo kurjeris, kaip ir DPD priklausantis Geopost grupei. Sekite siuntą naudodami nuorodą BRT SMS žinutėje ar el. laiške, laukelyje „Where is my shipment?“ svetainėje [brt.it](https://www.brt.it/en/) arba įklijuodami numerį į aukščiau esantį laukelį. BRT atsiunčia tą numerį — BRTcode — perėmusi siuntą, jei siuntėjas pateikė jai jūsų kontaktinius duomenis.

## BRT sekimo numeris ir kur jį rasti

BRTcode nurodomas BRT SMS žinutėse ir el. laiškuose, važtaraštyje bei popieriniame pranešime, paliktame po nepavykusio pristatymo bandymo. Negavote žinutės? Žr. [kur dar rasti sekimo numerį](guide:find-tracking-number).

Pačios BRT puslapiai nesutaria dėl ilgio, todėl vadovaukitės forma:

| Forma (išgalvota) | Kas tai yra |
| --- | --- |
| `012345678912` | 12 skaitmenų: siuntos numeris važtaraštyje. |
| `01234567891234` | 14 skaitmenų: BRTcode arba siuntos numeris. |
| `012345678912345` | 15 skaitmenų: siuntos ID (parcel ID), kurį siuntėjas uždeda ant siuntos. |
| 19 skaitmenų | BRTcode, pagal BRT sekimo formą. |

3 skaitmenų BRT saugos kodas, naudojamas pristatymui keisti, nėra sekimo numeris.

Nieko nerasta svetainėje brt.it? Numeris gali būti suvestas su klaida arba siunta dar nepateko į BRT tinklą. BRT [išplėstinė paieška](https://vas.brt.it/vas/sped_numspe_par.htm) apima 12 mėnesių, arba 2 mėnesius siuntų ID.

Keturiolika skaitmenų tinka ir DPD Vokietijoje, Šveicarijoje bei Jungtinėje Karalystėje, o dvylika — Mondial Relay, [Colis Privé](carrier:colis-prive) ir kitiems, todėl patikrinkite, kurį vežėją nurodo parduotuvės el. laiškas ar SMS. Daugiau skyriuje [sekimo numerių formatai](guide:tracking-number-formats).

## Ką reiškia BRT sekimo būsenos

BRT sekimas adresu vas.brt.it atsidaro italų kalba su perjungimu į anglų kalbą; tai yra jos angliškos formuluotės. Antraštės lieka itališkos: Data (data), Ora (laikas), Filiale (padalinys, kurio teirautis), Evento (įvykis). myBRT, į kurį veda brt.it laukelis, gali jas formuluoti kitaip.

| BRT būsena | Ką tai reiškia jums |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT turi siuntėjo duomenis, bet pačios siuntos dar ne: [būsena „etiketė sukurta“](guide:tracking-statuses). |
| `COLLECTED` | BRT ją paėmė iš siuntėjo. |
| `DEPARTED` | Ji išvyko iš BRT padalinio ar mazgo. |
| `ARRIVED AT DEPOT` | Ji yra padalinyje, nurodytame stulpelyje Filiale. |
| `FOR DELIVERY` | Išvyko su kurjeriu. |
| `NOTICE OF ATTEMPTED DELIVERY` | Nepristatyta: nieko nebuvo namuose, todėl kurjeris paliko pranešimą. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Nepristatyta: gavėjas arba adresas nerastas. |
| `TURMOIL` | Kol kas ją stabdo vieša demonstracija. |
| `PATRONAL HOLIDAY` | Paskirties vietos globėjo šventė ją sulaiko tai dienai, dar prieš pasiekiant pristatymo sandėlį. Pristatyti nebandoma. |
| `DELIVERED` | Pristatyta. |
| `ARRIVED AT BRT-fermopoint` | Laukia jūsų BRT-fermopoint parduotuvėje. |
| `COLLECTED AT BRT-fermopoint` | Atsiimta fermopoint punkte. |
| `ARRIVED AT BRT LOCKER` | Laukia BRT paštomate. |
| `COLLECTED AT BRT LOCKER` | Paimta iš paštomato. |
| `To collect at the parcel shop` | Užsienyje: pristatantis vežėjas paliko ją viename iš savo siuntų punktų. |
| `RETURNED TO SENDER` | Grįžta siuntėjui. |

Vienas `COLLECTED` reiškia BRT paėmimą iš siuntėjo, o ne jūsų atsiėmimą. Būsenoje `UNKNOWN/INCOMPLETE CONSIGNEE` gavėjas (consignee) esate jūs; BRT nežinomą gavėją ar nepilną adresą nurodo tarp sulaikymo saugojimui priežasčių (žemiau). `DELIVERED` po `RETURNED TO SENDER` reiškia, kad siunta grįžo siuntėjui.

## Nepristatyta BRT siunta: praleisti bandymai, fermopoint punktai ir paštomatai

Jei jūsų nėra namuose, BRT palieka pranešimą el. paštu, SMS arba popieriuje, o naujas bandymas paprastai vyksta kitą darbo dieną. BRT paslaugų chartija prideda antrą bandymą ir, jei jis nepavyksta, skambutį iš padalinio.

Su nuoroda BRT žinutėje arba programėlėje myBRT ar svetainėje mybrt.it įvedę savo BRTcode ir pašto kodą arba PIN, galite pasirinkti kitą dieną ar laiko intervalą, pasirinkti BRT-fermopoint ar padalinį, atlaisvinti saugomą siuntą arba pakeisti adresą, jei siuntėjas leidžia.

**Saugoma („in giacenza“).** Priežastys apima nesantį ar nežinomą gavėją, neteisingą ar nepilną adresą bei atsisakytas prekes; sekimo detalė rodo kurią. Atlaisvinkite ją iš BRT žinutės arba sekimo. BRT prašo siuntėjo nurodymų; be rašytinių nurodymų chartija numato, kad siunta grįžta praėjus 10 dienų nuo pranešimo siuntėjui, jei parduotuvės sutartis nenustato kitų dienų. Siuntėjui pateikus nurodymus, sekimo detalė parodo, ar saugojimo išlaidos skaičiuojamos siuntėjui ar jums; BRT sumos neskelbia.

**Padalinyje** atsiimkite ją asmeniškai arba nusiųskite ką nors su jo asmens dokumentu, jūsų dokumento kopija ir BRT įgaliojimo forma.

**BRT-fermopoint** parduotuvės (spaudos kioskai, tabako, kanceliarijos parduotuvės ir kitos, dalis dirba savaitgaliais) atsiunčia jums žinutę siuntai atvykus ir laiko ją 10 dienų.

**BRT paštomatai** (parduotuvėse, prekybos centruose ir degalinėse; lauko paštomatai veikia 24 valandas) priima atskiras siuntas iki 20 kg: nuskenuokite QR kodą iš BRT žinutės arba įveskite 8 skaitmenų PIN. Sugedus ekranui arba radus tuščią skyrių, naudokite formą BRT atsiėmimo el. laiško apačioje.

## BRT siunta vėluoja, dingo arba buvo pažeista

BRT savo pristatymo terminus vadina orientaciniais. Jei sekimas nustoja judėti, klauskite parduotuvės, kuri turi sutartį su BRT, arba sekime nurodyto padalinio, arba pasirinkite „The delivery is delayed“ BRT [Pagalbos](https://services.brt.it/en/support) puslapyje; žr. [sekimą, kuris neatnaujinamas](guide:tracking-not-updating).

Dingus ar pažeidus siuntą: jei transportavimo išlaidas mokėjote jūs, naudokite BRT žalos formą su nuotraukomis; jei ne — praneškite siuntėjui. Prie durų konkrečiai pažymėkite matomą pažeidimą važtaraštyje (BRT sako, kad bendros pastabos nieko nereiškia), o apie paslėptą pažeidimą praneškite raštu per 8 kalendorines dienas nuo gavimo siuntoms Italijoje.

Skųstis gali ir gavėjai: pridėkite BRT skundo formą (PDF puslapyje [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/)) prie formos adresu services.brt.it/it/form-agcom. BRT atsako per 45 dienas. Negavus patenkinamo atsakymo, seka taikinimas per conciliazioni@brt.it su Casa del Consumatore, į kurią turite įstoti (50 € per metus, 25 € ginčams iki 50 €), o vėliau reguliuotojas AGCOM. Siuntai, kuri [pažymėta kaip pristatyta, bet negauta](guide:delivered-not-received), pirmiausia pasiteiraukite kaimynų ir šeimos, tada naudokite atitinkamą pranešimą BRT Pagalbos puslapyje; skundo kelias eina po to.

## BRT kontaktinis numeris ir klientų aptarnavimas

BRT kanalai gavėjams pagal 2026 m. lapkričio 5 d. duomenis:

- **Formos** per BRT [Pagalbos](https://services.brt.it/en/support) puslapį, kuris pakeitė Contact us: pasirinkite savo atvejį (vėlavimas, pažeidimas, pristatyta bet negauta ir t. t.), kad pasiektumėte pranešimo formą. Telefono numerio jame nėra.
- **Nemokamas telefonas** 800 278 708, pirmadieniais–penktadieniais 8:30–18:30, pagal BRT itališką paslaugų chartiją. BRT nenurodo, ar jis veikia iš užsienio.
- **El. paštas** assistenzaclienti@brt.it, taip pat pagal chartiją, nurodant savo vardą, pavardę, paėmimo bei pristatymo pašto kodus ir BRTcode, kitaip BRT neatsakys.
- **Pokalbiai** svetainėje brt.it arba jūsų **padalinys** per [padalinių paiešką](https://services.brt.it/en/customer-service/search-for-a-branch).

Bolonijos numeris BRT dokumentuose yra jos biuras, o ne klientų aptarnavimas.

> 2026 m. balandžio 16 d. BRT įspėjo apie netikras SMS žinutes ir el. laiškus jos vardu, pavyzdžiui, apie praleistus pristatymus. Patikrinkite siuntėją ir kilus abejonėms nespauskite nuorodų bei neatidarykite priedų.

## BRT siuntų sekimas su Peek

[Peek](/) atpažįsta 12, 14 ir 15 skaitmenų BRT numerius bei siuntų ID, prasidedančius `EOB`. `EOB` ID ir daugumai 15 skaitmenų numerių BRT yra vienintelis vežėjas, kurio jis klausia, kad ir kokioje šalyje būtumėte; 12 skaitmenų atveju jis klausia BRT kartu su kitais šią formą naudojančiais vežėjais. 14 skaitmenų atveju jis klausia BRT iškart, greta DPD tinklų, jei jūsų šalis yra Italija (iPhone ir Android programėlėse — jūsų telefone nustatytas regionas; naršyklėje — šalis, iš kurios pridedate siuntą); kitur paprastai pirmiausia klausia DPD tinklų bei kitų vežėjų, o BRT — tik jei nė vienas jų numerio nežino. Nuorodos iš vas.brt.it su `brtCode=` taip pat veikia; 19 skaitmenų BRTcode ir mybrt.it nuorodos neveikia.

Peek rodo angliškas BRT būsenas, išskyrus tai, kad atsiėmimas paštomate ar fermopoint punkte rodomas kaip „Delivered“. Nustačius Peek į italų kalbą, vietoj to matote itališkas BRT formuluotes ir „Consegnata“ pristatymui; siunta su skenavimu, kurį Peek žino tik anglų kalba, pavyzdžiui, paštomato, lieka anglų kalba. Jis pažymi kiekvieno skenavimo vietą žemėlapyje, rodo svorį ir gali pranešti pasikeitus būsenai. Jis praleidžia siuntėją, gavėją, prekybininko nuorodą, pakuočių skaičių ir tūrį. Atsiėmimo punkto detalių nerodo. BRT nepateikia numatomos dienos, tačiau 14 skaitmenų numeriui Peek gali parodyti pristatymo prognozę iš DPD sekimo, kuris taip pat skaito BRT numerius, arba iš Chronopost, jei siuntą į Italiją atvežė Chronopost. Prognozė dingsta pasibaigus jos dienai arba anksčiau, jei BRT pristato ar grąžina siuntą, palieka ją atsiėmimo punkte, atlieka nepavykusį pristatymo bandymą ar praneša apie problemą. BRT skenavimo laikai neturi laiko juostos: Peek juos skaito Italijos laiku arba užsienio sandėlio vietos laiku ir pateikia paties BRT istoriją BRT tvarka.

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes tą dieną, kai siunta išvyksta pristatymui, nuo 6 val. ryto vietos laiku arba, kai DPD ar Chronopost prognozė nurodo laiko intervalą, likus pusvalandžiui iki jo pradžios, kol atsako paties BRT ar DPD sekimo sistema (kas 5 minutes, kai DPD sekimui reikia naršyklės; tik per sekimo tarnybas — kas valandą, kas 3 valandas po ramios dienos ir iki kas 15 minučių tą dieną); kitu metu — kas valandą. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo „Label created“ arba „Received by carrier“) Peek tikrina kas valandą, o po septynių dienų be naujienų ties „Label created“ — kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti.

## Klausimai apie BRT sekimą

### Kur yra mano BRT siunta?

Tai pasako naujausia BRT sekimo eilutė: `ARRIVED AT DEPOT` nurodo ją laikantį padalinį, `FOR DELIVERY` reiškia, kad ji pas kurjerį. Dar nieko? Ji galbūt dar nepasiekė BRT.

### Ar BRT yra tas pats, kas DPD?

Ne visai: abu yra Geopost grupės prekių ženklai. Siuntai, išvykstančiai iš Italijos per DPD tinklą, BRT sekimo detalė pateikia nuorodą į DPD sekimą.

### Kiek laiko BRT užtrunka pristatyti?

Paprastai nuo 24 iki 48 valandų Italijoje, teigia BRT, plius 12–24 valandos Kalabrijai, Sicilijai, Sardinijai ir vietoms už daugiau nei 800 km; 48–72 valandos į daugumą Europos šalių.

### Kur yra artimiausias BRT siuntų punktas?

BRT [fermopoint paieška](https://www.brt.it/en/brt-fermopoint/) randa arčiausiai jūsų esančias BRT-fermopoint parduotuves. Sunkesnės nei 20 kg siuntos į jas keliauti negali.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, pristatymai, saugojimai, terminai, žala
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – kur nurodomas BRTcode
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?“
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – ilgiai, paieškos laikotarpiai
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – saugojimai, mokesčiai, padaliniai, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopoint ieškiklis
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – parduotuvės, savaitgaliai, 10 dienų
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR kodas, PIN, apribojimai
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – įgaliotiniai
- [BRT: Support](https://services.brt.it/en/support) – pranešimų formos, vėlavimai, pristatyta bet negauta
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – bandymai, saugojimai, žala, kontaktai, 45 dienos
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – skundai, taikinimas, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – gavėjai gali pateikti
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – nario mokestis
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – sutartos saugojimo dienos
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – netikros žinutės
- [DPD: Home](https://www.dpd.com/en/) – Geopost prekių ženklai
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ką skaito Peek, DPD ir Chronopost laiko intervalai
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – kaip dažnai tikrina Peek: iki kas 10 minučių, kol siunta atidaryta arba jos pristatymo dieną su įjungtais pranešimais, kas 2 arba 5 pristatant, pusvalandį prieš laiko intervalą, kas valandą per sekimo tarnybas (iki kas 15 minučių pristatant), kitu metu — kas valandą
:::
