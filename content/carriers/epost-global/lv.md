---
title: ePost Global izsekošana: EPG numuri un kas piegādā
description: Izsekojiet ePost Global (PPX Track / RRD) paku: 10–15 ciparu EPG formāts, "Data Received" un "In transit to" nodošanas partneriem, ES muita un piegādātāji.
slug: epost-global-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-25
---

Izsekojiet ePost Global (pazīstama arī kā PPX Track, RR Donnelley vai RRD International Logistics) paku, ielīmējot tās `EPG` numuru (`EPG`, kam seko 10 līdz 15 cipari) lodziņā augstāk vai vietnē epgtrack.com. Vēsturēs, kuras satur Peek kods, kāds no tā ASV apstrādes centriem noskenē paku, pēc tam ePost Global nodod to vietējam pasta vai kurjera partnerim, kas nosaukts rindā `In transit to … tracking #: …` — kad Peek pazīst šo partneri, tas automātiski seko nodošanai.

## ePost Global izsekošanas numurs: kā tas izskatās

Peek pazīst vienu formātu ePost Global: EPG un 10 līdz 15 ciparus. Ar izdomātiem cipariem:

| Numurs (izdomāts) | Kas tas ir |
| --- | --- |
| `EPG482910573649182` | EPG un 15 cipari: ePost Global numurs. |
| `EPG4829105736` | EPG un 10 cipari: arī ePost Global, īsākais, ko Peek pieņem. |
| `EPG482910573` | Tikai deviņi cipari: nav ePost Global formāts. Trīs burti un deviņi cipari atbilst [Purolator](carrier:purolator) un citiem pārvadātājiem, tostarp TNT Australia, tāpēc Peek vaicā Purolator un TNT Australia, kurš zina numuru. Ja izvēlēsieties tam ePost Global, Peek teiks, ka tas "doesn’t issue numbers like this one". Pārbaudiet, vai netrūkst cipara. |
| `EPG4829105736491827` | 16 cipari, par vienu par daudz: Peek neatpazīst nevienu pārvadātāju. Pārbaudiet, vai nav lieka cipara. |
| `LZ482910576US` | Divi burti, deviņi cipari un US: ASV pasta numurs. Peek norāda [USPS](carrier:usps) lielākajai daļai, kas sākas ar C, E, L vai R. Lai redzētu arī paša ePost Global rindas, pievienojiet EPG numuru. |

Atstarpes, defises un mazie burti, ielīmējot numuru Peek, nav svarīgi.

**Kur to atrast.** Veikala nosūtīšanas e-pastā vai pasūtījuma lapā. Ja nevarat to atrast, skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number) un [izsekošanas numuru formātus](guide:tracking-number-formats).

## ePost Global izsekošanas statusu skaidrojums

ePost Global izsekotājs katru rindu parāda ar laiku, formulējumu un pārsvarā arī vietu. Tā paša rindas secībā, kādā paka ar tām saskaras:

| ePost Global saka | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Data Received` | Veikals nosūtījis ePost Global pakas datus. ePost Global pakas vēl nav. | "Label created" |
| `Shipment in Transit to the ePost Global Processing Center` | Pievienota minūti pēc datiem katru reizi: uzlīmes daļa, nevis pazīme, ka paka kustas. | "Label created" |
| `Parcel Received and Processing` | Paka ir vienā no ePost Global apstrādes centriem. Rindā norādīta centra pilsēta un štats. | "Received by carrier" |
| `Parcel Shipped` | Paka ir atstājusi apstrādes centru. | "In transit" |
| `In transit to … tracking #: …` | Nodota partnerim, kas to ved tālāk, minūti pēc nosūtīšanas. Rinda nosauc partnera pakalpojumu un norāda partnera paša numuru pakai. Var būt rakstīts arī `In transit via …` vai `tracking#:`. | "In transit" |
| `In transit` | Tā pati nodošana bez pakalpojuma vai numura. | "In transit" |

