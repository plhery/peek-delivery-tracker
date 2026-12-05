---
title: JS Express izsekošana: JSE…YQ numuri, skeni un piegāde
description: Izsekojiet JS Express (急速国际) sūtījumu no Ķīnas: kā izskatās JSE…YQ numurs, ko nozīmē skeni un kas piegādā ASV, Kanādā un Eiropā.
slug: js-express-sutijuma-sekosana
published: 2026-11-29
updated: 2026-11-29
---

JS Express (急速国际, arī JS EXP) ir Ķīnas loģistikas uzņēmums pārrobežu interneta veikaliem, ko Sudžou pārvalda 急创速供应链管理（苏州）有限公司. Ja veikals nosūtīja jūsu pasūtījumu ar JS Express, numurs sākas ar JSE un beidzas ar YQ: ielīmējiet to augstāk esošajā laukā. JS Express nogādā sūtījumu ārā no Ķīnas, un kurjers jūsu valstī to piegādā: vēsturē redzams USPS, GOFO vai SpeedX ASV, Straightship Kanādā, Yodel Apvienotajā Karalistē, DHL, iMile vai J&T Express Vācijā, Colissimo Francijā un CTT Express Spānijā, kā arī FedEx dažās līnijās.

## JS Express izsekošanas numurs: kā tas izskatās

JS Express pavadzīmes veido JSE, divi burti, desmit cipari un YQ — kopā 17 rakstzīmes. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `JSEAA0000000000YQ` | JSE, divi burti, desmit cipari un YQ: JS Express pavadzīme. |
| `JSEAA000000000YQ` | Tikai deviņi cipari: nav JS Express formāts. Pārbaudiet, vai netrūkst cipara. |
| `JXCAA0000000000YQ` | Arī beidzas ar YQ, bet sākas ar JXC: [Juxi Express](carrier:juxi-express) numurs. |

Citi Ķīnas ekspeditori izmanto to pašu izkārtojumu ar saviem sākuma burtiem: FEI priekš 17FEIA, WNB priekš WanbExpress, SFC priekš SFC, CJP priekš CJ Packet. JSE apzīmē JS Express. Atstarpes un mazie burti Peek neietekmē. Tas nolasa nulli, kas ievadīta otrā burta vietā, kā O, bet burtu O starp desmit cipariem — kā nulli. JS Express izsekotājam vajadzīgs viss numurs: tā daļa neko neatrod.

**Kur to atrast.** Veikals norāda numuru nosūtīšanas e-pastā vai jūsu pasūtījuma lapā. JS Express norāda, ka cieši sadarbojas ar Amazon, Walmart, Shopify, eBay, AliExpress, Wish un Shopee. Ja nevarat to atrast, skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number).

**Nav koplietojamas saites.** JS Express izsekošanas lapas pieņem numuru veidlapā, tāpēc neviena saite neatver vienu sūtījumu: nokopējiet numuru. Angļu lapa „Express Query“ atbild uzreiz; ķīniešu lapa vispirms pieprasa attēla kodu (验证码).

## JS Express izsekošanas statusu skaidrojums

JS Express lapa uzskaita katru skenu kā laiku, vietu 【iekavās】 un tekstu, jaunākos vispirms, ar „Latest“ augšā. Formulējumi pārsvarā ir angļu valodā. Secībā, kādā sūtījums tos saņem:

| JS Express saka | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Electronic notification of order creation received.` | Veikals nosūtījis pasūtījuma datus JS Express. Sūtījuma pie JS Express vēl nav. | „Label created“ |
| `PRE-ADVICE` | Partnerim ir sūtījuma dati, pirms JS Express noliktava saņēmusi sūtījumu. | Posms, kurā sūtījums jau bija |
| `Item has been collected` | JS Express noliktavā Ķīnā ir sūtījums: pirmais īstais skenējums. | „Received by carrier“ |
| `Item inbound in sorting center.`, `Item outbound in sorting center.` | Sašķirots JS Express Ķīnā. | „In transit“ |
| `Domestic allocation has begun`, `Under domestic allocation` | Joprojām JS Express noliktavā Ķīnā pēc šķirošanas un pirms nosūtīšanas. | „In transit“ |
| `Waybill Generated for` | Kurjers jūsu valstī izveidojis savu pavadzīmi, kamēr sūtījums vēl atrodas JS Express noliktavā Ķīnā. | „Label created“ vai posms, kurā sūtījums jau bija, parasti „In transit“ |
| `Arrive at transit center` | JS Express tranzīta centrā Ķīnā starp šķirošanu un izlidošanu. | „In transit“ |
| `Item departed from origin.`, `Arrive at international airport to abroad` | Ceļā prom no noliktavas, tad lidostā Ķīnā. | „In transit“ |
| `Arrived at export center`, `Exports Center Sorting and Packing`, `Arrived at Origin Port` | Dažās līnijās starp abiem iepriekšējiem: eksporta centrs Ķīnā sašķiro un iepako sūtījumu, tad tas sasniedz izejas ostu Ķīnā. | „In transit“ |
| `Shipment arrived at facility and measured.`, `Depart from facility to service provider.` | Punkts Ķīnā nosver un nomēra sūtījumu, tad nosūta to tālāk līnijai, kas to pārvadā pa gaisu. | „In transit“ |
| `Start on-site transportation and shipment` | Lidostā Ķīnā pēc ierašanās tur: sākusies apstrāde uz vietas, pirms Ķīnas eksporta muita izlaiž sūtījumu. | „In transit“ |
| `Released From Export Customs` | Ķīnas eksporta muita ir pabeigta. Ne jūsu valsts muita. | „In transit“ |
| `DEPART ORIGIN AIRPORT`, `Departure from the original airport`, `Item Flight departure`, `Initial landing`, `Connecting flights flight takeoff` | Lidojums izlidojis, reizēm ar starpnosēšanos un savienoto lidojumu. | „In transit“ |
| `ARRIVED AT DESTINATION AIRPORT`, `Arrival to the destination airport`, `Item Flight landing`, `NOA-Notification of arrival from GHA` | Nolaidies jūsu valstī. NOA ir lidostas virszemes apkalpotāja paziņojums par ierašanos. | „In transit“ |
| `The customs clearance agent is queuing up to pick up the goods` | Muitas aģents jūsu valstī stāv rindā lidostas kravas terminālī, lai saņemtu sūtījumu: vēl ne aģentam, ne muitai tā nav. | „In transit“ |
| `The customs clearance agent has picked up the goods` | Aģents izņēmis sūtījumu no kravas termināļa importa muitošanai. | „At customs“ |
| `The goods have been picked up abroad` | Aģents jūsu valstī paņēmis sūtījumu no lidostas. Nav jauna savākšana no pārdevēja. | „In transit“ |
| `Customs clearance agent received the shipment in destnation country.` | Muitas aģents jūsu valstī saņēmis sūtījumu importa muitošanai pēc lidojuma. „destnation“ ir paša JS Express rakstība. | „At customs“ |
| `Inbound to customs temporary warehouse` | Muitas noliktavā, gaida importa muitošanu. | „At customs“ |
| `Released From Import Customs`, `Released from customs: customs cleared.` | Jūsu valsts muita to izlaidusi. | „In transit“ |
| `Depart from the destination distribution center.` | Sadales centrs jūsu valstī sūta sūtījumu tālāk pēc muitas. | „In transit“ |
| `In transit, it's progressing through post network` | Jūsu valsts pasts pārvadā sūtījumu savā tīklā pirms piegādes reisa. | „In transit“ |
| `collection by overseas warehouse` | JS Express noliktava jūsu valstī pieņēmusi sūtījumu pēc muitas. | „In transit“ |
| `Load cargo overseas`, `Vehicles depart from` | Šī noliktava iekrauj sūtījumu kurjeram, tad auto izbrauc no skenā redzamās vietas. | „In transit“ |
| `Delivery to local courier`, `Last Mile Delivery` | Nodots kurjeram, kas piegādā jūsu valstī, pirms tā pirmā skenējuma. Vēl nav piegādāts jums. | „In transit“ |
| `Delivery in progress` | Dažos maršrutos: pārvadātājam jūsu valstī ir sūtījums pēc nokļūšanas tā stacijā un pirms piegādes reisa. Par spīti vārdiem vēl nav izvadāšanā. | „In transit“ |
| `到达待取` | Paša JS Express statuss ķīniski: pienācis, gaida saņemšanu. Vieta norādīta tikai kā valsts. | „Ready for pickup“ |
| `The delivery address is incorrect. Please ask the recipient to contact their local area?` | Paša JS Express paziņojums pēc kurjera neveiksmīgās piegādes: adrese neskaidra vai nepareiza. Lūdz sazināties ar vietējo biroju, kura tālruni rāda JS Express lapa; Peek tālruņa numurus izlaiž. | „Needs attention“ |

