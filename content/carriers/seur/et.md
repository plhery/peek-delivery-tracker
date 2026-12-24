---
title: SEUR paki jälgimine: numbrid, olekud ja Pickup punktid
description: Jälgi SEUR-i pakki Hispaanias: numbri kuju, mida SEUR-i hispaaniakeelsed olekud tähendavad, Pickup punktid, ebaõnnestunud kättetoimetamised ja tugi.
slug: seur-paki-jalgimine
published: 2026-11-29
updated: 2026-12-25
---

SEUR on Hispaania paki- ja kiirkullerfirma, mis kuulub Geoposti kontserni, mis haldab ka DPD-d. Pakki saab jälgida ilma kontota SEUR-i miSEUR jälgimislehel aadressil seur.com, SEUR-i jälgimislingiga või kleepides numbri ülalolevasse kasti.

## SEUR-i jälgimisnumber: kuidas see välja näeb ja kust seda leida

SEUR-i numbrid on tavaliselt 14- või 21-kohalised ning töötab ka 7-kohaline kood:

| Kuju (väljamõeldud) | Mis see on |
| --- | --- |
| `19999999999980` | 14 numbrit |
| `739204815620374815264` | 21 numbrit |
| `7392048` | 7 numbrit |

Vaata poe saatmiskirja või oma tellimuse lehte. Pole üldse numbrit? Vaata [kuidas oma jälgimisnumbrit leida](guide:find-tracking-number).

Neliteist numbrit sobivad ka DPD-le, BRT-le ja teistele, seega kontrolli poe e-kirjast, millist vedajat seal nimetatakse.

## Mida SEUR-i jälgimisolekud tähendavad

SEUR-i jälgimisleht on hispaania ja inglise keeles. Allolevad olekud on hispaaniakeelsed suurtähtedega tekstid täpselt nii, nagu SEUR neid kirjutab.

| SEUR-i olek | Mida see sinu jaoks tähendab |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Saatja on saadetise loonud. SEUR-il pole pakki veel käes. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Pealekorje on broneeritud: SEUR-il pole pakki veel käes. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Broneeritud pealekorjet on muudetud. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kulleril on pealekorje päevaringis (*REPATIDOR* on SEUR-i kirjaviis). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kuller ei saanud seda peale võtta: saatja oli suletud või ära. See ei ole sulle ebaõnnestunud kättetoimetamine: Peek näitab endiselt „Label created“. |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kuller võttis paki peale: see on SEUR-i käes. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Saatja viis selle SEUR Pickup punkti, kust SEUR selle peale korjab. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR võttis selle vastu oma lähtedepoos ja see on teel. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Teel depoosse, mis sinu piirkonnas kohale toimetab. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | Sinu piirkonda teenindavas depoos, kättetoimetamisring on alles ees: pole veel kättetoimetamisel, seega Peek näitab „In transit“ (*EN ENVÍO* on SEUR-i kirjaviis). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Kättetoimetamispäev on kokku lepitud. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Viivitus: kättetoimetamine võib toimuda plaanitust hiljem. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Täna kättetoimetamisel. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Kättetoimetamisel, teisest riigist tuleva või teise riiki mineva paki puhul. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Ebaõnnestunud kättetoimetamine: kedagi polnud kohal või koht oli suletud. Saad uue aja broneerida. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Kättetoimetamata: kohaletoimetamise aadress on vale. Peek näitab „Delivery attempted“. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Kättetoimetamata: aadress on vale või aegunud. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Kättetoimetamata: soovitud SEUR Pickup punkt ei saanud pakki vastu võtta. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Valmis kättesaamiseks SEUR Pickup punktist. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Kohale toimetatud. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Naabrile üle antud. |

Viivitusteade ei anna põhjust ega kestust. Tollist läbi minevad pakid näitavad enne kättetoimetamist ka tollietappe, näiteks tolli saabumist ja tollivormistust.

## SEUR-i kohaletoimetamine, Pickup punktid ja ebaõnnestunud kättetoimetamised

**Ebaõnnestunud kättetoimetamine.** Jälgimine näitab `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` ja saad uue aja broneerida. Kui kohaletoimetamine viiakse üle SEUR Pickup punkti, näed `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup punktid ja pakiautomaadid.** SEUR-il on tuhandeid Pickup kauplusi ja pakiautomaate; leia üks aadressilt seur.com. Kui pakk on seal kohal, näitab jälgimine `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, ja pärast poest kättesaamist `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Kui soovitud Pickup punkt ei saanud pakki vastu võtta, ütleb jälgimine `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Kui pakiautomaat ei saanud seda vastu võtta, tähendab `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.`, et pead valima teise punkti.

## SEUR-i pakk hilineb, on kadunud või kahjustatud

