---
title: JRT sledovanie: čísla JRT…MM, letecké skeny a DHL
description: Sledujte zásielku JRT (今日通, Jinritong) z čínskeho Sia-menu: čísla JRT…MM, čínske a anglické skeny letov, odovzdanie DHL/UPS/FedEx/CTT a kontakt.
slug: jrt-sledovanie-zasielok
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) je cezhraničný zasielateľ v čínskom meste Sia-men, ktorého sledovacie čísla majú tvar `JRT`, desať číslic a `MM`. Vložte svoje číslo `JRT…MM` do poľa vyššie a sledujte zásielku z Číny cez odlet, dovozné colné konanie a odovzdanie na poslednú míľu: sledovač JRT kopíruje skeny DHL do Európy, UPS do USA a J&T Express Mexico do Mexika, zatiaľ čo linky do Španielska a Poľska končia u CTT Express a InPost a jeho linka FedEx do Írska u FedEx.

## Sledovacie číslo JRT: ako vyzerá

Vlastné nákladné listy JRT tvoria znaky JRT, desať číslic a MM — spolu 15 znakov; JRT sú iniciály 今日通. S vymyslenými číslicami:

| Číslo | Čo to je |
| --- | --- |
| `JRT0000000000MM` | JRT, desať číslic a MM: nákladný list JRT. |
| `JRT000000000MM` | Len deväť číslic: nie je to tvar JRT. Skontrolujte, či nechýba číslica. |
| `JRTO0000000000MM` | Písmeno O za JRT: Peek ho číta ako `JRT0000000000MM`, jedinú podobu, ktorú sledovač JRT pozná. |
| `UP0000000000000000` | UP a šestnásť číslic: referencia odosielateľa, ktorá dokáže nájsť objednávku JRT. Nič nenasvedčuje tomu, že ju používajú len odosielatelia JRT. |
| `RR000000005CN` | Dve písmená, deväť číslic a CN: číslo [China Post](carrier:china-post), nie JRT. |

Medzery a malé písmená v Peeku nezavážia. Neviete číslo nájsť? Pozrite si [ako nájsť sledovacie číslo](guide:find-tracking-number). Sledovač JRT nájde objednávku aj podľa vlastnej referencie predajcu, zadanej presne tak, ako ju predajca napísal, vrátane pomlčiek.

**Odkaz s číslami namiesto názvu.** Sledovač JRT beží na holej adrese servera cez nešifrovaný protokol HTTP, nie na webovej doméne, a Peek nepozná žiadny iný web JRT. Odkaz naň má túto číselnú adresu tam, kde býva názov webu, a obsahuje `trackIndex.htm`, `documentCode=` a číslo alebo referenciu: môžete ho vložiť do Peeku tak, ako je. Samotný Peek na sledovač neodkazuje, pretože odkaz cez čisté HTTP by prenášal vaše číslo nešifrovane.

## Vysvetlenie stavov sledovania JRT

Mnohé riadky JRT sú v čínštine nasledovanej vlastnou angličtinou JRT a Peek ich cituje celé. V poradí, v akom ich zásielka dostáva:

| JRT píše | Čo to znamená pre vás | Peek zobrazuje |
| --- | --- | --- |
| `货物电子信息已经收到` | „The electronic cargo information has been received“: predajca vytvoril objednávku. Zapisuje platforma Hualei (华磊), na ktorej beží sledovač JRT, nie sken. | „Label created“ |
| `Shipment information received` | Údaje zásielky dorazili do JRT; zásielku ešte nikto nenaskenoval. | „Label created“ |
| `到达收货点` | Dorazilo na príjmové miesto JRT: prvý sken v rukách JRT. | „Received by carrier“ |
| `货物离开操作中心` | Zásielka opustila prevádzkové centrum JRT. | „In transit“ |
| `深圳集散中心 已收货` | Uzol JRT v Šen-čene prevzal zásielku po opustení prevádzkového centra a pred letom. Peek to zobrazuje po anglicky: „Received at the Shenzhen distribution center“. | „In transit“ |
| `货物打包完成，已发往航司` | Zabalené a na ceste k leteckej spoločnosti pred odletom. Peek to zobrazuje po anglicky: „Goods packed and sent to the airline“. | „In transit“ |
| `抵达航司已起飞` | U leteckej spoločnosti a let odletel z letiska uvedeného v riadku. Peek zobrazuje „Arrived at the airline, flight departed“. | „In transit“ |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Odovzdané na letisku, čaká na let. „Delivered“ znamená na letisko, nie vám. | „In transit“ |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Prepustené na vývoz v Číne, čaká na let v deň uvedený namiesto bodiek. | „In transit“ |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Let odletel. | „In transit“ |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Pristálo. Palety sa rozoberajú pred colnicou. | „In transit“ |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | Na cieľovom letisku, čaká na vyzdvihnutie a dovoznú colnicu. | „At customs“ |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Triedenie na letisku je pomalé, takže vyzdvihnutie mešká a JRT požiadalo o urýchlenie. Ide o zdržanie, nie o stratenú zásielku. | Žiadny nový stav: ostáva predošlý |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Prebieha dovozné colné konanie. | „At customs“ |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Prešlo colnicou a pokračuje kamiónom. | „In transit“ |
| `已交服务商 Delivered to service provider` | Odovzdané spoločnosti, ktorá doručuje poslednú etapu. Nie je to doručenie vám. | „In transit“ |

Niektoré riadky, ktoré JRT píše iba po čínsky, Peek zobrazuje v angličtine, ktorú pre ne používajú iní zasielatelia: `货物电子信息已经收到` ako „The electronic cargo information has been received“, `到达收货点` ako „Arrived at the receiving point“, `货物离开操作中心` ako „Goods leave the operation center“ a `快件操作完成` ako „Shipment departed from facility“. Letiskový riadok rezervujúci let, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, uvádza deň letu v oboch poloviciach; Peek ho zobrazuje ako „Goods delivered to airport“, keďže let sa ešte len uskutoční. Pred letom prichádzajú ďalšie tri čisto čínske riadky, všetky „In transit“: `分拣包裹已出库` ako „Sorted parcel has left the warehouse“ (po prevádzkovom centre), `货物到达口岸，预计…号航班起飞` ako „Arrived at the port, booked on a flight“ (v prístave odletu, s dátumom letu vrátane roka na mieste bodiek) a `预计…号航班飞` ako „Booked on a flight“ (mesiac.deň na mieste bodiek).

Na linke do Európy chodia čisto po čínsky aj tri neskoršie riadky a Peek ich zobrazuje po anglicky, všetky „In transit“: `航班已抵达` ako „Flight has arrived“ (pristátie na menovanom európskom letisku), `清关完成，中转德国中` ako „Customs cleared, in transit to Germany“ (preclené na príletovom letisku, na ceste k odovzdaniu v Nemecku) a `抵达德国，已交服务商` ako „Arrived in Germany, handed to the delivering carrier“ (odovzdané doručujúcej spoločnosti, napríklad DHL; nie doručenie vám).

