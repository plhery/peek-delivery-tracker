---
title: Ozon sūtījuma sekošana: numuri, statusi un saņemšana
description: Sekojiet Ozon (Ozon Rocket) pasūtījumam: pasūtījuma numuri ar defisēm, krievu piegādes un muitas statusu tulkojums, izsniegšanas punkti un tracking.ozon.ru.
slug: ozon-logistics-sutijuma-sekosana
published: 2026-11-29
updated: 2026-11-29
---

Sekojiet Ozon (Ozon Rocket / Ozon Доставка) pasūtījumam Krievijā, Baltkrievijā vai Kazahstānā, ielīmējot pasūtījuma numuru **ar tā defisēm** (trīs ciparu grupas, piemēram, 8-4-1 vai 10-4-1, vai `PL-` kods) lodziņā augstāk vai vietnē tracking.ozon.ru. Peek lasa Ozon izsekošanu tieši bez konta, rāda angļu statusa birkas līdzās Ozon krievu soļiem, un tabulās zemāk ir skaidroti Ozon piegādes, izsniegšanas punkta (`Заказ в пункте выдачи`) un muitas soļi.

## Ozon izsekošanas numurs: kā tas izskatās

Peek pazīst divas Ozon numuru formas, un abas raksta ar defisēm. Defises ir svarīgas: bez tām cipari izskatās kā citu pārvadātāju numuri. Ar izdomātiem cipariem:

| Numurs (izdomāts) | Kas tas ir |
| --- | --- |
| `48291057-0362-1` | 8 cipari, 4 cipari un 1 cipars, savienoti ar defisēm. Peek pēc šīs formas uzreiz atpazīst Ozon. |
| `4829105736-2841-2` | Tas pats ar 10 cipariem sākumā. Peek arī atpazīst Ozon. |
| `4829105703621` | Pirmais numurs bez defisēm vai ar atstarpēm defisu vietā. DPD France, Ukrposhta un citiem pārvadātājiem ir 13 ciparu numuri, tāpēc cipari vieni paši Peek nepasaka, ka tas ir Ozon. Pievienojot no Krievijas, Baltkrievijas vai Kazahstānas, Peek vispirms jautā Ozon, vai tas pazīst numuru; no citurienes tas jautā Ozon pēdējam, kad citi pārvadātāji un izsekošanas servisi to nav atraduši. Ierakstiet defises atpakaļ vai izvēlieties Ozon pats (zemāk). Tas pats attiecas uz 15 cipariem, kuru garumu izmanto FedEx un citi. |
| `PL-482910-57362` | PL, 6 cipari, tad vēl burti vai cipari, ar defisēm. Peek atpazīst Ozon. |
| `PL-482910-5736` | PL ar tieši 10 cipariem ir arī Amazon numuru forma. Peek to uztver kā [Amazon](carrier:amazon-logistics) numuru un neļauj tam izvēlēties Ozon, tāpēc to nevar sekot pie Ozon. |

Mazajiem burtiem nav nozīmes: `pl-` darbojas tāpat kā `PL-`. Nevarat atrast savu numuru? Skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number) (angļu valodā) un [izsekošanas numuru formāti](guide:tracking-number-formats) (angļu valodā).

## Ozon izsekošanas statusu skaidrojums

Peek kodā ir uzskaitīti soļi, ko Ozon izsekošana rāda krievu valodā. Peek lasa šo izsekošanu un rāda šos soļus tajos pašos krievu vārdos, izņemot `Заказ в работе`, `Заказ на пути к границе страны назначения` un `Заказ прибывает на приграничный пункт`, kurus tas izlaiž (skatiet „Sekojiet Ozon pasūtījumam ar Peek“).

**Jūsu valstī.** Aptuveni secībā, kādā pasūtījums tos saņem:

| Ozon raksta | Ko tas nozīmē jums |
| --- | --- |
| `Передается в доставку` | Pārdevējs ir iepakojis jūsu pasūtījumu un nodod to piegādei. Ozon tas, iespējams, vēl nav saņemts. |
| `Заказ принят перевозчиком.` | Pārvadātājs ir pieņēmis pasūtījumu: tas ir ceļā. |
| `Заказ отправили на сортировочный терминал`, `Заказ отправлен на сортировочный терминал.` | Nosūtīts uz šķirošanas centru. |
| `Заказ покинул сортировочный терминал.` | Ir pametis šķirošanas centru. |
| `Заказ ожидает отправки в город получателя.` | Gaida nosūtīšanu uz jūsu pilsētu. |
| `Заказ везут в город получателя` | Ir ceļā uz jūsu pilsētu. |
| `Заказ везут` | Ir ceļā. |
| `Заказ передали в курьерскую доставку` | Nodots kurjera piegādei. Kurjers tad jums piezvana, lai vienotos par laiku. |
| `Заказ в пункте выдачи` | Ir jūsu izsniegšanas punktā. Dodieties to saņemt. |
| `Заказ получен в пункте выдачи.` | Jūs to saņēmāt izsniegšanas punktā vai pasta nodaļā: piegādāts. |
| `Заказ успешно доставлен получателю.` | Piegādāts. Ozon izsekošana to rāda tad, kad pasūtījums negāja uz izsniegšanas punktu vai pasta nodaļu, piemēram, kad to atved kurjers. |
| `Заказ отменён` | Pasūtījums tika atcelts. |
| `Заказ в работе` | Pasūtījums ir apstrādē. Ozon izsekošana to rāda kā vietturi, nevis kā ceļojuma soli. |

