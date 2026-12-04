---
title: YWE (YanwenExpress) praćenje pošiljke: brojevi i statusi
description: Pratite YWE (YanwenExpress) paket u SAD: kako izgleda YWE broj, šta znači svako skeniranje od čvorišta do vrata i kome da se obratite.
slug: ywe-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, kojim upravlja Yanwen Express LLC) je kompanija za dostavu poslednje milje u Sjedinjenim Američkim Državama: donosi pakete iz svojih čvorišta do vaših vrata za internet prodavnice, maloprodaje i onlajn platforme. Njeni brojevi sastoje se od YWE i 14 cifara: nalepite svoj u polje iznad ili na YWE stranicu za praćenje na adresi [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Kako izgleda YWE broj za praćenje

YWE brojevi sastoje se od YWE i 14 cifara, ukupno 17 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `YWE48291057364911` | YWE i 14 cifara: YWE broj. |
| `YWE4829105736491` | Samo 13 cifara: nije YWE format. Proverite da li nedostaje cifra; ako nijedan prevoznik ne odgovara za njega, njegova stranica na peektracker.com prikazuje „This starts like a YWE tracking number but is one character short, so it may be mistyped.” |
| `YWLAX482910573649` | YW, tri slova i 12 cifara: [Yanwen](carrier:yanwen) broj, a ne YWE. |

Razmaci i mala slova nisu bitni kada nalepite broj u Peek.

**Gde ga pronaći.** U imejlu prodavnice o slanju ili na stranici vaše porudžbine. Ako ne možete da ga nađete, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Link za praćenje.** Link ka YWE stranici za praćenje koji se završava sa `?label=` i brojem otvara taj paket. U Peek možete da nalepite ceo link. YWE stranica za praćenje prima do 30 brojeva odjednom.

## Objašnjenje YWE statusa praćenja

YWE stranica za praćenje navodi svako skeniranje sa datumom i vremenom, odstupanjem od GMT-a, kao i gradom i saveznom državom, od najnovijeg ka starijem. Skeniranja su na engleskom jeziku. Redosledom kojim ih paket dobija:

| Šta kaže YWE | Šta to znači za vas | Šta prikazuje Peek |
| --- | --- | --- |
| `Shipping Order Created.` | Pošiljalac je zakazao dostavu kod YWE. YWE još nema paket. | „Label created” |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE je preuzeo kontejner kojim je vaš paket doleteo. Sam paket još nije skeniran. | „In transit” |
| `Container received` | Čvorište je primilo kontejner. | „In transit” |
| `Parcel received by in LAX01.` | Prvo skeniranje samog paketa u YWE čvorištu. `Parcel received by NJC01.`, bez „in”, predstavlja isto skeniranje u drugom čvorištu. | „In transit” |
| `Parcel departed from Facility.` | Paket je napustio čvorište. | „In transit” |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | U usputnom čvorištu, pre stanice koja dostavlja u vašem području. | „In transit” |
| `Parcel received by local  Facility.` | U dostavnoj stanici, odnosno depou koji dostavlja u vašem području. | „In transit” |
| `Parcel is out for delivery.` | Na dostavnoj ruti. | „Out for delivery” |
| `Parcel has been delivered.(Front door)` | Dostavljeno. U zagradama piše gde je paket ostavljen. | „Delivered” |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Dostava nije uspela iz razloga u uglastim zagradama. Paket se vraća u YWE skladište, a ne pošiljaocu. | „Delivery attempted” |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Isto, samo sročeno kao neuspela dostava: nazad u YWE skladište, odakle paket može ponovo na dostavu. | „Delivery attempted” |
| `Return to sender` | Paket se vraća nazad. Još nije stigao do pošiljaoca. | „Needs attention” |
| `Returned to sender, shipment has been received in sender warehouse.` | Nazad kod pošiljaoca. | „Returned to sender” |

**Kodovi, razlozi i mesta.** `LAX01` i `NJC01` su kodovi čvorišta: skeniranja u drugim čvorištima na njihovom mestu imaju svoj kod. Na isti način, `[Restricted Address]` je jedan od razloga neuspele dostave, a `(Front door)` jedno od mesta gde se paket ostavlja: druga skeniranja navode druge razloge i mesta.

**Alert ne znači uvek problem.** YWE stranica za praćenje razvrstava pakete u kategorije Awaiting, Transit, Delivered, Alert i Returned prema poslednjem skeniranju. Ona svrstava `Parcel received by local  Facility.`, prijem u dostavnoj stanici, pod Alert, iako je to uobičajen korak. Peek ga prikazuje kao „In transit”.

**Druge formulacije.** Skeniranje koje nije u tabeli prikazuje se u Peeku onako kako ga je YWE napisao, a Peek po rečima prepoznaje fazu kad god može.

**Vremena.** Svako skeniranje dolazi sa odstupanjem svog čvorišta od GMT-a. Peek tako čita vremena i prikazuje ih sva u vremenskoj zoni vašeg uređaja; na peektracker.com i u iPhone i Android aplikacijama istorija se završava sa „Times are in your time zone:” i njenim nazivom.

## Ko dostavlja YWE pakete

**Sjedinjene Američke Države.** YWE poslednju milju obavlja sam, kroz ono što njegov sajt naziva „Delivery Service Partner networks nationwide”: lokalne dostavne timove koji se širom SAD priključuju njegovoj mreži kako bi za njega dostavljali ili preuzimali pakete. U kodu Peeka, YWE istorija teče od YWE čvorišta ili od preuzimanja kod pošiljaoca do vaših vrata i ne navodi nijednog drugog prevoznika.

YWE navodi da je počeo u Los Anđelesu 2024. godine i planira da do kraja 2026. pokrije veći deo Sjedinjenih Američkih Država.

**Pokušaji dostave i preuzimanje.** YWE ne objavljuje pravila o tome koliko puta pokušava dostavu, o obaveštenjima niti o mestima za preuzimanje. Nakon neuspelog pokušaja, njegovo skeniranje navodi da se paket vraća u YWE skladište. Da se raspitate o novoj dostavi, pošaljite imejl YWE-u (ispod) sa brojem za praćenje, punom adresom i uputstvima za dostavu. Pogledajte [propuštena dostava](guide:missed-delivery).

**Velika Britanija, Irska, Kanada i Australija.** YWE ne navodi nikakvu uslugu van Sjedinjenih Američkih Država. Ako ste dobili YWE broj za paket u drugu zemlju, pitajte prodavca koji ga prevoznik tamo dostavlja.

**YWE i Yanwen.** [Yanwen](carrier:yanwen) je zaseban prevoznik u Peeku, sa sopstvenim brojevima i stranicom za praćenje, a sajt YWE ne navodi da li su ova dva povezana. Kada Yanwen stranica za praćenje navede YanwenExpress kao distributera paketa i da YWE broj za njega, Peek prikazuje „Delivery with YWE” i proverava i YWE stranicu za praćenje. Dok YWE ima samo najavu paketa bez sopstvenog skeniranja, umesto toga prikazuje „Announced to YWE, not received yet”. Čim YWE prikaže skeniranje barem podjednako novo kao poslednje kod Yanwena, Peek prati paket na YWE stranici za praćenje i čuva Yanwen skeniranja.

## YWE paket ne stiže ili je praćenje zastalo

**`NOT_FOUND`.** YWE stranica za praćenje ovo prikazuje za broj za koji nema skeniranja i navodi moguće uzroke: paket još nije primljen ili skeniran, broj je pogrešan ili je poslat toliko davno da je praćenje uklonjeno. Peek prikazuje „Waiting for YWE” i nastavlja da proverava. Proverite broj u poruci prodavca: YWE i 14 cifara. Ako se ni posle nekoliko dana ništa ne pojavi, pitajte prodavca da li je paket poslat.

**Zastalo na `Shipping Order Created.`** YWE ima podatke o dostavi, ne i sam paket. YWE prvi put skenira paket kada ga preuzme od pošiljaoca ili ga primi u svom čvorištu u SAD, pa pitajte prodavca gde je paket sada i kada je poslat. Ako je poslat iz Kine, pogledajte [praćenje paketa iz Kine](guide:tracking-from-china).

**Zastalo na `Container picked up by YWE,LAX01 Awaiting Item.`** YWE ima kontejner, ali još nije skenirao vaš paket iz njega.

**`Parcel delivery abnormal` ili `Parcel delivery failed`.** Dostava nije uspela iz razloga u uglastim zagradama i paket se vraća u YWE skladište. Pošaljite imejl YWE-u sa brojem, punom adresom i uputstvima za dostavu, i obavestite prodavca.

**`Return to sender`.** Paket je na putu nazad. Kada se pojavi `Returned to sender, shipment has been received in sender warehouse.`, pošiljalac ga ima. Tražite od prodavca povraćaj novca ili novi paket. Pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

**Dostavljeno, ali ništa nije stiglo.** Zagrade u skeniranju dostave, kao što je `(Front door)`, govore gde je ostavljen. Za dostavljen paket, YWE stranica za praćenje ima link „view receipt”: unesite svoj ZIP kod kao „Recipient's postal code” da biste videli fotografije dostave, ako ih ima. Zatim pošaljite imejl YWE-u i obavestite prodavca. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno.** YWE nalozi su samo za firme, pa je firma koja je zakazala dostavu klijent YWE-a, a ne vi. Tražite od prodavca ili platforme povraćaj novca ili novi paket. Sajt YWE ne navodi postupak reklamacije za primaoce. Pogledajte [izgubljeni paketi](guide:lost-parcel), a više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

## YWE kontakt broj i korisnička podrška

Prema stanju od 10. novembra 2026., sajt YWE, na engleskom, navodi:

- **Imejl**: adresa u podnožju svake stranice. Klik na nju pokazuje šta treba poslati: vaše pitanje, broj za praćenje, a u tekstu imejla vašu punu adresu, uputstva za dostavu, broj telefona i imejl adresu, kao i šta tražite.
- **Telefon**: nema. Stranica Customer support kaže „Calling us for further enquiries”, ali ne prikazuje ni broj ni radno vreme.
- **Česta pitanja**: na stranici Customer support, napisana za dostavne partnere, a ne za ljude koji čekaju paket.

Za svoju porudžbinu pitajte prodavca. Za samu dostavu pošaljite imejl YWE-u.

## Pratite YWE paket pomoću Peeka

[Peek](/) prepoznaje YWE broj po njegovom obliku, YWE i 14 cifara, koji ne koristi nijedan drugi prevoznik u njegovom katalogu, i po njemu proverava YWE stranicu za praćenje. Radi i link ka YWE stranici za praćenje. Nalog, poštanski broj ni broj telefona nisu potrebni.

Peek prikazuje status, svako skeniranje sa gradom, saveznom državom i zemljom, kao i vreme dostave. Ponovljena skeniranja se izbacuju. Kada skeniranje dostave imenuje osobu koja je preuzela paket, to ime ostaje u tom skeniranju za vas; podeljeni link prikazuje dostavu bez njega.

YWE stranica za praćenje može takođe da prikaže procenjeni datum dostave dok je paket u tranzitu, mapu sa lokacijom vozača i fotografije dostave. Peek to izostavlja, kao i redove sa ulicom mesta skeniranja. Ne prikazuje očekivani datum dostave.

YWE stranica za praćenje ne navodi nijednog drugog prevoznika, pa za paket dodat sa YWE brojem Peek ne prikazuje red „Delivery with” i ostaje na YWE stranici za praćenje sve do dostave. Ako YWE stranica za praćenje nije dostupna, Peek u međuvremenu proverava servise za praćenje.

Dok vam je paket otvoren, ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu i do svaka 2 minuta, dok sama YWE stranica za praćenje odgovara (samo preko servisa za praćenje svakog sata, na svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana); inače svakog sata. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”), Peek proverava svakog sata, a na svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skeniranju, samo o važnim koracima (dostava, preuzimanje, carina, neuspeli pokušaji i povraćaji) ili „Delivery only”. Ne može da kontaktira YWE niti prodavca umesto vas.

