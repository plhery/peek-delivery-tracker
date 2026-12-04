---
title: JD Logistics praćenje: JD brojevi, statusi i kontakt
description: Pratite paket JD Logistics (京东物流): izgled JD i VG brojeva, značenje koraka JD-a, ko dostavlja u SAD i kako kontaktirati JD.
slug: jd-logistics-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) je logistička delatnost kompanije JD.com, i sama listirana na berzi u Hongkongu. U inostranstvu posluje pod brendovima JoyLogistics i JoyExpress: šalje zalihe prodavaca iz svojih skladišta u SAD, Ujedinjenom Kraljevstvu, Australiji i drugim zemljama i prevozi pakete iz Kine za onlajn prodavce. Pratite paket na [međunarodnom sistemu za praćenje JD-a](https://www.jingdonglogistics.com/Tracking), na engleskom jeziku, ili nalepite broj u gornje polje. Broj dolazi iz prodavnice koja je poslala vašu porudžbinu.

## Broj za praćenje JD Logistics: kako izgleda

Oblici koje Peek prepoznaje kao JD Logistics i jedan koji to nije, sa izmišljenim ciframa:

| Broj | Šta je |
| --- | --- |
| `JD4829105736491` | JD i 13 cifara: tovarni list JD Logisticsa. |
| `JDA482910573649` | JD, slovo i 12 cifara: takođe JD Logistics. |
| `JDAP48291057364` | JD, dva slova i 11 cifara: takođe JD Logistics. |
| `VG48291057364` | VG i 11 cifara: takođe JD Logistics, ali i brojevi La Postea mogu imati ovaj oblik, pa Peek ne imenuje JD odmah (ispod). |
| `JD482910573649182736` | JD i 18 cifara: nije JD Logistics. Ovaj oblik koristi [DHL Paket](carrier:dhl). |

Mala slova, razmaci i crtice nisu važni u Peeku. Međunarodni sistem praćenja JD-a prima do 100 brojeva odjednom, odvojenih razmacima: pritisnite Enter ili „Track”.

**Gde ga pronaći.** Daje ga prodavnica koja je rezervisala JD, u svom imejlu o slanju ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

**Paket unutar Kine.** Paket na putu unutar Kine, na primer ka skladištu špeditera, prati se na kineskom sajtu JD-a, [jdl.com](https://www.jdl.com/orderSearch). Ukucajte broj tovarnog lista ili paketa pod `运单查询` (pretraga tovarnog lista) i pritisnite `立即查询` (pretraži odmah). Prima više brojeva, odvojenih zarezima, razmacima ili prelomima redova.

## Objašnjenje statusa praćenja JD Logistics

Međunarodno praćenje JD-a daje svaki korak na engleskom, sa mestom gde se dogodio. Ovo su koraci koje je Peek video JD-ovim rečima, redosledom kojim ih sreće paket iz jednog od JD-ovih skladišta u inostranstvu:

| JD navodi | Status u Peeku | Šta znači za vas |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier” | Vaša porudžbina je pripremljena u JD skladištu u kom se već nalazila zaliha prodavca. |
| `Weighed at Warehouse.` | „Received by carrier” | Izmereno u istom skladištu pre polaska. |
| `Departed from Warehouse.` | „In transit” | Napustilo je skladište JD-a. |
| `Handed over to Carrier` | „In transit” | JD ga je predao prevozniku koji dostavlja u vašoj blizini. |
| `Shipping Label Created` | bez promene | Nalepnica tog prevoznika, prosleđena preko JD-a. Status paketa ostaje kakav je bio. |
| `Arrived at GOFO Regional Hub` | „In transit” | U SAD: GOFO Express, prevoznik za kog istorija JD-a pokazuje da tamo dostavlja, skenirao ga je u svom čvorištu. |

**Paket iz Kine** prolazi kroz druge korake ovim redosledom. Najpre `Shipment Picked up` (preuzeto iz prodavnice), zatim `Arrived at Warehouse`, `Weighed at Warehouse` i `Consolidation Completed` u JD skladištu u Kini, gde stoji dok ne krene: sve kao „Received by carrier”. Konsolidovano znači spakovano sa drugim paketima za let, a ne dostavljeno. Zatim, sve kao „In transit”: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (izvozno carinjenje završeno), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD-ov pravopis: carinska agencija je preuzela ocarinjeni paket, ne vi) i `Handover to local carrier`. U SAD pod JD kodovima slede koraci GOFO-a: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (utovareno u GOFO čvorištu) i `Arrived at GOFO Delivery Station` („In transit”), zatim `Out for Delivery` („Out for delivery”).

**Broj lokalnog prevoznika.** Na sistemu praćenja JD-a red `Departed from Warehouse.` na paketu iz Kine završava se sa „Tracking no” i brojem koji je paketu dao prevoznik koji dostavlja blizu vas (u SAD broj GOFO-a koji počinje sa GFUS). Peek izostavlja taj broj iz reda, ali njime proverava sistem praćenja tog prevoznika kada oblik broja jasno označava prevoznika, kao što GFUS i 14 cifara označavaju GOFO. Čim GOFO prikaže skeniranje bar jednako sveže kao najnovije od JD-a, Peek prati paket tamo, zadržava JD-ove korake u istoriji, a paket prikazuje „Delivery with GOFO Express”. Za broj koji Peek ne može da poveže sa prevoznikom proverite ga na sajtu lokalnog prevoznika.

Ostale korake JD-a Peek čita prema kodu koji JD dodeljuje svakome: porudžbina kreirana („Label created”); carinjenje započeto („At customs”); carinjenje završeno, istovar ili utovar u sortirnom centru, istovar na odredišnoj lokaciji i paket prosleđen u strani sortirni centar ili prispeo u njega („In transit”); kurir JD-a na putu ka vama („Out for delivery”); potpisano pri preuzimanju („Delivered”). Svaki red zadržava JD-ove reči. JD-ov red o dostavi navodi kurira i njegov broj telefona: Peek izostavlja oba.

**Redovi sa kineskog praćenja JD-a.** Za paket unutar Kine redovi su na kineskom. Među njima su `京东快件已取件` (preuzeto od pošiljaoca), `已到达【…】` (stiglo na lokaciju navedenu u zagradama: sortirni centar ili dostavnu stanicu pre kurirove rute), `正在派送中` (na dostavi) i `已送达` (dostavljeno).

## Dostava JD Logisticsa u SAD, Ujedinjenom Kraljevstvu, Kanadi i Australiji

**Paketi iz Kine.** Usluga JD Cross-Border Parcels, za onlajn prodavce koji šalju iz Kine, navodi SAD, Ujedinjeno Kraljevstvo, Australiju, Kanadu, Meksiko i Rusiju. Prodavci biraju standardnu, ekspresnu ili ekonomičnu dostavu. JD šalje pakete avionom, zatim ih predaje lokalnim partnerima za završnu dostavu, što prema JD-u u proseku traje 3 do 6 radnih dana. Ne imenuje te partnere. U SAD istorija JD-a pokazuje da dostavlja [GOFO Express](carrier:gofo), a koraci GOFO-a stižu u sopstvenom praćenju JD-a.

**Paketi iz JD skladišta blizu vas.** JD takođe vodi skladišta u inostranstvu: između ostalog u SAD (Nju Džerzi, Los Anđeles i Atlanta), u Engleskoj i u Sidneju. Prodavac koji tamo drži zalihe može da pošalje vašu porudžbinu iz vaše zemlje: tada istorija najpre prikazuje `Picking Completed.` i `Weighed at Warehouse.`. Paket iz Kine umesto toga počinje sa `Shipment Picked up`.

Stranice JD-a ne govore koliko pokušaja dostave pravi lokalni prevoznik niti gde čeka paket posle propuštene dostave: to zavisi od prevoznika u vašoj zemlji. Pogledajte [propuštena dostava](guide:missed-delivery).

**Carina.** Paket iz Kine prolazi kroz carinu u vašoj zemlji. Pravila JD-a za međunarodni ekspres iz Kine kažu da pri carinjenju mogu nastati carine i porezi, da ih plaća pošiljalac ili primalac i da poštarina ne uključuje te troškove. Pitajte prodavnicu da li ih je vaša cena uključivala. Više u [paketi zadržani na carini](guide:customs).

## Paket JD Logisticsa se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Ako JD-ov sistem praćenja ne nalazi ništa pod tim brojem, proverite ga sa prodavcem. Peek prikazuje „Waiting for JD Logistics” i nastavlja da proverava.

**Danima bez ažuriranja.** Kada paket u statusu „Label created”, „Received by carrier” ili „In transit” nema novo skeniranje 4 dana, Peek napominje da paketi često miruju tokom dugih letova, na carini ili preko vikenda (posle tri nedelje bez skeniranja umesto toga kaže da pitate prodavca) i dodaje link „Get help from JD Logistics” ka JD-ovoj stranici za kontakt (čim GOFO preuzme, „Get help from GOFO Express” i stranicu korisničke podrške GOFO-a). Pošiljka koja je i dalje na statusu „Label created” ne dobija nijednu od te dve napomene: Peek ispisuje „The sender hasn’t handed it to JD Logistics yet.”. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Kasni ili je izgubljen.** Prodavac je rezervisao JD, pa najpre pitajte prodavca. Za svoj međunarodni ekspres iz Kine pravila JD-a procenjeno vreme dostave na tovarnom listu nazivaju samo orijentacionim: JD ne vraća poštarinu i ne plaća odštetu kada kasni. Pogledajte [izgubljeni paketi](guide:lost-parcel).

**Vraćeno.** Pravila JD-a za međunarodni ekspres iz Kine ne nude uslugu povraćaja kada paket jednom napusti kontinentalnu Kinu. Da biste vratili porudžbinu, pitajte prodavnicu kako. Pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

**Dostavljeno, ali nije tamo.** Pitajte prodavnicu, proverite kod komšija i na recepciji zgrade i pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Korisnička podrška i kontakt JD Logisticsa

Međunarodna [stranica Contact Us JD-a](https://www.jingdonglogistics.com/contact) navodi korisničku podršku po zemljama sa radnim vremenom:

- **Sjedinjene Američke Države**: org.cs.us1@jd.com, ponedeljak do petka, 8:00 do 17:00.
- **Ujedinjeno Kraljevstvo**: org.cs.eu1@jd.com, ponedeljak do petka, 9:00 do 18:00, ista korisnička podrška kao za Nemačku, Holandiju i Francusku.
- **Australija**: +61 (02) 87239755 i org.cs.intl1@jd.com, ponedeljak do petka, 9:00 do 18:00.

JD ne navodi vremensku zonu za ove sate, zatvoren je državnim praznicima i ne navodi kontakt za Kanadu ni Irsku. U Kini je JD-ova linija 950616, zapisana kao 0086 950616 na engleskoj stranici International Express JD-a; [stranica Contact Us na jdl.com](https://www.jdl.com/en/contactUs) ima i dugme „Online Consultation”. Za samu porudžbinu pitajte prodavnicu: prodavac je rezervisao JD, ne vi.

## Pratite paket JD Logisticsa putem Peeka

[Peek](/) odmah prepoznaje JD Logistics iz oblika JD… u gornjoj tabeli. Broj VG odgovara i obliku La Postea: Peek ga proverava kod La Postea i drugih servisa za praćenje, a ako ga ne pronađu, dodirnite „Change” i izaberite JD Logistics. Link za praćenje na jingdonglogistics.com sa `waybillCodes=` svrstava paket pod JD Logistics bez obzira na to koji broj sadrži; iz linka na jdl.com Peek uzima broj samo kada ima jedan od oblika JD…. Ako vaš JD broj izgleda drugačije, svejedno ga nalepite: Peek prati više od 4.500 prevoznika. Zatim dodirnite „Change” i izaberite JD Logistics pod „All carriers” (pretraga Jingdong ili 京东物流 ga takođe nalazi), ili upotrebite „Change carrier” na paketu koji ste već dodali.

Peek čita međunarodno praćenje JD-a: status, svaki korak JD-ovim rečima sa gradom i državom (na engleskom, čak i kada JD napiše državu na kineskom) i vreme dostave. Vremena se čitaju po satu mesta koje je uradilo skeniranje i prikazuju u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android red ispod istorije imenuje tu zonu. Peek ne prikazuje očekivani datum dostave za pakete JD-a. Izostavlja podatke o primaocu i fotografije dostave koje praćenje JD-a može sadržati, ime i telefon kurira i broj lokalnog prevoznika na kraju reda o polasku.

Za JD brojeve paketa unutar Kine (JD i 13 cifara koje počinju sa 0; JDJ, JDK, JDV ili JDX i 12 cifara; JDVA, JDVB, JDVC ili JDAZ i 11), Peek otvara kinesko praćenje JD-a na jdl.com umesto međunarodnog. Za JDW i 12 cifara, ili JDAP i 11, čita samo međunarodno praćenje; za druge JD brojeve najpre međunarodno, pa kinesko kada prvo nema ništa. Peek prikazuje kineske redove na kineskom, bez imena kurira, broja telefona ili imena osobe koja je potpisala. Kinesko praćenje JD-a često traži proveru koju Peek ne može da prođe: Peek ga tada za taj broj ostavlja na miru 6 sati ili duže, do jednog dana, pa ako paket unutar Kine ne prikazuje ništa u Peeku, potražite ga na jdl.com. Prazan odgovor od JD-a ne dokazuje da je broj pogrešan: Peek nastavlja da proverava.

Dok imate paket otvoren ili na dan njegove dostave uz uključena obaveštenja, Peek proverava do svakih 10 minuta, i do svake 2 minute (svakih 5 kada mora da otvori kinesko praćenje JD-a) od 6.00 po lokalnom vremenu na dan kada JD skenira paket kao izdat na dostavu, dok sopstveni sistem praćenja JD-a odgovara; inače na svaki sat. Samo preko servisa za praćenje proverava na svaki sat, na svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan kada je paket na dostavi dok ga imate otvorenog ili su obaveštenja uključena. Kada drugi prevoznik preuzme dostavu, Peek prati tempo prevoznika koji dostavlja paket. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava na svaki sat, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava za „Every scan”, „Important steps” ili „Delivery only”. Ne može da kontaktira JD ni prodavnicu umesto vas.

## Pitanja o praćenju JD Logisticsa

### Da li je JD Logistics legitiman?

Da. JD.com je počeo da gradi svoju nacionalnu logističku mrežu 2007, osnovao JD Logistics kao poslovnu grupu 2017. i listirao ga na Hongkonškoj berzi u maju 2021. (berzanski kod 2618). Dana 30. juna 2026. imao je, kako navodi, više od 1.600 sopstvenih skladišta plus 2.000 kojima upravljaju treće strane, na 26 tržišta.

### Kako da pratim paket JD Logisticsa?

Na jingdonglogistics.com/Tracking ili na jdl.com za paket unutar Kine. Ili nalepite broj u gornje polje.

### Ko dostavlja pakete JD Logisticsa u SAD?

JD ne imenuje svoje lokalne partnere. U SAD istorija JD-a pokazuje da dostavlja GOFO Express: posle `Handed over to Carrier` ili `Handover to local carrier` dolaze koraci kao što su `Arrived at GOFO Regional Hub` i `Arrived at GOFO Delivery Station`, u sopstvenom praćenju JD-a. Kada red o polasku JD-a navodi GOFO-ov broj GFUS, Peek prati paket i na sistemu praćenja GOFO-a čim ga GOFO skenira.

### Zašto se moje praćenje JD Logisticsa ne ažurira?

JD još nema ništa pod tim brojem, paket je na letu ili na carini, ili lokalni prevoznik još nije poslao podatke. Posle 4 dana bez skeniranja pitajte prodavca ili korisničku podršku JD-a za svoju zemlju. Za paket unutar Kine proverite jdl.com.

### Kako da kontaktiram JD Logistics?

Preko stranice Contact Us na jingdonglogistics.com, koja navodi korisničku podršku i radno vreme za SAD, Ujedinjeno Kraljevstvo, Australiju i druge zemlje, ali ne za Kanadu ni Irsku. U Kini preko stranice Contact Us na jdl.com. O svojoj porudžbini najpre pitajte prodavnicu.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – englesko praćenje, do 100 brojeva odvojenih razmacima, Enter ili „Track”
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – logistička delatnost JD.com-a, HKEX 2618, JoyLogistics i JoyExpress, skladišta i tržišta 30. juna 2026.
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – imejl adrese korisničke podrške, broj za Australiju, radno vreme i neradni dani po zemljama, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – pokrivene zemlje, opcije slanja, letovi, partneri za završnu dostavu, 3 do 6 radnih dana
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – skladišta u SAD
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – skladište u Engleskoj
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – skladišta u Sidneju
- [JDL: 运单查询 (pretraga tovarnog lista)](https://www.jdl.com/orderSearch) – kinesko praćenje, broj tovarnog lista ili paketa, više brojeva
- [JDL: 服务细则 (pravila usluge)](https://www.jdl.com/serviceDetails) – međunarodni ekspres: carine i porezi, procena samo orijentaciona, nema povraćaja nakon odlaska u inostranstvo
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – ekspres iz Kine za primaoce u inostranstvu, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – linija 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007, 2017, listiranje u Hongkongu u maju 2021.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva i linkovi, tekstovi i kodovi koraka JD-a, GOFO u istoriji JD-a, šta Peek čita i izostavlja, kinesko praćenje JD-a i koji brojevi ga otvaraju, predaja GOFO-u
:::
