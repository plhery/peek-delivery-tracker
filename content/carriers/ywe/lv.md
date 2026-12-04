---
title: YWE (YanwenExpress) sūtījuma sekošana: numuri un statusi
description: Sekojiet YWE (YanwenExpress) sūtījumam ASV: kā izskatās YWE numurs, ko nozīmē katra skenēšana no centra līdz durvīm un kam jautāt.
slug: ywe-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-04
---

YWE (YanwenExpress, ko pārvalda Yanwen Express LLC) ir pēdējās jūdzes piegādes uzņēmums Amerikas Savienotajās Valstīs: tas nogādā pakas no saviem centriem līdz jūsu durvīm tiešsaistes veikaliem, mazumtirgotājiem un tirdzniecības platformām. Tā numuri sastāv no YWE un 14 cipariem: ielīmējiet savējo augstāk esošajā lodziņā vai pašas YWE izsekošanas lapā vietnē [yanwenexpress.com](https://www.yanwenexpress.com/tracking.html).

## Kā izskatās YWE izsekošanas numurs

YWE numuri sastāv no YWE un 14 cipariem, kopā 17 rakstzīmes. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `YWE48291057364911` | YWE un 14 cipari: YWE numurs. |
| `YWE4829105736491` | Tikai 13 cipari: nav YWE formāts. Pārbaudiet, vai netrūkst kāda cipara; ja neviens pārvadātājs par to neatbild, tā lapa vietnē peektracker.com rāda „This starts like a YWE tracking number but is one character short, so it may be mistyped.“ |
| `YWLAX482910573649` | YW, trīs burti un 12 cipari: [Yanwen](carrier:yanwen) numurs, nevis YWE. |

Ielīmējot numuru Peek, atstarpēm un mazajiem burtiem nav nozīmes.

**Kur to atrast.** Veikala nosūtīšanas e-pastā vai jūsu pasūtījuma lapā. Ja nevarat to atrast, skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number).

**Izsekošanas saite.** Saite uz YWE izsekošanas lapu, kas beidzas ar `?label=` un numuru, atver šo paku. Peek varat ielīmēt visu saiti. YWE izsekošanas lapa pieņem līdz 30 numuriem vienlaikus.

## YWE izsekošanas statusu skaidrojums

YWE izsekošanas lapa uzskaita katru skenēšanu ar tās datumu un laiku, nobīdi no GMT, kā arī pilsētu un štatu, sākot ar jaunāko. Skenēšanas ieraksti ir angļu valodā. Secībā, kādā paka tos saņem:

| Ko saka YWE | Ko tas nozīmē jums | Ko rāda Peek |
| --- | --- | --- |
| `Shipping Order Created.` | Sūtītājs ir pieteicis piegādi pie YWE. Pakas vēl nav pie YWE. | „Label created“ |
| `Container picked up by YWE,LAX01 Awaiting Item.` | YWE ir savācis konteineru, kurā atlidoja jūsu paka. Pati paka vēl nav noskenēta. | „In transit“ |
| `Container received` | Centrs ir pieņēmis konteineru. | „In transit“ |
| `Parcel received by in LAX01.` | Pašas pakas pirmā skenēšana YWE centrā. `Parcel received by NJC01.`, bez „in“, ir tā pati skenēšana citā centrā. | „In transit“ |
| `Parcel departed from Facility.` | Paka ir izbraukusi no centra. | „In transit“ |
| `Parcel received by transit facility.`, `In processing at transit facility.`, `Parcel departed from Transit Facility.`, `In transit to next facility.` | Ceļā esošā centrā, pirms stacijas, kas apkalpo jūsu apkaimi. | „In transit“ |
| `Parcel received by local  Facility.` | Piegādes stacijā, t. i., depo, kas apkalpo jūsu apkaimi. | „In transit“ |
| `Parcel is out for delivery.` | Piegādes maršrutā. | „Out for delivery“ |
| `Parcel has been delivered.(Front door)` | Piegādāta. Iekavās norādīts, kur paka tika atstāta. | „Delivered“ |
| `Parcel delivery abnormal [Restricted Address].Parcel will be returned to the warehouse.` | Piegāde neizdevās kvadrātiekavās norādītā iemesla dēļ. Paka atgriežas YWE noliktavā, nevis pie sūtītāja. | „Delivery attempted“ |
| `Parcel delivery failed [Wrong Address]. Parcel will be returned to the warehouse.` | Tas pats, formulēts kā neveiksmīga piegāde: atpakaļ uz YWE noliktavu, no kurienes paka atkal var doties piegādē. | „Delivery attempted“ |
| `Return to sender` | Paka tiek sūtīta atpakaļ. Tā vēl nav sasniegusi sūtītāju. | „Needs attention“ |
| `Returned to sender, shipment has been received in sender warehouse.` | Atpakaļ pie sūtītāja. | „Returned to sender“ |

