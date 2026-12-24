---
title: GOFO Canada sekošana: GFCA numuri, statusi un kavēšanās
description: Sekojiet GOFO pakai Kanādā: kā izskatās GFCA numurs, ko nozīmē GOFO skenēšanas Peek un ko darīt kavēšanās, neveiksmīgas piegādes vai pazušanas gadījumā.
slug: gofo-canada-sutijuma-sekosana
published: 2026-12-04
updated: 2026-12-24
---

GOFO Canada ir paku pārvadātāja GOFO Kanādas tīkls — uzņēmumam ir tīkli vairākās valstīs, un tas izmanto to pašu izsekošanas sistēmu kā GOFO Amerikas Savienotajās Valstīs. GOFO norāda, ka tā Kanādas tīkls darbojas Toronto un Vankūverā un pārklājums turpina paplašināties. Tā numuri sākas ar `GFCA`: izsekojiet vienu GOFO Kanādas izsekošanas lapā vietnē gofo.com vai ielīmējiet to lodziņā augstāk. Vēl nav numura? Skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number).

## GOFO Canada izsekošanas numurs: kā tas izskatās

Peek pieskaita numuru GOFO Canada, kad tam ir šāda forma, ar lielajiem vai mazajiem burtiem, ar atstarpēm vai bez tām:

| Forma (izdomāta) | Kas tas ir |
| --- | --- |
| `GFCA48291736405829` | GFCA un 14 cipari — GOFO Canada pavadzīmes numurs. Burtu O, kas ievadīts uzreiz aiz GFCA, Peek nolasa kā nulli |

GOFO katrai pakai piešķir arī izsekošanas numuru, kas vai nu atkārto `GFCA` pavadzīmi, vai ir veikala paša atsauces numurs. Peek seko tikai `GFCA` pavadzīmei, tāpēc ielīmējiet tieši šo numuru.

**Numuri, kas izskatās līdzīgi.** Citiem GOFO tīkliem ir savas formas. `GFUS` un 14 cipari, `GF` un 13, `CR` un 12 vai `MGP` un 13 pieder [GOFO Express](carrier:gofo) ASV; `GFFR` un `CIFR` numuri — [GOFO France](carrier:gofo-fr); `GFIT` un `CIIT` numuri — [GOFO Italy](carrier:gofo-it); `GFNL` un `GFES` numuri — GOFO Nīderlandes un Spānijas tīkliem. Neviens no tiem nav GOFO Canada numurs. Vairāk par formu atšķiršanu: [izsekošanas numuru formāti](guide:tracking-number-formats).

## GOFO Canada izsekošanas statusu skaidrojums

GOFO Canada izmanto GOFO US skenēšanas kodus, un Peek tos nolasa pēc tās pašas atbilstības. Kanādas paka parasti saņem šīs skenēšanas šādā secībā:

| GOFO skenēšana | Peek solis | Ko tas nozīmē jums |
| --- | --- | --- |
| `Shipping Label Created` | Label created | Veikals ir izveidojis etiķeti. Pakas vēl nav pie GOFO. |
| `Arrived at GOFO Regional Hub` | In transit | Tā ir ieradusies vienā no GOFO reģionālajiem centriem. |
| `Loaded on Vehicle` | In transit | Iekrauta braucienam starp GOFO objektiem, ceļā uz piegādes staciju. |
| `Arrived at GOFO Delivery Station` | In transit | GOFO stacijā, kas to piegādā. GOFO norāda, ka piegāde parasti seko 1–2 kalendāro dienu laikā. |
| `Out for Delivery` | Out for delivery | Pie šofera. |
| `Delivered` | Delivered | Piegādāta. |

Tā kā kodi ir kopīgi, rinda, kas redzama GOFO ASV pakām, tiek rādīta tāpat, ja parādās Kanādas pakai. `Delivery Exception, Business Closed` ir neveiksmīgs mēģinājums, kas rādīts kā „Delivery attempted“; iemesls aiz komata mainās. `Label Cancelled` nozīmē, ka etiķete pēc izveides tika anulēta un ar šo numuru neviena paka nenāk; Peek to rāda kā „Needs attention“.

GOFO dažām skenēšanas rindām pievieno atbalsta tālruni un e-pastu; Peek šo rindu izlaiž, tāpat kā pati GOFO izsekošanas lapa. Piegādes skenēšana tiek rādīta tā, kā to raksta GOFO: `Delivered` kopā ar visu, ko GOFO pievieno aiz komata.

## GOFO Canada paka kavējas, palaista garām vai pazudusi

**Nekustas.** Ja redzams tikai `Shipping Label Created`, pakas vēl nav pie GOFO: veikalam tā vēl jānodod, un no nākamās dienas Peek raksta „The sender hasn’t handed it to GOFO Canada yet.“ Peek turpina vaicāt GOFO, un, ja paiet četras dienas bez jaunas skenēšanas, kad paka jau ir pie GOFO, pirms nodošanas piegādei, pakas lapa Peek to norāda. Vairāk par [izsekošanu, kas neatjauninās](guide:tracking-not-updating).

