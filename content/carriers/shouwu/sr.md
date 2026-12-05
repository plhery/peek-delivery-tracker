---
title: Shouwu praćenje: SWECN…YQ brojevi, statusi i dostava
description: Pratite paket Shouwu Internationala (守务国际) iz Kine: kako izgleda broj SWECN…YQ, šta znače statusi i ko dostavlja paket u Evropi i SAD.
slug: shouwu-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

Shouwu International (守务国际, takođe SWE) je šangajska logistička kompanija koja šalje pakete za onlajn prodavce u Kini ka Evropi i Sjedinjenim Državama, gde ih dostavlja lokalna pošta ili kurir. Ako je prodavnica poslala vašu porudžbinu preko Shouwu, broj počinje sa SWECN i završava se sa YQ: nalepite ga u polje iznad ili u Shouwu alat za praćenje na [admin.shshouwu.com](https://admin.shshouwu.com/track.html). Prodavnica vam daje broj uz podatke o slanju porudžbine.

## Shouwu broj za praćenje: kako izgleda

Shouwu tovarni listovi sastoje se od SWECN, dvanaest cifara i YQ — ukupno 19 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `SWECN482910573649YQ` | SWECN, dvanaest cifara i YQ: Shouwu tovarni list. |
| `SWECN48291057364YQ` | Samo jedanaest cifara: nije format Shouwu. Proverite da li nedostaje cifra. |
| `JSEAA4829105736YQ` | Takođe se završava na YQ, ali počinje sa JSE: broj [JS Expressa](carrier:js-express). |

I drugi kineski špediteri završavaju svoje tovarne listove sa YQ, sa sopstvenim početnim slovima i, u Peek katalogu, najčešće deset cifara. SWECN i dvanaest cifara označavaju Shouwu. Razmaci, crtice i mala slova nisu važni u Peeku.

**Gde ga pronaći.** Ako nije u imejlu o slanju iz prodavnice ili na stranici vaše porudžbine, pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number).

**Umesto njega možete dobiti broj kurira.** Shouwu dozvoljava prodavcu da izabere koji broj prosleđuje: sopstveni broj Shouwu, koji prati paket od početka do kraja, ili broj kurira koji dostavlja u vašoj zemlji. Tako Shouwu paket može stići do vas pod brojem [Royal Maila](carrier:royal-mail), Yodela ili [Evrija](carrier:evri) u Ujedinjenom Kraljevstvu, ili pod brojem [USPS-a](carrier:usps) u SAD. Svejedno ga nalepite: Peek prati više od 5.500 prevoznika.

**Link za praćenje.** Dugme „Copy Link” na Shouwu daje link do njegovog praćenja sa `?q=` i brojem. On otvara taj paket, a u Peek možete nalepiti ceo link. Shouwu alat za praćenje prihvata do 40 brojeva odjednom, po jedan u redu.

## Objašnjenje statusa praćenja Shouwu

Shouwu alat za praćenje je na engleskom jeziku ispod kineskog naslova. Za svaki paket daje status i zemlju odredišta, a zatim vreme i tekst svakog skena, ali bez mesta.

