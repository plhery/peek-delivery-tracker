---
title: HYWL izsekošana: Huiyi Logistics TRK numuri un skenējumi
description: Izsekojiet HYWL (Huiyi Logistics, 汇一物流) sūtījumu no Ķīnas: kā izskatās TRK numuri, ko nozīmē angļu un ķīniešu valodas skenējumi un pie kā vērsties.
slug: hywl-sutijuma-sekosana
published: 2026-12-03
updated: 2026-12-03
---

Huiyi Logistics (HYWL, 汇一物流) ir 深圳市汇一物流有限公司 – loģistikas uzņēmums Šeņdžeņā, Ķīnā, kas sūta pakas uz ārzemēm tiešsaistes pārdevējiem. Ja veikals nosūtīja Jūsu pasūtījumu ar HYWL, Jūsu numurs ir TRK un vēl divpadsmit rakstzīmes vai četri burti, divi cipari, D, četri cipari un četri burti: ielīmējiet to lodziņā augstāk. Paša HYWL izsekošanas rīks atrodas tā vietnē ķīniešu valodā, un tā soļi parādās angļu, ķīniešu vai abās valodās. HYWL nenosauc uzņēmumu, kas piegādā sūtījumu Jūsu valstī.

## HYWL izsekošanas numurs: kā tas izskatās

HYWL numuriem ir divi formāti, abi 15 rakstzīmes gari. Ar izdomātām rakstzīmēm:

| Numurs | Kas tas ir |
| --- | --- |
| `TRK000000000000` | TRK un divpadsmit rakstzīmes, katra ir cipars vai burts no A līdz F: formāts, ko HYWL vietne rāda kā piemēru. |
| `AAAA00D0000AAAA` | Četri burti, divi cipari, D, četri cipari un četri burti: otrs HYWL formāts. |
| `TRK00000000000` | Tikai vienpadsmit rakstzīmes aiz TRK: tas nav HYWL formāts. Pārbaudiet, vai netrūkst kādas rakstzīmes. |

Neviens cits pārvadātājs Peek katalogā neizmanto nevienu no šiem formātiem, taču abi ir tikai vājas sakritības, tāpēc Peek pārbauda HYWL izsekošanas rīkā, pirms atzīst numuru par HYWL numuru (vairāk zemāk). Atstarpes, domuzīmes un mazie burti lietotnē Peek nav svarīgi. Paša HYWL izsekošanas rīks nolasa numuru tieši tā, kā tas ievadīts, tāpēc tur rakstiet to ar lielajiem burtiem.

**Kur to atrast.** Pārdevējs reģistrē sūtījumu pie HYWL un nodod numuru tālāk – izsūtīšanas e-pastā vai Jūsu pasūtījuma lapā. Ja nevarat to atrast, skatiet [kā atrast sūtījuma izsekošanas numuru](guide:find-tracking-number).

**Izsekošanas saite.** Saite uz HYWL izsekošanas rīku, kas beidzas ar `?number=` vai `?trackingNumber=` un numuru, atver tieši to vienu sūtījumu. Ielīmējiet visu saiti lietotnē Peek: tā nolasa numuru un uzreiz pievieno sūtījumu zem Huiyi Logistics.

## HYWL izsekošanas statusu skaidrojums

HYWL ieraksts katram solim piešķir statusu un formulējumu. Tā izsekošanas rīks augšpusē rāda sūtījuma statusu, bet zemāk – katra soļa laiku, formulējumu un vietu, sākot ar vecāko. Statusi:

| HYWL statuss | Ko tas nozīmē Jums | Peek rāda |
| --- | --- | --- |
| `Picked Up` | Sūtījums ir pie HYWL. | „Received by carrier“ |
| `In Transit` | Viss no izbraukšanas no HYWL pieņemšanas punkta Ķīnā līdz ceļam Jūsu valsts iekšienē. | „In transit“ |
| `Customs` | Muitas solis. Tie, kas ir Peek kodā, nozīmē, ka Ķīnas eksporta muita ir pabeigta. | „In transit“ tiem, „At customs“ jebkuram citam |
| `Out for Delivery` | Nodots piegādei. | „Out for delivery“ |
| `Delivered` | Piegādāts. | „Delivered“ |

