---
title: Meiteshun praćenje: AMTS brojevi, skenovi i kontakt
description: Pratite paket Meiteshun Logisticsa (MTSCN / 美特顺) iz Šendžena: AMTS…FS brojevi, unapred upisani koraci, lokalna dostava i kome da se obratite.
slug: meiteshun-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) je prekogranični špediter iz Šendžena u Kini čiji tovarni listovi imaju oblik `AMTS`, devet cifara i `FS`. Nalepite svoj `AMTS…FS` broj u polje iznad da biste pratili porudžbinu i filtrirali unapred upisane korake: Meiteshunov alat za praćenje upisuje celu vremensku liniju paketa — uključujući `Delivered` — već prilikom kreiranja porudžbine, pa red `Delivered` na njegovoj stranici sam po sebi ne dokazuje da je vaš paket stigao.

## Meiteshun broj za praćenje: kako izgleda

Tovarni listovi Meiteshun sastoje se od AMTS, devet cifara i FS. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `AMTS000000017FS` | AMTS, devet cifara i FS: tovarni list Meiteshun. |
| `AMTS00000001FS` | Samo osam cifara: nije format Meiteshun. Proverite da li nedostaje cifra. |
| `RR482910576CN` | Dva slova, devet cifara i CN: broj [China Posta](carrier:china-post), a ne Meiteshun. |

Mala slova i razmaci nisu važni kada ga nalepite u Peek.

**Gde ga pronaći.** Prodavac ugovara paket kod Meiteshun i prosleđuje vam broj. Ako ne možete da ga nađete, pogledajte [kako pronaći svoj broj za praćenje](guide:find-tracking-number).

**Referenca prodavnice.** Meiteshunov alat za praćenje pronalazi porudžbinu i po sopstvenoj referenci prodavca, upisanoj tačno kako je data sa crticama, i potom prikazuje AMTS broj.

**Link sa brojevima umesto naziva.** Meiteshunovo praćenje radi na goloj brojčanoj adresi servera preko običnog HTTP-a, a ne na veb-domenu. Link ka njemu ima tu brojčanu adresu umesto naziva sajta i sadrži `trackIndex.htm`, `documentCode=` i vaš broj ili referencu: možete ga nalepiti u Peek takav kakav jeste.

## Objašnjenje statusa praćenja Meiteshun

Svaka porudžbina Meiteshun prati isti scenario, a većina njenih koraka upisana je unapred (vidi dole). Formulacije redosledom kojim scenario teče, uz ono što Peek prikazuje dok je svaka od njih najnovija:

| Meiteshun kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Prvi korak: Meiteshunovo preuzimanje u Šendženu. | „Received by carrier” |
| `item inbound in sorting center` | U sortirnom centru, sa mestom `ShenZhen`. | „In transit” |
| `item outbound in sorting center` | Napušta taj sortirni centar. | „In transit” |
| `Arriving at the terminal` | Na aerodromskom terminalu, sa mestom `Hong Kong`. | „In transit” |
| `Leaving the terminal, the airline will take off` | Let poleće iz Hongkonga. | „In transit” |
| `Arriving at the destination country` | Sletelo u vašu zemlju, prikazanu dvoslovnom oznakom (`US` za Sjedinjene Države). | „In transit” |
| `Customs clearanceisin progress` | Uvozno carinjenje u vašoj zemlji. Razmaci koji nedostaju su Meiteshunovi. | „At customs” |
| `Customs clearance completed` | Prošlo carinu i ponovo je na putu. | „In transit” |
| `Arriving at the mail processing center` | U centru za obradu u vašoj zemlji. | „In transit” |
| `Arrive at the sorting and distribution center` | U sortirnom centru blizu vas, sa vašim gradom ili regionom. | „In transit” |
| `package is on the way` | Korak pre dostave. Ne znači da je paket na isporuci. | „In transit” |
| `Delivered` | Poslednji korak scenarija (vidi dole). | „Delivered”, osim ako Peek zadrži korak (vidi dole) |

