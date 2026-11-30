---
title: JRT izsekošana: JRT…MM numuri, lidojumu skeni un DHL
description: Izsekojiet JRT (今日通, Jinritong) sūtījumu no Sjameņas, Ķīnas: JRT…MM numuri, ķīniešu un angļu lidojumu skeni, nodošana DHL/UPS/FedEx/CTT un palīdzība.
slug: jrt-sutijuma-sekosana
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) ir pārrobežu kravu ekspeditors Sjameņā, Ķīnā, kura izsekošanas numuri sastāv no `JRT`, desmit cipariem un `MM`. Ielīmējiet savu `JRT…MM` numuru augstāk esošajā laukā, lai sekotu sūtījumam no Ķīnas caur lidojuma izlidošanu, importa muitu un nodošanu pēdējai jūdzei: JRT izsekotājs kopē DHL skenus uz Eiropu, UPS uz ASV un J&T Express Mexico uz Meksiku, savukārt līnijas uz Spāniju un Poliju noslēdzas pie CTT Express un InPost, bet FedEx līnija uz Īriju — pie FedEx.

## JRT izsekošanas numurs: kā tas izskatās

JRT pavadzīmes veido JRT, desmit cipari un MM — kopā 15 rakstzīmes; JRT ir 今日通 iniciāļi. Ar izdomātiem cipariem:

| Numurs | Kas tas ir |
| --- | --- |
| `JRT0000000000MM` | JRT, desmit cipari un MM: JRT pavadzīme. |
| `JRT000000000MM` | Tikai deviņi cipari: nav JRT formāts. Pārbaudiet, vai netrūkst cipara. |
| `JRTO0000000000MM` | Burts O aiz JRT: Peek to lasa kā `JRT0000000000MM` — vienīgo formu, ko pazīst JRT izsekotājs. |
| `UP0000000000000000` | UP un sešpadsmit cipari: nosūtītāja atsauce, ar kuru var atrast JRT pasūtījumu. Nekas neliecina, ka to lieto tikai JRT nosūtītāji. |
| `RR000000005CN` | Divi burti, deviņi cipari un CN: [China Post](carrier:china-post) numurs, nevis JRT. |

Atstarpes un mazie burti Peek neietekmē. Nevarat atrast numuru? Skatiet [kā atrast izsekošanas numuru](guide:find-tracking-number). JRT izsekotājs atrod pasūtījumu arī pēc pārdevēja paša atsauces, ja tā ievadīta tieši tā, kā pārdevējs to uzrakstījis, ieskaitot defises.

**Saite ar cipariem nosaukuma vietā.** JRT izsekotājs darbojas tiešā servera adresē pa nešifrētu HTTP, nevis tīmekļa domēnā, un Peek nezina nevienu citu JRT vietni. Saitei uz to ir šī skaitliskā adrese vietnes nosaukuma vietā, un tajā ir `trackIndex.htm`, `documentCode=` un numurs vai atsauce: varat to ielīmēt Peek tieši tādu, kāda tā ir. Pats Peek saiti uz izsekotāju neliek: nešifrēta HTTP saite nosūtītu jūsu numuru atklātā tekstā.

## JRT izsekošanas statusu skaidrojums

Daudzas JRT rindas ir ķīniešu valodā, kam seko paša JRT angļu valoda, un Peek tās citē pilnībā. Secībā, kādā sūtījums tās saņem:

| JRT saka | Ko tas nozīmē jums | Peek rāda |
| --- | --- | --- |
| `货物电子信息已经收到` | „The electronic cargo information has been received“: pārdevējs ir izveidojis pasūtījumu. Ieraksta Hualei (华磊), platforma aiz JRT izsekotāja, nevis skenējums. | „Label created“ |
| `Shipment information received` | Sūtījuma dati ir nonākuši JRT; pašu sūtījumu vēl neviens nav noskenējis. | „Label created“ |
| `到达收货点` | Nonācis JRT pieņemšanas punktā: pirmais skenējums JRT rokās. | „Received by carrier“ |
| `货物离开操作中心` | Sūtījums ir pametis JRT operāciju centru. | „In transit“ |
| `深圳集散中心 已收货` | JRT centrs Šeņdžeņā ir saņēmis sūtījumu pēc tā izbraukšanas no operāciju centra un pirms lidojuma. Peek to rāda angliski: „Received at the Shenzhen distribution center“. | „In transit“ |
| `货物打包完成，已发往航司` | Iepakots un ceļā uz aviosabiedrību pirms lidojuma. Peek to rāda angliski: „Goods packed and sent to the airline“. | „In transit“ |
| `抵达航司已起飞` | Pie aviosabiedrības, un lidojums ir pacēlies no rindā nosauktās lidostas. Peek rāda „Arrived at the airline, flight departed“. | „In transit“ |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Nodots lidostā, gaida lidojumu. „Delivered“ nozīmē lidostai, nevis jums. | „In transit“ |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Muitots eksportam Ķīnā, gaida lidojumu datumā, kas norādīts daudzpunktu vietā. | „In transit“ |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Lidojums ir izlidojis. | „In transit“ |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Nolaidies. Paletes tiek izjauktas pirms muitas. | „In transit“ |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | Galamērķa lidostā, gaida izņemšanu un importa muitu. | „At customs“ |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Šķirošana šajā lidostā ir lēna, tāpēc izņemšana kavējas, un JRT ir pieprasījis paātrināt apstrādi. Kavēšanās, nevis pazaudēts sūtījums. | Nav jauna statusa: saglabājas iepriekšējais |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Notiek importa muitošana. | „At customs“ |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Izgājis muitu un nosūtīts ar kravas auto. | „In transit“ |
| `已交服务商 Delivered to service provider` | Nodots uzņēmumam, kas veic pēdējo piegādes posmu. Vēl nav piegādāts jums. | „In transit“ |

Dažas rindas, ko JRT raksta tikai ķīniski, Peek rāda citu ekspeditoru lietotajā angļu valodā: `货物电子信息已经收到` kā „The electronic cargo information has been received“, `到达收货点` kā „Arrived at the receiving point“, `货物离开操作中心` kā „Goods leave the operation center“ un `快件操作完成` kā „Shipment departed from facility“. Lidostas rinda, kas rezervē lidojumu, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, abās pusēs nosauc lidojuma dienu; Peek to rāda kā „Goods delivered to airport“, jo lidojums vēl priekšā. Pirms lidojuma nāk vēl trīs tikai ķīniešu rindas, visas „In transit“: `分拣包裹已出库` kā „Sorted parcel has left the warehouse“ (pēc operāciju centra), `货物到达口岸，预计…号航班起飞` kā „Arrived at the port, booked on a flight“ (izlidošanas ostā, ar lidojuma datumu ieskaitot gadu daudzpunktu vietā) un `预计…号航班飞` kā „Booked on a flight“ (mēnesis.diena daudzpunktu vietā).

Līnijā uz Eiropu arī trīs vēlākas rindas nāk tikai ķīniski, un Peek tās rāda angliski, visas „In transit“: `航班已抵达` kā „Flight has arrived“ (nolaišanās nosauktajā Eiropas lidostā), `清关完成，中转德国中` kā „Customs cleared, in transit to Germany“ (atmuitots ielidošanas lidostā, ceļā uz nodošanu Vācijā) un `抵达德国，已交服务商` kā „Arrived in Germany, handed to the delivering carrier“ (nodots piegādes uzņēmumam, piemēram, DHL; nevis piegāde jums).

