---
title: ECMS Express praćenje: brojevi, skeniranja i ko dostavlja
description: Pratite paket ECMS Express (易客满): kako izgledaju 16-znakovni brojevi, značenje skeniranja, ko dostavlja i kako kontaktirati ECMS.
slug: ecms-express-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, takođe ECMS Global) međunarodna je ekspresna kompanija koja prevozi pakete za internet prodavnice. Ako je prodavnica poslala vašu porudžbinu preko ECMS-a, broj ima 16 znakova i počinje sa EC, ES, AP ili AX: nalepite ga u polje iznad. ECMS prevozi paket u inostranstvo i kroz carinu, a zatim ga isporučuje lokalni prevoznik.

## Broj za praćenje ECMS Express: kako izgleda

Brojevi ECMS-a imaju 16 znakova: EC, ES, AP ili AX, zatim tri do pet slova, a ostatak čine cifre. Sa izmišljenim znakovima:

| Broj | Šta je to |
| --- | --- |
| `ECLAX48291057364` | EC, tri slova i jedanaest cifara: broj ECMS-a. |
| `ECSZXA4829105736` | EC, četiri slova i deset cifara: takođe ECMS. |
| `ECSZXAB482910573` | EC, pet slova i devet cifara: takođe ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Isti rasporedi koji počinju sa ES, AP ili AX. |
| `ECLAX4829105736` | Samo 15 znakova: nije raspored ECMS-a. Proverite da li nedostaje cifra. |

Nijedan drugi prevoznik u katalogu aplikacije Peek ne koristi ove rasporede. Razmaci i mala slova u Peek-u nisu važni.

**Gde ga pronaći.** ECMS štampa broj na tovarnom listu na nalepnici paketa, a prodavnica ga prosleđuje u mejlu o slanju ili na stranici vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

**Link za praćenje.** Link ka sistemu za praćenje ECMS-a koji se završava sa `?number=` i brojem upisuje taj broj i otvara slikovnu proveru. Drugi ECMS linkovi nose broj iza `orderNumber=` ili `trackingno=`. Bilo koji od njih možete nalepiti u Peek: on sam pronalazi ECMS broj u linku.

## Objašnjenje statusa praćenja ECMS Express

Sistem za praćenje ECMS-a najpre traži da prođete slikovnu proveru („Security verification”). Zatim sažima paket u jednu od osam oznaka, od Shipment Information Received do Delivered ili Exception, i navodi skeniranja, najnovija prva, sa datumom, vremenom i mestom. Peek prikazuje svako skeniranje rečima iz zapisa ECMS-a. Redosledom kojim ih paket dobija:

| ECMS navodi | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Prodavnica je poslala podatke o paketu ECMS-u. ECMS još nema sam paket. | „Label created” |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS je primio dokumenta potrebna za carinjenje ili proverio lični dokument primaoca. I dalje nije skeniranje samog paketa. | „Label created” |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Polazno skladište ECMS-a primilo je paket: prvo stvarno skeniranje. | „Received by carrier” |
| `Parcel has arrived at export distribution warehouse` | U izvoznom distributivnom skladištu ECMS-a, istog dana kao to prvo skeniranje. | „In transit” |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Paket je napustio to skladište. | „In transit” |
| `Flight departure`, `Flight arrival` | Let je poleteo, a zatim sleteo. | „In transit” |
| `Arriving notification received from terminal` | Kargo terminal aerodroma javlja da je teret sa leta stigao. | „In transit” |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Skladište ECMS-a na dolaznom aerodromu: paket stiže pre uvozne carine i izlazi čim se carinjenje završi. | „In transit” |
| `Shipment started customs clearance process.` | Carina u zemlji odredišta sprovodi carinjenje. | „At customs” |
| `Shipment completed customs clearance process.` | Uvozna carina ga je pustila dalje. | „In transit” |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | U objektu u zemlji odredišta, gde se meri i čeka lokalnog prevoznika. | „In transit” |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS predaje paket lokalnom prevozniku koji ga dostavlja. Od sada se može pojaviti njegov broj. | „In transit” |
| `Return to origin` | Problem u odredišnom centru, ne uvek povraćaj: u istoriji sačuvanoj u kodu Peek-a lokalni prevoznik je sutradan preuzeo paket i dostava se nastavila. | „Needs attention” |
| `Local carrier has accepted package for final delivery` | Lokalni prevoznik je preuzeo paket. | „In transit” |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Kretanje mrežom lokalnog prevoznika, kako prosleđuje ECMS. Drugi red može da se ponovi narednih dana. | „In transit” |
| `Shipment is out for delivery.` | Na dostavnoj ruti. | „Out for delivery” |
| `Available for pickup` | Lokalni prevoznik čuva paket spreman za vaše preuzimanje. | „Ready for pickup” |
| `Shipment delivered to customer` | Isporučeno. | „Delivered” |

