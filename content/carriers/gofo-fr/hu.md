---
title: GOFO France nyomkövetés: GFFR számok, állapotok
description: Kövesd nyomon GOFO-csomagodat Franciaországban: hogyan néznek ki a GFFR és CIFR számok, mit jelentenek a francia állapotok, és kihez fordulj gond esetén.
slug: gofo-france-nyomkovetes
published: 2026-10-11
updated: 2026-11-20
---

A GOFO France a több országban hálózattal rendelkező GOFO csomagszállító francia hálózata, amely Franciaországon belül kézbesít csomagokat. A Peek fuvarozólistája CIRRO Parcel France néven is ismeri. Nyomkövetési számai `GFFR` vagy `CIFR` karakterekkel kezdődnek: kövesd a számot a GOFO francia nyomkövetési oldalán, a gofo.com címen, vagy illeszd be a fenti mezőbe. Még nincs számod? Lásd: [hogyan találod meg a nyomkövetési számot](guide:find-tracking-number).

## GOFO nyomkövetési szám: hogyan néz ki

Ezeket a formátumokat sorolja a Peek a GOFO France alá, kis- és nagybetűvel egyaránt:

| Formátum | Kitalált példa |
| --- | --- |
| GFFR és 13 számjegy | `GFFR1234567890123` |
| GFFR és 14 számjegy | `GFFR48291736058418` |
| CIFR és 13 számjegy | `CIFR1234567890123` |
| CIFR és 14 számjegy | `CIFR12345678901234` |

A szám helyett egy webáruház saját hivatkozása is szerepelhet: `PK` és 20 számjegy, időnként kötőjelekkel írva, például `PK-1234567890123456789-0` (kitalált példa). A GOFO France nyomkövetése ezekre a hivatkozásokra is válaszol, a GOFO pedig a saját `GFFR` vagy `CIFR` fuvarlevele mellett tárolja őket.

A GOFO többi hálózata ugyanazt a mintát követi, a saját országkódjával a `GF` vagy `CI` után. A `GFIT` vagy `CIIT` számok a [GOFO Italy](carrier:gofo-it), a `GFNL` vagy `CINL` a GOFO Netherlands, a `GFES` vagy `CIES` pedig a GOFO Spain hálózatához tartoznak. A 14 számjegyű `GFUS`, a mindössze 13 számjegyű `GF` vagy a 12 számjegyű `CR` az egyesült államokbeli [GOFO Express](carrier:gofo) különálló hálózatához tartozik, a 14 számjegyű `GFCA` pedig a [GOFO Canada](carrier:gofo-ca) hálózatához. Ezek közül egyik sem GOFO France szám. További útmutató a formátumok megkülönböztetéséhez: [nyomkövetési számformátumok](guide:tracking-number-formats).

## GOFO nyomkövetési állapotok: mit jelentenek a francia kifejezések

A Peek a GOFO francia nyomkövetését olvassa, ezért a szkennelések a nyelvedtől függetlenül a GOFO francia szövegével jelennek meg. A leggyakoribbak abban a sorrendben, ahogyan egy csomag végighalad rajtuk:

| A GOFO ezt írja | Mit jelent ez neked |
| --- | --- |
| `Votre colis est en cours de préparation par l'expéditeur` | A bolt készíti össze a csomagot; a GOFO még nem kapta meg. |
| `Expédition en transit vers GOFO` | Úton van a GOFO felé, amely még nem vette át. |
| `Arrivé au site de prise en charge` | A GOFO átvevőtelephelyén van: a GOFO saját első szkennelése. |
| `Votre colis a été pris en charge au centre de tri` | Beolvasták egy GOFO válogatóközpontban. |
| `Colis en cours d'acheminement` | Úton van a GOFO telephelyei között. |
| `Votre colis est arrivé à l’agence régionale GOFO de destination` | A területhez tartozó regionális GOFO-kirendeltségnél van, amely kézbesíti. |
| `Le chauffeur est en route pour la livraison` | Kiszállítás alatt a futárnál. |
| `Échec de la livraison, motif : Le destinataire n'est pas chez lui` | Sikertelen kézbesítés: senki sem volt otthon. |
| `Livré` | Kézbesítve. |