**No citas valsts.** Pasūtījums no ārzemēm saņem arī muitas soļus, aptuveni šādā secībā:

| Ozon raksta | Ko tas nozīmē jums |
| --- | --- |
| `Заказ везут на таможню в стране отправления` | Ir ceļā uz muitu nosūtīšanas valstī. |
| `Заказ привезли на таможню для экспортного таможенного оформления` | Ir eksporta muitā tajā valstī. |
| `Заказ покинул зону экспортного таможенного оформления` | Ir pametis eksporta muitas zonu. |
| `Заказ на пути к границе страны назначения` | Ir ceļā uz jūsu valsts robežu. |
| `Заказ прибывает на приграничный пункт` | Ierodas robežpunktā. |
| `Заказ привезли в страну назначения` | Ir ieradies jūsu valstī. |
| `Заказ передан на импортное таможенное оформление.` | Nodots importa muitai jūsu valstī. |
| `Заказ проходит импортное таможенное оформление` | Iziet importa muitas noformēšanu. |
| `Заказ выпущен импортной таможней.` | Importa muita to ir atbrīvojusi: atkal ceļā. |
| `Импортная таможня задержала заказ` | Importa muita aiztur pasūtījumu papildu pārbaudei. |

## Kā Ozon piegādā: kurjers vai izsniegšanas punkts

Soļi parāda, kādā veidā jūsu pasūtījums nonāks pie jums.

**Līdz durvīm.** Pēc `Заказ передали в курьерскую доставку` kurjers atved pasūtījumu un vispirms jums piezvana, lai vienotos par laiku. Pēdējais solis ir `Заказ успешно доставлен получателю.`

**Uz izsniegšanas punktu.** Sagaidiet `Заказ в пункте выдачи` un tad dodieties to saņemt. Kad būsiet to paņēmis, Ozon izsekošana parādīs `Заказ получен в пункте выдачи.` Tie paši vārdi tiek izmantoti, kad saņemat pasūtījumu pasta nodaļā.

Peek nevarēja nolasīt Ozon tīmekļa vietni, tāpēc šajā lapā nav norādīti piegādes termiņi, darba laiks, glabāšanas ilgums vai piegādes mēģinājumu noteikumi. Jautājiet par tiem Ozon. Skatiet arī [neizņemti sūtījumi](guide:uncollected-parcel) (angļu valodā) un [neveiksmīga piegāde](guide:missed-delivery) (angļu valodā).

**No ārzemēm.** Muitas soļi augstāk parāda, kur atrodas pasūtījums no citas valsts. Šajā lapā nav norādīti muitas noteikumi vai nodevas: Peek nevarēja tos pārbaudīt oficiālā lapā. Skatiet [muitā aizturēti sūtījumi](guide:customs) (angļu valodā).

## Ozon pasūtījums nenāk vai izsekošana apstājusies

**Vēl nekā, vai tikai `Передается в доставку`.** Pārdevējs, iespējams, vēl nav nodevis pasūtījumu, vai Ozon izsekošanā šī numura vēl nav. Peek turpina jautāt. Ja pievienojāt numuru bez defisēm, izvēlieties tam Ozon ar „Change carrier“.

**Peek atpaliek no Ozon izsekošanas.** Kad Ozon izsekošana neatbild Peek, to aizstāj izsekošanas serviss, un tas var atpalikt no Ozon. Pirms uztraucaties, salīdziniet ar tracking.ozon.ru.

**Dienām ilgi nav jauna soļa.** Ja jaunākais solis ir četrus vai vairāk dienu vecs, kamēr Peek rāda „Label created“, „Received by carrier“ vai „In transit“, Peek atzīmē to ar tā soļa dienu: „No tracking update since Mon 12 Oct“. Vairāk skatiet [kāpēc izsekošana neatjaunojas](guide:tracking-not-updating) (angļu valodā).

**`Импортная таможня задержала заказ`.** Muita pārbauda pasūtījumu. Gaidiet `Заказ выпущен импортной таможней.` Ja ilgi nekas nemainās, jautājiet par to Ozon.

