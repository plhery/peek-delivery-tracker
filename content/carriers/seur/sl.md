---
title: SEUR sledenje pošiljki: številke, statusi in Pickup
description: Sledite paketu SEUR v Španiji: videz številke, pomen španskih statusov SEUR, točke Pickup, zamujene dostave in podpora SEUR.
slug: seur-sledenje-posiljki
published: 2026-11-29
updated: 2026-12-24
---

SEUR je španski paketni in ekspresni prevoznik, del skupine Geopost, ki upravlja tudi DPD. Sledite brez računa na SEUR-jevi strani za sledenje miSEUR na seur.com, s povezavo za sledenje SEUR ali tako, da številko prilepite v zgornje polje.

## Številka za sledenje SEUR: kako je videti in kje jo najdete

Številke SEUR imajo običajno 14 ali 21 števk, deluje pa tudi 7-mestna koda:

| Oblika (izmišljena) | Kaj je |
| --- | --- |
| `19999999999980` | 14 števk |
| `739204815620374815264` | 21 števk |
| `7392048` | 7 števk |

Poglejte v e-poštno sporočilo trgovine o odpremi ali na stran svojega naročila. Sploh nimate številke? Glejte [kako najti svojo številko za sledenje](guide:find-tracking-number).

Štirinajst števk ustreza tudi DPD-ju, BRT-ju in drugim, zato preverite, katerega prevoznika navaja e-pošta trgovine.

## Kaj pomenijo statusi sledenja SEUR

SEUR-jeva spletna stran za sledenje je v španščini in angleščini. Spodnji statusi so španski, z velikimi tiskanimi črkami, natančno tako, kot jih zapiše SEUR.

| Status SEUR | Kaj pomeni za vas |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Pošiljatelj je ustvaril pošiljko. SEUR paketa še nima. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Naročen je prevzem: SEUR paketa še nima. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Naročeni prevzem je bil spremenjen. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kurir ima prevzem na dnevnem razporedu (*REPATIDOR* je SEUR-jev zapis). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kurir ga ni mogel prevzeti: pošiljatelj je bil zaprt ali odsoten. To ni neuspela dostava vam: Peek še vedno prikazuje »Label created«. |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kurir je prevzel paket: ima ga SEUR. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Pošiljatelj ga je oddal na točki SEUR Pickup, kjer ga SEUR prevzame. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR ga je prejel v svojem izhodnem depoju in je na poti. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Na poti v depo, ki dostavlja na vašem območju. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | V depoju, ki dostavlja na vašem območju, pri čemer dostavna vožnja še sledi: še ni na dostavi, zato Peek prikazuje »In transit« (*EN ENVÍO* je SEUR-jev zapis). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Dogovorjen je bil dan dostave. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Zamuda: dostava lahko prispe pozneje, kot je bilo načrtovano. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Danes na dostavi. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Na dostavi, za paket iz druge države ali v drugo državo. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Neuspela dostava: nikogar ni bilo ali je bilo zaprto. Lahko se dogovorite za nov termin. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Ni dostavljeno: naslov za dostavo je napačen. Peek prikazuje »Delivery attempted«. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Ni dostavljeno: naslov je napačen ali zastarel. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Ni dostavljeno: zahtevana točka SEUR Pickup paketa ni mogla sprejeti. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Pripravljeno za prevzem na točki SEUR Pickup. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Dostavljeno. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Dostavljeno sosedu. |

Sporočilo o zamudi ne navaja razloga ali trajanja. Paketi, ki gredo skozi carino, pred dostavo prikazujejo tudi carinske korake, kot sta prihod na carino in carinjenje.

## Dostava SEUR, točke Pickup in neuspele dostave

**Neuspela dostava.** Sledenje prikazuje `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` in lahko določite nov termin. Če se dostava prestavi na točko SEUR Pickup, vidite `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**Točke SEUR Pickup in paketomati.** SEUR ima na tisoče trgovin Pickup in paketomatov; najbližjega poiščite na seur.com. Ko je vaš paket tam, sledenje prikazuje `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, po prevzemu v trgovini pa `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Kadar zahtevana točka Pickup paketa ni mogla sprejeti, sledenje sporoči `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Če ga ni mogel sprejeti paketomat, `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` pomeni, da morate izbrati drugo točko.

## Paket SEUR zamuja, je izgubljen ali poškodovan

