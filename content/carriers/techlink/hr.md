---
title: Techlink praćenje: ZHPHD brojevi, statusi i pomoć
description: Pratite paket Techlink (智禾) iz Kine: kako izgleda ZHPHD broj, što znače skeniranja, tko dostavlja i što učiniti kad praćenje stane.
slug: techlink-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-01
---

Techlink (智禾国际物流, Zhihe International Logistics) logistička je tvrtka iz Shenzhena koja šalje pakete iz Kine u Europu i Ameriku za internetske prodavače. Njezini brojevi počinju sa ZHPHD i završavaju na ML: unesite svoj na Techlinkovoj stranici za praćenje, www.techlinksz.cn/trajectory, ili u polje iznad. Trgovina koja je poslala vašu narudžbu daje vam broj uz podatke o slanju.

## Broj za praćenje Techlink: kako izgleda

Techlink ne objavljuje format broja. Njegove tovarne liste imaju 19 znakova: ZHPHD, šest znamenki koje se čitaju kao datum (godina, mjesec, dan), još šest znamenki i ML. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `ZHPHD260101000000ML` | ZHPHD, datum, šest znamenki, ML: tovarni list Techlinka. |
| `ZHPHD261301000000ML` | Mjesec 13 nije datum: nije oblik Techlinka. Provjerite postoji li tipfeler. |
| `RR482910576CN` | Dva slova, devet znamenki i CN: broj [China Posta](carrier:china-post), a ne Techlinka. |

Mala slova i razmaci nisu važni kada lijepite broj u Peek. Ako imate broj drukčijeg oblika, pogledajte [formate brojeva za praćenje](guide:tracking-number-formats).

**Gdje ga pronaći.** Kupci Techlinka su prodavači. Njegova početna stranica navodi da njegove linije za male pakete prema Europi i Americi služe prodavačima na Amazonu, Walmartu i „TK“ te neovisnim web-trgovinama. Ne spominje AliExpress, Temu ni Shein. Prodavač naručuje prijevoz i prosljeđuje broj, obično u e-poruci o slanju ili na stranici vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number).

## Objašnjenje statusa praćenja Techlink

Stranica za praćenje Techlinka prima do 40 brojeva odjednom, po jedan u retku ili odvojenih zarezima. Stranica ostaje na kineskom i nakon što prebacite izbornik na engleski. Za svaki broj prikazuje zadnje skeniranje, broj skeniranja (`条轨迹`, „skeniranja“) te države polazišta i odredišta na kineskom. Kliknite redak ili `展开全部` („proširi sve“) da biste vidjeli svako skeniranje s vremenom i mjestom.

Obojeni znak ispred svakog broja sažima zadnje skeniranje: ▤ u skladištu Techlinka, ➤ na putu ili u dostavi, zelena ✓ dostavljeno, crveni ! problem poput neuspjele dostave, a ? ništa nije pronađeno.

Techlink ne objavljuje popis svojih skeniranja. Svako bilježi na engleskom i kineskom, s vremenom i za većinu s državom. Reci dosad viđeni na njegovu alatu za praćenje:

| Techlink navodi | Što to znači za vas |
| --- | --- |
| `Parcel electronic information received` (收到电子信息) | Prodavač je poslao Techlinku podatke o narudžbi. Techlink još nema sam paket. |
| `Parcel has been received and processed at original facility` (仓库入库) | Paket je zaprimljen i obrađen u skladištu Techlinka u Kini. |
| `Parcel has been packed and is ready for outbound shipping` (包裹装箱) | Zapakiran je za međunarodnu liniju i uskoro napušta Kinu. |
| `Departed from the original facility` | Napustio je skladište Techlinka u Kini. |
| `Export customs declaration completed` | Izvozna carinska deklaracija kontinentalne Kine, zabilježena nakon što je paket napustio skladište. Paket nije zadržan na carini. |
| `Parcel is in transit to origin airport` | Na cesti u Kini, od skladišta prema polaznoj zračnoj luci. |
| `Depart from the original airport` | Let je poletio iz zračne luke u Kini. |
| `Arrive at the destination airport` | Let je sletio u odredišnu zemlju. Slijedi uvozno carinjenje. |
| `Shipment Received at Facility` | Stigao je u čvorište u odredišnoj zemlji nakon leta. |
| `Your shipment has arrived at sorting center` | Nalazi se u sortirnom centru u odredišnoj zemlji nakon leta. |
| `Your shipment has been processed at sorting center and ready for shipping` | Taj ga je sortirni centar razvrstao za sljedeću dionicu. |
| `Your shipment has departed from the transit origin` | Napustio je taj sortirni centar prema sljedećoj dionici. |
| `In transit, it is currently in transit to the next facility` | Na putu je između dvaju objekata u odredišnoj zemlji. |
| `The parcel has been successfully picked up and is being prepared for transportation.` | Za paket u Australiju: J&T Express Australia preuzeo ga je od Techlinka nakon leta. Može slijediti broj korisničke službe J&T-a. |
| `The parcel is dispatched from the transit center to the next destination` | Skeniranje J&T Express Australije: napustio je tranzitni centar prema sljedećoj dionici. |
| `The parcel arrives at the distribution center and is prepared for transport to the next destination.` | Skeniranje J&T Express Australije: u distribucijskom je centru i priprema se za sljedeću dionicu. |

