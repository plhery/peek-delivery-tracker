---
title: JRT praćenje pošiljke: JRT…MM brojevi, letovi i DHL
description: Pratite JRT (今日通, Jinritong) pošiljku iz Sjamena u Kini: brojevi JRT…MM, kineski i engleski statusi letova, predaja DHL/UPS/FedEx/CTT i kontakt.
slug: jrt-pracenje-posiljke
published: 2026-11-29
updated: 2026-11-29
---

JRT (今日通, Jinritong, `厦门今日通商贸有限公司`) je prekogranični špediter iz Sjamena u Kini čiji brojevi za praćenje imaju oblik `JRT`, deset cifara i `MM`. Nalepite svoj broj `JRT…MM` u polje iznad da pratite pošiljku iz Kine kroz poletanje leta, uvoznu carinu i predaju za poslednju milju: praćenje JRT-a kopira skeniranja DHL-a za Evropu, UPS-a za Sjedinjene Države i J&T Express Mexico za Meksiko, dok njegove linije za Španiju i Poljsku završavaju kod CTT Expressa i InPosta, a FedEx linija za Irsku kod FedExa.

## Broj za praćenje JRT-a: kako izgleda

Sopstveni tovarni listovi JRT-a sastoje se od `JRT`, deset cifara i `MM`, ukupno 15 znakova; `JRT` su inicijali naziva `今日通`. Sa izmišljenim ciframa:

| Broj | Šta predstavlja |
| --- | --- |
| `JRT0000000000MM` | `JRT`, deset cifara i `MM`: tovarni list JRT-a. |
| `JRT000000000MM` | Samo devet cifara: nije oblik JRT-a. Proverite da li nedostaje cifra. |
| `JRTO0000000000MM` | Slovo `O` posle `JRT`: Peek ga čita kao `JRT0000000000MM`, jedini oblik koji praćenje JRT-a poznaje. |
| `UP0000000000000000` | `UP` i šesnaest cifara: referenca pošiljaoca koja može pronaći JRT porudžbinu. Ništa ne pokazuje da je koriste samo JRT-ovi pošiljaoci. |
| `RR000000005CN` | Dva slova, devet cifara i `CN`: broj [China Posta](carrier:china-post), ne JRT-a. |

Razmaci i mala slova nisu bitni u Peeku. Ne možete da pronađete broj? Pogledajte [kako pronaći broj za praćenje](guide:find-tracking-number) (na engleskom). Praćenje JRT-a takođe pronalazi porudžbinu prema sopstvenoj referenci prodavca, unetoj tačno onako kako ju je prodavac napisao, sa sve crticama.

**Veza sa brojevima umesto imena.** Praćenje JRT-a radi na goloj adresi servera preko običnog HTTP-a, ne na veb domenu, i Peek ne zna nijedan drugi sajt JRT-a. Veza ka njemu ima tu brojčanu adresu umesto naziva sajta i sadrži `trackIndex.htm`, `documentCode=` i broj ili referencu: možete je nalepiti u Peek kakva jeste. Sam Peek ne stavlja link ka praćenju: veza preko običnog HTTP-a prenela bi vaš broj nešifrovano.

## Objašnjenje statusa praćenja JRT-a

Mnogi redovi JRT-a su na kineskom praćeni sopstvenim engleskim prevodom JRT-a, i Peek ih navodi cele. Redosledom kojim ih pošiljka dobija:

| JRT kaže | Šta to znači za vas | Peek prikazuje |
| --- | --- | --- |
| `货物电子信息已经收到` | „Elektronske informacije o teretu su primljene”: prodavac je kreirao porudžbinu. Zapisuje Hualei (华磊), platforma iza JRT-ovog praćenja, nije skeniranje. | „Label created” |
| `Shipment information received` | Podaci o pošiljci su stigli do JRT-a; niko još nije skenirao pošiljku. | „Label created” |
| `到达收货点` | Stiglo u prijemnu tačku JRT-a: prvo skeniranje u rukama JRT-a. | „Received by carrier” |
| `货物离开操作中心` | Pošiljka je napustila operativni centar JRT-a. | „In transit” |
| `深圳集散中心 已收货` | Čvorište JRT-a u Šendženu primilo je pošiljku, nakon što je napustila operativni centar i pre leta. Peek to prikazuje na engleskom: „Received at the Shenzhen distribution center”. | „In transit” |
| `货物打包完成，已发往航司` | Upakovano i na putu ka avio-kompaniji, pre leta. Peek to prikazuje na engleskom: „Goods packed and sent to the airline”. | „In transit” |
| `抵达航司已起飞` | Kod avio-kompanije, i let je poleteo sa aerodroma navedenog u redu. Peek prikazuje „Arrived at the airline, flight departed”. | „In transit” |
| `货物已交机场,等待航班安排中 Cargo delivered to airport, pending flight arrangement` | Predato na aerodromu, čeka raspored leta. „Delivered” znači aerodromu, ne vama. | „In transit” |
| `报关已放行等待…号航班起飞 Customs released,Awaiting departure on flight of the …` | Ocarinjeno za izvoz u Kini, čeka let na dan naveden na mestu tačkica. | „In transit” |
| `航班起飞，以实际抵达为准 Flight departure subject to actual arrival time` | Let je poleteo. | „In transit” |
| `航班落地，拆板中 Flight landing, dismantling board in progress` | Sletelo. Palete se rasklapaju pre carine. | „In transit” |
| `机场内等待提货，等待清关 Waiting for cargo pickup and customs clearance at the airport.` | Na odredišnom aerodromu, čeka preuzimanje i uvozno carinjenje. | „At customs” |
| `理货较慢，导致提货缓慢，已催促尽快处理 Slow cargo sorting has resulted in delayed pickup. We have followed up for prompt handling.` | Sortiranje na tom aerodromu je sporo, pa preuzimanje kasni, a JRT je zatražio ubrzanje. Kašnjenje, ne izgubljena pošiljka. | Bez novog statusa: ostaje prethodni |
| `已提货，清关中 The goods have been picked up and are currently undergoing customs clearance` | Uvozno carinjenje je u toku. | „At customs” |
| `清关完成，卡车发运 Customs clearance completed; truck dispatched.` | Prošlo carinu i krenulo kamionom. | „In transit” |
| `已交服务商 Delivered to service provider` | Predato kompaniji koja dostavlja poslednju deonicu. Nije uručeno vama. | „In transit” |

Neki redovi koje JRT piše samo na kineskom prikazuju se u Peeku na engleskom kakav koriste drugi špediteri: `货物电子信息已经收到` kao „The electronic cargo information has been received”, `到达收货点` kao „Arrived at the receiving point”, `货物离开操作中心` kao „Goods leave the operation center” i `快件操作完成` kao „Shipment departed from facility”. Red sa aerodroma koji zakazuje let, `货物已交机场,预计…号的航班 Goods delivered to airport, scheduled on flight of the …`, navodi dan leta u obe polovine; Peek ga prikazuje kao „Goods delivered to airport”, jer let tek sledi. Još tri isključivo kineska reda dolaze pre leta, svi „In transit”: `分拣包裹已出库` kao „Sorted parcel has left the warehouse” (posle operativnog centra), `货物到达口岸，预计…号航班起飞` kao „Arrived at the port, booked on a flight” (u izlaznoj luci, sa datumom leta uključujući godinu na mestu tačkica) i `预计…号航班飞` kao „Booked on a flight” (mesec.dan na mestu tačkica).

Na liniji za Evropu, još tri kasnija reda dolaze samo na kineskom i Peek ih prikazuje na engleskom, svi „In transit”: `航班已抵达` kao „Flight has arrived” (sletanje na evropski aerodrom koji navodi), `清关完成，中转德国中` kao „Customs cleared, in transit to Germany” (ocarinjeno na dolaznom aerodromu, na putu ka predaji u Nemačkoj) i `抵达德国，已交服务商` kao „Arrived in Germany, handed to the delivering carrier” (predato dostavnoj kompaniji, poput DHL-a; nije uručenje vama).

**Drumom kroz Kazahstan.** Na drumskoj liniji JRT-a za Evropu, pošiljka napušta Kinu kopnenim putem umesto avionom, sa pet redova samo na kineskom koje Peek prikazuje na engleskom, svi „In transit”: `已装柜发车，待抵达新疆` kao „Loaded into a container and on its way to Xinjiang” (posle čvorišta u Šendženu), `已抵达新疆，换装/报关，待出境` kao „Arrived in Xinjiang for transloading and export declaration, waiting to leave China”, `因哈萨克斯坦拥堵，外车入境新疆拥堵缓慢，在等待外车倒装后报关出境。` kao „Congestion in Kazakhstan is slowing foreign trucks into Xinjiang; the parcel will be declared for export once it is reloaded onto one” (čekanje na granici, ne izgubljena pošiljka), `已出境，哈萨克斯坦阿拉木图` kao „Left China, Almaty, Kazakhstan” (preko granice, u Almatiju) i `哈俄边境，待办理手续进入俄罗斯` kao „At the Kazakhstan–Russia border, awaiting the formalities to enter Russia” (granica tranzitne zemlje, ne carina vaše zemlje).

