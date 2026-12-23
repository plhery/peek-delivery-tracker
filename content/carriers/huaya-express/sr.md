---
title: Huaya Express praćenje: HYYT brojevi i gde se zaustavljaju
description: Pratite paket Huaya Express (华亚运通) iz Guangdžoua: format HYYT…GZ, značenje skeniranja, zašto ažuriranja staju pri predaji i kontakt.
slug: huaya-express-pracenje-posiljke
published: 2026-12-01
updated: 2026-12-24
---

Huaya Express (华亚运通, 华亚运通国际货运代理有限公司, Huaya Yuntong International Freight Forwarding) je špediter iz Guangdžoua koji šalje onlajn porudžbine iz Kine u inostranstvo. Huaya ne objavljuje format brojeva; tovarni listovi koje Peek poznaje su `HYYT`, dvanaest cifara i `GZ`: nalepite svoj u gornje polje ili pratite link 物流跟踪 (praćenje logistike) u gornjem meniju hyytgz.com. Praćenje Huaya završava se kod `It has been handed over to the service provider.` ili posle nekoliko skeniranja lokalnog prevoznika (u SAD ponekad sve do `Delivered`) i nikada ne imenuje tog prevoznika ni njegov broj, osim na liniji preko DHL-a u Nemačkoj i na liniji za Meksiko, gde kopira skeniranja DHL-a i J&T Expressa, i na švedskoj liniji koja pominje Early Bird.

## Broj za praćenje Huaya Express: kako izgleda

Huaya ne objavljuje format brojeva. Raspored koji Peek poznaje je HYYT, dvanaest cifara i GZ. Primeri brojeva, svi izmišljeni:

| Broj | Šta je |
| --- | --- |
| `HYYT000000000017GZ` | HYYT, dvanaest cifara, GZ: oblik tovarnog lista Huaya Expressa. |
| `HYYT00000000017GZ` | Jedanaest cifara: jedna je nestala pri kopiranju. Kopirajte ga ponovo iz poruke prodavca. |
| `RR482910576CN` | Broj poštanske pošiljke koji se završava na CN: prati ga [China Post](carrier:china-post), a ne Huaya. |

Peek čita broj sa razmacima ili bez njih, velikim ili malim slovima.

**Kako doći do broja.** Huaya radi za prodavnice: njena početna stranica navodi Shopify prodavnice, Vova, DHgate (敦煌) i prodavce na Facebooku. Dakle, broj stiže iz prodavnice u kojoj ste naručili; ako ga još niste dobili, pogledajte [kako da pronađete broj za praćenje](guide:find-tracking-number). Sistem praćenja Huaya prihvata i referencu porudžbine iz prodavnice, unetu tačno onako kako ju je prodavnica napisala, sa sve crticama.

**Link za praćenje sa IP adresom.** Sistem praćenja Huaya nije na hyytgz.com, već na brojčanoj adresi preko običnog HTTP-a. Link ka njemu, sa `trackIndex.htm`, `documentCode=` i vašim brojem, nalepite pravo u Peek. Link 物流跟踪 u podnožju sajta umesto toga otvara 17TRACK, servis za praćenje.

## Objašnjenje statusa praćenja Huaya Express

Sistem praćenja Huaya ima kinesku i englesku verziju. Redovi skeniranja koje Peek poznaje iz njega su na engleskom, osim prijema u skladištu i nekih kasnijih redova o aerodromu, letu, carini i predaji, koji mogu stići na kineskom, i jednog reda iz Švedske na švedskom. Redosledom kojim ih paket dobija:

| Huaya navodi | Šta znači za vas |
| --- | --- |
| `Shipping Label Created` | Postoji nalepnica prevoznika koji će ga dostaviti u vašoj zemlji: samo podaci porudžbine, Huaya još nema paket. |
| `Shipment not yet received or processed` | Takođe red dostavnog prevoznika, prosleđen pre nego što paket stigne do sabirne tačke Huaya: taj prevoznik ima samo podatke porudžbine, a ni Huaya još nema paket. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya ima paket u svom skladištu u Guangdžouu: prvo skeniranje u njenim rukama. Kineski red kaže da je stigao na prijemnu tačku. |
| `Package departed from the warehouse` | Napustio je to skladište. |
| `Customs export clearance completed` | Kontinentalna Kina ga je oslobodila za izvoz. Uvozna provera vaše zemlje dolazi kasnije. |
| `Package handed over to airline` | Predato avio-kompaniji za međunarodni deo puta. |
| `Shipment Announced` | Huaya je obavestila prevoznika koji će ga dostaviti u vašoj zemlji. Taj prevoznik ga još nije primio. |
| `Package in transit to destination country` | Putuje ka vašoj zemlji. |
| `Package arrived at destination country` | Stigao je u vašu zemlju. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Carina vaše zemlje ga je propustila; lokalni prevoznik još treba da ga preuzme. |
| `It has been handed over to the service provider.` | Lokalni prevoznik ga je preuzeo. Huaya ne imenuje ni tog prevoznika ni njegov broj, a redovi koje Peek poznaje posle ovog su skeniranja američkog prevoznika: `Arrived at Origin Hub` u njegovom prvom čvorištu kraj čikaškog aerodroma O'Hare, zatim `Departed Origin Hub`, `Arrived at Destination Hub` (čvorište najbliže vama), `Departed Destination Hub`, `Arrived At Warehouse`, njegovo skladište pre dostavne rute, `Out for Delivery`, sama ruta („Out for delivery” u Peeku), i `Delivered` u vašem gradu („Delivered” u Peeku). |
| `Din leverans ?r bokad med Early Bird.` | Na švedskom „Vaša dostava je zakazana sa Early Birdom”: u Švedskoj će paket dostaviti [Early Bird](carrier:early-bird). Sistem praćenja Huaya piše `ä` iz `är` kao `?`. |

Vremena Huaya stižu bez vremenske zone: po pekinškom su vremenu, osim kopiranih skeniranja DHL-a i skeniranja američkog prevoznika u američkom gradu, koja čuvaju vreme mesta gde je paket skeniran, i kopiranih skeniranja J&T Expressa na liniji za Meksiko, koja su po vremenu Meksiko Sitija. Ako sistem praćenja nema ništa za neki broj, njegova kolona 参考号 (referentni broj) ponavlja broj, a ostatak reda ostaje prazan.

## Ko dostavlja pakete Huaya Express

Zapis praćenja Huaya ne navodi dostavnu kompaniju ni drugi broj, osim DHL-a u skeniranjima DHL-a koja kopira na liniji preko Nemačke, J&T Expressa u skeniranjima koja kopira na liniji za Meksiko i Early Birda u švedskom redu. Ni njen sajt to ne razrešava: stranice za prodavce protivreče jedna drugoj. Stranica linije za Ujedinjeno Kraljevstvo završava se sa USPS, a stranica linije za Australiju šalje paket avionom u SAD za USPS. Prevoznik koji dostavlja vaš paket je onaj kog navede prodavac, zato pitajte prodavca za tog prevoznika i njegov broj za praćenje. Uvozne dažbine obrađene su u članku [paketi zadržani na carini](guide:customs).

## Paket Huaya Express ne stiže ili praćenje stoji

**Poslednji red `It has been handed over to the service provider.`** Sistem praćenja Huaya posle njega možda neće dodati ništa: kasniji redovi viđeni do sada su skeniranja američkog prevoznika, od `Arrived at Origin Hub` sve do `Delivered`. Paket sada putuje pod sopstvenim brojem lokalnog prevoznika: pitajte prodavca za prevoznika i taj broj i pratite ga tamo. Više o tome u članku [praćenje paketa iz Kine](guide:tracking-from-china).

**Čekanje posle reda za uvoznu carinu.** Carina je završena i paket čeka da ga preuzme lokalni prevoznik. Ako prođe nekoliko dana bez reda o predaji, javite prodavcu. Pogledajte [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating).

**Nema rezultata.** Peek tumači odgovor Huaya na nepoznat broj (iznad) kao da Huaya vodi pošiljku još bez skeniranja: Peek nastavlja da proverava i prikazuje „Waiting for Huaya Express”, bez zahteva da proverite broj. Zato sami proverite ono što ste ukucali prema poruci prodavca: HYYT, dvanaest cifara, GZ. Ako je tačno, a Huaya i dalje nema ništa, zamolite prodavca da potvrdi da je rezervisao paket preko Huaya.

