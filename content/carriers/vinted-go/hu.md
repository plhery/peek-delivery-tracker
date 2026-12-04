---
title: Vinted Go nyomkövetés: állapotok, automaták és segítség
description: Vinted Go csomag követése (VGS vagy 16 számjegy): automata és csomagpont (7 naptári nap), angol állapotok, 25 napos szabály és automata-támogatás.
slug: vinted-go-nyomkovetes
published: 2026-10-11
updated: 2026-11-27
---

Kövesd nyomon a Vinted Go csomagodat a Vinted-rendelés beszélgetésében található nyomkövetés gombra koppintva, vagy illeszd be a `VGS` illetve 16 számjegyű nyomkövetési számodat a [vintedgo.com/en/tracking](https://vintedgo.com/en/tracking) oldalra vagy a fenti mezőbe. A Vinted Go (a Vinted saját csomaghálózata Franciaországban, Belgiumban, Hollandiában, Spanyolországban, Portugáliában és Finnországban) automatákba, csomagpontokra és környékbeli átvevőhelyekre kézbesít — a csomagokat az átvételre kész állapottól 7 naptári napig őrzi —, miközben minden elveszett csomagra vonatkozó igényt (25 munkanap után) és visszatérítést a Vinted ügyfélszolgálata kezel.

## Hol találod a Vinted Go nyomkövetési számodat

A Vinted-rendelésed beszélgetésében követheted a fuvarozó nyomkövetési oldalára mutató linket, vagy kimásolhatod a nyomkövetési számot. Miután az eladó feladta a csomagot, akár 48 órába is telhet, mire a nyomkövetés megjelenik a Vinteden.

A Vinted Go nem tesz közzé számformátumot. Ezeket a formákat ismeri a Peek fuvarozólistája:

| Szám (kitalált) | Mit jelent |
| --- | --- |
| `1700000000000001` | A Vinted Go szám formája: 16 számjegy, 17-tel vagy 18-cal kezdődve. A [DHL eCommerce](carrier:dhl-ecommerce), a TNT és az [Evri](carrier:evri) is használ 16 számjegyű számokat, az Evri csak akkor, ha az utolsó számjegy a saját ellenőrzésén is átmegy. |
| `1700000000000002` | 16 számjegy, amelynek az utolsó számjegye nem felel meg az ellenőrzésnek, ezért nem Vinted Go alakú. |
| `VGS00000000000000` | `VGS` és 13 vagy 14 számjegy: olyan szám, amelyre a Vinted Go nyomkövetése válaszol, és kizárólag az övé. |
| `ABC0UW0000000000` | 16 karakter: 3 betű, egy számjegy, `UW`, egy számjegy, majd 9 betű vagy számjegy. A Vinted Go nyomkövetése ezekre a kódokra is válaszol. |

Két dolgot könnyű összekeverni:

- **A nyomkövetési link.** A nyomkövetés gomb egy `vintedgo.com/en/tracking/1700000000000001` jellegű oldalra vezet. Ez a link a legbiztosabb jele annak, hogy a csomag a Vinted Go-hoz tartozik.
- **Az átvételi kód.** Nem ez a nyomkövetési szám: e-mailben (és esetleg SMS-ben) érkezik, amikor a csomag készen áll, és mindig nagybetűvel kezdődik.

Egyáltalán nem találod a számot? Lásd: [hogyan találod meg a nyomkövetési számodat](guide:find-tracking-number). Más fuvarozóval küldték? A [Vinted nyomkövetés](guide:vinted-orders) minden Vinted által használt fuvarozót bemutat.

## Vinted Go nyomkövetési állapotok magyarázata

A Vinted Go angol nyomkövetési oldala a legutóbbi szakaszt mutatja főcímként az időpontjával az összes szakasz idővonala felett; a „Show details” nyitja meg az egyes szakaszok alatti szkenneléseket. Abban a sorrendben, ahogyan egy csomag végighalad rajtuk:

| A Vinted Go ezt írja | Mit jelent ez neked |
| --- | --- |
| `Shipment created` | Az eladó elkészítette a címkét. A csomag még nincs a Vinted Go-nál. |
| `Parcel was dropped off at the locker` | Az eladó leadta az automatában (vagy `Parcel was dropped off at the parcel shop`). |
| `Shipped` | Ennek a leadásnak a szakasza: a csomag már a Vinted Go-nál van. |
| `In transit` | Válogatóközpontokon halad keresztül az átvételi pontod felé. |
| `Parcel is on the way to <country>` | Elhagyta a Vinted Go hálózatát, és egy másikkal halad tovább, például Olaszországban a Poste Italianéval. |
| `Ready to collect at the locker` | Rád vár (vagy `Ready to collect at the parcel shop`). Az átvételi kódod úton van. |
| `Ready to collect` | Ennek a lépésnek a szakaszneve. Elindult a 7 napos átvételi időszak. |
| `Parcel was collected by the recipient` | Te vagy valaki a kódoddal átvette. |
| `Delivered` | Átvéve: kész. |
| `Missing from locker` | A csomag nincs a rekeszében. Jelentsd a Vinteden. |
| `Returning to sender` | Visszamegy az eladóhoz, például mert 7 napon belül senki sem vette át. |

A `Shipped` csak annyit jelent, hogy az eladó átadta a csomagot. A `Delivered` az átvétel után jelenik meg, nem akkor, amikor a csomag megérkezik az automatába: ha a kódod nem működik, a Vinted Go GYIK azt javasolja, ellenőrizd, mutatja-e már a nyomkövetés a `Ready to collect at the locker` sort.

A Vinted Go oldala olyan címkéket is tartalmaz, mint az `Out for delivery`, a `Couldn’t be delivered` és a `Parcel lost`, amelyek csak akkor jelennek meg, ha egy csomag eljut abba a szakaszba.

## Vinted Go automaták és csomagpontok: a csomag átvétele

**Hova érkezik.** A Vinted Go pontjai automaták, csomagpontok és környékbeli helyszínek. A kezdőlap Franciaországot, Belgiumot, Hollandiát, Spanyolországot, Portugáliát és Finnországot sorolja fel. A Vinted csak akkor kínálja ezt az opciót, ha mind a vevő, mind az eladó közelében van Vinted Go automata. Ha a választott pontod zárva van vagy megtelt, a Vinted Go elviheti a csomagot egy másik közeli pontra, és jelzi, hova, amint átvehető.

**Amikor megérkezik.** A Vinted Go e-mailt küld, amikor a csomag kész; a Vinted frissíti a rendelést, és SMS-t is kaphatsz. A feltételei 3 nappal a csomag érkezése után emlékeztetőt is tartalmaznak.

**Átvétel.** Automatánál olvasd le vagy írd be az átvételi kódot a megfelelő rekesz kinyitásához. Csomagponton vagy környékbeli helyszínen mutasd meg az átvételi kódot vagy a személyazonosító igazolványodat a személyzetnek. A nyitvatartási idők a Vinted Go térképén találhatók.

**Mennyi ideig vár.** 7 naptári napod van. Automatában vagy csomagközpontban lévő csomagnál a Vinted Go feltételei fizetős Pickup Extension lehetőséget is adnak: az átvételi időszak utolsó 24 órájában további 24 órát vásárolhatsz, akár többször is, amikor a Vinted Go mutatja, hogy elérhető. A Vinted Go nem tudja megállítani a csomagot, ha már elindult visszafelé. Az át nem vett csomag visszakerül az eladó leadási pontjára; a Vinted ekkor törli a rendelést és visszatéríti a pénzedet.

**Házhoz szállítás.** Franciaországban egyes pontok Uber-futárral történő kézbesítést is kínálnak olyan időpontban, amelyet a Vinted által küldött linken foglalsz le. Ahol létezik házhoz szállítás, a Vinted Go feltételei foglalt idősávval egy kísérletet, anélkül kettőt engednek.

**Mennyi ideig tart.** A Vinted Go feltételei 3–6 munkanapot céloznak meg a leadástól az átvételi pontig.

## A Vinted Go nyomkövetése nem frissül, a csomag elveszett vagy sérült

A Vinteddel intézed az ügyet, nem a Vinted Go-val: a Vinted ügyfélszolgálata kezeli az elveszett és sérült csomagokat, és szükség esetén megkéri a fuvarozót a vizsgálatra.

**Napok óta nincs frissítés.** A Vinted Go szerint normális, ha szállítás közben az idővonalon néhány napig nem jelenik meg frissítés. Bővebben: [miért nem frissül a nyomkövetés](guide:tracking-not-updating).

**Nem érkezett meg.** A Vinted Go azt kéri, várj 25 munkanapot. Ha ezután sem érkezett meg, vagy a rendelési beszélgetés szerint valószínűleg elveszett, jelents problémát abban a beszélgetésben.

**Sérült, rossz termék vagy üres rekesz.** Az átvételtől számított 2 napod van a bejelentésre a Vinteden; a Vinted súgója Pro eladóktól származó rendeléseknél 14 napot ad. Ha a csomag sérült az automatában, vedd ki és azonnal fotózd le: a rekesz nem nyílik ki újra.

**Kézbesítettként jelölve, de nem kaptad meg.** Jelentsd a Vinteden a kézbesítettként való megjelöléstől számított 2 napon belül. Lásd még: [kézbesítve, de nem érkezett meg](guide:delivered-not-received).

## Vinted Go telefonszám és ügyfélszolgálat

A 2026. október 25-i állapot szerint a Vinted Go nem ad meg e-mail-címet vagy űrlapot a vevőknek, a telefonvonala pedig kizárólag az automatánál felmerülő segítségre szolgál.

- **Rendelési problémák** (késés, elvesztés, sérülés, rossz termék): a Vinted ügyfélszolgálata, a Vinted-fiókodban lévő rendelésből.
- **Gond egy automatánál** Franciaországban, Belgiumban, Hollandiában vagy Spanyolországban: nyomd meg a „?” gombot az automata kezdőképernyőjén a Vinted Go ügyfélszolgálati számának és nyitvatartásának megtekintéséhez. Hollandiához és Belgiumhoz a Vinted Go GYIK a számot is közli: +31 20 793 2587, angolul (Belgiumnál franciául is).
- **Gond egy automatánál Portugáliában:** nyomd meg az „Obter ajuda” gombot az automatán, és olvasd be a QR-kódot a telefonoddal. Ez élő csevegést nyit a Vinted Go ügyfélszolgálatával minden nap helyi idő szerint 7:00 és 22:00 között.

A Vinted figyelmeztet, hogy adathalászat SMS-ben is érkezik; francia súgója azt kéri, továbbítsd az adathalász e-maileket a phishing@vinted.com címre.

## Vinted Go csomag követése a Peekkel

A [Peek](/) a Vinted Go saját nyomkövetését olvassa, fiók és irányítószám nélkül: minden szkennelést az idejével együtt a Vinted Go saját szavaival, például `Ready to collect at the locker`, minden válogatóközpont városát és egy saját főcímet („Ready for pickup”, „Delivered”). Megnevezi az automatát vagy csomagpontot, ahol a csomag várakozik, majd azt is, mikor és hol vetted át, a környékbeli pontokat azonban nem. A cím, a nyitvatartás és az átvételi határidő a Vinted Go oldalán marad, és nincs várható kézbesítési nap. Az eladóhoz visszaforduló csomag a „Returned to sender” állapotot mutatja.

A Peek azonnal Vinted Go-ként azonosítja a `VGS` kezdetű számot. Ha csak a 16 számjegyű számot írod be, a Peek megkérdezi a Vinted Go-t és a DHL eCommerce-et (egyes számoknál más fuvarozókat is), hogy ismerik-e, Vinted Go-t nevez meg, ha az ismeri, és a TNT-t csak akkor kérdezi meg, ha egyikük sem ismeri; egy `UW` kódnál a Vinted Go-t kérdezi. Máskülönben nyomd meg a „Change” gombot és válaszd a „Vinted Go” lehetőséget, vagy illeszd be a vintedgo.com nyomkövetési linket, amely azonnal Vinted Go-t mutat.

Amíg nyitva tartod a csomagot, illetve a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőriz; egyébként, valamint ha 48 óra eltelik új szkennelés nélkül (12 óra, amíg a csomag még a „Label created” vagy a „Received by carrier” állapotot mutatja), óránként, és 6 óránként hét napnyi hírmentesség után a „Label created” állapotban. Értesíthet a változásokról. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Ha a Vinted Go új nyomkövetési kóddal átadja a csomagot egy másik hálózatnak, a Peek ott is tudja követni, ha közvetlenül olvassa azt a hálózatot. Amikor egy 16 karakteres `UW` kód utolsó 13 karaktere a [Poste Italiane](carrier:poste-italiane) csomagkódja, a Peek lekérdezi ezeket a Poste Italiane nyomkövetőjében, és ott követi a csomagot, amint a Posténél jelenik meg a legfrissebb szkennelés. Nem tudja felvenni helyetted a kapcsolatot a Vinteddel vagy a Vinted Go-val, és nem tud problémát jelenteni helyetted.

## Gyakori kérdések a Vinted Go nyomkövetésről

### Mennyi ideig őrzi a csomagomat egy Vinted Go automata vagy csomagpont?

A megérkezéstől (`Ready to collect`) számított 7 naptári napig. Az át nem vett csomagok visszakerülnek az eladó leadási pontjára, a Vinted pedig törli a rendelést és visszatéríti az árát.

### Megbízható a Vinted Go?

Igen. A Vinted Go a Vinted saját szállítási hálózata, amelyet a litvániai Vilniusban működő Vinted Go, UAB üzemeltet Franciaországban, Belgiumban, Hollandiában, Spanyolországban, Portugáliában és Finnországban.

### Mennyi idő alatt kézbesít a Vinted Go?

A Vinted Go feltételei 3–6 munkanapot céloznak meg a leadástól az átvételi pontodig. A vevőket arra kéri, várjanak legfeljebb 25 munkanapot, mielőtt eltűnt csomagot jelentenek a Vinteden; miután kézbesítettként vagy átvettként jelölték, 2 napod van problémát jelenteni a rendelés beszélgetésében.

### Van a Vinted Go-nak ügyfélszolgálati telefonszáma?

Csak az automatánál nyújtott segítséghez: +31 20 793 2587 Hollandiában és Belgiumban, a „?” gomb az automaták képernyőjén Franciaországban, Belgiumban, Hollandiában és Spanyolországban, vagy az „Obter ajuda” QR élő csevegés (7:00–22:00) Portugáliában. Minden rendelési probléma a Vinted ügyfélszolgálatán keresztül intézendő.

### Miért nem működik a Vinted Go nyomkövetésem?

A leadás után akár 48 órába is telhet, mire a nyomkövetés megjelenik; ellenőrizd, hogy a nyomkövetési számot írtad-e be, és nem az átvételi kódot (amely nagybetűvel kezdődik), valamint vedd figyelembe, hogy a Vinted Go a címke létrehozása után hat hónappal megszünteti a nyomkövetés megjelenítését.

:::sources
- [Vinted Go: Frequently Asked Questions](https://vintedgo.com/en/faq?country=fr&region=europe) – átvételi kód, 7 nap, másik közeli pont, 25 munkanap, 2 napos bejelentés, idővonali szünetek, automata telefonja
- [Vinted Go: Frequently Asked Questions (Netherlands)](https://vintedgo.com/en/faq?country=nl&region=europe) – automata-telefonvonal Hollandia és Belgium számára
- [Vinted Go: Terms and Conditions for Delivery Services](https://vintedgo.com/en/terms-and-conditions?country=fr&region=europe) – vállalat, ponttípusok, házhoz szállítási kísérletek, 3–6 munkanap, emlékeztető, fizetős Pickup Extension, sérülés automatában, igények a Vinteden keresztül
- [Vinted Go: Shipping service, trusted by millions of Vinted users](https://vintedgo.com/en?country=fr&region=europe) – országok, indulás 2022-ben
- [Vinted Go: Track your parcel](https://vintedgo.com/en/tracking) – nyomkövetési űrlap, oldal nyelvei, állapotok, nem található üzenet
- [Vinted: Comment suivre un colis ?](https://www.vinted.fr/help/100) – szám a beszélgetésben, 48 óra, 25 munkanap, kézbesítve de nem érkezett meg
- [Vinted: Envoi avec Vinted Go](https://www.vinted.fr/help/1110) – útvonalak, Uber Direct házhoz szállítás, elérhetőség
- [Vinted: Récupérer un colis](https://www.vinted.fr/help/1601) – át nem vett csomag, törölt és visszatérített rendelés
- [Vinted: Comment utiliser les consignes Vinted Go ?](https://www.vinted.fr/help/1109) – telefonos támogatás automatánál, 2 és 14 nap
- [Vinted: Hulp met een Vinted Go locker](https://www.vinted.nl/help/1109) – a „?” gomb Hollandiában
- [Vinted: Ayuda en las taquillas de Vinted Go](https://www.vinted.es/help/1109) – telefonos támogatás automatánál Spanyolországban
- [Vinted: Envio Vinted Go](https://www.vinted.pt/help/1110) – élő csevegés automatánál Portugáliában, 7:00–22:00
- [Vinted: Le colis n'est pas arrivé](https://www.vinted.fr/help/657) – csomag nincs a ponton, a Vinted megkeresi a fuvarozót
- [Vinted: Comment repérer et signaler les tentatives d'hameçonnage et d'escroquerie ?](https://www.vinted.fr/help/628) – adathalászat SMS-ben, phishing@vinted.com
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit olvas a Peek a Vinted Go-tól, hat hónapos korlát
:::
