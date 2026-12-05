---
title: Paack praćenje: broj narudžbe, poštanski broj i termini
description: Pratite Paack paket s brojem narudžbe i poštanskim brojem: termini dostave, značenja statusa, PaackGo Points, Evri PK brojevi i spajanje s Colis Privéom.
slug: paack-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

Paack je dostavna služba zadnje milje za internetske trgovine. Zajedno s Colis Privéom, koji od siječnja 2027. postupno preuzima brend Paack, prisutan je u Španjolskoj, Portugalu, Francuskoj, Belgiji i Luksemburgu. Pratite svoj paket i provjerite očekivani dan i vremenski termin dostave tako da unesete i broj narudžbe (ili barkod s naljepnice) i poštanski broj dostave na Paackovoj stranici za praćenje, ili zalijepite broj u polje iznad i odaberite Paack.

## Broj za praćenje Paack: gdje ga pronaći

Paackova stranica za praćenje traži broj narudžbe ili broj barkoda s naljepnice paketa zajedno s poštanskim brojem dostave. Većina Paackovih brojeva su vlastiti brojevi narudžbi trgovine ili barkodovi naljepnica pa nemaju stalan oblik: potražite ih u porukama trgovine o narudžbi i slanju ili na naljepnici. Nemate broj? Pitajte trgovinu ili pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

Bez stalnog oblika broj narudžbe može izgledati kao broj drugog prijevoznika (izmišljeni primjeri):

| Broj narudžbe | Čemu je sličan |
| --- | --- |
| `123456789AB` | Slova i znamenke: nijedan određeni prijevoznik. |
| `12345678` | 8 znamenki: također oblik Mondial Relaya, [Colisweb](carrier:colisweb)a i Heppnera. |
| `123456789012` | 12 znamenki: također [FedEx](carrier:fedex)a, MRW-a, BRT-a i drugih. |

Ako trgovina kaže da vašu narudžbu dostavlja Paack, broj je Paackov bez obzira na oblik.

Pogrešan broj ili poštanski broj daje poruku `Order not found. Incorrect order number or postal code.`

## Što znače statusi praćenja Paack

Paackova stranica sažima put u četiri koraka (podaci o narudžbi primljeni, u distribucijskom centru Paacka, na dostavi, dostavljeno), a povijest dodaje međukorake. Peek svaki korak prikazuje vlastitim riječima:

| U Peeku | Što to znači za vas |
| --- | --- |
| `Shipment information received` | Trgovina je poslala Paacku podatke o vašoj narudžbi. Paack još nema paket. |
| `Shipment collected` | Paackovo prvo skeniranje paketa u distribucijskom centru. |
| `In transit` | Paack ga ima; još nije na dostavi. |
| `Courier assigned` | Dostavljač je dodijeljen za dostavu. Ponovno se pojavljuje prije svakog novog pokušaja. |
| `Out for delivery` | Kod dostavljača, u prikazanom vremenskom terminu. |
| `Delivery attempt failed`, `Delivery issue` | Ovog puta nije dostavljeno: dostavljač nije mogao dostaviti, ili je vaš PaackGo Point bio zatvoren, pun ili odbio paket. |
| `New delivery attempt scheduled` | Paack pokušava ponovno u novom prikazanom terminu. Kada ga Paack zakaže u istom trenutku kao neuspjeli pokušaj, dio je tog koraka i Peek ga ne prikazuje zasebno. |
| `Ready for pickup` | Čeka u PaackGo Pointu; Paackova stranica navodi vaš zadnji dan za preuzimanje. |
| `Delivered` | Dostavljeno ili preuzeto u PaackGo Pointu. |
| `Returning to sender`, `Returned to sender` | Vraća se u trgovinu ili je već natrag ondje: primjerice nije preuzet na vrijeme, odbijen je ili ostao neplaćen u PaackGo Pointu. |
| `Shipment exception` | Problem s paketom, poput oštećenja ili gubitka u PaackGo Pointu: kontaktirajte trgovinu. |

## Termini dostave Paack i PaackGo Points

**Termin dostave.** Paackova stranica navodi očekivani dan i vremenski termin dostave po lokalnom vremenu adrese dostave. Nakon neuspjelog pokušaja prikazani je termin za novi pokušaj.

**PaackGo Points** su Paackova preuzimna mjesta. Kada je paket ondje, Paackova stranica prikazuje naziv i adresu mjesta, vaš zadnji dan za preuzimanje, kod za preuzimanje i QR kod. Ako ga ne preuzmete na vrijeme, vraća se u trgovinu.

## Paket Paack kasni, nije dostavljen ili je oštećen

Kupili ste od trgovine, a ne od Paacka, pa povrati novca, povrati robe i otkazivanja idu preko trgovine:

- **Kasni ili stoji:** pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating), zatim pitajte trgovinu.
- **Vraćeno u trgovinu ili nemate broj za praćenje:** pitajte trgovinu.
- **Izgubljen ili oštećen:** kontaktirajte trgovinu.
- **Dostavljen, ali ga nema:** pitajte ukućane i susjede, zatim trgovinu. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Praćenje paketa Paack uz Peek