Za porudžbinu bez koraka platforma ispisuje samo `货物电子信息已经收到`: „elektronski podaci o robi su primljeni”. Prodavac je kreirao porudžbinu, ali niko još nije skenirao paket; Peek prikazuje taj red na kineskom pod „Label created”.

Mesto koraka stoji pre zareza na njegovom početku, a koraci u vašoj zemlji dodaju vaš grad ili region i poštanski broj posle teksta. Svako vreme je po pekinškom satu, čak i za korake u vašoj zemlji: korak u 21:00 na Meiteshunovom praćenju je popodne u Londonu i jutro u Njujorku.

**Koraci upisani unapred.** Meiteshun vodi svoje praćenje na sopstvenoj stranici platforme Hualei (华磊), špediterske platforme koju koriste i drugi kineski špediteri poput [Pengyou](carrier:pengyou). Kod Meiteshun svi koraci porudžbine upisuju se pri njenom kreiranju, svaki sa planiranim vremenom, od preuzimanja do `Delivered`. To je prognoza, a ne skenovi vašeg paketa: pokazuju gde je paket planiran da bude na određeni datum. Servisi za praćenje koji kopiraju zapis Meiteshun prikazuju iste korake.

## Ko dostavlja pakete Meiteshun

Koraci Meiteshun u vašoj zemlji ne navode firmu koja tamo dostavlja. Naziv usluge u zapisima je MTS全球小包, MTS global small parcel. Na Meiteshunovoj stranici za praćenje broj pod 渠道转单号 (broj prenosa) ili pod 跟踪号码 (broj za praćenje), kada nije vaš AMTS broj, može pripadati firmi koja dostavlja: dodajte ga u Peek kao poseban paket.

Peek nije pronašao rokove dostave od Meiteshun niti pravila za pokušaje dostave, mesta preuzimanja ili koliko se dugo paket čuva. Pitajte prodavca koja firma dostavlja vašu porudžbinu i zatražite njen broj: važe praćenje i pravila te firme. Ako se od vas traže uvozne dažbine, koje u EU sada uključuju naknadu za obradu od €2 po vrsti proizvoda bez obzira na vrednost paketa (važi od 1. novembra 2026), pogledajte [paketi zadržani na carini](guide:customs).

## Paket Meiteshun ne stiže ili praćenje stoji

**„Delivered”, ali ništa nije stiglo.** Taj korak može biti prognoza iz scenarija, a ne sken. Javite prodavcu da paket nije stigao i zatražite broj firme koja dostavlja. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Svaki korak na vreme, ali paketa nema.** Koraci su upisani kad je porudžbina kreirana, pa pokazuju plan, a ne gde se paket nalazi. Vodite se procenom dostave koju je dala prodavnica i pitajte prodavca čim ona prođe.

**Zaglavljen u Šendženu u Peeku.** Ako Peek prikazuje samo prve korake u Šendženu dok link za praćenje od prodavca prikazuje više njih, koraci koji nedostaju u Peekovim skenovima upisani su unapred ili nose datum posle Peekove provere (vidi dole). Unapred upisan korak nikad se ne računa kao sken: ne menja status ni očekivani datum i ne šalje obaveštenje. Dok paket nije dostavljen ili vraćen, Peek otvara istoriju praćenja porukom „Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.” i zadržane korake prikazuje sivo pod „Show them”, svaki sa „Predicted for” i njegovim danom dok taj dan ne dođe, a sa „Written in advance for” kad prođe. Ako je neki od tih koraka dostava čije je vreme došlo, a nijedan sken ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.” Potražite na Meiteshunovoj stranici za praćenje firmu koja dostavlja u vašoj zemlji i njen broj za praćenje; ako ih nema, pitajte prodavca. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Ništa nije pronađeno.** Za broj koji ne poznaje, Meiteshunovo praćenje prikazuje taj broj kao referencu dok su sva ostala polja prazna. Peek takav odgovor tumači kao nepronađeno: prikazuje „Waiting for Meiteshun Logistics”, a dva dana kasnije „Check the tracking number”. Proverite broj kod prodavca.