**Kurjera skeni.** Pēc `Delivery to local courier` vēsture turpinās kurjera vārdiem. ASV — USPS: `Accepted at USPS Origin Facility` vai `Accepted at USPS Facility` (pirmais skenējums, ne jauns sūtījums), `Out for Delivery`, `Delivered, Front Door/Porch`. SpeedX skeni nāk bez tā nosaukuma: `Processing at Transit Facility`, `In transit to destination facility`, `Arrival at Destination Facility` un `Processing at Designated Facility`, visi „In transit“. Cita ASV partnera skeni arī nāk nenosaukti: `Arrived at Origin Hub` (pirmais centrs pie ielidošanas lidostas), `Departed Destination Hub` un `Arrived At Warehouse` (pēdējās jūdzes noliktava pirms piegādes reisa), visi „In transit“. Kanādā — Straightship `Package is received at a Straightship station`, tad `Package will be delivered before 9:00pm`, vadītāja reiss tajā dienā („Out for delivery“: seko piegāde vai mēģinājums), un `Delivered` ar pilsētu iekavās. Vācijā — DHL angliski un reizēm ar punktu beigās: `The instruction data for this shipment have been provided by the sender to DHL electronically`, tā sūtījuma datu ieraksts („Label created“ vai „In transit“, ja pirms tam jau bijis skenējums), tad `The shipment is in transit to DHL` („In transit“); mazs sūtījums var saņemt arī vācisko `Die Sendung wurde im Briefzentrum bearbeitet.` no DHL vēstuļu centra („In transit“). iMile vadītājs var noslēgt reisu ar `Route not completed` („Delivery attempted“). J&T Express Germany rindas nāk vāciski ar vietām 【】 iekavās: `【】【】Ihr Sendung wurde abgeholt.` ir tā pirmais skenējums, pārņemot sūtījumu pēc lidojuma un muitas; seko `【】Die Sendung hat【】verlassen. Weiterversand nach【】` (pametis vienu vietu ceļā uz nākamo) un `【】Die Sendung ist bei【】 angekommen.` (centrā vai piegādes depo pirms reisa), visas „In transit“. Kur piegādā FedEx, `Shipment information sent to FedEx` ir tā etiķete, ierakstīta pirms JS Express noliktava saņem sūtījumu („Label created“); seko `Arrived at FedEx location`, `Left FedEx origin facility` un `On the way` („In transit“). Ungārijā seko kurjera `Arrived to HU HUB`, `Linehaul Transit` (brauciens no centra uz šķirošanas centru) un `Shipment arrived to sorting centre / Shipment in the sorting centre`, visi „In transit“. Spānijā spāniskais CTT Express `Enviado` nozīmē, ka tas nosūtījis sūtījumu tālāk pēc pieņemšanas un pirms piegādes reisa („In transit“).