Az első két sor sokakat megtéveszt: amíg meg nem jelenik az `Arrivé au site de prise en charge` vagy a válogatóközpont szkennelése, a GOFO-nál még nincs ott a csomag, és a Peek „Label created” állapotban mutatja. A kézbesítés minden nyelven csak `Livré` formában jelenik meg: a GOFO saját kézbesítési sora többet is tartalmazhat, például a címzettre vonatkozó részleteket, amelyeket a Peek elhagy.

A GOFO nyomkövetése tág kategóriákba is sorolja a csomagokat. Az `Alerte` a GOFO által jelzett probléma, amelyet a Peek „Needs attention” állapotként mutat; önmagában nem jelenti azt, hogy volt kézbesítési kísérlet. A `Retourné` a feladóhoz visszaküldött csomagot jelzi, „Returned to sender” állapotként.

## Késő, sikertelen, elveszett vagy sérült GOFO-csomag

**Mennyi ideig tart?** A GOFO szerint a csomagot rendszerint három-öt munkanapon belül kézbesítik Franciaországba érkezése után, és egy-két munkanapon belül azután, hogy a nyomkövetés az „En cours de livraison” jelzést mutatja (ez a GOFO kifejezése, nem Peek-állapot); pontos kézbesítési időpontot a GOFO nem tud adni. Az EU-n kívülről érkező csomagnak először vámkezelésen kell átesnie: amíg nem regisztrálják egy GOFO-raktárban, előfordulhat, hogy a nyomkövetés nem mozdul. A vámokról, az áfáról és a 2026. november 1. óta terméktípusonként felszámított 2 eurós kezelési díjról lásd a [vámon feltartóztatott csomagok](guide:customs) útmutatót.

**Nem frissül.** A Peek továbbra is kérdezi a GOFO-t. Ha négy nap eltelik új szkennelés nélkül, mielőtt a csomag kiszállításra indulna, a Peek csomagoldala ezt jelzi, és linkeli a GOFO France súgóoldalát („Get help from GOFO France”). Ha csak a `Votre colis est en cours de préparation par l'expéditeur` vagy az `Expédition en transit vers GOFO` látszik, az oldal a következő naptól ehelyett ezt írja: „The sender hasn’t handed it to GOFO France yet.” A GOFO azt kéri, vedd fel vele a kapcsolatot, ha Franciaországban vagy az EU-ban több mint öt munkanapja nem történik változás. Lásd még: [miért nem frissül a nyomkövetés](guide:tracking-not-updating).

**Sikertelen kézbesítés.** Az `Échec de la livraison, motif : Le destinataire n'est pas chez lui` után a Peek a „Delivery attempted” állapotot mutatja; a `motif :` után más okkal szereplő sikertelen kísérlet „Needs attention” állapotként jelenik meg. A GOFO legfeljebb három kézbesítési kísérletet tesz; ha ezek sikertelenek, 14 napig a raktárában tartja a csomagot: ezen belül vedd fel vele a kapcsolatot új kézbesítés egyeztetésére, különben a csomag visszamegy a feladónak. A GOFO nem kínál átvételi pontot, kézbesítési dátum módosítását vagy kérésre történő visszaküldést: ha már nem tartasz igényt a csomagra, a bolton keresztül küldd vissza. Ha nem vagy otthon, a futár a postaládádba is beteheti a csomagot vagy egy szomszédnál hagyhatja: jelezd előre a GOFO-nak, ha ezt nem szeretnéd. Cím módosításához használd a cs@fr.gofo.com címről küldött űrlapot, mielőtt a csomagot átadják a futárnak; ha nem kaptad meg vagy a link lejárt, gyorsan keresd a GOFO-t. Lásd a [sikertelen kézbesítés](guide:missed-delivery) útmutatót a teendőkhöz.

**Késés.** Az EU fogyasztóvédelmi szabályai szerint a boltnak 30 napon belül kell szállítania, ha nem egyeztetek meg más határidőben. Ha ezt nem teljesíti, adj neki egy észszerű póthatáridőt; ha az is letelik, elállhatsz a rendeléstől és visszakaphatod a pénzedet.

