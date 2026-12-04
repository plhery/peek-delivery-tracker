---
title: Yanwen praćenje pošiljke: UL…YP format i ko isporučuje
description: Prati Yanwen paket (UL…YP, UK…YP, BYS ili YW): šta znači svaki status, koji lokalni dostavljač isporučuje, rokovi isporuke i Yanwen kontakti.
slug: yanwen-pracenje-posiljke
published: 2026-10-11
updated: 2026-11-27
---

Broj za praćenje sa dva slova (često `UL` ili `UK`), 9 cifara i `YP` na kraju — ili `BYS` plus 9 cifara — pripada kompaniji Yanwen, kineskoj logističkoj firmi osnovanoj u Pekingu 1998. godine koja šalje onlajn porudžbine u inostranstvo i predaje ih lokalnom dostavljaču za poslednju milju. Prati svoj paket na Yanwen sajtu, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), ili u polju iznad; broj dolazi od prodavnice ili platforme u detaljima isporuke tvoje porudžbine.

## Yanwen broj za praćenje: kako izgleda

Yanwen ne objavljuje primer broja niti stranicu pomoći za primaoce. Oblici koje nose Yanwen paketi, sa izmišljenim ciframa:

| Broj | Kome pripada |
| --- | --- |
| `BYS123456789` | BYS i 9 cifara: Yanwen. |
| `UL000000005YP` | Dva slova, 9 cifara, zatim YP: Yanwen. UL i UK su česti počeci. |
| `YWABC123456789012` | YW, tri slova i 12 cifara: broj poslednje milje paketa isporučenog u SAD. |
| `RR000000005CN` | Isti oblik poštanskog tipa koji se završava na CN: [China Post](carrier:china-post), ne Yanwen. |
| `YT1234567890123456` | Ne Yanwen, već [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Ne Yanwen, već [Cainiao](carrier:cainiao), logistička referenca AliExpressa. |

Yanwen broj poštanskog tipa uvek se završava na YP; svaki drugi završetak pripada drugoj pošti. Yanwen stranica sa rezultatima prikazuje dva broja: „Tracking Number”, koji je Yanwenov, i „Last Mile Tracking”, koji pripada dostavljaču koji isporučuje u tvojoj zemlji. Ako ti je prodavnica dala taj lokalni broj, Yanwen sajt odgovara i na njega. Ako ne možeš da nađeš nijedan broj, traži ga od prodavnice.

Yanwen sajt prima do 100 brojeva odjednom, ali samouslužno praćenje obuhvata samo tovarne listove iz protekle godine. Ne prati proizvode China Posta.

## Objašnjenje Yanwen statusa praćenja

Yanwen sajt za praćenje dostupan je samo na engleskom i kineskom, a Yanwenovi sopstveni redovi skeniranja su na engleskom u obe verzije. Redovi koje ljudi vide, redosledom kojim paket prolazi kroz njih:

| Yanwen piše | Šta to znači za tebe |
| --- | --- |
| `Order processed by shipper` | Prodavac je najavio pošiljku. Yanwen još nema paket. |
| `Yanwen Pickup Scan` | Yanwen ima paket u Kini. |
| `Yanwen facility - Outbound` | Napustio je Yanwen sortirni centar. |
| `Tendered for Delivery` | Predat za put u inostranstvo, nekoliko minuta nakon odlaska iz Yanwen sortirnog centra i pre izvozne carine. Uprkos rečima, to nije ruta isporuke. |
| `International shipment release - Export` | Izvozna carina u Kini je završena. |
| `Port of departure - Departure` | Predat avio-kompaniji i poslat avionom. |
| `Port of destination - Arrival` | Stigao je u tvoju zemlju ili blizu nje. |
| `International shipment release - Import` | Uvozna carina ga je pustila. |
| `Batch delivery to carrier` | Predat lokalnom dostavljaču. Slede njegova skeniranja. |
| `Parcel is out for delivery.` | Na putu je ka tebi (Yanwen sopstvena usluga u SAD). |
| `<User not at home>` | Pokušaj isporuke nije uspeo, kako je prosledio lokalni dostavljač. |
| `Delivered.` | Isporučeno, rečima jednog lokalnog dostavljača. |

`Order Submited.` i `Waybill Generated` znače isto što i prvi red: postoji samo nalepnica i paket možda još nije napustio prodavca. `Shipping Order Created.` je obaveštenje partnera o porudžbini: Peek zadržava fazu koju je paket već imao. `Pick up by local carrier at destination port` znači isto što i `Batch delivery to carrier`. Posle toga redovi pripadaju samom lokalnom dostavljaču, ponekad sa prefiksom zemlje ili nazivom depoa u zagradama: na primer USPS-ovi `Out for Delivery` ili `Delivered, In/At Mailbox`. Redovi jednog lokalnog dostavljača dolaze velikim slovima, bez njegovog naziva: `ARRIVE TRANSITHUB` (njegovo tranzitno čvorište), `TASK ASSIGNED` (njegov zadatak isporuke) i `ORDER SORTED` (njegovo sortiranje), svi „In transit” u Peeku. U Italiji je `First parcel scan along Poste Italiane’s logistic network` prvo skeniranje Poste Italiane posle Yanwen predaje, a ne novo preuzimanje („In transit”). USPS-ov `Shipping Label Created, USPS Awaiting Item` može da se pojavi dok je paket još u Kini: to je samo USPS zapis nalepnice, pa Peek zadržava fazu koju je paket već imao i ne prikazuje mesto za njega. DHL-ov `The recipient has selected a Packstation as the new delivery address.` takođe može da stigne dok je paket još u Kini: beleži samo da si izabrao DHL Packstation za isporuku, i Peek ga tretira isto.

Neki paketi se posle `Yanwen facility - Outbound` predaju China Postu. Yanwen tada prosleđuje skeniranja China Posta na kineskom, objašnjena na stranici [China Post](carrier:china-post); `中国邮政已收取邮件` je ta predaja. `【…】退回，备注:安检退回` znači da je sortirni centar vratio paket na bezbednosnoj proveri i rešava ga pre daljeg slanja: to nije povrat prodavcu. Peek ga prikazuje kao „Needs attention”.

Iznad skeniranja Yanwen svaki paket svrstava u kategoriju. `Info_Received` je faza nalepnice. `In_Transportation` pokriva sve od leta do carine i lokalnog dela puta. `End_of_Tracking` znači da je Yanwen prestao da prati paket: ne govori ništa o tome gde je paket i nije ni isporuka ni gubitak. `Not_Found`, uz red `No information was found`, znači da Yanwen nema ništa pod tim brojem. Red isporučenog paketa prikazuje koliko je dana putovao, kao „Delivered（7d）”.

## Yanwen isporuka, preuzimanje i neuspela isporuka

Yanwen u Evropi ne isporučuje sam: navodi da radi „sa lokalnim dostavljačima za obavljanje isporuke paketa u poslednjoj milji”. Kada navede tog dostavljača, stranica sa rezultatima prikazuje polje za beleške sa „Distributor”, „Distributor Website” i „Contact Number”. Za neke pakete to polje je prazno.

Ko isporučuje zavisi od zemlje i izbora usluge prodavnice. Yanwen lista proizvoda, na primer, navodi linije za Ujedinjeno Kraljevstvo preko [Royal Mail](carrier:royal-mail), Yodel, Hermes i [Evri](carrier:evri). U SAD pakete praćene na Yanwen sajtu isporučivali su [USPS](carrier:usps), [UniUni](carrier:uniuni) ili YanwenExpress, američka firma za poslednju milju čiji sajt ne navodi da li je povezana sa Yanwenom (vidi [YWE](carrier:ywe)), a u Kanadi Emile ili UniUni. U Australiji Yanwen svoje pakete u serijama predaje kuriru [J&T Express Australia](carrier:j-and-t-au) u luci dolaska; skeniranja J&T se zatim pojavljuju u Yanwen istoriji, a Peek prikazuje J&T preuzimanje kao „In transit”.

Pokušaji isporuke, obaveštenja, zakazivanje novog termina i rok čuvanja paketa zavise od pravila lokalnog dostavljača: Yanwen ne objavljuje nijedno. `Available_For_Pick_Up` znači da paket čeka na mestu za preuzimanje; `Undelivered` znači da isporuka nije uspela. Koristi broj „Last Mile Tracking” i kontakt iz polja za beleške da zatražiš od tog dostavljača novu isporuku.

Na stranici sa rezultatima svako skeniranje prikazuje svoj GMT pomak.

## Yanwen paket se ne ažurira, izgubljen ili vraćen

**Još nema praćenja.** Dok je paket na `Info_Received`, prodavac je napravio nalepnicu, ali ga možda još nije predao. Pitaj prodavnicu kada je poslat.

**Zastao danima.** Čim je paket kod lokalnog dostavljača, proveri sopstveno praćenje lokalnog dostavljača sa brojem „Last Mile Tracking”. Više u vodiču [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Isporučeno, ali ga nema.** Isporuku je izvršio lokalni dostavljač, pa kreni od njega, a zatim se obrati prodavnici. Vidi [isporučeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno, oštećeno ili vraćeno.** Yanwen ne objavljuje postupak reklamacije, rok ni naknadu za primaoce. Njegovi sajtovi su za prodavce, a prodavnica ili platforma ima ugovor sa Yanwenom, pa od nje zatraži povraćaj novca ili novi paket. `Exception` i `Returned` su Yanwen kategorije za te slučajeve.

**Stariji paketi.** Tovarni listovi ispadaju iz samouslužnog praćenja posle godinu dana; Yanwen obaveštenje kaže da operater na njegovoj telefonskoj liniji i dalje može da ih potraži.

## Yanwen kontakt telefon i korisnička služba

Yanwen navodi ove kanale:

- **Telefonska linija**: 400-108-5656, od ponedeljka do subote, od 9:00 do 18:00, prema njegovoj kineskoj stranici za kontakt. Broj 400 je kineski servisni broj; Yanwen ne navodi da li radi iz inostranstva ni koji jezici se govore.
- **Imejl**: marketing@yw56.com.cn, jedina adresa na njegovom engleskom sajtu. Yanwen je ne naziva adresom za podršku.
- **Ostali kanali**: onlajn čet u donjem desnom uglu na yw56.com.cn, korisnički portal i WeChat nalog, sve na kineskom i namenjeno prodavcima.
- **Poslednja milja u SAD**: stranica za korisničku podršku YanwenExpressa ne prikazuje broj telefona ni imejl adresu.

Yanwen ne objavljuje kontakt ni za jednu evropsku zemlju. Za porudžbinu su prodavnica ili platforma brži; za samu isporuku koristi dostavljača i broj iz polja za beleške.

## Prati Yanwen paket uz Peek

[Peek](/) odmah prepoznaje BYS brojeve, YP brojeve i američke YW brojeve. YP broj sa pogrešnom kontrolnom cifrom ne prepoznaje se kao Yanwenov: izaberi Yanwen pomoću „Change”. Link sa track.yw56.com.cn sa `nums=` čita se kao Yanwen bez obzira koji broj sadrži, pa radi i za lokalni broj.

Prikazuje status, istoriju sa gradom ili regionom svakog skeniranja na mapi, vreme isporuke, zemlju odredišta i lokalnog dostavljača sa njegovim brojem („Delivery with” taj dostavljač ili „Announced to …, not received yet” dok taj dostavljač ima samo najavu paketa, bez sopstvenog skeniranja). Kada Yanwen navede lokalnog dostavljača sa Peek liste i broj mu odgovara, Peek pita tog dostavljača i prelazi na njega čim pokaže noviji napredak. Yanwen ne daje očekivani datum isporuke; Peek ne prikazuje mesto preuzimanja i uklanja reference porudžbine, kontakte i poštanske brojeve.

Vremena skeniranja se čitaju sa Yanwen GMT pomacima i prikazuju u vremenskoj zoni tvog uređaja, a ponovljena skeniranja se uklanjaju. Prosleđeni USPS korak `In Transit to Next Facility` datiran u ponoć prikazuje samo svoj dan, pošto USPS te korake datira samo po danu. `Delivered` i `Out for delivery` pojavljuju se Peekovim rečima; ostali redovi kako su napisani, uključujući `Delivered.`. Dok imaš paket otvoren ili na dan njegove isporuke sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a do svake 2 minute od 6:00 po lokalnom vremenu na dan kada paket krene u isporuku, dok Yanwen sopstveni traker odgovara; inače na svaki sat. Preko servisa za praćenje proverava na svaki sat, na svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan isporuke pod istim uslovom. Kada drugi dostavljač preuzme isporuku, Peek prati tempo tog dostavljača. Može da te obavesti o svakom skeniranju, samo o važnim koracima ili „Delivery only”. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”), Peek proverava na svaki sat, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Ne može da kontaktira Yanwen ili prodavnicu umesto tebe.

## Pitanja o Yanwen praćenju

### Šta znači broj za praćenje koji se završava na YP (kao UL…YP)?

Dva slova (često `UL` ili `UK`), 9 cifara i `YP` je Yanwen format praćenja poštanskog tipa — `YP` označava Yanwen, a ne poštu neke zemlje. Yanwen obavlja put iz Kine i predaje paket lokalnom dostavljaču u tvojoj zemlji, koji može dodeliti drugi broj za praćenje za poslednju milju.

### Gde je moj Yanwen paket?

Poslednje skeniranje pokazuje njegovu fazu i, kada je zabeleženo, grad ili region. Čim se pojavi `Batch delivery to carrier`, lokalni dostavljač u tvojoj zemlji ima paket: proveri Yanwen stranicu sa rezultatima ili Peek za naziv tog dostavljača i broj za praćenje poslednje milje.

### Šta znači Yanwen facility - Outbound?

Paket je napustio Yanwen sortirni centar u Kini. Zatim slede `Arrived at domestic terminal station`, izvozna carina (`International shipment release - Export`) i međunarodni let.

### Da li je Yanwen pouzdan?

Da. Yanwen je logistička kompanija osnovana u Pekingu 1998. godine koja je 2015. postala preporučeni logistički pružalac za AliExpress i eBay i šalje prekogranične pakete, dok lokalni dostavljači obavljaju poslednju milju.

### Koliko dugo traje isporuka preko Yanwena?

Yanwen ne objavljuje rokove isporuke za primaoce, pa se vodi procenom isporuke koju prodavnica ili platforma prikazuje na tvojoj porudžbini. Samouslužno praćenje obuhvata tovarne listove iz protekle godine; za pakete iz Kine uopšte vidi [praćenje paketa iz Kine](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – sajt za praćenje, jezici, kolone rezultata, kategorije, polje za beleške, telefonska linija
- [Yanwen: 燕文追踪 (praćenje, kineski)](https://track.yw56.com.cn/) – skeniranja na engleskom, napomena za China Post
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – kompanija, Peking 1998, poslednja milja preko lokalnih dostavljača, telefonska linija, imejl
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress i eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – telefonska linija, imejl
- [Yanwen: 联系我们 (kontakt)](https://www.yw56.com.cn/webfile/联系我们/) – radno vreme telefonske linije, linije proizvoda preko Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (zvanični kanali praćenja)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 brojeva, ograničenje od godinu dana, provera telefonom, čet, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – isporuka poslednje milje u SAD
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – bez broja telefona ili imejl adrese
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek prikazuje, skeniranja J&T Express Australia posle serijske predaje, DHL obaveštenje za Packstation, skeniranja lokalnog dostavljača velikim slovima, prvo skeniranje Poste Italiane
:::
