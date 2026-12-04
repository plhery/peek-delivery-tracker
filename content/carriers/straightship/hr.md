---
title: Straightship praćenje: STRTD brojevi, statusi i dostava
description: Pratite Straightship paket u Kanadi (STRTD, STRCA, STSH): što znače ReadyForShipping i „delivered before 9:00pm“, carina i podrška.
slug: straightship-pracenje-posiljke
published: 2026-10-23
updated: 2026-11-27
---

Pratite Straightship paket u Kanadi tako da zalijepite svoj `STRTD`, `STRCA` ili `STSH` broj za praćenje u polje iznad ili na [straightship.com](https://www.straightship.com/new/). Sa sjedištem u Burnabyju u Britanskoj Kolumbiji i partnerima među kojima je SHEIN, Straightship dostavlja vlastitim vozačima (navodi da njegovih više od 85 dostavnih čvorišta pokriva 95% stanovništva Kanade); zanemarite sažetak `ReadyForShipping` koji kasni i pratite najnoviji redak povijesti (sva vremena su u UTC-u), ili se nakon neuspjelog pokušaja javite na +1 (800) 452-3304 / SS@straightship.com.

## Straightship broj za praćenje: kako izgleda

Straightship ne objavljuje format brojeva. Brojevi koje Peek prepoznaje izgledaju ovako, s izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `STRTD482910573` | STRTD i 9 znamenki. |
| `STRTD4829105736491827` | STRTD i 16 znamenki (pojavljuje se i 17). |
| `STRCA4829105736498` | STRCA i 13 znamenki. |
| `STSHYW48291057364` | STSH, dva slova i 11 znamenki. |

Mala slova i razmaci nisu važni u Peeku. Sustav praćenja Straightshipa na broj koji nema u sustavu odgovara `No results found!`: provjerite broj prema e-mailu trgovine. Uopće ne možete pronaći broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number), a za SHEIN narudžbu [praćenje SHEIN narudžbi](guide:shein-orders).

## Objašnjenje statusa praćenja Straightshipa

Praćenje Straightshipa je na engleskom. Prikazuje sažetak s poljem „Package Status“ iznad povijesti s vremenom, statusom i mjestom svakog skeniranja. Retci koje korisnici najčešće vide, okvirnim redoslijedom:

| Straightship navodi | Što to znači za vas |
| --- | --- |
| `Package information is created in the system` | Trgovina je izradila naljepnicu. Straightship još nema paket: i dalje je kod prodavača ili na putu iz Azije. |
| `Package Received with Origin Scan warehouse` | Prvo skeniranje Straightshipa u Kanadi, s gradom i pokrajinom. |
| `Package is received at a Straightship station` | Stigao je u jedno od skladišta Straightshipa. Starije stranice navode `Arrived at Facility`. |
| `Package arrived at transit station` | U tranzitnom skladištu, na putu prema vašem lokalnom skladištu. |
| `Package is in transit to a Straightship station` | Na putu između skladišta, prije onog koje dostavlja. |
| `Loading` | Utovaruje se u skladištu prije dostavne rute. Može se pojaviti dvaput u razmaku od nekoliko sekundi. |
| `Package will be delivered before 9:00pm` | Danas na dostavi. Dostava ili pokušaj dostave slijedi istoga dana. |
| `Attempted Delivery` | Vozač je pokušao, ali nije mogao dostaviti. |
| `Shipment delayed` | Kasni. Straightship ne navodi razlog u praćenju. |
| `Delivered` | Dostavljeno, s gradom i pokrajinom. |
| `Package is being returned to shipper` | Na putu natrag prodavaču. |

