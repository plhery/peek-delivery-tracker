---
title: ePost Global praćenje: EPG brojevi i tko dostavlja
description: Pratite ePost Global (PPX Track / RRD) paket: EPG format od 10–15 znamenki, primopredaje "Data Received" i "In transit to", carina EU-a i lokalni dostavljači.
slug: epost-global-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

Pratite paket ePost Globala (poznatog i kao PPX Track, RR Donnelley ili RRD International Logistics) tako da zalijepite njegov `EPG` broj (`EPG` praćen s 10 do 15 znamenki) u polje iznad ili na epgtrack.com. U povijestima koje sadrži kod Peeka jedan od njegovih američkih obradnih centara skenira paket na ulazu, a zatim ga ePost Global predaje lokalnom poštanskom ili kurirskom partneru navedenom u retku `In transit to … tracking #: …` — kada Peek poznaje tog partnera, automatski prati primopredaju.

## Broj za praćenje ePost Global: kako izgleda

Peek poznaje jedan oblik za ePost Global: EPG i 10 do 15 znamenki. S izmišljenim znamenkama:

| Broj (izmišljen) | Što je to |
| --- | --- |
| `EPG482910573649182` | EPG i 15 znamenki: broj ePost Globala. |
| `EPG4829105736` | EPG i 10 znamenki: također ePost Globala, najkraći koji Peek prihvaća. |
| `EPG482910573` | Samo devet znamenki: nije oblik ePost Globala. Tri slova i devet znamenki odgovaraju [Purolatoru](carrier:purolator) i drugim prijevoznicima, među njima TNT Australiji, pa Peek pita Purolator i TNT Australiju koji poznaje broj. Ako za njega odaberete ePost Global, Peek kaže da "doesn’t issue numbers like this one". Provjerite nedostaje li znamenka. |
| `EPG4829105736491827` | 16 znamenki, jedna previše: Peek ne prepoznaje nijednog prijevoznika. Provjerite ima li viška znamenka. |
| `LZ482910576US` | Dva slova, devet znamenki i US: američki broj poštanske pošiljke. Peek imenuje [USPS](carrier:usps) za većinu onih koji počinju s C, E, L ili R. Da biste vidjeli i vlastite retke ePost Globala, dodajte EPG broj. |

Razmaci, crtice i mala slova nisu važni kad lijepite broj u Peek.

**Gdje ga pronaći.** U poruci e-pošte trgovine o otpremi ili na stranici vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number) i [formate brojeva za praćenje](guide:tracking-number-formats).

## Objašnjenje statusa praćenja ePost Global

Alat za praćenje ePost Globala navodi svaki redak s vremenom, tekstom i većinom mjestom. Njegovi vlastiti reci redom kojim ih paket susreće:

| ePost Global kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Data Received` | Trgovina je poslala ePost Globalu podatke o paketu. ePost Global još nema paket. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Dodaje se minutu nakon podataka svaki put: dio naljepnice, a ne znak da se paket kreće. | "Label created" |
| `Parcel Received and Processing` | Jedan od obradnih centara ePost Globala ima paket. Redak navodi grad i saveznu državu centra. | "Received by carrier" |
| `Parcel Shipped` | Paket je napustio obradni centar. | "In transit" |
| `In transit to … tracking #: …` | Predan partneru koji ga prevozi dalje, minutu nakon otpreme. Redak navodi uslugu partnera i daje partnerov vlastiti broj za paket. Može pisati i `In transit via …` ili `tracking#:`. | "In transit" |
| `In transit` | Ista primopredaja bez usluge ili broja. | "In transit" |

**Partnerovi reci.** Nakon primopredaje alat za praćenje ePost Globala prosljeđuje partnerove vlastite retke. Oni koje poznaje kod Peeka:

| Nakon primopredaje | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partner OSM Worldwide ima podatke o paketu. | bez promjene |
| `Arrived at OSM facility`, `Departed OSM facility` | U objektu OSM Worldwidea, zatim na izlazu iz njega. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Vlastiti dostavni partner OSM Worldwidea ima paket. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partner [ECMS Express](carrier:ecms-express) ima paket u svom izvoznom skladištu. | "In transit" |
| `Customer Information Manifested` | DAI Post, partner za Novi Zeland, ima podatke o paketu. | bez promjene |
| `Checked in at origin hub` | U čvorištu DAI Posta u Sjedinjenim Državama. | "In transit" |
| `Airline Delay` | Let kasni: kašnjenje, a ne problem s paketom. | "In transit" |
| `Collected from the airline for processing` | Skinut s leta u odredišnoj zemlji. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL preko Springa ima paket i popisao ga je za prijevoz. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL preko Springa dodao ga je u zračnu pošiljku. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | Obavijesti La Postea za paket koji PostNL dovodi u Francusku: još je na putu onamo. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Europska mreža GLS-a: paket je napustio svoje čvorište, zatim stigao u paketni centar u vašoj zemlji. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Europska mreža GLS-a: paket je danas s vozačem u dostavi. | "Out for delivery" |
| `The parcel has been delivered.` | Europska mreža GLS-a: dostavljeno. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Za paket koji dostavlja [Royal Mail](carrier:royal-mail), njegov partner u Ujedinjenom Kraljevstvu: na putu prema UK-u, u depou prije i nakon carine, zatim prema dostavnom uredu. | "In transit" |
| `Arrived in customs` | Isti partner: na britanskoj carini, u istoj minuti kada depo skenira paket. | "At customs" |
| `Ready for Collection` | Isti partner: paket vas čeka na preuzimnom mjestu. | "Ready for pickup" |

Partnerov primitak nakon `Parcel Shipped` računa se kao u prijevozu, a ne kao novi početak. Peek čita ostale partnerove retke, poput dostave, prema tekstu pravilima koja koristi za svakog prijevoznika. Redak koji ne poznaje prikazuje kako je napisan i računa kao "In transit", osim ako je paket već na dostavi ili prošao tu točku: tada status ostaje kakav je bio.

## Tko dostavlja pakete ePost Global

ePost Global navodi da njegove veze s poštama i dostavljačima zadnje milje obuhvaćaju šest kontinenata. U povijestima koje sadrži kod Peeka među partnerima su OSM Worldwide, DAI Post za Novi Zeland, ECMS Express, europska mreža GLS-a, Royal Mail u UK-u i [PostNL](carrier:postnl) preko Springa, dok [La Poste](carrier:la-poste) preuzima u Francuskoj nakon PostNL-a. Kada ePost Global ne imenuje partnera, ali daje broj poštanske pošiljke (dva slova, devet znamenki, dva slova), Peek pita poštu odredišne zemlje, kao što su [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) ili [Australia Post](carrier:australia-post): pogledajte dolje.

**Pokušaji dostave i preuzimanje.** Pokušaji i mjesto gdje neisporučeni paket čeka slijede pravila partnera: pitajte partnera s njegovim brojem. Pogledajte [propuštena dostava](guide:missed-delivery) i [nepreuzeti paketi](guide:uncollected-parcel).

**Carina u EU-u.** Roba kupljena online izvan EU-a podliježe carini od €3 po stavci za pakete vrijednosti do €150 od 1. srpnja 2026. te naknadi Unije za obradu od €2 po stavci, bez obzira na vrijednost, od 1. studenoga 2026. Stavka je roba koja dijeli tarifnu oznaku, opis i, gdje je potrebno, podrijetlo. U PDV području EU-a plaća se i uvozni PDV, osim ako je naplaćen pri kupnji putem IOSS-a. ePost Global navodi da i DDP i DDU pošiljke podliježu carini i naknadi: kod DDP-a pošiljatelj plaća troškove prije dolaska paketa, pa pri dostavi ne plaćate ništa; kod DDU-a plaćate ih pri dostavi. Njemačka više ne prihvaća DDU pošiljke, a ePost je 26. listopada isključio DDU usmjeravanje onamo. Drugdje ono što dugujete ovisi o vašoj zemlji. Pogledajte [paketi zadržani na carini](guide:customs).

