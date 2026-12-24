---
title: Ruska pošta (Почта России) praćenje: RU i 80 brojevi
description: Pratite paket Ruske pošte (Почта России, Russian Post) do Srbije: RU i 80 brojevi, značenje ruskih statusa, predaja Pošti Srbije, carina, PDV i preuzimanje.
slug: ruska-posta-pracenje-posiljke
published: 2026-12-06
updated: 2026-12-25
---

Ruska pošta (Почта России, Pochta Rossii, pochta.ru, na engleskom Russian Post) nacionalna je poštanska služba Rusije: prenosi pakete unutar Rusije, iz Rusije u inostranstvo i iz inostranstva u Rusiju. Nalepite broj koji Vam je dao pošiljalac ili prodavnica u polje iznad: `RU` broj ili 14 cifara koje počinju sa `80` za paket poslat Ruskom poštom, odnosno broj prevoznika pošiljaoca za paket poslat u Rusiju. Peek čita praćenje Ruske pošte na engleskom i paket koji ide u Srbiju može dalje da prati kod [Pošte Srbije](carrier:posta-srbije).

## Broj za praćenje Ruske pošte: kako izgleda

Sa izmišljenim ciframa:

| Broj (izmišljen) | Šta je to |
| --- | --- |
| `RR482910576RU` | Dva slova, devet cifara i `RU`: međunarodni format koji se završava oznakom Rusije. Poslednja od devet cifara je kontrolna cifra. Kada je ona ispravna, Peek odmah navodi Russian Post ako broj počinje sa `C`, `E`, `L` ili `R`, a inače prikazuje "Unknown postal carrier" (pogledajte niže). |
| `80482910573649` | 14 cifara koje počinju sa `80`, poslednja je kontrolna cifra. Peek ga povezuje sa Russian Post samo kao slabo poklapanje: DPD, SEUR, BRT i drugi prevoznici imaju brojeve istog oblika. |
| `80482910573642` | Isti oblik sa pogrešnom kontrolnom cifrom. Peek tada ne predlaže Russian Post, samo druge prevoznike: ako je to broj Ruske pošte, proverite da li ste pogrešili cifru. |
| `RR482910576CN` | Broj koji je izdala druga pošta, ovde [China Post](carrier:china-post). Peek ga prati kod te pošte, i kada paket putuje u Rusiju. |

Razmaci i mala slova u Peek-u nisu važni. Ako ne možete da pronađete broj, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number) (na engleskom).

## Značenje statusa praćenja Ruske pošte

Ruska pošta piše svoje korake na ruskom. Peek ih u obliku iz donje tabele čita na praćenju Qwintry-ja, posrednika koji deo paketa predaje Ruskoj pošti: za paket dodat sa Qwintry brojem ili dodat sa `RU` brojem i vođen pod Qwintry-jem (pogledajte „Paketi iz Qwintry-ja” niže). Tamo svaki korak Ruske pošte ima operaciju, kao što je `обработка` (obrada), zatim red sa detaljem i poštu na kraju. Gde nema reda sa detaljem, sama operacija je korak. Otprilike redosledom kojim stižu:

| Ruska pošta piše | Šta znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `Партионный` | Ruska pošta je preuzela paket u zbirnoj pošiljci sa drugima (operacija `приём`, prijem). | "In transit" |
| `экспорт международной почты` | Izvoz međunarodne pošte: paket se otprema iz zemlje u kojoj se nalazi. | "In transit" |
| `Прибыло на территорию РФ` | Paket je stigao u Rusiju. | "In transit" |
| `импорт международной почты` | Uvoz međunarodne pošte: paket se prima u Rusiju. | "In transit" |
| `приём на таможню` | Predat carini. | "At customs" |
| `Выпущено таможней` | Carina ga je pustila: ponovo je na putu. | "In transit" |
| `Покинуло место международного обмена` | Napustio je poštu za razmenu međunarodnih pošiljaka. | "In transit" |
| `Сортировка` | Sortiranje. | "In transit" |
| `Прибыло в сортировочный центр`, `Покинуло сортировочный центр` | Stigao je u sortirni centar, pa ga je napustio. | "In transit" |
| `Прибыло в место вручения` | Stigao je u poštu koja će ga uručiti ili izdati. | "In transit" |
| `Передано почтальону` | Predat poštaru za dostavu. | "Out for delivery" |
| `Временное отсутствие адресата` | Nije uručen: niste bili kod kuće. | "Delivery attempted" |
| `Адресат заберет отправление сам` | Nije uručen jer ćete paket sami preuzeti. | "Delivery attempted" |
| `Вручение адресату` | Uručen Vama, primaocu. | "Delivered" |

