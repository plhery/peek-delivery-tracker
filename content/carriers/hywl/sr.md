---
title: HYWL praćenje: TRK brojevi i skeniranja Huiyi Logistics
description: Pratite HYWL (Huiyi Logistics, 汇一物流) pošiljku iz Kine: kako izgledaju TRK brojevi, šta znače skeniranja na engleskom i kineskom i kome se obratiti.
slug: hywl-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) je 深圳市汇一物流有限公司, logistička kompanija iz Šendžena u Kini koja šalje pošiljke u inostranstvo za onlajn prodavce. Ako je prodavnica poslala Vašu porudžbinu preko HYWL, Vaš broj čini TRK i još dvanaest znakova, ili četiri slova, dve cifre, D, četiri cifre i četiri slova: nalepite ga u polje iznad. Sopstveni alat za praćenje HYWL nalazi se na njegovom sajtu, na kineskom, a njegovi koraci stižu na engleskom, kineskom ili na oba jezika. HYWL ne navodi kompaniju koja dostavlja pošiljku u Vašoj zemlji.

## HYWL broj za praćenje: kako izgleda

HYWL brojevi dolaze u dva formata, oba duga 15 znakova. Sa izmišljenim znakovima:

| Broj | Šta je to |
| --- | --- |
| `TRK000000000000` | TRK i dvanaest znakova, svaki cifra ili slovo od A do F: format koji sajt HYWL daje kao primer. |
| `AAAA00D0000AAAA` | Četiri slova, dve cifre, D, četiri cifre i četiri slova: drugi format HYWL. |
| `TRK00000000000` | Samo jedanaest znakova posle TRK: nije format HYWL. Proverite da li nedostaje neki znak. |

Nijedan drugi prevoznik u katalogu aplikacije Peek ne koristi nijedan od ova dva formata, ali su oba samo slaba poklapanja, pa Peek proverava u alatu za praćenje HYWL pre nego što broj prizna kao HYWL (više ispod). Razmaci, crtice i mala slova u aplikaciji Peek nemaju značaja. Sopstveni alat za praćenje HYWL čita broj tačno onako kako je otkucan, pa ga tamo unesite velikim slovima.

**Gde ga pronaći.** Prodavac zakazuje pošiljku kod HYWL i prosleđuje Vam broj, u mejlu o slanju ili na stranici Vaše porudžbine. Ako ne možete da ga pronađete, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number).

**Link za praćenje.** Link ka alatu za praćenje HYWL koji se završava sa `?number=` ili `?trackingNumber=` i brojem otvara upravo tu jednu pošiljku. Nalepite ceo link u Peek: on očitava broj i odmah zavodi pošiljku pod Huiyi Logistics.

## Objašnjenje statusa praćenja HYWL

Zapis HYWL svakom koraku dodeljuje status i formulaciju. Njegov alat za praćenje na vrhu prikazuje status pošiljke, a zatim vreme, formulaciju i mesto svakog koraka, od najstarijeg ka novijem. Statusi:

| Status HYWL | Šta to znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `Picked Up` | Pošiljka je kod HYWL. | „Received by carrier” |
| `In Transit` | Sve od napuštanja prijemnog mesta HYWL u Kini do puta unutar Vaše zemlje. | „In transit” |
| `Customs` | Carinski korak. Oni koji se nalaze u kodu aplikacije Peek znače da je izvozna carina u Kini završena. | „In transit” za te korake, „At customs” za svaki drugi |
| `Out for Delivery` | Na dostavi. | „Out for delivery” |
| `Delivered` | Isporučeno. | „Delivered” |

Formulacije govore više. Redosledom kojim ih pošiljka dobija:

| HYWL navodi | Šta to znači za Vas | Peek prikazuje |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) je preuzeo pošiljku. To je prvi korak, sa gradom i šifrom ispostave. | „Received by carrier” |
| `Departed Pickup Point`, `离开收寄点` | Pošiljka je napustila mesto na kojem ju je HYWL preuzeo. | „In transit” |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | U sortirnom centru u Kini, a zatim odlazak iz njega. | „In transit” |
| `邮件到达处理中心`, `邮件离开处理中心` | Stiglo u sortirni centar, a zatim napustilo centar. | „In transit” |
| `Received by Carrier`, `承运商接收` | Prevoznik na liniji HYWL preuzeo je pošiljku od HYWL. To nije nova pošiljka. | „In transit” |
| `Departure from`, `启运` | Napustilo mesto navedeno u zagradi. | „In transit” |
| `In Transit`, `快件在该国内转运中, 干线中转` | U putu. Kineski tekst kaže da se pošiljka kreće unutar Kine, glavnom linijom. | „In transit” |
| `Customs Clearance Completed`, `出口清关完成` | Izvozna carina u Kini je završena. To nije carina Vaše zemlje. | „In transit” |
| `Departure from International Hub`, `Arrival at Transit Hub` | Napustilo međunarodno čvorište, pa stiglo u tranzitno čvorište na putu. | „In transit” |
| `Arrival at` | Stiglo u odredišnu zemlju, označenu njenim kodom u zagradi. | „In transit” |
| `邮件在该国内转运中` | Kreće se unutar odredišne zemlje. | „In transit” |
| `Arrival at Processing Center`, `Departure from Processing Center` | U sortirnom centru u Vašoj zemlji, a zatim odlazak iz njega, sa Vašim gradom u zagradi. | „In transit” |
| `Dispatching`, `出门投递` | Na dostavi. | „Out for delivery” |
| `Delivered`, `已妥投` | Isporučeno. | „Delivered” |

**Mesta.** Koraci HYWL u Vašoj zemlji navode Vaš grad i poštanski broj, a prvi korak grad i šifru ispostave. Kao mesto svakog koraka Peek navodi samo grad, ali formulacija koraka zadržava poštanski broj i svako ime iza „signed by” ili 签收人, onako kako ih piše HYWL. Link koji delite prikazuje isporuku kao „Delivered” i izostavlja ostale korake koji navode Vaš grad i poštanski broj.

**Koraci na dva jezika.** Kada HYWL upiše korak na engleskom, a zatim na kineskom sa istim mestom (na primer `Dispatching`, pa `出门投递`), Peek zadržava samo englesku polovinu sa mestom u uglastim zagradama.

**Vremena.** Alat za praćenje HYWL ispisuje svako vreme bez vremenske zone. Koraci čije je mesto na kineskom ili u Šendženu, Guangdžouu, Dunguanu, Huidžouu ili Hongkongu dati su po pekinškom vremenu: zimi je 20:00 tamo podne u Londonu i 7 ujutro u Njujorku.

**Koraci datirani unapred.** Stranica za praćenje HYWL navodi da njegovo osoblje kreira porudžbine i održava njihovo praćenje u internom sistemu. Zapis može sadržati korake datirane kasnije od trenutka kada gledate, a alat za praćenje HYWL ih svejedno prikazuje, pod statusom koji takođe može biti ispred vremena. Peek zadržava svaki takav korak sa sajta HYWL dok njegovo vreme ne prođe: korak u Kini po pekinškom vremenu, a svaki drugi čitajući njegovo vreme kao UTC. Peek se oslanja na korake koje zadrži, a ne na status koji daje HYWL. Korak datiran unapred još se nije dogodio, čak ni `Delivered`.

## Ko dostavlja HYWL pošiljke

Sajt HYWL navodi da nudi linije sa dostavom u inostranstvu, ali ne imenuje nijednu kompaniju koja ih dostavlja, a alat za praćenje HYWL ne daje ni kompaniju ni njen broj za pošiljku. Ni kod aplikacije Peek ne navodi nijednu, ni za jednu zemlju. Zato Peek ne zna ko dostavlja HYWL pošiljke u SAD, Velikoj Britaniji, Irskoj, Kanadi ili Australiji i ne može da im prosledi praćenje pošiljke.

Sopstveni koraci HYWL idu sve do dostave: `Dispatching`, zatim `Delivered`. Peek nije pronašao rokove dostave HYWL niti pravila za pokušaje dostave, obaveštenja, mesta za preuzimanje ili rok čuvanja pošiljke: to određuje kompanija koja vrši dostavu. Ako dostava pođe naopako, pitajte prodavca koja kompanija dostavlja Vašu porudžbinu i za njen broj za praćenje, a zatim pogledajte [propuštena dostava](guide:missed-delivery).

## HYWL pošiljka ne stiže ili je praćenje stalo

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。”** Alat za praćenje HYWL ovo prikazuje kada ne može da pronađe broj ili ne može da odgovori: „trenutno nije moguće preuzeti praćenje, proverite da li je broj tačan ili pokušajte ponovo kasnije”. Proverite broj znak po znak, velikim slovima. Ako posle nekoliko dana nema ničega, pitajte prodavca da li je pošiljka zaista poslata.