**`Livré` jelzésű, de nincs meg.** Először nézd meg a kézbesítési igazolást a GOFO nyomkövetési oldalán: ott szerepel, hol hagyták a csomagot, néha fotóval együtt (a Peek ezt nem mutatja). Nézd meg a postaládádat, kérdezd meg a szomszédokat vagy a ház gondnokát, majd gyorsan jelentsd a GOFO-nak; a házad vagy épületed külsejéről és bejáratáról készült fotók gyorsíthatják a vizsgálatot, de nem kötelezők. A rendelés kézbesítéséért a bolt felel: a bolt feladata felvenni a kapcsolatot a fuvarozóval és igazolni a kézbesítést, és ha nem tudja, újra elküldeni a terméket vagy visszatéríteni az árát. Bővebben: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

**Sérült.** A feladástól a csomag átvételéig minden sérülésért a bolt felel, még akkor is, ha az szállítás közben keletkezett. Ha teheted, ellenőrizd a csomagot a futár jelenlétében. Bővebben: [sérült csomagok](guide:damaged-parcel).

## GOFO France ügyfélszolgálat

A GOFO France súgóoldala a francia gofo.com webhelyen található, és a Peek „Get help from GOFO France” szöveggel hivatkozik rá, ha a csomag már a GOFO-nál van, és négy nap telik el új szkennelés nélkül a kiszállításra indulás előtt. A 2026. november 10-i állapot szerint a címzetteknek az alábbi elérhetőségeket adta meg:

- **Telefon:** +33 9 70 70 90 65, hétfőtől péntekig 9:00 és 18:00 között, ünnepnapok kivételével;
- **E-mail:** cs@fr.gofo.com.

A GOFO-t magával a kézbesítéssel kapcsolatban keresd: kézbesítési igazolás, új kísérlet, cím. Késő, elveszett vagy sérült rendelésnél kezdj a küldő boltnál, mivel a kézbesítésért a bolt felel. Készítsd elő a `GFFR` vagy `CIFR` számodat és a rendelési számodat.

## GOFO France csomag követése a Peekkel

A [Peek](/) önállóan felismeri a `GFFR` és `CIFR` számokat. Beilleszthetsz linket a GOFO francia nyomkövetési oldaláról is (a gofo.com vagy a gofoexpress.fr címről, `id=` paraméterrel és a számmal). A `PK` hivatkozás is működik: a Peek megkérdezi róla a GOFO France-t, és megnevezi a fuvarozót, amint a GOFO ismeri a számot.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, a Peek a GOFO francia nyomkövetését legfeljebb 10 percenként olvassa, és legfeljebb 2 percenként helyi idő szerint reggel 6 órától azon a napon, amikor a GOFO kiszállításra szkenneli a csomagot, amíg a GOFO saját nyomkövetője válaszol (csak nyomkövető szolgáltatásokon keresztül óránként, egy csendes nap után 3 óránként, azon a napon pedig akár 15 percenként); egyébként óránként. Két hír nélküli nap után (12 óra után, amíg a csomag még a „Label created” vagy a „Received by carrier” állapotot mutatja) a Peek óránként ellenőriz, ha pedig a csomag hét napja újdonság nélkül áll „Label created” állapotban, 6 óránként. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Megjeleníti az állapotot, az előzményeket a GOFO által az egyes szkennelésekhez megadott helyszínnel, a kézbesítési időt és ezeket a helyeket térképen, továbbá értesíthet minden szkennelésről, csak a fontos lépésekről vagy csak a kézbesítés napjáról. Ahol a GOFO csak depókódot vagy országot ad meg, a szkennelés nem mutat helyszínt. A GOFO minden szkennelés helyi idejét adja meg, a Peek pedig átváltja a te időzónádra; a peektracker.com oldalon, valamint az iPhone- és Android-alkalmazásban az előzmények alatti utolsó sor nevezi meg ezt („Times are in your time zone: …”). Amíg a GOFO nem tüntet fel első szkennelést, a Peek a „Waiting for GOFO France” üzenetet mutatja, és tovább kérdez ahelyett, hogy rögtön ismeretlennek minősítené a számot. Ha a GOFO két nappal később sem ismeri a számot, és más sem válaszolt rá, a Peek ezt jelzi, és hozzáteszi, hogy egy külföldről érkező csomagnál napokba telhet, mire megjelenik. Peek-fiókban a Peek a számot ezután már csak a hozzáadás után 3 és 7 nappal ellenőrzi újra, 14 nap után pedig egyáltalán nem, hacsak valaki nem frissíti kézzel a csomagot, vagy nem nyitja meg a linkjét. Ha a GOFO listázza a küldeményt, de még nem szkennelte be, akkor ismeri a számot: a Peek tovább ellenőriz, és a „Waiting for GOFO France” szöveget mutatja a szám ellenőrzésére vonatkozó kérés nélkül. A Peek megmutatja a GOFO várható kézbesítési dátumát, amíg a csomag kiszállításra nem indul, kézbesítésre vagy visszaküldésre nem kerül, illetve átvételi pontra nem érkezik; tömeget nem mutat, és elhagyja a kézbesítési fotókat valamint a GOFO közleményeit. Nem tudja felvenni helyetted a kapcsolatot a GOFO-val vagy a bolttal.