| Status Shouwu | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Not Found` | Shouwu još nema ništa pod tim brojem: „We seem can't identify the number.” | „Waiting for Shouwu International” |
| `Preparing` | Shouwu ga objašnjava kao paket predat u njegovo skladište u Kini ili koji se tamo meri i pečati. Može se pojaviti i pre prvog skena. | „Label created”, zatim „Received by carrier” posle preuzimanja od strane partnera ili skena u skladištu |
| `In Transit` | Sve od predaje prevozniku do carine i puta unutar vaše zemlje. | „In transit” ili fazu najnovijeg skena, poput „At customs”; „Label created” dok postoje samo podaci porudžbine i `Carrier received the shipment` |
| `Undelivered` | Pokušaj dostave nije uspeo. | „Delivery attempted”, ili „Ready for pickup” ili „Returned to sender” ako najnoviji sken tako kaže |
| `Delivered` | Dostavljeno primaocu. | „Delivered” |

Shouwu svoje statuse naziva „auto-judged by the system” i „only for information reference use”. Skenovi govore više:

| Shouwu kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Shipment information received`, `Order information received. We're expecting your parcel to arrive with us.` | Prodavac je rezervisao pošiljku. Shouwu još nema paket. | „Label created” |
| `Carrier received the shipment` | Shouwu to upisuje dva sata posle podataka porudžbine, danima pre prvog skena u skladištu: niko još nema paket. | „Label created” |
| `Picked up by Shipping Partner` | Transportni partner Shouwu preuzeo je paket od prodavca: prvi sken posle podataka porudžbine. | „Received by carrier” |
| `Arrival processing center` | Skladište Shouwu u Kini primilo je paket. | „Received by carrier” |
| `Package processing completed` | Skladište je završilo obradu pre leta. | „Received by carrier” |
| `Shipment started the customs clearance process at origin` | Počelo je izvozno carinjenje u Kini, rutinski korak pre leta. Carina ne zadržava paket. | „In transit” |
| `The package is shipped from the transfer warehouse to the airport Export customs clearance in progress` | Poslato iz transfernog skladišta na aerodrom, gde traje kinesko izvozno carinjenje: nije carina vaše zemlje. | „In transit” |
| `Export customs declaration completed`, `Export customs clearance completed`, `Export Released` | Kina je pustila paket za izvoz; ništa nije zadržano. | „In transit” |
| `The parcel has arrived at the airport and is currently being loaded onto a flight` | Na polaznom aerodromu posle izvoznog carinjenja, utovara se na let. | „In transit” |
| `Arrived at Shanghai Pudong Airport`, `Departed from export airport` | Na aerodromu u Šangaju, zatim odletelo iz Kine. | „In transit” |
| `The ship has already set sail` | Na morskoj liniji: brod je isplovio iz Kine posle izvoznog carinjenja i pre nego što stigne u stranu luku. | „In transit” |
| `Arrived at airport of Destination`, `Shipment arrived in the destination country` | Sletelo u vašu zemlju. | „In transit” |
| `NOA received` | Agent u vašoj zemlji primio je obaveštenje avio-kompanije o dolasku; sledi carina. | „In transit” |
| `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` | Carina vaše zemlje carini paket. | „At customs” |
| `Custom clearance completed`, `Shipment completed the customs clearance process at destination`, `Customs clearance has been completed`, `Customs clearance in the destination country has been completed` | Carina vaše zemlje ga je propustila. | „In transit” |
| `Scheduled For Delivery` | Red Shouwu posle uvoznog carinjenja, danima pre depoa i ture kurira: dostava je planirana, nije u toku. | „In transit” |
| `Delivery to local courier`, `The goods have been deliverey to the final delivery service provider`, `The goods have been delivered to the carrier` | Predato kuriru koji dostavlja u vašoj zemlji, a ne dostavljeno vama („deliverey” je pravopis Shouwu). | „In transit” |
| `Your consignment has been picked up` | Kurir ga je preuzeo iz inostranog depoa Shouwu posle carine: nije preuzimanje od prodavca (to je `Picked up by Shipping Partner` na početku) niti vaše preuzimanje. | „In transit” |
| `Picked up` | U SAD je FedEx preuzeo paket iz depoa Shouwu posle uvoznog carinjenja (red navodi grad i poštanski broj). Nije preuzimanje od prodavca (`Picked up by Shipping Partner`) niti vaše preuzimanje. | „In transit” |
| `Arrived at FedEx location`, `Departed FedEx location` | Sopstveni skenovi FedExa u njegovim objektima u SAD nakon preuzimanja paketa iz depoa Shouwu. | „In transit” |
| `The shipment has been processed in the destination parcel center` | DHL ga je sortirao u paketnom centru koji pokriva vašu adresu pre dostavne ture. | „In transit” |
| `Mis routed` | Kurir koji dostavlja u Nemačkoj poslao je paket u pogrešan objekat i prosleđuje ga dalje: kašnjenje, ne zastoj. Dostavna tura ipak može stići istog dana. | „In transit” |
| `Out for delivery` | Na dostavnoj turi lokalnog kurira. | „Out for delivery” |
| `Abnormal delivery` | Tura nije uspela da dostavi. Razlog kurira sledi kao zaseban sken u šiljastim zagradama, poput `<Incorrect address.>`. | „Delivery attempted” |
| `The recipient is unknown` | Tura DHL-a u Nemačkoj nije pronašla takvog primaoca na adresi; paket ide nazad. | „Delivery attempted” |
| `Shipment will be returned to origin-Bad address` | DHL vraća paket jer nije mogao da nađe adresu: na putu je nazad, još nije kod pošiljaoca. Pitajte prodavca. | „Needs attention” |
| `Delivered by post man`, `This parcel has been delivered` | Lokalna pošta ili kurir ga je dostavio. | „Delivered”, čim status Shouwu pokaže `Delivered` |
| `Shipment sent directly from parcel center to business customer` | DHL ga je dostavio iz svog paketnog centra direktno na poslovnu adresu. Ako je DHL vratio paket, isti red znači da je povraćaj stigao do pošiljaoca. | „Delivered”, ili „Returned to sender” posle povraćaja |