**Kasni, izgubljen je ili vraćen.** Uslovi reklamacija Huaya napisani su za prodavnice koje šalju preko nje, a ne za vas. Zatražite od prodavca nov paket ili povraćaj novca, a ako prodavac prestane da odgovara, otvorite spor na platformi na kojoj ste kupili. Pogledajte [izgubljeni paketi](guide:lost-parcel), [vraćeno pošiljaocu](guide:returned-to-sender) i [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Kontakt broj i korisnička podrška Huaya Express

Ono što navodi hyytgz.com, sve na kineskom:

- **Telefon**: 18039073131, koji sajt naziva korisničkom linijom kompanije (公司服务热线), 19927659392 i, na stranici za kontakt, 15659593733 (i na WeChat-u). To su kineski mobilni brojevi: dodajte +86 kada zovete van kontinentalne Kine. Radno vreme i jezici nisu navedeni.
- **Imejl**: 2065332407@qq.com, QQ Mail adresa označena kao imejl kompanije (公司邮箱).
- **Formular**: stranica 投诉建议 (žalbe i predlozi) traži vaše ime, broj mobilnog telefona, imejl adresu i poruku.
- **Lokacija**: okrug Baiyun u Guangdžouu (广州市白云区), kako stoji u podnožju njenih stranica.

Stranice 关于我们 (o nama) i 服务网点 (filijale) ne sadrže ništa osim naslova i nijedna stranica nije napisana za primaoce. Za sve u vezi sa vašom porudžbinom počnite od prodavnice.

## Pratite paket Huaya Express putem Peeka

Nalepite HYYT…GZ broj, ili link na sistem praćenja Huaya sa njim posle `documentCode=`, i [Peek](/) ga odmah svrstava pod Huaya Express: u Peekovom katalogu taj raspored pripada jedino Huaya. Referenca porudžbine prodavnice ne izgleda ni po čemu posebno, ali Peek prati više od 5.500 prevoznika: unesite referencu, pa izaberite Huaya Express pod „Change” (nalaze ga i 华亚运通 ili GZHY). Za paket koji ste već dodali upotrebite „Change carrier”. Peek tada prikazuje i broj pod kojim Huaya prati porudžbinu. Međutim, Peek izostavlja crtice, pa referencu sa crticama potražite na sopstvenom sistemu praćenja Huaya.

Peek preuzima ažuriranja iz sopstvenog sistema praćenja Huaya: svaki red rečima Huaya sa mestom kada ga ima, plus odredišnu zemlju. Red nalepnice i `Shipment not yet received or processed` prikazuju se kao „Label created”, skeniranje u skladištu kao „Received by carrier”, kasniji redovi iznad kao „In transit”, a `Out for Delivery` i `Delivered` američkog prevoznika kao „Out for delivery” i „Delivered”. Vremena se preračunavaju iz pekinškog u vremensku zonu vašeg uređaja (kopirana skeniranja DHL-a i skeniranja američkog prevoznika u američkom gradu iz vremena mesta gde je paket skeniran, kopirana skeniranja J&T Expressa iz vremena Meksiko Sitija); na peektracker.com i u aplikacijama za iPhone i Android istorija se završava sa „Times are in your time zone:” i njenim nazivom. Ako sistem praćenja Huaya prikaže red čije vreme u Pekingu još nije stiglo, Peek ga do tada izostavlja iz skeniranja. Peek takođe zadržava red za koji zapis pokazuje da je upisan više od dvanaest sati pre vremena koje nosi, ili više od šest sati pre njega u istoj sekundi sa takvim redom: reč je o prognozi, a ne skeniranju. Istorija se tada otvara sa „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” dok paket ne bude dostavljen ili vraćen, a „Show them” prikazuje ove redove sivo, svaki sa „Predicted for” i njegovim danom dok taj dan ne dođe, a sa „Written in advance for” kad prođe; oni se nikada ne računaju kao skeniranje, ne menjaju status i ne šalju obaveštenje. Ako je neki od tih redova dostava čije je vreme došlo, a nijedno skeniranje ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.” Huaya ne daje datum dostave, pa ga ni Peek ne prikazuje.

Zapis Huaya ne daje Peeku nijednu dostavnu kompaniju ni broj za dalje praćenje, pa Peek ostaje na sistemu praćenja Huaya, čija se istorija završava redom o predaji ili skeniranjima američkog prevoznika posle njega, ponekad do dostave; samo na liniji preko DHL-a u Nemačkoj ili na liniji za Meksiko ide dalje, sa skeniranjima DHL-a ili J&T Expressa koja Huaya kopira. Da biste pratili ostatak, dodajte broj lokalnog prevoznika dobijen od prodavca kao drugi paket.

Peek oba carinska reda računa kao u tranzitu jer prijavljuju carinjenje a ne zadržavanje, dok kineski `航班落地，清关中` (let je sleteo, carinjenje u toku) vodi kao „At customs”. Tako vas od sopstvenih redova Huaya „Important steps” (dostava, preuzimanje, carina, neuspeli pokušaji i povraćaji) obaveštava samo o tom jednom, a „Delivery only” ostaje bez obaveštenja. Kopirana skeniranja DHL-a i J&T Expressa i skeniranja američkog prevoznika obaveštavaju vas kao kod svakog drugog prevoznika: dostavna ruta i dostava i pod „Delivery only”.

## Pitanja o praćenju Huaya Express

### Šta je Huaya Express (华亚运通)?

To je 华亚运通国际货运代理有限公司 (Huaya Yuntong International Freight Forwarding), špediter iz Guangdžoua koji šalje za Shopify prodavnice, Vova, DHgate i prodavce na Facebooku. Na svom sajtu navodi da uglavnom koristi China Post, sopstvene linije sa uključenim carinama ka SAD i Evropi, linije za osetljivu robu i četiri velike ekspres kompanije.

### Kako izgleda broj za praćenje Huaya Express?

Huaya ne objavljuje format brojeva; tovarni listovi koje Peek poznaje imaju 18 znakova: `HYYT`, dvanaest cifara i `GZ`. Nalepite ga u gornje polje u Peeku (koji odmah prepoznaje Huaya Express) ili otvorite sistem praćenja Huaya preko linka 物流跟踪 u gornjem meniju na hyytgz.com.

### Zašto je moje praćenje Huaya stalo kod „It has been handed over to the service provider.”?

Deo puta Huaya završava se čim lokalni prevoznik u vašoj zemlji preuzme paket posle uvozne carine. Huaya ne imenuje ni tog prevoznika ni njegov broj, čak ni kada prenosi skeniranja američkog prevoznika (ponekad sve do `Delivered`); samo linija preko DHL-a u Nemačkoj i linija za Meksiko, čija skeniranja DHL-a i J&T Expressa kopira, i švedska linija koja pominje Early Bird kažu ko dostavlja. Pitajte prodavca za prevoznika i njegov broj.

### Kome da se obratim zbog izgubljenog ili zakasnelog paketa Huaya Express?

Obratite se prodavnici ili platformi na kojoj ste kupili: uslovi reklamacija Huaya napisani su za pošiljaoce, a hyytgz.com navodi samo kineske mobilne brojeve (`18039073131`, `19927659392`, `15659593733`), QQ Mail adresu (`2065332407@qq.com`) i formular za žalbe, sve na kineskom, bez ijedne stranice napisane za primaoce.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (početna)](http://hyytgz.com/) – naziv i logotip kompanije, prodavnice za koje radi, glavne usluge, linkovi 物流跟踪 (praćenje na kineskom i engleskom, 17TRACK), korisnička linija, imejl kompanije, adresa Baiyun
- [Huaya Express: 欧洲双清包税小包 (linije za Evropu i UK)](http://hyytgz.com/ywfw.php?id=21) – linije za UK sa tekstom za SAD koje se završavaju sa USPS; uslovi reklamacija za pošiljaoce
- [Huaya Express: 澳大利亚专线小包 (linija za Australiju)](http://hyytgz.com/ywfw.php?id=27) – linija za Australiju avionom do SAD za USPS; uslovi reklamacija za pošiljaoce
- [Huaya Express: 投诉建议 (žalbe i predlozi)](http://hyytgz.com/message.php) – polja formulara
- [Huaya Express: 关于我们 (o nama)](http://hyytgz.com/about.php) – bez sadržaja
- [Huaya Express: 服务网点 (filijale)](http://hyytgz.com/outlets.php) – bez sadržaja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – engleski naziv kompanije, adresa sistema praćenja i linkovi, oblik HYYT, formulacije i značenja skeniranja (američkog prevoznika sve do `Delivered`, red dostavnog prevoznika pre sabirne tačke), pekinški sat (lokalni sat za kopirana skeniranja DHL-a i skeniranja američkog prevoznika u američkom gradu, vreme Meksiko Sitija za kopirana skeniranja J&T Expressa), redovi datirani posle provere, odgovor za nepoznat broj, pretraga po referenci, dostavni prevoznik nije imenovan, šta Peek prikazuje
:::
