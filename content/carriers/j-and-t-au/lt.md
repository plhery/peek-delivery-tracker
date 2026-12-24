---
title: J&T Express Australia sekimas: JTAU numeriai ir būsenos
description: Sek J&T Express Australia siuntą: kaip atrodo JTAU numeris, ką reiškia kiekviena būsena ir ką daryti, jei siunta vėluoja, dingo ar nepristatyta.
slug: jt-express-australia-siuntos-sekimas
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) yra Australijos J&T Express padalinys, priklausantis siuntų grupei, veikiančiai Pietryčių Azijoje ir Kinijoje. Ji pristato siuntas Australijoje e. prekybos platformoms, prekių ženklams ir parduotuvėms, įskaitant užsakymus iš užsienio po muitinės įforminimo. Jei parduotuvė išsiuntė tavo užsakymą su J&T, sekimo numeris prasideda `JTAU`: įklijuok jį viršuje esančiame laukelyje arba patikrink [pačios J&T sekimo puslapyje](https://www.jtexpress.au/tracking). Numerį turi užsakymą išsiuntusi parduotuvė – išsiuntimo el. laiške arba tavo užsakymo puslapyje.

## J&T Express Australia sekimo numeris: kaip jis atrodo

J&T jį vadina tracking number arba waybill number. Australišką J&T važtaraščio numerį sudaro `JTAU` ir 12 skaitmenų, iš viso 16 simbolių, ir Peek nežino jokio kito jo formato. Su išgalvotais skaitmenimis:

| Numeris (išgalvotas) | Kas tai yra |
| --- | --- |
| `JTAU482910573649` | `JTAU` ir 12 skaitmenų: J&T Express Australia siunta. Peek iš karto atpažįsta J&T Express Australia. |
| `JTAU48291057364` | Trūksta vieno skaitmens. Neatitinka J&T Express Australia formato ir Peek neatpažįsta jokio vežėjo: patikrink, ar nepraleidai skaitmens. Jei joks vežėjas neatsako, peektracker.com parodo "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` ir 12 skaitmenų: [J&T Express UK](carrier:j-and-t-uk), o ne Australijos tinklas. |
| `JTDE482910573649` | `JTDE` ir 12 skaitmenų: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` ir 12 skaitmenų: [J&T Express Middle East](carrier:j-and-t-middle-east) Saudo Arabijoje, JAE ir Kuveite. |
| `JT4829105736491` | `JT` ir 13 skaitmenų: J&T tinklai Pietryčių Azijoje ir Kinijoje ([J&T Express China](carrier:j-and-t-cn)). |

Kitų šalių J&T tinklai turi savo sekimo sistemas ir savo numerius: Australijos tinklui priklauso tik `JTAU`. Tarpai, brūkšneliai ir mažosios raidės Peek sistemoje nesvarbūs: `jtau 4829 1057 3649` skaitomas taip pat kaip pirmoji eilutė. Peek katalogas šį vežėją taip pat žino kaip J&T Express (AU), J&T Express AU, J&T Australia ir JT Express Australia.

**Kur jį rasti.** Parduotuvės išsiuntimo el. laiške, parduotuvės ar prekyvietės užsakymo puslapyje arba pranešime apie pristatymą. J&T gauna tavo vardą, adresą ir kontaktinius duomenis iš siuntėjo arba prekyvietės, kurioje užsakei, todėl jei nerandi numerio, klausk parduotuvės arba žiūrėk, [kaip rasti sekimo numerį](guide:find-tracking-number).

**Paieška.** J&T sekimo puslapis rodo `No tracking records yet`, kai numerio nežino. Jei Peek vis dar rodo "Waiting for J&T Express Australia", patikrink visus 16 simbolių pagal parduotuvės el. laišką, o tada klausk parduotuvės.

## J&T Express Australia sekimo būsenų paaiškinimas

J&T sekimo sistema prie kiekvieno nuskaitymo nurodo laiką ir vieną sakinį be sandėlio ar miesto. Peek prašo sakinių anglų kalba. Tai eilutės, kurias Peek kodas matė tikrose J&T Express Australia siuntose, ta tvarka, kuria siunta jas praeina:

| J&T būsena | Ką tai reiškia tau | Peek rodo |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Siunta iš užsienio praėjo muitinę ir J&T ją paėmė iš muitinės tarpininko. Pirmasis J&T nuskaitymas importuotai siuntai. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T paėmė siuntą ir ruošia ją pervežimui. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Pasiekė J&T centrą, paruošta kitam etapui. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Išvyko iš J&T centro į kitą stotelę. | "In transit" |
| `Your parcel is out for delivery.` | Jau pakeliui pas tave pristatyti. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kurjeris rado pastatą uždarytą, todėl J&T bandys dar kartą. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Pristatymas nepavyko, nes adresas atrodo neteisingas, ir J&T prašo jį patikslinti. | "Delivery attempted" |
| `Your parcel has been delivered.` | Pristatyta. | "Delivered" |

`The parcel has been picked up from customs clearance.` skamba kaip sulaikymas muitinėje, bet reiškia priešingai: muitinė baigta ir siunta jau pas J&T. Daugiau apie siuntas iš užsienio gide [muitinė](guide:customs).

Sakiniui, kurio nėra šioje lentelėje, taikomos taisyklės, kurias Peek naudoja kiekvienam vežėjui; sakinys, kurio Peek neatpažįsta, rodomas taip, kaip jį parašė J&T, ir laikomas "In transit", nebent siunta jau išvežta pristatyti arba dar toliau – tada ankstesnė būsena išlieka.

J&T sekimo puslapyje kai kurie sakiniai baigiasi J&T klientų aptarnavimo numeriu arba raginimu paskambinti. Peek tai praleidžia. Jis taip pat pašalina viską laužtiniuose skliaustuose, telefono numerius bei kurjerių, vairuotojų ir siuntėjų vardus. Siuntą pridėjęs asmuo mato, kas pasirašė, gavo ar atsiėmė siuntą; bendrinama nuoroda rodo pristatymą kaip "Delivered", be vardo. Kadangi nuskaitymuose nenurodoma vieta, nei J&T sekimo sistema, nei Peek negali pasakyti, kurioje valstijoje ar sandėlyje yra siunta.

## J&T Express Australia pristatymas ir pristatymo įrodymas

J&T visoje Australijoje samdo pristatymo partnerius – įmones, vykdančias paskutinės mylios pristatymą ir surinkimą. Tikrose siuntose, kuriomis remiasi Peek kodas, J&T kurjeris išveža siuntą pristatyti ir tada ją pristato arba praneša, kodėl pristatymas nepavyko. Peek kodas nerodo perdavimo kitam vežėjui: J&T sekimo sistema seka siuntą iki pat tavo durų.

**Siuntos iš užsienio linijų.** Linijos, gabenančios siuntas iš užsienio, Australijoje gali jas perduoti J&T. Kinijos logistikos bendrovė [Yanwen](carrier:yanwen) atvykimo uoste perduoda siuntas partijomis, o pačios Yanwen sekimas tada rodo J&T sakinius, kai kuriuos su J&T klientų aptarnavimo numeriu pabaigoje. Jei tavo užsakymas gavo Yanwen numerį, sek jį toliau: Peek rodo J&T nuskaitymus jo istorijoje be to telefono numerio, o J&T paėmimą žymi kaip "In transit", nes Yanwen siuntą turėjo jau gerokai anksčiau.

**Išvežta pristatyti.** `Your parcel is out for delivery.` reiškia, kad siunta yra pristatymo maršrute. J&T sekimo sistema nenurodo pristatymo lango ar numatomos dienos, todėl Peek jų taip pat negali parodyti.

**Pastatas uždarytas.** `The building was closed when we arrived. We'll try again.` reiškia, kad J&T atveš siuntą kitą kartą. Ten, kur Peek kodas tai matė tikroje siuntoje, ši žymė atsirado iš karto po išvežimo pristatyti, o siunta vėliau vėl išvyko iš tranzito centro. Jei pastatas dieną dažnai būna uždarytas, paklausk parduotuvės, ar gali naudoti kitą pristatymo adresą.

**Adreso problema.** Po pranešimo `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` patikrink adresą užsakyme. Jei ko nors trūksta, pavyzdžiui, buto numerio ar pašto kodo, nedelsiant pranešk parduotuvei: ji užsakė pristatymą tavo nurodytu adresu. Žiūrėk [kaip pakeisti pristatymo adresą](guide:change-delivery-address) ir [nepavykę pristatymai](guide:missed-delivery).

**Bandymai, saugios vietos ir atsiėmimo punktai.** J&T savo svetainėje nenurodo, kiek kartų bando pristatyti, ar palieka siuntas saugioje vietoje ir kiek laiko laiko nepristatytą siuntą. Tarp Peek kodui žinomų J&T Express Australia eilučių nė viena nenukreipia siuntos į atsiėmimo punktą ar paštomatą. Paklausk parduotuvės arba patikrink pristatymo žinutes.

**Pristatymo įrodymas.** J&T privatumo pranešimas aprašo, kas vyksta prie tavo durų:

- Vairuotojas kiekvieną pristatymą arba bandymą pristatyti užfiksuoja J&T programėlėje. Įraše gali būti siuntos nuotraukos palikimo vietoje, data ir laikas, vairuotojo įrenginio vieta, parašas (kai reikia) ir pristatymo pastabos.
- J&T nurodo vairuotojams fotografuoti siuntą ten, kur ją palieka, kiek įmanoma vengiant kadre žmonių, automobilių numerių ir namų vidaus.
- Pristatymo įrodymą gauni kaip nuorodą SMS žinute ar kitu elektroniniu pranešimu. Nuorodą gali atidaryti bet kas, kas ją turi, ir joje nėra vairuotojo vardo.
- Jei nenori, kad būtų daroma nuotrauka, J&T nurodo pateikti pristatymo instrukcijas per privatumo kontaktą dataprotection@jtexpress.au.

## J&T siunta nejuda, dingo arba pažymėta kaip pristatyta, bet negauta

Parduotuvė pasirinko J&T, todėl internetinio užsakymo atveju pirmiausia kreipkis į parduotuvę.

**Nėra naujų nuskaitymų.** Siuntai, kurios būsena "Received by carrier" arba "In transit" keturias dienas neturi naujos eilutės, Peek parodo žymą su paskutinės eilutės diena ("No tracking update since Mon 12 Oct") ir nuorodą "Get help from J&T Express Australia". Jei po to niekas nejuda, su sekimo numeriu kreipkis į parduotuvę arba J&T klientų aptarnavimą (žemiau). Daugiau apie [nesiatnaujinantį sekimą](guide:tracking-not-updating).

**Sekimo dar nėra.** Numeris, kurio J&T sekimo sistema dar nežino, rodomas kaip "Waiting for J&T Express Australia". Parduotuvės dažnai sukuria numerį prieš perduodamos siuntą. Jei po dviejų dienų J&T vis dar nežino numerio ir niekas kitas už jį neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Peek paskyroje numeris paskui vėl tikrinamas tik praėjus 3 ir 7 dienoms nuo pridėjimo, o po 14 dienų nebetikrinamas, nebent siunta atnaujinama rankiniu būdu arba atidaroma jos nuoroda. Patikrink numerį su parduotuve ir paklausk, ar siunta tikrai išsiųsta.

**Pristatyta, bet jos nėra.** Atidaryk pristatymo įrodymo nuorodą J&T SMS žinutėje ir patikrink nuotraukoje matomą vietą, tada aplink duris, pas namiškius ir kaimynus. Vis tiek nerandi? Pranešk parduotuvei ir J&T su sekimo numeriu: J&T privatumo pranešime teigiama, kad šie įrašai naudojami dingusioms, pažeistoms ir ne tuo adresu pristatytoms siuntoms tirti. Paprašyk parduotuvės pinigų grąžinimo arba naujos siuntos. Taip pat žiūrėk [pristatyta, bet negauta](guide:delivered-not-received).

**Dingusi arba pažeista.** J&T svetainėje nenustatyta gavėjų pretenzijų teikimo tvarka. Pristatymo įrodymą gauna ir parduotuvė arba prekyvietė, todėl su sekimo numeriu paprašyk iš jos pinigų grąžinimo arba pakeitimo. Žiūrėk [dingusios siuntos](guide:lost-parcel) ir [pažeistos siuntos](guide:damaged-parcel).

## J&T Express Australia klientų aptarnavimas ir kontaktai

Kaip nurodyta [J&T kontaktų puslapyje](https://www.jtexpress.au/contact):

- **Telefonas:** 13 18 18, darbo valandos nuo 08:00 iki 20:00. Puslapyje dienos nenurodytos.
- **El. paštas:** service@jtexpress.au.

Kitas adresas puslapyje skirtas įmonėms (business@jtexpress.au). J&T privatumo pranešime nurodoma, kad jos skambučių centras ir klientų aptarnavimo teikėjai yra Malaizijoje ir Filipinuose.

Dėl internetinio užsakymo pranešk ir parduotuvei: ji užsakė pristatymą per J&T. Užsakymui iš prekyvietės naudok pagalbą užsakymo puslapyje. Sustojusiai siuntai Peek nuoroda "Get help from J&T Express Australia" atidaro J&T kontaktų puslapį.

Po pristatymo J&T gali atsiųsti SMS su pristatymo įrodymo nuoroda, todėl žinutė apie J&T siuntą nebūtinai yra suklastota. Jei joje prašoma sumokėti ar pateikti savo duomenis, prieš ką nors spausdamas patikrink ją pagal [sukčių pristatymo SMS](guide:delivery-scam-texts).

## J&T Express Australia siuntų sekimas su Peek

[Peek](/) iš karto atpažįsta J&T Express Australia pagal `JTAU` numerį ("Detected carrier"), įvestą su tarpais ar be jų, didžiosiomis ar mažosiomis raidėmis, ir tikrina pačios J&T sekimo sistemą vien pagal numerį: be pašto kodo ar paskyros. Veikia ir www.jtexpress.au/tracking nuoroda su `?q=` ir numeriu; jei joje kitokio tipo numeris, Peek perskaito jį taip, lyg būtum įklijavęs tik numerį. Jei turimas numeris nėra `JTAU`, vis tiek jį įklijuok: Peek seka daugiau nei 5 500 vežėjų. 13 skaitmenų `JT` numeris tinka J&T tinklams Pietryčių Azijoje ir Kinijoje: Peek klausia J&T Express China ir sekimo paslaugų ("Checking tracking services…"). Pasirinkti J&T Express Australia per "Change" kitam formatui nepadeda: Peek praneša, kad "doesn’t issue numbers like this one".

Peek rodo būseną, kiekvieną nuskaitymą tiksliu laiku ir pristatymo laiką. J&T kiekvieną nuskaitymą pateikia kaip tikslų momentą, todėl Peek rodo jį tavo įrenginio laiko juostoje; peektracker.com svetainėje bei iPhone ir Android programėlėse istorija baigiasi tekstu "Times are in your time zone:" ir jos pavadinimu. Nuskaitymai pateikiami J&T anglų kalba. J&T nenurodo vietos, numatomos pristatymo dienos ar svorio, todėl Peek nerodo žemėlapio. Peek nerodo ir J&T pristatymo įrodymo: norėdamas pamatyti nuotrauką, atidaryk nuorodą J&T SMS žinutėje. J&T sekimo sistema gali rodyti ir biuro kontaktinius duomenis; Peek juos praleidžia. Esant labai ilgai istorijai, išsaugoma 100 naujausių nuskaitymų. "Open the J&T Express Australia website" siuntos puslapyje atidaro tavo numerį J&T sekimo puslapyje.

Kol J&T nenuskaito siuntos, Peek toliau tikrina ir rodo "Waiting for J&T Express Australia" (arba prašymą patikrinti numerį, jei po dviejų dienų J&T jo vis dar nežino). Kai J&T sekimo sistema nepasiekiama arba nežino numerio, Peek klausia sekimo paslaugų ir rodo jų istoriją jų pačių žodžiais.

Kol siunta atidaryta arba pristatymo dieną įjungus pranešimus, Peek tikrina iki kas 10 minučių ir kas 2 minutes nuo 6:00 vietos laiku tą dieną, kai J&T ją nuskaito kaip išvežtą pristatyti, kol J&T atsako (vien per sekimo paslaugas: kas valandą, kas 3 valandas po ramios dienos, iki kas 15 minučių tą dieną); kitu metu kas valandą. Pristatymo dieną po kelių valandų be naujienų Peek tikrina rečiau. Po dviejų ramių dienų (po 12 valandų būsenoje "Received by carrier") kas valandą, o kas 6 valandas po septynių dienų būsenoje "Label created". Kai siuntos pranešimai išjungti ir per pastarąją valandą niekas neatidarė Peek ar siuntos nuorodos, Peek ją tikrina kas 6 valandas, net kai siunta išvežta pristatyti. Įspėjimai: "Every scan", "Important steps" arba "Delivery only". Peek negali susisiekti su J&T ar parduotuve, pakeisti adreso ar perplanuoti pristatymo.

## Klausimai apie J&T Express Australia sekimą

### Ar J&T Express Australia yra patikima?

Taip. Australian Business Register įrašęs J&T EXPRESS AUSTRALIA PTY LTD kaip Australijos privačią bendrovę su ABN (18 698 743 609), aktyviu nuo 2026 m. birželio 4 d., ir pagrindine veiklos vieta Naujajame Pietų Velse; jos privatumo pranešime nurodytas registruotas biuras Villawood NSW. Ji priklauso Honkonge listinguojamai (01519.HK) siuntų grupei J&T Express, pradėjusiai veiklą Indonezijoje 2015 m. Jos sekimo numeriai prasideda `JTAU`, ir kiekvienas sakinys aukščiau esančioje būsenų lentelėje buvo nuskaitytas iš tikrų J&T Express Australia siuntų.

### Ką J&T sekime reiškia "picked up from customs clearance"?

Muitinė baigta. Siunta atvyko iš užsienio, praėjo muitinę ir J&T ją paėmė iš muitinės tarpininko, kad pristatytų. Tai pirmasis J&T nuskaitymas importuotai siuntai, ir Peek jį rodo kaip "Received by carrier", o ne kaip sulaikymą muitinėje.

### Kodėl nerandamas mano J&T sekimo numeris?

Patikrink, ar jis prasideda `JTAU` ir po to turi 12 skaitmenų: kitų J&T tinklų numeriai, pavyzdžiui, `JTUK` JK, nėra australiški. Jei numeris teisingas, J&T galbūt dar neturi siuntos: jos sekimo sistema rodo `No tracking records yet`, o Peek – "Waiting for J&T Express Australia". Jei po dviejų dienų J&T vis dar nežino numerio ir niekas kitas už jį neatsakė, Peek apie tai praneša ir priduria, kad siunta iš užsienio gali pasirodyti tik po kelių dienų. Jei J&T įrašų neturi ir tada, klausk parduotuvės.

### Kaip susisiekti su J&T Express Australia?

Skambink 13 18 18 (darbo valandos 08:00–20:00) arba rašyk el. paštu service@jtexpress.au, kaip nurodyta kontaktų puslapyje. Dėl internetinio užsakymo pranešk ir parduotuvei: ji užsakė pristatymą.

### Ar J&T Express Australia fotografuoja siuntą pristatydama?

Taip. Jos privatumo pranešime nurodoma, kad vairuotojai nufotografuoja siuntą ir vietą, kur ją paliko, o pristatymo įrodymą gauni kaip nuorodą SMS žinute ar kitu elektroniniu pranešimu.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – sekimas, tracking arba waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefonas 13 18 18, darbo valandos, aptarnavimo ir verslo el. paštai; e. prekybos platformos, prekių ženklai ir parduotuvės
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – pristatymo partneriai visoje Australijoje paskutinės mylios pristatymui ir surinkimui
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – J&T Express grupė, 01519.HK, įkurta Indonezijoje 2015 m., Pietryčių Azija ir Kinija
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – įmonės pavadinimas ir registruotas biuras; gavėjo duomenys iš siuntėjų ir prekyviečių; pristatymo įrodymas, nuotraukos ir SMS nuoroda; instrukcijos be nuotraukos ir privatumo kontaktas; tyrimai; pristatymo įrodymas siuntėjams; palaikymo teikėjai Malaizijoje ir Filipinuose
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – pavadinimai, JTAU formatas, sekimo nuorodos, iš tikrų siuntų nuskaityti sakiniai ir jų etapai, paėmimas iš muitinės, nepavykę pristatymai, angliški sakiniai, tikslūs nuskaitymo laikai, be vietos, numatomos dienos, svorio ar pristatymo įrodymo, praleidžiamos klientų aptarnavimo eilutės, tekstas laužtiniuose skliaustuose, vardai po vaidmens ir telefono numeriai, išsaugomas pasirašęs asmuo, biuro kontaktai, 100 naujausių nuskaitymų, pagalbos puslapis
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – kitų J&T tinklų formatai, jokio perdavimo kitam vežėjui, sekimo paslaugos kaip atsarginis variantas, Yanwen siuntų perdavimas partijomis J&T ir jos sekime rodomi J&T nuskaitymai
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktyvus ABN nuo 2026 m. birželio 4 d., Australijos privati bendrovė, pagrindinė veiklos vieta NSW
:::
