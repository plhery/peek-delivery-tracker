---
title: HuaHan Logistics izsekošana: HHW…YQ numuri un piegāde
description: Izseko HuaHan Logistics (华翰物流) sūtījumu no Ķīnas: kā izskatās HHW…YQ numurs, ko nozīmē skenējumi un kā noskaidrot, kurš piegādā tavā valstī.
slug: huahan-sutijuma-izsekosana
published: 2026-11-02
updated: 2026-11-21
---

HuaHan Logistics (华翰物流, arī HuaHan Express vai 华翰速递) ir Ķīnas pārvadātājs, kas ar lidmašīnu izved pakas no Ķīnas un galamērķa valstī nodod tās vietējam pārvadātājam, kurš tās piegādā. Ja veikals nosūtīja tavu pasūtījumu ar HuaHan, meklē numuru, kas sākas ar HHW un beidzas ar YQ, un ielīmē to augšējā lodziņā. Paša HuaHan izsekotājs ir tās vietnē hh-exp.cn un var nosaukt pārvadātāju, kas piegādā pie tevis, kopā ar šī pārvadātāja numuru tavai pakai.

## HuaHan izsekošanas numurs: kā tas izskatās

Peek pazīst HuaHan pavadzīmes kā HHW, divus burtus, desmit ciparus un YQ — kopā 17 rakstzīmes. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `HHWCN4829105736YQ` | HHW, divi burti, desmit cipari un YQ: HuaHan pavadzīme. |
| `HHWCN482910573YQ` | Tikai deviņi cipari: nav HuaHan izkārtojums. Pārbaudi, vai netrūkst cipara. |
| `WNBAA4829105736YQ` | Arī beidzas ar YQ, bet sākas ar WNB: [WanbExpress](carrier:wanbexpress) numurs. |
| `JXCAA4829105736YQ` | JXC priekšā: [Juxi Express](carrier:juxi-express) numurs. |

Daudzi Ķīnas ekspeditori beidz savas pavadzīmes ar YQ, katrs ar saviem burtiem priekšā: tieši HHW apzīmē HuaHan, un neviens cits pārvadātājs Peek katalogā to neizmanto. Atstarpes, defises un mazie burti nav svarīgi, ielīmējot numuru Peek.

**Kur to atrast.** Veikals norāda numuru nosūtīšanas e-pastā vai tava pasūtījuma lapā. Ja nevari to atrast, skat. [kā atrast izsekošanas numuru](guide:find-tracking-number).

**Otrs numurs.** HuaHan izsekotājs var parādīt arī vietējā pārvadātāja paša numuru pakai. HuaHan reizēm pievieno piedēkli aiz pasvītrojuma, kura pārvadātāja numurā nav: izlaid to, kad meklē numuru šī pārvadātāja vietnē.

## HuaHan izsekošanas statusu skaidrojums

HuaHan izsekotājs uzskaita katru skenējumu ar laiku, tekstu un vietu, jaunākos vispirms. Tās pašas skenējumi ir angļu valodā, daži ar ķīniešu tekstu priekšā. Šeit tie ir tādā secībā, kādā tos uzskaita Peek kods:

| Ko raksta HuaHan | Ko tas nozīmē tev | Peek rāda |
| --- | --- | --- |
| `快件电子信息已经收到 Shipment information received`, `Shipment information received` | Veikals nosūtīja HuaHan pakas datus. HuaHan to vēl nav saņēmis. | „Label created“ |
| `快件到达作业中心 Shipment arrived at facility`, `Has entered the warehouse` | HuaHan centram Ķīnā ir paka: Peek koda vēsturēs Šeņdžeņā. | „Received by carrier“ |
| `快件操作完成 Shipment departed from facility` | Apstrādāta un ceļā prom no šī centra. | „In transit“ |
| `Transfer to Origin airport` | Ceļā uz lidostu. | „In transit“ |
| `Export customs clearance completed` | Eksporta muitošana izbraucot pabeigta. Nav tavas valsts muita. | „In transit“ |
| `Departed from airport of Origin` | Lidmašīna ir izlidojusi. | „In transit“ |
| `Import Customs clearance started` | Tā ir galamērķa valsts muitā. | „At customs“ |
| `Arrived at destination airport` | Lidmašīna ir nolaidusies galamērķa valstī. | „In transit“ |
| `Import Customs clearance completed` | Importa muita to izlaidusi. | „In transit“ |
| `Has been given to local carrier` | HuaHan to nodeva piegādājošajam pārvadātājam. Tālāk seko šī pārvadātāja rindas. | „In transit“ |

