---
title: YunExpress praćenje: YT brojevi, statusi i ko dostavlja
description: Pratite YunExpress (YT / YT2) paket na yuntrack.com: koji prevoznik koristi YT brojeve, značenje statusa, ko dostavlja u UK/SAD i rokovi isporuke.
slug: yunexpress-pracenje-posiljke
published: 2026-10-10
updated: 2026-11-27
---

YunExpress (piše se i Yun Express) logistički je prevoznik iz Šendžena iza brojeva za praćenje koji počinju sa `YT` — uključujući `YT2` i `YT22` — nakon kojih sledi 16 cifara (ukupno 18 znakova), a koriste ga prodavci na Amazonu, Temuu, SHEIN-u i AliExpressu. Pošiljku `YT` pratite na [yuntrack.com](https://www.yuntrack.com/), sopstvenoj platformi za praćenje YunExpressa, ili nalepite broj u polje iznad. YunExpress ne pominje SMS-ove ni imejlove primaocima, pa proverite imejl o slanju iz prodavnice ili stranicu svoje porudžbine.

## YunExpress broj za praćenje: YT i 16 cifara

Yuntrack traži „your YunExpress tracking number (starting with YT)” i ne navodi dužinu. Izmišljeni primeri uz [slične formate drugih prevoznika](guide:tracking-number-formats):

| Broj | Kako ga čita Peek |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT i 16 cifara). |
| `YT1234567890123` | [YTO Express](carrier:yto), drugi prevoznik (YT i 13 cifara). |
| `YT123456789012345` | Nije YunExpress (YT i 15 cifara): proverite da li nedostaje cifra. |
| `LP12345678901234` | Logistička referenca AliExpressa (LP i 14 cifara), pogledajte [Cainiao](carrier:cainiao). |

Počinje sa YT2 ili YT22? I dalje je to broj YunExpressa: YT, pa 16 cifara, čime god počinjale. YunExpress ne kaže šta cifre znače, zato ih prebrojte umesto da iz njih nešto zaključujete.

Ne možete da ga pronađete u porukama prodavnice? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

Yuntrack prima do 100 brojeva po pretrazi, odvojenih zarezima, razmacima ili novim redovima. Kada lokalni prevoznik preuzme pošiljku, stranica sa detaljima paketa može pod „Additional Notes” prikazati sopstveni broj tog prevoznika. YunExpress ne navodi vreme za koje se novi broj pojavljuje; ako yuntrack odgovori `Not Found`, proverite YT i svih 16 cifara, a zatim zamolite prodavnicu da ga potvrdi.

## Šta znače statusi praćenja YunExpressa

