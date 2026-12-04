---
title: HYWL praćenje: TRK brojevi i skeniranja Huiyi Logistics
description: Pratite HYWL (Huiyi Logistics, 汇一物流) paket iz Kine: kako izgledaju TRK brojevi, što znače engleska i kineska skeniranja i kome se obratiti.
slug: hywl-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) jest 深圳市汇一物流有限公司, logistička tvrtka iz Shenzhena u Kini koja šalje pakete u inozemstvo za internetske prodavatelje. Ako je trgovina poslala Vašu narudžbu putem HYWL-a, Vaš broj čini TRK i još dvanaest znakova, ili četiri slova, dvije znamenke, D, četiri znamenke i četiri slova: zalijepite ga u polje iznad. Vlastiti sustav za praćenje HYWL-a nalazi se na njegovoj web-stranici, na kineskom, a koraci dolaze na engleskom, kineskom ili na oba jezika. HYWL ne navodi tvrtku koja dostavlja u Vašoj zemlji.

## Broj za praćenje HYWL: kako izgleda

Brojevi HYWL-a dolaze u dva oblika, oba duga 15 znakova. S izmišljenim znakovima:

| Broj | Što je to |
| --- | --- |
| `TRK000000000000` | TRK i dvanaest znakova, svaki znamenka ili slovo od A do F: oblik koji stranica HYWL-a daje kao primjer. |
| `AAAA00D0000AAAA` | Četiri slova, dvije znamenke, D, četiri znamenke i četiri slova: drugi oblik HYWL-a. |
| `TRK00000000000` | Samo jedanaest znakova nakon TRK: nije oblik HYWL-a. Provjerite nedostaje li znak. |

Nijedan drugi prijevoznik u Peekovu katalogu ne koristi nijedan od tih oblika, ali su oba tek slaba podudaranja, pa Peek prvo provjeri na sustavu HYWL-a prije nego što broj pripiše HYWL-u (više niže). Razmaci, crtice i mala slova u Peeku nisu važni. Vlastiti sustav HYWL-a čita broj točno onako kako je upisan, stoga ga tamo upišite velikim slovima.

**Gdje ga pronaći.** Prodavatelj naručuje otpremu paketa kod HYWL-a i prosljeđuje broj u e-poruci o otpremi ili na stranici Vaše narudžbe. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Poveznica za praćenje.** Poveznica na sustav praćenja HYWL-a koja završava s `?number=` ili `?trackingNumber=` i brojem otvara upravo taj paket. Zalijepite cijelu poveznicu u Peek: pročitat će broj i odmah svrstati paket pod Huiyi Logistics.

## Objašnjenje statusa praćenja HYWL

Zapis HYWL-a svakom koraku daje status i tekst. Njegov sustav prikazuje status paketa na vrhu, a zatim vrijeme, tekst i mjesto svakog koraka, od najstarijeg. Statusi:

| Status HYWL-a | Što to znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `Picked Up` | HYWL ima paket. | „Received by carrier“ |
| `In Transit` | Sve od napuštanja prijamnog mjesta HYWL-a u Kini do puta unutar Vaše zemlje. | „In transit“ |
| `Customs` | Carinski korak. Oni u kodu Peeka označavaju da je kinesko izvozno carinjenje završeno. | „In transit“ za te, „At customs“ za bilo koji drugi |
| `Out for Delivery` | Na dostavi. | „Out for delivery“ |
| `Delivered` | Dostavljeno. | „Delivered“ |

Tekstovi govore više. Redoslijedom kojim ih paket prima:

| HYWL navodi | Što to znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) je zaprimio paket. To je prvi korak, s mjestom i kodom ureda. | „Received by carrier“ |
| `Departed Pickup Point`, `离开收寄点` | Napustio je mjesto na kojem ga je HYWL zaprimio. | „In transit“ |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | U obradnom centru u Kini, a zatim napuštanje centra. | „In transit“ |
| `邮件到达处理中心`, `邮件离开处理中心` | Stigao u obradni centar, a zatim ga napustio. | „In transit“ |
| `Received by Carrier`, `承运商接收` | Prijevoznik na liniji HYWL-a preuzeo je paket od HYWL-a. Nije riječ o novoj pošiljci. | „In transit“ |
| `Departure from`, `启运` | Napustio mjesto navedeno u zagradi. | „In transit“ |
| `In Transit`, `快件在该国内转运中, 干线中转` | Na putu. Kineski tekst navodi da se kreće unutar Kine na glavnoj liniji. | „In transit“ |
| `Customs Clearance Completed`, `出口清关完成` | Kinesko izvozno carinjenje je završeno. Nije riječ o carini Vaše zemlje. | „In transit“ |
| `Departure from International Hub`, `Arrival at Transit Hub` | Napustio međunarodno čvorište, a zatim stigao u tranzitno čvorište na putu. | „In transit“ |
| `Arrival at` | Stigao u odredišnu zemlju, označenu njezinim kodom u zagradi. | „In transit“ |
| `邮件在该国内转运中` | Kreće se unutar odredišne zemlje. | „In transit“ |
| `Arrival at Processing Center`, `Departure from Processing Center` | U obradnom centru u Vašoj zemlji, a zatim odlazak iz njega, s Vašim gradom u zagradi. | „In transit“ |
| `Dispatching`, `出门投递` | Na dostavi. | „Out for delivery“ |
| `Delivered`, `已妥投` | Dostavljeno. | „Delivered“ |

**Mjesta.** Koraci HYWL-a u Vašoj zemlji navode Vaš grad i poštanski broj, a prvi korak grad i kod ureda. Kao mjesto svakog koraka Peek navodi samo grad, ali tekst koraka zadržava poštanski broj i svako ime nakon „signed by“ ili 签收人, onako kako ih piše HYWL. Poveznica koju dijelite prikazuje dostavu kao „Delivered“ i izostavlja ostale korake koji navode Vaš grad i poštanski broj.

**Koraci na dva jezika.** Kada HYWL napiše korak na engleskom, a zatim na kineskom s istim mjestom (primjerice `Dispatching`, pa `出门投递`), Peek zadržava samo englesku polovicu s mjestom u uglatim zagradama.

**Vremena.** Sustav HYWL-a ispisuje svako vrijeme bez vremenske zone. Koraci čije je mjesto na kineskom, ili u Shenzhenu, Guangzhouu, Dongguanu, Huizhouu ili Hong Kongu, navedeni su po pekinškom vremenu: zimi je 20:00 tamo podne u Londonu i 7 ujutro u New Yorku.

**Koraci datirani unaprijed.** Stranica za praćenje HYWL-a navodi da njegovo osoblje izrađuje narudžbe i održava njihovo praćenje u internom sustavu. Zapis može sadržavati korake datirane kasnije od trenutka kada gledate, a sustav HYWL-a ih svejedno prikazuje pod statusom koji također može biti unaprijed. Peek zadržava svaki takav korak iz sustava HYWL-a dok njegovo vrijeme ne prođe: korak u Kini po pekinškom vremenu, a svaki drugi čitan kao UTC. Peek se ravna prema koracima koje zadrži, a ne prema statusu HYWL-a. Korak datiran unaprijed još se nije dogodio, čak ni `Delivered`.

## Tko dostavlja HYWL pakete

Web-stranica HYWL-a navodi da nudi linije s dostavom u inozemstvu, ali ne imenuje nijednu tvrtku koja ih dostavlja, a sustav HYWL-a ne daje ni tvrtku ni njezin broj za paket. Ni Peekov kod ne imenuje nijednu, ni za jednu zemlju. Zato Peek ne zna tko dostavlja HYWL pakete u SAD-u, Ujedinjenom Kraljevstvu, Irskoj, Kanadi ili Australiji i ne može im predati praćenje paketa.

Vlastiti koraci HYWL-a idu sve do dostave: `Dispatching`, zatim `Delivered`. Peek nije pronašao rokove dostave HYWL-a niti pravila o pokušajima dostave, obavijestima, preuzimanju ili roku čuvanja: to određuje dostavna tvrtka. Ako dostava pođe po zlu, pitajte prodavatelja koja tvrtka dostavlja Vašu narudžbu i zatražite njezin broj za praćenje, a zatim pogledajte [propuštena dostava](guide:missed-delivery).

