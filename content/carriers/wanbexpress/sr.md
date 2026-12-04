---
title: WanbExpress praćenje: WNB…YQ brojevi, skenovi i dostava
description: Pratite WanbExpress (Wanb Express / WANB) paket iz Kine: brojevi WNB…YQ, značenje skenova, lokalni dostavljači (iMile, InPost, Poste Italiane) i carina.
slug: wanbexpress-pracenje-posiljke
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express ili WANB) kineski je prekogranični prevoznik čija skeniranja prate pakete iz Kine, kroz let i carinu, pre nego što ih preda lokalnim prevoznicima kao što su iMile (Nemačka), InPost (Ujedinjeno Kraljevstvo) ili Poste Italiane (Italija). Nalepite svoj 17-znakovni tovarni list `WNB…YQ` u polje iznad ili proverite na `tracking.wanbexpress.com` (zaštićeno reCAPTCHA-om) kako biste videli skeniranja i broj za praćenje prevoznika koji dostavlja.

## WanbExpress broj za praćenje: kako izgleda

Tovarni listovi WanbExpressa sastoje se od WNB, dva slova, deset cifara i YQ, ukupno 17 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, dva slova, deset cifara i YQ: tovarni list WanbExpressa. |
| `WNBKG482910573YQ` | Samo devet cifara: nije format WanbExpressa. Proverite da li nedostaje cifra. |
| `JSEKG4829105736YQ` | Takođe se završava na YQ, ali počinje sa JSE: broj [JS Expressa](carrier:js-express). |
| `JXCKG4829105736YQ` | JXC na početku: broj [Juxi Expressa](carrier:juxi-express). |

Nekoliko kineskih špeditera završava svoje tovarne listove na YQ, svaki sa svojim početnim slovima: upravo WNB označava WanbExpress. Razmaci, crtice i mala slova nisu važni kada lepite broj u Peek.

**Gde ga pronaći.** Prodavnica navodi broj u imejlu o slanju ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Link za praćenje.** Link na traker WanbExpressa koji se završava na `?trackingNumbers=` i brojem otvara upravo taj paket. Broj WNB je deo posle znaka jednakosti: kopirajte ga odatle u Peek.

**Drugi broj.** Praćenje WanbExpressa može prikazati i broj koji za paket koristi prevoznik koji dostavlja. Taj broj pripada drugom prevozniku: potražite ga u njegovom praćenju ili ga nalepite u Peek kao zaseban paket.

## Objašnjenje statusa praćenja WanbExpressa

Skeniranja WanbExpressa su na engleskom, svako sa vremenom i ponekad mestom. Ovde su redosledom kojim ih navodi kod Peeka:

| WanbExpress navodi | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Prodavnica je rezervisala slanje i poslala podatke. WanbExpress još nema paket. | „Label created” |
| `Parcel received at Shenzhen Sorting Centre.` | Sortirni centar u Šendženu u Kini ima paket: prvo skeniranje samog paketa. | „Received by carrier” |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sortirano, a zatim na putu iz tog centra. | „In transit” |
| `Customs declaration completed` | Carinska deklaracija za paket je završena. Tekst ne navodi carinu koje zemlje i još nije carinjenje: to je `Custom clearance completed`. | „In transit” |
| `Parcel departure in Transit Facility, Parcel Departure` | Napustio je tranzitni objekat. | „In transit” |
| `Parcel is leaving Airport, Parcel Leaving Port` | Odlazi letom ka odredišnoj zemlji. | „In transit” |
| `Parcel arrives at Airport, Parcel Arrival` | Sleteo je u vašu zemlju ili blizu nje. Sledi carina. | „In transit” |
| `Custom clearance completed` | Uvozna carina ga je propustila. | „In transit” |
| `Parcel received by in JFK01.` | WanbExpress ga beleži kao prijem za poslednju deonicu. Tekst izostavlja ko ga je primio. | „In transit” |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Obaveštenje partnera njegovim sopstvenim rečima, prosleđeno bez koda WanbExpressa: paket mu još nije predat. | „Label created”, ili kasnija faza ako je skeniranje već pomerilo paket |
| `In transit along Poste Italiane’s logistic network` | Na putu ka vama kroz logističku mrežu dostavnog prevoznika, ovde [Poste Italiane](carrier:poste-italiane). | „In transit” |
| `Parcel is out for delivery.` | Na dostavnoj ruti. | „Out for delivery” |
| `Consignee absent, Consignee could not be found.` | Na dostavnoj ruti partnera niko nije zatečen. | „Delivery attempted” |
| `Placed in Parcelshop/Parcel locker` | Posle neuspelog pokušaja partner je ostavio paket na mestu za preuzimanje ili u paketomatu da ga podignete. | „Ready for pickup” |
| `Parcel has been delivered.(Front door)` | Dostavljeno. `(Front door)` navodi gde je ostavljen. | „Delivered” |