**Pa autoceļu caur Kazahstānu.** JRT autoceļu līnijā uz Eiropu sūtījums pamet Ķīnu pa sauszemi, nevis ar lidmašīnu, ar piecām tikai ķīniešu rindām, ko Peek rāda angliski, visas „In transit“: `已装柜发车，待抵达新疆` kā „Loaded into a container and on its way to Xinjiang“ (pēc Šeņdžeņas centra), `已抵达新疆，换装/报关，待出境` kā „Arrived in Xinjiang for transloading and export declaration, waiting to leave China“, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` kā „Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one“ (gaidīšana uz robežas, nevis pazudis sūtījums), `已出境，哈萨克斯坦阿拉木图` kā „Left China, Almaty, Kazakhstan“ (pāri robežai, Almati) un `哈俄边境，待办理手续进入俄罗斯` kā „At the Kazakhstan–Russia border, awaiting the formalities to enter Russia“ (tranzīta valsts robeža, nevis jūsu valsts muita).

**Rindas tikai angļu valodā.** Citas JRT rindas ir tikai angļu valodā, Peek visas „In transit“, ja nav norādīts citādi:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: ceļā uz lidojumu. `Domestic customs clearance completed` ir Ķīnas eksporta muita, nevis jūsu valsts muita.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: lidojuma rezervēšana.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` vai `Estimated arrival date is …`, ar datumiem daudzpunktu vietā: lidojums ir rezervēts.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: gaisā.
- `Sorry, the second flight has been delayed and is expected to … land`: savienotais lidojums kavējas pēc pirmā izlidošanas; jaunā nolaišanās diena ir daudzpunktu vietā.
- `During transportation to …`, ar galamērķa valsti daudzpunktu vietā: ceļā uz šo valsti.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (aviosabiedrības paziņojums par ierašanos), `Dismantling and picking up goods in progress`: nolaidies, pirms muitas.
- `Customs clearance of the cargo is in progress` un `Arrived at customs clearance warehouse` (galamērķa valsts muitas noliktavā): „At customs“. Pēc tam `Customs clearance completed` vai `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` un `The goods have been handed over to the carrier`: ceļā pie piegādes uzņēmuma vai nodots tam. Nav piegāde jums.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (JRT noliktavā galamērķa valstī) un `It has been handed over to the service provider.` (piegādes uzņēmumam, piemēram, FedEx): pēc muitas, nav pirmais skenējums.
- `It has been transferred to the provider`: gaisa līnijā uz Spāniju pēc pārvadājuma no Nīderlandes, nodots piegādes uzņēmumam. Ne piegāde jums, ne pirmais skenējums.
- `returned shipment has been received by processing center`: atgrieztais sūtījums ir atpakaļ JRT centrā („Returned to sender“).

Rindās `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` un `Sorry, the second flight has been delayed and is expected to … land` datumi ir formātā mēnesis.diena: 11.12 ir 12. novembris.

**Rindas ar slīpsvītru.** Dažiem sūtījumiem JRT savieno ķīniešu un angļu valodu ar slīpsvītru, Peek visas „In transit“: `预计…航班/Flight scheduled for …` (lidojums rezervēts, diena abās pusēs daudzpunktu vietā), `航班已启运/Package in transit to destination country` (gaisā), `航班已落地，拆板中/Package arrived at destination country` (nolaidies, pirms muitas) un `货物已清关完成/Import customs clearance complete` (izgājis importa muitu, pirms piegādes uzņēmuma pirmā skenējuma). Pirms tām `国内清关完成` ir Ķīnas eksporta muita, nevis jūsu valsts muita („In transit“). `预计配载航班…月…日,Expected flight on …`, ar komatu slīpsvītras vietā, nosauc lidojumu, kurā sūtījums jāiekrauj, ar dienu abās pusēs daudzpunktu vietā (`11月11日` un `November 11th` 11. novembrim): lidojums vēl priekšā („In transit“), un Peek šo dienu neuztver kā piegādes datumu. `航班已起飞,The flight has taken off from the origin`, arī ar komatu: lidojums ir izlidojis („In transit“).

