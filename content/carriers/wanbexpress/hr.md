---
title: WanbExpress praćenje: WNB…YQ brojevi, skenovi i dostava
description: Pratite WanbExpress (Wanb Express / WANB) paket iz Kine: brojevi WNB…YQ, značenje skenova, lokalni dostavljači (iMile, InPost, Poste Italiane) i carina.
slug: wanbexpress-pracenje-posiljke
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express ili WANB) kineski je prekogranični prijevoznik čija skeniranja prate pakete iz Kine, kroz let i carinu, prije nego što ih preda lokalnim prijevoznicima kao što su iMile (Njemačka), InPost (Ujedinjeno Kraljevstvo) ili Poste Italiane (Italija). Zalijepite svoj 17-znakovni tovarni list `WNB…YQ` u polje iznad ili provjerite na `tracking.wanbexpress.com` (zaštićeno reCAPTCHA-om) kako biste vidjeli skeniranja i broj za praćenje prijevoznika koji dostavlja.

## WanbExpress broj za praćenje: kako izgleda

Tovarni listovi WanbExpressa sastoje se od WNB, dva slova, deset znamenki i YQ, ukupno 17 znakova. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, dva slova, deset znamenki i YQ: tovarni list WanbExpressa. |
| `WNBKG482910573YQ` | Samo devet znamenki: nije format WanbExpressa. Provjerite nedostaje li znamenka. |
| `JSEKG4829105736YQ` | Također završava na YQ, ali počinje s JSE: broj [JS Expressa](carrier:js-express). |
| `JXCKG4829105736YQ` | JXC na početku: broj [Juxi Expressa](carrier:juxi-express). |

Nekoliko kineskih špeditera završava svoje tovarne listove na YQ, svaki sa svojim početnim slovima: upravo WNB označava WanbExpress. Razmaci, crtice i mala slova nisu važni kada lijepite broj u Peek.

**Gdje ga pronaći.** Trgovina navodi broj u e-mailu o slanju ili na stranici vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Poveznica za praćenje.** Poveznica na sustav praćenja WanbExpressa koja završava na `?trackingNumbers=` i brojem otvara upravo taj paket. Broj WNB je dio nakon znaka jednakosti: kopirajte ga odatle u Peek.

**Drugi broj.** Praćenje WanbExpressa može prikazati i broj koji za paket koristi prijevoznik koji dostavlja. Taj broj pripada drugom prijevozniku: potražite ga u njegovu praćenju ili ga zalijepite u Peek kao zaseban paket.

## Objašnjenje statusa praćenja WanbExpressa

Skeniranja WanbExpressa su na engleskom, svako s vremenom i ponekad mjestom. Ovdje su redoslijedom kojim ih navodi kôd Peeka:

| WanbExpress navodi | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Trgovina je rezervirala slanje i poslala podatke. WanbExpress još nema paket. | „Label created“ |
| `Parcel received at Shenzhen Sorting Centre.` | Sortirni centar u Shenzhenu u Kini ima paket: prvo skeniranje samog paketa. | „Received by carrier“ |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sortirano, a zatim na putu iz tog centra. | „In transit“ |
| `Customs declaration completed` | Carinska deklaracija za paket je dovršena. Tekst ne navodi carinu koje zemlje i još nije carinjenje: to je `Custom clearance completed`. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Napustio je tranzitni objekt. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Odlazi letom prema odredišnoj zemlji. | „In transit“ |
| `Parcel arrives at Airport, Parcel Arrival` | Sletio je u vašu zemlju ili blizu nje. Slijedi carina. | „In transit“ |
| `Custom clearance completed` | Uvozna carina ga je propustila. | „In transit“ |
| `Parcel received by in JFK01.` | WanbExpress ga bilježi kao zaprimanje za zadnju dionicu. Tekst izostavlja tko ga je zaprimio. | „In transit“ |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Obavijest partnera njegovim vlastitim riječima, proslijeđena bez koda WanbExpressa: paket mu još nije predan. | „Label created“, ili kasnija faza ako je skeniranje već pomaknulo paket |
| `In transit along Poste Italiane’s logistic network` | Na putu prema vama kroz logističku mrežu dostavnog prijevoznika, ovdje [Poste Italiane](carrier:poste-italiane). | „In transit“ |
| `Parcel is out for delivery.` | Na dostavnoj ruti. | „Out for delivery“ |
| `Consignee absent, Consignee could not be found.` | Na dostavnoj ruti partnera nitko nije zatečen. | „Delivery attempted“ |
| `Placed in Parcelshop/Parcel locker` | Nakon neuspjelog pokušaja partner je ostavio paket na preuzimnom mjestu ili u paketomatu da ga podignete. | „Ready for pickup“ |
| `Parcel has been delivered.(Front door)` | Dostavljeno. `(Front door)` navodi gdje je ostavljen. | „Delivered“ |

