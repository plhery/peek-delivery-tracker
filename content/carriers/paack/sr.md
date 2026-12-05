---
title: Paack praćenje: broj porudžbine, poštanski broj i termini
description: Pratite Paack paket sa brojem porudžbine i poštanskim brojem: termini dostave, značenja statusa, PaackGo Points, Evri PK brojevi i spajanje sa Colis Privé.
slug: paack-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

Paack je dostavna služba poslednje milje za onlajn prodavnice. Zajedno sa Colis Privé, koji od januara 2027. postepeno preuzima brend Paack, prisutan je u Španiji, Portugalu, Francuskoj, Belgiji i Luksemburgu. Pratite svoj paket i proverite očekivani dan i vremenski termin dostave tako što ćete uneti i broj porudžbine (ili barkod na nalepnici) i poštanski broj dostave na Paackovoj stranici za praćenje, ili nalepite broj u polje iznad i izaberite Paack.

## Broj za praćenje Paack: gde ga pronaći

Paackova stranica za praćenje traži broj porudžbine ili broj barkoda sa nalepnice paketa zajedno sa poštanskim brojem dostave. Većina Paackovih brojeva su sopstveni brojevi porudžbina prodavnice ili barkodovi nalepnica, pa nemaju stalan oblik: potražite ih u porukama prodavnice o porudžbini i slanju ili na nalepnici. Nemate broj? Pitajte prodavnicu ili pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

Bez stalnog oblika broj porudžbine može ličiti na broj drugog prevoznika (izmišljeni primeri):

| Broj porudžbine | Na šta liči |
| --- | --- |
| `123456789AB` | Slova i cifre: nijedan određeni prevoznik. |
| `12345678` | 8 cifara: takođe oblik Mondial Relaya, [Colisweb](carrier:colisweb)a i Heppnera. |
| `123456789012` | 12 cifara: takođe [FedEx](carrier:fedex)a, MRW-a, BRT-a i drugih. |

Ako prodavnica kaže da Paack dostavlja vašu porudžbinu, broj je Paackov, kakvog god oblika bio.

Pogrešan broj ili poštanski broj daje `Order not found. Incorrect order number or postal code.`

## Šta znače statusi praćenja Paack

Paackova stranica sažima put u četiri koraka (podaci o porudžbini primljeni, u distributivnom centru Paacka, na dostavi, dostavljeno), a istorija dodaje međukorake. Peek prikazuje svaki korak sopstvenim rečima:

| U Peeku | Šta to znači za vas |
| --- | --- |
| `Shipment information received` | Prodavnica je poslala Paacku podatke vaše porudžbine. Paack još nema paket. |
| `Shipment collected` | Prvo skeniranje paketa u Paackovom distributivnom centru. |
| `In transit` | Paack ga ima; još nije izašao na dostavu. |
| `Courier assigned` | Kurir je dodeljen za dostavu. Ponovo se pojavljuje pre svakog novog pokušaja. |
| `Out for delivery` | Kod kurira, u prikazanom vremenskom terminu. |
| `Delivery attempt failed`, `Delivery issue` | Ovog puta nije dostavljeno: kurir nije mogao da dostavi, ili je vaš PaackGo Point bio zatvoren, pun ili odbio paket. |
| `New delivery attempt scheduled` | Paack pokušava ponovo u novom prikazanom terminu. Kada ga Paack zakaže u samom trenutku neuspelog pokušaja, deo je tog koraka i Peek ga ne prikazuje zasebno. |
| `Ready for pickup` | Čeka u PaackGo Pointu; Paackova stranica daje vaš poslednji dan za preuzimanje. |
| `Delivered` | Dostavljeno ili preuzeto u PaackGo Pointu. |
| `Returning to sender`, `Returned to sender` | Vraća se u prodavnicu ili je već tamo: na primer nije preuzet na vreme, odbijen ili ostao neplaćen u PaackGo Pointu. |
| `Shipment exception` | Problem sa paketom, poput oštećenja ili gubitka u PaackGo Pointu: kontaktirajte prodavnicu. |

## Termini dostave Paack i PaackGo Points

**Vremenski termin.** Paackova stranica daje očekivani dan i vremenski termin dostave po lokalnom vremenu adrese dostave. Posle neuspelog pokušaja prikazani termin je za novi pokušaj.

**PaackGo Points** su Paackova mesta za preuzimanje. Kada je paket tamo, Paackova stranica prikazuje naziv i adresu mesta, poslednji dan za preuzimanje, kod za preuzimanje i QR kod. Ako ga ne preuzmete na vreme, vraća se prodavnici.

## Paket Paack kasni, nije dostavljen ili je oštećen

Kupili ste od prodavnice, ne od Paacka, pa povraćaj novca, povrati robe i otkazivanja idu preko prodavnice:

- **Kasni ili stoji:** pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating), zatim pitajte prodavnicu.
- **Vraćen prodavnici ili nema broja za praćenje:** pitajte prodavnicu.
- **Izgubljen ili oštećen:** kontaktirajte prodavnicu.
- **Dostavljen, ali ga nema:** pitajte ukućane i komšije, zatim prodavnicu. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Praćenje paketa Paack pomoću Peeka

