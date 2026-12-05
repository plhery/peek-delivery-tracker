---
title: Meiteshun praćenje: AMTS brojevi, skenovi i kontakt
description: Pratite paket Meiteshun Logisticsa (MTSCN / 美特顺) iz Shenzhena: AMTS…FS brojevi, unaprijed upisani koraci, lokalna dostava i kome se javiti.
slug: meiteshun-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

Meiteshun Logistics (MTSCN, 深圳市美特顺物流有限公司) je prekogranični špediter iz Shenzhena u Kini čiji tovarni listovi imaju oblik `AMTS`, devet znamenki i `FS`. Zalijepite svoj `AMTS…FS` broj u polje iznad kako biste pratili narudžbu i filtrirali unaprijed upisane korake: Meiteshunov alat za praćenje upisuje cijelu vremensku liniju paketa — uključujući `Delivered` — pri samom stvaranju narudžbe, pa redak `Delivered` na njegovoj stranici sam po sebi ne dokazuje da je vaš paket stigao.

## Meiteshun broj za praćenje: kako izgleda

Tovarni listovi Meiteshun sastoje se od AMTS, devet znamenki i FS. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `AMTS000000017FS` | AMTS, devet znamenki i FS: tovarni list Meiteshun. |
| `AMTS00000001FS` | Samo osam znamenki: nije format Meiteshun. Provjerite nedostaje li znamenka. |
| `RR482910576CN` | Dva slova, devet znamenki i CN: broj [China Posta](carrier:china-post), a ne Meiteshun. |

Mala slova i razmaci nisu važni kada ga zalijepite u Peek.

**Gdje ga pronaći.** Prodavatelj ugovara paket kod Meiteshun i prosljeđuje vam broj. Ako ga ne možete pronaći, pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number).

**Referenca trgovine.** Meiteshunov alat za praćenje pronalazi narudžbu i prema vlastitoj referenci prodavatelja, upisanoj točno kako je dana uključujući crtice, te zatim prikazuje AMTS broj.

**Poveznica s brojevima umjesto naziva.** Meiteshunovo praćenje radi na čistoj brojčanoj adresi poslužitelja preko običnog HTTP-a, a ne na web-domeni. Poveznica na njega ima tu brojčanu adresu umjesto naziva stranice te sadrži `trackIndex.htm`, `documentCode=` i vaš broj ili referencu: možete je zalijepiti u Peek takvu kakva jest.

## Objašnjenje statusa praćenja Meiteshun

Svaka narudžba Meiteshun slijedi isti scenarij, a većina njezinih koraka upisana je unaprijed (vidi dolje). Formulacije redoslijedom kojim scenarij teče, uz ono što Peek prikazuje dok je svaka od njih najnovija:

| Meiteshun kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `The package has been collected and is ready to be sent to the distribution center` | Prvi korak: Meiteshunovo preuzimanje u Shenzhenu. | „Received by carrier“ |
| `item inbound in sorting center` | U sortirnom centru, s mjestom `ShenZhen`. | „In transit“ |
| `item outbound in sorting center` | Napušta taj sortirni centar. | „In transit“ |
| `Arriving at the terminal` | Na terminalu zračne luke, s mjestom `Hong Kong`. | „In transit“ |
| `Leaving the terminal, the airline will take off` | Let polijeće iz Hong Konga. | „In transit“ |
| `Arriving at the destination country` | Sletjelo u vašu zemlju, prikazanu dvoslovnom oznakom (`US` za Sjedinjene Države). | „In transit“ |
| `Customs clearanceisin progress` | Uvozno carinjenje u vašoj zemlji. Razmaci koji nedostaju su Meiteshunovi. | „At customs“ |
| `Customs clearance completed` | Prošlo carinu i ponovno na putu. | „In transit“ |
| `Arriving at the mail processing center` | U centru za obradu u vašoj zemlji. | „In transit“ |
| `Arrive at the sorting and distribution center` | U sortirnom centru blizu vas, s vašim gradom ili regijom. | „In transit“ |
| `package is on the way` | Korak prije dostave. Ne znači da je paket na dostavi. | „In transit“ |
| `Delivered` | Posljednji korak scenarija (vidi dolje). | „Delivered“, osim ako Peek zadrži korak (vidi dolje) |