**Skeniranja prijevoznika koji dostavlja.** Nakon leta praćenje WanbExpressa prenosi vlastita skeniranja dostavnog prijevoznika njegovim riječima, uglavnom bez koda WanbExpressa. Na paketu za Njemačku povijest WanbExpressa pokazuje da dostavlja [iMile](carrier:imile), pri čemu svaki redak iMilea stoji iza naziva njegova centra ili stanice u 【zagradama】:

| iMile navodi | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Received.` | Centar iMilea u odredišnoj zemlji ima paket. | „In transit“ |
| `Arrived.` | U dostavnoj stanici, skladištu koje dostavlja na vaše područje. | „In transit“ |
| `Dispatch task assigned to DA.` | Vozač (DA, delivery associate) dodijeljen je ruti, što može biti satima prije polaska. | „In transit“ |
| `Shipment out for delivery.` | Na dostavnoj ruti. | „Out for delivery“ |
| `<Route not completed>` | Ruta je završila prije nego što je vozač stigao do paketa: ni na jednim vratima nije pokušano, pa je riječ o kašnjenju, a ne o pokušaju. Paket se vraća u dostavnu stanicu (DS). | „In transit“ |
| `Back To DS.` | Ponovno u dostavnoj stanici (DS). | „Delivery attempted“ odmah nakon rute (`Shipment out for delivery.`); nakon već prijavljenog pokušaja obavijest koja ništa ne mijenja; nakon `<Route not completed>` „In transit“ |
| `Scheduled to <2026-11-02> .` | Dan zakazan za sljedeću rutu nakon što se paket vratio u stanicu. | Zadržava status koji je imao |

Kretanja drugih partnera dolaze na isti način. Na paketima za Sjedinjene Države `Parcel received by Transit Facility.` predstavlja zaprimanje partnera za zadnju milju u tranzitnom objektu, `In Processing at Transit Facility.` sortiranje nakon zaprimanja, `In Transit to Next Facility.` premještanje prema objektu koji dostavlja, a `Parcel received by local Facility.` zaprimanje tog objekta prije dostavne rute. `It is currently in transit to the next facility` i `The package is being transferred to the next facility` kretanja su partnera između njegovih objekata nakon leta, a `Shipment arrived to sorting centre / Shipment in the sorting centre` zaprimanje u sortirnom centru partnera prije rute. Peek svih sedam prikazuje kao „In transit“. Na paketu za Ujedinjeno Kraljevstvo retci [InPosta](carrier:inpost) mogu stići i prije nego što je sortirni centar WanbExpressa skenirao paket: `Your parcel is on its way to InPost. Please check back for updates`, što Peek prikazuje kao „Label created“, a potom `We have your parcel. Please check back for updates`, „Received by carrier“. `We'll apply your My Account preferences to this parcel delivery` napomena je InPosta da vrijede postavke računa primatelja, a ne skeniranje: Peek je zadržava u povijesti, ali ne mijenja fazu. Isto tako ništa ne mijenja ni `Consignee Contacted` — poziv partnerova kurira zabilježen u istoj minuti kao i pokušaj dostave na kojem nikoga nije zatekao.

**Vremena.** Vrijeme svakog skeniranja dolazi sa svojim pomakom u odnosu na UTC. Peek ih tako čita i prikazuje sva u vremenskoj zoni vašeg uređaja, najnovije prvo. O zastojima i primopredajama kroz koje prolaze paketi iz Kine pogledajte [praćenje paketa iz Kine](guide:tracking-from-china).

## Tko dostavlja WanbExpress pakete

Skeniranja WanbExpressa prate paket iz Kine, kroz carinu i do lokalnog prijevoznika koji ga dostavlja. Praćenje WanbExpressa može navesti tog prijevoznika, dati njegov broj za paket i prikazati fotografiju dostave. Peek izostavlja fotografiju dostave. Kada može prepoznati čiji je broj dostavnog prijevoznika, prikazuje „Delivery with …“ i prati tog prijevoznika; inače pogledajte praćenje WanbExpressa ili pitajte prodavača.

