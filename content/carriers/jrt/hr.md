---
title: JRT praćenje: JRT…MM brojevi, skeniranja letova i DHL
description: Pratite JRT (今日通, Jinritong) pošiljku iz Xiamena u Kini: JRT…MM brojevi, kineska i engleska skeniranja letova, predaja za DHL/UPS/FedEx/CTT i kontakt.
slug: jrt-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, 厦门今日通商贸有限公司) je prekogranični otpremnik u Xiamenu u Kini čiji brojevi za praćenje imaju oblik `JRT`, deset znamenki i `MM`. Zalijepite svoj broj `JRT…MM` u polje iznad kako biste pratili pošiljku iz Kine kroz polazak leta, uvoznu carinu i predaju na zadnju milju: JRT-ov sustav za praćenje kopira skeniranja DHL-a za Europu, UPS-a za Sjedinjene Države i J&T Express Mexica za Meksiko, dok njegove linije za Španjolsku i Poljsku završavaju s CTT Expressom i InPostom, a FedEx linija za Irsku s FedExom.

## Broj za praćenje JRT: kako izgleda

Vlastiti tovarni listovi JRT-a sastoje se od JRT, deset znamenki i MM, ukupno 15 znakova; JRT su inicijali za 今日通. S izmišljenim znamenkama:

| Broj | Što je to |
| --- | --- |
| `JRT0000000000MM` | JRT, deset znamenki i MM: tovarni list JRT-a. |
| `JRT000000000MM` | Samo devet znamenki: nije format JRT-a. Provjerite nedostaje li znamenka. |
| `JRTO0000000000MM` | Slovo O nakon JRT: Peek ga čita kao `JRT0000000000MM`, jedini oblik koji JRT-ov sustav prepoznaje. |
| `UP0000000000000000` | UP i šesnaest znamenki: referenca pošiljatelja kojom se može pronaći JRT narudžba. Ništa ne pokazuje da je koriste samo pošiljatelji JRT-a. |
| `RR000000005CN` | Dva slova, devet znamenki i CN: broj [China Posta](carrier:china-post), a ne JRT-a. |

Razmaci i mala slova u Peeku nisu važni. Ne možete pronaći broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number). JRT-ov sustav pronalazi narudžbu i po vlastitoj referenci prodavatelja, upisanoj točno onako kako ju je prodavatelj napisao, uključujući crtice.

**Poveznica s brojevima umjesto naziva.** JRT-ov sustav praćenja radi na goloj adresi poslužitelja preko nešifriranog HTTP-a, a ne na web-domeni, i Peek ne poznaje nijednu drugu JRT web-stranicu. Poveznica na njega ima tu brojčanu adresu na mjestu naziva stranice te sadrži `trackIndex.htm`, `documentCode=` i broj ili referencu: možete je zalijepiti u Peek kakva jest. Sam Peek ne stavlja poveznicu na sustav praćenja jer bi nešifrirana HTTP poveznica slala vaš broj u otvorenom tekstu.

## Objašnjenje statusa praćenja JRT

Mnogi retci JRT-a napisani su na kineskom nakon čega slijedi vlastiti engleski JRT-a, i Peek ih navodi u cijelosti. Redoslijedom kojim ih pošiljka dobiva:

| JRT kaže | Što to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `货物电子信息已经收到` | „The electronic cargo information has been received“: prodavatelj je izradio narudžbu. Upisuje platforma Hualei (华磊) iza JRT-ova sustava, a ne skeniranje. | „Label created“ |
| `Shipment information received` | Podaci pošiljke stigli su u JRT; nitko još nije skenirao pošiljku. | „Label created“ |
| `到达收货点` | Stiglo na prijemno mjesto JRT-a: prvo skeniranje u rukama JRT-a. | „Received by carrier“ |
| `货物离开操作中心` | Pošiljka je napustila operativni centar JRT-a. | „In transit“ |
| `深圳集散中心 已收货` | Čvorište JRT-a u Shenzhenu zaprimilo je pošiljku nakon odlaska iz operativnog centra i prije leta. Peek ga prikazuje na engleskom: „Received at the Shenzhen distribution center“. | „In transit“ |
| `货物打包完成，已发往航司` | Zapakirano i poslano zrakoplovnoj kompaniji prije leta. Peek ga prikazuje na engleskom: „Goods packed and sent to the airline“. | „In transit“ |
| `抵达航司已起飞` | Kod zrakoplovne kompanije i let je poletio iz zračne luke navedene u retku. Peek prikazuje „Arrived at the airline, flight departed“. | „In transit“ |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Predano u zračnoj luci, čeka raspored leta. „Delivered“ znači do zračne luke, a ne vama. | „In transit“ |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Ocarinjeno za izvoz u Kini, čeka polazak leta na dan naveden na mjestu točkica. | „In transit“ |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Let je poletio. | „In transit“ |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Sletjelo. Palete se rastavljaju prije carine. | „In transit“ |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | U odredišnoj zračnoj luci, čeka preuzimanje i uvoznu carinu. | „At customs“ |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Sortiranje u toj zračnoj luci je sporo pa preuzimanje kasni, a JRT je zatražio ubrzanje. Kašnjenje, ne izgubljena pošiljka. | Bez novog statusa: ostaje prethodni |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Uvozno carinjenje je u tijeku. | „At customs“ |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Prošlo carinu i krenulo kamionom. | „In transit“ |
| `已交服务商 Delivered to service provider` | Predano tvrtki koja obavlja završnu dostavu. Nije dostavljeno vama. | „In transit“ |

Neke retke koje JRT piše samo na kineskom Peek prikazuje na engleskom koji koriste drugi otpremnici: `货物电子信息已经收到` kao „The electronic cargo information has been received“, `到达收货点` kao „Arrived at the receiving point“, `货物离开操作中心` kao „Goods leave the operation center“ i `快件操作完成` kao „Shipment departed from facility“. Zračnolučki redak kojim se rezervira let, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, navodi dan leta u objema polovicama; Peek ga prikazuje kao „Goods delivered to airport“, jer let tek slijedi. Još tri retka samo na kineskom dolaze prije leta, svi „In transit“: `分拣包裹已出库` kao „Sorted parcel has left the warehouse“ (nakon operativnog centra), `货物到达口岸，预计…号航班起飞` kao „Arrived at the port, booked on a flight“ (u luci polaska, s datumom leta uključujući godinu na mjestu točkica) i `预计…号航班飞` kao „Booked on a flight“ (mjesec.dan na mjestu točkica).

Na liniji za Europu još tri kasnija retka dolaze samo na kineskom, a Peek ih prikazuje na engleskom, svi „In transit“: `航班已抵达` kao „Flight has arrived“ (slijetanje u navedenoj europskoj zračnoj luci), `清关完成，中转德国中` kao „Customs cleared, in transit to Germany“ (ocarinjeno u zračnoj luci dolaska, na putu za predaju u Njemačkoj) i `抵达德国，已交服务商` kao „Arrived in Germany, handed to the delivering carrier“ (predano dostavnoj tvrtki, poput DHL-a; nije dostava vama).