Kada u Italiji dostavlja iMile, istorija Shouwu prenosi redove iMile sa centrom u zagradama 【】 (kod vas može biti drugi centar umesto Milan center ili ROM 10):

| Shouwu kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `【Milan center】Received.` | Centar iMile primio je paket. | „In transit” |
| `【Milan center】Parcel shipped to【ROM 10】.`, `【ROM 10】Arrived.` | Poslato na dostavnu stanicu iMile, zatim stiglo tamo. | „In transit” |
| `【ROM 10】Shipment out for delivery.` | Na dostavnoj turi iMile. | „Out for delivery” |
| `<User not at home>`, `【ROM 10】 Back To DS.` | Vozač vas nije zatekao kod kuće i paket je nazad na dostavnoj stanici. | „Delivery attempted” |
| `【ROM 10】Parcel shipped to【Milan Transit Center】.` | Posle dve neuspele ture stanica ga šalje nazad u centar iMile. | „In transit” |
| `Back to Sender for reason: wrong recipient address or address related problem` | Posle neuspelih tura iMile vraća paket, ovde zbog adrese (posle dvotačke može stajati drugi razlog): na putu je nazad, još nije kod pošiljaoca. Pitajte prodavca. | „Needs attention” |
| `【Milan Transit Center】Order Closed.` | iMile zatvara nalog za dostavu bez uručenja; pitajte prodavca. | „Needs attention” |

**Kada dostavlja DPD.** Na liniji koju dostavlja [DPD](carrier:dpd-de), istorija Shouwu nastavlja formulacijama DPD-a, od kojih se svaka završava tačkom: `In transit.`, zatim `At parcel delivery centre.` — dostavni depo DPD-a pre ture i ponovo posle promašenog pokušaja („In transit”) — i `Out for delivery.` („Out for delivery”). `Unfortunately we have not been able to deliver your parcel. Consignee address not correct.` je tura koja nije uspela zbog pogrešne adrese: paket se vraća u depo DPD-a, ne pošiljaocu („Delivery attempted”).

**Redovi na kineskom.** Neki paketi dobijaju i redove koje Shouwu piše na kineskom, a Peek ih prikazuje onako kako su napisani. `货物电子信息已经收到` (primljeni elektronski podaci robe) dolazi sa podacima porudžbine: „Label created”. Zatim svi „In transit”: `申报过港中` posle šifre serije (serija je prijavljena za put ka Hongkongu), `已到港，安排航班中` (u polaznoj luci, čeka let), `预计23号的航班` (rezervisani let, ovde za 23.; sa `二程` ispred za drugu deonicu), `航班已飞` i `二程航班已飞` (let ili let druge deonice je poleteo) i `已落地` (sleteo). `已落地，清关提货中` (sleteo, u carinjenju i preuzimanju od avio-kompanije) je „At customs”; `清关完成` (ocarinjeno) i `已交仓扫描` (skenirano u depou lokalnog kurira) su ponovo „In transit”.

**Vremena pomerena za sate.** Sistem Shouwu beleži lokalno vreme svakog skena kao da je pekinško vreme, uključujući skenove u inostranstvu, a njegov alat za praćenje to prikazuje u vašoj vremenskoj zoni. Zato sken u Ujedinjenom Kraljevstvu ili SAD deluje satima ranije, a let satima kraće. Vodite se redosledom redova. Peek određuje sat svakog skena na osnovu mesta ili deonice na kojoj se paket nalazio i prikazuje ih u vremenskoj zoni vašeg uređaja; na peektracker.com i u aplikacijama za iPhone i Android istorija se završava sa „Times are in your time zone:” i njenim nazivom.

