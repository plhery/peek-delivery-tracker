---
title: JD Logistics praćenje: JD brojevi, statusi i kontakt
description: Pratite paket JD Logistics (京东物流): izgled JD i VG brojeva, značenje koraka JD-a, tko dostavlja u SAD-u i kako kontaktirati JD.
slug: jd-logistics-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-01
---

JD Logistics (京东物流, Jingdong Logistics) logistička je djelatnost tvrtke JD.com, i sama uvrštena na burzu u Hong Kongu. U inozemstvu posluje pod brendovima JoyLogistics i JoyExpress: otprema zalihe prodavatelja iz svojih skladišta u SAD-u, Ujedinjenom Kraljevstvu, Australiji i drugim zemljama te prevozi pakete iz Kine za internetske trgovce. Pratite paket na [međunarodnoj stranici za praćenje JD-a](https://www.jingdonglogistics.com/Tracking), na engleskom jeziku, ili zalijepite broj u gornje polje. Broj dolazi iz trgovine koja je poslala vašu narudžbu.

## Broj za praćenje JD Logistics: kako izgleda

Oblici koje Peek prepoznaje kao JD Logistics i jedan koji to nije, s izmišljenim znamenkama:

| Broj | Što je |
| --- | --- |
| `JD4829105736491` | JD i 13 znamenki: tovarni list JD Logisticsa. |
| `JDA482910573649` | JD, slovo i 12 znamenki: također JD Logistics. |
| `JDAP48291057364` | JD, dva slova i 11 znamenki: također JD Logistics. |
| `VG48291057364` | VG i 11 znamenki: također JD Logistics, ali i brojevi La Postea mogu imati ovaj oblik, pa Peek ne navodi JD odmah (u nastavku). |
| `JD482910573649182736` | JD i 18 znamenki: nije JD Logistics. Ovaj oblik koristi [DHL Paket](carrier:dhl). |

Mala slova, razmaci i crtice u Peeku nisu važni. Međunarodni sustav praćenja JD-a prima do 100 brojeva odjednom, odvojenih razmacima: pritisnite Enter ili „Track“.

**Gdje ga pronaći.** Daje ga trgovina koja je rezervirala JD, u svojoj e-poruci o otpremi ili na stranici vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number).