## Paket ePost Global se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Kada alat za praćenje ePost Globala nema ažuriranja za broj, Peek prikazuje "Waiting for ePost Global" i nastavlja provjeravati. Provjerite broj: EPG i 10 do 15 znamenki. Ako ePost Global ni nakon dva dana ne poznaje broj i nijedan servis za praćenje ga također ne pronađe, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Ako ništa ne stigne nakon nekoliko dana, pitajte trgovinu je li paket doista poslan.

**Ništa novo nakon primopredaje.** Partner ima paket i njegovo vlastito praćenje može biti ispred ePost Globala. Peek ondje prati paket kad može (pogledajte dolje). Inače pronađite naziv i broj partnera u retku primopredaje.

**Danima nema ažuriranja.** Nakon četiri dana bez novog retka Peek označava paket danom zadnjeg retka ("No tracking update since Mon 12 Oct"), napominje da paketi često utihnu na dugim letovima, na carini ili preko vikenda (nakon tri tjedna bez novosti savjetuje da umjesto toga pitate prodavatelja) i dodaje poveznicu "Get help from ePost Global", ili partnerovu vlastitu čim Peek prati paket kod partnera čiju stranicu pomoći poznaje. Pošiljka koja je još na "Label created" ne dobiva ni napomenu ni poveznicu: Peek piše "The sender hasn’t handed it to ePost Global yet." Pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Dostavljeno, ali ništa nije stiglo.** Pitajte partnera, zatim trgovinu. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Zatražite od trgovine ili platforme povrat novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Korisnička podrška i kontakt ePost Global

Na epostglobalshipping.com ePost Global navodi besplatni broj, +1 866-784-8444, i lokalni broj, +1 310-784-8485, bez radnog vremena i bez e-pošte podrške. Njegov online asistent ePost Assist nalazi se na epostassist.epgtrack.com, a stranica za kontakt podrške ima obrazac. Za paket koji se prestao kretati Peek povezuje stranicu za kontakt podrške ePost Globala kao "Get help from ePost Global".

Za narudžbu iz trgovine najprije pitajte trgovinu: ona je naručila dostavu. Čim partner preuzme paket, o samoj dostavi pitajte partnera.

## Pratite paket ePost Global uz Peek

[Peek](/) odmah imenuje ePost Global po EPG i 10 do 15 znamenki ("Detected carrier") te pita alat za praćenje ePost Globala samo po tom broju: poštanski broj ni račun nisu potrebni. Radi i poveznica za praćenje iz alata ePost Globala ili PPX Tracka: Peek uzima broj iz nje, prvi ako poveznica sadrži više njih. Ako imate samo broj partnera, svejedno ga zalijepite: Peek prati više od 5500 prijevoznika.

Peek prikazuje status, svaki redak s njegovim mjestom, odredišnu zemlju te partnera s njegovim brojem kada ih ePost Global navede. Izostavlja traku napretka alata, poštanske brojeve i brojeve zračnih tovarnih listova. Alat ePost Globala ne navodi očekivani datum dostave, težinu ni dokaz o dostavi, pa ih ne prikazuje ni Peek. Poveznica na stranici paketa, "Open the ePost Global website", otvara broj u alatu za praćenje ePost Globala.

Alat ispisuje vremena bez vremenske zone. Peek čita `Parcel Received and Processing` i `Parcel Shipped` po satu savezne države obradnog centra, kad cijela država ima jedno vrijeme, retke GLS-a po srednjoeuropskom vremenu, a Royal Maila po britanskom vremenu, dok ostale retke čita po satu njihova mjesta ili dionice na kojoj je paket bio. Svako se vrijeme prikazuje u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android povijest završava s "Times are in your time zone:" i njezinim nazivom.