**Kurjers bez nosaukuma.** Dažās līnijās JS Express pārsūta piegādes kurjera skenus ar lielajiem burtiem, nenosaucot kurjeru vai tā valsti. `SHIPMENT RECEIVED`, `PROCESSED AT HUB` un `SHIPMENT PROCESSED` nozīmē, ka kurjera centrs pieņēmis sūtījumu, bet `DEPARTED FROM DEPOT` — ka tas izbraucis uz piegādes depo, visi „In transit“. `RECEIVED AT LOCAL DEPOT` ir šis depo pirms katra reisa un atkal pēc neveiksmīga reisa: kurjera paša depo, ne saņemšanas punkts, tāpēc Peek saglabā iepriekšējās rindas statusu. `DELIVERY ATTEMPTED: 1ST DELIVERY ATTEMPT`, `DELIVERY ATTEMPTED: 2ND DELIVERY ATTEMPT` un `DELIVERY ATTEMPTED: 3RD DELIVERY ATTEMPT` ir neveiksmīgas piegādes („Delivery attempted“). Pie trešās kurjers lūdz pieteikt piegādi; `SHIPMENT REDIRECTED: ON CONSIGNEE'S REQUEST` tad nozīmē, ka sūtījums dodas uz jūsu sarunāto piegādi („In transit“). `DELIVERY EXCEPTION` ir problēma kurjera centrā pirms reisa, un `DELIVERY EXCEPTION, WAIT FOR INFORMATION CONFIRMATION` pēc `ARRIVE AT THE WAREHOUSE` („In transit“) nozīmē, ka kurjers tur sūtījumu līdz datu apstiprināšanai: Peek abus rāda kā „Needs attention“. Ja Peek nerāda kurjera numuru, jautājiet pārdevējam, kas piegādā un kas kurjeram nepieciešams.

**Rindas, kas nav skeni.** `SHIPPING INFORMATION RECEIVED`, `SHIPMENT CREATED`, `Data Received`, USPS `Shipping Label Created, USPS Awaiting Item`, `Package information is created in the system` un Eiropas centrā `Shipment Data Uploaded`, tad `Processed` ir partnera sūtījuma datu ieraksti, reizēm dienas pirms sūtījums pie tā nonāk. `Consignee Contacted`, ierakstīts brīdī, kad piegādes kurjers reģistrē neveiksmīgu piegādi, ir tā zvans vai ziņa jums: arī tas nemaina statusu.

**Laiki nepareizā secībā.** Laikos nav laika zonas un tie sajauc pulksteņus: Pekinas laiks Ķīnā, vietējais laiks lidostās un lielākajai daļai kurjeru un UTC priekš Straightship, stundas priekšā Kanādas pulksteņiem. Sekojiet rindu kārtībai, ne laikiem. Peek sistēmā J&T Express Germany vāciskās rindas rāda laikus, ko sniedz paša J&T Express Germany izsekotājs.

## Kas piegādā JS Express sūtījumus

**Savienotās Valstis.** JS Express vēsture rāda [USPS](carrier:usps) piegādi ar USPS skeniem līdz izsniegšanai, vai [GOFO](carrier:gofo) ar GOFO skeniem no tā šķirošanas centra līdz piegādes reisam, vai [SpeedX](carrier:speedx), kura skeni to nenosauc. Kad sūtījums ir pie USPS, USPS pieņem Missing Mail meklēšanu no nosūtītāja vai saņēmēja, sākot no 7 dienām pēc nosūtīšanas.

**Kanāda.** Kanādas kurjers [Straightship](carrier:straightship) piegādā daļu JS Express sūtījumu; tā skeni redzami JS Express vēsturē.