**Cestom kroz Kazahstan.** Na cestovnoj liniji JRT-a prema Europi pošiljka napušta Kinu kopnom umjesto zrakoplovom, s pet redaka samo na kineskom koje Peek prikazuje na engleskom, svi „In transit“: `已装柜发车，待抵达新疆` kao „Loaded into a container and on its way to Xinjiang“ (nakon čvorišta u Shenzhenu), `已抵达新疆，换装/报关，待出境` kao „Arrived in Xinjiang for transloading and export declaration, waiting to leave China“, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` kao „Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one“ (čekanje na granici, ne izgubljena pošiljka), `已出境，哈萨克斯坦阿拉木图` kao „Left China, Almaty, Kazakhstan“ (preko granice, u Almatyju) i `哈俄边境，待办理手续进入俄罗斯` kao „At the Kazakhstan–Russia border, awaiting the formalities to enter Russia“ (granica tranzitne države, ne carina vaše zemlje).

**Retci samo na engleskom.** Drugi retci JRT-a dolaze samo na engleskom, u Peeku svi „In transit“ osim ako nije navedeno drugačije:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: na putu prema letu. `Domestic customs clearance completed` je kineska izvozna carina, ne carina vaše zemlje.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: rezerviranje leta.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` ili `Estimated arrival date is …`, s datumima na mjestu točkica: let je rezerviran.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: u zraku.
- `Sorry, the second flight has been delayed and is expected to … land`: povezni let kasni nakon polaska prvog; novi dan slijetanja je na mjestu točkica.
- `During transportation to …`, s odredišnom državom na mjestu točkica: na putu prema toj zemlji.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (obavijest zrakoplovne kompanije o dolasku), `Dismantling and picking up goods in progress`: sletjelo, prije carine.
- `Customs clearance of the cargo is in progress` i `Arrived at customs clearance warehouse` (u carinskom skladištu u odredišnoj zemlji): „At customs“. Zatim `Customs clearance completed` ili `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` i `The goods have been handed over to the carrier`: na putu prema dostavnoj tvrtki ili predano njoj. Nije dostava vama.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (u skladištu JRT-a u odredišnoj zemlji) i `It has been handed over to the service provider.` (dostavnoj tvrtki, poput FedExa): nakon carine, nije prvo skeniranje.
- `It has been transferred to the provider`: na zračnoj liniji za Španjolsku, nakon prijevoza iz Nizozemske, predano dostavnoj tvrtki. Nije dostava vama niti prvo skeniranje.
- `returned shipment has been received by processing center`: vraćena pošiljka stigla je natrag u centar JRT-a („Returned to sender“).

U retcima `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` i `Sorry, the second flight has been delayed and is expected to … land` datumi su u obliku mjesec.dan: 11.12 znači 12. studenoga.

**Retci s kosom crtom.** Na nekim pošiljkama JRT povezuje kineski i engleski kosom crtom, svi „In transit“ u Peeku: `预计…航班/Flight scheduled for …` (let je rezerviran, dan je u objema polovicama na mjestu točkica), `航班已启运/Package in transit to destination country` (u zraku), `航班已落地，拆板中/Package arrived at destination country` (sletjelo, prije carine) i `货物已清关完成/Import customs clearance complete` (prošlo uvoznu carinu, prije prvog skeniranja dostavne tvrtke). Prije njih, `国内清关完成` je kineska izvozna carina, ne carina vaše zemlje („In transit“). `预计配载航班…月…日,Expected flight on …`, sa zarezom umjesto kose crte, navodi let na koji se pošiljka treba ukrcati, s danom u objema polovicama na mjestu točkica (`11月11日` i `November 11th` za 11. studenoga): let tek slijedi („In transit“), a Peek taj dan ne uzima kao datum dostave. `航班已起飞,The flight has taken off from the origin`, također sa zarezom: let je poletio („In transit“).