**`Заказ отменён`.** Pasūtījums tika atcelts, tāpēc tas neatnāks. Jautājiet Ozon vai veikalam, kurā pirkāt, par naudas atmaksu.

**Piegādāts, bet nekas nav pienācis.** Pārbaudiet, vai kāds to nepaņēma jūsu vietā, un tad sazinieties ar Ozon. Vairāk skatiet [piegādāts, bet nav saņemts](guide:delivered-not-received) (angļu valodā).

**Pazudis.** Sazinieties ar Ozon vai veikalu, kurā pirkāt, par savu pasūtījumu. Skatiet [pazuduši sūtījumi](guide:lost-parcel) (angļu valodā).

## Ozon klientu apkalpošana un kontakti

Peek nevarēja nolasīt Ozon tīmekļa vietni, tāpēc šajā lapā nav norādīts tālruņa numurs vai e-pasts: Peek sniedz tikai kontaktus, kas nolasīti paša pārvadātāja lapās. Ozon izsekošanas vietne ir tracking.ozon.ru.

Par pasūtījumu, ko nopirkāt Ozon, sazinieties ar Ozon. Par pasūtījumu no cita veikala vispirms jautājiet tam veikalam: tas pasūtīja piegādi.

## Sekojiet Ozon pasūtījumam ar Peek

[Peek](/) seko Ozon numuram tikai pēc paša numura: nav vajadzīgs ne konts, ne tālruņa numurs, ne kods.

- **Ar defisēm.** Peek uzreiz atpazīst Ozon („Detected carrier“) un ieraksta sūtījumu pie Ozon.
- **Bez defisēm.** Pēc cipariem vien Peek nevar noteikt pārvadātāju. Ielīmējiet to tik un tā: Peek seko vairāk nekā 4 500 pārvadātājiem. Kamēr tas jautā pārvadātājiem ar šādu numuru formu un izsekošanas servisiem, tiek rādīts „Checking tracking services…“. Pievienojot no Krievijas, Baltkrievijas vai Kazahstānas, Ozon ir pirmais no tiem; no citurienes Peek jautā Ozon pēdējam, kad citi pārvadātāji un izsekošanas servisi numuru nav atraduši. Ja izsekošanas servisi nosauc Ozon ar datētiem soļiem, Peek pats pārceļ sūtījumu pie Ozon. Vai nospiediet „Change“ un meklējiet Ozon. Jau pievienotam sūtījumam izmantojiet „Change carrier“.
- **Saite.** Ielīmējiet tracking.ozon.ru saiti ar numuru tajā (`track=`) vai rocket.ozon.ru izsekošanas saiti (`SearchId=`), un Peek sekos šim numuram pie Ozon.

**No kurienes nāk soļi.** Peek lasa Ozon izsekošanu un rāda katru soli Ozon krievu vārdos, kā tabulās augstāk, ar tā laiku un Ozon paredzamajiem piegādes datumiem. Peek saglabā laika joslu, ko Ozon norāda pie laika, laiku bez joslas lasa kā Maskavas laiku un rāda tos jūsu ierīces laika joslā; vietnē peektracker.com un iPhone un Android lietotnēs vēsture beidzas ar „Times are in your time zone:“ un tās nosaukumu. Ozon nenorāda soļa vietu, tāpēc kartes nav. Kamēr Ozon izsekošana nepazīst numuru, Peek rāda „Waiting for Ozon“, vai „No tracking history yet“ numuram, kas pievienots bez pārvadātāja. Kad Ozon izsekošana neatbild Peek, Peek tā vietā pēc kārtas jautā izsekošanas servisiem ParcelsApp, Ship24 un 17TRACK un rāda pirmā servisa, kuram ir sūtījums, vēsturi tā vārdos, kas var atpalikt no tracking.ozon.ru. Peek Ozon meklēšana nepieņem `PL-` numuru: Peek tam rāda „Check the tracking number“, līdz izsekošanas servisam parādās sūtījums.

**Saite sūtījuma lapā.** „Open the Ozon website“ atver numuru Ozon izsekošanā. Ja datus sniedza izsekošanas serviss, saite tā vietā atver to servisu, piemēram, „Open the ParcelsApp website“.

**Cita pārvadātāja sūtījums.** Peek saglabā Ozon numuru bez tā defisēm. Kamēr Ozon izsekošana vēl nav parādījusi sūtījumu, pārbaude, kas no tā nesaņem neko, sūtījuma pirmajās 30 dienās un pirms izsekošanas servisiem jautā arī dažiem pārvadātājiem, kuru numuros ir tikpat daudz ciparu, piemēram, Ukrposhta un Delhivery pie 13 cipariem, vai Hermes Germany un BRT pie 15 cipariem. Ja kāds no tiem parāda sūtījuma kustību, Peek pārceļ sūtījumu turp un parāda „Swapped automatically from Ozon“.

