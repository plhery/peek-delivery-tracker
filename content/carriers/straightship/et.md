---
title: Straightship paki jälgimine: STRTD numbrid, staatus ja tarne
description: Jälgi Straightshipi pakki Kanadas (STRTD, STRCA, STSH): mida tähendavad ReadyForShipping ja „delivered before 9:00pm“, toll ja klienditugi.
slug: straightship-paki-jalgimine
published: 2026-10-23
updated: 2026-11-27
---

Jälgi Straightshipi pakki Kanadas, kleepides oma `STRTD`-, `STRCA`- või `STSH`-jälgimisnumbri ülalolevasse kasti või aadressile [straightship.com](https://www.straightship.com/new/). Briti Columbias Burnabys asuv Straightship, kelle partnerite hulgas on SHEIN, toimetab kohale oma juhtidega (selle väitel katavad üle 85 tarnekeskuse 95% Kanada elanikkonnast); eira maha jäävat kokkuvõtet `ReadyForShipping` ja järgi ajaloo uusimat rida (kõik ajatemplid on UTC-s) või võta pärast ebaõnnestunud katset ühendust numbril +1 (800) 452-3304 / SS@straightship.com.

## Straightshipi jälgimisnumber: kuidas see välja näeb

Straightship ei avalda numbrivormingut. Peeki tuntavad numbrid näevad välja sellised, väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `STRTD482910573` | STRTD ja 9 numbrit. |
| `STRTD4829105736491827` | STRTD ja 16 numbrit (esineb ka 17). |
| `STRCA4829105736498` | STRCA ja 13 numbrit. |
| `STSHYW48291057364` | STSH, kaks tähte ja 11 numbrit. |

Väiketähed ja tühikud ei loe Peekis. Straightshipi jälgija vastab tundmatule numbrile `No results found!`: kontrolli numbrit poe e-kirjast. Ei leia numbrit üldse? Vaata, [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number), ja SHEIN-i tellimuse puhul [SHEIN-i tellimuste jälgimist](guide:shein-orders).

## Straightshipi jälgimisstaatuste selgitus

Straightshipi jälgija on inglise keeles. See näitab kokkuvõtet väljaga „Package Status“ ajaloo kohal, kus on iga skaneeringu aeg, staatus ja linn. Tavapärased read ligikaudses järjekorras:

| Straightship ütleb | Mida see sulle tähendab |
| --- | --- |
| `Package information is created in the system` | Pood tegi sildi. Pakk ei ole veel Straightshipi käes: see on endiselt müüja käes või teel Aasiast. |
| `Package Received with Origin Scan warehouse` | Straightshipi esimene skaneering Kanadas koos linna ja provintsiga. |
| `Package is received at a Straightship station` | Pakk jõudis ühte Straightshipi depoosse. Vanematel lehtedel seisab `Arrived at Facility`. |
| `Package arrived at transit station` | Transiitdepoos, teel sinu kohalikku depoosse. |
| `Package is in transit to a Straightship station` | Teel depoode vahel, enne seda, mis kohale toimetab. |
| `Loading` | Laaditakse depoos enne tarneringi. Võib ilmuda kaks korda sekundite vahega. |
| `Package will be delivered before 9:00pm` | Täna kohaletoimetamisel. Kohaletoimetamine või katse toimub samal päeval. |
| `Attempted Delivery` | Juht proovis, aga ei saanud kohale toimetada. |
| `Shipment delayed` | Hilineb. Straightship ei anna jälgijas põhjust. |
| `Delivered` | Kohale toimetatud koos linna ja provintsiga. |
| `Package is being returned to shipper` | Teel tagasi müüja juurde. |

Kaks ebaõnnestunud katse rida ütlevad, mida teha. `An attempt was made to deliver your package-consignee closed (please e-mail SS@straightship.com to make arrangement)` tähendab, et aadressil oli suletud; sama rida tekstiga `unable to leave package at safe location` sõnade `consignee closed` asemel tähendab, et juht ei leidnud turvalist kohta paki jätmiseks. Mõlemad paluvad saata Straightshipile e-kiri järgmise tarne kokkuleppimiseks.

Kolm asja ajavad inimesi segadusse:

- **Kokkuvõte jääb maha.** „Package Status“ võib püsida olekus `ReadyForShipping` (või `Ready For Shipping`), samal ajal kui pakk liigub depoode vahel. Loe ajalugu: loeb selle uusim rida. Hilisemad väärtused on `Shipped`, `Delivered` ja `ReturnedToSender`.
- **„In progress“ ei tähenda kohaletoimetamisel.** `Delivery is in progress` ja `Your order is in Progress` ilmuvad pärast ära jäänud tarnet, vahel päevi hiljem ja enne tagastamist. Kirjuta Straightshipile, kui neid näed.
- **Ajad on UTC-s.** Jälgija teatab ajaloo all, et kõik ajad on Coordinated Universal Time'is. Õhtune skaneering Kanadas näitab seetõttu järgmise päeva kuupäeva.

Tagastamisel olev pakk võidakse depoos siiski uuesti skaneerida ja uuesti kohaletoimetamisele saata: `Package is being returned to shipper` ei ole alati viimane rida.

## Straightshipi tarne Kanadas: kes paki toob

Straightshipi jälgija on mõeldud Kanadale: selle pealkiri on „Canada B2C Shipment Tracking“. Straightship ütleb, et tema enda tarnevõrk katab 95% Kanada elanikkonnast üle 85 tarnekeskusega, ja kohaletoimetamise rida lubab tarnet enne kella 21. See toimetab kohale ka Hiina logistikaettevõtte [JS Express](carrier:js-express) pakke: JS Expressi jälgimine näitab Straightshipi skaneeringuid Kanadas, ja kui JS Expressi kirjes on `STRTD`- või `STRCA`-number, küsib Peek ka Straightshipilt.

Pakkidele, mille see toob Kanadasse USA-st, pakub Straightship erinevaid viimase miili vedajate variante: oma võrk, [Canada Post](carrier:canada-post) või [UPS](carrier:ups), lisaks [Purolator](carrier:purolator) oma ingliskeelsel lehel, aga FedEx hiinakeelsel lehel. Milline neist, sõltub saadetisest. Straightship ütleb, et see teenus toimetab kohale 6 kuni 10 päevaga ja tollib 24 tunniga. Selle jälgija näitab ainult Straightshipi enda depoosid ega nimeta muud vedajat ega teist numbrit.

Straightship ei avalda reegleid selle kohta, mitu katset ta teeb, kas jätab teatekaardi või kui kaua hoiab kohaletoimetamata pakki depoos. Küll aga ütleb ta:

- **Pärast ebaõnnestunud katset** kirjuta aadressile SS@straightship.com koos oma jälgimisnumbriga, nagu jälgija rida palub.
- **Aadressi või telefoninumbri muutmiseks** kasuta kontaktivormi ja vali „Address and/or contact details update“.
- **Tarnetõend**: jälgija näitab uusimat staatust ja tarnefotot, kui see on saadaval („and POD image (Where available)“).

## Toll Aasiast tulevale Straightshipi pakile

Straightship teeb tollivormistuse ettevõtetele, kellele ta veab, ja selle hiinakeelne teenuste leht ütleb, et see saab Kanadas maksud sisse nõuda (`DDU`). Kui sinult küsitakse Straightshipi paki eest tasu, kontrolli esmalt müüjalt. SHEIN ütleb, et kõik tema tellimused Kanadasse toimetatakse tasutud tollimaksuga, ilma tollitasudeta sinu jaoks. Teised jälgijad võivad enne esimest skaneeringut Kanadas näidata `Customs Released`; Straightshipi enda jälgija seda ei tee. Enne seda esimest skaneeringut võib ajaloos ilmuda ka `Customs Held For Examination`, kuni toll pakki kontrollib, või `Customs Rejected`, mis ei tähenda alati lõppu: ühe Peeki jälgitud paki puhul kontrollis toll seda ja vabastas kahe päeva pärast. Peek näitab mõlemat rida olekuna „At customs“; kui kumbki püsib päevi, küsi müüjalt.

Tasutav summa sõltub väärtusest ja kauba päritolust. Kulleriga ei maksta midagi kuni 20 CAD Hiinast või mis tahes muust riigist peale USA ja Mehhiko, ning sellest üle tollimaks ja maksud. USA-st või Mehhikost ei maksta midagi kuni 40 CAD, ainult maksud kuni 150 CAD ning tollimaks ja maksud sellest üle.

Kulleriga saabuva paki puhul lubab Canada Border Services Agency (CBSA) kulleril sinu nimel tolli ja maksud arveldada. CBSA ütleb, et kuller võtab sinuga ühendust, et korraldada makse enne tarnet, ja hoiab pakki kinni, kuni sa maksad, ning et kulleri tollivormistustasud on tollist ja maksudest eraldi ega kuulu CBSA kontrolli alla. CBSA ei võta sinuga kunagi ühendust telefoni, SMS-i ega e-posti teel, et küsida sinu Social Insurance Numberit või kaardinumbrit: selline sõnum on pettus. Mida võid võlgneda, erandid ja tagasimaksed on juhendis [tollis kinni peetud pakid](guide:customs).

## Straightshipi pakk ei saabu, on kadunud või tagastatud

**Kes tegutseb.** Straightshipi kliendid on müüjad ja platvormid, kes sellega saadavad, ning see ei avalda saajatele nõudeteed. Tagasimakse või uue paki saamiseks pöördu poe poole; SHEIN-i puhul vaata [SHEIN-i tellimuste jälgimine](guide:shein-orders).

**Kinni enne Kanadat.** `Package information is created in the system` ilma millegita selle järel tähendab, et pakk pole veel Kanadas Straightshipini jõudnud. See võib endiselt olla teel Aasiast. Küsi müüjalt, millal see saadeti; vaata [paki jälgimine Hiinast](guide:tracking-from-china).

**Kanadas uuendusi pole.** Kui pärast depooskaneeringut ei liigu mitu päeva midagi või ilmub `Shipment delayed`, kasuta Straightshipi kontaktivormi valikuga „Delivery Status Enquiry“. Rohkem juhendis [miks jälgimine enam ei uuene](guide:tracking-not-updating).

**Märgitud kohaletoimetatuks, aga pakki pole.** Otsi tarnefotot Straightshipi jälgijast (seda pole alati), seejärel kontrolli naabritelt, maja postiruumist ja turvalistest kohtadest ukse ümber. SHEIN lisab, et harvadel juhtudel näidatakse pakki kohaletoimetatuna kuni 48 tundi enne selle saabumist. Seejärel kasuta vormis valikut „Delivered Order Not Received“ ja teavita müüjat; SHEIN-i tellimuse puhul otsi jaotisest Minu tellimused nuppu „Parcel Delivered, Not Received“, mis algatab tagasimaksetaotluse. Vaata [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

**Tagastatud.** `Package is being returned to shipper` tähendab, et see läheb tagasi müüjale. Palu müüjal raha tagastada või pakk uuesti saata; vaata [saatjale tagastatud](guide:returned-to-sender).

## Straightshipi kontaktnumber ja klienditeenindus

Seisuga 14. november 2026 loetleb Straightship:

- **Telefon**: +1 (800) 452-3304, esmaspäevast reedeni 08:00–21:00 ja laupäeval 08:00–16:00, Eastern time.
- **E-post**: SS@straightship.com, aadress ebaõnnestunud tarnekatsete ridadelt.
- **Kontaktivorm**: [kontaktilehel](https://www.straightship.com/new/contact.html), jälgimisnumber on kohustuslik. Straightship palub vastuse jaoks arvestada 2 tööpäevaga.

Tellimuse enda, tagasimakse või tagastuse jaoks võta ühendust müüjaga.

## Straightshipi paki jälgimine Peekiga

[Peek](/) tunneb Straightshipi kohe ära ülaloleva kujuga `STRTD`- või `STRCA`-numbrist, mida ei jaga ükski teine vedaja tema kataloogis. `STSH`-numbrist ei saa ta kohe, sest osa sobib ka Colis Privé numbritega: Peek küsib Straightshipilt, kas pakk on tal olemas, ja valib selle, kui on. Kui Straightship ei ilmu, puuduta „Change“ ja vali see jaotisest „Fits this number“. Kleepida saab ka straightship.com-i jälgimislingi (`/track-your-shipment/tracking-id/` ja number). Peek jälgib Straightshipiga ainult neid kujusid: kui valid muu numbri jaoks „Change“ kaudu Straightshipi, ütleb Peek, et see „doesn’t issue numbers like this one“. Teise kujuga Straightshipi numbri jaoks kasuta Straightshipi enda jälgijat.

Peek loeb Straightshipi enda jälgijat ning näitab staatust, ajalugu koos iga skaneeringu linna ja provintsiga ning tarneaega. See loeb jälgija ajad UTC-na, nagu jälgija ütleb, ja näitab neid sinu seadme ajavööndis; lehel peektracker.com ning iPhone'i ja Androidi rakendustes lõpeb ajalugu tekstiga „Times are in your time zone:“ ja selle nimega. `Package will be delivered before 9:00pm` loetakse kohaletoimetamisel olevaks, katsete read ebaõnnestunud katseteks ja `Delivery is in progress` teel olevaks. Peek ei näita eeldatavat tarnekuupäeva ning jätab välja kliendiviite ja tarnefoto: vaata neid Straightshipi jälgijast. Kuna Straightship ei nimeta muud vedajat, jälgib Peek Straightshipi numbrit lõpuni.

Kui sul on pakk avatud, või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel, või iga 2 minuti järel alates kell 6.00 Vaikse ookeani aja järgi päeval, mil Straightship skaneerib paki kohaletoimetamisele, sealhulgas õhtused tarned, niikaua kui Straightshipi enda jälgija vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast vaikset päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Pärast kaht uudisteta päeva (12 tunni pärast, kui pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes. See saab sind teavitada valikutega „Every scan“, „Important steps“ või „Delivery only“. See ei saa sinu eest Straightshipi ega müüjaga ühendust võtta.

## Küsimused Straightshipi jälgimise kohta

### Miks ütleb Straightship endiselt ReadyForShipping?

Straightshipi kokkuvõte „Package Status“ võib jääda olekusse `ReadyForShipping` (või `Ready For Shipping`) isegi siis, kui pakk liigub Kanadas läbi depoode. Loe alati kõige uuemat ajatempliga skaneeringut allolevas ajaloos (ajad on UTC-s).

### Mida tähendab „Package will be delivered before 9:00pm“?

Sinu pakk on täna Straightshipi juhiga kohaletoimetamisel ning kohaletoimetamine või katse toimub samal päeval. Pärast ebaõnnestunud katset (`consignee closed` või `unable to leave package at safe location`) saada e-kiri aadressile SS@straightship.com koos jälgimisnumbriga, et uus tarne kokku leppida.

### Kas Straightship on usaldusväärne?

Jah. Straightship Solutions Limited asub Briti Columbias Burnabys, loetleb üle 85 tarnekeskuse, mis katavad 95% Kanada elanikkonnast, teeb koostööd SHEIN-i, Canada Posti, FedExi, COSCO ja YTO-ga ning pakub tuge numbril +1 (800) 452-3304 (E–R 08:00–21:00, L 08:00–16:00 ET).

### Kui kaua Straightshipi tarne aega võtab?

Straightship annab 6 kuni 10 päeva (tollivormistusega 24 tunni jooksul) oma USA–Kanada teenusele ega avalda kindlat veoaega Aasiast — jälgi poe tellimuse hinnangut, kuni ilmub `Package will be delivered before 9:00pm`.

### Kes toimetab Straightshipi pakid kohale?

Straightshipi enda juhid üle kogu Kanada, nagu jälgijas näha; USA-st Kanadasse saadetiste jaoks loetleb Straightship viimase miili valikutena ka Canada Posti, UPS-i ja Purolatori (või hiinakeelsel teenuste lehel FedExi).

:::sources
- [Straightship: Home](https://www.straightship.com/new/) – Aasiast Põhja-Ameerikasse, oma autopark, jälgimiskast, POD-foto, partnerid, telefon, e-post, tööajad (loetud 14. novembril 2026)
- [Straightship: About](https://www.straightship.com/new/about.html) – uksest ukseni Aasiast Põhja-Ameerikasse
- [Straightship: Services](https://www.straightship.com/new/services.html) – oma võrk, mis katab 95% Kanada elanikkonnast; USA–Kanada teenus 6 kuni 10 päevaga, toll 24 tunniga, viimase miili valikud oma võrk, Canada Post, Purolator või UPS; tollivormistus
- [Straightship: 服务 (services, Chinese)](https://www.straightship.com/new/cn/services.html) – sama USA–Kanada teenus oma võrgu, Canada Posti, FedExi või UPS-iga viimasel miilil
- [Straightship: Resources](https://www.straightship.com/new/resources.html) – üle 85 tarnekeskuse, üle 500 000 Amazoni paki päevas, Walmart ja Costco (loetud 14. novembril 2026)
- [Straightship: Contact](https://www.straightship.com/new/contact.html) – pöördumise põhjused, jälgimisnumber kohustuslik, 2 tööpäeva (loetud 14. novembril 2026)
- [Straightship: Privacy Policy](https://www.straightship.com/new/privacy.html) – Straightship Solutions Limited, Burnaby
- [CBSA: Importing casual goods by courier](https://www.cbsa-asfc.gc.ca/import/courier/lvs-efv/prsn-eng.html) – kullerid arveldavad tolli ja maksud, tollivormistustasud väljaspool CBSA kontrolli
- [CBSA: Protect yourself against fraud](https://www.cbsa-asfc.gc.ca/security-securite/pyaf-pvcf-eng.html) – kuller korraldab makse enne tarnet ja hoiab pakki kinni, ei küsita SIN-i ega kaarti
- [CBSA: Low-value shipment thresholds](https://www.cbsa-asfc.gc.ca/services/cusma-aceum/lvs-efv-eng.html) – kulleriga: 20 CAD teistest riikidest, 40 CAD ja 150 CAD USA-st ja Mehhikost
- [SHEIN Canada: Are there any additional fees for customs?](https://ca.shein.com/faq/detail?id=2307) – Kanadasse suunduvad tellimused tasutud tollimaksuga
- [SHEIN Canada: My order is marked as delivered, but I haven't received it](https://ca.shein.com/faq/detail?id=2362) – märgitud kohaletoimetatuks kuni 48 tundi varem, Parcel Delivered, Not Received
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek näitab, numbrikujud, skaneeringute sõnastused, UTC märkus, kokkuvõtte väärtused, `Customs Released` teistes jälgijates, kahe päeva pärast vabastatud tollipeatused, üleandmine JS Expressilt
:::
