---
title: ECMS Express izsekošana: numuri, skenējumi un piegāde
description: Izseko ECMS Express (易客满) sūtījumu: kā izskatās 16 rakstzīmju numuri, ko nozīmē skenējumi, kas piegādā un kā sazināties ar ECMS.
slug: ecms-express-sutijuma-sekosana
published: 2026-12-01
updated: 2026-12-25
---

ECMS Express (易客满, arī ECMS Global) ir starptautisks eksprespārvadājumu uzņēmums, kas pārvadā sūtījumus internetveikalu uzdevumā. Ja veikals nosūtīja tavu pasūtījumu ar ECMS, tavam numuram ir 16 rakstzīmes un tas sākas ar EC, ES, AP vai AX: ielīmē to lodziņā augstāk. ECMS pārved sūtījumu pāri robežai un cauri muitai, bet pēc tam to piegādā vietējais pārvadātājs.

## ECMS Express izsekošanas numurs: kā tas izskatās

ECMS numuri sastāv no 16 rakstzīmēm: EC, ES, AP vai AX, tad trim līdz pieciem burtiem, bet pārējie ir cipari. Ar izdomātām rakstzīmēm:

| Numurs | Kas tas ir |
| --- | --- |
| `ECLAX48291057364` | EC, trīs burti un vienpadsmit cipari: ECMS numurs. |
| `ECSZXA4829105736` | EC, četri burti un desmit cipari: arī ECMS. |
| `ECSZXAB482910573` | EC, pieci burti un deviņi cipari: arī ECMS. |
| `ESLAX48291057364`, `APLAX48291057364`, `AXLAX48291057364` | Tie paši izkārtojumi, kas sākas ar ES, AP vai AX. |
| `ECLAX4829105736` | Tikai 15 rakstzīmes: neatbilst ECMS formātam. Pārbaudi, vai netrūkst cipara. |

Neviens cits pārvadātājs Peek katalogā neizmanto šādus izkārtojumus. Atstarpēm un mazajiem burtiem lietotnē Peek nav nozīmes.

**Kur to atrast.** ECMS izdrukā numuru uz pavadzīmes sūtījuma uzlīmē, un veikals to nodod izsūtīšanas e-pastā vai tavā pasūtījuma lapā. Ja nevari to atrast, skati, [kā atrast izsekošanas numuru](guide:find-tracking-number).

**Izsekošanas saite.** Saite uz ECMS izsekotāju, kas beidzas ar `?number=` un numuru, ievada šo numuru un atver attēla pārbaudi. Citas ECMS saites satur numuru pēc `orderNumber=` vai `trackingno=`. Lietotnē Peek vari ielīmēt jebkuru no tām: tā pati atrod ECMS numuru saitē.

## ECMS Express izsekošanas statusu skaidrojums

ECMS izsekotājs vispirms lūdz iziet attēla pārbaudi („Security verification“). Pēc tam tas apkopo sūtījumu vienā no astoņām birkām, no Shipment Information Received līdz Delivered vai Exception, un uzskaita skenējumus, jaunākos sākumā, ar datumu, laiku un vietu. Peek rāda katru skenējumu ECMS ieraksta vārdiem. Secībā, kādā sūtījums tos saņem:

| ECMS raksta | Ko tas nozīmē tev | Peek rāda |
| --- | --- | --- |
| `Virtual Manifest has been received by carrier`, `Virtual Manifest has been received`, `Shipment info confirmed` | Veikals nosūtījis ECMS datus par sūtījumu. Paša sūtījuma ECMS rīcībā vēl nav. | „Label created“ |
| `Documents and information required for clearance have been received by the carrier.`, `ID information has been reviewed and verified` | ECMS saņēmis muitai nepieciešamos dokumentus vai pārbaudījis saņēmēja personu apliecinošo dokumentu. Tas joprojām nav paša sūtījuma skenējums. | „Label created“ |
| `Shipment arrived at carrier facility.`, `Shipment arrived at origin facility.` | Sūtījums nonācis ECMS noliktavā ceļa sākumā: tā pirmais īstais skenējums. | „Received by carrier“ |
| `Parcel has arrived at export distribution warehouse` | ECMS eksporta sadales noliktavā, tajā pašā dienā, kad pirmais skenējums. | „In transit“ |
| `Shipment departed from carrier facility.`, `Shipment departed from origin facility.` | Sūtījums pametis šo noliktavu. | „In transit“ |
| `Flight departure`, `Flight arrival` | Reiss izlidojis un pēc tam nosēdies. | „In transit“ |
| `Arriving notification received from terminal` | Lidostas kravu terminālis ziņo, ka reisa krava ir ieradusies. | „In transit“ |
| `Shipment has arrived at ECMS transit warehouse`, `Shipment has departed from ECMS transit warehouse` | ECMS noliktava ielidošanas lidostā: sūtījums tur iebrauc pirms importa muitas un izbrauc pēc tās pabeigšanas. | „In transit“ |
| `Shipment started customs clearance process.` | Galamērķa valsts muita veic muitošanu. | „At customs“ |
| `Shipment completed customs clearance process.` | Importa muita to izlaidusi. | „In transit“ |
| `Shipment arrived at destination facility`, `Parcel at destination facility, ready for next step`, `Parcel Weight` | Galamērķa valsts centrā, kur sūtījumu nosver un tas gaida vietējo pārvadātāju. | „In transit“ |
| `Shipment is tendering to third party carrier for final delivery.` | ECMS nodod sūtījumu vietējam pārvadātājam, kas to piegādās. No šī brīža var parādīties tā numurs. | „In transit“ |
| `Return to origin` | Problēma galamērķa centrā, ne vienmēr atgriešana: vēsturē, ko glabā Peek kods, vietējais pārvadātājs nākamajā dienā paņēma sūtījumu un piegāde turpinājās. | „Needs attention“ |
| `Local carrier has accepted package for final delivery` | Vietējais pārvadātājs pieņēmis sūtījumu. | „In transit“ |
| `Shipment is in Transit within the carrier‘s network`, `Parcel in transit during last mile delivery` | Virzās pa vietējā pārvadātāja tīklu, kā to pārsūta ECMS. Otrā rinda var atkārtoties nākamajās dienās. | „In transit“ |
| `Shipment is out for delivery.` | Piegādes maršrutā. | „Out for delivery“ |
| `Available for pickup` | Vietējais pārvadātājs glabā sūtījumu tavai izņemšanai. | „Ready for pickup“ |
| `Shipment delivered to customer` | Piegādāts. | „Delivered“ |

**Ķīniešu valodā.** Dažās vēsturēs šie soļi doti ķīniešu valodā, un Peek piešķir tiem tādu pašu posmu kā angļu atbilstībām: `发货预报已收到，正在等待货物到达我们的始发站仓库` (dati saņemti, gaida sūtījumu), `干线航班起飞` un `干线航班已到达` (reiss izlidoja, nosēdās), `货物已进入清关流程` (muitā), `货物已清关放行` (atmuitots), `货物已到达目的站仓库` (galamērķa noliktavā) un `货物出库前往配送中心安排最终派送` (ceļā pie vietējā pārvadātāja).

**Laiki.** Saviem skenējumiem ECMS piešķir pulksteni un UTC nobīdi no stacijas, kas tos veica, un Peek tos tā nolasa. Vietējā pārvadātāja skenējumiem, ko pārsūta ECMS, nobīde ir nulle: Peek tos nolasa kā UTC, ja vien kāds šīs plūsmas skenējums tad nenonāktu vairāk nekā desmit minūtes pēc brīža, kad ECMS to reģistrēja; tad Peek nolasa šīs plūsmas laikus kā vietējo laiku ar datumu pēc vietas. Lidojuma rinda (`Flight departure`, `Flight arrival`) ar laiku tieši pusnaktī dod tikai reisa dienu un lietotnē Peek rādās kā šī diena bez laika. Skati arī [sūtījuma izsekošana no Ķīnas](guide:tracking-from-china).

## Kas piegādā ECMS Express sūtījumus