[Peek](/) odmah imenuje Paack za `PK` i 18 znamenki — broj na paketima koje Paack dostavlja za Evri International — i prati ih bez poštanskog broja. Odmah imenuje Paack i za broj naljepnice od `5340` i još 14 znamenki ili od `94501369` i još 15 znamenki, koji se pojavljuje na paketima Paacka. Za broj paketa SHEIN — `C` ili `E`, šesteroznamenkasti datum (godina, mjesec, dan) i još 8 znamenki — "Change" navodi Paack pod "Fits this number". Ostali brojevi Paacka nemaju vlastiti oblik i Peek ne može pitati Paack poznaje li neki. Svaki drugi broj sa slovima obično ne dobiva prijevoznika ("Peek looks it up when you track"); onaj sastavljen samo od znamenki može biti ponuđen drugom prijevozniku s tim oblikom. Dodirnite "Change" i odaberite Paack, ili zalijepite poveznicu na Paackovu stranicu za praćenje s `tracking_number=` s mydeliveries.paack.app ili paack.co/shipments/tracking.

Zatim ispunite "Delivery postcode". Označeno je kao neobavezno jer `PK` broju ne treba, ali Paack ostale narudžbe prikazuje samo s njim, a poštanski broj unutar poveznice se ne koristi. Broj `PK` bez poštanskog broja prati se putem Evri Internationala; s njim Peek najprije pita vlastitu stranicu Paacka i prelazi na Evri International ako Paack ne pronađe par ili ne odgovori. Ako ste već ranije unijeli poštanski broj, Peek ga predlaže ispod polja ("Use …") pri dodavanju paketa i u "Change carrier". Paack odgovara samo kad se oboje podudara, pa pogrešan par izgleda kao nepoznat broj. Poštanski broj šalje se Paacku i, kad je potrebno, servisima za praćenje. Peek piše broj velikim slovima i uklanja razmake, točke i crtice: ako se ništa ne pojavi, probajte i Paackovu stranicu s brojem točno kako je napisan.

Vidite status, povijest te očekivani dan i termin po satu adrese dostave (vrijeme Kanarskih otoka za poštanske brojeve koji počinju s 35 ili 38). Vremena u povijesti prikazuju se u vašoj vremenskoj zoni: na peektracker.com i u aplikacijama za iPhone i Android redak ispod nje navodi zonu ("Times are in your time zone: …"). U PaackGo Pointu Peek bi trebao prikazati njegov naziv i adresu (još nije viđeno na stvarnom paketu), nikad kod za preuzimanje, QR kod ni rok: za njih otvorite Paackovu stranicu. Koraci se prikazuju vlastitim riječima Peeka; preuzimanje u PaackGo Pointu prikazuje se kao "Delivered". Paack ne daje mjesto za svoja skeniranja i ne imenuje drugog prijevoznika, pa Peek ne prati nijednog drugog. Za broj `PK`, međutim, povijest dolazi iz alata za praćenje Evri Internationala, s njegovim tekstom i mjestima. Naziv trgovine izostavlja se, a vaša adresa ne prikazuje se; vaše ime prikazuje se pod "Recipient" na stranici vašeg paketa, nikad na podijeljenoj poveznici. Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, provjere idu do svakih 10 minuta, ili svake 2 minute na dan kada Paack skenira paket za dostavu, od 6:00 po lokalnom vremenu ili, kad Paack navede termin, pola sata prije nego što počne, dok god odgovara vlastiti alat Paacka ili Evrija (samo preko servisa za praćenje, svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Peek vas može obavještavati o svakom skeniranju, važnim koracima ili samo na dan dostave. Nakon dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na "Label created". Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi.

## Pitanja o praćenju Paack

### Kako mogu provjeriti svoj vremenski termin dostave Paack?

Unesite broj narudžbe i poštanski broj dostave na Paackovoj stranici za praćenje (ili dodajte oboje u Peek): Paack prikazuje očekivani dan dostave i lokalni vremenski termin te ga ažurira kad se zakaže novi pokušaj.

### Zašto Paack traži moj poštanski broj i zašto piše "Order not found"?

Paack tretira broj narudžbe i poštanski broj dostave kao par — ako je bilo koji pogrešan ili pripada drugoj adresi, Paack vraća `Order not found`. Samo brojevi `PK` + 18 znamenki (od Evri Internationala) prate se bez poštanskog broja u Peeku.

### Što znači kada Paack pomakne dostavu za drugi termin?

Nakon neuspjelog kućnog pokušaja (`Delivery attempt failed`) ili zatvorenog/punog PaackGo Pointa (`Delivery issue`), Paack zakazuje novi pokušaj dostave i ažurira očekivani termin na svojoj stranici za praćenje.

### Kako funkcionira preuzimanje u PaackGo Pointu?

Kada paket dosegne `Ready for pickup`, Paackova stranica za praćenje navodi naziv i adresu PaackGo Pointa, vaš zadnji dan preuzimanja, kod za preuzimanje i QR kod. Paketi ostavljeni nakon roka vraćaju se u trgovinu.

### Što je Paack i kako je povezan s Colis Privéom?

Paack je dostavna služba zadnje milje za e-trgovinu koja se u ljeto 2026. spojila s Colis Privéom kako bi poslovala pod jedinstvenim brendom Paack, koji se postupno uvodi od siječnja 2027. u Francuskoj, Belgiji, Luksemburgu, Španjolskoj i Portugalu. Do tada, navodi Colis Privé, dostava i praćenje teku kao i obično: pratite svoj paket kod prijevoznika kojeg navodi trgovina.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. listopada 2026.: zajedno od ljeta 2026., jedan brend od siječnja 2027., pet zemalja, dostava i praćenje kao i obično
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – broj narudžbe ili barkod naljepnice s poštanskim brojem, poruka nije pronađeno, oblici brojeva, koraci i tekst koji Peek sprema, termin dostave, PaackGo Points
:::
