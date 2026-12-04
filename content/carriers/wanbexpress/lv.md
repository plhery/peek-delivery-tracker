---
title: WanbExpress izsekošana: WNB…YQ numuri, skeni un piegāde
description: Izsekojiet WanbExpress (Wanb Express / WANB) paku no Ķīnas: WNB…YQ numuri, skenējumu nozīme, vietējie kurjeri (iMile, InPost, Poste Italiane) un muita.
slug: wanbexpress-sutijuma-izsekosana
published: 2026-10-30
updated: 2026-11-27
---

WanbExpress (Wanb Express, WanBang Express vai WANB) ir Ķīnas pārrobežu pārvadātājs, kura skenējumi seko pakām ārā no Ķīnas, caur lidojumu un muitu, pirms tas nodod tās vietējiem pārvadātājiem, piemēram, iMile (Vācija), InPost (Apvienotā Karaliste) vai Poste Italiane (Itālija). Ielīmējiet savu 17 rakstzīmju pavadzīmi `WNB…YQ` lodziņā augstāk vai pārbaudiet vietnē `tracking.wanbexpress.com` (aizsargāta ar reCAPTCHA), lai redzētu skenējumus un piegādājošā pārvadātāja izsekošanas numuru.

## WanbExpress izsekošanas numurs: kā tas izskatās

WanbExpress pavadzīmes veido WNB, divi burti, desmit cipari un YQ — kopā 17 rakstzīmes. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `WNBKG4829105736YQ` | WNB, divi burti, desmit cipari un YQ: WanbExpress pavadzīme. |
| `WNBKG482910573YQ` | Tikai deviņi cipari: nav WanbExpress izkārtojums. Pārbaudiet, vai netrūkst cipara. |
| `JSEKG4829105736YQ` | Arī beidzas ar YQ, bet sākas ar JSE: [JS Express](carrier:js-express) numurs. |
| `JXCKG4829105736YQ` | JXC priekšā: [Juxi Express](carrier:juxi-express) numurs. |

Vairāki Ķīnas ekspeditori savas pavadzīmes beidz ar YQ, katrs ar saviem burtiem priekšā: WNB ir tas, kas apzīmē WanbExpress. Atstarpēm, defisēm un mazajiem burtiem nav nozīmes, ielīmējot numuru lietotnē Peek.

**Kur to atrast.** Veikals norāda numuru savā nosūtīšanas e-pastā vai jūsu pasūtījuma lapā. Ja nevarat to atrast, skatiet, [kā atrast savu izsekošanas numuru](guide:find-tracking-number).

**Izsekošanas saite.** Saite uz WanbExpress izsekotāju, kas beidzas ar `?trackingNumbers=` un numuru, atver tieši to vienu paku. WNB numurs ir daļa aiz vienādības zīmes: nokopējiet to no turienes lietotnē Peek.

**Otrs numurs.** WanbExpress izsekotājs var rādīt arī numuru, ko pakai izmanto piegādājošais pārvadātājs. Šis numurs pieder otram pārvadātājam: meklējiet to tā izsekošanā vai ielīmējiet lietotnē Peek kā atsevišķu paku.

## WanbExpress izsekošanas statusu skaidrojums

WanbExpress skenējumi ir angļu valodā, katrs ar laiku un reizēm arī vietu. Šeit tie ir secībā, kādā tos uzskaita Peek kods:

| WanbExpress raksta | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipping Order Created.`, `Parcel Data Received` | Veikals ir pieteicis sūtījumu un nosūtījis datus. WanbExpress vēl nav pakas. | „Label created“ |
| `Parcel received at Shenzhen Sorting Centre.` | Šeņdžeņas šķirošanas centrā Ķīnā ir paka: pirmais pašas pakas skenējums. | „Received by carrier“ |
| `Parcel processed at Shenzhen Sorting Centre.`, `Parcel departure in Shenzhen Sorting Centre.` | Sašķirota un pēc tam ceļā ārā no šī centra. | „In transit“ |
| `Customs declaration completed` | Pakas muitas deklarācija ir pabeigta. Formulējums nepasaka, kuras valsts muita tā ir, un tā vēl nav muitošana: tā ir `Custom clearance completed`. | „In transit“ |
| `Parcel departure in Transit Facility, Parcel Departure` | Atstājusi tranzīta objektu. | „In transit“ |
| `Parcel is leaving Airport, Parcel Leaving Port` | Izlido ar reisu uz galamērķa valsti. | „In transit“ |
| `Parcel arrives at Airport, Parcel Arrival` | Nolaidusies jūsu valstī vai netālu no tās. Nākamā ir muita. | „In transit“ |
| `Custom clearance completed` | Importa muita to ir laidusi cauri. | „In transit“ |
| `Parcel received by in JFK01.` | WanbExpress to reģistrē kā pieņemšanu pēdējam posmam. Formulējumā izlaists, kas to pieņēma. | „In transit“ |
| `Your package is being prepared by the sender and will be handed over to us soon`, `Your parcel will soon be handed over to us! It is being prepared by the sender.`, `Order information received. We're expecting your parcel to arrive with us.` | Partnera paziņojums tā paša vārdiem, pārsūtīts bez WanbExpress koda: paka tam vēl nav nodota. | „Label created“, vai vēlāks posms, ja kāds skenējums jau virzījis paku |
| `In transit along Poste Italiane’s logistic network` | Ceļā pie jums pa piegādājošā pārvadātāja tīklu, šeit [Poste Italiane](carrier:poste-italiane). | „In transit“ |
| `Parcel is out for delivery.` | Piegādes maršrutā. | „Out for delivery“ |
| `Consignee absent, Consignee could not be found.` | Piegādes partnera braucienā nevienu nesastapa. | „Delivery attempted“ |
| `Placed in Parcelshop/Parcel locker` | Pēc neveiksmīgā mēģinājuma partneris atstāja paku paku punktā vai pakomātā, lai to izņemtu. | „Ready for pickup“ |
| `Parcel has been delivered.(Front door)` | Piegādāta. `(Front door)` pasaka, kur tā tika atstāta. | „Delivered“ |

**Piegādājošā pārvadātāja skenējumi.** Pēc lidojuma WanbExpress izsekotājs pārsūta piegādājošā pārvadātāja pašus skenējumus tā vārdiem, galvenokārt bez WanbExpress koda. Pakai uz Vāciju WanbExpress vēsture rāda [iMile](carrier:imile) piegādi, kur katra iMile rindiņa seko pēc tā centra vai stacijas nosaukuma 【iekavās】:

| iMile raksta | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Received.` | iMile centram galamērķa valstī ir paka. | „In transit“ |
| `Arrived.` | Piegādes stacijā, noliktavā, kas piegādā jūsu apgabalā. | „In transit“ |
| `Dispatch task assigned to DA.` | Maršrutam nozīmēts šoferis (DA, delivery associate), kas var notikt stundas pirms tā sākuma. | „In transit“ |
| `Shipment out for delivery.` | Piegādes maršrutā. | „Out for delivery“ |
| `<Route not completed>` | Maršruts beidzās, pirms šoferis nonāca līdz pakai: ne pie vienām durvīm nemēģināja, tāpēc tā ir aizkavēšanās, nevis mēģinājums. Paka atgriežas piegādes stacijā (DS). | „In transit“ |
| `Back To DS.` | Atpakaļ piegādes stacijā (DS). | „Delivery attempted“ uzreiz pēc maršruta (`Shipment out for delivery.`); pēc jau paziņota mēģinājuma — paziņojums, kas neko nemaina; pēc `<Route not completed>` — „In transit“ |
| `Scheduled to <2026-11-02> .` | Nākamajam braucienam paredzētā diena pēc tam, kad paka atgriezās stacijā. | Saglabā iepriekšējo statusu |

Citu partneru kustības ienāk tāpat. Pakām uz ASV `Parcel received by Transit Facility.` ir pēdējās jūdzes partnera pieņemšana tranzīta objektā, `In Processing at Transit Facility.` šķirošana pēc pakas saņemšanas, `In Transit to Next Facility.` virzīšanās uz objektu, kas piegādā, un `Parcel received by local Facility.` šī objekta pieņemšana pirms piegādes maršruta. `It is currently in transit to the next facility` un `The package is being transferred to the next facility` ir partnera pārvietojumi starp tā objektiem pēc lidojuma, un `Shipment arrived to sorting centre / Shipment in the sorting centre` ir partnera šķirošanas centra pieņemšana pirms tā brauciena. Peek visus septiņus rāda kā „In transit“. Pakai uz Apvienoto Karalisti [InPost](carrier:inpost) rindiņas var parādīties jau pirms WanbExpress šķirošanas centrs noskenējis paku: `Your parcel is on its way to InPost. Please check back for updates`, ko Peek rāda kā „Label created“, tad `We have your parcel. Please check back for updates`, „Received by carrier“. `We'll apply your My Account preferences to this parcel delivery` ir InPost piezīme, ka tiek piemēroti saņēmēja konta iestatījumi, nevis skenējums: Peek to saglabā vēsturē, bet posmu nemaina. Neko nemaina arī `Consignee Contacted` — partnera kurjera zvans jums, kas reģistrēts tajā pašā minūtē kā brauciens, kurā nevienu nesastapa.

