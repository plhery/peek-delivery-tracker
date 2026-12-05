---
title: SpeedX praćenje: statusi, propuštene dostave i kontakt
description: Pratite SpeedX paket u SAD: kako izgleda SPX broj za praćenje, šta znače SpeedX statusi, pokušaji dostave, fotografije i kako doći do podrške.
slug: speedx-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

SpeedX (Speed Xpress Inc., New Hyde Park, Njujork) je dostavna kompanija poslednje milje koja donosi onlajn porudžbine na vrata u Sjedinjenim Državama. Pratite paket na [tracking.speedx.io](https://tracking.speedx.io/) ili nalepite njegov broj u polje iznad. Broj dolazi iz prodavnice u kojoj ste naručili: SpeedX pravi nalepnicu za prodavnicu, pa ga prodavnica ima pre nego što SpeedX dobije paket.

## Broj za praćenje SpeedX: format i gde ga pronaći

SpeedX kaže da svi njegovi brojevi počinju sa `SPX`. U praksi je to SPX, tri slova, a zatim 12 ili 18 cifara. Oblici, sa izmišljenim znakovima:

| Oblik (izmišljen) | Šta je to |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 slova i 12 cifara (18 znakova) |
| `SPXLGA482910573649182736` | SPX, 3 slova i 18 cifara (24 znaka) |

Peek zanemaruje mala slova i razmake.

**Gde se nalazi.** Potražite u mejlu prodavnice o slanju ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, SpeedX kaže da pitate prodavca; [pronalaženje broja za praćenje](guide:find-tracking-number) navodi druga mesta na kojima možete pogledati. SpeedX vam može slati i SMS ažuriranja kad je paket na dostavi, za šta se prijavljujete na njegovom sajtu.

**Slični brojevi.** `SPX` praćen samo ciframa ne odgovara nijednom obliku. Kao ni `SPXPH` i cifre: to je SPX Express na Filipinima, druga kompanija. Ako broj `SPX…` ima cifru previše ili premalo, uporedite ga sa mejlom prodavnice. Brojevi SpeedX-a nikada se ne preklapaju sa brojevima [UniUni](carrier:uniuni), [GOFO](carrier:gofo) ili [USPS](carrier:usps). Ako broj i dalje nije pronađen, SpeedX predlaže da proverite sa trgovcem: vaš paket možda ima druga dostavna kompanija poslednje milje.

## Šta znače statusi praćenja SpeedX

Stranica za praćenje SpeedX-a je samo na engleskom. Ovo su redovi koje paket obično susreće, redosledom.

| Status SpeedX-a | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping Label Created` | Prodavnica je napravila nalepnicu. SpeedX još nema paket. | "Label created" |
| `Pickup Requested` | Prodavnica je naručila SpeedX za preuzimanje paketa. SpeedX ga još nema. | "Label created" |
| `Parcel Picked Up` | Vozač SpeedX-a je preuzeo paket iz prodavnice. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX ga ima i sortira u prvom centru. | "In transit" |
| `In transit to destination facility` | Na putu između centara SpeedX-a. | "In transit" |
| `Processing at Transit Facility` | Sortirano u usputnom centru. | "In transit" |
| `Arrival at Destination Facility` | Stigao je u centar koji pokriva vaše područje. | "In transit" |
| `Processing at Designated Facility` | Sortirano tamo za rutu vozača. | "In transit" |
| `Out for Delivery` | Ima ga vozač i danas je na putu ka vama. | "Out for delivery" |
| `Attempted Delivery: No access` | Vozač nije mogao da dođe do vaših vrata: kapija, stambena zgrada, radovi ili loše vreme. | "Delivery attempted" |
| `Delivered` | Dostavljeno. Stranica dodaje gde je ostavljen, na primer u sobi za poštu, i fotografiju. | "Delivered" |
| `Waiting for collection from Parcelshop` | Posle ture paket je ostavljen u parcelshopu, gde čeka da ga preuzmete. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Paket je preuzet iz parcelshopa. | "Delivered" |
| `Parcel Void` | SpeedX je označio problem sa paketom. Pitajte prodavnicu. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Paket nije pronađen u sortirnom centru. Pitajte prodavnicu. | "Needs attention" |
| `Parcel Disposal` | SpeedX je prijavio problem i ne objašnjava ga. Pitajte prodavnicu šta sledi. | "Needs attention" |

Sve dok praćenje prikazuje samo `Shipping Label Created`, SpeedX nije primio paket: još je u prodavnici ili njenom skladištu.

Pokušaj može nositi i druge razloge, kao što je `Attempted Delivery:Building Closed/Weekend/Holiday` za zatvorenu firmu; Peek i to prikazuje kao "Delivery attempted". Ispod pokušaja SpeedX dodaje napomenu šta sledi: `The package is undeliverable and schedule to redelivery` znači da ide ponovo na dostavu, a `The package is undeliverable and return to facility` da se vraća u centar. Peek prikazuje napomenu posle teksta.

Kad je najnoviji događaj problem (`Parcel Void`, `Parcel Disposal`, nepronađen paket), SpeedX ga svrstava u kategoriju poput `Last Mile Intercept` ili `Last Mile Undelivered`. SpeedX ih javno ne objašnjava: pitajte prodavnicu.

## SpeedX dostava, pokušaj dostave i preuzimanje

**Paketi iz inostranstva.** SpeedX dostavlja i porudžbine poslate iz inostranstva. Njegova prekogranična usluga može da ih preuzme na velikim američkim aerodromskim čvorištima i ocarini na američkoj carini sopstvenim posredovanjem pre sortiranja u dostavnu mrežu. Za carine i ko ih plaća pogledajte [paketi zadržani na carini](guide:customs).

**Vikendi.** SpeedX dostavlja svuda gde posluje subotom od 8 do 20 časova po lokalnom vremenu, a nedeljom u nekim oblastima u isto vreme. Ne nudi vremenske termine dostave niti poruku kad je vozač u blizini.

**Potpis i fotografija.** Većina SpeedX paketa ne traži potpis; artikli sa starosnim ograničenjem poput alkohola mogu zahtevati odraslu osobu od 21 godinu ili više. Ako nikog nema kod kuće, vozač ostavlja paket i snima fotografiju. Da biste je videli, pratite paket na speedx.io i unesite svoj dostavni ZIP kod.

**Uputstva i adresa.** SpeedX prima uputstva za dostavu (šifre kapija, gde ostaviti paket, radno vreme, broj telefona) putem Milesa, svog četbota, uz vaš broj za praćenje. Dobija ih i vozač. Ne možete direktno razgovarati sa vozačem. SpeedX može promeniti ulicu ili broj stana ako čuje na vreme; za drugi grad, saveznu državu ili ZIP kod obratite se trgovcu.

**Propuštena dostava.** Ako je zabeležen pokušaj za koji mislite da nije trebalo da se desi, proverite adresu na sajtu prodavnice, zatim pošaljite ispravke ili uputstva preko četa. SpeedX kaže da bi paket tada trebalo da bude ponovo dostavljen u roku od 1 do 2 radna dana. SpeedX ne objavljuje koliko pokušaja pravi niti koliko dugo čuva paket.

**Preuzimanje.** SpeedX kaže da ne možete preuzeti paket u njegovim centrima: mora da ga dostavi. Neki paketi ipak završe u parcelshopu posle ture: tada istorija pokazuje `Waiting for collection from Parcelshop` i preuzimate paket tamo.

## SpeedX paket se ne kreće, nije dostavljen ili je izgubljen

**Ne kreće se.** SpeedX vas moli da kontaktirate prodavca ako se status nije promenio tri radna dana. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Dostavljen, ali ga nema.** Sam SpeedX kaže da se paket ponekad označi dostavljenim pre nego što stvarno stigne, ili se ostavi na neočekivanom mestu oko imanja. Proverite fotografiju dostave, zatim prednji i zadnji trem, sobu za poštu ili sanduče, garažu, bočnu stranu kuće i zaštićena mesta, i pitajte druge u domaćinstvu ili zgradi. Javite SpeedX-u preko Milesa, a zatim kontaktirajte trgovca za sledeće korake. Pogledajte i [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljen, oštećen ili pogrešna adresa.** SpeedX ne prihvata reklamacije od primalaca. Kontaktirajte trgovca radi reklamacije, povraćaja novca ili zamene sa brojem porudžbine, brojem za praćenje i eventualnim porukama; za oštećenje trgovac može tražiti fotografije. SpeedX za to ne objavljuje rok.

**Povrati.** Jednom dostavljen, povrat ide nazad preko prodavnice u kojoj ste kupili; SpeedX ne preuzima sa vaše adrese. Ako još nije dostavljen, možete zamoliti Milesa da zaustavi dostavu i SpeedX može vratiti paket trgovcu.

## Broj korisničke podrške i čet SpeedX-a

Kanali SpeedX-a za primaoce u SAD, kako su navedeni na njegovoj [stranici za podršku](https://speedx.io/customer-service-and-support/):

- **Čet:** Miles, četbot SpeedX-a, od 8 do 20 časova ET svaki dan. Otvorite praćenje, unesite svoj broj i čet se pojavljuje u donjem uglu ekrana.
- **Telefon:** 1-949-667-6769, od 9 do 21 čas EST od ponedeljka do petka i od 11 do 20 časova EST vikendom. Ista stranica takođe kaže da SpeedX nema telefonski broj i upućuje na Milesa, pa očekujte preusmeravanje na čet.
- **Imejl:** speedxops@speedx.io.

## Praćenje SpeedX paketa pomoću Peeka

[Peek](/) odmah prepoznaje SpeedX iz SPX broja bilo kog oblika, ili iz linka tracking.speedx.io sa brojem u njemu.

Čita sopstvenu stranicu za praćenje SpeedX-a i prikazuje status i svako skeniranje sa njegovim gradom na mapi u vreme koje je SpeedX zabeležio, plus vreme dostave i, kad ga stranica SpeedX-a navede, procenjeni dan dostave. Izostavlja fotografiju dostave, pa za nju pogledajte stranicu SpeedX-a. Dok je paket na putu, ruta na vašoj sopstvenoj mapi može da se završi u vašem gradu; deljeni linkovi ga ne prikazuju. Kada SpeedX doda napomenu gde je paket ostavljen, red dostave je zadržava kako je napisana; na deljenom linku prikazuje samo "Delivered". Ostali redovi prikazuju se kako ih piše SpeedX, uključujući `Out for Delivery`. Nema predaje drugom prevozniku za praćenje.

Dok držite paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, ili do svaka 2 minuta od 6:00 po lokalnom vremenu na dan kada SpeedX skenira paket za dostavu, dok god odgovara sopstveni alat SpeedX-a (samo preko servisa za praćenje, svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Može da vas obavesti kada se status promeni. Posle dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek proverava svakog sata, i na svakih 6 sati posle sedam dana bez novosti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Posle četiri dana bez novog skeniranja dok paket prikazuje "Label created", "Received by carrier" ili "In transit", Peek kaže da je utihnuo i daje link ka stranici za podršku SpeedX-a ("Get help from SpeedX"). Paket koji i dalje prikazuje "Label created" ne dobija takvu napomenu: Peek piše "The sender hasn’t handed it to SpeedX yet." Ako stranica SpeedX-a ne odgovara, drugi izvori praćenja retko drže SpeedX pakete, pa možda neće biti ništa novo dok ne odgovori.

## Pitanja o praćenju SpeedX-a

### Da li je SpeedX praćenje pouzdano?

Da. SpeedX je brend kompanije Speed Xpress Inc., dostavne kompanije poslednje milje osnovane 2022. u Njujorku koja dostavlja za onlajn prodavnice širom SAD. Recenzenti među ostalim pominju pakete sa Temua.

### Mogu li sam da preuzmem svoj SpeedX paket?

Ne od SpeedX-a: ne dozvoljava preuzimanje iz svojih centara, pa mora da dostavi paket. Ako praćenje ipak pokazuje `Waiting for collection from Parcelshop`, paket je ostavljen u parcelshopu posle ture, i preuzimate ga tamo.

### Koliko dugo SpeedX dostavlja?

SpeedX ne objavljuje rok dostave za primaoce. Pošiljaocima prodaje dostavu sledećeg dana i u roku od dva dana, a svaki procenjeni datum dolazi iz prodavnice, za koji SpeedX kaže da možda neće biti stvarni datum.

### Zašto moj broj za praćenje SpeedX ne radi?

Stranica za praćenje SpeedX-a kaže da pošiljalac možda još nije poslao podatke paketa ili je broj pogrešan. SpeedX predlaže proveru broja kod trgovca jer paket možda ima druga dostavna kompanija.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – prefiks SPX, pojmovnik, SMS, vikendi, potpis, fotografije, uputstva, promene adrese, bez preuzimanja, kašnjenja, paketi označeni dostavljenima prerano, reklamacije, povrati, telefon, imejl, radno vreme četbota
- [SpeedX: Tracking](https://tracking.speedx.io/) – tekstovi statusa, napomene, kategorije, poruka za nepoznati broj, samo engleski
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – pružalac poslednje milje, nalepnice koje pravi SpeedX, pokrivenost američkih ZIP kodova, usluge sledećeg dana i u roku od dva dana, fotografije dokaza dostave
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – paketi iz inostranstva na američkim aerodromskim čvorištima, carinsko posredovanje, sortiranje u mrežu SpeedX-a
- [SpeedX: About Us](https://speedx.io/about-us/) – osnovano 2022. u Njujorku, američki gradovi
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., adresa New Hyde Park
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – recenzenti koji pominju Temu pakete
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek čita sa SpeedX-a, šta prikazuje za svaki status i koje brojeve prepoznaje
:::
