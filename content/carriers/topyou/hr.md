---
title: TopYou praćenje pošiljki: TYZR brojevi, statusi i dostava
description: Pratite TopYou (通邮 / SZTY56) paket iz Kine: TYZR…YQ brojevi, značenje skeniranja, lokalni dostavljači (USPS, GOFO, iMile, DPD) i kontakti u Shenzhenu.
slug: topyou-tracking
published: 2026-11-28
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 ili SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, koja navodi da je osnovana u Shenzhenu 2016.) prekogranični je špediter koji vodi međunarodne linije iz Kine. Zalijepite svoj 17-znakovni tovarni broj `TYZR…YQ` u polje iznad (ili velikim slovima na `track.szty56.com`) kako biste ga pratili od Shenzhena kroz izvoz, let, carinu i predaju lokalnom dostavljaču, kao što su USPS u SAD-u, GOFO u Francuskoj i Italiji, iMile u Njemačkoj ili DPD u Austriji.

## TopYou broj za praćenje: kako izgleda

TopYouovi tovarni brojevi sastoje se od TYZR, jednog slova, deset znamenki i YQ, ukupno 17 znakova; neki umjesto slova R imaju drugo slovo. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, slovo, deset znamenki i YQ: TopYou tovarni broj. |
| `TYZRA000000017YQ` | Samo devet znamenki: nije TopYou format. Provjerite nedostaje li znamenka. |
| `JXCAB0000000017YQ` | Također završava na YQ, kao tovarni brojevi drugih kineskih špeditera, ali počinje s JXC: broj za [Juxi Express](carrier:juxi-express). |