Formulējumi pasaka vairāk. Secībā, kādā sūtījums tos saņem:

| HYWL raksta | Ko tas nozīmē Jums | Peek rāda |
| --- | --- | --- |
| `Shipment accepted, received by SZHYWL`, `SZHYWL已收取邮件` | HYWL (SZHYWL) ir pieņēmis sūtījumu. Tas ir pirmais solis ar pilsētu un nodaļas kodu. | „Received by carrier“ |
| `Departed Pickup Point`, `离开收寄点` | Sūtījums ir atstājis punktu, kurā HYWL to pieņēma. | „In transit“ |
| `Arrival at Origin Processing Center`, `Departure from Origin Processing Center` | Šķirošanas centrā Ķīnā, pēc tam izbraukšana no tā. | „In transit“ |
| `邮件到达处理中心`, `邮件离开处理中心` | Ieradies šķirošanas centrā, pēc tam no tā izbraucis. | „In transit“ |
| `Received by Carrier`, `承运商接收` | Pārvadātājs HYWL maršrutā ir pārņēmis sūtījumu no HYWL. Tas nav jauns sūtījums. | „In transit“ |
| `Departure from`, `启运` | Izbraucis no iekavās norādītās vietas. | „In transit“ |
| `In Transit`, `快件在该国内转运中, 干线中转` | Ceļā. Ķīniešu teksts norāda, ka sūtījums pārvietojas Ķīnas iekšienē, maģistrālajā pārvadājumā. | „In transit“ |
| `Customs Clearance Completed`, `出口清关完成` | Ķīnas eksporta muita ir pabeigta. Tā vēl nav Jūsu valsts muita. | „In transit“ |
| `Departure from International Hub`, `Arrival at Transit Hub` | Izbraucis no starptautiskā mezgla, pēc tam sasniedzis tranzīta mezglu ceļā. | „In transit“ |
| `Arrival at` | Ieradies galamērķa valstī, kas norādīta ar tās kodu iekavās. | „In transit“ |
| `邮件在该国内转运中` | Pārvietojas galamērķa valsts iekšienē. | „In transit“ |
| `Arrival at Processing Center`, `Departure from Processing Center` | Šķirošanas centrā Jūsu valstī, pēc tam izbraukšana no tā, iekavās norādot Jūsu pilsētu. | „In transit“ |
| `Dispatching`, `出门投递` | Nodots piegādei. | „Out for delivery“ |
| `Delivered`, `已妥投` | Piegādāts. | „Delivered“ |

**Vietas.** HYWL soļos Jūsu valstī ir norādīta Jūsu pilsēta un pasta indekss, bet pirmajā solī – pilsēta un nodaļas kods. Kā katra soļa vietu Peek norāda tikai pilsētu, taču soļa formulējumā saglabājas pasta indekss un jebkurš vārds aiz „signed by“ vai 签收人, kā tos raksta HYWL. Kopīgotā saitē piegāde redzama kā „Delivered“, bet pārējie soļi, kuros minēta Jūsu pilsēta un pasta indekss, netiek rādīti.

**Soļi divās valodās.** Kad HYWL ieraksta soli angļu un pēc tam ķīniešu valodā ar to pašu vietu (piemēram, `Dispatching`, tad `出门投递`), Peek saglabā tikai angļu valodas daļu ar vietu kvadrātiekavās.

**Laiki.** HYWL izsekošanas rīks rāda katru laiku bez laika joslas. Soļi, kuru vieta norādīta ķīniešu valodā vai Šeņdžeņā, Guandžou, Dungguāņā, Huidžou vai Honkongā, ir pēc Pekinas laika: ziemā 20:00 tur atbilst 12:00 Londonā un 7:00 Ņujorkā.

