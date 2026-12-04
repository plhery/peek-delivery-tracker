---
title: YunExpress praćenje: YT brojevi, statusi i tko dostavlja
description: Pratite YunExpress (YT / YT2) paket na yuntrack.com: koji prijevoznik koristi YT brojeve, značenje statusa, tko dostavlja u UK/SAD-u i rokovi.
slug: yunexpress-pracenje-posiljke
published: 2026-10-10
updated: 2026-11-27
---

YunExpress (piše se i Yun Express) logistički je prijevoznik iz Shenzhena iza brojeva za praćenje koji počinju s `YT` — uključujući `YT2` i `YT22` — nakon kojih slijedi 16 znamenki (ukupno 18 znakova), a koriste ga prodavači na Amazonu, Temuu, SHEIN-u i AliExpressu. Pošiljku `YT` pratite na [yuntrack.com](https://www.yuntrack.com/), vlastitoj platformi za praćenje YunExpressa, ili zalijepite broj u polje iznad. YunExpress ne spominje SMS-ove ni e-mailove primateljima, stoga pogledajte e-mail o slanju iz trgovine ili stranicu svoje narudžbe.

## YunExpress broj za praćenje: YT i 16 znamenki

Yuntrack traži „your YunExpress tracking number (starting with YT)“ i ne navodi duljinu. Izmišljeni primjeri uz [slične formate drugih prijevoznika](guide:tracking-number-formats):

| Broj | Kako ga čita Peek |
| --- | --- |
| `YT1234567890123456` | YunExpress (YT i 16 znamenki). |
| `YT1234567890123` | [YTO Express](carrier:yto), drugi prijevoznik (YT i 13 znamenki). |
| `YT123456789012345` | Nije YunExpress (YT i 15 znamenki): provjerite nedostaje li znamenka. |
| `LP12345678901234` | Logistička referenca AliExpressa (LP i 14 znamenki), pogledajte [Cainiao](carrier:cainiao). |

Počinje s YT2 ili YT22? I dalje je to broj YunExpressa: YT, pa 16 znamenki, čime god počinjale. YunExpress ne navodi što znamenke znače, stoga ih prebrojite umjesto da iz njih nešto zaključujete.

Ne možete ga pronaći u porukama trgovine? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

Yuntrack prima do 100 brojeva po pretrazi, odvojenih zarezima, razmacima ili novim redovima. Kada lokalni prijevoznik preuzme pošiljku, na stranici s detaljima paketa pod „Additional Notes“ može se pojaviti vlastiti broj tog prijevoznika. YunExpress ne navodi koliko treba da se novi broj pojavi; ako yuntrack odgovori `Not Found`, provjerite YT i svih 16 znamenki, a zatim zatražite od trgovine da ga potvrdi.

## Što znače statusi praćenja YunExpressa

Yuntrack je dostupan samo na engleskom. Svaki paket razvrstava pod karticu (`Processing`, `Transit`, `Delivered`, `Not Found`, `Alert` ili `Returned`) i navodi njegova skeniranja. Uobičajena skeniranja, okvirnim redoslijedom:

| YunExpress navodi | Što to znači za vas |
| --- | --- |
| `Shipment information received` | Prodavač je poslao podatke; YunExpress možda još nema paket. |
| `Shipment picked up` | YunExpress ga je preuzeo od prodavača. |
| `The country of origin commences customs declaration.` | Izvozno carinjenje u zemlji polazišta, ne kod vas. |
| `International flight has departed`, `Departed from AIRPORT` | Na međunarodnom letu. |
| `Start Customs Clearence` | Započelo je uvozno carinjenje (pravopis YunExpressa). |
| `Customs inspection - Import` | Odabran za carinski pregled. |
| `Clearance processing completed - Import` | Ocarinjeno. |
| `Delivered to local carrier` | Predano prijevozniku koji ga dostavlja, ne vama. |
| `Item accepted` | Proslijeđeno od tog prijevoznika: preuzeo je paket od YunExpressa. Primopredaja, a ne dostava vama. |
| `Arrived at GOFO Regional Destination Facility` | Stiglo u GOFO, dostavljača za zadnju milju navedenog u skeniranju. |
| `The driver is out for delivery` | Na dostavi s vozačem. |
| `Your parcel is out for delivery.` | Proslijeđeno od J&T Express Australia za paket za Australiju: na dostavi s vozačem. Može završavati brojem korisničke službe J&T-a. |
| `Item is out for delivery` | Proslijeđeno od prijevoznika iz `Item accepted`: na dostavi s vozačem. |
| `Delivered by Mailbox` | U vašem poštanskom sandučiću. |

`Transit` znači na putu; najnovije skeniranje pokazuje korak. YunExpress ne objašnjava `Alert`, svoju karticu za pakete s problemom: pročitajte redak ispod nje i pitajte trgovinu ako se ništa ne mijenja.

Nakon `Delivered to local carrier` slijede vlastiti reci lokalnog prijevoznika, također na engleskom ([što znače](guide:tracking-statuses)). DPD-ov redak `Sender goods issue` podatkovni je zapis predan dok je paket još u Kini, a ne problem s vašom robom. Ako paket preuzme DHL u Njemačkoj, YunExpress prenosi njegove retke: `The instruction data for this shipment have been provided by the sender to DHL electronically` DHL-ov je podatkovni zapis, „Label created“ u Peeku; `Pick-up was successful.` DHL-ovo je preuzimanje nakon primopredaje, ne prvo preuzimanje. Zatim dolaze `The shipment has been processed in the parcel center of origin`, `Loaded to movement / tour vehicle` (između paketnih centara, ne dostavna ruta) i `The shipment has been processed in the destination parcel center`, centar blizu vas, te `Movement / tour vehicle arrived`, u skladištu koje dostavlja, prije utovara dostavne rute: sve „In transit“ u Peeku. `Not delivered-Consignee could not be reached` dostava je na kojoj nikoga nisu zatekli: „Delivery attempted“. Kôd stranice Yuntracka sadrži i traku napretka (`Pickup`, `Departed from origin`, `Arrived at destination`, `Local carrier on the way`, `Delivered successfully`); njezin `Pickup` odnosi se na preuzimanje od prodavača, ne na paketomat ili preuzimanje u poslovnici. Za neke pakete yuntrack prikazuje i `Estimated delivery time`.

## Tko dostavlja YunExpress pakete u Ujedinjenom Kraljevstvu i SAD-u

YunExpress avionom šalje pakete iz Kine, provodi ih kroz carinu i zatim ih predaje lokalnom prijevozniku — [uobičajeni put paketa iz Kine](guide:tracking-from-china). Reci nakon `Delivered to local carrier` ponekad imenuju prijevoznika kod kojeg je vaš paket.

**Ujedinjeno Kraljevstvo i Irska.** YunExpress je 2016. pokrenuo posebnu liniju za Ujedinjeno Kraljevstvo, ali njegove stranice ne navode dostavnog partnera u Ujedinjenom Kraljevstvu ili Irskoj, ni ured ni telefonsku liniju za tamošnje primatelje: za dostavu pitajte prijevoznika navedenog u vašem praćenju. Jedna od njegovih linija dostavlja diljem Ujedinjenog Kraljevstva, uključujući otoke unutar njega, ali ne i na vanjske otoke poput Jerseyja i Guernseyja. Njegove stranice kupcima u Ujedinjenom Kraljevstvu ne govore ništa o PDV-u ni carini; pogledajte [što možete platiti](guide:customs).

**SAD.** Kineska stranica YunExpressa prodavačima nudi uslugu zadnje milje, CIRRO-E-COMMERCE, bez navođenja koje pakete prevozi. Godine 2020. YunExpress je pokrenuo i liniju „US Standard Postal Service“, ali ne kaže koji lokalni prijevoznik dostavlja određeni paket u SAD-u. Neke povijesti praćenja u SAD-u prikazuju [GOFO](carrier:gofo) kao dostavljača: njihova su skeniranja prenesena od GOFO-a, dostavljača zadnje milje navedenog u njima, a vlastito praćenje GOFO-a prepoznaje te pakete po istom broju YT.

YunExpress primateljima ne govori ništa o pokušajima dostave, obavijestima, rokovima čuvanja ni promjeni termina; za to provjerite lokalnog prijevoznika navedenog u praćenju.

Nedatirani članak YunExpressa na kineskom opisuje linije za preuzimanje na paketomatima i dostavnim mjestima u Europi: YunExpress odabire najbliže mjesto ili paketomat unutar 3 km ili ga odabirete sami. Navodi u prosjeku 6 do 10 kalendarskih dana od zaprimanja do mjesta preuzimanja te da praćenje prikazuje adresu tog mjesta.

## YunExpress praćenje se ne ažurira, kasni ili je paket izgubljen

YunExpress primateljima ne daje upute, obrazac za reklamaciju ni rok za zaustavljen, zakašnjeli, izgubljeni ili oštećeni paket. Njegov je klijent vlasnik računa koji potpisuje ugovor, stoga svaku reklamaciju podnosi prodavač ili trgovina: javite se trgovini ili platformi s brojem narudžbe i brojem YT. Za duge pauze između skeniranja pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

Zapelo na `Customs inspection - Import`? Blog YunExpressa za prodavače navodi da odabir za pregled sam po sebi ne znači dugo zadržavanje; presudna je razina pregleda. Provjera dokumenata obično dodaje nekoliko radnih dana do otprilike tjedan dana; skeniranje ili fizički pregled često jedan do dva tjedna, ponekad uz naknade za skladištenje ili pregled; provjera nadležnih tijela tjednima do više od mjesec dana. Što možete dugovati nalazi se u vodiču [paket zadržan na carini](guide:customs).

Označeno kao dostavljeno, ali ga nema? Stranica za praćenje može nuditi dokaz o dostavi; potom pitajte lokalnog prijevoznika i trgovinu te pogledajte [što još provjeriti](guide:delivered-not-received). `Returned` znači da se paket vraća; YunExpress ne objavljuje pravila povrata za primatelje, pa pitajte trgovinu.

## YunExpress kontakt i korisnička služba

U listopadu 2026. YunExpress nije navodio telefonski broj, obrazac ni ured za primatelje u Ujedinjenom Kraljevstvu, Irskoj ni SAD-u. Navodio je sljedeće:

- **E-mail** info@yunexpress.com, kao „Customer Service“ u podnožju yunexpress.com, od 8:00 do 23:00 bez navedene vremenske zone. Ne navodi da poslužuje primatelje; početna stranica nudi „Human experts with rapid responses (EN/CN)“.
- **Telefon** 400-8575-500 na yunexpress.cn, broj u kontinentalnoj Kini; ne navodi radi li iz inozemstva.
- **Regionalni kontakti** samo za Aziju i Australiju.

Polje Feedback na Yuntracku odnosi se na samu web-stranicu. Krenite od trgovine, koja ima ugovor, a zatim od lokalnog prijevoznika navedenog u praćenju. Ako je u SAD-u to GOFO, njegova je korisnička služba na njegovoj američkoj stranici, gofo.com.

## Praćenje YunExpress paketa putem Peeka

[Peek](/) prepoznaje YT i 16 znamenki kao YunExpress i prihvaća poveznice na yuntrack.com. Dok imate paket otvoren, ili na dan dostave s uključenim obavijestima, provjerava do svakih 10 minuta (svakih 5 minuta od 6:00 po lokalnom vremenu na dan kada je paket skeniran za dostavu, dok vlastito praćenje YunExpressa odgovara); inače svakog sata. Putem servisa za praćenje provjerava svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan dostave pod istim uvjetom. Svako skeniranje stavlja na kartu i može vas obavijestiti kada se promijeni status. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Prikazuje status, povijest, mjesto svakog skeniranja i vrijeme dostave. Skeniranja u Kini čita po kineskom satu; slijetanje leta i retke koji završavaju na `- Import`, kada ne navode grad, po satu zračne luke dolaska koju navede YunExpress; skeniranja J&T Express Australia za paket u Australiju po vremenu u Sydneyju, u kojoj god se saveznoj državi skladište nalazilo; a većinu ostalih po satu njihovog mjesta ili, kada ga ne navode, skeniranja prije ili poslije njih. Svako vrijeme prikazuje u vremenskoj zoni vašeg uređaja.

Kada YunExpress navede lokalnog prijevoznika i njegov broj, Peek može pratiti paket kod tog prijevoznika, premda ne za svaki paket. Za YunExpress pakete ne prikazuje očekivani datum dostave ni mjesto preuzimanja, izostavlja reference narudžbe te ne može umjesto vas kontaktirati YunExpress ni podnijeti reklamaciju.

## Pitanja o praćenju YunExpressa

### Koji prijevoznik koristi brojeve za praćenje YT i YT2?

YunExpress, kada iza `YT` slijedi 16 znamenki (ukupno 18 znakova), uključujući brojeve koji počinju s `YT2` ili `YT22`. I stranica YunExpressa i yuntrack traže broj „starting with YT“. `YT` i 13 znamenki pripada [YTO Expressu](carrier:yto), drugom kineskom prijevozniku. Pratite YunExpress broj na yuntrack.com ili ga zalijepite u polje iznad; kada lokalni prijevoznik preuzme pošiljku, praćenje može prikazivati i njegov broj.

### Što je yuntrack.com i u kojoj je industriji?

`yuntrack.com` vlastita je Track & Trace platforma YunExpressa. YunExpress je prekogranični logistički i paketni prijevoznik osnovan u Shenzhenu 2014. godine. YunExpress na njega vodi poveznicom „Tracking“ s yunexpress.com, a polje za praćenje na yunexpress.com tamo otvara vaše rezultate. Na engleskom je, prima do 100 YT brojeva po pretrazi i ne zahtijeva korisnički račun.

### Je li YunExpress pouzdan?

Da, riječ je o stvarnoj logističkoj tvrtki: Shenzhen Qianhai YunExpress Logistics Co., Ltd., osnovanoj u Shenzhenu 2014. godine. Prema vlastitim navodima, 2017. postao je preporučeni logistički partner Amazona, a u travnju 2025. službeni partner AliExpressa.

### Gdje se nalazi YunExpress?

U okrugu Longgang u Shenzhenu u Kini. Ne navodi ured za primatelje u Ujedinjenom Kraljevstvu, Irskoj ni SAD-u; njegova politika privatnosti iz 2024. navodi Hongkong YunExpress Logistics Limited kao voditelja obrade podataka izvan kontinentalne Kine.

### Koliko dugo traje dostava YunExpressa?

Prema vlastitim procjenama YunExpressa za prodavače, Standard Express traje 3 do 5 radnih dana do Ujedinjenog Kraljevstva, 5 do 8 do SAD-a, 8 do 10 do Kanade i 4 do 7 do Australije. Priority Express, pokrenut 2024. za Ujedinjeno Kraljevstvo i SAD, navodi istih 3 do 5 dana do Ujedinjenog Kraljevstva, izuzev udaljenih poštanskih brojeva, i 5 do 8 do SAD-a. Stranica proizvoda na kineskom za drugu liniju navodi 5 do 8 radnih dana do Ujedinjenog Kraljevstva, 6 do 10 do Irske i 8 do 15 do SAD-a. Obično ne možete znati koju je liniju prodavač odabrao, a carinski pregledi dodaju vrijeme.

:::sources
- [YunExpress: Track & Trace Platform, Yuntrack](https://www.yuntrack.com/) – stranica za praćenje YunExpressa, YT brojevi, samo engleski, Feedback
- [YunExpress: Yuntrack page code](https://www.yuntrack.com/static/js/0.38a2ccebfb56bd50819e.js) – „starting with YT“, razdjelnici, kartice, Alert, traka napretka, Additional Notes, dokaz o dostavi, procijenjeno vrijeme dostave
- [YunExpress: Yuntrack results page code](https://www.yuntrack.com/static/js/6.9b7c1a51737b2bcaa67c.js) – kartice, Not Found, Last Mile Tracking, 100 brojeva po pretrazi, bez računa
- [YunExpress: the Best Logistics Service Provider](https://www.yunexpress.com/) – tvrtka, adresa, e-mail, radno vrijeme, „starting with YT“, polje za praćenje i poveznica „Tracking“ prema yuntracku
- [YunExpress: About Us](https://www.yunexpress.com/about-us) – 2014., linija za UK 2016., poštanska linija za SAD 2020., Priority Express 2024., Amazon
- [YunExpress: Privacy Policy](https://www.yunexpress.com/privacy-policy) – nositelj ugovora kao klijent, tvrtka u Hong Kongu
- [YunExpress: Partners](https://www.yunexpress.com/yun-ecosystem/partners) – internetske platforme
- [YunExpress: Standard Express](https://www.yunexpress.com/our-solutions/b2c/33) – standardni rokovi
- [YunExpress: Priority Express](https://www.yunexpress.com/our-solutions/b2c/priority-express) – linije za UK i SAD, rokovi, udaljeni poštanski brojevi
- [YunExpress: 全球专线挂号（特惠带电）](https://www.yunexpress.com/our-solutions/b2c/7) – rokovi druge linije, pokrivenost UK bez Jerseyja i Guernseyja
- [YunExpress: 最高省21%！云途自提服务上线](https://www.yunexpress.com/newsroom/detail/3) – linije za mjesta preuzimanja
- [YunExpress: 云途物流成为速卖通官方物流合作伙伴](https://www.yunexpress.com/newsroom/detail/1) – partner AliExpressa
- [YunExpress: 為什麼你的包裹會被海關抽查？](https://hk.yunexpress.com/blog/2179/) – carinski pregledi
- [YunExpress: 云途物流YunExpress](https://www.yunexpress.cn/) – mali paketi, kineski broj, CIRRO-E-COMMERCE
- [YunExpress: Contact Us](https://sg.yunexpress.com/contact/) – regionalni kontakti
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek čita i prikazuje, skeniranja GOFO-a u povijestima YunExpressa, vremenske zone skeniranja
:::