**Cestnou trasou cez Kazachstan.** Na cestnej linke JRT do Európy opúšťa zásielka Čínu po súši namiesto letu, s piatimi čisto čínskymi riadkami, ktoré Peek zobrazuje po anglicky, všetky „In transit“: `已装柜发车，待抵达新疆` ako „Loaded into a container and on its way to Xinjiang“ (po uzle v Šen-čene), `已抵达新疆，换装/报关，待出境` ako „Arrived in Xinjiang for transloading and export declaration, waiting to leave China“, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` ako „Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one“ (čakanie na hranici, nie stratená zásielka), `已出境，哈萨克斯坦阿拉木图` ako „Left China, Almaty, Kazakhstan“ (za hranicou, v Almaty) a `哈俄边境，待办理手续进入俄罗斯` ako „At the Kazakhstan–Russia border, awaiting the formalities to enter Russia“ (hranica tranzitnej krajiny, nie colnica vašej krajiny).

**Riadky iba v angličtine.** Ďalšie riadky JRT prichádzajú iba po anglicky, v Peeku všetky „In transit“, ak nie je uvedené inak:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: na ceste k letu. `Domestic customs clearance completed` je čínska vývozná colnica, nie colnica vašej krajiny.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: rezervovanie letu.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` alebo `Estimated arrival date is …`, s dátumami na mieste bodiek: let je rezervovaný.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: vo vzduchu.
- `Sorry, the second flight has been delayed and is expected to … land`: nadväzujúci let mešká po odlete prvého; nový deň pristátia je na mieste bodiek.
- `During transportation to …`, s cieľovou krajinou na mieste bodiek: na ceste do tej krajiny.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (oznámenie o prílete od leteckej spoločnosti), `Dismantling and picking up goods in progress`: pristálo, pred colnicou.
- `Customs clearance of the cargo is in progress` a `Arrived at customs clearance warehouse` (v colnom sklade cieľovej krajiny): „At customs“. Potom `Customs clearance completed` alebo `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` a `The goods have been handed over to the carrier`: na ceste k doručujúcej spoločnosti alebo odovzdané jej. Nie je to doručenie vám.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (v sklade JRT v cieľovej krajine) a `It has been handed over to the service provider.` (doručujúcej spoločnosti, napríklad FedEx): po colnici, nie prvý sken.
- `It has been transferred to the provider`: na leteckej linke do Španielska, po preprave z Holandska, odovzdané doručujúcej spoločnosti. Nie je to doručenie vám ani prvý sken.
- `returned shipment has been received by processing center`: vrátená zásielka je späť v centre JRT („Returned to sender“).

V riadkoch `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` a `Sorry, the second flight has been delayed and is expected to … land` sú dátumy v tvare mesiac.deň: 11.12 znamená 12. novembra.

**Riadky s lomkou.** Pri niektorých zásielkach JRT spája čínštinu a angličtinu lomkou, v Peeku všetky „In transit“: `预计…航班/Flight scheduled for …` (let je rezervovaný, jeho deň je v oboch poloviciach na mieste bodiek), `航班已启运/Package in transit to destination country` (vo vzduchu), `航班已落地，拆板中/Package arrived at destination country` (pristálo, pred colnicou) a `货物已清关完成/Import customs clearance complete` (prešlo dovoznou colnicou, pred prvým skenom doručujúcej spoločnosti). Pred nimi je `国内清关完成` čínska vývozná colnica, nie colnica vašej krajiny („In transit“). `预计配载航班…月…日,Expected flight on …`, s čiarkou namiesto lomky, uvádza let, na ktorý sa má zásielka naložiť, s dňom v oboch poloviciach na mieste bodiek (`11月11日` a `November 11th` pre 11. novembra): let sa ešte len uskutoční („In transit“) a Peek tento deň neberie ako dátum doručenia. `航班已起飞,The flight has taken off from the origin`, taktiež s čiarkou: let odletel („In transit“).

