---
title: Lietuvos paštas paki jälgimine: staatused ja pakiautomaadid
description: Jälgi Lietuvos paštase (LP Express / Unisend) pakki eesti keeles: jälgimisnumber, staatuste tähendus, pakiautomaadid, hoiutähtajad, nõuded ja kontaktid.
slug: lietuvos-pastas-paki-jalgimine
published: 2026-11-29
updated: 2026-12-25
---

Lietuvos paštas (Leedu Post) on Leedu riiklik postiettevõte ning LP Express on selle kaubamärk pakiautomaatidele, kulleritele ja iseteeninduses saatmisele. Jälgi pakki lehel [lpexpress.lt/track](https://lpexpress.lt/track), kus saab valida ka eesti keele, või kleebi number ülalolevasse lahtrisse. Number on SMS-is või e-kirjas, mille Lietuvos paštas sulle saadab, või kviitungil, kui panid saadetise ise teele.

## Lietuvos paštase jälgimisnumber

Lietuvos paštase numbril on 13 märki [rahvusvahelises postiformaadis](guide:tracking-number-formats) (inglise keeles): kaks tähte, üheksa numbrit ja seejärel `LT`. Lietuvos paštase reeglites nimetatakse kaht LP Expressi eesliidet — `CC` ja `CH`.

| Kuju (väljamõeldud) | Mis see on |
| --- | --- |
| `RR482917367LT` | Leedus postitatud postisaadetis. |
| `CC482917367LT` | Pakiautomaati suunduv LP Expressi pakk. |
| `CH482917367LT` | LP Expressi pakk, mille kuller toob aadressile Leedus või välismaal. |

Kui pakk jõuab pakiautomaati, saadab Lietuvos paštas SMS-i ja/või e-kirja numbri, pakiautomaadi aadressi ja PIN-koodiga.

Ehtsad sõnumid tulevad saatja nimelt `LPASTAS` või `LP_EXPRESS`, mitte kunagi telefoninumbrilt.

Teised riigitähed tähendavad teist posti: `…LV` on [Latvijas Pasts](carrier:latvijas-pasts), `…EE` on [Omniva](carrier:omniva). Välismaalt saabuv saadetis säilitab numbri, mille andis talle oma riigi post. [Venipak](carrier:venipak), teine kuller Leedus, kasutab teistsugust kuju (`V48291E7365428`). Kadunud? Vaata [kuidas leida jälgimisnumber](guide:find-tracking-number) (inglise keeles).

## Mida Lietuvos paštase jälgimisstaatused tähendavad

`lpexpress.lt/track` näitab iga sammu inglise, leedu, läti või eesti keeles; `post.lt`, peamine veebileht, on ainult leedu keeles. Igal sammul on lühike pealkiri ja pikem sündmuserida. Siin on ingliskeelsed sündmuseread järjekorras:

| Lietuvos paštase staatus | Mida see sulle tähendab |
| --- | --- |
| `The label for the parcel has been created` | Saatja lõi sildi. Lietuvos paštasel pole pakki veel käes. |
| `Parcel received` | Lietuvos paštas võttis selle saatjalt vastu. |
| `The parcel is at the distribution center` | Sorteerimiskeskuses; samm nimetab linna. |
| `The parcel is transported to another distribution center` | Liigub sorteerimiskeskuste vahel. |
| `The parcel has been sent abroad` | On Leedust lahkunud. |
| `The parcel was received at the distribution center of the recipient's (or transit) country` | On jõudnud sorteerimiskeskusesse välismaal. |
| `The parcel has been forwarded for delivery` | Väljas kohaletoimetamiseks: teel sinu või sinu pakiautomaadi poole. |
| `The parcel was delivered to the UNISEND parcel locker` | Valmis kättesaamiseks sammus nimetatud pakiautomaadis. |
| `The parcel has been delivered to the recipient` | Kohale toimetatud või pakiautomaadist välja võetud. |
| `Sent to receiver` | Pealkiri, mitte samm: teel või ootab pakiautomaadis. |

Kaks neist ajavad inimesi segadusse. Pealkiri `Sent to receiver` püsib ka kogu aja, mil pakk pakiautomaadis ootab; ainult sündmuserida ütleb, et pakk on valmis. Ja pakiautomaadi real seisab `UNISEND` isegi Leedus asuvate pakiautomaatide puhul, mis kannavad LP EXPRESSi kaubamärki: Unisend on nende nimi Lätis ja Eestis.

Kui leht ütleb `Your parcel could not be found`, kontrolli numbrit; `Without tracking` tähendab, et saadetis pandi teele ilma jälgimiseta. Leedu piires näitavad teekonda ainult tähitud saadetised. Rohkem lehel [mida jälgimisstaatused tähendavad](guide:tracking-statuses) (inglise keeles).

## LP Expressi pakiautomaadid, postkontorid ja ebaõnnestunud kättetoimetamised

**Pakiautomaadid.** Leedus, Lätis ja Eestis on umbes 1500 LP EXPRESSi ja Unisendi pakiautomaati, mis on avatud ööpäev läbi. Pakiautomaadi juures vali „Atsiimti siuntą“ (võta pakk välja) ja sisesta PIN-kood SMS-ist või e-kirjast. Sul on alates paki saabumise hetkest aega 72 tundi. Pärast seda võtab kuller selle välja ja sulle tuleb lingiga SMS: 4 päeva jooksul saad selle ühe korra tasuta samasse või teise pakiautomaati tagasi saata. Vastasel juhul läheb see tagasi saatjale. Pakiautomaadi jaoks liiga suur pakk ootab selle asemel 15 päeva Lietuvos paštase teeninduspunktis.

**Ümbersuunamine.** Kui soovid veel teel oleva paki suunata teise pakiautomaati, ava jälgimisleht, sisesta number ja vali uus jaotises „To parcel locker“ (olemas on ka „To home address“). Kui on liiga hilja, näed teadet `Redirection is not possible` või sõnumit, et ümbersuunamise tähtaeg on möödas.

**Kuller ukseni.** Kuller ei pea ootama kauem kui 10 minutit; sa annad allkirja kulleri seadmel. Kui kedagi pole kodus, antakse sulle sellest teada SMS-i või e-kirjaga ja pakki hoitakse logistikakeskuses tasuta 7 kalendripäeva alates päevast, mil see esimest korda kohaletoimetamisele läks.

**Postkontori saadetised.** Tähitud saadetised tuuakse sinu aadressile üks kord; kui oled ära, tuleb teade postkasti, e-kirja või SMS-iga. Võta see kaasa koos isikut tõendava dokumendiga. TAI-16 reeglite järgi ootavad pakid ja kirjad 30 päeva alates teatele järgnevast päevast; `post.lt` KKK ütleb üks kalendrikuu, kui saatja lepingus pole teisiti määratud. Sama KKK järgi ootavad ökonoomsed saadetised (`Ekonomiška siunta`) ja Leedu-sisesed kiirsaadetised ainult 7 päeva, rahvusvahelised kiirsaadetised 15.

**Väljastpoolt EL-i.** Anna Lietuvos paštasele deklareerimiseks vajalikud andmed või vali ise deklareerimine 14 päeva jooksul alates esimesest SMS-ist või e-kirjast (21 päeva, kui tal on ainult sinu aadress ja ta jätab paberteate), muidu läheb pakk tagasi saatjale. Lietuvos paštas palub imporditasud maksta LP EXPRESSi iseteeninduses 7 kalendripäeva jooksul alates makseteatest, vastasel juhul läheb pakk tagasi saatjale. Kui tasu on makstud, saadetakse see edasi postkontorisse või pakiautomaati ja seal pole enam midagi maksta. Kui Lietuvos paštas deklareerib paki sinu eest, küsib ta kuni €150 väärtuses €6,99 ja üle selle või tavadeklaratsiooni puhul €30, millele lisandub 21% impordikäibemaks kaupadelt ja saatmiselt. Kui deklareerid ise või pood kogus käibemaksu kassas (IOSS), on tema tasu €2. Alates 1. juulist 2026 kehtib väljastpoolt EL-i internetist ostetud kaupadele kuni €150 väärtusega pakkides €3 EL-i tollimaks ühe kaubaartikli kohta; alates 1. novembrist 2026 lisandub neile väärtusest sõltumata ka €2 liidu käitlustasu ühe artikli kohta. Lietuvos paštas lisab selle sinu makstavatele tasudele, €2 iga kaubakategooria eest, kuid mitte kuni €45 kingitustele. Artikkel on pakis olevad kaubad, millel on sama tariifiklassifikatsioon, kirjeldus ja vajaduse korral päritolu. Vaata [tollis kinni peetud pakid](guide:customs) (inglise keeles).

## Lietuvos paštase pakk hilineb, kadus või saadeti tagasi

Lietuvos paštas palub kadunud või hilinenud tähitud või kindlustatud saadetisest teatada numbril `1842`. Nõude esitab saatja 6 kuu jooksul postitamisest, seega kirjuta veebipoe tellimuse puhul esmalt poele. Kui oled saadetise kättesaamise eest allkirja andnud, hüvitist ei maksta.

Välismaal postitatud saadetise puhul ütleb Lietuvos paštas, et võta ühendust saatjaga. Kui märkad kulleri kohaletoimetamisel kahjustust, lase see märkida kulleri seadmesse või saatedokumendile, kui kuller on veel kohal; vastasel juhul Lietuvos paštas vastutust ei võta.

**Leedust teise riiki saadetud.** Pärast sammu `The parcel has been sent abroad` toimetab selle kohale sihtriigi operaator ning nõude korral lähtub Lietuvos paštas sellest, mida too operaator kättetoimetamise või kadumise kohta kinnitab. Ka Peek küsib sihtriigi postilt (allpool). Saatjal on endiselt 6 kuud postitamisest nõude esitamiseks, olenemata sellest, millises riigis saadetis kadus, ning Lietuvos paštas maksab rahvusvahelise saadetise hüvitise välja 90 kalendripäeva jooksul nõudest.

Kui jälgimine pole päevi liikunud, vaata [jälgimine ei uuene](guide:tracking-not-updating) (inglise keeles).

## Lietuvos paštase kontakt ja klienditeenindus

Kanalid, nagu `post.lt` need esitab (kontaktilehed on leedu keeles):

- **Telefon Leedust:** `1842` või `+370 700 554 00`, sinu operaatori tariifi ja ühendustasuga.
- **Telefon välismaalt:** `+370 5 233 3060`.
- **Lahtiolekuajad:** tööpäeviti 8:00–19:00, laupäeviti 9:00–16:00 Leedu aja järgi.
- **E-post:** `info@post.lt`.
- **Veebivorm:** „Rašykite mums“ (kirjuta meile) lehel `post.lt`, kus on vahekaardid nõuetele ja rahvusvahelistele otsingutele. Lehel on ka vestluskonsultant.

> Lietuvos paštas hoiatab valede aadresside, kinni peetud pakkide ja tagastuste kohta käivate võlts-SMS-ide eest. Ehtsad sõnumid tulevad saatjalt `LPASTAS` või `LP_EXPRESS`, ei küsi kunagi kaardi- ega isikuandmeid ega viita kunagi otsemaksele. Teata võltsingutest aadressil `prevencija@post.lt`; kui sisestasid kaardiandmed, helista oma pangale.

## Lietuvos paštase jälgimine Peekiga

[Peek](/) tunneb kehtiva kontrollnumbriga `LT`-lõpulise numbri kuju järgi ära, kui see algab tähega `C`, `E` või `HC`, ja näitab Lietuvos paštast märkega „Detected carrier“. Peek küsib ka Lietuvos paštaselt `CC`-, `CH`- või `HC`-numbri kohta, mille kontrollnumber ei läbi kontrolli, ja näitab „Lietuvos paštas has this parcel.“, kui too numbrit tunneb. Iga teise kahe tähe, üheksa numbri, `LT` ja kehtiva kontrollnumbriga postinumbri puhul küsib Peek Lietuvos paštaselt, välja arvatud `PZ`, `XR`, `XT`, `XU`, `XW` ja `XY`, mis lähevad kuju järgi [Chronopostile](carrier:chronopost). Kui vaatad numbri üles Prantsusmaalt või Peek ei tea sinu riiki, küsib ta korraga ka Chronopostilt; mujalt ainult siis, kui Lietuvos paštas ja jälgimisteenused numbrit ei leia. Lietuvos paštas võidab, kui ka teine küsitud vedaja numbri tunneb. Kui veel mitte, öeldakse sulle, et seda pole veel leitud ja Peek jätkab kontrollimist pärast lisamist. Töötavad ka `lpexpress.lt` ja `post.lt` jälgimislingid.

Välismaalt tulevat rahvusvahelises formaadis numbriga saadetist jälgitakse esmalt saatjariigi posti juures. Kui too post ütleb, et saadetis liigub Leetu, või ei nimeta riiki ja sa oled Leedus, saab Peek küsida ka Lietuvos paštaselt; kui Lietuvos paštas näitab uusi samme, jälgib Peek pakki seal ja hoiab varasemad alles. Muidu vali „Lietuvos paštas“ nupuga „Change“. [DHL Paketi](carrier:dhl) numbrit, mis algab tähega `C` ja lõpeb tähtedega `DE`, ei anta kunagi üle Lietuvos paštasele.

Peek teeb sama Leedus postitatud saadetisega, mille numbril on kehtiv kontrollnumber: ta küsib ka sihtriigi postilt, kui Lietuvos paštas näitab sorteerimiskeskust saaja- või transiitriigis, või seni selle riigi postilt, kus oled, kui saadetis on Leedust lahkunud. Saadetiste puhul Venemaale, Kasahstani, Hiinasse ja mõnda teise riiki ei küsi Peek sihtriigi postilt.

Peek loeb `lpexpress.lt/track` taga olevat teenust inglise keeles ja saab sulle staatuse muutumisel märku anda. Kui hoiad paki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib ta kuni iga 10 minuti järel, ning kuni iga 2 minuti järel alates kella 06:00-st Leedu aja järgi päeval, mil Lietuvos paštas saadab paki Leedus kohaletoimetamisele, kuni Lietuvos paštase enda jälgimine vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel). Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Kui kohaletoimetamise võtab üle teine vedaja, järgib Peek pakki kohale toimetava vedaja tempot: kord tunnis Royal Mailil, kuni iga 30 minuti järel PostNL-il ja USPS-il (ka kohaletoimetamise päeval) ning kuni iga 30 minuti järel Poste Italianel (kohaletoimetamisel kuni iga 10 minuti järel). Muidu ja pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis, ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Ta näitab iga sammu kaardil selle linna, sorteerimiskeskuse või riigiga, tollisamme, kohaletoimetamise aega ning pakiautomaati või postkontorit, kus pakk ootab, koos linnaga (mitte tänavat ega postiindeksit). Leedu samme loetakse Vilniuse aja järgi ja näidatakse sinu seadme ajavööndis. Eeldatavat saabumispäeva ega kaalu ei ole. Staatused säilitavad Lietuvos paštase ingliskeelse sõnastuse; tagastus näitab „Needs attention“, seejärel „Returned to sender“, kui pakk on tagasi.

