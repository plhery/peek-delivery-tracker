---
title: Techlink praćenje: ZHPHD brojevi, statusi i pomoć
description: Pratite paket Techlink (智禾) iz Kine: kako izgleda ZHPHD broj, šta znače skeniranja, ko dostavlja i šta uraditi kada praćenje stane.
slug: techlink-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) logistička je kompanija iz Šendžena koja šalje pakete iz Kine u Evropu i Ameriku za onlajn prodavce. Njeni brojevi počinju sa ZHPHD i završavaju se na ML: unesite svoj na Techlink stranici za praćenje, www.techlinksz.cn/trajectory, ili u polje iznad. Prodavnica koja je poslala vašu porudžbinu daje broj uz podatke o slanju.

## Broj za praćenje Techlink: kako izgleda

Techlink ne objavljuje format broja. Njegovi tovarni listovi imaju 19 znakova: ZHPHD, šest cifara koje se čitaju kao datum (godina, mesec, dan), još šest cifara i ML. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, datum, šest cifara, ML: tovarni list Techlink-a. |
| `ZHPHD261301000000ML` | Mesec 13 nije datum: nije oblik Techlink-a. Proverite da li ima greške u kucanju. |
| `RR482910576CN` | Dva slova, devet cifara i CN: broj [China Post-a](carrier:china-post), a ne Techlink-a. |

Mala slova i razmaci nisu važni kada nalepite broj u Peek. Ako imate broj drugačijeg oblika, pogledajte [formati brojeva za praćenje](guide:tracking-number-formats).

**Gde ga pronaći.** Klijenti Techlink-a su prodavci. Njegova početna stranica navodi da njegove linije za male pakete ka Evropi i Americi služe prodavcima na Amazonu, Walmartu i „TK”, kao i samostalnim internet prodavnicama. Ne pominje AliExpress, Temu ni Shein. Prodavac zakazuje slanje i prosleđuje broj, obično u mejlu o slanju ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete svoj broj za praćenje](guide:find-tracking-number).

## Objašnjenje statusa praćenja Techlink

Stranica za praćenje Techlink-a prima do 40 brojeva odjednom, po jedan u redu ili odvojenih zarezima. Stranica ostaje na kineskom čak i kada prebacite meni na engleski. Za svaki broj prikazuje poslednje skeniranje, broj skeniranja (`条轨迹`, „skeniranja”) i zemlje polaska i odredišta na kineskom. Kliknite na njegov red ili na `展开全部` („proširi sve”) da biste videli svako skeniranje sa vremenom i mestom.

Obojeni znak ispred svakog broja sažima poslednje skeniranje: ▤ u skladištu Techlink-a, ➤ na putu ili na dostavi, zelena ✓ isporučeno, crveni ! problem poput neuspele dostave, a ? ništa nije pronađeno.

Techlink ne objavljuje spisak svojih skeniranja. Svako beleži na engleskom i kineskom, sa vremenom i za većinu sa zemljom. Redovi do sada viđeni u njegovom sistemu za praćenje:

| Techlink navodi | Šta to znači za vas |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Prodavac je poslao Techlink-u podatke o porudžbini. Techlink još nema sam paket. |
| `Parcel has been received and processed at original facility` (仓库入库) | Paket je primljen i obrađen u skladištu Techlink-a u Kini. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Upakovan je za međunarodnu liniju i uskoro napušta Kinu. |
| `Departed from the original facility` | Napustio je skladište Techlink-a u Kini. |
| `Export customs declaration completed` | Izvozna carinska deklaracija kontinentalne Kine, zabeležena pošto je paket napustio skladište. Paket nije zadržan na carini. |
| `Parcel is in transit to origin airport` | Na putu kroz Kinu, od skladišta ka polaznom aerodromu. |
| `Depart from the original airport` | Let je poleteo sa aerodroma u Kini. |
| `Arrive at the destination airport` | Let je sleteo u zemlju odredišta. Sledi uvozno carinjenje. |
| `Shipment Received at Facility` | Stigao je u čvorište u zemlji odredišta posle leta. |
| `Your shipment has arrived at sorting center` | Nalazi se u sortirnom centru u zemlji odredišta posle leta. |
| `Your shipment has been processed at sorting center and ready for shipping` | Taj sortirni centar ga je razvrstao za sledeću deonicu. |
| `Your shipment has departed from the transit origin` | Napustio je taj sortirni centar ka sledećoj deonici. |
| `In transit, it is currently in transit to the next facility` | Na putu je između dva objekta u zemlji odredišta. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Za paket ka Australiji: J&T Express Australia ga je preuzeo od Techlink-a posle leta. Može da sledi broj korisničke službe J&T-a. |
| `The parcel is dispatched from the transit center to the next destination` | Skeniranje J&T Express Australia: napustio je tranzitni centar ka sledećoj deonici. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Skeniranje J&T Express Australia: nalazi se u distributivnom centru i priprema se za sledeću deonicu. |

