---
title: R+L Carriers sledenje: številke PRO, statusi in zahtevki
description: Sledite tovorni pošiljki R+L Carriers po številki PRO: oblika in kontrolna števka, Shipment Delayed in Not Found, 800-543-5589 in zahtevki.
slug: rl-carriers-sledenje-posiljki
published: 2026-12-04
updated: 2026-12-04
---

Sledite ameriški tovorni pošiljki R+L Carriers (R&L Carriers) z njeno številko PRO: devet števk ali dve črki in sedem števk, ki se končajo s kontrolno števko (včasih zapisana z vezajem ali začetnim `I`). Prilepite PRO v zgornje polje ali vnesite do 25 številk PRO oziroma ID-jev zahtevkov za prevzem na strani za sledenje pošiljkam na rlcarriers.com. Če vaš tovor zamuja, manjka ali je poškodovan, začnite pri trgovini ali pošiljatelju, ki je naročil prevoz, ali pokličite R+L Carriers na 800-543-5589.

## Številka za sledenje R+L Carriers: številka PRO

Sledenje R+L išče tovor po njegovi številki PRO. Peek zanjo pozna te oblike. Z izmišljenimi števkami:

| Številka (izmišljena) | Kaj je to |
| --- | --- |
| `48291057-3` | Devet števk, zadnja je kontrolna števka, tukaj zapisana za vezajem. |
| `482910573` | Ista številka PRO brez vezaja. |
| `RL482910-5` | Dve črki in sedem števk, zadnja je kontrolna števka. Zapisana je lahko tudi brez vezaja. |
| `I482910573` | PRO, kot ga zapiše sledenje R+L, z `I` spredaj. `I` ni del številke: Peek sprejme PRO z njim ali brez njega. |

Sledenje R+L preveri zadnjo števko, zato je mogoče ujeti napačno vpisano števko (glejte spodaj). Peek pred poizvedbo pri R+L odstrani presledke in vezaje. Njegov katalog pozna R+L Carriers tudi kot R&L Carriers, R and L Carriers in RL Carriers.

**Kje jo najdete.** V e-pošti trgovine o pošiljanju ali na strani vašega naročila; za tovor med podjetji vprašajte podjetje, ki ga je poslalo. Glejte [kako najti številko za sledenje](guide:find-tracking-number).

**Drugi prevozniki z enako obliko.** Samih devet števk ustreza tudi [TNT](carrier:tnt), TForce Freight in XPO, `I` in devet števk pa ustreza [Australia Post](carrier:australia-post). Če vaša e-pošta navaja katerega od njih, sledite tam. Več v [formatih številk za sledenje](guide:tracking-number-formats).

## Kaj pomenijo statusi sledenja R+L Carriers

Sledenje R+L povzame pošiljko nad njeno zgodovino, nato pa navede vsako vrstico z datumom in časom. Terminale imenuje po kraju in zvezni državi. Njegove vrstice nimajo kode: Peek bere njihovo besedilo. V vrstnem redu, v katerem jih pošiljka sreča, kjer pike predstavljajo kraj in zvezno državo ali terminal:

| R+L pravi | Kaj pomeni za vas | Peek prikaže |
| --- | --- | --- |
| `Picked Up in …` | R+L je prevzel tovor pri pošiljatelju, v kraju pošiljatelja. Peek prikaže celotno besedilo, vendar kraja ne vzame kot mesta vrstice. | »Received by carrier« |
| `Arrived at origin terminal` | Prispel je na terminal R+L na strani pošiljatelja. | »In transit« |
| `Departed … in route to …` | Zapustil je en terminal na poti do naslednjega ali do ciljnega terminala. | »In transit« |
| `Arrived at …` | Prispel je na vmesni terminal, imenovan po svojem kraju. | »In transit« |
| `Arrived at destination terminal` | Je na terminalu na vaši strani, zadnji postaji pred dostavo. | »In transit« |
| `Shipment Delayed` | Nekaj ga je zadržalo. Povzetek R+L takrat pošiljko označi kot zamujeno in ohrani pričakovani dan dostave. | »In transit« |
| `Delivered` | Dostavljeno. | »Delivered« |

**Povzetek.** Nad vrsticami sledenje R+L pošiljko označi kot na poti, zamujeno ali dostavljeno. Kadar je ta povzetek dlje od vrstic, se Peek ravna po povzetku: pošiljka, povzeta kot dostavljena, prikaže »Delivered«, tudi če najnovejša vrstica tega ne pravi. Ko ima sledenje povzetek, vrstic pa še ne, Peek prikaže samo status.

