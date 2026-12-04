---
title: Praćenje YWE (YanwenExpress): brojevi, skenovi i kontakt
description: Pratite YWE (YanwenExpress) pošiljku u SAD-u: kako izgleda YWE broj, što znači svaki sken od čvorišta do vrata i kome se obratiti.
slug: ywe-pracenje-posiljke
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, kojim upravlja Yanwen Express LLC) tvrtka je za dostavu zadnje milje u Sjedinjenim Američkim Državama: donosi pošiljke iz svojih čvorišta do vaših vrata za internetske trgovine, prodavače i tržnice. Njezini su brojevi YWE i 14 znamenki: zalijepite svoj u polje iznad ili u vlastiti sustav praćenja YWE-a na [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Broj za praćenje YWE-a: kako izgleda

Brojevi YWE-a sastoje se od YWE i 14 znamenki, ukupno 17 znakova. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `YWE48291057364911` | YWE i 14 znamenki: YWE broj. |
| `YWE4829105736491` | Samo 13 znamenki: nije format YWE-a. Provjerite nedostaje li znamenka; ako nijedan prijevoznik ne odgovori za njega, njegova stranica na peektracker.com navodi „This starts like a YWE tracking number but is one character short, so it may be mistyped.“ |
| `YWLAX482910573649` | YW, tri slova i 12 znamenki: broj [Yanwena](carrier:yanwen), ne YWE-a. |

Razmaci i mala slova nisu važni kad zalijepite broj u Peek.

**Gdje ga pronaći.** U e-poruci trgovine o slanju ili na stranici vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number).

**Poveznica za praćenje.** Poveznica na sustav praćenja YWE-a koja završava s `?label=` i brojem otvara tu pošiljku. Možete zalijepiti cijelu poveznicu u Peek. Sustav praćenja YWE-a prima do 30 brojeva odjednom.

## Objašnjenje statusa praćenja YWE-a

Sustav praćenja YWE-a navodi svaki sken s datumom i vremenom, odmakom od GMT-a te gradom i saveznom državom, od najnovijeg. Skenovi su na engleskom. Redoslijedom kojim ih pošiljka dobiva:

| YWE navodi | Što znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping Order Created.` | Pošiljatelj je naručio dostavu kod YWE-a. YWE još nema pošiljku. | „Label created“ |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE je preuzeo kontejner kojim je doputovala vaša pošiljka. Sama pošiljka još nije skenirana. | „In transit“ |
| `Container received` | Čvorište je zaprimilo kontejner. | „In transit“ |
| `Parcel received by in LAX01.` | Prvi vlastiti sken pošiljke u čvorištu YWE-a. `Parcel received by NJC01.`, bez „in“, isti je sken u drugom čvorištu. | „In transit“ |
| `Parcel departed from Facility.` | Napustila je čvorište. | „In transit“ |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | U usputnom čvorištu, prije stanice koja dostavlja u vašem području. | „In transit“ |
| `Parcel received by local  Facility.` | U dostavnoj stanici, depou koji dostavlja u vašem području. | „In transit“ |
| `Parcel is out for delivery.` | Na dostavnoj ruti. | „Out for delivery“ |
| `Parcel has been delivered.(Front door)` | Dostavljeno. Zagrada navodi gdje je pošiljka ostavljena. | „Delivered“ |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Dostava nije uspjela zbog razloga u uglatim zagradama. Pošiljka se vraća u skladište YWE-a, a ne pošiljatelju. | „Delivery attempted“ |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Isto, sročeno kao failed: natrag u skladište YWE-a, odakle pošiljka ponovno može ići na dostavu. | „Delivery attempted“ |
| `Return to sender` | Pošiljka se šalje natrag. Još nije stigla pošiljatelju. | „Needs attention“ |
| `Returned to sender, shipment has been received in sender warehouse.` | Natrag kod pošiljatelja. | „Returned to sender“ |

**Kodovi, razlozi i mjesta.** `LAX01` i `NJC01` kodovi su čvorišta: skenovi u drugim čvorištima nose svoj vlastiti kod na tom mjestu. Na isti je način `[Restricted Address]` jedan od razloga neuspjele dostave, a `(Front door)` jedno od mjesta na kojima se ostavlja pošiljka: drugi skenovi navode druge razloge i mjesta.

**Alert ne znači uvijek problem.** Sustav praćenja YWE-a razvrstava pošiljke u Awaiting, Transit, Delivered, Alert i Returned prema najnovijem skenu. Svrstava `Parcel received by local  Facility.`, primitak u dostavnoj stanici, pod Alert iako je to normalan korak. Peek ga prikazuje kao „In transit“.

**Druga sročenja.** Sken koji nije u tablici prikazuje se u Peeku onako kako ga je napisao YWE, a Peek fazu čita iz njegovih riječi gdje god može.

**Vremena.** Svaki sken dolazi s odmakom svojeg čvorišta od GMT-a. Peek tako čita vremena i sva ih prikazuje u vremenskoj zoni vašeg uređaja; na peektracker.com te u aplikacijama za iPhone i Android povijest završava retkom „Times are in your time zone:“ i njezinim nazivom.

## Tko dostavlja pošiljke YWE-a

**Sjedinjene Američke Države.** YWE sam obavlja zadnju milju putem onoga što njegova stranica naziva „Delivery Service Partner networks nationwide“: lokalnih dostavnih timova koji se priključuju njegovoj mreži diljem SAD-a kako bi za njega dostavljali ili preuzimali pošiljke. U Peekovu kodu povijest YWE-a teče od čvorišta YWE-a, ili od njegova preuzimanja kod pošiljatelja, do vaših vrata i ne navodi nijednog drugog prijevoznika.

YWE navodi da je započeo u Los Angelesu 2024. te planira pokriti većinu Sjedinjenih Američkih Država do kraja 2026.

**Pokušaji dostave i preuzimanje.** YWE ne objavljuje pravila o broju pokušaja, obavijestima o prispijeću ni preuzimnim mjestima. Nakon neuspjelog pokušaja njegov sken navodi da se pošiljka vraća u skladište YWE-a. Da biste se raspitali o novoj dostavi, pošaljite e-poštu YWE-u (niže) s brojem za praćenje, vašom punom adresom i eventualnim uputama za dostavu. Pogledajte [propuštena dostava](guide:missed-delivery).

**Ujedinjeno Kraljevstvo, Irska, Kanada i Australija.** YWE ne navodi uslugu izvan Sjedinjenih Američkih Država. Ako ste dobili YWE broj za pošiljku u drugu zemlju, pitajte prodavača koji je prijevoznik ondje dostavlja.

**YWE i Yanwen.** [Yanwen](carrier:yanwen) je zaseban prijevoznik u Peeku, s vlastitim brojevima i praćenjem, a stranica YWE-a ne navodi jesu li povezani. Kada praćenje Yanwena navede YanwenExpress kao distributera pošiljke i da YWE broj za nju, Peek prikazuje „Delivery with YWE“ i upituje i praćenje YWE-a. Dok YWE ima samo najavu pošiljke bez vlastitog skena, umjesto toga prikazuje „Announced to YWE, not received yet“. Čim YWE prikaže sken barem jednako svjež kao najnoviji Yanwenov, Peek prati pošiljku na praćenju YWE-a i zadržava Yanwenove skenove.

## Pošiljka YWE-a ne stiže ili je praćenje zapelo

**`NOT_FOUND`.** Praćenje YWE-a to prikazuje za broj za koji nema skenova i navodi moguće uzroke: pošiljka još nije zaprimljena ni skenirana, broj je pogrešan ili je poslana toliko davno da je njezino praćenje nestalo. Peek prikazuje „Waiting for YWE“ i nastavlja provjeravati. Provjerite broj prema poruci prodavača: YWE i 14 znamenki. Ako nakon nekoliko dana ništa ne stigne, pitajte prodavača je li pošiljka poslana.

**Zapelo na `Shipping Order Created.`** YWE ima podatke o dostavi, a ne pošiljku. YWE prvi put skenira pošiljku kada je preuzme od pošiljatelja ili zaprimi u svom američkom čvorištu, pa pitajte prodavača gdje je pošiljka sada i kada je poslana. Ako je poslana iz Kine, pogledajte [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Zapelo na `Container picked up by YWE,LAX01 Awaiting Item.`** YWE ima kontejner, ali još nije skenirao vašu pošiljku iz njega.

**`Parcel delivery abnormal` ili `Parcel delivery failed`.** Dostava nije uspjela zbog razloga u uglatim zagradama i pošiljka se vraća u skladište YWE-a. Pošaljite e-poštu YWE-u s brojem, vašom punom adresom i eventualnim uputama za dostavu te obavijestite prodavača.

**`Return to sender`.** Pošiljka je na putu natrag. Čim se pojavi `Returned to sender, shipment has been received in sender warehouse.`, pošiljatelj je ima. Zatražite od prodavača povrat novca ili novu pošiljku. Pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

**Dostavljeno, ali ništa nije stiglo.** Zagrade u dostavnom skenu, kao `(Front door)`, navode gdje je ostavljena. Kod dostavljene pošiljke praćenje YWE-a ima poveznicu „view receipt“: unesite svoj ZIP kod kao „Recipient's postal code“ da biste vidjeli fotografije dostave kad ih ima. Zatim pošaljite e-poštu YWE-u i obavijestite prodavača. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno.** Računi kod YWE-a namijenjeni su samo tvrtkama, pa je klijent YWE-a tvrtka koja je naručila dostavu, a ne vi. Zatražite od prodavača ili tržnice povrat novca ili novu pošiljku. Stranica YWE-a ne daje postupak reklamacije za primatelje. Pogledajte [izgubljene pošiljke](guide:lost-parcel), a više u članku [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

## Kontaktni broj i korisnička podrška YWE-a

Kako je navedeno na engleskoj stranici YWE-a 10. studenoga 2026.:

- **E-pošta**: adresa u podnožju svake stranice. Klikom na nju prikazuje se što poslati: vaše pitanje, broj za praćenje, a u tekstu e-poruke vaša puna adresa, eventualne upute za dostavu, vaš telefonski broj i adresa e-pošte te što tražite.
- **Telefon**: nema ga. Stranica Customer support kaže „Calling us for further enquiries“, ali ne prikazuje broj ni radno vrijeme.
- **Česta pitanja**: na stranici Customer support, napisana za dostavne partnere umjesto za osobe koje čekaju pošiljku.

Za svoju narudžbu pitajte prodavača. Za samu dostavu pošaljite e-poštu YWE-u.

## Pratite pošiljku YWE-a uz Peek

[Peek](/) prepoznaje broj YWE-a po njegovu obliku, YWE i 14 znamenki, koji ne koristi nijedan drugi prijevoznik u njegovu katalogu, i njime upituje praćenje YWE-a. Radi i poveznica na praćenje YWE-a. Nisu potrebni račun, poštanski broj ni telefonski broj.

Peek prikazuje status, svaki sken s njegovim gradom, saveznom državom i zemljom te vrijeme dostave. Ponovljeni skenovi se izostavljaju. Kada dostavni sken navodi ime osobe koja je preuzela pošiljku, ime ostaje u tom skenu za vas; podijeljena poveznica prikazuje dostavu bez njega.

Praćenje YWE-a može prikazivati i procijenjeni datum dostave dok je pošiljka u tranzitu, kartu s položajem vozača i fotografije dostave. Peek ih izostavlja, kao i ulične retke mjesta skena. Ne prikazuje očekivani datum dostave.

Praćenje YWE-a ne navodi nijednog drugog prijevoznika, pa na pošiljci dodanoj s njezinim YWE brojem Peek ne prikazuje redak „Delivery with“ i ostaje na praćenju YWE-a sve do dostave. Ako praćenje YWE-a nije dostupno, Peek u međuvremenu upituje servise za praćenje.

Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta i do svake 2 minute od 6:00 po lokalnom vremenu na dan kada paket ide na dostavu, dok odgovara vlastiti sustav praćenja YWE-a (samo putem servisa za praćenje svakih sat vremena, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana); inače svakih sat vremena. Nakon dva dana bez vijesti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati o svakom skenu, samo o važnim koracima (dostava, preuzimanje, carina, neuspjeli pokušaji i povrati) ili uz „Delivery only“. Ne može kontaktirati YWE ili prodavača umjesto vas.

## Pitanja o praćenju YWE-a

### Što je YWE (YanwenExpress)?

Tvrtka za dostavu zadnje milje u Sjedinjenim Američkim Državama, kojom upravlja Yanwen Express LLC. Dostavlja pošiljke za internetske trgovine, prodavače i tržnice putem mreže lokalnih dostavnih timova te navodi da je započela u Los Angelesu 2024.

### Je li YWE isto što i Yanwen?

Peek ih vodi kao dva prijevoznika: Yanwen ima vlastite brojeve i praćenje, a stranica YWE-a ne navodi jesu li povezani. Kada praćenje Yanwena navede YanwenExpress kao distributera pošiljke i da YWE broj za nju, Peek prati taj broj i na praćenju YWE-a.

### Gdje mogu pratiti YWE pošiljku?

U polju iznad ili na praćenju YWE-a na yanwenexpress.com, koje prima do 30 brojeva odjednom. Upotrijebite cijeli broj: YWE i 14 znamenki.

### Što znači „Container picked up by YWE“?

YWE je preuzeo kontejner kojim je doputovala vaša pošiljka. Kod nakon zareza, poput LAX01, označava čvorište. Vlastiti sken vaše pošiljke, `Parcel received by in LAX01.`, dolazi kasnije. Peek prikazuje „In transit“ za oboje.

### Kome se obratiti za nestalu YWE pošiljku?

Prvo prodavaču: on je naručio dostavu kod YWE-a. YWE prima upite e-poštom, na adresi u podnožju svoje stranice, uz broj za praćenje. Ne prikazuje telefonski broj.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – dostava zadnje milje u Sjedinjenim Američkim Državama putem mreža Delivery Service Partner, 30 brojeva odjednom, e-pošta u podnožju i što poslati
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Los Angeles 2024., većina Sjedinjenih Američkih Država do kraja 2026.
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – skenovi s odmakom od GMT-a, grad i savezna država, kategorije Awaiting, Transit, Delivered, Alert i Returned, NOT_FOUND i mogući uzroci, prozor dostave, karta vozača, „view receipt“ s poštanskim brojem primatelja, 30 brojeva
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – bez prikazanog broja telefona ili radnog vremena, česta pitanja za dostavne partnere
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – dostavni timovi diljem Sjedinjenih Američkih Država koji se pridružuju njegovoj mreži
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, računi samo za tvrtke
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik broja YWE, sustav praćenja i njegova poveznica, sročenja skenova i njihove faze, kodovi čvorišta, razlozi i mjesta, svrstavanje pod Alert, odmaci od GMT-a, mjesta i imena koja Peek zadržava ili izostavlja, što Peek izostavlja, nijedan drugi prijevoznik u povijesti YWE-a, predaja od Yanwena kada navede YanwenExpress
:::
