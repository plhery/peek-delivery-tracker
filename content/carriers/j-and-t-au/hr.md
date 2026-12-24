---
title: Praćenje J&T Express Australia: JTAU brojevi i statusi
description: Prati paket J&T Express Australia: kako izgleda JTAU broj, što znači svaki status i što učiniti kad paket kasni, nestane ili nije dostavljen.
slug: jt-express-australia-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-25
---

J&T Express Australia (J&T Express Australia Pty Ltd, Villawood NSW) australski je ogranak J&T Expressa, paketne grupe koja stoji iza J&T-ja u jugoistočnoj Aziji i Kini. Dostavlja pakete u Australiji za platforme za e-trgovinu, brendove i trgovce, uključujući narudžbe iz inozemstva nakon što prođu carinu. Ako je trgovina poslala tvoju narudžbu putem J&T-ja, broj za praćenje počinje s `JTAU`: zalijepi ga u polje iznad ili ga provjeri na [J&T-jevoj vlastitoj stranici za praćenje](https://www.jtexpress.au/tracking). Trgovina koja je poslala narudžbu ima broj u e-pošti o slanju ili na stranici narudžbe.

## Broj za praćenje J&T Express Australia: kako izgleda

J&T ga naziva tracking number ili waybill number. Australski broj tovarnog lista J&T sastoji se od `JTAU` i 12 znamenki, ukupno 16 znakova, a Peek za njega ne poznaje drugi oblik. S izmišljenim znamenkama:

| Broj (izmišljeni) | Što je to |
| --- | --- |
| `JTAU482910573649` | `JTAU` i 12 znamenki: paket J&T Express Australia. Peek odmah prepoznaje J&T Express Australia. |
| `JTAU48291057364` | Jedna znamenka manje. Ne odgovara obliku J&T Express Australia i Peek ne prepoznaje nijednog prijevoznika: provjeri nedostaje li znamenka. Ako nijedan prijevoznik ne odgovori za njega, peektracker.com prikazuje "This starts like a J&T Express Australia tracking number but is one character short, so it may be mistyped. Compare it with your shipping message." |
| `JTUK482910573649` | `JTUK` i 12 znamenki: [J&T Express UK](carrier:j-and-t-uk), ne australska mreža. |
| `JTDE482910573649` | `JTDE` i 12 znamenki: [J&T Express Germany](carrier:j-and-t-de). |
| `JTE482910573649` | `JTE` i 12 znamenki: [J&T Express Middle East](carrier:j-and-t-middle-east) u Saudijskoj Arabiji, UAE-u i Kuvajtu. |
| `JT4829105736491` | `JT` i 13 znamenki: mreže J&T-ja u jugoistočnoj Aziji i u Kini ([J&T Express China](carrier:j-and-t-cn)). |

Mreže J&T-ja u drugim zemljama imaju vlastito praćenje i vlastite brojeve: samo `JTAU` pripada australskoj mreži. Razmaci, crtice i mala slova u Peeku nisu važni: `jtau 4829 1057 3649` čita se jednako kao prvi redak. Katalog Peeka poznaje prijevoznika i kao J&T Express (AU), J&T Express AU, J&T Australia i JT Express Australia.

**Gdje ga pronaći.** U e-pošti trgovine o slanju, na stranici narudžbe u trgovini ili na platformi za kupnju, ili u poruci o dostavi. J&T dobiva tvoje ime, adresu i podatke za kontakt od pošiljatelja ili platforme na kojoj si naručio, pa ako ne možeš pronaći broj, pitaj trgovinu ili pogledaj [kako pronaći broj za praćenje](guide:find-tracking-number).

**Pretraživanje.** Praćenje J&T-ja prikazuje `No tracking records yet` za broj koji ne poznaje. Ako Peek i dalje prikazuje "Waiting for J&T Express Australia", provjeri svih 16 znakova u e-pošti trgovine, a zatim pitaj trgovinu.

## Objašnjenje statusa praćenja J&T Express Australia

Praćenje J&T-ja za svako skeniranje daje vrijeme i jednu rečenicu, bez depoa ili grada. Peek traži rečenice na engleskom. Ovo su retci koje je kod Peeka vidio na stvarnim paketima J&T Express Australia, redoslijedom kojim ih paket prolazi:

| Status J&T-ja | Što znači za tebe | Peek prikazuje |
| --- | --- | --- |
| `The parcel has been picked up from customs clearance.` | Paket iz inozemstva prošao je carinu i J&T ga je preuzeo od carinskog posrednika. Prvo skeniranje J&T-ja za uvezeni paket. | "Received by carrier" |
| `The parcel has been successfully picked up and is being prepared for transportation.` | J&T je preuzeo paket i priprema ga za prijevoz. | "Received by carrier" |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Stigao je u centar J&T-ja, spreman za sljedeću dionicu. | "In transit" |
| `The parcel is dispatched from the transit center to the next destination` | Napustio je centar J&T-ja prema sljedećem odredištu. | "In transit" |
| `Your parcel is out for delivery.` | Na putu je prema tebi na dostavu. | "Out for delivery" |
| `The building was closed when we arrived. We'll try again.` | Kurir je zatekao zgradu zatvorenom i J&T će pokušati ponovno. | "Delivery attempted" |
| `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` | Dostava nije uspjela jer adresa izgleda netočna, a J&T traži ispravljenu adresu. | "Delivery attempted" |
| `Your parcel has been delivered.` | Dostavljeno. | "Delivered" |

`The parcel has been picked up from customs clearance.` zvuči kao zadržavanje na carini, ali znači suprotno: carina je gotova i paket ima J&T. Više o paketima iz inozemstva u vodiču [carina](guide:customs).

Rečenica koja nije u ovoj tablici podliježe pravilima koja Peek koristi za svakog prijevoznika; onu koju Peek ne prepozna prikazuje kako ju je napisao J&T i računa kao "In transit", osim ako je paket već na dostavi ili dalje od toga – tada status ostaje kakav je bio.

Na praćenju J&T-ja neke rečenice završavaju brojem korisničke službe J&T-ja ili pozivom na telefonski poziv. Peek to izostavlja. Uklanja i sve u uglatim zagradama, telefonske brojeve te imena kurira, vozača i pošiljatelja. Tko je dodao paket vidi tko je potpisao, primio ili preuzeo paket; podijeljena poveznica pokazuje dostavu kao "Delivered", bez imena. Budući da skeniranja ne navode mjesto, ni praćenje J&T-ja ni Peek ne mogu reći u kojoj je državi ili depou paket.

## Dostava i potvrda dostave J&T Express Australia

J&T angažira partnere za dostavu diljem Australije, tvrtke koje obavljaju dostavu na zadnjoj milji i prikupljanje. Na stvarnim paketima iza koda Peeka kurir J&T-ja nosi paket na dostavu te ga zatim ili dostavi ili prijavi razlog neuspješne dostave. Kod Peeka ne pokazuje predaju drugom prijevozniku: praćenje J&T-ja prati paket do tvojih vrata.

**Paketi s inozemnih linija.** Linije koje prevoze pakete iz inozemstva mogu ih predati J&T-ju u Australiji. [Yanwen](carrier:yanwen), kineska logistička tvrtka, predaje pakete u serijama u luci dolaska, a Yanwenovo vlastito praćenje zatim prenosi rečenice J&T-ja, neke s brojem korisničke službe J&T-ja na kraju. Ako je tvoja narudžba stigla s Yanwen brojem, nastavi pratiti taj broj: Peek prikazuje skeniranja J&T-ja u njegovoj povijesti bez tog telefonskog broja i preuzimanje J&T-ja prikazuje kao "In transit", budući da je Yanwen imao paket mnogo ranije.

**Na dostavi.** `Your parcel is out for delivery.` znači da je paket na dostavnoj ruti. Praćenje J&T-ja ne daje vremenski okvir ni očekivani dan dostave, pa ih ni Peek ne može prikazati.

**Zatvorena zgrada.** `The building was closed when we arrived. We'll try again.` znači da će J&T donijeti paket drugi put. Gdje je kod Peeka to vidio na stvarnom paketu, došlo je odmah nakon izlaska na dostavu, a paket je zatim ponovno napustio tranzitni centar. Ako je zgrada danju često zatvorena, pitaj trgovinu možeš li upotrijebiti drugu adresu dostave.

**Problem s adresom.** Nakon `We couldn't deliver - the address details appear to be incorrect. Please update your delivery address.` provjeri adresu na narudžbi. Ako nešto nedostaje, poput broja stana ili poštanskog broja, odmah javi trgovini: ona je ugovorila dostavu s adresom koju si joj dao. Pogledaj [kako promijeniti adresu dostave](guide:change-delivery-address) i [propuštene dostave](guide:missed-delivery).

**Pokušaji, sigurna mjesta i preuzimanje.** J&T na svojoj stranici ne navodi koliko puta pokušava dostavu, ostavlja li pakete na sigurnom mjestu ni koliko dugo čuva nedostavljeni paket. Među retcima J&T Express Australia koje poznaje kod Peeka nijedan ne šalje paket na mjesto za preuzimanje ili u paketomat. Pitaj trgovinu ili provjeri poruke o dostavi.

**Potvrda dostave.** Obavijest o privatnosti J&T-ja opisuje što se događa pred tvojim vratima:

- Vozač bilježi svaku dostavu ili pokušaj dostave u aplikaciji J&T-ja. Zapis može sadržavati fotografije paketa ondje gdje je ostavljen, datum i vrijeme, lokaciju vozačeva uređaja, potpis ondje gdje je potreban i napomene o dostavi.
- J&T nalaže vozačima da fotografiraju paket na mjestu gdje ga ostavljaju, izbjegavajući kad god je moguće ljude, registarske oznake i unutrašnjost domova.
- Potvrdu dostave dobivaš kao poveznicu putem SMS-a ili druge elektroničke obavijesti. Svatko tko ima poveznicu može je otvoriti, a na njoj ne piše ime vozača.
- Ako ne želiš da se snima fotografija, J&T navodi da pošalješ upute za dostavu putem njihova kontakta za privatnost, dataprotection@jtexpress.au.

## Paket J&T-ja se ne miče, nestao je ili je dostavljen, a nisi ga primio

Trgovina je odabrala J&T, pa je za online narudžbu trgovina tvoj prvi kontakt.

**Nema novih skeniranja.** Paket sa statusom "Received by carrier" ili "In transit" bez novog retka četiri dana dobiva oznaku u Peeku s danom posljednjeg retka ("No tracking update since Mon 12 Oct") i poveznicu "Get help from J&T Express Australia". Ako se ni nakon toga ništa ne pomakne, obrati se trgovini ili korisničkoj službi J&T-ja (niže), uz broj za praćenje. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Još nema praćenja.** Broj koji praćenje J&T-ja još ne poznaje prikazuje se kao "Waiting for J&T Express Australia". Trgovine često stvore broj prije nego što predaju paket. Ako J&T ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Na Peek računu broj se zatim ponovno provjerava samo 3 i 7 dana nakon dodavanja, a nakon 14 dana više ne, osim ako se paket osvježi ili se otvori njegova poveznica. Provjeri broj s trgovinom i pitaj je li paket doista poslan.

**Dostavljeno, ali paketa nema.** Otvori poveznicu potvrde dostave u SMS-u J&T-ja i pogledaj mjesto na fotografiji, zatim oko vrata, kod ukućana i susjeda. Još ga nema? Javi trgovini i J&T-ju s brojem za praćenje: obavijest o privatnosti J&T-ja navodi da koristi te zapise za istragu nestalih, oštećenih i pogrešno dostavljenih paketa. Zatraži od trgovine povrat novca ili novi paket. Pogledaj i [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** Stranica J&T-ja ne navodi postupak reklamacije za primatelje. Trgovina ili platforma također dobiva potvrdu dostave, pa od nje zatraži povrat novca ili zamjenu uz broj za praćenje. Pogledaj [izgubljeni paketi](guide:lost-parcel) i [oštećeni paketi](guide:damaged-parcel).

## Korisnička služba i kontakt J&T Express Australia

Kako je navedeno na [stranici za kontakt J&T-ja](https://www.jtexpress.au/contact):

- **Telefon:** 13 18 18, radno vrijeme 08:00 do 20:00. Stranica ne navodi dane.
- **E-pošta:** service@jtexpress.au.

Druga adresa na stranici namijenjena je poslovnim korisnicima (business@jtexpress.au). Obavijest o privatnosti J&T-ja navodi da su njegov pozivni centar i pružatelji korisničke podrške u Maleziji i na Filipinima.

Za online narudžbu javi i trgovini: ona je ugovorila dostavu s J&T-jem. Za narudžbu putem platforme upotrijebi pomoć na stranici narudžbe. Na paketu koji se prestao kretati poveznica "Get help from J&T Express Australia" u Peeku otvara stranicu za kontakt J&T-ja.

J&T ti može poslati SMS s poveznicom na potvrdu dostave nakon dostave, pa poruka o J&T paketu nije nužno lažna. Ako traži plaćanje ili tvoje podatke, provjeri je prema vodiču [lažne SMS poruke o dostavi](guide:delivery-scam-texts) prije nego što išta dodirneš.

## Praćenje paketa J&T Express Australia uz Peek

[Peek](/) odmah prepoznaje J&T Express Australia po `JTAU` broju ("Detected carrier"), upisanom s razmacima ili bez njih, velikim ili malim slovima, i pita vlastito praćenje J&T-ja samo s brojem: bez poštanskog broja ili računa. Poveznica www.jtexpress.au/tracking s `?q=` i brojem također radi; ako sadrži drugu vrstu broja, Peek čita taj broj kao da si ga zalijepio samostalno. Ako ono što imaš nije `JTAU` broj, svejedno ga zalijepi: Peek prati više od 5 500 prijevoznika. Broj `JT` s 13 znamenki pripada mrežama J&T-ja u jugoistočnoj Aziji i Kini: Peek pita J&T Express China i servise za praćenje ("Checking tracking services…"). Odabir J&T Express Australia putem "Change" za drugi oblik ne pomaže: Peek javlja da "doesn’t issue numbers like this one".

Peek prikazuje status, svako skeniranje u točno vrijeme i vrijeme dostave. J&T daje svako skeniranje kao točan trenutak, pa ga Peek prikazuje u vremenskoj zoni tvog uređaja; na peektracker.com i u aplikacijama za iPhone i Android povijest završava s "Times are in your time zone:" i njezinim nazivom. Skeniranja dolaze na engleskom jeziku J&T-ja. J&T ne daje mjesto, očekivani dan dostave ni masu, pa Peek ne prikazuje kartu. Peek ne prikazuje ni potvrdu dostave J&T-ja: otvori poveznicu u SMS-u J&T-ja za fotografiju. Praćenje J&T-ja može prikazati i podatke za kontakt ureda; Peek ih izostavlja. Kod vrlo duge povijesti zadržava najnovijih 100 skeniranja. "Open the J&T Express Australia website" na stranici paketa otvara tvoj broj u praćenju J&T-ja.

Dok J&T ne skenira paket, Peek nastavlja pitati i prikazuje "Waiting for J&T Express Australia" (ili, ako J&T ni dva dana kasnije ne poznaje broj, zahtjev da ga provjeriš). Kad je praćenje J&T-ja nedostupno ili ne poznaje broj, Peek pita servise za praćenje i prikazuje njihovu povijest njihovim riječima.

Dok je paket otvoren ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta i svake 2 od 6:00 po lokalnom vremenu na dan kad ga J&T skenira na dostavi, dok J&T odgovara (samo preko servisa za praćenje: svaki sat, svaka 3 sata nakon mirnog dana, do svakih 15 minuta tog dana); inače svaki sat. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Nakon dva mirna dana (12 sati na "Received by carrier"), svaki sat, a svakih 6 sati nakon sedam dana na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Obavijesti: "Every scan", "Important steps" ili "Delivery only". Peek ne može kontaktirati J&T ni trgovinu, promijeniti adresu ni ponovno zakazati dostavu.

## Pitanja o praćenju J&T Express Australia

### Je li J&T Express Australia pouzdan prijevoznik?

Da. Australian Business Register navodi J&T EXPRESS AUSTRALIA PTY LTD kao australsku privatnu tvrtku s ABN-om (18 698 743 609) aktivnim od 4. lipnja 2026. i glavnim sjedištem poslovanja u Novom Južnom Walesu; njezina obavijest o privatnosti navodi registrirani ured u Villawoodu NSW. Dio je J&T Expressa, paketne grupe izlistane u Hong Kongu (01519.HK) koja je započela u Indoneziji 2015. godine. Njezini brojevi za praćenje počinju s `JTAU`, a svaka rečenica u tablici statusa iznad pročitana je sa stvarnih paketa J&T Express Australia.

### Što znači "picked up from customs clearance" u praćenju J&T-ja?

Carina je završena. Paket je došao iz inozemstva, prošao carinu i J&T ga je preuzeo od carinskog posrednika radi dostave. To je prvo skeniranje J&T-ja za uvezeni paket i Peek ga prikazuje kao "Received by carrier", ne kao zadržavanje na carini.

### Zašto moj J&T broj za praćenje nije pronađen?

Provjeri počinje li s `JTAU` i ima li 12 znamenki nakon toga: brojevi drugih mreža J&T-ja, poput `JTUK` u Ujedinjenom Kraljevstvu, nisu australski. Ako je broj točan, J&T možda još nema paket: njegovo praćenje kaže `No tracking records yet`, a Peek prikazuje "Waiting for J&T Express Australia". Ako J&T ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Ako J&T ni nakon nekoliko dana nema zapis, pitaj trgovinu.

### Kako kontaktirati J&T Express Australia?

Nazovi 13 18 18 (radno vrijeme 08:00 do 20:00) ili pošalji e-poštu na service@jtexpress.au, kako stoji na stranici za kontakt. Za online narudžbu javi i trgovini: ona je ugovorila dostavu.

### Fotografira li J&T Express Australia paket pri dostavi?

Da. Njegova obavijest o privatnosti navodi da vozači fotografiraju paket i mjesto gdje su ga ostavili, a potvrdu dostave dobivaš kao poveznicu putem SMS-a ili druge elektroničke obavijesti.

:::sources
- [J&T Express Australia: Track & Trace](https://www.jtexpress.au/tracking) – praćenje, tracking ili waybill number, `No tracking records yet`
- [J&T Express Australia: Contact Us](https://www.jtexpress.au/contact) – telefon 13 18 18, radno vrijeme, e-pošta za korisnike i poslovne korisnike; platforme e-trgovine, brendovi i trgovci
- [J&T Express Australia: Delivery Partners](https://www.jtexpress.au/career) – partneri za dostavu diljem Australije za dostavu na zadnjoj milji i prikupljanje
- [J&T Express Australia: About Us](https://www.jtexpress.au/about) – grupa J&T Express, 01519.HK, osnovana u Indoneziji 2015., jugoistočna Azija i Kina
- [J&T Express Australia: Privacy Notice](https://www.jtexpress.au/privacy-policy) – naziv tvrtke i registrirani ured; podaci primatelja od pošiljatelja i platformi; potvrda dostave, fotografije i SMS poveznica; upute bez fotografiranja i kontakt za privatnost; istrage; potvrda dostave pošiljateljima; pružatelji podrške u Maleziji i na Filipinima
- [Universal Parcel Scraper: J&T Express Australia](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/j-and-t-au) – nazivi, oblik JTAU, poveznice za praćenje, rečenice s praćenja pročitane na stvarnim paketima i njihove faze, preuzimanje s carine, neuspješne dostave, engleske rečenice, točna vremena skeniranja, bez mjesta, očekivanog dana, mase ili potvrde dostave, retci korisničke službe, tekst u uglatim zagradama, imena nakon uloge i telefonski brojevi izostavljeni, potpisnik zadržan, kontakti ureda, najnovijih 100 skeniranja, stranica pomoći
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici drugih mreža J&T-ja, bez predaje drugom prijevozniku, servisi za praćenje kao rezerva, serijska predaja Yanwena J&T-ju i skeniranja J&T-ja koja njegovo praćenje prenosi
- [ABN Lookup: J&T Express Australia Pty Ltd](https://abr.business.gov.au/ABN/View?abn=18698743609) – aktivan ABN od 4. lipnja 2026., australska privatna tvrtka, glavno sjedište poslovanja u NSW-u
:::