**Retci DHL-a i FedExa.** Prema Europi sustav nastavlja sa skeniranjima DHL-a, uglavnom malim slovima: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL ima podatke naljepnice: „Label created“), `shipment in transit to dhl` (na putu prema DHL-u prije leta: „In transit“), `A preferred location was designated as a reception option for this shipment.` (mjesto koje ste odabrali za dostavu, zabilježeno dok je pošiljka još na putu prema DHL-u: ne mijenja status), `The shipment has been posted by the sender at the retail outlet` (JRT je predao pošiljku u poslovnici Deutsche Posta), `pick-up was successful.` (DHL je preuzeo pošiljku nakon predaje JRT-a, a ne vaše preuzimanje), `the shipment has been processed in the parcel center of origin` i `loaded to movement / tour vehicle` („In transit“). Kopiraju se i kasniji retci DHL-a: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` i `The shipment is being prepared for delivery in the delivery depot` (depo priprema dostavu koja još nije krenula), svi „In transit“; `The shipment has been loaded onto the delivery vehicle` (na dostavnoj ruti DHL-a: „Out for delivery“); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` ili `The recipient was not present. Please find more information here.` (dostava nije uspjela, a kod prve i zadnje formulacije nikoga nije bilo kod kuće; „Please find more information here“ tekst je DHL-ove poveznice za pomoć) i `not delivered-bad address` (vozač nije mogao pronaći adresu), svi „Delivery attempted“; `held for consignee collection` (ostavljeno na mjestu preuzimanja) i `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (ostavljeno u ParcelShopu ili poslovnici za vaše preuzimanje), oba „Ready for pickup“; `shipment will be returned to origin-not ordered` (odbijeno kao nenaručeno) i `shipment will be returned to origin-bad address` (vraća se jer se adresa nije mogla pronaći), oba „Returned to sender“; te `the shipment has been successfully delivered` („Delivered“, ili „Returned to sender“ kada slijedi nakon retka o povratu, jer je pošiljka tada stigla natrag pošiljatelju). Neke pošiljke umjesto toga počinju s `Shipment information sent to FedEx`: podaci naljepnice poslani su FedExu koji dostavlja zadnju dionicu („Label created“). Sustav zatim kopira FedExova skeniranja na engleskom, poput `Arrived at FedEx hub`, `Departed FedEx hub` i `On the way`, svi „In transit“. FedExov `Delivery option requested, hold request received - check back later for shipment status` znači da je primatelj zatražio da FedEx zadrži pošiljku i FedEx je zaprimio zahtjev; pošiljka je i dalje „In transit“.

**Retci JRT-a i UPS-a za Sjedinjene Države.** Na liniji za Sjedinjene Države JRT piše samo na kineskom, a Peek prikazuje retke na engleskom, svi „In transit“: `…号航班`, s mjesecom i danom leta na mjestu točkica (`10/22号航班` je 22. listopada), kao „Booked on a flight“; `航班已飞` kao „Flight has flown“; `航班抵达` kao „Flight has arrived“; `提货中` kao „Picking up the goods“ (u zračnoj luci nakon slijetanja i prije carine); `清关完成，已提货，待交仓` kao „Customs clearance completed, goods picked up, awaiting hand-over to the warehouse“; i `已交仓` kao „Handed over to the warehouse“, skladištu dostavne tvrtke prije prvog UPS-ova skeniranja u pogonu. Sustav zatim kopira UPS-ova skeniranja na kineskom, koja Peek prikazuje vlastitim engleskim UPS-a: `发件人已创建标签，但是 UPS 尚未收到包裹。` („Shipper created a label, UPS has not received the package yet.“: „Label created“); `等待递送至 UPS Access Point? 地点。` („Awaiting delivery to a UPS Access Point location.“, UPS-ova bilješka da pošiljka ide na UPS Access Point, koja se može pojaviti prije prvog skeniranja JRT-a; sustav zapisuje UPS-ov znak registriranog žiga kao upitnik), koja ne mijenja status; `抵达设施` („Arrived at Facility“), `离开设施` („Departed from Facility“), `UPS 设施处理` („Processing at UPS Facility“) i `已提取` („Picked Up“, između UPS-ovih skeniranja pogona, nije vaše preuzimanje), svi „In transit“; `已装上递送车辆` („Loaded on Delivery Vehicle“) i `准备今天递送` („Out For Delivery Today“), „Out for delivery“; te `已递送` („Delivered“).

**Retci J&T Express Mexica za Meksiko.** Na liniji JRT-a za Meksiko, nakon carine, sustav kopira retke J&T Express Mexica na španjolskom, s gradom i objektom J&T-a u zagradama 【】 (ovdje prikazano kao 【…】), svi „In transit“ u Peeku do dostavne rute: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (kurir J&T-a, imenovan na mjestu točkica, preuzeo je ocarinjenu pošiljku: korak na putu, nije prvo skeniranje pošiljke niti vaše preuzimanje; JRT-ov sustav može prikazati ¡ kao ?, a može slijediti i telefonski broj J&T-a), zatim `【…】Tu envío ha llegado a【…】` (stigla u objekt J&T-a) i `【…】Tu envío ha salido de【…】con destino a【…】` (napustila jedan objekt J&T-a prema sljedećem). Kada pošiljka stigne u dostavni objekt J&T-a, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` znači da je kurir J&T-a, imenovan na mjestu točkica, na putu prema vašoj adresi: „Out for delivery“ (iza rečenice može slijediti dodatni tekst).

