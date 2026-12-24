---
title: DPD UK praćenje: statusi, Pickup mjesta i kontakt
description: Pratite DPD UK pošiljku s brojem paketa ili obavijesti: značenje statusa, 1-satni Predict termini, 6.000+ Pickup mjesta i 0121 275 0500.
slug: dpd-uk-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (dio Geoposta i grupe La Poste) dostavlja pakete diljem Ujedinjenog Kraljevstva za internetske trgovine. Pratite svoj paket na [DPD-ovoj stranici za praćenje](https://track.dpd.co.uk/) pomoću broja paketa (oni koji su viđeni imaju 14 znamenki, mnogi počinju s `1550` ili `1597`) ili broja s kartice „sorry we missed you“ i poštanskog broja, ili zalijepite broj paketa u polje iznad. Na dan dostave DPD Predict šalje jednosatni termin dostave putem SMS-a i e-pošte te Vam omogućuje preusmjeravanje susjedu, na sigurno mjesto ili na jedno od više od 6.000 DPD Pickup mjesta.

## Gdje je moj DPD broj za praćenje?

Trgovina koja je poslala paket ima taj broj. Možete i dodirnuti poveznicu u DPD-ovoj e-poruci ili SMS-u. Ako je vozač ostavio karticu „sorry we missed you“, broj je pokraj crtičnog koda, a DPD-ova stranica za praćenje prihvaća i broj s kartice. Izgubili ste ga? Pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number).

DPD-ove vlastite stranice ne opisuju format broja. Brojevi paketa viđeni u praćenju DPD UK-a imaju 14 znamenki, a mnogi počinju s `1550` ili `1597`; DPD-ova stranica može iza njih ispisati kontrolni znak.

| Broj (izmišljen) | Što je to |
| --- | --- |
| `15501234567890` | Broj paketa DPD UK: 14 znamenki koje počinju s `1550` (ili `1597`). |
| `15501234567890Q` | Isti broj s DPD-ovim kontrolnim znakom na kraju. |
| `19999999999980` | Bilo kojih drugih 14 znamenki: može biti DPD UK, druga zemlja DPD-a ili drugi prijevoznik. |

