---
title: JRT paki jälgimine: JRT…MM numbrid, lennud ja DHL
description: Jälgi JRT (今日通, Jinritong) pakki Xiamenist Hiinast: JRT…MM numbrid, hiina- ja ingliskeelsed lennuskaneeringud, DHL/UPS/FedEx/CTT üleandmine ja kontakt.
slug: jrt-paki-jalgimine
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, `厦门今日通商贸有限公司`) on piiriülene ekspediitor Xiamenis Hiinas, mille jälgimisnumbrid on kujul `JRT`, kümme numbrit ja `MM`. Kleebi oma `JRT…MM` number ülalolevasse lahtrisse, et jälgida pakki Hiinast läbi lennu väljumise, imporditolli ja viimase miili üleandmise: JRT jälgija kopeerib DHL-i skaneeringuid Euroopasse, UPS-i omi Ameerika Ühendriikidesse ja J&T Express Mexico omi Mehhikosse, samas kui tema liinid Hispaaniasse ja Poolasse lõpevad CTT Expressi ja InPosti juures ning tema FedExi liin Iirimaale FedExi juures.

## JRT jälgimisnumber: kuidas see välja näeb

JRT enda saatelehed on `JRT`, kümme numbrit ja `MM`, kokku 15 märki; `JRT` on nime `今日通` initsiaalid. Väljamõeldud numbritega:

| Number | Mis see on |
| --- | --- |
| `JRT0000000000MM` | `JRT`, kümme numbrit ja `MM`: JRT saateleht. |
| `JRT000000000MM` | Ainult üheksa numbrit: ei ole JRT kuju. Kontrolli, kas üks number on puudu. |
| `JRTO0000000000MM` | Täht `O` pärast `JRT`: Peek loeb seda kui `JRT0000000000MM`, ainus kuju, mida JRT jälgija tunneb. |
| `UP0000000000000000` | `UP` ja kuusteist numbrit: saatja viitenumber, mis võib leida JRT tellimuse. Miski ei näita, et seda kasutavad ainult JRT saatjad. |
| `RR000000005CN` | Kaks tähte, üheksa numbrit ja `CN`: [China Posti](carrier:china-post) number, mitte JRT oma. |

Tühikud ja väiketähed ei loe Peekis. Ei leia numbrit? Vaata [kuidas leida jälgimisnumber](guide:find-tracking-number) (inglise keeles). JRT jälgija leiab tellimuse ka müüja enda viitenumbri järgi, mis on sisestatud täpselt nii, nagu müüja selle kirjutas, koos sidekriipsudega.

**Link numbritega nime asemel.** JRT jälgija töötab paljal serveriaadressil üle tavalise HTTP, mitte veebidomeenil, ning Peek ei tea ühtegi teist JRT veebilehte. Lingil sellele on veebilehe nime asemel see numbriline aadress ja see sisaldab `trackIndex.htm`, `documentCode=` ning numbrit või viidet: võid selle Peeki kleepida nii, nagu see on. Peek ise jälgijale ei viita: tavalise HTTP link edastaks sinu numbri krüpteerimata.

## JRT jälgimisstaatuste selgitus

Paljud JRT read on hiina keeles, millele järgneb JRT enda ingliskeelne tekst, ja Peek esitab need tervikuna. Järjekorras, nagu pakk need saab:

| JRT ütleb | Mida see sulle tähendab | Peek näitab |
| --- | --- | --- |
| `货物电子信息已经收到` | „Kauba elektrooniline teave on kätte saadud“: müüja lõi tellimuse. Kirjutanud Hualei (华磊), JRT jälgija taga olev platvorm, mitte skaneering. | „Label created“ |
| `Shipment information received` | Saadetise andmed on jõudnud JRT-ni; keegi pole pakki veel skaneerinud. | „Label created“ |
| `到达收货点` | Saabunud JRT vastuvõtupunkti: esimene skaneering JRT käes. | „Received by carrier“ |
| `货物离开操作中心` | Pakk lahkus JRT operatsioonikeskusest. | „In transit“ |
| `深圳集散中心 已收货` | JRT sõlmpunkt Shenzhenis võttis paki vastu pärast operatsioonikeskusest lahkumist ja enne lendu. Peek näitab seda inglise keeles: „Received at the Shenzhen distribution center“. | „In transit“ |
| `货物打包完成，已发往航司` | Pakitud ja teel lennufirmasse enne lendu. Peek näitab seda inglise keeles: „Goods packed and sent to the airline“. | „In transit“ |
| `抵达航司已起飞` | Lennufirma käes ja lend on real nimetatud lennujaamast väljunud. Peek näitab „Arrived at the airline, flight departed“. | „In transit“ |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Üle antud lennujaamas, ootab lennu korraldamist. „Delivered“ tähendab lennujaamale, mitte sulle. | „In transit“ |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Eksporditoll Hiinas läbitud, ootab punktide kohal märgitud päeva lendu. | „In transit“ |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Lend on väljunud. | „In transit“ |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Maandunud. Kaubaaluseid võetakse enne tolli lahti. | „In transit“ |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | Sihtlennujaamas, ootab pealekorjet ja imporditollivormistust. | „At customs“ |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Sorteerimine selles lennujaamas on aeglane, nii et pealekorje hilineb, ja JRT on palunud seda kiirendada. Viivitus, mitte kadunud pakk. | Uut staatust pole: eelmine jääb alles |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Imporditollivormistus on käimas. | „At customs“ |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Tollist läbi ja veokiga teele saadetud. | „In transit“ |
| `已交服务商 Delivered to service provider` | Üle antud viimast etappi kohale toimetavale ettevõttele. Ei ole sulle kätte toimetatud. | „In transit“ |

Mõned read, mille JRT kirjutab ainult hiina keeles, ilmuvad Peekis inglise keeles, mida kasutavad teised ekspediitorid: `货物电子信息已经收到` kui „The electronic cargo information has been received“, `到达收货点` kui „Arrived at the receiving point“, `货物离开操作中心` kui „Goods leave the operation center“ ja `快件操作完成` kui „Shipment departed from facility“. Lennujaamarida, mis broneerib lennu, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, nimetab lennupäeva mõlemas pooles; Peek näitab seda kui „Goods delivered to airport“, kuna lend on veel ees. Veel kolm ainult hiinakeelset rida tulevad enne lendu, kõik „In transit“: `分拣包裹已出库` kui „Sorted parcel has left the warehouse“ (pärast operatsioonikeskust), `货物到达口岸，预计…号航班起飞` kui „Arrived at the port, booked on a flight“ (väljumissadamas, koos lennukuupäeva ja aastaga punktide kohal) ja `预计…号航班飞` kui „Booked on a flight“ (kuu.päev punktide kohal).

Euroopa liinil tulevad veel kolm hilisemat rida ainult hiina keeles ja Peek näitab neid inglise keeles, kõik „In transit“: `航班已抵达` kui „Flight has arrived“ (maandumine nimetatud Euroopa lennujaamas), `清关完成，中转德国中` kui „Customs cleared, in transit to Germany“ (tollivormistatud saabumislennujaamas, teel üleandmisele Saksamaal) ja `抵达德国，已交服务商` kui „Arrived in Germany, handed to the delivering carrier“ (üle antud kohaletoimetavale ettevõttele, nagu DHL; mitte kättetoimetamine sulle).

