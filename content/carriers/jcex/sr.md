---
title: JCEX praćenje pošiljke: JCZ brojevi, statusi i ko dostavlja
description: Pratite paket JCEX iz Kine: kako izgleda broj tovarnog lista JCZ, šta znači svaki status, ko dostavlja u vašoj zemlji i koga pitati kad zastane.
slug: jcex-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) logistička je kompanija u Hangdžouu u Kini koja šalje pakete u inostranstvo za internet prodavce i predaje ih prevozniku u vašoj zemlji za poslednju deonicu, na primer [USPS-u](carrier:usps) u Sjedinjenim Državama ili Colissimu u Francuskoj. Pratite broj na stranici JCEX-a, [track.jcex.com](https://track.jcex.com/), ili u polju iznad. Prodavnica ga daje uz podatke o slanju vaše porudžbine.

## Broj za praćenje JCEX: kako izgleda

JCEX ne objavljuje format broja. Brojevi njegovih tovarnih listova počinju sa JCZ i završavaju se na DH ili IN. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 cifara i DH (ili IN, kao u `JCZ1234567890IN`): tovarni list JCEX-a. |
| `JCZ123456789DH` | Samo 9 cifara: pogrešno upisan broj, nije oblik JCEX-a. |

Mala slova i razmaci u Peeku nisu važni. Praćenje JCEX-a prima do 100 brojeva odjednom, odvojenih zarezima.

**Gde ga pronaći.** Nijedna stranica JCEX-a ne govori kako broj dolazi do vas. Prodavac naručuje paket i daje broj u imejlu o slanju ili na stranici porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete svoj broj za praćenje](guide:find-tracking-number).

**Drugi broj.** Praćenje JCEX-a može prikazati drugi broj, `跟踪单号` (broj za praćenje), uz tovarni list kad ga JCEX ispuni. Peek ga ne čita: kad USPS ili Colissimo obavlja dostavu, njihovi skenovi se umesto toga pojavljuju u istoriji JCEX-a.

## Objašnjenje statusa praćenja JCEX

Praćenje JCEX-a samo je na kineskom, ali tekst svakog reda može biti na engleskom, kineskom ili na oba jezika, iza UTC pomaka, vremena i mesta. Redovi koje ljudi vide, redosledom kojim ih paket obično prolazi, uz ono što Peek prikazuje dok je svaki najnoviji:

| JCEX navodi | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipment order info received` | Prodavac je poslao porudžbinu JCEX-u. JCEX još nema paket. | „Label created” |
| `Arrive at the delivery point` | Skladište JCEX-a u Kini primilo je paket. Nije vaše lokalno mesto dostave. | „In transit” |
| `Item outbound in sorting center` | Napustio je sortirni centar JCEX-a. | „In transit” |
| `Departed from origin facility to airport` | Na putu ka aerodromu. | „In transit” |
| `Flight dispatched（航班已飞）` | Let je krenuo. | „In transit” |
| `Flight arrived（航班已落地）` | Sleteo je u odredišnu zemlju. | „In transit” |
| `Customs held（清关中）` | Uvozna carina. Kineski deo znači „u carinjenju”: nije nužno problem. | „At customs” |
| `Clearance processing complete（清关完成）` | Prošao je carinu. | „In transit” |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Čeka kamion ka dostavnom prevozniku. | „In transit” |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Predato depou dostavnog prevoznika, ne vama. | „In transit” |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Dostavni prevoznik ima paket. | „In transit” |
| `out for delivery` | Na dostavi. | „Out for delivery” |
| `Delivered` | Dostavljeno vama. | „Delivered” |

`The order information has been sent` i `货物电子信息已经收到` znače isto što i prvi red, `到达收货点(包裹已入库)` da je prikupljalište JCEX-a primilo paket. `under clearance` je uvozna carina, a `CUSTOMS CLEARANCE COMPLETE` njen završetak. `InTransit_Arrival` i `InTransit_Departure` označavaju čvorište u Hong Kongu, a `turck transferring（卡车运输中）` (pravopis JCEX-a) paket u kamionu. Posle predaje dolaze sopstveni redovi dostavnog prevoznika: USPS-ovi na engleskom, poput `Departed USPS Regional Facility`, `In Transit to Next Facility` i `ARRIVAL AT POST OFFICE` (svi „In transit”), Colissimovi na francuskom. Colissimov `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (u lokalnom dostavnom centru, priprema se za rutu) prikazuje se kao „Out for delivery”, a `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` kao „Delivery attempted”. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` samo je nalepnica dostavnog prevoznika pre nego što ima paket: „Label created”.

Iznad redova praćenje JCEX-a razvrstava svaki paket pod sažetu oznaku objašnjenu u napomeni: `收到信息` (čeka preuzimanje), `运输中` (u tranzitu), `到达待取` (čeka na mestu dostave), `派送途中` (na dostavi), `投递失败` (neuspeli pokušaj dostave), `可能异常` (mogući problem), `运输过久` (dugo u tranzitu bez dostave) ili `查询不到` (nije pronađeno praćenje).

Dve stvari zbunjuju ljude. JCEX predaju depou dostavnog prevoznika vodi kao dostavljenu, pa njegova stranica može označiti paket kao `已签收` (potpisano) dok ga taj prevoznik još ima: čitajte najnovije redove. A `Arrive at the delivery point` dolazi na početku, u Kini, ne blizu vas.

## Ko dostavlja pakete JCEX

JCEX sam ne dostavlja u vašoj zemlji. Njegove stranice kažu da male pakete (do 2 kg, avionom) dostavlja pošta, a teže ekspresne pakete pošta ili komercijalni kurir. U istorijama pročitanim na praćenju JCEX-a, USPS je dostavljao u Sjedinjenim Državama, a Colissimo, paketna služba [La Postea](carrier:la-poste), u Francuskoj.

JCEX ne objavljuje pravila za pokušaje dostave, obaveštenja, mesta preuzimanja niti koliko dugo se paket čuva: to pripada dostavnom prevozniku, a njegovi redovi u istoriji JCEX-a govore šta je uradio. U jednoj francuskoj istoriji Colissimo je napisao da nije mogao da dostavi paket i da će ga ponovo izneti na dostavu sledećeg dana (osim nedelja i državnih praznika). Peek ne prikazuje sopstveni broj tog prevoznika, pa ga zatražite od prodavca ako treba da promenite dostavu.

## Paket JCEX ne stiže ili praćenje stoji

**Ko postupa.** Klijenti JCEX-a su prodavci koji šalju preko njega. JCEX ne objavljuje put za reklamacije primalaca, pa za zakasneli, izgubljeni, oštećeni ili vraćeni paket kontaktirajte prodavca ili platformu na kojoj ste kupili.

**Još nema praćenja.** Praćenje JCEX-a prikazuje `查询不到` bez redova i za novi tovarni list koji još nije skenirao i za broj koji ne poznaje; Peek u međuvremenu prikazuje „Waiting for JCEX”. Ako odgovor JCEX-a navede tovarni list, to ostaje do prvog skena bez zahteva da proverite broj. Ako JCEX ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Na Peek nalogu broj se zatim ponovo proverava samo 3 i 7 dana posle dodavanja, a posle 14 dana više ne, osim ako se paket osveži ili se otvori njegov link. U svakom slučaju, ako se ništa ne menja, proverite broj kod prodavca. Ako je `Shipment order info received` jedini red i dan kasnije, Peek napominje da prodavac još nije predao paket JCEX-u: pitajte prodavca kad hoće.

**Nema ažuriranja.** JCEX ne kaže posle koliko vremena se paket broji kao `运输过久`. Ako se ništa ne pomera, pitajte prodavca koji je naručio slanje i može pitati JCEX. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china); za carinska zadržavanja ili uvozne naknade, koje u EU sada uključuju naknadu za obradu od 2 € po vrsti proizvoda (dospeva od 1. novembra 2026), pogledajte [paketi zadržani na carini](guide:customs).

**Dostavljeno, ali ga nema.** Proverite da li red o dostavi dolazi od dostavnog prevoznika, a ne iz predaje JCEX-a. Ako dolazi, pogledajte [dostavljeno ali nije primljeno](guide:delivered-not-received).

## Kontakt broj i korisnička služba JCEX

Prema podacima od 21. oktobra 2026, JCEX navodi jedan skup kanala, sve u Kini:

- **Dežurna linija**: 400-887-1083, kineski servisni broj, od 9:00 do 18:00 po kineskom vremenu, od ponedeljka do petka. Zatvoreno vikendom i državnim praznicima.
- **Imejl**: cs@jcex.com.cn, koju podnožje sajta naziva adresom za žalbe.
- **WeChat**: nalog korisničke službe, naveden u podnožju sajta sa istim radnim vremenom.
- **Sedište**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Kina.

Stranica za kontakte navodi i poslovnice širom Kine koje služe prodavcima i nema kontakta za primaoce u inostranstvu. Za porudžbinu pitajte prodavca; za završnu dostavu dostavnog prevoznika.

## Pratite paket JCEX pomoću Peeka

[Peek](/) odmah prepoznaje JCEX po broju `JCZ…DH` ili `JCZ…IN`, koji ne deli nijedan drugi prevoznik u njegovom katalogu. Može se nalepiti i link na track.jcex.com sa `?nums=` i brojem. Peek prati samo brojeve tovarnih listova JCZ od JCEX-a: za broj porudžbine zatražite od prodavca tovarni list.

Peek čita sopstveno praćenje JCEX-a i prikazuje status, istoriju sa mestom svakog skena na mapi, vreme dostave i odredišnu zemlju. Prikazuje engleski tekst reda tamo gde ga JCEX ima i redove dostavnog prevoznika kako ih je napisao, osim tačnih podudaranja poput `Delivered`, koja se pojavljuju sopstvenim rečima Peeka. `Arrive at the delivery point` i predaja depou računaju se kao u tranzitu, a ne kao spremno za preuzimanje ili dostavljeno. Vreme svakog skena čita se prema satu koji mu daje JCEX, kineskom ili vaše zemlje, i prikazuje u vašoj vremenskoj zoni. Redovi datirani posle upita i vremenska linija koju JCEX ponekad piše unapred do predaje nisu skenovi: Peek ih izostavlja iz skenova i red koji JCEX ponavlja prikazuje samo jednom. Red koji je JCEX napisao unapred nikad se ne računa kao sken: ne menja status niti očekivani datum i ne šalje obaveštenje. Istorija tada počinje tekstom „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” dok paket nije dostavljen ili vraćen, a „Show them” ispisuje te redove sivo, svaki sa „Predicted for” i njegovim danom dok taj dan ne dođe, a sa „Written in advance for” kad prođe. Ako je neki od tih redova dostava čije je vreme došlo, a nijedan sken ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.”

Pošto JCEX ne imenuje dostavnog prevoznika i Peek ne čita drugi broj, Peek prati JCEX broj do kraja umesto prebacivanja na USPS ili Colissimo, čiji skenovi stižu kroz istoriju JCEX-a. Za JCEX ne prikazuje očekivani datum dostave, uslugu ni dokaz o dostavi.

Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, proverava do svakih 10 minuta, ili na svaka 2 minuta od 6.00 po lokalnom vremenu na dan kad paket krene na dostavu, dok odgovara sopstveno praćenje JCEX-a (samo preko servisa za praćenje na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače na sat vremena. Može da vas obaveštava o svakom skenu, samo važnim koracima ili „Delivery only”. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Ne može umesto vas kontaktirati JCEX ni prodavca.

## Pitanja o praćenju JCEX

### Da li je JCEX pouzdan?

Da. JCEX je robna marka kompanije Jiacheng International Logistics, osnovane 2000. u Hangdžouu u Kini, u kojoj od 2021. udeo ima u Šangaju uvrštena kompanija Huamao Logistics. Navodi da je ovlašćeni pružalac logistike za platforme poput Alibaba.com, Cainiao i DHgate.

### Šta znači „Arrive at the delivery point” kod JCEX-a?

Znači da je skladište JCEX-a u Kini primilo paket. Pojavljuje se pri početku istorije, pre leta, i nema nikakve veze sa mestom dostave blizu vas.

### Zašto JCEX kaže dostavljeno kad nemam svoj paket?

JCEX svoju predaju depou dostavnog prevoznika vodi kao dostavljenu: red `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` znači da ga sada ima lokalni prevoznik. Sačekajte sopstvene redove tog prevoznika koji se završavaju sa `Delivered`.

### Ko dostavlja JCEX pakete u SAD?

U američkim istorijama pročitanim na praćenju JCEX-a dostavljao je USPS. Njegovi redovi, kao `ARRIVAL AT POST OFFICE` i `out for delivery`, pojavljuju se u istoriji JCEX-a.

### Koliko dugo JCEX-u treba za dostavu?

Na svojoj liniji za male pakete JCEX prodavcima navodi 13 do 16 radnih dana do Sjedinjenih Država, 8 do 11 do Ujedinjenog Kraljevstva i 9 do 13 do Evrope. Procena prodavnice za vašu porudžbinu ona je kojom se treba voditi.

:::sources
- [JCEX: 全球轨迹查询平台 (praćenje)](https://track.jcex.com/) – praćenje samo na kineskom, do 100 brojeva, sažete oznake i napomene, formulacije skenova, zapaženi dostavni prevoznici, prazan drugi broj, predaja vođena kao dostavljena
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – linija, imejl, radno vreme, sedište, poslovnice
- [JCEX: 佳成国际物流 (početna stranica)](https://www.jcex.com/) – imejl za žalbe, korisnička služba WeChat, radno vreme, udeo Huamaoa
- [JCEX: 佳成介绍 (o nama)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – osnovano 2000, prekogranični internet prodavci, Huamao 2021
- [JCEX: Engleska stranica](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, opsluživane platforme, imejl za žalbe
- [JCEX: 国际小包 (mali paketi)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – do 2 kg, avionom, dostavlja pošta, rokovi dostave
- [JCEX: 国际快递与快运 (ekspres i teret)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – dostavlja pošta ili komercijalni kuriri
- [Evropska komisija: Reforma carine EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada Unije za obradu od 2 € od 1. novembra 2026
- [Evropska komisija: Smernice o carini od 3 EUR i naknadi Unije za obradu](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po vrsti proizvoda prodatog na daljinu bez obzira na vrednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek prikazuje, oblik broja, redovi skladišta i predaje, formulacije skenova, prosleđeni redovi USPS-a i Colissima, unapred upisani redovi
:::
