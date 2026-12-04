---
title: Straightship praćenje: STRTD brojevi, statusi i dostava
description: Pratite Straightship paket u Kanadi (STRTD, STRCA, STSH): šta znače ReadyForShipping i „delivered before 9:00pm”, carina i podrška.
slug: straightship-pracenje-posiljke
published: 2026-10-23
updated: 2026-11-27
---

Pratite Straightship paket u Kanadi tako što ćete nalepiti svoj `STRTD`, `STRCA` ili `STSH` broj za praćenje u polje iznad ili na [straightship.com](https://www.straightship.com/new/). Sa sedištem u Bernabiju u Britanskoj Kolumbiji i partnerima među kojima je SHEIN, Straightship dostavlja sopstvenim vozačima (navodi da njegovih više od 85 dostavnih čvorišta pokriva 95% stanovništva Kanade); zanemarite sažetak `ReadyForShipping` koji kasni i pratite najnoviji red istorije (sva vremena su u UTC-u), ili se posle neuspelog pokušaja javite na +1 (800) 452-3304 / SS@straightship.com.

## Straightship broj za praćenje: kako izgleda

Straightship ne objavljuje format brojeva. Brojevi koje Peek prepoznaje izgledaju ovako, sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `STRTD482910573` | STRTD i 9 cifara. |
| `STRTD4829105736491827` | STRTD i 16 cifara (pojavljuje se i 17). |
| `STRCA4829105736498` | STRCA i 13 cifara. |
| `STSHYW48291057364` | STSH, dva slova i 11 cifara. |

Mala slova i razmaci nisu važni u Peeku. Traker Straightshipa na broj koji nema u sistemu odgovara `No results found!`: proverite broj prema imejlu prodavnice. Uopšte ne možete da pronađete broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number), a za SHEIN porudžbinu [praćenje SHEIN porudžbina](guide:shein-orders).

## Objašnjenje statusa praćenja Straightshipa

Praćenje Straightshipa je na engleskom. Prikazuje sažetak sa poljem „Package Status” iznad istorije sa vremenom, statusom i gradom svakog skeniranja. Redovi koje korisnici najčešće vide, okvirnim redosledom:

| Straightship navodi | Šta to znači za vas |
| --- | --- |
| `Package information is created in the system` | Prodavnica je napravila nalepnicu. Straightship još nema paket: i dalje je kod prodavca ili na putu iz Azije. |
| `Package Received with Origin Scan warehouse` | Prvo skeniranje Straightshipa u Kanadi, sa gradom i pokrajinom. |
| `Package is received at a Straightship station` | Stigao je u jedno od skladišta Straightshipa. Starije stranice navode `Arrived at Facility`. |
| `Package arrived at transit station` | U tranzitnom skladištu, na putu ka vašem lokalnom skladištu. |
| `Package is in transit to a Straightship station` | Na putu između skladišta, pre onog koje dostavlja. |
| `Loading` | Utovaruje se u skladištu pre dostavne rute. Može se pojaviti dvaput u razmaku od nekoliko sekundi. |
| `Package will be delivered before 9:00pm` | Danas na dostavi. Dostava ili pokušaj dostave sledi istog dana. |
| `Attempted Delivery` | Vozač je pokušao, ali nije mogao da dostavi. |
| `Shipment delayed` | Kasni. Straightship ne navodi razlog na trakeru. |
| `Delivered` | Dostavljeno, sa gradom i pokrajinom. |
| `Package is being returned to shipper` | Na putu nazad prodavcu. |

