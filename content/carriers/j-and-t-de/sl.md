---
title: J&T Express Germany sledenje: številke JTDE in statusi
description: Sledite paketu J&T Express v Nemčiji: kako je videti številka JTDE, kaj pomeni vsaka vrstica sledenja in kaj storiti pri zamudi ali izgubi.
slug: jt-express-germany-sledenje-posiljki
published: 2026-11-29
updated: 2026-11-29
---

J&T Express Germany (J&T Express Germany GmbH, Frankfurt ob Majni) je nemško omrežje paketne skupine J&T Express, ki dostavlja pakete v Nemčiji. Če je trgovina vaše naročilo poslala z J&T, se številka za sledenje začne z `JTDE`: prilepite jo v zgornje polje ali jo preverite na [lastnem sledilniku J&T na jtexpress.de](https://www.jtexpress.de/tracking). Številko ima trgovina, ki je poslala naročilo, v e-poštnem sporočilu o odpremi ali na strani naročila.

## Številka za sledenje J&T Express Germany: kako je videti

V pogostih vprašanjih J&T navaja, da se njegove številke za sledenje začnejo z JTDE. Peek za njih pozna le eno obliko: `JTDE`, ki ji sledi 12 števk, skupaj 16 znakov. Z izmišljenimi števkami:

| Številka (izmišljena) | Kaj je to |
| --- | --- |
| `JTDE000000000005` | `JTDE` in 12 števk: paket J&T Express Germany. Peek takoj prepozna J&T Express Germany. |
| `JTDE00000000000` | Ena števka premalo: ni oblika J&T Express Germany in Peek ne prepozna nobenega prevoznika. Preverite, ali manjka števka. |

Če ima številka po `JTDE` eno števko premalo ali preveč in nanjo ne odgovori noben prevoznik, stran paketa na peektracker.com to pove (»This starts like a J&T Express Germany tracking number but is one character short, so it may be mistyped.« ali »… but has one character too many, so it may be mistyped.«) ter vas prosi, da jo primerjate s sporočilom o odpremi.

**Kje jo najdete.** J&T pravi, da vam jo da pošiljatelj in da je na strani naročila v trgovini, v potrditvenem e-poštnem sporočilu naročila, v e-pošti ali SMS-u o odpremi, v e-poštnih sporočilih, ki napovedujejo ali potrjujejo dostavo, ter na nalepki paketa. Če je ne najdete, vas J&T napoti na pošiljatelja ali podporo strankam nakupovalne platforme. Glejte tudi [kako najti številko za sledenje](guide:find-tracking-number).

Sledilnik J&T v enem iskanju sprejme do 10 številk, ločenih s presledki ali vejicami.

**Podobne številke.** Omrežja J&T v drugih državah imajo lastne sledilnike in številke: `JTUK` in 12 števk je [J&T Express UK](carrier:j-and-t-uk), `JTAU` in 12 števk [J&T Express Australia](carrier:j-and-t-au), `JTE` in 12 števk [J&T Express Middle East](carrier:j-and-t-middle-east), `JT` s 13 števkami pa J&T uporablja v jugovzhodni Aziji in na Kitajskem ([J&T Express China](carrier:j-and-t-cn)). Samo `JTDE` pripada nemškemu omrežju. Če sledilnik J&T odgovori `Keine Abfrageergebnisse` (v angleščini `No tracking records yet`) ali Peek še naprej prikazuje »Waiting for J&T Express Germany«, primerjajte številko z e-pošto trgovine ali vprašajte trgovino.

## Razlaga statusov sledenja J&T Express Germany

Sledilnik J&T prikaže vsak sken kot uro in en stavek brez kraja. Odpre se v nemščini; če v jezikovnem meniju strani preklopite na angleščino ali kitajščino, skene znova naloži v tem jeziku. Peek zahteva stavke v angleščini, zato so to vrstice, ki jih Peek prikazuje po vrstnem redu, kot jih paket sreča:

| Status J&T | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `The shipment has been successfully picked up and is being prepared for transportation` | J&T je prevzel paket pri pošiljatelju. | »Received by carrier« |
| `The shipment arrives at the distribution center and is prepared for transport to the next destination.` | Prispel je v sortirni center J&T. | »In transit« |
| `The shipment is dispatched from the transit center to the next destination` | Zapustil je ta center proti naslednji postaji. | »In transit« |
| `Your package has been loaded and is on its way to you` | Je v dostavnem vozilu na poti do vas. | »Out for delivery« |
| `Delivery failed because the address could not be found` | Voznik ni mogel najti vašega naslova. | »Delivery attempted« |
| `Delivery failed, customer refused to accept` | Prejemnik je zavrnil prevzem paketa. | »Delivery attempted« |
| `Your parcel has been delivered to the pickup point. Please check your email for details` | Voznik je paket pustil na prevzemnem mestu: J&T vam po e-pošti pošlje podatke za prevzem. | »Ready for pickup« |
| `Your package has been successfully delivered.` | Dostavljeno. J&T doda način dostave (glejte spodaj). | »Delivered« |
| `Returns have begun` | Po neuspeli dostavi je paket na poti nazaj k pošiljatelju. | »Returned to sender« |
| `The shipment has been returned` | Vračilo je končano. | »Returned to sender« |

Stavek, ki ga ni v tej tabeli, sledi pravilom, ki jih Peek uporablja za vsakega prevoznika; stavek, ki ga Peek ne prepozna, se prikaže tako, kot ga je zapisal J&T, in šteje kot »In transit«, razen če je paket že v dostavi ali za to fazo — tedaj status ostane nespremenjen.

Vrstica o nalaganju se lahko pojavi večkrat: J&T jo zapiše enkrat za vsak dostavni krog. Vrstica o dostavi se nadaljuje z vrsto dostave v oklepajih 【】 in konča z vrstico podpore strankam. Peek to zadnjo vrstico izpusti, vrsto dostave pa brez oklepajev ohrani le, kadar gre za eno od teh šestih:

- `Left with neighbor`: pri sosedu;
- `Front Door Porch`: pri vhodnih vratih;
- `Front Desk Reception`: na recepciji;
- `Garden Yard`: na vrtu ali dvorišču;
- `Mailbox`: v poštnem nabiralniku;
- `Garage`: v garaži.

Paket, puščen pri sosedu, je v Peeku torej zapisan kot `Your package has been successfully delivered. The delivery type is Left with neighbor.`.

**Pri katerem sosedu?** Na sledilniku J&T ima ta sken povezavo `Zustelldetails anzeigen` (`Click to view delivery details` na angleški strani). Kliknite jo in vnesite poštno številko naslova dostave, da vidite ime in hišno številko soseda; po petih napačnih poštnih številkah morate počakati pred novim poskusom. Peek sprašuje le s številko za sledenje in pokaže samo, da je bil paket puščen pri sosedu: brez imena in naslova. Izpusti tudi vsako ime ali telefonsko številko iz vrstice J&T.

## Dostava J&T Express Germany: sosedje, varna mesta in fotografije

V zgodovinah, ki jih vsebuje koda Peeka, kurir J&T naloži paket za dostavni krog in ga nato dostavi, pusti na prevzemnem mestu ali sporoči razlog neuspele dostave. Koda Peeka ne kaže predaje drugemu prevozniku: sledilnik J&T spremlja paket do dostave. Voznik pred vašimi vrati lahko dela za enega od franšiznih partnerjev J&T: spletno mesto J&T navaja, da po vsej Nemčiji išče partnerje, katerih ekipe dostavljajo pakete.

**V dostavi.** `Your package has been loaded and is on its way to you` pomeni, da je vaš paket v dostavnem krogu. V teh zgodovinah se pojavi isto jutro nekaj ur pred dostavo. Sledilnik J&T ne daje časovnega okna niti pričakovanega dneva, zato ju tudi Peek ne more prikazati.

**Nastavitve dostave.** E-poštno obvestilo o dostavi vašega paketa vsebuje povezavo do [strani z nastavitvami dostave](https://www.jtexpress.de/delivery-preference) J&T. Potrdite svojo poštno številko in nato izberite enega od načinov, ki jih J&T ponuja: prevzem s podpisom osebno, pri sosedu (navedete njegovo ime in ali živi zraven ali v vašem nadstropju) ali na recepciji oziroma odložitev brez podpisa pri vhodnih vratih, na vrtu, v poštnem nabiralniku ali v garaži. J&T pravi, da voznik upošteva vašo izbiro, kar zmanjšuje ponovne in napačne dostave, ter da se vneseni podatki uporabijo le za to dostavo. Če izberete mesto brez podpisa, stran opozori, da tveganje izgube preide na vas, takoj ko je paket tam odložen. Če status paketa izbire ne dovoljuje več, stran to sporoči.

**Fotografija dostave.** Obvestilo o zasebnosti za dokazilo o dostavi J&T navaja, da voznik fotografira paket, ko vam ga izroči ali odloži na dogovorjenem mestu, pri čemer zajame le paket in potrebni del mesta; vsakdo, ki se po naključju znajde na posnetku, je samodejno zamegljen. J&T fotografijo praviloma izbriše šest mesecev po dostavi, lahko pa jo hrani do zaključka reklamacije, vložene v tem roku, in jo pokaže pošiljatelju za rešitev reklamacije.

**Zavrnjen paket ali nenajden naslov.** Po `Delivery failed, customer refused to accept` je kurir v zgodovinah, ki jih pozna koda Peeka, paket naložil za nov krog naslednje jutro. Po `Delivery failed because the address could not be found` preverite naslov v naročilu. Če kaj manjka, na primer številka stanovanja ali ime na zvoncu, to takoj sporočite trgovini: dostavo je naročila z naslovom, ki ste ga navedli. Tudi pogosta vprašanja J&T svetujejo takojšen stik s pošiljateljem ali nakupovalno platformo: ko je paket odposlan, je možnost spremembe naslova odvisna od tega, kje je, in od pravil pošiljatelja. Neuspeli dostavi lahko sledi `Returns have begun`. Glejte [kako spremeniti naslov dostave](guide:change-delivery-address) in [zamujena dostava](guide:missed-delivery).

**Poskusi in prevzem.** Spletna stran J&T ne navaja števila poskusov dostave, roka hrambe niti ur dostave ter ne našteva paketnih točk, paketomatov ali skladišč, kjer bi lahko prevzeli paket. Ena vrstica J&T Express Germany, ki jo koda Peeka pozna, pa navaja, da je bil paket dostavljen na prevzemno mesto s podrobnostmi v e-pošti J&T. Vprašajte trgovino ali preverite sporočila o dostavi.

## Paket J&T Express zamuja, manjka ali se vrača

Trgovina je izbrala J&T, zato je pri spletnem naročilu trgovina vaš prvi stik. Po nemškem pravu pri nakupu potrošnika pri podjetju tveganje izgube ali poškodbe med prevozom nosi prodajalec, razen če ste prevoznika najeli sami in ga prodajalec prej ni imenoval.

**Sledenje se ne premika.** J&T ne objavlja rokov dostave za prejemnike. Paket s statusom »Received by carrier« ali »In transit« brez nove vrstice štiri dni dobi v Peeku oznako z datumom zadnje vrstice (»No tracking update since Mon 12 Oct«) in povezavo »Get help from J&T Express Germany«. Če se tudi potem nič ne premakne, vprašajte trgovino ali pokličite telefonsko linijo J&T s svojo številko. Več o [sledenju, ki se ne posodablja](guide:tracking-not-updating).

**Še brez sledenja.** Številka, ki je sledilnik J&T še ne pozna, je prikazana kot »Waiting for J&T Express Germany«. Trgovine pogosto ustvarijo številko, preden oddajo paket. Če J&T številke ne pozna niti po dveh dneh in nanjo ne odgovori nobena druga storitev, Peek to sporoči in doda, da se paket iz tujine lahko pojavi šele čez nekaj dni. V računu Peek se številka nato znova preveri le 3 in 7 dni po dodajanju, po 14 dneh pa ne več, razen če se paket osveži ali se odpre njegova povezava. Številko preverite pri trgovini in vprašajte, ali je bil paket res odposlan.

**Dostavljeno, vendar paketa niste prejeli.** Preberite vrstico o dostavi v Peeku: če navaja mesto, kot sta `Mailbox` ali `Garage`, poglejte tja; če piše `Left with neighbor`, vprašajte sosede ali poiščite soseda na sledilniku J&T (glejte zgoraj). Tudi pogosta vprašanja J&T prosijo, da preverite, ali je paket prevzel družinski član, sosed ali osebje stavbe. Še vedno manjka? Prijavite to na telefonsko linijo J&T in od trgovine zahtevajte vračilo kupnine ali nov paket s svojo številko za sledenje. Glejte tudi [dostavljeno, a ne prejeto](guide:delivered-not-received).

**Izgubljen, poškodovan ali vrnjen paket.** Prosite trgovino za vračilo kupnine ali zamenjavo z navedbo številke za sledenje. Pogosta vprašanja J&T ne vsebujejo obrazca za reklamacijo, roka ali odškodnine za prejemnike; roke določa nemški zakon. Po § 438 nemškega trgovinskega zakonika (HGB) prijavite vidno poškodbo najpozneje ob dostavi (dovolj je, da poveste vozniku), skrito poškodbo pa v sedmih dneh po dostavi v besedilni obliki, na primer po e-pošti na J&T; pravočasna oddaja zadošča za upoštevanje roka. Če se z J&T ne morete sporazumeti glede izgubljenega ali poškodovanega paketa, se lahko obrnete na poštni arbitražni organ agencije Bundesnetzagentur (Schlichtungsstelle Post), ki ne zaračunava pristojbine, obravnava prejemnike in pošiljatelje ter zahteva vlogo prek spletnega obrazca. Paketi velikih spletnih trgovin pa običajno potujejo pod posebnimi pogoji, ki arbitražo izključujejo; takrat se lahko še vedno obrnete na potrošniško službo za poštne zadeve pri Bundesnetzagentur (Verbraucherservice Post). Glejte [izgubljeni paketi](guide:lost-parcel), [poškodovani paketi](guide:damaged-parcel) in [vrnjeno pošiljatelju](guide:returned-to-sender).

## Podpora strankam in stik J&T Express Germany

Kanali J&T Express Germany, kot so bili prebrani na [njegovi kontaktni strani](https://www.jtexpress.de/get-help) dne 14. novembra 2026:

- **Telefon:** +49 6931090650 (iz Nemčije 069 31090650), od ponedeljka do petka med 8:00 in 20:00, ob praznikih zaprto.
- **E-pošta:** de-jtservice@jtexpress.de.
- **Klepet v živo:** »Start Chat« na angleški kontaktni strani in strani FAQ, prebrano 3. novembra 2026 (14. novembra na nemških straneh piše »Chat starten«).
- **Fotografije dostave in osebni podatki:** de-dpo@jtexpress.de (iz obvestila o zasebnosti za dokazilo o dostavi).
- **Pisarna:** J&T Express Germany GmbH, Am Giener 2, 55268 Nieder-Olm. Pravno obvestilo navaja registrirani sedež Wiesenhüttenstraße 11, 60329 Frankfurt am Main.

Pri spletnem naročilu kljub temu začnite pri trgovini: dostavo pri J&T je naročila ona. Pri naročilu s tržnice uporabite pomoč na strani naročila. Pri paketu, ki se je ustavil, Peekova povezava »Get help from J&T Express Germany« odpre kontaktno stran J&T.

## Sledenje paketom J&T Express Germany s Peekom

[Peek](/) takoj prepozna J&T Express Germany iz številke `JTDE` (»Detected carrier«), vpisane s presledki ali brez njih, z velikimi ali malimi črkami, in vpraša lastni sledilnik J&T samo s številko: brez poštne številke ali računa. Deluje tudi povezava www.jtexpress.de/tracking s `?q=` in številko; če vsebuje drugačno številko, jo Peek prebere, kot bi prilepili samo številko. Če to, kar imate, ni številka `JTDE`, jo vseeno prilepite: Peek spremlja več kot 5.500 prevoznikov. Izbira J&T Express Germany prek »Change« za drugačno obliko ne pomaga: Peek sporoči, da »doesn’t issue numbers like this one«.

Peek prikazuje status, vsak sken z natančnim časom in čas dostave. J&T vsak sken poda kot natančen trenutek, zato ga Peek prikaže v časovnem pasu vaše naprave; na peektracker.com ter v aplikacijah za iPhone in Android ga imenuje zadnja vrstica pod zgodovino (»Times are in your time zone: …«). Skeni prihajajo v angleščini J&T, tudi če jih na jtexpress.de berete v nemščini. J&T ne podaja kraja, pričakovanega dneva dostave ali teže, zato Peek ne pokaže zemljevida. Pri zelo dolgi zgodovini ohrani zadnjih 100 skenov. Povezava »Open the J&T Express Germany website« na strani paketa odpre vašo številko v sledilniku J&T.

Dokler J&T paketa ne skenira, Peek sprašuje naprej in prikazuje »Waiting for J&T Express Germany« (ali po dveh dneh prošnjo za preverjanje številke, če je J&T še ne pozna). Za J&T Express Germany Peek ne vpraša nobene sledilne storitve: vsak sken pride iz lastnega sledilnika J&T. Če sledilnik J&T pozneje za paket, ki že ima skene, odgovori brez skenov, Peek ohrani že najdene in, če to traja, zapiše »The carrier has no new scans for now. The ones already found are kept, and Peek keeps checking.«

Dokler imate paket odprt ali na dan njegove dostave z vključenimi obvestili, Peek preverja do vsakih 10 minut in do vsaki 2 minuti od 6. ure po lokalnem času na dan, ko J&T skenira paket za dostavo, dokler lastno sledenje J&T odgovarja; sicer vsako uro. Po dveh dneh brez novega skena (po 12 urah, dokler prikazuje »Received by carrier«) preverja vsako uro, po sedmih dneh brez novosti pri »Label created« pa vsakih 6 ur. Ko so obvestila za paket izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do paketa, ga Peek preverja vsakih 6 ur, tudi ko je paket že na dostavi. Obvešča vas lahko za »Every scan«, »Important steps« ali »Delivery only«. Peek ne more stopiti v stik z J&T ali trgovino namesto vas, spremeniti naslova ali naročiti nove dostave.

## Vprašanja o sledenju J&T Express Germany

### Ali je J&T Express Germany zakonit prevoznik?

Da. J&T Express Germany GmbH, registrirana v Frankfurtu ob Majni, je nemška družba skupine J&T Express, ustanovljene v Indoneziji leta 2015 in uvrščene na borzo v Hongkongu. Nemški poštni regulator Bundesnetzagentur družbo GmbH vodi v svojem registru ponudnikov poštnih storitev od 1. septembra 2026. J&T po vsej Nemčiji išče franšizne partnerje za dostavo in prevzem na zadnjem kilometru. Vsak stavek v zgornji tabeli statusov je bil prebran na dejanskih paketih J&T Express Germany.

### Kateri sosed ima moj paket J&T?

To vam pove sledilnik J&T: pod skenom dostave kliknite `Zustelldetails anzeigen` (v angleščini `Click to view delivery details`) in vnesite poštno številko dostave, da vidite ime in hišno številko soseda. Peek prikaže le `Left with neighbor`, brez imena ali naslova.

### Ali ima J&T Express v Nemčiji prevzemne točke?

Nemška spletna stran J&T ne navaja nobene, vendar ena vrstica J&T Express Germany, ki jo Peek pozna, pove, da je bil paket dostavljen na prevzemno mesto s podrobnostmi v e-pošti J&T. Na strani z nastavitvami dostave lahko zaprosite za dostavo vam, sosedu, na recepcijo ali na varno mesto na vašem naslovu.

### Zakaj moja številka za sledenje J&T ni najdena?

Preverite, ali se začne z `JTDE` in ima za tem 12 števk: številke iz drugih omrežij J&T, kot je `JTUK` v Združenem kraljestvu, niso nemške. Če je številka pravilna, J&T paketa morda še nima: njegov sledilnik odgovori `Keine Abfrageergebnisse` (`No tracking records yet`), Peek pa prikaže »Waiting for J&T Express Germany«. Če J&T številke ne pozna niti po dveh dneh in nanjo ne odgovori nobena druga storitev, vas Peek prosi, da jo preverite, izberete drugega prevoznika ali paket izbrišete. Če J&T zapisa nima niti po več dneh, vprašajte trgovino.

### Kako stopim v stik z J&T Express v Nemčiji?

Pokličite +49 6931090650 (od ponedeljka do petka, 8:00 do 20:00), uporabite klepet v živo na jtexpress.de ali pišite na de-jtservice@jtexpress.de. Pri spletnem naročilu najprej vprašajte trgovino, saj je dostavo naročila ona.

:::sources
- [J&T Express Germany: Track & Trace](https://www.jtexpress.de/tracking) – sledilnik, do 10 številk, jeziki, ponovno nalaganje skenov, sporočilo brez zapisov, podatki o sosedu za poštno številko, pet poskusov
- [J&T Express Germany: Frequently Asked Questions](https://www.jtexpress.de/faq) – številke JTDE in kje jih najti, dostavljeno a ne prejeto, napačen naslov, klepet v živo; brez rokov dostave, števila poskusov ali pravil za reklamacije
- [J&T Express Germany: Delivery Preferences](https://www.jtexpress.de/delivery-preference) – povezava v obvestilni e-pošti, preverjanje poštne številke, načini s podpisom in brez podpisa, tveganje na izbranem mestu, manj ponovnih in napačnih dostav, podatki samo za to dostavo
- [J&T Express Germany: Contact Us](https://www.jtexpress.de/get-help) – telefon, delovni čas, klepet, e-pošta, naslov pisarne
- [J&T Express Germany: Legal notice](https://www.jtexpress.de/legal-statement) – J&T Express Germany GmbH, Frankfurt ob Majni
- [J&T Express Germany: POD Privacy Policy](https://www.jtexpress.de/pod-policy) – fotografije dostave, šest mesecev, reklamacije, stik za varstvo podatkov
- [J&T Express Germany: Become Our Partner](https://www.jtexpress.de/career) – franšizni partnerji po vsej Nemčiji za dostavo in prevzem na zadnjem kilometru
- [J&T Express Germany: About Us](https://www.jtexpress.de/about) – ustanovljeno 2015 v Indoneziji, kotacija v Hongkongu
- [Universal Parcel Scraper: J&T Express Germany](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-de) – imena, oblika JTDE, povezave za sledenje, stavki sledilnika prebrani na živih paketih in njihove faze, dostavni krogi, vrste dostave, kaj je izpuščeno, stran za pomoč
- [Universal Parcel Scraper: J&T's shared tracker lookup](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – angleški stavki, natančni časi skenov, brez kraja, pričakovanega dneva ali teže, izpuščena imena in telefonske številke, 100 najnovejših skenov
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblike številk drugih omrežij J&T, brez predaje drugemu prevozniku, brez poizvedb pri sledilnih storitvah
- [Gesetze im Internet: § 475 BGB](https://www.gesetze-im-internet.de/bgb/__475.html) – tveganje prodajalca med prevozom
- [Gesetze im Internet: § 438 HGB](https://www.gesetze-im-internet.de/hgb/__438.html) – prijava poškodbe ob dostavi, skrita poškodba v sedmih dneh, besedilna oblika, pravočasno pošiljanje zadošča
- [Bundesnetzagentur: Anbieterverzeichnis Post](https://www.bundesnetzagentur.de/DE/Fachthemen/Post/Anbieterverzeichnis/PostAnbieterverzeichnis.html) – register ponudnikov poštnih storitev: J&T Express Germany GmbH, vpisana 1. septembra 2026
- [Bundesnetzagentur: Häufig gestellte Fragen zur Schlichtung Post](https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_Post/_FAQ_Schlichtung/faqSchlichtung.html) – prejemniki lahko vložijo vlogo, spletni obrazec, brez pristojbine, posebni pogoji za pakete spletnih trgovin, Verbraucherservice Post
:::
