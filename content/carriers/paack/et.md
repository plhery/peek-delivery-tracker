---
title: Paack paki jälgimine: tellimuse number, postiindeks, ajad
description: Jälgi Paacki pakki tellimuse numbri ja postiindeksiga: tarneajad, staatuste tähendused, PaackGo Pointid, Evri PK numbrid ja ühinemine Colis Privéga.
slug: paack-paki-jalgimine
published: 2026-12-04
updated: 2026-12-04
---

Paack on veebipoodide viimase miili kullerfirma. Koos Colis Privéga, mis võtab alates 2027. aasta jaanuarist järk-järgult kasutusele Paacki kaubamärgi, tegutseb see Hispaanias, Portugalis, Prantsusmaal, Belgias ja Luksemburgis. Jälgi oma pakki ning vaata eeldatavat tarnepäeva ja ajavahemikku, sisestades Paacki jälgimislehel nii tellimuse numbri (või sildi triipkoodi) kui ka tarneaadressi postiindeksi, või kleebi number ülalolevasse lahtrisse ja vali Paack.

## Paacki jälgimisnumber: kust see leida

Paacki jälgimisleht küsib tellimuse numbrit või paki sildil olevat triipkoodinumbrit koos tarneaadressi postiindeksiga. Enamik Paacki numbreid on poe enda tellimusenumbrid või sildi triipkoodid, nii et neil pole kindlat kuju: otsi poe tellimuse ja saatmise sõnumitest või sildilt. Numbrit pole? Küsi poest või vaata [kuidas leida oma jälgimisnumber](guide:find-tracking-number).

Kindla kujuta võib tellimuse number meenutada teise vedaja numbrit (väljamõeldud näited):

| Tellimuse number | Mille moodi see on |
| --- | --- |
| `123456789AB` | Tähed ja numbrid: mitte ühegi konkreetse vedaja kuju. |
| `12345678` | 8 numbrit: ka Mondial Relay, [Colisweb](carrier:colisweb)i ja Heppneri kuju. |
| `123456789012` | 12 numbrit: ka [FedEx](carrier:fedex)i, MRW, BRT ja teiste kuju. |

Kui pood ütleb, et tellimuse toimetab kohale Paack, kuulub number Paackile olenemata selle kujust.

Vale number või postiindeks annab teate `Order not found. Incorrect order number or postal code.`

## Mida Paacki jälgimisstaatused tähendavad

Paacki leht võtab teekonna kokku nelja sammuga (tellimuse andmed saadud, Paacki jaotuskeskuses, kohaletoimetamisel, kohale toimetatud) ja ajalugu lisab vaheetapid. Peek näitab iga sammu oma sõnadega:

| Peekis | Mida see sulle tähendab |
| --- | --- |
| `Shipment information received` | Pood on saatnud Paackile sinu tellimuse andmed. Paackil pole pakki veel käes. |
| `Shipment collected` | Paacki esimene skannimine pakist tema jaotuskeskuses. |
| `In transit` | Pakk on Paacki käes; see pole veel kulleriga teel. |
| `Courier assigned` | Tarnimiseks on määratud kuller. See ilmub uuesti enne iga uut katset. |
| `Out for delivery` | Kulleri käes, näidatud ajavahemikus. |
| `Delivery attempt failed`, `Delivery issue` | Seekord jäi üle andmata: kuller ei saanud kohale toimetada, või oli sinu PaackGo Point suletud, täis või keeldus pakist. |
| `New delivery attempt scheduled` | Paack proovib uuesti uues näidatud ajavahemikus. Kui Paack määrab selle täpselt ebaõnnestunud katse hetkel, kuulub see selle sammu juurde ja Peek ei näita seda eraldi. |
| `Ready for pickup` | Ootab PaackGo Pointis; Paacki leht näitab sinu viimast järeletulemise päeva. |
| `Delivered` | Kohale toimetatud või PaackGo Pointist välja võetud. |
| `Returning to sender`, `Returned to sender` | Teel tagasi poodi või juba seal tagasi: näiteks õigel ajal välja võtmata, tagasi lükatud või PaackGo Pointis tasumata jäänud. |
| `Shipment exception` | Probleem pakiga, näiteks kahjustus või kadumine PaackGo Pointis: võta poega ühendust. |