Za sve ostale pakete Peek čita sopstveno praćenje Ruske pošte, koje mu daje korake na engleskom, na primer:

| Ruska pošta piše | Šta znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `Tracking number assigned` | Broj je dodeljen, ali paket još nije predat u pošti. | "Label created" |
| `Arrived at the Post office` | Paket je predat u pošti. | "Received by carrier" |
| `Sorting`, `Arrived at the local distribution center`, `Departed from local distribution center` | Sortiranje i prevoz kroz Rusiju. | "In transit" |
| `Retained by customs in …` | Carina zemlje porekla produžava rok za puštanje paketa. | "At customs" |
| `Prepared for shipment from Russia`, `Released from Russia` | Izvoz: paket je spreman za otpremu i predat prevozniku koji ga nosi u inostranstvo. | "In transit" |
| `Passed registration in …` | Pošta odredišne zemlje, na primer Srbije, primila ga je u svojoj izmeničnoj pošti, pre carine te zemlje. | "In transit" |
| `Available for pickup at the Post Office` | Čeka Vas u pošti. | "Ready for pickup" |
| `Handed over for temporary storage` | Predat na privremeno čuvanje. | "Needs attention" |
| `Returned to the sender` | Vraća se pošiljaocu. | "Needs attention" |

## Paket iz Rusije u Srbiju: ko ga uručuje

Poštanske pošiljke iz inostranstva u Srbiji uručuje [Pošta Srbije](carrier:posta-srbije): prema Upravi carina, ona je nadležna za praćenje, prevoz i otpremu pošiljaka koje stižu iz inostranstva. Pošta Srbije pretražuje pošiljke po broju u formatu dva slova, devet cifara, dva slova, a u alatu „Pratite status” na posta.rs prati pakete (`C…`), preporučene pošiljke iz inostranstva (`R…`) i EMS (`E…`): za takav paket tamo možete da unesete isti `RU` broj.

**Šta radi Peek.** Za `RU` broj vođen pod Russian Post praćenje Ruske pošte navodi zemlju odredišta. Kada je to Srbija, Peek sa istim `RU` brojem pita i Poštu Srbije, čije praćenje sam čita. Čim Pošta Srbije pokaže skeniranje bar jednako sveže kao poslednje kod Ruske pošte, Peek prati paket tamo i čuva korake Ruske pošte u istoriji. Za broj od 14 cifara sa `80` Peek ne prelazi na Poštu Srbije.

**Obaveštenje i preuzimanje.** O prispeću Vas Pošta Srbije obaveštava izveštajem o prispeću, SMS ili Viber porukom, imejlom ili na drugi način. Ako Pošta sa pošiljaocem nije ugovorila drugačije, pošiljka iz inostranstva čeka u pošti **20 dana**, a paket iz inostranstva **30 dana** u mestima gde se dostava vrši jednom nedeljno. Rok teče od narednog dana od obaveštenja. Pošiljku bez oznake „lično” mogu da podignu primalac, ovlašćeno lice ili odrasli član porodičnog domaćinstva, uz izveštaj o prispeću i lična dokumenta sa adresom na koju pošiljka glasi. Identitet se dokazuje važećom ličnom ispravom, kao što su lična karta ili pasoš; vozačka dozvola novog obrasca i probna vozačka dozvola ne važe.

**Rokovi.** Za međunarodne pakete Pošta Srbije navodi očekivano vreme prenosa od 7 do 15 dana, uz napomenu da u međunarodnom saobraćaju nema garantovanih rokova.

Rokove dostave, čuvanja i pokušaja dostave u Rusiji Peek nije mogao da proveri na sajtu Ruske pošte, pa ih ova stranica ne daje.

## Carina i PDV za paket iz Rusije

Srbija nije u Evropskoj uniji i pravila EU ovde ne važe. Prema Pošti Srbije, sve međunarodne pošiljke podležu carinskom nadzoru, a prema Upravi carina:

- **Poklon od fizičkog lica** (pošiljalac i primalac su fizička lica, a paket se šalje besplatno): do 70 evra ne plaćaju se ni uvozne dažbine ni PDV.
- **PDV od 20%** plaća se na ostale pošiljke bez obzira na vrednost, uključujući kupovinu u prodavnici.
- **Carina** se plaća kada vrednost prelazi 50 evra (za poklon od fizičkog lica 70 evra): do 3.000 evra po jedinstvenoj stopi od 10%, a PDV se tada obračunava na vrednost uvećanu za carinu. Iznad 3.000 evra sprovodi se redovan carinski postupak.