**Redovi samo na engleskom.** Drugi redovi JRT-a stižu samo na engleskom, svi „In transit” u Peeku osim ako nije drugačije naznačeno:

- `Shipment arrived at facility`, `Sending to the airport`, `The goods have been packed and sent to the airline`, `Package has been packed and delivered to airport`, `Cargo handed over to the airline`: na putu ka letu. `Domestic customs clearance completed` je izvozno carinjenje Kine, ne carina vaše zemlje.
- `Arriving at the airport - arranging flights`, `Arriving at the airline, in the process of booking a flight`: zakazivanje leta.
- `Flight is expected to take off on …`, `The flight is expected to depart on … and land on …`, `Estimated departure is …` ili `Estimated arrival date is …`, sa datumima na mestu tačkica: let je zakazan.
- `Flight has flown`, `The flight has departed and is expected to … land`, `The flight has taken off`: u vazduhu.
- `Sorry, the second flight has been delayed and is expected to … land`: vezani let kasni nakon što je prvi poleteo; novi dan sletanja je na mestu tačkica.
- `During transportation to …`, sa odredišnom zemljom na mestu tačkica: na putu ka toj zemlji.
- `Flight has arrived`, `The flight has arrived and is awaiting dismantling`, `Arrived at Destinated Airport`, `The NOA has been received` (obaveštenje avio-kompanije o prispeću), `Dismantling and picking up goods in progress`: sletelo, pre carine.
- `Customs clearance of the cargo is in progress` i `Arrived at customs clearance warehouse` (u carinskom skladištu u odredišnoj zemlji): „At customs”. Zatim `Customs clearance completed` ili `Customs clearance in destination country completed`.
- `In transit to final service provider`, `Delivery to final service provider` i `The goods have been handed over to the carrier`: na putu ka dostavnoj kompaniji ili joj je predato. Nije uručenje vama.
- `The cargo has been picked up and arrived at the warehouse，awaiting outbound shipment` (u skladištu JRT-a u odredišnoj zemlji) i `It has been handed over to the service provider.` (dostavnoj kompaniji, poput FedExa): posle carine, ne prvo skeniranje.
- `It has been transferred to the provider`: na avio-liniji za Španiju, posle prevoza iz Holandije, predato dostavnoj kompaniji. Nije uručenje vama, niti prvo skeniranje.
- `returned shipment has been received by processing center`: vraćena pošiljka stigla je nazad u centar JRT-a („Returned to sender”).

U redovima `The flight is expected to depart on … and land on …`, `The flight has departed and is expected to … land` i `Sorry, the second flight has been delayed and is expected to … land`, datumi su mesec.dan: `11.12` je 12. novembar.

**Redovi sa kosom crtom.** Na nekim pošiljkama JRT spaja kineski i engleski kosom crtom, svi „In transit” u Peeku: `预计…航班/Flight scheduled for …` (let je zakazan, njegov dan u obe polovine), `航班已启运/Package in transit to destination country` (u vazduhu), `航班已落地，拆板中/Package arrived at destination country` (sletelo, pre carine) i `货物已清关完成/Import customs clearance complete` (prošlo uvoznu carinu, pre prvog skeniranja dostavne kompanije). Pre njih, `国内清关完成` je izvozno carinjenje Kine, ne carina vaše zemlje („In transit”). `预计配载航班…月…日,Expected flight on …`, sa zarezom umesto kose crte, imenuje let na koji pošiljka treba da bude ukrcana, sa njegovim danom u obe polovine (`11月11日` i `November 11th` za 11. novembar): let tek predstoji („In transit”) i Peek taj dan ne uzima kao datum isporuke. `航班已起飞,The flight has taken off from the origin`, takođe sa zarezom: let je poleteo („In transit”).

