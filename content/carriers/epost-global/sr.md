---
title: ePost Global praćenje: EPG brojevi i ko dostavlja
description: Pratite ePost Global (PPX Track / RRD) paket: EPG format od 10–15 cifara, primopredaje "Data Received" i "In transit to", carina EU i lokalni dostavljači.
slug: epost-global-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

Pratite paket ePost Globala (poznatog i kao PPX Track, RR Donnelley ili RRD International Logistics) tako što ćete nalepiti njegov `EPG` broj (`EPG` praćen sa 10 do 15 cifara) u polje iznad ili na epgtrack.com. U istorijama koje sadrži kod Peeka jedan od njegovih američkih centara za obradu skenira paket na ulazu, a zatim ga ePost Global predaje lokalnom poštanskom ili kurirskom partneru navedenom u redu `In transit to … tracking #: …` — kada Peek poznaje tog partnera, automatski prati primopredaju.

## Broj za praćenje ePost Global: kako izgleda

Peek poznaje jedan oblik za ePost Global: EPG i 10 do 15 cifara. Sa izmišljenim ciframa:

| Broj (izmišljen) | Šta je to |
| --- | --- |
| `EPG482910573649182` | EPG i 15 cifara: broj ePost Globala. |
| `EPG4829105736` | EPG i 10 cifara: takođe ePost Globala, najkraći koji Peek prihvata. |
| `EPG482910573` | Samo devet cifara: nije oblik ePost Globala. Tri slova i devet cifara odgovaraju [Purolatoru](carrier:purolator) i drugim prevoznicima, među njima TNT Australiji, pa Peek pita Purolator i TNT Australiju ko poznaje broj. Ako za njega izaberete ePost Global, Peek kaže da "doesn’t issue numbers like this one". Proverite da li nedostaje cifra. |
| `EPG4829105736491827` | 16 cifara, jedna previše: Peek ne prepoznaje nijednog prevoznika. Proverite da li ima suvišna cifra. |
| `LZ482910576US` | Dva slova, devet cifara i US: američki broj poštanske pošiljke. Peek navodi [USPS](carrier:usps) za većinu onih koji počinju sa C, E, L ili R. Da biste videli i sopstvene redove ePost Globala, dodajte EPG broj. |

Razmaci, crtice i mala slova nisu važni kada nalepite broj u Peek.

**Gde ga pronaći.** U mejlu prodavnice o slanju ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number) i [formate brojeva za praćenje](guide:tracking-number-formats).

## Objašnjenje statusa praćenja ePost Global

Alat za praćenje ePost Globala navodi svaki red sa vremenom, tekstom i uglavnom mestom. Njegovi sopstveni redovi redosledom kojim ih paket susreće:

| ePost Global kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Data Received` | Prodavnica je poslala ePost Globalu podatke paketa. ePost Global još nema paket. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Dodaje se minut posle podataka svaki put: deo nalepnice, ne znak da se paket kreće. | "Label created" |
| `Parcel Received and Processing` | Jedan od centara za obradu ePost Globala ima paket. Red navodi grad i saveznu državu centra. | "Received by carrier" |
| `Parcel Shipped` | Paket je napustio centar za obradu. | "In transit" |
| `In transit to … tracking #: …` | Predat partneru koji ga prevozi dalje, minut posle otpreme. Red navodi uslugu partnera i daje partnerov sopstveni broj za paket. Može pisati i `In transit via …` ili `tracking#:`. | "In transit" |
| `In transit` | Ista primopredaja bez usluge ili broja. | "In transit" |

**Redovi partnera.** Posle primopredaje alat za praćenje ePost Globala prosleđuje sopstvene redove partnera. Oni koje poznaje kod Peeka:

| Posle primopredaje | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partner OSM Worldwide ima podatke o paketu. | bez promene |
| `Arrived at OSM facility`, `Departed OSM facility` | U objektu OSM Worldwidea, zatim na izlazu iz njega. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Sopstveni dostavni partner OSM Worldwidea ima paket. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partner [ECMS Express](carrier:ecms-express) ima paket u svom izvoznom skladištu. | "In transit" |
| `Customer Information Manifested` | DAI Post, partner za Novi Zeland, ima podatke o paketu. | bez promene |
| `Checked in at origin hub` | U čvorištu DAI Posta u Sjedinjenim Državama. | "In transit" |
| `Airline Delay` | Let kasni: kašnjenje, ne problem sa paketom. | "In transit" |
| `Collected from the airline for processing` | Skinut sa leta u odredišnoj zemlji. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL preko Springa ima paket i uvrstio ga je za prevoz. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL preko Springa dodao ga je u vazdušnu pošiljku. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | Obaveštenja La Postea za paket koji PostNL donosi u Francusku: još je na putu tamo. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | Evropska mreža GLS-a: paket je napustio svoje čvorište, zatim stigao u paketni centar u vašoj zemlji. | "In transit" |
| `The parcel is expected to be delivered during the day.` | Evropska mreža GLS-a: paket je danas sa vozačem na dostavi. | "Out for delivery" |
| `The parcel has been delivered.` | Evropska mreža GLS-a: dostavljeno. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Za paket koji dostavlja [Royal Mail](carrier:royal-mail), njegov partner u Ujedinjenom Kraljevstvu: na putu za UK, u depou pre i posle carine, zatim ka dostavnoj pošti. | "In transit" |
| `Arrived in customs` | Isti partner: na britanskoj carini, u istom minutu kada depo skenira paket. | "At customs" |
| `Ready for Collection` | Isti partner: paket vas čeka na mestu za preuzimanje. | "Ready for pickup" |

Partnerov prijem posle `Parcel Shipped` računa se kao u tranzitu, a ne kao novi početak. Peek čita ostale redove partnera, kao što je dostava, po njihovom tekstu pravilima koja koristi za svakog prevoznika. Red koji ne poznaje prikazuje kako je napisan i računa kao "In transit", osim ako je paket već na dostavi ili prošao tu tačku: tada status ostaje kakav je bio.

## Ko dostavlja pakete ePost Global

ePost Global navodi da njegovi odnosi sa poštama i kuririma poslednje milje obuhvataju šest kontinenata. U istorijama koje sadrži kod Peeka među partnerima su OSM Worldwide, DAI Post za Novi Zeland, ECMS Express, evropska mreža GLS-a, Royal Mail u UK i [PostNL](carrier:postnl) preko Springa, dok [La Poste](carrier:la-poste) preuzima u Francuskoj posle PostNL-a. Kada ePost Global ne imenuje partnera, ali daje broj poštanske pošiljke (dva slova, devet cifara, dva slova), Peek pita poštu odredišne zemlje, poput [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) ili [Australia Post](carrier:australia-post): pogledajte ispod.

**Pokušaji dostave i preuzimanje.** Pokušaji i mesto gde neisporučeni paket čeka slede pravila partnera: pitajte partnera sa njegovim brojem. Pogledajte [propuštena dostava](guide:missed-delivery) i [nepreuzeti paketi](guide:uncollected-parcel).

**Carina u EU.** Roba kupljena onlajn van EU podleže carini od €3 po stavci za pakete vrednosti do €150 od 1. jula 2026. i naknadi Unije za obradu od €2 po stavci, bez obzira na vrednost, od 1. novembra 2026. Stavka je roba koja deli tarifno svrstavanje, opis i, gde je potrebno, poreklo. U PDV zoni EU plaća se i uvozni PDV, osim ako je naplaćen pri kupovini putem IOSS-a. ePost Global navodi da i DDP i DDU pošiljke jednako duguju carinu i naknadu: kod DDP-a pošiljalac plaća troškove pre dolaska paketa, pa pri dostavi ne plaćate ništa; kod DDU-a ih plaćate pri dostavi. Nemačka više ne prihvata DDU pošiljke, a ePost je 26. oktobra isključio DDU usmeravanje tamo. Drugde ono što dugujete zavisi od vaše zemlje. Pogledajte [paketi zadržani na carini](guide:customs).