Za narudžbu bez koraka platforma ispisuje samo `货物电子信息已经收到`: „elektronički podaci o robi su primljeni“. Prodavatelj je stvorio narudžbu, ali nitko nije skenirao paket; Peek prikazuje taj redak na kineskom pod „Label created“.

Mjesto koraka dolazi prije zareza na njegovu početku, a koraci u vašoj zemlji dodaju vaš grad ili regiju i poštanski broj nakon teksta. Svako vrijeme je po pekinškom satu, čak i za korake u vašoj zemlji: korak u 21:00 na Meiteshunovu praćenju je poslijepodne u Londonu i jutro u New Yorku.

**Koraci upisani unaprijed.** Meiteshun vodi svoje praćenje na vlastitoj stranici platforme Hualei (华磊), špediterske platforme koju koriste i drugi kineski špediteri poput [Pengyou](carrier:pengyou). Kod Meiteshun svi koraci narudžbe upisuju se pri njezinu stvaranju, svaki s planiranim vremenom, od preuzimanja do `Delivered`. To je prognoza, a ne skenovi vašeg paketa: pokazuju gdje je paket planiran biti na određeni datum. Servisi za praćenje koji kopiraju zapis Meiteshun prikazuju iste korake.

## Tko dostavlja pakete Meiteshun

Koraci Meiteshun u vašoj zemlji ne navode tvrtku koja ondje dostavlja. Naziv usluge u njegovim zapisima je MTS全球小包, MTS global small parcel. Na Meiteshunovoj stranici za praćenje broj pod 渠道转单号 (broj prijenosa) ili pod 跟踪号码 (broj za praćenje), kada nije vaš AMTS broj, može pripadati tvrtki koja dostavlja: dodajte ga u Peek kao zaseban paket.

Peek nije pronašao rokove dostave od Meiteshun niti pravila za pokušaje dostave, preuzimna mjesta ili koliko dugo se paket čuva. Pitajte prodavatelja koja tvrtka dostavlja vašu narudžbu i zatražite njezin broj: vrijede praćenje i pravila te tvrtke. Ako se od vas traže uvozne naknade, koje u EU sada uključuju naknadu za obradu od €2 po vrsti proizvoda bez obzira na vrijednost paketa (na snazi od 1. studenoga 2026.), pogledajte [paketi zadržani na carini](guide:customs).

## Paket Meiteshun ne stiže ili praćenje stoji

**„Delivered“, ali ništa nije stiglo.** Taj korak može biti prognoza iz scenarija, a ne sken. Javite prodavatelju da paket nije stigao i zatražite broj tvrtke koja dostavlja. Više u [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Svaki korak na vrijeme, ali paketa nema.** Koraci su upisani kad je narudžba stvorena, pa pokazuju plan, a ne gdje se paket nalazi. Ravnajte se prema procjeni dostave koju je dala trgovina i pitajte prodavatelja čim ona prođe.

**Zapeo u Shenzhenu u Peeku.** Ako Peek prikazuje samo prve korake u Shenzhenu dok poveznica za praćenje od prodavatelja prikazuje više njih, koraci koji nedostaju u Peekovim skenovima upisani su unaprijed ili nose datum nakon Peekove provjere (vidi dolje). Unaprijed upisan korak nikad se ne računa kao sken: ne mijenja status niti očekivani datum i ne šalje obavijest. Dok paket nije dostavljen ili vraćen, Peek otvara povijest praćenja porukom „Meiteshun Logistics’s site lists the whole route in advance, delivery included. Those steps aren’t real scans.“ i zadržane korake prikazuje sivo pod „Show them“, svaki s „Predicted for“ i njegovim danom dok taj dan još nije došao, a s „Written in advance for“ kad prođe. Ako je jedan od njih dostava kojoj je došlo vrijeme, a nijedan sken ne kaže da je paket dostavljen ili vraćen, Peek ispod statusa dodaje: „Meiteshun Logistics’s site shows a delivery it wrote in advance, not a real scan. If nothing came, ask the seller.“ Potražite na Meiteshunovoj stranici za praćenje tvrtku koja dostavlja u vašoj zemlji i njezin broj za praćenje; ako ih nema, pitajte prodavatelja. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje paketa iz Kine](guide:tracking-from-china).

