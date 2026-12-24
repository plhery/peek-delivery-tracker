---
title: SEUR csomagkövetés: számok, státuszok és Pickup pontok
description: Kövess SEUR-csomagot Spanyolországban: a szám formátuma, a spanyol SEUR-státuszok jelentése, Pickup pontok, sikertelen kézbesítések és ügyfélszolgálat.
slug: seur-csomagkovetes
published: 2026-11-29
updated: 2026-12-25
---

A SEUR spanyol csomag- és expresszfutár-szolgáltató, a DPD-t is működtető Geopost-csoport része. Fiók nélkül is követhető a SEUR miSEUR követőoldalán a seur.com címen, egy SEUR-követési hivatkozással vagy a szám fenti mezőbe illesztésével.

## SEUR csomagkövetési szám: hogyan néz ki és hol találod

A SEUR-számok általában 14 vagy 21 számjegyből állnak, és egy 7 számjegyű kód is működik:

| Forma (kitalált) | Mi ez |
| --- | --- |
| `19999999999980` | 14 számjegy |
| `739204815620374815264` | 21 számjegy |
| `7392048` | 7 számjegy |

Nézd meg a webáruház szállítási e-mailjét vagy a rendelési oldaladat. Egyáltalán nincs számod? Lásd: [hogyan találd meg a csomagkövetési számod](guide:find-tracking-number).

A tizennégy számjegy a DPD-re, a BRT-re és másokra is illik, ezért ellenőrizd, melyik futárt nevezi meg az áruház e-mailje.

## Mit jelentenek a SEUR követési státuszai

A SEUR követőoldala spanyolul és angolul érhető el. Az alábbi státuszok spanyol nyelvűek, csupa nagybetűvel, pontosan úgy, ahogy a SEUR írja őket.

| SEUR státusza | Mit jelent számodra |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | A feladó létrehozta a küldeményt. A csomag még nincs a SEUR-nál. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Felvétel van foglalva: a csomag még nincs a SEUR-nál. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | A lefoglalt felvételt módosították. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | A csomagfelvétel bekerült a futár napi körébe (*REPATIDOR* a SEUR írásmódja). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | A futár nem tudta felvenni: a feladó zárva volt vagy nem volt jelen. Ez nem sikertelen kézbesítés neked: a Peek továbbra is „Label created” állapotot mutat. |
| `LA RECOGIDA HA SIDO REALIZADA.` | A futár felvette a csomagot: a SEUR-nál van. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | A feladó leadta egy SEUR Pickup ponton, ahonnan a SEUR elszállítja. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | A SEUR átvette a kiindulási depójában, és úton van. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Úton van ahhoz a depóhoz, amely a környékeden kézbesít. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | A környékeden kézbesítő depóban van, a kézbesítési kör még hátravan: még nincs kiszállítás alatt, így a Peek „In transit” állapotot mutat (*EN ENVÍO* a SEUR írásmódja). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Megállapodtak egy kézbesítési napról. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Késés: a kézbesítés a tervezettnél később érkezhet. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Ma kiszállítás alatt van. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Kiszállítás alatt, más országból érkező vagy oda tartó csomagnál. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Sikertelen kézbesítés: senki nem volt ott vagy a hely zárva volt. Új időpontot foglalhatsz. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Nem kézbesíthető: a szállítási cím hibás. A Peek „Delivery attempted” állapotot mutat. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Nem kézbesíthető: a cím hibás vagy elavult. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Nem kézbesíthető: a kért SEUR Pickup pont nem tudta átvenni. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Átvehető egy SEUR Pickup ponton. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Kézbesítve. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Szomszédnak kézbesítve. |

A késési üzenet nem ad meg okot vagy időtartamot. A vámon áthaladó csomagok a kézbesítés előtt vámkezelési lépéseket is mutatnak, például a vámhoz érkezést és a vámkezelést.

## SEUR kézbesítés, Pickup pontok és sikertelen kézbesítések

**Sikertelen kézbesítés.** A követés az `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` üzenetet mutatja, és új időpontot foglalhatsz. Ha a kézbesítést áthelyezik egy SEUR Pickup pontra, a `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.` üzenet jelenik meg.

