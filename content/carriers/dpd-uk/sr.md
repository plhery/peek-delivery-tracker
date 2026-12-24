---
title: DPD UK praćenje: statusi, Pickup mesta i kontakt
description: Pratite DPD UK pošiljku pomoću broja paketa ili obaveštenja: značenje statusa, 1-satni Predict termini, 6.000+ Pickup mesta i 0121 275 0500.
slug: dpd-uk-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (deo Geoposta i grupe La Poste) dostavlja pakete širom Ujedinjenog Kraljevstva za onlajn prodavnice. Pratite svoj paket na [DPD stranici za praćenje](https://track.dpd.co.uk/) pomoću broja paketa (oni koji su viđeni imaju 14 cifara, mnogi počinju sa `1550` ili `1597`) ili broja sa kartice „sorry we missed you” i poštanskog broja, ili nalepite broj paketa u polje iznad. Na dan dostave DPD Predict šalje jednosatni termin dostave putem SMS-a i mejla i omogućava Vam da preusmerite paket komšiji, na bezbedno mesto ili na jedno od više od 6.000 DPD Pickup mesta.

## Gde je moj DPD broj za praćenje?

Prodavnica koja je poslala paket ima taj broj. Možete i dodirnuti link u mejlu ili SMS poruci od DPD-a. Ako je vozač ostavio karticu „sorry we missed you”, broj se nalazi pored bar-koda, a DPD stranica za praćenje prihvata i broj sa te kartice. Izgubili ste ga? Pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

Sopstvene stranice DPD-a ne opisuju format broja. Brojevi paketa viđeni u praćenju DPD UK imaju 14 cifara, a mnogi počinju sa `1550` ili `1597`; DPD stranica može iza njih ispisati kontrolni znak.

| Broj (izmišljen) | Šta je to |
| --- | --- |
| `15501234567890` | Broj paketa DPD UK: 14 cifara koje počinju sa `1550` (ili `1597`). |
| `15501234567890Q` | Isti broj sa DPD kontrolnim znakom na kraju. |
| `19999999999980` | Bilo kojih drugih 14 cifara: može biti DPD UK, druga zemlja DPD-a ili drugi prevoznik. |

Druge zemlje DPD-a takođe koriste 14 cifara, kao i [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR i BRT, pa same cifre ne dokazuju kod koga je Vaš paket. Poruke DPD-a to dokazuju: njegovi SMS-ovi sada stižu od „DPD UK” (ili „DPD Local” ili „DPDgroup UK”), sa nazivom prodavnice u tekstu. DPD Local je sestrinski brend DPD-a. U Irskoj paketi idu preko [DPD Ireland](carrier:dpd-ie), koji ima sopstvene brojeve.

## Objašnjenje statusa praćenja DPD

Praćenje DPD UK je samo na engleskom. Ovo su redovi koje prikazuje većina paketa, redom:

| DPD navodi | Šta to znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Prodavnica je naručila dostavu. DPD još nema paket. | „Label created” |
| `We've received your order details, and we're expecting your parcel shortly` | Nalepnica je naručena i DPD očekuje da pošiljalac preda paket u DPD Pickup Shopu. | „Label created” |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Paket je predat u DPD Pickup Shopu. | „Received by carrier” |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD ga je preuzeo i vozi ga u depo ili već ka Vama. | „In transit”; red za depo prikazuje „Received by carrier” kada mu nije prethodila predaja u Pickup Shopu |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | U DPD depou, na sortiranju. | „In transit” |
| `Your parcel is at our depot ready for delivery` | U depou, spreman za dostavnu rutu. Kasnije isti red glasi `Your parcel is at our depot`. | „In transit” |
| `A notification has been sent to advise you when the delivery will take place` | DPD Vam je poslao SMS ili mejl sa danom dostave ili jednosatnim terminom. | Prethodni status ostaje |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Izabrali ste drugi dan dostave, ponekad sa satom. Dan i sat variraju. | Prethodni status ostaje |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Danas na dostavi, sa satom očekivanog dolaska kada ga DPD navede. Sati variraju. | „Out for delivery” |
| `As requested, your parcel will now be left in your selected safe place` | Vi (ili podešavanja Vaše DPD aplikacije) izabrali ste bezbedno mesto i vozač će ga ostaviti tamo. | Prethodni status ostaje |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Vozač nije mogao da dostavi i vraća se na dan koji DPD navodi; dan varira. Red DPD-a navodi i ime vozača, koje Peek izostavlja. | „Delivery attempted” |
| `Your parcel has been delivered` | Isporučeno. Naslov dodaje vreme i dan. | „Delivered” |
| `Your parcel is waiting for you at home (left in safe place)` | Isporučeno i ostavljeno na Vašem bezbednom mestu. | „Delivered” |
| `Your delivery has been cancelled` | Pošiljalac je otkazao dostavu. DPD traži da kontaktirate navedenu prodavnicu. | „Needs attention” |

`We have X-rayed your parcel as part of our normal security procedures` je rutinsko skeniranje: ništa ne treba da radite („In transit” u aplikaciji Peek). Kod paketa koji DPD UK šalje u inostranstvo, `Your parcel has left our sortation facility and is on it's onwards journey` (pravopis DPD-a) znači da je napustio Ujedinjeno Kraljevstvo, a istorija zatim nosi redove partnera za dostavu: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` i `Duties and Taxes paid` („At customs” u aplikaciji Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` („Out for delivery”) i `The parcel has been delivered` („Delivered”). Redovi bez koraka u zagradi prikazuju se kao „In transit”.

## Opcije dostave DPD, Pickup mesta i propuštene dostave

**Predict.** DPD šalje jednosatni termin dostave SMS-om i mejlom. Stiže na dan dostave čim vozač utovari kombi, obično do 12:00. Mapa uživo potom ga sužava na 15-minutni termin. Sam termin ne možete promeniti.

**Promena dostave.** Veče pre i na sam dan, SMS, mejl ili DPD aplikacija omogućavaju Vam da izaberete drugi dan, komšiju, bezbedno mesto ili DPD Pickup Shop, ili da nadogradite na dostavu pre 10:30 ili pre 12:00, popodne, ili u subotu ili nedelju. Ako je pošiljalac tražio potpis, neke od ovih opcija nisu ponuđene. Da biste ga poslali na [drugu adresu](guide:change-delivery-address), kontaktirajte prodavnicu.

**Niste kod kuće.** DPD automatski pokušava kod komšije. Njegovi uslovi definišu komšiju kao nekoga ko živi ili radi unutar 50 metara hoda. Unapred možete navesti željenog komšiju ili bezbedno mesto. U suprotnom vozač ostavlja karticu, a sa referentnim brojem i poštanskim brojem možete izabrati novi datum, bezbedno mesto, komšiju ili Pickup Shop. Stranice DPD-a ne navode koliko pokušaja čini. Ako ste bili kod kuće, a vozač nije došao, DPD stranica za praćenje pokazuje gde je vozač ostavio karticu „sorry we missed you” i omogućava da izaberete ponovnu dostavu ili preuzimanje; vozač ne može da se vrati istog dana. Praćenje kaže isporučeno, ali ne možete da ga pronađete? Prvo proverite bezbedno mesto i komšije, pošto DPD automatski pokušava kod komšije, a zatim pogledajte [označeno kao isporučeno, ali nije primljeno](guide:delivered-not-received).

**Pickup mesta.** DPD ima više od 6.000 Pickup mesta, uključujući objekte Sainsbury's, Post Office, Co-op, Morrisons, Argos i Matalan. Paket koji tamo preusmerite obično je spreman sledećeg dana. Ponesite dva dokumenta: lični dokument sa fotografijom i nešto sa Vašom adresom, poput računa za komunalije. DPD stranica za praćenje prikazuje datum do kojeg morate da ga preuzmete; DPD ne objavljuje fiksni broj dana. DPD aplikacija nudi i dostavu u paketomat.

## DPD paket nije isporučen, kasni ili je oštećen

**Kašnjenja.** Rokovi dostave DPD-a su procene. Kada postoji kašnjenje u Vašem području, stranica za praćenje može da ga prikaže sa novim procenjenim datumom, a [stranica Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) DPD-a proverava Vaš poštanski broj. Ako se danima ništa ne pomera, pročitajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i pitajte prodavnicu.

**Izgubljen ili oštećen.** Prodavnica ima ugovor sa DPD-om, pa ona podnosi reklamaciju. Prema uslovima DPD-a, pošiljalac mora prijaviti gubitak ili oštećenje u roku od 14 dana od slanja i podneti zahtev u roku od godinu dana. Sačuvajte ambalažu i napravite fotografije. Za izgubljeni paket DPD može zatražiti da potpišete pismo kojim potvrđujete da nikada nije stigao.

**Neisporučen.** DPD može vratiti paket koji ne može da dostavi nakon najmanje 5 kalendarskih dana.

**Uvozne dažbine.** Paketi iz zemalja van Ujedinjenog Kraljevstva mogu imati PDV ili carinu koje naplaćuje kompanija za dostavu. GOV.UK navodi da ta kompanija paket obično čuva oko 3 nedelje, a zatim ga vraća pošiljaocu ako ostane neplaćen.

> DPD nikada ne traži od Vas da platite „redelivery fee” putem linka u mejlu, SMS-u ili iMessage poruci. Poruka sa imejl adrese ili nasumičnog broja umesto „DPD” je prevara. Sumnjive SMS poruke prosledite na 7726. DPD navodi da sada svoja obaveštenja šalje putem WhatsAppa ili, ako ne koristite WhatsApp, SMS-om, nikada putem iMessagea, te da njegovi linkovi koriste samo njegove sopstvene sajtove dpd.co.uk, dpdlocal.co.uk i dpdgroup.co.uk: slična imena su prevare. Sumnjive mejlove prijavite na report@phishing.gov.uk.

## Kontakt telefon i korisnička podrška DPD UK

Kako je navedeno na dpd.co.uk dana 14. novembra 2026.:

- **Telefon:** 0121 275 0500, ponedeljak do petak 8:00 do 18:30, subota 8:00 do 16:00, nedelja 9:00 do 15:00, osim državnih praznika. DPD navodi čekanje od 5 do 10 minuta. Pripremite broj paketa i poštanski broj.
- **Čet:** na [stranici za kontakt](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), koja navodi da radi 24/7; unesite referentni broj i poštanski broj dostave da biste započeli.
- **DPD aplikacija:** čet ili poziv preko dugmadi ispod mape praćenja; DPD navodi da poziv iz aplikacije ide na početak reda čekanja.
- **Pošta:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Praćenje DPD UK paketa pomoću aplikacije Peek

[Peek](/) prepoznaje 14-cifreni DPD broj, ali taj oblik deli više prevoznika, pa Peek pita prevoznike koji ga koriste da li poznaju broj: prvo DPD UK kada broj počinje sa `1550` ili `1597`, inače prvo prevoznike koji opslužuju Vašu zemlju. Kada ga DPD UK poznaje, red prevoznika kaže DPD UK „has this parcel” i Peek ga prati tamo. Ako red kaže „not found yet · Peek keeps checking” ili navodi drugog prevoznika, pritisnite „Change” i izaberite „DPD UK”. Link ka track.dpd.co.uk ili tracking.dpd.co.uk sa `reference=` ili `parcelNumber=` odmah imenuje DPD UK. Reference porudžbina i preuzimanja koje traže poštanski broj ne prate se.

Skeniranja DPD UK nemaju vremensku zonu: Peek ih čita po britanskom vremenu, prikazuje ih u Vašoj vremenskoj zoni i navodi sopstvenu istoriju DPD-a. Na peektracker.com i u aplikacijama za iPhone i Android istorija se završava natpisom „Times are in your time zone:” i njenim nazivom. Statusi zadržavaju englesku formulaciju DPD-a, a otkazana dostava prikazuje se kao „Needs attention”. Peek može da Vas obavesti kada se status promeni.

DPD ne navodi mesto za svoja skeniranja, a Peek ne čita očekivani dan niti Predict termin DPD-a. Izostavlja Vaše podatke, reference i fotografije dostave. Peek prikazuje prodavnicu koja je naručila dostavu kao „From …”, onako kako je imenuje stranica DPD-a, osim kod paketa koji je pošiljalac predao u Pickup Shopu: nalog koji je naručio tu nalepnicu nije ga poslao (na povratnoj nalepnici to je prodavnica kojoj se paket vraća). DPD ponovo koristi brojeve posle nekoliko meseci, tako da stari broj može pokazati noviji paket.

Dok imate otvorenu pošiljku, ili na dan njene dostave uz uključena obaveštenja, Peek proverava do svakih 10 minuta, ili do svaka 2 minuta (svakih 5 kada provera otvara alat za praćenje DPD UK u pregledaču) od 6:00 po britanskom vremenu na dan kada DPD kaže da je paket na dostavi, dok odgovara sopstveni alat za praćenje DPD UK; inače na sat vremena. Preko servisa za praćenje proverava na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan kada je paket na dostavi, pod istim uslovom. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Njegova obaveštenja mogu obuhvatiti svako skeniranje, samo važne korake (dostava, preuzimanje, carina, neuspeli pokušaji i povrati) ili samo dan dostave. Ne može promeniti dostavu umesto Vas: koristite DPD stranicu za praćenje ili aplikaciju.

## Pitanja o praćenju DPD UK

### Koliko dugo DPD UK dostavlja?

Zavisi od usluge koju je prodavnica izabrala. DPD Next Day cilja na sledeći radni dan; Kanalska ostrva, ostrvo Man i ostrva Sili standardno traju dva dana.

### Kako da pratim svog DPD UK vozača uživo?

Na dan dostave Predict SMS ili mejl DPD-a šalje Vaš jednosatni termin, ime vozača, Vaše mesto u njegovom redu i mapu uživo koja procenu sužava na 15-minutni termin.

### Koliko dugo DPD čuva paket na Pickup mestu ili u depou?

DPD UK ne objavljuje fiksni rok čuvanja za Pickup mesta: stranica za praćenje prikazuje datum do kojeg morate preuzeti paket. Ako DPD ne može da dostavi paket, može ga vratiti pošiljaocu nakon najmanje 5 kalendarskih dana.

### Koji je broj telefona korisničke podrške DPD UK?

Pozovite 0121 275 0500 (ponedeljak do petak 8:00 do 18:30, subota 8:00 do 16:00, nedelja 9:00 do 15:00, osim državnih praznika), koristite čet 24/7 na DPD stranici za kontakt sa referentnim brojem i poštanskim brojem, ili pozovite iz DPD aplikacije da biste došli na početak reda.

### Da li je DPD deo Royal Maila?

Ne. DPD UK vodi DPDgroup UK Ltd i pripada Geopostu, koji je deo francuske grupe [La Poste](carrier:la-poste).

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – broj paketa, kartica obaveštenja, jednosatni termin, komšija, bezbedno mesto, Pickup mesta, lični dokumenti, propuštena dostava, gde je vozač ostavio karticu, promena adrese, kompanija (pročitano 8. novembra 2026.)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, radno vreme i očekivano čekanje, čet, čet u aplikaciji i pozivi iz aplikacije prvi u redu (pročitano 14. novembra 2026.)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – jednosatni termin, 15-minutni termin, ime vozača, opcije dostave, nadogradnje pre 10:30 ili 12:00, popodne, subota ili nedelja (pročitano 14. novembra 2026.)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – polja praćenja, rok za preuzimanje, kašnjenja, uvozne dažbine, formulacije statusa
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – nazivi pošiljalaca SMS-a, upozorenje o prevarama, 7726, obaveštenja putem WhatsAppa ili SMS-a, sajtovi koje linkovi koriste, report@phishing.gov.uk (pročitano 3. decembra 2026.)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – preusmeravanje tokom puta na Pickup mesto
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – opcije dostave u aplikaciji, paketomat
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – paketi DPD UK i DPD Local, poziv i čet u aplikaciji
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – klijent i primalac, komšija, procene, rokovi za reklamacije (pročitano 8. novembra 2026.)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – rokovi žalbi, radno vreme četa, poštanska adresa
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – povraćaj posle 5 kalendarskih dana (pročitano 8. novembra 2026.)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 i 12:00, rokovi dostave na ostrva
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – provera poštanskog broja za pogođena područja
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – naplata od kompanije za dostavu, čuvanje oko 3 nedelje (pročitano 8. novembra 2026.)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – deo La Poste Groupe
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek čita: brojevi koji počinju sa 1550 ili 1597, prepoznavanje, formulacije statusa i njihovi koraci, obaveštenja, naziv prodavnice (pročitano 8. novembra 2026.)
:::