SEUR annab sama vastuse „ei leitud“ nii liiga uue saadetise kohta, mida veel ei kuvata, kui ka numbri kohta, mida ta ei tunne, seega anna uuele saadetisele veidi aega. Kui numbrit ikka ei leita, küsi saatjalt, kas pakk on üle antud. Oodatav päev on möödas? Vaata [jälgimine, mis ei uuene](guide:tracking-not-updating).

Kes tegutseb: kui ostsid veebist, alusta poest. EL-i reeglite järgi vastutab müüja sinu kauba kahjustumise eest kuni selle kättesaamiseni.

Märgitud kohale toimetatuks, aga pole sinu käes? Kui jälgimine ütleb `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, küsi esmalt naabritelt; vaata [kohale toimetatud, aga kätte saamata](guide:delivered-not-received).

## SEUR-i klienditeenindus

SEUR-i klienditeenindusega ühenduse võtmiseks ava miSEUR-i tugiala aadressil seur.com.

> 2021. aasta veebruaris hoiatas Hispaania riiklik küberturvalisuse instituut INCIBE SEUR-i nime kasutavate võlts-SMS-ide eest: link viis SEUR-i saidi koopiale, mis küsis kaardiandmete varastamiseks väikest makset. Selle nõuanne: ära ava linki, trüki paki kontrollimiseks SEUR-i aadress ise brauserisse ja kui oled oma kaardiandmed sisestanud, võta võimalikult kiiresti ühendust oma pangaga. 11. detsembril 2026 kinnitas SEUR, et keegi oli loata pääsenud ligi isikuandmetele: see võib puudutada nimesid, postiaadresse, telefoninumbreid ja e-posti aadresse ([SEUR-i teade, hispaania keeles](https://www.seur.com/es/informacion-servicios/)). Raha või andmeid küsiv võltssõnum võib seetõttu tunduda tavalisest usutavam.

## SEUR-i pakkide jälgimine Peekiga

[Peek](/) küsib 21-kohaliste numbrite kohta otse SEUR-ilt. 14-kohaliste numbrite puhul küsib see korraga tõenäolistelt vedajatelt, Hispaania ja Portugali lugejate puhul ka SEUR-ilt. Näed „Checking tracking services…“ ja seejärel „SEUR has this parcel.“, kui pakki tunneb ainult SEUR; muul juhul vajuta „Change“ ja vali SEUR. Tee sama 7-kohalise numbriga: SEUR taaskasutab neid, seega Peek ei küsi sellise kohta SEUR-ilt omal algatusel. Töötab ka miSEUR-i või reaalajas jälgimise link parameetriga `tracking=` ning postiindeksit pole vaja. 21-kohalist numbrit, mille 13.–15. number on `000` ja mille viimane number sobib ka Australia Posti kontrollnumbriks, peetakse [Australia Posti](carrier:australia-post) omaks: vali SEUR nupuga „Change“.

Peek näitab olekut, ajalugu ja kaalu. SEUR ei anna oma skaneeringutele asukohta, seega ei ilmu kaardile midagi. SEUR-i skaneerimisaegadel pole usaldusväärset ajavööndit, seega loeb Peek neid Madridi ajas ja näitab SEUR-i enda ajalugu. Mitmepakilisi saadetisi jälgitakse ainult teiste jälgimisteenuste kaudu. Saad lasta end teavitada, kui olek muutub.

## Küsimused SEUR-i jälgimise kohta

### Miks SEUR-i jälgimine ei tööta?

Saadetis võib olla liiga uus: SEUR annab sama vastuse „ei leitud“ hiljutise saadetise puhul nagu tundmatu numbri puhul. Kui see kestab, küsi saatjalt, kas pakk on üle antud.

### Mida tähendab SEUR-i viivitusteade?

SEUR on märkinud viivituse ja kättetoimetamine võib toimuda plaanitust hiljem; põhjust ega kestust ei anta. Peek hoiab paki samas etapis, kus see oli enne teadet. Oota järgmist skaneeringut ja kui oodatav päev möödub, võta ühendust SEUR-i või poega.

### Kas SEUR on sama mis DPD?

Mitte päris: SEUR on üks Geoposti kontserni tarnebrände DPD kõrval.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR kontserni tarnebrändide seas koos DPD-ga
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – kiirvedu Hispaanias, Pickup kauplused ja pakiautomaadid
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – müüja vastutab kahjustuste eest kuni kauba kättesaamiseni
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (hispaania keeles)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – 2021. aasta veebruari hoiatus: võlts-SMS, väike makse, kaardiandmed, aadressi käsitsi sisestamine, pangaga ühenduse võtmine
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – otsing ilma kontota, jälgimine hispaania ja inglise keeles, numbrikujud, olekud ja etapid, vastus „ei leitud“, tugileht, mida Peek loeb
:::