## Küsimused Lietuvos paštase jälgimise kohta

### Mis on LP Express?

LP Express on nimi, mida Lietuvos paštas kasutab Leedus oma pakiautomaatide, kullerite ja iseteeninduses saatmise jaoks. Lätis ja Eestis kannab sama teenus nime Unisend.

### Kas Lietuvos paštase jälgimine on saadaval eesti või inglise keeles?

Jah, lehel `lpexpress.lt/track`: lülita keel ümber eesti, inglise, leedu või läti keelele. `post.lt` ise on leedu keeles; selle EN-nupp näitab ainult Google'i masintõlget.

### Kas ma saan Lietuvos paštasega jälgida rahvusvahelist pakki?

Jah, kui see pandi teele jälgimisega: Leedust tähendab see teenust „Su sekimu“ (jälgimisega). Välismaal postitatud saadetise kohta küsi saatjalt.

### Kui kaua LP Expressi pakk teel on?

Lietuvos paštas ütleb, et pakiautomaadipakk jõuab Leedus pakiautomaati tavaliselt järgmisel tööpäeval või laupäeval, kui saatja paneb selle ära enne korjeaega. Leedusiseste postkontoripakkide puhul on `post.lt` esitatud kvaliteedieesmärk 97% kätte toimetatud 4 tööpäeva jooksul postitamisest; prioriteetkirjadele teistesse EL-i riikidesse 85% 3 tööpäeva ja 97% 5 tööpäeva jooksul.

