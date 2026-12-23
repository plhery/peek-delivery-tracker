---
title: TopYou praćenje: TYZR brojevi, skenovi i ko dostavlja
description: Pratite TopYou (通邮 / SZTY56) paket iz Kine: TYZR…YQ brojevi, značenje skenova, dostavni prevoznici (USPS, GOFO, iMile, DPD) i kontakt u Šendženu.
slug: topyou-pracenje-posiljke
published: 2026-11-29
updated: 2026-12-24
---

TopYou (通邮, Tongyou, 通邮集团 ili SZTY56 — 深圳市通邮物流科技（集团）股份有限公司, koja navodi da je osnovana u Šendženu 2016. godine) je prekogranični špediter koji vodi međunarodne linije iz Kine. Nalepite svoj tovarni list `TYZR…YQ` od 17 znakova u polje iznad (ili velikim slovima na `track.szty56.com`) da biste ga pratili iz Šendžena kroz izvoz, let, carinu i predaju na poslednjoj milji, kao što su USPS u SAD, GOFO u Francuskoj i Italiji, iMile u Nemačkoj ili DPD u Austriji.

## TopYou broj za praćenje: kako izgleda

Tovarni listovi TopYou sastoje se od TYZR, jednog slova, deset cifara i YQ, ukupno 17 znakova; neki umesto R imaju drugo slovo. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `TYZRA0000000017YQ` | TYZR, slovo, deset cifara i YQ: tovarni list TopYou. |
| `TYZRA000000017YQ` | Samo devet cifara: nije raspored TopYou. Proverite da li nedostaje cifra. |
| `JXCAB0000000017YQ` | Takođe se završava na YQ, kao tovarni listovi drugih kineskih špeditera, ali počinje sa JXC: broj [Juxi Expressa](carrier:juxi-express). |