**Ništa nije pronađeno.** Za broj koji ne poznaje, Meiteshunovo praćenje prikazuje taj broj kao referencu, dok su sva ostala polja prazna. Peek takav odgovor tumači kao nepronađeno: prikazuje „Waiting for Meiteshun Logistics“, a dva dana kasnije „Check the tracking number“. Provjerite broj kod prodavatelja.

**Izgubljen, oštećen ili vraćen paket.** Prodavatelj je ugovorio paket kod Meiteshun, pa zatražite povrat novca ili novi paket od prodavatelja ili tržnice. Pogledajte [izgubljeni paketi](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt broj i korisnička podrška Meiteshun

Za sve u vezi s vašom narudžbom najprije pitajte prodavatelja jer je on ugovorio paket kod Meiteshun. Ako prodavatelj ne odgovara, obratite se tržnici. Ako ni jedno ne pomogne, stranica 17TRACK o Meiteshun navodi adresu e-pošte szmeiteshun@163.com, web-stranicu mtswl.com.cn i ured u okrugu Longgang u Shenzhenu, ali bez telefonskog broja (prema podacima pročitanima 10. studenoga 2026.): pišite uz svoj AMTS broj i naziv prodavatelja.

## Praćenje paketa Meiteshun pomoću Peeka

[Peek](/) prepoznaje broj Meiteshun po obliku: AMTS, devet znamenki i FS, koji ne koristi nijedan drugi prijevoznik u njegovu katalogu. Može se zalijepiti i poveznica na Meiteshunovo praćenje s `documentCode=` i brojem ili referencom prodavatelja. Za referencu od 22 znaka koja počinje s `N20` (datum, vrijeme i sedam znamenki), Peek izravno pita Meiteshun i odabire ga kada ga Meiteshun prepozna. Peek ne može po obliku prepoznati nijednu drugu referencu prodavatelja: svejedno je zalijepite jer Peek prati više od 5.500 prijevoznika, zatim pritisnite „Change“ i odaberite Meiteshun Logistics (pronalazi ga i upis 美特顺 ili MTSCN), ili upotrijebite „Change carrier“ na paketu koji ste već dodali. Peek tada prikazuje i AMTS broj narudžbe. Međutim, Peek uklanja crtice, bilo upisane ili u poveznici, pa referencu s crticama potražite na vlastitom praćenju Meiteshun.

Peek čita Meiteshunovo vlastito praćenje i prikazuje status, svaki sken s njegovim mjestom i odredišnu zemlju. Skenovi se prikazuju onako kako ih Meiteshun piše: `Customs clearanceisin progress` računa se kao carina, a `package is on the way` kao u tranzitu, ne kao na dostavi. Peek zadržava vaš grad iz koraka u vašoj zemlji i izostavlja poštanski broj. Vremena skenova čitaju se po pekinškom vremenu i prikazuju u vremenskoj zoni vašeg uređaja. Peek izostavlja imena, adresu, težinu, naknade, potpis i dokaz o dostavi koje zapis Meiteshun može sadržavati, i ne prikazuje očekivani datum dostave jer ga Meiteshun ne navodi.

Peek zadržava svaki korak upisan više od dvanaest sati prije vremena koje nosi te svaki korak datiran nakon trenutka provjere po pekinškom vremenu. Vodi se koracima koje prihvati, a ne zbirnim statusom zapisa. Kada je cijeli scenarij narudžbe upisan pri njezinu stvaranju, Peek prihvaća samo korake datirane prije tog trenutka ili do šest sati nakon njega, pa se tada upisani `Delivered` zadržava. Kada Peek mora čitati stranicu `trackIndex.htm` jer upit praćenja ne navodi nijedan korak za broj, ondje zadržava svaki `Delivered`: ta stranica ne pokazuje kada je korak upisan. Narudžba čiji su svi koraci zadržani još nema povijest praćenja u Peeku i prikazuje „Waiting for Meiteshun Logistics“, bez zahtjeva za provjeru broja: Peek unaprijed upisane korake računa kao znak da Meiteshun ima narudžbu, baš kao i pošiljku koju Meiteshun navodi bez skena, te nastavlja ispitivati Meiteshunovo praćenje. Bilo da Peek zadrži dio koraka ili sve, stavlja na stranu i kopije tih koraka koje izrađuju servisi za praćenje.

Peek prati paket na Meiteshunovu praćenju. Zapisi Meiteshun nikad ne imenuju prijevoznika koji dostavlja u inozemstvu, pa Peek ne preuzima nikakvu primopredaju: broj dostavnog prijevoznika od prodavatelja dodajte kao zaseban paket.

Dok imate otvoren paket, ili na dan dostave s uključenim obavijestima, Peek provjerava do svakih 10 minuta i do svake 2 minute na dan kada paket krene na dostavu (od 6:00 po lokalnom vremenu ili, ako prijevoznik navede vremenski prozor, pola sata prije njegova otvaranja), dok god odgovara Meiteshunovo vlastito praćenje — iako nijedan poznati korak Meiteshun ne daje taj status. Inače provjerava svaki sat. Putem servisa za praćenje provjerava svaki sat, svaka 3 sata nakon mirnog dana i do svakih 15 minuta na dan dostave pod istim uvjetom. Nakon dva dana bez novosti (ili 12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“) provjerava svaki sat, do čega narudžba čiji je cijeli scenarij upisan pri stvaranju brzo dolazi, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Može vas obavještavati o svakom skenu, samo važnim koracima ili „Delivery only“, a ne može umjesto vas kontaktirati Meiteshun ni prodavatelja.

## Pitanja o praćenju Meiteshun

### Što je Meiteshun Logistics (MTSCN / 美特顺)?

To je 深圳市美特顺物流有限公司 (Shenzhen Meiteshun Logistics), špediter u Shenzhenu u Kini. Njegovi brojevi tovarnih listova sastoje se od `AMTS`, devet znamenki i `FS`, a zapisi prikazuju naziv usluge MTS全球小包.

### Dolazi li broj za praćenje AMTS…FS od China Posta?

Ne. `AMTS`, devet znamenki i `FS` format je Meiteshun (osam znamenki znači da nedostaje znamenka). Međunarodni brojevi China Posta sastoje se od dva slova, devet znamenki i `CN`.

### Zašto Meiteshun piše „Delivered“ kada moj paket nije stigao?

Meiteshunovo praćenje Hualei upisuje cijelu planiranu vremensku liniju — uključujući dostavu — pri stvaranju narudžbe. Peek zadržava te predviđene korake kako ne bi slali lažna upozorenja; javite prodavatelju da paket nije stigao i zatražite broj lokalnog prijevoznika.

### Tko dostavlja pakete Meiteshun (MTSCN) u mojoj zemlji?

Koraci Meiteshun nikad ne navode lokalnu dostavnu tvrtku. Provjerite na Meiteshunovoj stranici za praćenje pod 渠道转单号 (broj prijenosa) ili 跟踪号码 postoji li drugi broj za praćenje, ili pitajte prodavatelja koja tvrtka dostavlja lokalno i dodajte taj broj u Peek.

### Kako kontaktirati Meiteshun Logistics zbog nestalog paketa?

Krenite od prodavatelja (ili tržnice), jer je prodavatelj ugovorio pošiljku. Ako nitko ne odgovori, 17TRACK navodi szmeiteshun@163.com i web-stranicu mtswl.com.cn (ured Shenzhen Longgang, bez telefonskog broja); navedite svoj `AMTS` broj i naziv prodavatelja.

:::sources
- [17TRACK: MTSCN tracking](https://www.17track.net/en/carriers/mtscn) – adresa e-pošte, web-stranica i ured u Shenzhenu navedeni za Meiteshun, bez telefona
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada EU-a za obradu od €2 od 1. studenoga 2026.
- [European Commission: Guidance on the 3 EUR customs duty and Union handling fee](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 po vrsti proizvoda prodanog na daljinu bez obzira na vrijednost, računato po stavci deklaracije (jedna po vrsti proizvoda) kao i carina od €3
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – naziv tvrtke, platforma Hualei, oblik broja AMTS, alat za praćenje i njegove poveznice, pretraga po referenci, scenarij i njegove formulacije, mjesta i pekinško vrijeme, unaprijed upisani koraci, odgovor za nepoznati broj, kineski redak platforme, naziv usluge, bez dostavne tvrtke u koracima, stupci broja prijenosa i broja za praćenje na stranici praćenja, što Peek prikazuje, zadržava i izostavlja
:::