## HYWL paket ne stiže ili praćenje stoji

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。“** Sustav HYWL-a to prikazuje kada ne može pronaći broj ili ne može odgovoriti: „trenutačno nije moguće dohvatiti praćenje, provjerite je li broj točan ili pokušajte ponovno kasnije“. Provjerite broj znak po znak, velikim slovima. Ako nakon nekoliko dana nema ništa, pitajte prodavatelja je li paket zaista poslan.

**„已查到单号，暂无更多轨迹节点。“** „Broj je pronađen, zasad nema više koraka praćenja“: narudžba postoji, ali HYWL još nije dodao nijedan korak. Pitajte prodavatelja kada je paket predan.

**Sustav HYWL-a pokazuje više od Peeka.** Peek zadržava korake na sustavu HYWL-a datirane nakon trenutka provjere, pa stranica HYWL-a može prikazati korake koje Peek ne prikazuje. Provjerite njihova vremena: korak datiran unaprijed još se nije dogodio. Ravnajte se prema procjeni dostave koju je dala trgovina i kontaktirajte prodavatelja kada ona prođe. Više u vodičima [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Ništa nakon `Arrival at`.** Paket je stigao u Vašu zemlju. U Irskoj i ostatku EU-a za internetsku narudžbu izvan EU-a plaća se carina od €3 po vrsti proizvoda kada vrijedi €150 ili manje (od 1. srpnja 2026.) te, od 1. studenoga 2026., naknada EU-a za obradu od €2 po vrsti proizvoda bez obzira na vrijednost. HYWL ne navodi tko ih plaća. Ako od Vas zatraže plaćanje uvoznih davanja, pogledajte [paketi zadržani na carini](guide:customs). Ako stoji danima, pitajte prodavatelja koja ga tvrtka dostavlja i pod kojim brojem.

**`Delivered`, ali ništa nije stiglo.** Prvo provjerite vrijeme koraka: ako je još u budućnosti, korak se nije dogodio. Ako je prošlo, javite prodavatelju i pitajte koja je tvrtka obavila dostavu. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Prodavatelj je ugovorio pošiljku s HYWL-om, pa od prodavatelja ili platforme zatražite povrat novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt broj i korisnička služba HYWL

Pročitano 30. listopada 2026., web-stranica HYWL-a na kineskom je jeziku i namijenjena prodavateljima koji naručuju otpreme. Navodi adresu u okrugu Yantian u Shenzhenu i 待补充 („bit će dodano“) na mjestu gdje bi trebali biti telefon i e-pošta.

Prodavatelj je naručio pošiljku preko HYWL-a i njemu se obraćate za svoju narudžbu, a platformi ako prodavatelj ne odgovara.

## Praćenje HYWL paketa putem Peeka

[Peek](/) ne može biti siguran za HYWL broj samo na temelju njegova oblika. Svejedno ga zalijepite: Peek prati više od 4.500 prijevoznika. Dok ga dodajete, Peek pita sustav HYWL-a („Checking tracking services…“) i prikazuje „Huiyi Logistics has this parcel.“ kada sustav prepozna broj. U suprotnom pritisnite „Change“ i odaberite Huiyi Logistics pod „Fits this number“ (upisivanje HYWL ili 汇一物流 također ga pronalazi), ili upotrijebite „Change carrier“ na već dodanom paketu.

Ako dodate TRK broj bez odabira prijevoznika, a HYWL ga još ne prikazuje, Peek pokazuje „Probably Huiyi Logistics“ i „Waiting for Huiyi Logistics’s first scan“ te nastavlja provjeravati. Nakon tjedan dana traži da provjerite broj ili odaberete drugog prijevoznika.

Peek prikazuje status, svaki korak s njegovim mjestom i odredišnu zemlju kada je zapis HYWL-a sadrži. Korake u Kini čita po pekinškom vremenu, lokalno vrijeme ostalih određuje prema mjestu ili dionici puta na kojoj se paket nalazio i svako vrijeme prikazuje u vremenskoj zoni Vašeg uređaja, od najnovijeg; na peektracker.com i u aplikacijama za iPhone i Android povijest završava retkom „Times are in your time zone:“ i nazivom zone. Izostavlja zemlju podrijetla. Dok je paket na putu, ruta na Vašoj karti može završiti u Vašem gradu; poveznice koje dijelite to ne prikazuju. HYWL ne daje očekivani datum dostave, težinu, dostavnu tvrtku ni njezin broj, ime pošiljatelja ili primatelja niti potvrdu dostave, pa Peek ne prikazuje ništa od toga.

Kada sustav HYWL-a nije dostupan, Peek umjesto toga pita servise za praćenje i prikazuje povijest koju oni čuvaju, njihovim riječima. Njihove kopije mogu prikazivati korake datirane unaprijed, ali korak datiran više od sata nakon Peekove provjere nikada ne postaje status paketa. Zato provjerite vrijeme svakog koraka.

Peek ostaje na sustavu HYWL-a: ako Vam prodavatelj da broj dostavne tvrtke, dodajte ga kao zaseban paket. Dok imate paket otvoren ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta. Uz `Dispatching` ili `出门投递`, paket prikazuje „Out for delivery“ i pod istim uvjetima Peek provjerava do svake 2 minute, ali samo dok odgovara vlastiti sustav HYWL-a, na dan tog koraka i od 6:00 po lokalnom vremenu; dok odgovaraju servisi za praćenje, provjerava svakog sata, svaka 3 sata nakon mirnog dana, a na taj dan do svakih 15 minuta samo dok imate paket otvoren ili uključene obavijesti. Inače, i nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“), Peek provjerava svakog sata, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može Vas obavještavati o svakom skeniranju, samo važnim koracima ili samo dostavi: „Important steps“ obuhvaća `Dispatching` i `Delivered`, a ne izvozno carinjenje ili sortiranje HYWL-a. Peek ne može kontaktirati HYWL ni prodavatelja umjesto Vas.