**Laiki.** Katra skenējuma laiks nāk ar savu nobīdi no UTC. Peek tos tā nolasa un parāda visus jūsu ierīces laika joslā, jaunāko vispirms. Par pārtraukumiem un nodošanām, ko iziet pakas no Ķīnas, skatiet [pakas izsekošana no Ķīnas](guide:tracking-from-china).

## Kas piegādā WanbExpress pakas

WanbExpress skenējumi seko pakai ārā no Ķīnas, caur muitu un tālāk pie vietējā pārvadātāja, kurš to piegādā. WanbExpress izsekotājs var nosaukt šo pārvadātāju, norādīt tā numuru pakai un parādīt piegādes fotoattēlu. Peek izlaiž piegādes fotoattēlu. Kad tas spēj noteikt, kam pieder piegādājošā pārvadātāja numurs, tas rāda „Delivery with …“ un seko šim pārvadātājam; pretējā gadījumā apskatiet WanbExpress izsekotāju vai jautājiet pārdevējam.

**Ko rāda Peek kods.** Pakai uz Vāciju WanbExpress vēsture rāda iMile piegādi, un viens WanbExpress skenējums nosauc Poste Italiane tīklu. Pakai uz Apvienoto Karalisti ienāk InPost rindiņas.

**Piegādes mēģinājumi un izņemšana.** Lai kas arī piegādātu, spēkā ir paša pārvadātāja noteikumi: cik mēģinājumu tas veic, vai atstāj paziņojumu, kur gaida nepiegādātā paka un cik ilgi. Peek neatrada nevienu WanbExpress noteikumu par šo. Kad zināt pārvadātāju un tā numuru, pārbaudiet tā paša izsekošanu un jautājiet tam, kā pārplānot piegādi. Skatiet [nokavēta piegāde](guide:missed-delivery).

## WanbExpress paka nepienāk vai izsekošana iestrēgusi

**Numurs nav atrasts.** Ja WanbExpress izsekotājs nezina numuru, Peek rāda „Waiting for WanbExpress“ un turpina pārbaudīt. Ja WanbExpress joprojām nezina numuru divas dienas vēlāk un neviens cits par to nav atbildējis, Peek rāda „After two days, the carrier still doesn’t know this number. Check it, choose another carrier or delete the parcel.“ Pārbaudiet numuru pārdevēja ziņā rakstzīmi pa rakstzīmei: WNB, divi burti, desmit cipari, YQ. Ja pēc dažām dienām nekas neparādās, jautājiet pārdevējam, vai paka tiešām tika nosūtīta.

**Iestrēgusi pie `Shipping Order Created.` vai `Parcel Data Received`.** Veikals pieteica sūtījumu, bet WanbExpress vēl nav noskenējis paku. Pajautājiet veikalam, kad tas nodeva paku.