**Maanteed mööda läbi Kasahstani.** JRT maanteeliinil Euroopasse lahkub pakk Hiinast maismaad mööda lennu asemel viie ainult hiinakeelse reaga, mida Peek näitab inglise keeles, kõik „In transit“: `已装柜发车，待抵达新疆` kui „Loaded into a container and on its way to Xinjiang“ (pärast Shenzheni sõlmpunkti), `已抵达新疆，换装/报关，待出境` kui „Arrived in Xinjiang for transloading and export declaration, waiting to leave China“, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` kui „Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one“ (ootamine piiril, mitte kadunud pakk), `已出境，哈萨克斯坦阿拉木图` kui „Left China, Almaty, Kazakhstan“ (üle piiri Almatõs) ja `哈俄边境，待办理手续进入俄罗斯` kui „At the Kazakhstan–Russia border, awaiting the formalities to enter Russia“ (teel oleva riigi piir, mitte sinu riigi toll).

**Read ainult inglise keeles.** Teised JRT read tulevad ainult inglise keeles, kõik Peekis „In transit“, kui pole märgitud teisiti:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: teel lennule. `Domestic customs clearance completed` on Hiina eksporditoll, mitte sinu riigi toll.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: lennu broneerimine.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` või `Estimated arrival date is …`, kuupäevadega punktide kohal: lend on broneeritud.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: õhus.
- `Sorry, the second flight has been delayed and is expected to … land`: jätkulend hilineb pärast esimese väljumist; uus maandumispäev on punktide kohal.
- `During transportation to …`, sihtriigiga punktide kohal: teel sellesse riiki.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (lennufirma saabumisteade), `Dismantling and picking up goods in progress`: maandunud, enne tolli.
- `Customs clearance of the cargo is in progress` ja `Arrived at customs clearance warehouse` (tollilaos sihtriigis): „At customs“. Seejärel `Customs clearance completed` või `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` ja `The goods have been handed over to the carrier`: teel kohaletoimetava ettevõtte juurde või talle üle antud. Mitte kättetoimetamine sulle.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (JRT laos sihtriigis) ja `It has been handed over to the service provider.` (kohaletoimetavale ettevõttele, näiteks FedExile): pärast tolli, mitte esimene skaneering.
- `It has been transferred to the provider`: lennuliinil Hispaaniasse pärast vedu Hollandist, üle antud kohaletoimetavale ettevõttele. Mitte kättetoimetamine sulle ega esimene skaneering.
- `returned shipment has been received by processing center`: tagastatud pakk on tagasi JRT keskuses („Returned to sender“).

Ridades `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` ja `Sorry, the second flight has been delayed and is expected to … land` on kuupäevad kujul kuu.päev: `11.12` on 12. november.

**Kaldkriipsuga read.** Mõne paki puhul ühendab JRT hiina ja inglise keele kaldkriipsuga, kõik Peekis „In transit“: `预计…航班/Flight scheduled for …` (lend on broneeritud, selle päev mõlemas pooles), `航班已启运/Package in transit to destination country` (õhus), `航班已落地，拆板中/Package arrived at destination country` (maandunud, enne tolli) ja `货物已清关完成/Import customs clearance complete` (imporditoll läbitud, enne kohaletoimetava ettevõtte esimest skaneeringut). Enne neid on `国内清关完成` Hiina eksporditoll, mitte sinu riigi toll („In transit“). `预计配载航班…月…日,Expected flight on …`, komaga kaldkriipsu asemel, nimetab lennu, millele pakk laaditakse, päevaga mõlemas pooles (`11月11日` ja `November 11th` 11. novembri jaoks): lend on veel ees („In transit“) ja Peek ei pea seda päeva tarnekuupäevaks. `航班已起飞,The flight has taken off from the origin`, samuti komaga: lend on väljunud („In transit“).