Carinska služba naplaćuje samo uvozne dažbine, ako ih ima, i PDV. Pošta Srbije pri uručenju posebno naplaćuje svoje usluge: zastupanje pri izradi elektronske carinske deklaracije ili podnošenje pošiljke na carinski pregled, proviziju za uplatu i ležarinu. Za pitanja o tim uslugama Uprava carina upućuje na posta.carinjenja@posta.rs.

**Provera obračuna.** Iznos proverite na stranici Uprave carina app1.carina.rs/info/portal/posta: upišite ime i prezime primaoca tačno onako kako stoje na pošiljci.

**Ne slažete se sa obračunom?** Možete da odbijete pošiljku i u pošti nadležnoj za uručenje podnesete pisanu primedbu: neotvorena pošiljka se sa primedbom šalje pošti carinjenja, a odluku donosi carinarnica. Uz žalbu se plaća republička administrativna taksa. Ako ste pošiljku već preuzeli i platili, carinarnici možete podneti zahtev za povraćaj više naplaćenih dažbina. Kada carina traži dokumentaciju, rok je 30 dana; bez nje se pošiljka vraća pošiljaocu.

**Lažne poruke.** Uprava carina upozorava na poruke i mejlove koji u ime carine traže hitnu uplatu pre preuzimanja: ništa ne plaćajte bez provere.

Više u [paketi zadržani na carini](guide:customs) (na engleskom).

## Paket Ruske pošte ne stiže ili je praćenje stalo

**Još nema koraka.** Praćenje Ruske pošte ili servisi za praćenje možda još nemaju broj, ili pošiljalac još nije predao paket. Peek nastavlja da proverava. Ako se posle nekoliko dana ništa ne promeni, proverite broj sa pošiljaocem.

**Na carini.** "At customs" posle `Retained by customs in …` znači carinu u Rusiji. Kada paket stigne u Srbiju, carinjenje ide preko Pošte Srbije i Uprave carina (pogledajte gore).

**Peek kasni za pochta.ru.** Kada praćenje Ruske pošte ne odgovori Peek-u, uskače servis za praćenje, koji može da kasni za samim praćenjem Ruske pošte. Uporedite sa pochta.ru ili posta.rs pre nego što se zabrinete.

**Isporučeno, a paketa nema.** Ako Peek pokazuje "Delivered", a Vi nemate paket, pitajte u svojoj pošti i javite pošiljaocu.

**Oštećenje ili manjak sadržine.** Prema Pošti Srbije, to reklamirate odmah pri uručenju, a najkasnije narednog radnog dana, u pošti: ona komisijski pregleda pošiljku i sastavlja zapisnik. Imejlom se ovo ne prijavljuje.

**Izgubljen ili vraćen.** Prvo pitajte pošiljaoca ili prodavnicu: oni su ugovorili slanje.

## Korisnička služba i kontakt

Glavni sajt pochta.ru Peek nije mogao da učita, a stranica pomoći Ruske pošte o praćenju na info.pochta.ru ne navodi telefon ni imejl, pa ih ova stranica ne daje: Peek daje samo kontakte pročitane na stranicama samog prevoznika. Za paket koji je stao Peek povezuje njenu stranicu pomoći za praćenje kao "Get help from Russian Post".

**Kontakt centar Pošte Srbije:** 0700 100 300 iz fiksne mreže Telekoma Srbije, 011 3607 788 iz drugih fiksnih i svih mobilnih mreža (+381 11 3607 788 iz inostranstva), radnim danima od 8 do 20 časova, subotom i nedeljom od 8 do 15 časova.

Za porudžbinu iz prodavnice prvo se obratite prodavnici: ona je ugovorila slanje.

## Pratite paket Ruske pošte pomoću Peek-a

[Peek](/) ne može uvek samo po obliku da prepozna broj Ruske pošte. Svejedno ga nalepite: Peek prati više od 5.500 prevoznika. Dok ga dodajete, Peek prikazuje "Checking tracking services…".

- **14 cifara sa `80` i ispravnom kontrolnom cifrom.** Peek pita praćenje Ruske pošte, zajedno sa DPD-om i drugim prevoznicima čiji brojevi odgovaraju, da li ima paket. Ako ga ima samo Russian Post, Peek kaže "Russian Post has this parcel." i vodi ga tamo. Ako ne, pritisnite "Change": Russian Post je pod "Fits this number", sa DPD-om i ostalim odgovarajućim prevoznicima, prvo sa onima iz Vaše zemlje. Na već dodatom paketu upotrebite "Change carrier".
- **`RU` broj.** Kada počinje sa `C`, `E`, `L` ili `R` i ima ispravnu kontrolnu cifru, Peek odmah navodi Russian Post. Drugi `RU` broj sa ispravnom kontrolnom cifrom prikazuje se kao "Unknown postal carrier": pritisnite "Change" (ili kasnije "Change carrier") i izaberite Russian Post; pretraga `Почта России` ga takođe nalazi.