**Na kineskom.** Neke istorije daju ove korake na kineskom, a Peek im dodeljuje istu fazu kao njihovim engleskim parnjacima: `发货预报已收到，正在等待货物到达我们的始发站仓库` (podaci primljeni, čeka se paket), `干线航班起飞` i `干线航班已到达` (let poleteo, sleteo), `货物已进入清关流程` (na carini), `货物已清关放行` (ocarinjeno), `货物已到达目的站仓库` (u odredišnom skladištu) i `货物出库前往配送中心安排最终派送` (na putu ka lokalnom prevozniku).

**Vremena.** Svojim skeniranjima ECMS dodeljuje sat i UTC pomeraj stanice koja ih je zabeležila, i Peek ih tako čita. Skeniranja lokalnog prevoznika, kako ih ECMS prosleđuje, imaju nulti pomeraj: Peek ih čita kao UTC, osim ako bi skeniranje iz tog izvora tada palo više od deset minuta nakon trenutka kada ga je ECMS zabeležio; tada Peek čita vremena tog izvora kao lokalna vremena, datirana prema mestu. Red leta (`Flight departure`, `Flight arrival`) sa vremenom tačno u ponoć navodi samo dan leta i u Peek-u se prikazuje kao taj dan bez vremena. Pogledajte i [praćenje paketa iz Kine](guide:tracking-from-china).

## Ko dostavlja pakete ECMS Express

Za poslednju deonicu ECMS navodi da sarađuje „sa pouzdanim lokalnim prevoznicima”. Njegov sistem za praćenje može da navede tog prevoznika u okviru „Last Mile Delivery” kao „LM Provider”, sa sopstvenim brojem prevoznika pod „LM Tracking No.” i linkom „Track with …”. U istorijama koje čuva kod Peek-a lokalni prevoznik u Sjedinjenim Američkim Državama je [SpeedX](carrier:speedx), čija skeniranja ECMS prosleđuje kao `Parcel in transit during last mile delivery`.

**Koliko traje.** ECMS kaže da zavisi od zemlje polaska, odredišta i usluge. Iz Sjedinjenih Američkih Država njegova stranica usluga navodi 3 do 6 radnih dana do Ujedinjenog Kraljevstva, 3 do 11 do Kanade, 3 do 8 do Australije i 4 do 8 do Evropske unije.

**Pokušaji dostave i preuzimanje** prate pravila lokalnog prevoznika, pa pitajte njega: ECMS ne objavljuje pravila za primaoce. Pogledajte [propuštena dostava](guide:missed-delivery).

## Paket ECMS Express ne stiže ili praćenje stoji

**„We could not find a shipment for this tracking number.”** Sistem za praćenje ECMS-a ne poznaje broj: greška u kucanju ili prodavnica još nije poslala podatke ECMS-u. Peek prikazuje „Waiting for ECMS Express” i nastavlja da proverava. Proverite broj; ako posle nekoliko dana ništa ne stigne, pitajte prodavca da li je paket zaista poslat. Ako ECMS ni posle dva dana ne poznaje broj, a ne pronađe ga ni jedan servis za praćenje, Peek to javlja i dodaje da paket iz inostranstva može da se pojavi tek za nekoliko dana.

**Zaglavljeno na `Virtual Manifest has been received`.** ECMS ima podatke, ali ne i paket. Pitajte prodavnicu kada je predala paket.

