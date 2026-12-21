---
title: J&T Express Germany sekimas: JTDE numeriai ir būsenos
description: Sekite J&T Express siuntą Vokietijoje: kaip atrodo JTDE numeris, ką reiškia kiekviena sekimo eilutė ir ką daryti vėluojant ar dingus siuntai.
slug: jt-express-germany-siuntos-sekimas
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurtas prie Maino) yra J&T Express siuntų grupės tinklas Vokietijoje, pristatantis siuntas šalyje. Jei parduotuvė išsiuntė jūsų užsakymą per J&T, sekimo numeris prasideda raidėmis `JTDE`: įklijuokite jį į laukelį viršuje arba patikrinkite [pačios J&T sekimo svetainėje jtexpress.de](https://www.jtexpress.de/tracking). Numerį turi užsakymą išsiuntusi parduotuvė — savo išsiuntimo el. laiške arba užsakymo puslapyje.

## J&T Express Germany sekimo numeris: kaip jis atrodo

J&T DUK nurodo, kad jos sekimo numeriai prasideda raidėmis JTDE. Peek žino tik vieną jų formą: `JTDE` ir 12 skaitmenų, iš viso 16 simbolių. Su išgalvotais skaitmenimis:

| Numeris (išgalvotas) | Kas tai yra |
| --- | --- |
| `JTDE000000000005` | `JTDE` ir 12 skaitmenų: J&T Express Germany siunta. Peek iš karto atpažįsta J&T Express Germany. |
| `JTDE00000000000` | Trūksta vieno skaitmens: neatitinka J&T Express Germany formos, todėl Peek neatpažįsta jokio vežėjo. Patikrinkite, ar nepraleistas skaitmuo. |

Jei po `JTDE` yra vienu skaitmeniu per mažai arba per daug ir joks vežėjas neatsako, siuntos puslapyje svetainėje peektracker.com apie tai pranešama („This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped.“ arba „… but has one character too many, so it may be mistyped.“) ir prašoma palyginti numerį su išsiuntimo žinute.

**Kur jį rasti.** J&T teigia, kad numerį suteikia siuntėjas ir kad jis matomas parduotuvės užsakymo puslapyje, užsakymo patvirtinimo el. laiške, išsiuntimo el. laiške ar SMS žinutėje, apie pristatymą pranešančiuose ar jį patvirtinančiuose el. laiškuose ir ant siuntos etiketės. Jei jo nerandate, J&T nukreipia į siuntėją arba prekybos platformos klientų aptarnavimą. Taip pat žr. [kaip rasti sekimo numerį](guide:find-tracking-number).

J&T sekimo įrankis vienoje paieškoje priima iki 10 numerių, atskirtų tarpais arba kableliais.

**Panašūs numeriai.** J&T tinklai kitose šalyse turi savas sekimo sistemas ir numerius: `JTUK` su 12 skaitmenų priklauso [J&T Express UK](carrier:j-and-t-uk), `JTAU` su 12 skaitmenų — [J&T Express Australia](carrier:j-and-t-au), `JTE` su 12 skaitmenų — [J&T Express Middle East](carrier:j-and-t-middle-east), o `JT` su 13 skaitmenų J&T naudoja Pietryčių Azijoje ir Kinijoje ([J&T Express China](carrier:j-and-t-cn)). Tik `JTDE` priklauso Vokietijos tinklui. Jei J&T sekimo svetainė atsako `Keine Abfrageergebnisse` (angliškai `No tracking records yet`) arba Peek toliau rodo „Waiting for J&T Express Germany“, palyginkite numerį su parduotuvės el. laišku arba paklauskite parduotuvės.

## J&T Express Germany sekimo būsenų paaiškinimas

J&T sekimo sistema kiekvieną skenavimą pateikia kaip laiką ir vieną sakinį be vietos. Svetainė atsidaro vokiečių kalba; kalbos meniu perjungus į anglų arba kinų kalbą, skenavimai įkeliami iš naujo ta kalba. Peek užklausia sakinių anglų kalba, tad žemiau pateikiamos eilutės, kurias Peek rodo ta tvarka, kuria siunta jas praeina:

| J&T būsena | Ką tai reiškia jums | Peek rodo |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T paėmė siuntą iš siuntėjo. | „Received by carrier“ |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Pasiekė J&T rūšiavimo centrą. | „In transit“ |
| `The shipment is dispatched from the transit center to the next destination` | Išvyko iš to centro į kitą stotelę. | „In transit“ |
| `Your package has been loaded and is on its way to you` | Yra kurjerio automobilyje pakeliui pas jus. | „Out for delivery“ |
| `Delivery failed because the address could not be found` | Kurjeris negalėjo rasti jūsų adreso. | „Delivery attempted“ |
| `Delivery failed, customer refused to accept` | Gavėjas atsisakė priimti siuntą. | „Delivery attempted“ |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Kurjeris paliko siuntą atsiėmimo punkte: J&T el. paštu atsiunčia atsiėmimo duomenis. | „Ready for pickup“ |
| `Your package has been successfully delivered.` | Pristatyta. J&T prideda pristatymo būdą (žr. žemiau). | „Delivered“ |
| `Returns have begun` | Po nepavykusio pristatymo siunta keliauja atgal siuntėjui. | „Returned to sender“ |
| `The shipment has been returned` | Grąžinimas baigtas. | „Returned to sender“ |

Sakiniui, kurio nėra šioje lentelėje, taikomos bendrosios Peek taisyklės visiems vežėjams; neatpažintas sakinys rodomas taip, kaip parašė J&T, ir priskiriamas būsenai „In transit“, nebent siunta jau perduota pristatymui arba yra vėlesniame etape — tada išlieka ankstesnė būsena.

Pakrovimo eilutė gali pasirodyti kelis kartus: J&T ją įrašo po kartą kiekvienam pristatymo reisui. Pristatymo eilutė tęsiasi pristatymo būdu 【】 skliaustuose ir baigiasi klientų aptarnavimo eilute. Peek tą paskutinę eilutę praleidžia, o pristatymo būdą be skliaustų palieka tik tada, kai jis yra vienas iš šių šešių:

- `Left with neighbor`: palikta pas kaimyną;
- `Front Door Porch`: prie įėjimo durų;
- `Front Desk Reception`: registratūroje;
- `Garden Yard`: sode ar kieme;
- `Mailbox`: pašto dėžutėje;
- `Garage`: garaže.

Todėl pas kaimyną palikta siunta Peek sistemoje rodoma taip: `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Pas kurį kaimyną?** J&T sekimo svetainėje prie to skenavimo rodoma nuoroda `Zustelldetails anzeigen` (`Click to view delivery details` angliškoje svetainėje). Spustelėkite ją ir įveskite pristatymo adreso pašto kodą, kad pamatytumėte kaimyno vardą ir namo numerį; penkis kartus įvedus neteisingą pašto kodą, prieš naują bandymą teks palaukti. Peek teiraujasi naudodamas tik sekimo numerį ir rodo vien tai, kad siunta palikta pas kaimyną — be vardo ir adreso. Jis taip pat praleidžia bet kokį vardą ar telefono numerį, esantį J&T eilutėje.

## J&T Express Germany pristatymas: kaimynai, saugios vietos ir nuotraukos

Peek kode saugomose istorijose J&T kurjeris pakrauna siuntą pristatymo reisui, o tada ją pristato, palieka atsiėmimo punkte arba nurodo nepavykusio pristatymo priežastį. Peek kodas nerodo perdavimo kitam vežėjui: J&T sekimo sistema stebi siuntą iki pat pristatymo. Prie jūsų durų atvykęs vairuotojas gali dirbti vienam iš J&T franšizės partnerių: J&T svetainėje skelbiama, kad visoje Vokietijoje ieškoma partnerių, kurių komandos pristato siuntas.

**Pristatoma.** `Your package has been loaded and is on its way to you` reiškia, kad jūsų siunta yra pristatymo reise. Tose istorijose ši eilutė pasirodo tą patį rytą likus kelioms valandoms iki pristatymo. J&T sekimo sistema nepateikia pristatymo laiko intervalo ar numatomos dienos, todėl Peek taip pat jų nerodo.

**Pristatymo parinktys.** Siuntos pristatymo pranešimo el. laiške yra nuoroda į J&T [pristatymo parinkčių puslapį](https://www.jtexpress.de/delivery-preference). Patvirtinkite pašto kodą ir pasirinkite vieną iš J&T siūlomų būdų: įteikimą su parašu jums, kaimynui (nurodote jo vardą ir ar jis gyvena šalia, ar jūsų aukšte) arba registratūroje, arba palikimą be parašo prie įėjimo durų, sode, pašto dėžutėje ar garaže. J&T teigia, kad vairuotojas laikosi jūsų pasirinkimo, todėl sumažėja pakartotinių ir klaidingų pristatymų, o įvesti duomenys naudojami tik tam pristatymui. Pasirinkus vietą be parašo, puslapis įspėja, kad palikus siuntą praradimo rizika tenka jums. Jei siuntos būsena pasirinkimo nebeleidžia, puslapis apie tai praneša.

**Pristatymo nuotrauka.** J&T pristatymo įrodymo privatumo pranešime nurodoma, kad vairuotojas nufotografuoja siuntą perduodamas ją jums arba palikdamas sutartoje vietoje, kadre palikdamas tik siuntą ir būtiną vietos dalį; netyčia patekę žmonės suliejami automatiškai. Paprastai J&T nuotrauką ištrina praėjus šešiems mėnesiams po pristatymo, gali ją saugoti iki per tą laiką pateikto skundo užbaigimo ir parodyti siuntėjui skundui išspręsti.

**Atsisakyta priimti arba nerastas adresas.** Po `Delivery failed, customer refused to accept` kurjeris Peek kode esančiose istorijose kitą rytą vėl pakrovė siuntą naujam reisui. Po `Delivery failed because the address could not be found` patikrinkite užsakymo adresą. Jei ko nors trūksta, pavyzdžiui, buto numerio ar pavardės ant durų skambučio, nedelsdami praneškite parduotuvei: ji užsakė pristatymą jūsų nurodytu adresu. J&T DUK taip pat ragina iškart susisiekti su siuntėju arba prekybos platforma: išsiuntus siuntą, ar adresą dar galima pakeisti, priklauso nuo jos buvimo vietos ir siuntėjo taisyklių. Po nepavykusio pristatymo gali sekti `Returns have begun`. Žr. [kaip pakeisti pristatymo adresą](guide:change-delivery-address) ir [praleisti pristatymai](guide:missed-delivery).

**Bandymai ir atsiėmimas.** J&T svetainėje nenurodomas pristatymo bandymų skaičius, saugojimo laikotarpis ar pristatymo valandos, taip pat nėra siuntų taškų, paštomatų ar sandėlių sąrašo, kur galėtumėte atsiimti siuntą. Vis dėlto viena Peek kodui žinoma J&T Express Germany eilutė nurodo, kad siunta pristatyta į atsiėmimo punktą, o išsami informacija atsiųsta J&T el. laiške. Paklauskite parduotuvės arba patikrinkite savo pristatymo žinutes.

## J&T Express siunta vėluoja, dingo arba grąžinama

J&T pasirinko parduotuvė, todėl dėl internetinio užsakymo pirmiausia kreipkitės į parduotuvę. Pagal Vokietijos teisę, kai vartotojas perka iš įmonės, praradimo ar sugadinimo transportuojant riziką prisiima pardavėjas, nebent patys pasisamdėte vežėją, kurio pardavėjas iš anksto nebuvo nurodęs.

**Sekimas nejuda.** J&T neskelbia pristatymo terminų gavėjams. Siuntai, kurios būsena „Received by carrier“ arba „In transit“ keturias dienas nesikeičia, Peek parodo žymą su paskutinės eilutės data („No tracking update since Mon 12 Oct“) ir nuorodą „Get help from J&T Express Germany“. Jei ir po to niekas nejuda, paklauskite parduotuvės arba paskambinkite J&T karštąja linija turėdami savo numerį. Daugiau skaitykite [kai sekimas nesinaujina](guide:tracking-not-updating).

**Dar nėra sekimo duomenų.** Numeris, kurio J&T sekimo sistema dar nežino, rodomas su būsena „Waiting for J&T Express Germany“. Parduotuvės dažnai sukuria numerį prieš perduodamos siuntą. Jei po dviejų dienų J&T vis dar nežino numerio ir jokia kita sistema neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Peek paskyroje numeris paskui vėl tikrinamas tik praėjus 3 ir 7 dienoms nuo pridėjimo, o po 14 dienų nebetikrinamas, nebent siunta atnaujinama rankiniu būdu arba atidaroma jos nuoroda. Patikrinkite numerį pas parduotuvę ir paklauskite, ar siunta tikrai išsiųsta.

**Pristatyta, bet negavote.** Perskaitykite pristatymo eilutę Peek sistemoje: jei joje įvardyta vieta, pavyzdžiui, `Mailbox` arba `Garage`, apsižvalgykite ten; jei parašyta `Left with neighbor`, paklauskite kaimynų arba patikrinkite kaimyno duomenis J&T sekimo svetainėje (žr. aukščiau). J&T DUK taip pat prašo pasitikrinti, ar siuntos nepaėmė šeimos narys, kaimynas ar pastato darbuotojai. Vis tiek nerandate? Praneškite J&T karštajai linijai ir paprašykite parduotuvės grąžinti pinigus arba atsiųsti naują siuntą, nurodydami sekimo numerį. Taip pat žr. [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi, pažeista arba grąžinta siunta.** Paprašykite parduotuvės pinigų grąžinimo arba pakeitimo, nurodydami sekimo numerį. J&T DUK nepateikia pretenzijos formos, termino ar kompensacijos sąlygų gavėjams; terminus nustato Vokietijos įstatymai. Pagal Komercinio kodekso (HGB) 438 § matomą pažeidimą reikia pranešti ne vėliau kaip pristatymo metu (pakanka pasakyti vairuotojui), o paslėptą pažeidimą — per septynias dienas nuo pristatymo tekstine forma, pavyzdžiui, el. laišku J&T; terminui išlaikyti užtenka išsiųsti laiku. Jei su J&T nepavyksta susitarti dėl dingusios ar pažeistos siuntos, galite kreiptis į Bundesnetzagentur pašto ginčų sprendimo instituciją (Schlichtungsstelle Post), kuri yra nemokama, nagrinėja tiek gavėjų, tiek siuntėjų skundus ir prašo pateikti prašymą per jos internetinę formą. Tačiau didžiųjų internetinių parduotuvių siuntos dažniausiai keliauja pagal specialias sąlygas, kurios šią procedūrą pašalina; tuomet vis tiek galite kreiptis į Bundesnetzagentur pašto paslaugų vartotojų tarnybą (Verbraucherservice Post). Žr. [dingusios siuntos](guide:lost-parcel), [pažeistos siuntos](guide:damaged-parcel) ir [grąžinta siuntėjui](guide:returned-to-sender).

## J&T Express Germany klientų aptarnavimas ir kontaktai

J&T Express Germany kanalai, perskaityti [jos kontaktų puslapyje](https://www.jtexpress.de/get-help) 2026 m. lapkričio 14 d.:

- **Telefonas:** +49 6931090650 (iš Vokietijos 069 31090650), pirmadieniais–penktadieniais 8:00–20:00, švenčių dienomis nedirba.
- **El. paštas:** de-jtservice@jtexpress.de.
- **Tiesioginis pokalbis:** „Start Chat“ angliškuose kontaktų ir DUK puslapiuose, perskaityta 2026 m. lapkričio 3 d. (lapkričio 14 d. vokiškuose puslapiuose rodoma „Chat starten“).
- **Pristatymo nuotraukos ir asmens duomenys:** de-dpo@jtexpress.de (iš pristatymo įrodymo privatumo pranešimo).
- **Biuras:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Teisiniame pranešime nurodytas registruotas adresas Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Dėl internetinio užsakymo vis tiek pradėkite nuo parduotuvės: pristatymą per J&T užsakė ji. Dėl prekyvietės užsakymo naudokitės pagalba užsakymo puslapyje. Kai siunta nebejuda, Peek nuoroda „Get help from J&T Express Germany“ atidaro J&T kontaktų puslapį.

## J&T Express Germany siuntų sekimas per Peek

[Peek](/) iš karto atpažįsta J&T Express Germany pagal `JTDE` numerį („Detected carrier“), įvestą su tarpais ar be jų, didžiosiomis ar mažosiomis raidėmis, ir teiraujasi pačios J&T sekimo sistemos vien tik pagal numerį: be pašto kodo ar paskyros. Veikia ir www.jtexpress.de/tracking nuoroda su `?q=` bei numeriu; jei joje yra kitokio tipo numeris, Peek jį perskaito taip, tarsi būtumėte įklijavę vieną numerį. Jei turimas numeris nėra `JTDE`, vis tiek įklijuokite jį: Peek stebi daugiau nei 5 500 vežėjų. Pasirinkti J&T Express Germany per „Change“ kitam formatui nepadės: Peek pasako, kad jis „doesn’t issue numbers like this one“.

Peek rodo būseną, kiekvieną skenavimą su tiksliu laiku ir pristatymo laiką. J&T pateikia kiekvieną skenavimą kaip tikslų momentą, todėl Peek rodo jį jūsų įrenginio laiko juostoje; svetainėje peektracker.com bei iPhone ir Android programėlėse paskutinė eilutė po istorija ją įvardija („Times are in your time zone: …“). Skenavimai ateina J&T anglų kalba, net jei svetainėje jtexpress.de juos skaitote vokiškai. J&T nepateikia vietos, numatomos pristatymo dienos ar svorio, tad Peek nerodo žemėlapio. Labai ilgoje istorijoje išsaugomi 100 naujausių skenavimų. Nuoroda „Open the J&T Express Germany website“ siuntos puslapyje atidaro jūsų numerį J&T sekimo svetainėje.

Kol J&T nenuskanuoja siuntos, Peek tikrina toliau ir rodo „Waiting for J&T Express Germany“ (arba, jei J&T vis dar nežino numerio po dviejų dienų, prašymą jį patikrinti). Dėl J&T Express Germany siuntų Peek neužklausia jokių sekimo tarnybų: kiekvienas skenavimas gaunamas iš pačios J&T sekimo sistemos. Jei vėliau J&T sekimo sistema atsako be skenavimų siuntai, kuri jų jau turėjo, Peek išsaugo anksčiau rastus ir, jei tai tęsiasi, parodo „The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking.“

Kol laikote siuntą atidarytą arba jos pristatymo dieną su įjungtais pranešimais, Peek tikrina iki kas 10 minučių ir iki kas 2 minutes nuo 6 val. vietos laiku tą dieną, kai J&T pažymi siuntą pristatymui, kol atsako paties J&T sekimo sistema; kitu metu – kas valandą. Po dviejų dienų be naujo skenavimo (po 12 valandų, kol rodoma „Received by carrier“) tikrinama kas valandą, o po septynių dienų be naujienų ties „Label created“ – kas 6 valandas. Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Galite pasirinkti pranešimus „Every scan“, „Important steps“ arba „Delivery only“. Peek negali susisiekti su J&T ar parduotuve už jus, pakeisti adreso ar užsakyti naujo pristatymo.

## Klausimai apie J&T Express Germany sekimą

### Ar J&T Express Germany yra patikima bendrovė?

Taip. Frankfurte prie Maino registruota J&T Express Germany GmbH yra Vokietijos bendrovė, priklausanti J&T Express siuntų grupei, įkurtai Indonezijoje 2015 m. ir kotiruojamai Honkonge. Vokietijos pašto reguliuotojas Bundesnetzagentur įrašė šią GmbH į savo pašto paslaugų teikėjų registrą nuo 2026 m. rugsėjo 1 d. J&T visoje Vokietijoje ieško franšizės partnerių paskutinės mylios pristatymui ir surinkimui. Kiekvienas sakinys aukščiau esančioje būsenų lentelėje buvo nuskaitytas iš tikrų J&T Express Germany siuntų.

### Pas kurį kaimyną yra mano J&T siunta?

Tai parodo J&T sekimo svetainė: po pristatymo skenavimo spustelėkite `Zustelldetails anzeigen` (angliškai `Click to view delivery details`) ir įveskite pristatymo pašto kodą, kad pamatytumėte kaimyno vardą ir namo numerį. Peek rodo tik `Left with neighbor`, be vardo ar adreso.

### Ar J&T Express turi siuntų punktų Vokietijoje?

Vokiškoje J&T svetainėje jų nenurodyta, tačiau viena Peek žinoma J&T Express Germany eilutė nurodo, kad siunta pristatyta į atsiėmimo punktą su išsamia informacija J&T el. laiške. Pristatymo parinkčių puslapyje galite pasirinkti pristatymą asmeniškai jums, kaimynui, registratūroje arba saugioje vietoje jūsų adresu.

### Kodėl mano J&T sekimo numeris nerandamas?

Patikrinkite, ar jis prasideda raidėmis `JTDE` ir po jų eina 12 skaitmenų: kitų J&T tinklų numeriai, pavyzdžiui, `JTUK` Jungtinėje Karalystėje, nėra vokiški. Jei numeris teisingas, J&T galbūt dar neturi siuntos: jos sekimo sistema atsako `Keine Abfrageergebnisse` (`No tracking records yet`), o Peek rodo „Waiting for J&T Express Germany“. Jei po dviejų dienų J&T vis dar nežino numerio ir niekas kitas neatsakė, Peek paprašo patikrinti numerį, pasirinkti kitą vežėją arba ištrinti siuntą. Jei J&T neturi įrašų ir po kelių dienų, paklauskite parduotuvės.

### Kaip susisiekti su J&T Express Vokietijoje?

Skambinkite telefonu +49 6931090650 (pirmadieniais–penktadieniais, 8:00–20:00), naudokitės tiesioginiu pokalbiu svetainėje jtexpress.de arba rašykite el. paštu de-jtservice@jtexpress.de. Dėl internetinio užsakymo pirmiausia kreipkitės į parduotuvę, nes ji užsakė pristatymą.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – sekimo sistema, iki 10 numerių, kalbos, skenavimų perkrovimas, pranešimas be įrašų, kaimyno duomenys po pašto kodu, penki bandymai
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE numeriai ir kur juos rasti, pristatyta bet negauta, neteisingas adresas, tiesioginis pokalbis; nėra pristatymo terminų, bandymų skaičiaus ar pretenzijų taisyklių
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – nuoroda pranešimo el. laiške, pašto kodo patikra, būdai su parašu ir be jo, rizika pasirinktoje vietoje, mažiau pakartotinių ir klaidingų pristatymų, duomenys tik tam pristatymui
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefonas, darbo valandos, pokalbis, el. paštas, biuro adresas
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurtas prie Maino
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – pristatymo nuotraukos, šeši mėnesiai, skundai, duomenų apsaugos kontaktas
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franšizės partneriai visoje Vokietijoje paskutinės mylios pristatymui ir surinkimui
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – įkurta 2015 m. Indonezijoje, kotiravimas Honkonge
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – pavadinimai, JTDE forma, sekimo nuorodos, iš tikrų siuntų nuskaityti sakiniai ir jų etapai, pristatymo reisai, pristatymo būdai, praleidžiami duomenys, pagalbos puslapis
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – angliški sakiniai, tikslūs skenavimo laikai, nėra vietos, numatomos dienos ar svorio, praleidžiami vardai ir telefono numeriai, 100 naujausių skenavimų
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kitų J&T tinklų numerių formos, jokio perdavimo kitam vežėjui, jokios sekimo tarnybos neužklausiamos
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – pardavėjo rizika transportuojant
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – pažeidimo pranešimas pristatymo metu, paslėptas pažeidimas per septynias dienas, tekstinė forma, pakanka išsiųsti laiku
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – pašto paslaugų teikėjų registras: J&T Express Germany GmbH, įrašyta 2026 m. rugsėjo 1 d.
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – gavėjai gali kreiptis, internetinė forma, nemokama, specialios internetinių parduotuvių sąlygos, Verbraucherservice Post
:::