Peek čita sopstveno praćenje Ruske pošte, koje mu odgovara na engleskom: svaki korak rečima Ruske pošte, sa vremenom, gradom i zemljom, kao i zemlju odredišta. Posle `Returned to the sender` paket je na putu nazad, a njegova isporuka tada se prikazuje kao "Returned to sender". Peek prikazuje očekivani datum isporuke kada ga Ruska pošta navede, a dok paket čeka u pošti, i poslednji dan preuzimanja. Dok njeno praćenje ne zna broj, Peek prikazuje "Waiting for Russian Post", a za broj sa `80` dodat bez prevoznika pita "Do you know who delivers it?", sa Ruskom poštom na prvom mestu.

Kada praćenje Ruske pošte ne odgovori Peek-u, Peek pita servise za praćenje (Ship24 i 17TRACK, a za `RU` broj na kraju i praćenje Svetskog poštanskog saveza) i prikazuje istoriju prvog koji ima paket, rečima tog servisa. Servis koji nije znao broj ponovo se pita dan kasnije. Za broj sa `80` dodat bez prevoznika ili `RU` broj prikazan kao "Unknown postal carrier" Peek u prvih 30 dana, pre servisa, pita i prevoznike koji bi mogli da imaju paket: za broj sa `80` prvo Russian Post, pa DPD i druge. Ako jedan od njih pokaže kretanje, Peek prebacuje paket tamo. Ako ste dodali broj sa `80` bez prevoznika, a servis za praćenje navede Russian Post kao jedinog prevoznika, sa datiranim koracima, Peek sam vodi paket pod Russian Post. Za `RU` broj prikazan kao "Unknown postal carrier" navod servisa nije dovoljan: potrebno je da ga pokaže praćenje Ruske pošte ili da ga sami izaberete. Za takav paket je, međutim, dovoljno da servis navede zemlju odredišta, kao što je Srbija, pa da Peek pita i Poštu Srbije.

Peek nema link ka praćenju Ruske pošte. Ako je uskočio servis za praćenje, link na stranici paketa otvara taj servis, na primer "Open the Ship24 website". Stranicu pochta.ru otvorite sami.

**Paketi iz Qwintry-ja.** Ako je Qwintry poslao Vaš paket u Rusiju, dodajte njegov Qwintry broj: `QR` i osam cifara. Peek odmah navodi Qwintry i čita njegovo praćenje, koje prikazuje i korake Ruske pošte kada pošta preuzme paket. Kada Qwintry navede Rusku poštu, paket prikazuje "Delivery with Russian Post" i `RU` broj, a Peek pita i praćenje Ruske pošte: čim ono pokaže skeniranje bar jednako sveže kao poslednje Qwintry-jevo, Peek prati paket tamo i čuva Qwintry-jeve korake. Dok Ruska pošta ima samo najavu, bez sopstvenog skeniranja, piše "Announced to Russian Post, not received yet".

Kada paket na "Label created", "Received by carrier" ili "In transit" četiri dana nema novo skeniranje, Peek ga označava danom poslednjeg ("No tracking update since Mon 12 Oct"), uz belešku "Parcels often go quiet on long flights, at customs or over a weekend." i link "Get help from Russian Post", odnosno "Get help from Pošta Srbije" kada paket prati kod Pošte Srbije. Posle tri nedelje beleška glasi "Nothing new for over three weeks. If it still hasn’t arrived, ask the seller." Paket koji ima samo "Label created" od pre više od jednog dana umesto toga dobija "The sender hasn’t handed it to Russian Post yet." Ako je paket bio na dostavi na dan koji je prošao, Peek umesto toga daje samo link "Questions? Contact Russian Post support."

Dok držite paket otvorenim ili na dan isporuke sa uključenim obaveštenjima, i dok praćenje Ruske pošte odgovara, Peek proverava do svakih 10 minuta, a od 6 časova po vremenu prevoznika, na dan kada Ruska pošta skenira paket za dostavu, do svaka 2 minuta; inače svakog sata. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Kada odgovaraju samo servisi za praćenje, proverava svakog sata, na svaka 3 sata kada je najnovije skeniranje staro dan, i do svakih 15 minuta na dan kada je paket na dostavi. Posle dva dana bez vesti (12 sati dok paket još pokazuje "Label created" ili "Received by carrier") Peek proverava svakog sata, a na svakih 6 sati posle sedam dana bez vesti na "Label created". Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je na dostavi. Može da Vas obaveštava za "Every scan", "Important steps" ili "Delivery only". Peek ne može da kontaktira Rusku poštu, Poštu Srbije ili pošiljaoca umesto Vas.

