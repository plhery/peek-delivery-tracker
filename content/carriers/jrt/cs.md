---
title: JRT sledování zásilky: čísla JRT…MM, lety a DHL
description: Sledujte zásilku JRT (今日通, Jinritong) ze Sia-menu v Číně: čísla JRT…MM, čínské a anglické stavy letů, předání DHL/UPS/FedEx/CTT a kontakt.
slug: jrt-sledovani-zasilky
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) je přeshraniční speditér v čínském Sia-menu, jehož sledovací čísla mají tvar `JRT`, deset číslic a `MM`. Vložte své číslo `JRT…MM` do pole výše a sledujte zásilku z Číny přes odlet letadla, dovozní celnici a předání na poslední míli: sledování JRT kopíruje skeny DHL do Evropy, UPS do Spojených států a J&T Express Mexico do Mexika, zatímco jeho linky do Španělska a Polska končí u CTT Express a InPostu a jeho linka FedEx do Irska u FedExu.

## Sledovací číslo JRT: jak vypadá

Vlastní nákladní listy JRT tvoří JRT, deset číslic a MM — celkem 15 znaků; JRT jsou iniciály názvu 今日通. S vymyšlenými číslicemi:

| Číslo | Co to je |
| --- | --- |
| `JRT0000000000MM` | JRT, deset číslic a MM: nákladní list JRT. |
| `JRT000000000MM` | Pouze devět číslic: neodpovídá tvaru JRT. Zkontrolujte, zda nechybí číslice. |
| `JRTO0000000000MM` | Písmeno O po JRT: Peek ho čte jako `JRT0000000000MM`, jediný tvar, který sledování JRT zná. |
| `UP0000000000000000` | UP a šestnáct číslic: reference odesílatele, podle níž lze najít objednávku JRT. Nic neukazuje, že ji používají jen odesílatelé JRT. |
| `RR000000005CN` | Dvě písmena, devět číslic a CN: číslo [China Post](carrier:china-post), nikoli JRT. |

Na mezerách ani malých písmenech v Peeku nezáleží. Nemůžete číslo najít? Viz [jak najít sledovací číslo](guide:find-tracking-number) (v angličtině). Sledování JRT najde objednávku také podle vlastní reference prodejce zadané přesně tak, jak ji prodejce napsal, včetně pomlček.

**Odkaz s čísly místo názvu.** Sledování JRT běží na holé adrese serveru přes nešifrovaný HTTP, nikoli na webové doméně, a Peek nezná žádný jiný web JRT. Odkaz na něj má na místě názvu webu tuto číselnou adresu a obsahuje `trackIndex.htm`, `documentCode=` a číslo nebo referenci: můžete ho do Peeku vložit tak, jak je. Sám Peek na toto sledování neodkazuje: odkaz přes obyčejný HTTP by přenášel vaše číslo nešifrovaně.

## Vysvětlení stavů sledování JRT

Mnoho řádků JRT je v čínštině následované vlastní angličtinou JRT a Peek je uvádí celé. V pořadí, v jakém je zásilka dostává:

| Co píše JRT | Co to znamená pro vás | Co zobrazí Peek |
| --- | --- | --- |
| `货物电子信息已经收到` | „Elektronické informace o nákladu byly přijaty“: prodejce vytvořil objednávku. Zapisuje Hualei (华磊), platforma stojící za sledováním JRT, nikoli sken. | „Label created“ |
| `Shipment information received` | Údaje o zásilce dorazily k JRT; zásilku zatím nikdo nenaskenoval. | „Label created“ |
| `到达收货点` | Dorazilo na sběrné místo JRT: první sken v rukou JRT. | „Received by carrier“ |
| `货物离开操作中心` | Zásilka opustila provozní centrum JRT. | „In transit“ |
| `深圳集散中心 已收货` | Uzel JRT v Šen-čenu přijal zásilku po opuštění provozního centra a před odletem. Peek to zobrazí anglicky: „Received at the Shenzhen distribution center“. | „In transit“ |
| `货物打包完成，已发往航司` | Zabaleno a na cestě k letecké společnosti před letem. Peek to zobrazí anglicky: „Goods packed and sent to the airline“. | „In transit“ |
| `抵达航司已起飞` | U letecké společnosti a let opustil letiště uvedené v řádku. Peek zobrazí „Arrived at the airline, flight departed“. | „In transit“ |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Předáno na letišti, čeká na přidělení letu. „Delivered“ znamená předání letišti, ne vám. | „In transit“ |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Procleno na vývoz v Číně, čeká na let v den uvedený na místě teček. | „In transit“ |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Let odstartoval. | „In transit“ |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Přistálo. Palety se před celnicí rozebírají. | „In transit“ |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | Na cílovém letišti, čeká na vyzvednutí a dovozní celní řízení. | „At customs“ |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Třídění na daném letišti je pomalé, takže vyzvednutí má zpoždění a JRT požádalo o urychlení. Zpoždění, nikoli ztracená zásilka. | Žádný nový stav: zůstává předchozí |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Probíhá dovozní celní řízení. | „At customs“ |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Prošlo celnicí a odjelo kamionem. | „In transit“ |
| `已交服务商 Delivered to service provider` | Předáno společnosti, která doručuje poslední úsek. Není doručeno vám. | „In transit“ |

Některé řádky, které JRT píše jen čínsky, se v Peeku zobrazují v angličtině používané jinými speditéry: `货物电子信息已经收到` jako „The electronic cargo information has been received“, `到达收货点` jako „Arrived at the receiving point“, `货物离开操作中心` jako „Goods leave the operation center“ a `快件操作完成` jako „Shipment departed from facility“. Letištní řádek rezervující let, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, uvádí den letu v obou polovinách; Peek ho zobrazí jako „Goods delivered to airport“, protože let teprve nastane. Před letem přicházejí ještě tři čistě čínské řádky, všechny „In transit“: `分拣包裹已出库` jako „Sorted parcel has left the warehouse“ (po provozním centru), `货物到达口岸，预计…号航班起飞` jako „Arrived at the port, booked on a flight“ (v místě výstupu, s datem letu včetně roku na místě teček) a `预计…号航班飞` jako „Booked on a flight“ (měsíc.den na místě teček).

Na lince do Evropy přicházejí pouze čínsky také tři pozdější řádky a Peek je zobrazí anglicky, všechny „In transit“: `航班已抵达` jako „Flight has arrived“ (přistání na uvedeném evropském letišti), `清关完成，中转德国中` jako „Customs cleared, in transit to Germany“ (procleno na příletovém letišti, na cestě k předání v Německu) a `抵达德国，已交服务商` jako „Arrived in Germany, handed to the delivering carrier“ (předáno doručující společnosti, například DHL; nejde o doručení vám).

**Po silnici přes Kazachstán.** Na silniční lince JRT do Evropy opouští zásilka Čínu po zemi místo letadla, s pěti čistě čínskými řádky, které Peek zobrazuje anglicky, všechny „In transit“: `已装柜发车，待抵达新疆` jako „Loaded into a container and on its way to Xinjiang“ (po uzlu v Šen-čenu), `已抵达新疆，换装/报关，待出境` jako „Arrived in Xinjiang for transloading and export declaration, waiting to leave China“, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` jako „Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one“ (čekání na hranici, nikoli ztracená zásilka), `已出境，哈萨克斯坦阿拉木图` jako „Left China, Almaty, Kazakhstan“ (za hranicí v Almaty) a `哈俄边境，待办理手续进入俄罗斯` jako „At the Kazakhstan–Russia border, awaiting the formalities to enter Russia“ (hranice tranzitní země, nikoli celnice vaší země).

**Řádky pouze v angličtině.** Další řádky JRT přicházejí jen v angličtině, všechny v Peeku „In transit“, není-li uvedeno jinak:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: na cestě k letu. `Domestic customs clearance completed` je čínské vývozní celní řízení, nikoli celnice vaší země.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: rezervace letu.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` nebo `Estimated arrival date is …`, s daty na místě teček: let je rezervován.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: ve vzduchu.
- `Sorry, the second flight has been delayed and is expected to … land`: navazující let má zpoždění po odletu prvního; nový den přistání je na místě teček.
- `During transportation to …`, s cílovou zemí na místě teček: na cestě do dané země.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (oznámení letecké společnosti o příletu), `Dismantling and picking up goods in progress`: přistálo, před celnicí.
- `Customs clearance of the cargo is in progress` a `Arrived at customs clearance warehouse` (v celním skladu v cílové zemi): „At customs“. Poté `Customs clearance completed` nebo `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` a `The goods have been handed over to the carrier`: na cestě k doručující společnosti nebo jí předáno. Není to doručení vám.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (ve skladu JRT v cílové zemi) a `It has been handed over to the service provider.` (doručující společnosti, například FedExu): po celnici, nikoli první sken.
- `It has been transferred to the provider`: na letecké lince do Španělska po přepravě z Nizozemska, předáno doručující společnosti. Není to doručení vám ani první sken.
- `returned shipment has been received by processing center`: vrácená zásilka je zpět v centru JRT („Returned to sender“).