U Peek-u je status paketa „Label created” posle prvog reda, „Received by carrier” posle drugog i „In transit” posle bilo kog od ostalih.

Za broj koji ne poznaje, stranica prikazuje `查询不到轨迹` („praćenje nije pronađeno”), `未知 → 未知` (nepoznate zemlje) i `暂无最新轨迹` („još nema poslednjeg skeniranja”).

## Ko dostavlja pakete Techlink

Techlink to ne navodi. Njegova početna stranica opisuje linije od vrata do vrata: avionski prevoz iz Kine, carinjenje preko sopstvene firme u inostranstvu, osnovane 2023. godine, i dostavu preko sopstvenih naloga kod prevoznika u zemlji odredišta. Nijednog od tih prevoznika ne imenuje na svom sajtu, a ni praćenje ne daje ime prevoznika. U Italiji, međutim, istorije koje je Peek pročitao pokazuju pakete koji idu preko [iMile-a](carrier:imile): praćenje Techlink-a prosleđuje redove iMile-a koji počinju nazivom centra u zagradama, kao u `【Milan center】Parcel shipped to【VEN 07】.` U Australiji [J&T Express Australia](carrier:j-and-t-au) preuzima pakete od Techlink-a posle leta: njegova skeniranja pojavljuju se u istoriji Techlink-a od `The parcel has been successfully picked up and is being prepared for transportation.` (pogledajte tabelu iznad). U Sjedinjenim Američkim Državama Techlink prosleđuje skeniranja [YWE-a](carrier:ywe), koji tamo dostavlja deo paketa, kao što su `Parcel departed from Facility.` i `Parcel received by local Facility.` (njegova dostavna stanica), sve do `Parcel is out for delivery.` ili neuspele dostave.

Zapisi njegovog sistema za praćenje mogu da sadrže sopstveni broj dostavnog prevoznika, ali bez njegovog naziva, a stranica Techlink-a nema polje za njega. Kada znate koji prevoznik dostavlja, njegovo praćenje ima ostatak, a važe njegova pravila za pokušaje dostave, obaveštenja, mesta preuzimanja i rok čuvanja. Techlink ne objavljuje nijedno od njih.

Ekspresna usluga Techlink-a od vrata do vrata dolazi sa plaćenom carinom (DDP) ili bez plaćene carine (DDU). Koju je opciju prodavac odabrao odlučuje da li uvozne dažbine mogu da padnu na vas: pogledajte [paketi zadržani na carini](guide:customs).

## Paket Techlink ne stiže ili praćenje stoji

**Samo `Parcel electronic information received`.** Prodavac je najavio paket, ali on još nije stigao u skladište Techlink-a. Ako nekoliko dana ništa ne usledi, pitajte prodavca da li je poslat.

