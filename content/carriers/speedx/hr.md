---
title: SpeedX praćenje: statusi, propuštene dostave i kontakt
description: Pratite SpeedX paket u SAD-u: kako izgleda SPX broj za praćenje, što znače SpeedX statusi, pokušaji dostave, fotografije i kako doći do podrške.
slug: speedx-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

SpeedX (Speed Xpress Inc., New Hyde Park, New York) je dostavna tvrtka zadnje milje koja donosi internetske narudžbe na vrata u Sjedinjenim Državama. Pratite paket na [tracking.speedx.io](https://tracking.speedx.io/) ili zalijepite njegov broj u polje iznad. Broj dolazi iz trgovine u kojoj ste naručili: SpeedX izrađuje naljepnicu za trgovinu, pa ga trgovina ima prije nego što SpeedX dobije paket.

## Broj za praćenje SpeedX: format i gdje ga pronaći

SpeedX kaže da svi njegovi brojevi počinju sa `SPX`. U praksi je to SPX, tri slova, a zatim 12 ili 18 znamenki. Oblici, s izmišljenim znakovima:

| Oblik (izmišljen) | Što je to |
| --- | --- |
| `SPXLGA482910573649` | SPX, 3 slova i 12 znamenki (18 znakova) |
| `SPXLGA482910573649182736` | SPX, 3 slova i 18 znamenki (24 znaka) |

Peek zanemaruje mala slova i razmake.

**Gdje se nalazi.** Potražite u e-poruci trgovine o otpremi ili na stranici vaše narudžbe. Ako ga ne možete pronaći, SpeedX kaže da pitate trgovca; [pronalaženje broja za praćenje](guide:find-tracking-number) navodi druga mjesta na kojima možete provjeriti. SpeedX vam može slati i SMS obavijesti kad je paket na dostavi, za što se prijavljujete na njegovoj web stranici.

**Slični brojevi.** `SPX` praćen samo znamenkama ne odgovara nijednom obliku. Kao ni `SPXPH` i znamenke: to je SPX Express na Filipinima, druga tvrtka. Ako broj `SPX…` ima znamenku previše ili premalo, usporedite ga s e-porukom trgovine. Brojevi SpeedX-a nikada se ne preklapaju s brojevima [UniUni](carrier:uniuni), [GOFO](carrier:gofo) ili [USPS](carrier:usps). Ako broj i dalje nije pronađen, SpeedX predlaže provjeru kod trgovca: vaš paket možda ima druga dostavna tvrtka zadnje milje.

## Što znače statusi praćenja SpeedX

Stranica za praćenje SpeedX-a dostupna je samo na engleskom. Ovo su reci koje paket obično susreće, redom.

| Status SpeedX-a | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping Label Created` | Trgovina je napravila naljepnicu. SpeedX još nema paket. | "Label created" |
| `Pickup Requested` | Trgovina je naručila SpeedX za preuzimanje paketa. SpeedX ga još nema. | "Label created" |
| `Parcel Picked Up` | Vozač SpeedX-a preuzeo je paket od trgovine. | "Received by carrier" |
| `Processing at Origin Facility` | SpeedX ga ima i sortira u prvom centru. | "In transit" |
| `In transit to destination facility` | Na putu između centara SpeedX-a. | "In transit" |
| `Processing at Transit Facility` | Sortirano u usputnom centru. | "In transit" |
| `Arrival at Destination Facility` | Stigao je u centar koji pokriva vaše područje. | "In transit" |
| `Processing at Designated Facility` | Sortirano ondje za rutu vozača. | "In transit" |
| `Out for Delivery` | Ima ga vozač i danas je na putu prema vama. | "Out for delivery" |
| `Attempted Delivery: No access` | Vozač nije mogao doći do vaših vrata: ograda, stambena zgrada, radovi ili loše vrijeme. | "Delivery attempted" |
| `Delivered` | Dostavljeno. Stranica dodaje gdje je ostavljen, primjerice u sobi za poštu, i fotografiju. | "Delivered" |
| `Waiting for collection from Parcelshop` | Nakon ture paket je ostavljen u parcelshopu, gdje čeka da ga preuzmete. | "Ready for pickup" |
| `Self picked up from Parcelshop` | Paket je preuzet iz parcelshopa. | "Delivered" |
| `Parcel Void` | SpeedX je označio problem s paketom. Pitajte trgovinu. | "Needs attention" |
| `Exception- Parcel not found at the sort facility` | Paket nije pronađen u sortirnom centru. Pitajte trgovinu. | "Needs attention" |
| `Parcel Disposal` | SpeedX je prijavio problem i ne objašnjava ga. Pitajte trgovinu što slijedi. | "Needs attention" |

Sve dok praćenje prikazuje samo `Shipping Label Created`, SpeedX nije primio paket: još je u trgovini ili njezinu skladištu.

Pokušaj može nositi i druge razloge, poput `Attempted Delivery:Building Closed/Weekend/Holiday` za zatvorenu tvrtku; Peek i to prikazuje kao "Delivery attempted". Ispod pokušaja SpeedX dodaje napomenu što slijedi: `The package is undeliverable and schedule to redelivery` znači da ide ponovno u dostavu, a `The package is undeliverable and return to facility` da se vraća u centar. Peek prikazuje napomenu nakon teksta.

Kad je najnoviji događaj problem (`Parcel Void`, `Parcel Disposal`, nepronađen paket), SpeedX ga svrstava u kategoriju poput `Last Mile Intercept` ili `Last Mile Undelivered`. SpeedX ih javno ne objašnjava: pitajte trgovinu.

## SpeedX dostava, pokušaj dostave i preuzimanje

**Paketi iz inozemstva.** SpeedX dostavlja i narudžbe poslane iz inozemstva. Njegova prekogranična usluga može ih preuzeti u velikim američkim zračnim čvorištima i ocariniti na američkoj carini vlastitim posredništvom prije sortiranja u dostavnu mrežu. Za carine i tko ih plaća pogledajte [paketi zadržani na carini](guide:customs).

**Vikendi.** SpeedX dostavlja svugdje gdje posluje subotom od 8 do 20 sati po lokalnom vremenu, a nedjeljom u nekim područjima u isto vrijeme. Ne nudi vremenske termine dostave niti poruku kad je vozač u blizini.

**Potpis i fotografija.** Većina SpeedX paketa ne treba potpis; artikli s dobnim ograničenjem poput alkohola mogu zahtijevati punoljetnu osobu od 21 godinu ili više. Ako nikoga nema kod kuće, vozač ostavlja paket i snima fotografiju. Da biste je vidjeli, pratite paket na speedx.io i unesite svoj dostavni ZIP kod.

**Upute i adresa.** SpeedX prima upute za dostavu (šifre ulaza, gdje ostaviti paket, radno vrijeme, broj telefona) putem Milesa, svog chatbota, uz vaš broj za praćenje. Dobiva ih i vozač. Ne možete izravno razgovarati s vozačem. SpeedX može promijeniti ulicu i kućni broj ili broj stana ako čuje na vrijeme; za drugi grad, saveznu državu ili ZIP kod obratite se trgovcu.

**Propuštena dostava.** Ako je zabilježen pokušaj za koji smatrate da se nije smio dogoditi, provjerite adresu na web stranici trgovine, zatim pošaljite ispravke ili upute putem chata. SpeedX kaže da bi paket tada trebao biti ponovno dostavljen u roku od 1 do 2 radna dana. SpeedX ne objavljuje koliko pokušaja radi ni koliko dugo čuva paket.

**Preuzimanje.** SpeedX kaže da ne možete preuzeti paket u njegovim centrima: mora ga dostaviti. Neki paketi ipak završe u parcelshopu nakon ture: tada povijest pokazuje `Waiting for collection from Parcelshop`, i preuzimate paket ondje.

## SpeedX paket se ne miče, nije dostavljen ili je izgubljen

**Ne miče se.** SpeedX vas moli da kontaktirate trgovca ako se status nije promijenio tri radna dana. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Dostavljen, ali ga nema.** Sam SpeedX kaže da se paket ponekad označi dostavljenim prije nego što stvarno stigne, ili se ostavi na neočekivanom mjestu oko imanja. Provjerite fotografiju dostave, zatim prednji i stražnji trijem, sobu za poštu ili sandučić, garažu, bočnu stranu kuće i zaštićena mjesta, te pitajte druge u kućanstvu ili zgradi. Javite SpeedX-u putem Milesa, a zatim kontaktirajte trgovca za sljedeće korake. Pogledajte i [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljen, oštećen ili pogrešna adresa.** SpeedX ne prihvaća reklamacije od primatelja. Kontaktirajte trgovca radi reklamacije, povrata novca ili zamjene s brojem narudžbe, brojem za praćenje i eventualnim porukama; za oštećenje trgovac može tražiti fotografije. SpeedX za to ne objavljuje rok.

**Povrati.** Jednom dostavljen, povrat ide natrag preko trgovine od koje ste kupili; SpeedX ne preuzima s vaše adrese. Ako još nije dostavljen, možete zamoliti Milesa da zaustavi dostavu i SpeedX može vratiti paket trgovcu.

## Broj korisničke podrške i chat SpeedX-a

Kanali SpeedX-a za primatelje u SAD-u, kako su navedeni na njegovoj [stranici za podršku](https://speedx.io/customer-service-and-support/):

- **Chat:** Miles, chatbot SpeedX-a, od 8 do 20 sati ET svaki dan. Otvorite praćenje, unesite svoj broj i chat se pojavljuje u donjem kutu zaslona.
- **Telefon:** 1-949-667-6769, od 9 do 21 sat EST od ponedjeljka do petka i od 11 do 20 sati EST vikendom. Ista stranica također kaže da SpeedX nema telefonski broj i upućuje na Milesa, pa očekujte preusmjeravanje na chat.
- **E-pošta:** speedxops@speedx.io.

## Praćenje SpeedX paketa uz Peek

[Peek](/) odmah imenuje SpeedX iz SPX broja bilo kojeg oblika, ili iz poveznice tracking.speedx.io s brojem u njoj.

Čita vlastitu stranicu za praćenje SpeedX-a i prikazuje status te svako skeniranje s njegovim gradom na karti u vrijeme koje je SpeedX zabilježio, plus vrijeme dostave i, kad ga stranica SpeedX-a navede, procijenjeni dan dostave. Izostavlja fotografiju dostave, pa za nju pogledajte stranicu SpeedX-a. Dok je paket na putu, ruta na vašoj vlastitoj karti može završiti u vašem gradu; dijeljene poveznice ga ne prikazuju. Kada SpeedX doda napomenu o tome gdje je paket ostavljen, redak dostave zadržava je kako je napisana; na dijeljenoj poveznici prikazuje samo "Delivered". Ostali reci prikazuju se kako ih piše SpeedX, uključujući `Out for Delivery`. Nema predaje drugom prijevozniku za praćenje.

Dok držite paket otvoren, ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, ili do svake 2 minute od 6:00 po lokalnom vremenu na dan kada SpeedX skenira paket za dostavu, dok god odgovara vlastiti alat SpeedX-a (samo preko servisa za praćenje, svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Može vas obavijestiti kada se status promijeni. Nakon dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Nakon četiri dana bez novog skeniranja dok paket prikazuje "Label created", "Received by carrier" ili "In transit", Peek kaže da je utihnuo i povezuje na stranicu za podršku SpeedX-a ("Get help from SpeedX"). Paket koji još uvijek prikazuje "Label created" ne dobiva takvu napomenu: Peek piše "The sender hasn’t handed it to SpeedX yet." Ako stranica SpeedX-a ne odgovara, drugi izvori praćenja rijetko sadrže SpeedX pakete, pa možda neće biti ništa novo dok ne odgovori.

## Pitanja o praćenju SpeedX-a

### Je li SpeedX praćenje pouzdano?

Da. SpeedX je brend tvrtke Speed Xpress Inc., dostavne kompanije zadnje milje osnovane 2022. u New Yorku koja dostavlja za internetske trgovine diljem SAD-a. Recenzenti među ostalim spominju pakete s Temua.

### Mogu li sam preuzeti svoj SpeedX paket?

Ne od SpeedX-a: ne dopušta preuzimanje iz svojih centara, pa mora dostaviti paket. Ako praćenje ipak pokazuje `Waiting for collection from Parcelshop`, paket je ostavljen u parcelshopu nakon ture, i preuzimate ga ondje.

### Koliko dugo SpeedX dostavlja?

SpeedX ne objavljuje rok dostave za primatelje. Pošiljateljima prodaje dostavu sljedećeg dana i u roku od dva dana, a svaki procijenjeni datum dolazi iz trgovine, za koji SpeedX kaže da možda neće biti stvarni datum.

### Zašto moj broj za praćenje SpeedX ne radi?

Stranica za praćenje SpeedX-a kaže da pošiljatelj možda još nije poslao podatke paketa ili je broj pogrešan. SpeedX predlaže provjeru broja kod trgovca jer paket možda ima druga dostavna tvrtka.

:::sources
- [SpeedX: Customer Service and Support](https://speedx.io/customer-service-and-support/) – prefiks SPX, pojmovnik, SMS, vikendi, potpis, fotografije, upute, promjene adrese, bez preuzimanja, kašnjenja, paketi označeni dostavljenima prerano, reklamacije, povrati, telefon, e-pošta, radno vrijeme chatbota
- [SpeedX: Tracking](https://tracking.speedx.io/) – tekstovi statusa, napomene, kategorije, poruka za nepoznati broj, samo engleski
- [SpeedX: Tech-Enabled Last Mile Delivery](https://speedx.io/) – pružatelj zadnje milje, naljepnice koje izrađuje SpeedX, pokrivenost američkih ZIP kodova, usluge sljedećeg dana i u roku od dva dana, fotografije dokaza dostave
- [SpeedX: Cross-Border Shipping](https://speedx.io/cross-border-shipping/) – paketi iz inozemstva u američkim zračnim čvorištima, carinsko posredovanje, sortiranje u mrežu SpeedX-a
- [SpeedX: About Us](https://speedx.io/about-us/) – osnovano 2022. u New Yorku, američki gradovi
- [SpeedX: Privacy Policy](https://speedx.io/privacy-policy/) – Speed Xpress Inc., adresa New Hyde Park
- [Trustpilot: SpeedX Reviews](https://www.trustpilot.com/review/speedx.io) – recenzenti koji spominju Temu pakete
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek čita sa SpeedX-a, što prikazuje za svaki status i koje brojeve prepoznaje
:::
