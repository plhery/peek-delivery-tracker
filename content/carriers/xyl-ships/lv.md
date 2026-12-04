---
title: XYL-Ships sūtījuma izsekošana: NUDE, XLWL un statusi
description: Izsekojiet XYL-Ships (FXYL) paku no Ķīnas: NUDE un XLWL numuru formas, tranzīta un piegādes statusu nozīme, klusuma periodi un kam jautāt.
slug: xyl-ships-sutijuma-izsekosana
published: 2026-12-01
updated: 2026-12-01
---

XYL-Ships (XYL-ships International Logistics, sastopams arī kā FXYL) ir Ķīnas pārrobežu loģistikas pakalpojumu sniedzējs ar gaisa kravu pārdošanas aģenta kvalifikācijām, ko atzinusi Ķīnas Civilās aviācijas pārvalde (CAAC) un IATA. Līdzās komerciālajiem gaisa, jūras, dzelzceļa un autotransporta pārvadājumiem uzņēmums nogādā pārrobežu atsevišķas e-komercijas mazpaciņas no Ķīnas uz starptautiskiem galamērķiem un nodod tās vietējiem pasta vai kurjeru partneriem galīgajai piegādei. Paku varat pārbaudīt, izmantojot opciju „Track Order“ vietnē [xylships.com](https://xylships.com/), vai ielīmējot savu izsekošanas numuru augšējā lodziņā.

## XYL-Ships izsekošanas numuri: NUDE un XLWL formāti

Meklējiet izsekošanas numuru interneta veikala nosūtīšanas e-pastā vai pasūtījumu vēstures lapā. XYL-Ships mazpaciņām parasti ir 16 vai 17 rakstzīmju burtciparu kods, kas sākas ar `NUDE`, `XLWL` vai `FXLP` un beidzas ar `EX`, `EXP` vai `DH`:

| Formāts (izdomāts) | Kas tas ir |
| --- | --- |
| `NUDE4829173640EX` | `NUDE`, 10 cipari un `EX`. |
| `XLWL4829173640EX` | `XLWL`, 10 cipari un `EX`. |
| `XLWL4829173640EXP` | `XLWL`, 10 cipari un `EXP`. |
| `FXLP4829173640DH` | `FXLP`, 10 cipari un `DH`. |

Tā kā šie kodi ir raksturīgi tikai XYL-Ships, tie nepārklājas ar valstu pasta svītrkodiem. Ja veikals tā vietā jums iedeva starptautisku S10 pasta numuru (divi burti, deviņi cipari un divi valsts burti, piemēram, `CN`) vai konkrēta kurjera kodu, skatiet [izsekošanas numuru formātus](guide:tracking-number-formats), lai noskaidrotu, kuram pārvadātājam tas pieder.

## Ko nozīmē XYL-Ships izsekošanas statusi

XYL-Ships publicē savus izsekošanas posmus angļu valodā, sekojot pakai no sākotnējās šķirošanas Ķīnā caur maģistrālo pārvadājumu līdz galamērķa valsts vietējam sadales partnerim:

| XYL-Ships rāda | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipment inbound in sorting center` | XYL-Ships ir saņēmis un noskenējis paku savā izcelsmes šķirošanas centrā. | „In transit“ |
| `Departed from sorting center`, `Arrived at sorting warehouse`, `Leaving warehouse` | Pārvietojas caur izcelsmes šķirošanas noliktavām pirms nodošanas maģistrālajam pārvadājumam. | „In transit“ |
| `Hand over to transportation company`, `Departed from origin transportation center`, `Arrived at destination transportation center` | Nodota starptautiskajam maģistrālajam pārvadātājam, izvesta no Ķīnas un sasniegusi galamērķa valsts pieņemšanas centru. | „In transit“ |
| `Package in transit. Flight containing package has departed.`, `Package in transit. Flight containing package has arrived.` | Lidmašīna ar paku pacēlās un pēc tam nolaidās, vēl pirms muitas. | „In transit“ |
| `Arrival at the entry customs checkpoint`, `Initiated customs clearance at destination country.` | Galamērķa valsts robežmuitā; notiek importa muitošana. | „At customs“ |
| `Detained by customs officials`, `The package is currently under inspection at locally ,awaiting release` | Muita aiztur vai pārbauda paku un vēl nav to izlaidusi (pirmais ieraksts atkārtojas katru dienu, kamēr paka paliek aizturēta). | „At customs“ |
| `Customs clearance delayed: … in duties pending payment` | Muita aiztur paku, līdz tiek samaksāti ierakstā norādītie muitas maksājumi (summa un tās valūta). | „At customs“ |
| `Arriving at the local sorting warehouse` | Galamērķa valsts šķirošanas noliktavā pēc importa muitošanas. | „In transit“ |
| `Released and the package is being transferred`, `Package is being transferred locally` | Izlaista galamērķa valstī un pāriet vietējā iekšzemes pārvadājumā. | „In transit“ |
| `Transfer again, send to the transportation partner department`, `Arrival at transportation partner department, waiting for processing`, `Leaving transportation partner department, sent to the transit hub` | Nodota vietējā piegādes partnera apstrādes nodaļai un nosūtīta uz tā tranzīta mezglu. | „In transit“ |
| `Arriving at the transit hub, waiting for distribution`, `Leave the transit hub, transport to the destination city`, `Arriving at the destination city, about to distribute to the post office` | Sašķirota reģionālajā tranzīta mezglā un nogādāta jūsu galamērķa pilsētā vietējai nodošanai. | „In transit“ |
| `The courier has received this parcel for delivery and will set a delivery time shortly` | Vietējais piegādes kurjers ir saņēmis paku, taču piegādes brauciens vēl nav sācies. | „In transit“ |
| `Parcel currently being delivered` | Šodien vietējā kurjera piegādes maršrutā. | „Out for delivery“ |
| `Delivered` | Reģistrēta kā piegādāta jūsu galamērķī. | „Delivered“ |

Pievērsiet uzmanību divām viegli pārprotamām rindām ceļa beigās. `Arriving at the destination city, about to distribute to the post office` nozīmē, ka paka tiek nodota vietējam pasta vai partnera tīklam, nevis to, ka tā jau gaida jūs pasta nodaļā pie kases. Līdzīgi arī `The courier has received this parcel for delivery and will set a delivery time shortly` joprojām paliek statusā „In transit“, jo piegādes brauciens vēl nav sācies — gaidiet `Parcel currently being delivered`, lai sagaidītu piegādi tajā dienā.

## Kā darbojas XYL-Ships pārrobežu piegāde

Vietnē [xylships.com](https://xylships.com/) XYL-Ships piedāvā komerciālos gaisa kravu pārvadājumus (tostarp iekšzemes 6 stundu un 12 stundu augstākās klases gaisa pārvadājumus un FBA konsolidāciju no durvīm līdz durvīm), jūras konteineru konsolidāciju, dzelzceļa un autotransporta pārvadājumus, kā arī pārrobežu atsevišķu e-komercijas mazpaciņu apstrādi — minot atsevišķu mazpaciņu klienta gadījumu ar 99% izpildi 20 dienu laikā.

**Vietējā pēdējās jūdzes piegāde.** Kā rāda paša XYL-Ships izsekošanas rindas, tiklīdz paka sasniedz galamērķa valsti, tā tiek nodota vietējam transporta partnerim vai pasta dienestam galīgajai piegādei.

**Piegādes noteikumi un trūkstošā informācija.** `xylships.com` nepublicē piegādes mēģinājumu skaitu saņēmējam, pakomātu noteikumus, glabāšanas termiņus, tranzīta garantijas vai pretenziju iesniegšanas termiņus. Kad paka ienāk jūsu valstī, faktiskās piegādes procedūras pie durvīm (atstāšana kaimiņam, drošā vietā vai glabāšanas dienas pēc paziņojuma) ir atkarīgas no vietējā pasta vai kurjeru partnera, kas pabeidz piegādi.

**Importa nodokļi un muita.** Tā kā XYL-Ships sūtījumi nāk no Ķīnas, pakām, kas ienāk ES, Apvienotajā Karalistē, ASV vai citos reģionos, tiek piemēroti jūsu valsts importa PVN un muitas noteikumi. Sūtījumiem, kas ienāk ES, atcerieties, ka pakām līdz €150 tiek piemērota €3 muitas nodeva par katru preces veidu un €2 ES apstrādes maksa par katru preces veidu neatkarīgi no vērtības. Skatiet [muitā aizturētas pakas](guide:customs), lai uzzinātu, kā galamērķa muitas pārbaudes ietekmē piegādi.

## XYL-Ships paka ir iestrēgusi, neatjauninās vai nav saņemta

Ja preci iegādājāties interneta veikalā ar piegādi caur XYL-Ships, pārdevējs ir jūsu līgumpartneris un galvenā kontaktpersona kavējumu, atmaksas vai aizvietošanas pasūtījumu gadījumā.

**Ilgs klusums tranzīta laikā.** Vairāku dienu pārtraukumi starp `Departed from origin transportation center` un `Arrived at destination transportation center` ir ierasti, kamēr pakas gaida lidojumus, atmuitošanu un iebraukšanas skenējumus galamērķa valstī. Skatiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating).

**Nav vietējā izsekošanas numura lietotnē Peek.** Peek izseko paku caur vietējo partneri pēc jūsu `NUDE` vai `XLWL` numura un nerāda atsevišķu vietējo atsauci. Ja piegāde neizdodas un jums vajadzīgs vietējā partnera nosaukums vai numurs, jautājiet pārdevējam.

**Atzīmēta kā `Delivered`, bet nekur nav atrodama.** Vispirms pārbaudiet pastkastīti, lieveni, ēkas recepciju un pajautājiet kaimiņiem. Ja tā joprojām nav atrodama, nekavējoties ziņojiet pārdevējam un pieprasiet piegādes apliecinājumu. Skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Bojāta, pazudusi vai atgriezta.** Saglabājiet bojātā iepakojuma fotogrāfijas un uzreiz sazinieties ar veikalu vai atveriet maksājumu pakalpojuma vai tirdzniecības platformas pircēja aizsardzības strīdu pirms pasūtījuma termiņa beigām. Skatiet [bojāta paka](guide:damaged-parcel), [pazudusi paka](guide:lost-parcel) un [atgriezta nosūtītājam](guide:returned-to-sender).

## Saziņa ar XYL-Ships (un kāpēc vispirms jautāt pārdevējam)

`xylships.com` ir uzņēmumu kravu ekspedīcijas vietne ar minimālu informāciju patērētāju atbalstam:

- **E-pasts:** `fzxyl9527@163.com` (vienīgā kontaktinformācija, kas norādīta vietnes [xylships.com](https://xylships.com/) kājenē).
- **Tālrunis, ielas adrese un pretenziju portāls:** nav publicēti vietnē `xylships.com`.

Tā kā XYL-Ships strādā ar biznesa nosūtītājiem, nevis ar atsevišķiem mazumtirdzniecības saņēmējiem, pazudušu paku, adreses kļūdu vai atmaksas gadījumā vispirms sazinieties ar interneta veikalu vai platformu — tirgotājam ir tieša piekļuve savam kravu kontam un pircēja aizsardzības procesiem.

> Ar aizdomām izturieties pret negaidītām SMS vai e-pastiem, kuros lūdz noklikšķināt uz maksājuma saites, lai „atbloķētu“ vai „pārplānotu“ XYL-Ships paku. Jebkuru patiesu muitas maksājumu apstipriniet tieši savas valsts pasta dienestā vai muitas iestādē, nekad caur nepārbaudītu īsziņu. Skatiet [krāpnieciskas piegādes īsziņas](guide:delivery-scam-texts).

## Izsekojiet XYL-Ships paku ar Peek

[Peek](/) automātiski un ar augstu pārliecību atpazīst `NUDE` (`NUDE` + 10 cipari + `EX`), `XLWL` (`XLWL` + 10 cipari + `EX` vai `EXP`) un `FXLP` (`FXLP` + 10 cipari + `DH`) izsekošanas numurus kā XYL-Ships. Tā kā XYL-Ships lietotnē Peek neizmanto konkrētam pārvadātājam paredzētas izsekošanas adreses, ielīmējiet pašu izsekošanas numuru, nevis saiti; ja kādreiz jāizvēlas pārvadātājs manuāli, pievienojot pieskarieties „Change“ vai pakas ekrānā „Change carrier“ un izvēlieties XYL-Ships (meklējot „FXYL“, to arī atrod).

Peek tieši nolasa XYL-Ships JSON izsekošanas plūsmu un rāda posmu („In transit“, „At customs“, „Out for delivery“ vai „Delivered“), XYL-Ships skenējumu aprakstus angļu valodā, skenēšanas vietu, kad plūsma to satur, un laika zīmogus ar skaidrām laika joslu nobīdēm (attēlotus jūsu ierīces laika joslā). Peek izlaiž nosūtītāja adresi, kā arī iekšējās klientu atsauces. Tas nerāda paredzamo datumu, svaru, vietējā pārvadātāja numuru vai piegādes fotoattēlu. Kamēr paka ir ceļā, maršruts jūsu kartē var beigties saņēmēja pilsētā; kopīgotajās saitēs tā netiek rādīta.

Kamēr paka ir atvērta lietotnē Peek vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat reizei 10 minūtēs; dienā, kad XYL-Ships rāda `Parcel currently being delivered`, ik pēc 2 minūtēm no plkst. 6.00 pēc XYL-Ships jaunākā skenējuma pulksteņa, kamēr atbild paša XYL-Ships izsekotājs. Pretējā gadījumā Peek pārbauda katru stundu. Pēc 12 stundām tikai ar statusu „Label created“ vai „Received by carrier“, vai divām dienām bez jaunumiem, tas pārbauda katru stundu neatkarīgi no tā, kā jūs to izsekojat, un ik pēc 6 stundām pēc septiņām dienām pie „Label created“. Kad XYL-Ships izsekotājs neatbild un Peek izseko paku tikai ar izsekošanas pakalpojumu starpniecību, tas pārbauda katru stundu, ik pēc 3 stundām pēc klusas dienas un līdz pat reizei 15 minūtēs dienā, kad paka ir nodota piegādei, kamēr tā ir atvērta vai ieslēgti paziņojumi. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei.

Kad jaunākais skenējums ir četras dienas vecs un paka joprojām ir statusā „Label created“, „Received by carrier“ vai „In transit“, Peek to atzīmē ar tā skenējuma dienu, piemēram, „No tracking update since Mon 12 Oct“. Pakas lapā tad rakstīts „Parcels often go quiet on long flights, at customs or over a weekend.“. Pēc trim nedēļām bez jauna skenējuma tur rakstīts „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“. Pakai, kas joprojām ir statusā „Label created“, netiek rādīta neviena no abām piezīmēm: Peek raksta „The sender hasn’t handed it to XYL-Ships yet.“.

Varat izvēlēties brīdinājumu iestatījumus „Every scan“, „Important steps“ vai „Delivery only“. Peek tikai uzrauga izsekošanu un nevar nosaukt vietējo pārvadātāju vai sazināties ar XYL-Ships jūsu vietā.

## Jautājumi par XYL-Ships izsekošanu

### Kas ir XYL-Ships (FXYL)?

XYL-Ships International Logistics ir Ķīnas kravu ekspeditors un pārrobežu e-komercijas pārvadātājs ar CAAC un IATA gaisa aģenta kvalifikācijām. Tirgotāji to izmanto mazpaciņu nogādāšanai no Ķīnas pirms to nodošanas vietējiem pārvadātājiem jūsu valstī.

### Ko nozīmē `NUDE...EX` un `XLWL...EX` izsekošanas numuri?

Abi prefiksi ir XYL-Ships izsekošanas formāti: `NUDE` vai `XLWL`, kam seko 10 cipari un `EX` (vai `EXP` dažām `XLWL` pakām). Ielīmējiet pilno kodu lietotnē Peek vai Track Order lodziņā vietnē [xylships.com](https://xylships.com/).

### Kāpēc mana XYL-Ships izsekošana rāda `about to distribute to the post office`?

Tas nozīmē, ka paka ir ieradusies jūsu galamērķa pilsētā un tiek nodota vietējam pasta vai piegādes partnerim pēdējās jūdzes piegādei. Pirms gaidāt piegādi tajā dienā, sagaidiet `Parcel currently being delivered`.

### Kurš piegādā XYL-Ships pakas manā valstī?

XYL-Ships pēc ienākšanas galamērķa valstī nodod pakas vietējam transporta partnerim vai pasta dienestam, un tā izsekošanas rindās šis vietējais pārvadātājs nav nosaukts; Peek nerāda otru izsekošanas numuru. Ja piegāde neizdodas, jautājiet pārdevējam vietējā pārvadātāja datus.

:::sources
- [XYL-Ships International Logistics](https://xylships.com/) – CAAC un IATA gaisa kravu pārdošanas aģenta kvalifikācijas, gaisa, jūras, dzelzceļa, autotransporta un pārrobežu atsevišķu mazpaciņu pakalpojumi, Track Order meklēšana un kontakta e-pasts `fzxyl9527@163.com`
- [Universal Parcel Scraper: xyl-ships](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/xyl-ships) – `NUDE`, `XLWL` un `FXLP` formātu noteikšana, FXYL aizstājvārds, JSON izsekotāja integrācija, angļu valodas statusu atbilstība, izlaistie lauki un atsvaidzināšanas biežums
:::