**DHL-i ja FedExi read.** Euroopasse suundudes jätkub jälgija DHL-i skaneeringutega, valdavalt väiketähtedega: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL-il on sildi andmed: „Label created“), `shipment in transit to dhl` (teel DHL-i enne lendu: „In transit“), `A preferred location was designated as a reception option for this shipment.` (sinu valitud kättetoimetamiskoht, registreeritud ajal, mil pakk on veel teel DHL-i: ei muuda staatust), `The shipment has been posted by the sender at the retail outlet` (JRT andis paki üle Deutsche Posti punktis), `pick-up was successful.` (DHL võttis paki pärast JRT üleandmist peale, mitte sinu järeletulemine), `the shipment has been processed in the parcel center of origin` ja `loaded to movement / tour vehicle` („In transit“). Kopeeritakse ka hilisemaid DHL-i ridu: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` ja `The shipment is being prepared for delivery in the delivery depot` (depoo valmistab ringi ette, mis pole veel väljunud), kõik „In transit“; `The shipment has been loaded onto the delivery vehicle` (DHL-i kulleriringil: „Out for delivery“); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` või `The recipient was not present. Please find more information here.` (kohaletoimetamine ebaõnnestus, esimese ja viimase sõnastuse puhul polnud kedagi kohal; „Please find more information here“ on DHL-i abilingi tekst) ja `not delivered-bad address` (juht ei leidnud aadressi), kõik „Delivery attempted“; `held for consignee collection` (jäetud väljastuspunkti) ja `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (jäetud pakipoodi või jaemüügipunkti sulle järeletulemiseks), mõlemad „Ready for pickup“; `shipment will be returned to origin-not ordered` (keelduti kui tellimata) ja `shipment will be returned to origin-bad address` (saadetakse tagasi, sest aadressi ei leitud), mõlemad „Returned to sender“; ja `the shipment has been successfully delivered` („Delivered“, või „Returned to sender“, kui see järgneb tagastusreale, sest pakk on siis tagasi saatja käes). Mõned pakid algavad selle asemel reaga `Shipment information sent to FedEx`: sildi andmed läksid FedExile, kes toimetab kohale viimase etapi („Label created“). Jälgija kopeerib seejärel FedExi ingliskeelseid skaneeringuid, nagu `Arrived at FedEx hub`, `Departed FedEx hub` ja `On the way`, kõik „In transit“. FedExi `Delivery option requested, hold request received - check back later for shipment status` tähendab, et saaja palus FedExil pakki hoida ja FedEx sai taotluse kätte; pakk on endiselt „In transit“.

**JRT ja UPS-i read Ameerika Ühendriikidesse.** Ameerika Ühendriikide liinil kirjutab JRT ainult hiina keeles ja Peek näitab tema ridu inglise keeles, kõik „In transit“: `…号航班`, kuu ja päevaga punktide kohal (`10/22号航班` on 22. oktoober), kui „Booked on a flight“; `航班已飞` kui „Flight has flown“; `航班抵达` kui „Flight has arrived“; `提货中` kui „Picking up the goods“ (lennujaamas pärast maandumist ja enne tolli); `清关完成，已提货，待交仓` kui „Customs clearance completed, goods picked up, awaiting hand-over to the warehouse“; ja `已交仓` kui „Handed over to the warehouse“, kohaletoimetava ettevõtte lattu enne UPS-i esimest keskuseskaneeringut. Jälgija kopeerib seejärel UPS-i hiinakeelseid skaneeringuid, mida Peek näitab UPS-i enda inglise keeles: `发件人已创建标签，但是 UPS 尚未收到包裹。` („Shipper created a label, UPS has not received the package yet.“: „Label created“); `等待递送至 UPS Access Point? 地点。` („Awaiting delivery to a UPS Access Point location.“, UPS-i märge, et pakk läheb UPS Access Pointi, mis võib ilmuda enne JRT esimest skaneeringut; jälgija kirjutab UPS-i registreeritud kaubamärgi tähise küsimärgina), mis ei muuda staatust; `抵达设施` („Arrived at Facility“), `离开设施` („Departed from Facility“), `UPS 设施处理` („Processing at UPS Facility“) ja `已提取` („Picked Up“, UPS-i keskuste skaneeringute vahel, mitte sinu järeletulemine), kõik „In transit“; `已装上递送车辆` („Loaded on Delivery Vehicle“) ja `准备今天递送` („Out For Delivery Today“), „Out for delivery“; ning `已递送` („Delivered“).

**J&T Express Mexico read Mehhikosse.** JRT Mehhiko liinil kopeerib jälgija pärast tolli J&T Express Mexico hispaaniakeelseid ridu koos linna ja J&T punktiga `【】` sulgudes (siin `【…】`), kõik Peekis „In transit“ kuni kulleriringini: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (määratud J&T kuller võttis tollitud paki peale: vaheetapp teekonnal, mitte esimene skaneering ega sinu järeletulemine; JRT jälgija võib näidata märki `¡` kui `?` ja järgneda võib J&T telefoninumber), seejärel `【…】Tu envío ha llegado a【…】` (jõudis J&T punkti) ja `【…】Tu envío ha salido de【…】con destino a【…】` (lahkus ühest J&T punktist järgmisse). Kui pakk on jõudnud kohaletoimetavasse J&T punkti, tähendab `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.`, et J&T kuller on teel sinu aadressile: „Out for delivery“ (lausele võib järgneda lisatekst).

Euroopa liinil on JRT enda read Pekingi aja järgi: sealne 17:00 on talvel 09:00 Londonis ja 10:00 Berliinis. Kopeeritud DHL-i read on selle asemel DHL-i kohaliku aja järgi: need, mis algavad sõnadega `The shipment …`, `The international shipment …`, `the instruction data …` või `A preferred location …`, veo-/marsruudisõiduki read, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` ja `shipment will be returned to origin …`. Peek loeb sellise rea, mis nimetab linna Saksamaal või sihtriigis, selle linna aja järgi. Ilma linnata (riigikood rea kõrval ei nimeta linna) loeb ta sildiandmeid ning ridu lähtepostikeskuse, ekspordipostikeskuse ja veo kohta sihtriiki Saksamaa aja järgi ning ülejäänuid sihtriigi aja järgi (Saksamaa aja järgi, kui JRT kirje ei nimeta sihtriiki). Peek loeb kopeeritud UPS-i skaneeringuid ja iga Ameerika Ühendriikidesse paigutatud rida nende koha kohaliku aja järgi (UPS-i Access Pointi märget ainult siis, kui see nimetab koha USA-s). Kopeeritud J&T Express Mexico read on J&T México kella järgi, 14 tundi Pekingist taga, ja Peek loeb neid nii, samas kui JRT enda read sellel marsruudil jäävad Pekingi ajale.