**Zaglavljeno posle `Arrive at the destination airport`.** Let je sleteo u vašu zemlju. Slede uvozno carinjenje i predaja lokalnom prevozniku, što može doneti dane bez skeniranja. Posle ovog reda sistem Techlink-a je do sada prikazivao samo korake unutar zemlje odredišta: čvorište, sortirni centar i put dalje iz njega — pet redova koji počinju sa `Shipment Received at Facility` u tabeli iznad — a za neke pakete i sopstvena skeniranja dostavnog prevoznika njegovim rečima, sve do `Parcel is out for delivery.`, isporuke ili neuspele dostave. Ako i dalje nema novosti, pitajte prodavca koji prevoznik dostavlja u vašoj zemlji i tražite njegov broj. Više o tome u člancima [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Ništa nije pronađeno.** Proverite broj sa prodavcem: broj ZHPHD ima tačno 19 znakova. Paket koji je prodavac tek najavio takođe možda još ništa ne prikazuje.

**Izgubljeno, oštećeno ili isporučeno ali ga nema.** Techlink ne objavljuje postupak reklamacije za primaoce. Ugovor sa Techlink-om ima prodavac, zato tražite od prodavca ili prodajne platforme povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [isporučeno, ali nije primljeno](guide:delivered-not-received); za porudžbinu sa Amazona [praćenje porudžbina Amazon](guide:amazon-orders).

## Kontakt telefon i korisnička podrška Techlink

Sajt Techlink-a, www.techlinksz.cn, ne navodi broj telefona, imejl adresu ni adresu kancelarije. Link 联系我们 (kontaktirajte nas) ne vodi nikuda, a sajt nema čet ni formular za kontakt.

Za sve u vezi sa porudžbinom pitajte prodavca. Za problem sa dostavom u vašoj zemlji obratite se lokalnom prevozniku čim saznate koji je.

## Praćenje paketa Techlink pomoću aplikacije Peek

[Peek](/) za broj ZHPHD odmah imenuje Techlink: nijedan drugi prevoznik u njegovom katalogu ne koristi taj oblik. Nema linka Techlink-a za lepljenje jer njegova stranica za praćenje ne stavlja broj u adresu.

Peek čita sopstveni sistem za praćenje Techlink-a, isti onaj koji koristi njegova stranica, i prikazuje status, svako skeniranje sa njegovom zemljom i zemlju odredišta. Engleski redovi Techlink-a prikazuju se onako kako ih piše. Njegova sopstvena skeniranja u Kini i svako skeniranje u inostranstvu koje počinje nazivom centra u zagradama (`【…】`) čitaju se po kineskom vremenu; skeniranja J&T Express Australia za paket ka Australiji po vremenu u Sidneju bez obzira na to u kojoj je saveznoj državi skladište; svako drugo skeniranje po vremenu svoje zemlje. Peek svako prikazuje u vremenskoj zoni vašeg uređaja. Techlink ne daje očekivani datum dostave, težinu ni naziv usluge, pa Peek ne prikazuje ništa od toga.

Kada zapis Techlink-a sadrži broj dostavnog prevoznika, Peek gleda njegov oblik. Međunarodni broj poštanske pošiljke (dva slova, devet cifara, dva slova) upućuje na poštu zemlje odredišta; broj koji u katalogu Peek-a koristi samo jedan prevoznik upućuje na tog prevoznika. Kada Peek čita sopstveno praćenje tog prevoznika, pita ga i prebacuje se na njega čim prikaže napredak bar jednako svež kao Techlink. Paket zadržava svoj broj ZHPHD i prikazuje drugi broj uz njega. Inače Peek ostaje na praćenju Techlink-a, čiji do sada viđeni redovi završavaju kod `Arrive at the destination airport` ili nekoliko koraka kasnije u zemlji odredišta: očekujte da se istorija tamo završi.

Dok držite paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada izlazi na dostavu do svaka 2 minuta, dok god odgovara sopstveno praćenje Techlink-a (samo preko servisa za praćenje na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače jednom na sat. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava jednom na sat, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Za obaveštenja izaberite „Every scan”, „Important steps” ili „Delivery only”. Ne može umesto vas da kontaktira Techlink niti prodavca.

## Pitanja o praćenju Techlink

### Šta je Techlink?

Techlink je 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), kompanija koja šalje pakete iz Kine za onlajn prodavce, sa linijama za male pakete ka Evropi i Americi. Njen sajt je www.techlinksz.cn.

### Šta je broj za praćenje ZHPHD?

Tovarni list Techlink-a: ZHPHD, šest cifara koje se čitaju kao datum, još šest cifara i ML. Pratite ga na stranici za praćenje Techlink-a ili u Peek-u, koji ga odmah prepoznaje.

### Ko dostavlja pakete Techlink?

Prevoznik u vašoj zemlji kog Techlink ne imenuje; u Italiji je njegovo praćenje prosleđivalo skeniranja iMile-a, u Sjedinjenim Američkim Državama YWE-a, a u Australiji J&T Express Australia, koji preuzima pakete posle leta. Njegovo praćenje može da sadrži broj tog prevoznika bez imena, zato pitajte prodavca o kom prevozniku je reč ili pustite Peek da prati broj kada njegov oblik otkriva prevoznika.

### Zašto je moje praćenje Techlink stalo?

Do sada viđena skeniranja na praćenju Techlink-a završavaju se kada let sleti u vašu zemlju (`Arrive at the destination airport`) ili nekoliko koraka kasnije, u tamošnjem čvorištu ili sortirnom centru ili na putu između dva objekta (`In transit, it is currently in transit to the next facility`); za neke pakete Techlink prosleđuje i skeniranja dostavnog prevoznika, sve do `Parcel is out for delivery.`, isporuke ili neuspele dostave. Ono što se dešava posle predaje vidi se na praćenju lokalnog prevoznika, pa tražite od prodavca tog prevoznika i njegov broj i obratite se prodavcu ako paket kasni.

:::sources
- [Techlink: 智禾官网 (početna)](http://www.techlinksz.cn/) – naziv kompanije, linije za male pakete ka Evropi i Americi, Amazon, Walmart, TK i samostalne prodavnice, DDU i DDP od vrata do vrata, carinjenje u inostranstvu i kompanija iz 2023., dostavni nalozi na odredištu, link za kontakt bez odredišta
- [Techlink: 轨迹跟踪 (praćenje)](http://www.techlinksz.cn/trajectory) – do 40 brojeva, kineska stranica, zemlje, znaci statusa, odgovor za nepoznati broj
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja ZHPHD, tekstovi skeniranja na engleskom i kineskom, redovi iMile-a u Italiji, preuzimanje J&T Express Australia u Australiji, skeniranja YWE-a u Sjedinjenim Američkim Državama, odgovori praćenja i broj dostavnog prevoznika, šta Peek prikazuje
:::