**Iestrēgusi pēc `Parcel arrives at Airport, Parcel Arrival`.** Visticamāk, paka gaida importa muitu. Ievedot ES (piemēram, Vācijā vai Itālijā), tiešsaistē iegādātām precēm piemēro 3 € muitas nodokli par katru preces veidu pakām līdz 150 € vērtībā un, kopš 2026. gada 1. novembra, 2 € Savienības apstrādes maksu par katru preces veidu neatkarīgi no vērtības. Ja jums prasa maksāt importa nodevas, skatiet [pakas, aizturētas muitā](guide:customs); ja tā tur stāv ilgi, paziņojiet pārdevējam. Vairāk sadaļā [kāpēc izsekošana pārstāj atjaunoties](guide:tracking-not-updating).

**Nekā pēc `Custom clearance completed`.** Piegādājošajam pārvadātājam jau ir paka vai drīz tā būs, un tā paša izsekošana var būt priekšā WanbExpress. Atrodiet tā nosaukumu un numuru WanbExpress izsekotājā vai jautājiet pārdevējam, kurš pārvadātājs piegādā un ar kādu numuru.

**Piegādes mēģinājums.** Pēc tādas rindiņas kā `Back To DS.` uzreiz pēc maršruta piegādājošais pārvadātājs lemj, kad mēģinās vēlreiz un kur paka gaida. Jautājiet tam pārvadātājam, nevis WanbExpress.

