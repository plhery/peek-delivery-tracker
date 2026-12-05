---
title: iMile sūtījumu izsekošana: numuri, statusi un piegāde
description: Sekojiet iMile sūtījumam: kā izskatās iMile numuri, ko nozīmē angļu skenējumi, kas piegādā jūsu valstī un kā sazināties ar iMile.
slug: imile-sutijuma-izsekosana
published: 2026-11-29
updated: 2026-11-29
---

iMile ir e-komercijas piegādes uzņēmums, kas dibināts Dubaijā 2017. gadā. Tas pārvadā sūtījumus pāri robežām, tostarp no Ķīnas, kārto muitošanu un dažās valstīs pēdējo jūdzi piegādā ar saviem kurjeriem. Sekojiet numuram pašas iMile lapā, [imile.com/track](https://www.imile.com/en/track), vai laukā augstāk. Numuru atsūta veikals jūsu pasūtījuma nosūtīšanas detaļās.

## iMile izsekošanas numurs: kā tas izskatās

iMile nepublicē numura paraugu. Formāti, kādi mēdz būt iMile sūtījumiem, ar izdomātiem cipariem:

| Numurs | Kam tas pieder |
| --- | --- |
| `IM06010000000000` | IM, 0601 un desmit cipari: iMile. |
| `IM00000000000000` | IM un 14 cipari: arī iMile. |
| `6010125000000` | 13 cipari, kas sākas ar 6, un nākamie seši ir datuma formā (mēnesis, diena, gads): pašas iMile pavadzīmes numurs. |
| `49000000000000` | 14 cipari, kas sākas ar 49: redzēti uz iMile sūtījumiem Itālijā. Arī DPD, BRT un Chronopost izmanto 14 ciparus, tāpēc ar pašu formu nepietiek, bet Peek jautā iMile starp pirmajiem. |
| `3000000000000` | 13 cipari, kas sākas ar 3: bieži pieder iMile, taču arī FAN Courier un citi pārvadātāji 13 ciparu numurus sāk ar 3. Ar pašu formu nepietiek: Peek jautā iMile kopā ar tiem. |
| `2000000000000` | Citi 13 ciparu numuri: nav kāds no iMile formātiem. Delhivery, Yunda un Korea Post izmanto 13 ciparus. |
| `LP00000000000000` | Nav iMile, bet gan [Cainiao](carrier:cainiao) — AliExpress loģistikas atsauce. |

iMile izsekošanas lapā ievadiet to zem „TYPE YOUR ORDER NUMBER“; vēsture parādās zem „ORDER STATUS“. Ja iMile numuru nepazīst, šis lodziņš paliek tukšs bez kļūdas paziņojuma. Ja nevarat atrast nevienu numuru, skatiet [kur atrast izsekošanas numuru](guide:find-tracking-number), pēc tam jautājiet veikalam.

## iMile izsekošanas statusu skaidrojums

Tālāk norādītie iMile skenējumi ir uzņēmuma angļu formulējumā, kā tos nolasa Peek. Nosaukumi iekavās 【】 ir tā centri vai lidostu kodi, tāpēc jūsu sūtījumā būs citas vietas. Rindas, ko cilvēki redz, tādā secībā, kādā sūtījums tās iziet:

| iMile raksta | Ko tas nozīmē jums |
| --- | --- |
| `Order submitted, pending to receive.` | Pārdevējs ir pieteicis piegādi. iMile sūtījuma vēl nav. |
| `Your order has been picked up.` | iMile to ir paņēmis no nosūtītāja. |
| `【IST】The flight has taken off.` | Izlidojis; kods apzīmē izlidošanas lidostu. |
| `【RUH】Flight Arrived - Waiting for customs clearance.` | Nolaidies jūsu valstī vai netālu no tās, gaida muitošanu. |
| `Clearance Processing` | Muita pārbauda sūtījumu. |
| `【Milan center】Your order has been received.` | Pirmajā iMile centrā galamērķa valstī. |
| `Your order has been shipped from 【Milan center】.` | Ceļā uz nākamo centru vai piegādes staciju. |
| `Parcel is currently being processed.` | Stacijā, kas apkalpo jūsu apkaimi. |
| `Our delivery associate is out for delivery.` | Šodien kurjera furgonā. |
| `User not at home` | Mēģinājums neizdevās: tas ir šofera norādītais iemesls. |
| `Delivery attempt finished,return to Local logistics company warehouse.` | Pēc neveiksmīga mēģinājuma sūtījums ir atpakaļ stacijā. |
| `The delivery method has been confirmed with the recipient as Self-Pickup.` | Pēc neveiksmīga mēģinājuma esat vienojies sūtījumu izņemt pats. Tas vēl nav pārvietots. |
| `The parcel has been delivered to …. Please collect your parcel promptly at … using your pickup code.` | Gaida rindā nosauktajā izņemšanas punktā, norādītajā adresē: izņemiet to ar savu izņemšanas kodu. „Delivered“ nozīmē piegādi uz šo punktu, nevis jums; Peek rāda „Ready for pickup“. |
| `【Contact Error】need to return.` | Šoferis nevarēja ar jums sazināties, un sākas atgriešana. |
| `Your order has been delivered successfully.` | Piegādāts. |
| `Order delivery failed, returning to sender.` | Sūtījums dodas atpakaļ pie nosūtītāja. |
| `【Milan Transit Center】Shipment returned to origin.` | Nodots atpakaļ nosūtītājam. |

`Order Submited.` Eiropas sūtījumam nozīmē to pašu, ko pirmā rinda; drukas kļūda ir pašas iMile, tāpat kā `Your order has assigned delivery drvier.`, kas nosauc šoferi pirms furgona izbraukšanas. `Shipment is scheduled to`, kam seko datums kvadrātiekavās, rezervē piegādes dienu. `Scheduled Delivery`, starp piegādes reisu un mēģinājuma beigām vai nākamo reisu, atkal piesaka piegādi bez datuma: nekas nepārvietojas, tāpēc Peek saglabā iepriekšējo statusu.

Šofera iemesli neveiksmīgam mēģinājumam papildus `User not at home`: `wrong address` (vai ar iMile precizējumu iekavās `Wrong Address(Insufficient address details)`: adresei trūkst detaļu), `switch off`, `Customer Wants to Change Location`, `Route not completed`, `Traffic, Strike, Bad weather`, rinda, kas sākas ar „failed to schedule due to“ un iemeslu kvadrātiekavās, piemēram, „noanswer“ (šoferis nevarēja ar jums vienoties par piegādi), un `The driver failed to deliver due to shop(building) closure, we will try to deliver again.` Piegādes reisā kā šofera iemesls var parādīties arī `Lost order`. Tas pats par sevi nenozīmē, ka sūtījums ir pazudis: sekojiet nākamajiem skenējumiem. Par muitas aizturējumiem skatiet [muita un importa maksas](guide:customs).

## iMile piegāde Apvienotajā Karalistē, ASV, Īrijā, Kanādā un Austrālijā

iMile pakalpojums International Dropship Delivery norāda „Self-owned last-mile delivery team“. Tā maršruti no Ķīnas ved uz Apvienotajiem Arābu Emirātiem, Saūda Arābiju, Meksiku, Omānu, Kuveitu, Kataru, Bahreinu, Libānu, Austrāliju, Jordāniju, Dienvidāfriku un Malaiziju. No valstīm, ko aptver šī lapa, sarakstā ir tikai Austrālija.

**Austrālija.** iMile ir Austrālijas vietne un uzņēmums iMile Delivery & Logistic Pty Ltd South Granville, Jaundienvidvelsā. Tas norāda, ka piegādā Austrālijas interneta veikala The Nile pasūtījumus lielākajās Austrālijas pilsētās. Kontakti ir zemāk.

**Apvienotā Karaliste.** iMile ir AK vietne un uzņēmums ar reģistrētu adresi Londonā — iMile Logistics Co., Ltd. Tas nepublicē AK tālruni, e-pastu, piegādes noteikumus vai partnerpārvadātāju.

**ASV, Kanāda un Īrija.** Neviena no trim nav iMile biroju atrašanās vietu sarakstā, un iMile lapas nesaka, kas tur piegādā tā sūtījumus. Jautājiet veikalam, kurš pārvadātājs piegādā, un turpiniet pārbaudīt iMile izsekošanas lapu.

**Neveiksmīgi mēģinājumi un izņemšana.** iMile šīm valstīm nepublicē noteikumus par mēģinājumu skaitu, paziņojuma kartītēm vai sūtījuma glabāšanas ilgumu. Paša uzņēmuma skenējumi parāda notikušo: šofera iemesls, tad sūtījums atpakaļ stacijā, tad jauns reiss, `【Contact Error】need to return.` vai, ja vienojāties to izņemt pats, rinda ar izņemšanas punktu, kur tas gaida (skatīt augstāk). Starp saviem pakalpojumiem iMile min PUDO (izņemšanas un nodošanas punktus), bet šajās valstīs nevienu nenosauc. Tā vispārīgie BUJ, rakstīti galvenokārt AAE, norāda:

- klientu tālruņa līnija pieņem „rescheduling requests“;
- lai mainītu adresi, sazinieties ar klientu atbalstu „before the shipment reaches the final delivery stage“ vai izmantojiet iMile Online Bot;
- piegādes pierādījums ir „A photo of the delivered parcel at the drop-off location“ un „A digital signature from the recipient (If applicable)“.

iMile izsekošanas lapā ir piegādes pierādījuma skats, kas prasa apstiprināt, ka esat pilnvarotais lietotājs. Pašā iMile lapā daži piegādes skenējumi pievieno šofera tālruņa numuru vai iMile klientu atbalsta līniju. Vairāk skatiet [nokavēta piegāde](guide:missed-delivery).

## iMile sūtījums neatjauninās, ir pazudis vai atgriezts

**Vēl nav izsekošanas.** Kamēr vienīgā rinda ir `Order submitted, pending to receive.`, pārdevējs ir pieteicis piegādi, bet, iespējams, sūtījumu vēl nav nodevis. Jautājiet veikalam, kad tas tika nosūtīts.

**Iestrēdzis dienām ilgi.** Sūtījumi no Ķīnas bieži apklust starp lidojumu, muitu un pirmo centru jūsu valstī. Vairāk skatiet [sūtījuma izsekošana no Ķīnas](guide:tracking-from-china) un [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating).

**Muita un maksas.** Īrijā, tāpat kā visā ES, tiešsaistes pasūtījumam, kas nosūtīts no valsts ārpus ES, piemēram, no Ķīnas, ir jāmaksā 3 € muitas nodoklis par katru preces veidu, ja vērtība ir 150 € vai mazāka (kopš 2026. gada 1. jūlija), un kopš 2026. gada 1. novembra — 2 € ES apstrādes maksa par katru preces veidu neatkarīgi no vērtības. iMile nenorāda, kā tā sūtījumiem tiek maksāts muitas nodoklis, PVN un šī maksa: veikals zina, vai tie bija iekļauti cenā. Ko un kad maksājat: [muita un importa maksas](guide:customs).

**Izsekošanas saite nedarbojas.** iMile BUJ iesaka atsvaidzināt lapu vai atvērt to citā pārlūkprogrammā, notīrīt sīkdatnes un pēc tam sazināties ar klientu atbalstu, norādot pasūtījuma numuru, lai saņemtu jaunu saiti.

**Piegādāts, bet sūtījuma nav.** Meklējiet piegādes pierādījuma fotoattēlu iMile lapā, pārbaudiet ap durvīm un pie kaimiņiem, pēc tam sazinieties ar iMile un veikalu. Skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis, bojāts vai atgriezts.** iMile saņēmējiem šajās valstīs nepublicē pretenziju iesniegšanas kārtību. Līgums ar iMile ir veikalam, tāpēc prasiet tam naudas atmaksu vai jaunu sūtījumu. Skatiet [pazudis sūtījums](guide:lost-parcel) un pēc rindas `Order delivery failed, returning to sender.` arī [atgriezts nosūtītājam](guide:returned-to-sender).

## iMile kontakttālrunis un klientu atbalsts

Pēc 2026. gada 22. oktobra datiem iMile norāda šādus kanālus:

- **iMile Chat**: tērzēšanas poga lapas imile.com apakšējā labajā stūrī atver virtuālo asistentu, kas atbild angļu, arābu, spāņu, itāļu, portugāļu, ungāru vai vācu valodā.
- **Austrālija**: tālruņa līnija +61 272 557 988, e-pasts customerservice-aus@imile.me un +61 423796724 tikai WhatsApp ziņām.
- **Apvienotā Karaliste**: nav tālruņa vai e-pasta. AK juridiskajā paziņojumā norādīts tikai uzņēmums un tā reģistrētā adrese.
- **ASV, Kanāda, Īrija**: kontakti nav publicēti.
- **Klientu atbalsta veidlapa**: vietnē imile.com paredzēta „a query or need assistance regarding your shipment“, taču tajā jānorāda arī uzņēmuma nosaukums un dienas pasūtījumu skaits.

Par pašu pasūtījumu veikals būs ātrāks. Tas pasūtīja iMile un var atvērt pieteikumu uzņēmumā.

## Sekojiet iMile sūtījumam ar Peek

[Peek](/) uzreiz atpazīst `IM0601…` numurus kā iMile. Citiem 14 ciparu IM numuriem, 14 ciparu numuriem, kas sākas ar 49, un 13 ciparu numuriem, kas sākas ar 6 vai 3, ko izmanto arī citi pārvadātāji, ar pašu formu nepietiek: ielīmējiet to tik un tā, Peek seko vairāk nekā 5 500 pārvadātājiem. Kad pievienojat numuru, Peek jautā pārvadātājiem, kuru numuri izskatās līdzīgi — iMile starp pirmajiem numuriem, kas sākas ar 49, un datuma formas numuriem, kas sākas ar 6 — un parāda „iMile has this parcel.“, tiklīdz iMile to pazīst. Ja neviens vēl neatbild vai parādās nepareizs pārvadātājs, izvēlieties iMile ar „Change“. Saites no imile.com izsekošanas lapas (`/track?waybillNo=`) tiek nolasītas kā iMile.

Peek nolasa iMile izsekotāju angļu valodā. Tas rāda statusu, vēsturi ar katra skenējuma centru vai pilsētu kartē un galamērķa valsti, skenējumu laikus nolasot pēc šīs valsts pulksteņa un rādot jūsu ierīces laika joslā. Sūtījumam, ko Cainiao iMile uzdevumā izved no Ķīnas, Peek pirms iMile vēstures pievieno agrākos Cainiao skenējumus (paņemšana, šķirošana, eksports, lidojums, imports).

Peek kā paredzamo piegādi rāda dienu, ko rezervē jaunākā rinda `Shipment is scheduled to`, līdz neveiksmīgam mēģinājumam, problēmai, ierašanās brīdim izņemšanas punktā, piegādei, atgriešanai vai skenējumam ar datumu pēc šīs dienas. Tas izlaiž iMile plānoto lidojumu, piegādes pierādījumu, parakstītāju, kontaktus un maksājuma datus, un izņem no skenējumiem šofera tālruni un iMile atbalsta līniju. Tādas birkas kā „Out for delivery“ un „Delivery attempted“ pieder Peek; skenējumu rindas parādās tā, kā tās uzrakstījis iMile. Kamēr turat sūtījumu atvērtu vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat ik pēc 10 minūtēm, bet no plkst. 6.00 pēc vietējā laika tajā dienā, kad iMile noskenē sūtījumu kā nodotu piegādei, — līdz pat ik pēc 2 minūtēm, kamēr atbild paša iMile izsekotājs (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi — reizi stundā. Pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par „Every scan“, „Important steps“ vai „Delivery only“. Sazināties ar iMile vai veikalu jūsu vietā tas nevar.

## Jautājumi par iMile izsekošanu

### Kur ir mans iMile sūtījums?

Jaunākais skenējums parāda tā posmu, bet centrs vai lidosta iekavās 【】 pasaka, kur tas atrodas. `Our delivery associate is out for delivery.` nozīmē, ka tam vajadzētu ierasties šodien; šofera iemesls pēc tā nozīmē, ka mēģinājums neizdevās.

### Kas piegādā iMile sūtījumus ASV vai Apvienotajā Karalistē?

iMile lapās tas nav teikts. ASV tas nenorāda biroju vai kontaktus, un tā AK vietnē ir tikai uzņēmuma adrese. Jautājiet veikalam, kurš pārvadātājs piegādā, un sekojiet iMile izsekošanai pēc piegādes skenējumiem.

### Ko iMile sistēmā nozīmē Order Submited?

Pārdevējs ir izveidojis piegādes pasūtījumu, bet iMile sūtījuma vēl nav. Drukas kļūda ir pašas iMile. Tiklīdz iMile to paņem, seko `Your order has been picked up.`.

### Vai iMile ir īsts un drošs pārvadātājs?

Jā. iMile ir piegādes uzņēmums, kas dibināts Dubaijā 2017. gadā, ar savu izsekošanas lapu un uzņēmumiem, tostarp Austrālijā, Apvienotajā Karalistē, Vācijā un Itālijā. Austrālijā tas norāda, ka piegādā interneta veikalam The Nile.

:::sources
- [iMile: Sākumlapa](https://www.imile.com/en) – dibināts Dubaijā 2017. gadā, pārrobežu piegāde un muita, PUDO, The Nile Austrālijā
- [iMile: Sekot sūtījumam](https://www.imile.com/en/track) – izsekošanas lapa, „ORDER STATUS“, tukšs rezultāts, piegādes pierādījuma skats
- [iMile: BUJ](https://www.imile.com/en/CustomerService/FAQ) – izsekošana, tālruņa līnija laika maiņai, adreses maiņa, Online Bot, piegādes pierādījums, nestrādājoša saite
- [iMile: International Dropshipping](https://www.imile.com/en/logistics-solutions/international-dropship-delivery) – pašu pēdējās jūdzes komanda, maršruti no Ķīnas
- [iMile: Biroju atrašanās vietas](https://www.imile.com/en/CustomerService/OfficeLocations) – uzskaitītās valstis, uzņēmumi Vācijā un Itālijā, Austrālijas līnija, e-pasts un WhatsApp, nav AK kontaktu
- [iMile: Juridiskais paziņojums (Austrālija)](https://www.imile.com/AU-en/LegalNotice) – iMile Delivery & Logistic Pty Ltd, tālrunis, e-pasts
- [iMile: Juridiskais paziņojums (Apvienotā Karaliste)](https://www.imile.com/GB-en/LegalNotice) – iMile Logistics Co., Ltd., tikai reģistrētā adrese
- [iMile: Klientu atbalsts](https://www.imile.com/en/CustomerService/CustomerSupport) – kontaktforma un tās lauki
- [iMile: iMile Chat](https://help.imile.com/) – virtuālais asistents un tā valodas
- [Eiropas Komisija: ES muitas reforma](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas nodoklis par preces veidu līdz 150 € kopš 2026. gada 1. jūlija, 2 € ES apstrādes maksa kopš 2026. gada 1. novembra
- [Eiropas Komisija: Vadlīnijas par 3 € muitas nodokli un Savienības apstrādes maksu (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € par preces veidu tāpat kā 3 €, neatkarīgi no vērtības
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numuru formāti, statusu formulējumi, ko rāda Peek
:::