**DHL un FedEx rindas.** Uz Eiropu izsekotājs turpina ar DHL skeniem, lielākoties mazajiem burtiem: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL ir saņēmis etiķetes datus: „Label created“), `shipment in transit to dhl` (ceļā pie DHL pirms lidojuma: „In transit“), `A preferred location was designated as a reception option for this shipment.` (jūsu izvēlētā piegādes vieta, reģistrēta, kamēr sūtījums vēl ceļā pie DHL: statusu nemaina), `The shipment has been posted by the sender at the retail outlet` (JRT ir nodevis sūtījumu Deutsche Post filiālē), `pick-up was successful.` (DHL ir savācis sūtījumu pēc JRT nodošanas, nevis jūsu saņemšana), `the shipment has been processed in the parcel center of origin` un `loaded to movement / tour vehicle` („In transit“). Tiek kopētas arī vēlākas DHL rindas: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` un `The shipment is being prepared for delivery in the delivery depot` (depo gatavo piegādes reisu, kas vēl nav izbraucis), visas „In transit“; `The shipment has been loaded onto the delivery vehicle` (DHL piegādes reisā: „Out for delivery“); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` vai `The recipient was not present. Please find more information here.` (piegāde neizdevās, un pirmajā un pēdējā formulējumā neviena nebija mājās; „Please find more information here“ ir DHL palīdzības saites teksts) un `not delivered-bad address` (vadītājs nevarēja atrast adresi), visas „Delivery attempted“; `held for consignee collection` (atstāts saņemšanas punktā) un `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (atstāts ParcelShop vai filiālē jūsu saņemšanai), abas „Ready for pickup“; `shipment will be returned to origin-not ordered` (atteikts kā nepasūtīts) un `shipment will be returned to origin-bad address` (dodas atpakaļ, jo adrese netika atrasta), abas „Returned to sender“; un `the shipment has been successfully delivered` („Delivered“, vai „Returned to sender“, kad seko atgriešanas rindai, jo tad sūtījums sasniedzis nosūtītāju). Dažu sūtījumu izsekošana tā vietā sākas ar `Shipment information sent to FedEx`: etiķetes dati nosūtīti FedEx, kas piegādā pēdējo posmu („Label created“). Izsekotājs tad kopē FedEx skenus angliski, piemēram, `Arrived at FedEx hub`, `Departed FedEx hub` un `On the way`, visas „In transit“. FedEx `Delivery option requested, hold request received - check back later for shipment status` nozīmē, ka saņēmējs lūdzis FedEx paturēt sūtījumu un FedEx ir saņēmis pieprasījumu; sūtījums joprojām ir „In transit“.

**JRT un UPS rindas uz Savienotajām Valstīm.** Līnijā uz ASV JRT raksta tikai ķīniski, bet Peek rāda rindas angliski, visas „In transit“: `…号航班`, ar lidojuma mēnesi un dienu daudzpunktu vietā (`10/22号航班` ir 22. oktobris), kā „Booked on a flight“; `航班已飞` kā „Flight has flown“; `航班抵达` kā „Flight has arrived“; `提货中` kā „Picking up the goods“ (lidostā pēc nolaišanās un pirms muitas); `清关完成，已提货，待交仓` kā „Customs clearance completed, goods picked up, awaiting hand-over to the warehouse“; un `已交仓` kā „Handed over to the warehouse“, piegādes uzņēmuma noliktavai pirms UPS pirmā objekta skenējuma. Pēc tam izsekotājs kopē UPS skenus ķīniski, ko Peek rāda paša UPS angļu valodā: `发件人已创建标签，但是 UPS 尚未收到包裹。` („Shipper created a label, UPS has not received the package yet.“: „Label created“); `等待递送至 UPS Access Point? 地点。` („Awaiting delivery to a UPS Access Point location.“, UPS piezīme, ka sūtījumam jādodas uz UPS Access Point, kas var parādīties pirms JRT pirmā skenējuma; izsekotājs UPS reģistrētās zīmes simbolu raksta kā jautājuma zīmi), kas statusu nemaina; `抵达设施` („Arrived at Facility“), `离开设施` („Departed from Facility“), `UPS 设施处理` („Processing at UPS Facility“) un `已提取` („Picked Up“, starp UPS objektu skeniem, nevis jūsu saņemšana), visas „In transit“; `已装上递送车辆` („Loaded on Delivery Vehicle“) un `准备今天递送` („Out For Delivery Today“), „Out for delivery“; un `已递送` („Delivered“).

**J&T Express Mexico rindas uz Meksiku.** JRT līnijā uz Meksiku pēc muitas izsekotājs kopē J&T Express Mexico rindas spāņu valodā ar pilsētu un J&T punktu 【】 iekavās (šeit parādīts kā 【…】), Peek visas „In transit“ līdz piegādes reisam: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (J&T kurjers, nosaukts daudzpunktu vietā, ir paņēmis atmuitoto sūtījumu: solis ceļā, ne jūsu sūtījuma pirmais skenējums un ne jūsu saņemšana; JRT izsekotājs ¡ var parādīt kā ?, un var sekot J&T tālruņa numurs), tad `【…】Tu envío ha llegado a【…】` (nonācis J&T punktā) un `【…】Tu envío ha salido de【…】con destino a【…】` (pametis vienu J&T punktu ceļā uz nākamo). Kad sūtījums nonācis piegādājošajā J&T punktā, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` nozīmē, ka daudzpunktu vietā nosauktais J&T kurjers ir ceļā uz jūsu mājām: „Out for delivery“ (pēc teikuma var sekot vēl teksts).