:::sources
- [Lietuvos paštas: Siuntų sekimas](https://www.post.lt/lt/siuntu-sekimas) – numbri kuju, kviitung, teekonna nähtavus, hilinenud saadetised ja 1842, nõuded, teine katse pakiautomaadis, rahvusvaheline otsing, välismaa nõuded sihtoperaatori kinnituse järgi, 6 kuud olenemata kadumisriigist, 90 päeva rahvusvahelistele nõuetele, tarnekvaliteedi eesmärgid
- [LP Express: Parcel tracking](https://lpexpress.lt/track) – jälgimisleht eesti, inglise, leedu ja läti keeles, pealkirjad, mitte leidmise ja ümbersuunamise teated
- [Lietuvos paštas: Dažniausiai užduodami klausimai](https://www.post.lt/duk) – pakiautomaadi KKK, kättesaamine postkontorist, hoiustamine
- [Lietuvos paštas: Siuntos](https://www.post.lt/lt/duk/siuntos) – hoiutähtajad, kättesaamisreeglid
- [Lietuvos paštas: LP EXPRESS paštomatai](https://www.post.lt/lt/duk/lp-express-pastomatai) – 72 tundi, 4-päevane ümbersuunamine, 15 päeva liiga suure paki puhul, imporditasude ettemaks
- [Lietuvos paštas: Siuntų siuntimas paštomatu](https://www.post.lt/lt/lp-express-pastomatai) – LP EXPRESSi ja Unisendi nimed, umbes 1500 pakiautomaati, PIN-teade, järgmine tööpäev
- [Lietuvos paštas: Pašto paslaugų teikimo nesutartiniams naudotojams taisyklės TAI-16](https://www.post.lt/sites/default/files/Dokumentai/PA%C5%A0TO%20PASLAUG%C5%B2%20TEIKIMO%20TAISYKL%C4%96S.pdf) – `CC` ja `CH`, kullerireeglid, 7-päevane hoidmine, 30 päeva postkontoris, üks kord kohale toomine, isikut tõendav dokument, kahjustus, maksmine 7 päeva jooksul
- [Lietuvos paštas: Siuntų deklaravimas](https://www.post.lt/lt/siuntu-deklaravimas) – 14 või 21 päeva andmete esitamiseks, deklareerimistasud, käibemaks, 7 päeva maksmiseks, käitlustasu puudub kuni €45 kingitustel
- [Lietuvos paštas: Kontaktai](https://www.post.lt/lt/kontaktai) – telefoninumbrid, lahtiolekuajad, kõne hind, e-post, vestlus
- [Lietuvos paštas: Rašykite mums](https://www.post.lt/rasykite-mums) – kontaktivorm, nõuete ja otsingute vahekaardid
- [Lietuvos paštas: Būkite atsargūs, Lietuvos paštu apsimetantys sukčiai](https://www.post.lt/lt/apie-mus/naujienos/bukite-atsargus-lietuvos-pastu-apsimetantys-sukciai-gviesiasi-pinigu-ir-duomenu) – võlts-SMS-ide hoiatus, saatjanimed, prevencija@post.lt
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 käitlustasu alates 1. novembrist 2026
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €3 ja €2 artikli kohta, mis on artikkel
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek loeb ja näitab
:::