**Redovi DHL-a i FedExa.** Ka Evropi, praćenje nastavlja skeniranjima DHL-a, uglavnom malim slovima: `the instruction data for this shipment have been provided by the sender to dhl electronically` (DHL ima podatke nalepnice: „Label created”), `shipment in transit to dhl` (na putu ka DHL-u, pre leta: „In transit”), `A preferred location was designated as a reception option for this shipment.` (mesto koje ste odabrali za dostavu, zabeleženo dok je pošiljka još na putu ka DHL-u: ne menja status), `The shipment has been posted by the sender at the retail outlet` (JRT je predao pošiljku u poslovnici Deutsche Posta), `pick-up was successful.` (DHL je preuzeo pošiljku posle predaje od JRT-a, nije vaše preuzimanje), `the shipment has been processed in the parcel center of origin` i `loaded to movement / tour vehicle` („In transit”). Kopiraju se i kasniji DHL redovi: `The shipment has arrived in the destination country/destination area.`, `The shipment has left the import parcel center in the destination country/destination area.` i `The shipment is being prepared for delivery in the delivery depot` (depo priprema rutu koja još nije krenula), svi „In transit”; `The shipment has been loaded onto the delivery vehicle` (na DHL-ovoj dostavnoj ruti: „Out for delivery”); `not delivered-consignee could not be reached`, `The shipment could not be delivered. Please find more information here.` ili `The recipient was not present. Please find more information here.` (dostava nije uspela, a kod prve i poslednje formulacije nikog nije bilo; „Please find more information here” je tekst DHL-ovog linka za pomoć) i `not delivered-bad address` (vozač nije pronašao adresu), svi „Delivery attempted”; `held for consignee collection` (ostavljeno na mestu za preuzimanje) i `The shipment is ready for collection from a ParcelShop/retail outlet. Please find more information here.` (ostavljeno u paket-šopu ili poslovnici da ga preuzmete), oba „Ready for pickup”; `shipment will be returned to origin-not ordered` (odbijeno kao nenaručeno) i `shipment will be returned to origin-bad address` (vraća se jer adresa nije pronađena), oba „Returned to sender”; i `the shipment has been successfully delivered` („Delivered”, ili „Returned to sender” kada sledi posle reda o povraćaju, jer je pošiljka tada stigla nazad pošiljaocu). Neke pošiljke umesto toga počinju sa `Shipment information sent to FedEx`: podaci nalepnice otišli su FedExu, koji dostavlja poslednju deonicu („Label created”). Praćenje potom kopira FedExova skeniranja na engleskom, poput `Arrived at FedEx hub`, `Departed FedEx hub` i `On the way`, sva „In transit”. FedExov red `Delivery option requested, hold request received - check back later for shipment status` znači da je primalac tražio od FedExa da zadrži pošiljku i FedEx je primio zahtev; pošiljka je i dalje „In transit”.

**Redovi JRT-a i UPS-a za Sjedinjene Države.** Na liniji za Sjedinjene Države, JRT piše samo na kineskom, a Peek prikazuje njegove redove na engleskom, svi „In transit”: `…号航班`, sa mesecom i danom leta (`10/22号航班` je 22. oktobar), kao „Booked on a flight”; `航班已飞` kao „Flight has flown”; `航班抵达` kao „Flight has arrived”; `提货中` kao „Picking up the goods” (na aerodromu, posle sletanja i pre carine); `清关完成，已提货，待交仓` kao „Customs clearance completed, goods picked up, awaiting hand-over to the warehouse”; i `已交仓` kao „Handed over to the warehouse”, skladištu dostavne kompanije, pre prvog UPS skeniranja. Praćenje zatim kopira UPS-ova skeniranja na kineskom, koja Peek prikazuje na UPS-ovom engleskom: `发件人已创建标签，但是 UPS 尚未收到包裹。` („Shipper created a label, UPS has not received the package yet.”: „Label created”); `等待递送至 UPS Access Point? 地点。` („Awaiting delivery to a UPS Access Point location.”, UPS-ova napomena da pošiljka ide u UPS Access Point, koja može stići pre prvog JRT skeniranja; praćenje ispisuje UPS-ov znak registrovanog žiga kao znak pitanja), koja ne menja status; `抵达设施` („Arrived at Facility”), `离开设施` („Departed from Facility”), `UPS 设施处理` („Processing at UPS Facility”) i `已提取` („Picked Up”, između UPS skeniranja u objektima, nije vaše preuzimanje), sva „In transit”; `已装上递送车辆` („Loaded on Delivery Vehicle”) i `准备今天递送` („Out For Delivery Today”), „Out for delivery”; i `已递送` („Delivered”).