**Soļi ar nākotnes datumu.** HYWL izsekošanas lapā teikts, ka tā darbinieki izveido pasūtījumus un uztur to izsekošanu iekšējā sistēmā. Ierakstā var būt soļi, kas datēti vēlāk nekā brīdis, kad skatāties, un HYWL izsekošanas rīks tos tik un tā rāda zem statusa, kurš arī var būt priekšā laikam. Peek aiztur katru šādu soli no HYWL izsekošanas rīka, līdz tā laiks ir pagājis: soļiem Ķīnā – pēc Pekinas laika, jebkuram citam – lasot tā laiku kā UTC. Peek vadās pēc soļiem, kurus patur, nevis pēc HYWL statusa. Solis ar nākotnes datumu vēl nav noticis, pat `Delivered`.

## Kas piegādā HYWL sūtījumus

HYWL vietnē teikts, ka uzņēmums piedāvā maršrutus ar piegādi uz ārzemēm, taču tas nenosauc nevienu uzņēmumu, kas tos piegādā, un HYWL izsekošanas rīks nesniedz ne uzņēmumu, ne tā numuru sūtījumam. Arī Peek kods nevienu nenosauc nevienā valstī. Tāpēc Peek nezina, kas piegādā HYWL sūtījumus ASV, Apvienotajā Karalistē, Īrijā, Kanādā vai Austrālijā, un nevar nodot sūtījumu tālāk šiem pārvadātājiem.

Paša HYWL soļi sniedzas līdz pat piegādei: `Dispatching`, tad `Delivered`. Peek neatrada ne HYWL piegādes termiņus, ne noteikumus par piegādes mēģinājumiem, paziņojuma lapiņām, saņemšanas punktiem vai glabāšanas ilgumu: tos nosaka piegādātājuzņēmums. Ja ar piegādi rodas problēma, jautājiet pārdevējam, kurš uzņēmums piegādā Jūsu pasūtījumu un kāds ir tā izsekošanas numurs, pēc tam skatiet [neizdevusies piegāde](guide:missed-delivery).

## HYWL sūtījums nenāk vai izsekošana apstājusies

**„暂时无法获取轨迹，请确认单号是否正确或稍后再试。“** HYWL izsekošanas rīks parāda šo tekstu, kad nevar atrast numuru vai nevar atbildēt: „pašlaik nevar iegūt izsekošanas datus, pārbaudiet, vai numurs ir pareizs, vai mēģiniet vēlāk“. Pārbaudiet numuru rakstzīmi pa rakstzīmei ar lielajiem burtiem. Ja pēc dažām dienām nekas neparādās, jautājiet pārdevējam, vai sūtījums patiešām ir izsūtīts.

**„已查到单号，暂无更多轨迹节点。“** „Numurs atrasts, pagaidām nav vairāk izsekošanas soļu“: pasūtījums pastāv, bet HYWL tam vēl nav pievienojis nevienu soli. Jautājiet pārdevējam, kad sūtījums tika nodots.

**HYWL izsekošanas rīks rāda vairāk nekā Peek.** Peek aiztur HYWL izsekošanas rīka soļus, kas datēti pēc pārbaudes brīža, tāpēc HYWL lapā var redzēt soļus, kurus Peek nerāda. Pārbaudiet to laikus: solis ar nākotnes datumu vēl nav noticis. Vadieties pēc veikala norādītā paredzamā piegādes termiņa un jautājiet pārdevējam, kad tas būs pagājis. Vairāk skatiet ceļvežos [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījuma izsekošana no Ķīnas](guide:tracking-from-china).

**Nekas pēc `Arrival at`.** Sūtījums ir sasniedzis Jūsu valsti. Īrijā un pārējā ES par tiešsaistes pasūtījumu no valsts ārpus ES maksā 3 € muitas nodokli par katru preču veidu, ja tā vērtība nepārsniedz 150 € (kopš 2026. gada 1. jūlija), un kopš 2026. gada 1. novembra arī 2 € ES apstrādes maksu par katru preču veidu neatkarīgi no vērtības. HYWL nenorāda, kurš tos maksā. Ja Jums lūdz samaksāt importa maksājumus, skatiet [muitā aizturēti sūtījumi](guide:customs). Ja sūtījums vairākas dienas nekustas, jautājiet pārdevējam, kurš uzņēmums to piegādā un ar kādu numuru.