**„已查到单号，暂无更多轨迹节点。”** „Broj pronađen, za sada nema više koraka praćenja”: porudžbina postoji, ali HYWL još nije dodao nijedan korak. Pitajte prodavca kada je pošiljka predata.

**Alat za praćenje HYWL prikazuje više nego Peek.** Peek zadržava korake sa alata za praćenje HYWL koji su datirani posle trenutka provere, pa stranica HYWL može prikazivati korake koje Peek ne prikazuje. Proverite njihova vremena: korak datiran unapred još se nije dogodio. Vodite se procenom dostave koju Vam je dala prodavnica i obratite se prodavcu kada taj rok prođe. Više u vodičima [zašto se praćenje ne ažurira](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Ništa posle `Arrival at`.** Pošiljka je stigla u Vašu zemlju. U Irskoj i ostatku EU za onlajn porudžbinu izvan EU plaća se 3 € carine po vrsti proizvoda kada je vrednost do 150 € (od 1. jula 2026.), a od 1. novembra 2026. i 2 € EU naknade za obradu po vrsti proizvoda bez obzira na vrednost. HYWL ne navodi ko ih plaća. Ako od Vas zatraže da platite uvozne dažbine, pogledajte [pošiljke zadržane na carini](guide:customs). Ako stoji danima, pitajte prodavca koja kompanija je dostavlja i pod kojim brojem.

**`Delivered`, ali ništa nije stiglo.** Prvo proverite vreme koraka: ako je još unapred, korak se nije dogodio. Ako je prošlo, javite prodavcu i pitajte koja kompanija je izvršila dostavu. Pogledajte [označeno kao isporučeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljena ili vraćena pošiljka.** Prodavac je zakazao pošiljku kod HYWL, pa od prodavca ili platforme treba zatražiti povraćaj novca ili novu pošiljku. Pogledajte [izgubljene pošiljke](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt telefon i korisnička podrška HYWL

Prema stanju na sajtu od 30. oktobra 2026., sajt HYWL je na kineskom i namenjen prodavcima koji zakazuju pošiljke. Navodi adresu u okrugu Jantijan u Šendženu, a na mestu broja telefona i imejla stoji 待补充 („biće dodato”).

Prodavac je zakazao pošiljku kod HYWL i njemu se treba obratiti u vezi sa porudžbinom, ili platformi ako prodavac ne odgovara.

## Pratite HYWL pošiljku pomoću aplikacije Peek

[Peek](/) ne može biti siguran u HYWL broj samo na osnovu njegovog oblika. Svejedno ga nalepite: Peek prati više od 5.500 prevoznika. Dok ga dodajete, Peek pita alat za praćenje HYWL („Checking tracking services…”) i prikazuje „Huiyi Logistics has this parcel.” kada alat prepozna broj. U suprotnom pritisnite „Change” i izaberite Huiyi Logistics pod „Fits this number” (kucanje HYWL ili 汇一物流 takođe ga pronalazi), ili koristite „Change carrier” na pošiljci koju ste već dodali.

Ako dodate TRK broj bez izbora prevoznika, a HYWL ga još ne navodi, Peek prikazuje „Probably Huiyi Logistics” i „Waiting for Huiyi Logistics’s first scan” i nastavlja da proverava. Posle nedelju dana traži da proverite broj ili izaberete drugog prevoznika.

Peek prikazuje status, svaki korak sa njegovim mestom i odredišnu zemlju kada je zapis HYWL navodi. Korake u Kini čita po pekinškom vremenu, za ostale utvrđuje sat prema njihovom mestu ili deonici na kojoj je pošiljka bila, i svako vreme prikazuje u vremenskoj zoni Vašeg uređaja, od najnovijeg; na sajtu peektracker.com i u aplikacijama za iPhone i Android istorija se završava natpisom „Times are in your time zone:” i njenim nazivom. Izostavlja zemlju porekla. Dok je pošiljka na putu, ruta na Vašoj mapi može da se završi u Vašem gradu; linkovi koje delite to ne prikazuju. HYWL ne daje očekivani datum dostave, težinu, kompaniju koja dostavlja ili njen broj, ime pošiljaoca ili primaoca, niti dokaz o isporuci, pa Peek ne prikazuje ništa od toga.

Kada alat za praćenje HYWL nije dostupan, Peek umesto toga pita servise za praćenje i prikazuje istoriju koju oni imaju, njihovim rečima. Njihove kopije mogu sadržati korake datirane unapred, ali korak datiran više od sat vremena posle provere aplikacije Peek nikada ne postaje status pošiljke. Zato proverite vreme svakog koraka.

Peek ostaje na alatu za praćenje HYWL: ako Vam prodavac da broj kompanije koja dostavlja, dodajte ga kao posebnu pošiljku. Dok imate otvorenu pošiljku, ili na dan njene dostave uz uključena obaveštenja, Peek proverava do svakih 10 minuta. Uz `Dispatching` ili `出门投递`, pošiljka prikazuje „Out for delivery” i pod istim uslovima Peek proverava do svaka 2 minuta, ali samo dok odgovara sopstveni alat za praćenje HYWL, na dan tog koraka i od 6:00 po lokalnom vremenu; dok odgovaraju servisi za praćenje, provera je na sat vremena, svaka 3 sata posle mirnog dana i do svakih 15 minuta tog dana, samo dok imate otvorenu pošiljku ili uključena obaveštenja. Inače, i posle dva dana bez novosti (12 sati dok pošiljka još prikazuje „Label created” ili „Received by carrier”), Peek proverava na sat vremena, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može Vas obavestiti o svakom skeniranju, samo o važnim koracima ili samo o isporuci: „Important steps” obuhvata `Dispatching` i `Delivered`, ali ne i izvoznu carinu ili sortiranje HYWL. Peek ne može umesto Vas kontaktirati HYWL ili prodavca.

## Pitanja o praćenju HYWL

### Šta je HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics), logistička kompanija iz Šendžena u Kini. Navodi da je osnovana 2013. godine i da šalje pošiljke u inostranstvo za prekogranične onlajn prodavce i trgovačke kompanije. Njeni brojevi počinju sa TRK ili imaju slovo D između cifara.

### Gde mogu da pratim HYWL pošiljku?

U polju iznad ili u alatu za praćenje HYWL na adresi szhywl.it.com, na kineskom: unesite broj velikim slovima i pritisnite 官网查询. Drugo dugme, 17TRACK 查询, otvara isti broj na servisu za praćenje 17TRACK.

### Šta znače 出门投递 i 已妥投 u praćenju HYWL?

出门投递 je na dostavi, odnosno `Dispatching` u engleskoj formulaciji HYWL. 已妥投 je isporučeno: `Delivered`. Proverite vreme koraka: alat za praćenje HYWL prikazuje i korake datirane unapred, a oni se još nisu dogodili.

### Ko dostavlja HYWL pošiljke u mojoj zemlji?

HYWL to ne navodi, a njegov alat za praćenje ne daje ni kompaniju koja dostavlja ni njen broj; ni kod aplikacije Peek ne navodi nijednu. Pitajte prodavca koja kompanija dostavlja Vašu porudžbinu.

### Kome da se obratim zbog nestale HYWL pošiljke?

Prodavcu od kojeg ste naručili: on je zakazao pošiljku kod HYWL. Sajt HYWL ne navodi broj telefona niti imejl, već samo 待补充 („biće dodato”).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (početna stranica)](https://www.szhywl.it.com/) – naziv kompanije, Šendžen, 2013, klijenti i usluge, dostava u inostranstvo, dva dugmeta alata za praćenje, adresa u Jantijanu, telefon i imejl „biće dodato”
- [Huiyi Logistics: 物流轨迹查询 (praćenje)](https://www.szhywl.it.com/track.html) – javno praćenje, porudžbine i praćenje održavani u internom sistemu, njegove poruke, vremena ispisana kako su sačuvana, link koji otvara jednu pošiljku
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € carine po vrsti proizvoda do 150 € od 1. jula 2026., 2 € naknade za obradu od 1. novembra 2026.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nazivi, formati brojeva i njihovo slabo poklapanje, linkovi, kodovi, formulacije i njihove faze, engleska polovina dvojezičnih koraka, mesta i poštanski brojevi, pekinško vreme, zadržani koraci datirani unapred, nema kompanije za dostavu, šta Peek prikazuje i šta izostavlja
:::
