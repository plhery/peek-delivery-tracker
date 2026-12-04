---
title: BRT izsekošana: numuri, statusi un nokavētas piegādes
description: Izsekojiet BRT sūtījumu Itālijā vai no Itālijas: kur atrast BRTcode vai sūtījuma numuru, angļu BRT statusi, nokavētas piegādes, pakomāti un kontakti.
slug: brt-sutijuma-izsekosana
published: 2026-10-10
updated: 2026-11-20
---

BRT ir Itālijas ekspreskurjers, tāpat kā DPD — Geopost grupas daļa. Izsekojiet sūtījumu ar saiti BRT īsziņā vai e-pastā, ar „Where is my shipment?“ vietnē [brt.it](https://www.brt.it/en/) vai ielīmējot numuru augšējā lodziņā. BRT nosūta šo numuru — BRTcode —, kad pārņem sūtījumu, ja sūtītājs tai ir nodevis jūsu kontaktinformāciju.

## BRT izsekošanas numurs un kur to atrast

BRTcode ir BRT īsziņās un e-pastos, pavadzīmē un uz papīra paziņojuma, kas atstāts pēc neveiksmīga piegādes mēģinājuma. Nav ziņojuma? Skatiet [kur vēl atrast izsekošanas numuru](guide:find-tracking-number).

Pašas BRT lapas nepiekrīt viena otrai par garumu, tāpēc vadieties pēc formas:

| Forma (izdomāta) | Kas tas ir |
| --- | --- |
| `012345678912` | 12 cipari: sūtījuma numurs pavadzīmē. |
| `01234567891234` | 14 cipari: BRTcode vai sūtījuma numurs. |
| `012345678912345` | 15 cipari: pakas ID (parcel ID), ko sūtītājs uzliek uz sūtījuma. |
| 19 cipari | BRTcode, saskaņā ar BRT izsekošanas veidlapu. |

BRT 3 ciparu drošības kods, ko izmanto piegādes maiņai, nav izsekošanas numurs.

Nekas netika atrasts vietnē brt.it? Numurs var būt nepareizi ievadīts vai sūtījums vēl nav BRT tīklā. BRT [Paplašinātā meklēšana](https://vas.brt.it/vas/sped_numspe_par.htm) aptver 12 mēnešus vai 2 mēnešus paku ID.

Četrpadsmit cipari der arī DPD Vācijā, Šveicē un Apvienotajā Karalistē, bet divpadsmit — Mondial Relay, [Colis Privé](carrier:colis-prive) un citiem, tāpēc pārbaudiet, kuru pārvadātāju min veikala e-pasts vai SMS. Vairāk sadaļā [izsekošanas numuru formāti](guide:tracking-number-formats).

## Ko nozīmē BRT izsekošanas statusi

BRT izsekošana vietnē vas.brt.it atveras itāļu valodā ar pārslēgšanos uz angļu valodu; šie ir tās formulējumi angļu valodā. Virsraksti paliek itāļu valodā: Data (datums), Ora (laiks), Filiale (filiāle, kurai jautāt), Evento (notikums). myBRT, uz kuru ved brt.it lodziņš, tos var formulēt citādi.

| BRT statuss | Ko tas nozīmē jums |
| --- | --- |
| `SHIPPING INFO SENT TO BRT` | BRT ir sūtītāja dati, bet paša sūtījuma vēl nav: [statuss „etiķete izveidota“](guide:tracking-statuses). |
| `COLLECTED` | BRT to ir paņēmis no sūtītāja. |
| `DEPARTED` | Tas ir izbraucis no BRT filiāles vai mezgla. |
| `ARRIVED AT DEPOT` | Tas atrodas filiālē, kas norādīta kolonnā Filiale. |
| `FOR DELIVERY` | Tas ir piegādē pie kurjera. |
| `NOTICE OF ATTEMPTED DELIVERY` | Nav piegādāts: neviena nebija mājās, tāpēc kurjers atstāja paziņojumu. |
| `UNKNOWN/INCOMPLETE CONSIGNEE` | Nav piegādāts: saņēmējs vai adrese netika atrasta. |
| `TURMOIL` | Publiska demonstrācija to šobrīd aizkavē. |
| `PATRONAL HOLIDAY` | Galamērķa pilsētas aizbildņa svētki to aiztur uz šo dienu, pirms tas sasniedz piegādes depo. Piegāde netiek mēģināta. |
| `DELIVERED` | Piegādāts. |
| `ARRIVED AT BRT-fermopoint` | Gaida jūs BRT-fermopoint veikalā. |
| `COLLECTED AT BRT-fermopoint` | Izņemts fermopoint punktā. |
| `ARRIVED AT BRT LOCKER` | Gaida BRT pakomātā. |
| `COLLECTED AT BRT LOCKER` | Izņemts no pakomāta. |
| `To collect at the parcel shop` | Ārzemēs: piegādātājs to atstājis vienā no saviem paku punktiem. |
| `RETURNED TO SENDER` | Dodas atpakaļ pie sūtītāja. |

Tikai `COLLECTED` nozīmē BRT paņemšanu no sūtītāja, nevis jūsu saņemšanu. Statusā `UNKNOWN/INCOMPLETE CONSIGNEE` saņēmējs (consignee) esat jūs; BRT nezināmu saņēmēju vai nepilnīgu adresi iekļauj glabāšanas iemeslu sarakstā (zemāk). `DELIVERED` pēc `RETURNED TO SENDER` nozīmē, ka sūtījums ir atgriezies pie sūtītāja.

## BRT sūtījums nav piegādāts: nokavēti mēģinājumi, fermopoint punkti un pakomāti

Ja neesat mājās, BRT atstāj paziņojumu e-pastā, SMS vai uz papīra, un jaunais mēģinājums parasti ir nākamajā darba dienā. BRT pakalpojumu harta pievieno otru mēģinājumu un, ja tas neizdodas, zvanu no filiāles.

Ar saiti BRT ziņojumā vai lietotnē myBRT vai vietnē mybrt.it ar savu BRTcode un pasta indeksu vai PIN jūs, iespējams, varēsiet izvēlēties citu dienu vai laika logu, izraudzīties BRT-fermopoint vai filiāli, atbrīvot glabāšanā esošu sūtījumu vai mainīt adresi, ja sūtītājs to atļauj.

**Glabāšanā („in giacenza“).** Iemesli ietver prombūtnē esošu vai nezināmu saņēmēju, nepareizu vai nepilnīgu adresi un atteiktu preci; izsekošanas detaļas rāda kuru. Atbrīvojiet to no BRT ziņojuma vai izsekošanas. BRT lūdz sūtītājam norādījumus; bez rakstiskiem norādījumiem harta nosaka, ka sūtījums dodas atpakaļ 10 dienas pēc tam, kad sūtītājs tika informēts, ja vien veikala līgums nenosaka citas dienas. Tiklīdz sūtītājs devis norādījumus, izsekošanas detaļas rāda, vai tiek piemērota glabāšanas maksa sūtītājam vai jums; BRT summu nepublicē.

**Filiālē** saņemiet to personīgi vai nosūtiet kādu ar viņa personu apliecinošu dokumentu, jūsu dokumenta kopiju un BRT pilnvaras veidlapu.

**BRT-fermopoint** veikali (avīžu kioski, tabakas veikali, kancelejas veikali un citi, daži atvērti brīvdienās) paziņo jums, kad sūtījums ierodas, un glabā to 10 dienas.

**BRT pakomāti** (veikalos, tirdzniecības centros un degvielas uzpildes stacijās; āra pakomāti atvērti 24 stundas) pieņem atsevišķus sūtījumus līdz 20 kg: noskenējiet QR kodu no BRT ziņojuma vai ievadiet 8 ciparu PIN. Bojāta ekrāna vai tukša nodalījuma gadījumā izmantojiet veidlapu BRT saņemšanas e-pasta apakšā.

## BRT sūtījums kavējas, pazudis vai bojāts

BRT savus piegādes laikus sauc par orientējošiem. Ja izsekošana apstājas, jautājiet veikalam, kuram ir līgums ar BRT, vai filiālei, kas norādīta izsekošanā, vai izvēlieties „The delivery is delayed“ BRT [Atbalsta](https://services.brt.it/en/support) lapā; skatiet [izsekošana, kas neatjaunojas](guide:tracking-not-updating).

Pazušanas vai bojājuma gadījumā: ja transporta izmaksas sedzāt jūs, izmantojiet BRT bojājumu veidlapu ar fotoattēliem; ja nē — paziņojiet sūtītājam. Pie durvīm konkrēti ierakstiet redzamo bojājumu pavadzīmē (BRT norāda, ka vispārīgas piezīmes nav spēkā), bet par slēptu bojājumu ziņojiet rakstveidā 8 kalendāro dienu laikā no saņemšanas sūtījumiem Itālijas ietvaros.

Arī saņēmēji var iesniegt sūdzību: pievienojiet BRT sūdzības veidlapu (PDF lapā [Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/)) veidlapai vietnē services.brt.it/it/form-agcom. BRT atbild 45 dienu laikā. Bez apmierinošas atbildes seko izlīgums caur conciliazioni@brt.it ar Casa del Consumatore, kurā jāiestājas (50 € gadā, 25 € strīdiem līdz 50 €), un pēc tam regulators AGCOM. Sūtījumam, kas [atzīmēts kā piegādāts, bet nav saņemts](guide:delivered-not-received), vispirms pārbaudiet pie kaimiņiem un ģimenes, pēc tam izmantojiet atbilstošo ziņojumu BRT Atbalsta lapā; sūdzības ceļš seko pēc tam.

## BRT kontakttālrunis un klientu apkalpošana

BRT kanāli saņēmējiem uz 2026. gada 5. novembri:

- **Veidlapas** caur BRT [Atbalsta](https://services.brt.it/en/support) lapu, kas aizstāja Contact us: izvēlieties savu gadījumu (kavējums, bojājums, piegādāts bet nav saņemts utt.), lai nonāktu līdz ziņojuma veidlapai. Tālruņa numurs tajā nav norādīts.
- **Bezmaksas tālrunis** 800 278 708, no pirmdienas līdz piektdienai plkst. 8.30–18.30, saskaņā ar BRT itāļu pakalpojumu hartu. BRT nenorāda, vai tas darbojas no ārzemēm.
- **E-pasts** assistenzaclienti@brt.it, arī saskaņā ar hartu, norādot savu vārdu, uzvārdu, paņemšanas un piegādes pasta indeksus un BRTcode, citādi BRT neatbildēs.
- **Čats** vietnē brt.it vai jūsu **filiāle** caur [filiāļu meklētāju](https://services.brt.it/en/customer-service/search-for-a-branch).

Boloņas numurs BRT dokumentos ir tā birojs, nevis klientu apkalpošana.

> 2026. gada 16. aprīlī BRT brīdināja par viltotām SMS un e-pastiem, kuros izmantots tā nosaukums, piemēram, par nokavētām piegādēm. Pārbaudiet sūtītāju un šaubu gadījumā neklikšķiniet uz saitēm un neatveriet pielikumus.

## BRT sūtījumu izsekošana ar Peek

[Peek](/) atpazīst BRT 12, 14 un 15 ciparu numurus un tā paku ID, kas sākas ar `EOB`. `EOB` ID un vairumam 15 ciparu numuru BRT ir vienīgais pārvadātājs, kuram tas jautā neatkarīgi no jūsu valsts; 12 cipariem tas jautā BRT kopā ar citiem pārvadātājiem, kas izmanto šo formu. 14 cipariem tas uzreiz jautā BRT līdzās DPD tīkliem, ja jūsu valsts ir Itālija (iPhone un Android lietotnēs — tālrunī iestatītais reģions; pārlūkā — valsts, no kuras pievienojat sūtījumu); citur parasti vispirms jautā DPD tīkliem un citiem pārvadātājiem, bet BRT tikai tad, ja neviens no tiem numuru nepazīst. Darbojas arī saites no vas.brt.it ar `brtCode=`; 19 ciparu BRTcode un mybrt.it saites nedarbojas.

Peek rāda BRT statusus angļu valodā, izņemot to, ka izņemšana pakomātā vai fermopoint punktā parādās kā „Delivered“. Ar Peek iestatītu itāļu valodā tā vietā redzat BRT itāļu formulējumus un „Consegnata“ piegādei; sūtījums ar skenējumu, ko Peek zina tikai angļu valodā, piemēram, pakomāta, paliek angļu valodā. Tas atzīmē katra skenējuma vietu kartē, rāda svaru un var paziņot, kad statuss mainās. Tas izlaiž sūtītāju, saņēmēju, tirgotāja atsauci, paku skaitu un tilpumu. Tas nerāda saņemšanas punkta detaļas. BRT nedod paredzamo dienu, taču 14 ciparu numuram Peek var parādīt piegādes prognozi no DPD izsekošanas, kas lasa arī BRT numurus, vai no Chronopost, ja Chronopost nogādāja sūtījumu Itālijā. Prognoze pazūd, tiklīdz tās diena pagājusi, vai agrāk, ja BRT piegādā vai atgriež sūtījumu, atstāj to saņemšanas punktā, veic neveiksmīgu piegādes mēģinājumu vai ziņo par problēmu. BRT skenējumu laikiem nav laika joslas: Peek tos lasa Itālijas laikā vai ārzemju noliktavas vietējā laikā un uzrāda paša BRT vēsturi BRT secībā.

Kamēr turat sūtījumu atvērtu vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat ik pēc 10 minūtēm un līdz pat ik pēc 2 minūtēm dienā, kad sūtījums dodas piegādē, no plkst. 6.00 pēc vietējā laika vai, kad DPD vai Chronopost prognoze norāda laika logu, no pusstundas pirms tā sākuma, kamēr atbild paša BRT vai DPD izsekošanas sistēma (ik pēc 5 minūtēm, kad DPD izsekošanai nepieciešams pārlūks; tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi — reizi stundā. Pēc divām dienām bez ziņām (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei.

## Jautājumi par BRT izsekošanu

### Kur ir mans BRT sūtījums?

To pasaka BRT jaunākā izsekošanas rinda: `ARRIVED AT DEPOT` nosauc filiāli, kurā tas atrodas, `FOR DELIVERY` nozīmē, ka tas ir pie kurjera. Vēl nekā? Tas, iespējams, vēl nav nonācis pie BRT.

### Vai BRT ir tas pats, kas DPD?

Ne gluži: abi ir Geopost grupas zīmoli. Sūtījumam, kas pamet Itāliju DPD tīklā, BRT izsekošanas detaļas sniedz saiti uz DPD izsekošanu.

### Cik ilgi BRT piegādā?

Parasti 24 līdz 48 stundas Itālijā, saka BRT, plus 12 līdz 24 stundas Kalabrijai, Sicīlijai, Sardīnijai un vietām tālāk par 800 km; 48 līdz 72 stundas uz lielāko daļu Eiropas valstu.

### Kur ir tuvākais BRT paku punkts?

BRT [fermopoint meklēšana](https://www.brt.it/en/brt-fermopoint/) atrod jums tuvākos BRT-fermopoint veikalus. Sūtījumus virs 20 kg uz tiem nosūtīt nevar.

:::sources
- [BRT: FAQ](https://www.brt.it/en/customer-service/faq/) – BRTcode, piegādes, glabāšanas, termiņi, bojājumi
- [BRT: Codes and Support](https://www.brt.it/en/customer-service/codes-and-support/) – kur parādās BRTcode
- [BRT: Home](https://www.brt.it/en/) – „Where is my shipment?“
- [BRT: Rintraccia spedizione](https://vas.brt.it/vas/sped_numspe_par.htm) – garumi, meklēšanas periodi
- [BRT: Shipment detail help](https://vas.brt.it/vas/aiuto/aiuto.hsm?urlaiuto=sped_det_show.htm&lang=en) – glabāšana, maksas, filiāles, DPD
- [BRT: Privati](https://www.brt.it/it/privati/) – myBRT, fermopoint meklētājs
- [BRT: BRT-fermopoint](https://www.brt.it/en/brt-fermopoint/) – veikali, nedēļas nogales, 10 dienas
- [BRT: Locker](https://www.brt.it/en/network/locker/) – QR kods, PIN, ierobežojumi
- [BRT: Branch pickup FAQ](https://www.brt.it/en/faq/can-i-pick-up-my-shipment-at-a-brt-branch/) – pilnvarotās personas
- [BRT: Support](https://services.brt.it/en/support) – ziņojumu veidlapas, kavējumi, piegādāts bet nav saņemts
- [BRT: Carta dei servizi PDF](https://www.brt.it/wp-content/uploads/sites/275/2026/11/261105-Carta-dei-Servizi.pdf) – mēģinājumi, glabāšana, bojājumi, kontakti, 45 dienas
- [BRT: Carta dei servizi](https://www.brt.it/it/carta-dei-servizi/) – sūdzības, izlīgums, AGCOM
- [BRT: Modulo di Reclamo](https://www.brt.it/wp-content/uploads/sites/275/2026/02/2.-Modulo-Reclamo.pdf) – saņēmēji var iesniegt
- [BRT: Conciliation instructions](https://www.brt.it/wp-content/uploads/sites/275/2026/02/3.-Modulo-di-Conciliazione-con-istruzioni.pdf) – biedra nauda
- [BRT: Condizioni generali](https://www.brt.it/wp-content/uploads/sites/275/2026/01/CONDIZIONI-GENERALI-CONTRATTO-TARIFFARIO_IT_CON-LOGO_REV-31.pdf) – nolīgtās glabāšanas dienas
- [BRT: Alert phishing](https://www.brt.it/en/news/2026/04/16/alert-phishing-sms-email/) – viltoti ziņojumi
- [DPD: Home](https://www.dpd.com/en/) – Geopost zīmoli
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ko lasa Peek, DPD un Chronopost laika logi
- [Peek: Routing](https://github.com/plhery/peek-delivery-tracker/blob/main/docs/ROUTING.md) – cik bieži pārbauda Peek: līdz pat ik pēc 10 minūtēm, kamēr sūtījums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, ik pēc 2 vai 5 piegādē, pusstundu pirms laika loga, reizi stundā caur izsekošanas servisiem (līdz pat ik pēc 15 minūtēm piegādē), citādi — reizi stundā
:::