**Vietējā pārvadātāja rindas.** Pēc nodošanas HuaHan izsekotājs pārsūta vietējā pārvadātāja skenējumus. Peek tos lasa pēc HuaHan koda solim, kur tāds ir, vai pēc formulējuma. Formulējumi, ko Peek kods ir sastapis un attiecina uz šo pārvadātāju:

| Pēc nodošanas | Ko tas nozīmē tev | Peek rāda |
| --- | --- | --- |
| `Ready to Ship, Parcel received and processed` | Vietējam pārvadātājam ir paka. | „In transit“ |
| `The parcel is in the central warehouse waiting to be processed.`, `In Transit, Shipment arrived to sorting centre / Shipment in the sorting centre`, `In Transit, Shipment remained at sorting hub` | Vietējā pārvadātāja noliktavā vai šķirošanas centrā, vai joprojām tur. | „In transit“ |
| `In Transit, Arrived to HU HUB`, `In Transit, Parcel has entered the Linehaul network.` | Vietējā pārvadātāja mezglā Ungārijā, tad kustībā starp tā mezgliem. | „In transit“ |
| `In Transit, Picked Up` (kam seko DPD vācu `Einrollung`), `In Transit, Scanned By DPD At parcel delivery centre.`, `In Transit, At parcel delivery centre.` | DPD piegādes depo: tā ierašanās skenējums tur, nevis paņemšana no tevis, tad skenējums par katru dienu, ko paka tur gaida. | „In transit“ |
| `Out for Delivery, Parcel is at courier, delivery expected soon.` | Piegādes maršrutā. | „Out for delivery“ |
| `The courier will deliver the parcel soon. Additional details are available in the SAMEDAY app, email or SMS.` | Piegādes maršrutā, Rumānijas un Bulgārijas kurjera [Sameday](carrier:sameday) vārdiem. | „Out for delivery“ |
| `Delivery Attempted`, `Delivery Attempted, Unfortunately we have not been able to deliver your parcel. Pickup parcelshop delivery after first delivery attempt.` | DPD mēģināja piegādāt un nevarēja. Ar garāko rindu paka dodas uz saņemšanas punktu. | „Delivery attempted“ |
| `Awaiting Pickup, Parcel was deposited in Pickup parcel station` | Pēc tā mēģinājuma DPD atstāja paku saņemšanas punktā, lai tu to izņemtu. | „Ready for pickup“ |
| `The parcel has been successfully delivered.` | Piegādāta. | „Delivered“ |

HuaHan ierindo vietējā pārvadātāja izvešanas piegādei, saņemšanas punkta un piegādes skenējumus zem saviem kodiem, un Peek tos rāda kā „Out for delivery“, „Ready for pickup“ vai „Delivered“, ja vien vārdi nenosauc citu soli: HuaHan zem sava izvešanas piegādei koda liek arī USPS izbraukšanu no sadales centra.

**Divas rindas, kas mulsina cilvēkus.** `We will pick up your parcel from the sender soon.` var parādīties pašā sākumā, pirms HuaHan vispār saņēmusi paku Ķīnā: tas ir vietējā pārvadātāja paziņojums, ka tam paziņots par paku, nevis paņemšana no tevis. Peek rāda „Label created“. `The parcel was redirected. As soon as it is in the couriers possession, it will be processed as requested.` ir tā pārvadātāja piezīme par tavu pieprasīto pārvirzīšanu, arī ierakstīta, kamēr paka vēl ir Ķīnā. Tā neko nepārvieto, un Peek tai nedod savu statusu.

**Dati, nevis skenējumi.** `The instruction data for this shipment have been provided by the sender to DHL electronically.`, reizēm bez punkta, ir DHL ieraksts par pakas datiem pēdējam posmam, nodots, pirms paka ir pie HuaHan Ķīnā, vai pēc tās izbraukšanas no turienes. `货物电子信息已经收到` (saņemti preču elektroniskie dati) ķīniešu valodā ir pasūtījuma dati un var pienākt pēc tam, kad paka jau ir pie HuaHan. Neviens no tiem nav kustība: Peek rāda „Label created“ vai saglabā statusu, kāds pakai jau bija.