**Riadky DHL a FedEx.** Do Európy pokračuje sledovač skenmi DHL, zväčša malými písmenami: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL má údaje štítku: „Label created“), `shipment in transit to dhl` (na ceste do DHL pred letom: „In transit“), `A preferred location was designated as a reception option for this shipment.` (miesto, ktoré ste zvolili pre doručenie, zaznamenané kým je zásielka ešte na ceste do DHL: nemení stav), `The shipment has been posted by the sender at the retail outlet` (JRT podalo zásielku na pobočke Deutsche Post), `pick-up was successful.` (DHL vyzdvihlo zásielku po odovzdaní od JRT, nie vyzdvihnutie vami), `the shipment has been processed in the parcel center of origin` a `loaded to movement / tour vehicle` („In transit“). Kopírujú sa aj neskoršie riadky DHL: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` a `The shipment is being prepared for delivery in the delivery depot` (depo pripravuje rozvoz, ktorý ešte nevyrazil), všetky „In transit“; `The shipment has been loaded onto the delivery vehicle` (na rozvozovej trase DHL: „Out for delivery“); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` alebo `The recipient was not present. Please find more information here.` (doručenie zlyhalo, pričom pri prvej a poslednej formulácii nikto nebol doma; „Please find more information here“ je text odkazu na pomoc DHL) a `not delivered-bad address` (vodič nenašiel adresu), všetky „Delivery attempted“; `held for consignee collection` (uložené na výdajnom mieste) a `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (pripravené v ParcelShope alebo predajni na vyzdvihnutie), obe „Ready for pickup“; `shipment will be returned to origin-not ordered` (odmietnuté ako neobjednané) a `shipment will be returned to origin-bad address` (vracia sa, lebo sa nenašla adresa), obe „Returned to sender“; a `the shipment has been successfully delivered` („Delivered“, alebo „Returned to sender“, keď nasleduje po riadku o vrátení, keďže zásielka dorazila späť k odosielateľovi). Niektoré zásielky namiesto toho otvára `Shipment information sent to FedEx`: údaje štítku odišli do FedEx, ktorý doručuje poslednú etapu („Label created“). Sledovač potom kopíruje skeny FedEx v angličtine, ako `Arrived at FedEx hub`, `Departed FedEx hub` a `On the way`, všetky „In transit“. Riadok FedEx `Delivery option requested, hold request received - check back later for shipment status` znamená, že príjemca požiadal FedEx o podržanie zásielky a FedEx žiadosť prijal; zásielka je naďalej „In transit“.

**Riadky JRT a UPS do Spojených štátov.** Na linke do USA píše JRT iba po čínsky a Peek zobrazuje jej riadky po anglicky, všetky „In transit“: `…号航班`, s mesiacom a dňom letu na mieste bodiek (`10/22号航班` je 22. októbra), ako „Booked on a flight“; `航班已飞` ako „Flight has flown“; `航班抵达` ako „Flight has arrived“; `提货中` ako „Picking up the goods“ (na letisku po pristátí a pred colnicou); `清关完成，已提货，待交仓` ako „Customs clearance completed, goods picked up, awaiting hand-over to the warehouse“; a `已交仓` ako „Handed over to the warehouse“, teda skladu doručujúcej spoločnosti pred prvým skenom zariadenia UPS. Sledovač potom kopíruje skeny UPS v čínštine, ktoré Peek zobrazuje vlastnou angličtinou UPS: `发件人已创建标签，但是 UPS 尚未收到包裹。` („Shipper created a label, UPS has not received the package yet.“: „Label created“); `等待递送至 UPS Access Point? 地点。` („Awaiting delivery to a UPS Access Point location.“, poznámka UPS, že zásielka má ísť na UPS Access Point, čo sa môže objaviť ešte pred prvým skenom JRT; sledovač zapisuje znak registrovanej ochrannej známky UPS ako otáznik), ktorá stav nemení; `抵达设施` („Arrived at Facility“), `离开设施` („Departed from Facility“), `UPS 设施处理` („Processing at UPS Facility“) a `已提取` („Picked Up“, medzi skenmi zariadení UPS, nie vyzdvihnutie vami), všetky „In transit“; `已装上递送车辆` („Loaded on Delivery Vehicle“) a `准备今天递送` („Out For Delivery Today“), „Out for delivery“; a `已递送` („Delivered“).

**Riadky J&T Express Mexico do Mexika.** Na linke JRT do Mexika kopíruje sledovač po colnici riadky J&T Express Mexico v španielčine, s mestom a prevádzkou J&T v zátvorkách 【】 (tu uvedené ako 【…】), v Peeku všetky „In transit“ až po rozvoz: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (kuriér J&T, menovaný na mieste bodiek, vyzdvihol preclenú zásielku: krok na ceste, nie prvý sken zásielky ani vyzdvihnutie vami; sledovač JRT môže zobraziť ¡ ako ? a môže nasledovať telefónne číslo J&T), potom `【…】Tu envío ha llegado a【…】` (dorazila do prevádzky J&T) a `【…】Tu envío ha salido de【…】con destino a【…】` (opustila jednu prevádzku J&T smerom k ďalšej). Keď zásielka dorazí do doručujúcej prevádzky J&T, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` znamená, že kuriér J&T, menovaný na mieste bodiek, je na ceste na vašu adresu: „Out for delivery“ (za vetou môže nasledovať ďalší text).

