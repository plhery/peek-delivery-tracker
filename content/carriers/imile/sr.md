---
title: iMile praćenje: brojevi, statusi i ko dostavlja
description: Pratite iMile paket: kako izgledaju iMile brojevi, šta znače engleski skenovi, ko dostavlja u vašoj zemlji i kako da kontaktirate iMile.
slug: imile-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

iMile je kompanija za dostavu iz internet trgovine osnovana u Dubaiju 2017. godine. Prevozi pakete preko granica, uključujući iz Kine, obavlja carinjenje i u pojedinim zemljama poslednju milju dostavlja sopstvenim kuririma. Pratite broj na stranici iMilea, [imile.com/track](https://www.imile.com/en/track), ili u polju iznad. Broj dobijate od prodavnice u podacima o slanju vaše porudžbine.

## Broj za praćenje iMile: kako izgleda

iMile ne objavljuje primer broja. Oblici koje nose iMile paketi, sa izmišljenim ciframa:

| Broj | Čiji je |
| --- | --- |
| `IM06010000000000` | IM, 0601 i deset cifara: iMile. |
| `IM00000000000000` | IM i 14 cifara: takođe iMile. |
| `6010125000000` | 13 cifara koje počinju sa 6, dok sledećih šest ima oblik datuma (mesec, dan, godina): sopstveni broj tovarnog lista iMilea. |
| `49000000000000` | 14 cifara koje počinju sa 49: viđeno na iMile paketima u Italiji. DPD, BRT i Chronopost takođe koriste 14 cifara, pa sam oblik nije dovoljan, ali Peek pita iMile među prvima. |
| `3000000000000` | 13 cifara koje počinju sa 3: često pripada iMileu, ali FAN Courier i drugi prevoznici takođe započinju trinaestocifrene brojeve sa 3. Sam oblik nije dovoljan: Peek pita iMile zajedno sa njima. |
| `2000000000000` | Ostali trinaestocifreni brojevi: nisu iMileovi oblici. Delhivery, Yunda i Korea Post koriste 13 cifara. |
| `LP00000000000000` | Nije iMile nego [Cainiao](carrier:cainiao), logistička referenca za AliExpress. |

Na stranici za praćenje iMilea upišite ga pod „TYPE YOUR ORDER NUMBER”; istorija se prikazuje pod „ORDER STATUS”. Broj koji iMile ne poznaje ostavlja to polje prazno, bez poruke o grešci. Ako ne možete da pronađete nijedan broj, pogledajte [gde pronaći broj za praćenje](guide:find-tracking-number), pa pitajte prodavnicu.

## Objašnjenje statusa praćenja iMile

Skenovi iMilea ispod dati su na engleskom jeziku, onako kako ih čita Peek. Nazivi u zagradama 【】 su njegovi centri ili aerodromski kodovi, pa će vaš paket prikazivati druga mesta. Redovi koje ljudi vide, redosledom kojim paket prolazi kroz njih:

| iMile piše | Šta to znači za vas |
| --- | --- |
| `Order submitted, pending to receive.` | Prodavac je zakazao dostavu. iMile još nema paket. |
| `Your order has been picked up.` | iMile ga je preuzeo od pošiljaoca. |
| `【IST】The flight has taken off.` | Odleteo; kod označava polazni aerodrom. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Sleteo u vašu zemlju ili blizu nje, čeka carinjenje. |
| `Clearance Processing` | Carina pregleda paket. |
| `【Milan center】Your order has been received.` | U prvom iMileovom centru u odredišnoj zemlji. |
| `Your order has been shipped from 【Milan center】.` | Na putu ka sledećem centru ili dostavnoj stanici. |
| `Parcel is currently being processed.` | U stanici koja dostavlja za vaše područje. |
| `Our delivery associate is out for delivery.` | Danas je u kombiju. |
| `User not at home` | Pokušaj nije uspeo: ovo je vozačev razlog. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Posle neuspelog pokušaja paket se vratio u stanicu. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Posle neuspelog pokušaja dogovorili ste se da sami preuzmete paket. Još se nije pomerio. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Čeka na mestu preuzimanja koje red navodi, na datoj adresi: preuzmite ga pomoću svog koda za preuzimanje. „Delivered” znači na to mesto, a ne vama; Peek prikazuje „Ready for pickup”. |
| `【Contact Error】need to return.` | Vozač nije mogao da vas dobije i počinje vraćanje. |
| `Your order has been delivered successfully.` | Dostavljeno. |
| `Order delivery failed, returning to sender.` | Vraća se pošiljaocu. |
| `【Milan Transit Center】Shipment returned to origin.` | Predato nazad pošiljaocu. |

`Order Submited.` na evropskom paketu znači isto što i prvi red; pravopisna greška je iMileova, kao i u `Your order has assigned delivery drvier.`, gde se imenuje vozač pre nego što kombi krene. `Shipment is scheduled to`, praćeno datumom u uglastim zagradama, zakazuje dan dostave. `Scheduled Delivery`, između dostavne vožnje i kraja pokušaja ili sledeće vožnje, ponovo zakazuje dostavu bez dana: ništa se ne pomera, pa Peek zadržava prethodni status.

Vozačevi razlozi za neuspeo pokušaj, pored `User not at home`: `wrong address` (ili, sa iMileovim detaljem u zagradi, `Wrong Address(Insufficient address details)`: adresi nedostaju podaci), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, red koji počinje sa „failed to schedule due to” sa razlogom u uglastim zagradama, kao što je „noanswer” (vozač nije mogao da ugovori dostavu sa vama), i `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Kao vozačev razlog tokom dostavne vožnje može se pojaviti i `Lost order`. Samo po sebi to ne znači da je paket nestao: pratite sledeće skenove. Za carinska zadržavanja pogledajte [carina i uvozne dažbine](guide:customs).

## iMile dostava u Ujedinjenom Kraljevstvu, SAD, Irskoj, Kanadi i Australiji

iMileova usluga International Dropship Delivery navodi „Self-owned last-mile delivery team”. Njene rute iz Kine vode u Ujedinjene Arapske Emirate, Saudijsku Arabiju, Meksiko, Oman, Kuvajt, Katar, Bahrein, Liban, Australiju, Jordan, Južnu Afriku i Maleziju. Od zemalja koje pokriva ova stranica, na toj listi je samo Australija.

**Australija.** iMile ima australijski sajt i kompaniju iMile Delivery & Logistic Pty Ltd u mestu South Granville, Novi Južni Vels. Navodi da dostavlja porudžbine za australijsku internet prodavnicu The Nile širom većih australijskih gradova. Kontakti su ispod.

**Ujedinjeno Kraljevstvo.** iMile ima britanski sajt i kompaniju sa registrovanom adresom u Londonu, iMile Logistics Co., Ltd. Ne objavljuje britanski telefon, imejl, pravila dostave niti partnerskog prevoznika.

**SAD, Kanada i Irska.** Nijedna od ove tri zemlje nije na iMileovoj listi lokacija kancelarija, a iMileove stranice ne navode ko tamo dostavlja njegove pakete. Pitajte prodavnicu koji prevoznik dostavlja i nastavite da proveravate iMileovu stranicu za praćenje.

**Neuspeli pokušaji i preuzimanje.** iMile za ove zemlje ne objavljuje pravilo o broju pokušaja, obaveštenjima niti o tome koliko dugo čuva paket. Njegovi sopstveni skenovi pokazuju šta se dogodilo: vozačev razlog, zatim povratak paketa u stanicu, pa nova vožnja, `【Contact Error】need to return.` ili, ako ste se dogovorili da ga sami preuzmete, red koji navodi mesto preuzimanja gde čeka (videti iznad). Među svojim uslugama iMile navodi PUDO (mesta za preuzimanje i predaju), ali u ovim zemljama ne imenuje nijedno. Njegova opšta česta pitanja, pisana uglavnom za UAE, navode:

- njegova korisnička linija prima „rescheduling requests”;
- za promenu adrese kontaktirajte korisničku podršku „before the shipment reaches the final delivery stage” ili upotrebite iMile Online Bot;
- dokaz o dostavi su „A photo of the delivered parcel at the drop-off location” i „A digital signature from the recipient (If applicable)”.

iMileova stranica za praćenje ima prikaz dokaza o dostavi koji od vas traži da potvrdite da ste ovlašćeni korisnik. Na samoj stranici iMilea neki skenovi izlaska na dostavu dodaju vozačev broj telefona ili iMileovu liniju za korisničku podršku. Više u vodiču [propuštena dostava](guide:missed-delivery).

## iMile paket se ne ažurira, izgubljen je ili vraćen

**Još nema praćenja.** Dok je jedini red `Order submitted, pending to receive.`, prodavac je zakazao dostavu, ali možda još nije predao paket. Pitajte prodavnicu kada je poslat.

**Zastao danima.** Paketi iz Kine često utihnu između leta, carine i prvog centra u vašoj zemlji. Više u vodičima [praćenje paketa iz Kine](guide:tracking-from-china) i [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Carina i naknade.** U Irskoj, kao i širom EU, za internet porudžbinu poslatu izvan EU, na primer iz Kine, plaća se carina od 3 € po vrsti proizvoda kada vredi 150 € ili manje (od 1. jula 2026) i, od 1. novembra 2026, EU naknada za obradu od 2 € po vrsti proizvoda bez obzira na vrednost. iMile ne navodi kako se za njegove pakete plaćaju carina, PDV i ova naknada: prodavnica zna da li su bili uključeni u cenu. Šta plaćate i kada: [carina i uvozne dažbine](guide:customs).

**Link za praćenje ne radi.** Česta pitanja iMilea kažu da osvežite stranicu ili je otvorite u drugom pregledaču, obrišete kolačiće, a zatim kontaktirate korisničku podršku sa brojem porudžbine radi novog linka.

**Dostavljeno, ali ga nema.** Potražite fotografiju dokaza o dostavi na stranici iMilea, proverite oko vrata i kod komšija, zatim kontaktirajte iMile i prodavnicu. Videti [dostavljeno ali nije primljeno](guide:delivered-not-received).

**Izgubljeno, oštećeno ili vraćeno.** iMile ne objavljuje postupak reklamacije za primaoce u ovim zemljama. Ugovor sa iMileom ima prodavnica, pa od nje tražite povraćaj novca ili novi paket. Videti [izgubljen paket](guide:lost-parcel) i, posle reda `Order delivery failed, returning to sender.`, [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt broj i korisnička podrška iMile

Prema podacima od 22. oktobra 2026, iMile navodi ove kanale:

- **iMile Chat**: dugme za ćaskanje u donjem desnom uglu sajta imile.com otvara virtuelnog asistenta koji odgovara na engleskom, arapskom, španskom, italijanskom, portugalskom, mađarskom ili nemačkom jeziku.
- **Australija**: linija +61 272 557 988, imejl customerservice-aus@imile.me i +61 423796724 samo za WhatsApp poruke.
- **Ujedinjeno Kraljevstvo**: nema telefona ni imejla. Britansko pravno obaveštenje navodi samo kompaniju i njenu registrovanu adresu.
- **SAD, Kanada, Irska**: kontakt nije objavljen.
- **Obrazac Customer Support**: na sajtu imile.com za „a query or need assistance regarding your shipment”, mada zahteva i naziv firme i broj dnevnih porudžbina.

Za samu porudžbinu prodavnica je brža. Ona je angažovala iMile i može otvoriti slučaj kod njega.

## Pratite iMile paket pomoću Peeka

[Peek](/) odmah prepoznaje brojeve `IM0601…` kao iMile. Za druge IM brojeve sa 14 cifara, za četrnaestocifrene brojeve koji počinju sa 49 i za trinaestocifrene brojeve koji počinju sa 6 ili 3, koje koriste i drugi prevoznici, sam oblik nije dovoljan: ipak ga nalepite, Peek prati više od 5.500 prevoznika. Kada dodate broj, Peek pita prevoznike čiji brojevi tako izgledaju — iMile među prvima za brojeve koji počinju sa 49 i za brojeve oblika datuma koji počinju sa 6 — i prikazuje „iMile has this parcel.” čim ga iMile prepozna. Ako još niko ne odgovori ili se pojavi pogrešan prevoznik, izaberite iMile putem „Change”. Linkovi sa stranice za praćenje imile.com (`/track?waybillNo=`) čitaju se kao iMile.

Peek čita iMileov sistem praćenja na engleskom jeziku. Prikazuje status, istoriju sa centrom ili gradom svakog skena na mapi i odredišnu zemlju, pri čemu se vremena skenova čitaju po satu te zemlje i prikazuju u vremenskoj zoni vašeg uređaja. Za paket koji Cainiao iznosi iz Kine za iMile, Peek dodaje ranije skenove Cainiaoa (preuzimanje, sortiranje, izvoz, let, uvoz) ispred iMileove istorije.

Peek prikazuje dan zakazan najnovijim redom `Shipment is scheduled to` kao očekivanu dostavu, do neuspelog pokušaja, problema, dolaska na mesto preuzimanja, dostave, vraćanja ili skena sa datumom posle tog dana. Izostavlja iMileov zakazani let, dokaz o dostavi, ko je potpisao, kontakte i podatke o plaćanju, i uklanja vozačev telefon i iMileovu liniju iz skenova. Oznake kao što su „Out for delivery” i „Delivery attempted” su Peekove; redovi skenova pojavljuju se onako kako ih je iMile napisao. Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6.00 po lokalnom vremenu na dan kada iMile skenira paket kao na dostavi, do svaka 2 minuta, dok odgovara sam iMileov sistem praćenja (samo preko servisa za praćenje svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače svakog sata. Posle dva dana bez novosti (12 sati dok paket još pokazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o „Every scan”, „Important steps” ili „Delivery only”. Ne može da kontaktira iMile niti prodavnicu umesto vas.

## Pitanja o iMile praćenju

### Gde je moj iMile paket?

Najnoviji sken pokazuje njegovu fazu, a centar ili aerodrom u zagradama 【】 govori gde se nalazi. `Our delivery associate is out for delivery.` znači da bi trebalo da stigne danas; vozačev razlog posle toga znači da pokušaj nije uspeo.

### Ko dostavlja iMile pakete u SAD ili Ujedinjenom Kraljevstvu?

Stranice iMilea to ne navode. U SAD ne navodi kancelariju ni kontakt, a britanski sajt daje samo adresu kompanije. Pitajte prodavnicu koji prevoznik dostavlja i pratite iMileovo praćenje zbog skenova dostave.

### Šta znači Order Submited na iMileu?

Prodavac je napravio nalog za dostavu, ali iMile još nema paket. Pravopisna greška je iMileova. Kada ga iMile preuzme, sledi `Your order has been picked up.`.

### Da li je iMile pouzdana kompanija?

Da. iMile je kompanija za dostavu osnovana u Dubaiju 2017. godine, sa sopstvenom stranicom za praćenje i firmama u Australiji, Ujedinjenom Kraljevstvu, Nemačkoj i Italiji, između ostalog. U Australiji navodi da dostavlja za internet prodavnicu The Nile.

:::sources
- [iMile: Početna stranica](https://www.imile.com/en) – osnovana u Dubaiju 2017, prekogranična dostava i carina, PUDO, The Nile u Australiji
- [iMile: Pratite pošiljku](https://www.imile.com/en/track) – stranica za praćenje, „ORDER STATUS”, prazan rezultat, prikaz dokaza o dostavi
- [iMile: Česta pitanja](https://www.imile.com/en/CustomerService/FAQ) – praćenje, linija za promenu termina, promena adrese, Online Bot, dokaz o dostavi, link koji ne radi
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – sopstveni tim za poslednju milju, rute iz Kine
- [iMile: Lokacije kancelarija](https://www.imile.com/en/CustomerService/OfficeLocations) – navedene zemlje, kompanije u Nemačkoj i Italiji, australijska linija, imejl i WhatsApp, bez kontakta za UK
- [iMile: Pravno obaveštenje (Australija)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, telefon, imejl
- [iMile: Pravno obaveštenje (Ujedinjeno Kraljevstvo)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., samo registrovana adresa
- [iMile: Korisnička podrška](https://www.imile.com/en/CustomerService/CustomerSupport) – kontakt obrazac i njegova polja
- [iMile: iMile Chat](https://help.imile.com/) – virtuelni asistent i njegovi jezici
- [Evropska komisija: Reforma carine EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina od 3 € po vrsti proizvoda do 150 € od 1. jula 2026, EU naknada za obradu od 2 € od 1. novembra 2026
- [Evropska komisija: Smernice o carini od 3 € i naknadi Unije za obradu (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po vrsti proizvoda kao i 3 €, bez obzira na vrednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva, formulacije statusa, šta Peek prikazuje
:::