**Kodi, iemesli un vietas.** `LAX01` un `NJC01` ir centru kodi: skenēšanas citos centros to vietā satur savu kodu. Tāpat `[Restricted Address]` ir viens neveiksmīgas piegādes iemesls un `(Front door)` – viena vieta, kur paka tiek atstāta: citās skenēšanās tiek norādīti citi iemesli un vietas.

**Alert ne vienmēr nozīmē problēmu.** YWE izsekošanas lapa pēc pēdējās skenēšanas iedala pakas kategorijās Awaiting, Transit, Delivered, Alert un Returned. Tā ierindo `Parcel received by local  Facility.`, t. i., saņemšanu piegādes stacijā, sadaļā Alert, lai gan tas ir parasts posms. Peek to rāda kā „In transit“.

**Citi formulējumi.** Skenēšana, kuras nav tabulā, Peek tiek rādīta tā, kā to uzrakstījis YWE, un Peek, kur iespējams, nosaka tās posmu pēc vārdiem.

**Laiki.** Katrai skenēšanai pievienota tās centra nobīde no GMT. Peek šādi nolasa laikus un visus tos rāda jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu.

## Kas piegādā YWE pakas

**Amerikas Savienotās Valstis.** Pēdējo jūdzi YWE veic pats, izmantojot to, ko tā vietne sauc par „Delivery Service Partner networks nationwide“: vietējās piegādes komandas, kas jebkur ASV pievienojas tā tīklam, lai piegādātu vai savāktu tam pakas. Peek kodā YWE vēsture ved no YWE centra vai no paņemšanas pie sūtītāja līdz jūsu durvīm un nenosauc nevienu citu pārvadātāju.

YWE norāda, ka darbību sācis Losandželosā 2024. gadā un plāno līdz 2026. gada beigām aptvert lielāko daļu Amerikas Savienoto Valstu.

**Piegādes mēģinājumi un saņemšana.** YWE nepublicē noteikumus par to, cik reizes mēģina piegādāt, par paziņojuma kartītēm vai saņemšanas punktiem. Pēc neveiksmīga mēģinājuma tā skenēšana norāda, ka paka atgriežas YWE noliktavā. Lai apjautātos par jaunu piegādi, rakstiet YWE e-pastu (zemāk) ar izsekošanas numuru, savu pilno adresi un piegādes norādēm. Skatiet [nokavēta piegāde](guide:missed-delivery).

**Apvienotā Karaliste, Īrija, Kanāda un Austrālija.** YWE nenorāda nevienu pakalpojumu ārpus Amerikas Savienotajām Valstīm. Ja jums ir iedots YWE numurs pakai uz citu valsti, jautājiet pārdevējam, kurš pārvadātājs to tur piegādā.

**YWE un Yanwen.** [Yanwen](carrier:yanwen) ir atsevišķs pārvadātājs Peek ar saviem numuriem un izsekošanas lapu, un YWE vietnē nav teikts, vai abi ir saistīti. Kad Yanwen izsekošanas lapa nosauc YanwenExpress par pakas izplatītāju un norāda tai YWE numuru, Peek rāda „Delivery with YWE“ un vaicā arī YWE izsekošanas lapai. Kamēr YWE ir tikai paziņojums par paku bez savas skenēšanas, tā vietā tiek rādīts „Announced to YWE, not received yet“. Tiklīdz YWE parāda skenēšanu, kas ir vismaz tikpat jauna kā Yanwen pēdējā, Peek seko pakai YWE izsekošanas lapā un saglabā Yanwen skenēšanas.

## YWE paka nepienāk vai izsekošana ir iestrēgusi

**`NOT_FOUND`.** YWE izsekošanas lapa to rāda numuram, kuram tai nav skenēšanu, un uzskaita iespējamos cēloņus: paka vēl nav pieņemta vai noskenēta, numurs ir nepareizs vai tā tika nosūtīta tik sen, ka izsekošanas dati ir zuduši. Peek rāda „Waiting for YWE“ un turpina pārbaudīt. Salīdziniet numuru ar pārdevēja ziņojumu: YWE un 14 cipari. Ja pēc dažām dienām nekas neparādās, jautājiet pārdevējam, vai paka tika nosūtīta.

