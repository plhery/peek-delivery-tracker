---
title: Huaya Express praćenje pošiljke: HYYT brojevi i statusi
description: Pratite pošiljku Huaya Express (华亚运通) iz Guangzhoua: format broja HYYT…GZ, značenje statusa, zašto praćenje staje kod predaje i kome se javiti.
slug: huaya-express-pracenje-posiljke
published: 2026-11-29
updated: 2026-12-24
---

Huaya Express (华亚运通, `华亚运通国际货运代理有限公司`, Huaya Yuntong International Freight Forwarding) je špediter iz Guangzhoua koji iz Kine šalje internetske narudžbe u inozemstvo. Huaya ne objavljuje format brojeva; tovarni listovi koje Peek poznaje glase `HYYT`, dvanaest znamenki i `GZ`: zalijepite svoj u polje iznad ili pratite poveznicu `物流跟踪` (praćenje logistike) u gornjem izborniku na `hyytgz.com`. Praćenje Huaye završava na `It has been handed over to the service provider.` ili nakon dijela skeniranja lokalnog dostavljača (u SAD-u ponekad sve do `Delivered`), i nikad ne navodi naziv tog dostavljača niti njegov broj, osim na liniji preko DHL-a u Njemačkoj i liniji prema Meksiku, gdje kopira skeniranja DHL-a i J&T Expressa, te na švedskoj liniji koja navodi Early Bird.

## Broj za praćenje Huaya Expressa: kako izgleda

Huaya ne objavljuje format brojeva. Raspored koji Peek poznaje je `HYYT`, dvanaest znamenki i `GZ`. Primjeri brojeva, svi izmišljeni:

| Broj | Što predstavlja |
| --- | --- |
| `HYYT000000000017GZ` | `HYYT`, dvanaest znamenki, `GZ`: oblik tovarnog lista Huaya Expressa. |
| `HYYT00000000017GZ` | Jedanaest znamenki: jedna se izgubila pri kopiranju. Ponovno ga kopirajte iz poruke prodavača. |
| `RR482910576CN` | Poštanski broj koji završava na `CN`: prati ga [China Post](carrier:china-post), ne Huaya. |

Peek čita broj sa ili bez razmaka, velikim ili malim slovima.

**Gdje pronaći broj.** Huaya radi za trgovine: njegova početna stranica navodi Shopify trgovine, Vovu, DHgate (敦煌) i prodavače na Facebooku. Dakle, broj dolazi od trgovine kod koje ste naručili; ako nije stigao, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number) (na engleskom). Praćenje Huaye prima i referentni broj narudžbe trgovine, upisan točno kako ga je trgovina napisala, sa svim crticama.

**Poveznica za praćenje s IP adresom.** Praćenje Huaye nije na `hyytgz.com`, nego na brojčanoj adresi preko običnog HTTP-a. Poveznicu na njega, koja sadrži `trackIndex.htm`, `documentCode=` i vaš broj, zalijepite izravno u Peek. Poveznica `物流跟踪` u podnožju stranice umjesto toga otvara 17TRACK, zasebnu uslugu za praćenje.

## Objašnjenje statusa praćenja Huaya Expressa

Praćenje Huaye ima kinesku i englesku verziju. Retci skeniranja koje Peek poznaje na engleskom su jeziku, osim primitka u skladište i nekih kasnijih redaka o zračnoj luci, letu, carini i predaji, koji mogu stići na kineskom, te jednog retka iz Švedske, na švedskom. Redoslijedom kojim ih pošiljka dobiva:

| Huaya kaže | Što to znači za vas |
| --- | --- |
| `Shipping Label Created` | Naljepnica dostavljača koji će je uručiti u vašoj zemlji postoji: samo podaci o narudžbi, Huaya još nema pošiljku. |
| `Shipment not yet received or processed` | Također redak dostavljača, prenesen prije nego što pošiljka stigne do Huayinog prijemnog mjesta: taj dostavljač ima samo podatke o narudžbi, a ni Huaya još nema pošiljku. |
| `Package received & scanned at warehouse`, `到达收货点` | Huaya ima pošiljku u svom skladištu u Guangzhouu: prvo skeniranje u njegovim rukama. Kineski redak kaže da je stigla na prijemno mjesto. |
| `Package departed from the warehouse` | Napustila je to skladište. |
| `Customs export clearance completed` | Kontinentalna Kina obavila je izvozno carinjenje. Uvozna kontrola u vašoj zemlji dolazi kasnije. |
| `Package handed over to airline` | Predano zrakoplovnoj tvrtki za međunarodni dio puta. |
| `Shipment Announced` | Huaya je najavio pošiljku dostavljaču koji će je uručiti u vašoj zemlji. Taj dostavljač je još nije primio. |
| `Package in transit to destination country` | Putuje prema vašoj zemlji. |
| `Package arrived at destination country` | Stigla je u vašu zemlju. |
| `Customs import clearance completed, awaiting pickup by local carrier` | Carina vaše zemlje ju je propustila; lokalni dostavljač je još treba preuzeti. |
| `It has been handed over to the service provider.` | Lokalni dostavljač ju je preuzeo. Huaya ne navodi ni tog dostavljača ni njegov broj, a retci koje Peek poznaje nakon ovoga skeniranja su američkog dostavljača: `Arrived at Origin Hub`, u njegovom prvom čvorištu kod čikaške zračne luke O'Hare, zatim `Departed Origin Hub`, `Arrived at Destination Hub` (čvorište najbliže vama), `Departed Destination Hub`, `Arrived At Warehouse`, njegovo skladište prije dostavne rute, `Out for Delivery`, sama ruta („Out for delivery“ u Peeku), i `Delivered`, u vašem gradu („Delivered“ u Peeku). |
| `Din leverans ?r bokad med Early Bird.` | Na švedskom „Vaša je dostava rezervirana kod Early Birda“: u Švedskoj pošiljku dostavlja [Early Bird](carrier:early-bird). Praćenje Huaye piše slovo `ä` u `är` kao `?`. |

Vremena Huaye dolaze bez vremenske zone: to je pekinško vrijeme, osim na kopiranim skeniranjima DHL-a i skeniranjima američkog dostavljača u američkom gradu, koja zadržavaju vrijeme mjesta gdje je pošiljka skenirana, te na kopiranim skeniranjima J&T Expressa na liniji prema Meksiku, koja su u vremenu Mexico Cityja. Ako praćenje nema ništa za neki broj, njegov stupac `参考号` (referenca) ponavlja broj, a ostatak retka ostaje prazan.

## Tko dostavlja pošiljke Huaya Expressa

Zapis praćenja Huaye ne navodi dostavnu tvrtku niti drugi broj, osim DHL-a u DHL-ovim skeniranjima koja kopira na liniji kroz Njemačku, J&T Expressa u skeniranjima koja kopira na liniji prema Meksiku i Early Birda u švedskom retku. Ni njegova web-stranica to ne razjašnjava: njegove stranice za prodavače proturječe same sebi. Stranica za liniju prema Ujedinjenom Kraljevstvu završava s USPS-om, a stranica za liniju prema Australiji navodi let u SAD za USPS. Dostavljač koji uručuje vašu pošiljku jest onaj kojeg navede prodavač, pa pitajte prodavača za tog dostavljača i njegov broj za praćenje. Uvozne pristojbe objašnjene su u [pošiljkama na carini](guide:customs) (na engleskom).

## Pošiljka Huaya Expressa ne stiže ili praćenje stoji

**Posljednji redak `It has been handed over to the service provider.`** Praćenje Huaye možda nakon toga neće dodati ništa: dosad viđeni kasniji retci skeniranja su američkog dostavljača, od `Arrived at Origin Hub` sve do `Delivered`. Pošiljka sada putuje pod vlastitim brojem lokalnog dostavljača: pitajte prodavača za dostavljača i taj broj te je pratite tamo. Pozadina u [praćenju pošiljke iz Kine](guide:tracking-from-china) (na engleskom).

**Čekanje nakon retka o uvoznoj carini.** Carina je gotova i pošiljka čeka da je preuzme lokalni dostavljač. Ako prođe nekoliko dana bez retka o predaji, obavijestite prodavača. Pogledajte [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) (na engleskom).

**Nema rezultata.** Peek tumači odgovor Huaye za nepoznati broj (iznad) kao da Huaya navodi pošiljku bez skeniranja: nastavlja provjeravati i prikazuje „Waiting for Huaya Express“, bez zahtjeva za provjerom broja. Stoga sami provjerite što ste upisali u odnosu na poruku prodavača: `HYYT`, dvanaest znamenki, `GZ`. Ako je točan, a Huaya i dalje nema ništa, zamolite prodavača da potvrdi je li pošiljku zaista rezervirao kod Huaye.

**Kasni, izgubljena ili vraćena.** Uvjeti reklamacija Huaye napisani su za trgovine koje kod njega rezerviraju, ne za vas. Zatražite od prodavača novu pošiljku ili povrat novca, a ako prodavač prestane odgovarati, otvorite spor na platformi na kojoj ste kupili. Pogledajte [izgubljene pošiljke](guide:lost-parcel) (na engleskom), [vraćeno pošiljatelju](guide:returned-to-sender) (na engleskom) i [dostavljeno, ali nije primljeno](guide:delivered-not-received) (na engleskom).