**Redovi J&T Express Mexico za Meksiko.** Na liniji JRT-a za Meksiko, posle carine, praćenje kopira redove J&T Express Mexico na španskom, sa gradom i J&T lokacijom u uglastim zagradama `【】` (ovde prikazano kao `【…】`), svi „In transit” u Peeku do dostavne rute: `【…】【…】¡Recolección exitosa!. El mensajero de J&T asignado … recolectó tu envío.` (dodeljeni J&T kurir preuzeo je ocarinjenu pošiljku: korak na putu, nije prvo skeniranje ni vaše preuzimanje; JRT-ovo praćenje može prikazati `¡` kao `?`, a može slediti i telefon J&T-a), zatim `【…】Tu envío ha llegado a【…】` (stigla na J&T lokaciju) i `【…】Tu envío ha salido de【…】con destino a【…】` (napustila jednu J&T lokaciju ka sledećoj). Kada pošiljka stigne u J&T lokaciju koja je dostavlja, `【…】【…】El mensajero de J&T Express … está en camino a tu domicilio.` znači da je J&T kurir na putu ka vašem domu: „Out for delivery” (posle rečenice može slediti dodatni tekst).

Na liniji za Evropu, sopstveni redovi JRT-a su po pekinškom vremenu: 17:00 tamo je 09:00 u Londonu i 10:00 u Berlinu zimi. Kopirani DHL-ovi redovi su umesto toga po DHL-ovom lokalnom vremenu: oni koji počinju sa `The shipment …`, `The international shipment …`, `the instruction data …` ili `A preferred location …`, redovi vozila za transport/rutu, `pick-up was successful.`, `not delivered-consignee …`, `not delivered-bad address`, `held for consignee collection` i `shipment will be returned to origin …`. Peek takav red koji navodi grad u Nemačkoj ili odredišnoj zemlji čita po vremenu tog grada. Bez grada (oznaka zemlje pored reda ne imenuje grad), podatke nalepnice i redove o polaznom paket-centru, izvoznom paket-centru i transportu ka odredišnoj zemlji čita po nemačkom vremenu, a ostatak po vremenu odredišne zemlje (nemačkom vremenu ako zapis JRT-a ne navodi odredište). Peek čita kopirana UPS skeniranja i svaki red smešten u Sjedinjenim Državama po lokalnom vremenu tog mesta (UPS-ovu napomenu za Access Point samo kad navodi mesto u SAD). Kopirani redovi J&T Express Mexico su po J&T-ovom satu u Meksiko Sitiju, 14 sati iza Pekinga, i Peek ih tako čita, dok sopstveni redovi JRT-a na toj ruti ostaju po pekinškom vremenu.

## Ko dostavlja pošiljke JRT-a

**Ka Evropi**, linije JRT-a završavaju kod DHL-a — sve osim FedEx linije za Irsku (ispod), linije za Španiju, koja završava kod CTT Expressa, i linije za Poljsku, koja završava kod InPosta. Na DHL linijama JRT predaje pošiljku u poslovnici Deutsche Posta i njegovo praćenje kopira DHL-ova skeniranja. Kada JRT preda pošiljku, njegov zapis sadrži DHL-ov broj umesto JRT-ovog, ali i dalje ne naziv linije. Kada Peek može da prepozna da je taj broj DHL-ov, prikazuje „Delivery with DHL” sa brojem (ili „Announced to DHL, not received yet” dok DHL ima samo najavu pošiljke bez sopstvenog skeniranja) i prelazi na DHL-ovo praćenje čim DHL skenira pošiljku (više ispod). Ako ne, zatražite od prodavca DHL-ov broj: DHL-ovo praćenje prati pošiljku do uručenja (pogledajte [DHL Paket](carrier:dhl) za njegove brojeve i statuse). Na liniji za Španiju, `En tránsito internacional. Pendiente de recepción en CTT Express` znači da je CTT Express obavešten da pošiljka stiže, ali je još nema („In transit”).

**Uvozne dažbine u EU.** Na avio-linijama JRT-a, pošiljka prolazi uvoznu carinu na aerodromu na koji avion sleti (redovi „At customs” iznad). Od 1. novembra 2026. EU naplaćuje naknadu za obradu od €2 po vrsti proizvoda za robu kupljenu onlajn van EU; ko je traži od vas, zajedno sa PDV-om ili carinom, objašnjeno je u [pošiljkama na carini](guide:customs) (na engleskom).

**Ka Sjedinjenim Državama**, linije JRT-a završavaju kod UPS-a: JRT predaje pošiljku u skladištu dostavne kompanije (`已交仓`), a njegovo praćenje kopira skeniranja UPS-a sve do dostave.

**Ka Meksiku**, linija JRT-a završava kod J&T Express Mexico, čija skeniranja na španskom njegovo praćenje kopira (iznad).