**Izgubljen, oštećen ili vraćen paket.** Prodavac je ugovorio paket kod Meiteshun, pa zatražite povraćaj novca ili novi paket od prodavca ili platforme. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljaocu](guide:returned-to-sender).

## Kontakt broj i korisnička podrška Meiteshun

Za sve u vezi sa vašom porudžbinom najpre pitajte prodavca jer je on ugovorio paket kod Meiteshun. Ako prodavac ne odgovara, obratite se platformi. Ako ni jedno ne pomogne, stranica 17TRACK o Meiteshun navodi imejl-adresu szmeiteshun@163.com, veb-sajt mtswl.com.cn i kancelariju u okrugu Longgang u Šendženu, ali bez broja telefona (prema podacima pročitanim 10. novembra 2026): pišite uz svoj AMTS broj i naziv prodavca.

## Praćenje paketa Meiteshun pomoću Peeka

[Peek](/) prepoznaje broj Meiteshun po obliku: AMTS, devet cifara i FS, koji ne koristi nijedan drugi prevoznik u njegovom katalogu. Može se nalepiti i link na Meiteshunovo praćenje sa `documentCode=` i brojem ili referencom prodavca. Za referencu od 22 znaka koja počinje sa `N20` (datum, vreme i sedam cifara), Peek direktno pita Meiteshun i bira ga kada je Meiteshun prepozna. Peek ne može po obliku da prepozna nijednu drugu referencu prodavca: svejedno je nalepite jer Peek prati više od 5.500 prevoznika, zatim pritisnite „Change” i izaberite Meiteshun Logistics (pronalazi ga i unos 美特顺 ili MTSCN), ili upotrebite „Change carrier” na paketu koji ste već dodali. Peek tada prikazuje i AMTS broj porudžbine. Međutim, Peek uklanja crtice, bilo upisane ili u linku, pa referencu sa crticama potražite na sopstvenom praćenju Meiteshun.

Peek čita Meiteshunovo sopstveno praćenje i prikazuje status, svaki sken sa njegovim mestom i odredišnu zemlju. Skenovi se prikazuju onako kako ih Meiteshun piše: `Customs clearanceisin progress` računa se kao carina, a `package is on the way` kao u tranzitu, ne kao na isporuci. Peek zadržava vaš grad iz koraka u vašoj zemlji i izostavlja poštanski broj. Vremena skenova čitaju se po pekinškom vremenu i prikazuju u vremenskoj zoni vašeg uređaja. Peek izostavlja imena, adresu, težinu, naknade, potpis i dokaz o dostavi koje zapis Meiteshun može da sadrži, i ne prikazuje očekivani datum dostave jer ga Meiteshun ne navodi.

Peek zadržava svaki korak upisan više od dvanaest sati pre vremena koje nosi, kao i svaki korak datiran posle trenutka provere po pekinškom vremenu. Vodi se koracima koje prihvati, a ne zbirnim statusom zapisa. Kada je ceo scenario porudžbine upisan pri njenom kreiranju, Peek prihvata samo korake datirane pre tog trenutka ili do šest sati posle njega, pa se tada upisani `Delivered` zadržava. Kada Peek mora da čita stranicu `trackIndex.htm` jer upit praćenja ne navodi nijedan korak za broj, tamo zadržava svaki `Delivered`: ta stranica ne pokazuje kada je korak upisan. Porudžbina čiji su svi koraci zadržani još nema istoriju praćenja u Peeku i prikazuje „Waiting for Meiteshun Logistics”, bez zahteva za proveru broja: Peek unapred upisane korake računa kao znak da Meiteshun ima porudžbinu, baš kao i pošiljku koju Meiteshun navodi bez skena, i nastavlja da pita Meiteshunovo praćenje. Bilo da Peek zadrži deo koraka ili sve, sklanja u stranu i kopije tih koraka koje prave servisi za praćenje.