## Pitanja o YWE praćenju

### Šta je YWE (YanwenExpress)?

Kompanija za dostavu poslednje milje u Sjedinjenim Američkim Državama, kojom upravlja Yanwen Express LLC. Dostavlja pakete za internet prodavnice, maloprodaje i onlajn platforme preko mreže lokalnih dostavnih timova i navodi da je počela u Los Anđelesu 2024. godine.

### Da li je YWE isto što i Yanwen?

Peek ih tretira kao dva različita prevoznika: Yanwen ima svoje brojeve i stranicu za praćenje, a sajt YWE ne navodi da li su povezani. Kada Yanwen stranica za praćenje navede YanwenExpress kao distributera paketa i da YWE broj za njega, Peek prati taj broj i na YWE stranici za praćenje.

### Gde mogu da pratim YWE paket?

U polju iznad ili na YWE stranici za praćenje na adresi yanwenexpress.com, koja prima do 30 brojeva odjednom. Koristite ceo broj: YWE i 14 cifara.

### Šta znači „Container picked up by YWE”?

YWE je preuzeo kontejner kojim je vaš paket doleteo. Kod iza zareza, kao što je LAX01, označava čvorište. Skeniranje samog vašeg paketa, `Parcel received by in LAX01.`, dolazi kasnije. Peek za oba prikazuje „In transit”.