U Peeku je status paketa „Label created“ nakon prvog retka, „Received by carrier“ nakon drugog i „In transit“ nakon bilo kojega od ostalih.

Za broj koji ne poznaje stranica prikazuje `查询不到轨迹` („praćenje nije pronađeno“), `未知 → 未知` (nepoznate države) i `暂无最新轨迹` („još nema zadnjeg skeniranja“).

## Tko dostavlja pakete Techlink

Techlink to ne navodi. Njegova početna stranica opisuje linije od vrata do vrata: zračni prijevoz iz Kine, carinjenje putem vlastite inozemne tvrtke osnovane 2023. godine i dostavu preko vlastitih računa kod dostavljača u odredišnoj zemlji. Nijednoga od tih dostavljača ne imenuje na svojoj stranici, a ni praćenje ne daje ime dostavljača. U Italiji, međutim, povijesti koje je Peek pročitao pokazuju pakete koji idu preko [iMilea](carrier:imile): Techlinkovo praćenje prenosi retke iMilea koji počinju nazivom centra u zagradama, kao u `【Milan center】Parcel shipped to【VEN 07】.` U Australiji [J&T Express Australia](carrier:j-and-t-au) preuzima pakete od Techlinka nakon leta: njegova se skeniranja u Techlinkovoj povijesti pojavljuju od `The parcel has been successfully picked up and is being prepared for transportation.` (vidi tablicu iznad). U Sjedinjenim Američkim Državama Techlink prenosi skeniranja [YWE-a](carrier:ywe), koji ondje dostavlja dio paketa, poput `Parcel departed from Facility.` i `Parcel received by local Facility.` (njegova dostavna stanica), sve do `Parcel is out for delivery.` ili neuspjele dostave.

Zapisi njegova alata za praćenje mogu sadržavati vlastiti broj dostavljača koji isporučuje paket, ali bez njegova naziva, a Techlinkova stranica nema polje za njega. Kad znate koji dostavljač dostavlja, njegovo praćenje ima ostatak, a vrijede njegova pravila za pokušaje dostave, obavijesti, preuzimanje i rok čuvanja. Techlink ne objavljuje nijedno od njih.

Techlinkova ekspresna usluga od vrata do vrata dolazi s plaćenom carinom (DDP) ili bez plaćene carine (DDU). Koju je opciju prodavač odabrao odlučuje hoće li uvozne pristojbe pasti na vas: pogledajte [pakete zadržane na carini](guide:customs).

## Paket Techlink ne stiže ili je praćenje stalo

**Samo `Parcel electronic information received`.** Prodavač je najavio paket, ali on još nije stigao u Techlinkovo skladište. Ako se nekoliko dana ništa ne pojavi, pitajte prodavača je li poslan.

