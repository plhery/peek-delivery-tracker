---
title: GEODIS Poland praćenje: PL broj, statusi i dostava
description: Pratite pošiljku GEODIS Poland (bivši PEKAES) na Strefa Klienta: brojevi PL + 16 cifara, značenja statusa, dostava paleta, reklamacije i +48 22 460 26 26.
slug: geodis-poland-pracenje-posiljke
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network sa sedištem u mestu Błonie, bivši PEKAES dok ga GEODIS nije kupio 2021. godine) je poljska paletna i paketna mreža kompanije GEODIS u vlasništvu SNCF-a, koja unutar Poljske kao standard navodi 24 do 48 sati (palete na privatne adrese stižu od ponedeljka do petka, od 8:00 do 16:00). Šta treba da uradite zavisi od toga šta Vam je dao pošiljalac:

- **Broj sa oznakom PL i 16 cifara, ili link ka Strefa Klienta:** pošiljka GEODIS Poland, paket ili paleta. Nalepite bilo koje od ta dva u polje iznad ili potražite broj na sistemu za praćenje GEODIS Poland, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Drugi GEODIS broj:** Peek čita još jedan GEODIS sistem za praćenje, onaj za GEODIS France, čiji brojevi počinju sa 1G (ispod). Pretraga na geodis.com pronalazi vazdušne, pomorske i pošiljke poslednje milje, a drumski prevoz upućuje na Strefa Klienta.
- **Nemate broj:** daje ga prodavnica ili pošiljalac, najčešće u potvrdi porudžbine ili imejlu o otpremi.

## Broj za praćenje GEODIS Poland: format i gde da ga nađete

GEODIS radi isključivo za poslovne korisnike, pa broj ima onaj ko Vam je poslao robu preko GEODIS-a, obično prodavnica ili proizvođač: ako ga nemate, pitajte pošiljaoca. Još uvek ništa? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

| Broj (izmišljen) | Šta je to |
| --- | --- |
| `PL4829105736491827` | PL i 16 cifara: broj pošiljke GEODIS Poland, koji sistem naziva „Shipment No.”. |
| `1G0000000000` | 1G i 10 velikih slova ili cifara: broj kompanije [GEODIS](carrier:geodis) u Francuskoj, koji se prati na francuskom portalu za primaoce kompanije GEODIS, a ne na Strefa Klienta. |

Na Strefa Klienta unesite broj u polje „Enter Shipment No.” i pritisnite „Search”. Ako sistem odgovori `Shipment with such number does not exist`, ne prepoznaje broj: kontaktirajte prodavnicu ili pošiljaoca, kako GEODIS savetuje kada broj ne radi. Odgovor na poljskom, `Proszę wprowadzić właściwy numer przesyłki.`, traži važeći broj pošiljke: proverite da li postoji greška u kucanju.

## Šta znače statusi praćenja GEODIS Poland

Strefa Klienta je dostupan na poljskom i engleskom jeziku. Pretraga prvo prikazuje sažetak: status, državu dostave, terminale, datume, broj komada, kao i poštanski broj i mesto dostave. Link „Details” otvara skeniranja, svako sa vremenom i mestom terminala. Engleski natpisi redosledom kojim ih pošiljka obično prolazi:

| GEODIS navodi | Šta to znači za Vas |
| --- | --- |
| `Received from the sender` | GEODIS je preuzeo pošiljku od pošiljaoca. |
| `Inbound Scan From Driver to Terminal` | Vozač je dovezao pošiljku na terminal: sabirni nakon preuzimanja ili, posle `Outbound for Delivery`, dostavni terminal na kraju ture. Ako pre njega nema `Consignee Absent` ni `Failed delivery (SMS)`, na toj turi nije bilo pokušaja dostave: pošiljka čeka sledeću. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Napustila je taj terminal kamionom ka terminalu koji pokriva Vašu adresu. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Stigla je na terminal koji će je dostaviti. |
| `Awaiting Delivery` | Čeka na tom terminalu dostavnu turu. |
| `Outbound for Delivery` | Nalazi se u dostavnom vozilu. |
| `Consignee Absent` | Vozač Vas nije zatekao na adresi. |
| `Failed delivery (SMS)` | Pokušaj dostave nije uspeo, potvrđeno SMS porukom. |
| `Awaiting designation of new delivery date` | GEODIS čeka određivanje novog datuma dostave. |
| `Awaiting Decision` | GEODIS čeka uputstva pošiljaoca. |
| `Delivery Refusal` | Primalac je odbio pošiljku. |
| `Request for Return` | GEODIS ima nalog za povrat: pošiljka je na putu nazad ka pošiljaocu, ali još nije stigla tamo. |
| `Delivered` | Dostavljeno. `Delivered (SMS)` znači isto, potvrđeno SMS porukom. |
| `Claim Received` | Podneta je reklamacija. To je samo zabeleška; pošiljka se ne kreće. |