**Paket unutar Kine.** Paket na putu unutar Kine, primjerice prema skladištu špeditera, prati se na kineskoj stranici JD-a, [jdl.com](https://www.jdl.com/orderSearch). Upišite broj tovarnog lista ili paketa pod `运单查询` (pretraga tovarnog lista) i pritisnite `立即查询` (pretraži sada). Prima više brojeva, odvojenih zarezima, razmacima ili prijelomima redaka.

## Objašnjenje statusa praćenja JD Logistics

Međunarodno praćenje JD-a prikazuje svaki korak na engleskom, uz mjesto gdje se dogodio. Ovo su koraci koje je Peek vidio JD-ovim riječima, redoslijedom kojim ih susreće paket iz jednog od JD-ovih skladišta u inozemstvu:

| JD navodi | Status u Peeku | Što znači za vas |
| --- | --- | --- |
| `Picking Completed.` | „Received by carrier“ | Vaša je narudžba prikupljena u JD-ovom skladištu u kojem se već nalazila zaliha prodavatelja. |
| `Weighed at Warehouse.` | „Received by carrier“ | Izvagano u istom skladištu prije odlaska. |
| `Departed from Warehouse.` | „In transit“ | Napustilo je skladište JD-a. |
| `Handed over to Carrier` | „In transit“ | JD ga je predao prijevozniku koji dostavlja u vašoj blizini. |
| `Shipping Label Created` | bez promjene | Oznaka tog prijevoznika, proslijeđena preko JD-a. Status paketa ostaje kakav je bio. |
| `Arrived at GOFO Regional Hub` | „In transit“ | U SAD-u: GOFO Express, prijevoznik za kojeg povijest JD-a pokazuje da tamo dostavlja, skenirao ga je u svom čvorištu. |

**Paket iz Kine** prolazi kroz druge korake ovim redoslijedom. Najprije `Shipment Picked up` (preuzeto iz trgovine), zatim `Arrived at Warehouse`, `Weighed at Warehouse` i `Consolidation Completed` u JD-ovom skladištu u Kini, gdje stoji do polaska: sve kao „Received by carrier“. Konsolidirano znači zapakirano s drugim paketima za let, a ne dostavljeno. Zatim, sve kao „In transit“: `Departed from Warehouse.`, `Arrive at airport`, `Customs released from origin port` (izvozno carinjenje dovršeno), `Departure from origin port`, `Arrive at destination port`, `Cleanrance agency picked` (JD-ov pravopis: carinska je agencija preuzela ocarinjeni paket, ne vi) i `Handover to local carrier`. U SAD-u pod JD-ovim kodovima slijede koraci GOFO-a: `Arrived at GOFO Regional Hub`, `In Transit to Next Facility`, `Loaded on Vehicle` (utovareno u GOFO čvorištu) i `Arrived at GOFO Delivery Station` („In transit“), zatim `Out for Delivery` („Out for delivery“).

**Broj lokalnog prijevoznika.** Na sustavu praćenja JD-a redak `Departed from Warehouse.` na paketu iz Kine završava s „Tracking no“ i brojem koji je paketu dodijelio prijevoznik koji dostavlja kod vas (u SAD-u broj GOFO-a koji počinje s GFUS). Peek izostavlja taj broj iz retka, ali njime provjerava sustav praćenja tog prijevoznika kada oblik broja jasno označava prijevoznika, kao što GFUS i 14 znamenki označavaju GOFO. Čim GOFO prikaže skeniranje barem jednako svježe kao najnovije od JD-a, Peek prati paket tamo, zadržava JD-ove korake u povijesti, a paket prikazuje „Delivery with GOFO Express“. Za broj koji Peek ne može povezati s prijevoznikom provjerite ga na stranici lokalnog prijevoznika.

Ostale JD-ove korake Peek čita prema kodu koji JD dodjeljuje svakome: kreirana narudžba („Label created“); pokrenuto carinjenje („At customs“); carinjenje završeno, istovar ili utovar u sortirnom centru, istovar na odredišnoj lokaciji i paket proslijeđen u inozemni sortirni centar ili prispio u njega („In transit“); JD-ov kurir na putu prema vama („Out for delivery“); potpisano pri preuzimanju („Delivered“). Svaki redak zadržava JD-ove vlastite riječi. JD-ov redak o dostavi navodi ime kurira i njegov broj telefona: Peek izostavlja oboje.

**Retci s kineskog praćenja JD-a.** Za paket unutar Kine retci su na kineskom. Među njima su `京东快件已取件` (preuzeto od pošiljatelja), `已到达【…】` (stiglo na lokaciju navedenu u zagradama: sortirni centar ili dostavnu stanicu prije kurirove rute), `正在派送中` (na dostavi) i `已送达` (dostavljeno).

## Dostava JD Logisticsa u SAD-u, Ujedinjenom Kraljevstvu, Kanadi i Australiji

**Paketi iz Kine.** Usluga JD Cross-Border Parcels, za internetske prodavatelje koji šalju iz Kine, navodi SAD, Ujedinjeno Kraljevstvo, Australiju, Kanadu, Meksiko i Rusiju. Prodavatelji biraju standardnu, ekspresnu ili ekonomičnu dostavu. JD šalje pakete zrakoplovom, zatim ih predaje lokalnim partnerima za završnu dostavu, što prema JD-u u prosjeku traje 3 do 6 radnih dana. Ne navodi imena tih partnera. U SAD-u povijest JD-a pokazuje da dostavlja [GOFO Express](carrier:gofo), a koraci GOFO-a dolaze u vlastitom praćenju JD-a.

**Paketi iz JD-ovog skladišta u vašoj blizini.** JD upravlja skladištima i u inozemstvu: među ostalim u SAD-u (New Jersey, Los Angeles i Atlanta), u Engleskoj i u Sydneyju. Prodavatelj koji tamo drži zalihe može poslati vašu narudžbu unutar vaše zemlje: tada povijest najprije prikazuje `Picking Completed.` i `Weighed at Warehouse.`. Paket iz Kine umjesto toga počinje s `Shipment Picked up`.

JD-ove stranice ne govore koliko pokušaja dostave radi lokalni prijevoznik ni gdje čeka paket nakon propuštene dostave: to ovisi o prijevozniku u vašoj zemlji. Pogledajte [propuštena dostava](guide:missed-delivery).

**Carina.** Paket iz Kine prolazi kroz carinu u vašoj zemlji. Pravila JD-a za međunarodni ekspres iz Kine navode da pri carinjenju mogu nastati carine i porezi, da ih plaća pošiljatelj ili primatelj te da poštarina ne uključuje te troškove. Pitajte trgovinu je li vaša cijena to uključivala. Više u [paketi zadržani na carini](guide:customs).

## Paket JD Logisticsa se ne ažurira, izgubljen je ili vraćen

**Još ništa.** Ako JD-ov sustav praćenja ništa ne pronalazi pod tim brojem, provjerite ga s prodavateljem. Peek prikazuje „Waiting for JD Logistics“ i nastavlja provjeravati.

**Danima bez ažuriranja.** Kada paket u statusu „Label created“, „Received by carrier“ ili „In transit“ nema novo skeniranje 4 dana, Peek napominje da paketi često miruju tijekom dugih letova, na carini ili preko vikenda (nakon tri tjedna bez skeniranja umjesto toga savjetuje da pitate prodavatelja) i dodaje poveznicu „Get help from JD Logistics“ prema JD-ovoj stranici za kontakt (čim GOFO preuzme, „Get help from GOFO Express“ i stranicu korisničke podrške GOFO-a). Pošiljka koja je i dalje na statusu „Label created“ ne dobiva nijednu od tih dviju napomena: Peek ispisuje „The sender hasn’t handed it to JD Logistics yet.“. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Kasni ili je izgubljen.** Prodavatelj je rezervirao JD, pa najprije pitajte prodavatelja. Za svoj međunarodni ekspres iz Kine pravila JD-a procijenjeno vrijeme dostave na tovarnom listu nazivaju samo orijentacijskim: JD ne vraća poštarinu i ne plaća odštetu u slučaju kašnjenja. Pogledajte [izgubljeni paketi](guide:lost-parcel).

**Vraćeno.** Pravila JD-a za međunarodni ekspres iz Kine ne nude uslugu povrata nakon što paket napusti kopnenu Kinu. Za povrat narudžbe pitajte trgovinu kako postupiti. Pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

**Dostavljeno, ali nije tamo.** Pitajte trgovinu, provjerite kod susjeda i na recepciji zgrade te pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Korisnička služba i kontakt JD Logisticsa

Međunarodna [stranica Contact Us JD-a](https://www.jingdonglogistics.com/contact) navodi korisničku službu po državama s radnim vremenom:

- **Sjedinjene Američke Države**: org.cs.us1@jd.com, ponedjeljak do petka, 8:00 do 17:00.
- **Ujedinjeno Kraljevstvo**: org.cs.eu1@jd.com, ponedjeljak do petka, 9:00 do 18:00, ista korisnička služba kao za Njemačku, Nizozemsku i Francusku.
- **Australija**: +61 (02) 87239755 i org.cs.intl1@jd.com, ponedjeljak do petka, 9:00 do 18:00.

JD ne navodi vremensku zonu za te sate, zatvoren je državnim praznicima i ne navodi kontakt za Kanadu ni Irsku. U Kini je JD-ova linija 950616, zapisana kao 0086 950616 na engleskoj stranici International Express JD-a; [stranica Contact Us na jdl.com](https://www.jdl.com/en/contactUs) ima i gumb „Online Consultation“. Za samu narudžbu pitajte trgovinu: prodavatelj je rezervirao JD, ne vi.

## Pratite paket JD Logisticsa putem Peeka

[Peek](/) odmah prepoznaje JD Logistics iz oblika JD… u gornjoj tablici. Broj VG odgovara i obliku La Postea: Peek ga provjerava kod La Postea i drugih servisa za praćenje, a ako ga ne pronađu, dodirnite „Change“ i odaberite JD Logistics. Poveznica za praćenje na jingdonglogistics.com s `waybillCodes=` svrstava paket pod JD Logistics bez obzira na to koji broj sadrži; iz poveznice na jdl.com Peek preuzima broj samo kada ima jedan od oblika JD…. Ako vaš broj JD-a izgleda drukčije, svejedno ga zalijepite: Peek prati više od 4.500 prijevoznika. Zatim dodirnite „Change“ i odaberite JD Logistics pod „All carriers“ (pretraga za Jingdong ili 京东物流 također ga pronalazi), ili upotrijebite „Change carrier“ na paketu koji ste već dodali.

Peek čita međunarodno praćenje JD-a: status, svaki korak JD-ovim riječima uz njegov grad i državu (na engleskom, čak i kada JD napiše državu na kineskom) te vrijeme dostave. Vremena se čitaju po satu mjesta koje je obavilo skeniranje i prikazuju u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android redak ispod povijesti imenuje tu zonu. Peek ne prikazuje očekivani datum dostave za pakete JD-a. Izostavlja podatke o primatelju i fotografije dostave koje praćenje JD-a može sadržavati, ime i broj telefona kurira te broj lokalnog prijevoznika na kraju retka o polasku.

Za brojeve JD-a za pakete unutar Kine (JD i 13 znamenki koje počinju s 0; JDJ, JDK, JDV ili JDX i 12 znamenki; JDVA, JDVB, JDVC ili JDAZ i 11), Peek otvara kinesko praćenje JD-a na jdl.com umjesto međunarodnog. Za JDW i 12 znamenki, ili JDAP i 11, čita samo međunarodno praćenje; za ostale brojeve JD-a najprije međunarodno, a zatim kinesko kada prvo nema ništa. Peek prikazuje kineske retke na kineskom, bez imena kurira, broja telefona ili imena osobe koja je potpisala. Kinesko praćenje JD-a često traži provjeru koju Peek ne može proći: Peek ga tada za taj broj ostavlja na miru 6 sati ili dulje, do jednog dana, pa ako paket unutar Kine ne prikazuje ništa u Peeku, potražite ga na jdl.com. Prazan odgovor od JD-a ne dokazuje da je broj pogrešan: Peek nastavlja provjeravati.

Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, i do svake 2 minute (svakih 5 kada mora otvoriti kinesko praćenje JD-a) od 6:00 po lokalnom vremenu na dan kada JD skenira paket kao izdan na dostavu, dok vlastiti sustav praćenja JD-a odgovara; inače svaki sat. Samo putem servisa za praćenje provjerava svaki sat, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan kada je paket na dostavi dok ga imate otvorenog ili su obavijesti uključene. Kada drugi prijevoznik preuzme dostavu, Peek slijedi ritam prijevoznika koji dostavlja paket. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati za „Every scan“, „Important steps“ ili „Delivery only“. Ne može kontaktirati JD ni trgovinu umjesto vas.

## Pitanja o praćenju JD Logisticsa

### Je li JD Logistics legitiman?

Da. JD.com je počeo graditi svoju nacionalnu logističku mrežu 2007., osnovao JD Logistics kao poslovnu grupu 2017. i uvrstio ga na Hongkonšku burzu u svibnju 2021. (burzovni kod 2618). Dana 30. lipnja 2026. imao je, kako navodi, više od 1.600 vlastitih skladišta plus 2.000 kojima upravljaju treće strane, na 26 tržišta.

### Kako pratiti paket JD Logisticsa?

Na jingdonglogistics.com/Tracking ili na jdl.com za paket unutar Kine. Ili zalijepite broj u gornje polje.

### Tko dostavlja pakete JD Logisticsa u SAD-u?

JD ne imenuje svoje lokalne partnere. U SAD-u povijest JD-a pokazuje da dostavlja GOFO Express: nakon `Handed over to Carrier` ili `Handover to local carrier` dolaze koraci poput `Arrived at GOFO Regional Hub` i `Arrived at GOFO Delivery Station`, u vlastitom praćenju JD-a. Kada redak o polasku JD-a navodi GOFO-ov broj GFUS, Peek prati paket i na sustavu praćenja GOFO-a čim ga GOFO skenira.

### Zašto se moje praćenje JD Logisticsa ne ažurira?

JD još nema ništa pod tim brojem, paket je na letu ili na carini, ili lokalni prijevoznik još nije dostavio podatke. Nakon 4 dana bez skeniranja pitajte prodavatelja ili korisničku službu JD-a za svoju zemlju. Za paket unutar Kine provjerite jdl.com.

### Kako kontaktirati JD Logistics?

Putem stranice Contact Us na jingdonglogistics.com, koja navodi korisničku službu i radno vrijeme za SAD, Ujedinjeno Kraljevstvo, Australiju i druge zemlje, ali ne za Kanadu ni Irsku. U Kini putem stranice Contact Us na jdl.com. O svojoj narudžbi najprije pitajte trgovinu.

:::sources
- [JD Logistics: Track your shipment](https://www.jingdonglogistics.com/Tracking) – englesko praćenje, do 100 brojeva odvojenih razmacima, Enter ili „Track“
- [JD Logistics: About JINGDONG Logistics](https://www.jingdonglogistics.com/about) – logistička djelatnost JD.com-a, HKEX 2618, JoyLogistics i JoyExpress, skladišta i tržišta 30. lipnja 2026.
- [JD Logistics: Contact Us](https://www.jingdonglogistics.com/contact) – e-adrese korisničke službe, broj za Australiju, radno vrijeme i neradni dani po državama, 950616
- [JD Logistics: Cross-Border Parcels](https://www.jingdonglogistics.com/ser/CrossExport) – pokrivene zemlje, opcije dostave, letovi, partneri za završnu dostavu, 3 do 6 radnih dana
- [JD Logistics: JINGDONG Logistics (USA)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUS) – skladišta u SAD-u
- [JD Logistics: JINGDONG Logistics (United Kingdom)](https://www.jingdonglogistics.com/ser/GlobalWarehouseUK) – skladište u Engleskoj
- [JD Logistics: JINGDONG Logistics (Australia)](https://www.jingdonglogistics.com/ser/GlobalWarehouseAS) – skladišta u Sydneyju
- [JDL: 运单查询 (pretraga tovarnog lista)](https://www.jdl.com/orderSearch) – kinesko praćenje, broj tovarnog lista ili paketa, više brojeva
- [JDL: 服务细则 (pravila usluge)](https://www.jdl.com/serviceDetails) – međunarodni ekspres: carine i porezi, procjena samo orijentacijska, nema povrata nakon odlaska u inozemstvo
- [JDL: International Express](https://www.jdl.com/en/crossBorder/internationalC2C) – ekspres iz Kine za primatelje u inozemstvu, 0086 950616
- [JDL: Contact Us](https://www.jdl.com/en/contactUs) – linija 950616, Online Consultation
- [JDL: Company Profile](https://www.jdl.com/en/profile) – 2007., 2017., uvrštenje u Hong Kongu u svibnju 2021.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblici brojeva i poveznice, tekstovi i kodovi koraka JD-a, GOFO u povijesti JD-a, što Peek čita i izostavlja, kinesko praćenje JD-a i koji ga brojevi otvaraju, predaja GOFO-u
:::
