---
title: SXW Express praćenje: SXW brojevi, skenovi i tko dostavlja
description: Pratite paket SXW Express (Shengxingwang) iz Shenzhena: kako izgleda broj SXW, gdje je praćenje SXW-a, što koraci znače i koga pitati.
slug: sxw-express-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

SXW Express naziv je koji Peek koristi za Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), logističku tvrtku u Shenzhenu u Kini koja šalje robu u inozemstvo za tvrtke i internetske prodavače. Ako je kineska trgovina poslala vašu narudžbu putem SXW-a, potražite broj od SXW i dvanaest znamenki — oblik koji Peek prepoznaje kao SXW-ov — i zalijepite ga u polje iznad. Možete ga provjeriti i sami na vlastitom praćenju SXW-a, koje se otvara iz polja „Express Tracking“ na sxwexpress.cn. Peek čita to isto praćenje za vas.

## Broj za praćenje SXW Express: kako izgleda

Stranica SXW-a ne daje format broja. Oblik koji Peek poznaje kao SXW Expressov jest SXW i dvanaest znamenki, ukupno 15 znakova. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `SXW000000000017` | SXW i dvanaest znamenki: oblik SXW Expressa. Peek odmah imenuje SXW Express. |
| `SXW00000000017` | Samo jedanaest znamenki: nije oblik SXW-a. Provjerite nedostaje li znamenka. |
| `GFUS00000000000017` | GFUS i četrnaest znamenki: broj [GOFO Expressa](carrier:gofo). Zapis SXW-a može dati jedan takav za paket u SAD (vidi dolje). |

Razmaci, crtice i mala slova nisu važni kad zalijepite broj u Peek.

**Gdje ga pronaći.** Prodavač naručuje paket kod SXW-a i prosljeđuje broj. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Provjera na stranici SXW-a.** Na početnoj stranici sxwexpress.cn kartica „Express Tracking“ ima polje s natpisom „Enter your tracking number here!“ i gumb „Track“. Rezultat se otvara u novoj kartici, na praćenju SXW-a, na kineskom. To praćenje ima i englesku stranicu. Uz polje logotip 17TRACK vodi na 17TRACK, zaseban servis za praćenje: to nije praćenje SXW-a.

## Objašnjenje statusa praćenja SXW Express

Većina koraka na praćenju SXW-a na engleskom je; tri su na kineskom, a Peek ih prikazuje na engleskom. Evo glavnih:

| Praćenje SXW-a navodi | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `Parcel Data Received` | Prodavač je poslao podatke o paketu. Nitko još nema paket. | „Label created“ |
| `货物电子信息已经收到` → `The electronic cargo information has been received` | Znači da su elektronički podaci o teretu zaprimljeni: isto to, kako ga zapisuje sustav praćenja SXW-a. | „Label created“ |
| `到达收货点` → `Arrived at the receiving point` | Znači da je paket stigao na prijemnu točku: SXW ga ima. Ovo je prvi sken u njihovim rukama. | „Received by carrier“ |
| `Parcel picked up` | Paket je preuzet: prvi sken na liniji otpreme koja ga prevozi. | „Received by carrier“ |
| `货物离开操作中心` → `Goods leave the operation center` | Znači da je roba napustila operativni centar: vlastiti centar SXW-a. | „In transit“ |
| `Parcel received at Shenzhen Sorting Centre.` | Sortirni centar u Shenzhenu ima paket. | „In transit“ |
| `Parcel processed at Shenzhen Sorting Centre.` | Sortiran ondje. | „In transit“ |
| `Parcel departure in Shenzhen Sorting Centre.` | Na izlasku iz tog sortirnog centra. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Paket je napustio tranzitni objekt i na putu je. | „In transit“ |
| `Customs declaration completed` | Izvozna deklaracija u Kini dovršena je prije leta. To je carina u Kini, ne u vašoj zemlji, i paket nije zadržan. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Let napušta zračnu luku u Kini nakon izvozne deklaracije. | „In transit“ |

**Kineski i engleski redci.** Kineski redci dolaze iz vlastitog sustava SXW-a, a većina engleskih s linije otpreme koja prevozi paket. Zato dva retka mogu reći gotovo istu stvar: `货物电子信息已经收到` i `Parcel Data Received` oboje znače da su podaci uneseni, a `到达收货点` i `Parcel picked up` oboje znače da netko sada ima paket.