Peekova koda ne pozna nobenega besedila R+L za na dostavi, neuspelo dostavo, težavo ali vračilo. Druge vrstice sledijo pravilom, ki jih Peek uporablja za vsakega prevoznika. Vrstica, ki je nobeno od njih ne prebere, se vseeno prikaže tako, kot je napisana, in šteje kot novica, da se tovor premika (»In transit«); po dostavi ne spremeni ničesar. Več v [razlagi statusov sledenja](guide:tracking-statuses).

## Kako R+L Carriers dostavlja

Dokler se tovor premika, sledenje R+L poda pričakovani dan dostave, Peek pa ga prikazuje do dostave pošiljke. Sledenje R+L za dostavo ne navede nobenega drugega prevoznika in Peekova koda pošiljke nikomur ne preda.

Ta stran ne navaja ur dostave, dogovorov za dostavo, poskusov ali pravil za prevzem tovora na terminalu. Vprašajte trgovino ali podjetje, ki je naročilo prevoz, kako in kdaj pride do vaših vrat: rezervacijo pri R+L imajo oni.

## Pošiljka R+L Carriers ni najdena, zamuja, je poškodovana ali izgubljena

**Ni najdeno.** Za PRO, ki ga ne pozna, sledenje R+L odgovori `No records found for Number:` in nato PRO z `I` spredaj. Peek takrat prikaže »Waiting for R+L Carriers« za PRO, uvrščen pod R+L Carriers, in kasneje vpraša znova. Preverite vsako števko glede na e-pošto trgovine. Če je številka pravilna, vprašajte pošiljatelja, ali je R+L prevzel tovor.

**Ena števka je napačna.** Za PRO, katerega kontrolna števka se ne ujema, sledenje R+L odgovori s PRO, ki mu sledi `Pro number failed check digit validation.` Peek takrat prikaže »Check the tracking number«. Primerjajte številko, števko za števko, z e-pošto trgovine ali odpremnimi dokumenti.

**Zamuja ali se ne posodablja.** Po `Shipment Delayed` Peek ohrani pošiljko na »In transit« s pričakovanim dnem R+L. Po štirih dneh brez nove vrstice dobi pošiljka, ki prikazuje »Received by carrier« ali »In transit«, oznako z dnevom zadnje vrstice (»No tracking update since Mon 12 Oct«). Vprašajte trgovino ali pošiljatelja. Glejte [sledenje, ki se ne posodablja](guide:tracking-not-updating).

**Poškodovano, nepopolno ali izgubljeno.** Najprej povejte trgovini ali pošiljatelju: oni so naročili prevoz. Za tovor, ki ga prevozno podjetje prevaža med zveznimi državami ZDA, zvezni zakon določa ta pravila:

- Prevoznik je odgovoren za dejansko izgubo ali poškodbo tovora osebi, ki ji potrdilo ali tovorni list (bill of lading) daje pravico do povračila. Njegova odgovornost je lahko omejena na vrednost, ki jo je pošiljatelj navedel ali pisno dogovoril s prevoznikom.
- Prevoznik ne sme določiti manj kot 9 mesecev za vložitev zahtevka ali manj kot 2 leti za sodni postopek, šteto od dneva, ko pisno zavrne kateri koli del zahtevka. Dejanski rok določa tovorni list ali pogodba.
- Zahtevek je pisna vloga, vložena pri prevozniku v teh rokih, ki določa pošiljko, uveljavlja odgovornost prevoznika in zahteva določen ali določljiv denarni znesek. Opomba o škodi ali primanjkljaju na potrdilu o dostavi sama po sebi ne šteje kot zahtevek.
- Kadar jih prevoznik potrebuje, so zahtevku priloženi tovorni list, dokazilo o stroških prevoza in račun. Za celoten kos ali pošiljko, ki nikoli ni prispela, prevoznik, če izgube ne more potrditi drugače, prejme overjeno pisno izjavo prejemnika (consignee), da tovor ni prispel iz nobenega drugega vira.
- Prevoznik pisno potrdi zahtevek v 30 dneh. V 120 dneh plača, zavrne ali poda trdno pisno ponudbo; če tega ne more storiti, takrat in nato vsakih 60 dni pisno sporoči stanje zahtevka.

