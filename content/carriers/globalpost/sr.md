---
title: GlobalPost praćenje: GP brojevi i ko dostavlja
description: Pratite GlobalPost (GP…US/GB ili SDC) paket: zašto Economy staje posle carine, lokalni partneri, rokovi dostave, izgubljeni paketi i podrška.
slug: globalpost-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-05
---

Pratite paket GlobalPosta (deo Auctanea, koji koriste prodavci na ShipStationu i Stamps.comu) tako što ćete nalepiti njegov `GP` broj (`GP`, četiri slova usluge, deset cifara i `US` ili `GB` — ili stariju nalepnicu `SDC` + 15 cifara) u polje iznad ili na goglobalpost.com/tracking. GlobalPost obrađuje pakete u svojim centrima za slanje i predaje završnu dostavu lokalnoj pošti ili kuriru (prikazanom pod "Final Mile Tracking By" u alatu za praćenje); kod usluge GlobalPost Economy praćenje obično završava posle uvozne carine. Ako paket nije stigao u roku od 30 dana od slanja, prvo kontaktirajte prodavca.

## Broj za praćenje GlobalPost: kako izgleda

Peek prepoznaje sadašnje brojeve GlobalPosta po njihovom obliku: GP, četiri slova za uslugu, deset cifara, zatim US ili GB za zemlju iz koje je paket poslat. Sa izmišljenim slovima i ciframa:

| Broj (izmišljen) | Šta je to |
| --- | --- |
| `GPECON4829105736US` | GP, četiri slova, deset cifara i US: paket GlobalPosta poslat iz Sjedinjenih Država. |
| `GPSTND4829105736GB` | Isto, sa završetkom GB: poslat iz Ujedinjenog Kraljevstva. |
| `SDC482910573649182` | SDC i 15 cifara: starija nalepnica GlobalPosta. Peek ne imenuje prevoznika samo po broju: izaberite GlobalPost preko "Change". |
| `GPECON482910573US` | Samo devet cifara: Peek ne prepoznaje nijednog prevoznika. Proverite da li nedostaje cifra. |
| `LZ482910576US` | Američki broj poštanske pošiljke, a ne oblik GlobalPosta: Peek navodi [USPS](carrier:usps). Ako za njega izaberete GlobalPost, Peek kaže da "doesn’t issue numbers like this one". |

Peek zanemaruje razmake, crtice i mala slova.

**Gde ga pronaći.** U mejlu prodavca o slanju ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number) i [formate brojeva za praćenje](guide:tracking-number-formats).

**Drugi broj.** Pod "Final Mile Tracking By" alat za praćenje GlobalPosta može navesti sopstveni broj dostavne kompanije za paket i može otvoriti paket i po tom broju.

## Objašnjenje statusa praćenja GlobalPost

Alat za praćenje GlobalPosta navodi skeniranja od najnovijeg, svako sa vremenom, tekstom i uglavnom mestom, i skeniranja svojih partnera prenosi sopstvenim rečima. Redosledom kojim ih paket susreće:

| GlobalPost kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Label Created` | Prodavac je kreirao nalepnicu. Ništa se još nije pomerilo. | "Label created" |
| `Data Received` | GlobalPost ima podatke paketa od prodavca, ali ne i sam paket. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partner ga je skenirao: USPS na putu ka GlobalPostu ili pošta u vašoj zemlji. | "In transit" |
| `Arrived at GlobalPost Facility` | Centar za slanje GlobalPosta ima paket. Skeniranja USPS-a na putu tamo mogu doći prva. | "Received by carrier" ili "In transit" posle ranijeg skeniranja u prevozu |
| `Departed GlobalPost Facility` | Napustio je taj centar. | "In transit" |
| `Departed from Origin Country` | Napustio je Sjedinjene Države ili Ujedinjeno Kraljevstvo. | "In transit" |
| `In Transit`, `In-Transit` | Na putu. | "In transit" |
| `Arrived in Destination Country` | Stigao je u vašu zemlju. | "In transit" |
| `In Customs` | Na carini je u vašoj zemlji. | "At customs" |
| `Cleared Customs` | Carina ga je pustila dalje. | "In transit" |
| `Out for Delivery` | Na današnjoj ruti dostave. | "Out for delivery" |
| `Attempted Delivery` | Dostavna kompanija je pokušala; niko nije mogao da ga preuzme. | "Delivery attempted" |
| `Exception, No Action Required` | Problem pri dostavi u vašoj zemlji zbog kog ne morate ništa da radite. | "Needs attention" |
| `Delayed, No Action Required` | Kasni; sa vaše strane nema potrebe ništa da radite. | "Needs attention" |
| `Delivered` | Dostavljeno. | "Delivered" |

Red se može završiti napomenom GlobalPosta da ažuriranja praćenja mogu potrajati: tekst pre nje je status. Svaki drugi red Peek čita po njegovom tekstu pravilima koja koristi za svakog prevoznika; red koji ne poznaje prikazuje se kako je napisan.

**Povraćaji.** Alat za praćenje GlobalPosta povraćaj prikazuje kao dostavu: paket poslat nazad takođe se završava sa `Delivered`, u mestu pošiljaoca. Kada je to mesto u drugoj zemlji od vaše, Peek prikazuje "Returned to sender".

## Ko dostavlja pakete GlobalPost u vašoj zemlji

GlobalPost predaje pakete Economy i Standard poštanskom prevozniku, poput USPS-a, za put u inostranstvo. Njegove stranice ne navode dostavnog partnera po zemlji, ali alat za praćenje može, zajedno sa brojem partnera.

**Ono što praćenje prikazuje zavisi od usluge** koju je prodavac izabrao:

| Usluga | Praćenje | Carine i porezi | Vreme koje GlobalPost navodi prodavcu |
| --- | --- | --- | --- |
| Economy | u vašu zemlju, dok ne prođe carinu | plaćate vi | 10 do 14 radnih dana |
| Standard | do vaših vrata | plaćate vi | 6 do 10 radnih dana |
| Plus, Plus – Duties & Taxes Included | do vaših vrata | plaća prodavac | 5 do 8 radnih dana |
| Flat Rate (ranije Go) | do vaših vrata | u ceni prodavca | 6 do 10 radnih dana |

Iz Sjedinjenih Država Plus pokriva više od 30 zemalja, među njima Ujedinjeno Kraljevstvo, Irsku, Kanadu i Australiju; Flat Rate pokriva Kanadu, Australiju, Novi Zeland, Hongkong i Meksiko. Niste sigurni koja je? Pitajte prodavca.

**Propuštena dostava i preuzimanje.** Kompanija koja dostavlja u vašoj zemlji obavlja pokušaje i čuva propušteni paket: pitajte nju sa njenim brojem. Pogledajte [propuštena dostava](guide:missed-delivery), [nepreuzeti paketi](guide:uncollected-parcel) i stranice pošta: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Carina.** Kod usluga Economy i Standard carine i poreze plaćate vi ("Delivered Duties Unpaid"). U Irskoj i ostatku EU roba kupljena onlajn van EU podleže carini od €3 po vrsti proizvoda za pakete vrednosti do €150 od 1. jula 2026. i naknadi Unije za obradu od €2 po vrsti proizvoda, bez obzira na vrednost, od 1. novembra 2026. U PDV zoni EU plaća se i uvozni PDV, osim ako je naplaćen pri kupovini putem IOSS-a. Severna Irska računa se kao teritorija EU za carinu i PDV na robu, navodi Evropska komisija. Stranice usluga GlobalPosta ne navode kako se naplaćuje naknada od €2: pitajte prodavca da li je bila uključena u vašu cenu. Drugde pogledajte [paketi zadržani na carini](guide:customs).

## Paket GlobalPost se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Dok alat za praćenje GlobalPosta nema red za broj, Peek prikazuje "Waiting for GlobalPost" i nastavlja da proverava. Ako GlobalPost ni posle dva dana ne poznaje broj i nijedan servis za praćenje ga ne pronađe, Peek kaže: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Samo sa `Label Created` paket možda još nije stigao do GlobalPosta. Ako posle nekoliko dana ništa ne dođe, pitajte prodavca da li je poslat.

**Danima nema ažuriranja.** GlobalPost navodi da ažuriranja kod međunarodnih pošiljaka mogu potrajati i da ih vreme, praznici, štrajkovi i carina mogu usporiti. Kod Economy praćenje prestaje posle carine u vašoj zemlji. Kad paket koji je još na putu nema novo skeniranje četiri dana, Peek ga označava danom poslednjeg skeniranja ("No tracking update since Mon 12 Oct") i napomenom da paketi često utihnu na dugim letovima, na carini ili tokom vikenda; posle tri nedelje bez novosti napomena savetuje da umesto toga pitate prodavca. Napomena povezuje stranicu podrške GlobalPosta ("Get help from GlobalPost") ili stranicu pomoći dostavne kompanije, čim Peek tamo prati paket i poznaje tu stranicu. Paket koji još pokazuje "Label created" ne dobija ni napomenu ni link: Peek kaže "The sender hasn’t handed it to GlobalPost yet." Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Nije stigao posle 30 dana.** GlobalPost vas moli da kontaktirate prodavca ako paket nije stigao u roku od 30 dana od datuma slanja: prodavac to može istražiti i podneti zahtev GlobalPostu u roku od 90 dana od slanja. Zahtev traje do tri nedelje. Pogledajte [izgubljeni paketi](guide:lost-parcel).

**Dostavljeno, ali ništa nije stiglo.** Pitajte dostavnu kompaniju navedenu u praćenju, zatim prodavca. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Neisporučivo ili vraćeno.** GlobalPost navodi uobičajene uzroke: pogrešna ili nepotpuna adresa, neplaćene carine ili porezi, propuštena carinska obaveštenja, zabranjeni predmeti ili paket koji se ne može ocariniti u zemlji. Tada ga preuzima pošta odredišne zemlje: u većini slučajeva vraća se prodavcu ili čeka u lokalnoj pošti. GlobalPost ne može dati datum povraćaja i ne dobija novi broj za praćenje od pošte. Njegovi uslovi isključuju neisporučive pakete iz zahteva, pa pitajte prodavca za povraćaj novca ili novi paket. Pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

## Korisnička podrška i kontakt GlobalPost

Korisnička podrška GlobalPosta odgovara na info@goglobalpost.com i na (888) 899-1255, od ponedeljka do petka od 6:00 do 18:00 po pacifičkom vremenu (Pacific time). Njegov [obrazac za kontakt](https://www.goglobalpost.com/contact-support/) prihvata i primaoce: izaberite "Recipient" i unesite broj za praćenje. GlobalPost navodi da njegov tim podrške vidi iste informacije kao stranica za praćenje.

Za paket koji nije stigao GlobalPost vas prvo upućuje na prodavca: prodavac je naručio dostavu i podnosi eventualne zahteve. Paket iz Kine poslat putem China Posta nije pošiljka GlobalPosta, kaže GlobalPost: pitajte pošiljaoca.

## Pratite paket GlobalPost pomoću Peeka

[Peek](/) odmah imenuje GlobalPost po GP broju ("Detected carrier") i pita alat za praćenje GlobalPosta samo po tom broju: poštanski broj ni nalog nisu potrebni. Radi i link iz alata za praćenje GlobalPosta. Za stariji SDC broj izaberite GlobalPost preko "Change". Ako imate samo broj dostavne kompanije, svejedno ga nalepite: Peek prati više od 5.500 prevoznika.

Peek prikazuje status, svako skeniranje sa njegovim mestom, odredišnu zemlju i dostavnu kompaniju sa njenim brojem kada ih GlobalPost navede. Izostavlja traku napretka, mesta pošiljaoca i vaše mesto kao i poštanske brojeve. GlobalPost ne daje očekivani datum dostave, težinu ni dokaz o dostavi, pa ih ne prikazuje ni Peek. "Open the GlobalPost website" otvara broj u alatu za praćenje GlobalPosta.

Vremena GlobalPosta nemaju vremensku zonu: Peek čita svako skeniranje po satu njegovog mesta ili deonice na kojoj je paket bio i prikazuje ga u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava sa "Times are in your time zone:" i njenim nazivom.

Kad GlobalPost imenuje dostavnu kompaniju koju Peek poznaje pod tim nazivom, kartica paketa prikazuje "Delivery with" sa tom kompanijom i navodi njen broj posle GP broja, a Peek pita i tu kompaniju. Dok ta kompanija ima samo najavu paketa bez sopstvenog skeniranja, kartica umesto toga prikazuje "Announced to …, not received yet". Sa brojem ali bez kompanije koju Peek poznaje, Peek pita poštu vaše zemlje za broj poštanske pošiljke, ili jednog prevoznika na kojeg ukazuje oblik broja. Čim ta kompanija ima skeniranje barem jednako sveže kao najnovije od GlobalPosta, Peek prati paket tamo i čuva istoriju GlobalPosta.

Dok držite paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta i do svaka 2 minuta (svakih 5 kad mora da otvori alat za praćenje GlobalPosta u pregledaču) od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu, dok god sopstveni alat za praćenje GlobalPosta odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače, i posle dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), proverava svakog sata, i na svakih 6 sati posle sedam dana bez novosti na "Label created". Kad Peek prati paket kod dostavne kompanije, prati tempo te kompanije. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava za "Every scan", "Important steps" ili "Delivery only". Peek ne može da kontaktira GlobalPost ni prodavca umesto vas.

## Pitanja o praćenju GlobalPost

### Da li je GlobalPost pouzdan i kako izgleda GP broj za praćenje?

Da: GlobalPost je deo Auctanea, šalje u više od 220 zemalja putem platformi poput ShipStationa i Stamps.coma i navodi da je dostavio više od 60 miliona pošiljaka. Sadašnji brojevi imaju 18 znakova — `GP`, četiri slova za uslugu, deset cifara i `US` ili `GB` — dok starije nalepnice počinju sa `SDC` plus 15 cifara.

### Zašto je moje praćenje GlobalPost Economy stalo posle carine?

Kod GlobalPost Economy praćenje završava čim paket stigne u vašu zemlju i prođe carinu, pa paket svejedno može stići bez daljih ažuriranja. Standard, Plus i Flat Rate uključuju praćenje od vrata do vrata; proverite "Final Mile Tracking By" u alatu za praćenje GlobalPosta za eventualni broj lokalnog prevoznika.

### Ko dostavlja pakete GlobalPost u mojoj zemlji?

Lokalni poštanski ili komercijalni prevoznik u vašoj odredišnoj zemlji. Alat za praćenje GlobalPosta može prikazati prevoznika i njegov sopstveni broj za praćenje pod "Final Mile Tracking By", a Peek pita i tog prevoznika kad ga poznaje, ili poštu vaše zemlje za broj poštanske pošiljke.

### Koliko traje dostava uz GlobalPost?

GlobalPost navodi 5 do 6 dana do obližnjih zemalja i do 20 dana dalje; prodavcima navodi 10 do 14 radnih dana za Economy, 6 do 10 za Standard i Flat Rate i 5 do 8 za Plus (carine i porezi uključeni) od trenutka kad njegov centar za slanje obradi paket.

### Kako da kontaktiram GlobalPost ili prijavim nestali paket?

Pošaljite imejl na `info@goglobalpost.com`, pozovite `(888) 899-1255` (ponedeljak–petak, 6:00–18:00 Pacific time) ili upotrebite opciju "Recipient" na [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Ako paket nije stigao u roku od 30 dana od slanja, GlobalPost upućuje primaoce da prvo kontaktiraju prodavca jer prodavac podnosi zahtev u roku od 90 dana.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, kako radi, praćenje, kašnjenja, rokovi dostave, povraćaji, zahtevi, bez zahteva za neisporučive pakete
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – poređenje usluga: praćenje, carine, vremena prenosa
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – imejl, telefon, radno vreme, obrazac, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – zemlje, dostavljene pošiljke
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – alat za praćenje
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – centri za slanje, vreme prenosa kao procena
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 po vrsti proizvoda do €150, naknada Unije za obradu €2, datumi
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po vrsti proizvoda bez obzira na vrednost
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – oblici brojeva, tekstovi, dostavni partner, povraćaji, satovi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja USPS-a, predaja dostavnoj kompaniji
:::