**Iestrēdzis pie `Shipping Order Created.`** YWE ir piegādes dati, nevis pati paka. YWE pirmo reizi noskenē paku, kad to paņem no sūtītāja vai saņem savā ASV centrā, tāpēc jautājiet pārdevējam, kur paka atrodas pašlaik un kad tā tika nosūtīta. Ja tā tika nosūtīta no Ķīnas, skatiet [pakas izsekošana no Ķīnas](guide:tracking-from-china).

**Iestrēdzis pie `Container picked up by YWE,LAX01 Awaiting Item.`** YWE ir saņēmis konteineru, bet vēl nav noskenējis jūsu paku ārā no tā.

**`Parcel delivery abnormal` vai `Parcel delivery failed`.** Piegāde neizdevās kvadrātiekavās norādītā iemesla dēļ, un paka atgriežas YWE noliktavā. Rakstiet YWE e-pastu ar numuru, savu pilno adresi un piegādes norādēm, kā arī informējiet pārdevēju.

**`Return to sender`.** Paka ir ceļā atpakaļ. Kad parādās `Returned to sender, shipment has been received in sender warehouse.`, tā ir pie sūtītāja. Lūdziet pārdevējam naudas atmaksu vai jaunu paku. Skatiet [atgriezta sūtītājam](guide:returned-to-sender).

**Piegādāta, bet nekas nav saņemts.** Iekavas piegādes skenēšanā, piemēram, `(Front door)`, norāda, kur tā tika atstāta. Piegādātai pakai YWE izsekošanas lapā ir saite „view receipt“: ievadiet savu ZIP kodu laukā „Recipient's postal code“, lai redzētu piegādes fotoattēlus, ja tādi ir. Pēc tam rakstiet YWE e-pastu un informējiet pārdevēju. Skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Pazudusi.** YWE konti ir paredzēti tikai uzņēmumiem, tāpēc YWE klients ir uzņēmums, kas pieteica piegādi, nevis jūs. Lūdziet pārdevējam vai tirdzniecības platformai naudas atmaksu vai jaunu paku. YWE vietnē nav norādīta pretenziju iesniegšanas kārtība saņēmējiem. Skatiet [pazudušas pakas](guide:lost-parcel) un plašāk sadaļā [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating).

## YWE kontakttālrunis un klientu atbalsts

Pēc 2026. gada 10. novembra datiem YWE vietnē angļu valodā norādīts:

- **E-pasts**: adrese katras lapas kājenē. Uz tās noklikšķinot, redzams, kas jānosūta: jūsu jautājums, izsekošanas numurs, bet e-pasta tekstā – pilna adrese, piegādes norādes, tālruņa numurs un e-pasta adrese, kā arī jūsu lūgums.
- **Tālrunis**: nav. Lapā Customer support rakstīts „Calling us for further enquiries“, taču nav norādīts ne numurs, ne darba laiks.
- **BUJ**: lapā Customer support, rakstīti piegādes partneriem, nevis cilvēkiem, kuri gaida paku.

Par savu pasūtījumu jautājiet pārdevējam. Par pašu piegādi rakstiet YWE e-pastu.

## Sekojiet YWE pakai ar Peek

[Peek](/) atpazīst YWE numuru pēc tā formas – YWE un 14 cipari, ko neizmanto neviens cits pārvadātājs tā katalogā – un pēc tā vaicā YWE izsekošanas lapai. Der arī saite uz YWE izsekošanas lapu. Nav nepieciešams konts, pasta indekss vai tālruņa numurs.

Peek rāda statusu, katru skenēšanu ar tās pilsētu, štatu un valsti, kā arī piegādes laiku. Atkārtotas skenēšanas tiek izlaistas. Ja piegādes skenēšanā ir norādīts saņēmēja vārds, jums tas paliek redzams šajā skenēšanā; kopīgotā saitē piegāde tiek rādīta bez tā.

YWE izsekošanas lapa var arī rādīt paredzamo piegādes datumu, kamēr paka ir ceļā, karti ar šofera atrašanās vietu un piegādes fotoattēlus. Peek šīs lietas izlaiž, tāpat kā skenēšanas vietas ielas rindas. Tas nerāda paredzamo piegādes datumu.

YWE izsekošanas lapa nenosauc nevienu citu pārvadātāju, tāpēc pakai, kas pievienota ar tās YWE numuru, Peek nerāda rindu „Delivery with“ un līdz pat piegādei seko YWE izsekošanas lapai. Ja YWE izsekošanas lapa nav sasniedzama, Peek tikmēr vaicā izsekošanas servisiem.

