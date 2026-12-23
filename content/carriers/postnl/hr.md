---
title: PostNL praćenje: brojevi, statusi i dostava u inozemstvu
description: PostNL praćenje izvan Nizozemske: što znače NL i 3S brojevi, što kažu statusi na postnl.post, tko dostavlja u vašoj zemlji i kome se obratiti.
slug: postnl-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-24
---

PostNL je nizozemska pošta. Šalje pakete i pisma nizozemskih trgovina u inozemstvo, a putem Spring GDS-a, svog međunarodnog ogranka, prevozi pakete za internetske prodavače diljem svijeta. Oboje se prati na međunarodnoj stranici PostNL-a, [postnl.post](https://postnl.post/), ili u polju iznad. U vašoj zemlji paket dostavlja lokalni prijevoznik, često nacionalna pošta. Broj se nalazi u e-poruci trgovine o otpremi ili na stranici vaše narudžbe.

## PostNL broj za praćenje: kako izgleda

PostNL koristi dvije vrste barkodova, prema svojoj dokumentaciji za programere. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `CW000000005NL` | Dva slova, 9 znamenki, zatim NL: međunarodni broj poštanske pošiljke PostNL-a. Početak slovom C označava paket u zemlju izvan EU-a, kao što su Ujedinjeno Kraljevstvo, SAD, Kanada ili Australija. |
| `LA000000005NL` | L: mali paket ili pismo s praćenjem. `LW` je ista usluga. |
| `RI000000005NL` | R: preporučeno pismo. `RF` je ista usluga. |
| `UL000000005NL` | U: paket bez praćenja. Ne računajte na skeniranja u svojoj zemlji. |
| `3SABCD000000000` | 3S, slovna šifra korisnika, zatim znamenke, ukupno 15 znakova: PostNL barkod za paket. |
| `3SABCD0000000` | Isti barkod u obliku od 13 znakova. PostNL ga koristi za Parcel EU, svoju uslugu slanja paketa iz Nizozemske u druge zemlje EU-a kao što je Irska. |

Posljednja od devet znamenki u NL broju jest kontrolna znamenka, pa jedna pogrešna znamenka obično čini broj nevažećim.

postnl.post prima do 150 brojeva odjednom. Odgovara na NL brojeve i 3S barkodove od 15 znakova, ali odbija one od 13 znakova porukom „The shipment barcode was incorrect.“. Za njih, primjerice Parcel EU barkod za Irsku, zatražite od trgovine broj partnera. Kad trgovina naruči Parcel EU naljepnicu, PostNL joj daje barkod partnera u inozemstvu koji će dostaviti paket, i taj barkod može se pratiti kod partnera. Još se može promijeniti dok je paket u Nizozemskoj.

## Objašnjenje PostNL statusa praćenja

postnl.post prikazuje traku napretka, `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, sa skeniranjima ispod nje na engleskom jeziku. Većina skeniranja navodi zemlju u kojoj su se dogodila. Retci koje ćete susresti, otprilike tim redoslijedom:

| postnl.post kaže | Što to znači za vas |
| --- | --- |
| `Pre-advised`, `Preparing` | Pošiljatelj je naručio pošiljku i poslao podatke PostNL-u. PostNL možda još nema paket. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL je zaprimio pošiljateljevu skupnu pošiljku; pojedinačno skeniranje vašeg paketa možda tek slijedi. |
| `The item is received by PostNL` | PostNL je skenirao vaš paket. To se može pojaviti danima nakon retka o prijamnom centru. |
| `Departed`, `Transit` | Na putu između zemalja, često zračnim putem. |
| `Arrived` | Stigao je u jednu od zemalja na ruti, obično vašu. |
| `Customs` | Na carini u odredišnoj zemlji. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Razvrstava se u zemlji prikazanoj uz skeniranje. |
| `The item is at the local delivery office` | U lokalnom dostavnom uredu koji će ga dostaviti. |
| `The item is out for delivery` | Na putu je prema vama. |
| `Driver is en route to the pickup location` | Na putu je prema mjestu preuzimanja, ne prema vašim vratima. |
| `Pick-up point` | Čeka vas na mjestu preuzimanja. |
| `Unsuccesfull`, `Undelivered` | Pokušaj dostave nije uspio. Pravopis je samog PostNL-a. |
| `Undeliverable item, has been returned to shipper` | Vraća se pošiljatelju. |
| `The item has been returned and arrived at PostNL` | Povrat je stigao u PostNL. |
| `Delivered` | Dostavljeno. |

`The shipment barcode was not found.` znači da postnl.post još nema ništa pod tim brojem ili je neki znak pogrešan. „Destination: unknown“ na stranici s rezultatima znači da nijedno skeniranje još nije navelo odredište. Ako Peeku date poštanski broj dostave za 3S barkod ili S10 broj, kao što je NL broj, on čita i vlastiti PostNL-ov sustav praćenja čiji se retci razlikuju: za paket koji PostNL dostavlja u inozemstvu, `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (u dostavi) i `We missed you; we’ll try again` (propuštena dostava).

## Tko dostavlja PostNL pakete u vašoj zemlji

PostNL ili Spring GDS prevozi paket do vaše zemlje. Spring GDS navodi da „upravlja međunarodnim dijelom puta, dok lokalni partner upravlja završnom dostavom“ te da se, čim paket uđe u vašu zemlju, „često predaje vašoj lokalnoj poštanskoj službi (npr. USPS, Royal Mail, Correos)“.

- **Sjedinjene Američke Države**: [USPS](carrier:usps). Potražnica za pošiljku iz inozemstva ide preko pošiljatelja, koji je pokreće kod svoje pošte. Za poslovne pakete u kontinentalni dio SAD-a i Portoriko trgovina potpisuje dodatak ugovoru kojim PostNL-u dopušta da obavi carinjenje i unaprijed plati uvozne carine u njezino ime.
- **Ujedinjeno Kraljevstvo**: [Royal Mail](carrier:royal-mail), jedna od lokalnih pošta koje navodi Spring GDS.
- **Irska**: [An Post](carrier:an-post) za poštanske pošiljke. Parcel EU barkod umjesto toga ide PostNL-ovu partneru u Irskoj, kojeg PostNL ne imenuje.
- **Kanada**: [Canada Post](carrier:canada-post). Ako njegov alat Track ne pokazuje ništa, Canada Post traži da pošiljatelj pokrene istragu kod pošte u svojoj zemlji.
- **Australija**: [Australia Post](carrier:australia-post).

NL broj slijedi UPU-ov standard S10, sustav označavanja koji pošte dijele za pošiljke koje razmjenjuju, pa ga možete isprobati na stranici svoje pošte čim paket stigne. Nepraćeni paket `UL` tamo možda neće prikazati ništa.

Pokušaji dostave, obavijesti i rok čuvanja ovise o pravilima vašeg lokalnog prijevoznika; pogledajte [propuštena dostava](guide:missed-delivery) i [nepreuzeti paketi](guide:uncollected-parcel). Carine i naknade objašnjene su u [paketi zadržani na carini](guide:customs).

## PostNL paket bez ažuriranja, izgubljen ili vraćen

**Još nema skeniranja.** `Pre-advised` ili `Preparing` znači da je prodavač naručio pošiljku, ali je možda još nije predao. Spring GDS savjetuje da pričekate 24 do 48 sati nakon što dobijete broj za prvo skeniranje.

**Zapeo u provozu.** Nakon `Departed` ili `Transit`, paket koji putuje zrakom ili morem ne dobiva skeniranja dok ne stigne, a carina često zadržava pakete nekoliko dana. Zatim isprobajte isti broj kod svoje nacionalne pošte. Nakon četiri dana bez novog skeniranja na „Label created“, „Received by carrier“ ili „In transit“, Peek u vašem popisu prikazuje dan posljednjeg skeniranja („No tracking update since Mon 12 Oct“), a na stranici paketa: „Parcels often go quiet on long flights, at customs or over a weekend.“, uz poveznicu „Get help from PostNL“ prema PostNL-ovoj korisničkoj službi. Nakon tri tjedna bez skeniranja na stranici umjesto toga stoji: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Više u [zašto praćenje prestaje ažurirati](guide:tracking-not-updating). Paket koji ima samo `Pre-advised` ili `Preparing` ne dobiva nijednu od tih dviju napomena: od sljedećeg dana Peek piše „The sender hasn’t handed it to PostNL yet.“

**Dostavljeno, ali ga nema.** Spring GDS predlaže da provjerite kod susjeda, na sigurnim mjestima poput trijema ili garaže te na eventualnoj recepciji. Također navodi da prijevoznici ponekad označe pošiljku dostavljenom do 24 sata prije nego što stvarno stigne. Nakon toga kontaktirajte prodavača. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** Odmah obavijestite prodavača i fotografirajte oštećenu ambalažu: prodavaču trebaju fotografije kako bi podnio reklamaciju kod Spring GDS-a. Pogledajte [izgubljeni paket](guide:lost-parcel).

**Vraćeno.** Zamolite prodavača da ponovno pošalje narudžbu ili vrati novac. Spring GDS kao česte razloge navodi „Incorrect Address“ i „Unclaimed“ nakon isteka roka čuvanja te ističe da se povrat ne može zaustaviti kad jednom započne. Pogledajte [vraćeno pošiljatelju](guide:returned-to-sender).

## PostNL kontakt i korisnička služba

Pročitano 22. listopada 2026.:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.“ Za dostave unutar Nizozemske upućuje na PostNL-ovu korisničku službu.
- **Spring GDS**: ne može raspravljati o pošiljkama s potrošačima zbog zaštite podataka i svojih ugovora s prodavačima. Prodavač ima račun i otvara istrage kod Spring GDS-a.
- **Vaš lokalni prijevoznik**: za propuštenu dostavu ili novi datum dostave kontaktirajte ga izravno; Spring GDS ne može dogovarati lokalne ponovne dostave.

Za sve ostalo trgovina ili platforma na kojoj ste kupili najbrži je put.

## Pratite PostNL paket pomoću Peeka

[Peek](/) odmah prepoznaje NL brojeve s valjanom kontrolnom znamenkom i 3S barkodove sa šifrom korisnika od četiri slova. Barkod 3S s tri slova ide prema [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), iako i vlastite smjernice PostNL-a prikazuju troslovne šifre. Kod kraće šifre korisnika Peek ne može prepoznati prijevoznika po obliku (s dva slova pita i DHL eCommerce Netherlands): ipak ga zalijepite, Peek prati više od 5.500 prijevoznika. Dok provjerava, prikazuje „Checking tracking services…“; ako se pojavi pogrešan prijevoznik, odaberite PostNL pomoću „Change“. Poveznice s postnl.post (`/track?barcodes=`) i mailingtechnology.com, sustava za praćenje Spring GDS-a (`/tracking?tn=`), čitaju se kao PostNL. Za 3S barkod ili S10 broj obrazac nudi i neobavezno polje „Delivery postcode“: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.“ S njim, i državom za poštanski broj izvan Nizozemske, Peek najprije pita PostNL-ov vlastiti sustav praćenja; bez njega pita druge izvore.

Peek čita postnl.post te PostNL-ov vlastiti sustav praćenja kad ste unijeli poštanski broj. Prikazuje status, povijest sa zemljom svakog skeniranja, vrijeme dostave i odredišnu zemlju. Vremena skeniranja prikazuju se u vremenskoj zoni vašeg uređaja (na peektracker.com te u aplikacijama za iPhone i Android povijest završava natpisom „Times are in your time zone:“ i njezinim imenom); u zemljama s više vremenskih zona, kao što su SAD, Kanada i Australija, Peek mora pretpostaviti jednu, pa skeniranje može odstupati za nekoliko sati. PostNL ne daje pošiljatelja. Očekivani datum ili termin dostave daje samo PostNL-ov vlastiti sustav praćenja, kad ste unijeli poštanski broj. Za NL broj, čim PostNL navede odredište, Peek pod istim brojem provjerava nacionalnu poštu te zemlje, poput Royal Maila ili USPS-a, i prebacuje se na nju čim pokaže noviji napredak. postnl.post označava 3S barkodove od 13 znakova kao pogrešne, pa za njih bez poštanskog broja Peek traži paket putem [univerzalnih servisa za praćenje](guide:universal-tracker).

Dok imate paket otvoren ili na dan njegove dostave s uključenim obavijestima, Peek provjerava PostNL do svakih 30 minuta, i dok je u dostavi; inače, kao i nakon dva dana bez novosti (12 sati dok paket još prikazuje „Label created“ ili „Received by carrier“), provjerava svaki sat, a svakih 6 sati nakon sedam dana bez novosti na „Label created“. Ručno osvježavanje čeka istih 30 minuta. Kad dostavu preuzme drugi prijevoznik, Peek prati tempo prijevoznika koji dostavlja paket. Kada su obavijesti za paket isključene i nitko u posljednjih sat vremena nije otvorio Peek ni poveznicu paketa, Peek ga provjerava svakih 6 sati, čak i kada je paket na dostavi. Peek vas može obavještavati pri svakom skeniranju, pri važnim koracima ili samo na dan dostave. Ne može kontaktirati PostNL ili trgovinu umjesto vas.

## Pitanja o PostNL praćenju

### Gdje je moj PostNL paket?

Posljednje skeniranje pokazuje fazu i zemlju u kojoj se nalazi. Čim skeniranje prikaže vašu zemlju, isprobajte isti broj na stranici svoje nacionalne pošte: ona obično ima detaljnija lokalna skeniranja.

### Što znači „The shipment barcode was incorrect“?

postnl.post ne prihvaća taj barkod. Obično je to 3S barkod od 13 znakova, PostNL-ov format Parcel EU. Zatražite od trgovine broj dostavnog partnera i pratite ga kod partnera.

### Tko dostavlja PostNL pakete u SAD-u ili Ujedinjenom Kraljevstvu?

Obično nacionalna pošta. Spring GDS, međunarodni ogranak PostNL-a, navodi da se paket koji ulazi u vašu zemlju često predaje lokalnoj poštanskoj službi, kao što su USPS ili Royal Mail. Čim skeniranje prikaže vašu zemlju, isprobajte isti NL broj na stranici te pošte.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 brojeva, traka napretka, tekstovi skeniranja, odgovori „not found“ i „incorrect“, odredište, kontaktirajte svoju web-trgovinu
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 3S barkodovi od 13 ili 15 znakova, slovna šifra korisnika, S10 raspon NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 3S od 13 znakova i odredišta, barkod partnera, Parcel Non-EU C i CW, LA/LW, RI/RF, UL, dodatak za SAD za carinjenje i unaprijed plaćene carine
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – dio grupe PostNL, prekogranična e-trgovina
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – lokalna poštanska služba, lokalni partner, format broja, prvo skeniranje, zastoji u provozu i na carini, dostavljeno, ali nije primljeno, reklamacije, povrati, ponovne dostave, bez kontakta s potrošačima
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – pitanja o praćenju idu web-trgovini
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – pošiljatelj pokreće istragu kod svoje pošte
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – pošiljatelj izvan SAD-a ide preko svoje pošte
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – zajedničko označavanje između pošta, kontrolna znamenka
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – što Peek čita i prikazuje
:::