**Što pokazuje kôd Peeka.** Na paketu za Njemačku povijest WanbExpressa pokazuje dostavu putem iMilea, a jedno skeniranje WanbExpressa imenuje mrežu Poste Italiane. Na paketu za Ujedinjeno Kraljevstvo pristižu retci InPosta.

**Pokušaji dostave i preuzimanje.** Tko god dostavlja, vrijede njegova vlastita pravila: koliko pokušaja čini, ostavlja li obavijest, gdje čeka nedostavljeni paket i koliko dugo. Peek nije pronašao pravila WanbExpressa ni za jedno od toga. Kada saznate prijevoznika i njegov broj, provjerite njegovo vlastito praćenje i pitajte ga kako dogovoriti ponovnu dostavu. Pogledajte [propuštena dostava](guide:missed-delivery).

## WanbExpress paket ne stiže ili je praćenje zapelo

**Broj nije pronađen.** Ako praćenje WanbExpressa ne poznaje broj, Peek prikazuje „Waiting for WanbExpress“ i nastavlja provjeravati. Ako WanbExpress broj ne poznaje ni dva dana kasnije, a ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Provjerite broj prema poruci prodavača znak po znak: WNB, dva slova, deset znamenki, YQ. Ako nakon nekoliko dana nema ničega, pitajte prodavača je li paket doista poslan.

**Zapelo na `Shipping Order Created.` ili `Parcel Data Received`.** Trgovina je rezervirala slanje, ali WanbExpress još nije skenirao paket. Pitajte trgovinu kada je predala paket.

**Zapelo nakon `Parcel arrives at Airport, Parcel Arrival`.** Paket najvjerojatnije čeka uvoznu carinu. Pri ulasku u EU (primjerice u Njemačku ili Italiju) roba kupljena putem interneta podliježe carini od 3 € po vrsti proizvoda za pakete vrijednosti do 150 € te, od 1. studenoga 2026., naknadi Unije za obradu od 2 € po vrsti proizvoda, bez obzira na vrijednost. Ako se od vas traži plaćanje uvoznih davanja, pogledajte [paketi zadržani na carini](guide:customs); ako ondje stoji dugo, javite prodavaču. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Ništa nakon `Custom clearance completed`.** Dostavni prijevoznik već ima paket ili će ga uskoro primiti, a njegovo vlastito praćenje može biti ispred WanbExpressa. Pronađite njegov naziv i broj u praćenju WanbExpressa ili pitajte prodavača koji prijevoznik dostavlja i pod kojim brojem.

**Pokušaj dostave.** Nakon retka poput `Back To DS.` odmah nakon rute dostavni prijevoznik odlučuje kada će ponovno pokušati i gdje paket čeka. Pitajte tog prijevoznika, ne WanbExpress.

**Dostavljeno, ali ništa nije stiglo.** Potražite fotografiju dostave u praćenju WanbExpressa, a zatim pitajte dostavnog prijevoznika i prodavača. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Paket je kod WanbExpressa naručio prodavač, pa je prodavač ili platforma taj od kojeg tražite povrat novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## WanbExpress kontakt i korisnička služba

Peek nije mogao provjeriti web-stranicu WanbExpressa, pa ova stranica ne navodi kontaktne podatke WanbExpressa. Paket je kod WanbExpressa naručio prodavač i njemu se obratite za svoju narudžbu, ili platformi ako prodavač ne odgovara. Za samu dostavu obratite se dostavnom prijevozniku.

## Praćenje WanbExpress paketa putem Peeka

[Peek](/) prepoznaje WanbExpress broj po obliku: WNB, dva slova, deset znamenki i YQ, koji ne koristi nijedan drugi prijevoznik u njegovu katalogu, i provjerava praćenje WanbExpressa samo tim brojem. Nisu potrebni račun, poštanski broj ni telefonski broj.

Praćenje WanbExpressa ne odgovara dok Googleova reCAPTCHA ne provjeri da pita čovjek, pa ga Peek otvara iz preglednika. Kada praćenje i dalje ne odgovara, Peek se obraća servisima za praćenje i prikazuje povijest koju oni imaju, njihovim riječima. Ta povijest može kasniti za vlastitom poviješću WanbExpressa.

Iz praćenja WanbExpressa Peek prikazuje status, svako skeniranje s njegovim mjestom te zemlju polazišta i odredišta iz zapisa WanbExpressa. Kada taj zapis označava paket kao u tranzitu, na dostavi ili dostavljen, Peek se ravna prema njemu čak i ako tekst zadnjeg skeniranja govori manje. Peek ne prikazuje očekivani datum dostave.