**Vācija, Francija un Spānija.** JS Express Eiropas līnija aptver tādas valstis kā Apvienotā Karaliste, Francija, Vācija, Itālija, Spānija, Šveice un Dānija, taču ne atsevišķus attālos pasta indeksus. Vācijai JS Express pēdējai jūdzei min DPD un citus kurjerus un norāda, ka vairāk nekā 98% sūtījumu tiek piegādāti 8 darba dienās; vēsture tur parādījusi [DHL Paket](carrier:dhl) skenus, [iMile](carrier:imile) no Vācijas centra un [J&T Express Germany](carrier:j-and-t-de) vācu valodā. Francijā tā parādījusi [Colissimo](carrier:la-poste) franciski un Spānijā [CTT Express](carrier:ctt-express).

**Apvienotā Karaliste, Īrija, Austrālija un citur.** Dažās līnijās vēsture rāda [FedEx](carrier:fedex) skenus. Apvienotajā Karalistē JS Express vēsture rāda Yodel skenus; divi no tiem, `DESPATCHED AND ON ROUTE TO YODEL` un `PARCEL PICKED UP`, parādās, kamēr sūtījums vēl ir JS Express noliktavā Ķīnā. Austrālijai JS Express nosauc Australia Post un Fastway, tagad [Aramex Australia](carrier:aramex-au), zem 4 kg, un DPEX virs 4 kg. JS Express ierakstā var būt vietējā kurjera numurs, bet ne nosaukums, un JS Express lapa nerāda nevienu. Peek nosauc kurjeru, kad šis numurs atbilst vienam pārvadātājam jūsu valstī, un jautā jūsu valsts pastam par [pasta sūtījuma numuru](guide:tracking-number-formats) (divi burti, deviņi cipari, divi burti); vairāk zemāk. Ja Peek nenosauc kurjeru, jautājiet pārdevējam, kas piegādā.

Piegādes mēģinājumi, paziņojumi un saņemšanas punkti atbilst vietējā kurjera noteikumiem: JS Express nekādus nepublicē. Rinda `到达待取` norāda tikai valsti, tāpēc pārbaudiet kurjera izsekošanu vai jautājiet pārdevējam, kur sūtījums gaida.

## JS Express sūtījums nepienāk vai izsekošana iestrēgusi

**„未获取到任何数据,请提供有效单号!“** JS Express angļu lapa tā atbild ķīniski nezināmam numuram: „dati nav atrasti, lūdzu, ievadiet derīgu pavadzīmes numuru“. `No track data for now!` nozīmē, ka skenu vēl nav. Peek abos gadījumos rāda „Waiting for JS Express“ un turpina pārbaudīt. Ja pēc divām dienām JS Express numuru joprojām nepazīst un nekas cits uz to nav atbildējis, Peek rāda „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Pārbaudiet numuru rakstzīmi pa rakstzīmei; ja pēc dažām dienām nekas neparādās, jautājiet pārdevējam, vai sūtījums tiešām nosūtīts.

**Iestrēdzis pie `Electronic notification of order creation received.`** JS Express vēl nav paņēmis sūtījumu. Jautājiet veikalam, kad tas nodots.

**Iestrēdzis pie `Inbound to customs temporary warehouse`.** Tas gaida jūsu valsts muitu. Dažos maršrutos rindas skan `Start Custom clearance Process`, pēc tam `customs clearance completed`; agrākā `Under customs clearance, please wait patiently.` ir Ķīnas eksporta muita izlidošanas lidostā, tāpēc Peek tai rāda „In transit“. JS Express pārdod savu Eiropas līniju un standarta ASV līniju ar samaksātiem nodokļiem (DDP): tas iepriekš iekasē importa nodokļus no veikala, tāpēc šajās līnijās no jums tos nevajadzētu prasīt. Ja kurjers prasa maksāt, pirms maksāšanas sazinieties ar pārdevēju. ES kopš 2026. gada 1. novembra jāmaksā €2 apstrādes maksa par katru preču veidu; to maksā pārdevējs vai piegādes uzņēmums un var pārlikt uz jums. Skatiet [muitā aizturēti sūtījumi](guide:customs); ja sūtījums tur stāv dienām, dariet zināmu pārdevējam. Vairāk sadaļās [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījuma no Ķīnas izsekošana](guide:tracking-from-china).