## Kes toimetab kohale JRT pakid

**Euroopasse** lõpevad JRT liinid DHL-i juures, välja arvatud tema FedExi liin Iirimaale (allpool), liin Hispaaniasse, mis lõpeb CTT Expressi juures, ja liin Poolasse, mis lõpeb InPosti juures. DHL-i liinidel annab JRT paki üle Deutsche Posti punktis ja tema jälgija kopeerib DHL-i skaneeringuid. Kui JRT on paki üle andnud, hoiab tema kirje JRT numbri asemel DHL-i numbrit, kuigi endiselt mitte liini nime. Kui Peek tunneb ära, et number on DHL-i oma, näitab ta „Delivery with DHL“ koos numbriga (või „Announced to DHL, not received yet“, kuni DHL-il on ainult paki eelteade ilma enda skaneeringuta) ja läheb üle DHL-i enda jälgimisele, kui DHL on paki skaneerinud (rohkem allpool). Kui mitte, küsi müüjalt DHL-i numbrit: DHL-i jälgimine jälgib pakki kohaletoimetamiseni (numbrite ja staatuste kohta vaata [DHL Paket](carrier:dhl)). Hispaania liinil tähendab `En tránsito internacional. Pendiente de recepción en CTT Express`, et CTT Expressile on öeldud, et pakk tuleb, aga tal pole seda veel käes („In transit“).

**Imporditasud EL-is.** JRT lennuliinidel läbib pakk imporditolli lennujaamas, kus lend maandub (ülaltoodud „At customs“ read). Alates 1. novembrist 2026 küsib EL väljastpoolt EL-i internetist ostetud kaupadelt €2 käitlustasu ühe tooteliigi kohta; kes seda sinult koos käibemaksu või tollimaksuga küsib, on kirjas lehel [tollis kinni peetud pakid](guide:customs) (inglise keeles).

**Ameerika Ühendriikidesse** lõpevad JRT liinid UPS-i juures: JRT annab paki üle kohaletoimetava ettevõtte laos (`已交仓`) ja tema jälgija kopeerib UPS-i skaneeringuid kohaletoimetamiseni.

**Mehhikosse** lõpeb JRT liin J&T Express Mexico juures, mille hispaaniakeelseid skaneeringuid tema jälgija kopeerib (ülal).

**FedExi liinil Iirimaale**, mille tootenimi sisaldab FedExi, annab JRT paki üle FedExile ja tema kirje hoiab seejärel JRT numbri asemel FedExi numbrit. Kui see number vastab ühele FedExi kujule, näitab Peek „Delivery with FedEx“ koos numbriga (või „Announced to FedEx, not received yet“, kuni FedExil on ainult eelteade) ja läheb üle FedExi enda jälgimisele, kui FedEx on paki skaneerinud, nagu DHL-i puhul (rohkem allpool). Alati kui kohale toimetab FedEx ja Peek ei näita FedExi numbrit, küsi müüjalt FedExi numbrit ja jälgi seda lehel [FedEx](carrier:fedex).

**Mujal** Peek ei tea, kes JRT pakid kohale toimetab. Küsi müüjalt, milline ettevõte su tellimuse kohale toob ja millise numbri all: kättetoimetamiskatsed, väljastuspunktid ja hoiutähtajad järgivad tolle ettevõtte reegleid. Küsitakse imporditasusid? Vaata [tollis kinni peetud pakid](guide:customs) (inglise keeles).

## JRT pakk ei saabu või jälgimine seisab

