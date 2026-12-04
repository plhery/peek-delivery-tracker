---
title: GEODIS Poland praćenje: PL broj, statusi i dostava
description: Pratite pošiljku GEODIS Poland (bivši PEKAES) na Strefa Klienta: brojevi PL + 16 znamenki, značenja statusa, dostava paleta, prigovori i +48 22 460 26 26.
slug: geodis-poland-pracenje-posiljke
published: 2026-12-02
updated: 2026-12-02
---

GEODIS Poland (GEODIS Road Network sa sjedištem u mjestu Błonie, bivši PEKAES dok ga GEODIS nije kupio 2021. godine) poljska je paletna i paketna mreža tvrtke GEODIS u vlasništvu SNCF-a, koja unutar Poljske kao standard navodi 24 do 48 sati (palete na privatne adrese stižu od ponedjeljka do petka, od 8:00 do 16:00). Što učiniti ovisi o tome što Vam je dao pošiljatelj:

- **Broj s oznakom PL i 16 znamenki ili poveznica na Strefa Klienta:** pošiljka GEODIS Poland, paket ili paleta. Zalijepite jedno ili drugo u polje iznad ili potražite broj na sustavu za praćenje GEODIS Poland, [Strefa Klienta](https://strefaklienta.pekaes.geodis.pl/en/).
- **Drugi GEODIS broj:** Peek čita još jedan GEODIS sustav za praćenje, onaj za GEODIS France, čiji brojevi počinju s 1G (niže). Pretraga na geodis.com pronalazi zračne, pomorske i pošiljke posljednje milje, a cestovne pošiljke upućuje na Strefa Klienta.
- **Nemate broj:** daje ga trgovina ili pošiljatelj, najčešće u potvrdi narudžbe ili e-poruci o otpremi.

## Broj za praćenje GEODIS Poland: format i gdje ga pronaći

GEODIS radi isključivo za poslovne korisnike, pa broj ima onaj tko Vam je poslao robu putem GEODIS-a, obično trgovina ili proizvođač: ako ga nemate, pitajte pošiljatelja. Još uvijek ništa? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

| Broj (izmišljen) | Što je to |
| --- | --- |
| `PL4829105736491827` | PL i 16 znamenki: broj pošiljke GEODIS Poland, koji sustav naziva „Shipment No.“. |
| `1G0000000000` | 1G i 10 velikih slova ili znamenki: broj tvrtke [GEODIS](carrier:geodis) u Francuskoj, koji se prati na francuskom portalu za primatelje tvrtke GEODIS, a ne na Strefa Klienta. |

Na Strefa Klienta upišite broj u polje „Enter Shipment No.“ i pritisnite „Search“. Ako sustav odgovori `Shipment with such number does not exist`, ne prepoznaje broj: kontaktirajte trgovinu ili pošiljatelja, kako GEODIS savjetuje kada broj ne radi. Odgovor na poljskom, `Proszę wprowadzić właściwy numer przesyłki.`, traži valjani broj pošiljke: provjerite ima li tipfelera.

## Što znače statusi praćenja GEODIS Poland

Strefa Klienta dostupan je na poljskom i engleskom jeziku. Pretraga najprije prikazuje sažetak: status, državu dostave, terminale, datume, broj komada te poštanski broj i mjesto dostave. Poveznica „Details“ otvara skeniranja, svako s vremenom i mjestom terminala. Engleski zapisi redoslijedom kojim ih pošiljka obično prolazi:

| GEODIS navodi | Što to znači za Vas |
| --- | --- |
| `Received from the sender` | GEODIS je preuzeo pošiljku od pošiljatelja. |
| `Inbound Scan From Driver to Terminal` | Vozač je dovezao pošiljku na terminal: sabirni nakon preuzimanja ili, nakon `Outbound for Delivery`, dostavni terminal na kraju ture. Ako prije njega nema `Consignee Absent` ni `Failed delivery (SMS)`, na toj turi nije bilo pokušaja dostave: pošiljka čeka sljedeću. |
| `Outbound Scan from (Collection) Terminal to Line-haul` | Napustila je taj terminal kamionom prema terminalu koji pokriva Vašu adresu. |
| `Inbound Scan from Line-haul to (Delivery) Terminal` | Stigla je na terminal koji će je dostaviti. |
| `Awaiting Delivery` | Čeka na tom terminalu dostavnu turu. |
| `Outbound for Delivery` | Nalazi se u dostavnom vozilu. |
| `Consignee Absent` | Vozač Vas nije zatekao na adresi. |
| `Failed delivery (SMS)` | Pokušaj dostave nije uspio, potvrđeno SMS porukom. |
| `Awaiting designation of new delivery date` | GEODIS čeka određivanje novog datuma dostave. |
| `Awaiting Decision` | GEODIS čeka upute pošiljatelja. |
| `Delivery Refusal` | Primatelj je odbio pošiljku. |
| `Request for Return` | GEODIS ima uputu za povrat: pošiljka je na putu natrag pošiljatelju, ali još nije stigla. |
| `Delivered` | Dostavljeno. `Delivered (SMS)` znači isto, potvrđeno SMS porukom. |
| `Claim Received` | Podnesena je reklamacija. To je samo zabilješka; pošiljka se ne kreće. |

Nekoliko skeniranja označava zastoj: `Stopped at Hub` i `Stopped at Collection Terminal` (pošiljka je zadržana u sortirnom čvorištu ili na prvom terminalu), `Not Dispatched` (propustila je planirani kamion ili turu, ali je i dalje u mreži) i `Failure`. Redak koji počinje s `Pseudoscan` poništava prethodna skeniranja dostave, povrata i reklamacije. Poljska stranica prikazuje iste korake na poljskom, poput `wydanie do dostawy` za izlazak na dostavu i `doręczone` za dostavljeno. Više o fazama u vodiču [statusi praćenja](guide:tracking-statuses).

## Dostava GEODIS u Poljskoj: dostava na adresu, najava i preuzimanje

Opći uvjeti tvrtke GEODIS, na snazi od 4. studenoga 2024., uređuju način dostave. Obvezuju klijenta — tvrtku koja je naručila prijevoz (obično trgovinu) — i donose većinu pravila dostave za paletne (zbirne) pošiljke:

- **Propuštena dostava.** Ako niste kod kuće, vozač ostavlja obavijest o pokušaju. Nakon drugog neuspjelog pokušaja pošiljka se vraća pošiljatelju; vraća se i ako je odbijete ili je pošiljatelj dao pogrešnu adresu. Pogledajte [propuštena dostava](guide:missed-delivery) i [vraćeno pošiljatelju](guide:returned-to-sender).
- **Palete na privatnu adresu.** GEODIS ih dostavlja samo radnim danima, od ponedjeljka do petka, od 8:00 do 16:00. Klijent mora navesti Vaš broj mobitela: GEODIS na njega šalje obavijesti i unaprijed dogovara dostavu telefonom, SMS-om ili e-poštom, pozivajući najkasnije na dan kada može dostaviti. Ako ne uspije stupiti u kontakt s Vama u roku od dva radna dana, kontaktira klijenta i vraća pošiljku pošiljatelju.
- **Istovar.** Vozač istovaruje paletnu pošiljku za privatnu adresu u razini tla ili na najbližem sigurnom mjestu s tvrdom podlogom ako se kamion tamo ne može sigurno zaustaviti. Unos („wniesienie“), određeni sat i dostava do 10:00 ili 12:00 (samo za određene poštanske brojeve) zasebne su usluge koje klijent može naručiti.
- **Preuzimanje na terminalu.** Kada klijent zatraži da pošiljku preuzmete na terminalu GEODIS, ona čeka 48 sati, računajući radne dane od te upute. Preuzimate je od ponedjeljka do petka, od 11:00 do 16:00; nakon toga se vraća pošiljatelju.
- **Pouzeće.** Možete platiti gotovinom, karticom, putem sustava BLIK ili drugim bezgotovinskim načinom koji GEODIS prihvaća, do 10.000 PLN.
- **Potpisivanje.** Potpisujete se na vozačevu uređaju ili na dostavnoj dokumentaciji. Uvjeti tvrtke GEODIS navode da ne možete provjeravati sadržaj prije potpisa, stoga pregledajte ambalažu i odmah zabilježite svako oštećenje ili manjak na dokumentima.

## Pošiljka GEODIS Poland kasni, oštećena je ili nije dostavljena

**Ne ažurira se.** Ako skeniranja stanu danima, pogledajte [praćenje koje se ne ažurira](guide:tracking-not-updating) i pitajte trgovinu.

**Kašnjenje.** Poljsko tijelo za zaštitu potrošača UOKiK navodi da prodavatelj mora isporučiti robu bez odgode i unutar 30 dana od kupnje, osim ako nije drukčije dogovoreno. Nakon toga možete prodavatelju dati dodatni rok, a ako roba i dalje ne stigne, odustati od ugovora.

**Oštećeni ili nedostajući artikli.** Sastavite zapisnik o šteti („protokół szkody“) s vozačem prilikom dostave, na obrascu tvrtke GEODIS, s potpisima obiju strana. Prijavite skriveno oštećenje ili manjak tvrtki GEODIS unutar 7 dana od primitka; podnositelj prigovora mora dokazati da je šteta nastala prije dostave. Sačuvajte robu za pregled GEODIS-a i snimite fotografije na kojima su vidljivi datum i vrijeme. Obrazac za reklamaciju GEODIS-a upozorava da sam zapisnik o šteti nije reklamacija. Pogledajte [oštećena pošiljka](guide:damaged-parcel).

**Tko podnosi reklamaciju.** Prema uvjetima GEODIS-a reklamacije podnosi klijent ili osoba koju klijent pisano ovlasti. Šalju se pisanim putem odjelu za reklamacije u mjestu Błonie, bez odgode: u roku od 14 dana od primitka za oštećenje ili manjak te u roku od 21 dana od planiranog dana dostave za kašnjenje ili gubitak. Kao kupac rješavate to s trgovinom: UOKiK navodi da prodavatelj odgovara za pošiljku dok je ne primite, čak i kada je prijevoznik prouzročio štetu, pa prigovarate prodavatelju, koji potom podnosi zahtjev prijevozniku.

## Kontakt i korisnička služba GEODIS Poland

Kanali tvrtke GEODIS u Poljskoj, provjereni 14. studenoga 2026.:

- **Korisnička služba (Dział Obsługi Klienta):** +48 22 460 26 26, navedeno na poljskoj stranici Strefa Klienta. Radno vrijeme nije navedeno.
- **Reklamacije poštom:** Dział Reklamacji, ul. Spedycyjna 1, 05-870 Błonie. Obrasci za reklamaciju i zapisnik o šteti nalaze se na Strefa Klienta.
- **Lokacije:** [poljska kontaktna stranica GEODIS-a](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) navodi 42 lokacije u Poljskoj s adresama, među kojima su i podružnice GEODIS Road Network.
- **Internetski obrazac:** obrazac na geodis.com služi za ponude i traži naziv tvrtke: namijenjen je poslovnim korisnicima.

## Praćenje pošiljke GEODIS Poland putem Peeka

PL i 16 znamenki nije oblik koji pripada isključivo GEODIS-u (PL označava Poljsku), pa Peek ne može prepoznati GEODIS Poland samo po broju. Svejedno ga zalijepite: Peek prati više od 4.500 prijevoznika. Pita GEODIS Poland poznaje li broj i prikazuje „GEODIS Poland has this parcel.“ kada ga pronađe. Ako ga GEODIS još ne prikazuje, na pošiljci piše „Probably GEODIS Poland“ i „Waiting for GEODIS Poland’s first scan“ dok Peek nastavlja provjeravati; ako ga GEODIS ne prikazuje ni nakon tjedan dana, Peek predlaže da provjerite broj s pošiljateljem ili odaberete drugog prijevoznika. Da biste sami odabrali prijevoznika, pritisnite „Change“ u retku prijevoznika i odaberite „GEODIS Poland“ pod „Fits this number“, ili ga potražite; upisivanje Pekaes također ga pronalazi. Sam „GEODIS“ odnosi se na GEODIS France. Na već dodanoj pošiljci upotrijebite „Change carrier“. Poveznica na Strefa Klienta s brojem ne zahtijeva ništa od toga: Peek je izravno prepoznaje kao GEODIS Poland.

Peek čita Strefa Klienta na engleskom i prikazuje status, svako skeniranje u engleskoj formulaciji GEODIS-a s mjestom terminala, vrijeme dostave i odredišnu državu. Skeniranja na poljskim terminalima čitaju se po varšavskom vremenu; terminal u inozemstvu zadržava svoje lokalno vrijeme. Peek svako vrijeme prikazuje u vremenskoj zoni Vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android povijest završava retkom „Times are in your time zone:“ i nazivom zone. Kada redak `Pseudoscan` poništi ranija skeniranja, Peek ih također uklanja, a `Claim Received` ostavlja status nepromijenjenim. Sustav praćenja GEODIS-a ne daje očekivani datum dostave, težinu, naziv usluge, ime primatelja niti potvrdu dostave. Peek izostavlja poštanski broj dostave, broj komada, kodove terminala te napomene koje mogu sadržavati ime osobe koja je potpisala. Dok je pošiljka na putu, ruta na Vašoj karti može završiti u mjestu dostave; poveznice koje dijelite to ne prikazuju.

Dok imate pošiljku otvorenu ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada GEODIS skenira pošiljku kao izdanu za dostavu do svake 2 minute, dok god odgovara vlastiti sustav GEODIS-a (samo putem servisa za praćenje svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na taj dan); inače svakog sata. Nakon dva dana bez novosti (12 sati dok pošiljka još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može Vas obavještavati o svakom skeniranju, važnim koracima ili samo na dan dostave. Ne može odrediti datum dostave, dogovoriti preuzimanje ni podnijeti reklamaciju: nazovite GEODIS ili pitajte trgovinu.

## Pitanja o praćenju GEODIS Poland

### Je li GEODIS Poland isto što i PEKAES?

Da. GEODIS je kupio PEKAES 2021. godine, a mrežom sada upravlja GEODIS Road Network. Njegovo praćenje i dalje se nalazi na adresi strefaklienta.pekaes.geodis.pl.

### Koliko dugo GEODIS-u treba za dostavu paketa i paleta u Poljskoj?

GEODIS navodi 24 do 48 sati unutar Poljske kao standard ili sljedeći dan prije podneva putem ekspresne dostave. Njegovi uvjeti za pakete do 30 kg predviđaju 48 sati od preuzimanja (bez vikenda i blagdana), a za palete 2 radna dana, za oboje „u pravilu“.

### Dostavlja li GEODIS subotom u Poljskoj i hoće li vozač unijeti moju narudžbu unutra?

Uvjeti GEODIS-a ne spominju subotnje dostave: palete na privatne adrese dostavljaju se od ponedjeljka do petka, od 8:00 do 16:00 u razini tla. Unos („wniesienie“) nudi se samo za paletne pošiljke kada ga naruči pošiljatelj (do 300 kg, 150 m od mjesta istovara, do drugog kata bez dizala).

### Koliko pokušaja dostave čini GEODIS Poland i koliko dugo čeka preuzimanje na terminalu?

Nakon drugog neuspjelog pokušaja pošiljka se vraća pošiljatelju. Kada pošiljatelj zatraži preuzimanje na terminalu, pošiljka čeka 48 sati (u radnim danima) i može se preuzeti od ponedjeljka do petka, od 11:00 do 16:00.

### Koji je telefonski broj korisničke službe GEODIS Poland i kako prijaviti štetu?

Nazovite Dział Obsługi Klienta na +48 22 460 26 26. Za vidljivu štetu potpišite zapisnik o šteti („protokół szkody“) s vozačem; skrivenu štetu prijavite unutar 7 dana od primitka i kontaktirajte trgovinu za internetske narudžbe (klijent podnosi pisane reklamacije u roku od 14 dana od primitka za štetu, odnosno u roku od 21 dana od planiranog dana dostave za kašnjenje ili gubitak).

:::sources
- [GEODIS Poland: Strefa Klienta, shipment tracking](https://strefaklienta.pekaes.geodis.pl/en/) – polje za pretragu i gumb (pročitano 14. studenoga 2026.), odgovor za nepostojeći broj, obrasci za reklamaciju i zapisnik o šteti
- [GEODIS Poland: Strefa Klienta, Śledzenie przesyłek](https://strefaklienta.pekaes.geodis.pl/pl/) – telefonski broj korisničke službe, opći uvjeti
- [GEODIS Road Network: Ogólny Regulamin Świadczenia Usług, from 4 November 2024](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GEODIS%20RN_Ogolny%20Regulamin%20Swiadczenia%20Uslug_od%2004.11.2024.pdf) – klijent, pokušaji, palete na privatne adrese, najava, istovar, unos, preuzimanje na terminalu, pouzeće, potpisivanje, rokovi dostave, reklamacije
- [GEODIS Road Network: Formularz zgłoszenia reklamacji](https://strefaklienta.pekaes.geodis.pl/pl/?file=files/pekaes/Dla%20Klienta%20-%20nowe%20www/GEODIS_SK/GRN%20Formularz%20zgloszenia%20reklamacji.pdf) – adresa za reklamacije, zapisnik o šteti nije reklamacija
- [GEODIS: Śledź swoją przesyłkę](https://geodis.com/pl-pl/sledz-swoja-przesylke) – gdje je broj, zračne, pomorske i pošiljke posljednje milje na geodis.com, cestovni prijevoz na vlastitom sustavu, broj koji ne radi
- [GEODIS: Twój obszar roboczy](https://geodis.com/pl-pl/twoj-obszar-roboczy) – Strefa Klienta kao sustav praćenja GEODIS-a
- [GEODIS: Transport palet i paczek](https://geodis.com/pl-pl/uslugi-transportowe/transport-palet-i-paczek) – samo za tvrtke, rokovi dostave
- [GEODIS: Skontaktuj się z nami](https://geodis.com/pl-pl/skontaktuj-sie-z-nami) – kontaktni obrazac, 42 lokacije
- [GEODIS: Historia](https://geodis.com/pl-pl/historia) – kupnja PEKAES-a 2021., SNCF
- [UOKiK: Odpowiedzialność za przesyłkę](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/odpowiedzialnosc-sprzedawcy-za-przesylke/) – prodavatelj odgovoran do dostave
- [UOKiK: Wydanie towaru](https://prawakonsumenta.uokik.gov.pl/prawa-ogolne/wydanie-towaru/) – 30 dana, dodatni rok, odustajanje
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja, poveznice na Strefa Klienta, formulacije statusa, tura vraćena na terminal, brojevi GEODIS France, što Peek čita
:::
