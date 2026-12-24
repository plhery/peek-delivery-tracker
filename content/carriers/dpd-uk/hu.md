---
title: DPD UK csomagkövetés: állapotok, Pickup pontok, elérhetőség
description: Kövesse DPD UK csomagját csomagszámmal vagy értesítőkártyával: állapotok jelentése, 1 órás Predict idősávok, 6 000+ Pickup pont és a 0121 275 0500 szám.
slug: dpd-uk-csomagkovetes
published: 2026-12-03
updated: 2026-12-25
---

A DPD UK (a Geopost és a La Poste csoport tagja) webáruházak csomagjait kézbesíti szerte az Egyesült Királyságban. Kövesse csomagját a [DPD követési oldalán](https://track.dpd.co.uk/) a csomagszámmal (a látottak 14 számjegyűek, sok az `1550` vagy az `1597` számokkal kezdődik), illetve a „sorry we missed you” értesítőkártya számával és az irányítószámmal, vagy illessze be a csomagszámot a fenti mezőbe. A kézbesítés napján a DPD Predict egyórás kézbesítési ablakot küld SMS-ben és e-mailben, és lehetővé teszi az átirányítást szomszédhoz, biztonságos helyre vagy a több mint 6 000 DPD Pickup pont egyikébe.

## Hol találom a DPD követési számomat?

A csomagot feladó üzletnél van meg a szám. A DPD e-mailjében vagy SMS-ében lévő hivatkozásra is rákoppinthat. Ha a futár „sorry we missed you” kártyát hagyott, a szám a vonalkód mellett áll, és a DPD követési oldala a kártya számát is elfogadja. Elveszítette? Lásd: [hogyan találja meg a követési számát](guide:find-tracking-number).

A DPD saját oldalai nem írják le a számformátumot. A DPD UK követésében látott csomagszámok 14 számjegyűek, és sok az `1550` vagy az `1597` számokkal kezdődik; a DPD oldala egy ellenőrző karaktert is kiírhat utánuk.

| Szám (kitalált) | Mit jelent |
| --- | --- |
| `15501234567890` | DPD UK csomagszám: 14 számjegy, amely az `1550` (vagy az `1597`) számokkal kezdődik. |
| `15501234567890Q` | Ugyanaz a szám a DPD ellenőrző karakterével a végén. |
| `19999999999980` | Bármely más 14 számjegy: lehet DPD UK, másik DPD-ország vagy más fuvarozó. |

Más DPD-országok is 14 számjegyet használnak, akárcsak a [DHL eCommerce UK](carrier:dhl-ecommerce-uk), a SEUR és a BRT, így a számjegyek önmagukban nem bizonyítják, kinél van a csomagja. A DPD üzenetei igen: SMS-ei ma már a „DPD UK” (vagy „DPD Local”, illetve „DPDgroup UK”) feladótól érkeznek, az üzlet nevével a szövegben. A DPD Local a DPD testvérmárkája. Írországban a csomagok a [DPD Ireland](carrier:dpd-ie) hálózatán mennek, amely saját számokat használ.

## A DPD követési állapotainak magyarázata

A DPD UK követése kizárólag angol nyelvű. A legtöbb csomagnál ezek a sorok jelennek meg, sorrendben:

| Mit ír a DPD | Mit jelent Önnek | Mit mutat a Peek |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Az üzlet megrendelte a szállítást. A csomag még nincs a DPD-nél. | „Label created” |
| `We've received your order details, and we're expecting your parcel shortly` | A címkét megrendelték, és a DPD várja, hogy a feladó leadja a csomagot egy DPD Pickup Shopban. | „Label created” |
| `Your parcel has been dropped off at a DPD Pickup Shop` | A csomagot leadták egy DPD Pickup Shopban. | „Received by carrier” |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | A DPD felvette, és depóba vagy már Ön felé szállítja. | „In transit”; a depós sor „Received by carrier” állapotot mutat, ha nem előzte meg Pickup Shop-os leadás |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | Egy DPD-depóban van, válogatás alatt. | „In transit” |
| `Your parcel is at our depot ready for delivery` | A depóban van, készen a kiszállítási körre. Később ugyanez a sor `Your parcel is at our depot` lesz. | „In transit” |
| `A notification has been sent to advise you when the delivery will take place` | A DPD elküldte az SMS-t vagy e-mailt a kézbesítés napjával vagy az egyórás idősávval. | A korábbi állapot marad |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Más kézbesítési napot választott, néha pontos órával. A nap és az óra változik. | A korábbi állapot marad |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Ma kiszállítás alatt van, a várható érkezési időponttal, ha a DPD megadja. Az időpontok változnak. | „Out for delivery” |
| `As requested, your parcel will now be left in your selected safe place` | Ön (vagy a DPD-alkalmazás beállításai) biztonságos helyet választott, és a futár ott hagyja. | A korábbi állapot marad |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | A futár nem tudta kézbesíteni, és a DPD által megnevezett napon tér vissza; a nap változik. A DPD sora a futár nevét is tartalmazza, amit a Peek elhagy. | „Delivery attempted” |
| `Your parcel has been delivered` | Kézbesítve. A főcím hozzáadja az időpontot és a napot. | „Delivered” |
| `Your parcel is waiting for you at home (left in safe place)` | Kézbesítve és a biztonságos helyén hagyva. | „Delivered” |
| `Your delivery has been cancelled` | A feladó lemondta a kézbesítést. A DPD kéri, hogy keresse a megnevezett üzletet. | „Needs attention” |

A `We have X-rayed your parcel as part of our normal security procedures` rutinvizsgálat: nincs teendő („In transit” a Peekben). A DPD UK által külföldre küldött csomagnál a `Your parcel has left our sortation facility and is on it's onwards journey` (a DPD írásmódja) azt jelenti, hogy elhagyta az Egyesült Királyságot, majd az előzmények a kézbesítő partner sorait tartalmazzák: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` és `Duties and Taxes paid` („At customs” a Peekben), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` („Out for delivery”) és `The parcel has been delivered` („Delivered”). A zárójelben lévő lépés nélküli sorok „In transit” állapotként jelennek meg.

## DPD kézbesítési lehetőségek, Pickup pontok és sikertelen kísérletek

**Predict.** A DPD egyórás kézbesítési ablakot küld SMS-ben és e-mailben. Ez a kézbesítés napján érkezik, miután a futár bepakolta a furgont, rendszerint 12:00-ig. Egy élő térkép ezt követően 15 perces sávra szűkíti. Magát az idősávot nem lehet módosítani.

**A kézbesítés módosítása.** Előző este és a kézbesítés napján az SMS, az e-mail vagy a DPD-alkalmazás segítségével választhat másik napot, szomszédot, biztonságos helyet vagy DPD Pickup Shopot, illetve felárral kérhet 10:30 vagy 12:00 előtti, délutáni, szombati vagy vasárnapi kézbesítést. Ha a feladó aláírást kért, egyes lehetőségek nem érhetők el. Ha [másik címre](guide:change-delivery-address) szeretné küldeni, keresse az üzletet.

**Nem volt otthon.** A DPD automatikusan megpróbálja egy szomszédnál. Feltételei szerint szomszédnak számít bárki, aki 50 méteres sétán belül lakik vagy dolgozik. Előre megjelölhet preferált szomszédot vagy biztonságos helyet. Egyébként a futár értesítőkártyát hagy, és a hivatkozási számmal és irányítószámmal választhat új dátumot, biztonságos helyet, szomszédot vagy Pickup Shopot. A DPD oldalai nem közlik, hány kísérletet tesz. Ha otthon volt, de a futár nem jött, a DPD követési oldala megmutatja, hol hagyta a futár a „sorry we missed you” kártyát, és lehetővé teszi az újrakézbesítés vagy átvétel kiválasztását; a futár aznap már nem tud visszamenni. A követés kézbesítettet ír, de nem találja? Először ellenőrizze a biztonságos helyét és a szomszédokat, mivel a DPD automatikusan megpróbálja a szomszédot, majd lásd: [kézbesítettnek jelölve, de nem érkezett meg](guide:delivered-not-received).

**Pickup pontok.** A DPD több mint 6 000 Pickup ponttal rendelkezik, köztük Sainsbury's, Post Office, Co-op, Morrisons, Argos és Matalan üzletekkel. Az oda átirányított csomag általában másnapra átvehető. Vigyen két igazolványt: fényképes igazolványt és valamit, amin rajta van a címe, például közüzemi számlát. A DPD követési oldala megmutatja a dátumot, ameddig át kell vennie; a DPD nem tesz közzé rögzített napszámot. A DPD-alkalmazás csomagautomatába való kézbesítést is kínál.

## A DPD csomag nem érkezett meg, késik vagy megsérült

**Késések.** A DPD szállítási idejei becslések. Ha az Ön körzetében késés van, a követési oldal új becsült dátummal jelezheti ezt, és a DPD [Service Disruption oldala](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) ellenőrzi az irányítószámát. Ha napokig nem történik semmi, olvassa el, [miért nem frissül a csomagkövetés](guide:tracking-not-updating), és kérdezze az üzletet.

**Elveszett vagy sérült.** A szerződés az üzlet és a DPD között áll fenn, ezért az üzlet nyújtja be a kárigényt. A DPD feltételei szerint a feladónak a feladástól számított 14 napon belül jelentenie kell az elveszést vagy sérülést, és egy éven belül be kell nyújtania az igényt. Őrizze meg a csomagolást, és készítsen fotókat. Elveszett csomagnál a DPD kérheti egy nyilatkozat aláírását arról, hogy a csomag sosem érkezett meg.

**Sikertelen kézbesítés.** A DPD legalább 5 naptári nap után visszaküldheti a kézbesíthetetlen csomagot.

**Importköltségek.** Az Egyesült Királyságon kívülről érkező csomagokra áfa vagy vám vonatkozhat, amelyet a kézbesítő cég számláz ki. A GOV.UK szerint ez a cég rendszerint mintegy 3 hétig őrzi a csomagot, majd fizetés hiányában visszaküldi a feladónak.

> A DPD sosem kéri, hogy e-mailben, SMS-ben vagy iMessage-ben lévő hivatkozáson keresztül „redelivery fee” díjat fizessen. A „DPD” helyett e-mail-címről vagy véletlenszerű számról érkező üzenet csalás. A gyanús SMS-eket továbbítsa a 7726 számra. A DPD közlése szerint frissítéseit ma már WhatsAppon küldi, vagy ha Ön nem használ WhatsAppot, SMS-ben, iMessage-ben soha, hivatkozásai pedig kizárólag saját oldalait, a dpd.co.uk, dpdlocal.co.uk és dpdgroup.co.uk címeket használják: a hasonló írásmódú címek csalások. A gyanús e-maileket a report@phishing.gov.uk címen jelentse.

## DPD UK ügyfélszolgálat és telefonszám

A dpd.co.uk oldalon 2026. november 14-én közzétett adatok szerint:

- **Telefon:** 0121 275 0500, hétfőtől péntekig 8:00 és 18:30, szombaton 8:00 és 16:00, vasárnap 9:00 és 15:00 között, munkaszüneti napok kivételével. A DPD 5–10 perces várakozással számol. Készítse elő a csomagszámát és az irányítószámát.
- **Chat:** a [kapcsolatfelvételi oldalon](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), amely szerint 24/7 működik; az indításhoz adja meg a hivatkozási számot és a kézbesítési irányítószámot.
- **DPD-alkalmazás:** chat vagy telefonhívás a követési térkép alatti gombokról; a DPD szerint az alkalmazásból indított hívás a sor elejére kerül.
- **Postacím:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## DPD UK csomagok követése a Peekkel

A [Peek](/) felismeri a 14 számjegyű DPD-számot, de ez a forma több fuvarozónál is létezik, ezért a Peek megkérdezi az azt használó fuvarozókat, ismerik-e a számot: először a DPD UK-t, ha a szám az `1550` vagy az `1597` számokkal kezdődik, egyébként először az Ön országában működő fuvarozókat. Ha a DPD UK ismeri, a fuvarozósor azt írja, DPD UK „has this parcel”, és a Peek ott követi. Ha a sor azt írja, „not found yet · Peek keeps checking”, vagy más fuvarozót nevez meg, nyomja meg a „Change” gombot és válassza a „DPD UK” lehetőséget. A track.dpd.co.uk vagy tracking.dpd.co.uk oldalról származó, `reference=` vagy `parcelNumber=` paramétert tartalmazó hivatkozás azonnal megnevezi a DPD UK-t. Az irányítószámot igénylő rendelési és felvételi hivatkozásokat nem követi.

A DPD UK beolvasásai nem tartalmaznak időzónát: a Peek brit idő szerint olvassa őket, az Ön időzónájában jeleníti meg, és a DPD saját előzményeit listázza. A peektracker.com oldalon, valamint az iPhone- és Android-alkalmazásokban az előzmények a „Times are in your time zone:” szöveggel és az időzóna nevével zárulnak. Az állapotok megőrzik a DPD angol megfogalmazását, a lemondott kézbesítés pedig „Needs attention” állapotként jelenik meg. A Peek értesítheti Önt, amikor változik az állapot.

A DPD nem ad meg helyszínt a beolvasásaihoz, a Peek pedig nem olvassa ki a DPD várható napját vagy Predict ablakát. Elhagyja az Ön adatait, a hivatkozásokat és a kézbesítési fotókat. A Peek a szállítást megrendelő üzletet „From …” alakban mutatja, ahogy a DPD oldala megnevezi, kivéve a feladó által Pickup Shopban leadott csomagnál: a címkét megrendelő fiók nem adta fel a csomagot (visszaküldési címkénél az az üzlet szerepel, ahová a csomag visszamegy). A DPD néhány hónap után újrahasznosítja a számokat, így egy régi szám újabb csomagot mutathat.

Amíg nyitva tartja a csomagot, vagy a kézbesítés napján bekapcsolt értesítésekkel, a Peek legfeljebb 10 percenként ellenőriz, illetve azon a napon, amikor a DPD szerint a csomag kiszállítás alatt van, brit idő szerint 6:00-tól legfeljebb 2 percenként (5 percenként, amikor az ellenőrzés böngészőben nyitja meg a DPD UK követőjét), amíg a DPD UK saját követője válaszol; egyébként óránként. Követési szolgáltatásokon keresztül óránként ellenőriz, egy csendes nap után 3 óránként, azon a napon pedig, amikor a csomag kiszállítás alatt van, ugyanilyen feltétellel legfeljebb 15 percenként. Ha a kézbesítés napján néhány óráig nincs új hír, a Peek ritkábban ellenőriz. Két hírek nélküli nap után (12 óra elteltével, amíg a csomag még „Label created” vagy „Received by carrier” állapotot mutat) a Peek óránként ellenőriz. Ha hét napja nincs újdonság, és a csomag még „Label created” állapotú, 6 óránként ellenőriz. Ha a csomag értesítései ki vannak kapcsolva, és az elmúlt órában senki sem nyitotta meg a Peeket vagy a csomag linkjét, a Peek 6 óránként ellenőrzi, akkor is, ha a csomag már kézbesítés alatt van. Értesítései kiterjedhetnek minden beolvasásra, csak a fontos lépésekre (kézbesítés, átvétel, vám, sikertelen kísérletek és visszaküldések) vagy csak a kézbesítés napjára. Nem tudja Ön helyett módosítani a kézbesítést: használja a DPD követési oldalát vagy alkalmazását.

## Gyakori kérdések a DPD UK csomagkövetésről

### Mennyi idő alatt kézbesít a DPD UK?

Ez az üzlet által választott szolgáltatástól függ. A DPD Next Day a következő munkanapot célozza meg; a Csatorna-szigetek, a Man-sziget és a Scilly-szigetek esetében alapértelmezés szerint két napot vesz igénybe.

### Hogyan követhetem élőben a DPD UK futáromat?

A kézbesítés napján a DPD Predict SMS-e vagy e-mailje elküldi az egyórás idősávját, a futár nevét, az Ön helyét a sorában és egy élő térképet, amely 15 perces sávra szűkíti a becslést.

### Meddig őrzi a DPD a csomagot egy Pickup ponton vagy depóban?

A DPD UK nem tesz közzé rögzített őrzési időt a Pickup pontokra: a követési oldal megmutatja a dátumot, ameddig át kell vennie a csomagot. Ha a DPD nem tudja kézbesíteni a csomagot, legalább 5 naptári nap után visszaküldheti a feladónak.

### Mi a DPD UK ügyfélszolgálatának telefonszáma?

Hívja a 0121 275 0500 számot (hétfőtől péntekig 8:00–18:30, szombaton 8:00–16:00, vasárnap 9:00–15:00, munkaszüneti napok kivételével), használja a 24/7 chatet a DPD kapcsolatfelvételi oldalán a hivatkozási számával és irányítószámával, vagy hívjon a DPD-alkalmazásból, hogy a sor elejére kerüljön.

### A DPD a Royal Mail része?

Nem. A DPD UK-t a DPDgroup UK Ltd üzemelteti, és a Geoposthoz tartozik, amely a francia [La Poste](carrier:la-poste) csoport része.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – csomagszám, értesítőkártya, egyórás ablak, szomszéd, biztonságos hely, Pickup pontok, igazolvány, sikertelen kézbesítés, hol hagyta a futár a kártyát, címmódosítás, cég (olvasva: 2026. november 8.)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, nyitvatartás és várható várakozás, chat, alkalmazáson belüli chat és hívás a sor elejére (olvasva: 2026. november 14.)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – egyórás ablak, 15 perces sáv, futár neve, kézbesítési lehetőségek, 10:30 vagy 12:00 előtti, délutáni, szombati vagy vasárnapi feláras kézbesítés (olvasva: 2026. november 14.)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – követési mezők, átvételi határidő, késések, importköltségek, állapotok megfogalmazása
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – SMS-feladónevek, csalás elleni figyelmeztetés, 7726, frissítések WhatsAppon vagy SMS-ben, hivatkozások domainjei, report@phishing.gov.uk (olvasva: 2026. december 3.)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – útközbeni átirányítás Pickup pontra
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – alkalmazáson belüli kézbesítési opciók, csomagautomata
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – DPD UK és DPD Local csomagok, hívás és chat az alkalmazásban
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – megrendelő és címzett, szomszéd, becslések, kárigényi határidők (olvasva: 2026. november 8.)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – panaszkezelési határidők, chat nyitvatartás, postacím
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – visszaküldés 5 naptári nap után (olvasva: 2026. november 8.)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 és 12:00, szigetekre szóló kézbesítési idők
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – irányítószám-ellenőrzés az érintett területekre
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – számla a kézbesítő cégtől, őrzés körülbelül 3 hétig (olvasva: 2026. november 8.)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – a La Poste Groupe része
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mit olvas be a Peek: 1550 vagy 1597 kezdetű számok, felismerés, állapotok szövegei és lépéseik, értesítések, az üzlet neve (olvasva: 2026. november 8.)
:::