**Partnera rindas.** Pēc nodošanas ePost Global izsekotājs nodod tālāk paša partnera rindas. Tās, kuras pazīst Peek kods:

| Pēc nodošanas | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `Shipping label created - OSM awaiting item` | Partneris OSM Worldwide saņēmis pakas datus. | bez izmaiņām |
| `Arrived at OSM facility`, `Departed OSM facility` | OSM Worldwide objektā, pēc tam ceļā prom. | "In transit" |
| `Package accepted at courier partner`, `Package processed by courier partner` | Paka ir pie OSM Worldwide piegādes partnera. | "In transit" |
| `Parcel has arrived at export distribution warehouse` | Partnerim [ECMS Express](carrier:ecms-express) paka ir eksporta noliktavā. | "In transit" |
| `Customer Information Manifested` | DAI Post, partneris Jaunzēlandei, saņēmis pakas datus. | bez izmaiņām |
| `Checked in at origin hub` | DAI Post mezglā Amerikas Savienotajās Valstīs. | "In transit" |
| `Airline Delay` | Lidojums kavējas: kavēšanās, nevis problēma ar paku. | "In transit" |
| `Collected from the airline for processing` | Paņemta no lidojuma galamērķa valstī. | "In transit" |
| `Consignment received at the PostNL Acceptance Centre`, `The item has been manifested and ready to transport` | PostNL caur Spring saņēmis paku un iekļāvis to pārvadājumam. | "In transit" |
| `The item is tied to a MAWB and ready for shipment` | PostNL caur Spring pievienojis to gaisa sūtījumam. | "In transit" |
| `Your item has been dropped off by the sender with our postal partner in the country of origin.`, `Your item is ready to be forwarded from its foreign territory. It will be given to the carrier for forwarding.` | La Poste paziņojumi pakai, ko PostNL ved uz Franciju: tā joprojām ir ceļā uz turieni. | "In transit" |
| `The parcel has left the parcel center.`, `The parcel has reached the parcel center.` | GLS Eiropas tīkls: paka atstājusi savu mezglu, tad sasniegusi paku centru jūsu valstī. | "In transit" |
| `The parcel is expected to be delivered during the day.` | GLS Eiropas tīkls: paka šodien ir ceļā pie jums ar kurjeru. | "Out for delivery" |
| `The parcel has been delivered.` | GLS Eiropas tīkls: piegādāta. | "Delivered" |
| `Departed Hub`, `Shipment Received in Depot`, `Shipment Departed Depot` | Pakai, ko piegādā [Royal Mail](carrier:royal-mail), tās partneris Apvienotajā Karalistē: ceļā uz AK, noliktavā pirms un pēc muitas, tad uz piegādes nodaļu. | "In transit" |
| `Arrived in customs` | Tas pats partneris: AK muitā tajā pašā minūtē, kad noliktava noskenē paku. | "At customs" |
| `Ready for Collection` | Tas pats partneris: paka gaida jūs saņemšanas punktā. | "Ready for pickup" |

Partnera saņemšana pēc `Parcel Shipped` skaitās kā ceļā, nevis kā jauns sākums. Citas partnera rindas, piemēram, piegādi, Peek nolasa pēc to formulējuma ar noteikumiem, ko izmanto visiem pārvadātājiem. Rinda, ko tas nepazīst, tiek rādīta kā uzrakstīta un skaitās "In transit", ja vien paka jau nav nodota piegādei vai tālāk: tad statuss paliek tāds pats.

## Kas piegādā ePost Global pakas