**Drugi redci.** Praćenje SXW-a može prikazati retke koji nisu u ovoj tablici. Peek takav redak tumači prema riječima gdje može i prikazuje ga kako ga je zapisalo praćenje SXW-a.

**Vremena.** Peek vremena u Kini čita kao pekinško vrijeme i prikazuje ih u vremenskoj zoni vašeg uređaja; od prvog retka čije mjesto završava kodom druge zemlje zadržava lokalno vrijeme te zemlje. Zimi je korak u 20:00 u Pekingu 13:00 u Parizu ili Berlinu, 12:00 u Londonu i 7:00 u New Yorku. Korak datiran nakon trenutka kad Peek provjerava, po pekinškom vremenu, čeka dok ne dođe njegovo vrijeme.

## Tko dostavlja pakete SXW Express

Stranica SXW-a navodi da nudi „DDU/DDP door-to-door delivery“ i „local last-mile delivery“, te da njegova mreža pokriva Europu, Ameriku, jugoistočnu Aziju, Bliski istok i Afriku. Popis proizvoda navodi linije UPS iz Hong Konga, „ARAMEX Special Line“, „Middle East and Europe small package“ i „US Express Mail Small Packet“. Ne navodi koja tvrtka dostavlja paket u vašoj zemlji.

**Što pokazuje kod Peeka.** Za paket u SAD zapis SXW-a može dati broj [GOFO Expressa](carrier:gofo) (GFUS i četrnaest znamenki) uz SXW-ov vlastiti. Kad to učini, Peek imenuje GOFO Express kao tvrtku koja dostavlja („Delivery with GOFO Express“) te prikazuje njezin broj i poveznicu na praćenje GOFO-a. Jedina iznimka jest zapis čiji kanal otpreme imenuje drugu tvrtku, primjerice UPS: tada Peek ne imenuje dostavnu tvrtku. Dok GOFO navodi paket ali ga još nije skenirao, redak glasi „Announced to GOFO Express, not received yet“. Čim vlastito praćenje GOFO-a pokaže sken barem jednako nov kao najnoviji od SXW-a, ili noviji, Peek prati paket ondje. Kad kanal otpreme zapisa imenuje [Swiss Post](carrier:swiss-post), s valjanim brojem Swiss Posta, za paket u Švicarsku ili Lihtenštajn, Peek predaje praćenje Swiss Postu na isti način.

**Pokušaji dostave i preuzimanje.** Oni slijede pravila dostavne tvrtke, a stranica SXW-a ne navodi nikakva. Pitajte prodavača koja tvrtka dostavlja i tražite njezin broj za praćenje, te pogledajte [propuštena dostava](guide:missed-delivery).

**Carinske naknade u EU.** Od 1. srpnja 2026. za robu kupljenu online izvan EU u paketima vrijednima do 150 € plaća se carina od 3 € po vrsti proizvoda. Od 1. studenoga 2026. plaća se i naknada Unije za obradu od 2 € po vrsti proizvoda, bez obzira na vrijednost. Stavka ovdje znači robu u paketu koja dijeli istu tarifnu klasifikaciju i opis te podrijetlo ondje gdje ga treba deklarirati, bez obzira na broj komada. Što plaćate i kako u Ujedinjenom Kraljevstvu, Irskoj, SAD-u, Kanadi i Australiji: pogledajte [paketi zadržani na carini](guide:customs).

## Paket SXW Express ne stiže ili praćenje stoji

**Samo `Parcel Data Received` ili `货物电子信息已经收到`.** Prodavač je stvorio pošiljku, ali nitko nije skenirao paket. Ako nakon nekoliko dana ništa ne slijedi, pitajte prodavača je li doista poslan.

**„Waiting for SXW Express“.** Peek još nema korak za vaš broj: praćenje SXW-a ga ne poznaje, nema koraka za njega ili sadrži samo unaprijed upisane korake, a ni servisi za praćenje koje Peek pita nemaju ništa. Peek nastavlja provjeravati. Kad SXW navodi pošiljku bez skena još, ili drži samo unaprijed upisane korake, Peek nastavlja prikazivati „Waiting for SXW Express“. Kad ni praćenje SXW-a ni servisi za praćenje ne poznaju broj, Peek prvo prikazuje „Waiting for SXW Express“, a nakon dva dana „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Usporedite broj s porukom prodavača: SXW i dvanaest znamenki.

