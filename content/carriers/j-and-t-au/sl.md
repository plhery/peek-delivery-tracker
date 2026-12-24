---
title: Sledenje J&T Express Australia: številke JTAU in statusi
description: Sledi paketu J&T Express Australia: kako je videti številka JTAU, kaj pomeni vsak status in kaj storiti ob zamudi, izgubi ali nedostavi.
slug: jt-express-australia-sledenje-posiljki
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) je avstralska veja družbe J&T Express, paketne skupine za znamko J&T v jugovzhodni Aziji in na Kitajskem. V Avstraliji dostavlja pakete za spletne platforme, blagovne znamke in trgovce, vključno z naročili iz tujine po carinjenju. Če je trgovina naročilo poslala z J&T, se sledilna številka začne z `JTAU`: prilepi jo v zgornje polje ali jo preveri v [lastnem sledilniku J&T](https://www.jtexpress.au/tracking). Številko ima trgovina, ki je poslala naročilo, v e-pošti o odpremi ali na strani naročila.

## Sledilna številka J&T Express Australia: kako je videti

J&T jo imenuje tracking number ali waybill number. Avstralska številka tovornega lista J&T je sestavljena iz `JTAU` in 12 števk, skupaj 16 znakov, Peek pa zanjo ne pozna druge oblike. Z izmišljenimi števkami:

| Številka (izmišljena) | Kaj je |
| --- | --- |
| `JTAU482910573649` | `JTAU` in 12 števk: paket J&T Express Australia. Peek takoj prepozna J&T Express Australia. |
| `JTAU48291057364` | Ena števka premalo. Ne ustreza obliki J&T Express Australia in Peek ne prepozna nobenega prevoznika: preveri, ali manjka števka. Če zanjo ne odgovori noben prevoznik, peektracker.com izpiše "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` in 12 števk: [J&T Express UK](carrier:j-and-t-uk), ne avstralsko omrežje. |
| `JTDE482910573649` | `JTDE` in 12 števk: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` in 12 števk: [J&T Express Middle East](carrier:j-and-t-middle-east) v Savdski Arabiji, ZAE in Kuvajtu. |
| `JT4829105736491` | `JT` in 13 števk: omrežja J&T v jugovzhodni Aziji in na Kitajskem ([J&T Express China](carrier:j-and-t-cn)). |

Omrežja J&T v drugih državah imajo svoje sledilnike in svoje številke: le `JTAU` pripada avstralskemu omrežju. Presledki, vezaji in male črke v Peeku niso pomembni: `jtau 4829 1057 3649` deluje enako kot prva vrstica. Katalog Peeka prevoznika pozna tudi kot J&T Express (AU), J&T Express AU, J&T Australia in JT Express Australia.

**Kje jo najdeš.** V e-pošti trgovine o odpremi, na strani naročila v trgovini ali na tržnici oziroma v sporočilu o dostavi. J&T tvoje ime, naslov in kontaktne podatke prejme od pošiljatelja ali tržnice, kjer si naročil, zato če številke ne najdeš, vprašaj trgovino ali poglej, [kako najti sledilno številko](guide:find-tracking-number).

**Iskanje.** Sledilnik J&T izpiše `No tracking records yet` za številko, ki je ne pozna. Če Peek še naprej prikazuje "Waiting for J&T Express Australia", preveri vseh 16 znakov v e-pošti trgovine in nato vprašaj trgovino.

## Razlaga statusov sledenja J&T Express Australia

Sledilnik J&T za vsak sken poda čas in en stavek brez depoja ali mesta. Peek zahteva stavke v angleščini. To so vrstice, ki jih je koda Peeka videla pri resničnih paketih J&T Express Australia, v vrstnem redu, kot jih paket sreča:

| Status J&T | Kaj pomeni zate | Peek prikaže |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Paket iz tujine je opravil carinjenje in J&T ga je prevzel od carinskega posrednika. Prvi sken J&T za uvožen paket. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T ima paket in ga pripravlja na prevoz. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Prispel je v center J&T, pripravljen na naslednji del poti. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Zapustil je center J&T proti naslednjemu postanku. | "In transit" |
| `Your parcel is out for delivery.` | Je na poti k tebi v dostavo. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kurir je našel stavbo zaprto in J&T bo poskusil znova. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Dostava ni uspela, ker je naslov videti napačen, in J&T prosi za popravljen naslov. | "Delivery attempted" |
| `Your parcel has been delivered.` | Dostavljeno. | "Delivered" |

`The parcel has been picked up from customs clearance.` zveni kot zadržanje na carini, a pomeni nasprotno: carinjenje je končano in paket ima J&T. Več o paketih iz tujine v vodniku [carina](guide:customs).

Stavek zunaj te tabele sledi pravilom, ki jih Peek uporablja za vsakega prevoznika; stavek, ki ga Peek ne prepozna, se prikaže tako, kot ga je zapisal J&T, in šteje kot "In transit", razen če je paket že na dostavi ali naprej – tedaj ostane prejšnji status.

V sledilniku J&T se nekateri stavki končajo s telefonsko številko podpore J&T ali povabilom k klicu. Peek to izpusti. Odstrani tudi vse v oglatih oklepajih, telefonske številke ter imena kurirjev, voznikov in pošiljateljev. Kdor je paket dodal, vidi, kdo ga je podpisal, prejel ali prevzel; deljena povezava prikaže dostavo kot "Delivered", brez imena. Ker skeni ne navajajo kraja, niti sledilnik J&T niti Peek ne moreta povedati, v kateri zvezni državi ali depoju je paket.

## Dostava in dokazilo o dostavi J&T Express Australia

J&T po vsej Avstraliji najema dostavne partnerje, podjetja za dostavo zadnjega kilometra in prevzem. Pri resničnih paketih za kodo Peeka kurir J&T odpelje paket na dostavo in ga nato bodisi dostavi bodisi sporoči razlog za neuspešno dostavo. Koda Peeka ne kaže predaje drugemu prevozniku: sledilnik J&T spremlja paket do tvojih vrat.

**Paketi s tujih linij.** Linije, ki vozijo pakete iz tujine, jih lahko v Avstraliji predajo J&T. Kitajsko logistično podjetje [Yanwen](carrier:yanwen) predaja svoje pakete v serijah v prihodnem pristanišču, Yanwenovo lastno sledenje pa nato prenaša stavke J&T, nekatere s telefonsko številko podpore J&T na koncu. Če je naročilo prispelo s številko Yanwen, še naprej sledi tej številki: Peek prikaže skene J&T v njeni zgodovini brez te telefonske številke in prevzem J&T označi kot "In transit", ker je imel Yanwen paket že veliko prej.

**Na dostavi.** `Your parcel is out for delivery.` pomeni, da je paket na dostavni vožnji. Sledilnik J&T ne daje časovnega okna niti predvidenega dne, zato ju tudi Peek ne more prikazati.

**Zaprta stavba.** `The building was closed when we arrived. We'll try again.` pomeni, da bo J&T paket prinesel drugič. Kjer je koda Peeka to videla na resničnem paketu, se je pojavilo takoj po izhodu v dostavo, paket pa je nato znova zapustil tranzitni center. Če je stavba podnevi pogosto zaprta, vprašaj trgovino, ali lahko uporabiš drug naslov za dostavo.

**Težava z naslovom.** Po sporočilu `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` preveri naslov na naročilu. Če kaj manjka, na primer številka stanovanja ali poštna številka, to takoj sporoči trgovini: dostavo je naročila z naslovom, ki si ji ga dal. Glej [kako spremeniti naslov za dostavo](guide:change-delivery-address) in [zgrešene dostave](guide:missed-delivery).

**Poskusi, varna mesta in prevzemne točke.** J&T na svojem spletišču ne navaja, kolikokrat poskuša dostaviti, ali pakete pušča na varnem mestu in kako dolgo hrani nedostavljen paket. Med vrsticami J&T Express Australia, ki jih pozna koda Peeka, nobena ne pošlje paketa na prevzemno točko ali v paketomat. Vprašaj trgovino ali poglej sporočila o dostavi.

**Dokazilo o dostavi.** Obvestilo o zasebnosti J&T opisuje, kaj se zgodi pred tvojimi vrati:

- Voznik vsako dostavo ali poskus dostave zabeleži v aplikaciji J&T. Zapis lahko vsebuje fotografije paketa tam, kjer je bil odložen, datum in čas, lokacijo voznikove naprave, podpis, kjer je potreben, in dostavne opombe.
- J&T voznikom naroča, naj paket fotografirajo na mestu odložitve, pri čemer naj bodo ljudje, registrske tablice in notranjost domov po možnosti zunaj kadra.
- Dokazilo o dostavi prejmeš kot povezavo prek SMS-a ali drugega elektronskega obvestila. Odpre jo lahko vsakdo s povezavo, na njej pa ni imena voznika.
- Če ne želiš fotografiranja, J&T navaja, da pošlješ navodila za dostavo prek njegovega kontakta za zasebnost, dataprotection@jtexpress.au.

## Paket J&T se ne premika, je izgubljen ali dostavljen, a ga nisi prejel

Trgovina je izbrala J&T, zato je pri spletnem naročilu trgovina tvoj prvi stik.

**Ni novih skenov.** Paket s statusom "Received by carrier" ali "In transit", ki štiri dni nima nove vrstice, dobi v Peeku oznako z dnem zadnje vrstice ("No tracking update since Mon 12 Oct") in povezavo "Get help from J&T Express Australia". Če se tudi potem nič ne premakne, se s sledilno številko obrni na trgovino ali podporo J&T (spodaj). Več v vodniku [sledenje se ne posodablja](guide:tracking-not-updating).

**Še brez sledenja.** Številka, ki je sledilnik J&T še ne pozna, je prikazana kot "Waiting for J&T Express Australia". Trgovine pogosto ustvarijo številko, preden predajo paket. Če J&T številke ne pozna niti čez dva dni in zanjo ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava. Preveri številko pri trgovini in vprašaj, ali je bil paket res poslan.

**Dostavljeno, a paketa ni.** Odpri povezavo za dokazilo o dostavi v SMS-u J&T in preveri mesto na fotografiji, nato okoli vrat, pri gospodinjstvu in sosedih. Še vedno manjka? Sporoči trgovini in J&T s sledilno številko: obvestilo o zasebnosti J&T pravi, da te zapise uporablja za preiskovanje izgubljenih, poškodovanih in napačno dostavljenih paketov. Od trgovine zahtevaj vračilo denarja ali nov paket. Glej tudi [dostavljeno, a neprejeto](guide:delivered-not-received).

**Izgubljeno ali poškodovano.** Spletišče J&T ne določa reklamacijskega postopka za prejemnike. Dokazilo o dostavi prejme tudi trgovina ali tržnica, zato od nje s sledilno številko zahtevaj vračilo denarja ali zamenjavo. Glej [izgubljeni paketi](guide:lost-parcel) in [poškodovani paketi](guide:damaged-parcel).

## Podpora strankam in kontakt J&T Express Australia

Kot je navedeno na [kontaktni strani J&T](https://www.jtexpress.au/contact):

- **Telefon:** 13 18 18, delovni čas od 08:00 do 20:00. Stran ne navaja dni.
- **E-pošta:** service@jtexpress.au.

Drugi naslov na strani je za podjetja (business@jtexpress.au). Obvestilo o zasebnosti J&T navaja, da sta njegov klicni center in podpora strankam v Maleziji in na Filipinih.

Pri spletnem naročilu obvesti tudi trgovino: dostavo pri J&T je naročila ona. Pri naročilu na tržnici uporabi pomoč na strani naročila. Pri paketu, ki se je ustavil, povezava "Get help from J&T Express Australia" v Peeku odpre kontaktno stran J&T.

J&T ti lahko po dostavi pošlje SMS s povezavo do dokazila o dostavi, zato sporočilo o paketu J&T ni nujno lažno. Če pa zahteva plačilo ali tvoje podatke, ga preveri v vodniku [lažni SMS-i o dostavi](guide:delivery-scam-texts), preden se česar koli dotakneš.

## Sledenje paketom J&T Express Australia s Peekom

[Peek](/) takoj prepozna J&T Express Australia iz številke `JTAU` ("Detected carrier"), vpisane s presledki ali brez, z velikimi ali malimi črkami, in povpraša lastni sledilnik J&T samo s številko: brez poštne številke ali računa. Deluje tudi povezava www.jtexpress.au/tracking s `?q=` in številko; če vsebuje drugo vrsto številke, jo Peek prebere tako, kot bi jo prilepil samostojno. Če to, kar imaš, ni številka `JTAU`, jo vseeno prilepi: Peek spremlja več kot 5 500 prevoznikov. Številka `JT` s 13 števkami ustreza omrežjem J&T v jugovzhodni Aziji in na Kitajskem: Peek vpraša J&T Express China in storitve sledenja ("Checking tracking services…"). Izbira J&T Express Australia prek "Change" za drugačno obliko ne pomaga: Peek sporoči, da "doesn’t issue numbers like this one".

Peek prikaže status, vsak sken ob točnem času in čas dostave. J&T poda vsak sken kot točen trenutek, zato ga Peek prikaže v časovnem pasu tvoje naprave; na peektracker.com ter v aplikacijah za iPhone in Android se zgodovina zaključi z "Times are in your time zone:" in imenom pasu. Skeni prihajajo v angleščini J&T. J&T ne posreduje kraja, predvidenega dne dostave ali teže, zato Peek ne prikaže zemljevida. Peek ne prikaže niti dokazila o dostavi J&T: za fotografijo odpri povezavo v SMS-u J&T. Sledilnik J&T lahko prikaže tudi kontaktne podatke pisarne; Peek jih izpusti. Pri zelo dolgi zgodovini ohrani najnovejših 100 skenov. "Open the J&T Express Australia website" na strani paketa odpre tvojo številko v sledilniku J&T.

Dokler J&T paketa ne skenira, Peek sprašuje naprej in prikazuje "Waiting for J&T Express Australia" (ali prošnjo za preverjanje, če J&T številke ne pozna niti po dveh dneh). Kadar sledilnik J&T ni dosegljiv ali ne pozna številke, Peek vpraša storitve sledenja in prikaže njihovo zgodovino z njihovimi besedami.

Dokler je paket odprt ali na dan dostave z vklopljenimi obvestili, Peek preverja do vsakih 10 minut in vsaki 2 minuti od 6:00 po lokalnem času na dan, ko ga J&T skenira v dostavo, dokler J&T odgovarja (samo prek storitev sledenja: vsako uro, vsake 3 ure po mirnem dnevu, do vsakih 15 minut tisti dan); sicer vsako uro. Na dan dostave Peek po nekaj urah brez novosti preverja redkeje. Po dveh mirnih dneh (12 urah pri "Received by carrier") vsako uro in vsakih 6 ur po sedmih dneh pri "Label created". Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvestila: "Every scan", "Important steps" ali "Delivery only". Peek ne more stopiti v stik z J&T ali trgovino, spremeniti naslova ali na novo naročiti dostave.

## Vprašanja o sledenju J&T Express Australia

### Ali je J&T Express Australia zaupanja vreden?

Da. Australian Business Register navaja J&T EXPRESS AUSTRALIA PTY LTD kot avstralsko zasebno družbo z ABN (18 698 743 609), aktivnim od 4. junija 2026, in glavnim poslovnim sedežem v Novem Južnem Walesu; njeno obvestilo o zasebnosti navaja registrirano pisarno v Villawoodu NSW. Je del J&T Express, paketne skupine, ki kotira v Hongkongu (01519.HK) in je začela v Indoneziji leta 2015. Njene sledilne številke se začnejo z `JTAU`, vsak stavek v zgornji tabeli statusov pa je bil prebran na resničnih paketih J&T Express Australia.

### Kaj pomeni "picked up from customs clearance" pri sledenju J&T?

Carinjenje je končano. Paket je prišel iz tujine, opravil carino in J&T ga je prevzel od carinskega posrednika za dostavo. To je prvi sken J&T za uvožen paket in Peek ga prikaže kot "Received by carrier", ne kot zadržanje na carini.

### Zakaj moje sledilne številke J&T ni mogoče najti?

Preveri, ali se začne z `JTAU` in ima za tem 12 števk: številke drugih omrežij J&T, kot je `JTUK` v Združenem kraljestvu, niso avstralske. Če je številka pravilna, J&T paketa morda še nima: njegov sledilnik izpiše `No tracking records yet`, Peek pa prikaže "Waiting for J&T Express Australia". Če J&T številke ne pozna niti čez dva dni in zanjo ni odgovorilo nič drugega, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. Če J&T nima zapisa niti po nekaj dneh, vprašaj trgovino.

### Kako stopim v stik z J&T Express Australia?

Pokliči 13 18 18 (delovni čas 08:00 do 20:00) ali piši na service@jtexpress.au, kot je navedeno na kontaktni strani. Pri spletnem naročilu obvesti tudi trgovino: dostavo je naročila ona.

### Ali J&T Express Australia fotografira paket ob dostavi?

Da. Njeno obvestilo o zasebnosti navaja, da vozniki fotografirajo paket in mesto, kjer so ga pustili, dokazilo o dostavi pa prejmeš kot povezavo prek SMS-a ali drugega elektronskega obvestila.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – sledilnik, tracking ali waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefon 13 18 18, delovni čas, e-pošta za stranke in podjetja; spletne platforme, blagovne znamke in trgovci
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – dostavni partnerji po Avstraliji za dostavo zadnjega kilometra in prevzem
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – skupina J&T Express, 01519.HK, ustanovljena v Indoneziji leta 2015, jugovzhodna Azija in Kitajska
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – ime podjetja in registrirana pisarna; podatki prejemnika od pošiljateljev in tržnic; dokazilo o dostavi, fotografije in SMS povezava; navodila proti fotografiranju in kontakt za zasebnost; preiskave; dokazilo o dostavi pošiljateljem; ponudniki podpore v Maleziji in na Filipinih
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – imena, oblika JTAU, sledilne povezave, stavki iz sledilnika, prebrani na resničnih paketih, in njihove faze, prevzem s carine, neuspešne dostave, angleški stavki, točni časi skenov, brez kraja, predvidenega dne, teže ali dokazila o dostavi, vrstice podpore, besedilo v oglatih oklepajih, izpuščena imena za vlogo in telefonske številke, ohranjen podpisnik, kontakti pisarne, najnovejših 100 skenov, stran za pomoč
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike drugih omrežij J&T, brez predaje drugemu prevozniku, storitve sledenja kot rezerva, serijska predaja Yanwena J&T in skeni J&T, ki jih posreduje njegovo sledenje
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktiven ABN od 4. junija 2026, avstralska zasebna družba, glavni poslovni sedež v NSW
:::
