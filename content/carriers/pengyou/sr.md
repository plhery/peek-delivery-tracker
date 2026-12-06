---
title: Pengyou praćenje: PY brojevi, skenovi i koga pitati
description: Pratite Pengyou (捧友) paket iz Šendžena: kako izgleda PY broj, gde je traker, zašto su neki koraci unapred upisani i kome se obratiti.
slug: pengyou-pracenje-posiljke
published: 2026-10-28
updated: 2026-11-29
---

Pengyou (捧友, 深圳市捧友供应链有限公司), koji svoje englesko ime piše kao Shenzhen Pony Supply Chain Co., Ltd, špediter je iz Šendžena čije linije avionom prevoze pakete u Evropu i Sjedinjene Države za izvoznike, druge špeditere i internet prodavce. Za praćenje paketa upišite njegov broj u polje 运单查询 (pretraga tovarnog lista) na sajtu Pengyoua, szpy56.com, ili u polje iznad. Prodavnica koja je poslala vašu porudžbinu daje broj uz podatke o slanju.

## Pengyou broj za praćenje: kako izgleda

Pengyou ne objavljuje format brojeva i nijedna javna stranica ne prikazuje ceo Pengyou broj. Glavni oblik koji Peek povezuje sa Pengyouom jeste tri slova, devet cifara i PY. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `ZZZ999999980PY` | Tri slova, devet cifara i PY: glavni oblik koji Peek povezuje sa Pengyouom. |
| `ZZZ00000001PY` | Samo osam cifara: nije taj oblik. Proverite da li nedostaje cifra. |
| `AMS482917367YQ` | AMS, devet cifara (sa kontrolnom cifrom) i YQ: još jedan oblik koji Peek proverava kod Pengyoua. |
| `RR482910576PY` | Dva slova, devet cifara i PY: međunarodni broj poštanske pošiljke, ne Pengyouov. |

Mala slova i razmaci nisu važni kada lepite broj u Peek.

**Gde ga pronaći.** Sajt Pengyoua naziva ga stručnjakom za dostavu za nezavisne internet prodavnice koje prodaju u Evropu i SAD (欧美独立站运输专家). Osim polja za pretragu, ništa na sajtu nije namenjeno primaocima. Ako ne možete da pronađete broj, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Referenca prodavnice.** Traker Pengyoua pronalazi porudžbinu i po sopstvenoj referenci prodavca.

## Objašnjenje statusa praćenja Pengyoua

Pengyou ne objavljuje spisak svojih statusa. Šta možete videti na njegovom trakeru:

| Šta vidite | Šta to znači za vas |
| --- | --- |
| `Shenzhen Processing Center has received it` | Obradni centar Pengyoua u Šendženu ima paket. To je prvo skeniranje u rukama Pengyoua. |
| Grad u uglastim zagradama posle reda, poput `[Shenzhen City]` | Gde se skeniranje dogodilo. |
| Koraci koji stižu u potpuno jednakim razmacima | Vremenski sled upisan unapred pri kreiranju porudžbine, a ne skeniranja vašeg paketa (dole). |
| Vaš broj pod 参考号 (referenca) i sva ostala polja prazna | Traker Pengyoua ne poznaje broj. Proverite ga sa prodavcem. |

**Koraci upisani unapred.** Na platformi za praćenje koju Pengyou koristi ceo vremenski sled porudžbine može se upisati pri kreiranju porudžbine: svaki korak sve do dostave, svaki unapred datiran sa fiksnim razmakom i prikazan kada njegov datum prođe. Traker Pengyoua, kao i servisi za praćenje koji ga kopiraju, tada mogu prikazivati te korake kao da su skeniranja. Oni su prognoza: govore gde je paket trebalo da bude na neki datum, a ne gde jeste. Ne oslanjajte se na njih za datum dostave i ne uzimajte tako upisan korak „dostavljeno” kao dokaz dostave.

Vremena skeniranja nemaju vremensku zonu: prate pekinški sat platforme.

## Ko dostavlja Pengyou pakete

Sajt Pengyoua navodi da uglavnom vodi linije „dvostrukog carinjenja, carina uključena” (双清包税) za Evropu i SAD: carina obavljena na oba kraja i dažbine uključene u cenu. Sedište je na aerodromu Bao'an u Šendženu, sa ograncima u Bantianu, Guangdžouu i Hongkongu.