## Pitanja o praćenju Ruske pošte

### Šta je Почта России (Pochta Rossii)?

To je Ruska pošta (na engleskom Russian Post), nacionalna poštanska služba Rusije, sa sajtom pochta.ru.

### Kako izgleda broj za praćenje Ruske pošte?

Međunarodni broj ima dva slova, devet cifara i `RU`, na primer `RR482910576RU` (izmišljen). Peek sa Ruskom poštom povezuje i 14 cifara koje počinju sa `80` kada je kontrolna cifra ispravna.

### Ko uručuje paket iz Rusije u Srbiji?

Pošta Srbije. Za `RU` broj čije praćenje navodi Srbiju kao odredište Peek sa istim brojem pita i Poštu Srbije i nastavlja da prati paket kod nje čim pokaže sveže skeniranje. Paket čiji broj počinje sa `C`, `E` ili `R` možete da potražite i u alatu „Pratite status” na posta.rs.

### Da li se plaća carina na paket iz Rusije?

Prema Upravi carina, poklon koji Vam fizičko lice šalje besplatno oslobođen je dažbina i PDV-a do 70 evra. Na ostale pošiljke plaća se PDV od 20%, a iznad 50 evra (do 3.000 evra) i carina po jedinstvenoj stopi od 10%. Pošta Srbije pored toga naplaćuje zastupanje i proviziju. Obračun proverite na app1.carina.rs/info/portal/posta.

### Šta znače statusi poput Прибыло в место вручения ili Выпущено таможней?

Na Qwintry-jevom praćenju, gde Peek prikazuje korake Ruske pošte na ruskom, `Выпущено таможней` znači da je carina pustila paket ("In transit"), `Прибыло в место вручения` da je stigao u poštu koja ga uručuje, `Передано почтальону` da je predat poštaru, a `Вручение адресату` da je uručen.

:::sources
- [Pošta Srbije: Najčešća pitanja](https://www.posta.rs/lat/korisnicki-servis/najcesca-pitanja.aspx) – carinski nadzor, PDV 20% i carina preko 50 evra, zastupanje i provizija, provera na portalu Uprave carina, primedba, administrativna taksa i povraćaj, rokovi čuvanja (20 i 30 dana), preuzimanje i lične isprave, reklamacija oštećenja, 7 do 15 dana, format broja
- [Pošta Srbije: Praćenje pošiljke](https://www.posta.rs/lat/alati/pracenje-posiljke.aspx) – alat „Pratite status”, pošiljke koje se prate (`C`, `R`, `E` i druge)
- [Pošta Srbije: Kontakt centar](https://www.posta.rs/lat/korisnicki-servis/kontakt-centar.aspx) – brojevi telefona i radno vreme
- [Uprava carina: Pošiljke (pitanja i odgovori)](https://www.carina.rs/putnici/pitanja-i-odgovori/postanske-posiljke.html) – Pošta Srbije prati pošiljke iz inostranstva, grupe pošiljaka (70 evra, 50 evra, 10% i 20%, 3.000 evra), šta naplaćuje carina a šta pošta, posta.carinjenja@posta.rs, odbijanje i primedba, povraćaj, 30 dana za dokumentaciju, lažne poruke
- [Ruska pošta: Как узнать, где посылка, письмо или бандероль](https://info.pochta.ru/support/popular-questions/tracking/products-location) – stranica pomoći o praćenju, bez telefona i imejla
- [Universal Parcel Scraper: Russian Post](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/russian-post) – nazivi, oblici brojeva 80 i RU sa kontrolnim ciframa i slabim poklapanjima, praćenje koje Peek čita i njegovi engleski koraci, mesta, odredište i faze, stranica pomoći
- [Universal Parcel Scraper: Qwintry](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/qwintry) – koraci Ruske pošte na Qwintry-jevom praćenju i njihove faze, broj QR i RU brojevi koje prihvata
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – RU brojevi koji ne počinju sa C, E, L ili R kao nepoznati poštanski prevoznik, prevoznici koje Peek pita prvo, servisi za praćenje, predaja pošti odredišne zemlje (Pošta Srbije za Srbiju)
:::