### Koga da kontaktiram za nestali YWE paket?

Prvo prodavca: on je zakazao dostavu kod YWE. YWE prima pitanja imejlom, na adresu u podnožju svog sajta, uz broj za praćenje. Ne prikazuje broj telefona.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – dostava poslednje milje u Sjedinjenim Američkim Državama preko Delivery Service Partner mreža, 30 brojeva odjednom, imejl u podnožju i šta poslati
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Anđeles 2024. godine, veći deo Sjedinjenih Američkih Država do kraja 2026.
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – skeniranja sa GMT odstupanjem, gradom i saveznom državom, kategorije Awaiting, Transit, Delivered, Alert i Returned, NOT_FOUND i mogući uzroci, termin dostave, mapa vozača, „view receipt” sa poštanskim brojem primaoca, 30 brojeva
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – bez prikazanog broja telefona ili radnog vremena, česta pitanja za dostavne partnere
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – dostavni timovi širom Sjedinjenih Američkih Država koji se priključuju mreži
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, nalozi samo za firme
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik YWE broja, stranica za praćenje i njen link, formulacije skeniranja i njihove faze, kodovi čvorišta, razlozi i mesta, svrstavanje pod Alert, odstupanja od GMT-a, mesta i imena koja Peek zadržava ili izostavlja, šta Peek izostavlja, bez drugog prevoznika u YWE istoriji, predaja od Yanwena kada navede YanwenExpress
:::