**`Delivered`, bet nekas nav atnācis.** Vispirms pārbaudiet soļa laiku: ja tas vēl ir priekšā, solis vēl nav noticis. Ja tas jau pagājis, pasakiet pārdevējam un jautājiet, kurš uzņēmums veica piegādi. Skatiet [atzīmēts kā piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis vai atgriezts.** Sūtījumu pie HYWL pasūtīja pārdevējs, tāpēc naudas atmaksu vai jaunu sūtījumu jālūdz pārdevējam vai tirdzniecības platformai. Skatiet [pazuduši sūtījumi](guide:lost-parcel) un [atgriezts sūtītājam](guide:returned-to-sender).

## HYWL kontakttālrunis un klientu apkalpošana

Pēc stāvokļa 2026. gada 30. oktobrī HYWL vietne ir ķīniešu valodā un paredzēta pārdevējiem, kuri pasūta sūtījumus. Tajā norādīta adrese Jaņtiaņas rajonā Šeņdžeņā, bet tālruņa numura un e-pasta vietā rakstīts 待补充 („tiks pievienots“).

Pārdevējs pasūtīja sūtījumu pie HYWL, tāpēc par savu pasūtījumu jautājiet pārdevējam – vai tirdzniecības platformai, ja pārdevējs neatbild.

## Izsekojiet HYWL sūtījumu ar Peek

[Peek](/) nevar būt drošs par HYWL numuru tikai pēc tā formas vien. Ielīmējiet to tik un tā: Peek atbalsta vairāk nekā 5 500 pārvadātāju. Kamēr pievienojat numuru, Peek pārbauda HYWL izsekošanas rīkā („Checking tracking services…“) un parāda „Huiyi Logistics has this parcel.“, kad rīks numuru atpazīst. Pretējā gadījumā nospiediet „Change“ un izvēlieties Huiyi Logistics sadaļā „Fits this number“ (ierakstot HYWL vai 汇一物流, to atradīsiet arī tā), vai jau pievienotam sūtījumam izmantojiet „Change carrier“.

Ja pievienojat TRK numuru bez pārvadātāja izvēles un HYWL to vēl nerāda, Peek parāda „Probably Huiyi Logistics“ un „Waiting for Huiyi Logistics’s first scan“ un turpina pārbaudīt. Pēc nedēļas tas lūdz pārbaudīt numuru vai izvēlēties citu pārvadātāju.

Peek rāda statusu, katru soli ar tā vietu un galamērķa valsti, kad HYWL ieraksts to sniedz. Soļus Ķīnā tas lasa pēc Pekinas laika, pārējo laiku nosaka pēc to vietas vai posma, kurā sūtījums atradās, un visus laikus rāda Jūsu ierīces laika joslā, sākot ar jaunāko; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu. Tas izlaiž izsūtīšanas valsti. Kamēr sūtījums ir ceļā, maršruts Jūsu kartē var beigties Jūsu pilsētā; kopīgotajās saitēs tas netiek rādīts. HYWL nesniedz paredzamo piegādes datumu, svaru, piegādātājuzņēmumu vai tā numuru, sūtītāja vai saņēmēja vārdu, nedz piegādes apliecinājumu, tāpēc Peek neko no tā nerāda.

Kad HYWL izsekošanas rīks nav sasniedzams, Peek tā vietā jautā izsekošanas servisiem un rāda to rīcībā esošo vēsturi to pašu vārdiem. To kopijās var būt soļi ar nākotnes datumu, bet solis, kas datēts vairāk nekā stundu pēc Peek pārbaudes, nekad nekļūst par sūtījuma statusu. Tāpēc pārbaudiet katra soļa laiku.

Peek paliek pie HYWL izsekošanas rīka: ja pārdevējs iedod Jums piegādātājuzņēmuma numuru, pievienojiet to kā atsevišķu sūtījumu. Kamēr sūtījums Jums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz reizei ik pēc 10 minūtēm. Ar `Dispatching` vai `出门投递` sūtījums rāda „Out for delivery“, un tādos pašos apstākļos Peek pārbauda līdz reizei ik pēc 2 minūtēm, taču tikai kamēr atbild paša HYWL izsekošanas rīks, tajā soļa dienā un no 6:00 pēc vietējā laika; kamēr atbild izsekošanas servisi – reizi stundā, pēc klusas dienas ik pēc 3 stundām un līdz reizei ik pēc 15 minūtēm tajā dienā, tikai kamēr sūtījums ir atvērts vai paziņojumi ir ieslēgti. Citādi un pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums joprojām rāda „Label created“ vai „Received by carrier“) Peek pārbauda reizi stundā, un ik pēc 6 stundām pēc septiņām dienām bez jaunumiem pie „Label created“. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var Jums paziņot par katru skenējumu, tikai par svarīgākajiem soļiem vai tikai par piegādi: „Important steps“ aptver `Dispatching` un `Delivered`, bet ne HYWL eksporta muitu vai šķirošanu. Peek nevar Jūsu vietā sazināties ar HYWL vai pārdevēju.