**Ainult esimesed read.** `货物电子信息已经收到`, `Shipment information received` või ainult DHL-i või FedExi sildirida tähendavad, et müüja broneeris paki, aga keegi pole seda skaneerinud. Kui mõne päeva pärast midagi ei järgne, küsi müüjalt, kas see tõesti saadeti teele.

**Lennu ootamine.** Lennurida annab päeva, milleks lend on broneeritud, ja `航班延误，预计…号飞出 Flight delayed, estimated departure on …` uue päeva. Kui see päev möödub ilma väljumisreata, anna müüjale teada.

**Mitte midagi pärast `已交服务商`, `Delivery to final service provider` või `已交仓`.** JRT osa on tehtud. Kui tema jälgija ei kopeeri DHL-i, UPS-i, FedExi või J&T Express Mexico skaneeringuid ega Peek näita DHL-i või FedExi numbrit, on järgmised sammud kohaletoimetava ettevõtte jälgimises: küsi seda numbrit müüjalt. Rohkem lehtedel [miks jälgimine enam ei uuene](guide:tracking-not-updating) (inglise keeles) ja [paki jälgimine Hiinast](guide:tracking-from-china) (inglise keeles).

**Midagi ei leitud.** Tundmatu numbri korral näitab JRT jälgija üht tulemust numbriga viiteveerus ja kõiki teisi veerge tühjana. Peek loeb selle vastuse mitteleituks: ta näitab „Waiting for JRT“ ja kaks päeva hiljem „Check the tracking number“. Võrdle numbrit müüja sõnumiga märk-märgilt.

**Aadressi ei leitud.** Pärast rida `not delivered-bad address` kontrolli oma tellimuse aadressi ja anna kohe müüjale teada. Kui järgneb `shipment will be returned to origin-bad address`, läheb pakk tagasi: küsi müüjalt raha tagastamist või uut pakki.

**Kohale toimetatud, aga midagi ei tulnud.** Kättetoimetamisskaneering on kohaletoimetava ettevõtte, mitte JRT oma: küsi tollelt ettevõttelt, seejärel anna müüjale teada. Rohkem lehel [kohale toimetatud, aga kätte saamata](guide:delivered-not-received) (inglise keeles).

**Kadunud või tagastatud.** Müüja broneeris paki JRT-s, seega küsi raha tagastamist või uut pakki müüjalt või platvormilt. Vaata [kadunud pakid](guide:lost-parcel) (inglise keeles) ja [saatjale tagastatud](guide:returned-to-sender) (inglise keeles).

## JRT kontaktnumber ja klienditeenindus

Seisuga 29. oktoober 2026 ei leidnud Peek JRT kontaktandmeid: ta ei tea peale jälgija ühtegi ettevõtte veebilehte ega saajatele mõeldud telefoninumbrit, e-posti või aadressi. Müüja broneeris paki JRT-s ja temalt tuleb tellimuse kohta küsida — ning platvormilt, kui müüja ei vasta.

## Jälgi JRT pakki Peekiga

[Peek](/) tunneb JRT numbri ära selle kuju järgi: `JRT`, kümme numbrit ja `MM`, mida ükski teine vedaja tema kataloogis ei kasuta, samuti lingi järgi JRT jälgijale (ülal). Kuueteistkümne numbriga `UP`-viite puhul küsib Peek JRT jälgijalt, kas see seda tunneb, ja valib JRT, kui tunneb. Ühelgi teisel viitel pole kindlat kuju: kleebi see siiski, sest Peek jälgib üle 4500 vedaja, seejärel vajuta „Change“ ja vali JRT (ka `今日通` või `Jinritong` sisestamine leiab selle) või kasuta juba lisatud pakil „Change carrier“. Kui jälgid viidet, näitab Peek seejärel JRT numbrit jaotises „JRT tracks this as“, kuni JRT annab paki üle ja tema kirje hoiab selle asemel DHL-i või FedExi numbrit. Peek jätab aga sidekriipsud ära, nii et sidekriipsudega viidet Peeki kaudu ei leita: küsi müüjalt `JRT…MM` numbrit.