Kad ePost Global imenuje partnera kojeg Peek poznaje, kartica paketa to navodi ("Delivery with PostNL", na primjer, ili "Announced to PostNL, not received yet" dok taj partner ima samo najavu paketa, bez vlastitog skeniranja) i navodi broj partnera nakon EPG broja, ako ga ePost Global daje. Peek zatim pita i tog partnera: pod njegovim brojem ili pod EPG brojem ako ePost Global ne daje drugi. Bez navedenog partnera Peek pita poštu odredišne zemlje za broj poštanske pošiljke, kao gore, a za drugi broj jednog prijevoznika na kojeg ukazuje njegov oblik. Peek pita samo prijevoznike čije vlastito praćenje čita. Čim taj prijevoznik pokaže skeniranje barem jednako svježe kao najnovije od ePost Globala, Peek prati paket ondje i čuva povijest ePost Globala. Inače Peek ostaje uz alat ePost Globala i njegove kopije partnerovih redaka. Tako je i za paket koji dostavlja europska mreža GLS-a: ePost Global ne kaže koja ga nacionalna tvrtka GLS dostavlja.

Dok držite paket otvoren, ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, i do svake 2 minute od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu, dok god vlastiti alat ePost Globala odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Kada drugi prijevoznik preuzme dostavu, Peek prati tempo tog prijevoznika. Nakon dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati za "Every scan", "Important steps" ili "Delivery only". Peek ne može kontaktirati ePost Global ni trgovinu umjesto vas.

## Pitanja o praćenju ePost Global

### Što je PPX Track (RRD) i kako izgleda EPG broj?

PPX Track (i RR Donnelley / RRD International Logistics) drugi su nazivi koje Peekov katalog povezuje s ePost Globalom. Njegovi brojevi za praćenje su `EPG` praćen s 10 do 15 znamenki, a Peek prihvaća i poveznice za praćenje s epgtrack.com ili PPX Tracka.

### Što znači "In transit to" u praćenju ePost Global?

`In transit to … tracking #: …` (ili `In transit via …`) pojavljuje se odmah nakon `Parcel Shipped` i označava primopredaju iz američkog obradnog centra ePost Globala partneru koji vaš paket prevozi dalje, zajedno s vlastitim brojem za praćenje tog partnera.

### Zašto je moje praćenje ePost Global zapelo na "Data Received"?

`Data Received` (i `Shipment in Transit to the ePost Global Processing Center` minutu kasnije) znači samo da je trgovina poslala podatke narudžbe. ePost Global fizički nema paket sve do `Parcel Received and Processing` — pitajte trgovinu kada je poslala pošiljku.

### Tko dostavlja pakete ePost Global u mojoj zemlji?

Lokalni partner naveden na retku primopredaje ePost Globala: u povijestima koje sadrži kod Peeka među partnerima su OSM Worldwide, DAI Post (Novi Zeland), ECMS Express, europska mreža GLS-a, Royal Mail (UK), PostNL preko Springa i La Poste (Francuska), plus nacionalne pošte odredišta za međunarodne brojeve poštanskih pošiljki.

### Kako mogu kontaktirati ePost Global?

Najprije pitajte trgovinu: ona je naručila dostavu. ePost Global daje dva telefonska broja, +1 866-784-8444 i +1 310-784-8485, ali nema e-poštu podrške, a na paketu koji se prestao kretati Peekova poveznica "Get help from ePost Global" otvara stranicu za kontakt podrške ePost Globala.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 po stavci do €150 od 1. srpnja 2026., naknada Unije za obradu €2 od 1. studenoga 2026.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po stavci bez obzira na vrijednost, što je stavka
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – nazivi, oblik EPG, poveznice za praćenje, alat, tekstovi i faze, reci partnera, satovi, partner i njegov broj, odredišna zemlja, što se izostavlja, stranica pomoći
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva Purolatora i USPS-a, predaja partneru ili pošti u vašoj zemlji
:::