## Pitanja o praćenju HYWL

### Što je HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), logistička tvrtka u Shenzhenu u Kini. Navodi da je osnovana 2013. godine i šalje pakete u inozemstvo za prekogranične internetske prodavatelje i trgovačka društva. Njezini brojevi počinju s TRK ili imaju slovo D između znamenki.

### Gdje mogu pratiti HYWL paket?

U polju iznad ili na sustavu praćenja HYWL-a na szhywl.it.com, na kineskom: upišite broj velikim slovima i pritisnite 官网查询. Drugi gumb, 17TRACK 查询, otvara isti broj na servisu za praćenje 17TRACK.

### Što znače 出门投递 i 已妥投 u praćenju HYWL-a?

出门投递 znači na dostavi, `Dispatching` u engleskoj formulaciji HYWL-a. 已妥投 znači dostavljeno: `Delivered`. Provjerite vrijeme koraka: sustav HYWL-a prikazuje i korake datirane unaprijed, a oni se još nisu dogodili.

### Tko dostavlja HYWL pakete u mojoj zemlji?

HYWL to ne navodi, a njegov sustav ne daje dostavnu tvrtku ni broj; ni Peekov kod ne imenuje nijednu. Pitajte prodavatelja koja tvrtka dostavlja Vašu narudžbu.

### Koga kontaktirati zbog nestalog HYWL paketa?

Prodavatelja od kojeg ste naručili: on je ugovorio pošiljku kod HYWL-a. Web-stranica HYWL-a ne navodi telefonski broj ni e-poštu, samo 待补充 („bit će dodano“).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (home page)](https://www.szhywl.it.com/) – naziv tvrtke, Shenzhen, 2013., klijenti i usluge, dostava u inozemstvo, dva gumba sustava za praćenje, adresa u Yantianu, telefon i e-pošta „bit će dodano“
- [Huiyi Logistics: 物流轨迹查询 (tracking)](https://www.szhywl.it.com/track.html) – javno praćenje, narudžbe i praćenje vođeni u internom sustavu, njegove poruke, vremena ispisana kako su pohranjena, poveznica koja otvara jedan paket
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – carina €3 po vrsti proizvoda do €150 od 1. srpnja 2026., naknada za obradu €2 od 1. studenoga 2026.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, oblici brojeva i njihovo slabo podudaranje, poveznice, kodovi, formulacije i faze, engleska polovica dvojezičnih koraka, mjesta i poštanski brojevi, pekinško vrijeme, zadržavanje koraka datiranih unaprijed, bez dostavne tvrtke, što Peek prikazuje i izostavlja
:::