Peek näitab staatust, iga rida selle kohaga ning sihtriiki, kui JRT kirje selle annab, lähtudes ridadest, mitte kirje kokkuvõttest. Kellaaegu loetakse Pekingi aja järgi, välja arvatud teise kellaga ridadel (ülal), ja näidatakse sinu seadme ajavööndis. Peek peab kinni rea, mis on kirjutatud enam kui kaksteist tundi enne sellel näidatud aega, või enam kui kuus tundi enne seda samal sekundil sellise reaga, samuti iga rea, mille kuupäev on pärast kontrolli. Ajalugu avaneb siis reaga „Other sites may show more steps, but they’re only predictions.“ kuni paki kohaletoimetamise või tagastamiseni, ja „Show them“ loetleb need read hallina, igaühe koos „Predicted for“ ja selle päevaga. Selline rida ei loe kunagi skaneeringuna: see ei muuda staatust ega saada teavitust. Peek jätab välja nimed, aadressi, postiindeksid, kaalu, tasud, allkirja ja kättetoimetamistõendi ega näita eeldatavat tarnekuupäeva: JRT ei anna ühtegi.

Ameerika Ühendriikidesse jälgib Peek pakke JRT jälgijas koos kopeeritavate UPS-i skaneeringutega, välja arvatud juhul, kui JRT kirje sisaldab kohaletoimetava vedaja enda numbrit, nagu UPS-i `1Z…`: siis läheb Peek üle tollele vedajale, nagu teiste allolevate numbrite puhul. Euroopasse, kui JRT kirjes on number, mille Peek tunneb ära DHL-i omana, küsib Peek ka DHL-ilt ja läheb üle DHL-i jälgimisele, kui DHL näitab vähemalt sama värsket skaneeringut kui JRT viimane, hoides JRT skaneeringud ajaloos alles; seni jääb ta JRT jälgijasse koos kopeeritavate DHL-i skaneeringutega. FedExi liinil Iirimaale teeb Peek sama FedExiga, kui JRT kirjes on ühe FedExi kujuga number. Peek annab paki üle ka [Swiss Postile](carrier:swiss-post), kui kirje nimetab Swiss Posti liini ja numbrit Šveitsi või Liechtensteini minevale pakile. Kui kirjes on JRT numbri asemel mõni muu number, küsib Peek sihtriigi postilt, kui see on rahvusvaheline postinumber (kaks tähte, üheksa numbrit, kaks tähte), muidu ainsalt vedajalt, kelle numbrikujule see kindlalt vastab, ja läheb samamoodi üle. Mis tahes muu müüjalt saadud tarnefirma numbri lisa eraldi pakina.

Kui hoiad paki lahti või selle tarnepäeval sisselülitatud teavitustega, kontrollib Peek kuni iga 10 minuti järel; muidu kord tunnis, nagu ta igal juhul teeb pärast JRT vaikimist (12 tundi esimestel ridadel või kaks päeva ilma uuteta). Kui pakk on olekus „Out for delivery“, kontrollib Peek kuni iga 2 minuti järel alates kella 06:00-st kohaliku aja järgi ringi päeval, kuni JRT või üle võtnud vedaja ise vastab (iga 5 minuti järel, kui tolle vedaja päring vajab brauserit, nagu DHL-il, FedExil ja UPS-il võib juhtuda). Jälgimisteenuste kaudu kord tunnis, iga 3 tunni järel pärast vaikset päeva ja kuni iga 15 minuti järel tarnepäeval samal tingimusel. Pärast üleandmist vedajale, kes määrab oma tempo, järgib Peek seda ka ringi päeval. Euroopa liinil seab selle staatuse kopeeritud DHL-i rida `The shipment has been loaded onto the delivery vehicle` (pärast üleandmist uue vedaja enda jälgimine), USA liinil kopeeritud UPS-i read `已装上递送车辆` ja `准备今天递送` ning Mehhiko liinil J&T Express Mexico `…está en camino a tu domicilio.`. Ta saab teavitada sind iga skaneeringu, ainult oluliste sammude või „Delivery only“ korral. „Important steps“ (kohaletoimetamine, järeletulemine, toll, ebaõnnestunud katsed ja tagastused) teavitab sind JRT „At customs“ ridadest ja reast `returned shipment has been received by processing center`, kopeeritud DHL-i kulleriringi, ebaõnnestunud katse, väljastuspunkti, kohaletoimetamise ja tagastuse ridadest, kopeeritud UPS-i kulleriringi ja kohaletoimetamise ridadest ning J&T Express Mexico kopeeritud reast `…está en camino a tu domicilio.`, mitte aga JRT lendudest, ridadest `已交服务商` või `已交仓`. Peek ei saa sinu eest JRT ega müüjaga ühendust võtta.