Če sledenje pravi `Delivered` in nič ni prišlo, glejte [dostavljeno, vendar ne prejeto](guide:delivered-not-received). Več v [poškodovani paketi](guide:damaged-parcel) in [izgubljeni paketi](guide:lost-parcel).

## Podpora strankam in stik R+L Carriers

Kot je bilo prebrano na spletnem mestu R+L Carriers 17. novembra 2026:

- **Telefon:** 800-543-5589, številka, ki jo R+L navaja na vrhu svojih strani.
- **R+L Cares:** obrazec na spletnem mestu R+L za nerešeno težavo, vprašanje ali povratno informacijo; R+L pravi, da gre neposredno k izvršnemu vodstvu.
- **Zahtevki:** spletno mesto R+L povezuje na Cargo Claims, njegova navodila za vložitev tovornega zahtevka.

R+L prevaža tovor za tistega, ki ga je naročil, zato vprašajte najprej njih: trgovino pri spletnem naročilu, podjetje pošiljatelja pri tovoru med podjetji. Oni imajo naročilo in se lahko obrnejo na R+L.

## Sledite pošiljki R+L Carriers s Peekom

Oblika devetmestne številke PRO Peeku ne pove, da pripada R+L: devet števk ustreza tudi drugim prevoznikom. Vseeno jo prilepite: Peek sledi več kot 5.500 prevoznikom. Za dve črki in sedem števk Peek takoj vpraša R+L in prikaže »R+L Carriers has this parcel.«, ko R+L pozna PRO. Za devet števk, vpisanih z vezajem pred kontrolno števko, Peek uvrsti R+L med ustrezne prevoznike in ga vpraša skupaj s TNT, TForce Freight in XPO. Peek odstrani vezaj, ko dodate številko, in za devet števk brez vezaja vpraša TNT, TForce Freight in XPO, ko številka prestane njihovo preverjanje, ne pa R+L: pritisnite »Change« in poiščite R+L Carriers po imenu. Pri pošiljki, ki ste jo že dodali, uporabite »Change carrier«. Če storitev sledenja nato pokaže gibanje tovora in navede R+L Carriers, Peek pošiljko uvrsti pod R+L in pri kasnejših preverjanjih sprašuje sledenje R+L.

Z `I` spredaj številka ustreza R+L Carriers in Australia Post: Peek vpraša R+L, ne Australia Post, in uvrsti pošiljko pod R+L, ko R+L pozna PRO. Deluje tudi povezava na stran za sledenje pošiljkam R+L s PRO v njej (`pro=`): Peek takoj navede R+L (»Detected carrier«).

Peek sprašuje sledenje R+L samo po PRO: brez računa ali poštne številke. Prikaže status, vsako vrstico (s krajem in zvezno državo terminala, ko ju vrstica navede), pričakovani dan dostave in težo v vaših enotah (R+L navaja funte). Prikaže vam ime prejemnika in, dokler je pošiljka na poti, kraj prejemnika na zemljevidu (deljena povezava izpusti oboje). Izpusti število kosov, reference, pošiljatelja, preostanek naslova prejemnika, številko tovornega lista in dokumente. Sledenje R+L Peeku ne da dokazila o dostavi. »Open the R+L Carriers website«, na strani pošiljke, odpre PRO v sledenju R+L.

Kadar sledenje R+L ni dosegljivo ali ne more prebrati pošiljke, Peek vpraša [storitve sledenja](guide:universal-tracker) in prikaže njihovo zgodovino z njihovimi besedami.

Vrstice R+L imajo datum in uro, vendar ne časovnega pasu. Peek vsako prebere po uri kraja njenega terminala, sicer zvezne države terminala (glavnega, kjer jih ima zvezna država več), sicer vrstice pred ali za njo, sicer po vzhodnem času (Eastern time), in prikaže vsak čas v časovnem pasu vaše naprave.

Peek preverja do vsakih 10 minut, dokler imate pošiljko odprto ali na dan njene dostave z vklopljenimi obvestili, dokler odgovarja lastno sledenje R+L (samo prek storitev sledenja vsako uro, vsake 3 ure po mirnem dnevu in do vsakih 15 minut na dan dostave); sicer, in takoj ko pošiljka dva dni nima nove vrstice (12 ur, dokler še prikazuje »Label created« ali »Received by carrier«), preverja vsako uro, in vsakih 6 ur po sedmih dneh brez novic pri »Label created«. Ko so obvestila za pošiljko izklopljena in v zadnji uri nihče ni odprl Peeka ali povezave do pošiljke, jo Peek preverja vsakih 6 ur, tudi ko je pošiljka že na dostavi. Obvešča vas lahko za »Every scan«, »Important steps« ali »Delivery only«. Peek ne more namesto vas stopiti v stik z R+L, trgovino ali pošiljateljem, naročiti dostave ali vložiti zahtevka.