**Nekas pēc `Delivery to local courier`.** Tas ir pie vietējā kurjera. Ja Peek rāda kurjera numuru, pārbaudiet to kurjera izsekošanā; ja ne, jautājiet pārdevējam, kas piegādā.

**Piegādāts, bet nekas nav saņemts.** Vispirms jautājiet vietējam kurjeram (ASV — USPS), pēc tam pārdevējam. ASV līnijā JS Express palīdz pārbaudīt piegādi, ko kurjers rāda, bet ko jūs nesaņēmāt, tomēr kompensāciju nemaksā, tāpēc izšķiroša ir pārdevēja politika. Skatiet [atzīmēts kā piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis, bojāts vai atgriezts.** JS Express klients ir pārdevējs. Pēc JS Express noteikumiem klients iesniedz rakstisku pretenziju 30 dienu laikā pēc sūtījuma saņemšanas JS Express, bet pretenzijas par apdrošinātiem sūtījumiem iesniedz caur savu kontu. Tāpēc nekavējoties lūdziet veikalam vai platformai atmaksu vai jaunu sūtījumu. Nepiegādājamu sūtījumu (neviena mājās, atteikums, nepareiza adrese, muita) par maksu nosūta atpakaļ pēc nosūtītāja pieprasījuma vai iznīcina; ASV līnijā JS Express atgrieztu sūtījumu nedz ved atpakaļ uz Ķīnu, nedz sūta atkārtoti. Dažos maršrutos `Refused` un tad `Returned` nozīmē, ka no sūtījuma atteicās piegādes reisā un tas atgriezts kurjera šķirošanas centrā, vēl ne pie pārdevēja: Peek rāda „Needs attention“. Skatiet [pazudušie sūtījumi](guide:lost-parcel) un [atgriezts nosūtītājam](guide:returned-to-sender).

## JS Express kontakttālrunis un klientu apkalpošana

Uz 2026. gada 30. oktobri JS Express kontaktu lapa ķīniešu valodā norāda šādu informāciju. Angļu kontaktu lapa ir vecāka un joprojām rāda citus numurus un adreses.

- **Karstā līnija**: 400-0353-518 — Ķīnas servisa numurs, norādīts arī starptautiskiem jautājumiem. JS Express nepublicē darba laiku un nenorāda, vai tas darbojas no ārzemēm.
- **QQ un WeChat**: uzņēmuma QQ 4000353518 un oficiālais WeChat konts js-express.
- **Sūdzības**: veidlapa angļu sūdzību lapā un tā pati karstā līnija.
- **Biroji**: galvenais birojs un noliktava Sudžou, citas noliktavas visā Ķīnā, kā arī tā tīkla biroji Honkongā un Volnatā, Kalifornijā. ASV biroja vienīgais tālrunis ir Ķīnas karstā līnija.

JS Express pretenzijas iet caur pārdevēju, kas pieteica sūtījumu. Par pasūtījumu jautājiet pārdevējam; par piegādi — vietējam kurjeram.

## Izsekojiet JS Express sūtījumu ar Peek

[Peek](/) atpazīst JS Express numuru pēc tā formas — JSE, divi burti, desmit cipari un YQ, ko neizmanto neviens cits pārvadātājs tā katalogā — un jautā JS Express izsekotājam pēc tā. Ja jums ir tikai vietējā kurjera numurs, ielīmējiet to: Peek seko vairāk nekā 5 500 pārvadātājiem.

Peek rāda JS Express angļu lapas vēsturi, katru skenu ar tā vietu un galamērķa valsti, ko tā lapa izlaiž. `到达待取` rādās kā „Arrived, awaiting collection“. Tālruņa numuri tiek noņemti; parakstītāja vārds paliek. Peek izlaiž piegādes fotogrāfijas un veikala pasūtījuma numuru, ko JS Express ieraksts var saturēt. Kā paredzamo piegādi tas rāda JS Express prognozes dienu; kad sūtījums ir izvadāšanā, ieskaitot Straightship `Package will be delivered before 9:00pm`, diena netiek rādīta, jo „Out for delivery“ jau nozīmē šodien. Rindas, kas nav skeni, statusu nemaina.

Peek lasa rindas Ķīnā pēc Pekinas laika, Straightship — pēc UTC un J&T Express Germany vāciskās rindas pēc katrā rindā norādītās nobīdes, pārējo pulksteni nosaka pēc vietas vai galamērķa un visas rāda jūsu ierīces laika joslā, jaunākās vispirms.

Kad kurjera numurs atbilst vienam pārvadātājam jūsu valstī, piemēram, USPS svītrkodam ASV vai Straightship numuram Kanādā, Peek rāda „Delivery with“ šo pārvadātāju ar tā numuru un jautā arī tam; starptautisks pasta sūtījuma numurs nonāk pie jūsu valsts pasta. Kamēr šim pārvadātājam ir tikai paziņojums par sūtījumu bez sava skenējuma, tā vietā rādās „Announced to …, not received yet“. Tiklīdz šis pārvadātājs parāda skenu, kas ir vismaz tikpat jauns kā pēdējais JS Express, Peek seko sūtījumam tur, rāda abus numurus un saglabā JS Express skenus. Līdz tam tas paliek pie JS Express, kura vēsturē bieži ir arī kurjera skeni.

Kamēr sūtījums ir atvērts vai piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz reizei 10 minūtēs un līdz reizei 2 minūtēs (ik pēc 5 minūtēm, kad JS Express izsekotājs jāatver pārlūkā) no plkst. 6:00 vietējā laika dienā, kad sūtījums dodas piegādē, kamēr paša JS Express izsekotājs atbild; citādi katru stundu. Caur izsekošanas servisiem — katru stundu, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm piegādes dienā ar tādu pašu nosacījumu. Kad piegādi pārņem cits pārvadātājs, Peek seko piegādājošā pārvadātāja tempam. Ar SpeedX numuru sūtījumam uz ASV Peek var tam sekot pie [SpeedX](carrier:speedx). Pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums vēl rāda „Label created“ vai „Received by carrier“) Peek pārbauda katru stundu, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem (muita, problēmas, „Ready for pickup“, izvadāšana, piegāde un atgriešana) vai „Delivery only“. Peek nevar sazināties ar JS Express vai pārdevēju jūsu vietā.