**Skeniranja prevoznika koji dostavlja.** Posle leta praćenje WanbExpressa prenosi sopstvena skeniranja dostavnog prevoznika njegovim rečima, uglavnom bez koda WanbExpressa. Na paketu za Nemačku istorija WanbExpressa pokazuje da dostavlja [iMile](carrier:imile), pri čemu svaki red iMilea stoji iza naziva njegovog centra ili stanice u 【zagradama】:

| iMile navodi | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Received.` | Centar iMilea u odredišnoj zemlji ima paket. | „In transit” |
| `Arrived.` | U dostavnoj stanici, skladištu koje dostavlja na vaše područje. | „In transit” |
| `Dispatch task assigned to DA.` | Vozač (DA, delivery associate) dodeljen je ruti, što može biti satima pre polaska. | „In transit” |
| `Shipment out for delivery.` | Na dostavnoj ruti. | „Out for delivery” |
| `<Route not completed>` | Ruta se završila pre nego što je vozač stigao do paketa: ni na jednim vratima nije pokušano, pa je reč o kašnjenju, a ne o pokušaju. Paket se vraća u dostavnu stanicu (DS). | „In transit” |
| `Back To DS.` | Ponovo u dostavnoj stanici (DS). | „Delivery attempted” odmah posle rute (`Shipment out for delivery.`); posle već prijavljenog pokušaja obaveštenje koje ništa ne menja; posle `<Route not completed>` „In transit” |
| `Scheduled to <2026-11-02> .` | Dan zakazan za sledeću rutu pošto se paket vratio u stanicu. | Zadržava status koji je imao |

Kretanja drugih partnera dolaze na isti način. Na paketima za Sjedinjene Države `Parcel received by Transit Facility.` predstavlja prijem partnera za poslednju milju u tranzitnom objektu, `In Processing at Transit Facility.` sortiranje posle prijema, `In Transit to Next Facility.` premeštanje ka objektu koji dostavlja, a `Parcel received by local Facility.` prijem tog objekta pre dostavne rute. `It is currently in transit to the next facility` i `The package is being transferred to the next facility` su kretanja partnera između njegovih objekata posle leta, a `Shipment arrived to sorting centre / Shipment in the sorting centre` je prijem u sortirnom centru partnera pre rute. Peek svih sedam prikazuje kao „In transit”. Na paketu za Ujedinjeno Kraljevstvo redovi [InPosta](carrier:inpost) mogu stići i pre nego što je sortirni centar WanbExpressa skenirao paket: `Your parcel is on its way to InPost. Please check back for updates`, što Peek prikazuje kao „Label created”, a potom `We have your parcel. Please check back for updates`, „Received by carrier”. `We'll apply your My Account preferences to this parcel delivery` napomena je InPosta da važe podešavanja naloga primaoca, a ne skeniranje: Peek je zadržava u istoriji, ali ne menja fazu. Isto tako ništa ne menja ni `Consignee Contacted` — poziv partnerovog kurira zabeležen u istom minutu kao i pokušaj dostave na kojem nikoga nije zatekao.

**Vremena.** Vreme svakog skeniranja dolazi sa svojim pomakom u odnosu na UTC. Peek ih tako čita i prikazuje sva u vremenskoj zoni vašeg uređaja, najnovije prvo. O zastojima i primopredajama kroz koje prolaze paketi iz Kine pogledajte [praćenje paketa iz Kine](guide:tracking-from-china).

## Ko dostavlja WanbExpress pakete

Skeniranja WanbExpressa prate paket iz Kine, kroz carinu i do lokalnog prevoznika koji ga dostavlja. Praćenje WanbExpressa može navesti tog prevoznika, dati njegov broj za paket i prikazati fotografiju dostave. Peek izostavlja fotografiju dostave. Kada može da prepozna čiji je broj dostavnog prevoznika, prikazuje „Delivery with …” i prati tog prevoznika; inače pogledajte praćenje WanbExpressa ili pitajte prodavca.