Peek prati paket na Meiteshunovom praćenju. Zapisi Meiteshun nikad ne imenuju prevoznika koji dostavlja u inostranstvu, pa Peek ne preuzima nikakvu primopredaju: broj dostavnog prevoznika od prodavca dodajte kao poseban paket.

Dok imate otvoren paket, ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta i do svake 2 minute na dan kada paket krene na isporuku (od 6:00 po lokalnom vremenu ili, ako prevoznik navede vremenski prozor, pola sata pre njegovog otvaranja), dok god odgovara Meiteshunovo sopstveno praćenje — iako nijedan poznati korak Meiteshun ne daje taj status. Inače proverava svakog sata. Putem servisa za praćenje proverava svakog sata, svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan dostave pod istim uslovom. Posle dva dana bez novosti (ili 12 sati dok paket još prikazuje „Label created” ili „Received by carrier”) proverava svakog sata, do čega porudžbina čiji je ceo scenario upisan pri kreiranju brzo dolazi, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Može da vas obaveštava o svakom skenu, samo važnim koracima ili „Delivery only”, a ne može umesto vas da kontaktira Meiteshun ni prodavca.

## Pitanja o praćenju Meiteshun

### Šta je Meiteshun Logistics (MTSCN / 美特顺)?

To je 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), špediter iz Šendžena u Kini. Njegovi brojevi tovarnih listova sastoje se od `AMTS`, devet cifara i `FS`, a zapisi prikazuju naziv usluge MTS全球小包.

### Da li broj za praćenje AMTS…FS pripada China Postu?

Ne. `AMTS`, devet cifara i `FS` je format Meiteshun (osam cifara znači da nedostaje cifra). Međunarodni brojevi China Posta sastoje se od dva slova, devet cifara i `CN`.

### Zašto Meiteshun piše „Delivered” kada moj paket nije stigao?

Meiteshunovo praćenje Hualei upisuje celu planiranu vremensku liniju — uključujući dostavu — pri kreiranju porudžbine. Peek zadržava te predviđene korake da ne bi slali lažna obaveštenja; javite prodavcu da paket nije stigao i zatražite broj lokalnog prevoznika.

### Ko dostavlja pakete Meiteshun (MTSCN) u mojoj zemlji?

Koraci Meiteshun nikad ne navode lokalnu dostavnu firmu. Proverite na Meiteshunovoj stranici za praćenje pod 渠道转单号 (broj prenosa) ili 跟踪号码 da li postoji drugi broj za praćenje, ili pitajte prodavca koja firma dostavlja lokalno i dodajte taj broj u Peek.

### Kako da kontaktiram Meiteshun Logistics zbog nestalog paketa?

Krenite od prodavca (ili platforme), jer je prodavac ugovorio pošiljku. Ako niko ne odgovori, 17TRACK navodi szmeiteshun@163.com i veb-sajt mtswl.com.cn (kancelarija Šendžen Longgang, bez broja telefona); navedite svoj `AMTS` broj i naziv prodavca.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – imejl-adresa, veb-sajt i kancelarija u Šendženu navedeni za Meiteshun, bez telefona
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada EU za obradu od €2 od 1. novembra 2026.
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po vrsti proizvoda prodatog na daljinu bez obzira na vrednost, računato po stavci deklaracije (jedna po vrsti proizvoda) kao i carina od €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – naziv firme, platforma Hualei, oblik broja AMTS, alat za praćenje i njegovi linkovi, pretraga po referenci, scenario i njegove formulacije, mesta i pekinško vreme, unapred upisani koraci, odgovor za nepoznati broj, kineski red platforme, naziv usluge, bez dostavne firme u koracima, kolone broja prenosa i broja za praćenje na stranici praćenja, šta Peek prikazuje, zadržava i izostavlja
:::