**Neveiksmīga piegāde.** Neveiksmīgs mēģinājums tiek rādīts kā „Delivery attempted“ ar GOFO iemeslu skenēšanas rindā. GOFO norāda, ka paka, kas bija nodota piegādei, parasti saņem jaunu mēģinājumu 24 stundu laikā; adreses problēmas gadījumā, piemēram, ja trūkst dzīvokļa numura, tā var atgriezties vietējā noliktavā, kamēr tiek pārbaudīta adrese. Kas notiek tālāk, ir atkarīgs no GOFO un veikala: skatiet [nokavētas piegādes](guide:missed-delivery), ko pārbaudīt. Ja īsziņa lūdz samaksāt par atkārtotu GOFO pakas piegādi, pirms uz kāda linka spiežat, izlasiet [krāpnieciskās piegādes īsziņas](guide:delivery-scam-texts).

**Piegādāta, bet nav saņemta.** Peek rāda, kad GOFO noskenēja paku kā piegādātu, kopā ar detaļām, ko GOFO pievieno piegādes rindai, bet ne GOFO piegādes fotoattēlu. Pati GOFO izsekošanas lapa vietnē gofo.com/ca/track rāda piegādes apstiprinājumu, vairumā gadījumu fotoattēlu ar vietu, kur paka tika atstāta; tā prasa pasūtījumā izmantoto saņēmēja vārdu. Vispirms paskatieties ap savu mājokli: pie pastkastītes vai koplietošanas pastkastīšu zonas, un pārbaudiet pie kaimiņa, mājiniekiem vai ēkas konsjerža vai apsardzes. Ja tā joprojām nav atrodama, ziņojiet GOFO (skatiet kontaktus zemāk), ja iespējams, ar fotoattēlu no jūsu mājas vai ēkas ārpuses, un sazinieties ar veikalu, norādot pasūtījuma numuru un `GFCA` numuru. Skatiet [piegādāta, bet nav saņemta](guide:delivered-not-received).

**Kavējas vai pazudusi.** Jautājiet veikalam, kas to nosūtīja: tam ir jūsu pasūtījums un sūtīšanas dati, un GOFO norāda, ka sūtītājs var jūsu vietā iesniegt pieprasījumu GOFO. Ko jautāt, skatiet sadaļā [pazudušas pakas](guide:lost-parcel). Ja paka dodas atpakaļ uz veikalu, skatiet [atgriezta sūtītājam](guide:returned-to-sender): GOFO norāda, ka atgrieztu paku nevar pārtvert, tāpēc lūdziet veikalam aizvietojumu vai jaunu sūtījumu.

Pasūtījāt no Temu vai Shein? Skatiet [Temu pasūtījumi](guide:temu-orders) un [Shein pasūtījumi](guide:shein-orders). Par importa nodevām skatiet [muita](guide:customs).

## GOFO Canada klientu atbalsts

Kavēta, pazuduša vai bojāta pasūtījuma gadījumā sāciet ar veikalu, kas to nosūtīja, un turiet pie rokas `GFCA` numuru un pasūtījuma numuru. Pašas GOFO Kanādas lapas atrodas vietnē gofo.com.