Početna stranica po imenu navodi četiri glavne linije: 欧洲DHL, 欧洲DHL专线 i 欧洲DPD专线 (欧洲 je Evropa) i 美国UPSP专线 (美国 je SAD). Sopstvena stranica svake linije sadrži samo svoj naslov. Pod 合作伙伴 (partneri) prikazuje logotipe DHL-a, UPS-a, FedExa, TNT-a, USPS-a, DPD-a i servisa za praćenje 17TRACK. Pregled usluge završava se dostavom na odredište (配送目的地) i potpisom kupca, ali sajt nikada ne navodi koja kompanija dostavlja pojedini paket. Ne objavljuje rokove dostave niti pravila za pokušaje dostave, mesta preuzimanja ili koliko se dugo paket čuva.

Ako se od vas zatraže uvozni troškovi za paket poslat sa uključenim carinama, pitajte prodavca pre plaćanja. Više u [paketi zadržani na carini](guide:customs).

## Pengyou paket ne stiže ili je praćenje zaglavljeno

**Koraci koji izgledaju previše pravilno.** To je unapred upisani vremenski sled, a ne skeniranja. Ako danima ne usledi nijedno stvarno skeniranje, pitajte prodavca da li je paket predat.

**Zaglavljeno posle Šendžena.** Ako istorija stane na `Shenzhen Processing Center has received it` ili ubrzo posle toga, pitajte prodavca da li u vašoj zemlji dostavlja drugi prevoznik i, ako da, zatražite njegov broj koji možete dodati u Peek kao zaseban paket. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Izgubljeno, oštećeno ili vraćeno.** Pengyou ne objavljuje postupak reklamacije ni uslove za primaoce: njegove stranice sa profilom kompanije i kontaktima su prazne. Prodavac je rezervisao paket kod Pengyoua, pa od prodavca ili platforme tražite povraćaj novca ili novi paket. Pogledajte [izgubljeni paketi](guide:lost-parcel), [vraćeno pošiljaocu](guide:returned-to-sender) i [dostavljeno, ali nije primljeno](guide:delivered-not-received).

## Pengyou kontakt i korisnička služba

Kako je navedeno na szpy56.com, samo na kineskom:

- **Telefon**: 181 2470 1707 i 188 7908 6605, dva kineska mobilna broja (+86 iz inostranstva), navedena kao 24-časovna linija (全天24小时咨询热线). Jezici nisu navedeni.
- **QQ**: 2853292077, zvanični servisni QQ (官方服务QQ), koji otvara link 在线客服咨询 (onlajn korisnička služba).
- **WeChat**: QR kod za zvanični nalog (官方微信二维码).

Pengyou ne navodi imejl adresu ni uličnu adresu. Za sve vezano za vašu porudžbinu obratite se prodavcu.

## Praćenje Pengyou paketa pomoću Peeka

[Peek](/) odmah imenuje Pengyou za broj koji počinje sa ZXA, seriju na koju odgovara sopstveni traker Pengyoua. Sa drugim slovima, ili sa `AMS`, devet cifara (koje prolaze kontrolnu cifru) i `YQ`, ne može biti siguran u Pengyou broj samo po obliku: oboje su tek slaba poklapanja. Svejedno ga nalepite: Peek prati više od 5.500 prevoznika. Dok ga dodajete, Peek pita traker Pengyoua („Checking tracking services…”) i prikazuje „Pengyou has this parcel.” kada traker poznaje broj. Inače pritisnite „Change” i izaberite Pengyou (upisivanje 捧友 takođe ga pronalazi), ili upotrebite „Change carrier” na paketu koji ste već dodali. Učinite isto za referencu prodavca: Peek tada prikazuje i sopstveni broj za praćenje porudžbine. Ne postoji link za praćenje Pengyoua koji možete nalepiti, jer njegov traker koristi obrazac.

Peek čita sopstveni traker Pengyoua i prikazuje status, svako skeniranje sa njegovim mestom i odredišnu zemlju kada je zapis Pengyoua navodi. Skeniranja se prikazuju kako ih Pengyou piše, uključujući grad u zagradama, osim što se red `Delivered` iza kojeg sledi grad prikazuje kao `Delivered`, sa gradom kao mestom i bez poštanskog broja. `Shenzhen Processing Center has received it` računa se kao primljeno kod prevoznika. Vremena skeniranja čitaju se po pekinškom vremenu i prikazuju u vremenskoj zoni vašeg uređaja. Peek izostavlja imena, adresu, poštanske brojeve, težinu, naknade i potpis koje zapis Pengyoua može sadržati, i ne prikazuje očekivani datum dostave: Pengyou ga ne daje.

