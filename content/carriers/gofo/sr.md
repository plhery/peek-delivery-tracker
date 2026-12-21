---
title: GOFO Express praćenje: statusi, fotografije i podrška
description: Pratite GOFO Express paket u SAD: kako izgleda broj za praćenje, šta znače statusi, propuštene dostave, fotografije dostave i kontakt podrške.
slug: gofo-express-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express je američki dostavljač paketa: preuzima pošiljke iz skladišta pošiljaoca i prenosi ih kroz svoja čvorišta do dostavne stanice koja pokriva vaše područje. Nalepite broj u polje iznad da biste pratili svoj paket; vlastiti sajt GOFO-a takođe ima alat za praćenje. Broj dobijate od prodavnice koja je poslala porudžbinu, obično u njenom mejlu o slanju ili na stranici porudžbine. Nema ga tamo? Pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

## GOFO broj za praćenje: kako izgleda

Američki brojevi GOFO-a dolaze u četiri oblika. Oni koje Peek povezuje sa GOFO-om, sa izmišljenim ciframa:

| Oblik (izmišljen) | Šta je to |
| --- | --- |
| `GFUS12345678901234` | GFUS i zatim 14 cifara: američki broj tovarnog lista GOFO-a. Peek čita slovo O uneto odmah posle GFUS kao nulu |
| `GF1234567890123` | GF i zatim 13 cifara: starija serija koju GOFO još prati |
| `CR123456789012` | CR i zatim 12 cifara: još jedna starija serija |
| `MGP1234567890123` | MGP i zatim 13 cifara: broj za praćenje koji neki paketi nose uz svoj tovarni list GFUS |

Neki paketi nose i broj tovarnog lista GFUS i broj za praćenje CR, ili broj za praćenje MGP (MGP i 13 cifara), a bilo koji od njih nalazi isti paket. Na DHgate paketima koje GOFO dostavlja za [DHLink](carrier:dhlink), broj za praćenje je sopstveni broj DHLinka, `FC` i 13 cifara, a alat za praćenje GOFO-a pronalazi paket i po njemu.

**Brojevi koji izgledaju slično.** GOFO vodi mreže i u drugim zemljama, svaka sa svojim brojevima: broj `GFCA` sa 14 cifara pripada [GOFO Canada](carrier:gofo-ca), brojevi `GFFR` i `CIFR` pripadaju [GOFO France](carrier:gofo-fr), brojevi `GFIT` i `CIIT` pripadaju [GOFO Italy](carrier:gofo-it), brojevi `GFES` i `CIES` pripadaju GOFO Spain, a brojevi `GFNL` i `CINL` pripadaju GOFO Netherlands. Peek ih odmah prepoznaje i prati u mreži te zemlje. Broj `YT` pripada [YunExpress](carrier:yunexpress), čak i kada završnu dostavu obavlja GOFO: američki alat za praćenje GOFO-a prihvata isti broj, a praćenje YunExpressa prikazuje i skenove GOFO-a.

## Objašnjenje statusa praćenja GOFO

Skenovi GOFO-a su na engleskom jeziku. Ovo su oni na koje paket može da naiđe, otprilike redom; ne prolazi svaki paket kroz sve njih:

| Status GOFO-a | Šta znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping Label Created` | Pošiljalac je napravio nalepnicu. GOFO još nema paket. | „Label created” |
| `Pick Up Start` | GOFO je krenuo da preuzme paket od pošiljaoca; još ga nema kod sebe. | „Label created” |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO još nije primio paket iz skladišta pošiljaoca. | „Label created” |
| `Pick Up Success` | GOFO je preuzeo paket od pošiljaoca. | „Received by carrier” |
| `Arrived at GOFO Regional Origin Hub` | Stigao je u prvo čvorište GOFO-a. | „Received by carrier” |
| `Arrived at Sorting Center` | Stigao je u sortirni centar, pre regionalnog čvorišta. | „In transit” |
| `Arrived at GOFO Regional Hub` | Stigao je u čvorište na putu ka vama. | „In transit” |
| `Processing at GOFO Facility` | Sortira se u objektu GOFO-a. | „In transit” |
| `Departed GOFO Regional Hub` | Napustio je to čvorište. | „In transit” |
| `Loaded on Vehicle` | Utovaren je u vozilo za sledeću deonicu. | „In transit” |
| `In Transit to Next Facility` | Kreće se između objekata GOFO-a. | „In transit” |
| `Arrived at GOFO Delivery Station` | Nalazi se u lokalnoj stanici koja pokriva vaše područje. GOFO navodi da dostava obično sledi u roku od 1–2 kalendarska dana. | „In transit” |
| `Departed GOFO Delivery Station` | Napustio je tu stanicu. | „In transit” |
| `Out for Delivery` | Danas je kod vozača. | „Out for delivery” |
| `Delivered` | Vozač je dostavio paket. | „Delivered” |
| `Delivery Exception, Business Closed` | Vozač nije mogao da dostavi jer je poslovni objekat bio zatvoren. | „Delivery attempted” |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adresa je pogrešna ili nepotpuna, ponekad zabeležena dan posle propuštene dostave: paket čeka dok neko ne doda podatke koji nedostaju. | „Needs attention” |
| `Label Cancelled` | Nalepnica je otkazana: pod ovim brojem ne dolazi nikakav paket. | „Needs attention” |

Sken dostave GOFO-a može da doda detalj posle zareza, a njegova stranica za praćenje prikazuje i procenjeni datum dostave.

## GOFO dostava: fotografije i propuštene dostave

**Fotografije dostave.** Kad unesete ime primaoca upotrebljeno na porudžbini, stranica za praćenje GOFO-a prikazuje dokaz o dostavi, u većini slučajeva sa fotografijom mesta gde je paket ostavljen. Peek izostavlja fotografije.

**Propuštena dostava.** `Delivery Exception` znači da je vozač pokušao i nije uspeo da dostavi. Razlog sledi posle zareza i razlikuje se; `Business Closed` je jedan od njih. Peek tada prikazuje paket kao „Delivery attempted” i navodi red GOFO-a pod „What GOFO Express says”. GOFO navodi da obično pokušava ponovo u roku od 24 sata. Problem sa adresom, poput broja stana koji nedostaje, što praćenje GOFO-a može da prikaže kao `Incorrect/Insufficient Address…` (vidi gornju tabelu), može da vrati paket u lokalno skladište: javite to prodavnici koja ga je poslala. Paket ne možete sami da preuzmete kod GOFO-a.

## GOFO paket kasni, nije primljen ili nije naručen

**Ne pomera se.** Ako se prikazuju samo `Shipping Label Created`, `Pick Up Start` ili `Pickup Exception…`, GOFO još nema paket: pitajte prodavnicu da li ga je poslala. Posle jednog dana ovakvog stanja Peek kaže da pošiljalac još nije predao paket. Ako prođu četiri dana bez novog skena pre nego što paket krene na isporuku, Peek prikazuje napomenu sa linkom „Get help from GOFO Express” ka stranici korisničke podrške GOFO-a. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Vaša prava kad porudžbina kasni.** Po pravilu FTC-a Mail, Internet, or Telephone Order Merchandise Rule, prodavac mora da pošalje porudžbinu u roku koji navede, ili u roku od 30 dana od vaše porudžbine ako rok ne navede. Ako slanje kasni, prodavac mora da vas obavesti i da vam ponudi izbor između pristanka na kašnjenje i otkazivanja uz pun povraćaj novca. Ako ne pošalje, duguje vam pun povraćaj novca, ne samo poklon-karticu ili kredit u prodavnici. Prvi korak po FTC-u: kontaktirajte prodavca.

**Dostavljeno, ali nije primljeno.** Proverite fotografiju dostave na stranici za praćenje GOFO-a, pogledajte oko poštanskog sandučeta i pitajte komšije ili portira u zgradi. Zatim to prijavite GOFO-u, javite prodavnici i pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received). Ako nikada niste dobili porudžbinu, a firma neće da stornira naplatu, FTC navodi da je osporite kod izdavaoca svoje kartice. Za kreditnu karticu prigovor mora biti u pisanom obliku, u roku od 60 dana od slanja prvog izvoda sa tom naplatom.

**Paket koji vam je poslat, a niste ga naručili.** Po američkom zakonu ne morate da platite robu koju niste naručili niti da je šaljete nazad: FTC navodi da možete da je zadržite kao besplatan poklon.

**Izgubljeno.** Kontaktirajte prodavnicu: GOFO navodi da pošiljalac može za vas da otvori upit kod GOFO-a. Od prodavnice zatražite i povraćaj novca ili novu pošiljku; više u [izgubljeni paket](guide:lost-parcel).

**Vraćeno.** GOFO vraća paket oštećen u prevozu, ili paket sa pogrešnom ili nepotpunom adresom, ili adresom koju ne može da opsluži, poput vojne adrese. Kad je jednom na putu nazad, ne može da se zaustavi: zatražite od prodavnice novu pošiljku. Više u [vraćeno pošiljaocu](guide:returned-to-sender).

## Korisnička podrška GOFO Express

Za sve što se tiče same porudžbine počnite od prodavnice koja ju je poslala. Za samu dostavu, stranica korisničke podrške GOFO-a, ona koju otvara Peekov link „Get help from GOFO Express”, 4. novembra 2026. navodila je ove kontakte (vreme je istočnoameričko, Eastern):

- **Telefon, linija za primaoce:** +1 (949) 688-6032, od 9:00 do 21:00 od ponedeljka do petka, od 11:00 do 19:00 subotom i nedeljom.
- **WhatsApp:** +1 (787) 469-5811, od 9:00 do 21:00 od ponedeljka do petka, od 11:00 do 20:00 subotom i nedeljom.
- **Imejl:** cs@mail.gofo.com, ili obrazac za upite i čet na istoj stranici. Obrazac traži broj tovarnog lista, pa pripremite svoj GOFO broj.

## Praćenje paketa GOFO Express u Peeku

[Peek](/) odmah imenuje GOFO Express za broj `GFUS` („Detected carrier”). Za broj `GF`, `CR` ili `MGP` pita GOFO da li ima paket i imenuje GOFO Express kad ga ima. Razmaci u broju nisu važni. Dok GOFO ne prepozna broj, Peek nastavlja da proverava; paket zaveden pod GOFO Express (broj `GFUS` ili onaj za koji ste izabrali GOFO) u međuvremenu prikazuje „Waiting for GOFO Express”. Ako GOFO ni dva dana kasnije ne zna broj takvog paketa i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Na Peek nalogu broj se zatim ponovo proverava samo 3 i 7 dana posle dodavanja, a posle 14 dana više ne, osim ako se paket osveži ili se otvori njegov link. AliExpress / Cainiao prati deo porudžbina sa AliExpressa pod brojem `GFUS` GOFO-a: kad GOFO dva dana prikazuje samo nalepnicu, Peek pita i Cainiao za put pre GOFO-a. GOFO Express možete da izaberete i tasterom „Change” ili da nalepite američki link za praćenje GOFO-a koji sadrži `searchID=` i broj.

Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, Peek čita američko praćenje GOFO-a do svakih 30 minuta, i kad je paket na isporuci; inače svakog sata. Posle neuspele provere čeka sat vremena, a ručno osvežavanje čeka isto toliko. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, svaki sken sa gradom i saveznom državom koje GOFO navede za njega, ta mesta na mapi, tačno vreme svakog skena, vreme dostave i odredište. Peek iz svakog skena uklanja red sa kontaktima podrške GOFO-a i prikazuje svaki sken onako kako ga GOFO piše, kod dostave zajedno sa detaljem posle zareza. Peek prikazuje očekivani dan dostave GOFO-a dok paket ne krene na isporuku, ne bude dostavljen ili vraćen, a izostavlja fotografije dostave, koordinate i težinu, pa za fotografije otvorite stranicu GOFO-a. Peek može da vas obaveštava o svakom skenu, samo važnim koracima ili samo na dan dostave. Ne može umesto vas da kontaktira GOFO ni prodavnicu.

## Pitanja o praćenju GOFO

### Da li je GOFO Express pouzdan?

Da. GOFO Express je američki dostavljač paketa sa sopstvenim praćenjem koje prati pakete od skladišta pošiljaoca kroz čvorišta GOFO-a do njegovih dostavnih stanica. GOFO navodi da njegova američka mreža pokriva više od 12.000 poštanskih brojeva (ZIP codes) i doseže 75% stanovništva. GOFO vodi i mreže u Kanadi, Francuskoj, Italiji, Španiji i Holandiji, svaku sa svojim brojevima.

### Šta kod GOFO-a znači Shipping Label Created?

Pošiljalac je napravio nalepnicu za slanje, a GOFO još nema paket. Zatim dolaze `Pick Up Start`, kad GOFO krene da ga preuzme, i `Pick Up Success`, kad ga preuzme.

### Zašto moj GOFO broj za praćenje ne radi?

Proverite da li je reč o američkom GOFO broju: GFUS, GF, CR ili MGP. Brojevi `GFCA`, `GFFR`, `GFIT`, `GFES` i `GFNL` pripadaju mrežama GOFO-a u drugim zemljama, a brojevi `YT` YunExpressu. DHgate paket koji dostavlja GOFO može da se potraži na alatu za praćenje GOFO-a i po broju `FC` DHLinka. Ako vam je prodavnica tek dala broj, GOFO ga možda još ne poznaje: Peek nastavlja da proverava. Ako ga GOFO ni dva dana kasnije ne poznaje, a paket je zaveden pod GOFO Express, Peek traži od vas da ga proverite, izaberete drugog prevoznika ili obrišete paket. Ako prikazuje `Label Cancelled`, pod tim brojem ništa ne dolazi, pa tražite od prodavnice pravi broj.

### Zašto moja porudžbina sa AliExpressa ima GOFO broj?

Cainiao, koji prati porudžbine sa AliExpressa, neke od njih prati pod GOFO-ovim brojem GFUS kad ih GOFO dostavlja u SAD. Za broj GFUS Peek pita GOFO, a i Cainiao dok GOFO prikazuje samo nalepnicu. Više u [porudžbinama sa AliExpressa](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, imejl i radno vreme, obrazac i čet, bez ličnog preuzimanja; ČPP: dokaz o dostavi, ponovna dostava, problemi sa adresom, 1–2 dana od stanice, upit pošiljaoca, povraćaji
- [GOFO: Home](https://www.gofo.com/us/) – više od 12.000 poštanskih brojeva (ZIP codes), 75% stanovništva
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – rokovi slanja, kašnjenja i povraćaji novca, prigovori na kartične naplate, nenaručena roba
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva GOFO-a i njegove mreže u drugim zemljama, brojevi GFUS, CR i MGP, brojevi FC DHLinka, brojevi YunExpressa, alat za praćenje i stranica pomoći GOFO-a, tekstovi skenova, njihova značenja i šta Peek prikazuje za svaki, šta prikazuje stranica GOFO-a i šta Peek čita, Cainiao
:::