## Paket ePost Global se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Kada alat za praćenje ePost Globala nema ažuriranja za broj, Peek prikazuje "Waiting for ePost Global" i nastavlja da proverava. Proverite broj: EPG i 10 do 15 cifara. Ako ePost Global ni posle dva dana ne poznaje broj i nijedan servis za praćenje ga takođe ne pronađe, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Ako ništa ne stigne posle nekoliko dana, pitajte prodavnicu da li je paket zaista poslat.

**Ništa novo posle primopredaje.** Partner ima paket i njegovo sopstveno praćenje može biti ispred ePost Globala. Peek tamo prati paket kad može (pogledajte ispod). Inače pronađite naziv i broj partnera u redu primopredaje.

**Danima nema ažuriranja.** Posle četiri dana bez novog reda Peek označava paket danom poslednjeg reda ("No tracking update since Mon 12 Oct"), napominje da paketi često utihnu na dugim letovima, na carini ili tokom vikenda (posle tri nedelje bez novosti savetuje da umesto toga pitate prodavca) i dodaje link "Get help from ePost Global", ili partnerov sopstveni čim Peek prati paket kod partnera čiju stranicu pomoći poznaje. Pošiljka koja je još na "Label created" ne dobija ni napomenu ni link: Peek piše "The sender hasn’t handed it to ePost Global yet." Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Dostavljeno, ali ništa nije stiglo.** Pitajte partnera, zatim prodavnicu. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Zatražite od prodavnice ili platforme povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Korisnička podrška i kontakt ePost Global

Na epostglobalshipping.com ePost Global navodi besplatni broj, +1 866-784-8444, i lokalni broj, +1 310-784-8485, bez radnog vremena i bez imejla podrške. Njegov onlajn asistent ePost Assist je na epostassist.epgtrack.com, a stranica za kontakt podrške ima obrazac. Za paket koji je prestao da se kreće Peek povezuje stranicu za kontakt podrške ePost Globala kao "Get help from ePost Global".

Za porudžbinu iz prodavnice prvo pitajte prodavnicu: ona je naručila dostavu. Čim partner preuzme paket, o samoj dostavi pitajte partnera.

## Pratite paket ePost Global pomoću Peeka

[Peek](/) odmah prepoznaje ePost Global po EPG i 10 do 15 cifara ("Detected carrier") i pita alat za praćenje ePost Globala samo po tom broju: poštanski broj ni nalog nisu potrebni. Radi i link za praćenje iz alata ePost Globala ili PPX Tracka: Peek uzima broj iz njega, prvi ako link sadrži više njih. Ako imate samo broj partnera, svejedno ga nalepite: Peek prati više od 5.500 prevoznika.

Peek prikazuje status, svaki red sa njegovim mestom, odredišnu zemlju i partnera sa njegovim brojem kada ih ePost Global navede. Izostavlja traku napretka alata, poštanske brojeve i brojeve vazdušnih tovarnih listova. Alat ePost Globala ne daje očekivani datum dostave, težinu ni dokaz o dostavi, pa ih ne prikazuje ni Peek. Link na stranici paketa, "Open the ePost Global website", otvara broj u alatu za praćenje ePost Globala.

Alat ispisuje vremena bez vremenske zone. Peek čita `Parcel Received and Processing` i `Parcel Shipped` po satu savezne države centra za obradu, kad cela država koristi jedno vreme, redove GLS-a po srednjoevropskom vremenu, a Royal Maila po britanskom vremenu, dok ostale redove čita po satu njihovog mesta ili deonice na kojoj je paket bio. Svako vreme se prikazuje u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava sa "Times are in your time zone:" i njenim nazivom.