Peek zadržava korak upisan više od dvanaest sati pre vremena koje nosi, ili više od šest sati pre njega u istoj sekundi kao takav korak, i svaki korak datiran posle trenutka provere po pekinškom vremenu. Na porudžbini sa unapred upisanim koracima zadržava i `Delivered`, čak i onaj upisan na sopstveni dan: platforma Pengyoua dodaje taj korak u večernjoj seriji. Kada podatkovni interfejs trakera nema koraka za neki broj, Peek umesto toga čita stranicu praćenja Pengyoua; ta stranica ne pokazuje kada je korak upisan, pa tamo Peek zadržava svako `Delivered`. Takođe stavlja na stranu kopije tih koraka koje naprave servisi za praćenje i vodi se skeniranjima koja ostavi u istoriji, a ne sažetim statusom zapisa. Porudžbina čiji su svi koraci upisani unapred još nema istoriju u Peeku. Peek tada prikazuje „Waiting for Pengyou”, bez zahteva za proverom broja: unapred upisane korake računa kao znak da Pengyou ima porudžbinu, baš kao pošiljku koju Pengyou navodi još bez skeniranja, i nastavlja da pita traker Pengyoua. Dok paket nije dostavljen ili vraćen, Peek otvara istoriju praćenja tekstom „Pengyou’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” i navodi zadržane korake zasivljene pod „Show them”, svaki sa „Predicted for” i svojim danom dok taj dan ne dođe, a sa „Written in advance for” kad prođe. Takav korak nikada ne važi kao skeniranje: ne menja status i ne šalje upozorenje. Ako je neki od tih koraka dostava čije je vreme došlo, a nijedno skeniranje ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „Pengyou shows estimates rather than real scans. If you have any questions, contact the seller or Pengyou.”

Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta; inače svakog sata. Može vas obavestiti o svakom skeniranju, samo o važnim koracima ili putem „Delivery only”. Posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) Peek proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Ne može umesto vas kontaktirati Pengyou ni prodavca.

## Pitanja o praćenju Pengyoua

### Šta je Pengyou (捧友)?

To je 深圳市捧友供应链有限公司, Shenzhen Pony Supply Chain Co., Ltd na sopstvenom engleskom, špediter iz Šendžena čije linije avionom prevoze pakete u Evropu i SAD za izvoznike, špeditere i internet prodavce. Njegov sajt je szpy56.com.

### Zašto traker Pengyoua prikazuje korake koje Peek ne prikazuje?

Jer platforma Pengyoua može unapred upisati ceo vremenski sled paketa, sve do dostave. Ti koraci su prognoza, a ne skeniranja, pa ih Peek drži van skeniranja, uključujući `Delivered`, i navodi ih zasivljene pod „Show them”.

### Gde mogu da pratim Pengyou paket?

U polju 运单查询 (pretraga tovarnog lista) na početnoj stranici szpy56.com, koje prima do 10 brojeva, po jedan u redu, i otvara traker Pengyoua. Ili nalepite broj u Peek i izaberite Pengyou ako ga Peek ne imenuje.

### Koliko dugo traje dostava Pengyoua?

Pengyou ne objavljuje rokove dostave. Upravljajte se prema proceni koju je prodavnica dala za vašu porudžbinu, a ne prema datumima unapred upisanih koraka.

### Koga kontaktirati za nestali Pengyou paket?

Prodavca od kojeg ste naručili: on je rezervisao paket kod Pengyoua. Pengyou navodi dva kineska mobilna broja, QQ čet i WeChat nalog, ali ništa namenjeno primaocima.

:::sources
- [Pengyou: 深圳市捧友供应链有限公司 (home)](http://szpy56.com/) – kompanija i engleski naziv (logotip), linije za Evropu i SAD sa dvostrukim carinjenjem i uključenim carinama, sedište i ogranci, klijenti, glavne linije, polje za pretragu tovarnog lista i traker koji otvara, logotipi partnera, pregled usluge, dežurna linija, QQ, WeChat
- [Pengyou: 商业快递 (commercial express)](http://szpy56.com/sykd/) – linije Evropa DHL i Evropa DPD, čije stranice sadrže samo naslove
- [Pengyou: 国际专线 (international lines)](http://szpy56.com/gjzx/) – linija SAD i linija Evropa DHL, čije stranice sadrže samo naslove
- [Pengyou: 公司简介 (company profile)](http://szpy56.com/gywm/gsjj/) – stranica nema sadržaja
- [Pengyou: 联系我们 (contact)](http://szpy56.com/lxwm/) – stranica nema sadržaja
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – oblik broja, tekst skeniranja i grad u zagradama, odgovor trakera za nepoznati broj, pretraga po referenci, unapred upisani vremenski sledovi i šta Peek zadržava uključujući `Delivered`, stranica praćenja umesto podatkovnog interfejsa, pekinški sat, šta Peek prikazuje i izostavlja
:::