**`Customs declaration completed`.** To je izvozna deklaracija u Kini, prije leta, ne carina u vašoj zemlji. Paket nije zadržan, pa Peek prikazuje „In transit“. Ako od vas kasnije zatraže plaćanje uvoznih davanja, pogledajte [paketi zadržani na carini](guide:customs).

**Danima nema novog koraka.** Ako Peek prikazuje broj GOFO Expressa, provjerite praćenje GOFO-a. Inače se vodite procjenom dostave trgovine i pitajte prodavača kad ona prođe. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Dostavljeno, ali ništa nije stiglo.** Pitajte dostavnu tvrtku i prodavača. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljen ili vraćen.** Prodavač je naručio paket kod SXW-a, pa od prodavača ili platforme zatražite povrat novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt broj i korisnička služba SXW Express

Web-stranica SXW-a, sxwexpress.cn, ne navodi telefonski broj, e-poštu ni uličnu adresu. Njezina stranica „Contact US“ ima naslov i ništa drugo, a ploča „Online Support“ je prazna. Prijava članova na stranici služi za račune kod SXW-a: ne treba vam račun da biste pratili paket.

Klijent SXW-a je prodavač, pa za svoju narudžbu prvo pitajte prodavača, a zatim platformu ako prodavač ne odgovara. Za paket koji GOFO Express dostavlja u SAD-u, pitajte GOFO za samu dostavu.

## Pratite paket SXW Express pomoću Peeka

[Peek](/) odmah imenuje SXW Express za broj od SXW i dvanaest znamenki, uz „Detected carrier“. Nijedan drugi prijevoznik u katalogu Peeka ne koristi taj oblik. Ako vam je prodavač dao broj drukčijeg oblika, svejedno ga zalijepite: Peek prati više od 4.500 prijevoznika. Za ručno stavljanje broja pod SXW pritisnite „Change“ i potražite SXW Express (upisivanje Shengxingwang ili 胜兴旺 također ga nalazi), ili upotrijebite „Change carrier“ na paketu koji ste već dodali.

Peek pita vlastito praćenje SXW-a — ono koje otvara polje na sxwexpress.cn — bez računa, poštanskog broja ili telefonskog broja. Prikazuje status, svaki korak s njegovim mjestom kad praćenje navede jedno, te odredišnu zemlju. Izostavlja imena, adresu, poštanske brojeve, težinu, broj komada, referencu kupca, podatke o plaćanju, potpis i dokaz o dostavi koje zapis može sadržavati. Praćenje SXW-a ne daje datum dostave, pa Peek ne prikazuje nijedan.

Peek zadržava svaki korak datiran nakon trenutka kad provjerava i svaki korak upisan više od 12 sati prije vremena koje prikazuje, ili više od 6 sati prije njega u istoj sekundi s takvim korakom: unaprijed upisani koraci su planovi, ne skenovi. Povijest tada počinje tekstom „SXW Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ dok paket nije dostavljen ili vraćen, a „Show them“ ispisuje te korake sivo, svaki s „Predicted for“ i njegovim danom dok taj dan još nije došao, a s „Written in advance for“ kad prođe. Ako je jedan od njih dostava kojoj je došlo vrijeme, a nijedan sken ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „SXW Express’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Takav se korak nikad ne računa kao sken: ne mijenja status i ne šalje obavijest. Kad praćenje SXW-a ne poznaje vaš broj ili nije dostupno, Peek umjesto toga pita servise za praćenje i prikazuje njihovu kopiju koraka njihovim vlastitim riječima.

Osim gore opisanih predaja GOFO Expressu i Swiss Postu, Peek ostaje na praćenju SXW-a. Ako vam prodavač da broj dostavne tvrtke, dodajte ga u Peek kao zaseban paket.

Dok imate paket otvoren, ili na dan njegove dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta, i do svake 2 minute od 6:00 po lokalnom vremenu na dan dostave, dok vlastiti sustav praćenja SXW Expressa odgovara (samo putem servisa za praćenje svakog sata, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na taj dan); inače, i nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“), svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati o svakom skenu, samo važnim koracima ili samo dostavi. „Important steps“ pokriva carinu, probleme, rutu dostave, propuštene dostave, preuzimanje, dostavu i povrate, pa nijedan od koraka iz gornje tablice ne pokreće obavijest, uključujući `Customs declaration completed`. „Delivery only“ pokriva rutu dostave i dostavu. Peek ne može umjesto vas kontaktirati SXW Express ili prodavača.