## Ko dostavlja pakete Shouwu

Shouwu navodi da direktno sarađuje sa USPS, Royal Mail, La Poste, DHL, DPD i Hermes. Njegove stranice linija na kineskom imenuju kurire po zemljama:

- **Ujedinjeno Kraljevstvo.** Britanske linije pokrivaju celo Ujedinjeno Kraljevstvo. Kuriri poslednje milje su Royal Mail, Yodel i Evri (tamo napisano ERVI); linija za robu sa baterijama ide uglavnom preko Royal Maila.
- **Sjedinjene Države.** Američke linije pokrivaju celu zemlju, a dostavlja uglavnom USPS; u istorijama koje je Peek čitao tamo dostavlja i [FedEx](carrier:fedex).
- **Evropska unija.** Shouwu ima i linije za Nemačku, gde u zavisnosti od linije uglavnom dostavljaju [DHL](carrier:dhl), [Hermes](carrier:hermes-de) ili [DPD](carrier:dpd-de), Francusku (uglavnom [Colissimo](carrier:la-poste)), Holandiju (uglavnom DHL), Švedsku (uglavnom [Early Bird](carrier:early-bird)) i Italiju (ekonomična linija od 10 do 12 radnih dana, dostavljaju UniUni i [Poste Italiane](carrier:poste-italiane); u istorijama koje je Peek čitao tamo sa gornjim redovima dostavlja i [iMile](carrier:imile)). I ovde prodavac može da prosledi broj kurira.
- **Irska, Kanada i Australija.** Shouwu za njih ne navodi liniju i ne imenuje kurira. Pitajte prodavca ko dostavlja.

Shouwu alat za praćenje ne daje ime ni broj kurira osim onoga što eventualno stoji u tekstu skena.

**Propuštene dostave.** Pokušaji, izveštaji i mesta preuzimanja prate pravila kurira. Pod `Undelivered` Shouwu praćenje vam poručuje da odmah kontaktirate prevoznika radi nove dostave ili preuzmete paket pre njegovog roka, inače „might be returned to the sender”. Kineski uslovi Shouwu linija za UK i SAD kažu da se neisporučivi paket ne vraća u Kinu i da se podrazumevano uništava. U svakom slučaju brzo reagujte na izveštaj. Pogledajte [propuštena dostava](guide:missed-delivery) i [nepreuzeti paketi](guide:uncollected-parcel).

## Paket Shouwu ne stiže ili praćenje stoji

**`Not Found`.** Shouwu navodi četiri razloga: još nije primio paket, još ga nije skenirao, broj je pogrešan ili je paket poslat tako davno da je praćenje nestalo. Obrada po njegovim rečima obično traje nekoliko dana. Peek prikazuje „Waiting for Shouwu International” i nastavlja da proverava. Ako Shouwu ni dva dana kasnije ne poznaje broj i ništa drugo nije odgovorilo za njega, Peek prikazuje „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” Proverite broj znak po znak; ako posle nekoliko dana nema ničega, pitajte prodavca.

**Zaglavljeno na `Preparing`, `Shipment information received` ili `Carrier received the shipment`.** Shouwu još nema paket ili ga još nije otpremio iz skladišta. Pitajte prodavca kada je predat.

**Zaglavljeno na carini.** Posle `Shipment started the customs clearance process at destination`, `Customs clearance in progress`, `Currently undergoing customs clearance in the destination country`, `Currently processing import customs clearance`, `Customs clearance for imports` ili `已落地，清关提货中` čeka carinu vaše zemlje. Na EU linijama roba kupljena onlajn van EU sada podleže carini od €3 po vrsti proizvoda za pakete vrednosti do €150 (od 1. jula 2026) i naknadi EU za obradu od €2 po vrsti proizvoda za svaku vrednost (od 1. novembra 2026); stranice linija Shouwu ne navode ko ih plaća. Ako se od vas traže uvozne dažbine, pogledajte [paketi zadržani na carini](guide:customs).

