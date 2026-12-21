---
title: JCEX praćenje pošiljke: JCZ brojevi, statusi i tko dostavlja
description: Pratite paket JCEX iz Kine: kako izgleda broj tovarnog lista JCZ, što znači svaki status, tko dostavlja u vašoj zemlji i koga pitati kad zastane.
slug: jcex-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

JCEX (佳成国际, Jiacheng International Logistics) logistička je tvrtka u Hangzhouu u Kini koja šalje pakete u inozemstvo za internetske prodavače i predaje ih prijevozniku u vašoj zemlji za posljednju dionicu, primjerice [USPS-u](carrier:usps) u Sjedinjenim Državama ili Colissimu u Francuskoj. Pratite broj na stranici JCEX-a, [track.jcex.com](https://track.jcex.com/), ili u polju iznad. Trgovina ga daje uz podatke o slanju vaše narudžbe.

## Broj za praćenje JCEX: kako izgleda

JCEX ne objavljuje format broja. Brojevi njegovih tovarnih listova počinju s JCZ i završavaju na DH ili IN. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `JCZ1234567890DH` | JCZ, 10 znamenki i DH (ili IN, kao u `JCZ1234567890IN`): tovarni list JCEX-a. |
| `JCZ123456789DH` | Samo 9 znamenki: pogrešno upisan broj, nije oblik JCEX-a. |

Mala slova i razmaci u Peeku nisu važni. Praćenje JCEX-a prima do 100 brojeva odjednom, odvojenih zarezima.

**Gdje ga pronaći.** Nijedna stranica JCEX-a ne govori kako broj dolazi do vas. Prodavač naručuje paket i daje broj u e-poruci o otpremi ili na stranici narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Drugi broj.** Praćenje JCEX-a može prikazati drugi broj, `跟踪单号` (broj za praćenje), uz tovarni list kad ga JCEX ispuni. Peek ga ne čita: kad USPS ili Colissimo obavlja dostavu, njihovi se skenovi umjesto toga pojavljuju u povijesti JCEX-a.

## Objašnjenje statusa praćenja JCEX

Praćenje JCEX-a samo je na kineskom, ali tekst svakog retka može biti na engleskom, kineskom ili na oba jezika, iza UTC pomaka, vremena i mjesta. Redci koje ljudi vide, redoslijedom kojim ih paket obično prolazi, uz ono što Peek prikazuje dok je svaki najnoviji:

| JCEX navodi | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipment order info received` | Prodavač je poslao narudžbu JCEX-u. JCEX još nema paket. | „Label created“ |
| `Arrive at the delivery point` | Skladište JCEX-a u Kini zaprimilo je paket. Nije vaše lokalno mjesto dostave. | „In transit“ |
| `Item outbound in sorting center` | Napustio je sortirni centar JCEX-a. | „In transit“ |
| `Departed from origin facility to airport` | Na putu prema zračnoj luci. | „In transit“ |
| `Flight dispatched（航班已飞）` | Let je krenuo. | „In transit“ |
| `Flight arrived（航班已落地）` | Sletio je u odredišnu zemlju. | „In transit“ |
| `Customs held（清关中）` | Uvozna carina. Kineski dio znači „u carinjenju“: nije nužno problem. | „At customs“ |
| `Clearance processing complete（清关完成）` | Prošao je carinu. | „In transit“ |
| `Handed over to the trucking company, waiting for transport（已交卡车公司 待运输）` | Čeka kamion prema dostavnom prijevozniku. | „In transit“ |
| `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` | Predano depou dostavnog prijevoznika, ne vama. | „In transit“ |
| `CONSIGNMENT RECEIVED BY OVERSEAS FORWARDER` | Dostavni prijevoznik ima paket. | „In transit“ |
| `out for delivery` | U dostavi. | „Out for delivery“ |
| `Delivered` | Dostavljeno vama. | „Delivered“ |

`The order information has been sent` i `货物电子信息已经收到` znače isto što i prvi redak, `到达收货点(包裹已入库)` da je prikupljalište JCEX-a zaprimilo paket. `under clearance` je uvozna carina, a `CUSTOMS CLEARANCE COMPLETE` njezin završetak. `InTransit_Arrival` i `InTransit_Departure` označavaju čvorište u Hong Kongu, a `turck transferring（卡车运输中）` (pravopis JCEX-a) paket u kamionu. Nakon predaje dolaze vlastiti redci dostavnog prijevoznika: USPS-ovi na engleskom, poput `Departed USPS Regional Facility`, `In Transit to Next Facility` i `ARRIVAL AT POST OFFICE` (svi „In transit“), Colissimovi na francuskom. Colissimov `Votre colis est sur son site de distribution. Nous le préparons pour le mettre en livraison.` (u lokalnom dostavnom centru, priprema se za rutu) prikazuje se kao „Out for delivery“, a `Votre colis n'a pas pu vous être remis. Il sera mis en livraison demain (hors dimanche et jours fériés).` kao „Delivery attempted“. `Package has been created and is ready for pickup at the shippers location. This is a pre-transit status event code.` samo je naljepnica dostavnog prijevoznika prije nego što ima paket: „Label created“.

Iznad redaka praćenje JCEX-a razvrstava svaki paket pod sažetu oznaku objašnjenu u napomeni: `收到信息` (čeka preuzimanje), `运输中` (u tranzitu), `到达待取` (čeka na mjestu dostave), `派送途中` (u dostavi), `投递失败` (neuspjeli pokušaj dostave), `可能异常` (mogući problem), `运输过久` (dugo u tranzitu bez dostave) ili `查询不到` (nije pronađeno praćenje).

Dvije stvari zbunjuju ljude. JCEX predaju depou dostavnog prijevoznika vodi kao dostavljenu, pa njegova stranica može označiti paket kao `已签收` (potpisano) dok ga taj prijevoznik još ima: čitajte najnovije retke. A `Arrive at the delivery point` dolazi na početku, u Kini, ne blizu vas.

## Tko dostavlja pakete JCEX

JCEX sam ne dostavlja u vašoj zemlji. Njegove stranice kažu da male pakete (do 2 kg, zrakom) dostavlja pošta, a teže ekspresne pakete pošta ili komercijalni kurir. U povijestima pročitanim na praćenju JCEX-a, USPS je dostavljao u Sjedinjenim Državama, a Colissimo, paketna služba [La Postea](carrier:la-poste), u Francuskoj.

JCEX ne objavljuje pravila za pokušaje dostave, obavijesti, mjesta preuzimanja niti koliko dugo se paket čuva: to pripada dostavnom prijevozniku, a njegovi redci u povijesti JCEX-a govore što je učinio. U jednoj francuskoj povijesti Colissimo je napisao da nije mogao dostaviti paket i da će ga ponovno odnijeti na dostavu sljedećeg dana (osim nedjelja i državnih praznika). Peek ne prikazuje vlastiti broj tog prijevoznika, pa ga zatražite od prodavača ako trebate promijeniti dostavu.

## Paket JCEX ne stiže ili praćenje stoji

**Tko postupa.** Klijenti JCEX-a su prodavači koji šalju preko njega. JCEX ne objavljuje put za reklamacije primatelja, pa za zakašnjeli, izgubljeni, oštećeni ili vraćeni paket kontaktirajte prodavača ili platformu na kojoj ste kupili.

**Još nema praćenja.** Praćenje JCEX-a prikazuje `查询不到` bez redaka i za novi tovarni list koji još nije skenirao i za broj koji ne poznaje; Peek u međuvremenu prikazuje „Waiting for JCEX“. Ako odgovor JCEX-a navede tovarni list, to ostaje do prvog skena bez zahtjeva da provjerite broj. Ako JCEX ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Na Peek računu broj se zatim ponovno provjerava samo 3 i 7 dana nakon dodavanja, a nakon 14 dana više ne, osim ako se paket osvježi ili se otvori njegova poveznica. U svakom slučaju, ako se ništa ne mijenja, provjerite broj kod prodavača. Ako je `Shipment order info received` jedini redak i dan kasnije, Peek napominje da prodavač još nije predao paket JCEX-u: pitajte prodavača kad hoće.

**Nema ažuriranja.** JCEX ne kaže nakon koliko se vremena paket broji kao `运输过久`. Ako se ništa ne miče, pitajte prodavača koji je naručio slanje i može pitati JCEX. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china); za carinska zadržavanja ili uvozne naknade, koje u EU sada uključuju naknadu za obradu od 2 € po vrsti proizvoda (dospijeva od 1. studenoga 2026.), pogledajte [paketi zadržani na carini](guide:customs).