Razmaci i mala slova nisu važni kad broj nalepite u Peek. Sopstveni alat za praćenje TopYou, [track.szty56.com](https://track.szty56.com/), razlikuje velika i mala slova, pa tamo broj upišite velikim slovima. Ako ne možete da ga nađete u podacima porudžbine, pogledajte [kako da pronađete svoj broj za praćenje](guide:find-tracking-number).

**Drugi broj.** Zapis TopYou može da sadrži i sopstveni broj dostavnog prevoznika, koji alat za praćenje TopYou prikazuje.

**Kopirajte broj, ne link.** Peek ne čita nijedan link sa alata za praćenje TopYou: nalepite sam broj.

## Objašnjenje statusa praćenja TopYou

TopYou piše svoje skenove na engleskom. Redosledom kojim ih paket dobija:

| TopYou navodi | Šta znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Parcel Data Received` | Prodavnica je poslala TopYou podatke o paketu, ali TopYou još nema paket. | „Label created” |
| `Arrived at the first mile sorting center` | Skladište TopYou u Kini ima paket: prvi sken u rukama TopYou. | „Received by carrier” |
| `Departed from the first mile sorting center` | Napustio je to skladište. | „In transit” |
| `Arrived at airport of the original country` | Na aerodromu sa kog poleće, pre leta. | „In transit” |
| `Departed from Airport to destination country` | Let ka vašoj zemlji je poleteo. | „In transit” |
| `Arrived at destination airport` | Sleteo je u vašu zemlju. | „In transit” |
| `Departed from customs of` | Carina vaše zemlje ga je oslobodila. TopYou ostavlja zemlju posle „of” praznu, a Peek izostavlja „of”. | „In transit” |
| `At U.S. Postal Service facility, Accepted by U.S. Postal Service` | U SAD: USPS je posle leta preuzeo paket od TopYou. Nije nova pošiljka. | „In transit” |

**Noviji tovarni listovi.** Neke od istih koraka TopYou na novijim tovarnim listovima formuliše drugačije:

| TopYou navodi | Šta znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Carrier received the shipment` | TopYou ima paket u Kini: njegov prvi sken. | „Received by carrier” |
| `Shipment arrived at a carrier facility` | Kreće dalje iz prvog skladišta TopYou. Paket se ne prima ponovo. | „In transit” |
| `Shipment started the customs clearance process at origin` | Kinesko izvozno carinjenje, rutinski korak pre leta. Carina ga ne zadržava i nije uvozna carina vaše zemlje. | „In transit” |
| `Shipment arrived in the destination country` | Stigao je u vašu zemlju. | „In transit” |
| `Shipment started the customs clearance process at destination` | Kod uvozne carine vaše zemlje je. | „At customs” |
| `Shipment completed the customs clearance process at destination` | Ocarinjen i na putu ka dostavnom prevozniku. | „In transit” |
| `Shipment is out for delivery` | Još nije na isporuci, šta god reči govorile: u Francuskoj i Italiji označava primopredaju GOFO-u u njegovom prvom sortirnom centru, danima pre nego što vozač GOFO-a krene. | „In transit” |

**Linije koje dostavlja pošta.** Na liniji koju dostavlja pošta vaše zemlje, TopYou svoje skenove do carine vaše zemlje formuliše na još jedan način:

| TopYou navodi | Šta znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Accepted by carrier` | TopYou ima paket u Kini: njegov prvi sken. | „Received by carrier” |
| `Inbound in sorting center` | Zaveden u prvom skladištu TopYou nekoliko minuta kasnije. Još se ne kreće. | „Received by carrier” |
| `Outbound in sorting center` | Napustio je to skladište. TopYou dodaje `, Lastmile Number:` i broj pod kojim ga pošta dostavlja; Peek sklanja taj završetak iz reda. | „In transit” |
| `Received by line-haul`, `Hand over to airline` | Preuzet za transport, zatim predat avio-kompaniji. | „In transit” |
| `Airline arrived at transit country or district.`, `Airline departed from transit or district country.` | Zastanak na putu ka vašoj zemlji. | „In transit” |
| `Airline arrived at destination country`, `Arrive at destination country` | Stigao je u vašu zemlju. | „In transit” |
| `Export clearance success` | Kineska izvozna carina ga je oslobodila. Nije zadržan. | „In transit” |
| `Import clearance success` | Carina vaše zemlje ga je oslobodila za poštu. Pošta i dalje može da prikazuje sopstvene carinske skenove. | „In transit” |
| `Customs Clearance Completed Successfully` | Carina vaše zemlje ga je oslobodila, nekoliko minuta posle primopredaje dostavnom prevozniku koji sada ima paket. | „In transit” |

**Skenovi dostavnog prevoznika.** Posle primopredaje, alat za praćenje TopYou može da nastavi sopstvenim skenovima dostavnog prevoznika: USPS-ovim za paket u SAD, GOFO-ovim u Francuskoj i Italiji, poput `Arrived at sorting center`, `The package left sorting center` i `Package departed from sorting center` (u nekom od sortirnih centara GOFO-a ili pri odlasku iz njega: „In transit”), `Arrived at GOFO Regional Destination Facility` (u regionalnom depou GOFO-a: „In transit”) i `The driver is out for delivery` (vozač GOFO-a ga donosi: „Out for delivery”).

U Nemačkoj skenovi iMile stižu kao naziv koraka iMile, zarez i rečenica iMile: `In Transit, Your order has been shipped from 【iMile Köln DC Center】.` (poslat dalje iz centra iMile: „In transit”), `Delivery, Your order has arrived at 【Dortmund01】` (u stanici iMile iz koje se dostavlja: „In transit”), `Delivery, Your order has assigned delivery drvier.` (vozač je dodeljen ali još nije krenuo; slovna greška je iMileova: „In transit”) i `Delivery, Our delivery associate is out for delivery.` (vozač iMile ga donosi: „Out for delivery”). Tako red koji počinje sa `Delivery` ne znači da je vozač krenuo. Red iMile koji ništa ne pomera, poput popisa zaliha, ostavlja status kakav je bio. Obaveštenje mesta za preuzimanje koje počinje sa `Arrived, The parcel has been delivered to 【】. Please collect your parcel promptly at 【】 using your pickup code.` znači da paket tamo čeka da ga preuzmete svojim kodom za preuzimanje: „Ready for pickup”.

U Austriji skenovi DPD stižu na engleskom DPD-a: `In parcel delivery center` (u dostavnom depou DPD-a: „In transit”), `In delivery` (vozač DPD-a ga donosi: „Out for delivery”), `Unfortunately, consignee not present. Notification was left.` (nikoga nije bilo i DPD je ostavio obaveštenje: „Delivery attempted”), `Parcel was handed over to Pickup parcel shop` i `Takeover by Pickup parcel shop` (čeka vas u DPD Pickup prodavnici: „Ready for pickup”) i `Parcel was not picked up` (nije preuzet na vreme, pa ga DPD vraća pošiljaocu: „Needs attention”).

Kada prođu dva dana bez novog skena, TopYou u svoje ime upisuje `Parcel in transit` („In transit”): to je obaveštenje kompanije TopYou, a ne nov sken, i još nije znak da vam vozač donosi paket.

## Ko dostavlja pakete TopYou

**Sjedinjene Države.** USPS preuzima paket sa linije TopYou posle leta, a alat za praćenje TopYou može da nastavi sa njegovim skenovima. Drugi broj u zapisu TopYou tada je broj po kom ga prati [USPS](carrier:usps).

**Francuska i Italija.** Može da dostavlja GOFO: [GOFO France](carrier:gofo-fr) ili [GOFO Italy](carrier:gofo-it). Alat za praćenje TopYou prikazuje primopredaju kao `Shipment is out for delivery`, zatim skenove GOFO-a.

**Nemačka.** Može da dostavlja [iMile](carrier:imile), a alat za praćenje TopYou tada nastavlja skenovima iMile.

**Austrija.** Može da dostavlja [DPD Austria](carrier:dpd-at), a alat za praćenje TopYou tada nastavlja skenovima DPD-a.

**Drugde.** Zapis TopYou može da navede broj dostavnog prevoznika, ali ne i njegovo ime, a ni naziv linije TopYou kojom paket putuje vam to ne kaže: linija može da nosi ime drugog prevoznika. Na liniji koju dostavlja pošta, broj pošte takođe završava red `Outbound in sorting center`, posle `Lastmile Number:`. Zato pitajte prodavca koja firma dostavlja vašu porudžbinu.

## TopYou paket ne stiže ili je praćenje stalo

**Zaglavljen na `Shipment started the customs clearance process at destination`.** Paket ima carina vaše zemlje. Ako vam traže uvozne dažbine, koje u EU sada uključuju naknadu za rukovanje od 2 € po vrsti proizvoda (važi od 1. novembra 2026), pogledajte [paketi zadržani na carini](guide:customs); ako ostane tamo danima, javite prodavcu. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Ništa posle `Departed from customs`, `Shipment completed the customs clearance process at destination`, `Customs Clearance Completed Successfully` ili `Import clearance success`.** Dostavni prevoznik bi trebalo da ima paket. Potražite njegov broj na alatu za praćenje TopYou ili pitajte prodavca koji prevoznik dostavlja i pod kojim brojem. Pozadina u [praćenje paketa iz Kine](guide:tracking-from-china).

**Nije pronađeno ili još nema skenova.** Alat za praćenje TopYou odgovara 查询不到 (nije pronađeno) za broj koji ne poznaje, a pre prvog skena može da odgovori 暂无轨迹信息 (još nema podataka o praćenju). Peek tada prikazuje „Waiting for TopYou” i nastavlja da proverava; ako TopYou ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana. Peek po odgovoru TopYou prepoznaje kada TopYou vodi pošiljku ali je još nije skenirao. TopYou tada poznaje broj: Peek nastavlja da proverava i prikazuje „Waiting for TopYou”, bez zahteva da proverite broj. Ako TopYou jedan dan ili duže prikazuje samo `Parcel Data Received`, Peek kaže „The sender hasn’t handed it to TopYou yet.” Pitajte prodavnicu kada će ga poslati. Proverite broj znak po znak prema poruci prodavca; ako posle nekoliko dana ništa ne stigne, pitajte prodavca da li je paket zaista poslat.

**Dostavljeno, ali ništa nije stiglo.** Kod američkog paketa koji dostavlja USPS: pitajte svoju poštu, pa javite prodavcu. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljen ili vraćen.** Prodavac je zakazao paket kod TopYou, pa od prodavca ili platforme tražite povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt broj TopYou i korisnička služba

Prema podacima od 23. decembra 2026, sajt TopYou, [szty56.com](https://www.szty56.com/), navodi broj telefona u Šendženu, +86 755 8181 9898 (0755-81819898 u Kini), liniju za upite +86 180 2584 4454, imejl `2543370662@qq.com` i radno vreme od 9:00 do 18:00 radnim danima, bez vremenske zone. Ne navodi nikakvu službu za primaoce: njegovi klijenti su prodavnice koje šalju preko njega. Prodavac je zakazao paket kod TopYou i on je taj koga pitate za porudžbinu, a platformu ako prodavac ne odgovara.

## Praćenje paketa TopYou u Peeku

[Peek](/) prepoznaje broj TopYou po obliku: TYZR, slovo, deset cifara i YQ, koji ne koristi nijedan drugi prevoznik u njegovom katalogu. Sa drugim slovom umesto R, oblik je samo slabo poklapanje: Peek prikazuje „Checking tracking services…” i pita alat za praćenje TopYou da li poznaje broj. Peek pita alat za praćenje TopYou samo za brojeve ova dva oblika. Ako imate samo broj dostavnog prevoznika, nalepite njega umesto toga: Peek prati više od 5.500 prevoznika.

Peek čita sopstveni alat za praćenje TopYou i prikazuje status, svaki sken rečima TopYou ili prevoznika koga prenosi, odredišnu zemlju i težinu iz zapisa TopYou. Mesto koje je samo zemlja izostavlja se iz sopstvenih skenova TopYou, tako da aerodromski sken u Kini ne izgleda kao da je u vašoj zemlji. Kad zapis TopYou označi paket kao dostavljen ili vraćen, Peek prikazuje „Delivered” ili „Returned to sender”, čak i ako reči poslednjeg skena to ne kažu. Sopstveni skenovi TopYou su po pekinškom vremenu. Za skenove dostavnog prevoznika koje prenosi, alat za praćenje TopYou ne daje uvek tačnu vremensku zonu, pa Peek utvrđuje njihovo vreme; sve ih prikazuje u vremenskoj zoni vašeg uređaja. Nema očekivanog datuma dostave: TopYou ga ne daje.

Kad zapis TopYou sadrži broj dostavnog prevoznika, Peek ga isprobava kod pošte vaše zemlje ako je u pitanju važeći međunarodni broj poštanske pošiljke (dva slova, devet cifara sa ispravnom kontrolnom cifrom, dva slova), ili inače kod jedinog prevoznika kom oblik sigurno pripada, pod uslovom da Peek čita sopstveno praćenje tog prevoznika. Čim taj prevoznik pokaže sken barem jednako nov kao najnoviji sken TopYou, Peek prati paket tamo i prikazuje oba broja, zadržavajući skenove TopYou u istoriji. Broj koji Peek ne može da veže za jednog prevoznika, poput samih 20 cifara koje koriste USPS i drugi, ne isprobava se: Peek ostaje na alatu za praćenje TopYou, koji može da prikazuje i skenove dostavnog prevoznika.

Peek proverava do svakih 10 minuta dok imate otvoren paket, ili na dan dostave sa uključenim obaveštenjima (inače svakog sata), i svakog sata čim TopYou utihne: posle 12 sati bez novog skena dok paket još prikazuje „Label created” ili „Received by carrier”, ili posle dva dana u bilo kom drugom koraku, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kad paket krene na isporuku, proverava do svaka 2 minuta: tog dana od 6:00 po lokalnom vremenu, dok god odgovara sopstveni alat za praćenje TopYou. Putem servisa za praćenje proverava svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan kada paket krene na isporuku dok imate otvoren paket ili uključena obaveštenja. Kad drugi prevoznik preuzme dostavu, Peek prati tempo prevoznika koji dostavlja paket. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skenu, samo važnim koracima ili „Delivery only”. „Important steps” (dostava, preuzimanje, carina, neuspeli pokušaji i povraćaji) obaveštava vas o carini vaše zemlje (`Shipment started the customs clearance process at destination`), o GOFO-ovom `The driver is out for delivery` i iMileovom `Delivery, Our delivery associate is out for delivery.`, kao i o dostavi, ali ne o izvoznom carinjenju u Kini, letu, puštanju sa carine niti o `Shipment is out for delivery`. Peek ne može umesto vas da kontaktira TopYou ni prodavca.

## Pitanja o praćenju TopYou

### Šta je TopYou (通邮 / SZTY56)?

To je 深圳市通邮物流科技（集团）股份有限公司, nazivana i 通邮集团, Tongyou ili SZTY56, prekogranični špediter iz Šendžena u Kini. Navodi da je osnovana 2016. godine, da ima filijale i sortirne centre u Šendženu, Guangdžouu, Šangaju i drugim kineskim gradovima i da obrađuje više od 800.000 porudžbina dnevno.

### Kako izgleda broj za praćenje TopYou i zašto nije pronađen?

Tovarni listovi TopYou imaju 17 znakova: `TYZR` (ili `TYZ` i drugo slovo), jedno slovo, deset cifara i `YQ`. Alat za praćenje TopYou na track.szty56.com razlikuje velika i mala slova i odgovara 查询不到 kada je nepoznat ili 暂无轨迹信息 pre prvog skena.

### Zašto TopYou prikazuje moju zemlju pre nego što paket napusti Kinu?

Zato što alat za praćenje TopYou upisuje odredišnu zemlju pored svojih sopstvenih skenova, čak i na polaznom aerodromu. Vodite se tekstom: `Arrived at airport of the original country` znači da paket još čeka svoj let.

### Ko dostavlja pakete TopYou u SAD, Evropi i drugde?

U Sjedinjenim Državama USPS preuzima posle leta. U Francuskoj i Italiji to može biti GOFO, u Nemačkoj iMile, a u Austriji DPD. Drugde zapis TopYou može prikazivati drugi broj za praćenje bez navođenja prevoznika: pitajte prodavca koja firma dostavlja.

### Kako da kontaktiram TopYou zbog zakasnelog ili izgubljenog paketa?

Prvo pitajte prodavca ili platformu, jer je prodavnica zakazala pošiljku kod TopYou. Sajt TopYou szty56.com navodi broj telefona u Šendženu (+86 755 8181 9898, radnim danima 9:00–18:00), ali nema službu podrške za primaoce.

:::sources
- [TopYou: 通邮集团 (home page)](https://www.szty56.com/) – telefon, radno vreme
- [TopYou: 关于我们 (about)](https://www.szty56.com/view?path=about/about) – osnovano 2016, filijale, porudžbine dnevno, usluge
- [TopYou: 轨迹查询 (tracking)](https://track.szty56.com/) – alat za praćenje TopYou
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada Unije za rukovanje od 2 € od 1. novembra 2026
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € po vrsti proizvoda prodatog na daljinu, bez obzira na vrednost
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – naziv firme i drugi nazivi, oblik broja TYZR, velika slova na alatu za praćenje TopYou, nema linkova koje Peek čita, formulacije skenova i njihove faze, odredišna zemlja pored sopstvenih skenova TopYou, pekinško vreme i satovi prenetih skenova, preuzimanje USPS-a u SAD, GOFO u Francuskoj i Italiji, iMile u Nemačkoj i DPD u Austriji, preneti skenovi dostavnog prevoznika i obaveštenje preuzimnog mesta, drugi broj, broj Lastmile na poštanskoj liniji i naziv linije, nepoznati brojevi i brojevi bez skenova, podaci o paketu pre nego što ga TopYou ima, šta Peek prikazuje i kako predaje paket
:::
