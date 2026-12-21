---
title: J&T Express Germany jälgimine: JTDE numbrid ja staatused
description: Jälgi J&T Expressi pakki Saksamaal: milline näeb välja JTDE number, mida iga jälgimisrida tähendab ja mida teha paki hilinemisel või kadumisel.
slug: jt-express-germany-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt am Main) on J&T Expressi pakigrupi Saksamaa võrgustik, mis toimetab pakke kohale Saksamaal. Kui pood saatis sinu tellimuse J&T-ga, algab jälgimisnumber tähtedega `JTDE`: kleebi see ülalolevasse kasti või otsi seda [J&T enda jälgimislehelt aadressil jtexpress.de](https://www.jtexpress.de/tracking). Number on tellimuse saatnud poel saatmiskirjas või sinu tellimuse lehel.

## J&T Express Germany jälgimisnumber: milline see välja näeb

J&T KKK ütleb, et selle jälgimisnumbrid algavad tähtedega JTDE. Peek tunneb neile ainult ühte kuju: `JTDE`, millele järgneb 12 numbrit, kokku 16 märki. Väljamõeldud numbritega:

| Number (väljamõeldud) | Mis see on |
| --- | --- |
| `JTDE000000000005` | `JTDE` ja 12 numbrit: J&T Express Germany pakk. Peek tunneb J&T Express Germany kohe ära. |
| `JTDE00000000000` | Üks number liiga lühike: ei vasta J&T Express Germany kujule ja Peek ei tunne ühtki vedajat. Kontrolli, kas mõni number jäi puudu. |

Kui pärast `JTDE` on üks number liiga vähe või liiga palju ja ükski vedaja sellele ei vasta, annab paki leht aadressil peektracker.com sellest teada („This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped.“ või „… but has one character too many, so it may be mistyped.“) ja palub võrrelda seda saatmissõnumiga.

**Kust seda leida.** J&T ütleb, et numbri annab saatja ning see on poe tellimuse lehel, tellimuse kinnituskirjas, saatmise e-kirjas või tekstisõnumis, tarnet ette teatavates või kinnitavates e-kirjades ja paki sildil. Kui sa seda ei leia, suunab J&T sind saatja või müügiplatvormi klienditoe poole. Vaata ka [kuidas leida jälgimisnumber](guide:find-tracking-number).

J&T jälgimine võtab ühe otsinguga vastu kuni 10 numbrit, eraldatuna tühikute või komadega.

**Sarnased numbrid.** J&T teiste riikide võrgustikel on oma jälgimislehed ja numbrid: `JTUK` ja 12 numbrit kuulub [J&T Express UK](carrier:j-and-t-uk) võrgustikule, `JTAU` ja 12 numbrit [J&T Express Australia](carrier:j-and-t-au) võrgustikule, `JTE` ja 12 numbrit [J&T Express Middle East](carrier:j-and-t-middle-east) võrgustikule ning `JT` koos 13 numbriga on J&T kasutuses Kagu-Aasias ja Hiinas ([J&T Express China](carrier:j-and-t-cn)). Ainult `JTDE` kuulub Saksamaa võrgustikule. Kui J&T jälgimine vastab `Keine Abfrageergebnisse` (inglise keeles `No tracking records yet`) või Peek näitab jätkuvalt „Waiting for J&T Express Germany“, võrdle numbrit poe e-kirjaga või küsi poelt.

## J&T Express Germany jälgimisstaatuste selgitus

J&T jälgimine annab iga skänni kellaaja ja ühe lausena ilma kohanimeta. Leht avaneb saksa keeles; kui lülitad keelemenüüs inglise või hiina keelele, laadib see skännid uuesti selles keeles. Peek küsib lauseid inglise keeles, seega näitab Peek neid järgmises järjekorras, nagu pakk neid kohtab:

| J&T staatus | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T on paki saatjalt peale võtnud. | „Received by carrier“ |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Pakk jõudis J&T sorteerimiskeskusesse. | „In transit“ |
| `The shipment is dispatched from the transit center to the next destination` | Lahkus keskusest järgmise peatuse poole. | „In transit“ |
| `Your package has been loaded and is on its way to you` | On kulleriautos teel sinu poole. | „Out for delivery“ |
| `Delivery failed because the address could not be found` | Kuller ei leidnud sinu aadressi. | „Delivery attempted“ |
| `Delivery failed, customer refused to accept` | Saaja keeldus pakki vastu võtmast. | „Delivery attempted“ |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Kuller jättis paki väljastuspunkti: J&T saadab kättesaamise andmed e-postiga. | „Ready for pickup“ |
| `Your package has been successfully delivered.` | Kohale toimetatud. J&T lisab kättetoimetamise viisi (vaata allpool). | „Delivered“ |
| `Returns have begun` | Pärast ebaõnnestunud tarnet on pakk teel tagasi saatjale. | „Returned to sender“ |
| `The shipment has been returned` | Tagastamine on lõppenud. | „Returned to sender“ |

Lause, mida selles tabelis pole, järgib reegleid, mida Peek kasutab iga vedaja puhul; tundmatu lause kuvatakse nii, nagu J&T selle kirjutas, ja loetakse staatuseks „In transit“, välja arvatud juhul, kui pakk on juba kulleriga teel või sellest edasi — siis jääb senine staatus alles.

Pealelaadimise rida võib ilmuda mitu korda: J&T kirjutab selle korra iga jaotusringi kohta. Kättetoimetamise rida jätkub tarneviisiga 【】-sulgudes ja lõpeb klienditeeninduse reaga. Peek jätab klienditeeninduse rea välja ja säilitab tarneviisi ilma sulgudeta ainult siis, kui see on üks neist kuuest:

- `Left with neighbor`: naabri kätte;
- `Front Door Porch`: välisukse ette;
- `Front Desk Reception`: vastuvõtulauda;
- `Garden Yard`: aeda või hoovi;
- `Mailbox`: postkasti;
- `Garage`: garaaži.

Nii kuvatakse naabri kätte jäetud pakki Peekis kujul `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Millise naabri käes?** J&T jälgimislehel on selle skänni juures link `Zustelldetails anzeigen` (`Click to view delivery details` ingliskeelsel lehel). Klõpsa sellel ja sisesta tarneaadressi sihtnumber, et näha naabri nime ja majanumbrit; pärast viit valet sihtnumbrit tuleb enne uut proovimist oodata. Peek küsib andmeid ainult jälgimisnumbriga ja näitab vaid seda, et pakk jäeti naabri kätte: ei nime ega aadressi. Samuti jätab see välja kõik nimed ja telefoninumbrid, mida J&T rida võib sisaldada.

## J&T Express Germany tarne: naabrid, turvalised kohad ja fotod

Peeki koodis hoitavates ajalugudes laadib J&T kuller paki jaotusringile ning seejärel toimetab selle kohale, jätab väljastuspunkti või märgib põhjuse, miks tarne ebaõnnestus. Peeki kood ei näita üleandmist teisele vedajale: J&T jälgimine saadab pakki kuni kohaletoimetamiseni. Sinu ukse taha tulev juht võib töötada mõne J&T frantsiisipartneri heaks: J&T koduleht ütleb, et otsib partnereid üle kogu Saksamaa, kelle tiimid pakke kohale toimetavad.

**Kulleriga teel.** `Your package has been loaded and is on its way to you` tähendab, et pakk on jaotusringil. Nendes ajalugudes ilmub see samal hommikul tunde enne tarnet. J&T jälgimine ei anna kellaajavahemikku ega eeldatavat päeva, nii et Peek ei saa neid samuti näidata.

**Tarne-eelistused.** Sinu paki tarneteate e-kirjas on link J&T [tarne-eelistuste lehele](https://www.jtexpress.de/delivery-preference). Kinnita oma sihtnumber ja vali üks J&T pakutavatest viisidest: allkirjaga sulle, naabrile (märgid tema nime ja kas ta elab kõrval või samal korrusel) või vastuvõtulauas, või ilma allkirjata välisukse ette, aeda, postkasti või garaaži. J&T ütleb, et juht järgib sinu valikut, mis vähendab korduvaid ja valesid tarneid, ning et sisestatud andmeid kasutatakse ainult selle tarne jaoks. Kui valid koha ilma allkirjata, hoiatab leht, et kadumisrisk jääb sulle alates hetkest, mil pakk sinna jäetakse. Kui paki staatus enam valikut ei luba, annab leht sellest teada.

**Tarnefoto.** J&T kättetoimetamistõendi privaatsusteate järgi pildistab juht pakki sulle üle andes või kokkulepitud kohta jättes, kaadreerides ainult paki ja vajaliku osa kohast; juhuslikult pildile jäänud inimesed hägustatakse automaatselt. J&T kustutab foto reeglina kuus kuud pärast tarnet, võib seda hoida sel ajal esitatud kaebuse lahendamiseni ja võib seda kaebuse lahendamiseks näidata saatjale.

**Keeldutud või aadressi ei leitud.** Pärast rida `Delivery failed, customer refused to accept` laadis kuller Peeki koodis olevates ajalugudes paki järgmisel hommikul uuele ringile. Pärast rida `Delivery failed because the address could not be found` kontrolli tellimuse aadressi. Kui midagi puudub, näiteks korteri number või nimi uksekellal, anna poele kohe teada: pood tellis veo sinu antud aadressile. Ka J&T KKK soovitab kohe ühendust võtta saatja või müügiplatvormiga: kui pakk on teel, sõltub aadressi muutmise võimalus paki asukohast ja saatja reeglitest. Ebaõnnestunud tarnele võib järgneda `Returns have begun`. Vaata [kuidas muuta tarneaadressi](guide:change-delivery-address) ja [ebaõnnestunud tarned](guide:missed-delivery).

**Tarnekatsed ja kättesaamine.** J&T veebileht ei nimeta tarnekatsete arvu, hoiuaega ega tarnekellaaegu ega loetle pakipunkte, pakiautomaate või terminale, kust pakki ise kätte saada. Üks Peeki koodile teadaolev J&T Express Germany rida ütleb siiski, et pakk toimetati väljastuspunkti ja üksikasjad on J&T e-kirjas. Küsi poelt või vaata oma tarnesõnumeid.

## J&T Expressi pakk hilineb, on kadunud või tagastatud

J&T valis pood, nii et veebitellimuse puhul on pood sinu esimene kontakt. Saksamaa seaduse järgi kannab tarbijana ettevõttelt ostes veo ajal kadumise või kahjustumise riski müüja, välja arvatud juhul, kui palkasid vedaja ise ja müüja polnud seda vedajat sulle varem nimetanud.

**Ei liigu.** J&T ei avalda saajatele tarneaegu. Pakk staatusega „Received by carrier“ või „In transit“, millele pole nelja päeva jooksul lisandunud uut rida, saab Peekis märke viimase rea päevaga („No tracking update since Mon 12 Oct“) ja lingi „Get help from J&T Express Germany“. Kui ka pärast seda midagi ei liigu, küsi poelt või helista oma numbriga J&T infoliinile. Rohkem juhendis [kui jälgimine ei uuene](guide:tracking-not-updating).

**Jälgimist pole veel.** Number, mida J&T jälgimine veel ei tunne, kuvatakse olekuga „Waiting for J&T Express Germany“. Poed loovad numbri sageli enne paki üleandmist. Kui J&T ei tunne numbrit ka kahe päeva pärast ja miski muu pole sellele vastanud, annab Peek sellest teada ja lisab, et välismaalt saadetud pakk võib ilmuda alles mõne päeva pärast. Peeki kontol kontrollitakse numbrit seejärel uuesti ainult 3 ja 7 päeva pärast lisamist ning pärast 14 päeva enam mitte, kui just pakki ei värskendata või selle linki ei avata. Kontrolli numbrit poest ja küsi, kas pakk on tõesti teele pandud.

**Kohale toimetatud, kuid kätte saamata.** Loe Peekis kättetoimetamise rida: kui see nimetab kohta, näiteks `Mailbox` või `Garage`, vaata sinna; kui seal on `Left with neighbor`, küsi naabritelt või otsi naaber üles J&T jälgimislehelt (vaata ülal). J&T KKK palub samuti kontrollida, kas paki võttis vastu pereliige, naaber või maja personal. Ikka kadunud? Teata sellest J&T infoliinile ja küsi poelt raha tagasi või uut pakki koos jälgimisnumbriga. Vaata ka [kohale toimetatud, kuid kätte saamata](guide:delivered-not-received).

**Kadunud, kahjustatud või tagastatud.** Küsi poelt oma jälgimisnumbriga raha tagasi või asendust. J&T KKK ei paku saajatele kahjunõude vormi, tähtaega ega hüvitist; tähtajad määrab Saksamaa seadus. Äriseadustiku (HGB) § 438 alusel tuleb nähtavast kahjust teatada hiljemalt kohaletoimetamisel (piisab juhile ütlemisest) ja varjatud kahjust seitsme päeva jooksul pärast tarnet tekstivormis, näiteks e-kirjaga J&T-le; tähtaja täitmiseks piisab õigeaegsest saatmisest. Kui sa ei jõua kadunud või kahjustatud paki asjus J&T-ga kokkuleppele, võid pöörduda Bundesnetzagenturi postivaidluste lepitusorgani (Schlichtungsstelle Post) poole, mis on tasuta, kuulab nii saajaid kui ka saatjaid ja palub avalduse esitada veebivormi kaudu. Suurte veebipoodide pakid liiguvad aga tavaliselt eritingimustel, mis välistavad lepituse; sel juhul saad ikkagi pöörduda Bundesnetzagenturi postiteenuste tarbijateenistuse (Verbraucherservice Post) poole. Vaata [kadunud pakid](guide:lost-parcel), [kahjustatud pakid](guide:damaged-parcel) ja [saatjale tagastatud](guide:returned-to-sender).

## J&T Express Germany klienditeenindus ja kontakt

J&T Express Germany kanalid, nagu need loeti [selle kontaktlehelt](https://www.jtexpress.de/get-help) 14. novembril 2026:

- **Telefon:** +49 6931090650 (Saksamaalt 069 31090650), esmaspäevast reedeni 8.00–20.00, riigipühadel suletud.
- **E-post:** de-jtservice@jtexpress.de.
- **Reaalajas vestlus:** „Start Chat“ ingliskeelsetel kontakti- ja KKK-lehtedel 3. novembri 2026 seisuga (14. novembril on saksakeelsetel lehtedel „Chat starten“).
- **Tarnefotod ja isikuandmed:** de-dpo@jtexpress.de (kättetoimetamistõendi privaatsusteatest).
- **Kontor:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Õigusteade annab registreeritud aadressiks Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Veebitellimuse korral alusta siiski poest: see tellis veo J&T-lt. Müügiplatvormi tellimuse puhul kasuta abi tellimuse lehel. Seisma jäänud paki juures avab Peeki link „Get help from J&T Express Germany“ J&T kontaktlehe.

## J&T Express Germany pakkide jälgimine Peekiga

[Peek](/) tunneb J&T Express Germany kohe `JTDE`-numbrist ära („Detected carrier“), olgu see sisestatud tühikutega või ilma, suurte või väikeste tähtedega, ning küsib J&T enda jälgimisest ainult numbriga: sihtnumbrit ega kontot pole vaja. Töötab ka www.jtexpress.de/tracking link koos `?q=` ja numbriga; kui lingis on teistsugune number, loeb Peek selle nii, nagu oleksid kleepinud ainult numbri. Kui sinu number ei ole `JTDE`, kleebi see siiski: Peek jälgib üle 5500 vedaja. J&T Express Germany valimine nupuga „Change“ teise kuju jaoks ei aita: Peek ütleb, et see „doesn’t issue numbers like this one“.

Peek näitab staatust, iga skänni täpset aega ja kättetoimetamise aega. J&T annab iga skänni täpse ajahetkena, nii et Peek näitab seda sinu seadme ajavööndis; aadressil peektracker.com ning iPhone'i ja Androidi äppides nimetab seda ajaloo viimane rida („Times are in your time zone: …“). Skännid tulevad J&T inglise keeles isegi siis, kui loed neid aadressil jtexpress.de saksa keeles. J&T ei anna kohta, eeldatavat tarnepäeva ega kaalu, mistõttu Peek ei näita kaarti. Väga pika ajaloo puhul hoiab see alles 100 uusimat skänni. Paki lehel olev „Open the J&T Express Germany website“ avab sinu numbri J&T jälgimislehel.

Kuni J&T pakki ei skänni, küsib Peek edasi ja näitab „Waiting for J&T Express Germany“ (või kui J&T ei tunne numbrit ka kahe päeva pärast, palvet seda kontrollida). J&T Express Germany pakkide kohta ei küsi Peek jälgimisteenustelt midagi: iga skänn tuleb J&T enda jälgimisest. Kui J&T jälgimine vastab hiljem ilma skännita paki puhul, millel juba on skänne, hoiab Peek leitud skännid alles ja kui see kestab, näitab „The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking.“

Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel ja kuni iga 2 minuti järel alates kella 6-st kohaliku aja järgi päeval, mil J&T skännib paki jaotusele, kuni J&T enda jälgimine vastab; muul ajal kord tunnis. Pärast kaht päeva ilma uue skännita (12 tunni pärast, kui olek on „Received by carrier“) kontrollib see iga tund ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See võib teavitada sind valikutega „Every scan“, „Important steps“ või „Delivery only“. Peek ei saa sinu eest J&T ega poega ühendust võtta, aadressi muuta ega uut tarnet broneerida.

## Küsimused J&T Express Germany jälgimise kohta

### Kas J&T Express Germany on usaldusväärne?

Jah. Frankfurt am Mainis registreeritud J&T Express Germany GmbH on 2015. aastal Indoneesias asutatud ja Hongkongis noteeritud pakigrupi J&T Express Saksamaa ettevõte. Saksamaa postiregulaator Bundesnetzagentur on lisanud GmbH oma postiteenuse pakkujate registrisse alates 1. septembrist 2026. J&T otsib üle kogu Saksamaa frantsiisipartnereid viimase miili tarnete ja korjete tegemiseks. Iga ülaltoodud staatuste tabeli lause on loetud päris J&T Express Germany pakkidelt.

### Millise naabri käes on minu J&T pakk?

J&T jälgimisleht annab vastuse: klõpsa kättetoimetamise skänni all `Zustelldetails anzeigen` (inglise keeles `Click to view delivery details`) ja sisesta tarne sihtnumber, et näha naabri nime ja majanumbrit. Peek näitab ainult `Left with neighbor`, ilma nime ja aadressita.

### Kas J&T Expressil on Saksamaal pakipunkte?

J&T Saksamaa veebileht ei nimeta ühtki, kuid üks Peekile teadaolev J&T Express Germany rida ütleb, et pakk toimetati väljastuspunkti ning üksikasjad tulevad J&T e-kirjaga. Tarne-eelistuste lehel saad küsida kättetoimetamist endale, naabrile, vastuvõtulauda või turvalisse kohta sinu aadressil.

### Miks minu J&T jälgimisnumbrit ei leita?

Kontrolli, et see algaks tähtedega `JTDE` ja selle järel oleks 12 numbrit: J&T teiste võrgustike numbrid, nagu `JTUK` Ühendkuningriigis, ei ole Saksa omad. Kui number on õige, ei pruugi pakk veel J&T käes olla: selle jälgimine vastab `Keine Abfrageergebnisse` (`No tracking records yet`) ja Peek näitab „Waiting for J&T Express Germany“. Kui J&T ei tunne numbrit ka kahe päeva pärast ja miski muu pole vastanud, palub Peek seda kontrollida, valida teine vedaja või pakk kustutada. Kui J&T-l pole kirjet ka mitme päeva pärast, küsi poelt.

### Kuidas ma saan J&T Expressiga Saksamaal ühendust võtta?

Helista numbril +49 6931090650 (esmaspäevast reedeni 8.00–20.00), kasuta reaalajas vestlust lehel jtexpress.de või kirjuta aadressile de-jtservice@jtexpress.de. Veebitellimuse puhul küsi esmalt poelt, sest see tellis veo.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – jälgimine, kuni 10 numbrit, keeled, skännide uuesti laadimine, kirjeteta teade, naabri andmed sihtnumbri taga, viis katset
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – JTDE numbrid ja kust neid leida, kohale toimetatud kuid saamata, vale aadress, reaalajas vestlus; puuduvad tarneajad, katsete arv ja nõudereeglid
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – link teavituskirjas, sihtnumbri kontroll, allkirjaga ja allkirjata viisid, risk valitud kohas, vähem korduvaid ja valesid tarneid, andmed ainult selleks tarneks
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefon, lahtiolekuajad, vestlus, e-post, kontori aadress
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt am Main
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – tarnefotod, kuus kuud, kaebused, andmekaitsekontakt
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – frantsiisipartnerid üle Saksamaa viimase miili tarneteks ja korjeteks
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – asutatud 2015 Indoneesias, noteeritud Hongkongis
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – nimed, JTDE kuju, jälgimislingid, päris pakkidelt loetud laused ja nende etapid, jaotusringid, tarneviisid, välja jäetav teave, abileht
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – ingliskeelsed laused, täpsed skänniajad, puuduvad koht, eeldatav päev ja kaal, nimed ja telefoninumbrid välja jäetud, 100 uusimat skänni
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – teiste J&T võrgustike kujud, üleandmine teisele vedajale puudub, jälgimisteenustelt ei küsita
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – müüja veorisk
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – kahjust teatamine kohaletoimetamisel, varjatud kahju seitsme päeva jooksul, tekstivorm, õigeaegsest saatmisest piisab
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – postiteenuse pakkujate register: J&T Express Germany GmbH, kantud 1. septembril 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – saajad saavad avalduse esitada, veebivorm, tasuta, suurte veebipoodide eritingimused, Verbraucherservice Post
:::