**Na FedEx liniji za Irsku**, čiji naziv usluge sadrži FedEx, JRT predaje pošiljku FedExu i njegov zapis zatim sadrži FedExov broj umesto JRT-ovog. Kada taj broj odgovara nekom od FedExovih oblika, Peek prikazuje „Delivery with FedEx” sa brojem (ili „Announced to FedEx, not received yet” dok FedEx ima samo najavu) i prelazi na FedExovo praćenje čim FedEx skenira pošiljku, kao i kod DHL-a (više ispod). Kad god FedEx dostavlja, a Peek ne prikazuje FedExov broj, zatražite od prodavca FedExov broj i pratite ga na [FedExu](carrier:fedex).

**Drugde**, Peek ne zna ko dostavlja pošiljke JRT-a. Pitajte prodavca koja kompanija dostavlja vašu porudžbinu i pod kojim brojem: pokušaji dostave, mesta za preuzimanje i rokovi čuvanja zavise od pravila te kompanije. Traže vam uvozne dažbine? Pogledajte [pošiljke na carini](guide:customs) (na engleskom).

## Pošiljka JRT-a ne stiže ili praćenje stoji

**Samo prvi redovi.** `货物电子信息已经收到`, `Shipment information received` ili samo red nalepnice DHL-a ili FedExa znače da je prodavac zakazao pošiljku, ali je niko još nije skenirao. Ako posle nekoliko dana ništa ne usledi, pitajte prodavca da li je zaista poslata.

**Čekanje na let.** Red o letu navodi dan za koji je let zakazan, a `航班延误，预计…号飞出 Flight delayed, estimated departure on …` novi dan. Ako taj dan prođe bez reda o poletanju, javite prodavcu.

**Ništa posle `已交服务商`, `Delivery to final service provider` ili `已交仓`.** JRT-ov deo je završen. Osim ako njegovo praćenje ne kopira skeniranja DHL-a, UPS-a, FedExa ili J&T Express Mexico, ili Peek ne prikazuje broj DHL-a ili FedExa, naredni koraci su na praćenju dostavne kompanije: zatražite taj broj od prodavca. Više u [zašto praćenje prestaje da se ažurira](guide:tracking-not-updating) (na engleskom) i [praćenju pošiljke iz Kine](guide:tracking-from-china) (na engleskom).

**Ništa nije pronađeno.** Za broj koji ne poznaje, praćenje JRT-a prikazuje jedan rezultat sa brojem kao referencom i svim ostalim kolonama praznim. Peek taj odgovor tretira kao da nije pronađen: prikazuje „Waiting for JRT”, a dva dana kasnije „Check the tracking number”. Uporedite broj sa porukom prodavca, znak po znak.

**Adresa nije pronađena.** Posle `not delivered-bad address`, proverite adresu u svojoj porudžbini i odmah javite prodavcu. Ako usledi `shipment will be returned to origin-bad address`, pošiljka se vraća: tražite od prodavca povraćaj novca ili novu pošiljku.

**Dostavljeno, ali ništa nije stiglo.** Skeniranje dostave pripada dostavnoj kompaniji, ne JRT-u: pitajte tu kompaniju, pa obavestite prodavca. Više u [dostavljeno ali nije primljeno](guide:delivered-not-received) (na engleskom).

**Izgubljeno ili vraćeno.** Prodavac je zakazao pošiljku kod JRT-a, pa od prodavca ili platforme tražite povraćaj novca ili novu pošiljku. Pogledajte [izgubljene pošiljke](guide:lost-parcel) (na engleskom) i [vraćeno pošiljaocu](guide:returned-to-sender) (na engleskom).

## Kontakt telefon i korisnička podrška JRT-a

Na dan 29. oktobra 2026. Peek nije pronašao kontakt podatke za JRT: ne zna nijedan sajt kompanije osim njenog praćenja, niti telefon, imejl ili adresu za primaoce. Prodavac je zakazao pošiljku kod JRT-a i njemu treba da se obratite za porudžbinu, a platformi ako prodavac ne odgovara.

## Pratite JRT pošiljku pomoću Peeka

