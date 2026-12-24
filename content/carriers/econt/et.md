---
title: Econti jälgimine: saadetise number, staatused ja kontorid
description: Jälgi Econti pakki Bulgaarias: kust leida saadetise number, mida tähendavad Econti ingliskeelsed staatused, kontorid, Econtomatid, nõuded ja kontakt.
slug: econt-paki-jalgimine
published: 2026-12-03
updated: 2026-12-25
---

Econt Express on 1993. aastal asutatud Bulgaaria kullerfirma, mis toimetab pakke sinu ukse taha, oma kontoritesse ja Econtomati pakiautomaatidesse. Jälgi pakki jaotises „Track a shipment“ lehel [econt.com](https://www.econt.com/en/services/track-shipment), Econti e-kirjas või SMS-is oleva lingiga või kleepides saadetise numbri ülalolevasse kasti. Number pärineb Econti teavitusest või poe saatmiskirjast.

## Econti jälgimisnumber: kust seda leida

Econt nimetab seda saadetise numbriks (shipment number) või saatelehe numbriks (waybill number). Econti e-kirjad ja SMS-id sisaldavad linki, mis avab jälgimise; SMS on saatja makstav lisavalik, seega ei saa iga pakk seda. Pole sõnumit? Küsi poest või vaata, [kust veel jälgimisnumbrit leida](guide:find-tracking-number).

Econt ei avalda kindlat formaati, kuid tema XML-integratsiooni juhendi näidissaatelehtede numbritel on 13 numbrit ning ka Peek loeb Econti saadetise numbreid 13-kohalisena, nagu väljamõeldud `1048291057364`.

Kolmteist numbrit sobivad ka teistele vedajatele, nende seas [DPD France](carrier:dpd-fr), Ukraina [Ukrposhta](carrier:ukrposhta) ja Rumeenia [FAN Courier](carrier:fan-courier), seega kontrolli, millist vedajat poe e-kiri või SMS nimetab.

## Mida Econti jälgimisstaatused tähendavad

econt.com avaneb bulgaaria keeles, võimalusega lülituda inglise keelele. Need on Econti ingliskeelsed skaneeringusildid, nagu Peek neid loeb, järjekorras, milles pakk nendega kokku puutub.

| Econti staatus | Mida see sinu jaoks tähendab |
| --- | --- |
| `Awaiting delivery to Econt` | Saatja on [loonud sildi](guide:tracking-statuses), kuid pole pakki veel üle andnud. |
| `Submitted to courier` | Loendis esimesena: kuller võttis selle saatjalt peale. Hiljem: see on kohaletoimetamisel. |
| `Arrival at an office` | See jõudis kõrval nimetatud Econti kontorisse või logistikakeskusse, võimalik, et sinu väljastuskontorisse. |
| `Received by line-haul` | See on magistraaltranspordil keskuste vahel; asukoht näitab marsruuti linnast linna. |
| `Change delivery terms` | Keegi muutis tarnet, näiteks kontorit. Pakk ei ole liikunud. |
| `Shipment forwarding` | See saadetakse edasi teise kohta. |
| `Failed delivery` | Kuller ei saanud kohale toimetada ja viis selle tagasi kontorisse. |
| `Delivered` | Sulle kohale toimetatud või kätte saadud. |
| `Delivery return` | See läheb tagasi saatjale. |
| `Shipment destruction` | Pakk hävitatakse; Peek näitab „Needs attention“. Küsi poelt või Econtilt. |
| `Return receipt: Delivered` | Allkirjastatud kättesaamisteade jõudis saatjani; see ei ütle sinu paki kohta midagi uut. |

`Submitted to courier` on eksitav rida: samad sõnad tähendavad alguses pealekorjet ja lõpus viimast miili, nii et loe, mis sellele eelnes. `Failed delivery` annab põhjuse sulgudes. Rida `Change delivery terms` nimetab, mis muutus.

Bulgaariakeelsel saidil näitab kokkuvõte `В офис`, kui pakk ootab kontoris (valmis kättesaamiseks, kui Econt nimetab hoiukontori), ja `Доставена`, kui see on kohale toimetatud. `Information` on märkus ilma etapita.

## Econti tarne, kontorid ja Econtomatid

**Ukse taha** toimetab Econt linna piires aadressile järgmise tööpäeva kella 18:00-ks; mujal oma graafiku alusel. E-kiri või SMS ütleb, kus pakk on ja millise kontori või kulleri käes see asub. Saatja saab tellida tarne ajavahemiku või tasu eest laupäevase tarne.

**Kontoris** on järgmiseks tööpäevaks saadetud pakk kohal varahommikul, kui kontor avatakse. Econt küsib päevapõhist hoiutasu, kui pakk on oodanud üle seitsme päeva.

**Econtomatis**, avatud 24/7: vali „Receive a shipment“, skaneeri QR-kood või sisesta kaks PIN-koodi, maksa Econti rakenduses kaardiga, kui midagi kuulub tasumisele, ja võta pakk avanenud kapist. Econtomatid võtavad vastu pakke mõõtudega kuni 61 x 44 x 37 cm.

**Tarne muutmine.** Econt ütleb, et saad saajat, tarnekohta ja -aega muuta igal ajal: telefoni teel, e-posti teavituse kaudu või oma e-Econti profiilis. Valikute seas on teine kontor, aadress, linn või päev või jätmine naabrile.

**Kauba kontrollimine.** Econti hinnakirjas on kolm tasuta valikut, mille saatja saab sulle lisada: Review, Review and Test ning Review, Test and Select.

## Econti pakk hilineb, on kadunud või kahjustatud

Econt annab järgmise tööpäeva kohtadele, kus on Econti kontor, kuni kolm tööpäeva kohtadele, kus seda pole, ja üks kuni kaks tööpäeva Econtomatist, sõltuvalt sellest, millal pakk teele pandi. Päevade kaupa pole liikumist? Vaata [jälgimist, mis ei uuene](guide:tracking-not-updating), seejärel küsi Econtilt või poelt.

**Kahjustatud, puuduv või kadunud.** Esita nõue jaotises „I want to file a claim“ Econti klienditeeninduse lehel ja teavita poodi.

## Econti kontaktnumber ja klienditeenindus

Econti kanalid tema [klienditeeninduse lehel](https://www.econt.com/en/client-center):

- **Bulgaariast või Kreekast:** 0 7001 7300, kohaliku kõne hinnaga või vastavalt su kõnepaketile.
- **Teistest riikidest:** +359 88 565 43 21, vastavalt su kõnepaketile.
- **Vestlus** abilisega „Ask Ena“.
- **Kontorid** ja nende lahtiolekuajad samal lehel asuva kontoriotsingu kaudu.

## Econti paki jälgimine Peekiga

[Peek](/) ei suuda Econti pakki selle 13 numbri põhjal ära tunda: see pakub neid teistele vedajatele, näiteks Ukrposhtale, ja küsib koos nendega ka Econtilt siis, kui lisad numbri veebilehel Bulgaariast või rakenduses telefoniga, mille piirkond on Bulgaaria. Kõikjalt mujalt küsib Peek Econtilt viimasena, kui teised vedajad ja jälgimisteenused pole numbrit leidnud. Kui sisestad numbri selle lehe kasti, küsib Peek esimesena Econtilt, ükskõik kus sa oled. Kui ükski seda ei tunne, näed „not found yet · Peek keeps checking“: vali „Econt“ nupu „Change“ alt. Või kleebi econt.com link osaga `/services/track-shipment/`, `/tracking/` või `/tracking/?num=` ja numbriga, mis määrab kohe Econti.

Seejärel näitab see oma staatust, mis seatakse Econti kokkuvõtte järgi, kui see määrab kindla staatuse, ajalugu koos iga kontoriskaneeringu kontoriga kaardil (kontor, mille Econt nimetab bulgaaria keeles, kuvatakse selle linnana, kui Peek suudab selle paigutada) ning tarneaega. Kuni pakk ootab, näitab see paki hoiukohaks oleva Econti kontori nime. Peek ei näita Econti pakkide eeldatavat tarnepäeva ega kaalu. Pakkide arv ning saatja ja tellimuse viited jäetakse välja; saaja nimi kuvatakse paki lisajale väljana „Recipient“, ning jagatud pakilink peidab selle.

Skaneeringud säilitavad ülaltoodud ingliskeelsed sildid; tarne, mille Econt allkirjastab nimega, kuvatakse paki lisajale kujul `Delivered: <name>`, ja ilma nimeta või jagatud lingil Peeki enda sõnadega; read `Return receipt: …` ei muuda midagi. Kellaaegu loetakse Sofia ajana. Kuni hoiad pakki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib see kuni iga 10 minuti järel, või iga 2 minuti järel alates kella 6:00 Sofia aja järgi päeval, mil Econt skaneerib paki kohaletoimetamisele, seni kuni Econti enda jälgimine vastab (ainult jälgimisteenuste kaudu kord tunnis, pärast uudisteta päeva iga 3 tunni järel ja sel päeval kuni iga 15 minuti järel); muul ajal kord tunnis. Tarnepäeval kontrollib Peek pärast mõnda uudisteta tundi harvemini. See saab sind teavitada igast skaneeringust, olulistest sammudest või ainult tarnepäeval. Pärast kaht uudisteta päeva (12 tundi, kuni pakk näitab veel „Label created“ või „Received by carrier“) kontrollib Peek kord tunnis ja pärast seitset uudisteta päeva staatuses „Label created“ iga 6 tunni järel. Kui paki teavitused on välja lülitatud ja keegi pole viimase tunni jooksul Peeki ega paki linki avanud, kontrollib Peek seda iga 6 tunni järel, ka siis, kui pakk on juba kulleri käes.

## Küsimused Econti jälgimise kohta

### Kas ma näen Econti jälgimist inglise keeles?

Peekis jah: see näitab Econti skaneeringuid ülaltoodud tabeli ingliskeelsete siltidega. Ka econt.com lehel on ingliskeelne versioon jaotisega „Track a shipment“.

### Kui kaua Econti tarne aega võtab?

Bulgaarias järgmine tööpäev, kui linnas on Econti kontor, kuni kolm tööpäeva, kui seal seda pole, ja üks kuni kaks tööpäeva Econtomatist, sõltuvalt saatmise ajast, ütleb Econt.

### Kuidas jälgida Econti pakki selle saatelehe numbri järgi?

Kleebi number ülalolevasse kasti ja vali „Econt“ nupu „Change“ alt: Peek ei tunne Econti ainult numbrite järgi. Või sisesta see jaotises „Track a shipment“ lehel econt.com.

:::sources
- [Econt: Track a shipment](https://www.econt.com/en/services/track-shipment) – „Track a shipment“ ingliskeelsel lehel
- [Econt: Проследяване на пратка](https://www.econt.com/services/track-shipment) – bulgaariakeelne leht ja sildid
- [Econt: About Econt Express](https://www.econt.com/en/econt-express) – asutatud 1993, Bulgaaria
- [Econt: Customer service center](https://www.econt.com/en/client-center) – telefonid ja kõnehind, Ask Ena, kontorid, „I want to file a claim“
- [Econt: Courier services](https://www.econt.com/en/services/courier-services) – järgmine tööpäev, tarneajad, ajavahemikud, laupäev, hoiutasu, muudatused, teavitused, kontrollvalikud
- [Econt: Econtomat](https://www.econt.com/en/services/econtomat) – 24/7, mõõdud, kuidas kätte saada
- [Econt: Имейл или SMS известяване](https://www.econt.com/developers/29-sms-izvestyavane.html) – jälgimislink teavitustes
- [Econt: Instructions form](https://instruction.econt.com/5cZyLrYsBZH) – naaber, edasisuunamine, kontori valik
- [Econt: Integration of e-shops with the information system of Econt Express](https://www.econt.com/e-econt/doc_templates/XML_manual_engl.pdf) – 13-kohalised näidissaatelehe numbrid
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – mida Peek loeb
:::