## Pitanja o praćenju SXW Express

### Što je SXW Express?

Naziv koji Peek koristi za Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (深圳胜兴旺供应链管理有限公司), na sxwexpress.cn. Stranica je opisuje kao cjelovitog pružatelja prekogranične logistike u Shenzhenu: pomorski i zračni prijevoz, željeznica prema Europi, međunarodni ekspres i dostava od vrata do vrata za izvoznike i internetske prodavače.

### Gdje mogu sam pratiti paket SXW Express?

U polju „Express Tracking“ na početnoj stranici sxwexpress.cn: upišite broj i pritisnite „Track“. Praćenje SXW-a otvara se na kineskom, uz englesku stranicu također. Logotip 17TRACK pored polja vodi na zaseban servis za praćenje.

### Što znači „Customs declaration completed“ u praćenju SXW-a?

Da je izvozna deklaracija u Kini gotova prije leta. Peek to prikazuje kao „In transit“: to je carina u Kini, ne u vašoj zemlji, i paket nije zadržan.

### Tko dostavlja pakete SXW Express u mojoj zemlji?

Stranica SXW-a to ne govori. Za paket u SAD zapis SXW-a može dati broj GOFO Expressa: Peek tada imenuje GOFO i nastavlja pratiti paket ondje kad ga GOFO skenira. Inače pitajte prodavača koja tvrtka dostavlja i za njezin broj za praćenje.

### Koga kontaktirati zbog nestalog paketa SXW Express?

Prodavača od kojeg ste naručili: on je naručio paket kod SXW-a. Web-stranica SXW-a ne navodi telefonski broj ni e-poštu. Ako prodavač ne odgovara, otvorite spor na platformi.

:::sources
- [SXW Express: Shenzhen Shengxingwang Supply Chain Management Co., Ltd. (početna stranica)](http://www.sxwexpress.cn/) – naziv tvrtke, polje „Express Tracking“ koje otvara praćenje SXW-a u novoj kartici, poveznica logotipa 17TRACK pokraj, prijava članova, proizvodi, kratak opis tvrtke uz „DDU/DDP door-to-door delivery“
- [SXW Express: About US](http://www.sxwexpress.cn/about.html) – sjedište u Shenzhenu, prekogranična logistika, pomorski, zračni, željeznički i ekspresni prijevoz, dostava DDP/DDU i „local last-mile delivery“, mreža u Europi, Americi, jugoistočnoj Aziji, Bliskom istoku i Africi
- [SXW Express: Products](http://www.sxwexpress.cn/products/default.html) – popis proizvoda: linije UPS iz Hong Konga, ARAMEX Special Line, Middle East and Europe small package, US Express Mail Small Packet
- [SXW Express: Contact US](http://www.sxwexpress.cn/contact.html) – kontaktna stranica bez telefonskog broja, e-pošte ili adrese, prazna ploča „Online Support“
- [SXW Express: 会员登录 (prijava članova)](http://www.sxwexpress.cn:8082/) – naziv tvrtke na kineskom u sustavu praćenja SXW-a
- [SXW Express: trace (praćenje, engleska stranica)](http://www.sxwexpress.cn:8082/en/trackIndex.htm) – praćenje SXW-a na engleskom; kineska stranica otvara se iz polja na početnoj stranici
- [Europska komisija: Carinska reforma EU](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina od 3 € po vrsti proizvoda na pakete do 150 € od 1. srpnja 2026., naknada Unije za obradu od 2 € od 1. studenoga 2026.
- [Europska komisija: Smjernice o carini od 3 € i naknadi Unije za obradu (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – naknada za obradu po stavci bez obzira na vrijednost, što je stavka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblik SXW broja, Peek čita vlastito praćenje SXW-a, formulacije i faze koraka, pekinški sat, unaprijed datirani ili upisani koraci se zadržavaju, servisi za praćenje kao zamjena, broj GOFO Expressa i predaja osim ako kanal zapisa imenuje drugog prijevoznika, što Peek prikazuje i izostavlja
:::