**Dostavljeno, ali ga nema.** Provjerite dolazi li redak o dostavi od dostavnog prijevoznika, a ne iz predaje JCEX-a. Ako dolazi, pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Kontakt broj i korisnička služba JCEX

Prema podacima od 21. listopada 2026., JCEX navodi jedan skup kanala, sve u Kini:

- **Dežurna linija**: 400-887-1083, kineski servisni broj, od 9:00 do 18:00 po kineskom vremenu, od ponedjeljka do petka. Zatvoreno vikendom i državnim praznicima.
- **E-pošta**: cs@jcex.com.cn, koju podnožje stranice naziva adresom za pritužbe.
- **WeChat**: račun korisničke službe, naveden u podnožju stranice s istim radnim vremenom.
- **Sjedište**: Jiacheng International, 8th floor, Building T4, Tiehui Development Centre, 520 Jiuhe Road, Shangcheng District, Hangzhou, Zhejiang, Kina.

Stranica za kontakte navodi i poslovnice diljem Kine koje služe prodavačima te nema kontakta za primatelje u inozemstvu. Za narudžbu pitajte prodavača; za završnu dostavu dostavnog prijevoznika.

## Pratite paket JCEX pomoću Peeka

[Peek](/) odmah prepoznaje JCEX po broju `JCZ…DH` ili `JCZ…IN`, koji ne dijeli nijedan drugi prijevoznik u njegovu katalogu. Može se zalijepiti i poveznica na track.jcex.com s `?nums=` i brojem. Peek prati samo brojeve tovarnih listova JCZ od JCEX-a: za broj narudžbe zatražite od prodavača tovarni list.