## Gyakori kérdések a GOFO nyomkövetésről

### Mit jelent az „Expédition en transit vers GOFO”?

A csomag úton van a GOFO felé, amely még nem kapta meg. Ezután jön a GOFO saját első szkennelése: `Arrivé au site de prise en charge` vagy `Votre colis a été pris en charge au centre de tri`. Addig a Peek „Label created” állapotban mutatja a csomagot.

### Megbízható a GOFO?

Igen. A GOFO FRANCE francia SAS társaság, amely az INSEE Sirene nyilvántartásában 978 559 839 Siren számon szerepel, 2023 májusa óta aktív, székhelye Marly-la-Ville (Val-d'Oise).

### A GOFO ugyanaz, mint a CIRRO Parcel?

Franciaországban nyomkövetési szempontból igen: a Peek fuvarozólistája a GOFO France másik neveként a CIRRO Parcel France nevet adja meg. Egy csak „Cirro” nevet író nyomkövető jelentheti a GOFO francia, olasz vagy holland hálózatát, vagy a Cirro saját határokon átnyúló vonalát, amely a csomagokat a nemzeti postáknak adja át azok számaival.

### Mit tehetek, ha elveszett a GOFO-csomagom?

Lépj kapcsolatba a bolttal. Az EU szabályai szerint a bolt felel a kézbesítésért, amíg a csomag meg nem érkezik hozzád, így ha nem tudja bizonyítani a kézbesítést, újra el kell küldenie a terméket vagy vissza kell térítenie az árát. Bővebben: [elveszett csomagok](guide:lost-parcel).

:::sources
- [GOFO France: Service client](https://www.gofo.com/fr/contact-us/) – telefon, e-mail, nyitvatartás; GYIK (franciául): szállítási idők, „En cours de livraison”, nincs pontos időpont, vámkezelés, nem mozduló nyomkövetés, kísérletek, raktár, postaláda vagy szomszéd, nincs átvételi pont, dátummódosítás vagy visszaküldés, címűrlap és lejárt link, kézbesítési igazolás, fotók a vizsgálathoz
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 2 € kezelési díj 2026. november 1. óta
- [INSEE: Avis de situation au répertoire Sirene](https://avis-situation-sirene.insee.fr/) – GOFO FRANCE, Siren 978 559 839, SAS, 2023. május 26. óta aktív, székhely: Marly-la-Ville
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – szállítás 30 napon belül, póthatáridő, kár az átvételig
- [Your Europe: FAQs, shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/faq/index_en.htm) – a bolt bizonyítja a kézbesítést, a csomag ellenőrzése átvételkor
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – számformátumok, PK-hivatkozások, linkek, francia szkennelési szövegek és kategóriák, CIRRO Parcel France, mit jelenít meg és mit hagy el a Peek
:::