Piegādes problēmas vai izsekošanas jautājuma gadījumā GOFO norāda šos kanālus savā [Kanādas klientu atbalsta lapā](https://www.gofo.com/ca/customer-service):

- **E-pasts:** tracking@mail.gofo.com sūtījumu izsekošanai un complaints@mail.gofo.com sūdzībām; atbildēs uz biežāk uzdotajiem jautājumiem GOFO norāda arī cs@mail.gofo.com
- **Tālrunis (tālruņa līnija saņēmējiem):** +1 (949) 688-6032, no pirmdienas līdz piektdienai 9:00–21:00, sestdienās un svētdienās 11:00–19:00 (GOFO laika joslu nenorāda).
- **WhatsApp:** +1 (787) 469-5811, no pirmdienas līdz piektdienai 9:00–21:00, sestdienās un svētdienās 11:00–20:00 pēc Austrumu laika (Eastern Time).
- **Tiešsaistē:** pieprasījuma veidlapa, kurā prasa pavadzīmes numuru, un čats — abi tajā pašā lapā.

## Sekojiet GOFO Canada pakai ar Peek

[Peek](/) atpazīst GOFO Canada numuru pēc tā formas: `GFCA` un 14 cipari, ar lielajiem vai mazajiem burtiem, ar atstarpēm vai bez tām. Darbojas arī GOFO Canada izsekošanas saite no gofo.com, kurā ir `searchID=` un numurs. Peek seko tikai `GFCA` pavadzīmei, nevis veikala atsauces numuram.

Peek nolasa pašas GOFO Canada izsekošanu: statusu, katru skenēšanu ar tās laiku un pilsētu un provinci, ko GOFO norāda tai, šīs vietas kartē, piegādes laiku un galamērķa valsti. Skenēšanas parādās tā, kā tās raksta GOFO, bez atbalsta rindas. Peek rāda GOFO paredzamo piegādes datumu, līdz paka ir nodota piegādei, piegādāta, atgriezta vai saņemšanas punktā, un izlaiž piegādes fotoattēlus, koordinātas un svaru.

Kamēr paka jums ir atvērta Peek vai tās piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz ik pēc 30 minūtēm, arī tad, kad paka ir nodota piegādei (tikai caur izsekošanas servisiem — reizi stundā un pēc klusas dienas ik pēc 3 stundām, līdz paka tiek nodota piegādei). Citādi tas pārbauda reizi stundā. Pēc neveiksmīgas pārbaudes tas gaida stundu, un manuāla atsvaidzināšana gaida tikpat ilgi. Pēc 12 stundām ar tikai „Label created“ vai „Received by carrier“, vai pēc divām dienām bez jaunumiem, tas pārbauda reizi stundā, bet pēc septiņām dienām pie „Label created“ — ik pēc 6 stundām. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei.

Kad jaunākā skenēšana ir četras dienas veca un paka joprojām ir posmā „Label created“, „Received by carrier“ vai „In transit“, Peek atzīmē to ar šīs skenēšanas dienu, piemēram, „No tracking update since Mon 12 Oct“. Pakas lapā tad rakstīts „Parcels often go quiet on long flights, at customs or over a weekend.“ ar saiti „Get help from GOFO Canada“ uz GOFO Kanādas klientu atbalsta lapu. Pēc trim nedēļām bez jaunas skenēšanas tajā rakstīts „Nothing new for over three weeks. If it still hasn’t arrived, ask the seller.“ Paka, kas rāda tikai `Shipping Label Created`, nesaņem nevienu no šīm piezīmēm: Peek raksta „The sender hasn’t handed it to GOFO Canada yet.“

Peek var paziņot par „Every scan“, „Important steps“ vai „Delivery only“. Tas nevar pieteikt atkārtotu piegādi vai jūsu vietā sazināties ar GOFO vai veikalu.

## Jautājumi par GOFO Canada izsekošanu

### Vai GOFO Canada ir uzticams uzņēmums?

Corporations Canada norāda GOFO EXPRESS CANADA INC. kā aktīvu federālu korporāciju ar numuru 1807362-7 un juridisko adresi Misisogā, Ontārio. Tā pārgāja Canada Business Corporations Act pārziņā 2026. gada jūlijā, turpinot darbību no Ontārio. GOFO ir tīkli arī ASV, Francijā, Itālijā, Nīderlandē un Spānijā, kurus Peek izseko atsevišķi.

### Ko nozīmē „Loaded on Vehicle“?

GOFO ir iekraujis paku ceļam starp diviem saviem objektiem, pirms tā sasniedz piegādes staciju, kas to nogādā pie jums. Nākamā skenēšana parasti ir `Arrived at GOFO Delivery Station`, pēc tam `Out for Delivery`.

### Kāpēc mans GOFO izsekošanas numurs nedarbojas?

Vispirms pārbaudiet tā formu: GOFO Canada numurs ir `GFCA` un 14 cipari. `GFUS`, `GFFR` vai `GFIT` numurs pieder GOFO ASV, Francijas vai Itālijas tīklam, kuru Peek izseko zem tā nosaukuma. Ja `GFCA` numurs joprojām neko neatrod, salīdziniet to ar veikala nosūtīšanas e-pastu un tad jautājiet veikalam.

:::sources
- [Corporations Canada: GOFO EXPRESS CANADA INC.](https://ised-isde.canada.ca/cc/lgcy/fdrlCrpDtls.html?corpId=18073627) – aktīva federāla korporācija 1807362-7, turpināta no Ontārio saskaņā ar CBCA 2026-07-08, juridiskā adrese Misisogā
- [Universal Parcel Scraper: GOFO Canada](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/gofo-ca) – numura forma, saites, skenēšanu formulējumi un soļi, kopīgi ar GOFO US, atbalsta rinda, ko Peek saglabā un izlaiž, GOFO US MGP numuri, GOFO Canada palīdzības saite
- [GOFO Canada: Customer Service](https://www.gofo.com/ca/customer-service) – e-pasts, saņēmēju līnija un darba laiks, WhatsApp, pieprasījuma veidlapa un čats; piegādes apstiprinājums, kur meklēt, jauns mēģinājums 24 stundu laikā, 1–2 dienas no piegādes stacijas, kavēšanās un zaudējumi caur sūtītāju, atgriešanas nevar pārtvert
- [GOFO Canada](https://www.gofo.com/ca) – darbojas Toronto un Vankūverā, pārklājums turpina paplašināties
:::