**Šta pokazuje kod Peeka.** Na paketu za Nemačku istorija WanbExpressa pokazuje dostavu putem iMilea, a jedno skeniranje WanbExpressa imenuje mrežu Poste Italiane. Na paketu za Ujedinjeno Kraljevstvo pristižu redovi InPosta.

**Pokušaji dostave i preuzimanje.** Ko god dostavlja, važe njegova sopstvena pravila: koliko pokušaja pravi, da li ostavlja obaveštenje, gde čeka nedostavljeni paket i koliko dugo. Peek nije pronašao pravila WanbExpressa ni za jedno od toga. Kada saznate prevoznika i njegov broj, proverite njegovo sopstveno praćenje i pitajte ga kako da dogovorite ponovnu dostavu. Pogledajte [propuštena dostava](guide:missed-delivery).

## WanbExpress paket ne stiže ili je praćenje zaglavljeno

**Broj nije pronađen.** Ako praćenje WanbExpressa ne poznaje broj, Peek prikazuje „Waiting for WanbExpress” i nastavlja da proverava. Ako WanbExpress broj ne poznaje ni dva dana kasnije, a ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” Proverite broj prema poruci prodavca znak po znak: WNB, dva slova, deset cifara, YQ. Ako posle nekoliko dana nema ničega, pitajte prodavca da li je paket zaista poslat.

**Zaglavljeno na `Shipping Order Created.` ili `Parcel Data Received`.** Prodavnica je rezervisala slanje, ali WanbExpress još nije skenirao paket. Pitajte prodavnicu kada je predala paket.

**Zaglavljeno posle `Parcel arrives at Airport, Parcel Arrival`.** Paket najverovatnije čeka uvoznu carinu. Pri ulasku u EU (na primer u Nemačku ili Italiju) roba kupljena putem interneta podleže carini od 3 € po vrsti proizvoda za pakete vrednosti do 150 € i, od 1. novembra 2026., naknadi Unije za obradu od 2 € po vrsti proizvoda, bez obzira na vrednost. Ako se od vas traži plaćanje uvoznih dažbina, pogledajte [paketi zadržani na carini](guide:customs); ako tamo stoji dugo, javite prodavcu. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Ništa posle `Custom clearance completed`.** Dostavni prevoznik već ima paket ili će ga uskoro primiti, a njegovo sopstveno praćenje može biti ispred WanbExpressa. Pronađite njegov naziv i broj u praćenju WanbExpressa ili pitajte prodavca koji prevoznik dostavlja i pod kojim brojem.

**Pokušaj dostave.** Posle reda poput `Back To DS.` odmah posle rute dostavni prevoznik odlučuje kada će ponovo pokušati i gde paket čeka. Pitajte tog prevoznika, ne WanbExpress.

**Dostavljeno, ali ništa nije stiglo.** Potražite fotografiju dostave u praćenju WanbExpressa, a zatim pitajte dostavnog prevoznika i prodavca. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Paket je kod WanbExpressa naručio prodavac, pa je prodavac ili platforma taj od kojeg tražite povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## WanbExpress kontakt i korisnička služba

Peek nije mogao da proveri veb-sajt WanbExpressa, pa ova stranica ne navodi kontakt podatke WanbExpressa. Paket je kod WanbExpressa naručio prodavac i njemu se obratite za svoju porudžbinu, ili platformi ako prodavac ne odgovara. Za samu dostavu obratite se dostavnom prevozniku.

## Praćenje WanbExpress paketa pomoću Peeka

[Peek](/) prepoznaje WanbExpress broj po obliku: WNB, dva slova, deset cifara i YQ, koji ne koristi nijedan drugi prevoznik u njegovom katalogu, i proverava praćenje WanbExpressa samo tim brojem. Nisu potrebni nalog, poštanski broj ni telefonski broj.

Praćenje WanbExpressa ne odgovara dok Googleova reCAPTCHA ne proveri da pita čovek, pa ga Peek otvara iz pregledača. Kada praćenje i dalje ne odgovara, Peek se obraća servisima za praćenje i prikazuje istoriju koju oni imaju, njihovim rečima. Ta istorija može kasniti za sopstvenom istorijom WanbExpressa.