**Zapelo nakon `Arrive at the destination airport`.** Let je sletio u vašu zemlju. Slijede uvozno carinjenje i predaja lokalnom dostavljaču, što može donijeti dane bez skeniranja. Nakon ovog retka Techlinkov je alat za praćenje dosad prikazivao samo korake unutar odredišne zemlje: čvorište, sortirni centar i put dalje iz njega — pet redaka koji počinju sa `Shipment Received at Facility` u tablici iznad — te za neke pakete vlastita skeniranja dostavljača koji isporučuje njegovim riječima, sve do `Parcel is out for delivery.`, dostave ili neuspjele dostave. Ako i dalje nema novosti, pitajte prodavača koji dostavljač dostavlja u vašoj zemlji i zatražite njegov broj. Više u člancima [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Ništa nije pronađeno.** Provjerite broj s prodavačem: broj ZHPHD ima točno 19 znakova. Paket koji je prodavač tek najavio možda također još ništa ne prikazuje.

**Izgubljeno, oštećeno ili dostavljeno ali ga nema.** Techlink ne objavljuje postupak reklamacije za primatelje. Ugovor s Techlinkom ima prodavač, stoga zatražite od prodavača ili prodajne platforme povrat novca ili novi paket. Pogledajte [izgubljene pakete](guide:lost-parcel) i [dostavljeno, ali nije primljeno](guide:delivered-not-received); za narudžbu s Amazona [praćenje narudžbi Amazon](guide:amazon-orders).

## Kontaktni broj i korisnička služba Techlink

Stranica Techlinka, www.techlinksz.cn, ne navodi telefonski broj, adresu e-pošte ni adresu ureda. Poveznica 联系我们 (kontaktirajte nas) ne vodi nikamo, a stranica nema chat ni obrazac za kontakt.

Za sve u vezi s narudžbom pitajte prodavača. Za problem s dostavom u vašoj zemlji obratite se lokalnom dostavljaču kad doznate koji je.

## Praćenje paketa Techlink pomoću Peeka

[Peek](/) za broj ZHPHD odmah imenuje Techlink: nijedan drugi dostavljač u njegovu katalogu ne koristi taj oblik. Ne postoji Techlinkova poveznica za lijepljenje jer njegova stranica za praćenje ne stavlja broj u adresu.

Peek čita Techlinkov vlastiti alat za praćenje, isti onaj kojim se služi njegova stranica, te prikazuje status, svako skeniranje s njegovom državom i odredišnu zemlju. Techlinkovi engleski reci prikazuju se onako kako ih piše. Njegova vlastita skeniranja u Kini i svako skeniranje u inozemstvu koje počinje nazivom centra u zagradama (`【…】`) čitaju se po kineskom vremenu; skeniranja J&T Express Australije za paket u Australiju po vremenu u Sydneyu bez obzira na to u kojoj je saveznoj državi skladište; svako drugo skeniranje po vremenu svoje zemlje. Peek svako prikazuje u vremenskoj zoni vašeg uređaja. Techlink ne daje očekivani datum dostave, masu ni naziv usluge, pa Peek ne prikazuje ništa od toga.

Kada zapis Techlinka sadrži broj dostavljača koji isporučuje, Peek gleda njegov oblik. Međunarodni broj poštanske pošiljke (dva slova, devet znamenki, dva slova) upućuje na poštu odredišne zemlje; broj koji u katalogu Peeka koristi samo jedan dostavljač upućuje na tog dostavljača. Kada Peek čita vlastito praćenje tog dostavljača, pita ga i prebacuje se na njega čim prikaže napredak barem jednako svjež kao Techlink. Paket zadržava svoj broj ZHPHD i prikazuje drugi broj uz njega. Inače Peek ostaje na Techlinkovu praćenju, čiji dosad viđeni reci završavaju kod `Arrive at the destination airport` ili nekoliko koraka poslije u odredišnoj zemlji: očekujte da povijest ondje završi.

Dok imate otvoren paket, ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada izlazi na dostavu do svake 2 minute, dok god odgovara Techlinkovo vlastito praćenje (samo putem servisa za praćenje svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na taj dan); inače jednom na sat. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava jednom na sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Za obavijesti odaberite „Every scan“, „Important steps“ ili „Delivery only“. Ne može umjesto vas kontaktirati Techlink ni prodavača.

## Pitanja o praćenju Techlink

### Što je Techlink?

Techlink je 智禾国际物流(深圳)有限公司, Zhihe International Logistics (Shenzhen), tvrtka koja šalje pakete iz Kine za internetske prodavače, s linijama za male pakete prema Europi i Americi. Njezina je stranica www.techlinksz.cn.

### Što je broj za praćenje ZHPHD?

Tovarni list Techlinka: ZHPHD, šest znamenki koje se čitaju kao datum, još šest znamenki i ML. Pratite ga na Techlinkovoj stranici za praćenje ili u Peeku, koji ga odmah prepoznaje.

### Tko dostavlja pakete Techlink?

Dostavljač u vašoj zemlji kojega Techlink ne imenuje; u Italiji je njegovo praćenje prenosilo skeniranja iMilea, u SAD-u YWE-a, a u Australiji J&T Express Australije, koji preuzima pakete nakon leta. Njegovo praćenje može sadržavati broj tog dostavljača bez imena, stoga pitajte prodavača o kojem je dostavljaču riječ ili prepustite Peeku da prati broj kada njegov oblik otkriva dostavljača.

### Zašto je moje praćenje Techlink stalo?

Dosad viđena skeniranja na Techlinkovu praćenju završavaju kad let sleti u vašu zemlju (`Arrive at the destination airport`) ili nekoliko koraka poslije, u tamošnjem čvorištu ili sortirnom centru ili na putu između dvaju objekata (`In transit, it is currently in transit to the next facility`); za neke pakete Techlink prenosi i skeniranja dostavljača koji isporučuje, sve do `Parcel is out for delivery.`, dostave ili neuspjele dostave. Ono što se događa nakon predaje vidi se na praćenju lokalnog dostavljača, pa zatražite od prodavača tog dostavljača i njegov broj te se javite prodavaču ako paket kasni.

:::sources
- [Techlink: 智禾官网 (početna)](http://www.techlinksz.cn/) – naziv tvrtke, linije za male pakete prema Europi i Americi, Amazon, Walmart, TK i neovisne trgovine, DDU i DDP od vrata do vrata, carinjenje u inozemstvu i tvrtka iz 2023., dostavni računi na odredištu, poveznica za kontakt bez odredišta
- [Techlink: 轨迹跟踪 (praćenje)](http://www.techlinksz.cn/trajectory) – do 40 brojeva, kineska stranica, države, znakovi statusa, odgovor za nepoznati broj
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja ZHPHD, tekstovi skeniranja na engleskom i kineskom, reci iMilea u Italiji, preuzimanje J&T Express Australije u Australiji, skeniranja YWE-a u SAD-u, odgovori praćenja i broj dostavljača koji isporučuje, što Peek prikazuje
:::