**Cits pārvadātājs piegādā.** Ja izsekošanas serviss jūsu sūtījumam nosauc citu pārvadātāju ar tā numuru un Peek lasa tā pārvadātāja izsekošanu, Peek jautā arī tam. Tiklīdz tas parāda skenējumu, kas ir vismaz tikpat svaigs kā servisa pēdējais, Peek seko sūtījumam tur.

**Pārbaudes un paziņojumi.** Kamēr sūtījums ir atvērts vai tā piegādes dienā ar ieslēgtiem paziņojumiem, un Ozon izsekošana atbild, Peek pārbauda līdz pat reizei 10 minūtēs; citādi un pēc divām dienām bez jaunumiem (12 stundām, kamēr sūtījums vēl rāda „Label created“ vai „Received by carrier“) reizi stundā. Kamēr sūtījumu rāda izsekošanas serviss, Peek pārbauda reizi stundā un piegādes dienā, kad tas ir ceļā uz piegādi, līdz pat reizei 15 minūtēs, kamēr tas ir atvērts vai paziņojumi ir ieslēgti. Kad diena pagājusi bez jauna soļa, tas pārbauda reizi 3 stundās. Abos gadījumos pēc septiņām dienām bez jaunumiem pie „Label created“ tas pārbauda ik pēc 6 stundām. Kad pakas paziņojumi ir izslēgti un pēdējās stundas laikā neviens nav atvēris Peek vai pakas saiti, Peek to pārbauda ik pēc 6 stundām, arī tad, kad paka jau ir nodota piegādei. Tas var paziņot par „Every scan“, „Important steps“ vai „Delivery only“. Izsniegšanas punktam izvēlieties „Important steps“: „Delivery only“ nepaziņo, kad pasūtījums ir gatavs saņemšanai. Peek nevar sazināties ar Ozon vai pārdevēju jūsu vietā.

## Jautājumi par Ozon izsekošanu

### Kā izskatās Ozon izsekošanas numurs?

Peek saista ar Ozon divas formas, abas ar defisēm: ciparus trīs grupās — 8 vai 10 cipari, tad 4, tad 1, piemēram, `48291057-0362-1` — un numurus, kas sākas ar `PL-`, piemēram, `PL-482910-57362`. Ievadiet defises: bez tām Peek nevar noteikt, ka numurs pieder Ozon.

### Kāpēc Peek neatpazīst manu Ozon numuru?

Jūs, visticamāk, ievadījāt to bez defisēm vai ar atstarpēm. Ievadiet to vēlreiz kā `48291057-0362-1` ar saviem cipariem, vai nospiediet „Change“ un izvēlieties Ozon.

### Ko Ozon izsekošanā nozīmē „Заказ в пункте выдачи“?

Jūsu pasūtījums ir ieradies izsniegšanas punktā un ir gatavs saņemšanai (izvēlieties „Important steps“ paziņojumus Peek, lai uzzinātu uzreiz pēc tā pienākšanas). Kad to saņemsiet, Ozon parādīs `Заказ получен в пункте выдачи.`

### Vai varu sekot Ozon pasūtījumam angļu valodā?

Jā. Ielīmējiet pasūtījuma numuru ar defisēm Peek, lai redzētu angļu posmu birkas („In transit“, „At customs“, „Ready for pickup“, „Delivered“) un paredzamos piegādes datumus līdzās Ozon krievu skenējumu vēsturei, kas pārrēķināta jūsu ierīces laika joslā.

### Ko nozīmē „Импортная таможня задержала заказ“ un „Заказ отменён“?

`Импортная таможня задержала заказ` nozīmē, ka importa muita aiztur pārrobežu pasūtījumu papildu pārbaudei — gaidiet `Заказ выпущен импортной таможней.` vai sazinieties ar Ozon, ja tas ilgi nekustas. `Заказ отменён` nozīmē, ka pasūtījums tika atcelts, tāpēc jautājiet Ozon vai veikalam par naudas atmaksu.

:::sources
- [Universal Parcel Scraper: Ozon](https://github.com/plhery/universal-parcel-scraper/tree/main/carriers/ozon-logistics) – nosaukumi, valstis, abas numuru formas un to defises, tracking.ozon.ru un rocket.ozon.ru saites, ko Peek lasa no tracking.ozon.ru un ko izlaiž, Ozon izsekošanas krievu soļi un to nozīme, kurjera zvans, saņemšana izsniegšanas punktā vai pasta nodaļā
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – pārvadātāji ar 13 un 15 cipariem, Amazon numuri, izsekošanas servisu secība, pārvadātāji, kuriem jautā sūtījuma pirmajās 30 dienās, izsekošanas servisa nosauktās nodošanas
:::