**Viens skenējums, divas rindas.** HuaHan izsekotājs var uzrādīt vienu no vietējā pārvadātāja skenējumiem divreiz tajā pašā laikā: šī pārvadātāja vārdiem ar tā vietu un bez vietas HuaHan vispārīgos vārdos, piemēram, `Delivered, Parcel was delivered successfully`. Peek saglabā rindu ar vietu.

**Pa pastu.** HuaHan var arī nosūtīt paku caur China Post. Tās izsekotājs tad pārsūta China Post skenējumus ķīniešu valodā ar nodaļu 【】 iekavās, bet vēlāk galamērķa pasta skenējumus, kā China Post tos kopē. Peek tos rāda ķīniešu valodā, kā HuaHan tos pārsūta:

| HuaHan pārsūta | Ko tas nozīmē tev | Peek rāda |
| --- | --- | --- |
| `中国邮政已收取邮件` | China Post saņēma paku no HuaHan: no šejienes tā dodas pa pastu. | „In transit“ |
| `邮件已在【…】完成分拣，准备发出`, `邮件到达【…】`, `邮件离开【…】，正在发往【…】`, `邮件离开【…】，正在发往下一站` | Sašķirota, ieradusies vai atstājusi China Post nodaļu Ķīnā, kas nosaukta 【】. | „In transit“ |
| `送交出口海关` | Nodota eksporta muitai Ķīnā. Nav tavas valsts muita. | „At customs“ |
| `出口海关/放行` | Eksporta muita to atbrīvojusi. | „In transit“ |
| `已交承运商运输` | Nodota aviokompānijai, kas to ved uz ārzemēm. | „In transit“ |
| `到达寄达地`, `到达寄达地处理中心`, `到达境外经转局` | Ieradusies galamērķa valstī, tās pasta apstrādes centrā vai tranzīta nodaļā pa ceļam. | „In transit“ |
| `境外进口海关留存待验(等待提交给边境机构/安全部门)` | Aizturēta tavas valsts importa muitai; iekavās teikts, ka gaida uzrādīšanu robežas vai drošības iestādēm. | „At customs“ |
| `境外进口互换局留存`, `送交境外进口海关` | Turēta galamērķa pasta apmaiņas nodaļā, tad nodota importa muitai. | „At customs“ |
| `寄达地海关允许进口（无需缴税）` | Importa muita to ielaidusi bez maksājamas muitas. | „In transit“ |
| `离开【…】处理中心`, `已到达【…】投递局` | Atstājusi apstrādes centru valstī, kas nosaukta 【】, tad ieradusies piegādes nodaļā. | „In transit“ |

**Caur Landmark Global.** Dažiem sūtījumiem HuaHan izsekotājs pārsūta [Landmark Global](carrier:landmark-global) rindas angļu valodā. Pirmās divas pienāk, pirms paka ir pie HuaHan Ķīnā; pārējās seko pēc Landmark Global nodošanas [bpost](carrier:bpost) tīklam, kas piegādā:

| HuaHan pārsūta | Ko tas nozīmē tev | Peek rāda |
| --- | --- | --- |
| `Shipment Data Uploaded` | Landmark Global ieraksts par sūtītāja datiem. Nav kustība. | „Label created“ |
| `Processed` | Landmark Global apstrāde tajā pašā minūtē kā tas ieraksts. Nav pakas saņemšana: paziņojums, un Peek saglabā iepriekšējo posmu. | Iepriekšējais posms |
| `Incoming scan at facility` | Depo ir paka pēc nodošanas bpost tīklam. | „In transit“ |
| `Outgoing scan at facility` | Tā atstāja šo depo. Piegādes maršruts vēl var būt dienas tālu. | „In transit“ |
| `Out for delivery (On the way)` | Piegādes maršrutā. | „Out for delivery“ |
| `Delivery attempt (Delivery not possible)` | Piegādes maršruts, kas to nepiegādāja. | „Delivery attempted“ |

HuaHan ierindo `Outgoing scan at facility` zem sava izvešanas piegādei koda, bet vārdi apzīmē izbraukšanu no depo, tāpēc Peek rāda „In transit“.

## Kurš piegādā HuaHan sūtījumus

Pēc `Has been given to local carrier` paku piegādā pārvadātājs galamērķa valstī, un HuaHan izsekotājs var to nosaukt un dot tā numuru.