Yuntrack je dostupan samo na engleskom. Svaki paket razvrstava pod karticu (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` ili `Returned`) i navodi njegova skeniranja. Uobičajena skeniranja, okvirnim redosledom:

| YunExpress navodi | Šta to znači za vas |
| --- | --- |
| `Shipment information received` | Prodavac je poslao podatke; YunExpress možda još nema paket. |
| `Shipment picked up` | YunExpress ga je preuzeo od prodavca. |
| `The country of origin commences customs declaration.` | Izvozno carinjenje u zemlji slanja, ne kod vas. |
| `International flight has departed`, `Departed from AIRPORT` | Na međunarodnom letu. |
| `Start Customs Clearence` | Počelo je uvozno carinjenje (pravopis YunExpressa). |
| `Customs inspection - Import` | Odabran za carinsku kontrolu. |
| `Clearance processing completed - Import` | Ocarinjeno. |
| `Delivered to local carrier` | Predato prevozniku koji dostavlja, ne vama. |
| `Item accepted` | Prosleđeno od tog prevoznika: preuzeo je paket od YunExpressa. Primopredaja, a ne dostava vama. |
| `Arrived at GOFO Regional Destination Facility` | Stiglo u GOFO, dostavljača poslednje milje navedenog u skeniranju. |
| `The driver is out for delivery` | Na dostavi sa vozačem. |
| `Your parcel is out for delivery.` | Prosleđeno od J&T Express Australia za paket za Australiju: na dostavi sa vozačem. Može se završavati brojem korisničke službe J&T-a. |
| `Item is out for delivery` | Prosleđeno od prevoznika iz `Item accepted`: na dostavi sa vozačem. |
| `Delivered by Mailbox` | U vašem poštanskom sandučetu. |

`Transit` znači na putu; poslednje skeniranje pokazuje korak. YunExpress ne objašnjava `Alert`, svoju karticu za pakete sa problemom: pročitajte red ispod nje i pitajte prodavnicu ako se ništa ne menja.

Posle `Delivered to local carrier` slede sopstveni redovi lokalnog prevoznika, takođe na engleskom ([šta znače](guide:tracking-statuses)). DPD-ov red `Sender goods issue` je zapis podataka podnet dok je paket još u Kini, a ne problem sa vašom robom. Ako paket preuzme DHL u Nemačkoj, YunExpress prenosi njegove redove: `The instruction data for this shipment have been provided by the sender to DHL electronically` je DHL-ov zapis podataka, „Label created” u Peeku; `Pick-up was successful.` je DHL-ovo preuzimanje posle predaje, ne prvo preuzimanje. Zatim dolaze `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (između paketnih centara, ne dostavna ruta) i `The shipment has been processed in the destination parcel center`, centar blizu vas, i `Movement / tour vehicle arrived`, u skladištu koje dostavlja, pre utovara dostavne rute: sve „In transit” u Peeku. `Not delivered-Consignee could not be reached` je dostava na kojoj nikoga nisu našli: „Delivery attempted”. Kod stranice Yuntracka sadrži i traku napretka (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); njen `Pickup` znači preuzimanje od prodavca, ne mesto za preuzimanje. Za neke pakete yuntrack prikazuje i `Estimated delivery time`.

## Ko dostavlja YunExpress pakete u Ujedinjenom Kraljevstvu i SAD

YunExpress avionom šalje pakete iz Kine, carini ih i potom ih predaje lokalnom prevozniku — [uobičajeni put paketa iz Kine](guide:tracking-from-china). Redovi posle `Delivered to local carrier` ponekad imenuju prevoznika kod kog je vaš paket.

**Ujedinjeno Kraljevstvo i Irska.** YunExpress je 2016. pokrenuo posebnu liniju za Ujedinjeno Kraljevstvo, ali njegove stranice ne navode dostavnog partnera u Ujedinjenom Kraljevstvu ili Irskoj, ni kancelariju ni telefonsku liniju za tamošnje primaoce: za dostavu pitajte prevoznika navedenog u vašem praćenju. Jedna od njegovih linija dostavlja širom Ujedinjenog Kraljevstva, uključujući ostrva u njegovom sastavu, ali ne i na spoljna ostrva poput Džersija i Gernzija. Njegove stranice kupcima u Ujedinjenom Kraljevstvu ne govore ništa o PDV-u ili carini; pogledajte [šta možete platiti](guide:customs).

**SAD.** Kineski sajt YunExpressa prodavcima nudi uslugu poslednje milje, CIRRO-E-COMMERCE, ne navodeći koje pakete prevozi. Godine 2020. YunExpress je pokrenuo i liniju „US Standard Postal Service”, ali ne kaže koji lokalni prevoznik dostavlja određeni paket u SAD. Neke istorije praćenja u SAD prikazuju [GOFO](carrier:gofo) kao dostavljača: njihova skeniranja prosleđena su od GOFO-a, dostavljača poslednje milje navedenog u njima, a sopstveno praćenje GOFO-a prepoznaje te pakete po istom broju YT.

YunExpress primaocima ne govori ništa o pokušajima dostave, obaveštenjima, rokovima čuvanja ili promeni termina; za to proverite lokalnog prevoznika navedenog u praćenju.

Nedatirani članak YunExpressa na kineskom opisuje linije za mesta preuzimanja u Evropi: YunExpress bira najbliže mesto ili paketomat u krugu od 3 km ili birate sami. Navodi u proseku 6 do 10 kalendarskih dana od prijema do mesta preuzimanja i kaže da praćenje prikazuje adresu tog mesta.

## YunExpress praćenje se ne ažurira, kasni ili je paket izgubljen

YunExpress primaocima ne daje korake, obrazac za reklamaciju ni rok za zaustavljen, zakasneli, izgubljeni ili oštećeni paket. Njegov klijent je vlasnik naloga koji potpisuje ugovor, pa svaku reklamaciju podnosi prodavac ili prodavnica: javite se prodavnici ili platformi sa brojem porudžbine i brojem YT. Za duge pauze između skeniranja pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

Zaglavljeno na `Customs inspection - Import`? Blog YunExpressa za prodavce kaže da izbor za kontrolu sam po sebi ne znači dugo zadržavanje; nivo kontrole odlučuje. Provera dokumenata obično dodaje nekoliko radnih dana do oko nedelju dana; skeniranje ili fizički pregled često jednu do dve nedelje, ponekad uz naknade za skladištenje ili pregled; revizija nadležnih organa nedelje do preko mesec dana. Šta možete dugovati nalazi se u vodiču [paket zadržan na carini](guide:customs).

Označeno kao dostavljeno, ali ga nema? Stranica za praćenje može nuditi dokaz o dostavi; potom pitajte lokalnog prevoznika i prodavnicu i pogledajte [šta još proveriti](guide:delivered-not-received). `Returned` znači da se vraća nazad; YunExpress ne objavljuje pravila povraćaja za primaoce, pa pitajte prodavnicu.

## YunExpress kontakt i korisnička služba

U oktobru 2026. YunExpress nije navodio telefonski broj, obrazac ni kancelariju za primaoce u Ujedinjenom Kraljevstvu, Irskoj ili SAD. Navodio je sledeće:

- **Imejl** info@yunexpress.com, kao „Customer Service” u podnožju yunexpress.com, od 8:00 do 23:00 bez navedene vremenske zone. Ne navodi da uslužuje primaoce; početna stranica nudi „Human experts with rapid responses (EN/CN)”.
- **Telefon** 400-8575-500 na yunexpress.cn, broj u kontinentalnoj Kini; ne navodi da li radi iz inostranstva.
- **Regionalni kontakti** samo za Aziju i Australiju.

Polje Feedback na Yuntracku odnosi se na sam veb-sajt. Počnite od prodavnice, koja ima ugovor, a zatim od lokalnog prevoznika navedenog u praćenju. Ako je u SAD to GOFO, njegova korisnička služba je na njegovom američkom sajtu, gofo.com.

## Praćenje YunExpress paketa pomoću Peeka

[Peek](/) prepoznaje YT i 16 cifara kao YunExpress i prihvata linkove na yuntrack.com. Dok vam je paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, proverava do svakih 10 minuta (svakih 5 minuta od 6:00 po lokalnom vremenu na dan kada je paket skeniran za dostavu, dok sopstveni traker YunExpressa odgovara); inače svakog sata. Preko servisa za praćenje proverava svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan dostave pod istim uslovom. Svako skeniranje stavlja na mapu i može vas obavestiti kada se status promeni. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, istoriju, mesto svakog skeniranja i vreme dostave. Skeniranja u Kini čita po kineskom satu; sletanje leta i redove koji se završavaju na `- Import`, kada ne navode grad, po satu aerodroma dolaska koji navede YunExpress; skeniranja J&T Express Australia za paket za Australiju po vremenu u Sidneju, u kojoj god saveznoj državi bilo skladište; a većinu ostalih po satu njihovog mesta ili, kada ga ne navode, skeniranja pre ili posle njih. Svako vreme prikazuje u vremenskoj zoni vašeg uređaja.

Kada YunExpress navede lokalnog prevoznika i njegov broj, Peek može pratiti paket do tog prevoznika, iako ne za svaki paket. Za YunExpress pakete ne prikazuje očekivani datum dostave ni mesto preuzimanja, izostavlja reference porudžbina i ne može umesto vas kontaktirati YunExpress ili podneti reklamaciju.

## Pitanja o praćenju YunExpressa

### Koji prevoznik koristi brojeve za praćenje YT i YT2?

YunExpress, kada iza `YT` sledi 16 cifara (ukupno 18 znakova), uključujući brojeve koji počinju sa `YT2` ili `YT22`. I sajt YunExpressa i yuntrack traže broj „starting with YT”. `YT` i 13 cifara je [YTO Express](carrier:yto), drugi kineski prevoznik. Pratite YunExpress broj na yuntrack.com ili ga nalepite u polje iznad; kada lokalni prevoznik preuzme pošiljku, praćenje može prikazivati i njegov broj.

### Šta je yuntrack.com i u kojoj je industriji?

`yuntrack.com` je sopstvena Track & Trace platforma YunExpressa. YunExpress je prekogranični logistički i paketni prevoznik osnovan u Šendženu 2014. godine. YunExpress na njega vodi linkom „Tracking” sa yunexpress.com, a polje za praćenje na yunexpress.com tamo otvara vaše rezultate. Na engleskom je, prima do 100 YT brojeva po pretrazi i ne zahteva nalog.

### Da li je YunExpress pouzdan?

Da, to je stvarna logistička kompanija: Shenzhen Qianhai YunExpress Logistics Co., Ltd., osnovana u Šendženu 2014. godine. Po sopstvenim navodima, 2017. je postao preporučeni logistički partner Amazona, a u aprilu 2025. zvanični partner AliExpressa.

### Gde se nalazi YunExpress?

U okrugu Longgang u Šendženu u Kini. Ne navodi kancelariju za primaoce u Ujedinjenom Kraljevstvu, Irskoj ni SAD; njegova politika privatnosti iz 2024. navodi Hongkong YunExpress Logistics Limited kao rukovaoca podacima van kontinentalne Kine.

### Koliko dugo traje dostava YunExpressa?

Prema sopstvenim procenama YunExpressa za prodavce, Standard Express traje 3 do 5 radnih dana do Ujedinjenog Kraljevstva, 5 do 8 do SAD, 8 do 10 do Kanade i 4 do 7 do Australije. Priority Express, pokrenut 2024. za Ujedinjeno Kraljevstvo i SAD, navodi istih 3 do 5 dana do Ujedinjenog Kraljevstva, izuzev udaljenih poštanskih brojeva, i 5 do 8 do SAD. Stranica proizvoda na kineskom za drugu liniju navodi 5 do 8 radnih dana do Ujedinjenog Kraljevstva, 6 do 10 do Irske i 8 do 15 do SAD. Obično ne možete znati koju je liniju prodavac izabrao, a carinske kontrole dodaju vreme.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – sajt za praćenje YunExpressa, YT brojevi, samo engleski, Feedback
- [YunExpress: Yuntrack page code](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – „starting with YT”, razdelnici, kartice, Alert, traka napretka, Additional Notes, dokaz o dostavi, procenjeno vreme dostave
- [YunExpress: Yuntrack results page code](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – kartice, Not Found, Last Mile Tracking, 100 brojeva po pretrazi, bez naloga
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – kompanija, adresa, imejl, radno vreme, „starting with YT”, polje za praćenje i link „Tracking” ka yuntracku
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014, linija za UK 2016, poštanska linija za SAD 2020, Priority Express 2024, Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – nosilac ugovora kao klijent, kompanija u Hongkongu
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – onlajn platforme
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standardni rokovi
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – linije za UK i SAD, rokovi, udaljeni poštanski brojevi
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – rokovi druge linije, pokrivenost UK bez Džersija i Gernzija
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – linije za mesta preuzimanja
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – partner AliExpressa
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – carinske kontrole
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – mali paketi, kineski broj, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionalni kontakti
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek čita i prikazuje, skeniranja GOFO-a u istorijama YunExpressa, vremenske zone skeniranja
:::
