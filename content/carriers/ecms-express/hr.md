---
title: ECMS Express praćenje: brojevi, skeniranja i tko dostavlja
description: Pratite pošiljku ECMS Express (易客满): kako izgledaju 16-znakovni brojevi, značenje skeniranja, tko dostavlja i kako kontaktirati ECMS.
slug: ecms-express-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, također ECMS Global) međunarodna je ekspresna tvrtka koja prevozi pakete za internetske trgovine. Ako je trgovina poslala vašu narudžbu putem ECMS-a, vaš broj ima 16 znakova i počinje s EC, ES, AP ili AX: zalijepite ga u polje iznad. ECMS prevozi paket u inozemstvo i kroz carinu, a zatim ga dostavlja lokalni dostavljač.

## Broj za praćenje ECMS Express: kako izgleda

Brojevi ECMS-a imaju 16 znakova: EC, ES, AP ili AX, zatim tri do pet slova, a ostatak čine znamenke. S izmišljenim znakovima:

| Broj | Što je to |
| --- | --- |
| `ECLAX48291057364` | EC, tri slova i jedanaest znamenki: broj ECMS-a. |
| `ECSZXA4829105736` | EC, četiri slova i deset znamenki: također ECMS. |
| `ECSZXAB482910573` | EC, pet slova i devet znamenki: također ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Isti rasporedi s početkom ES, AP ili AX. |
| `ECLAX4829105736` | Samo 15 znakova: nije raspored ECMS-a. Provjerite nedostaje li znamenka. |

Nijedan drugi dostavljač u katalogu Peeka ne koristi ove rasporede. Razmaci i mala slova u Peeku nisu važni.

**Gdje ga pronaći.** ECMS ispisuje broj na tovarnom listu na naljepnici paketa, a trgovina ga prosljeđuje u e-poruci o slanju ili na stranici vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Poveznica za praćenje.** Poveznica na alat za praćenje ECMS-a koja završava s `?number=` i brojem upisuje taj broj i otvara slikovnu provjeru. Druge poveznice ECMS-a nose broj iza `orderNumber=` ili `trackingno=`. Bilo koju od njih možete zalijepiti u Peek: on pronalazi ECMS-ov broj u poveznici.

## Objašnjenje statusa praćenja ECMS Express

Alat za praćenje ECMS-a najprije traži da prođete slikovnu provjeru („Security verification“). Zatim sažima paket jednom od osam oznaka, od Shipment Information Received do Delivered ili Exception, i navodi skeniranja, najnovija prva, s datumom, vremenom i mjestom. Peek prikazuje svako skeniranje riječima iz zapisa ECMS-a. Redoslijedom kojim ih paket dobiva:

| ECMS navodi | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Trgovina je poslala podatke o paketu ECMS-u. ECMS još nema sam paket. | „Label created“ |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS je zaprimio dokumente potrebne za carinjenje ili provjerio osobni dokument primatelja. Još uvijek nije skeniranje samog paketa. | „Label created“ |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Polazno skladište ECMS-a primilo je paket: prvo stvarno skeniranje. | „Received by carrier“ |
| `Parcel has arrived at export distribution warehouse` | U izvoznom distribucijskom skladištu ECMS-a, istog dana kao to prvo skeniranje. | „In transit“ |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Paket je napustio to skladište. | „In transit“ |
| `Flight departure`, `Flight arrival` | Let je poletio, a zatim sletio. | „In transit“ |
| `Arriving notification received from terminal` | Teretni terminal zračne luke javlja da je teret leta stigao. | „In transit“ |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | Skladište ECMS-a u dolaznoj zračnoj luci: paket ulazi prije uvozne carine i izlazi nakon njezina dovršetka. | „In transit“ |
| `Shipment started customs clearance process.` | Carina u odredišnoj zemlji provodi carinjenje. | „At customs“ |
| `Shipment completed customs clearance process.` | Uvozna carina ga je pustila dalje. | „In transit“ |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | U objektu u odredišnoj zemlji, gdje se važe i čeka lokalnog dostavljača. | „In transit“ |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS predaje paket lokalnom dostavljaču koji ga isporučuje. Od sada se može pojaviti njegov broj. | „In transit“ |
| `Return to origin` | Problem u odredišnom centru, ne uvijek povrat: u povijesti pohranjenoj u kodu Peeka lokalni dostavljač preuzeo je paket sljedećeg dana i dostava se nastavila. | „Needs attention“ |
| `Local carrier has accepted package for final delivery` | Lokalni dostavljač preuzeo je paket. | „In transit“ |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Kretanje mrežom lokalnog dostavljača, kako prenosi ECMS. Drugi redak može se ponoviti u idućim danima. | „In transit“ |
| `Shipment is out for delivery.` | Na dostavnoj ruti. | „Out for delivery“ |
| `Available for pickup` | Lokalni dostavljač drži paket spreman za vaše preuzimanje. | „Ready for pickup“ |
| `Shipment delivered to customer` | Dostavljeno. | „Delivered“ |