Līnijā uz Eiropu paša JRT rindas ir pēc Pekinas laika: 17:00 tur ziemā ir 09:00 Londonā un 10:00 Berlīnē. Kopētās DHL rindas ir pēc DHL vietējā laika: tās, kas sākas ar `The shipment …`, `The international shipment …`, `the instruction data …` vai `A preferred location …`, pārvadājuma / piegādes transporta rindas, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` un `shipment will be returned to origin …`. Šādu rindu, kurā nosaukta pilsēta Vācijā vai galamērķa valstī, Peek lasa pēc tās pilsētas laika. Bez pilsētas (valsts kods pie rindas nenosauc pilsētu) tas lasa etiķetes datus un rindas par izcelsmes paku centru, eksporta paku centru un transportu uz galamērķa valsti pēc Vācijas laika, bet pārējās — pēc galamērķa valsts laika (Vācijas laika, ja JRT ieraksts nenorāda galamērķi). Kopētos UPS skenus un jebkuru rindu ar vietu ASV Peek lasa pēc tās vietas vietējā laika (UPS Access Point piezīmi tikai tad, kad tajā minēta vieta ASV). Kopētās J&T Express Mexico rindas ir pēc J&T pulksteņa Mehiko, 14 stundas aiz Pekinas, un Peek tās tā arī lasa, kamēr paša JRT rindas šajā maršrutā paliek pēc Pekinas laika.

## Kas piegādā JRT sūtījumus

**Uz Eiropu** JRT līnijas noslēdzas ar DHL — visas izņemot FedEx līniju uz Īriju (zemāk), līniju uz Spāniju, kas noslēdzas ar CTT Express, un līniju uz Poliju, kas noslēdzas ar InPost. DHL līnijās JRT nodod sūtījumu Deutsche Post filiālē, un tā izsekotājs kopē DHL skenus. Kad JRT sūtījumu nodevis, ierakstā JRT numura vietā ir DHL numurs, lai gan joprojām bez līnijas nosaukuma. Kad Peek var noteikt, ka numurs pieder DHL, tas rāda „Delivery with DHL“ ar numuru (vai „Announced to DHL, not received yet“, kamēr DHL ir tikai paziņojums bez sava skenējuma) un pārslēdzas uz DHL izsekošanu, kad DHL sūtījumu noskenējis (vairāk zemāk). Ja ne, palūdziet pārdevējam DHL numuru: DHL izsekošana seko sūtījumam līdz piegādei (skatiet [DHL Paket](carrier:dhl) tā numuriem un statusiem). Līnijā uz Spāniju `En tránsito internacional. Pendiente de recepción en CTT Express` nozīmē, ka CTT Express ir paziņots par tuvojošos sūtījumu, bet tā tam vēl nav („In transit“).

**Importa maksas ES.** JRT gaisa līnijās sūtījums iziet importa muitu nolaišanās lidostā (rindas „At customs“ augstāk). Kopš 2026. gada 1. novembra ES iekasē €2 apstrādes maksu par katru preču veidu tiešsaistē pirktām precēm ārpus ES; kas to pieprasa kopā ar PVN vai muitu, skatiet sadaļā [muitā aizturēti sūtījumi](guide:customs).

**Uz Savienotajām Valstīm** JRT līnijas noslēdzas ar UPS: JRT nodod sūtījumu piegādes uzņēmuma noliktavā (`已交仓`), un tā izsekotājs kopē UPS skenus līdz piegādei.

**Uz Meksiku** JRT līnija noslēdzas ar J&T Express Mexico, kuras spāņu valodas skenus izsekotājs kopē (augstāk).

**FedEx līnijā uz Īriju**, kuras pakalpojuma nosaukumā ir FedEx, JRT nodod sūtījumu FedEx, un ierakstā tad JRT numura vietā ir FedEx numurs. Kad šis numurs atbilst kādam no FedEx formātiem, Peek rāda „Delivery with FedEx“ ar numuru (vai „Announced to FedEx, not received yet“, kamēr FedEx ir tikai paziņojums) un pārslēdzas uz FedEx izsekošanu, tiklīdz FedEx sūtījumu noskenējis, tāpat kā ar DHL (vairāk zemāk). Ja piegādā FedEx un Peek nerāda FedEx numuru, palūdziet pārdevējam FedEx numuru un sekojiet tam pie [FedEx](carrier:fedex).

**Citur** Peek nezina, kas piegādā JRT sūtījumus. Pajautājiet pārdevējam, kurš uzņēmums piegādā jūsu pasūtījumu un ar kādu numuru: piegādes mēģinājumiem, saņemšanas punktiem un glabāšanas termiņiem attiecas šī uzņēmuma noteikumi. Jums pieprasa importa maksas? Skatiet [muitā aizturēti sūtījumi](guide:customs).

## JRT sūtījums nepienāk vai izsekošana iestrēgusi

**Tikai pirmās rindas.** `货物电子信息已经收到`, `Shipment information received` vai tikai DHL vai FedEx etiķetes rinda nozīmē, ka pārdevējs ir pieteicis sūtījumu, bet neviens to nav noskenējis. Ja pēc dažām dienām nekas nemainās, pajautājiet pārdevējam, vai tas tiešām ir nosūtīts.

**Gaida lidojumu.** Lidojuma rinda norāda dienu, kurai lidojums rezervēts, bet `航班延误，预计…号飞出 Flight delayed, estimated departure on …` — jaunu dienu. Ja šī diena paiet bez izlidošanas rindas, dariet to zināmu pārdevējam.

**Nekas pēc `已交服务商`, `Delivery to final service provider` vai `已交仓`.** JRT posms ir pabeigts. Ja vien tā izsekotājs nekopē DHL, UPS, FedEx vai J&T Express Mexico skenus un Peek nerāda DHL vai FedEx numuru, nākamie soļi ir piegādes uzņēmuma izsekošanā: palūdziet pārdevējam šo numuru. Vairāk sadaļās [kāpēc izsekošana pārstāj atjaunināties](guide:tracking-not-updating) un [sūtījuma no Ķīnas izsekošana](guide:tracking-from-china).

**Nekas nav atrasts.** Nepazīstamam numuram JRT izsekotājs rāda vienu rezultātu ar numuru kā atsauci un visām pārējām kolonnām tukšām. Peek šo atbildi uztver kā neatrastu: tas rāda „Waiting for JRT“, un pēc divām dienām „Check the tracking number“. Salīdziniet numuru ar pārdevēja ziņojumu, rakstzīmi pa rakstzīmei.

**Adrese nav atrasta.** Pēc `not delivered-bad address` pārbaudiet adresi savā pasūtījumā un nekavējoties paziņojiet pārdevējam. Ja seko `shipment will be returned to origin-bad address`, sūtījums dodas atpakaļ: lūdziet pārdevējam atmaksu vai jaunu sūtījumu.

**Piegādāts, bet nekas nav saņemts.** Piegādes skenējums ir piegādes uzņēmuma, nevis JRT: jautājiet šim uzņēmumam, tad paziņojiet pārdevējam. Vairāk sadaļā [atzīmēts kā piegādāts, bet nav saņemts](guide:delivered-not-received).

**Pazudis vai atgriezts.** Pārdevējs pieteica sūtījumu pie JRT, tāpēc lūdziet pārdevējam vai tirdzniecības platformai atmaksu vai jaunu sūtījumu. Skatiet [pazudušie sūtījumi](guide:lost-parcel) un [atgriezts nosūtītājam](guide:returned-to-sender).

## JRT kontakttālrunis un klientu apkalpošana

Uz 2026. gada 29. oktobri Peek neatrada nekādu JRT kontaktinformāciju: tas nezina nevienu uzņēmuma vietni bez tā izsekotāja un nevienu tālruņa numuru, e-pastu vai adresi saņēmējiem. Pārdevējs pieteica sūtījumu pie JRT, tāpēc jautājiet pārdevējam par savu pasūtījumu, vai platformai, ja pārdevējs neatbild.

## Izsekojiet JRT sūtījumu ar Peek

[Peek](/) atpazīst JRT numuru pēc tā formas — JRT, desmit cipari un MM, ko neizmanto neviens cits pārvadātājs tā katalogā — kā arī saiti uz JRT izsekotāju (augstāk). Sešpadsmit ciparu UP atsaucei Peek pajautā JRT izsekotājam, vai tas to pazīst, un izvēlas JRT, kad tas apstiprina. Jebkurai citai atsaucei nav atpazīstamas formas: ielīmējiet to tik un tā, jo Peek seko vairāk nekā 4 500 pārvadātājiem, tad nospiediet „Change“ un izvēlieties JRT (ievadot 今日通 vai Jinritong, tas arī tiek atrasts), vai izmantojiet „Change carrier“ jau pievienotam sūtījumam. Izsekojot atsauci, Peek rāda JRT numuru pie „JRT tracks this as“, līdz JRT nodod sūtījumu un ierakstā tā vietā ir DHL vai FedEx numurs. Taču Peek noņem defises, tāpēc atsauce ar defisēm caur Peek netiek atrasta: palūdziet pārdevējam JRT…MM numuru.

Peek rāda statusu, katru rindu ar tās vietu un galamērķa valsti, kad JRT ieraksts to sniedz, vadoties pēc rindām, nevis ieraksta kopsavilkuma. Laiki tiek lasīti pēc Pekinas laika, izņemot rindas ar citu pulksteni (augstāk), un rādīti jūsu ierīces laika joslā. Peek patur malā rindu, kas ierakstīta vairāk nekā divpadsmit stundas pirms tajā esošā laika vai vairāk nekā sešas stundas pirms tā tajā pašā sekundē kā šāda rinda, kā arī jebkuru rindu ar datumu pēc pārbaudes. Vēsture tad līdz piegādei vai atgriešanai sākas ar „Other sites may show more steps, but they’re only predictions.“, un „Show them“ parāda šīs rindas pelēkotas, katru ar „Predicted for“ un tās dienu. Šāda rinda nekad neskaitās par skenējumu: tā nemaina statusu un nesūta paziņojumu. Peek izlaiž vārdus, adresi, pasta indeksus, svaru, maksas, parakstu un piegādes pierādījumu, un nerāda paredzamo piegādes datumu: JRT to nesniedz.

Uz Savienotajām Valstīm Peek seko sūtījumiem JRT izsekotājā ar kopētajiem UPS skeniem, ja vien JRT ierakstā nav paša piegādes pārvadātāja numura, piemēram, UPS 1Z…: tad Peek pāriet uz šo pārvadātāju, tāpat kā ar citiem numuriem zemāk. Uz Eiropu, tiklīdz JRT ierakstā ir numurs, par kuru Peek zina, ka tas pieder DHL, Peek jautā arī DHL un pāriet uz DHL izsekošanu, kad DHL parāda vismaz tikpat jaunu skenu kā pēdējais JRT, saglabājot JRT skenus vēsturē; līdz tam tas paliek JRT izsekotājā ar kopētajiem DHL skeniem. FedEx līnijā uz Īriju Peek rīkojas tāpat ar FedEx, tiklīdz JRT ierakstā ir numurs vienā no FedEx formām. Peek nodod arī [Swiss Post](carrier:swiss-post), kad ierakstā norādīta Swiss Post līnija un numurs sūtījumam uz Šveici vai Lihtenšteinu. Ar citu numuru ierakstā JRT vietā Peek jautā galamērķa valsts pastam, ja tas ir starptautisks pasta sūtījuma numurs (divi burti, deviņi cipari, divi burti), pretējā gadījumā vienīgajam pārvadātājam, kura formai tas noteikti atbilst, un pāriet tur tādā pašā veidā. Ja no pārdevēja saņemat citu piegādes numuru, pievienojiet to kā atsevišķu sūtījumu.

Kamēr sūtījums ir atvērts vai piegādes dienā ar ieslēgtiem paziņojumiem, Peek pārbauda līdz reizei 10 minūtēs; citādi katru stundu, kā arī jebkurā gadījumā, kad JRT apklust (12 stundas pie pirmajām rindām vai divas dienas bez jaunumiem). Kad sūtījums ir „Out for delivery“, Peek pārbauda līdz reizei 2 minūtēs no 06:00 pēc vietējā laika izvadāšanas dienā, kamēr pats JRT vai pārvadātājs, kam tas nodots, atbild tieši (ik pēc 5 minūtēm, kad šī pārvadātāja pārbaudei nepieciešams pārlūks, kā tas mēdz būt DHL, FedEx un UPS). Caur izsekošanas servisiem tas ir katru stundu, ik pēc 3 stundām pēc klusas dienas un līdz ik pēc 15 minūtēm piegādes dienā ar tādu pašu nosacījumu. Pēc nodošanas pārvadātājam ar savu tempu Peek ievēro to, arī piegādes laikā. Līnijā uz Eiropu šo statusu nosaka kopētā DHL rinda `The shipment has been loaded onto the delivery vehicle` (pēc nodošanas — jaunā pārvadātāja paša izsekošana), līnijā uz ASV to dara kopētās UPS rindas `已装上递送车辆` un `准备今天递送`, bet līnijā uz Meksiku — J&T Express Mexico `…está en camino a tu domicilio.`. Tas var paziņot par katru skenējumu, tikai svarīgiem soļiem vai „Delivery only“. „Important steps“ (piegāde, saņemšana, muita, neveiksmīgi mēģinājumi un atgriešana) brīdina par JRT rindām „At customs“ un `returned shipment has been received by processing center`, par kopētajām DHL izvadāšanas, neveiksmīgā mēģinājuma, saņemšanas punkta, piegādes un atgriešanas rindām, par kopētajām UPS izvadāšanas un piegādes rindām un par kopēto J&T Express Mexico `…está en camino a tu domicilio.`, bet ne par JRT lidojumiem, `已交服务商` vai `已交仓`. Peek nevar sazināties ar JRT vai pārdevēju jūsu vietā.

## Jautājumi par JRT izsekošanu

### Kas ir JRT (今日通 / Jinritong) un kā izskatās JRT…MM numurs?

JRT ir 厦门今日通商贸有限公司 (Xiamen Jinritong), ekspeditors Sjameņā, Ķīnā. Tā pavadzīmēs ir 15 rakstzīmes (`JRT`, desmit cipari un `MM`; deviņi cipari nozīmē trūkstošu ciparu), un tā izsekotājs darbojas Hualei (华磊) platformā.

### Kāpēc JRT rāda „delivered“, ja mans sūtījums nav pienācis?

JRT angļu valodas tulkojumu dēļ: `Cargo delivered to airport` nozīmē, ka JRT nodeva sūtījumu lidojumam, bet `Delivered to service provider` vai `Delivery to final service provider` — nodošanu vietējam pārvadātājam. Neviens nenozīmē piegādi jums, un Peek tos saglabā kā „In transit“.

### Kas piegādā JRT sūtījumus Eiropā, ASV un Meksikā?

Uz Eiropu vairums JRT līniju nodod DHL (ar CTT Express Spānijas līnijā, InPost Polijā un FedEx Īrijas FedEx līnijā). Uz Savienotajām Valstīm JRT nodod UPS, bet uz Meksiku — J&T Express Mexico. Citur jautājiet pārdevējam, kurš uzņēmums piegādā un kāds ir tā numurs.

### Vai JRT sūtījumiem no Ķīnas jāmaksā ES muitas maksas?

Tiešsaistes pasūtījumiem, kas nosūtīti ārpus ES, no 2026. gada 1. novembra piemēro Eiropas Komisijas €2 ES apstrādes maksu par katru preču veidu līdzās piemērojamajai muitai vai PVN; kā pārvadātāji to iekasē, skatiet [muitā aizturēti sūtījumi](guide:customs).

### Kā sazināties ar JRT par iestrēgušu vai pazudušu sūtījumu?

Sazinieties ar pārdevēju vai platformu, kurā pasūtījāt — sūtījumu pie JRT pieteica pārdevējs. Bez nešifrētā HTTP izsekotāja Peek neatrada nevienu JRT vietni, tālruņa numuru vai saņēmēju e-pasta adresi.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – uzņēmuma nosaukums un iniciāļi, Hualei platforma, izsekotājs tiešā adresē pa nešifrētu HTTP, tā saites un neviena publicēta saite, JRT…MM un UP numuru formāti, burts O aiz JRT lasīts kā JRT, meklēšana pēc numura vai atsauces ar defisēm, rindu formulējumi un posmi, angļu teksti tikai ķīniešu rindām, tikai ķīniešu rindas uz Eiropu no nolaišanās līdz nodošanai Vācijā, kopētās DHL rindas un Deutsche Post filiāle, ASV līnija un kopētās UPS rindas pēc to vietējā laika, FedEx līnija un kopētie skeni, DHL vai FedEx numurs ierakstā pēc nodošanas, nodošana DHL un FedEx līnijā uz Īriju FedEx, nodošana Swiss Post, Pekinas laiks un DHL vietējais laiks kopētajām rindām pēc nosauktās pilsētas, atbilde nezināmam numuram, ko Peek rāda, patur un izlaiž, DHL nepareizās adreses rindas, autoceļu līnija caur Siņdzjanu un Kazahstānu, kavētais lidojums, CTT Express paziņojums, kopētās J&T Express Mexico rindas uz Meksiku un Mehiko laiks, pabeigta muitošana galamērķī un DHL ierašanās, importa centra un piegādes transportlīdzekļa rindas (9. novembris), DHL neveiksmīgās piegādes un ParcelShop rindas ar palīdzības saites tekstu (10. novembris), rinda par lidojumu sūtījuma iekraušanai (13. novembris), Kazahstānas–Krievijas robeža autoceļu līnijā, nodošana pakalpojumu sniedzējam gaisa līnijā uz Spāniju un UPS Access Point piezīme (14. novembris)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 ES apstrādes maksa no 2026. gada 1. novembra
:::