**Zaglavljeno na carini.** Posle `Shipment started customs clearance process.` paket čeka carinu vaše zemlje. Česta pitanja ECMS-a navode da kod DDU ili DAP pošiljaka primalac može morati da plati carinu i poreze pre isporuke; kod DDP pošiljaka obično ih unapred plaća pošiljalac. Britanska stranica podrške ECMS-a dodaje da ECMS ne isporučuje paket dok carina i porezi nisu plaćeni, a ako uplata ne stigne u roku od 30 dana, počinje da ga vraća. Ako se od vas traži uplata, pogledajte [paketi zadržani na carini](guide:customs).

**Ništa posle `Shipment is tendering to third party carrier for final delivery.`** Lokalni prevoznik ima paket ili će ga uskoro preuzeti, a njegovo praćenje može biti ispred ECMS-a. Pronađite njegov naziv i broj u okviru „Last Mile Delivery” na sajtu ECMS-a i, ako Peek već ne prati paket tamo, dodajte i taj broj u Peek. Više o tome u članku [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Isporučeno, ali ništa nije stiglo.** Pitajte lokalnog prevoznika gde je ostavio paket, pa obavestite prodavca. Pogledajte [isporučeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno, oštećeno ili pogrešni artikli.** Česta pitanja ECMS-a upućuju vas na prodavnicu ili prodavca radi zamene ili povraćaja novca. Reklamaciju kod ECMS-a može da podnese samo pošiljalac, pisanim putem u roku od 30 dana otkako je ECMS primio paket, pa brzo obavestite prodavnicu. Pogledajte [izgubljeni paketi](guide:lost-parcel).

**Vraćeno.** Razlozi koje ECMS navodi uključuju zabranjene ili ograničene predmete, pogrešne ili nepotpune podatke za slanje, carinske probleme, neplaćene carine i poreze i primaoca koji ne može da završi carinske korake. Sam red `Return to origin` nije dokaz povraćaja: ako u roku od nekoliko dana ne uslede skeniranja lokalnog prevoznika, pitajte prodavca. Pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

**Otkazivanje ili izmena porudžbine.** ECMS to ne može: on je samo prevoznik. Pitajte prodavca.

## Kontakt telefon i korisnička podrška ECMS Express

Stranica Contact Us kompanije ECMS navodi ove brojeve za zemlje engleskog govornog područja, bez vremenske zone uz radno vreme. Kanada i Irska nemaju sopstveni unos.

- **Sjedinjene Američke Države**: +1 626 956 5388, customerserviceus@ecmsglobal.com, ponedeljak do petak, 09:00 do 18:00.
- **Ujedinjeno Kraljevstvo**: 01753 528888, cs.uk@ecmsglobal.com, ponedeljak do petak, 08:30 do 17:00.
- **Australija**: +61 2 8317 6262, cs.au@ecmsglobal.com, ponedeljak do petak 11:00 do 20:00, subota 11:00 do 15:00.
- **Formular za poruke**: „Shipment Support” kao vrsta upita, sa poljem za broj za praćenje. Svaki region ima i imejl adresu.

## Praćenje paketa ECMS Express pomoću aplikacije Peek

[Peek](/) prepoznaje ECMS broj po njegovom obliku i pomoću njega proverava sistem za praćenje ECMS-a. Nisu potrebni nalog, poštanski broj ni broj telefona.

Slikovna provera ECMS-a je zadatak sabiranja ili oduzimanja jednocifrenih brojeva. Peek ga sam čita i, ako to ne uspe, pokušava još jednom sa novom slikom. Kada ECMS i dalje ne odgovara, Peek u međuvremenu proverava servise za praćenje i prikazuje istoriju koju oni imaju, njihovim rečima.

Peek prikazuje status, svako skeniranje sa gradom, regionom i državom, kao i zemlju odredišta, najnovija prva, sa svim vremenima u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava redom „Times are in your time zone:” i njenim nazivom. Izostavlja referencu prodavnice i sve linkove za plaćanje iz zapisa ECMS-a i ne prikazuje težinu niti očekivani datum dostave.

Kada zapis ECMS-a imenuje lokalnog prevoznika kog Peek poznaje, Peek prikazuje „Delivery with” tog prevoznika, sa njegovim brojem kada ga skeniranja ECMS-a daju. Dok taj prevoznik ima samo najavu paketa bez sopstvenog skeniranja, umesto toga prikazuje „Announced to …, not received yet”. Ako Peek čita sopstveno praćenje tog prevoznika, pita i njega, a čim taj prevoznik prikaže skeniranje bar jednako sveže kao poslednje ECMS-ovo, Peek prati paket tamo i čuva ECMS-ova skeniranja. Inače dodajte „LM Tracking No.” kao zaseban paket: Peek prati više od 5.500 prevoznika.

Dok držite paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada paket izlazi na dostavu do svaka 2 minuta, dok god odgovara sopstveno praćenje ECMS-a; inače jednom na sat. Na dan dostave Peek posle nekoliko sati bez novosti proverava ređe. Samo preko servisa za praćenje proverava svakog sata, na svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan izlaska na dostavu dok ga držite otvorenim ili su uključena obaveštenja. Čim Peek prati paket kod lokalnog prevoznika, prati tempo tog prevoznika. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava jednom na sat, a na svakih 6 sati kada paket sedam dana bez novosti prikazuje „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o „Every scan”, „Important steps” ili „Delivery only”. „Important steps” obuhvata carinski korak ECMS-a, `Return to origin`, dostavnu rutu, `Available for pickup` i dostavu, ali ne letove niti skladišna skeniranja. Peek ne može umesto vas da kontaktira ECMS niti prodavca.

## Pitanja o praćenju ECMS Express

### Šta je ECMS Express (易客满)?

Međunarodna ekspresna i logistička kompanija, osnovana 2013. godine, sa sopstvenim filijalama u kontinentalnoj Kini, Hongkongu, Singapuru, SAD, Ujedinjenom Kraljevstvu, Evropi, Južnoj Koreji i Japanu. Njen kineski sajt navodi naziv kompanije kao 天津易客满国际物流有限公司.

### Gde mogu da pratim paket ECMS Express?

U polju iznad ili na stranici „Track Your Shipment” kompanije ECMS na ecmsglobal.com, nakon što prođete slikovnu proveru.

### Ko dostavlja pakete ECMS Express u mojoj zemlji?

Lokalni prevoznik sa kojim ECMS sarađuje i kog praćenje ECMS-a može da navede pod „LM Provider”. U istorijama koje čuva kod Peek-a to je SpeedX u SAD; za druge zemlje proverite taj okvir ili pitajte prodavca.

### Šta znači „Shipment is tendering to third party carrier for final delivery”?

ECMS predaje vaš paket lokalnom prevozniku koji ga isporučuje, čiji broj zatim može da se pojavi pod „LM Tracking No.” u praćenju ECMS-a. Peek prikazuje „In transit”.

### Kome da se obratim zbog nestalog paketa ECMS Express?

Prvo prodavcu: česta pitanja ECMS-a upućuju primaoce na prodavnicu radi povraćaja novca i zamene, a reklamaciju ECMS-u može da podnese samo pošiljalac. Za samu dostavu pitajte lokalnog prevoznika; ECMS navodi brojeve telefona u SAD, Ujedinjenom Kraljevstvu i Australiji.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – ekspres za internet prodavnice
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – osnovano 2013.
- [易客满: 关于我们 (o nama)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, sopstvene filijale, naziv kompanije
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – lokalni prevoznici za poslednju deonicu, rokovi tranzita iz Sjedinjenih Američkih Država
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – slikovna provera, sažete oznake, skeniranja, okvir „Last Mile Delivery”, poruka da nije pronađeno, link
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – tovarni list, carine i porezi, povraćaji, otkazivanje, izgubljeni paketi, reklamacije pošiljaoca u roku od 30 dana
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionalni brojevi telefona i radno vreme, formular za poruke
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – isporuka tek po plaćanju carine i poreza, vraćanje posle 30 dana bez uplate
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblici brojeva, linkovi, slikovna provera i ponovni pokušaj, formulacije skeniranja na engleskom i kineskom i njihove faze, satovi, mesta, lokalni prevoznik i njegov broj, šta Peek izostavlja, servisi za praćenje
:::