[Peek](/) odmah prepoznaje Paack za `PK` i 18 cifara — broj na paketima koje Paack dostavlja za Evri International — i prati ih bez poštanskog broja. Odmah prepoznaje Paack i za broj nalepnice od `5340` i još 14 cifara ili od `94501369` i još 15 cifara, koji se pojavljuje na Paackovim paketima. Za broj paketa SHEIN — `C` ili `E`, šestocifreni datum (godina, mesec, dan) i još 8 cifara — "Change" navodi Paack pod "Fits this number". Ostali brojevi Paacka nemaju sopstveni oblik i Peek ne može da pita Paack da li poznaje neki. Svaki drugi broj sa slovima obično ostaje bez prevoznika ("Peek looks it up when you track"); broj sastavljen samo od cifara može biti ponuđen drugom prevozniku sa tim oblikom. Dodirnite "Change" i izaberite Paack, ili nalepite link ka Paackovoj stranici za praćenje sa `tracking_number=` sa mydeliveries.paack.app ili paack.co/shipments/tracking.

Zatim popunite "Delivery postcode". Označeno je kao opciono jer `PK` broju ne treba, ali Paack ostale porudžbine prikazuje samo sa njim, a poštanski broj u linku se ne koristi. Broj `PK` bez poštanskog broja prati se preko Evri Internationala; sa njim Peek prvo pita sopstvenu stranicu Paacka i prelazi na Evri International ako Paack ne pronađe par ili ne odgovori. Ako ste ranije uneli poštanski broj, Peek ga nudi ispod polja ("Use …") pri dodavanju paketa i u "Change carrier". Paack odgovara samo kad se oba podudaraju, pa pogrešan par izgleda kao nepoznat broj. Poštanski broj se šalje Paacku i, po potrebi, servisima za praćenje. Peek piše broj velikim slovima i uklanja razmake, tačke i crtice: ako se ništa ne pojavi, probajte i Paackovu stranicu sa brojem tačno kako je napisan.

Vidite status, istoriju i očekivani dan i termin po satu adrese dostave (vreme Kanarskih ostrva za poštanske brojeve koji počinju sa 35 ili 38). Vremena u istoriji prikazuju se u vašoj vremenskoj zoni: na peektracker.com i u aplikacijama za iPhone i Android red ispod nje navodi tu zonu ("Times are in your time zone: …"). U PaackGo Pointu Peek bi trebalo da prikaže njegov naziv i adresu (još nije viđeno na pravom paketu), nikada kod za preuzimanje, QR kod ni rok: za njih otvorite Paackovu stranicu. Koraci se prikazuju sopstvenim rečima Peeka; preuzimanje u PaackGo Pointu prikazuje se kao "Delivered". Paack ne daje mesto za svoja skeniranja i ne imenuje drugog prevoznika, pa Peek ne prati nijednog drugog. Za broj `PK`, međutim, istorija dolazi iz alata za praćenje Evri Internationala, sa njegovim formulacijama i mestima. Naziv prodavnice se izostavlja, a vaša adresa se ne prikazuje; vaše ime se prikazuje pod "Recipient" na stranici vašeg paketa, nikada na podeljenom linku. Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, provere idu do svakih 10 minuta, ili svaka 2 minuta na dan kada Paack skenira paket za dostavu, od 6:00 po lokalnom vremenu ili, kad Paack navede termin, pola sata pre nego što počne, dok god odgovara sopstveni alat Paacka ili Evrija (samo preko servisa za praćenje, svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače na sat vremena. Peek vas može obaveštavati o svakom skeniranju, važnim koracima ili samo na dan dostave. Posle dva dana bez novosti (12 sati dok paket još prikazuje "Label created" ili "Received by carrier"), Peek proverava svakog sata, i na svakih 6 sati posle sedam dana bez novosti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi.

## Pitanja o praćenju Paack

### Kako da proverim svoj vremenski termin dostave Paack?

Unesite broj porudžbine i poštanski broj dostave na Paackovoj stranici za praćenje (ili dodajte oba u Peek): Paack prikazuje očekivani dan dostave i lokalni vremenski termin, i ažurira ga kada se zakaže novi pokušaj.

### Zašto Paack traži moj poštanski broj i zašto piše "Order not found"?

Paack tretira broj porudžbine i poštanski broj dostave kao par — ako je bilo koji pogrešan ili pripada drugoj adresi, Paack vraća `Order not found`. Samo brojevi `PK` + 18 cifara (od Evri Internationala) prate se bez poštanskog broja u Peeku.

### Šta znači kada Paack pomeri dostavu za drugi termin?

Posle neuspelog kućnog pokušaja (`Delivery attempt failed`) ili zatvorenog/punog PaackGo Pointa (`Delivery issue`), Paack zakazuje novi pokušaj dostave i ažurira očekivani termin na svojoj stranici za praćenje.

### Kako funkcioniše preuzimanje u PaackGo Pointu?

Kada paket dostigne `Ready for pickup`, Paackova stranica za praćenje navodi naziv i adresu PaackGo Pointa, vaš poslednji dan preuzimanja, kod za preuzimanje i QR kod. Paketi ostavljeni posle roka vraćaju se prodavnici.

### Šta je Paack i kako je povezan sa Colis Privé?

Paack je dostavna služba poslednje milje za e-trgovinu koja se u leto 2026. spojila sa Colis Privé kako bi poslovala pod jedinstvenim brendom Paack, koji se postepeno uvodi od januara 2027. u Francuskoj, Belgiji, Luksemburgu, Španiji i Portugalu. Do tada, navodi Colis Privé, dostava i praćenje teku kao i obično: pratite svoj paket kod prevoznika kojeg navodi prodavnica.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. oktobar 2026: zajedno od leta 2026, jedan brend od januara 2027, pet zemalja, dostava i praćenje kao obično
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – broj porudžbine ili barkod nalepnice sa poštanskim brojem, poruka nije pronađeno, oblici brojeva, koraci i formulacije koje Peek čuva, termin dostave, PaackGo Points
:::