[Peek](/) prepoznaje JRT broj po njegovom obliku: `JRT`, deset cifara i `MM`, koji nijedan drugi prevoznik u njegovom katalogu ne koristi, kao i vezu ka JRT-ovom praćenju (iznad). Za referencu `UP` sa šesnaest cifara, Peek pita JRT-ovo praćenje da li je poznaje i bira JRT kada je zna. Svaka druga referenca nema prepoznatljiv oblik: ipak je nalepite, jer Peek prati više od 4.500 prevoznika, zatim pritisnite „Change” i izaberite JRT (kucanje `今日通` ili `Jinritong` ga takođe pronalazi), ili koristite „Change carrier” na već dodatoj pošiljci. Kada pratite referencu, Peek tada prikazuje JRT broj pod „JRT tracks this as”, sve dok JRT ne preda pošiljku i njegov zapis umesto toga ne drži DHL-ov ili FedExov broj. Peek, međutim, izbacuje crtice, pa se referenca sa crticama ne pronalazi kroz Peek: zatražite od prodavca broj `JRT…MM`.

Peek prikazuje status, svaki red sa njegovim mestom i odredišnu zemlju kada je zapis JRT-a navodi, rukovodeći se redovima a ne sažetkom zapisa. Vremena se čitaju po pekinškom vremenu, osim u redovima sa drugim satom (iznad), i prikazuju u vremenskoj zoni vašeg uređaja. Peek zadržava red napisan više od dvanaest sati pre vremena koje nosi, ili više od šest sati pre njega u istoj sekundi sa takvim redom, kao i svaki red datiran posle njegove provere. Istorija se tada otvara sa „Other sites may show more steps, but they’re only predictions.” sve dok pošiljka ne bude dostavljena ili vraćena, a „Show them” prikazuje te redove sivo, svaki sa „Predicted for” i njegovim danom. Takav red se nikad ne računa kao skeniranje: ne menja status i ne šalje upozorenje. Izostavlja imena, adresu, poštanske brojeve, težinu, naknade, potpis i dokaz o dostavi, i ne prikazuje očekivani datum dostave: JRT ne daje nijedan.

Ka Sjedinjenim Državama, Peek prati pošiljke na JRT-ovom praćenju sa UPS skeniranjima koja ono kopira, osim ako zapis JRT-a ne sadrži sopstveni broj dostavnog prevoznika, poput UPS-ovog `1Z…`: tada Peek prelazi na tog prevoznika, kao i kod drugih brojeva ispod. Ka Evropi, čim zapis JRT-a sadrži broj za koji Peek može da prepozna da je DHL-ov, Peek pita i DHL, i prelazi na DHL-ovo praćenje čim DHL pokaže skeniranje bar jednako sveže kao poslednje JRT-ovo, zadržavajući JRT-ova skeniranja u istoriji; dotad ostaje na JRT-ovom praćenju sa DHL skeniranjima koja ono kopira. Na FedEx liniji za Irsku, Peek čini isto sa FedExom čim zapis JRT-a sadrži broj jednog od FedExovih oblika. Peek takođe predaje [Swiss Postu](carrier:swiss-post) kada zapis navodi liniju i broj Swiss Posta za pošiljku ka Švajcarskoj ili Lihtenštajnu. Sa drugim brojem u zapisu umesto JRT-ovog, Peek pita poštu odredišne zemlje ako je reč o međunarodnom poštanskom broju (dva slova, devet cifara, dva slova), a inače jedinog prevoznika čijem obliku broja sigurno odgovara, i prelazi tamo na isti način. Svaki drugi broj dostavljača od prodavca dodajte kao zasebnu pošiljku.

Dok imate pošiljku otvorenu ili na dan dostave sa uključenim obaveštenjima, Peek proverava do svakih 10 minuta; inače na sat, kao što u svakom slučaju čini kada JRT utihne (12 sati na prvim redovima, ili dva dana bez ičega novog). Kada pošiljka dobije status „Out for delivery”, Peek proverava do svaka 2 minuta od 06:00 po lokalnom vremenu na dan rute, dok sam JRT ili prevoznik kojem je predao odgovara (svakih 5 minuta dok provera tog prevoznika zahteva pregledač, kao što mogu DHL, FedEx i UPS). Preko servisa za praćenje proverava se na sat, na svaka 3 sata posle mirnog dana i do svakih 15 minuta na dan dostave pod istim uslovom. Posle predaje prevozniku koji ima sopstveni ritam, Peek se njega drži, i na dan dostave. Na liniji za Evropu taj status postavlja kopirani DHL-ov red `The shipment has been loaded onto the delivery vehicle` (posle predaje to čini praćenje novog prevoznika), na liniji za SAD kopirani UPS redovi `已装上递送车辆` i `准备今天递送`, a na liniji za Meksiko red J&T Express Mexico `…está en camino a tu domicilio.`. Može vas obaveštavati o svakom skeniranju, samo važnim koracima ili „Delivery only”. „Important steps” (dostava, preuzimanje, carina, neuspeli pokušaji i povrati) upozorava vas na JRT-ove „At customs” redove i `returned shipment has been received by processing center`, na kopirane DHL-ove redove za dostavu na ruti, neuspeli pokušaj, mesto preuzimanja, dostavu i povraćaj, na kopirane UPS redove za dostavu na ruti i dostavu i na kopirani red J&T Express Mexico `…está en camino a tu domicilio.`, ali ne na JRT-ove letove, `已交服务商` ili `已交仓`. Peek ne može kontaktirati JRT ili prodavca umesto vas.