Pēdējam posmam ECMS norāda, ka sadarbojas „ar uzticamiem vietējiem pārvadātājiem“. Tā izsekotājs var nosaukt šo pārvadātāju lodziņā „Last Mile Delivery“ pie „LM Provider“, ar pārvadātāja paša numuru pie „LM Tracking No.“ un saiti „Track with …“. Vēsturēs, ko glabā Peek kods, vietējais pārvadātājs Savienotajās Valstīs ir [SpeedX](carrier:speedx), kura skenējumus ECMS pārsūta kā `Parcel in transit during last mile delivery`.

**Cik ilgi tas aizņem.** ECMS saka, ka tas atkarīgs no izcelsmes, galamērķa un pakalpojuma. No Savienotajām Valstīm tā pakalpojumu lapa norāda 3 līdz 6 darba dienas uz Apvienoto Karalisti, 3 līdz 11 uz Kanādu, 3 līdz 8 uz Austrāliju un 4 līdz 8 uz Eiropas Savienību.

**Piegādes mēģinājumi un izņemšana** notiek pēc vietējā pārvadātāja noteikumiem, tāpēc jautā tam: ECMS saņēmējiem šādus noteikumus nepublicē. Skati [nokavēta piegāde](guide:missed-delivery).

## ECMS Express sūtījums nenāk vai izsekošana apstājusies

**„We could not find a shipment for this tracking number.“** ECMS izsekotājs nepazīst šo numuru: drukas kļūda vai veikals vēl nav nosūtījis datus uz ECMS. Peek rāda „Waiting for ECMS Express“ un turpina pārbaudīt. Pārbaudi numuru; ja pēc dažām dienām nekas neparādās, pajautā pārdevējam, vai sūtījums patiešām ir izsūtīts. Ja pēc divām dienām ECMS joprojām nepazīst numuru un to neatrod arī neviens izsekošanas serviss, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām.

**Iestrēdzis pie `Virtual Manifest has been received`.** ECMS ir dati, bet vēl nav sūtījuma. Pajautā veikalam, kad tas nodeva sūtījumu.

**Iestrēdzis muitā.** Pēc `Shipment started customs clearance process.` sūtījums gaida tavas valsts muitu. ECMS BUJ norāda, ka DDU vai DAP sūtījumiem saņēmējam pirms piegādes var nākties samaksāt muitas nodokļus un nodevas; DDP sūtījumiem tos parasti iepriekš samaksā nosūtītājs. ECMS britu atbalsta lapa piebilst, ka ECMS sūtījumu nepiegādā, kamēr muitas nodokļi un nodevas nav samaksātas, un sāk to atgriezt, ja maksājums nav saņemts 30 dienu laikā. Ja tev lūdz maksāt, skati [muitā aizturētie sūtījumi](guide:customs).

**Nekas pēc `Shipment is tendering to third party carrier for final delivery.`** Vietējam pārvadātājam sūtījums jau ir vai drīz būs, un tā paša izsekošana var būt priekšā ECMS. Atrodi tā nosaukumu un numuru ECMS lodziņā „Last Mile Delivery“ un, ja Peek tur sūtījumu vēl neizseko, pievieno lietotnē Peek arī šo numuru. Vairāk rakstā [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating).