ePost Global norāda, ka tā pasta un pēdējās jūdzes pārvadātāju attiecības aptver sešus kontinentus. Vēsturēs, kuras satur Peek kods, partneru vidū ir OSM Worldwide, DAI Post Jaunzēlandei, ECMS Express, GLS Eiropas tīkls, Royal Mail AK un [PostNL](carrier:postnl) caur Spring, Francijā pēc PostNL pārņemot [La Poste](carrier:la-poste). Kad ePost Global nenosauc partneri, bet norāda pasta numuru (divi burti, deviņi cipari, divi burti), Peek vaicā galamērķa valsts pastam, piemēram, [USPS](carrier:usps), [Royal Mail](carrier:royal-mail), [An Post](carrier:an-post), [Canada Post](carrier:canada-post) vai [Australia Post](carrier:australia-post): skatiet zemāk.

**Piegādes mēģinājumi un saņemšana.** Mēģinājumi un tas, kur gaida nepiegādāta paka, atbilst partnera noteikumiem: jautājiet partnerim ar tā numuru. Skatiet [neizdevusies piegāde](guide:missed-delivery) un [neizņemtas pakas](guide:uncollected-parcel).

**Muita ES.** Precēm, kas iegādātas tiešsaistē ārpus ES, kopš 2026. gada 1. jūlija tiek piemērots €3 muitas nodoklis par pozīciju pakām vērtībā līdz €150, un kopš 2026. gada 1. novembra — €2 Savienības apstrādes maksa par pozīciju neatkarīgi no vērtības. Pozīcija ir preces ar vienādu tarifa klasifikāciju, aprakstu un, kur nepieciešams, izcelsmi. ES PVN zonā maksājams arī importa PVN, ja tas netika iekasēts pirkuma brīdī caur IOSS. ePost Global norāda, ka nodoklis un maksa attiecas gan uz DDP, gan uz DDU sūtījumiem: DDP gadījumā nosūtītājs samaksā maksas pirms pakas ierašanās, tāpēc piegādes brīdī nemaksājat neko; DDU gadījumā maksājat piegādes brīdī. Vācija vairs nepieņem DDU sūtījumus, un ePost 26. oktobrī izslēdza DDU maršrutēšanu uz turieni. Citur maksājamā summa atkarīga no jūsu valsts. Skatiet [muitā aizturētas pakas](guide:customs).

## ePost Global paka neatjauninās, ir pazudusi vai atgriezta

**Vēl nekā.** Kad ePost Global izsekotājam nav atjauninājumu numuram, Peek rāda "Waiting for ePost Global" un turpina pārbaudīt. Pārbaudiet numuru: EPG un 10 līdz 15 cipari. Ja pēc divām dienām ePost Global joprojām nepazīst numuru un to neatrod arī neviens izsekošanas serviss, Peek par to informē un piebilst, ka sūtījums no ārvalstīm var parādīties tikai pēc vairākām dienām. Ja pēc dažām dienām nekas neparādās, jautājiet veikalam, vai paka tiešām tika nosūtīta.

**Nekā jauna pēc nodošanas.** Paka ir pie partnera, un tā paša izsekošana var būt priekšā ePost Global. Peek seko pakai tur, kad var (skatiet zemāk). Citādi atrodiet partnera nosaukumu un numuru nodošanas rindā.

**Nav atjauninājumu dienām ilgi.** Pēc četrām dienām bez jaunas rindas Peek atzīmē paku ar tās pēdējās rindas dienu ("No tracking update since Mon 12 Oct"), norāda, ka pakas bieži pieklust garos lidojumos, muitā vai nedēļas nogalē (pēc trim nedēļām bez jaunumiem tā vietā iesaka jautāt pārdevējam) un pievieno saiti "Get help from ePost Global" vai partnera paša saiti, tiklīdz Peek seko pakai pie partnera, kura palīdzības lapu pazīst. Sūtījums, kas joprojām ir statusā "Label created", nesaņem ne piezīmi, ne saiti: Peek raksta "The sender hasn’t handed it to ePost Global yet." Skatiet [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating).

**Piegādāta, bet nekas neatnāca.** Jautājiet partnerim, tad veikalam. Skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudusi vai atgriezta.** Lūdziet veikalam vai tirgus vietnei naudas atmaksu vai jaunu paku. Skatiet [pazudušas pakas](guide:lost-parcel) un [atgriezts nosūtītājam](guide:returned-to-sender).

