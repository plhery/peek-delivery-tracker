---
title: Yanwen praćenje pošiljke: UL…YP format i tko dostavlja
description: Prati Yanwen paket (UL…YP, UK…YP, BYS ili YW): što znači svaki status, koji lokalni dostavljač dostavlja, rokovi dostave i kontakt podaci Yanwena.
slug: yanwen-pracenje-posiljke
published: 2026-10-11
updated: 2026-11-27
---

Broj za praćenje s dva slova (često `UL` ili `UK`), 9 znamenki i `YP` na kraju — ili `BYS` plus 9 znamenki — pripada Yanwenu, kineskoj logističkoj tvrtki osnovanoj u Pekingu 1998. koja šalje internetske narudžbe u inozemstvo i predaje ih lokalnom dostavljaču za zadnju milju. Svoj paket možeš pratiti na Yanwenovoj stranici, [track.yw56.com.cn](https://track.yw56.com.cn/en/index), ili u polju iznad; broj dolazi od trgovine ili platforme u podacima o dostavi tvoje narudžbe.

## Yanwen broj za praćenje: kako izgleda

Yanwen ne objavljuje primjer broja niti stranicu pomoći za primatelje. Oblici koje nose Yanwenovi paketi, s izmišljenim znamenkama:

| Broj | Čiji je |
| --- | --- |
| `BYS123456789` | BYS i 9 znamenki: Yanwen. |
| `UL000000005YP` | Dva slova, 9 znamenki, zatim YP: Yanwen. UL i UK česti su počeci. |
| `YWABC123456789012` | YW, tri slova i 12 znamenki: broj za zadnju milju paketa dostavljenog u SAD-u. |
| `RR000000005CN` | Isti oblik poštanskog tipa koji završava na CN: [China Post](carrier:china-post), a ne Yanwen. |
| `YT1234567890123456` | Nije Yanwen, nego [YunExpress](carrier:yunexpress). |
| `LP12345678901234` | Nije Yanwen, nego [Cainiao](carrier:cainiao), logistička referenca AliExpressa. |

Yanwenov broj poštanskog tipa uvijek završava na YP; svaki drugi završetak pripada drugoj pošti. Yanwenova stranica s rezultatima prikazuje dva broja: „Tracking Number“, koji je Yanwenov, i „Last Mile Tracking“, koji pripada dostavljaču u tvojoj zemlji. Ako ti je trgovina dala taj lokalni broj, Yanwenova stranica odgovara i na njega. Ako ne možeš pronaći nijedan broj, zatraži ga od trgovine.

Yanwenova stranica prima do 100 brojeva odjednom, ali samoposlužno praćenje obuhvaća samo tovarne listove iz protekle godine. Ne prati proizvode China Posta.

## Objašnjenje Yanwen statusa praćenja

Yanwenova stranica za praćenje dostupna je samo na engleskom i kineskom, a Yanwenovi vlastiti redci skeniranja na engleskom su u obje verzije. Redci koje ljudi vide, redoslijedom kojim paket prolazi kroz njih:

| Yanwen piše | Što to znači za tebe |
| --- | --- |
| `Order processed by shipper` | Prodavatelj je najavio pošiljku. Yanwen još nema paket. |
| `Yanwen Pickup Scan` | Yanwen ima paket u Kini. |
| `Yanwen facility - Outbound` | Napustio je Yanwenov sortirni centar. |
| `Tendered for Delivery` | Predan za put u inozemstvo, nekoliko minuta nakon odlaska iz Yanwenova sortirnog centra i prije izvozne carine. Unatoč riječima, to nije dostavna ruta. |
| `International shipment release - Export` | Izvozna carina u Kini je završena. |
| `Port of departure - Departure` | Predan zrakoplovnoj tvrtki i otpremljen zrakoplovom. |
| `Port of destination - Arrival` | Stigao u tvoju zemlju ili blizu nje. |
| `International shipment release - Import` | Uvozna carina ga je pustila. |
| `Batch delivery to carrier` | Predan lokalnom dostavljaču. Slijede njegova skeniranja. |
| `Parcel is out for delivery.` | Na putu je prema tebi (Yanwenova vlastita usluga u SAD-u). |
| `<User not at home>` | Pokušaj dostave nije uspio, kako je prenio lokalni dostavljač. |
| `Delivered.` | Dostavljeno, riječima jednog lokalnog dostavljača. |

`Order Submited.` i `Waybill Generated` znače isto što i prvi redak: postoji samo naljepnica i paket možda još nije napustio prodavatelja. `Shipping Order Created.` je partnerova obavijest o narudžbi: Peek zadržava fazu koju je paket već imao. `Pick up by local carrier at destination port` znači isto što i `Batch delivery to carrier`. Nakon toga redci pripadaju samom lokalnom dostavljaču, katkad s prefiksom zemlje ili nazivom skladišta u zagradama: primjerice USPS-ovi `Out for Delivery` ili `Delivered, In/At Mailbox`. Redci jednog lokalnog dostavljača dolaze velikim slovima, bez njegova naziva: `ARRIVE TRANSITHUB` (njegovo tranzitno čvorište), `TASK ASSIGNED` (njegov zadatak dostave) i `ORDER SORTED` (njegovo sortiranje), u Peeku svi „In transit“. U Italiji je `First parcel scan along Poste Italiane’s logistic network` prvo skeniranje Poste Italiane nakon Yanwenove predaje, a ne novo preuzimanje („In transit“). USPS-ov `Shipping Label Created, USPS Awaiting Item` može se pojaviti dok je paket još u Kini: to je samo USPS-ov zapis naljepnice, pa Peek zadržava fazu koju je paket već imao i ne prikazuje mjesto za njega. DHL-ov `The recipient has selected a Packstation as the new delivery address.` također može stići dok je paket još u Kini: bilježi samo da si za dostavu odabrao DHL Packstation, i Peek s njim postupa jednako.

Neki se paketi nakon `Yanwen facility - Outbound` predaju China Postu. Yanwen tada prenosi skeniranja China Posta na kineskom, objašnjena na stranici [China Post](carrier:china-post); `中国邮政已收取邮件` jest ta predaja. `【…】退回，备注:安检退回` znači da je sortirni centar vratio paket na sigurnosnoj provjeri i rješava ga prije daljnjeg slanja: to nije povrat prodavatelju. Peek ga prikazuje kao „Needs attention“.

Iznad skeniranja Yanwen svaki paket svrstava u kategoriju. `Info_Received` je faza naljepnice. `In_Transportation` obuhvaća sve od leta do carine i lokalnog dijela puta. `End_of_Tracking` znači da je Yanwen prestao pratiti paket: ne govori ništa o tome gdje je paket i nije ni dostava ni gubitak. `Not_Found`, uz redak `No information was found`, znači da Yanwen nema ništa pod tim brojem. Redak dostavljenog paketa prikazuje koliko je dana putovao, primjerice „Delivered（7d）“.

## Yanwen dostava, preuzimanje i neuspjela dostava

Yanwen u Europi ne dostavlja sam: navodi da radi „s lokalnim dostavljačima za izvršenje dostave paketa u zadnjoj milji“. Kada navede tog dostavljača, stranica s rezultatima prikazuje okvir s bilješkama koji sadrži „Distributor“, „Distributor Website“ i „Contact Number“. Za neke je pakete taj okvir prazan.

Tko dostavlja ovisi o zemlji i usluzi koju je odabrala trgovina. Yanwenov popis proizvoda primjerice navodi linije za Ujedinjeno Kraljevstvo putem [Royal Mail](carrier:royal-mail), Yodel, Hermes i [Evri](carrier:evri). U SAD-u su pakete praćene na Yanwenovoj stranici dostavljali [USPS](carrier:usps), [UniUni](carrier:uniuni) ili YanwenExpress, američka tvrtka za zadnju milju čija stranica ne navodi je li povezana s Yanwenom (vidi [YWE](carrier:ywe)), a u Kanadi Emile ili UniUni. U Australiji Yanwen svoje pakete u skupinama predaje dostavljaču [J&T Express Australia](carrier:j-and-t-au) u luci dolaska; skeniranja J&T-a zatim se prikazuju u Yanwenovoj povijesti, a Peek preuzimanje J&T-a prikazuje kao „In transit“.

Pokušaji dostave, obavijesti, dogovor novog termina i rok čuvanja paketa određeni su pravilima lokalnog dostavljača: Yanwen ne objavljuje nijedno od toga. `Available_For_Pick_Up` znači da paket čeka na mjestu za preuzimanje; `Undelivered` znači da dostava nije uspjela. Upotrijebi broj „Last Mile Tracking“ i kontakt iz okvira s bilješkama kako bi od tog dostavljača zatražio novu dostavu.

Na stranici s rezultatima svako skeniranje prikazuje svoj GMT pomak.

## Yanwen paket se ne ažurira, izgubljen ili vraćen

**Još nema praćenja.** Dok je paket na `Info_Received`, prodavatelj je izradio naljepnicu, ali ga možda još nije predao. Pitaj trgovinu kada je poslan.

**Zastao danima.** Čim je paket kod lokalnog dostavljača, provjeri vlastito praćenje lokalnog dostavljača pomoću broja „Last Mile Tracking“. Više u vodiču [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Dostavljeno, ali ga nema.** Dostavu je obavio lokalni dostavljač, pa kreni od njega, a zatim se obrati trgovini. Vidi [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno, oštećeno ili vraćeno.** Yanwen ne objavljuje postupak reklamacije, rok ni naknadu za primatelje. Njegove su stranice namijenjene prodavateljima, a trgovina ili platforma ima ugovor s Yanwenom, pa od nje zatraži povrat novca ili novi paket. `Exception` i `Returned` Yanwenove su kategorije za te slučajeve.

**Stariji paketi.** Tovarni listovi ispadaju iz samoposlužnog praćenja nakon godinu dana; Yanwenova obavijest navodi da ih operater na njegovoj telefonskoj liniji i dalje može pronaći.

## Yanwen kontakt broj i korisnička služba

Yanwen navodi ove kanale:

- **Telefonska linija**: 400-108-5656, od ponedjeljka do subote, od 9:00 do 18:00, prema njegovoj kineskoj stranici za kontakt. Broj 400 je kineski servisni broj; Yanwen ne navodi radi li iz inozemstva niti koji se jezici govore.
- **E-pošta**: marketing@yw56.com.cn, jedina adresa na njegovoj engleskoj stranici. Yanwen je ne naziva adresom za podršku.
- **Ostali kanali**: mrežni chat dolje desno na yw56.com.cn, korisnički portal i WeChat račun, sve na kineskom i namijenjeno prodavateljima.
- **Zadnja milja u SAD-u**: stranica korisničke podrške YanwenExpressa ne prikazuje broj telefona ni adresu e-pošte.

Yanwen ne objavljuje kontakt ni za jednu europsku zemlju. Za narudžbu je trgovina ili platforma brža; za samu dostavu upotrijebi dostavljača i broj iz okvira s bilješkama.

## Prati Yanwen paket uz Peek

[Peek](/) odmah prepoznaje BYS brojeve, YP brojeve i američke YW brojeve. YP broj s pogrešnom kontrolnom znamenkom ne prepoznaje se kao Yanwenov: odaberi Yanwen putem „Change“. Poveznica s track.yw56.com.cn koja sadrži `nums=` čita se kao Yanwen bez obzira na to koji broj sadrži, pa radi i za lokalni broj.

Prikazuje status, povijest s gradom ili regijom svakog skeniranja na karti, vrijeme dostave, odredišnu zemlju te lokalnog dostavljača s njegovim brojem („Delivery with“ tog dostavljača ili „Announced to …, not received yet“ dok taj dostavljač ima samo najavu paketa, bez vlastitog skeniranja). Kada Yanwen navede lokalnog dostavljača s Peekova popisa i broj mu odgovara, Peek upita tog dostavljača i prebaci se na njega čim prikaže noviji napredak. Yanwen ne daje očekivani datum dostave; Peek ne prikazuje mjesto preuzimanja i izostavlja reference narudžbe, kontakte i poštanske brojeve.

Vremena skeniranja čitaju se s Yanwenovim GMT pomacima i prikazuju u vremenskoj zoni tvog uređaja, a ponovljena skeniranja uklanjaju se. Preneseni USPS-ov korak `In Transit to Next Facility` s vremenom u ponoć prikazuje samo dan, jer USPS te korake datira samo po danu. `Delivered` i `Out for delivery` prikazuju se Peekovim riječima; ostali redci onako kako su napisani, uključujući `Delivered.`. Dok imaš paket otvoren ili na dan njegove dostave uz uključene obavijesti, Peek provjerava do svakih 10 minuta, a do svake 2 minute od 6:00 po lokalnom vremenu na dan kada paket krene u dostavu, sve dok Yanwenovo vlastito praćenje odgovara; inače svakih sat vremena. Putem servisa za praćenje provjerava svakih sat vremena, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan dostave pod istim uvjetom. Kada drugi dostavljač preuzme dostavu, Peek prati tempo tog dostavljača. Može te obavijestiti o svakom skeniranju, samo o važnim koracima ili „Delivery only“. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“), Peek provjerava svakih sat vremena, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Ne može kontaktirati Yanwen ili trgovinu umjesto tebe.

## Pitanja o Yanwen praćenju

### Što znači broj za praćenje koji završava na YP (kao UL…YP)?

Dva slova (često `UL` ili `UK`), 9 znamenki i `YP` Yanwenov je format praćenja poštanskog tipa — `YP` označava Yanwen, a ne poštu neke zemlje. Yanwen obavlja put iz Kine i predaje paket lokalnom dostavljaču u tvojoj zemlji, koji može dodijeliti drugi broj za praćenje za zadnju milju.

### Gdje je moj Yanwen paket?

Posljednje skeniranje pokazuje njegovu fazu i, kada je zabilježeno, grad ili regiju. Čim se pojavi `Batch delivery to carrier`, paket ima lokalni dostavljač u tvojoj zemlji: provjeri Yanwenovu stranicu s rezultatima ili Peek za naziv tog dostavljača i broj za praćenje zadnje milje.

### Što znači Yanwen facility - Outbound?

Paket je napustio Yanwenov sortirni centar u Kini. Zatim slijede `Arrived at domestic terminal station`, izvozna carina (`International shipment release - Export`) i međunarodni let.

### Je li Yanwen pouzdan?

Da. Yanwen je logistička tvrtka osnovana u Pekingu 1998. koja je 2015. postala preporučeni logistički pružatelj za AliExpress i eBay te šalje prekogranične pakete dok lokalni dostavljači odrađuju zadnju milju.

### Koliko dugo Yanwen dostavlja?

Yanwen ne objavljuje rokove dostave za primatelje, stoga se ravnaj prema procjeni dostave koju trgovina ili platforma prikazuje na tvojoj narudžbi. Samoposlužno praćenje obuhvaća tovarne listove iz protekle godine; za pakete iz Kine općenito vidi [praćenje paketa iz Kine](guide:tracking-from-china).

:::sources
- [Yanwen: YW Tracking](https://track.yw56.com.cn/en/index) – stranica za praćenje, jezici, stupci rezultata, kategorije, okvir s bilješkama, telefonska linija
- [Yanwen: 燕文追踪 (praćenje, kineski)](https://track.yw56.com.cn/) – skeniranja na engleskom, napomena za China Post
- [Yanwen: YANWEN EXPRESS home page](https://www.yw56.com.cn/en/) – tvrtka, Peking 1998., zadnja milja putem lokalnih dostavljača, telefonska linija, e-pošta
- [Yanwen: Company Profile](https://www.yw56.com.cn/webfile/Profile/) – AliExpress i eBay
- [Yanwen: Contact Us](https://www.yw56.com.cn/webfile/ContactUs/) – telefonska linija, e-pošta
- [Yanwen: 联系我们 (kontakt)](https://www.yw56.com.cn/webfile/联系我们/) – radno vrijeme telefonske linije, linije proizvoda putem Royal Mail, Yodel, Hermes, Evri
- [Yanwen: 关于官方快件查询入口及服务的通告 (službeni kanali praćenja)](https://www.yw56.com.cn/webfile/ANNOUNCEMENTS/2025/06-30/7345353199651393536.html) – 100 brojeva, jednogodišnje ograničenje, telefonska provjera, chat, portal, WeChat
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – dostava u zadnjoj milji u SAD-u
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – bez broja telefona ili adrese e-pošte
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek prikazuje, skeniranja J&T Express Australia nakon skupne predaje, DHL-ova obavijest za Packstation, skeniranja lokalnog dostavljača velikim slovima, prvo skeniranje Poste Italiane
:::