**Piegādāts, bet nekas nav atnācis.** Pajautā vietējam pārvadātājam, kur tas atstāja sūtījumu, tad pasaki pārdevējam. Skati [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis, bojāts vai nepareizas preces.** ECMS BUJ nosūta tevi pie veikala vai pārdevēja pēc aizvietojuma vai atmaksas. Prasību ECMS var iesniegt tikai nosūtītājs rakstveidā 30 dienu laikā kopš brīža, kad ECMS pieņēma sūtījumu, tāpēc ātri paziņo veikalam. Skati [pazudušie sūtījumi](guide:lost-parcel).

**Atgriezts.** Starp ECMS minētajiem iemesliem ir aizliegtas vai ierobežotas preces, nepareizi vai nepilnīgi sūtīšanas dati, muitas problēmas, nesamaksāti muitas nodokļi un nodevas, kā arī saņēmējs, kurš nespēj izpildīt muitas soļus. Rinda `Return to origin` viena pati nav atgriešanas pierādījums: ja dažu dienu laikā neseko vietējā pārvadātāja skenējumi, pajautā pārdevējam. Skati [atgriezts sūtītājam](guide:returned-to-sender).

**Pasūtījuma atcelšana vai maiņa.** ECMS to nevar izdarīt: tas ir tikai pārvadātājs. Jautā pārdevējam.

## ECMS Express kontakttālrunis un klientu apkalpošana

ECMS lapā Contact Us norādīti šie numuri angliski runājošām valstīm bez laika joslas darba laikam. Kanādai un Īrijai sava ieraksta nav.

- **Savienotās Valstis**: +1 626 956 5388, customerserviceus@ecmsglobal.com, no pirmdienas līdz piektdienai, 09:00 līdz 18:00.
- **Apvienotā Karaliste**: 01753 528888, cs.uk@ecmsglobal.com, no pirmdienas līdz piektdienai, 08:30 līdz 17:00.
- **Austrālija**: +61 2 8317 6262, cs.au@ecmsglobal.com, no pirmdienas līdz piektdienai 11:00 līdz 20:00, sestdienās 11:00 līdz 15:00.
- **Ziņojuma veidlapa**: „Shipment Support“ kā pieprasījuma veids ar lauku izsekošanas numuram. Katram reģionam ir arī e-pasta adrese.

## ECMS Express sūtījuma izsekošana lietotnē Peek

[Peek](/) atpazīst ECMS numuru pēc tā formas un jautā pēc tā ECMS izsekotājam. Konts, pasta indekss vai tālruņa numurs nav vajadzīgs.

ECMS attēla pārbaude ir viencipara skaitļu saskaitīšanas vai atņemšanas piemērs. Peek to nolasa pats un neveiksmes gadījumā mēģina vēl vienu reizi ar jaunu attēlu. Ja ECMS joprojām neatbild, Peek pa to laiku jautā izsekošanas servisiem un rāda to rīcībā esošo vēsturi viņu pašu vārdiem.

Peek rāda statusu, katru skenējumu ar pilsētu, reģionu un valsti, kā arī galamērķa valsti, jaunākos sākumā, ar visiem laikiem tavas ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu. Tas izlaiž veikala atsauces numuru un jebkādas maksājumu saites ECMS ierakstā un nerāda svaru vai paredzamo piegādes datumu.

Kad ECMS ieraksts nosauc vietējo pārvadātāju, ko Peek pazīst, Peek rāda „Delivery with“ šo pārvadātāju kopā ar tā numuru, kad ECMS skenējumi tādu dod. Kamēr šim pārvadātājam ir tikai paziņojums par sūtījumu bez sava skenējuma, tā vietā rādās „Announced to …, not received yet“. Ja Peek nolasa šī pārvadātāja paša izsekotāju, tas jautā arī tam, un līdzko tas parāda skenējumu, kas ir vismaz tikpat jauns kā pēdējais ECMS, Peek turpina izsekot sūtījumu tur un saglabā ECMS skenējumus. Citādi pievieno „LM Tracking No.“ kā atsevišķu sūtījumu: Peek izseko vairāk nekā 5 500 pārvadātāju.

Kamēr sūtījums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz reizei 10 minūtēs, un dienā, kad sūtījums dodas piegādē, no plkst. 6.00 pēc vietējā laika līdz reizei 2 minūtēs, kamēr atbild paša ECMS izsekotājs; citādi reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Caur pašiem izsekošanas servisiem vien tas notiek reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz reizei 15 minūtēs dienā, kad sūtījums ir piegādē, kamēr tas ir atvērts vai ieslēgti paziņojumi. Līdzko Peek izseko sūtījumu pie vietējā pārvadātāja, tas ievēro šī pārvadātāja ritmu. Pēc divām dienām bez ziņām (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, bet ja sūtījums septiņas dienas bez ziņām ir statusā „Label created“, reizi 6 stundās. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot režīmos „Every scan“, „Important steps“ vai „Delivery only“. „Important steps“ aptver ECMS muitas posmu, `Return to origin`, piegādes maršrutu, `Available for pickup` un piegādi, bet ne lidojumus vai noliktavas skenējumus. Peek nevar sazināties ar ECMS vai pārdevēju tavā vietā.

## Jautājumi par ECMS Express izsekošanu

### Kas ir ECMS Express (易客满)?

Starptautisks eksprespārvadājumu un loģistikas uzņēmums, dibināts 2013. gadā, ar savām filiālēm kontinentālajā Ķīnā, Honkongā, Singapūrā, ASV, Apvienotajā Karalistē, Eiropā, Dienvidkorejā un Japānā. Tā ķīniešu vietnē uzņēmuma nosaukums norādīts kā 天津易客满国际物流有限公司.

### Kur varu izsekot ECMS Express sūtījumu?

Lodziņā augstāk vai ECMS lapā „Track Your Shipment“ vietnē ecmsglobal.com pēc attēla pārbaudes iziešanas.

### Kas piegādā ECMS Express sūtījumus manā valstī?

Vietējais pārvadātājs, ar kuru sadarbojas ECMS un kuru ECMS izsekotājs var nosaukt zem „LM Provider“. Vēsturēs, ko glabā Peek kods, ASV tas ir SpeedX; citām valstīm pārbaudi šo lodziņu vai pajautā pārdevējam.

### Ko nozīmē „Shipment is tendering to third party carrier for final delivery“?

ECMS nodod tavu sūtījumu vietējam pārvadātājam, kas to piegādās, un tā numurs pēc tam var parādīties zem „LM Tracking No.“ ECMS izsekotājā. Peek rāda „In transit“.

### Ar ko sazināties par pazudušu ECMS Express sūtījumu?

Vispirms ar pārdevēju: ECMS BUJ nosūta saņēmējus pie veikala pēc atmaksas un aizvietojuma, un prasību ECMS var iesniegt tikai nosūtītājs. Par pašu piegādi jautā vietējam pārvadātājam; ECMS norāda tālruņa numurus ASV, Apvienotajā Karalistē un Austrālijā.

:::sources
- [ECMS Express: Home](https://www.ecmsglobal.com/en-us/home.html) – eksprespārvadājumi internetveikaliem
- [ECMS Express: About ECMS](https://www.ecmsglobal.com/en-us/about.html) – dibināts 2013. gadā
- [易客满: 关于我们 (par mums)](https://www.ecmsglobal.com/zh-cn/about.html) – 2013, savas filiāles, uzņēmuma nosaukums
- [ECMS Express: Parcel Delivery Service](https://www.ecmsglobal.com/en-us/express.html) – vietējie pārvadātāji pēdējam posmam, piegādes laiki no Savienotajām Valstīm
- [ECMS Express: Track Your Shipment](https://www.ecmsglobal.com/en-us/tracking.html) – attēla pārbaude, kopsavilkuma vārdi, skenējumi, lodziņš „Last Mile Delivery“, neatrasta sūtījuma ziņojums, saite
- [ECMS Express: FAQ](https://www.ecmsglobal.com/en-us/faq.html) – pavadzīme, muitas nodokļi un nodevas, atgriešana, atcelšana, pazuduši sūtījumi, nosūtītāja prasības 30 dienu laikā
- [ECMS Express: Contact Us](https://www.ecmsglobal.com/en-us/contact-us.html) – reģionālie tālruņa numuri un darba laiks, ziņojuma veidlapa
- [ECMS Express: Support (UK)](https://www.ecmsglobal.com/en-uk/support.html) – piegāde tikai pēc nodokļu un nodevu samaksas, atgriešana pēc 30 dienām bez maksājuma
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nosaukumi, numuru formas, saites, attēla pārbaude un atkārtots mēģinājums, skenējumu teksti angļu un ķīniešu valodā un to posmi, laiki, vietas, vietējais pārvadātājs un tā numurs, ko Peek izlaiž, izsekošanas servisi
:::
