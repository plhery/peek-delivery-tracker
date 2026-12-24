---
title: Praćenje J&T Express Australia: JTAU brojevi i statusi
description: Prati paket J&T Express Australia: kako izgleda JTAU broj, šta znači svaki status i šta uraditi kad paket kasni, nestane ili nije dostavljen.
slug: jt-express-australia-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) je australijski ogranak J&T Expressa, paketne grupe koja stoji iza J&T-a u jugoistočnoj Aziji i Kini. Dostavlja pakete u Australiji za platforme za e-trgovinu, brendove i trgovce, uključujući porudžbine iz inostranstva kada prođu carinu. Ako je prodavnica poslala tvoju porudžbinu preko J&T-a, broj za praćenje počinje sa `JTAU`: nalepi ga u polje iznad ili ga proveri na [J&T-ovom sopstvenom praćenju](https://www.jtexpress.au/tracking). Prodavnica koja je poslala porudžbinu ima broj u mejlu o slanju ili na stranici porudžbine.

## Broj za praćenje J&T Express Australia: kako izgleda

J&T ga naziva tracking number ili waybill number. Australijski broj tovarnog lista J&T sastoji se od `JTAU` i 12 cifara, ukupno 16 znakova, a Peek za njega ne poznaje drugi oblik. Sa izmišljenim ciframa:

| Broj (izmišljeni) | Šta je to |
| --- | --- |
| `JTAU482910573649` | `JTAU` i 12 cifara: paket J&T Express Australia. Peek odmah prepoznaje J&T Express Australia. |
| `JTAU48291057364` | Jedna cifra manje. Ne odgovara obliku J&T Express Australia i Peek ne prepoznaje nijednog prevoznika: proveri da li nedostaje cifra. Ako nijedan prevoznik ne odgovori za njega, peektracker.com prikazuje "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` i 12 cifara: [J&T Express UK](carrier:j-and-t-uk), ne australijska mreža. |
| `JTDE482910573649` | `JTDE` i 12 cifara: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` i 12 cifara: [J&T Express Middle East](carrier:j-and-t-middle-east) u Saudijskoj Arabiji, UAE i Kuvajtu. |
| `JT4829105736491` | `JT` i 13 cifara: mreže J&T-a u jugoistočnoj Aziji i u Kini ([J&T Express China](carrier:j-and-t-cn)). |

Mreže J&T-a u drugim zemljama imaju svoje praćenje i svoje brojeve: samo `JTAU` pripada australijskoj mreži. Razmaci, crtice i mala slova u Peeku nisu važni: `jtau 4829 1057 3649` čita se isto kao prvi red. Katalog Peeka poznaje prevoznika i kao J&T Express (AU), J&T Express AU, J&T Australia i JT Express Australia.

**Gde ga pronaći.** U mejlu prodavnice o slanju, na stranici porudžbine u prodavnici ili na platformi za kupovinu, ili u poruci o dostavi. J&T dobija tvoje ime, adresu i kontakt podatke od pošiljaoca ili platforme na kojoj si poručio, pa ako ne možeš da pronađeš broj, pitaj prodavnicu ili pogledaj [kako pronaći broj za praćenje](guide:find-tracking-number).

**Pretraga.** Praćenje J&T-a prikazuje `No tracking records yet` za broj koji ne poznaje. Ako Peek i dalje prikazuje "Waiting for J&T Express Australia", proveri svih 16 znakova u mejlu prodavnice, pa zatim pitaj prodavnicu.

## Objašnjenje statusa praćenja J&T Express Australia

Praćenje J&T-a za svako skeniranje daje vreme i jednu rečenicu, bez depoa ili grada. Peek traži rečenice na engleskom. Ovo su redovi koje je kod Peeka video na stvarnim paketima J&T Express Australia, redosledom kojim ih paket prolazi:

| Status J&T-a | Šta znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Paket iz inostranstva prošao je carinu i J&T ga je preuzeo od carinskog posrednika. Prvo skeniranje J&T-a za uvezeni paket. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T je preuzeo paket i priprema ga za prevoz. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Stigao je u centar J&T-a, spreman za sledeću deonicu. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Napustio je centar J&T-a ka sledećoj stanici. | "In transit" |
| `Your parcel is out for delivery.` | Na putu je ka tebi na dostavu. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kurir je zatekao zgradu zatvorenom i J&T će pokušati ponovo. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Dostava nije uspela jer adresa deluje netačno, a J&T traži ispravljenu adresu. | "Delivery attempted" |
| `Your parcel has been delivered.` | Dostavljeno. | "Delivered" |

`The parcel has been picked up from customs clearance.` zvuči kao zadržavanje na carini, ali znači suprotno: carina je završena i paket je kod J&T-a. Više o paketima iz inostranstva u vodiču [carina](guide:customs).

Rečenica koja nije u ovoj tabeli prati pravila koja Peek koristi za svakog prevoznika; onu koju Peek ne prepozna prikazuje kako ju je napisao J&T i računa kao "In transit", osim ako je paket već na dostavi ili dalje od toga – tada status ostaje kakav je bio.

Na praćenju J&T-a neke rečenice završavaju se brojem korisničke službe J&T-a ili pozivom da pozoveš. Peek to izostavlja. Uklanja i sve u uglastim zagradama, telefonske brojeve, kao i imena kurira, vozača i pošiljalaca. Ko je dodao paket vidi ko je potpisao, primio ili preuzeo paket; podeljeni link prikazuje dostavu kao "Delivered", bez imena. Pošto skeniranja ne navode mesto, ni praćenje J&T-a ni Peek ne mogu da kažu u kojoj državi ili depou je paket.

## Dostava i potvrda dostave J&T Express Australia

J&T angažuje partnere za dostavu širom Australije, firme koje obavljaju dostavu na poslednjoj milji i prikupljanje. Na stvarnim paketima iza koda Peeka kurir J&T-a nosi paket na dostavu i zatim ga ili dostavi ili prijavi zašto dostava nije uspela. Kod Peeka ne pokazuje predaju drugom prevozniku: praćenje J&T-a prati paket do tvojih vrata.

**Paketi sa inostranih linija.** Linije koje prevoze pakete iz inostranstva mogu ih predati J&T-u u Australiji. [Yanwen](carrier:yanwen), kineska logistička kompanija, predaje pakete u serijama u luci dolaska, a Yanwenovo sopstveno praćenje zatim prenosi rečenice J&T-a, neke sa brojem korisničke službe J&T-a na kraju. Ako je tvoja porudžbina stigla sa Yanwen brojem, nastavi da pratiš taj broj: Peek prikazuje skeniranja J&T-a u njegovoj istoriji bez tog telefonskog broja i preuzimanje J&T-a prikazuje kao "In transit", pošto je Yanwen imao paket mnogo ranije.

**Na dostavi.** `Your parcel is out for delivery.` znači da je paket na dostavnoj ruti. Praćenje J&T-a ne daje vremenski okvir ni očekivani dan dostave, pa ih ni Peek ne može prikazati.

**Zatvorena zgrada.** `The building was closed when we arrived. We'll try again.` znači da će J&T doneti paket drugi put. Tamo gde je kod Peeka to video na stvarnom paketu, pojavilo se odmah posle izlaska na dostavu, a paket je zatim ponovo napustio tranzitni centar. Ako je zgrada danju često zatvorena, pitaj prodavnicu da li možeš da koristiš drugu adresu dostave.

**Problem sa adresom.** Posle `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` proveri adresu na porudžbini. Ako nešto nedostaje, poput broja stana ili poštanskog broja, odmah javi prodavnici: ona je ugovorila dostavu sa adresom koju si joj dao. Pogledaj [kako promeniti adresu dostave](guide:change-delivery-address) i [propuštene dostave](guide:missed-delivery).

**Pokušaji, sigurna mesta i preuzimanje.** J&T na svom sajtu ne navodi koliko puta pokušava dostavu, da li ostavlja pakete na sigurnom mestu ni koliko dugo čuva nedostavljeni paket. Među redovima J&T Express Australia koje poznaje kod Peeka nijedan ne šalje paket na mesto za preuzimanje ili paketomat. Pitaj prodavnicu ili proveri poruke o dostavi.

**Potvrda dostave.** Obaveštenje o privatnosti J&T-a opisuje šta se dešava pred tvojim vratima:

- Vozač beleži svaku dostavu ili pokušaj dostave u aplikaciji J&T-a. Zapis može sadržati fotografije paketa na mestu gde je ostavljen, datum i vreme, lokaciju vozačevog uređaja, potpis gde je potreban i beleške o dostavi.
- J&T nalaže vozačima da fotografišu paket na mestu gde ga ostavljaju, izbegavajući kad god je moguće ljude, registarske tablice i unutrašnjost domova.
- Potvrdu dostave dobijaš kao link putem SMS-a ili drugog elektronskog obaveštenja. Svako ko ima link može da ga otvori, a na njemu ne piše ime vozača.
- Ako ne želiš fotografisanje, J&T navodi da pošalješ uputstva za dostavu putem njihovog kontakta za privatnost, dataprotection@jtexpress.au.

## Paket J&T-a se ne pomera, nestao je ili je dostavljen, a nisi ga primio

Prodavnica je izabrala J&T, pa je za onlajn porudžbinu prodavnica tvoj prvi kontakt.

**Nema novih skeniranja.** Paket sa statusom "Received by carrier" ili "In transit" bez novog reda četiri dana dobija oznaku u Peeku sa danom poslednjeg reda ("No tracking update since Mon 12 Oct") i link "Get help from J&T Express Australia". Ako se ni posle toga ništa ne pomeri, obrati se prodavnici ili korisničkoj službi J&T-a (ispod), uz broj za praćenje. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Još nema praćenja.** Broj koji praćenje J&T-a još ne poznaje prikazuje se kao "Waiting for J&T Express Australia". Prodavnice često naprave broj pre nego što predaju paket. Ako J&T ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Na Peek nalogu broj se zatim ponovo proverava samo 3 i 7 dana posle dodavanja, a posle 14 dana više ne, osim ako se paket osveži ili se otvori njegov link. Proveri broj sa prodavnicom i pitaj da li je paket zaista poslat.

**Dostavljeno, ali paketa nema.** Otvori link potvrde dostave u SMS-u J&T-a i pogledaj mesto na fotografiji, zatim oko vrata, kod ukućana i komšija. Još ga nema? Javi prodavnici i J&T-u sa brojem za praćenje: obaveštenje o privatnosti J&T-a navodi da koristi te zapise za istragu nestalih, oštećenih i pogrešno dostavljenih paketa. Zatraži od prodavnice povraćaj novca ili novi paket. Pogledaj i [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** Sajt J&T-a ne navodi postupak reklamacije za primaoce. Prodavnica ili platforma takođe dobija potvrdu dostave, pa od nje zatraži povraćaj novca ili zamenu uz broj za praćenje. Pogledaj [izgubljeni paketi](guide:lost-parcel) i [oštećeni paketi](guide:damaged-parcel).

## Korisnička služba i kontakt J&T Express Australia

Kako je navedeno na [stranici za kontakt J&T-a](https://www.jtexpress.au/contact):

- **Telefon:** 13 18 18, radno vreme 08:00 do 20:00. Stranica ne navodi dane.
- **Imejl:** service@jtexpress.au.

Druga adresa na stranici namenjena je firmama (business@jtexpress.au). Obaveštenje o privatnosti J&T-a navodi da su njegov pozivni centar i pružaoci korisničke podrške u Maleziji i na Filipinima.

Za onlajn porudžbinu javi i prodavnici: ona je ugovorila dostavu sa J&T-om. Za porudžbinu preko platforme koristi pomoć na stranici porudžbine. Na paketu koji je prestao da se kreće link "Get help from J&T Express Australia" u Peeku otvara stranicu za kontakt J&T-a.

J&T može da ti pošalje SMS sa linkom ka potvrdi dostave nakon dostave, pa poruka o J&T paketu nije nužno lažna. Ako traži plaćanje ili tvoje podatke, proveri je prema vodiču [lažne SMS poruke o dostavi](guide:delivery-scam-texts) pre nego što bilo šta dodirneš.

## Praćenje paketa J&T Express Australia uz Peek

[Peek](/) odmah prepoznaje J&T Express Australia po `JTAU` broju ("Detected carrier"), upisanom sa razmacima ili bez njih, velikim ili malim slovima, i pita sopstveno praćenje J&T-a samo sa brojem: bez poštanskog broja ili naloga. Link www.jtexpress.au/tracking sa `?q=` i brojem takođe radi; ako sadrži drugu vrstu broja, Peek čita taj broj kao da si ga nalepio samostalno. Ako ono što imaš nije `JTAU` broj, svejedno ga nalepi: Peek prati više od 5 500 prevoznika. Broj `JT` sa 13 cifara odgovara mrežama J&T-a u jugoistočnoj Aziji i Kini: Peek pita J&T Express China i servise za praćenje ("Checking tracking services…"). Izbor J&T Express Australia putem "Change" za drugi oblik ne pomaže: Peek javlja da "doesn’t issue numbers like this one".

Peek prikazuje status, svako skeniranje u tačno vreme i vreme dostave. J&T daje svako skeniranje kao tačan trenutak, pa ga Peek prikazuje u vremenskoj zoni tvog uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava sa "Times are in your time zone:" i njenim nazivom. Skeniranja dolaze na engleskom jeziku J&T-a. J&T ne daje mesto, očekivani dan dostave ni težinu, pa Peek ne prikazuje mapu. Peek ne prikazuje ni potvrdu dostave J&T-a: otvori link u SMS-u J&T-a za fotografiju. Praćenje J&T-a može da prikaže i kontakt podatke kancelarije; Peek ih izostavlja. Kod veoma duge istorije zadržava najnovijih 100 skeniranja. "Open the J&T Express Australia website" na stranici paketa otvara tvoj broj u praćenju J&T-a.

Dok J&T ne skenira paket, Peek nastavlja da pita i prikazuje "Waiting for J&T Express Australia" (ili, ako J&T ni dva dana kasnije ne poznaje broj, zahtev da ga proveriš). Kada je praćenje J&T-a nedostupno ili ne poznaje broj, Peek pita servise za praćenje i prikazuje njihovu istoriju njihovim rečima.

Dok je paket otvoren ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta i na svaka 2 minuta od 6:00 po lokalnom vremenu na dan kada ga J&T skenira na dostavi, dok J&T odgovara (samo preko servisa za praćenje: svakog sata, na svaka 3 sata posle mirnog dana, do svakih 15 minuta tog dana); inače svakog sata. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Posle dva mirna dana (12 sati na "Received by carrier"), svakog sata, a na svakih 6 sati posle sedam dana na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Obaveštenja: "Every scan", "Important steps" ili "Delivery only". Peek ne može da kontaktira J&T ni prodavnicu, promeni adresu ni ponovo zakaže dostavu.

## Pitanja o praćenju J&T Express Australia

### Da li je J&T Express Australia pouzdan prevoznik?

Da. Australian Business Register navodi J&T EXPRESS AUSTRALIA PTY LTD kao australijsku privatnu kompaniju sa ABN-om (18 698 743 609) aktivnim od 4. juna 2026. i glavnim sedištem poslovanja u Novom Južnom Velsu; njeno obaveštenje o privatnosti navodi registrovanu kancelariju u Villawoodu NSW. Deo je J&T Expressa, paketne grupe listirane u Hongkongu (01519.HK) koja je počela u Indoneziji 2015. godine. Njeni brojevi za praćenje počinju sa `JTAU`, a svaka rečenica u tabeli statusa iznad pročitana je sa stvarnih paketa J&T Express Australia.

### Šta znači "picked up from customs clearance" u praćenju J&T-a?

Carina je završena. Paket je došao iz inostranstva, prošao carinu i J&T ga je preuzeo od carinskog posrednika radi dostave. To je prvo skeniranje J&T-a za uvezeni paket i Peek ga prikazuje kao "Received by carrier", ne kao zadržavanje na carini.

### Zašto moj J&T broj za praćenje nije pronađen?

Proveri da li počinje sa `JTAU` i ima 12 cifara posle toga: brojevi drugih mreža J&T-a, poput `JTUK` u Ujedinjenom Kraljevstvu, nisu australijski. Ako je broj tačan, J&T možda još nema paket: njegovo praćenje kaže `No tracking records yet`, a Peek prikazuje "Waiting for J&T Express Australia". Ako J&T ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Ako J&T ni posle nekoliko dana nema zapis, pitaj prodavnicu.

### Kako da kontaktiram J&T Express Australia?

Pozovi 13 18 18 (radno vreme 08:00 do 20:00) ili pošalji imejl na service@jtexpress.au, kako stoji na stranici za kontakt. Za onlajn porudžbinu javi i prodavnici: ona je ugovorila dostavu.

### Da li J&T Express Australia fotografiše paket pri dostavi?

Da. Njegovo obaveštenje o privatnosti navodi da vozači fotografišu paket i mesto gde su ga ostavili, a potvrdu dostave dobijaš kao link putem SMS-a ili drugog elektronskog obaveštenja.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – praćenje, tracking ili waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefon 13 18 18, radno vreme, imejl za korisnike i poslovne korisnike; platforme e-trgovine, brendovi i trgovci
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – partneri za dostavu širom Australije za dostavu na poslednjoj milji i prikupljanje
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – grupa J&T Express, 01519.HK, osnovana u Indoneziji 2015., jugoistočna Azija i Kina
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – naziv kompanije i registrovana kancelarija; podaci primaoca od pošiljalaca i platformi; potvrda dostave, fotografije i SMS link; uputstva bez fotografisanja i kontakt za privatnost; istrage; potvrda dostave pošiljaocima; pružaoci podrške u Maleziji i na Filipinima
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – nazivi, oblik JTAU, linkovi za praćenje, rečenice sa praćenja pročitane na stvarnim paketima i njihove faze, preuzimanje sa carine, neuspešne dostave, engleske rečenice, tačna vremena skeniranja, bez mesta, očekivanog dana, težine ili potvrde dostave, redovi korisničke službe, tekst u uglastim zagradama, imena posle uloge i telefonski brojevi izostavljeni, potpisnik zadržan, kontakti kancelarije, najnovijih 100 skeniranja, stranica pomoći
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici drugih mreža J&T-a, bez predaje drugom prevozniku, servisi za praćenje kao rezerva, serijska predaja Yanwena J&T-u i skeniranja J&T-a koja njegovo praćenje prenosi
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktivan ABN od 4. juna 2026., australijska privatna kompanija, glavno sedište poslovanja u NSW-u
:::