**Ništa posle `Delivery to local courier`.** Paket je kod kurira, ali Shouwu alat za praćenje ne daje broj kurira. Zatražite od prodavca broj kurira i nalepite ga u Peek. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ništa nije stiglo.** Uslovi linija Shouwu kažu da kada sajt kurira pokaže dostavu koja nikada nije stigla, Shouwu pomaže da se ispita ali ne isplaćuje ništa. Zato najpre pitajte kurira, pa prodavca. U SAD USPS prihvata Missing Mail pretragu od pošiljaoca ili primaoca počev od 7 dana od slanja. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** Klijent Shouwu je prodavac i po uslovima linija Shouwu mora podneti reklamaciju u roku od 30 dana od dana kada je Shouwu poslao paket. Za paket bez skena dostave nakon što ga je skladište Shouwu primilo, Shouwu plaća prijavljenu vrednost plus poštarinu, najviše 200 juana po pošiljci, a ništa za oštećenje u prevozu. Zato zatražite od prodavnice ili platforme povraćaj novca ili novi paket i ne čekajte. Pogledajte [izgubljeni paketi](guide:lost-parcel).

## Kontakt broj i korisnička podrška Shouwu

Prema podacima pročitanim 30. oktobra 2026, veb-sajt Shouwu, www.sedel.com, je na kineskom i namenjen prodavcima koji zakazuju pošiljke. Navodi brojeve mobilnih telefona za sedište u Šangaju i pet filijala, QQ link za ćaskanje i WeChat kodove. Nema imejl-adrese, kontakt-forme, podrške na engleskom niti bilo čega za primaoce. Alat za praćenje ne daje nikakav kontakt.

Za svoju porudžbinu pitajte prodavca: on je ugovorio paket kod Shouwu i podnosi reklamacije. Za samu dostavu pitajte kurira u vašoj zemlji.

## Praćenje paketa Shouwu pomoću Peeka

[Peek](/) prepoznaje Shouwu broj po obliku: SWECN, dvanaest cifara i YQ, koji ne koristi nijedan drugi prevoznik u katalogu, i po njemu pita Shouwu praćenje. Nalog, poštanski broj ili broj telefona nisu potrebni.

Peek preuzima fazu paketa iz statusa Shouwu kao u gornjim tabelama i prikazuje zemlju odredišta i svaki sken sa mestom, koje stranica Shouwu izostavlja. Mesto koje sadrži cifru, kao što je poštanski broj, izostavlja se. Shouwu ne daje procenu dostave, pa Peek ne prikazuje očekivani datum dostave.

Bez navedenog kurira Peek ne prikazuje red „Delivery with” i ne prosleđuje paket kuriru, čak ni kada istorija prenosi redove iMile. Ako imate broj kurira, dodajte ga u Peek kao poseban paket.

Dok imate otvoren paket ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, a od 6:00 po lokalnom vremenu na dan kada paket krene na dostavu do svake 2 minute, dok god odgovara sopstveno praćenje Shouwu; inače svakog sata. Putem servisa za praćenje proverava svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan dostave pod istim uslovom. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skenu, samo važnim koracima (dostava, preuzimanje, carina, promašeni pokušaji i povraćaji) ili „Delivery only”. Ne može umesto vas da kontaktira Shouwu ni prodavca.

## Pitanja o praćenju Shouwu

### Šta je Shouwu International (守务国际)?

Logistička kompanija iz Šangaja, 上海守务国际物流有限公司, koja šalje pakete za prekogranične onlajn prodavce. Navodi da je počela 2018. kao avio-špediter, a 2019. prešla na e-commerce linije ka Evropi i SAD.

### Gde mogu da pratim paket Shouwu?

U polju iznad ili na engleskom praćenju Shouwu na admin.shshouwu.com. Unesite ceo broj SWECN…YQ.

### Ko dostavlja pakete Shouwu u Ujedinjenom Kraljevstvu i SAD?

Lokalna pošta ili kurir: stranice linija Shouwu navode Royal Mail, Yodel i Evri u Ujedinjenom Kraljevstvu, a uglavnom USPS u SAD. Za Irsku, Kanadu i Australiju ne navodi nikoga, pa pitajte prodavca.