**Na kineskom.** Neke povijesti navode ove korake na kineskom, a Peek im dodjeljuje istu fazu kao njihovim engleskim parnjacima: `发货预报已收到，正在等待货物到达我们的始发站仓库` (podaci zaprimljeni, čeka se paket), `干线航班起飞` i `干线航班已到达` (let poletio, sletio), `货物已进入清关流程` (na carini), `货物已清关放行` (ocarinjeno), `货物已到达目的站仓库` (u odredišnom skladištu) i `货物出库前往配送中心安排最终派送` (na putu do lokalnog dostavljača).

**Vremena.** Vlastitim skeniranjima ECMS pridružuje sat i UTC pomak postaje koja ih je zabilježila, a Peek ih tako i čita. Skeniranja lokalnog dostavljača, kako ih prenosi ECMS, nose nulti pomak: Peek ih čita kao UTC, osim ako bi neko skeniranje iz tog izvora tada palo više od deset minuta nakon trenutka kada ga je ECMS zabilježio; tada Peek čita vremena tog izvora kao lokalna vremena s datumom prema mjestu. Redak leta (`Flight departure`, `Flight arrival`) s oznakom točno u ponoć navodi samo dan leta i u Peeku se prikazuje kao taj dan bez vremena. Pogledajte i [praćenje paketa iz Kine](guide:tracking-from-china).

## Tko dostavlja pakete ECMS Express

Za završni dio puta ECMS navodi da surađuje „s pouzdanim lokalnim dostavljačima“. Njegov alat za praćenje može imenovati tog dostavljača u okviru „Last Mile Delivery“ kao „LM Provider“, s vlastitim brojem dostavljača pod „LM Tracking No.“ i poveznicom „Track with …“. U povijestima koje čuva kod Peeka lokalni dostavljač u Sjedinjenim Američkim Državama jest [SpeedX](carrier:speedx), čija skeniranja ECMS prenosi kao `Parcel in transit during last mile delivery`.

**Koliko traje.** ECMS navodi da ovisi o polazištu, odredištu i usluzi. Iz Sjedinjenih Američkih Država njegova stranica usluga navodi 3 do 6 radnih dana za Ujedinjeno Kraljevstvo, 3 do 11 za Kanadu, 3 do 8 za Australiju i 4 do 8 za Europsku uniju.

**Pokušaji dostave i preuzimanje** prate pravila lokalnog dostavljača, pa pitajte njega: ECMS ne objavljuje pravila za primatelje. Pogledajte [propuštenu dostavu](guide:missed-delivery).

## Paket ECMS Express ne stiže ili je praćenje stalo

**„We could not find a shipment for this tracking number.“** Alat za praćenje ECMS-a ne poznaje broj: tipfeler ili trgovina još nije poslala podatke ECMS-u. Peek prikazuje „Waiting for ECMS Express“ i nastavlja provjeravati. Provjerite broj; ako se nakon nekoliko dana ništa ne pojavi, pitajte prodavača je li paket zaista poslan. Ako ECMS ni nakon dva dana ne poznaje broj, a ne pronađe ga ni jedan servis za praćenje, Peek to javlja i dodaje da se paket iz inozemstva može pojaviti tek za nekoliko dana.

**Zapelo na `Virtual Manifest has been received`.** ECMS ima podatke, ali ne i paket. Pitajte trgovinu kada je predala paket.