**Ko rāda Peek kods.** Viena HuaHan vēsture rāda Sameday kā piegādātāju: tā izvešanas piegādei rinda norāda uz lietotni SAMEDAY. Peek kods arī sagaida [USPS](carrier:usps) numurus no HuaHan: kad HuaHan dod garo USPS etiķetes svītrkodu, Peek no tā saglabā paša USPS izsekošanas numuru. [DHL](carrier:dhl) rezervēts dažu paku pēdējam posmam: augstāk citētā datu rinda ir tā ieraksts par sūtītāja datiem. DPD piegādā dažas: tā depo skenējumi, piemēram, `In Transit, Scanned By DPD At parcel delivery centre.`, ir tabulā augstāk. [CTT Express](carrier:ctt-express) pieteikts citu pēdējam posmam: HuaHan izsekotājs pārsūta tā paziņojumu `Pendiente de recepción en CTT Express` („gaida saņemšanu CTT Express“) dažas minūtes pēc HuaHan ierašanās skenējuma Ķīnā, pēc Madrides laika, un Peek rāda „Label created“. Citas iet caur [Landmark Global](carrier:landmark-global): HuaHan izsekotājs pārsūta tā rindas no sūtītāja datu ieraksta līdz piegādes maršrutam, un pēc Landmark Global nodošanas piegādā bpost tīkls (skat. „Caur Landmark Global“ augstāk). Papildus šiem kods nesaista nevienu pārvadātāju ar kādu valsti: Peek vadās pēc tā, kuru HuaHan nosauc tavai pakai.

**Piegādes mēģinājumi un saņemšana.** Mēģinājumi, paziņojumu lapiņas un tas, kur un cik ilgi nokavēta paka gaida, seko vietējā pārvadātāja noteikumiem: jautā šim pārvadātājam ar tā numuru par jaunu piegādes laiku. Skat. [nokavēta piegāde](guide:missed-delivery) un [neizņemti sūtījumi](guide:uncollected-parcel).

**Muita ES.** Precēm, kas pirktas tiešsaistē ārpus ES, piemēro €3 muitas nodokli par vienību pakām līdz €150 vērtībā kopš 2026. gada 1. jūlija un €2 Savienības apstrādes maksu par vienību neatkarīgi no vērtības kopš 2026. gada 1. novembra. Vienība ir preces ar vienādu tarifu klasifikāciju, aprakstu un, kur nepieciešams, izcelsmi. Peek nevarēja pārbaudīt, vai HuaHan tos iepriekš iekasē no pārdevēja: pajautā veikalam, vai tava cena tos ietvēra. Citur maksājamais atkarīgs no tavas valsts. Skat. [muitā aizturēti sūtījumi](guide:customs).

## HuaHan sūtījums nepienāk vai izsekošana iestrēgusi

**Numurs nav atrasts.** Kad HuaHan nav ieraksta par numuru, tās izsekotājs atbild 没有找到记录 („ieraksts nav atrasts“), un Peek rāda „Waiting for HuaHan Logistics“ un turpina pārbaudīt. Ja divas dienas vēlāk HuaHan joprojām nepazīst numuru un nekas cits uz to nav atbildējis, Peek rāda „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“. Pārbaudi numuru pēc pārdevēja ziņas rakstzīmi pa rakstzīmei: HHW, divi burti, desmit cipari, YQ. Ja pēc dažām dienām nekas neparādās, pajautā pārdevējam, vai paka tiešām tika nosūtīta.

**Iestrēdzis pie `Shipment information received`.** Veikals pieteica sūtījumu, bet HuaHan vēl nav noskenējis paku. Pajautā veikalam, kad tas nodeva paku.

**Iestrēdzis pie `Import Customs clearance started`.** Paka ir tavas valsts muitā. Ja tev prasa maksāt importa maksas, skat. [muitā aizturēti sūtījumi](guide:customs); ja tā tur paliek ilgi, pasaki pārdevējam.

**Nekas pēc `Has been given to local carrier`.** Paka ir pie vietējā pārvadātāja, un tā paša izsekošana var būt priekšā HuaHan. Atrodi tā nosaukumu un numuru HuaHan izsekotājā vai Peek pakas kartītē, kad Peek šo pārvadātāju pazīst, vai pajautā pārdevējam, kurš pārvadātājs piegādā.

