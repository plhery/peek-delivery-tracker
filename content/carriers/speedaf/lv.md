---
title: Speedaf Express izsekošana: numuri, statusi un kontakti
description: Seko Speedaf Express (速达非) pakai no Ķīnas uz Nigēriju, Keniju, Ganu, Pakistānu vai AAE: NG/KE/PK numuri, pending Tax, 3 mēģinājumi un līnijas.
slug: speedaf-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-25
---

Speedaf Express (速达非, dibināts 2019. gadā ar ZTO starp sākotnējiem akcionāriem) gaisa pārvadājumos piegādā e-komercijas pakas no Ķīnas uz Āfriku, Tuvajiem Austrumiem, Pakistānu un daļu Eiropas, piegādājot tās ar saviem kurjeriem (5–10 darba dienas orientējošais laiks eParcel pakalpojumā). Seko savai pavadzīmei ar valsts kodu (`NG…`, `KE…`, `PK…`, `AE…`) ar lielajiem burtiem vietnē [speedaf.com](https://www.speedaf.com/cn-en/send-parcel), Speedaf lietotnē vai augstāk esošajā laukā.

## Speedaf izsekošanas numurs: kā tas izskatās

Speedaf numurs sākas ar galamērķa valsts kodu: NG Nigērijai, KE Kenijai utt. Divi izkārtojumi, ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `NG482910573R` | Valsts kods, 9 cipari un burts, parasti R, dažkārt E. |
| `KE482910573649` | Valsts kods un 12 cipari. |
| `PK482910573649T` | Tas pats ar T beigās. |
| `LP48291057364918` | Nav Speedaf: [Cainiao](carrier:cainiao) atsauce no AliExpress. |

Speedaf izsekošana pieņem līdz 20 numuriem vienlaikus, pa vienam rindā. Raksti tos ar lielajiem burtiem: mazos burtus tā lasa kā nezināmus. Vispār nav numura? Skati [kā atrast izsekošanas numuru](guide:find-tracking-number) vai [AliExpress pasūtījumi](guide:aliexpress-orders).

## Ko nozīmē Speedaf izsekošanas statusi

Speedaf raksta skenējumus angļu valodā, citādi ķīniešu valodā, bet dažkārt tavas valsts valodā. Punkti parādās iekavās, piemēram, 【this】, rindas iekšpusē. Secībā, kādā tos iziet paka no Ķīnas:

| Speedaf raksta | Peek rāda | Ko tas nozīmē tev |
| --- | --- | --- |
| `processing, order has been inbounded` | Received by carrier | Iepriekš nosauktā Speedaf noliktava Ķīnā ir saņēmusi paku. |
| `processing assembling operation`, `processing, order has been outbounded` | In transit | Sakomplektēta partijā, tad izsūtīta no noliktavas. |
| `clearance in progress` | In transit | Eksporta deklarācija Ķīnā. |
| `Delivery to the airport`, `Cargo flight departured`, `Cargo flight arrived` | In transit | Uz lidostu, lidmašīnā, tad nolaidusies tavā valstī. |
| `Clearance handover`, `Customs clearance in progress` | At customs | Nogādāta no lidostas uz muitu tavā valstī. |
| `pending Tax` | At customs | Jāmaksā muitas nodoklis, pirms muita to izlaiž (sk. zemāk). |
| `Customs clearance tax paid` | At customs | Nodoklis samaksāts; muitošana turpinās. |
| `Customs Clearance Completed` | In transit | Muita to ir izlaidusi. |
| `Arrived at DC Warehouse`, `Arrival at Speedaf DC` | In transit | Speedaf noliktavā vai sadales centrā tavā valstī. |
| `Received in` | In transit | Pirmais Speedaf punkts tavā valstī to ir saņēmis. Tā nav jauna paņemšana. |
| `Loaded at`, `Departed for`, `Arrive at Distribution`, `Arrived at Site` | In transit | Pārvietojas starp Speedaf centriem un punktu, kas piegādā tev. |
| `scanned for delivery` | Out for delivery | Kurjers to paņēmis piegādei. |
| `Issue Parcel Reason【Rescheduled delivery】` | Delivery attempted | Piegāde pārcelta uz citu dienu, norādītu iekavās pēc tam. |
| `Issue Parcel Reason【Receiver Rejected Parcel】` | Needs attention | Paka tika noraidīta. |
| `Issue Parcel Reason【Delayed payment of tax by customer】` | At customs | Kurjers atgriezās, jo nodoklis nebija samaksāts. |
| `Please come to collect with the Pick-Up Code` | Ready for pickup | Tā gaida iepriekš nosauktajā Speedaf punktā. Izņem ar saņemšanas kodu. |
| `Parcel delivered 【Collected】`, `【Parcel delivered】` | Delivered | Piegādāta vai izņemta. Rinda var nosaukt saņemšanas punktu. |
| `Transported to the warehouse，【Return Overdue】` | Needs attention | Brauc atpakaļ uz Speedaf noliktavu. |
| `Warehouse received` | Returned to sender | Atgrieztā paka ir atpakaļ Speedaf noliktavā. |

Pliks `In Transit` var slēpt aizturēšanu: Speedaf iekšējais kods aiz tā ir inventarizācijai aizturēta paka. `Products not for personal use` un `Clearance Exception` nozīmē, ka muitai ir jautājums vai problēma; `Long Time Tax No Paid,Email To Sender` — ka nodoklis gaidījis ilgi un Speedaf raksta sūtītājam. Ķīniešu valodā meklē `进行处理，订单已操作入库` ("Received by carrier"), `清关中` ("At customs"), `已做派件扫描` ("Out for delivery") un `包裹【已签收】` ("Delivered").

## Speedaf piegāde: līdz durvīm, punkts un mēģinājumi

Speedaf izmanto savus pēdējās jūdzes kurjerus ar piegādi no durvīm līdz durvīm un pēcmaksu (COD). Lapa "Look for Service Site" parāda punktus kartē.

Piegādes noteikumi nāk no katras valsts sūtītājam rakstītajiem noteikumiem un atšķiras. Nigērijas un AAE noteikumi attiecas uz Speedaf iekšzemes piegādēm tur:

- **Apvienotie Arābu Emirāti:** "Every shipment will have 3 free delivery attempts"; nepiegādājama paka atgriežas pie sūtītāja.
- **Kenija, Uganda un Pakistāna:** paka atgriežas pie sūtītāja, ja tā "cannot be delivered successfully upon a third attempt", vai ja tu no tās atsakies vai atsakies maksāt maksas. Visas trīs piebilst, ka Speedaf piegādā uz adresi, "but not necessarily to the named receiver in person".
- **Nigērija un AAE:** paka skaitās nepiegādājama, ja atsakies no tās vai COD summas, ja adrese ir nepareiza vai ārpus Speedaf zonas, vai ja tava prasītā piegādes diena "exceeds Speedaf holding time". Neviena nenorāda šo glabāšanas laiku.

Speedaf nepublicē izņemšanas termiņu saviem punktiem. Palaidi garām kurjeru? Skati [neveiksmīgas piegādes](guide:missed-delivery).

## Speedaf muitas nodoklis: pending Tax

Ja jāmaksā muitas nodoklis, izsekošana apstājas pie `pending Tax`. Pakai uz Dienvidāfriku Speedaf izsekošanas lapa tad pie pavadzīmes numura rāda saiti "I want to pay taxes" un pēc samaksas "Taxes paid".

Ja SMS vai e-pasts prasa maksāt, vispirms salīdzini to ar izsekošanu vietnē speedaf.com: skati [krāpnieciskas piegādes īsziņas](guide:delivery-scam-texts) un [muitā aizturētas pakas](guide:customs).

## Speedaf paka kavējas, pazudusi vai piegādāta, bet nav saņemta

**Iestrēgusi.** Ja izsekošana nav kustējusies dienām ilgi, skati [pakas no Ķīnas izsekošana](guide:tracking-from-china) un [izsekošana neatjauninās](guide:tracking-not-updating).

**Kurš var iesniegt pretenziju.** Speedaf noteikumi Kenijai, Ugandai un Pakistānai saka "The claim is only between the shipper and SPEEDAF"; Nigērijas un AAE — "Claims will only be settled with the Shipper." Tiešsaistes pasūtījumam sūtītājs ir veikals, tāpēc prasi veikalam vai tirdzniecības platformai naudas atmaksu vai jaunu paku.

**Ziņo veikalam ātri.** Speedaf noteikumi nosaka īsus termiņus:

- **Bojājums:** rakstiski 7 kalendāro dienu laikā no piegādes Kenijā un Ugandā, 72 stundu laikā Nigērijā un AAE, 48 stundu laikā Saūda Arābijā.
- **Piegādāta, bet nav saņemta:** apstrīdēts piegādes apliecinājums 5 kalendāro dienu laikā Nigērijā un AAE, 5 darba dienu laikā Pakistānā.
- **Pazudusi:** Nigērijā un AAE izsekošanas sūdzība 14 kalendāro dienu laikā no savākšanas. Bez skenējuma ilgāk par 24 stundām Speedaf meklē 7 darba dienas un tad pasludina paku par pazudušu, ja tā netiek atrasta.

Speedaf izsekošanas lapa nosauc, kurš parakstījās par paku: vispirms pārbaudi to. Vairāk ceļvežos [piegādāta, bet nav saņemta](guide:delivered-not-received) un [pazudušas pakas](guide:lost-parcel).

## Speedaf kontakttālrunis un klientu apkalpošana

Kā lasīts 2026. gada 28. oktobrī (Ēģipte un Maroka 8. novembrī, Nigērija un Ķīna 2026. gada 14. novembrī), katras valsts Speedaf vietne norāda savus kontaktus lapas apakšā (Īrija un Zambija atveras no valsts izvēlnes: izvēlies valsti, tad English):

| Valsts | Tālrunis | E-pasts | Darba laiks |
| --- | --- | --- | --- |
| Nigērija | +234 800 070 7070, +234 708 063 6400, +234 9073064940 (arī WhatsApp) | ng.info@speedaf.com, nigeria.info@speedaf.com | P–Pk 8:00–17:00, S 8:00–14:00 |
| Gana | +233 30 824 9100 | gh.info@speedaf.com | P–S 8:30–17:30 |
| Kenija | +254 741 000 666, +254 741 000 888; WhatsApp +254 741000666 | kenya.info@speedaf.com | P–Pk 8:00–18:00, S 8:00–14:00 |
| Uganda | +256 709 198 795 | ug.info@speedaf.com | P–Pk 9:00–17:00, S 9:00–14:00 |
| Zambija | +260 971269390 | zm.info@speedaf.com | P–Pk 7:45–17:15, S 8:00–13:00 |
| Dienvidāfrika | +27 108247184, +27 726393849; WhatsApp +27 664562613 | cs.southafrica@speedaf.com | nav norādīts |
| Pakistāna | +92 311 118 7654; WhatsApp +92 3450010817 | pk.info@speedaf.com | P–Sv 9:00–18:00 |
| AAE | +971 800 178 | ae.info@speedaf.com | P–S 9:00–18:00 |
| Saūda Arābija | nav norādīts | sa.info@speedaf.com | nav norādīts |
| Īrija | +35312633068; WhatsApp +353 834281088 | info_customerserviceie@speedaf.com | P–Pk 8:30–17:30 |
| Ēģipte | +20 15818, +20 1050383370 | eg.info@speedaf.com | S–C 9:00–18:00 |
| Maroka | +212 522 100 888 | ma.info@speedaf.com | P–Pk 9:00–18:00 |
| Ķīna | +86 400 888 0975 | info@speedaf.com | P–Pk 9:30–18:30 |

Speedaf Help Center pievieno tālruņa līnijas pārējām saraksta valstīm: Kazahstāna +7 778 371 9358, Maurīcija 4687316, Maldīvija +960 7678788, Šveice +41 798559737 (WhatsApp +41 786030610, ch.info@speedaf.com, P–Pk 8:00–18:30), Serbija +41 798559737, Melnkalne +382 60021040, Albānija +355 45620111. Katrā vietnē ir arī forma "Customer Support".

## Seko Speedaf pakai ar Peek

[Peek](/) atpazīst Speedaf numuru pēc formas, kad tas sākas ar NG, GH, KE, UG, RW, ZM, ZA, EG, MA, SA, AE, PK, KZ, MU, RE, MV vai TR, kam seko 9 cipari un R vai E, vai kad aiz viena no šiem kodiem, CV vai IE ir 12 cipari un T. Ja aiz 12 cipariem nav T, ar formu vien nepietiek: Peek jautā Speedaf, un redzēsi "Checking tracking services…", tad "Speedaf has this parcel.", ja Speedaf pazīst numuru. Peek nepazīst numura formu Šveicei, Albānijai, Melnkalnei vai Serbijai: tām un jebkuram numuram, kas neatbilst nevienai formai, izvēlies "Speedaf" ar "Change". speedaf.com izsekošanas saite ar `tradeNo=` tiek lasīta kā Speedaf neatkarīgi no tajā esošā numura. Peek sūta numuru ar lielajiem burtiem, tāpēc mazie burti der.

Peek lasa pašas Speedaf izsekošanu: statusu, vēsturi, galamērķa valsti un piegādes laiku. Katrs skenējums nes sava punkta pulksteni — Ķīnas noliktavās, pēc tam tavas valsts —, un Peek to rāda tavas ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar "Times are in your time zone:" un tās nosaukumu. Speedaf nosauc punktus tikai rindu iekšpusē, tāpēc kartes nav; paredzamo piegādes dienu Peek parasti nerāda: kad Speedaf pārceļ piegādi uz citu dienu, jaunā diena ir šī skenējuma rindā. Ja Speedaf pazīst numuru, bet nerāda skenējumus, kā dažām vecākām pakām, Peek rāda "Waiting for Speedaf" un turpina pārbaudīt; 12 ciparu numuram, kas nav reģistrēts zem Speedaf, pakas lapā redzams jautājums "Do you know who delivers it?", līdz kāds pārvadātājs numuru atpazīst. Ja Speedaf divas dienas vēlāk joprojām nepazīst zem Speedaf reģistrētas pakas numuru un nekas cits par to nav atbildējis, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Peek kontā numurs pēc tam tiek atkārtoti pārbaudīts tikai 3 un 7 dienas pēc pievienošanas, bet pēc 14 dienām vairs ne, ja vien sūtījumu neatsvaidzina vai neatver tā saiti.

Par paku parakstījušās personas vārds paliek tev piegādes skenējumā; kopīgota saite to paslēpj un rāda šo skenējumu kā `Delivered`. Peek izlaiž arī piegādes apliecinājumu, muitas apmaksas saiti un kastu skaitu, un seko tikai tavam pievienotajam numuram, ne citām pavadzīmes kastēm. Speedaf piegādā pati, tāpēc otra pārvadātāja nav.

Kamēr paka ir atvērta vai piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm un līdz ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika dienā, kad Speedaf noskenē paku kā nodotu piegādei, kamēr atbild Speedaf paša izsekošana (tikai caur izsekošanas servisiem reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm tajā dienā); citādi reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Pēc divām dienām bez ziņām (12 stundām, kamēr paka joprojām rāda "Label created" vai "Received by carrier") Peek pārbauda reizi stundā, bet pēc septiņām dienām bez ziņām statusā "Label created" — ik pēc 6 stundām. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem vai "Delivery only". Tas nevar tavā vietā samaksāt muitu, pārplānot piegādi vai sazināties ar Speedaf vai veikalu.

## Jautājumi par Speedaf izsekošanu

### Vai Speedaf Express ir uzticams?

Jā. Speedaf ir 2019. gadā dibināts loģistikas uzņēmums ar ZTO starp sākotnējiem akcionāriem, kas uztur savu izsekošanu vietnē speedaf.com un pēdējās jūdzes kurjerus Āfrikā, Tuvajos Austrumos, Pakistānā un atsevišķos Eiropas tirgos.

### Uz kurām valstīm Speedaf piegādā un cik ilgi tas aizņem?

Papildus Ķīnai Speedaf norāda Ēģipti, Dienvidāfriku, Maroku, AAE, Ganu, Nigēriju, Keniju, Ugandu, Saūda Arābiju, Pakistānu, Kazahstānu, Maurīciju, Maldīviju, Šveici, Melnkalni, Albāniju, Īriju, Serbiju un Zambiju. Tā eParcel pakalpojums norāda 5–10 darba dienu orientējošu tranzīta laiku no Ķīnas (nav garantēts).

### Ko Speedaf izsekošanā nozīmē "pending Tax"?

Pirms tavas valsts muita izlaiž paku, jāmaksā muitas nodoklis vai nodeva (Dienvidāfrikai speedaf.com pievieno saiti "I want to pay taxes"). Pēc apmaksas seko `Customs clearance tax paid` un `Customs Clearance Completed`.

### Cik piegādes mēģinājumu veic Speedaf?

AAE Speedaf noteikumi paredz 3 bezmaksas piegādes mēģinājumus, bet Kenijā, Ugandā un Pakistānā paka atgriežas pie sūtītāja, ja trešais mēģinājums neizdodas vai atsakies no piegādes vai maksām.

### Kā sazināties ar Speedaf klientu apkalpošanu Nigērijā, Kenijā, Ganā, Pakistānā vai AAE?

Izmanto savas valsts vietējo tālruņa līniju vai e-pastu no tabulas augstāk — piem., Nigērija `+234 800 070 7070`, Kenija `+254 741 000 666`, Gana `+233 30 824 9100`, Pakistāna `+92 311 118 7654` vai AAE `+971 800 178`. Pretenzijas kārto tikai ar sūtītāju, tāpēc ātri sazinies arī ar veikalu.

:::sources
- [Speedaf: Enterprise Introduction](https://www.speedaf.com/ng-en/business/about-us) – dibināts 2019, ZTO
- [Speedaf: Select your location and language](https://www.speedaf.com/cn-en/user-opt/locale-select) – valstis; Īrijas un Zambijas kontakti (izvēlies valsti, tad English); Ķīnas kontakti (lasīts 2026. gada 14. novembrī)
- [Speedaf: Speedaf eParcel](https://www.speedaf.com/ke-en/product/intl-straight-small) – pakas no Ķīnas tiešsaistes pārdevējiem, 5-10 darba dienas
- [Speedaf: Warehouse & Fulfillment](https://www.speedaf.com/ke-en/product/warehouse-promise) – pašu pēdējās jūdzes kurjeri, COD
- [Speedaf: Last-mile delivery](https://www.speedaf.com/ke-en/product/warehouse-delivery) – COD, no durvīm līdz durvīm
- [Speedaf: Help Center](https://www.speedaf.com/ng-en/help) – tranzīta laiks; izsekošana vietnē vai klientu lietotnē, līnijas pa valstīm (lasīts 2026. gada 14. novembrī)
- [Speedaf: Track](https://www.speedaf.com/ng-en/send-parcel) – līdz 20 numuriem; nodokļu saite Dienvidāfrikai
- [Speedaf: Look for Service Site](https://www.speedaf.com/ke-en/location-map) – punktu karte
- [Speedaf: Customer Support](https://www.speedaf.com/ng-en/service/support) – saziņas forma
- [Speedaf Nigeria: Home](https://www.speedaf.com/ng-en) – tālruņi, e-pasti, darba laiks, WhatsApp (lasīts 2026. gada 14. novembrī)
- [Speedaf Ghana: Home](https://www.speedaf.com/gh-en) – tālrunis, e-pasts, darba laiks
- [Speedaf Kenya: Home](https://www.speedaf.com/ke-en) – tālruņi, e-pasts, darba laiks, WhatsApp
- [Speedaf Uganda: Home](https://www.speedaf.com/ug-en) – tālrunis, e-pasts, darba laiks
- [Speedaf South Africa: Home](https://www.speedaf.com/za-en) – tālruņi, e-pasts, WhatsApp
- [Speedaf Pakistan: Home](https://www.speedaf.com/pk-en) – tālrunis, e-pasts, darba laiks, WhatsApp
- [Speedaf UAE: Home](https://www.speedaf.com/ae-en) – tālrunis, e-pasts, darba laiks
- [Speedaf Saudi Arabia: Home](https://www.speedaf.com/sa-en) – e-pasts
- [Speedaf Egypt: Home](https://www.speedaf.com/eg-en) – tālruņi, e-pasts, darba laiks (lasīts 2026. gada 8. novembrī)
- [Speedaf Morocco: Home](https://www.speedaf.com/ma-en) – tālrunis, e-pasts, darba laiks (lasīts 2026. gada 8. novembrī)
- [Speedaf Kenya: Terms and Conditions](https://www.speedaf.com/ke-en/service-rule) – mēģinājumi, atteikums, saņēmējs, pretenzijas, piegādes laiki
- [Speedaf Uganda: Terms and Conditions](https://www.speedaf.com/ug-en/service-rule) – tas pats Ugandai
- [Speedaf Pakistan: Terms and Conditions](https://www.speedaf.com/pk-en/service-rule) – mēģinājumi, saņēmējs, pretenzijas, apstrīdēta piegāde
- [Speedaf UAE: Terms & Conditions](https://www.speedaf.com/ae-en/service-rule) – iekšzemes piegāde: mēģinājumi, nepiegādājamas pakas, pretenziju termiņi, pretenzijas ar sūtītāju
- [Speedaf Nigeria: Service Agreement](https://www.speedaf.com/ng-en/service-rule) – iekšzemes piegāde: nepiegādājamas pakas, pretenziju termiņi, pretenzijas ar sūtītāju
- [Speedaf Saudi Arabia: Express Shipping Terms](https://www.speedaf.com/sa-en/service-rule) – bojājums 48 stundu laikā
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – tīkls, numuru formas (RE, RW un TR pārbaudīts 2026. gada 8. novembrī), skenējumu formulējumi un nozīmes, ko rāda Speedaf lapa un Peek
:::