## Küsimused JRT jälgimise kohta

### Mis on JRT (今日通 / Jinritong) ja kuidas JRT…MM number välja näeb?

JRT on `厦门今日通商贸有限公司` (Xiamen Jinritong), ekspediitor Xiamenis Hiinas. Tema saatelehtedel on 15 märki (`JRT`, kümme numbrit ja `MM`; üheksa numbrit tähendab puuduvat numbrit) ja tema jälgija töötab Hualei (华磊) platvormil.

### Miks ütleb JRT „delivered“, kuigi mu pakk pole kohale jõudnud?

JRT ingliskeelsete tõlgete tõttu: `Cargo delivered to airport` tähendab, et JRT andis paki lennule üle, ning `Delivered to service provider` või `Delivery to final service provider` tähendavad üleandmist kohalikule vedajale. Kumbki ei tähenda kättetoimetamist sulle ja Peek hoiab need olekus „In transit“.

### Kes toimetab kohale JRT pakid Euroopas, USA-s ja Mehhikos?

Euroopasse annavad enamik JRT liine üle DHL-ile (Hispaania liinil CTT Expressile, Poolas InPostile ja FedExi liinil Iirimaale FedExile). Ameerika Ühendriikidesse annab JRT üle UPS-ile ja Mehhikosse ettevõttele J&T Express Mexico. Mujal küsi müüjalt, milline ettevõte kohale toob, ja selle numbrit.

### Kas Hiinast tulevatele JRT pakkidele kehtivad EL-i tollitasud?

Väljastpoolt EL-i saadetud veebitellimustele kehtib alates 1. novembrist 2026 Euroopa Komisjoni €2 liidu käitlustasu ühe tooteliigi kohta lisaks kohalduvale tolli- või käibemaksule; kuidas vedajad seda koguvad, vaata lehelt [tollis kinni peetud pakid](guide:customs) (inglise keeles).

### Kuidas ma saan JRT-ga kinni jäänud või kadunud paki asjus ühendust võtta?

Võta ühendust müüja või platvormiga, kust tellisid — müüja broneeris saadetise JRT-s. Lisaks tavalise HTTP jälgijale ei leidnud Peek JRT kohta veebilehte, telefoninumbrit ega saajatele mõeldud e-posti aadressi.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – ettevõtte nimi ja initsiaalid, Hualei platvorm, jälgija paljal aadressil üle tavalise HTTP, selle lingid ja avaldamata link, JRT…MM ja UP numbrikujud, täht O pärast JRT loetuna JRT-na, otsing numbri või sidekriipsudega viite järgi, ridade sõnastused ja etapid, inglise keel ainult hiinakeelsetele ridadele, ainult hiinakeelsed read Euroopasse alates maandumisest kuni üleandmiseni Saksamaal, kopeeritud DHL-i read ja Deutsche Posti punkt, USA liin ja kopeeritud UPS-i read kohaliku aja järgi, FedExi liin ja selle kopeeritud skaneeringud, DHL-i või FedExi number kirjes pärast üleandmist, üleandmine DHL-ile ja Iirimaa FedExi liinil FedExile, Swiss Posti üleandmine, Pekingi aeg ja DHL-i kohalik aeg kopeeritud ridadele nimetatud linna järgi, vastus tundmatu numbri korral, mida Peek näitab, kinni peab ja välja jätab, DHL-i vale aadressi read, maanteeliin läbi Xinjiangi ja Kasahstani, hilinenud lend, CTT Expressi teade, kopeeritud J&T Express Mexico read Mehhikosse ja México aeg, lõpetatud tollivormistus sihtkohas ning DHL-i saabumise, impordipakikeskuse ja kulleriauto read (9. november), DHL-i ebaõnnestunud kättetoimetamise ja ParcelShopi read koos abilingi tekstiga (10. november), laaditava lennu rida (13. november), Kasahstani–Venemaa piir maanteeliinil, üleandmine pakkujale Hispaania lennuliinil ja UPS-i Access Pointi märge (14. november)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – €2 liidu käitlustasu alates 1. novembrist 2026
:::