## Paacki tarneajad ja PaackGo Pointid

**Ajavahemik.** Paacki leht annab eeldatava tarnepäeva ja ajavahemiku tarneaadressi kohaliku aja järgi. Pärast ebaõnnestunud katset näitab see uue katse ajavahemikku.

**PaackGo Points** on Paacki väljastuspunktid. Kui pakk on kohal, näitab Paacki leht punkti nime ja aadressi, sinu viimast järeletulemise päeva, kättesaamiskoodi ja QR-koodi. Kui sa sellele õigel ajal järele ei lähe, liigub see poodi tagasi.

## Paacki pakk hilineb, jäi kätte saamata või on kahjustatud

Ostsid poest, mitte Paackilt, seega tagasimaksed, tagastused ja tühistamised käivad poe kaudu:

- **Hilineb või seisab paigal:** vaata [miks jälgimine ei uuene](guide:tracking-not-updating), seejärel küsi poest.
- **Poodi tagastatud või pole jälgimisnumbrit:** küsi poest.
- **Kadunud või kahjustatud:** võta poega ühendust.
- **Kohale toimetatud, aga pakki pole:** küsi leibkonnalt ja naabritelt, seejärel poest. Rohkem leiad juhendist [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

## Paacki paki jälgimine Peekiga

[Peek](/) nimetab kohe Paacki numbrite puhul, kus on `PK` ja 18 numbrit — see on number pakkidel, mida Paack tarnib Evri Internationali jaoks — ja jälgib neid ilma postiindeksita. Kohe nimetab Peek Paacki ka sildinumbri puhul, mis koosneb `5340`-st ja veel 14 numbrist või `94501369`-st ja veel 15 numbrist ning esineb Paacki pakkidel. SHEINi pakinumbri puhul (`C` või `E`, kuuekohaline kuupäev aasta, kuu, päev ja veel 8 numbrit) paneb "Change" Paacki jaotisesse "Fits this number". Paacki teistel numbritel pole oma kuju ja Peek ei saa Paackilt küsida, kas see mõnda tunneb. Mis tahes muu tähtedega number jääb tavaliselt vedajata ("Peek looks it up when you track"); ainult numbritest koosnev kood võidakse pakkuda mõnele teisele sama kuju kasutavale vedajale. Vajuta "Change" ja vali Paack, või kleebi link Paacki jälgimislehele parameetriga `tracking_number=` aadressilt mydeliveries.paack.app või paack.co/shipments/tracking.

Seejärel täida "Delivery postcode". See on märgitud valikuliseks, kuna `PK` number seda ei vaja, kuid teisi tellimusi näitab Paack ainult sellega ja lingis olevat postiindeksit ei kasutata. Ilma postiindeksita `PK` numbrit jälgitakse Evri Internationali kaudu; koos sellega küsib Peek esmalt Paacki enda lehelt ja läheb tagasi Evri Internationali juurde, kui Paack paari ei leia või ei vasta. Kui oled varem postiindeksi sisestanud, pakub Peek seda välja all ("Use …") paki lisamisel ja jaotises "Change carrier". Paack vastab ainult siis, kui mõlemad klapivad, nii et vale paar näib tundmatu numbrina. Postiindeks saadetakse Paackile ja vajadusel jälgimisteenustele. Peek kirjutab numbri suurtähtedega ja eemaldab tühikud, punktid ja sidekriipsud: kui midagi ei ilmu, proovi ka Paacki lehte täpselt kirjapandud numbriga.

Näed staatust, ajalugu ning eeldatavat päeva ja ajavahemikku tarneaadressi kella järgi (Kanaari saarte aeg 35 või 38-ga algavatele postiindeksitele). Ajaloo ajad on sinu ajavööndis: aadressil peektracker.com ning iPhone'i ja Androidi äppides nimetab selle all olev rida vööndi ("Times are in your time zone: …"). PaackGo Pointis peaks Peek näitama selle nime ja aadressi (päris pakil pole veel nähtud), kuid mitte kunagi kättesaamiskoodi, QR-koodi ega tähtaega: nende jaoks ava Paacki leht. Sammud kuvatakse Peeki enda sõnadega; PaackGo Pointist järeletulemine kuvatakse olekuna "Delivered". Paack ei anna oma skannimistele asukohta ega nimeta teist vedajat, nii et Peek ühtki teist ei jälgi. `PK` numbri puhul tuleb ajalugu siiski Evri Internationali jälgijast, selle sõnastuse ja kohtadega. Poe nimi jäetakse välja ja sinu aadressi ei näidata; sinu nimi on näha jaotises "Recipient" sinu enda paki lehel, mitte kunagi jagatud lingil. Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, käivad kontrollid kuni iga 10 minuti järel või iga 2 minuti järel päeval, mil Paack skannib paki kohaletoimetamisel olevaks, alates kella 6.00 kohaliku aja järgi või, kui Paack annab ajavahemiku, pool tundi enne selle algust, seni kuni Paacki või Evri enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Peek võib sind teavitada iga skannimise, oluliste sammude või ainult tarnepäeva kohta. Pärast kaht päeva ilma uudisteta (12 tundi, kui pakk näitab endiselt "Label created" või "Received by carrier") kontrollib Peek kord tunnis ja iga 6 tunni järel pärast seitset päeva ilma uudisteta olekus "Label created". Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes.

## Küsimused Paacki jälgimise kohta

### Kuidas ma kontrollin oma Paacki tarne ajavahemikku?

Sisesta tellimuse number ja tarneaadressi postiindeks Paacki jälgimislehel (või lisa mõlemad Peeki): Paack kuvab eeldatava tarnepäeva ja kohaliku ajavahemiku ning uuendab seda, kui määratakse uus katse.

### Miks küsib Paack minu postiindeksit ja miks see ütleb "Order not found"?

Paack käsitleb tellimuse numbrit ja tarneaadressi postiindeksit paarina — kui kumbki on vale või kuulub teisele aadressile, tagastab Paack `Order not found`. Ilma postiindeksita jälgitakse Peekis ainult `PK` + 18-kohalisi numbreid (Evri Internationalilt).

### Mida tähendab, kui Paack määrab tarne uuele ajale?

Pärast ebaõnnestunud kodutarne katset (`Delivery attempt failed`) või suletud/täis PaackGo Pointi (`Delivery issue`) kavandab Paack uue tarnekatse ja uuendab eeldatavat ajavahemikku oma jälgimislehel.

### Kuidas töötab PaackGo Pointist kättesaamine?

Kui pakk jõuab olekusse `Ready for pickup`, loetleb Paacki jälgimisleht PaackGo Pointi nime ja aadressi, sinu viimase järeletulemise päeva, kättesaamiskoodi ja QR-koodi. Pärast tähtaega seisma jäänud pakid tagastatakse poodi.

### Mis on Paack ja kuidas see on seotud Colis Privéga?

Paack on e-kaubanduse viimase miili vedaja, mis ühines Colis Privéga 2026. aasta suvel, et tegutseda ühtse Paacki kaubamärgi all, mida võetakse järk-järgult kasutusele alates 2027. aasta jaanuarist Prantsusmaal, Belgias, Luksemburgis, Hispaanias ja Portugalis. Seni jätkuvad Colis Privé sõnul tarne ja jälgimine tavapäraselt: jälgi oma pakki selle vedaja juures, kelle pood nimetab.

:::sources
- [Colis Privé: Colis Privé and Paack unite under one brand: Paack](https://colisprive.fr/en/blog/colis-prive-and-paack-unite-under-one-brand-paack/) – 16. oktoober 2026: koos alates 2026. aasta suvest, üks kaubamärk alates 2027. aasta jaanuarist, viis riiki, tarne ja jälgimine nagu tavaliselt
- [Universal Parcel Scraper: Paack](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/paack) – tellimuse number või sildi triipkood postiindeksiga, ei leitud teade, numbrikujud, sammud ja Peeki salvestatav sõnastus, tarnevahemik, PaackGo Points
:::