Razmaci i mala slova nisu važni kada broj zalijepite u Peek. TopYouov vlastiti alat za praćenje, [track.szty56.com](https://track.szty56.com/), razlikuje velika i mala slova, pa ondje broj upišite velikim slovima. Ako ga ne možete pronaći u podacima narudžbe, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number) (na engleskom).

**Drugi broj.** TopYouov zapis može sadržavati i vlastiti broj dostavljača, koji prikazuje TopYouov alat za praćenje.

**Kopirajte broj, ne poveznicu.** Peek ne čita nikakvu poveznicu s TopYouova alata za praćenje: zalijepite sam broj.

## Objašnjenje TopYou statusa praćenja

TopYou svoja skeniranja piše na engleskom. Redoslijedom kojim ih paket dobiva:

| TopYou kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Parcel Data Received` | Trgovina je TopYouu poslala podatke o paketu, ali TopYou paket još nema. | „Label created“ |
| `Arrived at the first mile sorting center` | TopYouovo skladište u Kini zaprimilo je paket: prvo skeniranje u rukama TopYoua. | „Received by carrier“ |
| `Departed from the first mile sorting center` | Napustio je to skladište. | „In transit“ |
| `Arrived at airport of the original country` | U zračnoj luci iz koje leti, prije leta. | „In transit“ |
| `Departed from Airport to destination country` | Let prema vašoj zemlji je poletio. | „In transit“ |
| `Arrived at destination airport` | Sletio je u vašu zemlju. | „In transit“ |
| `Departed from customs of` | Carina vaše zemlje ga je pustila. TopYou ostavlja prazninu iza „of“, a Peek izostavlja „of“. | „In transit“ |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | U SAD-u: USPS je preuzeo paket od TopYoua nakon leta. Nije riječ o novoj pošiljci. | „In transit“ |

**Noviji tovarni brojevi.** TopYou neke od istih koraka na novijim tovarnim brojevima formulira drugačije:

| TopYou kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou ima paket u Kini: njegovo prvo skeniranje. | „Received by carrier“ |
| `Shipment arrived at a carrier facility` | Kreće dalje iz prvog TopYouova skladišta. Paket se ne zaprima ponovno. | „In transit“ |
| `Shipment started the customs clearance process at origin` | Kinesko izvozno carinjenje, rutinski korak prije leta. Carina ga ne zadržava i to nije uvozna carina vaše zemlje. | „In transit“ |
| `Shipment arrived in the destination country` | Stigao je u vašu zemlju. | „In transit“ |
| `Shipment started the customs clearance process at destination` | Nalazi se na uvoznoj carini vaše zemlje. | „At customs“ |
| `Shipment completed the customs clearance process at destination` | Ocarinjen je i na putu prema dostavljaču. | „In transit“ |
| `Shipment is out for delivery` | Još nije na dostavi, bez obzira na riječi: u Francuskoj i Italiji to označava predaju GOFO-u u njegovu prvom sortirnom centru, danima prije nego što GOFO-ov vozač krene. | „In transit“ |

**Linije koje dostavlja pošta.** Na liniji koju dostavlja pošta vaše zemlje TopYou do vaše carine skeniranja formulira na treći način:

| TopYou kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Accepted by carrier` | TopYou ima paket u Kini: njegovo prvo skeniranje. | „Received by carrier“ |
| `Inbound in sorting center` | Evidentiran u prvom TopYouovu skladištu, nekoliko minuta kasnije. Još nije u pokretu. | „Received by carrier“ |
| `Outbound in sorting center` | Napustio je to skladište. TopYou dodaje `, Lastmile Number:` i broj pod kojim ga dostavlja pošta; Peek izostavlja taj završetak iz retka. | „In transit“ |
| `Received by line-haul`, `Hand over to airline` | Preuzet za transport, zatim predan zrakoplovnom prijevozniku. | „In transit“ |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Zaustavljanje na putu prema vašoj zemlji. | „In transit“ |
| `Airline arrived at destination country`, `Arrive at destination country` | Stigao je u vašu zemlju. | „In transit“ |
| `Export clearance success` | Kineska izvozna carina ga je pustila. Nije zadržan. | „In transit“ |
| `Import clearance success` | Carina vaše zemlje ga je pustila za poštu. Pošta i dalje može prikazivati vlastita carinska skeniranja. | „In transit“ |
| `Customs Clearance Completed Successfully` | Carina vaše zemlje ga je pustila, nekoliko minuta nakon predaje dostavljaču koji sada ima paket. | „In transit“ |

**Skeniranja lokalnog dostavljača.** Nakon predaje, TopYouov alat za praćenje može nastaviti s vlastitim skeniranjima dostavljača: USPS-ovim za paket u Sjedinjene Države, GOFO-ovim u Francuskoj i Italiji, kao što su `Arrived at sorting center`, `The package left sorting center` i `Package departed from sorting center` (u jednom od GOFO-ovih sortirnih centara ili na odlasku iz njega: „In transit“), `Arrived at GOFO Regional Destination Facility` (u GOFO-ovu regionalnom depou: „In transit“) i `The driver is out for delivery` (GOFO-ov vozač ga donosi: „Out for delivery“).

U Njemačkoj iMileova skeniranja stižu kao iMileov naziv koraka, zarez i iMileova rečenica: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (poslano dalje iz iMileova centra: „In transit“), `Delivery, Your order has arrived at 【Dortmund01】` (u iMileovoj stanici iz koje se dostavlja: „In transit“), `Delivery, Your order has assigned delivery drvier.` (vozač je dodijeljen, ali još nije krenuo; tipfeler je iMileov: „In transit“) i `Delivery, Our delivery associate is out for delivery.` (iMileov vozač ga donosi: „Out for delivery“). Zato redak koji počinje s `Delivery` ne znači da je vozač krenuo. iMileov redak koji ništa ne pomiče, poput inventure, ostavlja status kakav jest. Obavijest preuzimnog mjesta koja počinje s `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.` znači da vas paket ondje čeka za preuzimanje s vašim kodom: „Ready for pickup“.

U Austriji DPD-ova skeniranja dolaze na DPD-ovu engleskom: `In parcel delivery center` (u DPD-ovu dostavnom depou: „In transit“), `In delivery` (DPD-ov vozač ga donosi: „Out for delivery“), `Unfortunately, consignee not present. Notification was left.` (nikoga nije bilo doma i DPD je ostavio obavijest: „Delivery attempted“), `Parcel was handed over to Pickup parcel shop` i `Takeover by Pickup parcel shop` (čeka vas u DPD Pickup parcelshopu: „Ready for pickup“) te `Parcel was not picked up` (nije preuzet na vrijeme, pa ga DPD vraća pošiljatelju: „Needs attention“).

Kad prođu dva dana bez novog skeniranja, TopYou sam upiše `Parcel in transit` („In transit“): to je TopYouova obavijest, a ne novo skeniranje, i još nije znak da vam vozač donosi paket.

## Tko dostavlja TopYou pakete

**Sjedinjene Države.** USPS preuzima paket s TopYouove linije nakon leta, a TopYouov alat za praćenje može nastaviti s njegovim skeniranjima. Drugi broj u TopYouovu zapisu tada je onaj pod kojim ga prati [USPS](carrier:usps).

**Francuska i Italija.** Dostavljati može GOFO: [GOFO France](carrier:gofo-fr) ili [GOFO Italy](carrier:gofo-it). TopYouov alat za praćenje predaju prikazuje kao `Shipment is out for delivery`, a zatim GOFO-ova skeniranja.

**Njemačka.** Dostavljati može [iMile](carrier:imile), a TopYouov alat za praćenje tada nastavlja s iMileovim skeniranjima.

**Austrija.** Dostavljati može [DPD Austria](carrier:dpd-at), a TopYouov alat za praćenje tada nastavlja s DPD-ovim skeniranjima.

**Drugdje.** TopYouov zapis može dati broj dostavljača, ali ne i njegovo ime, a ni naziv TopYouove linije kojom vaš paket putuje to ne otkriva: linija može nositi naziv drugog prijevoznika. Na liniji koju dostavlja pošta, i njezin broj za praćenje završava redak `Outbound in sorting center`, iza `Lastmile Number:`. Zato pitajte prodavača koja tvrtka dostavlja vašu narudžbu.

## TopYou paket ne stiže ili je praćenje zapelo

**Zapelo na `Shipment started the customs clearance process at destination`.** Paket je na carini vaše zemlje. Ako se od vas traže uvozne naknade, koje u EU sada uključuju naknadu za obradu od 2 € po vrsti proizvoda (na snazi od 1. studenoga 2026.), pogledajte [paketi zadržani na carini](guide:customs) (na engleskom); ako ondje ostane danima, javite prodavaču. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) (na engleskom).