V řádcích `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` a `Sorry, the second flight has been delayed and is expected to … land` jsou data ve tvaru měsíc.den: 11.12 znamená 12. listopadu.

**Řádky s lomítkem.** U některých zásilek JRT spojuje čínštinu a angličtinu lomítkem, všechny v Peeku „In transit“: `预计…航班/Flight scheduled for …` (let je rezervován, jeho den je v obou polovinách na místě teček), `航班已启运/Package in transit to destination country` (ve vzduchu), `航班已落地，拆板中/Package arrived at destination country` (přistálo, před celnicí) a `货物已清关完成/Import customs clearance complete` (prošlo dovozní celnicí, před prvním skenem doručující společnosti). Před nimi `国内清关完成` znamená čínské vývozní proclení, nikoli celnici vaší země („In transit“). `预计配载航班…月…日,Expected flight on …`, s čárkou místo lomítka, uvádí let, na který má být zásilka naložena, s jeho dnem v obou polovinách (`11月11日` a `November 11th` pro 11. listopadu): let teprve nastane („In transit“) a Peek tento den nebere jako datum doručení. `航班已起飞,The flight has taken off from the origin`, rovněž s čárkou: let odstartoval („In transit“).

**Řádky DHL a FedExu.** Do Evropy sledování pokračuje skeny DHL, většinou malými písmeny: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL má údaje ze štítku: „Label created“), `shipment in transit to dhl` (na cestě k DHL před letem: „In transit“), `A preferred location was designated as a reception option for this shipment.` (místo, které jste zvolili pro doručení, zaznamenané ještě během cesty k DHL: nemění stav), `The shipment has been posted by the sender at the retail outlet` (JRT podalo zásilku na pobočce Deutsche Post), `pick-up was successful.` (DHL zásilku vyzvedlo po podání od JRT, nikoli vaše vyzvednutí), `the shipment has been processed in the parcel center of origin` a `loaded to movement / tour vehicle` („In transit“; hned po `the shipment has been processed in the destination parcel center` však u zásilky bez vývozních řádků DHL znamená `loaded to movement / tour vehicle`, že je zásilka na rozvozové trase: „Out for delivery“). Kopírují se i pozdější řádky DHL: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` a `The shipment is being prepared for delivery in the delivery depot` (depo připravuje rozvoz, který ještě nevyjel), všechny „In transit“; `The shipment has been loaded onto the delivery vehicle` (na rozvozové trase DHL: „Out for delivery“); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` nebo `The recipient was not present. Please find more information here.` (doručení se nezdařilo, přičemž u první a poslední formulace nebyl nikdo zastižen; „Please find more information here“ je text odkazu nápovědy DHL) a `not delivered-bad address` (řidič nenašel adresu), všechny „Delivery attempted“; `held for consignee collection` (uloženo na výdejním místě) a `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (uloženo v parcel shopu nebo pobočce k vyzvednutí), obojí „Ready for pickup“; `shipment will be returned to origin-not ordered` (odmítnuto jako neobjednané) a `shipment will be returned to origin-bad address` (vrací se, protože adresu nebylo možné najít), obojí „Returned to sender“; a `the shipment has been successfully delivered` („Delivered“, nebo „Returned to sender“, když následuje po řádku o vrácení, protože se zásilka dostala zpět k odesílateli). Některé zásilky místo toho začínají řádkem `Shipment information sent to FedEx`: údaje ze štítku odešly FedExu, který doručuje poslední úsek („Label created“). Sledování pak kopíruje anglické skeny FedExu, jako `Arrived at FedEx hub`, `Departed FedEx hub` a `On the way`, všechny „In transit“. Řádek FedExu `Delivery option requested, hold request received - check back later for shipment status` znamená, že příjemce požádal FedEx o uložení zásilky a FedEx žádost přijal; zásilka zůstává „In transit“.

**Řádky JRT a UPS do Spojených států.** Na lince do Spojených států píše JRT pouze čínsky a Peek zobrazuje jeho řádky anglicky, všechny „In transit“: `…号航班`, s měsícem a dnem letu na místě teček (`10/22号航班` je 22. října), jako „Booked on a flight“; `航班已飞` jako „Flight has flown“; `航班抵达` jako „Flight has arrived“; `提货中` jako „Picking up the goods“ (na letišti po přistání a před celnicí); `清关完成，已提货，待交仓` jako „Customs clearance completed, goods picked up, awaiting hand-over to the warehouse“; a `已交仓` jako „Handed over to the warehouse“, skladu doručující společnosti před prvním skenem UPS v zařízení. Sledování pak kopíruje skeny UPS v čínštině, které Peek zobrazuje ve vlastní angličtině UPS: `发件人已创建标签，但是 UPS 尚未收到包裹。` („Shipper created a label, UPS has not received the package yet.“: „Label created“); `等待递送至 UPS Access Point? 地点。` („Awaiting delivery to a UPS Access Point location.“, poznámka UPS, že zásilka má jít do UPS Access Point, která může přijít před prvním skenem JRT; sledování zapisuje značku ochranné známky UPS jako otazník), která nemění stav; `抵达设施` („Arrived at Facility“), `离开设施` („Departed from Facility“), `UPS 设施处理` („Processing at UPS Facility“) a `已提取` („Picked Up“, mezi skeny v zařízeních UPS, nikoli vaše vyzvednutí), všechny „In transit“; `已装上递送车辆` („Loaded on Delivery Vehicle“) a `准备今天递送` („Out For Delivery Today“), „Out for delivery“; a `已递送` („Delivered“).

**Řádky J&T Express Mexico do Mexika.** Na lince JRT do Mexika sledování po celnici kopíruje španělské řádky J&T Express Mexico s městem a pobočkou J&T v závorkách 【】 (zde uvedeno jako 【…】), v Peeku všechny „In transit“ až do rozvozu: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (kurýr J&T, jmenovaný na místě teček, vyzvedl proclenou zásilku: krok na cestě, ne první sken vaší zásilky ani vaše vyzvednutí; sledování JRT může zobrazit ¡ jako ? a může následovat telefonní číslo J&T), poté `【…】Tu envío ha llegado a【…】` (dorazila na pobočku J&T) a `【…】Tu envío ha salido de【…】con destino a【…】` (opustila jednu pobočku J&T směrem k další). Jakmile zásilka dorazí na doručující pobočku J&T, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` znamená, že kurýr J&T, jmenovaný na místě teček, je na cestě k vám domů: „Out for delivery“ (za větou může následovat další text).