## ePost Global klientu apkalpošana un kontakti

Vietnē epostglobalshipping.com ePost Global norāda bezmaksas numuru +1 866-784-8444 un vietējo numuru +1 310-784-8485 bez darba laika un bez atbalsta e-pasta. Tā tiešsaistes asistents ePost Assist atrodas epostassist.epgtrack.com, un atbalsta kontaktu lapā ir atbalsta veidlapa. Pakai, kas pārstājusi kustēties, Peek norāda saiti uz ePost Global atbalsta lapu kā "Get help from ePost Global".

Par pasūtījumu no veikala vispirms jautājiet veikalam: piegādi pasūtīja tas. Tiklīdz paka ir pie partnera, par pašu piegādi jautājiet partnerim.

## Izsekojiet ePost Global paku ar Peek

[Peek](/) uzreiz nosauc ePost Global no EPG un 10 līdz 15 cipariem ("Detected carrier") un vaicā ePost Global izsekotājam tikai pēc šī numura: pasta indekss vai konts nav vajadzīgs. Darbojas arī izsekošanas saite no ePost Global izsekotāja vai PPX Track: Peek paņem numuru no tās — pirmo, ja saitē ir vairāki. Ja jums ir tikai partnera numurs, ielīmējiet to tik un tā: Peek seko vairāk nekā 5500 pārvadātājiem.

Peek rāda statusu, katru rindu ar tās vietu, galamērķa valsti un partneri ar tā numuru, kad ePost Global tos sniedz. Tas izlaiž izsekotāja progresa joslu, pasta indeksus un gaisa pavadzīmju numurus. ePost Global izsekotājs nesniedz paredzamo piegādes datumu, svaru vai piegādes pierādījumu, tāpēc arī Peek tos nerāda. Saite pakas lapā, "Open the ePost Global website", atver numuru ePost Global izsekotājā.

Izsekotājs rāda laikus bez laika joslas. Peek lasa `Parcel Received and Processing` un `Parcel Shipped` pēc apstrādes centra štata pulksteņa, kad viss štats ievēro vienu laiku, GLS rindas pēc Centrāleiropas laika un Royal Mail pēc AK laika, bet citas rindas pēc to vietas vai posma pulksteņa, kurā paka atradās. Katrs laiks tiek rādīts jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar "Times are in your time zone:" un tās nosaukumu.

Kad ePost Global nosauc partneri, ko Peek pazīst, pakas kartītē tas ir norādīts (piemēram, "Delivery with PostNL" vai "Announced to PostNL, not received yet", kamēr šim partnerim ir tikai paziņojums par paku bez paša skenējuma) un aiz EPG numura norādīts partnera numurs, ja ePost Global tādu dod. Peek tad vaicā arī šim partnerim: pēc tā numura vai pēc EPG numura, ja ePost Global citu nedod. Bez nosaukta partnera Peek pasta numuram vaicā galamērķa valsts pastam, kā augstāk, bet citam numuram vienīgajam pārvadātājam, uz kuru norāda tā formāts. Peek vaicā tikai tiem pārvadātājiem, kuru izsekošanu pats lasa. Tiklīdz šis pārvadātājs parāda skenējumu, kas ir vismaz tikpat svaigs kā jaunākais no ePost Global, Peek seko pakai tur un saglabā ePost Global vēsturi. Citādi Peek paliek pie ePost Global izsekotāja un tā kopijām no partnera rindām. Tas pats attiecas uz paku, ko piegādā GLS Eiropas tīkls: ePost Global nesaka, kurš nacionālais GLS uzņēmums to piegādā.