## Pitanja o praćenju JRT-a

### Šta je JRT (今日通 / Jinritong) i kako izgleda broj JRT…MM?

JRT je `厦门今日通商贸有限公司` (Xiamen Jinritong), špediter iz Sjamena u Kini. Njegovi tovarni listovi imaju 15 znakova (`JRT`, deset cifara i `MM`; devet cifara znači da nedostaje cifra), a praćenje mu radi na platformi Hualei (华磊).

### Zašto JRT piše „delivered” kada moja pošiljka nije stigla?

Zbog engleskih prevoda JRT-a: `Cargo delivered to airport` znači da je JRT predao pošiljku za njen let, a `Delivered to service provider` ili `Delivery to final service provider` znače predaju lokalnom prevozniku. Nijedno ne znači da je uručeno vama, i Peek ih drži kao „In transit”.

### Ko dostavlja JRT pošiljke u Evropi, SAD i Meksiku?

Ka Evropi većina JRT linija predaje DHL-u (uz CTT Express na liniji za Španiju, InPost u Poljskoj i FedEx na FedEx liniji za Irsku). Ka Sjedinjenim Državama JRT predaje UPS-u, a ka Meksiku kompaniji J&T Express Mexico. Drugde pitajte prodavca koja kompanija dostavlja i za njen broj.

### Da li se naplaćuju carinske naknade EU na JRT pošiljke iz Kine?

Za onlajn porudžbine poslate van EU, naknada Evropske komisije za obradu u Uniji od €2 po vrsti proizvoda važi od 1. novembra 2026. uz pripadajuću carinu ili PDV; pogledajte [pošiljke na carini](guide:customs) (na engleskom) za to kako je prevoznici naplaćuju.

### Kako da kontaktiram JRT zbog zaglavljene ili nestale pošiljke?

Kontaktirajte prodavca ili platformu gde ste naručili — prodavac je zakazao pošiljku kod JRT-a. Osim praćenja preko običnog HTTP-a, Peek nije pronašao sajt, broj telefona ni imejl za primaoce za JRT.

:::sources
- [Universal Parcel Scraper](https://github.com/plhery/universal-parcel-scraper) – naziv kompanije i inicijali, platforma Hualei, praćenje na goloj adresi preko običnog HTTP-a, njegove veze i neobjavljen link, oblici brojeva JRT…MM i UP, slovo O posle JRT čitano kao JRT, pretraga po broju ili referenci sa crticama, formulacije redova i njihove faze, engleski za isključivo kineske redove, isključivo kineski redovi za Evropu od sletanja do predaje u Nemačkoj, kopirani redovi DHL-a i poslovnica Deutsche Posta, američka linija i kopirani redovi UPS-a po lokalnom satu, FedEx linija i njena kopirana skeniranja, broj DHL-a ili FedExa u zapisu posle predaje, predaja DHL-u i na FedEx liniji za Irsku FedExu, predaja Swiss Postu, pekinško vreme i lokalno vreme DHL-a za kopirane redove po navedenom gradu, odgovor za nepoznat broj, šta Peek prikazuje, zadržava i izostavlja, DHL redovi loše adrese, drumska linija kroz Sinđijang i Kazahstan, odloženi let, obaveštenje CTT Expressa, kopirani redovi J&T Express Mexico za Meksiko i vreme Meksiko Sitija, završeno carinjenje na odredištu i DHL redovi dolaska, uvoznog paket-centra i dostavnog vozila (9. novembar), DHL redovi neuspele dostave i ParcelShopa sa tekstom linka pomoći (10. novembar), red leta na koji se pošiljka ukrcava (13. novembar), granica Kazahstan–Rusija na drumskoj liniji, prenos provajderu na avio-liniji za Španiju i UPS napomena za Access Point (14. novembar)
- [European Commission: EU Customs Reform](https://taxation-customs.ec.europa.eu/customs/eu-customs-reform_en) – naknada Unije za obradu od €2 od 1. novembra 2026.
:::