**Zapelo na carini.** Nakon `Shipment started customs clearance process.` paket čeka carinu vaše zemlje. Česta pitanja ECMS-a navode da kod DDU ili DAP pošiljaka primatelj možda mora platiti carinu i poreze prije dostave; kod DDP pošiljaka obično ih unaprijed plaća pošiljatelj. Britanska stranica podrške ECMS-a dodaje da ECMS ne dostavlja paket dok carina i porezi nisu plaćeni, a ako uplata ne stigne u roku od 30 dana, počinje ga vraćati. Ako se od vas traži plaćanje, pogledajte [pakete zadržane na carini](guide:customs).

**Ništa nakon `Shipment is tendering to third party carrier for final delivery.`** Lokalni dostavljač ima paket ili će ga uskoro preuzeti, a njegovo vlastito praćenje može biti ispred ECMS-a. Pronađite njegov naziv i broj u okviru „Last Mile Delivery“ na stranici ECMS-a i, ako Peek već ne prati paket ondje, dodajte i taj broj u Peek. Više u članku [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating).

**Dostavljeno, ali ništa nije stiglo.** Pitajte lokalnog dostavljača gdje je ostavio paket, a zatim javite prodavaču. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno, oštećeno ili pogrešni artikli.** Česta pitanja ECMS-a upućuju vas na trgovinu ili prodavača radi zamjene ili povrata novca. Reklamaciju ECMS-u može podnijeti samo pošiljatelj, pismeno u roku od 30 dana od trenutka kada je ECMS preuzeo paket, stoga brzo obavijestite trgovinu. Pogledajte [izgubljene pakete](guide:lost-parcel).

**Vraćeno.** Razlozi koje ECMS navodi uključuju zabranjene ili ograničene predmete, netočne ili nepotpune podatke za slanje, carinske probleme, neplaćene carine i poreze te primatelja koji ne može dovršiti carinske korake. Sam redak `Return to origin` nije dokaz povrata: ako se unutar nekoliko dana ne pojave skeniranja lokalnog dostavljača, pitajte prodavača. Pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

**Otkazivanje ili izmjena narudžbe.** ECMS to ne može učiniti: on je samo dostavljač. Pitajte prodavača.

## Kontaktni broj i korisnička služba ECMS Express

Stranica Contact Us tvrtke ECMS navodi ove brojeve za zemlje engleskoga govornog područja, bez vremenske zone uz radno vrijeme. Kanada i Irska nemaju vlastiti unos.

- **Sjedinjene Američke Države**: +1 626 956 5388, customerserviceus@ecmsglobal.com, ponedjeljak do petak, 09:00 do 18:00.
- **Ujedinjeno Kraljevstvo**: 01753 528888, cs.uk@ecmsglobal.com, ponedjeljak do petak, 08:30 do 17:00.
- **Australija**: +61 2 8317 6262, cs.au@ecmsglobal.com, ponedjeljak do petak 11:00 do 20:00, subota 11:00 do 15:00.
- **Obrazac za poruke**: „Shipment Support“ kao vrsta upita, s poljem za broj za praćenje. Svaka regija ima i adresu e-pošte.

## Praćenje paketa ECMS Express pomoću Peeka

[Peek](/) prepoznaje ECMS broj po njegovu obliku i njime ispituje alat za praćenje ECMS-a. Nisu potrebni račun, poštanski broj ni telefonski broj.

Slikovna provjera ECMS-a zadatak je zbrajanja ili oduzimanja jednoznamenkastih brojeva. Peek ga sam čita i, ako ne uspije, pokušava još jednom s novom slikom. Kada ECMS ni tada ne odgovara, Peek u međuvremenu ispituje servise za praćenje i prikazuje povijest koju oni imaju, njihovim riječima.

Peek prikazuje status, svako skeniranje s gradom, regijom i državom te odredišnu zemlju, najnovija prva, sa svim vremenima u vremenskoj zoni vašeg uređaja; na peektracker.com te u aplikacijama za iPhone i Android povijest završava retkom „Times are in your time zone:“ i njezinim nazivom. Izostavlja referencu trgovine i sve poveznice za plaćanje iz zapisa ECMS-a te ne prikazuje masu ni očekivani datum dostave.

