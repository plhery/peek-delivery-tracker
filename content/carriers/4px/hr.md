---
title: 4PX praćenje: brojevi, statusi i kontakt
description: Pratite 4PX paket iz Kine: kako izgleda 4PX broj, što znači svaki status, tko dostavlja zadnju milju i kome se obratiti kada praćenje stane.
slug: 4px-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-03
---

4PX (递四方速递, 4PX Express Co., Ltd.) prekogranična je logistička tvrtka sa sjedištem u Shenzhenu u Kini, koja šalje pakete u inozemstvo za internetske prodavatelje i predaje ih prijevozniku u Vašoj zemlji za završnu dostavu. Broj pratite na vlastitoj stranici tvrtke 4PX, [track.4px.com](https://track.4px.com/), ili u polju iznad. Broj dobivate od trgovine ili platforme u kojoj ste kupovali, u podacima o dostavi Vaše narudžbe.

## Broj za praćenje 4PX: kako izgleda

4PX ne objavljuje ogledni broj; njegova stranica prihvaća od 5 do 50 slova i znamenki. Uobičajeni oblici, s izmišljenim znamenkama:

| Broj | Čiji je |
| --- | --- |
| `4PX1234567890128CN` | 4PX, zatim 13 znamenki pa CN: vlastiti broj tvrtke 4PX. |
| `LP1234567890123CN` | LP, 13 znamenki i CN: vjerojatno 4PX. |
| `LP12345678901234` | LP i 14 znamenki, bez CN: [Cainiao](carrier:cainiao), logistička referenca AliExpressa. |
| `RR000000005GB` | [Broj poštanske pošiljke](guide:tracking-number-formats) koji završava oznakom zemlje: pošta te zemlje, ovdje Royal Mail. |
| `YT1234567890123456` | Nije 4PX nego [YunExpress](carrier:yunexpress). |

Peek prihvaća i mala slova te razmake. Stranica rezultata tvrtke 4PX može prikazati dva broja: „4PX Order No.“ i „Tracking No.“, koji pripada prijevozniku koji dostavlja u Vašoj zemlji. Trgovina Vam može poslati taj lokalni broj umjesto broja tvrtke 4PX; stranica 4PX odgovara i na dio njih.

## Objašnjenje statusa praćenja 4PX

Retci skeniranja tvrtke 4PX obično su na engleskom, a njezina ih stranica može prevesti na pojednostavljeni kineski ili prikazati izvorni tekst. Retci koje primatelji vide, redoslijedom kojim ih paket prolazi:

| 4PX navodi | Što to znači za Vas |
| --- | --- |
| `Parcel information received` | Prodavatelj je kreirao pošiljku. 4PX još nema paket. |
| `4px received shipment.` | 4PX je zaprimio paket u svom skladištu. |
| `Shipment arrived at facility and measured.` | Izmjeren u objektu tvrtke 4PX. |
| `Hand over to airline.` | Predan zračnom prijevozniku za let u inozemstvo. |
| `Arrival to the destination airport` | Sletio je u Vašu zemlju. |
| `Customs clearance agent received the shipment in destnation country.` | Na carini u Vašoj zemlji (tipfeler je od samog 4PX-a). |
| `Released from customs: customs cleared.` | Carinjenje je dovršeno; paket ide dalje. |
| `In transit, it's progressing through post network` | Kod lokalnog je prijevoznika. |
| `Out for delivery` | Kod dostavljača, na putu prema Vama. |
| `Delivery attempt unsuccessful` | Dostavljač nije uspio uručiti paket. |
| `Delivered, in/at mailbox` | Dostavljeno u Vaš poštanski sandučić. |

`Shipping information received`, `Waybill generated`, `Shipping label created` i `Advance notice - package information received.` znače isto kao prvi redak. `Shipping label created, usps awaiting item` znači da postoji USPS naljepnica i da USPS još nije skenirao paket; nastavak „usps awaiting item“ može stajati i iza kasnijih redaka.

Uz skeniranja, 4PX svaki paket svrstava pod jednu sažetu oznaku. `receive forecast` jest najava: 4PX ima narudžbu, ali još ne i paket. `In Transit` obuhvaća sve od skladišta do završne dostave. `Arrived for Pickup` znači da paket čeka na preuzimanju. `Exception` pokriva nedostupnog primatelja, pogrešnu adresu, odbijanje, oštećenje, gubitak, paket nepreuzet na vrijeme, kašnjenje, neuspješan prvi pokušaj ili carinske poteškoće. `Suspected return` znači da bi ga dostavni prijevoznik mogao vratiti. `Trajectory stalled` znači 15 dana bez ažuriranja, a `No Data Found` znači da 4PX ne pronalazi ništa pod tim brojem: možda je pogrešno upisan ili još nema zapisa.

## Dostava, preuzimanje i neuspjela dostava 4PX

4PX ne dostavlja sam do Vaših vrata. Njegova stranica navodi da se paket „predaje dostavnoj tvrtki u odredišnoj zemlji“, primjerice [Royal Mailu](carrier:royal-mail) u Ujedinjenom Kraljevstvu ili [USPS-u](carrier:usps) u SAD-u. Kada se to dogodi, okvir „Terminal Service Provider“ na stranici rezultata prikazuje podatke za kontakt i web-stranicu te tvrtke.

Broj pokušaja, obavijesti, ponovno zakazivanje i rok čuvanja podliježu pravilima tog prijevoznika, a ne tvrtke 4PX: 4PX ne objavljuje nikakva pravila. Napomena uz `Arrived for Pickup` traži da paket preuzmete „što je prije moguće kako biste izbjegli da ga pružatelj usluga vrati“. Nakon `Delivery attempt unsuccessful`, upotrijebite „Tracking No.“ i kontakt iz tog okvira kako biste kod lokalnog prijevoznika dogovorili novu dostavu ili preuzimanje.

## 4PX paket se ne ažurira, izgubljen je ili vraćen

**Još nema praćenja.** Stranica 4PX navodi: „Trenutačno nema traga Vašem paketu. Molimo strpljivo pričekajte ili kontaktirajte trgovca kako biste provjerili status dostave.“ `No Data Found` može značiti i pogrešno upisan broj.

**Stoji danima.** Nakon 15 dana bez skeniranja, 4PX svrstava paket pod `Trajectory stalled` i navodi da bi mogao biti izgubljen ili u kašnjenju, ili da prijevoznik nije unio svoja skeniranja. Prvo provjerite praćenje lokalnog prijevoznika s brojem „Tracking No.“. Više u vodiču [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Dostavljeno, ali ga nema.** Napomena tvrtke 4PX pod `Successful delivery` traži da kontaktirate korisničku službu radi potvrde. Počnite s lokalnim prijevoznikom koji je obavio dostavu: pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Vraćeno ili izgubljeno.** 4PX ne objavljuje postupak ni rok reklamacije za primatelje, a njegove stranice povrate i reklamacije opisuju kao usluge za prodavatelje. Trgovina ili platforma ima ugovor s 4PX-om, stoga od nje zatražite povrat novca ili novi paket, a lokalnog prijevoznika pitajte o svemu što se dogodilo pri dostavi.

## Korisnička služba i kontakt broj 4PX

Provjereno 11. listopada 2026., stranica za praćenje 4PX navodi jedan kontakt za sve pod Help, Contact Us:

- **Telefon**: 0755-23508000, broj u Shenzhenu u Kini (+86 755 2350 8000 iz inozemstva). Radno vrijeme ni jezici nisu navedeni.
- **E-pošta**: track@4px.com.
- **Adresa**: 4PX Express Co., Ltd., No.12 Building, FuYong e-cool, BaoAn District, ShenZhen, GuangDong, China.

4PX ne navodi kontakt za primatelje u Ujedinjenom Kraljevstvu, Irskoj, SAD-u ni bilo kojoj drugoj zemlji. Za sve u vezi s narudžbom brža je trgovina; za završnu dostavu obratite se lokalnom prijevozniku iz okvira „Terminal Service Provider“.

## Praćenje 4PX paketa putem Peeka

[Peek](/) odmah prepoznaje broj oblika `4PX…CN`. Za LP broj koji završava s CN aplikacija prikazuje „Checking tracking services…“, a zatim „4PX has this parcel.“ kada ga 4PX prepozna; ako ne, odaberite prijevoznika gumbom „Change“. Poveznica s track.4px.com s `#/result/0/` i brojem čita se kao 4PX bez obzira koji broj sadrži, pa radi i za lokalni „Tracking No.“. Narudžbe s više paketa idu preko univerzalnih servisa za praćenje.

Peek čita 4PX na engleskom i prikazuje status, povijest s lokacijom svakog skeniranja na karti, vrijeme dostave, odredišnu zemlju te lokalnog prijevoznika s njegovim brojem kada je taj prijevoznik na Peekovu popisu (primjerice USPS). Paket se tada može pratiti tamo čim pokaže noviji napredak. `Out for delivery`, `Delivery attempt unsuccessful` i redak u kojem piše samo `In transit` prikazuju se vlastitim riječima Peeka; ostali retci onako kako ih piše 4PX. 4PX ne daje očekivani datum dostave ni težinu.

Vremena skeniranja čitaju se u vremenskim zonama tvrtke 4PX — skeniranje bez zone po lokalnom satu tog mjesta — i prikazuju u vremenskoj zoni Vašeg uređaja. Dok imate paket otvoren, ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada paket krene u dostavu do svake 2 minute, dok god odgovara vlastiti sustav 4PX-a; inače svakog sata. Putem servisa za praćenje provjerava svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan dostave pod istim uvjetom. Kada drugi prijevoznik preuzme dostavu, Peek nastavlja ritmom dostavnog prijevoznika. Može Vas obavještavati o svakom skeniranju, samo važnim koracima ili opcijom „Delivery only“. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Ne može kontaktirati 4PX ni trgovinu umjesto Vas.

## Pitanja o praćenju 4PX

### Gdje je sjedište tvrtke 4PX?

U Shenzhenu u Kini: njezina stranica za praćenje navodi 4PX Express Co., Ltd. u BaoAn District, ShenZhen. 4PX navodi da je osnovan 2004. godine.

### Je li 4PX pouzdan?

Da, 4PX je etablirana kineska logistička tvrtka koja vodi vlastitu globalnu stranicu za praćenje i, zajedno s Cainiaom, logistički park u Dongguanu. Ako stranica prikazuje `No Data Found`, 4PX navodi da broj može biti pogrešan ili još nije ažuriran: provjerite ga pa pitajte trgovinu.

### Što znači „Parcel information received“ za 4PX paket?

Prodavatelj je kreirao pošiljku i poslao njezine podatke, ali 4PX još nije zaprimio paket. Sljedeći korak, poput `4px received shipment.`, dolazi kada paket stigne u skladište tvrtke 4PX.

### Koliko dugo traje dostava s 4PX?

4PX ne objavljuje rokove dostave za primatelje, pa se ravnajte prema procjeni koju trgovina ili platforma prikazuje za Vašu narudžbu. Ako se ništa ne pomakne 15 dana, 4PX paket smatra zaustavljenim.

:::sources
- [4PX: Global Order Tracking](https://track.4px.com/) – pravila brojeva, sažete oznake, prijevod, okvir Terminal Service Provider
- [4PX: tracking site language file](https://track.4px.com/js/index.6aecf0a2c58f0d7c56a3.js) – napomene oznaka, predaja lokalnom prijevozniku, poruka bez traga
- [4PX: Contact Us](https://track.4px.com/#/help/contact) – telefon, e-pošta, adresa
- [4PX: Privacy Policy](https://track.4px.com/#/help/privacy) – 4PX Group, reklamacije
- [4PX: For Perfect X-border](https://www.4px.com/view/index.html) – tvrtka i usluge za prodavatelje
- [4PX: 退换货 (returns)](https://www.4px.com/view/return.html) – povrati kao usluga za prodavatelje
- [4PX: 递四方成都至伦敦全货机航线成功首航](https://www.4px.com/view/newsCenterContentfive.html) – osnovano 2004.
- [4PX: 菜鸟&递四方国际智慧物流园盛大开园](https://www.4px.com/view/newsCenterContentsix.html) – logistički park Cainiao i 4PX
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek prikazuje
:::
