---
title: YWE (YanwenExpress) siuntos sekimas: numeriai ir būsenos
description: Sekite YWE (YanwenExpress) siuntą JAV: kaip atrodo YWE numeris, ką reiškia kiekvienas nuskaitymas nuo centro iki durų ir kam rašyti.
slug: ywe-siuntos-sekimas
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, valdoma Yanwen Express LLC) yra paskutinės mylios pristatymo bendrovė Jungtinėse Valstijose: ji pristato siuntas iš savo centrų iki jūsų durų internetinėms parduotuvėms, mažmenininkams ir prekyvietėms. Jos numeriai susideda iš YWE ir 14 skaitmenų: įklijuokite savąjį aukščiau esančiame laukelyje arba pačios YWE sekimo puslapyje adresu [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Kaip atrodo YWE sekimo numeris

YWE numeriai susideda iš YWE ir 14 skaitmenų, iš viso 17 simbolių. Su išgalvotais skaitmenimis:

| Numeris | Kas tai yra |
| --- | --- |
| `YWE48291057364911` | YWE ir 14 skaitmenų: YWE numeris. |
| `YWE4829105736491` | Tik 13 skaitmenų: ne YWE formatas. Patikrinkite, ar netrūksta skaitmens; jei nė vienas vežėjas neatsako dėl jo, jo puslapis svetainėje peektracker.com rodo "This starts like a YWE tracking number but is one character short, so it may be mistyped." |
| `YWLAX482910573649` | YW, trys raidės ir 12 skaitmenų: [Yanwen](carrier:yanwen) numeris, ne YWE. |

Įklijuojant numerį į Peek, tarpai ir mažosios raidės neturi reikšmės.

**Kur jį rasti.** Parduotuvės išsiuntimo el. laiške arba jūsų užsakymo puslapyje. Jei negalite jo rasti, žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

**Sekimo nuoroda.** Nuoroda į YWE sekimo puslapį, kuri baigiasi `?label=` ir numeriu, atidaro tą siuntą. Į Peek galite įklijuoti visą nuorodą. YWE sekimo puslapis vienu metu priima iki 30 numerių.

## YWE sekimo būsenų paaiškinimas

YWE sekimo puslapis kiekvieną nuskaitymą pateikia su data ir laiku, nuokrypiu nuo GMT bei miestu ir valstija, pradedant naujausiu. Nuskaitymai pateikiami anglų kalba. Eiliškumu, kuriuo siunta juos gauna:

| Ką rodo YWE | Ką tai reiškia jums | Ką rodo Peek |
| --- | --- | --- |
| `Shipping Order Created.` | Siuntėjas užsakė pristatymą per YWE. YWE siuntos dar neturi. | "Label created" |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE paėmė konteinerį, kuriuo atskrido jūsų siunta. Pati siunta dar nenuskaityta. | "In transit" |
| `Container received` | Centras priėmė konteinerį. | "In transit" |
| `Parcel received by in LAX01.` | Pirmasis pačios siuntos nuskaitymas YWE centre. `Parcel received by NJC01.`, be "in", yra tas pats nuskaitymas kitame centre. | "In transit" |
| `Parcel departed from Facility.` | Siunta išvyko iš centro. | "In transit" |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | Pakeliui esančiame centre, prieš stotį, aptarnaujančią jūsų rajoną. | "In transit" |
| `Parcel received by local  Facility.` | Pristatymo stotyje, t. y. depe, aptarnaujančiame jūsų rajoną. | "In transit" |
| `Parcel is out for delivery.` | Išvežta pristatyti. | "Out for delivery" |
| `Parcel has been delivered.(Front door)` | Pristatyta. Skliaustuose nurodyta, kur siunta buvo palikta. | "Delivered" |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Pristatymas nepavyko dėl priežasties laužtiniuose skliaustuose. Siunta grįžta į YWE sandėlį, ne pas siuntėją. | "Delivery attempted" |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Tas pats, tik suformuluota kaip nepavykęs pristatymas: atgal į YWE sandėlį, iš kurio siunta vėl gali iškeliauti į pristatymą. | "Delivery attempted" |
| `Return to sender` | Siunta siunčiama atgal. Ji dar nepasiekė siuntėjo. | "Needs attention" |
| `Returned to sender, shipment has been received in sender warehouse.` | Grąžinta siuntėjui. | "Returned to sender" |

**Kodai, priežastys ir vietos.** `LAX01` ir `NJC01` yra centrų kodai: kituose centruose atlikti nuskaitymai jų vietoje turi savo kodą. Lygiai taip pat `[Restricted Address]` yra viena iš nepavykusio pristatymo priežasčių, o `(Front door)` – viena iš vietų, kur siunta paliekama: kituose nuskaitymuose nurodomos kitos priežastys ir vietos.

**Alert ne visada reiškia problemą.** YWE sekimo puslapis pagal paskutinį nuskaitymą suskirsto siuntas į kategorijas Awaiting, Transit, Delivered, Alert ir Returned. Jis priskiria `Parcel received by local  Facility.` – priėmimą pristatymo stotyje – kategorijai Alert, nors tai įprastas žingsnis. Peek rodo jį kaip "In transit".

**Kitos formuluotės.** Nuskaitymas, kurio nėra lentelėje, Peek rodomas taip, kaip jį parašė YWE, o Peek pagal žodžius nustato jo etapą, kai tik įmanoma.

**Laikai.** Kiekvienas nuskaitymas turi savo centro nuokrypį nuo GMT. Peek taip ir perskaito laikus ir visus juos rodo jūsų įrenginio laiko juosta; svetainėje peektracker.com ir iPhone bei Android programėlėse istorija baigiasi eilute "Times are in your time zone:" ir jos pavadinimu.

## Kas pristato YWE siuntas

**Jungtinės Valstijos.** Paskutinę mylią YWE vykdo pati, naudodamasi tuo, ką jos svetainė vadina "Delivery Service Partner networks nationwide": vietinėmis pristatymo komandomis, kurios bet kurioje JAV vietoje prisijungia prie jos tinklo, kad pristatytų arba paimtų siuntas. Peek kode YWE istorija driekiasi nuo YWE centro arba nuo paėmimo iš siuntėjo iki jūsų durų ir nemini jokio kito vežėjo.

YWE teigia pradėjusi veiklą Los Andžele 2024 m. ir planuojanti iki 2026 m. pabaigos aprėpti didžiąją dalį Jungtinių Valstijų.

**Pristatymo bandymai ir atsiėmimas.** YWE neskelbia jokių taisyklių, kiek kartų bando pristatyti, nei dėl pranešimo lapelių ar atsiėmimo punktų. Po nepavykusio bandymo jos nuskaitymas nurodo, kad siunta grįžta į YWE sandėlį. Norėdami pasiteirauti dėl naujo pristatymo, parašykite YWE el. laišką (žemiau) su sekimo numeriu, visu savo adresu ir bet kokiomis pristatymo instrukcijomis. Žr. [praleistas pristatymas](guide:missed-delivery).

**JK, Airija, Kanada ir Australija.** YWE nenurodo jokios paslaugos už Jungtinių Valstijų ribų. Jei gavote YWE numerį siuntai į kitą šalį, paklauskite pardavėjo, kuris vežėjas ją ten pristato.

**YWE ir Yanwen.** [Yanwen](carrier:yanwen) yra atskiras vežėjas Peek, turintis savo numerius ir sekimo puslapį, o YWE svetainė nenurodo, ar šios dvi bendrovės susijusios. Kai Yanwen sekimo puslapis nurodo YanwenExpress kaip siuntos platintoją ir pateikia jos YWE numerį, Peek rodo "Delivery with YWE" ir taip pat užklausia YWE sekimo puslapį. Kol YWE turi tik pranešimą apie siuntą be savo nuskaitymo, vietoj to rodoma "Announced to YWE, not received yet". Kai tik YWE parodo nuskaitymą, bent tokį pat naują kaip paskutinis Yanwen, Peek seka siuntą per YWE sekimo puslapį ir išsaugo Yanwen nuskaitymus.

## YWE siunta neatvyksta arba sekimas įstrigo

**`NOT_FOUND`.** YWE sekimo puslapis tai rodo numeriui, kuriam neturi jokių nuskaitymų, ir išvardija galimas priežastis: siunta dar nepriimta arba nenuskaityta, numeris neteisingas arba ji buvo išsiųsta taip seniai, kad jos sekimo duomenys dingo. Peek rodo "Waiting for YWE" ir tikrina toliau. Patikrinkite numerį pagal pardavėjo žinutę: YWE ir 14 skaitmenų. Jei po kelių dienų nieko neatsiranda, paklauskite pardavėjo, ar siunta buvo išsiųsta.

**Įstrigo ties `Shipping Order Created.`** YWE turi pristatymo duomenis, o ne pačią siuntą. YWE pirmą kartą nuskaito siuntą, kai paima ją iš siuntėjo arba gauna savo JAV centre, todėl paklauskite pardavėjo, kur siunta yra dabar ir kada ji buvo išsiųsta. Jei ji buvo išsiųsta iš Kinijos, žr. [siuntos iš Kinijos sekimas](guide:tracking-from-china).

**Įstrigo ties `Container picked up by YWE,LAX01 Awaiting Item.`** YWE turi konteinerį, bet dar nenuskaitė jūsų siuntos iš jo.

**`Parcel delivery abnormal` arba `Parcel delivery failed`.** Pristatymas nepavyko dėl priežasties laužtiniuose skliaustuose, ir siunta grįžta į YWE sandėlį. Parašykite YWE el. laišką su numeriu, visu savo adresu ir bet kokiomis pristatymo instrukcijomis bei praneškite pardavėjui.

**`Return to sender`.** Siunta keliauja atgal. Kai pasirodo `Returned to sender, shipment has been received in sender warehouse.`, siuntėjas ją jau turi. Paprašykite pardavėjo pinigų grąžinimo arba naujos siuntos. Žr. [grąžinta siuntėjui](guide:returned-to-sender).

**Pristatyta, bet niekas neatėjo.** Skliaustai pristatymo nuskaityme, pavyzdžiui, `(Front door)`, nurodo, kur siunta buvo palikta. Pristatytai siuntai YWE sekimo puslapyje yra nuoroda "view receipt": įveskite savo ZIP kodą kaip "Recipient's postal code", kad pamatytumėte pristatymo nuotraukas, jei jų yra. Tada parašykite YWE el. laišką ir praneškite pardavėjui. Žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi.** YWE paskyros skirtos tik verslui, todėl YWE klientas yra pristatymą užsakiusi įmonė, o ne jūs. Paprašykite pardavėjo arba prekyvietės pinigų grąžinimo ar naujos siuntos. YWE svetainėje nenurodyta jokia pretenzijų procedūra gavėjams. Žr. [dingusios siuntos](guide:lost-parcel), o daugiau – [kodėl sekimas nustoja atsinaujinti](guide:tracking-not-updating).

## YWE kontaktinis numeris ir klientų aptarnavimas

2026 m. lapkričio 10 d. duomenimis, YWE svetainėje anglų kalba nurodyta:

- **El. paštas**: adresas kiekvieno puslapio poraštėje. Jį spustelėjus parodoma, ką siųsti: jūsų klausimą, sekimo numerį, o laiško tekste – visą jūsų adresą, pristatymo instrukcijas, telefono numerį ir el. pašto adresą bei tai, ko prašote.
- **Telefonas**: nėra. Puslapyje Customer support rašoma "Calling us for further enquiries", tačiau nenurodomas joks numeris ir jokios darbo valandos.
- **DUK**: puslapyje Customer support, parašyti pristatymo partneriams, o ne siuntos laukiantiems žmonėms.

Dėl savo užsakymo klauskite pardavėjo. Dėl paties pristatymo rašykite YWE el. paštu.

## Sekite YWE siuntą su Peek

[Peek](/) atpažįsta YWE numerį pagal jo formą – YWE ir 14 skaitmenų, kurios nenaudoja joks kitas vežėjas jo kataloge – ir pagal jį užklausia YWE sekimo puslapį. Nuoroda į YWE sekimo puslapį taip pat tinka. Paskyros, pašto kodo ar telefono numerio nereikia.

Peek rodo būseną, kiekvieną nuskaitymą su miestu, valstija ir šalimi bei pristatymo laiką. Pasikartojantys nuskaitymai pašalinami. Kai pristatymo nuskaityme nurodoma, kas priėmė siuntą, tas vardas jums tame nuskaityme lieka; bendrinamoje nuorodoje pristatymas rodomas be jo.

YWE sekimo puslapis taip pat gali rodyti numatomą pristatymo datą siuntai keliaujant, žemėlapį su vairuotojo buvimo vieta ir pristatymo nuotraukas. Peek šių dalykų neįtraukia, kaip ir nuskaitymo vietos gatvės eilučių. Numatomos pristatymo datos jis nerodo.

YWE sekimo puslapis nemini jokio kito vežėjo, todėl siuntai, pridėtai pagal jos YWE numerį, Peek nerodo eilutės "Delivery with" ir iki pat pristatymo seka YWE sekimo puslapį. Jei YWE sekimo puslapis nepasiekiamas, Peek tuo metu užklausia sekimo tarnybas.

Kol turite siuntą atidarytą arba jos pristatymo dieną, kai įjungti pranešimai, Peek tikrina iki kas 10 minučių, o siuntos išvežimo pristatyti dieną nuo 6:00 vietos laiku – iki kas 2 minutes, kol atsako pats YWE sekimo puslapis (tik per sekimo tarnybas – kas valandą, po ramios dienos – kas 3 valandas, o tą dieną – iki kas 15 minučių); kitu metu – kas valandą. Po dviejų dienų be naujienų (12 valandų, kol siunta dar rodo "Label created" arba "Received by carrier"), Peek tikrina kas valandą, o po septynių dienų be naujienų ties "Label created" – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Jis gali pranešti apie kiekvieną nuskaitymą, tik svarbius etapus (pristatymą, atsiėmimą, muitinę, nepavykusius bandymus ir grąžinimus) arba "Delivery only". Susisiekti su YWE ar pardavėju už jus jis negali.

## Klausimai apie YWE sekimą

### Kas yra YWE (YanwenExpress)?

Paskutinės mylios pristatymo bendrovė Jungtinėse Valstijose, valdoma Yanwen Express LLC. Ji pristato siuntas internetinėms parduotuvėms, mažmenininkams ir prekyvietėms per vietinių pristatymo komandų tinklą ir teigia pradėjusi veiklą Los Andžele 2024 m.

### Ar YWE yra tas pats, kas Yanwen?

Peek juos laiko dviem skirtingais vežėjais: Yanwen turi savo numerius ir sekimo puslapį, o YWE svetainė nenurodo, ar šios dvi bendrovės susijusios. Kai Yanwen sekimo puslapis nurodo YanwenExpress kaip siuntos platintoją ir pateikia jos YWE numerį, Peek seka tą numerį ir YWE sekimo puslapyje.

### Kur galiu sekti YWE siuntą?

Aukščiau esančiame laukelyje arba YWE sekimo puslapyje adresu yanwenexpress.com, kuris vienu metu priima iki 30 numerių. Naudokite visą numerį: YWE ir 14 skaitmenų.

### Ką reiškia "Container picked up by YWE"?

YWE paėmė konteinerį, kuriuo atskrido jūsų siunta. Kodas po kablelio, pavyzdžiui, LAX01, nurodo centrą. Pačios jūsų siuntos nuskaitymas, `Parcel received by in LAX01.`, pasirodo vėliau. Abiem atvejais Peek rodo "In transit".

### Su kuo susisiekti dėl dingusios YWE siuntos?

Pirmiausia su pardavėju: jis užsakė pristatymą per YWE. YWE klausimus priima el. paštu, adresu, nurodytu svetainės poraštėje, pridėjus sekimo numerį. Telefono numerio ji nerodo.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – paskutinės mylios pristatymas Jungtinėse Valstijose per Delivery Service Partner tinklus, 30 numerių vienu metu, el. paštas poraštėje ir ką siųsti
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Andželas 2024 m., didžioji Jungtinių Valstijų dalis iki 2026 m. pabaigos
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – nuskaitymai su jų GMT nuokrypiu, miestu ir valstija, Awaiting, Transit, Delivered, Alert ir Returned kategorijos, NOT_FOUND ir galimos priežastys, pristatymo langas, vairuotojo žemėlapis, "view receipt" su gavėjo pašto kodu, 30 numerių
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – nenurodytas telefono numeris ar darbo valandos, DUK pristatymo partneriams
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – pristatymo komandos visose Jungtinėse Valstijose, prisijungiančios prie tinklo
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, paskyros tik verslui
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – pavadinimai, YWE numerio forma, sekimo puslapis ir jo nuoroda, nuskaitymų formuluotės ir jų etapai, centrų kodai, priežastys ir vietos, priskyrimas Alert, nuokrypiai nuo GMT, vietos ir vardai, kuriuos Peek palieka arba pašalina, ką Peek praleidžia, joks kitas vežėjas YWE istorijoje, perdavimas iš Yanwen, kai nurodomas YanwenExpress
:::