**Ništa nakon `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` ili `Import clearance success`.** Paket bi trebao biti kod lokalnog dostavljača. Potražite njegov broj na TopYouovu alatu za praćenje ili pitajte prodavača koji prijevoznik dostavlja i pod kojim brojem. Pozadina u [praćenje paketa iz Kine](guide:tracking-from-china) (na engleskom).

**Nije pronađeno ili još nema skeniranja.** TopYouov alat za praćenje odgovara 查询不到 (nije pronađeno) za broj koji ne poznaje, a može odgovoriti 暂无轨迹信息 (još nema podataka za praćenje) prije prvog skeniranja. Peek tada prikazuje „Waiting for TopYou“ i nastavlja provjeravati; ako TopYou ni dva dana kasnije ne poznaje broj i nitko drugi nije odgovorio za njega, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana. Peek iz TopYouova odgovora može prepoznati kada TopYou ima pošiljku u evidenciji, ali je još nije skenirao. TopYou tada poznaje broj: Peek nastavlja provjeravati i prikazuje „Waiting for TopYou“, bez zahtjeva da provjerite broj. Ako TopYou dan ili dulje prikazuje samo `Parcel Data Received`, Peek kaže „The sender hasn’t handed it to TopYou yet.“ Pitajte trgovinu kada će ga poslati. Provjerite broj prema poruci prodavača, znak po znak; ako nakon nekoliko dana nema ničega, pitajte prodavača je li paket doista poslan.

**Dostavljeno, ali ništa nije stiglo.** Za paket za Sjedinjene Države koji dostavlja USPS: pitajte svoju poštu, a zatim javite prodavaču. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received) (na engleskom).