**Bez atjauninājumiem dienām ilgi.** Kad vēl ceļā esošai pakai četras dienas nav jauna skenējuma, Peek to atzīmē ar pēdējā skenējuma dienu („No tracking update since Mon 12 Oct“) un norāda, ka pakas bieži klusē garos lidojumos, muitā vai brīvdienās; pēc trim nedēļām bez jaunumiem tā iesaka tā vietā jautāt pārdevējam. Skat. [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating) un [sūtījumu no Ķīnas izsekošana](guide:tracking-from-china).

**Piegādāta, bet nekas neatnāca.** Pārbaudi, kur tā atstāta, un pajautā kaimiņiem, tad vietējam pārvadātājam un pārdevējam. Skat. [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudusi vai atgriezta.** Paku pie HuaHan pieteica pārdevējs, tāpēc naudas atmaksu vai jaunu paku prasi pārdevējam vai tirdzniecības platformai. Skat. [pazuduši sūtījumi](guide:lost-parcel) un [atgriezts sūtītājam](guide:returned-to-sender).

## HuaHan kontakttālrunis un klientu serviss

Savā vietnē ([hh-exp.com/lxwm](https://www.hh-exp.com/lxwm)) HuaHan norāda palīdzības tālruni **Ķīnā**, `400-015-6080`, bez publicēta darba laika, un galveno biroju Šeņdžeņā; tā nenorāda atbalsta e-pastu saņēmējiem. Paku pie HuaHan pieteica pārdevējs, tāpēc par pasūtījumu jautā viņam, bet, ja pārdevējs neatbild, tirdzniecības platformai. Par pašu piegādi jautā vietējam pārvadātājam.

## Izseko HuaHan sūtījumu ar Peek

[Peek](/) uzreiz nosauc HuaHan Logistics pēc HHW…YQ numura („Detected carrier“) un pārbauda HuaHan izsekotāju tikai ar šo pilno numuru: konts, pasta indekss vai tālruņa numurs nav vajadzīgs. Pasūtījuma numura gadījumā palūdz pārdevējam HHW…YQ pavadzīmi. Ja tev ir tikai vietējā pārvadātāja numurs, ielīmē tā vietā to: Peek seko vairāk nekā 5 500 pārvadātājiem.

Peek rāda statusu, katru skenējumu ar tā vietu un galamērķa valsti no HuaHan ieraksta. HuaHan izsekotājs drukā laikus bez laika joslas. Pašas HuaHan skenējumus Peek lasa pēc to vietas vai posma pulksteņa: Pekinas laika Ķīnā. Vietējā pārvadātāja skenējumus pēc `Has been given to local carrier` lasa pēc tavas valsts pulksteņa, kad tai ir viena laika josla. Katrs laiks tiek rādīts tavas ierīces laika joslā. HuaHan nesniedz paredzamo piegādes datumu vai svaru, tāpēc Peek nerāda nevienu.

Kad HuaHan nosauc vietējo pārvadātāju, ko Peek pazīst, ar tā pārvadātāja formas numuru, pakas kartīte to pasaka (piemēram, „Delivery with USPS“ vai „Announced to USPS, not received yet“, kamēr tam pārvadātājam ir tikai pakas pieteikums bez sava skenējuma) un norāda šī pārvadātāja numuru aiz HuaHan numura. Peek tad pārbauda arī šo pārvadātāju. Ja HuaHan dod pasta sūtījuma numuru (divi burti, deviņi cipari, divi burti) un nevienu Peek pazīstamu pārvadātāju, Peek pārbauda galamērķa valsts pastu; citam numuram — vienu pārvadātāju, uz kuru norāda tā forma. Tiklīdz šis pārvadātājs rāda vismaz tikpat jaunu skenējumu kā jaunākais HuaHan, Peek seko pakai tur un saglabā HuaHan vēsturi. Ja HuaHan nedod vietējā pārvadātāja numuru, Peek paliek pie HuaHan izsekotāja, kas turpina pārsūtīt tā pārvadātāja skenējumus.

Kad HuaHan izsekotājs nav sasniedzams, Peek tā vietā jautā izsekošanas servisiem un rāda to turēto vēsturi viņu vārdiem.

Kamēr sūtījums tev ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz katrām 10 minūtēm un līdz katrām 2 minūtēm no 6:00 pēc vietējā laika tajā dienā, kad paka dodas uz piegādi (ik pēc 5, kad pārbaude atver pārlūkprogrammu), kamēr atbild paša HuaHan izsekotājs; citādi reizi stundā. Caur izsekošanas servisiem tā pārbauda reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz katrām 15 minūtēm piegādes dienā ar to pašu nosacījumu. Kad piegādi pārņem cits pārvadātājs, Peek seko tā pārvadātāja tempam. Pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tā var paziņot par „Every scan“, „Important steps“ vai „Delivery only“. „Important steps“ aptver `Import Customs clearance started`, China Post muitas skenējumus, ko HuaHan pārsūta ķīniešu valodā pa pastu sūtītai pakai (piemēram, `送交出口海关` un `送交境外进口海关`), piegādes maršrutu, saņemšanas punktu un piegādi, bet ne lidojumus vai paša HuaHan eksporta muitošanas skenējumus: eksporta muitošana ceļā uz lidostu, `快件从转运仓发出至机场，出口报关中（ The package is shipped from the transfer warehouse to the airport Export customs clearance in progress ）`, ir rutīnas solis pirms lidojuma, un Peek to rāda kā „In transit“. Peek nevar sazināties ar HuaHan vai pārdevēju tavā vietā.

## Jautājumi par HuaHan izsekošanu

### Kas ir HuaHan Logistics (华翰物流)?

Ķīnas pārvadātājs, saukts arī par HuaHan Express vai 华翰速递, kas sūta pakas uz ārzemēm. Peek koda glabātajās vēsturēs tā skenējumi sākas centrā Šeņdžeņā, seko lidojumam un muitai un beidzas ar galamērķa valstī piegādājošā vietējā pārvadātāja skenējumiem.

### Kur varu izsekot HuaHan sūtījumu?

Augšējā lodziņā vai paša HuaHan izsekotājā vietnē hh-exp.cn. Tas izsekotājs vispirms lūdz iziet pārbaudi: noklikšķināt secībā vai atrisināt vienkāršu summu. Izmanto pilno HHW…YQ numuru.

### Ko nozīmē „Has been given to local carrier“ HuaHan izsekošanā?

Importa muita ir izlaidusi paku, un HuaHan to nodeva pārvadātājam, kas piegādā tavā valstī. Šī pārvadātāja skenējumi seko HuaHan vēsturē.

### Kurš piegādā HuaHan sūtījumus manā valstī?

Vietējais pārvadātājs, ko HuaHan izsekotājs var nosaukt ar tā numuru pakai. Peek kods vienā vēsturē rāda Sameday un DPD depo skenējumus, lasa USPS numurus, satur DHL datus un CTT Express paziņojumu dažu paku pēdējam posmam, bet citām lasa Landmark Global rindas, kur pēc nodošanas piegādā bpost tīkls: pārbaudi HuaHan izsekotāju vai pajautā pārdevējam.

### Ar ko sazināties par pazudušu HuaHan sūtījumu?

Ar pārdevēju, no kura pasūtīji: viņš pieteica paku pie HuaHan. Paša HuaHan palīdzības tālrunis ir Ķīnā (`400-015-6080`).

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas nodoklis par vienību līdz €150 kopš 2026. gada 1. jūlija, €2 Savienības apstrādes maksa kopš 2026. gada 1. novembra
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 par vienību neatkarīgi no vērtības, kas ir vienība
- [HuaHan Express: 联系我们 (kontakti, ķīniešu valodā)](https://www.hh-exp.com/lxwm) – galvenais birojs Šeņdžeņā un oficiālais palīdzības tālrunis 400-015-6080.
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nosaukumi, HHW numura forma, izsekotājs un tā summas pārbaude, skenējumu formulējumi, kodi un to posmi, vietējā pārvadātāja pārsūtītie skenējumi un dublētās rindas, Sameday formulējums, DPD depo skenējumi, mēģinājumi un saņemšanas punkts, CTT Express paziņojums, China Post un galamērķa pasta skenējumi ķīniešu valodā pasta līnijā un to posmi, Landmark Global pārsūtītās rindas, nodošana bpost tīklam un to posmi, vietējā pārvadātāja nosaukums un numurs ar pasvītrojuma piedēkli un USPS svītrkodi, pulksteņi, galamērķa valsts, nav piegādes datuma vai svara, nodošana
:::