Peek čita vlastito praćenje JCEX-a i prikazuje status, povijest s mjestom svakog skena na karti, vrijeme dostave i odredišnu zemlju. Prikazuje engleski tekst retka ondje gdje ga JCEX ima i retke dostavnog prijevoznika kako ih je napisao, osim točnih podudaranja poput `Delivered`, koja se pojavljuju vlastitim riječima Peeka. `Arrive at the delivery point` i predaja depou računaju se kao u tranzitu, a ne kao spremno za preuzimanje ili dostavljeno. Vrijeme svakog skena čita se prema satu koji mu daje JCEX, kineskom ili vaše zemlje, i prikazuje u vašoj vremenskoj zoni. Redci datirani nakon upita i vremenska crta koju JCEX ponekad piše unaprijed do predaje nisu skenovi: Peek ih izostavlja iz skenova i redak koji JCEX ponavlja prikazuje samo jednom. Redak koji je JCEX napisao unaprijed nikad se ne računa kao sken: ne mijenja status niti očekivani datum i ne šalje obavijest. Povijest tada počinje tekstom „JCEX’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ dok paket nije dostavljen ili vraćen, a „Show them“ ispisuje te retke sivo, svaki s „Predicted for“ i njegovim danom dok taj dan još nije došao, a s „Written in advance for“ kad prođe. Ako je jedan od njih dostava kojoj je došlo vrijeme, a nijedan sken ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „JCEX shows estimates rather than real scans. If you have any questions, contact the seller or JCEX.“

Budući da JCEX ne imenuje dostavnog prijevoznika i Peek ne čita drugi broj, Peek prati JCEX broj do kraja umjesto prebacivanja na USPS ili Colissimo, čiji skenovi stižu kroz povijest JCEX-a. Za JCEX ne prikazuje očekivani datum dostave, uslugu ni dokaz o dostavi.

Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, provjerava do svakih 10 minuta, ili svake 2 minute od 6:00 po lokalnom vremenu na dan kad paket krene na dostavu, dok odgovara vlastito praćenje JCEX-a (samo putem servisa za praćenje svaki sat, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na taj dan); inače svaki sat. Može vas obavještavati o svakom skenu, samo važnim koracima ili „Delivery only“. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Ne može umjesto vas kontaktirati JCEX ni prodavača.