SEUR poda enak odgovor »ni najdeno« tako za pošiljko, ki je preveč nova, da bi se prikazala, kot za številko, ki je ne pozna, zato novi pošiljki dajte nekaj časa. Če številke še vedno ni mogoče najti, vprašajte pošiljatelja, ali je paket oddal. Je pričakovani dan mimo? Glejte [sledenje, ki se ne posodablja](guide:tracking-not-updating).

Kdo ukrepa: če ste kupili prek spleta, začnite pri trgovini. Po pravilih EU je prodajalec odgovoren za poškodbe vašega blaga, dokler ga ne prejmete.

Označeno kot dostavljeno, pa ga nimate? Če sledenje pravi `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, najprej vprašajte sosede; glejte [dostavljeno, vendar ne prejeto](guide:delivered-not-received).

## Podpora strankam SEUR

Za podporo strankam SEUR pojdite v razdelek za podporo miSEUR na seur.com.

> Februarja 2021 je INCIBE, španski nacionalni inštitut za kibernetsko varnost, opozoril na lažna sporočila SMS z imenom SEUR: povezava je vodila na kopijo spletne strani SEUR, ki je zahtevala majhno plačilo za krajo podatkov o kartici. Njegov nasvet: ne sledite povezavi, v brskalnik sami vnesite naslov SEUR za preverjanje paketa, in če ste vnesli podatke o kartici, čim prej stopite v stik s svojo banko. SEUR je 11. decembra 2026 potrdil nepooblaščen dostop do osebnih podatkov: zadeva lahko imena, poštne naslove, telefonske številke in e-poštne naslove ([obvestilo SEUR, v španščini](https://www.seur.com/es/informacion-servicios/)). Lažno sporočilo, ki zahteva denar ali podatke, je zato lahko videti prepričljivejše kot običajno.

## Sledenje paketom SEUR s Peekom

[Peek](/) za 21-mestne številke povpraša SEUR neposredno. Za 14 števk hkrati povpraša verjetne prevoznike, pri čemer je za bralce v Španiji SEUR na prvem mestu. Videli boste »Checking tracking services…« in nato »SEUR has this parcel.«, kadar ga pozna le SEUR; sicer pritisnite »Change« in izberite SEUR. Enako storite pri 7-mestni številki: SEUR jih ponovno uporablja, zato Peek sam od sebe za takšno številko ne sprašuje SEUR-ja. Deluje tudi povezava miSEUR ali povezava za sledenje v živo z `tracking=` in poštna številka ni potrebna. 21-mestno številko z `000` kot 13. do 15. števko, katere zadnja števka je veljavna tudi kot kontrolna števka Australia Post, sistem obravnava kot številko [Australia Post](carrier:australia-post): izberite SEUR z »Change«.

Peek prikazuje status, zgodovino in težo. SEUR pri svojih skeniranjih ne navaja kraja, zato se na zemljevidu ne prikaže nič. Časi skeniranja SEUR nimajo zanesljivega časovnega pasu, zato jih Peek bere po madridskem času in navaja lastno zgodovino SEUR-ja. Večpaketne pošiljke se spremljajo le prek drugih storitev sledenja. Prejmete lahko obvestilo, ko se status spremeni.

## Vprašanja o sledenju SEUR

### Zakaj sledenje SEUR ne deluje?

Pošiljka je morda preveč nova: SEUR poda enak odgovor »ni najdeno« za svežo pošiljko kot za neznano številko. Če se to nadaljuje, vprašajte pošiljatelja, ali je paket oddal.

### Kaj pomeni SEUR-jevo sporočilo o zamudi?

SEUR je označil zamudo in dostava bo morda prispela pozneje od načrtovanega; razloga ali trajanja ne navaja. Peek obdrži paket na stopnji, na kateri je bil pred sporočilom. Počakajte na naslednje skeniranje in če mine pričakovani dan, se obrnite na SEUR ali trgovino.

### Ali je SEUR isto kot DPD?

Ne povsem: SEUR je ena izmed dostavnih blagovnih znamk skupine Geopost ob DPD-ju.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR med dostavnimi blagovnimi znamkami skupine, ob DPD-ju
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – ekspresni prevoz v Španiji, trgovine Pickup in paketomati
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – prodajalec odgovarja za škodo, dokler ne prejmete blaga
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (v španščini)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – opozorilo iz februarja 2021: lažni SMS, majhno plačilo, podatki o kartici, vnesite naslov sami, obrnite se na banko
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – poizvedba brez računa, sledenje v španščini in angleščini, oblike številk, statusi in stopnje, odgovor »ni najdeno«, stran za podporo, kaj bere Peek
:::