Kamēr paka jums ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 10 minūtēm, bet dienā, kad paka ir nodota piegādei, no plkst. 6:00 pēc vietējā laika – līdz ik pēc 2 minūtēm, kamēr atbild pašas YWE izsekošanas lapa (tikai caur izsekošanas servisiem – reizi stundā, pēc klusas dienas ik pēc 3 stundām un tajā dienā līdz ik pēc 15 minūtēm); citādi – reizi stundā. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, bet pēc septiņām dienām bez jaunumiem pie „Label created“ – ik pēc 6 stundām. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenēšanu, tikai svarīgiem posmiem (piegādi, saņemšanu, muitu, neveiksmīgiem mēģinājumiem un atgriešanu) vai „Delivery only“. Tas nevar jūsu vietā sazināties ar YWE vai pārdevēju.

## Jautājumi par YWE izsekošanu

### Kas ir YWE (YanwenExpress)?

Pēdējās jūdzes piegādes uzņēmums Amerikas Savienotajās Valstīs, ko pārvalda Yanwen Express LLC. Tas piegādā pakas tiešsaistes veikaliem, mazumtirgotājiem un tirdzniecības platformām ar vietējo piegādes komandu tīkla starpniecību un norāda, ka darbību sācis Losandželosā 2024. gadā.

### Vai YWE ir tas pats, kas Yanwen?

Peek tos uzskata par diviem dažādiem pārvadātājiem: Yanwen ir savi numuri un izsekošanas lapa, un YWE vietnē nav teikts, vai abi ir saistīti. Kad Yanwen izsekošanas lapa nosauc YanwenExpress par pakas izplatītāju un norāda tai YWE numuru, Peek seko šim numuram arī YWE izsekošanas lapā.

### Kur varu izsekot YWE paku?

Augstāk esošajā lodziņā vai YWE izsekošanas lapā vietnē yanwenexpress.com, kas pieņem līdz 30 numuriem vienlaikus. Izmantojiet pilnu numuru: YWE un 14 ciparus.

### Ko nozīmē „Container picked up by YWE“?

YWE ir savācis konteineru, kurā atlidoja jūsu paka. Kods aiz komata, piemēram, LAX01, nosauc centru. Jūsu pakas pašas skenēšana, `Parcel received by in LAX01.`, parādās vēlāk. Abos gadījumos Peek rāda „In transit“.

### Ar ko sazināties par pazudušu YWE paku?

Vispirms ar pārdevēju: tas pieteica piegādi pie YWE. YWE jautājumus pieņem pa e-pastu uz adresi vietnes kājenē, norādot izsekošanas numuru. Tālruņa numuru tas nenorāda.

:::sources
- [YanwenExpress: home page](https://www.yanwenexpress.com/) – pēdējās jūdzes piegāde Amerikas Savienotajās Valstīs caur Delivery Service Partner tīkliem, 30 numuri vienlaikus, e-pasts kājenē un kas jānosūta
- [YanwenExpress: About us](https://www.yanwenexpress.com/about.html) – Losandželosa 2024. gadā, lielākā daļa Amerikas Savienoto Valstu līdz 2026. gada beigām
- [YanwenExpress: Tracking](https://www.yanwenexpress.com/tracking.html) – skenēšanas ar to GMT nobīdi, pilsētu un štatu, Awaiting, Transit, Delivered, Alert un Returned kategorijas, NOT_FOUND un tā iespējamie cēloņi, piegādes logs, šofera karte, „view receipt“ ar saņēmēja pasta indeksu, 30 numuri
- [YanwenExpress: Customer support](https://www.yanwenexpress.com/contactus.html) – nav norādīts tālruņa numurs vai darba laiks, BUJ piegādes partneriem
- [YanwenExpress: Join us](https://www.yanwenexpress.com/joinus.html) – piegādes komandas visā Amerikas Savienotajās Valstīs, kas pievienojas tīklam
- [YanwenExpress: Privacy Policy](https://customer-portal.yanwenexpress.com/agreement/Yanwen_privacy_policy) – Yanwen Express LLC, konti tikai uzņēmumiem
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nosaukumi, YWE numura forma, izsekošanas lapa un tās saite, skenēšanu formulējumi un to posmi, centru kodi, iemesli un vietas, ierindošana Alert, nobīdes no GMT, vietas un vārdi, ko Peek saglabā vai izlaiž, ko Peek izlaiž, nav cita pārvadātāja YWE vēsturē, nodošana no Yanwen, kad tas nosauc YanwenExpress
:::