## Kontakt broj i korisnička podrška Huaya Expressa

Što navodi `hyytgz.com`, sve na kineskom:

- **Telefon**: `18039073131`, što stranica naziva službenom telefonskom linijom tvrtke (`公司服务热线`), `19927659392` i na stranici za kontakt `15659593733` (i na WeChatu). To su kineski mobilni brojevi: dodajte `+86` ako zovete izvan kontinentalne Kine. Radno vrijeme i jezici nisu navedeni.
- **E-pošta**: `2065332407@qq.com`, QQ Mail adresa označena kao e-pošta tvrtke (`公司邮箱`).
- **Obrazac**: stranica `投诉建议` (pritužbe i prijedlozi) traži vaše ime, broj mobitela, adresu e-pošte i poruku.
- **Lokacija**: okrug Baiyun u Guangzhouu (`广州市白云区`), kako navodi podnožje stranica.

Stranice `关于我们` (o nama) i `服务网点` (poslovnice) sadrže samo naslov, a nijedna stranica nije napisana za primatelje. Za sve u vezi s vašom narudžbom najprije se obratite trgovini.

## Pratite pošiljku Huaya Expressa pomoću Peeka

Zalijepite broj `HYYT…GZ`, ili poveznicu na praćenje Huaye s njim iza `documentCode=`, i [Peek](/) ga odmah svrstava pod Huaya Express: u Peekovu katalogu taj raspored pripada isključivo Huayi. Referentni broj narudžbe trgovine ne izgleda posebno, ali Peek prati više od 5.500 dostavljača: unesite referencu pa odaberite Huaya Express pod „Change“ (pronalaze ga i `华亚运通` ili `GZHY`). Za pošiljku koju ste već dodali upotrijebite „Change carrier“. Peek tada prikazuje i broj pod kojim Huaya prati narudžbu. Peek, međutim, uklanja crtice, pa referencu s crticama potražite na samom praćenju Huaye.

Peek preuzima ažuriranja izravno iz praćenja Huaye: svaki redak Huayinim riječima s mjestom kad ga ima, plus odredišnu zemlju. Redak naljepnice i `Shipment not yet received or processed` prikazuju se kao „Label created“, skeniranje u skladištu kao „Received by carrier“, kasniji retci iznad kao „In transit“, a `Out for Delivery` i `Delivered` američkog dostavljača kao „Out for delivery“ i „Delivered“. Vremena se preračunavaju iz pekinškog u vremensku zonu vašeg uređaja (kopirana skeniranja DHL-a i skeniranja američkog dostavljača u američkom gradu iz vremena mjesta gdje je pošiljka skenirana, a kopirana skeniranja J&T Expressa iz vremena Mexico Cityja); na `peektracker.com` te u aplikacijama za iPhone i Android povijest završava s „Times are in your time zone:“ i njezinim nazivom. Ako praćenje Huaye pokaže redak čije vrijeme u Pekingu još nije nastupilo, Peek ga dotad izostavlja iz skeniranja. Peek također zadržava redak za koji zapis pokazuje da je napisan više od dvanaest sati prije vremena koje nosi, ili više od šest sati prije njega u istoj sekundi s takvim retkom: riječ je o prognozi, a ne skeniranju. Povijest tada počinje s „Huaya Express’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ sve dok pošiljka ne bude dostavljena ili vraćena, a „Show them“ prikazuje te retke sivo, svaki s „Predicted for“ i njegovim danom dok taj dan još nije došao, a s „Written in advance for“ kad prođe; oni se nikad ne računaju kao skeniranje, ne mijenjaju status niti šalju upozorenje. Ako je jedan od njih dostava kojoj je došlo vrijeme, a nijedno skeniranje ne kaže da je pošiljka dostavljena ili vraćena, Peek ispod statusa dodaje: „Huaya Express shows estimates rather than real scans. If you have any questions, contact the seller or Huaya Express.“ Huaya ne daje datum dostave, pa ga ni Peek ne prikazuje.

Zapis Huaye ne daje Peeku nijednu dostavnu tvrtku ni broj koji bi nastavio pratiti, pa Peek ostaje na praćenju Huaye, čija povijest završava retkom o predaji ili skeniranjima američkog dostavljača nakon toga, ponekad sve do dostave; samo na liniji kroz DHL u Njemačkoj ili na liniji prema Meksiku nastavlja dalje, sa skeniranjima DHL-a ili J&T Expressa koja Huaya kopira. Da biste pratili ostatak, dodajte broj lokalnog dostavljača od prodavača kao drugu pošiljku.