**SEUR Pickup pontok és automaták.** A SEUR-nak több ezer Pickup üzlete és csomagautomatája van; keress egyet a seur.com oldalon. Amint a csomagod ott van, a követés az `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` üzenetet mutatja, majd üzletből való átvétel után az `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` üzenetet. Amikor a kért Pickup pont nem tudta befogadni a csomagot, a követés ezt írja: `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Ha egy automata nem tudta fogadni, az `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` azt jelenti, hogy másik pontot kell választanod.

## SEUR csomag késik, elveszett vagy megsérült

A SEUR ugyanazt a „nem található” választ adja egy túl új, még meg nem jelenő küldeményre, mint egy ismeretlen számra, ezért adj némi időt egy új küldeménynek. Ha a szám továbbra sem található, kérdezd meg a feladót, átadta-e a csomagot. Elmúlt a várható nap? Lásd: [nem frissülő csomagkövetés](guide:tracking-not-updating).

Ki intézkedik: ha online vásároltál, kezdd a boltnál. Az uniós szabályok szerint az eladó felel az áru sérüléséért addig, amíg át nem veszed.

Kézbesítettnek jelölve, de nincs nálad? Ha a követés az `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` üzenetet írja, először kérdezd meg a szomszédaidat; lásd: [kézbesített, de nem érkezett meg](guide:delivered-not-received).

## SEUR ügyfélszolgálat

A SEUR ügyfélszolgálatához keresd fel a miSEUR támogatási részét a seur.com oldalon.

> 2021 februárjában a spanyol nemzeti kiberbiztonsági intézet, az INCIBE a SEUR nevét használó hamis SMS-ekre figyelmeztetett: egy link a SEUR oldalának másolatára vitt, amely kis összegű fizetést kért kártyaadatok ellopásához. Tanácsuk: ne kövesd a linket, írd be magad a SEUR címét a böngészőbe a csomag ellenőrzéséhez, és ha megadtad a kártyaadataidat, minél előbb lépj kapcsolatba a bankoddal. 2026. december 11-én a SEUR megerősítette, hogy valaki engedély nélkül személyes adatokhoz fért hozzá: ez neveket, postacímeket, telefonszámokat és e-mail-címeket érinthet ([a SEUR közleménye, spanyolul](https://www.seur.com/es/informacion-servicios/)). Ezért egy pénzt vagy adatokat kérő hamis üzenet a szokásosnál hitelesebbnek tűnhet.

## SEUR-csomagok követése Peekkel

A [Peek](/) a 21 számjegyű számokról közvetlenül a SEUR-t kérdezi meg. 14 számjegy esetén egyszerre kérdezi meg a valószínű futárokat, spanyolországi és portugáliai olvasóknál a SEUR-t is. A „Checking tracking services…”, majd a „SEUR has this parcel.” feliratot látod, ha csak a SEUR ismeri; különben kattints a „Change” gombra, és válaszd a SEUR-t. Tégy ugyanígy a 7 számjegyű számnál is: a SEUR újrahasznosítja ezeket, így a Peek magától nem kérdezi meg róluk a SEUR-t. Egy `tracking=` paraméteres miSEUR vagy élő követési hivatkozás is működik, és irányítószámra sincs szükség. Egy olyan 21 számjegyű számot, amelynek a 13–15. számjegye `000`, az utolsó számjegye pedig az Australia Post ellenőrző számjegyeként is érvényes, a rendszer az [Australia Post](carrier:australia-post) számának tekinti: válaszd a SEUR-t a „Change” gombbal.

A Peek megjeleníti a státuszt, az előzményeket és a súlyt. A SEUR nem ad meg helyszínt a szkennelésekhez, így a térképen semmi nem jelenik meg. A SEUR szkennelési időpontjai nem tartalmaznak megbízható időzónát, ezért a Peek madridi idő szerint olvassa be őket, és a SEUR saját előzményeit sorolja fel. A többcsomagos küldeményeket csak más követési szolgáltatásokon keresztül követi. Értesítést kérhetsz, ha változik a státusz.

## Kérdések a SEUR csomagkövetésről

### Miért nem működik a SEUR csomagkövetés?

Lehet, hogy túl új a küldemény: a SEUR ugyanazt a „nem található” választ adja egy friss küldeményre, mint egy ismeretlen számra. Ha ez fennmarad, kérdezd meg a feladót, átadta-e a csomagot.

### Mit jelent a SEUR késési üzenete?

A SEUR késést jelzett, és a kézbesítés a tervezettnél később érkezhet; okot vagy időtartamot nem ad meg. A Peek abban a szakaszban tartja a csomagot, amelyben az üzenet előtt volt. Várd meg a következő szkennelést, és ha elmúlik a várható nap, keresd a SEUR-t vagy az üzletet.

### A SEUR ugyanaz, mint a DPD?

Nem egészen: a SEUR a Geopost-csoport egyik kézbesítési márkája a DPD mellett.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – a SEUR a csoport kézbesítési márkái között, a DPD mellett
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – expressz szállítás Spanyolországban, Pickup üzletek és automaták
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – az eladó felel a károkért addig, amíg át nem veszed az árut
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (spanyolul)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – 2021. februári figyelmeztetés: hamis SMS, kis összegű fizetés, kártyaadatok, cím kézi beírása, kapcsolatfelvétel a bankkal
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – lekérdezés fiók nélkül, követés spanyolul és angolul, számformátumok, státuszok és szakaszok, „nem található” válasz, támogatási oldal, mit olvas be a Peek
:::