Dva retka o neuspjelom pokušaju govore što učiniti. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` znači da je adresa bila zatvorena; isti redak s `unable to leave package at safe location` umjesto `consignee closed` znači da vozač nije pronašao sigurno mjesto za ostavljanje paketa. Oba vas mole da pošaljete e-mail Straightshipu kako biste dogovorili sljedeću dostavu.

Tri stvari često zbunjuju:

- **Sažetak kasni.** „Package Status“ može ostati na `ReadyForShipping` (ili `Ready For Shipping`) dok se paket kreće između skladišta. Čitajte povijest: njezin najnoviji redak je ono što vrijedi. Kasnije vrijednosti su `Shipped`, `Delivered` i `ReturnedToSender`.
- **„In progress“ ne znači na dostavi.** `Delivery is in progress` i `Your order is in Progress` pojavljuju se nakon dostave koja se nije dogodila, ponekad danima kasnije i prije povrata. Pošaljite e-mail Straightshipu ako ih vidite.
- **Vremena su u UTC-u.** Praćenje ispod povijesti navodi da je svako vrijeme u Coordinated Universal Timeu. Večernje skeniranje u Kanadi zato prikazuje datum sljedećeg dana.

Paket koji se vraća još uvijek može biti skeniran u skladištu i ponovno poslan na dostavu: `Package is being returned to shipper` nije uvijek posljednji redak.

## Straightship dostava u Kanadi: tko donosi paket

Praćenje Straightshipa namijenjeno je Kanadi: naslov mu glasi „Canada B2C Shipment Tracking“. Straightship navodi da njegova vlastita dostavna mreža pokriva 95% stanovništva Kanade s više od 85 dostavnih čvorišta, a redak o izlasku na dostavu obećava dostavu prije 21 sat. Dostavlja i za [JS Express](carrier:js-express), kinesku logističku tvrtku: praćenje JS Expressa prikazuje skeniranja Straightshipa u Kanadi, a kada zapis JS Expressa sadrži broj `STRTD` ili `STRCA`, Peek provjerava i Straightship.

Za pakete koje uvozi u Kanadu iz SAD-a Straightship nudi različite mogućnosti prijevoznika za zadnju milju: vlastitu mrežu, [Canada Post](carrier:canada-post) ili [UPS](carrier:ups), uz [Purolator](carrier:purolator) na svojoj engleskoj stranici, ali FedEx na kineskoj. Koji će to biti ovisi o pošiljci. Straightship navodi da ova usluga dostavlja u roku od 6 do 10 dana i carini unutar 24 sata. Njegovo praćenje prikazuje samo vlastita skladišta Straightshipa i ne imenuje drugog prijevoznika niti drugi broj.

Straightship ne objavljuje pravila o tome koliko pokušaja čini, ostavlja li obavijest ili koliko dugo čuva nedostavljeni paket u skladištu. Ono što navodi:

- **Nakon neuspjelog pokušaja** pošaljite e-mail na SS@straightship.com, kao što traži redak praćenja, sa svojim brojem za praćenje.
- **Za promjenu adrese ili telefonskog broja** upotrijebite kontakt-obrazac i odaberite „Address and/or contact details update“.
- **Dokaz o dostavi**: praćenje prikazuje najnoviji status i fotografiju dostave kada je dostupna („and POD image (Where available)“).

## Carina za Straightship paket iz Azije

Straightship provodi carinjenje za tvrtke za koje prevozi, a njegova kineska stranica usluga navodi da može naplatiti poreze u Kanadi (`DDU`). Ako se od vas zatraži plaćanje za Straightship paket, prvo provjerite kod prodavača. SHEIN navodi da se sve njegove narudžbe za Kanadu dostavljaju s plaćenim carinama, bez carinskih naknada za vas. Drugi sustavi praćenja mogu prikazati `Customs Released` prije prvog skeniranja u Kanadi; vlastito praćenje Straightshipa to ne čini. Prije tog prvog skeniranja povijest može prikazati i `Customs Held For Examination`, dok carina pregledava paket, ili `Customs Rejected`, što nije uvijek kraj: kod jednog paketa koji je Peek pratio carina ga je pregledala i pustila dva dana kasnije. Peek oba retka prikazuje kao „At customs“; ako neki ostane danima, pitajte prodavača.

Iznos koji se plaća ovisi o vrijednosti i podrijetlu robe. Kurirom se ne plaća ništa do 20 CAD iz Kine ili bilo koje zemlje osim SAD-a i Meksika, a carina i porezi iznad toga. Iz SAD-a ili Meksika ne plaća se ništa do 40 CAD, samo porezi do 150 CAD te carina i porezi iznad toga.

Za paket koji dolazi kurirom Canada Border Services Agency (CBSA) dopušta kuriru da u vaše ime obračuna carinu i poreze. CBSA navodi da će vas kurir kontaktirati radi organiziranja plaćanja carine i poreza prije dostave i zadržati paket dok ne platite, te da su kurirove naknade za carinjenje odvojene od carine i poreza i izvan nadzora CBSA-a. CBSA vas nikada ne kontaktira telefonom, SMS-om niti e-mailom tražeći vaš Social Insurance Number ili broj kartice: takva poruka je prijevara. Što možete dugovati, izuzeća i povrati nalaze se u vodiču [paketi zadržani na carini](guide:customs).

## Straightship paket ne stiže, izgubljen je ili vraćen

**Tko postupa.** Klijenti Straightshipa su prodavači i platforme koje šalju putem njega, a ne objavljuje put reklamacije za primatelje. Za povrat novca ili novi paket obratite se trgovini; za SHEIN pogledajte [praćenje SHEIN narudžbi](guide:shein-orders).

**Zapelo prije Kanade.** `Package information is created in the system` bez ičega nakon toga znači da paket još nije stigao do Straightshipa u Kanadi. Možda je još na putu iz Azije. Pitajte prodavača kada je poslan; pogledajte [praćenje paketa iz Kine](guide:tracking-from-china).

**Bez ažuriranja u Kanadi.** Ako se danima ništa ne pomiče nakon skeniranja u skladištu ili se prikazuje `Shipment delayed`, upotrijebite kontakt-obrazac Straightshipa s opcijom „Delivery Status Enquiry“. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Označeno kao dostavljeno, ali ga nema.** Potražite fotografiju dostave u praćenju Straightshipa (nema je uvijek), zatim provjerite kod susjeda, u poštanskoj sobi zgrade i na sigurnim mjestima oko vrata. SHEIN dodaje da se u rijetkim slučajevima paket prikaže kao dostavljen do 48 sati prije nego što stigne. Potom upotrijebite „Delivered Order Not Received“ u obrascu i javite prodavaču; kod SHEIN narudžbe potražite gumb „Parcel Delivered, Not Received“ u Moje narudžbe, koji pokreće zahtjev za povrat novca. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Vraćeno.** `Package is being returned to shipper` znači da se vraća prodavaču. Zatražite od prodavača povrat novca ili ponovno slanje; pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

## Straightship kontakt i korisnička služba

Prema podacima od 14. studenoga 2026., Straightship navodi:

- **Telefon**: +1 (800) 452-3304, od ponedjeljka do petka 08:00 do 21:00 i subotom 08:00 do 16:00, Eastern time.
- **E-mail**: SS@straightship.com, adresa navedena u retcima o neuspjelim pokušajima dostave.
- **Kontakt-obrazac**: na [stranici za kontakt](https://www.straightship.com/new/contact.html), broj za praćenje je obvezan. Straightship moli da pričekate 2 radna dana na odgovor.

Za samu narudžbu, povrat novca ili povrat robe obratite se prodavaču.

## Praćenje Straightship paketa putem Peeka

[Peek](/) odmah prepoznaje Straightship po broju `STRTD` ili `STRCA` gore navedenih oblika, koje ne dijeli nijedan drugi prijevoznik u njegovu katalogu. Po broju `STSH` ne može odmah jer neki odgovaraju i brojevima Colis Privéa: Peek pita Straightship ima li paket i odabire ga kada potvrdi. Ako se Straightship ne pojavi, dodirnite „Change“ i odaberite ga pod „Fits this number“. Možete zalijepiti i poveznicu za praćenje straightship.com (`/track-your-shipment/tracking-id/` i broj). Peek kod Straightshipa prati samo ove oblike: ako putem „Change“ odaberete Straightship za drugi broj, Peek navodi da „doesn’t issue numbers like this one“. Za Straightship broj drugačijeg oblika upotrijebite vlastito praćenje Straightshipa.

Peek čita vlastito praćenje Straightshipa i prikazuje status, povijest s gradom i pokrajinom svakog skeniranja te vrijeme dostave. Vremena praćenja čita kao UTC, kako praćenje navodi, i prikazuje ih u vremenskoj zoni vašeg uređaja; na peektracker.com te u iPhone i Android aplikacijama povijest završava s „Times are in your time zone:“ i njezinim nazivom. `Package will be delivered before 9:00pm` računa se kao na dostavi, retci pokušaja kao neuspjeli pokušaji, a `Delivery is in progress` kao u tranzitu. Peek ne prikazuje očekivani datum dostave i izostavlja referencu kupca te fotografiju dostave: pogledajte ih u praćenju Straightshipa. Kako Straightship ne navodi drugog prijevoznika, Peek prati Straightship broj do kraja.

Dok imate paket otvoren, ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, ili svake 2 minute od 6:00 po pacifičkom vremenu na dan kada Straightship skenira paket za dostavu, uključujući večernje dostave, dok vlastito praćenje Straightshipa odgovara (samo putem servisa za praćenje svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na taj dan); inače svakog sata. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati putem „Every scan“, „Important steps“ ili „Delivery only“. Ne može umjesto vas kontaktirati Straightship ni prodavača.

## Pitanja o praćenju Straightshipa

### Zašto kod Straightshipa i dalje piše ReadyForShipping?

Sažetak „Package Status“ kod Straightshipa može ostati na `ReadyForShipping` (ili `Ready For Shipping`) čak i dok se paket kreće kroz skladišta u Kanadi. Uvijek čitajte najnovije skeniranje s vremenskom oznakom u povijesti ispod njega (vremena su u UTC-u).

### Što znači „Package will be delivered before 9:00pm“?

Vaš je paket danas na dostavi s vozačem Straightshipa, a dostava ili pokušaj slijedi istoga dana. Nakon neuspjelog pokušaja (`consignee closed` ili `unable to leave package at safe location`) pošaljite e-mail na SS@straightship.com sa svojim brojem za praćenje kako biste dogovorili ponovnu dostavu.

### Je li Straightship pouzdan?

Da. Straightship Solutions Limited ima sjedište u Burnabyju u Britanskoj Kolumbiji, navodi više od 85 dostavnih čvorišta koja pokrivaju 95% stanovništva Kanade, surađuje sa SHEIN-om, Canada Postom, FedExom, COSCO-om i YTO-om te nudi podršku na +1 (800) 452-3304 (pon–pet 08:00–21:00, sub 08:00–16:00 ET).

### Koliko dugo traje dostava Straightshipa?

Straightship navodi 6 do 10 dana (uz carinjenje unutar 24 sata) za svoju uslugu iz SAD-a u Kanadu i ne objavljuje fiksno vrijeme prijevoza iz Azije — pratite procjenu narudžbe u trgovini dok se ne pojavi `Package will be delivered before 9:00pm`.

### Tko dostavlja Straightship pakete?

Vlastiti vozači Straightshipa diljem Kanade kako je prikazano u praćenju; za pošiljke iz SAD-a u Kanadu Straightship kao opcije za zadnju milju navodi i Canada Post, UPS i Purolator (ili FedEx na kineskoj stranici usluga).

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Azija prema Sjevernoj Americi, vlastiti vozni park, polje za praćenje, POD slika, partneri, telefon, e-mail, radno vrijeme (pročitano 14. studenoga 2026.)
- [Straightship: About](https://www.straightship.com/new/about.html) – od vrata do vrata iz Azije u Sjevernu Ameriku
- [Straightship: Services](https://www.straightship.com/new/services.html) – vlastita mreža koja pokriva 95% stanovništva Kanade; usluga SAD–Kanada u 6 do 10 dana, carina unutar 24 sata, opcije zadnje milje: vlastita mreža, Canada Post, Purolator ili UPS; carinjenje
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – ista usluga SAD–Kanada s vlastitom mrežom, Canada Postom, FedExom ili UPS-om za zadnju milju
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – preko 85 dostavnih čvorišta, preko 500 000 Amazon paketa dnevno, Walmart i Costco (pročitano 14. studenoga 2026.)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – razlozi kontakta, broj za praćenje obvezan, 2 radna dana (pročitano 14. studenoga 2026.)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kuriri obračunavaju carinu i poreze, naknade za carinjenje izvan nadzora CBSA-a
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kurir organizira plaćanje prije dostave i zadržava paket, bez zahtjeva za SIN ili karticu
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – kurirom: 20 CAD iz drugih zemalja, 40 CAD i 150 CAD iz SAD-a i Meksika
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – narudžbe za Kanadu dostavljene s plaćenim carinama
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – označeno kao dostavljeno do 48 sati ranije, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek prikazuje, oblici brojeva, tekstovi skeniranja, napomena o UTC-u, vrijednosti sažetka, `Customs Released` na drugim sustavima, carinska zadržavanja puštena dva dana kasnije, primopredaja od JS Expressa
:::