**Piegādāta, bet nekas nav pienācis.** Meklējiet piegādes fotoattēlu WanbExpress izsekotājā, pēc tam jautājiet piegādājošajam pārvadātājam un pārdevējam. Vairāk sadaļā [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Pazudusi vai atgriezta.** Paku pie WanbExpress pasūtīja pārdevējs, tāpēc pārdevējs vai tirdzniecības platforma ir tas, kam lūgt atmaksu vai jaunu paku. Skatiet [pazudušas pakas](guide:lost-parcel) un [atgriezta nosūtītājam](guide:returned-to-sender).

## WanbExpress tālruņa numurs un klientu apkalpošana

Peek nevarēja pārbaudīt WanbExpress tīmekļa vietni, tāpēc šajā lapā nav norādīta WanbExpress kontaktinformācija. Paku pie WanbExpress pasūtīja pārdevējs, un viņš ir tas, kam jautāt par savu pasūtījumu, vai platforma, ja pārdevējs neatbild. Par pašu piegādi jautājiet piegādājošajam pārvadātājam.

## WanbExpress pakas izsekošana ar Peek

[Peek](/) atpazīst WanbExpress numuru pēc tā formas: WNB, divi burti, desmit cipari un YQ, kuru neizmanto neviens cits pārvadātājs tā katalogā, un jautā WanbExpress izsekotājam tikai ar šo numuru. Nav vajadzīgs konts, pasta indekss vai tālruņa numurs.

WanbExpress izsekotājs neatbild, kamēr Google reCAPTCHA nav pārbaudījis, ka jautā cilvēks, tāpēc Peek tam jautā no pārlūkprogrammas. Kad izsekotājs tik un tā neatbild, Peek vēršas pie izsekošanas pakalpojumiem un rāda to vēsturi to vārdiem. Šī vēsture var atpalikt no paša WanbExpress vēstures.

No WanbExpress izsekotāja Peek rāda statusu, katru skenējumu ar tā vietu, kā arī izcelsmes un galamērķa valstis no WanbExpress ieraksta. Kad šis ieraksts atzīmē paku kā ceļā, piegādē vai piegādātu, Peek vadās pēc tā, pat ja pēdējā skenējuma vārdi pasaka mazāk. Peek nerāda paredzamo piegādes datumu.

Peek izlaiž piegādes fotoattēlus un saņēmēja adresi, ko var rādīt WanbExpress izsekotājs. Kad WanbExpress izsekotājs norāda piegādājošā pārvadātāja numuru un Peek spēj noteikt, kam tas pieder, Peek var rādīt „Delivery with …“ un sekot pakai šī pārvadātāja izsekošanā; citādi šī pārvadātāja skenējumiem pievienojiet Peek arī tā numuru. Peek seko vairāk nekā 4 500 pārvadātājiem.

Kamēr paka jums ir atvērta, vai tās piegādes dienā ar ieslēgtiem paziņojumiem, un WanbExpress izsekotājs atbild, Peek pārbauda līdz pat reizei 10 minūtēs un līdz pat reizei 2 minūtēs no plkst. 6:00 pēc WanbExpress pulksteņa dienā, kad paka iziet piegādei (ik pēc 5, kad pārbaude atver pārlūkprogrammu); citādi reizi stundā. Kamēr tā vietā atbild izsekošanas pakalpojumi, tas pārbauda reizi stundā, ik pēc 3 stundām pēc klusas dienas un līdz pat reizei 15 minūtēs tajā dienā, kamēr paka ir atvērta vai paziņojumi ir ieslēgti. Pēc divām dienām bez jaunumiem (12 stundām, kamēr paka joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem vai „Delivery only“. „Important steps“ (piegāde, izņemšana, muita, neizdevušies mēģinājumi un atgriešanas) aptver piegādes braucienu, neizdevušos mēģinājumu un piegādi, bet ne WanbExpress muitas rindiņas, kuras Peek pieskaita pie „In transit“. Peek nevar jūsu vietā sazināties ar WanbExpress vai pārdevēju.

## Jautājumi par WanbExpress izsekošanu

### Kas ir WanbExpress (Wanb Express / WANB)?

Ķīnas pārrobežu pārvadātājs, saukts arī par Wanb Express, WanBang Express vai WANB. Peek kodā tā skenējumi sākas Šeņdžeņas šķirošanas centrā, aptver lidojumu un muitu un turpinās ar vietējā pārvadātāja skenējumiem jūsu valstī.

### Kur varu izsekot WanbExpress WNB…YQ paku?

Ielīmējiet pilnu 17 rakstzīmju numuru `WNB…YQ` (`WNB`, divi burti, desmit cipari, `YQ`) lodziņā augstāk vai vietnē tracking.wanbexpress.com, kas izmanto Google reCAPTCHA un var rādīt arī piegādājošā pārvadātāja nosaukumu un numuru.

### Ko nozīmē „Customs declaration completed“ pie WanbExpress?

Ka jūsu pakas muitas deklarācija ir pabeigta — tā vēl nav importa muitošana, kas parādās kā `Custom clearance completed`. Peek abas rindiņas rāda kā „In transit“.

### Kas piegādā WanbExpress pakas Vācijā, Apvienotajā Karalistē, Itālijā vai ASV?

Vietējais pārvadātājs, kuru WanbExpress izsekotājs var nosaukt līdzās otram izsekošanas numuram. Peek kods rāda iMile Vācijā, InPost rindiņas Apvienotajā Karalistē, Poste Italiane tīklu Itālijā un vietējos ASV tranzīta/piegādes centrus; pārbaudiet WanbExpress izsekotāju vai jautājiet pārdevējam.

### Ar ko sazināties par iestrēgušu vai pazudušu WanbExpress paku?

Vispirms sazinieties ar pārdevēju vai tirdzniecības platformu, jo veikals pasūtīja sūtījumu pie WanbExpress; pēdējās jūdzes piegādes problēmām sazinieties ar vietējo pārvadātāju, tiklīdz jums ir tā izsekošanas numurs.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nosaukumi, WNB numura forma, izsekotājs, reCAPTCHA pārbaude un saite vienai pakai, skenējumu formulējumi un to posmi, iMile pārsūtītie skenējumi pakai uz Vāciju un nākamā brauciena rindiņa, ASV pēdējās jūdzes partnera un citu partneru pārsūtītās kustības, InPost pārsūtītās rindiņas pakai uz Apvienoto Karalisti un konta iestatījumu piezīme, kas neko nemaina, skenējums ar Poste Italiane tīklu, laiki ar UTC nobīdēm, ko rāda izsekotājs (piegādājošais pārvadātājs, tā numurs, piegādes fotoattēli, saņēmēja adrese), ko Peek patur un izlaiž, un izsekošanas pakalpojumi, pie kuriem vēršas
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas nodoklis par katru preces veidu līdz 150 € kopš 2026. gada 1. jūlija, 2 € Savienības apstrādes maksa kopš 2026. gada 1. novembra
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – 2 € par katru preces veidu tāpat kā 3 € muitas nodoklis, neatkarīgi no vērtības
:::