Druge zemlje DPD-a također koriste 14 znamenki, kao i [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR i BRT, pa same znamenke ne dokazuju kod koga je Vaš paket. DPD-ove poruke to dokazuju: njegovi SMS-ovi sada dolaze od „DPD UK“ (ili „DPD Local“ ili „DPDgroup UK“), s nazivom trgovine u tekstu. DPD Local sestrinski je brend DPD-a. U Irskoj paketi idu putem [DPD Irelanda](carrier:dpd-ie), koji ima vlastite brojeve.

## Objašnjenje statusa praćenja DPD-a

Praćenje DPD UK-a dostupno je samo na engleskom. Ovo su reci koje pokazuje većina paketa, redom:

| DPD navodi | Što to znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Trgovina je naručila dostavu. DPD još nema paket. | „Label created“ |
| `We've received your order details, and we're expecting your parcel shortly` | Naljepnica je naručena i DPD očekuje da pošiljatelj preda paket u DPD Pickup Shopu. | „Label created“ |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Paket je predan u DPD Pickup Shopu. | „Received by carrier“ |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD ga je preuzeo i vozi ga u skladište ili već prema Vama. | „In transit“; redak za skladište prikazuje „Received by carrier“ ako mu nije prethodila predaja u Pickup Shopu |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | U DPD skladištu, na sortiranju. | „In transit“ |
| `Your parcel is at our depot ready for delivery` | U skladištu, spreman za dostavnu rutu. Kasnije isti redak glasi `Your parcel is at our depot`. | „In transit“ |
| `A notification has been sent to advise you when the delivery will take place` | DPD Vam je poslao SMS ili e-poruku s danom dostave ili jednosatnim terminom. | Prethodni status ostaje |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Odabrali ste drugi dan dostave, ponekad sa satom. Dan i sat variraju. | Prethodni status ostaje |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Danas na dostavi, uz sat očekivanog dolaska kad ga DPD navede. Sati variraju. | „Out for delivery“ |
| `As requested, your parcel will now be left in your selected safe place` | Vi (ili postavke Vaše DPD aplikacije) odabrali ste sigurno mjesto i vozač će paket ostaviti ondje. | Prethodni status ostaje |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Vozač nije mogao dostaviti i vraća se na dan koji DPD navodi; dan varira. DPD-ov redak daje i ime vozača, koje Peek izostavlja. | „Delivery attempted“ |
| `Your parcel has been delivered` | Dostavljeno. Naslov dodaje vrijeme i dan. | „Delivered“ |
| `Your parcel is waiting for you at home (left in safe place)` | Dostavljeno i ostavljeno na Vašem sigurnom mjestu. | „Delivered“ |
| `Your delivery has been cancelled` | Pošiljatelj je otkazao dostavu. DPD traži da kontaktirate navedenu trgovinu. | „Needs attention“ |

`We have X-rayed your parcel as part of our normal security procedures` rutinsko je skeniranje: ništa ne trebate učiniti („In transit“ u Peeku). Kod paketa koji DPD UK šalje u inozemstvo, `Your parcel has left our sortation facility and is on it's onwards journey` (pravopis DPD-a) znači da je napustio Ujedinjeno Kraljevstvo, a povijest zatim sadrži retke dostavnog partnera: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` i `Duties and Taxes paid` („At customs“ u Peeku), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` („Out for delivery“) i `The parcel has been delivered` („Delivered“). Reci bez koraka u zagradama prikazuju se kao „In transit“.

## Mogućnosti dostave DPD-a, Pickup mjesta i propuštene dostave

**Predict.** DPD šalje jednosatni termin dostave SMS-om i e-poštom. Stiže na dan dostave čim vozač utovari kombi, obično do 12:00. Karta uživo potom ga sužava na 15-minutni termin. Sam termin ne možete promijeniti.

**Promjena dostave.** Večer prije i na sam dan, SMS, e-pošta ili DPD aplikacija omogućuju Vam odabir drugog dana, susjeda, sigurnog mjesta ili DPD Pickup Shopa, ili nadogradnju na dostavu prije 10:30 ili prije 12:00, poslijepodne, ili u subotu ili nedjelju. Ako je pošiljatelj zatražio potpis, neke od tih opcija nisu ponuđene. Za slanje na [drugu adresu](guide:change-delivery-address), obratite se trgovini.

**Niste kod kuće.** DPD automatski pokušava kod susjeda. Njegovi uvjeti definiraju susjeda kao nekoga tko živi ili radi unutar 50 metara hoda. Unaprijed možete navesti željenog susjeda ili sigurno mjesto. Inače vozač ostavlja karticu, a s referentnim brojem i poštanskim brojem možete odabrati novi datum, sigurno mjesto, susjeda ili Pickup Shop. DPD-ove stranice ne navode koliko pokušaja čini. Ako ste bili kod kuće, a vozač nije došao, DPD-ova stranica za praćenje pokazuje gdje je vozač ostavio karticu „sorry we missed you“ i omogućuje odabir ponovne dostave ili preuzimanja; vozač se ne može vratiti istog dana. Praćenje kaže dostavljeno, ali ga ne možete pronaći? Najprije provjerite svoje sigurno mjesto i susjede jer DPD automatski pokušava kod susjeda, a zatim pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Pickup mjesta.** DPD ima više od 6.000 Pickup mjesta, uključujući poslovnice Sainsbury's, Post Office, Co-op, Morrisons, Argos i Matalan. Paket koji onamo preusmjerite obično je spreman idući dan. Ponesite dva dokumenta: osobni dokument s fotografijom i nešto s Vašom adresom, poput računa za režije. DPD-ova stranica za praćenje pokazuje datum do kojeg ga morate preuzeti; DPD ne objavljuje fiksni broj dana. DPD aplikacija nudi i dostavu u paketomat.

## DPD paket nije dostavljen, kasni ili je oštećen

**Kašnjenja.** DPD-ovi rokovi dostave samo su procjene. Kad postoji kašnjenje u Vašem području, stranica za praćenje može ga prikazati s novim procijenjenim datumom, a DPD-ova [stranica Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) provjerava Vaš poštanski broj. Ako se danima ništa ne pomiče, pročitajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i pitajte trgovinu.

**Izgubljen ili oštećen.** Trgovina ima ugovor s DPD-om, pa ona podnosi reklamaciju. Prema DPD-ovim uvjetima pošiljatelj mora prijaviti gubitak ili oštećenje u roku od 14 dana od slanja i podnijeti zahtjev unutar godine dana. Sačuvajte ambalažu i snimite fotografije. Za izgubljeni paket DPD može zatražiti da potpišete pismo kojim potvrđujete da nikada nije stigao.

**Nedostavljen.** DPD može vratiti paket koji ne može dostaviti nakon najmanje 5 kalendarskih dana.

**Uvozne pristojbe.** Paketi iz zemalja izvan Ujedinjenog Kraljevstva mogu imati PDV ili carinu koje naplaćuje dostavna tvrtka. GOV.UK navodi da ta tvrtka paket obično drži oko 3 tjedna, a zatim ga vraća pošiljatelju ako ostane neplaćen.

> DPD Vas nikada ne traži da platite „redelivery fee“ putem poveznice u e-poruci, SMS-u ili iMessageu. Poruka s adrese e-pošte ili nasumičnog broja umjesto „DPD“ je prijevara. Sumnjive SMS-ove proslijedite na 7726. DPD navodi da sada svoje obavijesti šalje putem WhatsAppa ili, ako ne koristite WhatsApp, SMS-om, nikada putem iMessagea, te da njegove poveznice koriste samo njegove vlastite stranice dpd.co.uk, dpdlocal.co.uk i dpdgroup.co.uk: slični nazivi su prijevare. Sumnjive e-poruke prijavite na report@phishing.gov.uk.

## Kontakt telefon i korisnička služba DPD UK-a

Kako je navedeno na dpd.co.uk 14. studenoga 2026.:

- **Telefon:** 0121 275 0500, ponedjeljak do petak 8:00 do 18:30, subota 8:00 do 16:00, nedjelja 9:00 do 15:00, osim državnih praznika. DPD navodi čekanje od 5 do 10 minuta. Pripremite broj paketa i poštanski broj.
- **Chat:** na [stranici za kontakt](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), koja navodi da radi 24/7; unesite referentni broj i poštanski broj dostave da biste započeli.
- **DPD aplikacija:** chat ili poziv putem tipki ispod karte praćenja; DPD navodi da poziv iz aplikacije ide na početak reda čekanja.
- **Pošta:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Praćenje DPD UK paketa u aplikaciji Peek

[Peek](/) prepoznaje 14-znamenkasti DPD broj, ali oblik dijeli više prijevoznika, pa Peek pita prijevoznike koji ga koriste poznaju li broj: najprije DPD UK kad broj počinje s `1550` ili `1597`, inače najprije prijevoznike koji posluju u Vašoj zemlji. Kad ga DPD UK prepozna, redak prijevoznika kaže DPD UK „has this parcel“ i Peek ga prati ondje. Ako redak kaže „not found yet · Peek keeps checking“ ili navodi drugog prijevoznika, pritisnite „Change“ i odaberite „DPD UK“. Poveznica na track.dpd.co.uk ili tracking.dpd.co.uk s `reference=` ili `parcelNumber=` odmah imenuje DPD UK. Reference narudžbe i preuzimanja koje zahtijevaju poštanski broj ne prate se.

Skeniranja DPD UK-a nemaju vremensku zonu: Peek ih čita po britanskom vremenu, prikazuje ih u Vašoj vremenskoj zoni i donosi vlastitu povijest DPD-a. Na peektracker.com te u aplikacijama za iPhone i Android povijest završava natpisom „Times are in your time zone:“ i njezinim nazivom. Statusi zadržavaju engleski tekst DPD-a, a otkazana dostava prikazuje se kao „Needs attention“. Peek Vas može obavijestiti kada se status promijeni.

DPD ne navodi mjesto za svoja skeniranja, a Peek ne čita očekivani dan ni Predict termin DPD-a. Izostavlja Vaše podatke, reference i fotografije dostave. Peek prikazuje trgovinu koja je naručila dostavu kao „From …“, kako je navodi stranica DPD-a, osim kod paketa koji je pošiljatelj predao u Pickup Shopu: račun koji je naručio tu naljepnicu nije ga poslao (na povratnoj naljepnici to je trgovina kojoj se paket vraća). DPD ponovno koristi brojeve nakon nekoliko mjeseci, pa stari broj može prikazati noviji paket.

Dok imate paket otvoren, ili na dan njegove dostave uz uključene obavijesti, Peek provjerava do svakih 10 minuta, ili do svake 2 minute (svakih 5 kad provjera otvara sustav praćenja DPD UK-a u pregledniku) od 6:00 po britanskom vremenu na dan kada DPD navodi da je paket na dostavi, dok odgovara vlastiti sustav praćenja DPD UK-a; inače svakog sata. Putem servisa za praćenje provjerava svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan kada je paket na dostavi, pod istim uvjetom. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Njegove obavijesti mogu pokrivati svako skeniranje, samo važne korake (dostava, preuzimanje, carina, neuspjeli pokušaji i povrati) ili samo dan dostave. Ne može promijeniti dostavu umjesto Vas: upotrijebite DPD-ovu stranicu za praćenje ili aplikaciju.

## Pitanja o praćenju DPD UK-a

### Koliko dugo DPD UK dostavlja?

Ovisi o usluzi koju je odabrala trgovina. DPD Next Day cilja na idući radni dan; Kanalski otoci, otok Man i otočje Scilly standardno traju dva dana.

### Kako mogu uživo pratiti svog vozača DPD UK-a?

Na dan dostave DPD-ov Predict SMS ili e-poruka šalje Vaš jednosatni termin, ime vozača, Vaše mjesto u njegovom redu i kartu uživo koja procjenu sužava na 15-minutni termin.

### Koliko dugo DPD čuva paket na Pickup mjestu ili u skladištu?

DPD UK ne objavljuje fiksni rok čuvanja za Pickup mjesta: stranica za praćenje pokazuje datum do kojeg morate preuzeti paket. Ako DPD ne može dostaviti paket, može ga vratiti pošiljatelju nakon najmanje 5 kalendarskih dana.

### Koji je telefonski broj korisničke službe DPD UK-a?

Nazovite 0121 275 0500 (ponedjeljak do petak 8:00 do 18:30, subota 8:00 do 16:00, nedjelja 9:00 do 15:00, osim državnih praznika), upotrijebite chat 24/7 na DPD-ovoj stranici za kontakt s referentnim brojem i poštanskim brojem, ili nazovite iz DPD aplikacije da biste došli na početak reda.

### Je li DPD dio Royal Maila?

Ne. DPD UK vodi DPDgroup UK Ltd i pripada Geopostu, koji je dio francuske grupe [La Poste](carrier:la-poste).

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – broj paketa, kartica obavijesti, jednosatni termin, susjed, sigurno mjesto, Pickup mjesta, osobni dokumenti, propuštena dostava, gdje je vozač ostavio karticu, promjena adrese, tvrtka (pročitano 8. studenoga 2026.)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, radno vrijeme i očekivano čekanje, chat, chat u aplikaciji i pozivi iz aplikacije prvi u redu (pročitano 14. studenoga 2026.)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – jednosatni termin, 15-minutni termin, ime vozača, opcije dostave, nadogradnje prije 10:30 ili 12:00, poslijepodne, subota ili nedjelja (pročitano 14. studenoga 2026.)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – polja praćenja, rok za preuzimanje, kašnjenja, uvozne pristojbe, tekstovi statusa
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – nazivi pošiljatelja SMS-a, upozorenje o prijevarama, 7726, obavijesti putem WhatsAppa ili SMS-a, stranice koje poveznice koriste, report@phishing.gov.uk (pročitano 3. prosinca 2026.)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – preusmjeravanje u tranzitu na Pickup mjesto
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – mogućnosti dostave u aplikaciji, paketomat
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – paketi DPD UK i DPD Local, poziv i chat u aplikaciji
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – klijent i primatelj, susjed, procjene, rokovi za reklamacije (pročitano 8. studenoga 2026.)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – rokovi pritužbi, radno vrijeme chata, poštanska adresa
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – povrat nakon 5 kalendarskih dana (pročitano 8. studenoga 2026.)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 i 12:00, rokovi dostave na otoke
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – provjera poštanskog broja za pogođena područja
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – naplata od dostavne tvrtke, čuvanje oko 3 tjedna (pročitano 8. studenoga 2026.)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – dio La Poste Groupea
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek čita: brojevi koji počinju s 1550 ili 1597, prepoznavanje, formulacije statusa i njihovi koraci, obavijesti, naziv trgovine (pročitano 8. studenoga 2026.)
:::