Nekoliko skeniranja označava zastoj: `Stopped at Hub` i `Stopped at Collection Terminal` (pošiljka je zadržana u sortirnom centru ili na prvom terminalu), `Not Dispatched` (propustila je planirani kamion ili turu, ali je i dalje u mreži) i `Failure`. Red koji počinje sa `Pseudoscan` poništava prethodna skeniranja dostave, povrata i reklamacije. Poljska stranica prikazuje iste korake na poljskom, kao što su `wydanie do dostawy` za izlazak na dostavu i `doręczone` za dostavljeno. Više o fazama pročitajte u vodiču [statusi praćenja](guide:tracking-statuses).

## Dostava GEODIS u Poljskoj: dostava na adresu, najava i preuzimanje

Opšti uslovi kompanije GEODIS, na snazi od 4. novembra 2024. godine, uređuju način dostave. Oni obavezuju klijenta — firmu koja je naručila prevoz (obično prodavnicu) — i daju većinu pravila dostave za paletne (zbirne) pošiljke:

- **Propuštena dostava.** Ako niste kod kuće, vozač ostavlja obaveštenje o pokušaju. Posle drugog neuspelog pokušaja pošiljka se vraća pošiljaocu; vraća se i ako je odbijete ili je pošiljalac dao pogrešnu adresu. Pogledajte [propuštena dostava](guide:missed-delivery) i [vraćeno pošiljaocu](guide:returned-to-sender).
- **Palete na privatnu adresu.** GEODIS ih dostavlja samo radnim danima, od ponedeljka do petka, od 8:00 do 16:00. Klijent mora da navede Vaš broj mobilnog telefona: GEODIS na njega šalje obaveštenja i unapred dogovara dostavu telefonom, SMS-om ili imejlom, pozivajući najkasnije na dan kada može da dostavi. Ako ne uspe da stupi u kontakt sa Vama u roku od dva radna dana, kontaktira klijenta i vraća pošiljku pošiljaocu.
- **Istovar.** Vozač istovaruje paletnu pošiljku za privatnu adresu na nivou tla ili na najbližem bezbednom mestu sa tvrdom podlogom ako kamion tamo ne može bezbedno da se zaustavi. Unošenje („wniesienie”), određeni sat i dostava do 10:00 ili 12:00 (samo za pojedine poštanske brojeve) su posebne usluge koje klijent može da naruči.
- **Preuzimanje na terminalu.** Kada klijent zatraži da pošiljku preuzmete na terminalu GEODIS, ona čeka 48 sati, računajući radne dane od tog uputstva. Preuzimate je od ponedeljka do petka, od 11:00 do 16:00; nakon toga se vraća pošiljaocu.
- **Pouzeće.** Možete platiti gotovinom, karticom, putem sistema BLIK ili drugim bezgotovinskim načinom koji GEODIS prihvata, do 10.000 PLN.
- **Potpisivanje.** Potpisujete se na vozačevom uređaju ili na dostavnoj dokumentaciji. Uslovi kompanije GEODIS navode da ne možete proveravati sadržaj pre potpisa, pa pregledajte ambalažu i odmah zabeležite svako oštećenje ili manjak na dokumentima.

## Pošiljka GEODIS Poland kasni, oštećena je ili nije dostavljena

**Ne ažurira se.** Ako skeniranja stanu danima, pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating) i pitajte prodavnicu.

