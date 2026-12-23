---
title: PostNL csomagkövetés: számok, állapotok és kézbesítés
description: PostNL csomagkövetés Hollandián kívül: mit jelentenek az NL és 3S számok, mit ír a postnl.post, ki kézbesít az Ön országában és kit keressen.
slug: postnl-csomagkovetes
published: 2026-12-03
updated: 2026-12-24
---

A PostNL a holland posta. Holland webáruházak csomagjait és leveleit küldi külföldre, nemzetközi ágán, a Spring GDS-en keresztül pedig a világ minden tájáról származó online eladók csomagjait szállítja. Mindkettő követhető a PostNL nemzetközi oldalán, a [postnl.post](https://postnl.post/) címen, vagy a fenti mezőben. Az Ön országában egy helyi fuvarozó, gyakran a nemzeti posta kézbesíti a csomagot. A szám a bolt szállítási e-mailjében vagy a rendelési oldalán található.

## PostNL követési szám: hogyan néz ki

Fejlesztői dokumentációja szerint a PostNL kétféle vonalkódot használ. Kitalált számjegyekkel:

| Szám | Mit jelent |
| --- | --- |
| `CW000000005NL` | Két betű, 9 számjegy, majd NL: a PostNL nemzetközi postai száma. A C kezdet EU-n kívüli országba, például az Egyesült Királyságba, az USA-ba, Kanadába vagy Ausztráliába szóló csomagot jelöl. |
| `LA000000005NL` | L: kiscsomag vagy levél nyomon követéssel. Az `LW` ugyanez a szolgáltatás. |
| `RI000000005NL` | R: ajánlott levél. Az `RF` ugyanez a szolgáltatás. |
| `UL000000005NL` | U: nem követett küldemény. Ne számítson beolvasásokra az Ön országában. |
| `3SABCD000000000` | 3S, betűkből álló ügyfélkód, majd számjegyek, összesen 15 karakter: PostNL csomagvonalkód. |
| `3SABCD0000000` | Ugyanez a vonalkód 13 karakteres alakjában. A PostNL a Parcel EU nevű, Hollandiából más EU-országokba, például Írországba irányuló csomagszolgáltatásához használja. |

Egy NL-szám kilenc számjegye közül az utolsó ellenőrző számjegy, így egyetlen hibás számjegy általában érvénytelenné teszi a számot.

A postnl.post egyszerre akár 150 számot is elfogad. Az NL-számokra és a 15 karakteres 3S vonalkódokra válaszol, a 13 karaktereseket azonban „The shipment barcode was incorrect.” üzenettel elutasítja. Azokhoz — például egy Írországba szóló Parcel EU vonalkódhoz — kérje el az üzlettől a partner számát. Amikor egy üzlet megrendel egy Parcel EU címkét, a PostNL megadja neki a csomagot külföldön kézbesítő partner vonalkódját, és az a vonalkód a partnernél követhető. Amíg a csomag Hollandiában van, ez még változhat.

## A PostNL követési állapotainak magyarázata

A postnl.post egy folyamatjelző sávot mutat (`Pre-advised`, `Preparing`, `Departed`, `Transit`, `Arrived`, `Customs`, `Processing`, `Delivered`), alatta pedig a beolvasásokat angolul. A legtöbb beolvasás megnevezi az országot, amelyben történt. A leggyakoribb sorok nagyjából sorrendben:

| Mit ír a postnl.post | Mit jelent Önnek |
| --- | --- |
| `Pre-advised`, `Preparing` | A feladó megrendelte a szállítást, és elküldte az adatokat a PostNL-nek. Lehet, hogy a csomag még nincs a PostNL-nél. |
| `Consignment received at the PostNL Acceptance Centre`, `The shipment is handed over in bulk final acceptance of the item to be confirmed` | A PostNL átvette a feladó gyűjtőszállítmányát; az Ön küldeményének saját beolvasása még hátralehet. |
| `The item is received by PostNL` | A PostNL beolvasta a küldeményét. Ez napokkal az átvételi központos sor után is érkezhet. |
| `Departed`, `Transit` | Úton országok között, gyakran légi úton. |
| `Arrived` | Megérkezett az útvonalán lévő egyik országba, rendszerint az Önébe. |
| `Customs` | A célország vámhivatalánál van. |
| `The item has arrived at the domestic sorting centre`, `The item is at the local sorting centre` | Válogatás alatt a beolvasás mellett jelzett országban. |
| `The item is at the local delivery office` | A kézbesítést végző kirendeltségen van. |
| `The item is out for delivery` | Úton van Önhöz. |
| `Driver is en route to the pickup location` | Átvételi pontra tart, nem az Ön ajtajához. |
| `Pick-up point` | Egy átvételi ponton várja Önt. |
| `Unsuccesfull`, `Undelivered` | Egy kézbesítési kísérlet sikertelen volt. Az írásmód a PostNL sajátja. |
| `Undeliverable item, has been returned to shipper` | Visszaküldik a feladónak. |
| `The item has been returned and arrived at PostNL` | A visszaküldött csomag megérkezett a PostNL-hez. |
| `Delivered` | Kézbesítve. |

A `The shipment barcode was not found.` azt jelenti, hogy a postnl.post még nem talál semmit ezzel a számmal, vagy egy karakter hibás. A találati oldalon megjelenő „Destination: unknown” azt jelenti, hogy még egyetlen beolvasás sem nevezte meg a célországot. Ha egy 3S vonalkódhoz vagy S10-számhoz, például egy NL-számhoz megadja a Peeknek a kézbesítési irányítószámot, akkor a PostNL saját követőjét is kiolvassa, amelynek sorai eltérnek: a PostNL által külföldre kézbesített csomagnál `Your parcel has crossed the border`, `Your parcel's at a sorting centre in the destination country`, `Your shipment is on its way to the recipient` (kiszállítás alatt) és `We missed you; we’ll try again` (sikertelen kézbesítés).

## Ki kézbesíti a PostNL csomagokat az Ön országában

A PostNL vagy a Spring GDS szállítja el a csomagot az Ön országáig. A Spring GDS közlése szerint „a nemzetközi szakaszt kezeli, míg a végső kézbesítést egy helyi partner végzi”, és amint a csomag belép az Ön országába, „gyakran átadják a helyi postaszolgálatnak (pl. USPS, Royal Mail, Correos)”.

- **Egyesült Államok**: [USPS](carrier:usps). A külföldről érkező küldemény iránti érdeklődés a feladón keresztül történik, aki a saját postájával egyeztet. Az USA kontinentális részére és Puerto Ricóba szóló üzleti csomagoknál az üzlet aláír egy kiegészítést, amely lehetővé teszi, hogy a PostNL elvégezze a vámkezelést és előre kifizesse helyette a behozatali vámokat.
- **Egyesült Királyság**: [Royal Mail](carrier:royal-mail), a Spring GDS által megnevezett helyi posták egyike.
- **Írország**: [An Post](carrier:an-post) postai küldemények esetén. A Parcel EU vonalkód ehelyett a PostNL írországi partneréhez megy, amelyet a PostNL nem nevez meg.
- **Kanada**: [Canada Post](carrier:canada-post). Ha a Track eszköze nem mutat semmit, a Canada Post azt kéri, hogy a feladó indíttasson vizsgálatot a saját országa postájánál.
- **Ausztrália**: [Australia Post](carrier:australia-post).

Az NL-szám megfelel az UPU S10 szabványának — annak a számozásnak, amelyet a posták a kölcsönösen továbbított küldeményekhez használnak —, így a csomag megérkezése után kipróbálhatja a saját postája oldalán. Egy nem követett `UL` küldemény ott nem biztos, hogy bármit mutat.

A kísérletek, értesítők és az őrzési idő a helyi fuvarozó szabályait követik; lásd: [sikertelen kézbesítés](guide:missed-delivery) és [át nem vett csomagok](guide:uncollected-parcel). A vámokról és díjakról a [vámnál visszatartott csomagok](guide:customs) útmutatóban olvashat.

## A PostNL csomag nem frissül, elveszett vagy visszaküldték

**Még nincsenek beolvasások.** A `Pre-advised` vagy a `Preparing` azt jelenti, hogy az eladó megrendelte a szállítást, de lehet, hogy még nem adta át a csomagot. A Spring GDS szerint a szám megkapása után 24–48 órát érdemes várni az első beolvasásig.

**Elakadt szállítás közben.** A `Departed` vagy a `Transit` után a légi vagy tengeri úton haladó csomag érkezésig nem kap beolvasást, a vám pedig gyakran több napig tartja vissza a csomagokat. Ezután próbálja meg ugyanezt a számot a nemzeti postájánál. Négy nap után új beolvasás nélkül „Label created”, „Received by carrier” vagy „In transit” állapotban a Peek megmutatja a listájában az utolsó beolvasás napját („No tracking update since Mon 12 Oct”), a csomag oldalán pedig ezt: „Parcels often go quiet on long flights, at customs or over a weekend.”, a PostNL ügyfélszolgálatára mutató „Get help from PostNL” hivatkozással. Három beolvasás nélküli hét után az oldalon ehelyett ez áll: „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.” Bővebben: [miért nem frissül a csomagkövetés](guide:tracking-not-updating). Ha egy csomagnál csak `Pre-advised` vagy `Preparing` áll, egyik megjegyzést sem kapja: a következő naptól a Peek ezt írja: „The sender hasn’t handed it to PostNL yet.”

**Kézbesítve, de nincs ott.** A Spring GDS azt javasolja, hogy nézze meg a szomszédoknál, biztonságos helyeken — például verandán vagy garázsban —, valamint bármely recepción. Azt is megjegyzi, hogy a fuvarozók időnként akár 24 órával a tényleges érkezés előtt kézbesítettnek jelölnek egy küldeményt. Ezután keresse az eladót. Lásd: [kézbesítettnek jelölve, de nem érkezett meg](guide:delivered-not-received).

**Elveszett vagy sérült.** Azonnal szóljon az eladónak, és fényképezze le a sérült csomagolást: az eladónak kellenek a képek a Spring GDS-hez benyújtandó kárigényhez. Lásd: [elveszett csomag](guide:lost-parcel).

**Visszaküldve.** Kérje az eladótól a rendelés újraküldését vagy a visszatérítést. A Spring GDS az „Incorrect Address” és az őrzési idő lejárta utáni „Unclaimed” okokat nevezi meg gyakori indokként, és közli, hogy egy megindult visszaküldés már nem fordítható vissza. Lásd: [visszaküldve a feladónak](guide:returned-to-sender).

## PostNL elérhetőség és ügyfélszolgálat

A 2026. október 22-i állapot szerint:

- **postnl.post**: „Questions about your delivery outside The Netherlands? Please contact your webshop.” Hollandián belüli kézbesítéseknél a PostNL ügyfélszolgálatához irányít.
- **Spring GDS**: adatvédelmi okok és az eladókkal kötött szerződések miatt nem tud egyeztetni a fogyasztókkal a küldeményekről. A fiók az eladóé, és ő indíthat vizsgálatot a Spring GDS-nél.
- **Az Ön helyi fuvarozója**: sikertelen kézbesítés vagy új kézbesítési nap ügyében forduljon közvetlenül hozzá; a Spring GDS nem tud helyi újrakézbesítést megszervezni.

Minden más ügyben a leggyorsabb út az üzlet vagy a piactér, ahol vásárolt.

## PostNL csomag követése a Peekkel

A [Peek](/) azonnal felismeri az érvényes ellenőrző számjegyű NL-számokat és a négybetűs ügyfélkódot tartalmazó 3S vonalkódokat. A hárombetűs 3S vonalkódot a Peek a [DHL eCommerce Netherlands](carrier:dhl-ecommerce-nl) számaként ismeri fel, bár a PostNL saját útmutatója is mutat hárombetűs kódokat. Rövidebb ügyfélkódnál a Peek nem tudja az alak alapján megállapítani a fuvarozót (két betűnél a DHL eCommerce Netherlandset is megkérdezi): illessze be ettől még, a Peek több mint 5 500 fuvarozót követ. Ellenőrzés közben a „Checking tracking services…” feliratot mutatja; ha rossz fuvarozó jelenik meg, válassza a PostNL-t a „Change” gombbal. A postnl.post (`/track?barcodes=`) és a Spring GDS követője, a mailingtechnology.com (`/tracking?tn=`) hivatkozásait PostNL-ként olvassa be. Egy 3S vonalkódnál vagy S10-számnál az űrlap opcionális „Delivery postcode” mezőt is kínál: „PostNL shows a parcel sent within the Netherlands only with the delivery postcode.” Ezzel, valamint Hollandián kívüli irányítószámnál az országgal a Peek először a PostNL saját követőjét kérdezi meg; enélkül más forrásokat kérdez.

A Peek a postnl.post oldalt olvassa, illetve az irányítószám megadásakor a PostNL saját követőjét is. Megmutatja az állapotot, az előzményeket minden beolvasás országával, a kézbesítés idejét és a célországot. A beolvasási idők az Ön eszközének időzónájában látszanak (a peektracker.com oldalon, valamint az iPhone- és Android-alkalmazásokban az előzmények a „Times are in your time zone:” szöveggel és az időzóna nevével zárulnak); több időzónás országokban, mint az USA, Kanada és Ausztrália, a Peeknek egyet feltételeznie kell, így egy beolvasás néhány órát eltérhet. A PostNL nem ad meg feladót. Várható kézbesítési napot vagy idősávot csak a PostNL saját követője ad meg, az irányítószám megadásakor. Egy NL-számnál, amint a PostNL megnevezi a célországot, a Peek ugyanezzel a számmal megkérdezi annak az országnak a nemzeti postáját — például a Royal Mailt vagy az USPS-t —, és átvált rá, amint az frissebb előrehaladást mutat. A postnl.post a 13 karakteres 3S vonalkódokat hibásnak nevezi, ezért ezekhez irányítószám nélkül a Peek [univerzális követési szolgáltatásokon](guide:universal-tracker) keresztül keresi a csomagot.

Amíg nyitva tartja a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 30 percenként ellenőrzi a PostNL-t, kiszállítás közben is; egyébként, valamint két napnyi hírmentesség után (12 óra után, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) óránként, és hét napnyi hírmentesség után „Label created” állapotban 6 óránként. A kézi frissítés is ugyanezt a 30 percet várja ki. Amikor egy másik fuvarozó veszi át a kézbesítést, a Peek a csomagot kézbesítő fuvarozó ütemét követi. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. A Peek értesítheti Önt minden beolvasásról, a fontos lépésekről vagy csak a kézbesítés napján. Nem tud Ön helyett kapcsolatba lépni a PostNL-lel vagy az üzlettel.

## Gyakori kérdések a PostNL csomagkövetésről

### Hol van a PostNL csomagom?

A legutóbbi beolvasás megmutatja a szakaszt és az országot, amelyben tartózkodik. Amint egy beolvasás az Ön országát mutatja, próbálja meg ugyanezt a számot a nemzeti postája oldalán: ott rendszerint részletesebb helyi beolvasások találhatók.

### Mit jelent a „The shipment barcode was incorrect” üzenet?

A postnl.post nem fogadja el azt a vonalkódot. Általában 13 karakteres 3S vonalkódról, a PostNL Parcel EU formátumáról van szó. Kérje el az üzlettől a kézbesítő partner számát, és kövesse annál.

### Ki kézbesíti a PostNL csomagokat az USA-ban vagy az Egyesült Királyságban?

Általában a nemzeti posta. A Spring GDS, a PostNL nemzetközi ága közli, hogy az Ön országába érkező csomagot gyakran átadják a helyi postaszolgálatnak, például az USPS-nek vagy a Royal Mailnek. Amint egy beolvasás az Ön országát mutatja, próbálja meg ugyanezt az NL-számot annak a postának az oldalán.

:::sources
- [PostNL: International Tracking](https://postnl.post/) – 150 szám, folyamatjelző sáv, beolvasások szövege, „not found” és „incorrect” válaszok, célország, keresse a webáruházát
- [PostNL Developer: Barcode guidelines](https://developer.postnl.nl/docs/#/http/api-v2/api-s-v2/send-track/barcode/guidelines) – 13 vagy 15 karakteres 3S vonalkódok, betűs ügyfélkód, S10 NL tartomány
- [PostNL Developer: Product codes International](https://developer.postnl.nl/docs/#/http/api-v2/reference-data/product-codes-international) – Parcel EU 13 karakteres 3S és célországok, partner vonalkódja, Parcel Non-EU C és CW, LA/LW, RI/RF, UL, USA-kiegészítés vámkezelésre és előre fizetett vámokra
- [Spring GDS: We are Spring GDS](https://www.spring-gds.com/about-us/) – a PostNL csoport része, határokon átnyúló e-kereskedelem
- [Spring GDS: Track and Trace](https://www.spring-gds.com/track/) – helyi postaszolgálat, helyi partner, számformátum, első beolvasás, szállítási és vámszünetek, kézbesítve de nem érkezett meg, kárigények, visszaküldések, újrakézbesítések, nincs lakossági kapcsolatfelvétel
- [Spring GDS: Contact us](https://www.spring-gds.com/contact-us/) – a követési kérdések a webáruházhoz tartoznak
- [Canada Post: Tracking international packages](https://www.canadapost-postescanada.ca/cpc/en/support/kb/tracking/tracking-international-packages.page) – a feladó a saját postájánál indít vizsgálatot
- [USPS: International Inquiries – The Basics](https://faq.usps.com/s/article/International-Inquiries-The-Basics) – nem amerikai feladó a saját postáján keresztül jár el
- [UPU: S10 standard, Identification of postal items](https://www.upu.int/UPU/media/upu/files/postalSolutions/programmesAndServices/standards/S10-12.pdf) – a posták közös számozása, ellenőrző számjegy
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit olvas be és jelenít meg a Peek
:::
