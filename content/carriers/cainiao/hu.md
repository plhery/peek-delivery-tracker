---
title: Cainiao csomagkövetés: számok, státuszok és elérhetőségek
description: AliExpress és Cainiao csomag követése: milyen számok tartoznak a Cainiaóhoz, mit jelentenek a státuszok, hol vár a csomag és kihez fordulj elakadáskor.
slug: cainiao-tracking
published: 2026-11-28
updated: 2026-11-28
---

A Cainiao az Alibaba logisztikai csoportja: olyan felületek eladói számára szállít csomagokat külföldre, mint az AliExpress, és követőoldala, a [global.cainiao.com](https://global.cainiao.com/) kizárólag Cainiao- és AliExpress-csomagokat követ. Írd be a számot ott vagy a fenti mezőbe. Az AliExpressen a számot a Saját rendelések (My Orders) alatt találod: keresd meg a rendelést, és kattints a Tracking gombra.

## Cainiao követési szám: hogyan néz ki

Egyetlen Cainiao-oldal sem közli az LP, CNG, DOFR vagy CNFR formátumokat. A webhely kizárólag betűket és számjegyeket fogad el, saját példája pedig egy postai küldeményszám: két betű, kilenc számjegy, majd HK. A formátumok kitalált számjegyekkel:

| Szám | Kihez tartozik |
| --- | --- |
| `LP12345678901234` | LP és 14 számjegy: valószínűleg Cainiao, bár nem biztos. |
| `CNG12345678900000` | CNG és 14 számjegy: Cainiao. |
| `DOFR1234567890123HD` | DOFR vagy CNFR, 13 számjegy, majd HD: Cainiao. |
| `RR000000005CN` | Egy [postai szám](guide:tracking-number-formats) (angolul): a Cainiao oldala követi ezt a formátumot, de a posta is, jelen esetben a [China Post](carrier:china-post). |
| `YT1234567890123456` | Nem Cainiao, hanem [YunExpress](carrier:yunexpress). |

A Cainiao követője más formátumokra is válaszol, például az AP és 14 számjegy alakúra. Egyetlen Cainiao-oldal sem említi, hol jelenik meg a szám az AliExpressen kívül, és egyik sem szól a címzetteknek küldött SMS-ekről: lásd: [hogyan találd meg a követési számot](guide:find-tracking-number) (angolul). Ha az oldal nem mutat követési adatokat, a Cainiao azt kéri, ellenőrizd, valóban Cainiao- vagy AliExpress-számról van-e szó.

## Cainiao csomagkövetési státuszok: mit jelentenek

A főbb sorok abban a sorrendben, ahogyan egy csomag találkozik velük:

| A Cainiao ezt írja | Mit jelent ez számodra |
| --- | --- |
| `Shipment information received by warehouse electronically` | Az eladó raktára megkapta a rendelés adatait. |
| `Warehouse packaging complete` | Az eladó raktára becsomagolta a rendelést; még nincs fuvarozónál. |
| `Received by logistics company` | Az első fuvarozói szkennelés. |
| `Export customs clearance complete` | A kiviteli vámkezelés kész; a csomag úton van. |
| `Departed from departure country/region` | Elhagyja a feladási országot. |
| `Import customs clearance started` | A te országod vámhivatalánál van ([mi történik a vámon](guide:customs), angolul). |
| `Received by local delivery company` | Átadva a helyi kézbesítő cégnek, nem neked. |
| `Out for delivery` | Kézbesítés alatt: az utolsó szakaszban jár. |
| `Delivery attempt unsuccessful.Unable to deliver to mailbox` | A kézbesítési kísérlet sikertelen volt; az ok az első mondat után következik. |
| `Arrived at pick-up point. Package available for collection.` | Átvételi ponton vár rád. |
| `Package delivered` | Kézbesítve számodra, vagy átvetted. |

A `Carrier update` a Cainiao értesítése: a csomag úton van. Az `Accepted for transportation by postal service` azt jelenti, hogy az átadás után egy postai partner vette át a szállítást, nem pedig az első szkennelésről van szó; a `Delivery Carrier Accepted` szerint a helyi fuvarozónál van a csomag. Az átvételi pontos sort maga az átvételi pont írja alá, nem te; a `Package delivered` akkor jelenik meg, amikor ténylegesen átveszed. A `Processing delay at sorting center` fennakadást jelent, nem hibát. A `Delivery failed` lezárja a kézbesítést a kísérletek után. A `Shipment cancelled` azt jelenti, hogy az eladó felvételi megbízása még a felvétel előtt lezárult: a küldeményt törölték és nem kézbesítik, a Peek pedig a „Needs attention” állapotot mutatja. A helyi fuvarozó saját státuszaihoz lásd: [mit jelentenek a követési státuszok](guide:tracking-statuses) (angolul).

## Sikertelen Cainiao kézbesítés, átvételi pontok és csomagautomaták

A Cainiao szerint kilenc országban és régióban végez helyi kézbesítést anélkül, hogy felsorolná őket, máshol pedig Spanyolországot, Franciaországot és Lengyelországot nevezi meg, ahol saját csomagautomatái is vannak. Az Egyesült Királyságra, Írországra és az Egyesült Államokra vonatkozóan egyetlen Cainiao-oldal sem nevezi meg a helyi kézbesítőt, és nem ad meg szabályokat a kézbesítési kísérletekre. Az átadás után a követőoldal „View Contact Information” gombja megmutatja a helyi fuvarozó elérhetőségeit, ha a Cainiao rendelkezik velük.

A Cainiao `Tracking notice` szövege szerint a gazdaságos szállítás „nem tartalmaz követést azután, hogy a csomagot átadták a célország/célrégió fuvarozójának”. A fuvarozó nevéért kérdezd az eladót, vagy nézd meg, [ki kézbesíti általában a Kínából érkező csomagokat](guide:tracking-from-china) (angolul) az országodban.

A Cainiao `Undelivered` állapota azt fedi le, ha senki sem volt otthon, a futár nem találta meg a címet, vagy a kérésedre átütemezték illetve elhalasztották a kézbesítést; a cég ilyenkor azt javasolja, kérj új kézbesítést a fuvarozótól, vagy vedd át a csomagot. Az `Awaiting Collection` és a `First Notification to recipient` szintén azt jelenti, hogy a csomag rád vár. Vedd át azonnal, tanácsolja a Cainiao, „különben visszaküldhetik a feladónak”.

Spanyolországban, ahol a Cainiao saját hálózatot működtet, és az [Ecoscooting](carrier:ecoscooting) elérhetőségeit adja meg sajátjaként, az Ecoscooting GYIK-ja szerint egy sikertelen kísérlet után 3 munkanapon belül újra próbálkoznak, az átvételi pontokon és csomagautomatákban pedig 14 napig őrzik a csomagokat, a PIN-kódot e-mailben vagy SMS-ben küldve.

## A Cainiao követés nem frissül vagy a csomag eltűnt

**Még nincs követési adat.** A Cainiao GYIK-ja szerint a követés általában a feladástól számított 11 napon belül jelenik meg; ha 12 nap után sem változik semmi, kapcsolatba léphetsz az eladóval. A `Not Found` jelenthet hibás számot is, vagy azt, hogy a fuvarozó még nem rögzítette a csomagot.

**Elakadt, miután megérkezett az országodba.** A Cainiao GYIK-ja szerint a célország ilyenkor általában nem küldött frissítéseket, és azt javasolja, érdeklődj a helyi postán. Hibás cím vagy telefonszám szintén feltarthatja a küldeményt; vámkezelés esetén a Cainiao azt kéri a címzettektől, hogy keressék meg a vámhivatalt. Hosszabb szünetek esetén lásd: [miért áll le a csomagkövetés frissítése](guide:tracking-not-updating) (angolul).

**Nagyon késik vagy elveszett.** A Cainiao azt kéri, várd meg a legkésőbbi ígért kézbesítési dátumot. Ezután AliExpress-rendelésnél keresd fel a Customer Service (a Help menü alatt) vagy a Disputes&Reports részt az AliExpressen. Címzettek számára nem találtunk Cainiao kárigény-űrlapot: a visszatérítések az AliExpressen vagy az eladón keresztül zajlanak.

**Kézbesítve, de nincs meg.** A Cainiao azt javasolja, hogy keresd meg a feladót vagy a fuvarozót. AliExpress-csomagoknál az oldal megkérdezheti: „Did you receive it?”, és a Súgóközpontra (Help Center) mutathat. További részletek: [kézbesítettnek jelölt, de meg nem kapott csomag](guide:delivered-not-received) (angolul).

**Visszaküldve.** Az `Unclaimed` és a `Storage term expired` azt jelenti, hogy senki sem vette át időben, az `Unsuccessful delivery` pedig pontatlan címet vagy telefonszámot jelez. Kérdezd meg az eladótól, mi a következő lépés.

## Cainiao ügyfélszolgálat és telefonszám

A Cainiao angol nyelvű kapcsolatfelvételi oldala 2026. október 9-i állapot szerint nem közöl telefonszámot. Az alábbiakat adja meg:

- **E-mail:** cainiaoglobalcs@service.cainiao.com, „Customer Service” megjelöléssel, anélkül hogy meghatározná, kiket szolgál ki.
- **AliExpress-rendelések:** hivatkozás az AliExpress ügyfélszolgálatára, amelynek Help Center oldala 24/7 jelzéssel ellátott „Online Service” felületet kínál.

A kínai nyelvű oldal telefonszámai Kínát és a kereskedőket szolgálják ki. Kezdd az eladóval vagy az AliExpressszel, majd a követésben szereplő fuvarozóval.

Spanyolországban az Ecoscooting GYIK-ja a +34 912 15 93 69-es számot, az ingyenes +34 800 00 03 69-es vonalat és a customersupport@ecoscooting.com címet adja meg (hétköznap 9:00–18:00, hétvégén 9:00–13:00); a Cainiao España kereskedői oldala az első számot, az e-mail-címet és ugyanazt a nyitvatartást közli. Portugáliában az Ecoscooting a +351 300 609 006-os számot sorolja fel.

## Cainiao csomag követése a Peekkel

A [Peek](/) ezeket a csomagokat „AliExpress / Cainiao” néven jeleníti meg. A DOFR, CNFR, CNG és AP számokat azonnal felismeri; az LP számoknál és más Cainiao-hivatkozásoknál, például a CNUSUP, CNBR vagy CNMEX kezdetűeknél a valószínű fuvarozók között kérdezi meg a Cainiaót. Az önmagukban beírt postai számok a postához kerülnek, kivéve a TY, MI, XX vagy GO végűeket, amelyeknél a Cainiaót is megkérdezi. Más postai számoknál illeszd be a `mailNoList=` paramétert tartalmazó global.cainiao.com linket, amely bármilyen számmal eléri a Cainiaót. A track.cainiao.com oldalról vagy az AliExpress-rendelésekből származó linkeket nem ismeri fel.

Az AliExpress néha a kézbesítő fuvarozó saját számát adja meg – például egy SDA-számot Olaszországba tartó csomagnál –, miközben a csomag még a Cainiaónál van. Néhány ilyen formátumnál a Peek a fuvarozó mellett a Cainiaót is megkérdezi. Ha mindkettő ismeri, a csomag az AliExpress / Cainiao alatt marad, és a kézbesítő fuvarozó szkennelései is bekerülnek az előzményekbe, amint jelenti a csomagot.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 30 percenként ellenőrzi a csomagot, még akkor is, ha már kézbesítés alatt áll (sikertelen lekérdezés után egy óra múlva); egyébként óránként. A kézi frissítés is ugyanennyit vár. Minden szkennelést térképre tesz, és értesítést tud küldeni minden szkennelésről, csak a fontos lépésekről vagy a „Delivery only” opcióval. Ha egy másik fuvarozó veszi át a kézbesítést, a Peek a kézbesítő fuvarozó ütemét követi. Két napnyi hírmentesség után (12 óra után, ha a csomag még mindig „Label created” vagy „Received by carrier” állapotú) a Peek óránként ellenőriz, hét napnyi hírmentesség után pedig „Label created” állapotban 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Megmutatja a státuszt, az előzményeket, a szkennelés helyét, ha a Cainiao megadja, a várható kézbesítést napokban megadott időablakként, ha elérhető, a kézbesítés idejét és a helyi fuvarozó számát, ha a Cainiao közzéteszi. Nem tud helyetted kapcsolatba lépni a Cainiaóval vagy panaszt benyújtani.

## Kérdések a Cainiao csomagkövetésről

### Hol van a Cainiao csomagom?

A legfrissebb követési sor megmutatja a csomag szakaszát, települést pedig csak akkor, ha a szkennelés megnevez egyet. A `Received by local delivery company` után már az országod egyik fuvarozójánál van; ha a gazdaságos követés itt megáll, kérdezd meg az eladótól, melyiknél.

### Megbízható a Cainiao?

A Cainiao az Alibaba 2013-ban alapított, a kínai Hangcsouban működő logisztikai csoportja. Az AliExpress a Cainiao követőoldalára irányítja a vásárlóit.

### Mennyi idő alatt szállít a Cainiao?

A választott szállítási módtól függ. A Cainiao eladóknak tett ígéretei szerint – ami nem garantált dátum a rendelésedre – a Premium 5–10 naptári nap alatt ér célba a nagy forgalmú országokba, mint Spanyolország, Hollandia, az Egyesült Királyság és Belgium; a Standard 10–18 nap a kulcsországokba (a felvételtől számítva leggyorsabban 7 nap az Egyesült Királyságba, Franciaországba vagy Németországba); az Economy pedig 20–45 nap.

### Mennyi ideig őrzi a csomagokat a Cainiao?

A Cainiao nem ad meg napszámot, és azt javasolja, hogy vedd át azonnal a csomagot. Spanyolországban az Ecoscooting GYIK-ja 14 napot ad meg átvételi pontjain és csomagautomatáiban.

:::sources
- [Cainiao: Global Express Tracking](https://global.cainiao.com/) – csak Cainiao és AliExpress, példaszám
- [Cainiao: Guidance](https://global.cainiao.com/helpDoc.htm?slug=ofzig4) – betűk és számjegyek
- [Cainiao: Logistics Status Explanation](https://global.cainiao.com/helpDoc.htm?slug=phdx0i) – státuszok, átvételi határidő
- [Cainiao: FAQ](https://global.cainiao.com/helpDoc.htm?slug=bp5fbp) – késések, vám, visszaküldések, viták
- [Cainiao: tracking page language file](https://lang.alicdn.com/mcms/global-track/0.0.10/global-track.json) – gazdaságos szállítási megjegyzés, kapcsolatfelvételi gomb
- [Cainiao: About Cainiao](https://www.cainiao.com/en/about-us-brief-introduction.html) – Alibaba, 2013, kilenc ország
- [Cainiao: Overseas Local](https://www.cainiao.com/en/global-local-capabilities.html) – Spanyolország, Franciaország, Lengyelország, csomagautomaták
- [Cainiao: Cross-border Express Delivery](https://www.cainiao.com/en/global-express.html) – szállítási idők
- [Cainiao: Contact Cainiao](https://www.cainiao.com/en/about-us-contact-us.html) – e-mail, AliExpress hivatkozás
- [Cainiao: 联系我们](https://www.cainiao.com/about-us-contact-us.html) – kínai telefonszámok
- [Cainiao España: Sobre Cainiao](https://es.cainiao.com/about-us.html) – saját hálózat Spanyolországban, elérhetőség
- [Ecoscooting: Delivery](https://ecoscooting.com/) – spanyol és portugál telefonszámok, 3 nap, 14 nap
- [AliExpress: How to track my package?](https://service.aliexpress.com/page/knowledge?pageId=82&knowledge=1060063468&language=en) – Saját rendelések, Online Service
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit mutat a Peek, `Shipment cancelled` lezárt felvételi megbízásnál
:::
