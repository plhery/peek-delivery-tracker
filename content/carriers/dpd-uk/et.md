---
title: DPD UK jälgimine: staatused, Pickup-punktid ja kontakt
description: Jälgi DPD UK pakki pakinumbri või teatise abil: staatuste tähendus, 1-tunnised Predict-ajavahemikud, 6 000+ Pickup-punkti ja 0121 275 0500.
slug: dpd-uk-paki-jalgimine
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (osa Geopostist ja La Poste kontsernist) toimetab veebipoodide pakke kohale kogu Ühendkuningriigis. Jälgi oma pakki [DPD jälgimislehel](https://track.dpd.co.uk/) pakinumbri (nähtud numbritel on 14 numbrit, paljud algavad numbritega `1550` või `1597`) või „sorry we missed you“ teatise numbri ja postiindeksiga, või kleebi pakinumber ülalolevasse kasti. Tarnepäeval saadab DPD Predict SMS-i ja e-kirjaga ühetunnise tarneakna ning lubab sul suunata paki naabrile, turvalisse kohta või ühte enam kui 6 000 DPD Pickup-punktist.

## Kus on minu DPD jälgimisnumber?

Number on poel, kes paki saatis. Saad puudutada ka linki DPD e-kirjas või SMS-is. Kui juht jättis „sorry we missed you“ kaardi, on number vöötkoodi kõrval, ja DPD jälgimisleht aktsepteerib ka selle kaardi numbrit. Kadunud? Vaata [kuidas leida oma jälgimisnumbrit](guide:find-tracking-number).

DPD enda lehed numbri vormingut ei kirjelda. DPD UK jälgimises nähtud pakinumbritel on 14 numbrit ja paljud algavad numbritega `1550` või `1597`; DPD leht võib nende järel kuvada kontrollmärgi.

| Number (väljamõeldud) | Mis see on |
| --- | --- |
| `15501234567890` | DPD UK pakinumber: 14 numbrit, mis algavad numbritega `1550` (või `1597`). |
| `15501234567890Q` | Sama number DPD kontrollmärgiga lõpus. |
| `19999999999980` | Mis tahes muud 14 numbrit: võib olla DPD UK, mõni teine DPD riik või teine vedaja. |

Ka teised DPD riigid kasutavad 14 numbrit, samuti [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR ja BRT, nii et ainuüksi numbrid ei tõesta, kelle käes su pakk on. DPD sõnumid tõestavad: selle SMS-id tulevad nüüd saatjalt „DPD UK“ (või „DPD Local“ või „DPDgroup UK“) koos poe nimega tekstis. DPD Local on DPD sõsarbränd. Iirimaal liiguvad pakid ettevõttega [DPD Ireland](carrier:dpd-ie), millel on omad numbrid.

## DPD jälgimisstaatuste selgitus

DPD UK jälgimine on ainult inglise keeles. Need on read, mida enamik pakke järjekorras näitab:

| DPD ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Pood on tarne tellinud. Pakk ei ole veel DPD käes. | „Label created“ |
| `We've received your order details, and we're expecting your parcel shortly` | Silt on tellitud ja DPD ootab, et saatja annaks paki üle DPD Pickup Shopis. | „Label created“ |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Pakk anti üle DPD Pickup Shopis. | „Received by carrier“ |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD on selle peale võtnud ja viib depoosse või edasi sinu poole. | „In transit“; depoorida näitab „Received by carrier“, kui sellele ei eelnenud üleandmist Pickup Shopis |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | DPD depoos, sorteerimisel. | „In transit“ |
| `Your parcel is at our depot ready for delivery` | Depoos, valmis oma tarneringiks. Hiljem kõlab sama rida `Your parcel is at our depot`. | „In transit“ |
| `A notification has been sent to advise you when the delivery will take place` | DPD saatis sulle SMS-i või e-kirja tarnepäeva või ühetunnise ajavahemikuga. | Eelmine staatus jääb alles |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Valisid teise tarnepäeva, vahel koos kellaajaga. Päev ja kellaaeg varieeruvad. | Eelmine staatus jääb alles |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Täna kohaletoimetamisel koos kellaajaga, mil DPD ootab saabumist, kui see on antud. Kellaajad varieeruvad. | „Out for delivery“ |
| `As requested, your parcel will now be left in your selected safe place` | Sina (või su DPD äpi seaded) valisid turvalise koha ja juht jätab paki sinna. | Eelmine staatus jääb alles |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Juht ei saanud pakki üle anda ja tuleb tagasi DPD nimetatud päeval; päev varieerub. DPD rida annab ka juhi nime, mille Peek välja jätab. | „Delivery attempted“ |
| `Your parcel has been delivered` | Kohale toimetatud. Pealkiri lisab kellaaja ja päeva. | „Delivered“ |
| `Your parcel is waiting for you at home (left in safe place)` | Kohale toimetatud ja jäetud sinu turvalisse kohta. | „Delivered“ |
| `Your delivery has been cancelled` | Saatja tühistas tarne. DPD palub sul võtta ühendust nimetatud poega. | „Needs attention“ |

`We have X-rayed your parcel as part of our normal security procedures` on rutiinne turvakontroll: midagi ei pea tegema („In transit“ Peekis). Paki puhul, mille DPD UK saadab välismaale, tähendab `Your parcel has left our sortation facility and is on it's onwards journey` (DPD kirjapilt), et see on Ühendkuningriigist lahkunud, ja ajalugu jätkub kohaletoimetava partneri ridadega: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` ja `Duties and Taxes paid` („At customs“ Peekis), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` („Out for delivery“) ja `The parcel has been delivered` („Delivered“). Sulgudes sammuta read kuvatakse olekuna „In transit“.

## DPD tarnevalikud, Pickup-punktid ja ebaõnnestunud kohaletoimetamised

**Predict.** DPD saadab ühetunnise tarneakna SMS-i ja e-kirjaga. See saabub tarnepäeval, kui juht on kaubiku peale laadinud, tavaliselt kella 12:00-ks. Reaalajas kaart kitsendab selle seejärel 15-minutiliseks vahemikuks. Ajavahemikku ennast muuta ei saa.

**Tarne muutmine.** Eelmisel õhtul ja tarnepäeval võimaldab SMS, e-kiri või DPD äpp valida teise päeva, naabri, turvalise koha või DPD Pickup Shopi, või täiendada tarnet kättetoimetamiseks enne 10:30 või enne 12:00, pärastlõunal, või laupäeval või pühapäeval. Kui saatja küsis allkirja, ei pakuta osa neist valikutest. Paki saatmiseks [teisele aadressile](guide:change-delivery-address) võta ühendust poega.

**Ei ole kodus.** DPD proovib automaatselt naabri juures. Selle tingimused määratlevad naabrina kedagi, kes elab või töötab kuni 50 meetri jalutuskäigu kaugusel. Saad eelistatud naabri või turvalise koha ette määrata. Muidu jätab juht kaardi ning saad viitenumbri ja postiindeksiga valida uue kuupäeva, turvalise koha, naabri või Pickup Shopi. DPD lehed ei ütle, mitu katset see teeb. Kui olid kodus ja juht ei tulnud, näitab DPD jälgimisleht, kuhu juht jättis „sorry we missed you“ kaardi, ja lubab valida kordustarne või järeletulemise; samal päeval juht tagasi tulla ei saa. Jälgimine ütleb kohale toimetatud, aga sa ei leia pakki? Kontrolli esmalt oma turvalist kohta ja naabreid, kuna DPD proovib naabri juures automaatselt, ning vaata seejärel [märgitud kohale toimetatuks, kuid kätte saamata](guide:delivered-not-received).

**Pickup-punktid.** DPD-l on üle 6 000 Pickup-punkti, sealhulgas Sainsbury'si, Post Office'i, Co-opi, Morrisonsi, Argosi ja Matalani esindused. Sinna suunatud pakk on tavaliselt järgmisel päeval valmis. Võta kaasa kaks isikut tõendavat dokumenti: fotoga dokument ja midagi sinu aadressiga, näiteks kommunaalarve. DPD jälgimisleht näitab kuupäeva, mis ajaks pead sellele järele tulema; DPD ei avalda kindlat päevade arvu. DPD äpp pakub ka tarnet pakiautomaati.

## DPD pakk jäi tulemata, hilineb või on kahjustatud

**Hilinemised.** DPD tarneajad on hinnangulised. Kui su piirkonnas on viivitus, võib jälgimisleht näidata seda koos uue eeldatava kuupäevaga ning DPD [Service Disruptioni leht](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) kontrollib su postiindeksit. Kui mitu päeva midagi ei liigu, loe [miks jälgimine ei uuene](guide:tracking-not-updating) ja küsi poelt.

**Kadunud või kahjustatud.** Leping DPD-ga on poel, nii et nõude esitab pood. DPD tingimuste kohaselt peab saatja teatama kaotsiminekust või kahjustusest 14 päeva jooksul alates lähetamisest ja esitama nõude aasta jooksul. Hoia pakend alles ja tee fotod. Kadunud paki puhul võib DPD paluda sul allkirjastada kirja, mis kinnitab, et pakk ei jõudnud kunagi kohale.

**Kohale toimetamata.** Paki, mida DPD ei saa kohale toimetada, võib see tagastada vähemalt 5 kalendripäeva möödudes.

**Impordimaksud.** Väljastpoolt Ühendkuningriiki tulevatele pakkidele võib lisanduda käibemaks või tollimaks, mille arve esitab tarneettevõte. GOV.UK ütleb, et see ettevõte hoiab pakki tavaliselt umbes 3 nädalat ja saadab maksmata jätmisel saatjale tagasi.

> DPD ei palu sul kunagi maksta „redelivery fee“ tasu e-kirjas, SMS-is või iMessage'is oleva lingi kaudu. Sõnum e-posti aadressilt või suvaliselt numbrilt saatja „DPD“ asemel on pettus. Edasta kahtlased SMS-id numbrile 7726. DPD ütleb, et saadab nüüd oma teavitusi WhatsAppi kaudu või, kui sa WhatsAppi ei kasuta, SMS-iga, mitte kunagi iMessage'iga, ning tema lingid kasutavad ainult oma saite dpd.co.uk, dpdlocal.co.uk ja dpdgroup.co.uk: sarnased kirjapildid on pettused. Teata kahtlastest e-kirjadest aadressil report@phishing.gov.uk.

## DPD UK kontaktnumber ja klienditeenindus

Seisuga 14. november 2026 on lehel dpd.co.uk kirjas:

- **Telefon:** 0121 275 0500, esmaspäevast reedeni 8:00–18:30, laupäeval 8:00–16:00, pühapäeval 9:00–15:00, välja arvatud riigipühad. DPD prognoosib 5–10-minutilist ooteaega. Hoia pakinumber ja postiindeks käepärast.
- **Vestlus:** [kontaktilehel](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), mis ütleb, et see töötab 24/7; alustamiseks sisesta viitenumber ja tarne postiindeks.
- **DPD äpp:** vestle või helista jälgimiskaardi all olevatest nuppudest; DPD ütleb, et äpist tehtud kõne läheb järjekorra etteotsa.
- **Post:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## Jälgi DPD UK pakke Peekiga

[Peek](/) tunneb ära 14-kohalise DPD numbri, kuid see kuju on mitmel vedajal ühine, nii et Peek küsib seda kasutavatelt vedajatelt, kas nad numbrit tunnevad: kõigepealt DPD UK-lt, kui number algab numbritega `1550` või `1597`, muul juhul esmalt sinu riiki teenindavatelt vedajatelt. Kui DPD UK numbrit tunneb, ütleb vedajarida DPD UK „has this parcel“ ja Peek jälgib seda seal. Kui rida ütleb „not found yet · Peek keeps checking“ või nimetab teist vedajat, vajuta „Change“ ja vali „DPD UK“. Link aadressile track.dpd.co.uk või tracking.dpd.co.uk parameetriga `reference=` või `parcelNumber=` määrab DPD UK kohe. Tellimuse ja pealekorje viiteid, mis nõuavad postiindeksit, ei jälgita.

DPD UK skaneeringutel puudub ajavöönd: Peek loeb neid Ühendkuningriigi aja järgi, kuvab neid sinu ajavööndis ja näitab DPD enda ajalugu. Lehel peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu reaga „Times are in your time zone:“ ja ajavööndi nimega. Staatused säilitavad DPD ingliskeelse sõnastuse ja tühistatud tarne kuvatakse olekuna „Needs attention“. Peek võib sulle staatuse muutumisest teada anda.

DPD ei anna oma skaneeringutele asukohta ning Peek ei loe DPD eeldatavat päeva ega Predicti akent. See jätab välja sinu andmed, viited ja tarnefotod. Peek näitab tarne tellinud poodi kujul „From …“, nii nagu DPD leht seda nimetab, välja arvatud paki puhul, mille saatja andis üle Pickup Shopis: selle sildi tellinud konto ei saatnud pakki (tagastussildil on see pood, kuhu pakk tagasi läheb). DPD võtab numbrid mõne kuu pärast uuesti kasutusse, nii et vana number võib näidata uuemat pakki.

Kui hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel või kuni iga 2 minuti järel (iga 5 minuti järel, kui kontroll avab DPD UK jälgimislehe brauseris) alates kella 6:00 Ühendkuningriigi aja järgi päeval, mil DPD ütleb, et pakk on kohaletoimetamisel, kuni vastab DPD UK enda jälgimisleht; muul ajal kord tunnis. Jälgimisteenuste kaudu kontrollib Peek kord tunnis, pärast vaikset päeva iga 3 tunni järel ja päeval, mil pakk on kohaletoimetamisel, kuni iga 15 minuti järel, samal tingimusel. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. Pärast kaht uudisteta päeva (12 tundi, kui pakk näitab endiselt „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. Selle teavitused võivad katta iga skaneeringu, ainult olulised sammud (tarne, järeletulemine, toll, ebaõnnestunud katsed ja tagastused) või ainult tarnepäeva. See ei saa sinu eest tarnet muuta: kasuta DPD jälgimislehte või äppi.

## Küsimused DPD UK jälgimise kohta

### Kui kaua võtab DPD UK tarne aega?

See sõltub poe valitud teenusest. DPD Next Day eesmärk on järgmine tööpäev; Kanalisaared, Mani saar ja Scilly saared võtavad tavapäraselt kaks päeva.

### Kuidas ma saan oma DPD UK juhti reaalajas jälgida?

Tarnepäeval saadab DPD Predicti SMS või e-kiri sinu ühetunnise akna, juhi nime, sinu koha tema järjekorras ja reaalajas kaardi, mis kitsendab hinnangu 15-minutiliseks vahemikuks.

### Kui kaua hoiab DPD pakki Pickup-punktis või depoos?

DPD UK ei avalda Pickup-punktidele kindlat hoiuaega: jälgimisleht näitab kuupäeva, mis ajaks pead pakile järele tulema. Kui DPD ei saa pakki kohale toimetada, võib see paki saatjale tagasi saata pärast vähemalt 5 kalendripäeva.

### Mis on DPD UK klienditeeninduse telefoninumber?

Helista numbril 0121 275 0500 (esmaspäevast reedeni 8:00–18:30, laupäeval 8:00–16:00, pühapäeval 9:00–15:00, välja arvatud riigipühad), kasuta DPD kontaktilehel 24/7 vestlust oma viitenumbri ja postiindeksiga või helista DPD äpist, et pääseda järjekorra etteotsa.

### Kas DPD kuulub Royal Maili koosseisu?

Ei. DPD UK-d haldab DPDgroup UK Ltd ja see kuulub Geopostile, mis on osa Prantsuse [La Poste](carrier:la-poste) kontsernist.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – pakinumber, teatis, ühetunnine aken, naaber, turvaline koht, Pickup-punktid, isikut tõendavad dokumendid, ebaõnnestunud tarne, kuhu juht kaardi jättis, aadressi muutmine, ettevõte (loetud 8. november 2026)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – telefon, tööajad ja eeldatav ooteaeg, vestlus, äpivestlus ja kõned äpist järjekorra etteotsa (loetud 14. november 2026)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – ühetunnine aken, 15-minutiline vahemik, juhi nimi, tarnevalikud, täiendused enne 10:30 või 12:00, pärastlõuna, laupäev või pühapäev (loetud 14. november 2026)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – jälgimisväljad, järeletulemise tähtaeg, hilinemised, impordimaksud, staatuste sõnastused
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – SMS-i saatjate nimed, pettusehoiatus, 7726, teavitused WhatsAppi või SMS-i kaudu, linkide veebisaidid, report@phishing.gov.uk (loetud 3. detsember 2026)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – teel olles suunamine Pickup-punkti
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – äpi tarnevalikud, pakiautomaat
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – DPD UK ja DPD Local pakid, kõne ja vestlus äpis
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – klient ja saaja, naaber, hinnangud, nõuete tähtajad (loetud 8. november 2026)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – kaebuste tähtajad, vestluse ajad, postiaadress
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – tagastamine 5 kalendripäeva järel (loetud 8. november 2026)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 ja 12:00, saarte tarneajad
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – postiindeksi kontroll mõjutatud piirkondades
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – arve tarneettevõttelt, hoitakse umbes 3 nädalat (loetud 8. november 2026)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – osa La Poste Groupe'ist
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek loeb: numbrid algusega 1550 või 1597, tuvastamine, staatuste sõnastused ja sammud, teated, poe nimi (loetud 8. november 2026)
:::