Dva reda o neuspelom pokušaju govore šta da radite. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` znači da je adresa bila zatvorena; isti red sa `unable to leave package at safe location` umesto `consignee closed` znači da vozač nije našao bezbedno mesto da ostavi paket. Oba vas mole da pošaljete imejl Straightshipu kako biste dogovorili sledeću dostavu.

Tri stvari često zbunjuju:

- **Sažetak kasni.** „Package Status” može ostati na `ReadyForShipping` (ili `Ready For Shipping`) dok se paket kreće između skladišta. Čitajte istoriju: njen najnoviji red je ono što važi. Kasnije vrednosti su `Shipped`, `Delivered` i `ReturnedToSender`.
- **„In progress” ne znači na dostavi.** `Delivery is in progress` i `Your order is in Progress` pojavljuju se posle dostave koja se nije dogodila, ponekad danima kasnije i pre povraćaja. Pošaljite imejl Straightshipu ako ih vidite.
- **Vremena su u UTC-u.** Traker ispod istorije navodi da je svako vreme u Coordinated Universal Timeu. Večernje skeniranje u Kanadi zato prikazuje datum sledećeg dana.

Paket koji se vraća i dalje može biti skeniran u skladištu i ponovo poslat na dostavu: `Package is being returned to shipper` nije uvek poslednji red.

## Straightship dostava u Kanadi: ko donosi paket

Praćenje Straightshipa namenjeno je Kanadi: naslov mu glasi „Canada B2C Shipment Tracking”. Straightship navodi da njegova sopstvena dostavna mreža pokriva 95% stanovništva Kanade sa više od 85 dostavnih čvorišta, a red o izlasku na dostavu obećava dostavu pre 21 sat. Dostavlja i za [JS Express](carrier:js-express), kinesku logističku kompaniju: praćenje JS Expressa prikazuje skeniranja Straightshipa u Kanadi, a kada zapis JS Expressa sadrži broj `STRTD` ili `STRCA`, Peek proverava i Straightship.

Za pakete koje uvozi u Kanadu iz SAD Straightship nudi različite opcije prevoznika za poslednju milju: sopstvenu mrežu, [Canada Post](carrier:canada-post) ili [UPS](carrier:ups), uz [Purolator](carrier:purolator) na svojoj engleskoj stranici, ali FedEx na kineskoj. Koji će to biti zavisi od pošiljke. Straightship navodi da ova usluga dostavlja u roku od 6 do 10 dana i carini za 24 sata. Njegov traker prikazuje samo sopstvena skladišta Straightshipa i ne imenuje drugog prevoznika niti drugi broj.

Straightship ne objavljuje pravila o tome koliko pokušaja pravi, da li ostavlja obaveštenje ili koliko dugo čuva nedostavljeni paket u skladištu. Ono što navodi:

- **Posle neuspelog pokušaja** pošaljite imejl na SS@straightship.com, kao što traži red trakera, sa svojim brojem za praćenje.
- **Za promenu adrese ili telefonskog broja** upotrebite kontakt-obrazac i izaberite „Address and/or contact details update”.
- **Dokaz o dostavi**: traker prikazuje najnoviji status i fotografiju dostave kada je dostupna („and POD image (Where available)”).

## Carina za Straightship paket iz Azije

Straightship obavlja carinjenje za firme za koje prevozi, a njegova kineska stranica usluga navodi da može naplatiti poreze u Kanadi (`DDU`). Ako se od vas zatraži plaćanje za Straightship paket, prvo proverite kod prodavca. SHEIN navodi da se sve njegove porudžbine za Kanadu dostavljaju sa plaćenim carinama, bez carinskih naknada za vas. Drugi trakeri mogu prikazati `Customs Released` pre prvog skeniranja u Kanadi; sopstveni traker Straightshipa to ne čini. Pre tog prvog skeniranja istorija može prikazati i `Customs Held For Examination`, dok carina pregleda paket, ili `Customs Rejected`, što nije uvek kraj: kod jednog paketa koji je Peek pratio carina ga je pregledala i pustila dva dana kasnije. Peek oba reda prikazuje kao „At customs”; ako neki ostane danima, pitajte prodavca.

Iznos koji se plaća zavisi od vrednosti i porekla robe. Kurirom se ne plaća ništa do 20 CAD iz Kine ili bilo koje zemlje osim SAD i Meksika, a carina i porezi iznad toga. Iz SAD ili Meksika ne plaća se ništa do 40 CAD, samo porezi do 150 CAD i carina i porezi iznad toga.

Za paket koji dolazi kurirom Canada Border Services Agency (CBSA) dozvoljava kuriru da u vaše ime obračuna carinu i poreze. CBSA navodi da će vas kurir kontaktirati radi organizovanja plaćanja carine i poreza pre dostave i zadržati paket dok ne platite, te da su kurirove naknade za carinjenje odvojene od carine i poreza i van kontrole CBSA. CBSA vas nikada ne kontaktira telefonom, SMS-om niti imejlom tražeći vaš Social Insurance Number ili broj kartice: takva poruka je prevara. Šta možete dugovati, izuzeća i povraćaji nalaze se u vodiču [paketi zadržani na carini](guide:customs).

## Straightship paket ne stiže, izgubljen je ili vraćen

**Ko postupa.** Klijenti Straightshipa su prodavci i platforme koje šalju preko njega, a ne objavljuje put reklamacije za primaoce. Za povraćaj novca ili novi paket obratite se prodavnici; za SHEIN pogledajte [praćenje SHEIN porudžbina](guide:shein-orders).

**Zaglavljeno pre Kanade.** `Package information is created in the system` bez ičega posle toga znači da paket još nije stigao do Straightshipa u Kanadi. Možda je još na putu iz Azije. Pitajte prodavca kada je poslat; pogledajte [praćenje paketa iz Kine](guide:tracking-from-china).

**Bez ažuriranja u Kanadi.** Ako se danima ništa ne pomera posle skeniranja u skladištu ili se prikazuje `Shipment delayed`, upotrebite kontakt-obrazac Straightshipa sa opcijom „Delivery Status Enquiry”. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Označeno kao dostavljeno, ali ga nema.** Potražite fotografiju dostave na trakeru Straightshipa (nema je uvek), zatim proverite kod komšija, u poštanskoj sobi zgrade i na bezbednim mestima oko vrata. SHEIN dodaje da se u retkim slučajevima paket prikaže kao dostavljen do 48 sati pre nego što stigne. Potom upotrebite „Delivered Order Not Received” u obrascu i javite prodavcu; kod SHEIN porudžbine potražite dugme „Parcel Delivered, Not Received” u Moje porudžbine, koje pokreće zahtev za povraćaj novca. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Vraćeno.** `Package is being returned to shipper` znači da se vraća prodavcu. Zatražite od prodavca povraćaj novca ili ponovno slanje; pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

## Straightship kontakt i korisnička služba

Prema podacima od 14. novembra 2026., Straightship navodi:

- **Telefon**: +1 (800) 452-3304, od ponedeljka do petka 08:00 do 21:00 i subotom 08:00 do 16:00, Eastern time.
- **Imejl**: SS@straightship.com, adresa navedena u redovima o neuspelim pokušajima dostave.
- **Kontakt-obrazac**: na [stranici za kontakt](https://www.straightship.com/new/contact.html), broj za praćenje je obavezan. Straightship moli da sačekate 2 radna dana na odgovor.

Za samu porudžbinu, povraćaj novca ili povraćaj robe obratite se prodavcu.

## Praćenje Straightship paketa pomoću Peeka

[Peek](/) odmah prepoznaje Straightship po broju `STRTD` ili `STRCA` gore navedenih oblika, koje ne deli nijedan drugi prevoznik u njegovom katalogu. Po broju `STSH` ne može odmah jer neki odgovaraju i brojevima Colis Privéa: Peek pita Straightship da li ima paket i bira ga kada potvrdi. Ako se Straightship ne pojavi, dodirnite „Change” i izaberite ga pod „Fits this number”. Možete nalepiti i link za praćenje straightship.com (`/track-your-shipment/tracking-id/` i broj). Peek kod Straightshipa prati samo ove oblike: ako putem „Change” izaberete Straightship za drugi broj, Peek navodi da „doesn’t issue numbers like this one”. Za Straightship broj drugačijeg oblika upotrebite sopstveni traker Straightshipa.

Peek čita sopstveni traker Straightshipa i prikazuje status, istoriju sa gradom i pokrajinom svakog skeniranja i vreme dostave. Vremena trakera čita kao UTC, kako traker navodi, i prikazuje ih u vremenskoj zoni vašeg uređaja; na peektracker.com i u iPhone i Android aplikacijama istorija se završava sa „Times are in your time zone:” i njenim nazivom. `Package will be delivered before 9:00pm` računa se kao na dostavi, redovi pokušaja kao neuspeli pokušaji, a `Delivery is in progress` kao u tranzitu. Peek ne prikazuje očekivani datum dostave i izostavlja referencu kupca i fotografiju dostave: pogledajte ih na trakeru Straightshipa. Kako Straightship ne navodi drugog prevoznika, Peek prati Straightship broj do kraja.

Dok vam je paket otvoren, ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, ili svaka 2 minuta od 6:00 po pacifičkom vremenu na dan kada Straightship skenira paket za dostavu, uključujući večernje dostave, dok sopstveni traker Straightshipa odgovara (samo preko servisa za praćenje svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače svakog sata. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može vas obaveštavati putem „Every scan”, „Important steps” ili „Delivery only”. Ne može umesto vas kontaktirati Straightship ni prodavca.

## Pitanja o praćenju Straightshipa

### Zašto kod Straightshipa i dalje piše ReadyForShipping?

Sažetak „Package Status” kod Straightshipa može ostati na `ReadyForShipping` (ili `Ready For Shipping`) čak i dok se paket kreće kroz skladišta u Kanadi. Uvek čitajte najnovije skeniranje sa vremenskom oznakom u istoriji ispod njega (vremena su u UTC-u).

### Šta znači „Package will be delivered before 9:00pm”?

Vaš paket je danas na dostavi sa vozačem Straightshipa, a dostava ili pokušaj sledi istog dana. Posle neuspelog pokušaja (`consignee closed` ili `unable to leave package at safe location`) pošaljite imejl na SS@straightship.com sa svojim brojem za praćenje kako biste dogovorili ponovnu dostavu.

### Da li je Straightship pouzdan?

Da. Straightship Solutions Limited ima sedište u Bernabiju u Britanskoj Kolumbiji, navodi više od 85 dostavnih čvorišta koja pokrivaju 95% stanovništva Kanade, sarađuje sa SHEIN-om, Canada Postom, FedExom, COSCO-om i YTO-om i nudi podršku na +1 (800) 452-3304 (pon–pet 08:00–21:00, sub 08:00–16:00 ET).

### Koliko dugo traje dostava Straightshipa?

Straightship navodi 6 do 10 dana (uz carinjenje za 24 sata) za svoju uslugu iz SAD u Kanadu i ne objavljuje fiksno vreme prevoza iz Azije — pratite procenu porudžbine u prodavnici dok se ne pojavi `Package will be delivered before 9:00pm`.

### Ko dostavlja Straightship pakete?

Sopstveni vozači Straightshipa širom Kanade kako je prikazano na trakeru; za pošiljke iz SAD u Kanadu Straightship kao opcije za poslednju milju navodi i Canada Post, UPS i Purolator (ili FedEx na kineskoj stranici usluga).

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Azija ka Severnoj Americi, sopstveni vozni park, polje za praćenje, POD slika, partneri, telefon, imejl, radno vreme (pročitano 14. novembra 2026.)
- [Straightship: About](https://www.straightship.com/new/about.html) – od vrata do vrata iz Azije u Severnu Ameriku
- [Straightship: Services](https://www.straightship.com/new/services.html) – sopstvena mreža koja pokriva 95% stanovništva Kanade; usluga SAD–Kanada u 6 do 10 dana, carina za 24 sata, opcije poslednje milje: sopstvena mreža, Canada Post, Purolator ili UPS; carinjenje
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – ista usluga SAD–Kanada sa sopstvenom mrežom, Canada Postom, FedExom ili UPS-om za poslednju milju
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – preko 85 dostavnih čvorišta, preko 500 000 Amazon paketa dnevno, Walmart i Costco (pročitano 14. novembra 2026.)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – razlozi kontakta, broj za praćenje obavezan, 2 radna dana (pročitano 14. novembra 2026.)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Bernabi
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kuriri obračunavaju carinu i poreze, naknade za carinjenje van kontrole CBSA
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kurir organizuje plaćanje pre dostave i zadržava paket, bez zahteva za SIN ili karticu
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – kurirom: 20 CAD iz drugih zemalja, 40 CAD i 150 CAD iz SAD i Meksika
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – porudžbine za Kanadu dostavljene sa plaćenim carinama
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – označeno kao dostavljeno do 48 sati ranije, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek prikazuje, oblici brojeva, tekstovi skeniranja, napomena o UTC-u, vrednosti sažetka, `Customs Released` na drugim trakerima, carinska zadržavanja puštena dva dana kasnije, primopredaja od JS Expressa
:::