## Vprašanja o sledenju R+L Carriers

### Kaj je številka PRO R+L Carriers in kje jo najdem?

Številka PRO je številka za sledenje tovora R+L Carriers: devet števk ali dve črki in sedem števk, pri čemer je zadnja števka kontrolna števka (včasih prikazana za vezajem ali z začetnim `I` v sledenju R+L). Dobite jo iz e-pošte trgovine o pošiljanju ali od podjetja, ki je naročilo prevoz.

### Zakaj R+L Carriers prikazuje »No records found for Number« ali napako kontrolne števke?

`Pro number failed check digit validation.` pomeni, da je bila vsaj ena števka vpisana napačno: primerjajte vsako števko z e-pošto o pošiljanju. `No records found for Number:` pomeni, da sledenje R+L še nima zapisa — preverite, ali e-pošta navaja R+L Carriers, in vprašajte pošiljatelja, ali je R+L prevzel tovor.

### Kaj pomeni »Shipment Delayed« pri sledenju R+L Carriers?

Nekaj je zadržalo tovor na poti, vrstica pa ne navede razloga. Povzetek R+L označi pošiljko kot zamujeno ob ohranitvi pričakovanega dneva dostave, Peek pa jo obdrži na »In transit« — za posodobitev vprašajte trgovino ali pošiljatelja.

### Kakšna je telefonska številka podpore strankam R+L Carriers?

Pokličite 800-543-5589 (navedeno na vrhu spletnega mesta R+L Carriers) ali oddajte obrazec R+L Cares na rlcarriers.com za nerešene težave. Pri spletnem naročilu se najprej obrnite na trgovino ali pošiljatelja, saj imata naročilo prevoza.

### Koliko časa imam za vložitev tovornega zahtevka pri R+L Carriers?

Za medzvezni tovor v ZDA zvezni zakon (49 U.S.C. 14706 in 49 CFR Part 370) prevozniku ne dovoljuje dati manj kot 9 mesecev za vložitev pisnega zahtevka ali manj kot 2 leti za tožbo po tem, ko pisno zavrne kateri koli del zahtevka, dejanski rok pa določa tovorni list ali pogodba; prevozniki morajo zahtevek potrditi v 30 dneh ter ga rešiti ali posodobiti v 120 dneh. Začnite pri tistem, ki je naročil prevoz, in preverite stran Cargo Claims podjetja R+L.

:::sources
- [Universal Parcel Scraper: R+L Carriers](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/rl-carriers) – imena, oblike PRO in `I` spredaj, povezave za sledenje, besedila sledenja in njihovi koraki, povzetek, odgovori za nenajdeno in kontrolno števko, pričakovani dan dostave, teža, ure, kaj Peek izpusti
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – prevozniki, ki si delijo oblike, brez predaje, storitve sledenja kot rezerva
- [R+L Carriers: Shipment Tracing](https://www.rlcarriers.com/freight/shipping/shipment-tracing) – številka PRO ali ID zahtevka za prevzem, do 25 številk, druge reference z MyRLC (prebrano 17. novembra 2026)
- [R+L Carriers: R+L Cares](https://www.rlcarriers.com/contact/rl-cares) – obrazec za težave, vprašanja in povratne informacije, poslan izvršnemu vodstvu R+L; 800-543-5589 na vrhu strani; povezava Cargo Claims do navodil za vložitev tovornega zahtevka (prebrano 17. novembra 2026)
- [GovInfo: 49 U.S.C. 14706, Liability of carriers under receipts and bills of lading](https://www.govinfo.gov/content/pkg/USCODE-2024-title49/html/USCODE-2024-title49-subtitleIV-partB-chap147-sec14706.htm) – odgovornost do osebe, upravičene po tovornem listu, omejena vrednost, 9 mesecev za zahtevek in 2 leti za tožbo
- [GovInfo: 49 CFR Part 370, Investigation and voluntary disposition of loss and damage claims and processing salvage](https://www.govinfo.gov/content/pkg/CFR-2025-title49-vol5/xml/CFR-2025-title49-vol5-part370.xml) – kaj vsebuje zahtevek, opombe na potrdilih o dostavi, podporni dokumenti, 30, 120 in 60 dni
:::