## Pitanja o praćenju JCEX

### Je li JCEX pouzdan?

Da. JCEX je robna marka tvrtke Jiacheng International Logistics, osnovane 2000. u Hangzhouu u Kini, u kojoj od 2021. udio ima u Šangaju uvrštena tvrtka Huamao Logistics. Navodi da je ovlašteni pružatelj logistike za platforme poput Alibaba.com, Cainiao i DHgate.

### Što znači „Arrive at the delivery point“ kod JCEX-a?

Znači da je skladište JCEX-a u Kini zaprimilo paket. Pojavljuje se pri početku povijesti, prije leta, i nema nikakve veze s mjestom dostave blizu vas.

### Zašto JCEX kaže dostavljeno kad nemam svoj paket?

JCEX svoju predaju depou dostavnog prijevoznika vodi kao dostavljenu: redak `Delivered to warehouse, waiting to be scanned（已交仓，待扫描）` znači da ga sada ima lokalni prijevoznik. Pričekajte vlastite retke tog prijevoznika koji završavaju s `Delivered`.

### Tko dostavlja JCEX pakete u SAD-u?

U američkim povijestima pročitanim na praćenju JCEX-a dostavljao je USPS. Njegovi redci, kao `ARRIVAL AT POST OFFICE` i `out for delivery`, pojavljuju se u povijesti JCEX-a.

### Koliko dugo JCEX-u treba za dostavu?

Na svojoj liniji za male pakete JCEX prodavačima navodi 13 do 16 radnih dana do Sjedinjenih Država, 8 do 11 do Ujedinjenog Kraljevstva i 9 do 13 do Europe. Procjena trgovine za vašu narudžbu ona je kojom se treba voditi.

:::sources
- [JCEX: 全球轨迹查询平台 (praćenje)](https://track.jcex.com/) – praćenje samo na kineskom, do 100 brojeva, sažete oznake i napomene, formulacije skenova, zapaženi dostavni prijevoznici, prazan drugi broj, predaja vođena kao dostavljena
- [JCEX: 联系我们 (kontakt)](https://www.jcex.com/bangzhuzhongxin/lianxiwomen/index.html) – linija, e-pošta, radno vrijeme, sjedište, poslovnice
- [JCEX: 佳成国际物流 (početna stranica)](https://www.jcex.com/) – e-pošta za pritužbe, korisnička služba WeChat, radno vrijeme, udio Huamaoa
- [JCEX: 佳成介绍 (o nama)](https://www.jcex.com/guanyujiacheng/jiachengjieshao/index.html) – osnovano 2000., prekogranični internetski prodavači, Huamao 2021.
- [JCEX: Engleska stranica](https://enjc.jcex.com/) – Jiacheng International Logistics Co., Ltd, posluživane platforme, e-pošta za pritužbe
- [JCEX: 国际小包 (mali paketi)](https://www.jcex.com/chanpinyufuwu/guojixiaobaoyukuaidi/index.html) – do 2 kg, zrakom, dostavlja pošta, rokovi dostave
- [JCEX: 国际快递与快运 (ekspres i teret)](https://www.jcex.com/chanpinyufuwu/guojikuaiyun/1438101270410715138.html) – dostavlja pošta ili komercijalni kuriri
- [Europska komisija: Carinska reforma EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada Unije za obradu od 2 € od 1. studenoga 2026.
- [Europska komisija: Smjernice o carini od 3 EUR i naknadi Unije za obradu](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po vrsti proizvoda prodanog na daljinu bez obzira na vrijednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek prikazuje, oblik broja, redci skladišta i predaje, formulacije skenova, proslijeđeni redci USPS-a i Colissima, unaprijed upisani redci
:::