Kada zapis ECMS-a imenuje lokalnog dostavljača kojega Peek poznaje, Peek prikazuje „Delivery with“ tog dostavljača, zajedno s njegovim brojem kada ga skeniranja ECMS-a navedu. Dok taj dostavljač ima samo najavu paketa bez vlastitog skeniranja, umjesto toga prikazuje „Announced to …, not received yet“. Ako Peek čita vlastito praćenje tog dostavljača, ispituje i njega, a čim taj dostavljač prikaže skeniranje barem jednako svježe kao posljednje ECMS-ovo, Peek nastavlja pratiti paket ondje i čuva ECMS-ova skeniranja. Inače dodajte „LM Tracking No.“ kao zaseban paket: Peek prati više od 5.500 dostavljača.

Dok imate otvoren paket, ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada paket izlazi na dostavu do svake 2 minute, dok god odgovara vlastiti alat za praćenje ECMS-a; inače jednom na sat. Na dan dostave Peek nakon nekoliko sati bez novosti provjerava rjeđe. Samo putem servisa za praćenje provjerava svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan izlaska na dostavu dok ga imate otvorenog ili su uključene obavijesti. Čim Peek prati paket kod lokalnog dostavljača, preuzima ritam tog dostavljača. Nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) Peek provjerava jednom na sat, a svakih 6 sati kad paket sedam dana bez novosti prikazuje „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati za „Every scan“, „Important steps“ ili „Delivery only“. „Important steps“ obuhvaća carinski korak ECMS-a, `Return to origin`, dostavnu rutu, `Available for pickup` i dostavu, ali ne letove ni skladišna skeniranja. Peek ne može umjesto vas kontaktirati ECMS ni prodavača.

## Pitanja o praćenju ECMS Express

### Što je ECMS Express (易客满)?

Međunarodna ekspresna i logistička tvrtka osnovana 2013. godine s vlastitim podružnicama u kontinentalnoj Kini, Hong Kongu, Singapuru, SAD-u, Ujedinjenom Kraljevstvu, Europi, Južnoj Koreji i Japanu. Njezina kineska stranica navodi naziv tvrtke kao 天津易客满国际物流有限公司.

### Gdje mogu pratiti paket ECMS Express?

U polju iznad ili na stranici „Track Your Shipment“ tvrtke ECMS na ecmsglobal.com, nakon što prođete slikovnu provjeru.

### Tko dostavlja pakete ECMS Express u mojoj zemlji?

Lokalni dostavljač s kojim ECMS surađuje i kojega alat za praćenje ECMS-a može navesti pod „LM Provider“. U povijestima koje čuva kod Peeka to je SpeedX u SAD-u; za druge zemlje provjerite taj okvir ili pitajte prodavača.

### Što znači „Shipment is tendering to third party carrier for final delivery“?

ECMS predaje vaš paket lokalnom dostavljaču koji ga isporučuje, čiji se broj potom može pojaviti pod „LM Tracking No.“ na alatu za praćenje ECMS-a. Peek prikazuje „In transit“.

### Koga kontaktirati zbog nestalog paketa ECMS Express?

Najprije prodavača: česta pitanja ECMS-a upućuju primatelje na trgovinu radi povrata novca i zamjene, a reklamaciju ECMS-u može podnijeti samo pošiljatelj. Za samu dostavu pitajte lokalnog dostavljača; ECMS navodi telefonske brojeve za SAD, Ujedinjeno Kraljevstvo i Australiju.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – ekspresna dostava za internetske trgovine
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – osnovano 2013.
- [易客满: 关于我们 (o nama)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013., vlastite podružnice, naziv tvrtke
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – lokalni dostavljači za završnu dionicu, vremena prijenosa iz Sjedinjenih Američkih Država
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – slikovna provjera, sažeti nazivi, skeniranja, okvir „Last Mile Delivery“, poruka da nije pronađeno, poveznica
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – tovarni list, carine i porezi, povrati, otkazivanje, izgubljeni paketi, reklamacije pošiljatelja u roku od 30 dana
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – regionalni telefonski brojevi i radno vrijeme, obrazac za poruke
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – dostava tek nakon plaćanja carine i poreza, povrat nakon 30 dana bez uplate
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblici brojeva, poveznice, slikovna provjera i ponovni pokušaj, tekstovi skeniranja na engleskom i kineskom te njihove faze, satovi, mjesta, lokalni dostavljač i njegov broj, što Peek izostavlja, servisi za praćenje
:::