Kamēr paka ir atvērta vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz pat ik pēc 10 minūtēm un līdz pat ik pēc 2 minūtēm no plkst. 6:00 pēc vietējā laika dienā, kad paka iziet piegādei, kamēr atbild paša ePost Global izsekotājs (tikai caur izsekošanas servisiem — reizi stundā, ik pēc 3 stundām pēc mierīgas dienas un līdz pat ik pēc 15 minūtēm tajā dienā); citādi reizi stundā. Piegādes dienā Peek pēc dažām stundām bez jaunumiem pārbauda retāk. Kad piegādi pārņem cits pārvadātājs, Peek seko tā pārvadātāja tempam. Pēc divām dienām bez jaunumiem (12 stundas, kamēr paka joprojām rāda "Label created" vai "Received by carrier") Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie "Label created". Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par "Every scan", "Important steps" vai "Delivery only". Peek nevar jūsu vietā sazināties ar ePost Global vai veikalu.

## Jautājumi par ePost Global izsekošanu

### Kas ir PPX Track (RRD) un kā izskatās EPG numurs?

PPX Track (un RR Donnelley / RRD International Logistics) ir citi nosaukumi, ko Peek katalogs piesaista ePost Global. Tā izsekošanas numuri ir `EPG`, kam seko 10 līdz 15 cipari, un Peek pieņem arī izsekošanas saites no epgtrack.com vai PPX Track.

### Ko ePost Global izsekošanā nozīmē "In transit to"?

`In transit to … tracking #: …` (vai `In transit via …`) parādās uzreiz pēc `Parcel Shipped` un apzīmē nodošanu no ePost Global ASV apstrādes centra partnerim, kas ved jūsu paku tālāk, kopā ar šī partnera paša izsekošanas numuru.

### Kāpēc mana ePost Global izsekošana ir iestrēgusi pie "Data Received"?

`Data Received` (un `Shipment in Transit to the ePost Global Processing Center` minūti vēlāk) nozīmē tikai to, ka veikals nodeva pasūtījuma datus. Fiziski ePost Global paka nonāk tikai pie `Parcel Received and Processing` — jautājiet veikalam, kad tas nosūtīja sūtījumu.

### Kas piegādā ePost Global pakas manā valstī?

Vietējais partneris, kas nosaukts ePost Global nodošanas rindā: vēsturēs, kuras satur Peek kods, partneru vidū ir OSM Worldwide, DAI Post (Jaunzēlande), ECMS Express, GLS Eiropas tīkls, Royal Mail (AK), PostNL caur Spring un La Poste (Francija), kā arī galamērķa nacionālie pasti starptautiskajiem pasta numuriem.

### Kā sazināties ar ePost Global?

Vispirms jautājiet veikalam: piegādi pasūtīja tas. ePost Global sniedz divus tālruņa numurus, +1 866-784-8444 un +1 310-784-8485, bet bez atbalsta e-pasta, un pakai, kas pārstājusi kustēties, Peek saite "Get help from ePost Global" atver ePost Global atbalsta kontaktu lapu.

:::sources
- [European Commission: EU customs reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €3 muitas nodoklis par pozīciju līdz €150 kopš 2026. gada 1. jūlija, €2 Savienības apstrādes maksa kopš 2026. gada 1. novembra
- [European Commission: Guidance on the €3 customs duty and Union handling fee (PDF)](https://taxation-customs.ec.europa.eu/document/download/053e5b4e-f0be-4f20-9a23-3e3b659a6676_en?filename=Customs%20Guidance%20on%20EUR%203%20customs%20duty.pdf) – €2 par pozīciju neatkarīgi no vērtības, kas ir pozīcija
- [Universal Parcel Scraper: ePost Global](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/epost-global) – nosaukumi, EPG formāts, izsekošanas saites, izsekotājs, formulējumi un posmi, partneru rindas, laika joslas, partneris un tā numurs, galamērķa valsts, kas tiek izlaists, palīdzības lapa
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – Purolator un USPS numuru formāti, nodošana partnerim vai pastam jūsu valstī
:::