## Jautājumi par HYWL izsekošanu

### Kas ir HYWL (汇一物流)?

深圳市汇一物流有限公司 (Huiyi Logistics) – loģistikas uzņēmums Šeņdžeņā, Ķīnā. Tas norāda, ka dibināts 2013. gadā un sūta pakas uz ārzemēm pārrobežu tiešsaistes pārdevējiem un tirdzniecības uzņēmumiem. Tā numuri sākas ar TRK vai satur burtu D starp cipariem.

### Kur es varu izsekot HYWL sūtījumu?

Lodziņā augstāk vai HYWL izsekošanas rīkā vietnē szhywl.it.com ķīniešu valodā: ierakstiet numuru ar lielajiem burtiem un nospiediet 官网查询. Otra poga, 17TRACK 查询, atver to pašu numuru izsekošanas servisā 17TRACK.

### Ko HYWL izsekošanā nozīmē 出门投递 un 已妥投?

出门投递 ir nodots piegādei – HYWL angļu valodas formulējumā `Dispatching`. 已妥投 ir piegādāts: `Delivered`. Pārbaudiet soļa laiku: HYWL izsekošanas rīks rāda arī soļus ar nākotnes datumu, un tie vēl nav notikuši.

### Kas piegādā HYWL sūtījumus manā valstī?

HYWL to nenorāda, un tā izsekošanas rīks nesniedz ne piegādātājuzņēmumu, ne tā numuru; arī Peek kods nevienu nenosauc. Jautājiet pārdevējam, kurš uzņēmums piegādā Jūsu pasūtījumu.

### Pie kā vērsties par pazudušu HYWL sūtījumu?

Pie pārdevēja, no kura pasūtījāt: tas pasūtīja sūtījumu pie HYWL. HYWL vietnē nav norādīts ne tālruņa numurs, ne e-pasts – tikai 待补充 („tiks pievienots“).

:::sources
- [Huiyi Logistics: 深圳市汇一物流有限公司 (sākumlapa)](https://www.szhywl.it.com/) – uzņēmuma nosaukums, Šeņdžeņa, 2013, klienti un pakalpojumi, piegāde uz ārzemēm, abas izsekošanas rīka pogas, adrese Jaņtiaņā, tālrunis un e-pasts „tiks pievienots“
- [Huiyi Logistics: 物流轨迹查询 (izsekošana)](https://www.szhywl.it.com/track.html) – publiskais izsekošanas rīks, pasūtījumi un izsekošana uzturēta iekšējā sistēmā, tā paziņojumi, laiki drukāti kā saglabāti, saite, kas atver vienu sūtījumu
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – 3 € muitas nodoklis par katru preču veidu līdz 150 € kopš 2026. gada 1. jūlija, 2 € apstrādes maksa kopš 2026. gada 1. novembra
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – nosaukumi, numuru formāti un to vājā sakritība, saites, kodi, formulējumi un to posmi, divvalodu soļu angļu daļa, vietas un pasta indeksi, Pekinas laiks, aizturētie nākotnes soļi, nav piegādātājuzņēmuma, ko Peek rāda un ko izlaiž
:::