Iz praćenja WanbExpressa Peek prikazuje status, svako skeniranje sa njegovim mestom i zemlju polazišta i odredišta iz zapisa WanbExpressa. Kada taj zapis označava paket kao u tranzitu, na dostavi ili dostavljen, Peek se upravlja prema njemu čak i ako tekst poslednjeg skeniranja govori manje. Peek ne prikazuje očekivani datum dostave.

Peek izostavlja fotografije dostave i adresu primaoca koje praćenje WanbExpressa može prikazivati. Kada praćenje WanbExpressa navede broj dostavnog prevoznika i Peek prepozna čiji je, Peek može prikazati „Delivery with …” i pratiti paket u praćenju tog prevoznika; inače za sopstvena skeniranja tog prevoznika dodajte i njegov broj u Peek. Peek prati više od 4.500 prevoznika.

Dok vam je paket otvoren, ili na dan dostave sa uključenim obaveštenjima, i praćenje WanbExpressa odgovara, Peek proverava do svakih 10 minuta, i do svaka 2 minuta od 6:00 po satu WanbExpressa na dan kada paket krene na dostavu (svakih 5 kada provera otvara pregledač); inače svakog sata. Dok umesto toga odgovaraju servisi za praćenje, proverava svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana dok ga držite otvorenog ili su uključena obaveštenja. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može vas obaveštavati o svakom skeniranju, samo o važnim koracima ili putem „Delivery only”. „Important steps” (dostava, preuzimanje, carina, propušteni pokušaji i povraćaji) obuhvata dostavnu rutu, propušteni pokušaj i dostavu, ali ne i carinske redove WanbExpressa koje Peek računa kao „In transit”. Peek ne može umesto vas kontaktirati WanbExpress ni prodavca.

## Pitanja o praćenju WanbExpressa

### Šta je WanbExpress (Wanb Express / WANB)?

Kineski prekogranični prevoznik, nazivan i Wanb Express, WanBang Express ili WANB. U kodu Peeka njegova skeniranja počinju u sortirnom centru u Šendženu, obuhvataju let i carinu i nastavljaju se skeniranjima lokalnog prevoznika u vašoj zemlji.

### Gde mogu da pratim WanbExpress WNB…YQ paket?

Nalepite ceo 17-znakovni broj `WNB…YQ` (`WNB`, dva slova, deset cifara, `YQ`) u polje iznad ili na tracking.wanbexpress.com, koji koristi Google reCAPTCHA i može prikazati i naziv i broj dostavnog prevoznika.

### Šta znači „Customs declaration completed” kod WanbExpressa?

Da je carinska deklaracija za vaš paket završena — to još nije uvozno carinjenje, koje se pojavljuje kao `Custom clearance completed`. Peek oba reda prikazuje kao „In transit”.

### Ko dostavlja WanbExpress pakete u Nemačkoj, Ujedinjenom Kraljevstvu, Italiji ili SAD?

Lokalni prevoznik kojeg praćenje WanbExpressa može navesti uz drugi broj za praćenje. Kod Peeka pokazuje iMile u Nemačkoj, redove InPosta u Ujedinjenom Kraljevstvu, mrežu Poste Italiane u Italiji i lokalne tranzitne/dostavne centre u SAD; proverite praćenje WanbExpressa ili pitajte prodavca.

### Koga kontaktirati za paket WanbExpressa koji je zaglavljen ili nestao?

Prvo kontaktirajte prodavca ili platformu jer je prodavnica rezervisala pošiljku kod WanbExpressa; za probleme sa dostavom na poslednjoj milji kontaktirajte lokalnog prevoznika čim dobijete njegov broj za praćenje.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik WNB broja, praćenje, provera reCAPTCHA i link koji otvara jedan paket, tekstovi skeniranja i njihove faze, preneta skeniranja iMilea na paketu za Nemačku i red sledeće rute, preneta kretanja američkog partnera za poslednju milju i drugih partnera, preneti redovi InPosta na paketu za Ujedinjeno Kraljevstvo i napomena o podešavanjima naloga koja ništa ne menja, skeniranje koje imenuje mrežu Poste Italiane, vremena sa UTC pomacima, šta praćenje prikazuje (dostavni prevoznik, njegov broj, fotografije dostave, adresa primaoca), šta Peek zadržava i izostavlja i servisi za praćenje kojima se obraća
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina od 3 € po vrsti proizvoda do 150 € od 1. jula 2026., naknada Unije za obradu od 2 € od 1. novembra 2026.
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po vrsti proizvoda kao i carina od 3 €, bez obzira na vrednost
:::
