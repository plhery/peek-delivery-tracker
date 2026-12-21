---
title: GOFO Express praćenje: statusi, fotografije i podrška
description: Pratite GOFO Express paket u SAD-u: kako izgleda broj za praćenje, što znače statusi, propuštene dostave, fotografije dostave i kontakt podrške.
slug: gofo-express-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

GOFO Express je američki dostavljač paketa: preuzima pošiljke iz skladišta pošiljatelja i prevozi ih kroz svoja čvorišta do dostavne stanice koja pokriva vaše područje. Zalijepite broj u polje iznad kako biste pratili svoj paket; vlastita stranica GOFO-a također ima alat za praćenje. Broj dobivate od trgovine koja je poslala narudžbu, obično u e-poruci o slanju ili na stranici narudžbe. Nema ga tamo? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

## GOFO broj za praćenje: kako izgleda

Američki brojevi GOFO-a dolaze u četiri oblika. One koje Peek povezuje s GOFO-om, s izmišljenim znamenkama:

| Oblik (izmišljen) | Što je to |
| --- | --- |
| `GFUS12345678901234` | GFUS i zatim 14 znamenki: američki broj tovarnog lista GOFO-a. Peek čita slovo O upisano odmah nakon GFUS kao nulu |
| `GF1234567890123` | GF i zatim 13 znamenki: starija serija koju GOFO još prati |
| `CR123456789012` | CR i zatim 12 znamenki: još jedna starija serija |
| `MGP1234567890123` | MGP i zatim 13 znamenki: broj za praćenje koji neki paketi nose uz svoj tovarni list GFUS |

Neki paketi nose i broj tovarnog lista GFUS i broj za praćenje CR, ili broj za praćenje MGP (MGP i 13 znamenki), a bilo koji od njih pronalazi isti paket. Na pošiljkama s DHgatea koje GOFO dostavlja za [DHLink](carrier:dhlink), broj za praćenje je vlastiti broj DHLinka, `FC` i 13 znamenki, a alat za praćenje GOFO-a pronalazi paket i po njemu.

**Brojevi koji izgledaju slično.** GOFO vodi mreže i u drugim državama, svaka sa svojim brojevima: broj `GFCA` s 14 znamenki pripada [GOFO Canada](carrier:gofo-ca), brojevi `GFFR` i `CIFR` pripadaju [GOFO France](carrier:gofo-fr), brojevi `GFIT` i `CIIT` pripadaju [GOFO Italy](carrier:gofo-it), brojevi `GFES` i `CIES` pripadaju GOFO Spain, a brojevi `GFNL` i `CINL` pripadaju GOFO Netherlands. Peek ih odmah prepoznaje i prati kroz mrežu te države. Broj `YT` pripada [YunExpress](carrier:yunexpress), čak i kad završnu dostavu obavlja GOFO: američki alat za praćenje GOFO-a prihvaća isti broj, a praćenje YunExpressa prikazuje i skenove GOFO-a.

## Objašnjenje statusa praćenja GOFO

Skenovi GOFO-a su na engleskom jeziku. Ovo su oni na koje paket može naići, otprilike redom; ne prolazi svaki paket kroz sve njih:

| Status GOFO-a | Što znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping Label Created` | Pošiljatelj je izradio naljepnicu. GOFO još nema paket. | „Label created“ |
| `Pick Up Start` | GOFO je krenuo preuzeti paket od pošiljatelja; još ga nema kod sebe. | „Label created“ |
| `Pickup Exception, GOFO has not Received the Package from the Warehouse yet.` | GOFO još nije primio paket iz skladišta pošiljatelja. | „Label created“ |
| `Pick Up Success` | GOFO je preuzeo paket od pošiljatelja. | „Received by carrier“ |
| `Arrived at GOFO Regional Origin Hub` | Stigao je u prvo čvorište GOFO-a. | „Received by carrier“ |
| `Arrived at Sorting Center` | Stigao je u sortirni centar, prije regionalnog čvorišta. | „In transit“ |
| `Arrived at GOFO Regional Hub` | Stigao je u čvorište na putu prema vama. | „In transit“ |
| `Processing at GOFO Facility` | Sortira se u objektu GOFO-a. | „In transit“ |
| `Departed GOFO Regional Hub` | Napustio je to čvorište. | „In transit“ |
| `Loaded on Vehicle` | Utovaren je u vozilo za sljedeću dionicu. | „In transit“ |
| `In Transit to Next Facility` | Kreće se između objekata GOFO-a. | „In transit“ |
| `Arrived at GOFO Delivery Station` | Nalazi se u lokalnoj stanici koja pokriva vaše područje. GOFO navodi da dostava obično slijedi u roku od 1–2 kalendarska dana. | „In transit“ |
| `Departed GOFO Delivery Station` | Napustio je tu stanicu. | „In transit“ |
| `Out for Delivery` | Danas je kod vozača. | „Out for delivery“ |
| `Delivered` | Vozač je dostavio paket. | „Delivered“ |
| `Delivery Exception, Business Closed` | Vozač nije mogao dostaviti jer je poslovni objekt bio zatvoren. | „Delivery attempted“ |
| `Incorrect/Insufficient Address, Additional Details Required for Delivery.` | Adresa je pogrešna ili nepotpuna, ponekad zabilježena dan nakon propuštene dostave: paket čeka dok netko ne doda podatke koji nedostaju. | „Needs attention“ |
| `Label Cancelled` | Naljepnica je otkazana: pod ovim brojem ne dolazi nikakav paket. | „Needs attention“ |

Sken dostave GOFO-a može dodati pojedinost iza zareza, a njegova stranica za praćenje prikazuje i procijenjeni datum dostave.

## GOFO dostava: fotografije i propuštene dostave

**Fotografije dostave.** Kad unesete ime primatelja upotrijebljeno na narudžbi, stranica za praćenje GOFO-a prikazuje dokaz o dostavi, u većini slučajeva s fotografijom mjesta na kojem je paket ostavljen. Peek izostavlja fotografije.

**Propuštena dostava.** `Delivery Exception` znači da je vozač pokušao i nije uspio dostaviti. Razlog slijedi iza zareza i razlikuje se; `Business Closed` je jedan od njih. Peek tada prikazuje paket kao „Delivery attempted“ i navodi redak GOFO-a pod „What GOFO Express says“. GOFO navodi da obično ponovno pokušava unutar 24 sata. Problem s adresom, poput broja stana koji nedostaje, što praćenje GOFO-a može prikazati kao `Incorrect/Insufficient Address…` (vidi gornju tablicu), može vratiti paket u lokalno skladište: javite to trgovini koja ga je poslala. Paket ne možete sami preuzeti kod GOFO-a.

## GOFO paket kasni, nije primljen ili nije naručen

**Ne miče se.** Ako se prikazuju samo `Shipping Label Created`, `Pick Up Start` ili `Pickup Exception…`, GOFO još nema paket: pitajte trgovinu je li ga poslala. Nakon jednog dana takvog stanja Peek navodi da pošiljatelj još nije predao paket. Ako prođu četiri dana bez novog skena prije nego što paket krene u dostavu, Peek prikazuje napomenu s poveznicom „Get help from GOFO Express“ na stranicu korisničke podrške GOFO-a. Više o [praćenju koje se ne ažurira](guide:tracking-not-updating).

**Vaša prava kad narudžba kasni.** Prema FTC-ovu pravilu Mail, Internet, or Telephone Order Merchandise Rule, prodavatelj mora poslati narudžbu u roku koji navede, ili unutar 30 dana od vaše narudžbe ako ne navede rok. Ako slanje kasni, prodavatelj vas mora obavijestiti i dati vam izbor između pristanka na kašnjenje i otkazivanja uz puni povrat novca. Ako ne pošalje, duguje vam puni povrat novca, ne samo poklon-bon ili kredit u trgovini. Prvi korak prema FTC-u: kontaktirajte prodavatelja.

**Dostavljeno, ali nije primljeno.** Provjerite fotografiju dostave na stranici za praćenje GOFO-a, pogledajte oko poštanskog sandučića te pitajte susjede ili recepciju zgrade. Zatim to prijavite GOFO-u, javite trgovini i pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received). Ako nikad niste dobili narudžbu, a tvrtka ne želi stornirati naplatu, FTC navodi da naplatu osporite kod izdavatelja svoje kartice. Za kreditnu karticu prigovor mora biti u pisanom obliku, u roku od 60 dana od slanja prvog izvoda s tom naplatom.

**Paket koji vam je poslan, a niste ga naručili.** Prema američkom zakonu ne morate platiti robu koju niste naručili niti je poslati natrag: FTC navodi da je možete zadržati kao besplatan dar.

**Izgubljeno.** Kontaktirajte trgovinu: GOFO navodi da pošiljatelj može za vas otvoriti upit kod GOFO-a. Od trgovine zatražite i povrat novca ili novu pošiljku; više u [izgubljeni paket](guide:lost-parcel).

**Vraćeno.** GOFO vraća paket oštećen u prijevozu ili paket čija je adresa pogrešna, nepotpuna ili je GOFO ne može opslužiti, poput vojne adrese. Kad krene natrag, ne može se zaustaviti: zatražite od trgovine novu pošiljku. Više u [vraćeno pošiljatelju](guide:returned-to-sender).

## Korisnička podrška GOFO Express

Za sve vezano uz samu narudžbu počnite s trgovinom koja ju je poslala. Za samu dostavu stranica korisničke podrške GOFO-a, ona koju otvara Peekova poveznica „Get help from GOFO Express“, 4. studenoga 2026. navodila je ove kontakte (vrijeme je istočnoameričko, Eastern):

- **Telefon, linija za primatelje:** +1 (949) 688-6032, od 9:00 do 21:00 od ponedjeljka do petka, od 11:00 do 19:00 subotom i nedjeljom.
- **WhatsApp:** +1 (787) 469-5811, od 9:00 do 21:00 od ponedjeljka do petka, od 11:00 do 20:00 subotom i nedjeljom.
- **E-pošta:** cs@mail.gofo.com, ili obrazac za upite i chat na istoj stranici. Obrazac traži broj tovarnog lista, pa pripremite svoj GOFO broj.

## Praćenje paketa GOFO Express u Peeku

[Peek](/) odmah imenuje GOFO Express za broj `GFUS` („Detected carrier“). Za broj `GF`, `CR` ili `MGP` pita GOFO ima li paket i imenuje GOFO Express kad ga ima. Razmaci u broju nisu važni. Dok GOFO ne prepozna broj, Peek nastavlja provjeravati; paket zaveden pod GOFO Express (broj `GFUS` ili onaj za koji ste odabrali GOFO) u međuvremenu prikazuje „Waiting for GOFO Express“. Ako GOFO ni dva dana poslije ne zna broj takvog paketa i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Na Peek računu broj se zatim ponovno provjerava samo 3 i 7 dana nakon dodavanja, a nakon 14 dana više ne, osim ako se paket osvježi ili se otvori njegova poveznica. AliExpress / Cainiao prati dio narudžbi s AliExpressa pod brojem `GFUS` GOFO-a: kad GOFO dva dana prikazuje samo naljepnicu, Peek pita i Cainiao za put prije GOFO-a. GOFO Express možete odabrati i tipkom „Change“ ili zalijepiti američku poveznicu za praćenje GOFO-a koja sadrži `searchID=` i broj.

Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, Peek čita američko praćenje GOFO-a do svakih 30 minuta, i kad je paket na dostavi; inače svaki sat. Nakon neuspjele provjere čeka sat vremena, a ručno osvježavanje čeka jednako dugo. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, svaki sken s gradom i saveznom državom koje GOFO za njega navede, ta mjesta na karti, točno vrijeme svakog skena, vrijeme dostave i odredište. Peek iz svakog skena uklanja redak s kontaktima podrške GOFO-a i prikazuje svaki sken onako kako ga GOFO piše, kod dostave zajedno s pojedinošću iza zareza. Peek prikazuje očekivani dan dostave GOFO-a dok paket ne krene u dostavu, ne bude dostavljen ili vraćen, a izostavlja fotografije dostave, koordinate i težinu, pa za fotografije otvorite stranicu GOFO-a. Peek vas može obavještavati o svakom skenu, samo važnim koracima ili samo na dan dostave. Ne može umjesto vas kontaktirati GOFO ni trgovinu.

## Pitanja o praćenju GOFO

### Je li GOFO Express pouzdan?

Da. GOFO Express je američki dostavljač paketa s vlastitim praćenjem koje prati pošiljke od skladišta pošiljatelja kroz čvorišta GOFO-a do njegovih dostavnih stanica. GOFO navodi da njegova američka mreža pokriva više od 12.000 poštanskih brojeva (ZIP codes) i doseže 75 % stanovništva. GOFO vodi i mreže u Kanadi, Francuskoj, Italiji, Španjolskoj i Nizozemskoj, svaku sa svojim brojevima.

### Što znači Shipping Label Created kod GOFO-a?

Pošiljatelj je izradio naljepnicu za slanje, a GOFO još nema paket. Zatim dolaze `Pick Up Start`, kad GOFO krene po njega, i `Pick Up Success`, kad ga preuzme.

### Zašto moj GOFO broj za praćenje ne radi?

Provjerite je li riječ o američkom GOFO broju: GFUS, GF, CR ili MGP. Brojevi `GFCA`, `GFFR`, `GFIT`, `GFES` i `GFNL` pripadaju mrežama GOFO-a u drugim državama, a brojevi `YT` YunExpressu. Paket s DHgatea koji dostavlja GOFO može se na alatu za praćenje GOFO-a potražiti i po broju `FC` DHLinka. Ako vam je trgovina tek dala broj, GOFO ga možda još ne poznaje: Peek nastavlja provjeravati. Ako ga GOFO ni dva dana poslije ne poznaje, a paket je zaveden pod GOFO Express, Peek vas traži da ga provjerite, odaberete drugog prijevoznika ili izbrišete paket. Ako prikazuje `Label Cancelled`, pod tim brojem ništa ne dolazi, pa pitajte trgovinu za ispravan broj.

### Zašto moja narudžba s AliExpressa ima GOFO broj?

Cainiao, koji prati narudžbe s AliExpressa, dio njih prati pod GOFO-ovim brojem GFUS kad ih GOFO dostavlja u SAD-u. Za broj GFUS Peek pita GOFO, a i Cainiao dok GOFO prikazuje samo naljepnicu. Više u [narudžbama s AliExpressa](guide:aliexpress-orders).

:::sources
- [GOFO: Customer Service](https://www.gofo.com/us/customer-service) – telefon, WhatsApp, e-pošta i radno vrijeme, obrazac i chat, bez osobnog preuzimanja; ČPP: dokaz o dostavi, ponovna dostava, problemi s adresom, 1–2 dana od stanice, upit pošiljatelja, povrati
- [GOFO: Home](https://www.gofo.com/us/) – više od 12.000 poštanskih brojeva (ZIP codes), 75 % stanovništva
- [FTC: What To Do if You're Billed for Things You Never Got, or You Get Unordered Products](https://consumer.ftc.gov/articles/what-do-if-youre-billed-things-you-never-got-or-you-get-unordered-products) – rokovi slanja, kašnjenja i povrati novca, prigovori na kartične naplate, nenaručena roba
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva GOFO-a i njegove mreže u drugim državama, brojevi GFUS, CR i MGP, brojevi FC DHLinka, brojevi YunExpressa, alat za praćenje i stranica pomoći GOFO-a, tekstovi skenova, njihova značenja i što Peek prikazuje za svaki, što prikazuje stranica GOFO-a i što Peek čita, Cainiao
:::