Peek oba carinska retka računa kao u tranzitu jer izvještavaju o carinjenju, a ne o zadržavanju, ali kineski `航班落地，清关中` (sletio, carinjenje u tijeku) kao „At customs“. Stoga vas od Huayinih vlastitih redaka „Important steps“ (dostava, preuzimanje, carina, neuspjeli pokušaji i povrati) upozorava samo na taj redak, dok „Delivery only“ ostaje tih. Kopirana skeniranja DHL-a i J&T Expressa te skeniranja američkog dostavljača obavještavaju vas kao i kod svakog drugog dostavljača: dostavna ruta i dostava i pod „Delivery only“.

## Pitanja o praćenju Huaya Expressa

### Što je Huaya Express (华亚运通)?

To je `华亚运通国际货运代理有限公司` (Huaya Yuntong International Freight Forwarding), špediter iz Guangzhoua koji šalje za Shopify trgovine, Vovu, DHgate i prodavače na Facebooku. Njegova stranica navodi da uglavnom koristi China Post, vlastite linije s uključenim carinama prema SAD-u i Europi, linije za osjetljivu robu i četiri velike ekspresne tvrtke.

### Kako izgleda broj za praćenje Huaya Expressa?

Huaya ne objavljuje format brojeva; tovarni listovi koje Peek poznaje imaju 18 znakova: `HYYT`, dvanaest znamenki i `GZ`. Zalijepite ga u polje iznad u Peeku (koji odmah prepoznaje Huaya Express) ili otvorite praćenje Huaye putem poveznice `物流跟踪` u gornjem izborniku na `hyytgz.com`.

### Zašto je moje Huaya praćenje stalo na „It has been handed over to the service provider.“?

Huayin dio puta završava kad lokalni dostavljač u vašoj zemlji preuzme pošiljku nakon uvozne carine. Huaya ne navodi ni tog dostavljača ni njegov broj, čak ni kad prenosi skeniranja američkog dostavljača (ponekad sve do `Delivered`); samo linija kroz DHL u Njemačkoj i linija prema Meksiku, čija skeniranja DHL-a i J&T Expressa kopira, te švedska linija koja navodi Early Bird otkrivaju tko dostavlja. Pitajte prodavača za dostavljača i njegov broj.

### Kome se javiti zbog izgubljene ili zakašnjele pošiljke Huaya Expressa?

Obratite se trgovini ili platformi na kojoj ste kupili: uvjeti reklamacija Huaye napisani su za pošiljatelje, a `hyytgz.com` navodi samo kineske mobilne brojeve (`18039073131`, `19927659392`, `15659593733`), QQ Mail adresu (`2065332407@qq.com`) i obrazac za pritužbe, sve na kineskom, bez stranice za primatelje.

:::sources
- [Huaya Express: 华亚运通国际货运代理有限公司 (početna)](http://hyytgz.com/) – naziv i logotip tvrtke, trgovine koje opslužuje, glavne usluge, poveznice 物流跟踪 (praćenje na kineskom i engleskom, 17TRACK), telefonska linija, e-pošta tvrtke, adresa u Baiyunu
- [Huaya Express: 欧洲双清包税小包 (linije za Europu i UK)](http://hyytgz.com/ywfw.php?id=21) – linije za UK s tekstom za SAD koji završava s USPS-om; uvjeti reklamacija za pošiljatelje
- [Huaya Express: 澳大利亚专线小包 (linija za Australiju)](http://hyytgz.com/ywfw.php?id=27) – linija za Australiju letom u SAD za USPS; uvjeti reklamacija za pošiljatelje
- [Huaya Express: 投诉建议 (pritužbe i prijedlozi)](http://hyytgz.com/message.php) – polja obrasca
- [Huaya Express: 关于我们 (o nama)](http://hyytgz.com/about.php) – bez sadržaja
- [Huaya Express: 服务网点 (poslovnice)](http://hyytgz.com/outlets.php) – bez sadržaja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – engleski naziv tvrtke, adresa i poveznice praćenja, oblik HYYT, tekstovi i značenja skeniranja (američkog dostavljača sve do `Delivered`, redak dostavljača prije prijemnog mjesta), pekinško vrijeme (lokalno vrijeme za kopirana skeniranja DHL-a i skeniranja američkog dostavljača u američkom gradu, vrijeme Mexico Cityja za kopirana skeniranja J&T Expressa), retci s datumom nakon provjere, odgovor za nepoznati broj, pretraga po referenci, dostavljač nije imenovan, što Peek prikazuje
:::