**Kašnjenje.** Poljsko telo za zaštitu potrošača UOKiK navodi da prodavac mora da isporuči robu bez odlaganja i u roku od 30 dana od kupovine, osim ako nije drugačije dogovoreno. Nakon toga možete prodavcu dati dodatni rok, a ako roba i dalje ne stigne, odustati od ugovora.

**Oštećeni ili nedostajući artikli.** Sastavite zapisnik o šteti („protokół szkody”) sa vozačem prilikom dostave, na obrascu GEODIS-a, koji potpisujete oboje. Prijavite skriveno oštećenje ili manjak kompaniji GEODIS u roku od 7 dana od prijema; podnosilac zahteva mora da dokaže da je šteta nastala pre dostave. Sačuvajte robu za pregled GEODIS-a i napravite fotografije na kojima se vide datum i vreme. Obrazac za reklamaciju GEODIS-a upozorava da sam zapisnik o šteti nije reklamacija. Pogledajte [oštećena pošiljka](guide:damaged-parcel).

**Ko podnosi reklamaciju.** Prema uslovima GEODIS-a reklamacije podnosi klijent ili osoba koju klijent pisano ovlasti. Šalju se pisanim putem odeljenju za reklamacije u mestu Błonie, bez odlaganja: u roku od 14 dana od prijema za oštećenje ili manjak i u roku od 21 dana od planiranog dana dostave za kašnjenje ili gubitak. Kao kupac to rešavate sa prodavnicom: UOKiK navodi da prodavac odgovara za pošiljku dok je ne primite, čak i kada je prevoznik prouzrokovao štetu, pa ulažete prigovor prodavcu, koji zatim potražuje naknadu od prevoznika.

## Kontakt i korisnička služba GEODIS Poland

Kanali kompanije GEODIS u Poljskoj, provereni 14. novembra 2026:

- **Korisnička služba (Dział Obsługi Klienta):** +48 22 460 26 26, navedeno na poljskoj stranici Strefa Klienta. Radno vreme nije navedeno.
- **Reklamacije poštom:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Obrasci za reklamaciju i zapisnik o šteti nalaze se na Strefa Klienta.
- **Lokacije:** [poljska kontakt stranica GEODIS-a](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) navodi 42 lokacije u Poljskoj sa adresama, među kojima su i ogranci GEODIS Road Network.
- **Onlajn obrazac:** obrazac na geodis.com služi za ponude i traži naziv firme: namenjen je poslovnim korisnicima.

## Praćenje pošiljke GEODIS Poland putem Peeka

PL i 16 cifara nije format koji pripada isključivo GEODIS-u (PL označava Poljsku), pa Peek ne može prepoznati GEODIS Poland samo po broju. Ipak ga nalepite: Peek prati više od 4.500 prevoznika. Pita GEODIS Poland da li poznaje broj i prikazuje „GEODIS Poland has this parcel.” kada ga pronađe. Ako ga GEODIS još ne prikazuje, na pošiljci piše „Probably GEODIS Poland” i „Waiting for GEODIS Poland’s first scan” dok Peek nastavlja da proverava; ako ga GEODIS ne prikazuje ni posle nedelju dana, Peek predlaže da proverite broj sa pošiljaocem ili izaberete drugog prevoznika. Da biste sami podesili prevoznika, pritisnite „Change” u redu prevoznika i izaberite „GEODIS Poland” pod „Fits this number”, ili ga potražite; kucanje Pekaes takođe ga pronalazi. Samo „GEODIS” je GEODIS France. Na već dodatoj pošiljci koristite „Change carrier”. Link ka Strefa Klienta koji sadrži broj ne zahteva ništa od toga: Peek ga direktno prepoznaje kao GEODIS Poland.

Peek čita Strefa Klienta na engleskom i prikazuje status, svako skeniranje u engleskoj formulaciji GEODIS-a sa mestom terminala, vreme dostave i odredišnu državu. Skeniranja na poljskim terminalima čitaju se po varšavskom vremenu; terminal u inostranstvu zadržava svoje lokalno vreme. Peek svako vreme prikazuje u vremenskoj zoni Vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava redom „Times are in your time zone:” i nazivom zone. Kada red `Pseudoscan` poništi ranija skeniranja, Peek ih takođe uklanja, a `Claim Received` ostavlja status nepromenjenim. Sistem praćenja GEODIS-a ne daje očekivani datum dostave, težinu, naziv usluge, ime primaoca ni potvrdu dostave. Peek izostavlja poštanski broj dostave, broj komada, kodove terminala i napomene, koje mogu sadržati ime osobe koja je potpisala. Dok je pošiljka na putu, ruta na Vašoj mapi može da se završi u mestu dostave; linkovi koje delite to ne prikazuju.