Na liniji za Europu vlastiti retci JRT-a su po pekinškom vremenu: 17:00 ondje je 09:00 u Londonu i 10:00 u Berlinu zimi. Kopirani retci DHL-a su po lokalnom vremenu DHL-a: oni koji počinju s `The shipment …`, `The international shipment …`, `the instruction data …` ili `A preferred location …`, retci o vozilima za prijevoz i dostavu, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` i `shipment will be returned to origin …`. Peek čita takav redak koji navodi grad u Njemačkoj ili odredišnoj zemlji po vremenu tog grada. Bez grada (oznaka države pokraj retka ne navodi grad) čita podatke naljepnice i retke o polaznom i izvoznom paketnom centru te prijevozu u odredišnu zemlju po njemačkom vremenu, a ostalo po vremenu odredišne zemlje (njemačko vrijeme ako zapis JRT-a ne navodi odredište). Peek čita kopirana skeniranja UPS-a i svaki redak smješten u SAD po lokalnom vremenu tog mjesta (UPS-ovu bilješku Access Point samo kada navodi mjesto u SAD). Kopirani retci J&T Express Mexica su po satu J&T-a u Mexico Cityju, 14 sati iza Pekinga, i Peek ih tako čita, dok vlastiti retci JRT-a na toj ruti ostaju po pekinškom vremenu.

## Tko dostavlja JRT pošiljke

**Za Europu**, linije JRT-a završavaju s DHL-om — sve osim FedEx linije za Irsku (dolje), linije za Španjolsku koja završava s CTT Expressom i linije za Poljsku koja završava s InPostom. Na linijama s DHL-om JRT predaje pošiljku u poslovnici Deutsche Posta, a njegov sustav kopira skeniranja DHL-a. Nakon što JRT preda pošiljku, njegov zapis sadrži broj DHL-a umjesto broja JRT-a, iako i dalje bez naziva linije. Kada Peek može prepoznati da je taj broj DHL-ov, prikazuje „Delivery with DHL“ uz broj (ili „Announced to DHL, not received yet“ dok DHL ima samo najavu bez vlastitog skeniranja) i prelazi na DHL-ovo vlastito praćenje čim DHL skenira pošiljku (više dolje). Ako ne, zatražite od prodavatelja broj DHL-a: praćenje DHL-a prati pošiljku do dostave (pogledajte [DHL Paket](carrier:dhl) za njegove brojeve i statuse). Na liniji za Španjolsku `En tránsito internacional. Pendiente de recepción en CTT Express` znači da je CTT Express obaviješten o dolasku pošiljke, ali je još nema („In transit“).

**Uvozne naknade u EU.** Na zračnim linijama JRT-a pošiljka prolazi uvoznu carinu u zračnoj luci slijetanja (retci „At customs“ iznad). Od 1. studenoga 2026. EU naplaćuje naknadu za rukovanje od €2 po vrsti proizvoda za robu kupljenu online izvan EU; tko je naplaćuje zajedno s PDV-om ili carinom navedeno je u članku [pošiljke zadržane na carini](guide:customs).

**Za Sjedinjene Države**, linije JRT-a završavaju s UPS-om: JRT predaje pošiljku u skladištu dostavne tvrtke (`已交仓`), a njegov sustav kopira skeniranja UPS-a sve do dostave.

**Za Meksiko**, linija JRT-a završava s J&T Express Mexicom, čija skeniranja na španjolskom sustav kopira (iznad).

**Na FedEx liniji za Irsku**, čiji naziv proizvoda uključuje FedEx, JRT predaje pošiljku FedExu, a zapis potom sadrži broj FedExa umjesto broja JRT-a. Kada taj broj odgovara jednom od FedExovih formata, Peek prikazuje „Delivery with FedEx“ uz broj (ili „Announced to FedEx, not received yet“ dok FedEx ima samo najavu) i prelazi na FedExovo vlastito praćenje čim FedEx skenira pošiljku, kao i kod DHL-a (više dolje). Kad god FedEx dostavlja, a Peek ne prikazuje FedEx broj, zatražite ga od prodavatelja i pratite na [FedExu](carrier:fedex).

**Drugdje** Peek ne zna tko dostavlja JRT pošiljke. Pitajte prodavatelja koja tvrtka dostavlja vašu narudžbu i pod kojim brojem: pokušaji dostave, mjesta preuzimanja i rokovi čuvanja ovise o pravilima te tvrtke. Traže od vas uvozne naknade? Pogledajte [pošiljke zadržane na carini](guide:customs).

## JRT pošiljka ne stiže ili je praćenje zapelo

**Samo prvi retci.** `货物电子信息已经收到`, `Shipment information received` ili sam redak naljepnice DHL-a odnosno FedExa znači da je prodavatelj rezervirao pošiljku, ali je nitko nije skenirao. Ako nakon nekoliko dana nema ničeg novog, pitajte prodavatelja je li zaista poslana.

**Čekanje leta.** Redak o letu daje dan za koji je let rezerviran, a `航班延误，预计…号飞出 Flight delayed, estimated departure on …` daje novi dan. Ako taj dan prođe bez retka o polasku, javite prodavatelju.

**Ništa nakon `已交服务商`, `Delivery to final service provider` ili `已交仓`.** Dio JRT-a je gotov. Ako njegov sustav ne kopira skeniranja DHL-a, UPS-a, FedExa ili J&T Express Mexica, a ni Peek ne prikazuje broj DHL-a ili FedExa, sljedeći koraci su na praćenju dostavne tvrtke: zatražite taj broj od prodavatelja. Više u [zašto se praćenje prestaje ažurirati](guide:tracking-not-updating) i [praćenje pošiljke iz Kine](guide:tracking-from-china).

**Ništa nije pronađeno.** Za broj koji ne poznaje, JRT-ov sustav prikazuje jedan rezultat s brojem kao referencom i svim ostalim stupcima praznima. Peek taj odgovor tumači kao nepronađen: prikazuje „Waiting for JRT“, a dva dana kasnije „Check the tracking number“. Usporedite broj s porukom prodavatelja, znak po znak.

**Adresa nije pronađena.** Nakon `not delivered-bad address` provjerite adresu na svojoj narudžbi i odmah javite prodavatelju. Ako slijedi `shipment will be returned to origin-bad address`, pošiljka se vraća: zatražite od prodavatelja povrat novca ili novu pošiljku.

**Dostavljeno, ali ništa nije stiglo.** Skeniranje dostave pripada dostavnoj tvrtki, a ne JRT-u: pitajte tu tvrtku, pa obavijestite prodavatelja. Više u [označeno dostavljeno, ali nije primljeno](guide:delivered-not-received).

**Izgubljeno ili vraćeno.** Prodavatelj je rezervirao pošiljku kod JRT-a, stoga od prodavatelja ili platforme zatražite povrat novca ili novu pošiljku. Pogledajte [izgubljene pošiljke](guide:lost-parcel) i [vraćeno pošiljatelju](guide:returned-to-sender).

## Kontakt broj i korisnička služba JRT

Na dan 29. listopada 2026. Peek nije pronašao nikakve kontakt podatke za JRT: ne poznaje nijednu drugu web-stranicu tvrtke osim njezina sustava za praćenje niti telefonski broj, e-poštu ili adresu za primatelje. Prodavatelj je rezervirao pošiljku kod JRT-a i on je taj kojega trebate pitati za narudžbu, odnosno platformu ako prodavatelj ne odgovara.

## Pratite JRT pošiljku pomoću Peeka

[Peek](/) prepoznaje JRT broj po njegovu obliku — JRT, deset znamenki i MM, koji ne koristi nijedan drugi prijevoznik u njegovu katalogu — kao i poveznicu na JRT-ov sustav praćenja (iznad). Za UP referencu sa šesnaest znamenki Peek pita JRT-ov sustav poznaje li je i odabire JRT ako je potvrdi. Svaka druga referenca nema prepoznatljiv oblik: svejedno je zalijepite jer Peek prati više od 4.500 prijevoznika, zatim pritisnite „Change“ i odaberite JRT (upisivanje 今日通 ili Jinritong također ga pronalazi), ili koristite „Change carrier“ na već dodanoj pošiljci. Kada pratite referencu, Peek potom prikazuje JRT broj pod „JRT tracks this as“, sve dok JRT ne preda pošiljku i zapis umjesto njega ne sadrži broj DHL-a ili FedExa. Peek ipak uklanja crtice, pa se referenca s crticama neće pronaći putem Peeka: zatražite od prodavatelja broj JRT…MM.

Peek prikazuje status, svaki redak s njegovim mjestom i odredišnu zemlju kada je zapis JRT-a navodi, vodeći se retcima radije nego sažetkom zapisa. Vremena se čitaju po pekinškom vremenu, osim na retcima s drugim satom (iznad), i prikazuju u vremenskoj zoni vašeg uređaja. Peek zadržava po strani redak napisan više od dvanaest sati prije vremena koje nosi, ili više od šest sati prije njega u istoj sekundi kao takav redak, te svaki redak datiran nakon provjere. Povijest tada počinje s „Other sites may show more steps, but they’re only predictions.“ dok pošiljka nije dostavljena ili vraćena, a „Show them“ prikazuje te retke sivo, svaki s „Predicted for“ i njegovim danom. Takav redak nikada se ne broji kao skeniranje: ne mijenja status i ne šalje obavijest. Peek izostavlja imena, adresu, poštanske brojeve, težinu, naknade, potpis i dokaz o dostavi te ne prikazuje očekivani datum dostave: JRT ga ne daje.

Za Sjedinjene Države Peek prati pošiljke na JRT-ovu sustavu, sa skeniranjima UPS-a koja kopira, osim ako zapis JRT-a sadrži vlastiti broj dostavnog prijevoznika, kao UPS-ov 1Z…: tada Peek prelazi na tog prijevoznika, kao i s ostalim brojevima dolje. Za Europu, čim zapis JRT-a sadrži broj za koji Peek može prepoznati da je DHL-ov, Peek pita i DHL te prelazi na DHL-ovo praćenje kada DHL pokaže skeniranje barem jednako novo kao zadnje JRT-ovo, čuvajući skeniranja JRT-a u povijesti; dotad ostaje na JRT-ovu sustavu s kopiranim skeniranjima DHL-a. Na FedEx liniji za Irsku Peek čini isto s FedExom čim zapis JRT-a sadrži broj u jednom od FedExovih formata. Peek predaje i [Swiss Postu](carrier:swiss-post) kada zapis navodi liniju i broj Swiss Posta za pošiljku u Švicarsku ili Lihtenštajn. Uz drugi broj u zapisu umjesto JRT-ova, Peek pita poštu odredišne zemlje ako je riječ o međunarodnom prijamnom broju pošiljke (dva slova, devet znamenki, dva slova), inače jedinog prijevoznika čijem obliku sigurno odgovara, i prelazi onamo na isti način. Uz bilo koji drugi dostavni broj od prodavatelja, dodajte ga kao zasebnu pošiljku.

Dok imate pošiljku otvorenu ili na dan dostave s uključenim obavijestima, Peek provjerava najviše svakih 10 minuta; inače svaki sat, kao i u svakom slučaju nakon što JRT utihne (12 sati na prvim retcima ili dva dana bez novosti). Čim je pošiljka „Out for delivery“, Peek provjerava najviše svake 2 minute od 06:00 po lokalnom vremenu na dan dostave dok JRT ili prijevoznik kojem je predana izravno odgovara (svakih 5 minuta kada provjera kod tog prijevoznika treba preglednik, kao što DHL, FedEx i UPS znaju trebati). Putem servisa za praćenje provjerava svaki sat, svaka 3 sata nakon mirnog dana i najviše svakih 15 minuta na dan dostave pod istim uvjetom. Nakon predaje prijevozniku koji ima vlastiti ritam, Peek ga slijedi, uključujući i na dostavi. Na liniji za Europu kopirani redak DHL-a `The shipment has been loaded onto the delivery vehicle` postavlja taj status (nakon predaje to čini vlastito praćenje novog prijevoznika), na liniji za SAD to čine kopirani retci UPS-a `已装上递送车辆` i `准备今天递送`, a na liniji za Meksiko `…está en camino a tu domicilio.` od J&T Express Mexica. Može vas obavještavati o svakom skeniranju, samo o važnim koracima ili „Delivery only“. „Important steps“ (dostava, preuzimanje, carina, neuspjeli pokušaji i povrati) upozorava vas na JRT-ove retke „At customs“ i `returned shipment has been received by processing center`, na kopirane DHL-ove retke o dostavi, neuspjelom pokušaju, mjestu preuzimanja, uručenju i povratu, na kopirane UPS-ove retke o dostavi i uručenju te na kopirani redak J&T Express Mexica `…está en camino a tu domicilio.`, ali ne na JRT-ove letove, `已交服务商` ili `已交仓`. Peek ne može kontaktirati JRT ni prodavatelja umjesto vas.

## Pitanja o praćenju JRT pošiljaka

### Što je JRT (今日通 / Jinritong) i kako izgleda broj JRT…MM?

JRT je 厦门今日通商贸有限公司 (Xiamen Jinritong), otpremnik u Xiamenu u Kini. Njegovi tovarni listovi imaju 15 znakova (`JRT`, deset znamenki i `MM`; devet znamenki znači da jedna nedostaje), a njegov sustav za praćenje radi na platformi Hualei (华磊).

### Zašto JRT kaže „delivered“ kad moja pošiljka nije stigla?

Zbog engleskih prijevoda JRT-a: `Cargo delivered to airport` znači da je JRT ostavio pošiljku za let, a `Delivered to service provider` ili `Delivery to final service provider` znači predaju lokalnom prijevozniku. Nijedno ne znači dostavljeno vama, i Peek ih zadržava kao „In transit“.

### Tko dostavlja JRT pošiljke u Europi, SAD-u i Meksiku?

Za Europu većina JRT linija predaje DHL-u (uz CTT Express na liniji za Španjolsku, InPost u Poljskoj i FedEx na FedEx liniji za Irsku). Za Sjedinjene Države JRT predaje UPS-u, a za Meksiko J&T Express Mexicu. Drugdje pitajte prodavatelja koja tvrtka dostavlja i za njezin broj.

### Primjenjuju li se carinske naknade EU na JRT pošiljke iz Kine?

Za internetske narudžbe poslane izvan EU, naknada Europske komisije za rukovanje u EU od €2 po vrsti proizvoda primjenjuje se od 1. studenoga 2026. uz pripadajuću carinu ili PDV; pogledajte [pošiljke zadržane na carini](guide:customs) o tome kako je prijevoznici naplaćuju.

### Kako kontaktirati JRT zbog zapele ili izgubljene pošiljke?

Kontaktirajte prodavatelja ili platformu na kojoj ste naručili — prodavatelj je rezervirao pošiljku kod JRT-a. Osim njegova nešifriranog HTTP sustava praćenja, Peek nije pronašao web-stranicu, telefonski broj ni adresu e-pošte za primatelje za JRT.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – naziv i inicijali tvrtke, platforma Hualei, sustav praćenja na goloj adresi preko čistog HTTP-a, njegove poveznice i izostanak objavljene poveznice, formati brojeva JRT…MM i UP, slovo O iza JRT čitano kao JRT, pretraga po broju ili referenci s crticama, tekstovi redaka i njihovi stupnjevi, engleski za čisto kineske retke, kineski retci za Europu od slijetanja do predaje u Njemačkoj, kopirani retci DHL-a i poslovnica Deutsche Posta, američka linija i kopirani retci UPS-a po lokalnom vremenu, FedEx linija i njezina kopirana skeniranja, broj DHL-a ili FedExa u zapisu nakon predaje, predaja DHL-u i na FedEx liniji za Irsku FedExu, predaja Swiss Postu, pekinško vrijeme i lokalno vrijeme DHL-a za kopirane retke prema gradu, odgovor za nepoznat broj, što Peek prikazuje, zadržava i izostavlja, DHL-ovi retci za pogrešnu adresu, cestovna linija kroz Xinjiang i Kazahstan, kašnjenje leta, obavijest CTT Expressa, kopirani retci J&T Express Mexica za Meksiko i vrijeme Mexico Cityja, završeno carinjenje na odredištu te DHL-ovi retci dolaska, uvoznog paketnog centra i dostavnog vozila (9. studenoga), DHL-ovi retci za neuspjelu dostavu i ParcelShop s tekstom poveznice za pomoć (10. studenoga), redak o letu za ukrcaj pošiljke (13. studenoga), granica Kazahstan–Rusija na cestovnoj liniji, prijenos pružatelju na zračnoj liniji za Španjolsku i bilješka UPS Access Point (14. studenoga)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada EU za rukovanje od €2 od 1. studenoga 2026.
:::
