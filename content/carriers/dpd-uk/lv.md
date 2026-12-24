---
title: DPD UK izsekošana: statusi, Pickup punkti un kontakti
description: Izsekojiet DPD UK sūtījumu ar paku numuru vai paziņojuma kartīti: statusu nozīme, 1 stundas Predict logi, 6 000+ Pickup punkti un 0121 275 0500.
slug: dpd-uk-sutijuma-sekosana
published: 2026-12-03
updated: 2026-12-25
---

DPD UK (Geopost un La Poste grupas daļa) piegādā pakas visā Apvienotajā Karalistē tiešsaistes veikaliem. Izsekojiet savu sūtījumu [DPD izsekošanas lapā](https://track.dpd.co.uk/) ar tā paku numuru (novērotajiem ir 14 cipari, daudzi sākas ar `1550` vai `1597`) vai „sorry we missed you“ kartītes numuru un pasta indeksu, vai ielīmējiet paku numuru lodziņā augstāk. Piegādes dienā DPD Predict nosūta vienas stundas piegādes logu SMS un e-pastā un ļauj pārvirzīt sūtījumu pie kaimiņa, uz drošu vietu vai uz vienu no vairāk nekā 6 000 DPD Pickup punktiem.

## Kur atrast savu DPD izsekošanas numuru?

Numurs ir veikalam, kas nosūtīja sūtījumu. Varat arī pieskarties saitei DPD e-pastā vai SMS. Ja šoferis atstāja „sorry we missed you“ kartīti, numurs ir blakus svītrkodam, un DPD izsekošanas lapa pieņem arī šīs kartītes numuru. Pazaudējāt to? Skatiet [kā atrast sūtījuma izsekošanas numuru](guide:find-tracking-number).

Pašas DPD lapās numura formāts nav aprakstīts. DPD UK izsekošanā redzamajiem paku numuriem ir 14 cipari, un daudzi sākas ar `1550` vai `1597`; DPD lapa aiz tiem var izdrukāt kontrolzīmi.

| Numurs (izdomāts) | Kas tas ir |
| --- | --- |
| `15501234567890` | DPD UK paku numurs: 14 cipari, kas sākas ar `1550` (vai `1597`). |
| `15501234567890Q` | Tas pats numurs ar DPD kontrolzīmi beigās. |
| `19999999999980` | Jebkuri citi 14 cipari: var būt DPD UK, cita DPD valsts vai cits pārvadātājs. |

Arī citas DPD valstis izmanto 14 ciparus, tāpat kā [DHL eCommerce UK](carrier:dhl-ecommerce-uk), SEUR un BRT, tāpēc cipari vieni paši nepierāda, pie kā ir Jūsu sūtījums. DPD ziņojumi to pierāda: tā SMS tagad nāk no „DPD UK“ (vai „DPD Local“ vai „DPDgroup UK“) ar veikala nosaukumu tekstā. DPD Local ir DPD māsas zīmols. Īrijā pakas piegādā [DPD Ireland](carrier:dpd-ie), kuram ir savi numuri.

## DPD izsekošanas statusu skaidrojums

DPD UK izsekošana ir tikai angļu valodā. Šīs ir rindas, ko rāda lielākā daļa sūtījumu, secībā:

| DPD raksta | Ko tas nozīmē Jums | Peek rāda |
| --- | --- | --- |
| `We've received your order details, but have not yet received your parcel` | Veikals ir pasūtījis piegādi. DPD vēl nav saņēmis sūtījumu. | „Label created“ |
| `We've received your order details, and we're expecting your parcel shortly` | Etiķete ir pasūtīta, un DPD sagaida, ka sūtītājs nodos sūtījumu DPD Pickup Shop punktā. | „Label created“ |
| `Your parcel has been dropped off at a DPD Pickup Shop` | Sūtījums ir nodots DPD Pickup Shop punktā. | „Received by carrier“ |
| `We have your parcel and it's on its way to our depot`, `We have your parcel and it's on its way to you` | DPD to ir savācis un ved uz noliktavu vai tālāk pie Jums. | „In transit“; noliktavas rinda rāda „Received by carrier“, ja pirms tās nebija nodošanas Pickup Shop punktā |
| `Your parcel has arrived at our depot`, `Your parcel is at our depot` | DPD noliktavā, tiek šķirots. | „In transit“ |
| `Your parcel is at our depot ready for delivery` | Noliktavā, gatavs piegādes maršrutam. Vēlāk tā pati rinda skan `Your parcel is at our depot`. | „In transit“ |
| `A notification has been sent to advise you when the delivery will take place` | DPD ir nosūtījis Jums SMS vai e-pastu ar piegādes dienu vai vienas stundas logu. | Paliek iepriekšējais statuss |
| `As requested, your parcel will now be delivered on Thu 05 November 2026 at 11:00` | Jūs izvēlējāties citu piegādes dienu, reizēm ar stundu. Diena un stunda atšķiras. | Paliek iepriekšējais statuss |
| `Your parcel will be with you today`, `Your parcel will be with you today between 14:18 and 15:18` | Šodien nodots piegādei, norādot sagaidāmo stundu, kad DPD to sniedz. Stundas atšķiras. | „Out for delivery“ |
| `As requested, your parcel will now be left in your selected safe place` | Jūs (vai Jūsu DPD lietotnes iestatījumi) izvēlējāties drošu vietu, un šoferis to atstās tur. | Paliek iepriekšējais statuss |
| `We missed you. Your driver won't be back today but we'll be back Wed 28 October with your parcel` | Šoferis nevarēja piegādāt un atgriezīsies DPD nosauktajā dienā; diena atšķiras. DPD rindā ir arī šofera vārds, ko Peek izlaiž. | „Delivery attempted“ |
| `Your parcel has been delivered` | Piegādāts. Virsraksts pievieno laiku un dienu. | „Delivered“ |
| `Your parcel is waiting for you at home (left in safe place)` | Piegādāts un atstāts Jūsu drošajā vietā. | „Delivered“ |
| `Your delivery has been cancelled` | Sūtītājs atcēla piegādi. DPD lūdz sazināties ar nosaukto veikalu. | „Needs attention“ |

`We have X-rayed your parcel as part of our normal security procedures` ir parasta drošības pārbaude: nekas nav jādara („In transit“ lietotnē Peek). Sūtījumam, ko DPD UK sūta uz ārzemēm, `Your parcel has left our sortation facility and is on it's onwards journey` (DPD pareizrakstība) nozīmē, ka tas ir atstājis Apvienoto Karalisti, un vēsturē tālāk parādās piegādes partnera rindas: `The parcel is in transit to its final destination`, `The parcel is undergoing customs clearance` un `Duties and Taxes paid` („At customs“ lietotnē Peek), `The parcel has now cleared customs`, `The parcel has arrived at the delivery depot`, `The parcel is on the vehicle for delivery` („Out for delivery“) un `The parcel has been delivered` („Delivered“). Rindas bez posma iekavās rādās kā „In transit“.

## DPD piegādes iespējas, Pickup punkti un neizdevušās piegādes

**Predict.** DPD nosūta vienas stundas piegādes logu SMS un e-pastā. Tas pienāk piegādes dienā, tiklīdz šoferis ir iekraujis furgonu, parasti līdz 12:00. Tiešsaistes karte to pēc tam sašaurina līdz 15 minūšu logam. Pašu logu mainīt nevar.

**Piegādes maiņa.** Iepriekšējā vakarā un piegādes dienā SMS, e-pasts vai DPD lietotne ļauj izvēlēties citu dienu, kaimiņu, drošu vietu vai DPD Pickup Shop, vai uzlabot piegādi uz laiku pirms 10:30 vai pirms 12:00, pēcpusdienā, vai sestdienā vai svētdienā. Ja sūtītājs pieprasīja parakstu, daļa no šīm iespējām netiek piedāvāta. Lai sūtītu uz [citu adresi](guide:change-delivery-address), sazinieties ar veikalu.

**Neesat mājās.** DPD automātiski mēģina pie kaimiņa. Tā noteikumi definē kaimiņu kā personu, kas dzīvo vai strādā 50 metru gājiena attālumā. Varat iepriekš norādīt vēlamo kaimiņu vai drošu vietu. Citādi šoferis atstāj kartīti, un ar atsauces numuru un pasta indeksu varat izvēlēties jaunu datumu, drošu vietu, kaimiņu vai Pickup Shop. DPD lapās nav teikts, cik mēģinājumu tas veic. Ja bijāt mājās, bet šoferis neieradās, DPD izsekošanas lapa rāda, kur šoferis atstāja „sorry we missed you“ kartīti, un ļauj izvēlēties atkārtotu piegādi vai saņemšanu; tajā pašā dienā šoferis atgriezties nevar. Izsekošana rāda piegādāts, bet nevarat to atrast? Vispirms pārbaudiet drošo vietu un kaimiņus, jo DPD automātiski mēģina pie kaimiņa, tad skatiet [atzīmēts kā piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pickup punkti.** DPD ir vairāk nekā 6 000 Pickup punktu, tostarp Sainsbury's, Post Office, Co-op, Morrisons, Argos un Matalan filiāles. Sūtījums, ko pārvirzāt uz turieni, parasti ir gatavs nākamajā dienā. Paņemiet līdzi divus personu apliecinošus dokumentus: dokumentu ar fotoattēlu un kaut ko ar Jūsu adresi, piemēram, komunālo pakalpojumu rēķinu. DPD izsekošanas lapa rāda datumu, līdz kuram tas jāizņem; noteiktu dienu skaitu DPD nepublicē. DPD lietotne piedāvā arī piegādi pakomātā.

## DPD sūtījums nav piegādāts, kavējas vai ir bojāts

**Kavēšanās.** DPD piegādes termiņi ir aptuveni. Ja Jūsu apgabalā ir kavēšanās, izsekošanas lapa to var parādīt ar jaunu paredzamo datumu, un DPD [Service Disruption lapa](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) pārbauda Jūsu pasta indeksu. Ja vairākas dienas nekas nekustas, izlasiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un jautājiet veikalam.

**Pazudis vai bojāts.** Līgums ar DPD ir veikalam, tāpēc pretenziju iesniedz tas. Saskaņā ar DPD noteikumiem sūtītājam jāziņo par nozaudēšanu vai bojājumu 14 dienu laikā no nosūtīšanas un jāiesniedz pretenzija gada laikā. Saglabājiet iepakojumu un nofotografējiet to. Pazudušam sūtījumam DPD var lūgt Jums parakstīt vēstuli, kas apliecina, ka tas nekad nav pienācis.

**Nepiegādāts.** Sūtījumu, ko DPD nevar piegādāt, tas var atgriezt pēc vismaz 5 kalendārajām dienām.

**Importa maksājumi.** Sūtījumiem no valstīm ārpus Apvienotās Karalistes var tikt piemērots PVN vai muitas nodoklis, ko izraksta piegādes uzņēmums. GOV.UK norāda, ka šis uzņēmums parasti glabā sūtījumu aptuveni 3 nedēļas un nesamaksāšanas gadījumā atgriež sūtītājam.

> DPD nekad nelūdz Jums maksāt „redelivery fee“ caur saiti e-pastā, SMS vai iMessage. Ziņojums no e-pasta adreses vai nejauša numura „DPD“ vietā ir krāpšana. Pārsūtiet aizdomīgas SMS uz 7726. DPD norāda, ka tagad sūta savus paziņojumus pa WhatsApp vai, ja neizmantojat WhatsApp, pa SMS, nekad pa iMessage, un tā saites izmanto tikai paša vietnes dpd.co.uk, dpdlocal.co.uk un dpdgroup.co.uk: līdzīgi rakstīti nosaukumi ir krāpšana. Ziņojiet par aizdomīgiem e-pastiem uz report@phishing.gov.uk.

## DPD UK kontakttālrunis un klientu apkalpošana

Pēc dpd.co.uk 2026. gada 14. novembra datiem:

- **Tālrunis:** 0121 275 0500, no pirmdienas līdz piektdienai 8:00 līdz 18:30, sestdienā 8:00 līdz 16:00, svētdienā 9:00 līdz 15:00, izņemot svētku dienas. DPD paredz 5 līdz 10 minūšu gaidīšanu. Sagatavojiet paku numuru un pasta indeksu.
- **Čats:** [saziņas lapā](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp), kurā norādīts, ka tas darbojas 24/7; ievadiet atsauces numuru un piegādes pasta indeksu, lai to sāktu.
- **DPD lietotne:** čats vai zvans no pogām zem izsekošanas kartes; DPD norāda, ka zvans no lietotnes nonāk rindas priekšgalā.
- **Pasts:** Customer Services, DPD UK, Roebuck Lane, Smethwick, B66 1BY.

## DPD UK sūtījumu izsekošana ar Peek

[Peek](/) atpazīst 14 ciparu DPD numuru, taču šī forma ir kopīga vairākiem pārvadātājiem, tāpēc Peek jautā pārvadātājiem, kas to izmanto, vai tie pazīst numuru: vispirms DPD UK, kad numurs sākas ar `1550` vai `1597`, citādi vispirms pārvadātājiem, kas apkalpo Jūsu valsti. Kad DPD UK to pazīst, pārvadātāja rinda rāda DPD UK „has this parcel“ un Peek to izseko tur. Ja rinda rāda „not found yet · Peek keeps checking“ vai nosauc citu pārvadātāju, nospiediet „Change“ un izvēlieties „DPD UK“. Saite uz track.dpd.co.uk vai tracking.dpd.co.uk ar `reference=` vai `parcelNumber=` uzreiz norāda DPD UK. Pasūtījumu un paņemšanas atsauces, kurām nepieciešams pasta indekss, netiek izsekotas.

DPD UK skenējumos nav laika joslas: Peek tos lasa pēc Apvienotās Karalistes laika, rāda Jūsu laika joslā un uzrāda paša DPD vēsturi. Vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu. Statusi saglabā DPD angļu valodas formulējumu, un atcelta piegāde rādās kā „Needs attention“. Peek var Jums paziņot, kad statuss mainās.

DPD nenorāda vietu saviem skenējumiem, un Peek nelasa DPD paredzamo dienu vai Predict logu. Tas izlaiž Jūsu datus, atsauces un piegādes fotoattēlus. Peek rāda veikalu, kas pasūtīja piegādi, kā „From …“, kā to nosauc DPD lapa, izņemot sūtījumam, ko sūtītājs nodeva Pickup Shop punktā: konts, kas pasūtīja šo etiķeti, to nenosūtīja (uz atgriešanas etiķetes tas ir veikals, uz kuru sūtījums atgriežas). DPD atkārtoti izmanto numurus pēc dažiem mēnešiem, tāpēc vecs numurs var rādīt jaunāku sūtījumu.

Kamēr sūtījums Jums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz reizei ik pēc 10 minūtēm vai līdz reizei ik pēc 2 minūtēm (ik pēc 5, kad pārbaude atver DPD UK izsekošanu pārlūkprogrammā) no 6:00 pēc Apvienotās Karalistes laika dienā, kad DPD norāda, ka sūtījums ir nodots piegādei, kamēr atbild paša DPD UK izsekošanas rīks; citādi reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Caur izsekošanas servisiem Peek pārbauda reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz reizei ik pēc 15 minūtēm dienā, kad sūtījums ir nodots piegādei, ar to pašu nosacījumu. Pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tā paziņojumi var aptvert katru skenējumu, tikai svarīgus soļus (piegādi, saņemšanu, muitu, neveiksmīgus mēģinājumus un atgriešanu) vai tikai piegādes dienu. Tas nevar Jūsu vietā mainīt piegādi: izmantojiet DPD izsekošanas lapu vai lietotni.

## Jautājumi par DPD UK izsekošanu

### Cik ilgi notiek DPD UK piegāde?

Tas atkarīgs no veikala izvēlētā pakalpojuma. DPD Next Day mērķis ir nākamā darba diena; Normandijas salām, Menas salai un Silī salām standarta termiņš ir divas dienas.

### Kā tiešsaistē izsekot savu DPD UK šoferi?

Piegādes dienā DPD Predict SMS vai e-pasts nosūta Jūsu vienas stundas logu, šofera vārdu, Jūsu vietu rindā un tiešsaistes karti, kas sašaurina prognozi līdz 15 minūšu logam.

### Cik ilgi DPD glabā sūtījumu Pickup punktā vai noliktavā?

DPD UK nepublicē noteiktu glabāšanas ilgumu Pickup punktiem: izsekošanas lapa rāda datumu, līdz kuram sūtījums jāizņem. Ja DPD nevar piegādāt sūtījumu, tas var to atgriezt sūtītājam pēc vismaz 5 kalendārajām dienām.

### Kāds ir DPD UK klientu apkalpošanas tālruņa numurs?

Zvaniet uz 0121 275 0500 (no pirmdienas līdz piektdienai 8:00 līdz 18:30, sestdienā 8:00 līdz 16:00, svētdienā 9:00 līdz 15:00, izņemot svētku dienas), izmantojiet 24/7 čatu DPD saziņas lapā ar atsauces numuru un pasta indeksu, vai zvaniet no DPD lietotnes, lai nokļūtu rindas priekšgalā.

### Vai DPD ir daļa no Royal Mail?

Nē. DPD UK pārvalda DPDgroup UK Ltd, un tas pieder Geopost, kas ir Francijas [La Poste](carrier:la-poste) grupas daļa.

:::sources
- [DPD UK: Help](https://www.dpd.co.uk/content/how-can-we-help/index.jsp) – paku numurs, paziņojuma kartīte, vienas stundas logs, kaimiņš, droša vieta, Pickup punkti, dokumenti, neizdevusies piegāde, kur šoferis atstāja kartīti, adreses maiņa, uzņēmums (lasīts 2026. gada 8. novembrī)
- [DPD UK: Contact Us](https://www.dpd.co.uk/content/how-can-we-help/contact.jsp) – tālrunis, darba laiks un paredzamā gaidīšana, čats, lietotnes čats un zvani no lietotnes pirmie rindā (lasīts 2026. gada 14. novembrī)
- [DPD UK: Predict & Follow My Parcel](https://www.dpd.co.uk/content/products_services/predict_fmp.jsp) – vienas stundas logs, 15 minūšu logs, šofera vārds, piegādes iespējas, uzlabojumi pirms 10:30 vai 12:00, pēcpusdienā, sestdienā vai svētdienā (lasīts 2026. gada 14. novembrī)
- [DPD UK: Follow My Parcel](https://track.dpd.co.uk/) – izsekošanas lauki, saņemšanas termiņš, kavēšanās, importa maksājumi, statusu formulējumi
- [DPD UK: Cyber Security, phishing and smishing](https://www.dpd.co.uk/content/about_dpd/phishing.jsp) – SMS sūtītāju nosaukumi, brīdinājums par krāpšanu, 7726, paziņojumi pa WhatsApp vai SMS, saišu vietnes, report@phishing.gov.uk (lasīts 2026. gada 3. decembrī)
- [DPD UK: DPD Pickup](https://www.dpd.co.uk/content/products_services/dpd_pickup.jsp) – pārvirzīšana ceļā uz Pickup punktu
- [DPD UK: The DPD app](https://www.dpd.co.uk/dpdapp/) – piegādes iespējas lietotnē, pakomāts
- [DPD UK: App FAQs](https://www.dpd.co.uk/lp/app/index.html) – DPD UK un DPD Local sūtījumi, zvans un čats lietotnē
- [DPD UK: Standard Terms & Conditions of Carriage](https://www.dpd.co.uk/pdf/dpd-stcc.pdf) – klients un saņēmējs, kaimiņš, aplēses, pretenziju termiņi (lasīts 2026. gada 8. novembrī)
- [DPD UK: Complaints Charter](https://www.dpd.co.uk/pdf/dpd-complaints-charter.pdf) – sūdzību izskatīšanas termiņi, čata darba laiks, pasta adrese
- [DPD UK: Return, Disposal and Destruction of Goods Policy](https://www.dpd.co.uk/return-disposal-of-goods-policy.jsp) – atgriešana pēc 5 kalendārajām dienām (lasīts 2026. gada 8. novembrī)
- [DPD UK: UK Delivery Services](https://www.dpd.co.uk/content/products_services/uk_delivery_services.jsp) – Next Day, 10:30 un 12:00, salu piegādes laiki
- [DPD UK: Service Disruption](https://www.dpd.co.uk/content/products_services/uk_issues.jsp) – pasta indeksa pārbaude skartajām teritorijām
- [GOV.UK: Tax and customs for goods sent from abroad](https://www.gov.uk/goods-sent-from-abroad/tax-and-duty) – rēķins no piegādes uzņēmuma, glabā aptuveni 3 nedēļas (lasīts 2026. gada 8. novembrī)
- [Geopost: About us](https://www.geopost.com/en/about-us/) – La Poste Groupe daļa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko nolasa Peek: numuri, kas sākas ar 1550 vai 1597, atpazīšana, statusu formulējumi un to posmi, paziņojumi, veikala nosaukums (lasīts 2026. gada 8. novembrī)
:::