Kad ePost Global imenuje partnera kojeg Peek poznaje, kartica paketa to navodi ("Delivery with PostNL", na primer, ili "Announced to PostNL, not received yet" dok taj partner ima samo najavu paketa bez sopstvenog skeniranja) i navodi broj partnera posle EPG broja, ako ga ePost Global daje. Peek zatim pita i tog partnera: pod njegovim brojem ili pod EPG brojem ako ePost Global ne daje drugi. Bez navedenog partnera Peek pita poštu odredišne zemlje za broj poštanske pošiljke, kao gore, a za drugi broj jednog prevoznika na kojeg ukazuje njegov oblik. Peek pita samo prevoznike čije sopstveno praćenje čita. Čim taj prevoznik pokaže skeniranje barem jednako sveže kao najnovije od ePost Globala, Peek prati paket tamo i čuva istoriju ePost Globala. Inače Peek ostaje uz alat ePost Globala i njegove kopije redova partnera. Tako je i za paket koji dostavlja evropska mreža GLS-a: ePost Global ne kaže koja ga nacionalna kompanija GLS dostavlja.

Dok držite paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, i do svaka 2 minuta od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu, dok god sopstveni alat ePost Globala odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Kada drugi prevoznik preuzme dostavu, Peek prati tempo tog prevoznika. Posle dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek proverava svakog sata, i na svakih 6 sati posle sedam dana bez novosti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava za "Every scan", "Important steps" ili "Delivery only". Peek ne može da kontaktira ePost Global ni prodavnicu umesto vas.

## Pitanja o praćenju ePost Global

### Šta je PPX Track (RRD) i kako izgleda EPG broj?

PPX Track (i RR Donnelley / RRD International Logistics) drugi su nazivi koje Peekov katalog povezuje sa ePost Globalom. Njegovi brojevi za praćenje su `EPG` praćen sa 10 do 15 cifara, a Peek prihvata i linkove za praćenje sa epgtrack.com ili PPX Tracka.

### Šta znači "In transit to" u praćenju ePost Global?

`In transit to … tracking #: …` (ili `In transit via …`) pojavljuje se odmah posle `Parcel Shipped` i označava primopredaju iz američkog centra za obradu ePost Globala partneru koji vaš paket prevozi dalje, zajedno sa sopstvenim brojem za praćenje tog partnera.

### Zašto je moje praćenje ePost Global zaglavljeno na "Data Received"?

`Data Received` (i `Shipment in Transit to the ePost Global Processing Center` minut kasnije) znači samo da je prodavnica prosledila podatke porudžbine. ePost Global fizički nema paket sve do `Parcel Received and Processing` — pitajte prodavnicu kada je poslala pošiljku.

### Ko dostavlja pakete ePost Global u mojoj zemlji?

Lokalni partner naveden na redu primopredaje ePost Globala: u istorijama koje sadrži kod Peeka među partnerima su OSM Worldwide, DAI Post (Novi Zeland), ECMS Express, evropska mreža GLS-a, Royal Mail (UK), PostNL preko Springa i La Poste (Francuska), plus nacionalne pošte odredišta za međunarodne brojeve poštanskih pošiljki.

### Kako da kontaktiram ePost Global?

Prvo pitajte prodavnicu: ona je naručila dostavu. ePost Global daje dva telefonska broja, +1 866-784-8444 i +1 310-784-8485, ali nema imejl podrške, a na paketu koji je prestao da se kreće Peekov link "Get help from ePost Global" otvara stranicu za kontakt podrške ePost Globala.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 po stavci do €150 od 1. jula 2026, naknada Unije za obradu €2 od 1. novembra 2026.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po stavci bez obzira na vrednost, šta je stavka
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – nazivi, oblik EPG, linkovi za praćenje, alat, tekstovi i faze, redovi partnera, satovi, partner i njegov broj, odredišna zemlja, šta se izostavlja, stranica pomoći
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva Purolatora i USPS-a, predaja partneru ili pošti u vašoj zemlji
:::
