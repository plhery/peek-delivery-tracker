---
title: SEUR sūtījuma izsekošana: numuri, statusi un Pickup punkti
description: Izsekojiet SEUR paku Spānijā: kā izskatās numurs, ko nozīmē SEUR spāņu statusi, Pickup punkti, neizdevušās piegādes un saziņa ar SEUR.
slug: seur-sutijuma-izsekosana
published: 2026-11-29
updated: 2026-12-24
---

SEUR ir Spānijas paku un eksprespārvadājumu pārvadātājs, kas ietilpst Geopost grupā, kura pārvalda arī DPD. Izsekojiet bez konta SEUR miSEUR izsekošanas lapā vietnē seur.com, ar SEUR izsekošanas saiti vai ielīmējot numuru augšējā lodziņā.

## SEUR izsekošanas numurs: kā tas izskatās un kur to atrast

SEUR numuri parasti ir 14 vai 21 ciparu gari, un darbojas arī 7 ciparu kods:

| Forma (izdomāta) | Kas tas ir |
| --- | --- |
| `19999999999980` | 14 cipari |
| `739204815620374815264` | 21 cipars |
| `7392048` | 7 cipari |

Meklējiet to veikala nosūtīšanas e-pastā vai pasūtījuma lapā. Vispār nav numura? Skatiet [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

Četrpadsmit cipari atbilst arī DPD, BRT un citiem, tāpēc pārbaudiet, kuru pārvadātāju min veikala e-pasts.

## Ko nozīmē SEUR izsekošanas statusi

SEUR izsekošanas vietne ir spāņu un angļu valodā. Zemāk esošie statusi ir spāņu valodā, lielajiem burtiem, tieši tā, kā tos raksta SEUR.

| SEUR statuss | Ko tas nozīmē jums |
| --- | --- |
| `EL ENVÍO HA SIDO REGISTRADO.` | Nosūtītājs ir izveidojis sūtījumu. Paka vēl nav pie SEUR. |
| `LA RECOGIDA HA SIDO REGISTRADA.` | Ir rezervēta savākšana: paka vēl nav pie SEUR. |
| `LA RECOGIDA HA SIDO MODIFICADA.` | Rezervētā savākšana ir mainīta. |
| `LA RECOGIDA HA SIDO CONFIRMADA POR EL REPATIDOR.` | Kurjeram savākšana ir iekļauta dienas maršrutā (*REPATIDOR* ir SEUR rakstība). |
| `RECOGIDA NO REALIZADA: CLIENTE CERRADO O AUSENTE. SE PUEDE REPROGRAMAR UNA NUEVA FECHA DE RECOGIDA.` | Kurjers nevarēja to savākt: nosūtītājs bija slēgts vai prombūtnē. Tā nav neveiksmīga piegāde jums: Peek joprojām rāda „Label created“. |
| `LA RECOGIDA HA SIDO REALIZADA.` | Kurjers ir savācis paku: tā ir pie SEUR. |
| `EL ENVÍO HA SIDO DEPOSITADO EN UN PUNTO SEUR PICKUP.` | Nosūtītājs to nodevis SEUR Pickup punktā, no kurienes SEUR to paņems. |
| `EL ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE ORIGEN DE SEUR. COMIENZA EL TRÁNSITO A DESTINO` | SEUR to saņēmis izcelsmes noliktavā un paka ir ceļā. |
| `EL ENVÍO ESTÁ EN TRÁNSITO. PRÓXIMAMENTE LLEGARÁ A LAS INSTALACIONES DE DESTINO.` | Ceļā uz noliktavu, kas piegādā jūsu apgabalā. |
| `EN ENVÍO HA SIDO RECEPCIONADO EN LAS INSTALACIONES DE DESTINO. PRONTO SALDRÁ A REPARTO.` | Noliktavā, kas piegādā jūsu apgabalā, bet piegādes brauciens vēl tikai priekšā: vēl nav nodota piegādei, tāpēc Peek rāda „In transit“ (*EN ENVÍO* ir SEUR rakstība). |
| `EL ENVÍO SERÁ ENTREGADO EN LA FECHA CONCERTADA. ACTUALIZAREMOS LA SITUACIÓN.` | Ir saskaņota piegādes diena. |
| `EL ENVÍO HA SUFRIDO UN RETRASO Y ES POSIBLE QUE SE DEMORE LA ENTREGA. DISCULPA LAS MOLESTIAS.` | Kavēšanās: piegāde var notikt vēlāk, nekā plānots. |
| `EL ENVÍO ESTÁ EN REPARTO.` | Šodien tiek piegādāta. |
| `EL ENVÍO ESTÁ EN REPARTO INTERNACIONAL.` | Tiek piegādāta, pakai no citas valsts vai uz citu valsti. |
| `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.` | Neizdevusies piegāde: neviena nebija uz vietas vai vieta bija slēgta. Varat pārplānot piegādi. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE LA DIRECCIÓN DE ENTREGA ES INCORRECTA.` | Nav piegādāta: piegādes adrese ir nepareiza. Peek rāda „Delivery attempted“. |
| `EL ENVÍO NO SE HA ENTREGADO PORQUE NO ES LA DIRECCIÓN ACTUAL DEL DESTINATARIO.` | Nav piegādāta: adrese ir nepareiza vai novecojusi. |
| `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO` | Nav piegādāta: pieprasītais SEUR Pickup punkts nevarēja to pieņemt. |
| `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.` | Gatava izņemšanai SEUR Pickup punktā. |
| `EL ENVÍO ESTÁ ENTREGADO.` | Piegādāta. |
| `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.` | Piegādāta kaimiņam. |

Kavēšanās ziņojumā nav norādīts iemesls vai ilgums. Pakas, kas šķērso muitu, pirms piegādes rāda arī muitas posmus, piemēram, ierašanos muitā un atmuitošanu.

## SEUR piegāde, Pickup punkti un neizdevušās piegādes

**Neizdevusies piegāde.** Izsekošanā redzams `EL ENVÍO NO SE HA ENTREGADO POR AUSENCIA O CIERRE. SE PUEDE REPROGRAMAR UNA NUEVA ENTREGA.`, un varat pārplānot piegādi. Ja piegāde tiek pārcelta uz SEUR Pickup punktu, redzat `LOS DATOS DEL ENVÍO HAN SIDO MODIFICADOS Y SE ENTREGARÁ EN UN PUNTO SEUR PICKUP.`

**SEUR Pickup punkti un pakomāti.** SEUR ir tūkstošiem Pickup veikalu un pakomātu; atrodiet tuvāko vietnē seur.com. Kad jūsu paka ir tur, izsekošana rāda `EL ENVÍO ESTÁ DISPONIBLE PARA RECOGER EN EL PUNTO SEUR PICKUP.`, bet pēc izņemšanas veikalā — `EL DESTINATARIO HA RETIRADO EL ENVÍO DE LA TIENDA SEUR PICKUP SELECCIONADA.` Ja pieprasītais Pickup punkts nevarēja pieņemt paku, izsekošanā redzams `NO SE HA PODIDO DEPOSITAR EL ENVÍO EN EL PUNTO SOLICITADO`. Ja to nevarēja pieņemt pakomāts, `EL ENVÍO NO HA SIDO DEPOSITADO EN EL LOCKER SELECCIONADO. SE DEBE ELEGIR OTRO PUNTO SEUR PICKUP.` nozīmē, ka jāizvēlas cits punkts.

## SEUR paka kavējas, pazudusi vai bojāta

SEUR sniedz vienu un to pašu atbildi „nav atrasts“ gan pārāk jaunam sūtījumam, kas vēl neparādās, gan nepazīstamam numuram, tāpēc dodiet jaunam sūtījumam nedaudz laika. Ja numurs joprojām netiek atrasts, pajautājiet nosūtītājam, vai paka ir nodota pārvadātājam. Paredzētā diena ir pagājusi? Skatiet [izsekošana, kas neatjauninās](guide:tracking-not-updating).

Kurš rīkojas: ja iepirkāties tiešsaistē, sāciet ar veikalu. Saskaņā ar ES noteikumiem pārdevējs ir atbildīgs par preču bojājumiem līdz brīdim, kad tās saņemat.

Atzīmēta kā piegādāta, bet nav pie jums? Ja izsekošanā rakstīts `EL ENVÍO HA SIDO ENTREGADO A UN VECINO.`, vispirms pajautājiet kaimiņiem; skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

## SEUR klientu apkalpošana

Lai sazinātos ar SEUR klientu apkalpošanu, dodieties uz miSEUR atbalsta sadaļu vietnē seur.com.

> 2021. gada februārī Spānijas Nacionālais kiberdrošības institūts INCIBE brīdināja par viltus SMS ar SEUR nosaukumu: saite veda uz SEUR vietnes kopiju, kas prasīja nelielu maksājumu karšu datu zādzībai. Institūta padoms: nesekojiet saitei, paši ierakstiet SEUR adresi pārlūkprogrammā, lai pārbaudītu paku, un, ja esat ievadījuši kartes datus, pēc iespējas ātrāk sazinieties ar savu banku. 2026. gada 11. decembrī SEUR apstiprināja, ka kāds bez atļaujas piekļuvis personas datiem: tas var attiekties uz vārdiem, pasta adresēm, tālruņa numuriem un e-pasta adresēm ([SEUR paziņojums spāņu valodā](https://www.seur.com/es/informacion-servicios/)). Tāpēc viltus ziņa, kurā prasa naudu vai datus, var izskatīties ticamāka nekā parasti.

## SEUR paku izsekošana ar Peek

[Peek](/) par 21 cipara numuriem tieši vaicā SEUR. Par 14 cipariem tas vienlaikus vaicā ticamākajiem pārvadātājiem, lasītājiem Spānijā kā pirmo pārbaudot SEUR. Jūs redzat „Checking tracking services…“ un pēc tam „SEUR has this parcel.“, ja to zina tikai SEUR; pretējā gadījumā nospiediet „Change“ un izvēlieties SEUR. Dariet tāpat ar 7 ciparu numuru: SEUR tos izmanto atkārtoti, tāpēc Peek pats no sevis SEUR par tiem nevaicā. Darbojas arī miSEUR vai tiešsaistes izsekošanas saite ar `tracking=`, un pasta indekss nav nepieciešams. 21 cipara numurs ar `000` kā 13. līdz 15. ciparu, kura pēdējais cipars der arī kā Australia Post kontrolcipars, tiek uztverts kā [Australia Post](carrier:australia-post) numurs: izvēlieties SEUR ar „Change“.

Peek rāda statusu, vēsturi un svaru. SEUR saviem skenējumiem nenorāda vietu, tāpēc kartē nekas neparādās. SEUR skenēšanas laikiem nav uzticamas laika joslas, tāpēc Peek tos nolasa pēc Madrides laika un parāda paša SEUR vēsturi. Vairāku paku sūtījumi tiek izsekoti tikai ar citiem izsekošanas pakalpojumiem. Varat saņemt paziņojumu, kad statuss mainās.

## Jautājumi par SEUR izsekošanu

### Kāpēc SEUR izsekošana nedarbojas?

Sūtījums var būt pārāk jauns: SEUR sniedz to pašu atbildi „nav atrasts“ nesenam sūtījumam tāpat kā nepazīstamam numuram. Ja tas turpinās, pajautājiet nosūtītājam, vai paka ir nodota.

### Ko nozīmē SEUR kavēšanās ziņojums?

SEUR ir atzīmējis kavēšanos, un piegāde var notikt vēlāk nekā plānots; iemesls vai ilgums netiek norādīts. Peek saglabā paku tajā pašā posmā, kādā tā bija pirms ziņojuma. Gaidiet nākamo skenējumu un, ja paredzētā diena paiet, sazinieties ar SEUR vai veikalu.

### Vai SEUR ir tas pats, kas DPD?

Ne gluži: SEUR ir viens no Geopost grupas piegādes zīmoliem līdzās DPD.

:::sources
- [Geopost: Who we are](https://www.geopost.com/en/about-us/who-we-are/) – SEUR starp grupas piegādes zīmoliem līdzās DPD
- [Geopost: SEUR](https://www.geopost.com/en/about-us/our-companies-and-partners/seur/) – eksprespārvadājumi Spānijā, Pickup veikali un pakomāti
- [Your Europe: Shipping and delivery](https://europa.eu/youreurope/citizens/consumers/shopping/shipping-delivery/index_en.htm) – pārdevējs atbild par bojājumiem, līdz saņemat preces
- [INCIBE: Circulan SMS fraudulentos que suplantan a SEUR (spāņu valodā)](https://www.incibe.es/ciudadania/avisos/circulan-sms-fraudulentos-que-suplantan-seur-que-no-te-enganen) – 2021. gada februāra brīdinājums: viltus SMS, neliels maksājums, kartes dati, ievadiet adresi paši, sazinieties ar banku
- [Universal Parcel Scraper: SEUR](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/seur) – meklēšana bez konta, izsekošana spāņu un angļu valodā, numuru formas, statusi un posmi, atbilde „nav atrasts“, atbalsta lapa, ko nolasa Peek
:::