Na lince do Evropy jsou vlastní řádky JRT v pekingském čase: 17:00 tam je v zimě 09:00 v Londýně a 10:00 v Berlíně. Zkopírované řádky DHL jsou naopak v místním čase DHL: ty, které začínají `The shipment …`, `The international shipment …`, `the instruction data …` nebo `A preferred location …`, řádky přepravního/rozvozového vozidla, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` a `shipment will be returned to origin …`. Takový řádek, který uvádí město v Německu nebo v cílové zemi, čte Peek v čase daného města. Bez města (kód země vedle řádku žádné město nejmenuje) čte údaje štítku a řádky o výchozím balíkovém centru, vývozním balíkovém centru a přepravě do cílové země v německém čase a zbytek v čase cílové země (v německém čase, pokud záznam JRT neuvádí cíl). Zkopírované skeny UPS a jakýkoli řádek umístěný ve Spojených státech čte Peek v místním čase jejich místa (poznámku UPS Access Point jen tehdy, když uvádí místo v USA). Zkopírované řádky J&T Express Mexico jsou podle hodin J&T v Mexico City, 14 hodin za Pekingem, a Peek je tak čte, zatímco vlastní řádky JRT na této trase zůstávají v pekingském čase.

## Kdo doručuje zásilky JRT

**Do Evropy** končí linky JRT u DHL — všechny kromě jeho linky FedEx do Irska (níže), linky do Španělska, která končí u CTT Express, a linky do Polska, která končí u InPostu. Na linkách DHL podává JRT zásilku na pobočce Deutsche Post a jeho sledování kopíruje skeny DHL. Jakmile JRT zásilku podá, jeho záznam nese číslo DHL místo čísla JRT, i když stále ne název linky. Když Peek pozná, že toto číslo patří DHL, zobrazí „Delivery with DHL“ spolu s číslem (nebo „Announced to DHL, not received yet“, dokud má DHL jen oznámení o zásilce bez vlastního skenu), a jakmile DHL zásilku naskenuje, přejde na vlastní sledování DHL (více níže). Pokud ne, požádejte prodejce o číslo DHL: sledování DHL sleduje zásilku až k doručení (čísla a stavy viz [DHL Paket](carrier:dhl)). Na lince do Španělska `En tránsito internacional. Pendiente de recepción en CTT Express` znamená, že CTT Express bylo informováno o příchodu zásilky, ale ještě ji nemá („In transit“). Jakmile ji CTT Express převezme, sledování JRT kopíruje vlastní řádky CTT Express: `Enviado, Tu envío está en camino` („In transit“) a `En reparto, Tu envío se entregará hoy` („Out for delivery“). Když záznam JRT obsahuje číslo, které Peek pozná jako číslo CTT Express, postupuje Peek stejně jako u DHL: zobrazí „Delivery with CTT Express“ spolu s číslem a přejde na sledování CTT Express. Pokud ne, požádejte prodejce o číslo CTT Express a sledujte ho na webu CTT Express.

**Dovozní poplatky v EU.** Na leteckých linkách JRT prochází zásilka dovozním celním řízením na letišti, kde letadlo přistane (řádky „At customs“ výše). Od 1. listopadu 2026 účtuje EU manipulační poplatek €2 za druh zboží u zboží koupeného online mimo EU; kdo ho po vás spolu s DPH či clem požaduje, najdete v průvodci [zásilky zadržené na celnici](guide:customs) (v angličtině).

**Do Spojených států** končí linky JRT u UPS: JRT předá zásilku ve skladu doručující společnosti (`已交仓`) a jeho sledování kopíruje skeny UPS až do doručení.

**Do Mexika** končí linka JRT u J&T Express Mexico, jejíž skeny ve španělštině sledování kopíruje (výše).

**Na lince FedEx do Irska**, jejíž název produktu obsahuje FedEx, předává JRT zásilku FedExu a jeho záznam pak drží číslo FedExu místo čísla JRT. Když má toto číslo některý z tvarů FedExu, Peek zobrazí „Delivery with FedEx“ s číslem (nebo „Announced to FedEx, not received yet“, dokud má FedEx jen oznámení) a po prvním skenu FedExu přejde na vlastní sledování FedExu stejně jako u DHL (více níže). Kdykoli doručuje FedEx a Peek žádné číslo FedExu nezobrazuje, vyžádejte si ho od prodejce a sledujte ho u [FedExu](carrier:fedex).

**Jinde** Peek neví, kdo zásilky JRT doručuje. Zeptejte se prodejce, která společnost vaši objednávku doručuje a pod jakým číslem: pokusy o doručení, výdejní místa a úložní doby se řídí pravidly dané společnosti. Požadují po vás dovozní poplatky? Viz [zásilky zadržené na celnici](guide:customs) (v angličtině).

## Zásilka JRT nepřichází nebo sledování stojí

**Jen první řádky.** `货物电子信息已经收到`, `Shipment information received` nebo samotný řádek štítku DHL či FedExu znamenají, že prodejce zásilku objednal, ale nikdo ji zatím nenaskenoval. Pokud ani po několika dnech nic nenásleduje, zeptejte se prodejce, zda byla opravdu odeslána.

**Čekání na let.** Řádek o letu uvádí den, na který je let rezervován, a `航班延误，预计…号飞出 Flight delayed, estimated departure on …` nový den. Pokud ten den uplyne bez řádku o odletu, dejte vědět prodejci.

**Nic po `已交服务商`, `Delivery to final service provider` nebo `已交仓`.** Část JRT je hotová. Pokud jeho sledování nekopíruje skeny DHL, UPS, FedExu či J&T Express Mexico a Peek neukazuje číslo DHL či FedExu, další kroky jsou ve sledování doručující společnosti: vyžádejte si to číslo od prodejce. Více v [proč se sledování přestane aktualizovat](guide:tracking-not-updating) (v angličtině) a [sledování zásilky z Číny](guide:tracking-from-china) (v angličtině).

**Nic nenalezeno.** U čísla, které nezná, zobrazí sledování JRT jeden výsledek s číslem jako referencí a všemi ostatními sloupci prázdnými. Peek tuto odpověď bere jako nenalezeno: zobrazí „Waiting for JRT“ a o dva dny později „Check the tracking number“. Porovnejte číslo se zprávou od prodejce, znak po znaku.

**Adresa nenalezena.** Po `not delivered-bad address` zkontrolujte adresu v objednávce a ihned informujte prodejce. Pokud následuje `shipment will be returned to origin-bad address`, zásilka se vrací: požádejte prodejce o vrácení peněz nebo novou zásilku.

**Doručeno, ale nic nepřišlo.** Sken doručení patří doručující společnosti, nikoli JRT: zeptejte se té společnosti a pak dejte vědět prodejci. Více v [doručeno, ale nedorazilo](guide:delivered-not-received) (v angličtině).

**Ztraceno nebo vráceno.** Zásilku u JRT objednal prodejce, takže o vrácení peněz nebo novou zásilku požádejte prodejce nebo tržiště. Viz [ztracené zásilky](guide:lost-parcel) (v angličtině) a [vráceno odesílateli](guide:returned-to-sender) (v angličtině).

## Kontaktní číslo a zákaznický servis JRT

Ke dni 29. října 2026 nenašel Peek pro JRT žádné kontaktní údaje: kromě sledování nezná žádný web společnosti ani telefon, e-mail či adresu pro příjemce. Zásilku u JRT objednal prodejce, takže se ohledně objednávky obraťte na něj, a pokud neodpovídá, na tržiště.

## Sledujte zásilku JRT s Peekem

[Peek](/) rozpozná číslo JRT podle jeho tvaru: JRT, deset číslic a MM — který nepoužívá žádný jiný dopravce v jeho katalogu — a také odkaz na sledování JRT (výše). U reference UP se šestnácti číslicemi se Peek zeptá sledování JRT, zda ji zná, a když ano, vybere JRT. Žádná jiná reference nemá rozpoznatelný tvar: přesto ji vložte, protože Peek sleduje více než 4 500 dopravců, pak stiskněte „Change“ a vyberte JRT (najde ho i zadání 今日通 nebo Jinritong), případně použijte „Change carrier“ u již přidané zásilky. Při sledování reference pak Peek zobrazí číslo JRT pod „JRT tracks this as“, dokud JRT zásilku nepředá a jeho záznam místo něj nedrží číslo DHL či FedExu. Peek však odstraňuje pomlčky, takže referenci s pomlčkami přes Peek nenajdete: požádejte prodejce o číslo JRT…MM.

Peek zobrazuje stav, každý řádek s jeho místem a cílovou zemi, pokud ji záznam JRT uvádí, přičemž se řídí řádky spíše než souhrnem záznamu. Časy se čtou v pekingském čase, kromě řádků s jiným časem (výše), a zobrazují se v časovém pásmu vašeho zařízení. Peek zadrží řádek zapsaný více než dvanáct hodin před časem, který nese, nebo více než šest hodin před ním ve stejné sekundě jako takový řádek, a jakýkoli řádek datovaný po jeho kontrole. Historie pak až do doručení nebo vrácení zásilky začíná větou „Other sites may show more steps, but they’re only predictions.“ a „Show them“ zobrazí tyto řádky šedě, každý s „Predicted for“ a jeho dnem. Takový řádek se nikdy nepočítá jako sken: nemění stav a neposílá upozornění. Peek vynechává jména, adresu, poštovní směrovací čísla, hmotnost, poplatky, podpis a doklad o doručení a neukazuje předpokládané datum doručení: JRT žádné neuvádí.

Do Spojených států sleduje Peek zásilky ve sledování JRT s jeho zkopírovanými skeny UPS, pokud záznam JRT neobsahuje vlastní číslo doručujícího dopravce, například 1Z… od UPS: pak Peek přejde k tomuto dopravci, stejně jako u dalších čísel níže. Do Evropy, jakmile záznam JRT obsahuje číslo, o němž Peek pozná, že patří DHL, zeptá se i DHL a přejde na sledování DHL, jakmile DHL ukáže sken alespoň tak čerstvý jako poslední sken JRT, přičemž skeny JRT v historii zůstanou; do té doby zůstává u sledování JRT se zkopírovanými skeny DHL. Na lince FedEx do Irska postupuje Peek stejně u FedExu, jakmile záznam JRT obsahuje číslo některého z tvarů FedExu, a na lince do Španělska u CTT Express, jakmile obsahuje číslo, které Peek pozná jako číslo CTT Express. Peek také předává poště [Swiss Post](carrier:swiss-post), pokud záznam uvádí linku a číslo Swiss Post pro zásilku do Švýcarska nebo Lichtenštejnska. S jiným číslem v záznamu místo čísla JRT se Peek zeptá pošty cílové země, jde-li o mezinárodní poštovní sledovací číslo (dvě písmena, devět číslic, dvě písmena), jinak jediného dopravce, jehož tvaru čísla spolehlivě odpovídá, a přejde k němu stejným způsobem. Jakékoli jiné číslo doručovatele od prodejce přidejte jako samostatnou zásilku.

Dokud máte zásilku otevřenou nebo v den jejího doručení se zapnutými oznámeními, kontroluje Peek až každých 10 minut; jinak každou hodinu, jako v každém případě poté, co JRT zmlkne (12 hodin u prvních řádků, nebo dva dny bez novinky). Jakmile má zásilka stav „Out for delivery“, kontroluje Peek až každé 2 minuty od 06:00 místního času v den rozvozu, dokud odpovídá samotné JRT nebo dopravce, kterému ji předalo (každých 5 minut, když dotaz u tohoto dopravce vyžaduje prohlížeč, jak se může stát u DHL, FedExu a UPS). Přes sledovací služby je to každou hodinu, každé 3 hodiny po tichém dni a až každých 15 minut v den doručení za stejné podmínky. Po předání dopravci, který si určuje vlastní tempo, se ho Peek drží, i při rozvozu. Na lince do Evropy tento stav nastavuje zkopírovaný řádek DHL `The shipment has been loaded onto the delivery vehicle` nebo `loaded to movement / tour vehicle` hned po cílovém balíkovém centru, stejně jako na lince do Španělska zkopírovaný řádek CTT Express `En reparto, Tu envío se entregará hoy` (po předání to dělá vlastní sledování nového dopravce), na lince do Spojených států zkopírované řádky UPS `已装上递送车辆` a `准备今天递送`, a na lince do Mexika řádek J&T Express Mexico `…está en camino a tu domicilio.`. Může vás upozorňovat na každý sken, jen na důležité kroky nebo na „Delivery only“. „Important steps“ (doručení, vyzvednutí, celnice, neúspěšné pokusy a vratky) vás upozorní na řádky JRT se stavem „At customs“ a jeho `returned shipment has been received by processing center`, na zkopírované řádky DHL o rozvozu, neúspěšném pokusu, výdejním místě, doručení a vrácení, na zkopírované řádky UPS o rozvozu a doručení, na zkopírovaný řádek J&T Express Mexico `…está en camino a tu domicilio.` a na zkopírovaný řádek CTT Express `En reparto, Tu envío se entregará hoy`, nikoli však na lety JRT, `已交服务商` nebo `已交仓`. Peek za vás nemůže kontaktovat JRT ani prodejce.

## Otázky ke sledování JRT

### Co je JRT (今日通 / Jinritong) a jak vypadá číslo JRT…MM?

JRT je 厦门今日通商贸有限公司 (Xiamen Jinritong), speditér v čínském Sia-menu. Jeho nákladní listy mají 15 znaků (`JRT`, deset číslic a `MM`; devět číslic znamená chybějící číslici) a jeho sledování běží na platformě Hualei (华磊).

### Proč JRT píše „delivered“, když má zásilka nedorazila?

Kvůli anglickým překladům JRT: `Cargo delivered to airport` znamená, že JRT zásilku předalo na let, a `Delivered to service provider` nebo `Delivery to final service provider` znamená předání místnímu dopravci. Ani jedno neznamená doručení vám a Peek je drží jako „In transit“.

### Kdo doručuje zásilky JRT v Evropě, USA a Mexiku?

Do Evropy většina linek JRT předává zásilky DHL (se společností CTT Express na lince do Španělska, InPostem v Polsku a FedExem na lince FedEx do Irska). Do Spojených států předává JRT společnosti UPS a do Mexika společnosti J&T Express Mexico. Jinde se zeptejte prodejce, která společnost doručuje, a na její číslo.

### Vztahují se na zásilky JRT z Číny celní poplatky EU?

Pro online objednávky zasílané ze zemí mimo EU platí od 1. listopadu 2026 unijní manipulační poplatek Evropské komise €2 za druh produktu vedle příslušného cla či DPH; jak jej dopravci vybírají, viz [zásilky zadržené na celnici](guide:customs) (v angličtině).

### Jak kontaktovat JRT ohledně zaseknuté nebo ztracené zásilky?

Kontaktujte prodejce nebo tržiště, kde jste nakoupili — zásilku u JRT objednal prodejce. Kromě nešifrovaného HTTP sledování nenašel Peek pro JRT žádný web, telefonní číslo ani e-mail pro příjemce.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – název společnosti a iniciály, platforma Hualei, sledování na holé adrese přes nešifrovaný HTTP, jeho odkazy a žádný zveřejněný odkaz, tvary čísel JRT…MM a UP, písmeno O po JRT čtené jako JRT, hledání podle čísla nebo reference s pomlčkami, formulace řádků a jejich fáze, angličtina pro čistě čínské řádky, čistě čínské řádky do Evropy od přistání po předání v Německu, zkopírované řádky DHL a pobočka Deutsche Post, americká linka a zkopírované řádky UPS v místním čase, linka FedEx a její zkopírované skeny, číslo DHL nebo FedExu v záznamu po předání, předání DHL a na irské lince FedExu, předání Swiss Post, pekingský čas a místní čas DHL u zkopírovaných řádků podle uvedeného města, odpověď na neznámé číslo, co Peek zobrazuje, zadržuje a vynechává, řádky DHL o špatné adrese, silniční linka přes Sin-ťiang a Kazachstán, zpožděný let, oznámení CTT Express, zkopírované řádky J&T Express Mexico do Mexika a čas Mexico City, dokončené proclení v cíli a řádky DHL o příjezdu, dovozním balíkovém centru a rozvozovém vozidle (9. listopadu), řádky DHL o neúspěšném doručení a ParcelShopu s textem odkazu nápovědy (10. listopadu), řádek letu pro nakládku (13. listopadu), hranice Kazachstánu a Ruska na silniční lince, předání poskytovateli na letecké lince do Španělska a poznámka UPS Access Point (14. listopadu)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – unijní manipulační poplatek €2 od 1. listopadu 2026
:::