Na linke do Európy sú vlastné riadky JRT v pekinskom čase: 17:00 tam je v zime 09:00 v Londýne a 10:00 v Berlíne. Kopírované riadky DHL sú namiesto toho v miestnom čase DHL: tie, čo začínajú na `The shipment …`, `The international shipment …`, `the instruction data …` alebo `A preferred location …`, riadky o vozidlách na prepravu / rozvoz, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` a `shipment will be returned to origin …`. Peek číta takýto riadok uvádzajúci mesto v Nemecku alebo cieľovej krajine v čase toho mesta. Bez mesta (kód krajiny vedľa riadku žiadne mesto neuvádza) číta údaje štítku a riadky o odosielacom balíkovom centre, vývoznom balíkovom centre a preprave do cieľovej krajiny v nemeckom čase a zvyšok v čase cieľovej krajiny (v nemeckom čase, ak záznam JRT neuvádza cieľ). Peek číta kopírované skeny UPS a každý riadok umiestnený v USA v miestnom čase daného miesta (poznámku UPS Access Point len vtedy, keď uvádza miesto v USA). Kopírované riadky J&T Express Mexico sú podľa hodín J&T v Mexico City, o 14 hodín pozadu za Pekingom, a Peek ich tak aj číta, zatiaľ čo vlastné riadky JRT na tejto trase ostávajú v pekinskom čase.

## Kto doručuje zásielky JRT

**Do Európy** končia linky JRT u DHL, okrem linky FedEx do Írska (nižšie), linky do Španielska končiacej u CTT Express a linky do Poľska končiacej u InPost. Na linkách DHL podáva JRT zásielku na pobočke Deutsche Post a jej sledovač kopíruje skeny DHL. Keď JRT zásielku odovzdá, jej záznam obsahuje namiesto čísla JRT číslo DHL, hoci stále bez názvu linky. Keď Peek rozpozná, že číslo patrí DHL, zobrazí „Delivery with DHL“ spolu s číslom (alebo „Announced to DHL, not received yet“, kým má DHL len ohlásenie bez vlastného skenu), a po naskenovaní zásielky spoločnosťou DHL prejde na sledovanie DHL (viac nižšie). Ak nie, požiadajte predajcu o číslo DHL: sledovanie DHL vedie zásielku až k doručeniu (pozrite si [DHL Paket](carrier:dhl) pre jeho čísla a stavy). Na linke do Španielska znamená `En tránsito internacional. Pendiente de recepción en CTT Express`, že CTT Express vie o prichádzajúcej zásielke, ale ešte ju nemá („In transit“).

**Dovozné poplatky v EÚ.** Na leteckých linkách JRT prechádza zásielka dovozným colným konaním na letisku pristátia (riadky „At customs“ vyššie). Od 1. novembra 2026 účtuje EÚ manipulačný poplatok €2 za druh produktu pri tovare kúpenom online mimo EÚ; kto ho od vás vyberá spolu s DPH alebo clom, nájdete v článku [zásielky zadržané na colnici](guide:customs).

**Do Spojených štátov** končia linky JRT u UPS: JRT odovzdá zásielku v sklade doručujúcej spoločnosti (`已交仓`) a jej sledovač kopíruje skeny UPS až po doručenie.

**Do Mexika** končí linka JRT u J&T Express Mexico, ktorej skeny v španielčine sledovač kopíruje (vyššie).

**Na linke FedEx do Írska**, ktorej názov produktu zahŕňa FedEx, odovzdá JRT zásielku spoločnosti FedEx a záznam potom namiesto čísla JRT obsahuje číslo FedEx. Keď toto číslo zodpovedá niektorému tvaru FedEx, Peek zobrazí „Delivery with FedEx“ s číslom (alebo „Announced to FedEx, not received yet“, kým má FedEx len ohlásenie) a po naskenovaní spoločnosťou FedEx prejde na sledovanie FedEx, rovnako ako pri DHL (viac nižšie). Kedykoľvek doručuje FedEx a Peek neukazuje číslo FedEx, vyžiadajte si ho od predajcu a sledujte ho na stránke [FedEx](carrier:fedex).

**Inde** Peek nevie, kto doručuje zásielky JRT. Spýtajte sa predajcu, ktorá spoločnosť vašu objednávku doručuje a pod akým číslom: pokusy o doručenie, výdajné miesta a úložné lehoty sa riadia pravidlami tej spoločnosti. Žiadajú od vás dovozné poplatky? Pozrite si [zásielky zadržané na colnici](guide:customs).

## Zásielka JRT nedorazila alebo sa sledovanie zastavilo

**Len prvé riadky.** Samotné `货物电子信息已经收到`, `Shipment information received` alebo riadok štítku DHL či FedEx znamenajú, že predajca zásielku objednal, no nikto ju ešte nenaskenoval. Ak sa po niekoľkých dňoch neobjaví nič ďalšie, opýtajte sa predajcu, či bola naozaj odoslaná.

**Čakanie na let.** Riadok o lete uvádza deň, na ktorý je let rezervovaný, a `航班延误，预计…号飞出 Flight delayed, estimated departure on …` uvádza nový deň. Ak tento deň prejde bez riadku o odlete, dajte vedieť predajcovi.

**Nič po `已交服务商`, `Delivery to final service provider` alebo `已交仓`.** Časť JRT sa skončila. Pokiaľ jej sledovač nekopíruje skeny DHL, UPS, FedEx alebo J&T Express Mexico a Peek neukazuje číslo DHL či FedEx, ďalšie kroky sú v sledovaní doručujúcej spoločnosti: vyžiadajte si to číslo od predajcu. Viac v článkoch [prečo sa sledovanie prestane aktualizovať](guide:tracking-not-updating) a [sledovanie zásielky z Číny](guide:tracking-from-china).

**Nič sa nenašlo.** Pre číslo, ktoré nepozná, zobrazuje sledovač JRT jeden výsledok s číslom ako referenciou a všetkými ostatnými stĺpcami prázdnymi. Peek takúto odpoveď berie ako nenájdenú: zobrazí „Waiting for JRT“ a o dva dni neskôr „Check the tracking number“. Porovnajte číslo so správou od predajcu znak po znaku.

**Adresa sa nenašla.** Po `not delivered-bad address` skontrolujte adresu v objednávke a hneď informujte predajcu. Ak nasleduje `shipment will be returned to origin-bad address`, zásielka sa vracia späť: požiadajte predajcu o vrátenie peňazí alebo novú zásielku.

**Doručené, ale nič neprišlo.** Sken o doručení patrí doručujúcej spoločnosti, nie JRT: opýtajte sa jej a potom informujte predajcu. Viac v článku [doručené, ale neprijaté](guide:delivered-not-received).

**Stratené alebo vrátené.** Zásielku u JRT objednal predajca, preto o vrátenie peňazí alebo novú zásielku požiadajte predajcu alebo trhovisko. Pozrite si [stratené zásielky](guide:lost-parcel) a [vrátené odosielateľovi](guide:returned-to-sender).

## Kontakt a zákaznícka podpora JRT

K 29. októbru 2026 Peek nenašiel žiadne kontaktné údaje JRT: okrem sledovača nepozná žiadny web spoločnosti ani telefónne číslo, e-mail či adresu pre príjemcov. Zásielku u JRT objednal predajca, takže sa v súvislosti s objednávkou obráťte na predajcu a pri absencii odpovede na trhovisko.

## Sledovanie zásielky JRT pomocou aplikácie Peek

[Peek](/) rozpozná číslo JRT podľa jeho tvaru — JRT, desať číslic a MM, ktorý nepoužíva žiadny iný dopravca v jeho katalógu — ako aj odkaz na sledovač JRT (vyššie). Pri referencii UP so šestnástimi číslicami sa Peek opýta sledovača JRT, či ju pozná, a ak áno, zvolí JRT. Žiadna iná referencia nemá tvar, podľa ktorého by sa dala určiť: vložte ju aj tak, keďže Peek sleduje vyše 4 500 dopravcov, potom stlačte „Change“ a vyberte JRT (nájde ho aj zadanie 今日通 alebo Jinritong) alebo použite „Change carrier“ na zásielke, ktorú ste už pridali. Keď sledujete referenciu, Peek zobrazuje číslo JRT pod označením „JRT tracks this as“, kým JRT zásielku neodovzdá a záznam namiesto neho neobsahuje číslo DHL alebo FedEx. Peek však vynecháva pomlčky, takže referenciu s pomlčkami cez Peek nenájdete: vyžiadajte si od predajcu číslo JRT…MM.

Peek zobrazuje stav, každý riadok s miestom a cieľovú krajinu, keď ju záznam JRT uvádza, pričom sa riadi riadkami a nie súhrnom záznamu. Časy sa čítajú v pekinskom čase s výnimkou riadkov s inými hodinami (vyššie) a zobrazujú sa v časovom pásme vášho zariadenia. Peek zadrží riadok zapísaný viac než dvanásť hodín pred časom, ktorý nesie, alebo viac než šesť hodín pred ním v tú istú sekundu ako takýto riadok, a každý riadok datovaný po kontrole. História sa vtedy až do doručenia alebo vrátenia začína vetou „Other sites may show more steps, but they’re only predictions.“ a tlačidlo „Show them“ zobrazí tieto riadky sivou farbou, každý s „Predicted for“ a príslušným dňom. Takýto riadok sa nikdy nepočíta ako sken: nemení stav a neposiela upozornenie. Peek vynecháva mená, adresu, poštové smerovacie čísla, hmotnosť, poplatky, podpis aj doklad o doručení a nezobrazuje očakávaný dátum doručenia: JRT žiadny neposkytuje.

Do Spojených štátov sleduje Peek zásielky na sledovači JRT so skenmi UPS, ktoré kopíruje, pokiaľ záznam JRT neobsahuje vlastné číslo doručujúceho dopravcu, napríklad 1Z… od UPS: vtedy Peek prejde k tomuto dopravcovi, rovnako ako pri ďalších číslach nižšie. Do Európy, len čo záznam JRT obsahuje číslo, o ktorom Peek vie, že patrí DHL, opýta sa aj DHL a prejde na sledovanie DHL, keď DHL ukáže sken aspoň taký čerstvý ako posledný od JRT, pričom skeny JRT v histórii ponechá; dovtedy ostáva na sledovači JRT s kopírovanými skenmi DHL. Na linke FedEx do Írska robí Peek to isté s FedEx, hneď ako záznam JRT obsahuje číslo v niektorom tvare FedEx. Peek odovzdáva zásielku aj [Swiss Post](carrier:swiss-post), keď záznam uvádza linku a číslo Swiss Post pre zásielku do Švajčiarska alebo Lichtenštajnska. Pri inom čísle v zázname namiesto čísla JRT sa Peek opýta pošty cieľovej krajiny, ak ide o medzinárodné podacie číslo (dve písmená, deväť číslic, dve písmená), inak toho jediného dopravcu, ktorého tvaru určite zodpovedá, a prejde tam rovnakým spôsobom. Ak vám predajca dá iné doručovacie číslo, pridajte ho ako samostatnú zásielku.

Kým máte zásielku otvorenú alebo v deň doručenia so zapnutými upozorneniami, Peek kontroluje stav najviac každých 10 minút; inak každú hodinu, rovnako ako v každom prípade po utíchnutí JRT (12 hodín pri prvých riadkoch alebo dva dni bez noviniek). Keď je zásielka „Out for delivery“, Peek kontroluje najviac každé 2 minúty od 06:00 miestneho času v deň rozvozu, kým odpovedá priamo JRT alebo preberajúci dopravca (každých 5 minút, ak dopyt na tohto dopravcu vyžaduje prehliadač, ako to býva pri DHL, FedEx a UPS). Cez sledovacie služby je to každú hodinu, každé 3 hodiny po pokojnom dni a najviac každých 15 minút v deň doručenia za rovnakých podmienok. Po odovzdaní dopravcovi s vlastným tempom sa Peek drží jeho rytmu, aj pri rozvoze. Na linke do Európy nastavuje tento stav kopírovaný riadok DHL `The shipment has been loaded onto the delivery vehicle` (po odovzdaní vlastné sledovanie nového dopravcu), na linke do USA kopírované riadky UPS `已装上递送车辆` a `准备今天递送` a na linke do Mexika riadok J&T Express Mexico `…está en camino a tu domicilio.`. Môže vás upozorňovať na každý sken, iba na dôležité kroky alebo „Delivery only“. „Important steps“ (doručenie, vyzdvihnutie, colnica, neúspešné pokusy a vrátenia) upozorňujú na riadky JRT „At customs“ a `returned shipment has been received by processing center`, na kopírované riadky DHL o rozvoze, neúspešnom pokuse, výdajnom mieste, doručení a vrátení, na kopírované riadky UPS o rozvoze a doručení a na kopírovaný riadok J&T Express Mexico `…está en camino a tu domicilio.`, nie však na lety JRT, `已交服务商` ani `已交仓`. Peek za vás nevie kontaktovať JRT ani predajcu.

## Otázky o sledovaní zásielok JRT

### Čo je JRT (今日通 / Jinritong) a ako vyzerá číslo JRT…MM?

JRT je 厦门今日通商贸有限公司 (Xiamen Jinritong), zasielateľ v čínskom meste Sia-men. Jeho nákladné listy majú 15 znakov (`JRT`, desať číslic a `MM`; deväť číslic znamená chýbajúcu číslicu) a jeho sledovač beží na platforme Hualei (华磊).

### Prečo JRT píše „delivered“, hoci moja zásielka nedorazila?

Kvôli anglickým prekladom JRT: `Cargo delivered to airport` znamená, že JRT odovzdalo zásielku na let, a `Delivered to service provider` alebo `Delivery to final service provider` znamená odovzdanie miestnemu dopravcovi. Ani jedno neznamená doručenie vám a Peek ich ponecháva ako „In transit“.

### Kto doručuje zásielky JRT v Európe, USA a Mexiku?

Do Európy odovzdáva väčšina liniek JRT zásielky spoločnosti DHL (s CTT Express na španielskej linke, InPost v Poľsku a FedEx na linke FedEx do Írska). Do USA odovzdáva JRT zásielky UPS a do Mexika J&T Express Mexico. Inde sa spýtajte predajcu, ktorá spoločnosť doručuje, a na jej číslo.

### Vzťahujú sa na zásielky JRT z Číny colné poplatky EÚ?

Pri online objednávkach odoslaných spoza hraníc EÚ platí od 1. novembra 2026 manipulačný poplatok EÚ vo výške €2 za druh produktu podľa Európskej komisie popri príslušnom cle alebo DPH; ako ho dopravcovia vyberajú, nájdete v sprievodcovi [zásielky zadržané na colnici](guide:customs).

### Ako kontaktovať JRT pri uviaznutej alebo stratenej zásielke?

Kontaktujte predajcu alebo trhovisko, kde ste objednali — zásielku u JRT objednal predajca. Okrem nešifrovaného HTTP sledovača Peek nenašiel pre JRT žiadny web, telefónne číslo ani e-mail pre príjemcov.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – názov spoločnosti a iniciály, platforma Hualei, sledovač na holej adrese cez čisté HTTP, jeho odkazy a žiaden zverejnený odkaz, tvary čísel JRT…MM a UP, písmeno O za JRT čítané ako JRT, vyhľadávanie podľa čísla alebo referencie s pomlčkami, znenia riadkov a ich štádiá, angličtina pre čisto čínske riadky, čisto čínske riadky do Európy od pristátia po odovzdanie v Nemecku, kopírované riadky DHL a pobočka Deutsche Post, americká linka a kopírované riadky UPS v miestnom čase, linka FedEx a jej kopírované skeny, číslo DHL alebo FedEx v zázname po odovzdaní, odovzdanie DHL a na linke FedEx do Írska spoločnosti FedEx, odovzdanie Swiss Post, pekinský čas a miestny čas DHL pre jej kopírované riadky podľa mesta, odpoveď pre neznáme číslo, čo Peek zobrazuje, zadržiava a vynecháva, riadky DHL o zlej adrese, cestná linka cez Sin-ťiang a Kazachstan, omeškaný let, hlásenie CTT Express, kopírované riadky J&T Express Mexico do Mexika a čas Mexico City, ukončené colné konanie v cieli a riadky DHL o príchode, dovoznom balíkovom centre a doručovacom vozidle (9. novembra), riadky DHL o neúspešnom doručení a ParcelShope s textom pomocného odkazu (10. novembra), riadok o lete na naloženie zásielky (13. novembra), kazašsko-ruská hranica na cestnej linke, presun k dopravcovi na leteckej linke do Španielska a poznámka UPS Access Point (14. novembra)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – manipulačný poplatok EÚ €2 od 1. novembra 2026
:::