**Izgubljeno ili vraćeno.** Prodavač je ugovorio pošiljku s TopYouom, pa je prodavač ili internetska platforma adresa za povrat novca ili novu pošiljku. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender) (na engleskom).

## TopYou kontaktni broj i korisnička služba

Prema podacima od 23. prosinca 2026., web-stranica TopYoua, [szty56.com](https://www.szty56.com/), navodi telefonski broj u Shenzhenu, +86 755 8181 9898 (0755-81819898 unutar Kine), telefonsku liniju za upite +86 180 2584 4454, e-poštu `2543370662@qq.com` i radno vrijeme od 9:00 do 18:00 radnim danima, bez navedene vremenske zone. Ne navodi službu za primatelje: njezini su klijenti trgovine koje preko nje šalju. Prodavač je ugovorio pošiljku s TopYouom i njemu se trebate obratiti oko narudžbe, odnosno platformi ako prodavač ne odgovara.

## Praćenje TopYou paketa putem Peeka

[Peek](/) prepoznaje TopYou broj prema njegovu obliku: TYZR, slovo, deset znamenki i YQ, koji ne koristi nijedan drugi prijevoznik u njegovu katalogu. S drugim slovom umjesto R oblik je samo slabo podudaranje: Peek prikazuje „Checking tracking services…“ i pita TopYouov alat za praćenje poznaje li broj. Peek pita TopYouov alat za praćenje samo za brojeve ova dva oblika. Ako imate samo broj lokalnog dostavljača, zalijepite njega: Peek prati više od 5.500 prijevoznika.

Peek čita TopYouov vlastiti alat za praćenje i prikazuje status, svako skeniranje riječima TopYoua ili prijevoznika kojeg prenosi, odredišnu zemlju i težinu iz TopYouova zapisa. Mjesto koje je samo naziv zemlje izostavlja se iz TopYouovih vlastitih skeniranja, kako skeniranje u zračnoj luci u Kini ne bi izgledalo kao da je u vašoj zemlji. Kada TopYouov zapis označi paket kao dostavljen ili vraćen, Peek prikazuje „Delivered“ ili „Returned to sender“, čak i ako riječi zadnjeg skeniranja to ne kažu. TopYouova vlastita skeniranja u pekinškom su vremenu. Za prenesena skeniranja dostavljača TopYouov alat za praćenje ne daje uvijek točnu vremensku zonu, pa Peek izračunava njihovo vrijeme; sve ih prikazuje u vremenskoj zoni vašeg uređaja. Očekivanog datuma dostave nema: TopYou ga ne daje.

Kada TopYouov zapis sadrži broj lokalnog dostavljača, Peek ga isprobava kod pošte vaše zemlje ako je riječ o valjanom međunarodnom poštanskom broju (dva slova, devet znamenki s ispravnom kontrolnom znamenkom, dva slova), ili inače kod jedinog prijevoznika kojem njegov oblik zasigurno pripada, sve dok Peek čita vlastiti alat za praćenje tog prijevoznika. Čim taj prijevoznik pokaže skeniranje barem jednako novo kao zadnje TopYouovo, Peek nastavlja pratiti paket ondje i prikazuje oba broja, uz sačuvana TopYouova skeniranja u povijesti. Broj koji Peek ne može pripisati jednom prijevozniku, poput samih 20 znamenki koje koriste USPS i drugi, ne isprobava se: Peek ostaje na TopYouovu alatu za praćenje, koji također može prikazivati skeniranja dostavljača.

Peek provjerava do svakih 10 minuta dok imate otvoren paket ili na dan njegove dostave s uključenim obavijestima (inače svaki sat), te svaki sat nakon što TopYou utihne: nakon 12 sati bez novog skeniranja dok je paket još na „Label created“ ili „Received by carrier“, ili nakon dva dana u bilo kojem drugom koraku, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada paket krene na dostavu, provjerava do svake 2 minute: tog dana, od 6:00 po lokalnom vremenu, dok odgovara vlastiti alat za praćenje TopYoua. Preko servisa za praćenje provjerava svaki sat, svaka 3 sata nakon mirnog dana i do svakih 15 minuta tog dana dok imate otvoren paket ili uključene obavijesti. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Kada drugi prijevoznik preuzme dostavu, Peek prati ritam prijevoznika koji dostavlja paket. Može vas obavijestiti o svakom skeniranju, samo važnim koracima ili „Delivery only“. „Important steps“ (dostava, preuzimanje, carina, neuspjeli pokušaji i povrati) upozorava vas na carinu vaše zemlje (`Shipment started the customs clearance process at destination`), na GOFO-ov `The driver is out for delivery` i iMileov `Delivery, Our delivery associate is out for delivery.` te na dostavu, ali ne na izvozno carinjenje u Kini, let, puštanje s carine ili `Shipment is out for delivery`. Peek ne može kontaktirati TopYou niti prodavača umjesto vas.

## Pitanja o TopYou praćenju

### Što je TopYou (通邮 / SZTY56)?

To je 深圳市通邮物流科技（集团）股份有限公司, zvana i 通邮集团, Tongyou ili SZTY56, prekogranični špediter u Shenzhenu u Kini. Navodi da je osnovana 2016., ima podružnice i sortirne centre u Shenzhenu, Guangzhouu, Šangaju i drugim kineskim gradovima te obrađuje više od 800.000 narudžbi dnevno.

### Kako izgleda TopYou broj za praćenje i zašto nije pronađen?

TopYou tovarni brojevi imaju 17 znakova: `TYZR` (ili `TYZ` i drugo slovo), jedno slovo, deset znamenki i `YQ`. TopYouov alat za praćenje na track.szty56.com razlikuje velika i mala slova i odgovara 查询不到 kada je broj nepoznat ili 暂无轨迹信息 prije prvog skeniranja.

### Zašto TopYou prikazuje moju zemlju prije nego što paket napusti Kinu?

Zato što TopYouov alat za praćenje uz vlastita skeniranja ispisuje odredišnu zemlju, čak i u polaznoj zračnoj luci. Ravnajte se prema tekstu: `Arrived at airport of the original country` znači da paket još čeka svoj let.

### Tko dostavlja TopYou pakete u SAD-u, Europi i drugdje?

U Sjedinjenim Državama USPS preuzima paket nakon leta. U Francuskoj i Italiji to može biti GOFO, u Njemačkoj iMile, a u Austriji DPD. Drugdje TopYouov zapis može prikazati drugi broj za praćenje bez navođenja prijevoznika: pitajte prodavača koja tvrtka dostavlja.

### Kako kontaktirati TopYou zbog zakašnjelog ili nestalog paketa?

Najprije se obratite prodavaču ili platformi, jer je trgovina ugovorila pošiljku s TopYouom. Web-stranica TopYoua szty56.com navodi telefonski broj u Shenzhenu (+86 755 8181 9898, radnim danima 9:00–18:00), ali nema službu za primatelje.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefon, radno vrijeme
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – osnovano 2016., podružnice, narudžbe dnevno, usluge
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – TopYouov alat za praćenje
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada EU-a za obradu od 2 € od 1. studenoga 2026.
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po vrsti proizvoda prodanog na daljinu, bez obzira na vrijednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – naziv tvrtke i drugi nazivi, TYZR oblik broja, velika slova na TopYouovu alatu, bez poveznice koju Peek čita, formulacije skeniranja i njihove faze, odredišna zemlja uz TopYouova vlastita skeniranja, pekinško vrijeme i satovi prenesenih skeniranja, USPS preuzima u SAD-u, GOFO u Francuskoj i Italiji, iMile u Njemačkoj i DPD u Austriji, prenesena skeniranja dostavljača i obavijest preuzimnog mjesta, drugi broj, Lastmile broj na poštanskoj liniji i naziv linije, nepoznati brojevi i brojevi bez skeniranja, podaci paketa prije nego što ga TopYou ima, što Peek prikazuje i kako predaje paket
:::
