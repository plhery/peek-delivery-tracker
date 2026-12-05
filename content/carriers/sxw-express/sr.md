---
title: SXW Express praćenje: SXW brojevi, skenovi i ko dostavlja
description: Pratite paket SXW Express (Shengxingwang) iz Šendžena: kako izgleda broj SXW, gde je praćenje SXW-a, šta koraci znače i koga pitati.
slug: sxw-express-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

SXW Express naziv je koji Peek koristi za Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), logističku kompaniju u Šendženu u Kini koja šalje robu u inostranstvo za firme i internet prodavce. Ako je kineska prodavnica poslala vašu porudžbinu preko SXW-a, potražite broj od SXW i dvanaest cifara — oblik koji Peek prepoznaje kao SXW-ov — i nalepite ga u polje iznad. Možete ga proveriti i sami na sopstvenom praćenju SXW-a, koje se otvara iz polja „Express Tracking” na sxwexpress.cn. Peek čita to isto praćenje za vas.

## Broj za praćenje SXW Express: kako izgleda

Sajt SXW-a ne daje format broja. Oblik koji Peek poznaje kao SXW Expressov jeste SXW i dvanaest cifara, ukupno 15 znakova. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `SXW000000000017` | SXW i dvanaest cifara: oblik SXW Expressa. Peek odmah imenuje SXW Express. |
| `SXW00000000017` | Samo jedanaest cifara: nije oblik SXW-a. Proverite da li nedostaje cifra. |
| `GFUS00000000000017` | GFUS i četrnaest cifara: broj [GOFO Expressa](carrier:gofo). Zapis SXW-a može dati jedan takav za paket u SAD (videti ispod). |

Razmaci, crtice i mala slova nisu važni kad nalepite broj u Peek.

**Gde ga pronaći.** Prodavac naručuje paket kod SXW-a i prosleđuje broj. Ako ne možete da ga pronađete, pogledajte [kako da pronađete svoj broj za praćenje](guide:find-tracking-number).

**Provera na sajtu SXW-a.** Na početnoj stranici sxwexpress.cn kartica „Express Tracking” ima polje sa natpisom „Enter your tracking number here!” i dugme „Track”. Rezultat se otvara u novoj kartici, na praćenju SXW-a, na kineskom. To praćenje ima i englesku stranicu. Uz polje logotip 17TRACK vodi na 17TRACK, zaseban servis za praćenje: to nije praćenje SXW-a.

## Objašnjenje statusa praćenja SXW Express

Većina koraka na praćenju SXW-a na engleskom je; tri su na kineskom, a Peek ih prikazuje na engleskom. Evo glavnih:

| Praćenje SXW-a navodi | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Parcel Data Received` | Prodavac je poslao podatke o paketu. Niko još nema paket. | „Label created” |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Znači da su elektronski podaci o teretu primljeni: isto to, samo zapisano u sistemu praćenja SXW-a. | „Label created” |
| `到达收货点` → `Arrived at the receiving point` | Znači da je paket stigao na prijemnu tačku: SXW ga ima. Ovo je prvi sken u njihovim rukama. | „Received by carrier” |
| `Parcel picked up` | Paket je preuzet: prvi sken na liniji otpreme koja ga prevozi. | „Received by carrier” |
| `货物离开操作中心` → `Goods leave the operation center` | Znači da je roba napustila operativni centar: sopstveni centar SXW-a. | „In transit” |
| `Parcel received at Shenzhen Sorting Centre.` | Sortirni centar u Šendženu ima paket. | „In transit” |
| `Parcel processed at Shenzhen Sorting Centre.` | Sortiran tamo. | „In transit” |
| `Parcel departure in Shenzhen Sorting Centre.` | Na izlasku iz tog sortirnog centra. | „In transit” |
| `Parcel departure in Transit Facility, Parcel Departure` | Paket je napustio tranzitni objekat i na putu je. | „In transit” |
| `Customs declaration completed` | Izvozna deklaracija u Kini završena je pre leta. To je carina u Kini, ne u vašoj zemlji, i paket nije zadržan. | „In transit” |
| `Parcel is leaving Airport, Parcel Leaving Port` | Let napušta aerodrom u Kini posle izvozne deklaracije. | „In transit” |

**Kineski i engleski redovi.** Kineski redovi dolaze iz sopstvenog sistema SXW-a, a većina engleskih sa linije otpreme koja prevozi paket. Zato dva reda mogu reći gotovo istu stvar: `货物电子信息已经收到` i `Parcel Data Received` oba znače da su podaci uneti, a `到达收货点` i `Parcel picked up` oba znače da neko sada ima paket.

**Drugi redovi.** Praćenje SXW-a može prikazati redove koji nisu u ovoj tabeli. Peek takav red tumači prema rečima gde može i prikazuje ga kako ga je zapisalo praćenje SXW-a.

**Vremena.** Peek vremena u Kini čita kao pekinško vreme i prikazuje ih u vremenskoj zoni vašeg uređaja; od prvog reda čije mesto završava kodom druge zemlje zadržava lokalno vreme te zemlje. Zimi je korak u 20:00 u Pekingu 13:00 u Parizu ili Berlinu, 12:00 u Londonu i 7:00 u Njujorku. Korak datiran posle trenutka kad Peek proverava, po pekinškom vremenu, čeka dok ne dođe njegovo vreme.

## Ko dostavlja pakete SXW Express

Sajt SXW-a navodi da nudi „DDU/DDP door-to-door delivery” i „local last-mile delivery”, i da njegova mreža pokriva Evropu, Ameriku, jugoistočnu Aziju, Bliski istok i Afriku. Lista proizvoda navodi linije UPS iz Hong Konga, „ARAMEX Special Line”, „Middle East and Europe small package” i „US Express Mail Small Packet”. Sajt ne navodi koja firma dostavlja paket u vašoj zemlji.

**Šta pokazuje kod Peeka.** Za paket u SAD zapis SXW-a može dati broj [GOFO Expressa](carrier:gofo) (GFUS i četrnaest cifara) uz SXW-ov sopstveni. Kad to učini, Peek imenuje GOFO Express kao firmu koja dostavlja („Delivery with GOFO Express”) i prikazuje njen broj i link na praćenje GOFO-a. Jedini izuzetak jeste zapis čiji kanal otpreme imenuje drugu firmu, na primer UPS: tada Peek ne imenuje dostavnu firmu. Dok GOFO navodi paket ali ga još nije skenirao, red glasi „Announced to GOFO Express, not received yet”. Čim sopstveno praćenje GOFO-a pokaže sken bar jednako nov kao najnoviji od SXW-a, ili noviji, Peek prati paket tamo. Kad kanal otpreme zapisa imenuje [Swiss Post](carrier:swiss-post), sa važećim brojem Swiss Posta, za paket u Švajcarsku ili Lihtenštajn, Peek predaje praćenje Swiss Postu na isti način.

**Pokušaji dostave i preuzimanje.** Oni prate pravila dostavne firme, a sajt SXW-a ne navodi nikakva. Pitajte prodavca koja firma dostavlja i tražite njen broj za praćenje, i pogledajte [propuštena dostava](guide:missed-delivery).

**Carinske naknade u EU.** Od 1. jula 2026. za robu kupljenu onlajn izvan EU u paketima vrednim do 150 € plaća se carina od 3 € po vrsti proizvoda. Od 1. novembra 2026. plaća se i naknada Unije za obradu od 2 € po vrsti proizvoda, bez obzira na vrednost. Stavka ovde znači robu u paketu koja deli istu tarifnu klasifikaciju i opis, kao i poreklo tamo gde ga treba deklarisati, bez obzira na broj komada. Šta plaćate i kako u Ujedinjenom Kraljevstvu, Irskoj, SAD, Kanadi i Australiji: pogledajte [paketi zadržani na carini](guide:customs).

## Paket SXW Express ne stiže ili praćenje stoji

**Samo `Parcel Data Received` ili `货物电子信息已经收到`.** Prodavac je kreirao pošiljku, ali niko nije skenirao paket. Ako posle nekoliko dana ništa ne sledi, pitajte prodavca da li je zaista poslat.

**„Waiting for SXW Express”.** Peek još nema korak za vaš broj: praćenje SXW-a ga ne poznaje, nema koraka za njega ili sadrži samo unapred upisane korake, a ni servisi za praćenje koje Peek pita nemaju ništa. Peek nastavlja da proverava. Kad SXW navodi pošiljku još bez skena, ili drži samo unapred upisane korake, Peek nastavlja da prikazuje „Waiting for SXW Express”. Kad ni praćenje SXW-a ni servisi za praćenje ne poznaju broj, Peek prvo prikazuje „Waiting for SXW Express”, a posle dva dana „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.” Uporedite broj sa porukom prodavca: SXW i dvanaest cifara.

**`Customs declaration completed`.** To je izvozna deklaracija u Kini, pre leta, ne carina u vašoj zemlji. Paket nije zadržan, pa Peek prikazuje „In transit”. Ako od vas kasnije zatraže plaćanje uvoznih dažbina, pogledajte [paketi zadržani na carini](guide:customs).

**Danima nema novog koraka.** Ako Peek prikazuje broj GOFO Expressa, proverite praćenje GOFO-a. Inače se vodite procenom dostave prodavnice i pitajte prodavca kad ona prođe. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ništa nije stiglo.** Pitajte dostavnu firmu i prodavca. Više u [dostavljeno ali nije primljeno](guide:delivered-not-received).

**Izgubljen ili vraćen.** Prodavac je naručio paket kod SXW-a, pa od prodavca ili platforme zatražite povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt broj i korisnička služba SXW Express

Sajt SXW-a, sxwexpress.cn, ne navodi broj telefona, imejl ni uličnu adresu. Njegova stranica „Contact US” ima naslov i ništa drugo, a panel „Online Support” je prazan. Prijava članova na sajtu služi za naloge kod SXW-a: ne treba vam nalog da biste pratili paket.

Klijent SXW-a je prodavac, pa za svoju porudžbinu prvo pitajte prodavca, a zatim platformu ako prodavac ne odgovara. Za paket koji GOFO Express dostavlja u SAD, pitajte GOFO za samu dostavu.

## Pratite paket SXW Express pomoću Peeka

[Peek](/) odmah imenuje SXW Express za broj od SXW i dvanaest cifara, uz „Detected carrier”. Nijedan drugi prevoznik u katalogu Peeka ne koristi taj oblik. Ako vam je prodavac dao broj drugačijeg oblika, svejedno ga nalepite: Peek prati više od 5.500 prevoznika. Za ručno stavljanje broja pod SXW pritisnite „Change” i potražite SXW Express (upisivanje Shengxingwang ili 胜兴旺 takođe ga nalazi), ili upotrebite „Change carrier” na paketu koji ste već dodali.

Peek pita sopstveno praćenje SXW-a — ono koje otvara polje na sxwexpress.cn — bez naloga, poštanskog broja ili broja telefona. Prikazuje status, svaki korak sa njegovim mestom kad ga praćenje navodi, i odredišnu zemlju. Izostavlja imena, adresu, poštanske brojeve, težinu, broj komada, referencu kupca, podatke o plaćanju, potpis i dokaz o dostavi koje zapis može sadržati. Praćenje SXW-a ne daje datum dostave, pa Peek ne prikazuje nijedan.

Peek zadržava svaki korak datiran posle trenutka kad proverava i svaki korak upisan više od 12 sati pre vremena koje prikazuje, ili više od 6 sati pre njega u istoj sekundi sa takvim korakom: unapred upisani koraci su planovi, ne skenovi. Istorija tada počinje tekstom „SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” dok paket nije dostavljen ili vraćen, a „Show them” ispisuje te korake sivo, svaki sa „Predicted for” i njegovim danom dok taj dan ne dođe, a sa „Written in advance for” kad prođe. Takav korak se nikad ne računa kao sken: ne menja status i ne šalje obaveštenje. Ako je neki od tih koraka dostava čije je vreme došlo, a nijedan sken ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.” Kad praćenje SXW-a ne poznaje vaš broj ili nije dostupno, Peek umesto toga pita servise za praćenje i prikazuje njihovu kopiju koraka njihovim sopstvenim rečima.

Osim predaja GOFO Expressu i Swiss Postu iznad, Peek ostaje na praćenju SXW-a. Ako vam prodavac da broj dostavne firme, dodajte ga u Peek kao zaseban paket.

Dok imate paket otvoren, ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta, i do svake 2 minute od 6:00 po lokalnom vremenu na dan isporuke dok sopstveni sistem praćenja SXW Expressa odgovara (samo preko servisa za praćenje na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta na taj dan); inače, i posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”), na sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skenu, samo važnim koracima ili samo dostavi. „Important steps” pokriva carinu, probleme, rutu dostave, propuštene dostave, preuzimanje, dostavu i povrate, pa nijedan od koraka iz gornje tabele ne pokreće takvo obaveštenje, uključujući `Customs declaration completed`. „Delivery only” pokriva rutu dostave i dostavu. Peek ne može umesto vas kontaktirati SXW Express ili prodavca.

## Pitanja o praćenju SXW Express

### Šta je SXW Express?

Naziv koji Peek koristi za Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), na sxwexpress.cn. Sajt je opisuje kao celovitog pružaoca prekogranične logistike u Šendženu: pomorski i vazdušni prevoz, železnica ka Evropi, međunarodni ekspres i dostava od vrata do vrata za izvoznike i internet prodavce.

### Gde mogu sam da pratim paket SXW Express?

U polju „Express Tracking” na početnoj stranici sxwexpress.cn: upišite broj i pritisnite „Track”. Praćenje SXW-a otvara se na kineskom, uz englesku stranicu takođe. Logotip 17TRACK pored polja vodi na zaseban servis za praćenje.

### Šta znači „Customs declaration completed” u praćenju SXW-a?

Da je izvozna deklaracija u Kini gotova pre leta. Peek to prikazuje kao „In transit”: to je carina u Kini, ne u vašoj zemlji, i paket nije zadržan.

### Ko dostavlja pakete SXW Express u mojoj zemlji?

Sajt SXW-a to ne govori. Za paket u SAD zapis SXW-a može dati broj GOFO Expressa: Peek tada imenuje GOFO i nastavlja da prati paket tamo kad ga GOFO skenira. Inače pitajte prodavca koja firma dostavlja i za njen broj za praćenje.

### Koga kontaktirati zbog nestalog paketa SXW Express?

Prodavca od kog ste naručili: on je naručio paket kod SXW-a. Sajt SXW-a ne navodi broj telefona ni imejl. Ako prodavac ne odgovara, otvorite spor na platformi.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (početna stranica)](http://www.sxwexpress.cn/) – naziv kompanije, polje „Express Tracking” koje otvara praćenje SXW-a u novoj kartici, link logotipa 17TRACK pored, prijava članova, proizvodi, kratak opis firme uz „DDU/DDP door-to-door delivery”
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – sedište u Šendženu, prekogranična logistika, pomorski, vazdušni, železnički i ekspresni prevoz, dostava DDP/DDU i „local last-mile delivery”, mreža u Evropi, Americi, jugoistočnoj Aziji, Bliskom istoku i Africi
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – lista proizvoda: linije UPS iz Hong Konga, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontakt stranica bez broja telefona, imejla ili adrese, prazan panel „Online Support”
- [SXW Express: 会员登录 (prijava članova)](http://www.sxwexpress.cn:8082/) – naziv firme na kineskom u sistemu praćenja SXW-a
- [SXW Express: trace (praćenje, engleska stranica)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – praćenje SXW-a na engleskom; kineska stranica otvara se iz polja na početnoj stranici
- [Evropska komisija: Reforma carine EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina od 3 € po vrsti proizvoda na pakete do 150 € od 1. jula 2026, naknada Unije za obradu od 2 € od 1. novembra 2026
- [Evropska komisija: Smernice o carini od 3 € i naknadi Unije za obradu (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – naknada za obradu po stavci bez obzira na vrednost, šta je stavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik SXW broja, Peek čita sopstveno praćenje SXW-a, formulacije i faze koraka, pekinški sat, unapred datirani ili upisani koraci se zadržavaju, servisi za praćenje kao zamena, broj GOFO Expressa i predaja osim ako kanal zapisa imenuje drugog prevoznika, šta Peek prikazuje i izostavlja
:::