### Koliko dugo traje dostava preko Shouwu?

Zavisi od linije koju je prodavac izabrao. Okvirni rokovi Shouwu su 5 do 8 radnih dana na standardnoj liniji za UK, 10 do 12 na ekonomičnoj za UK, 6 do 8 na standardnoj za SAD i 8 do 12 na ekonomičnoj za SAD. U EU su 4 do 7 radnih dana za Nemačku i Francusku, 4 do 8 za Holandiju i Švedsku i 10 do 12 za Italiju.

### Koga da kontaktiram zbog nestalog paketa Shouwu?

Prodavca od koga ste naručili: on je rezervisao paket kod Shouwu i može reklamirati u roku od 30 dana od slanja. Shouwu ne objavljuje kontakt za primaoce.

:::sources
- [Shouwu International: 守务国际包裹追踪 (praćenje paketa)](https://admin.shshouwu.com/track.html) – englesko praćenje, 40 brojeva, statusi i njihova objašnjenja, skenovi bez mesta, „Copy Link”, „Not Found”
- [Shouwu International: 首页 (početna stranica)](http://www.sedel.com/) – lista kontakata, QQ ćaskanje, naziv kompanije
- [Shouwu International: 关于我们 (o nama)](http://www.sedel.com/about-us.html) – 2018 i 2019, direktni partneri
- [Shouwu International: 主营线路 (glavne linije)](http://www.sedel.com/main-route.html) – linije po zemljama
- [Shouwu International: 英国标快 (UK standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=2) – Royal Mail, Yodel, ERVI, izbor broja, 5 do 8 radnih dana, bez povraćaja u Kinu, reklamacije
- [Shouwu International: 英国经济 (UK economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=3) – 10 do 12 radnih dana
- [Shouwu International: 英国带电 (UK, baterije)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=4) – uglavnom Royal Mail
- [Shouwu International: 美国标快 (US standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=1) – uglavnom USPS, 6 do 8 radnih dana, bez povraćaja u Kinu, reklamacije
- [Shouwu International: 美国经济 (US economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=21) – 8 do 12 radnih dana
- [Shouwu International: 德国标快 (Nemačka standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=19) – uglavnom DHL, izbor broja, 4 do 7 radnih dana, reklamacije
- [Shouwu International: 德国经济 (Nemačka economy)](http://www.sedel.com/main-route-secondary.html?groupId=2&groupItemId=22) – uglavnom Hermes, 4 do 7 radnih dana
- [Shouwu International: 德国带电 (Nemačka, baterije)](http://www.sedel.com/main-route-secondary.html?groupId=3&groupItemId=25) – uglavnom DPD, 4 do 7 radnih dana
- [Shouwu International: 法国标快 (Francuska standard express)](http://www.sedel.com/main-route-secondary.html?groupId=1&groupItemId=20) – uglavnom Colissimo, 4 do 7 radnih dana
- [Shouwu International: 荷兰标快 (Holandija standard express)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=28) – uglavnom DHL, 4 do 8 radnih dana
- [Shouwu International: 瑞典经济 (Švedska economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=29) – uglavnom EarlyBird, 4 do 8 radnih dana
- [Shouwu International: 意大利经济 (Italija economy)](http://www.sedel.com/main-route-secondary.html?groupId=4&groupItemId=27) – UniUni i Poste Italiane, izbor broja, 10 do 12 radnih dana
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 carina od 1. jula 2026, €2 naknada za obradu od 1. novembra 2026
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – pošiljaoci ili primaoci, od 7 dana
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja, alat za praćenje i link, statusi, formulacije skenova i faze (redovi izvoznog i uvoznog carinjenja, utovara na aerodromu i predaje pročitani od 9. novembra, preuzimanje od prodavca od strane partnera, preuzimanje FedExa iz SAD depoa i isplovljavanje broda iz Kine od 14. novembra, sopstveni skenovi FedExa i dostava DHL-a poslovnom kupcu od 15. novembra), redovi iMile preneti u Italiji (i povraćaj pošiljaocu), redovi DPD-a, satovi, mesta, šta Peek prikazuje
:::