## Jautājumi par JS Express izsekošanu

### Kas ir JS Express (急速国际)?

Ķīnas loģistikas uzņēmums pārrobežu tiešsaistes pārdevējiem, ko pārvalda 急创速供应链管理（苏州）有限公司. Tas norāda, ka sācis darbību Honkongā 2010. gadā un atvēris savu Sudžou bāzi 2011. gadā.

### Kur varu izsekot JS Express sūtījumu?

Laukā augstāk vai JS Express angļu „Express Query“ lapā vietnē js-exp.com. Tā ķīniešu lapa vispirms prasa attēla kodu.

### Ko nozīmē 未获取到任何数据 JS Express izsekošanā?

„Dati nav atrasti“: JS Express izsekotājs nepazīst numuru pārrakstīšanās kļūdas dēļ vai tāpēc, ka JS Express to vēl nav saņēmis. Pārbaudiet to pie pārdevēja.

### Kas piegādā JS Express sūtījumus manā valstī?

Kurjers jūsu valstī. JS Express vēsture rāda USPS, GOFO vai SpeedX piegādi ASV, Straightship Kanādā, Yodel Apvienotajā Karalistē, DHL, iMile vai J&T Express Vācijā, Colissimo Francijā un CTT Express Spānijā, kā arī FedEx dažās līnijās. Citur jautājiet pārdevējam, kurš uzņēmums piegādā.

