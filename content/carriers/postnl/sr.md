---
title: PostNL praćenje: brojevi, statusi i dostava u inostranstvu
description: PostNL praćenje van Holandije: šta znače NL i 3S brojevi, šta govore statusi na postnl.post, ko isporučuje u Vašoj zemlji i kome da se obratite.
slug: postnl-pracenje-posiljke
published: 2026-12-03
updated: 2026-12-24
---

PostNL je holandska pošta. Šalje pakete i pisma holandskih prodavnica u inostranstvo, a preko Spring GDS-a, svog međunarodnog ogranka, prevozi pakete za onlajn prodavce širom sveta. Oboje možete pratiti na međunarodnom sajtu PostNL-a, [postnl.post](https://postnl.post/), ili u polju iznad. U Vašoj zemlji paket isporučuje lokalni prevoznik, često nacionalna pošta. Broj se nalazi u imejlu prodavnice o slanju ili na stranici Vaše porudžbine.

## PostNL broj za praćenje: kako izgleda

PostNL koristi dve vrste barkodova, prema svojoj dokumentaciji za programere. Sa izmišljenim ciframa:

| Broj | Šta je to |
| --- | --- |
| `CW000000005NL` | Dva slova, 9 cifara, zatim NL: međunarodni broj poštanske pošiljke PostNL-a. Početak slovom C označava paket u zemlju van EU, kao što su Ujedinjeno Kraljevstvo, SAD, Kanada ili Australija. |
| `LA000000005NL` | L: mali paket ili pismo sa praćenjem. `LW` je ista usluga. |
| `RI000000005NL` | R: preporučeno pismo. `RF` je ista usluga. |
| `UL000000005NL` | U: paket bez praćenja. Ne računajte na skeniranja u svojoj zemlji. |
| `3SABCD000000000` | 3S, slovna šifra korisnika, zatim cifre, ukupno 15 znakova: PostNL barkod za paket. |
| `3SABCD0000000` | Isti barkod u obliku od 13 znakova. PostNL ga koristi za Parcel EU, svoju uslugu slanja paketa iz Holandije u druge zemlje EU, kao što je Irska. |

Poslednja od devet cifara u NL broju je kontrolna cifra, pa jedna pogrešna cifra obično čini broj nevažećim.

postnl.post prihvata do 150 brojeva odjednom. Odgovara na NL brojeve i 3S barkodove od 15 znakova, ali odbija one od 13 znakova porukom „The shipment barcode was incorrect.”. Za njih, na primer Parcel EU barkod za Irsku, zatražite od prodavnice broj partnera. Kada prodavnica naruči Parcel EU nalepnicu, PostNL joj daje barkod partnera u inostranstvu koji će isporučiti paket, i taj barkod se može pratiti kod partnera. Još uvek može da se promeni dok je paket u Holandiji.

## Objašnjenje PostNL statusa praćenja

postnl.post prikazuje traku napretka, `Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`, sa skeniranjima ispod nje na engleskom jeziku. Većina skeniranja navodi zemlju u kojoj su se dogodila. Redovi koje ćete videti, otprilike tim redosledom:

| postnl.post kaže | Šta to znači za Vas |
| --- | --- |
| `Pre-advised`, `Preparing` | Pošiljalac je naručio pošiljku i poslao podatke PostNL-u. PostNL možda još nema paket. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | PostNL je preuzeo zbirnu pošiljku pošiljaoca; pojedinačno skeniranje Vašeg paketa možda tek sledi. |
| `The item is received by PostNL` | PostNL je skenirao Vaš paket. To može da se pojavi danima posle reda o prijemnom centru. |
| `Departed`, `Transit` | Na putu između zemalja, često vazdušnim putem. |
| `Arrived` | Stigao je u zemlju na svojoj ruti, obično Vašu. |
| `Customs` | Na carini u odredišnoj zemlji. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Sortira se u zemlji prikazanoj uz skeniranje. |
| `The item is at the local delivery office` | U lokalnoj pošti za dostavu koja će ga isporučiti. |
| `The item is out for delivery` | Na putu je ka Vama. |
| `Driver is en route to the pickup location` | Na putu je ka mestu za preuzimanje, ne do Vaših vrata. |
| `Pick-up point` | Čeka Vas na mestu za preuzimanje. |
| `Unsuccesfull`, `Undelivered` | Pokušaj dostave nije uspeo. Pravopis je samog PostNL-a. |
| `Undeliverable item, has been returned to shipper` | Vraća se pošiljaocu. |
| `The item has been returned and arrived at PostNL` | Povrat je stigao u PostNL. |
| `Delivered` | Dostavljeno. |

`The shipment barcode was not found.` znači da postnl.post još nema ništa pod tim brojem ili je neki znak pogrešan. „Destination: unknown” na stranici sa rezultatima znači da nijedno skeniranje još nije navelo odredište. Ako Peeku unesete poštanski broj dostave za 3S barkod ili S10 broj, kao što je NL broj, on čita i sopstveni sistem praćenja PostNL-a, čiji su redovi drugačiji: za paket koji PostNL dostavlja u inostranstvu, `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (na dostavi) i `We missed you; we’ll try again` (propuštena dostava).

## Ko isporučuje PostNL pakete u Vašoj zemlji

PostNL ili Spring GDS prevozi paket do Vaše zemlje. Spring GDS navodi da „upravlja međunarodnim delom puta, dok lokalni partner upravlja završnom dostavom” i da se, čim paket uđe u Vašu zemlju, „često predaje Vašoj lokalnoj poštanskoj službi (npr. USPS, Royal Mail, Correos)”.

- **Sjedinjene Američke Države**: [USPS](carrier:usps). Potražnica za pošiljku iz inostranstva ide preko pošiljaoca, koji se obraća svojoj pošti. Za poslovne pakete u kontinentalni deo SAD i Portoriko prodavnica potpisuje aneks kojim dozvoljava PostNL-u da izvrši carinjenje i unapred plati uvozne carine za nju.
- **Ujedinjeno Kraljevstvo**: [Royal Mail](carrier:royal-mail), jedna od lokalnih pošta koje pominje Spring GDS.
- **Irska**: [An Post](carrier:an-post) za poštanske pošiljke. Parcel EU barkod umesto toga ide partneru PostNL-a u Irskoj, koga PostNL ne imenuje.
- **Kanada**: [Canada Post](carrier:canada-post). Ako njegov alat Track ne prikazuje ništa, Canada Post traži da pošiljalac pokrene proveru kod pošte svoje zemlje.
- **Australija**: [Australia Post](carrier:australia-post).

NL broj prati UPU standard S10, numeraciju koju pošte dele za pošiljke koje razmenjuju, pa možete da ga isprobate na sajtu svoje pošte čim paket stigne. Nepraćeni paket `UL` tamo možda neće prikazati ništa.

Pokušaji dostave, obaveštenja i rok čuvanja zavise od pravila Vašeg lokalnog prevoznika; pogledajte [propuštena dostava](guide:missed-delivery) i [nepreuzeti paketi](guide:uncollected-parcel). Carine i takse objašnjene su u [paketi zadržani na carini](guide:customs).

## PostNL paket bez ažuriranja, izgubljen ili vraćen

**Još nema skeniranja.** `Pre-advised` ili `Preparing` znači da je prodavac naručio pošiljku, ali je možda još nije predao. Spring GDS savetuje da sačekate 24 do 48 sati nakon što dobijete broj do prvog skeniranja.

**Zaglavljen u tranzitu.** Nakon `Departed` ili `Transit`, paket koji putuje avionom ili brodom ne dobija skeniranja dok ne stigne, a carina često zadržava pakete nekoliko dana. Zatim isprobajte isti broj kod svoje nacionalne pošte. Posle četiri dana bez novog skeniranja na statusu „Label created”, „Received by carrier” ili „In transit”, Peek na Vašoj listi prikazuje dan poslednjeg skeniranja („No tracking update since Mon 12 Oct”), a na stranici paketa: „Parcels often go quiet on long flights, at customs or over a weekend.”, uz link „Get help from PostNL” ka korisničkoj podršci PostNL-a. Posle tri nedelje bez skeniranja na stranici umesto toga stoji: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.” Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating). Paket koji ima samo `Pre-advised` ili `Preparing` ne dobija nijednu od te dve napomene: od sledećeg dana Peek piše „The sender hasn’t handed it to PostNL yet.”

**Dostavljeno, ali ga nema.** Spring GDS predlaže da proverite kod komšija, na bezbednim mestima kao što su trem ili garaža, kao i na recepciji ako postoji. Takođe navodi da prevoznici ponekad označe pošiljku kao dostavljenu do 24 sata pre nego što zaista stigne. Posle toga kontaktirajte prodavca. Pogledajte [dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili oštećeno.** Odmah obavestite prodavca i fotografišite oštećenu ambalažu: prodavcu su fotografije potrebne da bi podneo reklamaciju kod Spring GDS-a. Pogledajte [izgubljeni paket](guide:lost-parcel).

**Vraćeno.** Zamolite prodavca da ponovo pošalje porudžbinu ili vrati novac. Spring GDS kao česte razloge navodi „Incorrect Address” i „Unclaimed” posle isteka roka čuvanja i kaže da povrat ne može da se poništi kada jednom započne. Pogledajte [vraćeno pošiljaocu](guide:returned-to-sender).

## PostNL kontakt i korisnička podrška

Pročitano 22. oktobra 2026.:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.” Za dostave unutar Holandije upućuje na korisničku podršku PostNL-a.
- **Spring GDS**: ne može da razgovara o pošiljkama sa potrošačima zbog zaštite podataka i svojih ugovora sa prodavcima. Prodavac ima nalog i pokreće istrage kod Spring GDS-a.
- **Vaš lokalni prevoznik**: za propuštenu dostavu ili novi datum dostave obratite mu se direktno; Spring GDS ne može da organizuje lokalne ponovne dostave.

Za sve ostalo prodavnica ili platforma na kojoj ste kupili najbrži je put.

## Pratite PostNL paket pomoću Peeka

[Peek](/) odmah prepoznaje NL brojeve sa važećom kontrolnom cifrom i 3S barkodove sa šifrom korisnika od četiri slova. Barkod 3S sa tri slova ide ka [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl), iako i sopstvene smernice PostNL-a prikazuju troslovne šifre. Kod kraće šifre korisnika Peek ne može da prepozna prevoznika po obliku (sa dva slova pita i DHL eCommerce Netherlands): svejedno ga nalepite, Peek prati više od 5.500 prevoznika. Dok proverava, prikazuje „Checking tracking services…”; ako se pojavi pogrešan prevoznik, izaberite PostNL pomoću „Change”. Linkovi sa postnl.post (`/track?barcodes=`) i mailingtechnology.com, sistema praćenja Spring GDS-a (`/tracking?tn=`), čitaju se kao PostNL. Za 3S barkod ili S10 broj obrazac nudi i opciono polje „Delivery postcode”: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.” Sa njim, i državom za poštanski broj van Holandije, Peek prvo pita sopstveni sistem praćenja PostNL-a; bez njega pita druge izvore.

Peek čita postnl.post, kao i sopstveni sistem praćenja PostNL-a kada ste uneli poštanski broj. Prikazuje status, istoriju sa zemljom svakog skeniranja, vreme dostave i odredišnu zemlju. Vremena skeniranja prikazuju se u vremenskoj zoni Vašeg uređaja (na peektracker.com i u aplikacijama za iPhone i Android istorija se završava natpisom „Times are in your time zone:” i njenim nazivom); u zemljama sa više vremenskih zona, kao što su SAD, Kanada i Australija, Peek mora da pretpostavi jednu, pa skeniranje može da odstupa za nekoliko sati. PostNL ne daje pošiljaoca. Očekivani datum ili termin dostave daje samo sopstveni sistem praćenja PostNL-a, kada ste uneli poštanski broj. Za NL broj, čim PostNL navede odredište, Peek pod istim brojem proverava nacionalnu poštu te zemlje, poput Royal Maila ili USPS-a, i prebacuje se na nju čim pokaže noviji napredak. postnl.post naziva 3S barkodove od 13 znakova pogrešnim, pa za njih bez poštanskog broja Peek traži paket preko [univerzalnih servisa za praćenje](guide:universal-tracker).

Dok imate paket otvoren ili na dan njegove dostave sa uključenim obaveštenjima, Peek proverava PostNL do svakih 30 minuta, i kada je na dostavi; inače, kao i posle dva dana bez novosti (12 sati dok paket još prikazuje „Label created” ili „Received by carrier”), proverava svakog sata, a svakih 6 sati posle sedam dana bez novosti na „Label created”. Ručno osvežavanje čeka istih 30 minuta. Kada su obaveštenja za paket isključena i niko u poslednjih sat vremena nije otvorio Peek ni link paketa, Peek ga proverava na svakih 6 sati, čak i kada je paket na dostavi. Kada dostavu preuzme drugi prevoznik, Peek prati ritam prevoznika koji isporučuje paket. Peek može da Vas obaveštava pri svakom skeniranju, pri važnim koracima ili samo na dan dostave. Ne može da kontaktira PostNL ili prodavnicu umesto Vas.

## Pitanja o PostNL praćenju

### Gde je moj PostNL paket?

Poslednje skeniranje pokazuje fazu i zemlju u kojoj se nalazi. Čim skeniranje prikaže Vašu zemlju, isprobajte isti broj na sajtu svoje nacionalne pošte: ona obično ima detaljnija lokalna skeniranja.

### Šta znači „The shipment barcode was incorrect”?

postnl.post ne prihvata taj barkod. Obično je to 3S barkod od 13 znakova, PostNL-ov format Parcel EU. Zatražite od prodavnice broj dostavnog partnera i pratite ga kod partnera.

### Ko isporučuje PostNL pakete u SAD ili Ujedinjenom Kraljevstvu?

Obično nacionalna pošta. Spring GDS, međunarodni ogranak PostNL-a, navodi da se paket koji ulazi u Vašu zemlju često predaje lokalnoj poštanskoj službi, kao što su USPS ili Royal Mail. Čim skeniranje prikaže Vašu zemlju, isprobajte isti NL broj na sajtu te pošte.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 brojeva, traka napretka, formulacije skeniranja, odgovori „not found” i „incorrect”, odredište, kontaktirajte svoju veb-prodavnicu
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 3S barkodovi od 13 ili 15 znakova, slovna šifra korisnika, S10 opseg NL
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 3S od 13 znakova i odredišta, barkod partnera, Parcel Non-EU C i CW, LA/LW, RI/RF, UL, aneks za SAD za carinjenje i unapred plaćene carine
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – deo grupe PostNL, prekogranična e-trgovina
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – lokalna poštanska služba, lokalni partner, format broja, prvo skeniranje, zastoji u tranzitu i na carini, dostavljeno, ali nije primljeno, reklamacije, povrati, ponovne dostave, bez kontakta sa potrošačima
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – pitanja o praćenju idu veb-prodavnici
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – pošiljalac pokreće proveru kod svoje pošte
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – pošiljalac van SAD ide preko svoje pošte
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – zajednička numeracija između pošta, kontrolna cifra
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – šta Peek čita i prikazuje
:::