Dok imate pošiljku otvorenu ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada GEODIS skenira pošiljku kao izdatu za dostavu do svake 2 minute, sve dok odgovara sopstveni sistem GEODIS-a (samo putem servisa za praćenje svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače svakog sata. Posle dva dana bez novosti (12 sati dok pošiljka još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može Vas obaveštavati o svakom skeniranju, važnim koracima ili samo na dan dostave. Ne može da odredi datum dostave, dogovori preuzimanje niti podnese reklamaciju: pozovite GEODIS ili pitajte prodavnicu.

## Pitanja o praćenju GEODIS Poland

### Da li je GEODIS Poland isto što i PEKAES?

Da. GEODIS je kupio PEKAES 2021. godine, a mrežom sada upravlja GEODIS Road Network. Njegovo praćenje se i dalje nalazi na adresi strefaklienta.pekaes.geodis.pl.

### Koliko dugo GEODIS-u treba za dostavu paketa i paleta u Poljskoj?

GEODIS navodi 24 do 48 sati unutar Poljske kao standard ili sledeći dan pre podneva ekspresnom uslugom. Njegovi uslovi za pakete do 30 kg predviđaju 48 sati od preuzimanja (bez vikenda i praznika), a za palete 2 radna dana, za oboje „po pravilu”.

### Da li GEODIS dostavlja subotom u Poljskoj i hoće li vozač uneti moju porudžbinu unutra?

Uslovi GEODIS-a ne pominju subotnje dostave: palete na privatne adrese dostavljaju se od ponedeljka do petka, od 8:00 do 16:00 na nivou tla. Unošenje („wniesienie”) nudi se samo za paletne pošiljke kada ga naruči pošiljalac (do 300 kg, 150 m od mesta istovara, do drugog sprata bez lifta).

### Koliko pokušaja dostave čini GEODIS Poland i koliko dugo čeka preuzimanje na terminalu?

Posle drugog neuspelog pokušaja pošiljka se vraća pošiljaocu. Kada pošiljalac zatraži preuzimanje na terminalu, pošiljka čeka 48 sati (u radnim danima) i može se preuzeti od ponedeljka do petka, od 11:00 do 16:00.

### Koji je telefonski broj korisničke službe GEODIS Poland i kako da prijavim štetu?

Pozovite Dział Obsługi Klienta na +48 22 460 26 26. Za vidljivu štetu potpišite zapisnik o šteti („protokół szkody”) sa vozačem; skrivenu štetu prijavite u roku od 7 dana od prijema i kontaktirajte prodavnicu za onlajn porudžbine (klijent podnosi pisane reklamacije u roku od 14 dana od prijema za štetu, ili u roku od 21 dana od planiranog dana dostave za kašnjenje ili gubitak).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – polje za pretragu i dugme (pročitano 14. novembra 2026.), odgovor za nepostojeći broj, obrasci za reklamaciju i zapisnik o šteti
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – telefonski broj korisničke službe, opšti uslovi
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – klijent, pokušaji, palete na privatne adrese, najava, istovar, unošenje, preuzimanje na terminalu, pouzeće, potpisivanje, rokovi dostave, reklamacije
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – adresa za reklamacije, zapisnik o šteti nije reklamacija
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – gde je broj, vazdušne, pomorske i pošiljke poslednje milje na geodis.com, drumski prevoz na sopstvenom sistemu, broj koji ne radi
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta kao sistem praćenja GEODIS-a
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – samo za firme, rokovi dostave
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontakt obrazac, 42 lokacije
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – kupovina PEKAES-a 2021., SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – prodavac odgovoran do dostave
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dana, dodatni rok, odustajanje
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja, linkovi ka Strefa Klienta, formulacije statusa, tura vraćena na terminal, brojevi GEODIS France, šta Peek čita
:::