### Ar ko sazināties par pazudušu JS Express sūtījumu?

Ar pārdevēju, pie kura pasūtījāt: tas pieteica sūtījumu pie JS Express un iesniedz pretenzijas. JS Express karstā līnija 400-0353-518 ir Ķīnas numurs.

:::sources
- [JS Express: 急速国际 (home page)](https://www.js-exp.com/) – pārvaldošais uzņēmums
- [JS Express: Introduction](https://www.js-exp.com/EN/index.php?page=6) – Honkonga 2010, Sudžou 2011, pārrobežu e-komercija
- [JS Express: 企业介绍 (introduction)](https://www.js-exp.com/index.php?page=6) – Sudžou 2011, filiāles, platformas
- [JS Express: Express Query](https://www.js-exp.com/EN/index.php?page=19) – angļu izsekotājs, ko tas rāda, tā atbildes
- [JS Express: 快件查询 (tracking)](https://www.js-exp.com/index.php?page=19) – attēla kods
- [JS Express: Insurance Claims](https://www.js-exp.com/EN/index.php?page=29) – klientu pretenzijas, 30 dienas, nepiegādājami sūtījumi
- [JS Express: 投保理赔 (insurance claims)](https://www.js-exp.com/index.php?page=29) – 30 dienas no JS Express saņemšanas, pretenzijas no klienta konta
- [JS Express: Complaint](https://www.js-exp.com/EN/index.php?page=32) – veidlapa, karstā līnija
- [JS Express: Contact Us](https://www.js-exp.com/EN/index.php?page=35) – karstā līnija, QQ, WeChat, vecāki numuri un adreses
- [JS Express: 联系我们 (contact us)](https://www.js-exp.com/index.php?page=35) – karstā līnija starptautiskiem jautājumiem, QQ, WeChat, biroji
- [JS Express: 国际专线 (international lines)](https://www.js-exp.com/index.php?catid=13) – Vācijas līnija: DPD un citi, virs 98% 8 darba dienās; Austrālijas līnija: Australia Post, Fastway, DPEX
- [JS Express: 急速美国专线 (US line)](https://www.js-exp.com/index.php?aid=27) – samaksāti nodokļi (DDP), atgrieztos sūtījumus nedz ved atpakaļ uz Ķīnu, nedz sūta atkārtoti, piegādāts bet nav saņemts
- [JS Express: 急速欧洲专线 (Europe line)](https://www.js-exp.com/index.php?aid=35) – valstis, samaksāti nodokļi (DDP), attālie pasta indeksi
- [Aramex Australia: About Aramex Australia](https://www.aramex.com.au/why-aramex/about-us/) – Fastway kļuva par Aramex Australia
- [Revenue: Union Handling Fee press release](https://www.revenue.ie/en/corporate/press-office/press-releases/2026/pr-092926-handling-fee.aspx) – €2 par preču veidu no 2026. gada 1. novembra, maksā pārdevējs vai piegādes uzņēmums, var tikt pārlikts
- [USPS: Missing Mail and Lost Packages](https://www.usps.com/help/missing-mail.htm) – nosūtītāji vai saņēmēji, no 7 dienām
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – numuru formas, skenu formulējumi un posmi, pulksteņi (J&T Express Germany rindas pēc norādītās nobīdes kopš 9. novembra), USPS, GOFO, SpeedX, Straightship, Yodel, DHL, iMile, J&T Express Germany, FedEx, Colissimo un CTT Express skeni, nenosaukta kurjera centra, depo, neveiksmīgās piegādes, novirzīšanas un izņēmuma skeni, nenosaukta ASV partnera centra skeni, iMile Vācijas centri, pārlūka rezerves risinājums, muita, atteikumi un atgriešana, kurjera numurs, ko rāda Peek un kā tas nodod sūtījumu
:::
