---
title: 4PX praćenje: brojevi, statusi i kontakt
description: Pratite 4PX paket iz Kine: kako izgleda 4PX broj, šta znači svaki status, ko dostavlja poslednju milju i kome se obratiti kada praćenje stane.
slug: 4px-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-03
---

4PX (递四方速递, 4PX Express Co., Ltd.) je prekogranična logistička kompanija sa sedištem u Šendženu u Kini, koja šalje pakete u inostranstvo za onlajn prodavce i predaje ih prevozniku u Vašoj zemlji za završnu dostavu. Broj pratite na sopstvenom sajtu kompanije 4PX, [track.4px.com](https://track.4px.com/), ili u polju iznad. Broj dobijate od prodavnice ili platforme na kojoj ste kupovali, u podacima o dostavi Vaše porudžbine.

## Broj za praćenje 4PX: kako izgleda

4PX ne objavljuje primer broja; njegov sajt prihvata od 5 do 50 slova i cifara. Uobičajeni oblici, sa izmišljenim ciframa:

| Broj | Čiji je |
| --- | --- |
| `4PX1234567890128CN` | 4PX, zatim 13 cifara pa CN: sopstveni broj kompanije 4PX. |
| `LP1234567890123CN` | LP, 13 cifara i CN: verovatno 4PX. |
| `LP12345678901234` | LP i 14 cifara, bez CN: [Cainiao](carrier:cainiao), logistička referenca AliExpressa. |
| `RR000000005GB` | [Broj poštanske pošiljke](guide:tracking-number-formats) koji se završava oznakom zemlje: pošta te zemlje, ovde Royal Mail. |
| `YT1234567890123456` | Nije 4PX nego [YunExpress](carrier:yunexpress). |

Peek prihvata i mala slova i razmake. Stranica rezultata 4PX može da prikaže dva broja: „4PX Order No.” i „Tracking No.”, koji pripada prevozniku koji dostavlja u Vašoj zemlji. Prodavnica može da Vam pošalje taj lokalni broj umesto broja kompanije 4PX; sajt 4PX odgovara i na deo njih.

## Objašnjenje statusa praćenja 4PX

Redovi skeniranja kompanije 4PX obično su na engleskom, a sajt može da ih prevede na pojednostavljeni kineski ili prikaže izvorni tekst. Redovi koje primaoci vide, redosledom kojim ih paket prolazi:

| 4PX navodi | Šta to znači za Vas |
| --- | --- |
| `Parcel information received` | Prodavac je kreirao pošiljku. 4PX još nema paket. |
| `4px received shipment.` | 4PX je primio paket u svoje skladište. |
| `Shipment arrived at facility and measured.` | Izmeren u objektu kompanije 4PX. |
| `Hand over to airline.` | Predat avio-kompaniji za let u inostranstvo. |
| `Arrival to the destination airport` | Sleteo je u Vašu zemlju. |
| `Customs clearance agent received the shipment in destnation country.` | Na carini u Vašoj zemlji (greška u kucanju je od samog 4PX-a). |
| `Released from customs: customs cleared.` | Carinjenje je završeno; paket ide dalje. |
| `In transit, it's progressing through post network` | Kod lokalnog je prevoznika. |
| `Out for delivery` | Kod kurira, na putu ka Vama. |
| `Delivery attempt unsuccessful` | Kurir nije uspeo da ga uruči. |
| `Delivered, in/at mailbox` | Dostavljeno u Vaše poštansko sanduče. |

`Shipping information received`, `Waybill generated`, `Shipping label created` i `Advance notice - package information received.` znače isto što i prvi red. `Shipping label created, usps awaiting item` znači da postoji USPS nalepnica i da USPS još nije skenirao paket; nastavak „usps awaiting item” može da stoji i iza kasnijih redova.

Pored skeniranja, 4PX svaki paket svrstava pod jednu sažetu oznaku. `receive forecast` je najava: 4PX ima porudžbinu, ali još ne i paket. `In Transit` obuhvata sve od skladišta do završne dostave. `Arrived for Pickup` znači da paket čeka na mestu za preuzimanje. `Exception` pokriva nedostupnog primaoca, pogrešnu adresu, odbijanje, oštećenje, gubitak, paket nepreuzet na vreme, kašnjenje, neuspešan prvi pokušaj ili carinske probleme. `Suspected return` znači da bi ga dostavni prevoznik mogao vratiti. `Trajectory stalled` znači 15 dana bez ažuriranja, a `No Data Found` znači da 4PX ne pronalazi ništa pod tim brojem: možda je pogrešno upisan ili još nema zapisa.

## Dostava, preuzimanje i neuspela dostava 4PX

4PX ne dostavlja sam do Vaših vrata. Njegov sajt navodi da se paket „predaje dostavnoj kompaniji u odredišnoj zemlji”, na primer [Royal Mailu](carrier:royal-mail) u Ujedinjenom Kraljevstvu ili [USPS-u](carrier:usps) u SAD. Kada se to desi, okvir „Terminal Service Provider” na stranici rezultata daje kontakt podatke i sajt te kompanije.

Broj pokušaja, obaveštenja, ponovno zakazivanje i rok čuvanja zavise od pravila tog prevoznika, ne od 4PX-a: 4PX ne objavljuje nikakva pravila. Napomena uz `Arrived for Pickup` traži da paket preuzmete „što je pre moguće kako biste izbegli da ga pružalac usluga vrati”. Posle `Delivery attempt unsuccessful`, upotrebite „Tracking No.” i kontakt iz tog okvira da kod lokalnog prevoznika dogovorite novu dostavu ili preuzimanje.

## 4PX paket se ne ažurira, izgubljen je ili vraćen

**Još nema praćenja.** Sajt 4PX navodi: „Trenutno nema traga Vašem paketu. Molimo strpljivo sačekajte ili kontaktirajte trgovca da proverite status dostave.” `No Data Found` može značiti i pogrešno upisan broj.

**Stoji danima.** Posle 15 dana bez skeniranja, 4PX svrstava paket pod `Trajectory stalled` i navodi da bi mogao biti izgubljen ili u kašnjenju, ili da prevoznik nije uneo svoja skeniranja. Prvo proverite praćenje lokalnog prevoznika sa brojem „Tracking No.”. Više u vodiču [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Dostavljeno, ali ga nema.** Napomena kompanije 4PX pod `Successful delivery` traži da kontaktirate korisničku službu radi potvrde. Počnite od lokalnog prevoznika koji je izvršio dostavu: pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Vraćeno ili izgubljeno.** 4PX ne objavljuje postupak ni rok reklamacije za primaoce, a njegovi sajtovi povrate i reklamacije opisuju kao usluge za prodavce. Prodavnica ili platforma ima ugovor sa 4PX-om, pa od nje tražite povraćaj novca ili novi paket, a lokalnog prevoznika pitajte za sve što se dogodilo pri dostavi.

## Korisnička služba i kontakt broj 4PX

Provereno 11. oktobra 2026., sajt za praćenje 4PX navodi jedan kontakt za sve pod Help, Contact Us:

- **Telefon**: 0755-23508000, broj u Šendženu u Kini (+86 755 2350 8000 iz inostranstva). Radno vreme ni jezici nisu navedeni.
- **Imejl**: track@4px.com.
- **Adresa**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX ne navodi kontakt za primaoce u Ujedinjenom Kraljevstvu, Irskoj, SAD ni bilo kojoj drugoj zemlji. Za sve u vezi sa porudžbinom brža je prodavnica; za završnu dostavu obratite se lokalnom prevozniku iz okvira „Terminal Service Provider”.

## Praćenje 4PX paketa putem Peeka

[Peek](/) odmah prepoznaje broj oblika `4PX…CN`. Za LP broj koji se završava sa CN aplikacija prikazuje „Checking tracking services…”, a zatim „4PX has this parcel.” kada ga 4PX prepozna; ako ne, izaberite prevoznika dugmetom „Change”. Link sa track.4px.com sa `#/result/0/` i brojem čita se kao 4PX bez obzira koji broj sadrži, pa radi i za lokalni „Tracking No.”. Porudžbine sa više paketa idu preko univerzalnih servisa za praćenje.

Peek čita 4PX na engleskom i prikazuje status, istoriju sa lokacijom svakog skeniranja na mapi, vreme dostave, odredišnu zemlju i lokalnog prevoznika sa njegovim brojem kada je taj prevoznik na Peekovoj listi (na primer USPS). Paket se tada može pratiti tamo čim pokaže noviji napredak. `Out for delivery`, `Delivery attempt unsuccessful` i red u kome piše samo `In transit` prikazuju se sopstvenim rečima Peeka; ostali redovi onako kako ih piše 4PX. 4PX ne daje očekivani datum dostave ni težinu.

Vremena skeniranja čitaju se u vremenskim zonama kompanije 4PX — skeniranje bez zone po lokalnom satu tog mesta — i prikazuju u vremenskoj zoni Vašeg uređaja. Dok imate paket otvoren, ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada paket krene u dostavu do svake 2 minute, sve dok odgovara sopstveni sistem 4PX-a; inače svakog sata. Putem servisa za praćenje proverava svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan dostave pod istim uslovom. Kada drugi prevoznik preuzme dostavu, Peek nastavlja ritmom dostavnog prevoznika. Može Vas obaveštavati o svakom skeniranju, samo važnim koracima ili opcijom „Delivery only”. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Ne može da kontaktira 4PX ni prodavnicu umesto Vas.

## Pitanja o praćenju 4PX

### Gde je sedište kompanije 4PX?

U Šendženu u Kini: njen sajt za praćenje navodi 4PX Express Co., Ltd. u BaoAn District, ShenZhen. 4PX navodi da je osnovan 2004. godine.

### Da li je 4PX pouzdan?

Da, 4PX je etablirana kineska logistička kompanija koja vodi sopstveni globalni sajt za praćenje i, zajedno sa Cainiaom, logistički park u Dongguanu. Ako sajt prikazuje `No Data Found`, 4PX navodi da broj može biti pogrešan ili još nije ažuriran: proverite ga, pa pitajte prodavnicu.

### Šta znači „Parcel information received” za 4PX paket?

Prodavac je kreirao pošiljku i poslao njene podatke, ali 4PX još nije primio paket. Sledeći korak, poput `4px received shipment.`, dolazi kada paket stigne u skladište kompanije 4PX.

### Koliko dugo traje dostava sa 4PX?

4PX ne objavljuje rokove dostave za primaoce, pa se ravnajte prema proceni koju prodavnica ili platforma prikazuje za Vašu porudžbinu. Ako se ništa ne pomeri 15 dana, 4PX paket smatra zaustavljenim.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – pravila brojeva, sažete oznake, prevod, okvir Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – napomene oznaka, predaja lokalnom prevozniku, poruka bez traga
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, imejl, adresa
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamacije
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – kompanija i usluge za prodavce
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – povrati kao usluga za prodavce
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – osnovano 2004.
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – logistički park Cainiao i 4PX
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek prikazuje
:::