Peek izostavlja fotografije dostave i adresu primatelja koje praćenje WanbExpressa može prikazivati. Kada praćenje WanbExpressa navede broj dostavnog prijevoznika i Peek prepozna čiji je, Peek može prikazati „Delivery with …“ i pratiti paket u praćenju tog prijevoznika; inače za vlastita skeniranja tog prijevoznika dodajte i njegov broj u Peek. Peek prati više od 5.500 prijevoznika.

Dok imate paket otvoren, ili na dan dostave s uključenim obavijestima, i praćenje WanbExpressa odgovara, Peek provjerava do svakih 10 minuta, i do svake 2 minute od 6:00 po satu WanbExpressa na dan kada paket krene na dostavu (svakih 5 kada provjera otvara preglednik); inače svakog sata. Dok umjesto toga odgovaraju servisi za praćenje, provjerava svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta toga dana dok ga imate otvorenog ili su uključene obavijesti. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati o svakom skeniranju, samo o važnim koracima ili putem „Delivery only“. „Important steps“ (dostava, preuzimanje, carina, propušteni pokušaji i povrati) obuhvaća dostavnu rutu, propušteni pokušaj i dostavu, ali ne i carinske retke WanbExpressa koje Peek računa kao „In transit“. Peek ne može umjesto vas kontaktirati WanbExpress ni prodavača.

## Pitanja o praćenju WanbExpressa

### Što je WanbExpress (Wanb Express / WANB)?

Kineski prekogranični prijevoznik, nazivan i Wanb Express, WanBang Express ili WANB. U kodu Peeka njegova skeniranja počinju u sortirnom centru u Shenzhenu, obuhvaćaju let i carinu te se nastavljaju skeniranjima lokalnog prijevoznika u vašoj zemlji.

### Gdje mogu pratiti WanbExpress WNB…YQ paket?

Zalijepite cijeli 17-znakovni broj `WNB…YQ` (`WNB`, dva slova, deset znamenki, `YQ`) u polje iznad ili na tracking.wanbexpress.com, koji koristi Google reCAPTCHA i može prikazati i naziv te broj dostavnog prijevoznika.

### Što znači „Customs declaration completed“ kod WanbExpressa?

Da je carinska deklaracija za vaš paket dovršena — to još nije uvozno carinjenje, koje se pojavljuje kao `Custom clearance completed`. Peek oba retka prikazuje kao „In transit“.

### Tko dostavlja WanbExpress pakete u Njemačkoj, Ujedinjenom Kraljevstvu, Italiji ili SAD-u?

Lokalni prijevoznik kojeg praćenje WanbExpressa može navesti uz drugi broj za praćenje. Kôd Peeka pokazuje iMile u Njemačkoj, retke InPosta u Ujedinjenom Kraljevstvu, mrežu Poste Italiane u Italiji i lokalne tranzitne/dostavne centre u SAD-u; provjerite praćenje WanbExpressa ili pitajte prodavača.

### Koga kontaktirati za paket WanbExpressa koji je zapeo ili nestao?

Prvo kontaktirajte prodavača ili platformu jer je trgovina rezervirala pošiljku kod WanbExpressa; za probleme s dostavom na zadnjoj milji kontaktirajte lokalnog prijevoznika čim dobijete njegov broj za praćenje.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik WNB broja, praćenje, provjera reCAPTCHA i poveznica koja otvara jedan paket, tekstovi skeniranja i njihove faze, prenesena skeniranja iMilea na paketu za Njemačku i redak sljedeće rute, prenesena kretanja američkog partnera za zadnju milju i drugih partnera, preneseni retci InPosta na paketu za Ujedinjeno Kraljevstvo i napomena o postavkama računa koja ništa ne mijenja, skeniranje koje imenuje mrežu Poste Italiane, vremena s UTC pomacima, što praćenje prikazuje (dostavni prijevoznik, njegov broj, fotografije dostave, adresa primatelja), što Peek zadržava i izostavlja te servisi za praćenje kojima se obraća
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina od 3 € po vrsti proizvoda do 150 € od 1. srpnja 2026., naknada Unije za obradu od 2 € od 1. studenoga 2026.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po vrsti proizvoda kao i carina od 3 €, bez obzira na vrijednost
:::
