---
title: GlobalPost praćenje: GP brojevi i tko dostavlja
description: Pratite GlobalPost (GP…US/GB ili SDC) paket: zašto Economy staje nakon carine, lokalni partneri, rokovi dostave, izgubljeni paketi i podrška.
slug: globalpost-pracenje-posiljke
published: 2026-12-05
updated: 2026-12-05
---

Pratite paket GlobalPosta (dio Auctanea, koji koriste prodavatelji na ShipStationu i Stamps.comu) tako da zalijepite njegov `GP` broj (`GP`, četiri slova usluge, deset znamenki i `US` ili `GB` — ili stariju naljepnicu `SDC` + 15 znamenki) u polje iznad ili na goglobalpost.com/tracking. GlobalPost obrađuje pakete u svojim otpremnim centrima i predaje završnu dostavu lokalnoj pošti ili kuriru (prikazanom pod "Final Mile Tracking By" u alatu za praćenje); kod usluge GlobalPost Economy praćenje obično završava nakon uvozne carine. Ako paket nije stigao u roku od 30 dana od slanja, najprije kontaktirajte prodavatelja.

## Broj za praćenje GlobalPost: kako izgleda

Peek prepoznaje trenutačne brojeve GlobalPosta po njihovu obliku: GP, četiri slova za uslugu, deset znamenki, zatim US ili GB za zemlju iz koje je paket poslan. S izmišljenim slovima i znamenkama:

| Broj (izmišljen) | Što je to |
| --- | --- |
| `GPECON4829105736US` | GP, četiri slova, deset znamenki i US: paket GlobalPosta poslan iz Sjedinjenih Država. |
| `GPSTND4829105736GB` | Isto, sa završetkom GB: poslan iz Ujedinjenog Kraljevstva. |
| `SDC482910573649182` | SDC i 15 znamenki: starija naljepnica GlobalPosta. Peek ne imenuje prijevoznika samo po broju: odaberite GlobalPost putem "Change". |
| `GPECON482910573US` | Samo devet znamenki: Peek ne prepoznaje nijednog prijevoznika. Provjerite nedostaje li znamenka. |
| `LZ482910576US` | Američki broj poštanske pošiljke, a ne oblik GlobalPosta: Peek imenuje [USPS](carrier:usps). Ako za njega odaberete GlobalPost, Peek kaže da "doesn’t issue numbers like this one". |

Peek zanemaruje razmake, crtice i mala slova.

**Gdje ga pronaći.** U poruci e-pošte prodavatelja o otpremi ili na stranici vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number) i [formate brojeva za praćenje](guide:tracking-number-formats).

**Drugi broj.** Pod "Final Mile Tracking By" alat za praćenje GlobalPosta može navesti vlastiti broj dostavne tvrtke za paket te može otvoriti paket i po tom broju.

## Objašnjenje statusa praćenja GlobalPost

Alat za praćenje GlobalPosta navodi skeniranja od najnovijeg, svako s vremenom, tekstom i većinom mjestom, te skeniranja svojih partnera prenosi vlastitim riječima. Redoslijedom kojim ih paket susreće:

| GlobalPost kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Label Created` | Prodavatelj je izradio naljepnicu. Ništa se još nije pomaknulo. | "Label created" |
| `Data Received` | GlobalPost ima podatke o paketu od prodavatelja, ali ne i sam paket. | "Label created" |
| `Arrived at Partner Facility`, `Departed Partner Facility` | Partner ga je skenirao: USPS na putu do GlobalPosta ili pošta u vašoj zemlji. | "In transit" |
| `Arrived at GlobalPost Facility` | Otpremni centar GlobalPosta ima paket. Skeniranja USPS-a na putu onamo mogu doći prva. | "Received by carrier" ili "In transit" nakon ranijeg skeniranja u prijevozu |
| `Departed GlobalPost Facility` | Napustio je taj centar. | "In transit" |
| `Departed from Origin Country` | Napustio je Sjedinjene Države ili Ujedinjeno Kraljevstvo. | "In transit" |
| `In Transit`, `In-Transit` | Na putu. | "In transit" |
| `Arrived in Destination Country` | Stigao je u vašu zemlju. | "In transit" |
| `In Customs` | Na carini je u vašoj zemlji. | "At customs" |
| `Cleared Customs` | Carina ga je pustila dalje. | "In transit" |
| `Out for Delivery` | Na današnjoj ruti dostave. | "Out for delivery" |
| `Attempted Delivery` | Dostavna tvrtka je pokušala; nitko ga nije mogao preuzeti. | "Delivery attempted" |
| `Exception, No Action Required` | Problem pri dostavi u vašoj zemlji zbog kojeg ne morate ništa poduzeti. | "Needs attention" |
| `Delayed, No Action Required` | Kasni; s vaše strane nema potrebe ništa učiniti. | "Needs attention" |
| `Delivered` | Dostavljeno. | "Delivered" |

Redak može završiti napomenom GlobalPosta da ažuriranja praćenja mogu potrajati: tekst prije nje jest status. Svaki drugi redak Peek čita po njegovu tekstu pravilima koja koristi za svakog prijevoznika; redak koji ne poznaje prikazuje se kako je napisan.

**Povrati.** Alat za praćenje GlobalPosta povrat prikazuje kao dostavu: paket poslan natrag također završava s `Delivered`, smješten u mjestu pošiljatelja. Kada je to mjesto u drugoj zemlji od vaše, Peek prikazuje "Returned to sender".

## Tko dostavlja pakete GlobalPost u vašoj zemlji

GlobalPost predaje pakete Economy i Standard poštanskom prijevozniku, poput USPS-a, za put u inozemstvo. Njegove stranice ne navode dostavnog partnera po zemlji, ali alat za praćenje može, zajedno s brojem partnera.

**Ono što praćenje prikazuje ovisi o usluzi** koju je odabrao prodavatelj:

| Usluga | Praćenje | Carine i porezi | Vrijeme koje GlobalPost navodi prodavatelju |
| --- | --- | --- | --- |
| Economy | u vašu zemlju, dok ne prođe carinu | plaćate vi | 10 do 14 radnih dana |
| Standard | do vaših vrata | plaćate vi | 6 do 10 radnih dana |
| Plus, Plus – Duties & Taxes Included | do vaših vrata | plaća prodavatelj | 5 do 8 radnih dana |
| Flat Rate (prije Go) | do vaših vrata | u cijeni prodavatelja | 6 do 10 radnih dana |

Iz Sjedinjenih Država Plus pokriva više od 30 zemalja, među njima Ujedinjeno Kraljevstvo, Irsku, Kanadu i Australiju; Flat Rate pokriva Kanadu, Australiju, Novi Zeland, Hong Kong i Meksiko. Niste sigurni koja je? Pitajte prodavatelja.

**Propuštena dostava i preuzimanje.** Tvrtka koja dostavlja u vašoj zemlji obavlja pokušaje i čuva propušteni paket: pitajte nju s njezinim brojem. Pogledajte [propuštena dostava](guide:missed-delivery), [nepreuzeti paketi](guide:uncollected-parcel) i stranice pošta: [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post), [Australia Post](carrier:australia-post), [USPS](carrier:usps).

**Carina.** Kod usluga Economy i Standard carine i poreze plaćate vi ("Delivered Duties Unpaid"). U Irskoj i ostatku EU-a roba kupljena online izvan EU-a podliježe carini od €3 po vrsti proizvoda za pakete vrijednosti do €150 od 1. srpnja 2026. te naknadi Unije za obradu od €2 po vrsti proizvoda, bez obzira na vrijednost, od 1. studenoga 2026. U PDV području EU-a plaća se i uvozni PDV, osim ako je naplaćen pri kupnji putem IOSS-a. Sjeverna Irska računa se kao područje EU-a za carinu i PDV na robu, navodi Europska komisija. Stranice usluga GlobalPosta ne navode kako se naplaćuje naknada od €2: pitajte prodavatelja je li bila uključena u vašu cijenu. Drugdje pogledajte [paketi zadržani na carini](guide:customs).

## Paket GlobalPost se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Dok alat za praćenje GlobalPosta nema redak za broj, Peek prikazuje "Waiting for GlobalPost" i nastavlja provjeravati. Ako GlobalPost ni nakon dva dana ne poznaje broj i nijedan servis za praćenje ga ne pronađe, Peek kaže: "After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel." Samo s `Label Created` paket možda još nije stigao do GlobalPosta. Ako nakon nekoliko dana ništa ne dođe, pitajte prodavatelja je li poslan.

**Danima nema ažuriranja.** GlobalPost navodi da ažuriranja kod međunarodnih pošiljaka mogu potrajati te da ih vrijeme, blagdani, štrajkovi i carina mogu usporiti. Kod Economy praćenje prestaje nakon carine u vašoj zemlji. Kad paket koji je još na putu nema novo skeniranje četiri dana, Peek ga označava danom zadnjeg skeniranja ("No tracking update since Mon 12 Oct") i napomenom da paketi često utihnu na dugim letovima, na carini ili preko vikenda; nakon tri tjedna bez novosti napomena kaže da umjesto toga pitate prodavatelja. Napomena sadrži poveznicu na stranicu podrške GlobalPosta ("Get help from GlobalPost") ili na stranicu pomoći dostavne tvrtke, čim Peek ondje prati paket i poznaje tu stranicu. Paket koji još pokazuje "Label created" ne dobiva ni napomenu ni poveznicu: Peek kaže "The sender hasn’t handed it to GlobalPost yet." Pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Nije stigao nakon 30 dana.** GlobalPost vas moli da kontaktirate prodavatelja ako paket nije stigao u roku od 30 dana od datuma slanja: prodavatelj to može istražiti i podnijeti zahtjev GlobalPostu u roku od 90 dana od slanja. Zahtjev traje do tri tjedna. Pogledajte [izgubljeni paketi](guide:lost-parcel).

**Dostavljeno, ali ništa nije stiglo.** Pitajte dostavnu tvrtku navedenu u praćenju, zatim prodavatelja. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Neisporučivo ili vraćeno.** GlobalPost navodi uobičajene uzroke: pogrešna ili nepotpuna adresa, neplaćene carine ili porezi, propuštene carinske obavijesti, zabranjeni predmeti ili paket koji se ne može ocariniti u zemlji. Tada ga preuzima pošta odredišne zemlje: u većini slučajeva vraća se prodavatelju ili čeka u lokalnoj pošti. GlobalPost ne može dati datum povrata i ne dobiva novi broj za praćenje od pošte. Njegovi uvjeti isključuju neisporučive pakete iz zahtjeva, stoga pitajte prodavatelja za povrat novca ili novi paket. Pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

## Korisnička podrška i kontakt GlobalPost

Korisnička podrška GlobalPosta odgovara na info@goglobalpost.com i na (888) 899-1255, od ponedjeljka do petka od 6:00 do 18:00 po pacifičkom vremenu (Pacific time). Njegov [obrazac za kontakt](https://www.goglobalpost.com/contact-support/) prihvaća i primatelje: odaberite "Recipient" i unesite broj za praćenje. GlobalPost navodi da njegov tim podrške vidi iste informacije kao stranica za praćenje.

Za paket koji nije stigao GlobalPost vas najprije upućuje na prodavatelja: prodavatelj je naručio dostavu i podnosi eventualne zahtjeve. Paket iz Kine poslan putem China Posta nije pošiljka GlobalPosta, kaže GlobalPost: pitajte pošiljatelja.

## Pratite paket GlobalPost uz Peek

[Peek](/) odmah imenuje GlobalPost po GP broju ("Detected carrier") i pita alat za praćenje GlobalPosta samo po tom broju: poštanski broj ni račun nisu potrebni. Radi i poveznica iz alata za praćenje GlobalPosta. Za stariji SDC broj odaberite GlobalPost putem "Change". Ako imate samo broj dostavne tvrtke, svejedno ga zalijepite: Peek prati više od 4500 prijevoznika.

Peek prikazuje status, svako skeniranje s njegovim mjestom, odredišnu zemlju i dostavnu tvrtku s njezinim brojem kada ih GlobalPost navede. Izostavlja traku napretka, mjesta pošiljatelja i vaše mjesto te poštanske brojeve. GlobalPost ne daje očekivani datum dostave, težinu ni dokaz o dostavi, pa ih ne prikazuje ni Peek. "Open the GlobalPost website" otvara broj u alatu za praćenje GlobalPosta.

Vremena GlobalPosta nemaju vremensku zonu: Peek čita svako skeniranje po satu njegova mjesta ili dionice na kojoj je paket bio i prikazuje ga u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android povijest završava s "Times are in your time zone:" i njezinim nazivom.

Kad GlobalPost imenuje dostavnu tvrtku koju Peek poznaje pod tim nazivom, kartica paketa prikazuje "Delivery with" s tom tvrtkom i navodi njezin broj nakon GP broja, a Peek pita i tu tvrtku. Dok ta tvrtka ima samo najavu paketa, bez vlastitog skeniranja, kartica umjesto toga prikazuje "Announced to …, not received yet". S brojem ali bez tvrtke koju Peek poznaje, Peek pita poštu vaše zemlje za broj poštanske pošiljke, ili jednog prijevoznika na kojeg ukazuje oblik broja. Čim ta tvrtka ima skeniranje barem jednako svježe kao najnovije od GlobalPosta, Peek prati paket ondje i čuva povijest GlobalPosta.

Dok držite paket otvoren, ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta i do svake 2 minute (svakih 5 kad mora otvoriti alat za praćenje GlobalPosta u pregledniku) od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu, dok god vlastiti alat za praćenje GlobalPosta odgovara (samo preko servisa za praćenje, svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače, i nakon dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na "Label created". Kad Peek prati paket kod dostavne tvrtke, prati tempo te tvrtke. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati za "Every scan", "Important steps" ili "Delivery only". Peek ne može kontaktirati GlobalPost ni prodavatelja umjesto vas.

## Pitanja o praćenju GlobalPost

### Je li GlobalPost pouzdan i kako izgleda GP broj za praćenje?

Da: GlobalPost je dio Auctanea, šalje u više od 220 zemalja putem platformi poput ShipStationa i Stamps.coma i navodi da je dostavio više od 60 milijuna pošiljaka. Trenutačni brojevi imaju 18 znakova — `GP`, četiri slova za uslugu, deset znamenki i `US` ili `GB` — dok starije naljepnice počinju s `SDC` plus 15 znamenki.

### Zašto je moje praćenje GlobalPost Economy stalo nakon carine?

Kod GlobalPost Economy praćenje završava čim paket stigne u vašu zemlju i prođe carinu, pa paket svejedno može stići bez daljnjih ažuriranja. Standard, Plus i Flat Rate uključuju praćenje od vrata do vrata; provjerite "Final Mile Tracking By" u alatu za praćenje GlobalPosta za eventualni broj lokalnog prijevoznika.

### Tko dostavlja pakete GlobalPost u mojoj zemlji?

Lokalni poštanski ili komercijalni prijevoznik u vašoj odredišnoj zemlji. Alat za praćenje GlobalPosta može prikazati prijevoznika i njegov vlastiti broj za praćenje pod "Final Mile Tracking By", a Peek pita i tog prijevoznika kad ga poznaje, ili poštu vaše zemlje za broj poštanske pošiljke.

### Koliko traje dostava uz GlobalPost?

GlobalPost navodi 5 do 6 dana do obližnjih zemalja i do 20 dana dalje; prodavateljima navodi 10 do 14 radnih dana za Economy, 6 do 10 za Standard i Flat Rate te 5 do 8 za Plus (carine i porezi uključeni) od trenutka kad njegov otpremni centar obradi paket.

### Kako mogu kontaktirati GlobalPost ili prijaviti nestali paket?

Pošaljite e-poštu na `info@goglobalpost.com`, nazovite `(888) 899-1255` (ponedjeljak–petak, 6:00–18:00 Pacific time) ili upotrijebite opciju "Recipient" na [goglobalpost.com/contact-support](https://www.goglobalpost.com/contact-support/). Ako paket nije stigao u roku od 30 dana od slanja, GlobalPost upućuje primatelje da najprije kontaktiraju prodavatelja jer prodavatelj podnosi zahtjev u roku od 90 dana.

:::sources
- [GlobalPost: FAQs](https://www.goglobalpost.com/faqs/) – Auctane, kako radi, praćenje, kašnjenja, rokovi dostave, povrati, zahtjevi, bez zahtjeva za neisporučive pakete
- [GlobalPost: Standard](https://www.goglobalpost.com/standard/) – usporedba usluga: praćenje, carine, vremena prijenosa
- [GlobalPost: Contact Support](https://www.goglobalpost.com/contact-support/) – e-pošta, telefon, radno vrijeme, obrazac, China Post
- [GlobalPost: Home](https://www.goglobalpost.com/) – zemlje, dostavljene pošiljke
- [GlobalPost: Track your package](https://www.goglobalpost.com/tracking/) – alat za praćenje
- [GlobalPost: Terms and Conditions](https://www.goglobalpost.com/conditions/) – otpremni centri, vrijeme prijenosa kao procjena
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 po vrsti proizvoda do €150, naknada Unije za obradu €2, datumi
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po vrsti proizvoda bez obzira na vrijednost
- [Universal Parcel Scraper: GlobalPost](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/globalpost) – oblici brojeva, tekstovi, dostavni partner, povrati, satovi
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja USPS-a, predaja dostavnoj tvrtki
:::
